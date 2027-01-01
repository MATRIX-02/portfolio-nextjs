/*
 * The dot field: one set of dots that draws every picture on the page.
 *
 * Stage elements on the page say where each picture goes. As the next stage
 * scrolls in, every dot travels from its place in the old picture to its
 * place in the new one, tied to the scroll position. The visitor's pointer
 * pushes dots aside, a press sends a ripple, and holding it down gathers the
 * dots into a ball that bursts on release; springs bring them home. The loop
 * sleeps whenever nothing is moving.
 */
import { buildShape, fitShape } from "./shapes";

const VERT = `
attribute vec4 dot; // x, y, radius in css px; pink 0..1
uniform vec2 view;
uniform float dpr;
varying float radius;
varying float pinkness;
void main() {
	gl_Position = vec4(dot.x / view.x * 2.0 - 1.0, 1.0 - dot.y / view.y * 2.0, 0.0, 1.0);
	radius = dot.z * dpr;
	gl_PointSize = radius * 2.0 + 2.0;
	pinkness = dot.w;
}`;

const FRAG = `
precision mediump float;
uniform vec3 ink;
uniform vec3 pink;
varying float radius;
varying float pinkness;
void main() {
	float d = length(gl_PointCoord - 0.5) * (radius * 2.0 + 2.0);
	float a = clamp(radius + 0.5 - d, 0.0, 1.0) * clamp(radius * 2.0, 0.0, 1.0);
	gl_FragColor = vec4(mix(ink, pink, pinkness) * a, a);
}`;

const REACH = 92; // px around the pointer that dots move out of
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => t * t * (3 - 2 * t);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function program(gl) {
	const prog = gl.createProgram();
	for (const [type, src] of [
		[gl.VERTEX_SHADER, VERT],
		[gl.FRAGMENT_SHADER, FRAG],
	]) {
		const s = gl.createShader(type);
		gl.shaderSource(s, src);
		gl.compileShader(s);
		gl.attachShader(prog, s);
	}
	gl.linkProgram(prog);
	if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "shader failed");
	return prog;
}

/**
 * @param {HTMLCanvasElement} canvas fixed, covering the viewport
 * @param {HTMLElement[]} els stages in page order, each with data-dots
 * @param {{ still: boolean, signal: AbortSignal, onPoke?: () => void }} options still = reduced motion
 */
export async function createField(canvas, els, { still, signal, onPoke }) {
	const shapes = await Promise.all(els.map((el) => buildShape(el.dataset.dots)));
	if (signal.aborted) return;
	const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
	if (!gl) throw new Error("WebGL is not available");
	// `block` is what has to scroll in for this picture to take over
	const stages = els.map((el, i) => ({ el, block: el.closest("[data-stage], [data-sheet]"), shape: shapes[i], fitted: !shapes[i] }));

	let N = 0;
	let out, dx, dy, vx, vy, seed;
	let width = 0;
	let height = 0;
	let dpr = 1;

	const prog = program(gl);
	gl.useProgram(prog);
	const uView = gl.getUniformLocation(prog, "view");
	const uDpr = gl.getUniformLocation(prog, "dpr");
	const css = getComputedStyle(document.documentElement);
	gl.uniform3fv(gl.getUniformLocation(prog, "ink"), rgb(css.getPropertyValue("--ink").trim()));
	gl.uniform3fv(gl.getUniformLocation(prog, "pink"), rgb(css.getPropertyValue("--pink").trim()));
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	const loc = gl.getAttribLocation(prog, "dot");
	gl.enableVertexAttribArray(loc);
	gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

	const measure = () => {
		width = canvas.clientWidth;
		height = canvas.clientHeight;
		dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.uniform2f(uView, width, height);
		gl.uniform1f(uDpr, dpr);
		for (const s of stages)
			if (s.fitted && (s.width !== s.el.clientWidth || s.height !== s.el.clientHeight)) {
				s.width = s.el.clientWidth;
				s.height = s.el.clientHeight;
				s.shape = fitShape(s.el.dataset.dots, s.width, s.height);
				s.pick = null;
			}
		const n = Math.max(...stages.map((s) => s.shape.n));
		if (n !== N) {
			N = n;
			out = new Float32Array(N * 4);
			dx = new Float32Array(N);
			dy = new Float32Array(N);
			vx = new Float32Array(N);
			vy = new Float32Array(N);
			seed = Float32Array.from({ length: N }, () => Math.random());
			gl.bufferData(gl.ARRAY_BUFFER, out.byteLength, gl.DYNAMIC_DRAW);
		}
		// a smaller shape is drawn by several dots standing in the same place
		for (const s of stages) {
			if (s.pick?.length === N && s.count === s.shape.n) continue;
			s.count = s.shape.n;
			s.pick = Uint32Array.from({ length: N }, (_, i) => Math.floor((i * s.shape.n) / N));
		}
	};

	const pointer = { x: -1e4, y: -1e4, speed: 0, held: 0 }; // held: when a press began
	const waves = [];
	let born = 0; // when the first picture started to appear
	let frame = 0;
	let last = 0;
	let poked = 0;

	/* which two pictures are on screen, and how far the change has got */
	const locate = () => {
		let a = 0;
		let t = 0;
		for (let k = 1; k < stages.length; k++) {
			const top = stages[k].block.getBoundingClientRect().top;
			const p = clamp01((height * 0.92 - top) / (height * 0.7));
			if (p <= 0) break;
			a = k - 1;
			t = p;
			if (p >= 1) {
				a = k;
				t = 0;
			}
		}
		return [a, Math.min(a + 1, stages.length - 1), still ? Math.round(t) : t];
	};

	const draw = (now) => {
		frame = 0;
		const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
		last = now;
		if (!born) born = now;
		const age = (now - born) / 1000;

		const [ia, ib, t] = locate();
		const A = stages[ia];
		const B = stages[ib];
		const ra = A.el.getBoundingClientRect();
		const rb = B.el.getBoundingClientRect();
		const live = (s, r) => {
			if (!s.shape.update || still || r.bottom < 0 || r.top > height) return false;
			s.shape.update(now / 1000, {
				seen: pointer.x > -1e3,
				over: pointer.x > r.left && pointer.x < r.right && pointer.y > r.top && pointer.y < r.bottom,
				x: (pointer.x - r.left) / r.width,
				y: (pointer.y - r.top) / r.width,
			});
			return true;
		};
		const alive = live(A, ra) || (t > 0 && live(B, rb));

		// Dots fly from one picture to the next. Where words lie between the
		// two, they fade out here and gather again over there.
		const apart = width <= 860 || A.fitted || B.el.dataset.dots === "ramp";
		const edge = B.block.getBoundingClientRect().top;

		const intro = still || ia > 0 || age > 2 ? 1 : age / 1.5;
		const push = !still && !pointer.held && pointer.speed > 0.5;
		const pull = pointer.held && now - pointer.held > 160;
		const reach2 = REACH * REACH;
		let energy = 0;
		let moved = 0;

		const a = A.shape;
		const b = B.shape;
		for (let i = 0; i < N; i++) {
			const p = A.pick[i];
			let x = ra.left + a.x[p] * ra.width;
			let y = ra.top + a.y[p] * ra.width;
			let r = a.r[p] * ra.width;
			let c = a.c[p];

			if (intro < 1) {
				// the ink spreads out from his eyes
				const far = Math.hypot(a.x[p] - 0.38, a.y[p] - 0.22);
				r *= smooth(clamp01(intro * 2.1 - far * 1.1 - seed[i] * 0.12));
			}
			if (t > 0) {
				const q = B.pick[i];
				const e = smooth(clamp01(t * 1.5 - seed[i] * 0.5));
				const x1 = rb.left + b.x[q] * rb.width;
				const y1 = rb.top + b.y[q] * rb.width;
				const other = (seed[i] * 7.3) % 1;
				if (!apart) {
					const lift = Math.sin(e * Math.PI);
					x += (x1 - x) * e + lift * (seed[i] - 0.5) * 90;
					y += (y1 - y) * e + lift * (other - 0.5) * 90;
					r += (b.r[q] * rb.width - r) * e;
					r *= 1 - lift * 0.45;
					c += (b.c[q] - c) * e;
				} else if (e < 0.3) {
					r *= 1 - e / 0.3;
				} else {
					const g = (e - 0.3) / 0.7;
					x = x1 + (1 - g) * (seed[i] - 0.5) * 260;
					y = Math.max(y1 + (1 - g) * (other - 0.5) * 260, Math.min(y1, edge + 6 + other * 30));
					r = b.r[q] * rb.width * g;
					c = b.c[q];
				}
			}

			if (!still) {
				const ax = x + dx[i];
				const ay = y + dy[i];
				if (push) {
					const ox = ax - pointer.x;
					const oy = ay - pointer.y;
					const d2 = ox * ox + oy * oy;
					if (d2 < reach2) {
						const d = Math.sqrt(d2) || 1;
						const f = (1 - d / REACH) ** 2 * Math.min(pointer.speed, 26) * 210;
						vx[i] += (ox / d) * f * dt;
						vy[i] += (oy / d) * f * dt;
						moved++;
					}
				}
				if (pull) {
					// gather into a loose ball, each dot on its own orbit
					const a0 = seed[i] * 6.283 + now * 0.0012 * (seed[i] < 0.5 ? 1 : -1);
					const ring = 14 + 74 * Math.sqrt((seed[i] * 7.3) % 1);
					const ox = pointer.x + Math.cos(a0) * ring - ax;
					const oy = pointer.y + Math.sin(a0) * ring - ay;
					if (ox * ox + oy * oy < 340 * 340) {
						vx[i] += (ox * 260 - vx[i] * 9) * dt;
						vy[i] += (oy * 260 - vy[i] * 9) * dt;
						moved++;
					}
				}
				for (const w of waves) {
					const ox = ax - w.x;
					const oy = ay - w.y;
					const d = Math.hypot(ox, oy) || 1;
					const near = Math.abs(d - w.r);
					if (near < 40) {
						const f = (1 - near / 40) * w.power * w.force;
						vx[i] += (ox / d) * f * dt;
						vy[i] += (oy / d) * f * dt;
					}
				}
				vx[i] += (-dx[i] * 120 - vx[i] * 11) * dt;
				vy[i] += (-dy[i] * 120 - vy[i] * 11) * dt;
				dx[i] += vx[i] * dt;
				dy[i] += vy[i] * dt;
				energy += Math.abs(dx[i]) + Math.abs(dy[i]);
				x += dx[i];
				y += dy[i];
			}

			const o = i * 4;
			out[o] = x;
			out[o + 1] = y;
			out[o + 2] = r;
			out[o + 3] = c;
		}

		for (let k = waves.length - 1; k >= 0; k--) {
			waves[k].r += 900 * dt;
			waves[k].power *= 0.94;
			if (waves[k].power < 0.05) waves.splice(k, 1);
		}
		pointer.speed *= 0.82;

		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.bufferSubData(gl.ARRAY_BUFFER, 0, out);
		gl.drawArrays(gl.POINTS, 0, N);

		// someone has properly disturbed the portrait
		if (onPoke && ia === 0 && t === 0 && moved > 60 && ++poked === 9) onPoke();

		const settled = energy / N < 0.02 && !waves.length && !pointer.held && pointer.speed < 0.5 && intro >= 1 && !alive;
		if (!settled) wake();
	};

	const wake = () => {
		if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
	};
	const onMove = (e) => {
		if (e.pointerType === "touch") return;
		const from = pointer.x;
		pointer.speed = from < -1e3 ? 0 : Math.min(40, pointer.speed + Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) * 0.5);
		pointer.x = e.clientX;
		pointer.y = e.clientY;
		wake();
	};
	const onDown = (e) => {
		if (still || e.button || e.target.closest?.("a, button, dialog")) return;
		if (e.pointerType === "touch") waves.push({ x: e.clientX, y: e.clientY, r: 0, power: 1, force: 5200 });
		else pointer.held = performance.now();
		wake();
	};
	const onUp = (e) => {
		if (!pointer.held) return;
		const long = performance.now() - pointer.held > 160;
		pointer.held = 0;
		waves.push({ x: e.clientX, y: e.clientY, r: 0, power: 1, force: long ? 11000 : 5200 });
		wake();
	};
	const onLeave = () => {
		pointer.held = 0;
		pointer.x = pointer.y = -1e4;
		wake();
	};
	const onResize = () => {
		measure();
		wake();
	};

	measure();
	window.addEventListener("scroll", wake, { passive: true, signal });
	window.addEventListener("pointermove", onMove, { passive: true, signal });
	window.addEventListener("pointerdown", onDown, { passive: true, signal });
	window.addEventListener("pointerup", onUp, { passive: true, signal });
	window.addEventListener("pointercancel", onLeave, { signal });
	document.documentElement.addEventListener("pointerleave", onLeave, { signal });
	document.addEventListener("visibilitychange", wake, { signal });
	const resize = new ResizeObserver(onResize);
	resize.observe(canvas);
	resize.observe(document.body);
	wake();

	signal.addEventListener("abort", () => {
		cancelAnimationFrame(frame);
		resize.disconnect();
	});
}

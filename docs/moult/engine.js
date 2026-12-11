/*
 * Ecdysis — the moult engine.
 * A carapace of contour rings that grows from its core and sheds its outer
 * layer as a drifting skin. Framework-free: the site drives it with
 * requestAnimationFrame, docs/moult/viewer.html drives it with p5.js.
 * Same seed → same moult, everywhere.
 */

const TAU = Math.PI * 2;

export const MOULT_DEFAULTS = {
	seed: 2026,
	rings: 44, // rings alive in the shell at once
	resolution: 220, // samples per ring
	curve: 1.35, // radius = u^curve: >1 crowds the core, opens the collar
	warp: 0.13, // simplex deformation of each ring
	pleats: 19, // harmonic ridges in the collar
	pleatDepth: 0.032,
	flare: 0.3, // lower collar widening
	growth: 0.11, // rings born per second (shed interval = 1 / growth)
	skins: 3, // shed skins allowed in the air at once
	drift: 1, // drift strength of shed skins
	rain: 130,
	parallax: 0.2, // pointer depth parallax
	ground: "#e6e8e7",
	ink: "#252829",
	lacquer: "#fa4f43",
};

/* ── seeded randomness ─────────────────────────────────────────────── */

function mulberry32(a) {
	return function () {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/* 3D simplex noise (Gustavson), permutation seeded. Returns ~[-1, 1]. */
function createNoise3(random) {
	const grad = [
		1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1,
		0, -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1,
	];
	const p = new Uint8Array(256);
	for (let i = 0; i < 256; i++) p[i] = i;
	for (let i = 255; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		const t = p[i];
		p[i] = p[j];
		p[j] = t;
	}
	const perm = new Uint8Array(512);
	const permMod12 = new Uint8Array(512);
	for (let i = 0; i < 512; i++) {
		perm[i] = p[i & 255];
		permMod12[i] = perm[i] % 12;
	}
	const F3 = 1 / 3;
	const G3 = 1 / 6;

	return function noise3(x, y, z) {
		const s = (x + y + z) * F3;
		const i = Math.floor(x + s);
		const j = Math.floor(y + s);
		const k = Math.floor(z + s);
		const t = (i + j + k) * G3;
		const x0 = x - (i - t);
		const y0 = y - (j - t);
		const z0 = z - (k - t);
		let i1, j1, k1, i2, j2, k2;
		if (x0 >= y0) {
			if (y0 >= z0) (i1 = 1), (j1 = 0), (k1 = 0), (i2 = 1), (j2 = 1), (k2 = 0);
			else if (x0 >= z0) (i1 = 1), (j1 = 0), (k1 = 0), (i2 = 1), (j2 = 0), (k2 = 1);
			else (i1 = 0), (j1 = 0), (k1 = 1), (i2 = 1), (j2 = 0), (k2 = 1);
		} else {
			if (y0 < z0) (i1 = 0), (j1 = 0), (k1 = 1), (i2 = 0), (j2 = 1), (k2 = 1);
			else if (x0 < z0) (i1 = 0), (j1 = 1), (k1 = 0), (i2 = 0), (j2 = 1), (k2 = 1);
			else (i1 = 0), (j1 = 1), (k1 = 0), (i2 = 1), (j2 = 1), (k2 = 0);
		}
		const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3;
		const x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3;
		const x3 = x0 - 1 + 0.5, y3 = y0 - 1 + 0.5, z3 = z0 - 1 + 0.5;
		const ii = i & 255, jj = j & 255, kk = k & 255;
		let n = 0;
		let t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
		if (t0 > 0) {
			const g = permMod12[ii + perm[jj + perm[kk]]] * 3;
			t0 *= t0;
			n += t0 * t0 * (grad[g] * x0 + grad[g + 1] * y0 + grad[g + 2] * z0);
		}
		let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
		if (t1 > 0) {
			const g = permMod12[ii + i1 + perm[jj + j1 + perm[kk + k1]]] * 3;
			t1 *= t1;
			n += t1 * t1 * (grad[g] * x1 + grad[g + 1] * y1 + grad[g + 2] * z1);
		}
		let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
		if (t2 > 0) {
			const g = permMod12[ii + i2 + perm[jj + j2 + perm[kk + k2]]] * 3;
			t2 *= t2;
			n += t2 * t2 * (grad[g] * x2 + grad[g + 1] * y2 + grad[g + 2] * z2);
		}
		let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
		if (t3 > 0) {
			const g = permMod12[ii + 1 + perm[jj + 1 + perm[kk + 1]]] * 3;
			t3 *= t3;
			n += t3 * t3 * (grad[g] * x3 + grad[g + 1] * y3 + grad[g + 2] * z3);
		}
		return 32 * n;
	};
}

/* ── helpers ───────────────────────────────────────────────────────── */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, v) => {
	const t = clamp01((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

function hexToRgb(hex) {
	const h = hex.replace("#", "");
	const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/* Tonal buckets: strokes are batched into a handful of alphas so the shell
   is shaded by geometry yet drawn in only a few path calls per frame. */
const BUCKETS = 8;

/* ── the system ────────────────────────────────────────────────────── */

export function createMoultSystem(options = {}) {
	const params = { ...MOULT_DEFAULTS, ...options };
	let random, noise, offsets, drops, skins, time, phase, shed;
	let width = 1,
		height = 1;
	const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
	let buckets = [];
	let inkRgb, lacquerRgb;

	function geometry() {
		const R = Math.min(width * 0.27, height * 0.36);
		return { R, cx: width * 0.5, cy: height * 0.54 };
	}

	function reset() {
		random = mulberry32(params.seed >>> 0 || 1);
		noise = createNoise3(random);
		offsets = {
			ox: random() * 100,
			oy: random() * 100,
			oz: random() * 100,
			pleat: random() * TAU,
			drift: random() * 100,
			// light from the upper left, jittered per seed
			light: -2.25 + (random() - 0.5) * 0.5,
		};
		time = 0;
		phase = 0;
		shed = 0;
		skins = [];
		inkRgb = hexToRgb(params.ink);
		lacquerRgb = hexToRgb(params.lacquer);
		buckets = Array.from({ length: BUCKETS }, () => []);
		seedRain();
	}

	function seedRain() {
		drops = [];
		for (let i = 0; i < params.rain; i++) drops.push(newDrop(true));
	}

	function newDrop(anywhere) {
		const depth = random();
		return {
			x: random() * (width + height * 0.2) - height * 0.1,
			y: anywhere ? random() * height : -random() * height * 0.3,
			len: 8 + depth * 26,
			speed: 260 + depth * 520,
			alpha: 0.05 + depth * 0.13,
			glint: 0,
		};
	}

	/* Sample one ring at normalized depth u. Writes x,y pairs into out. */
	function sampleRing(u, out) {
		const { R, cx, cy } = geometry();
		const res = params.resolution;
		const r0 = R * Math.pow(u, params.curve);
		const depth = 1 - u; // core sits nearer the viewer
		const px = pointer.x * R * params.parallax * depth;
		const py = pointer.y * R * params.parallax * 0.7 * depth;
		const z = offsets.oz + u * 1.7 + time * 0.045;
		const warpAmt = params.warp * Math.pow(u, 0.6);
		const pleatAmt = params.pleatDepth * u * u;
		const fr = 0.9;
		for (let i = 0; i < res; i++) {
			const a = (i / res) * TAU;
			const ca = Math.cos(a);
			const sa = Math.sin(a);
			const n1 = noise(ca * fr + offsets.ox, sa * fr + offsets.oy, z);
			const n2 = noise(ca * 0.6 + offsets.oy, sa * 0.6 + offsets.ox, z * 0.7 + 9);
			const pleat = Math.sin(a * params.pleats + offsets.pleat + n2 * 1.6 + u * 2.2);
			const r = r0 * (1 + warpAmt * n1 + pleatAmt * pleat);
			// lower collar flares, upper crown narrows a touch
			const flare = 1 + params.flare * u * u * Math.max(0, sa) - 0.06 * u * Math.max(0, -sa);
			out[i * 2] = cx + px + ca * r * flare;
			out[i * 2 + 1] = cy + py + sa * r * 1.3;
		}
		return out;
	}

	function shedSkin() {
		const pts = new Float32Array(params.resolution * 2);
		sampleRing(1, pts);
		skins.push({
			pts,
			age: 0,
			life: (params.skins * 0.96) / params.growth,
			seed: shed * 7.31,
			lift: 0.7 + random() * 0.6,
			sway: (random() - 0.5) * 2,
		});
		while (skins.length > params.skins) skins.shift();
		shed++;
	}

	function update(dt) {
		dt = Math.min(dt, 1 / 20);
		time += dt;

		// pointer: light, not force — an exponential follow
		if (!pointer.active) {
			pointer.tx = Math.sin(time * 0.21) * 0.35;
			pointer.ty = Math.sin(time * 0.17 + 1.3) * 0.22;
		}
		const k = 1 - Math.exp(-dt * 2.4);
		pointer.x += (pointer.tx - pointer.x) * k;
		pointer.y += (pointer.ty - pointer.y) * k;

		phase += dt * params.growth;
		while (phase >= 1) {
			phase -= 1;
			shedSkin();
		}

		for (const s of skins) s.age += dt;
		skins = skins.filter((s) => s.age < s.life);

		const { R, cx, cy } = geometry();
		for (const d of drops) {
			d.y += d.speed * dt;
			d.x += d.speed * dt * 0.12;
			const dx = d.x - cx;
			const dy = d.y - cy;
			const inside = dx * dx + dy * dy < R * R * 0.85;
			d.glint = inside ? Math.min(1, d.glint + dt * 6) : Math.max(0, d.glint - dt * 3);
			if (d.y - d.len > height) Object.assign(d, newDrop(false));
		}
	}

	const ringBuf = { a: null };

	function draw(ctx) {
		ctx.fillStyle = params.ground;
		ctx.fillRect(0, 0, width, height);
		drawRain(ctx, false);
		drawSkins(ctx);
		drawShell(ctx);
		drawRain(ctx, true);
	}

	function drawShell(ctx) {
		const res = params.resolution;
		if (!ringBuf.a || ringBuf.a.length !== res * 2) ringBuf.a = new Float32Array(res * 2);
		const pts = ringBuf.a;
		const L = offsets.light;
		const lx = Math.cos(L);
		const ly = Math.sin(L);
		for (const b of buckets) b.length = 0;

		ctx.lineWidth = 1;
		ctx.lineJoin = "round";

		const N = params.rings;
		for (let k = 0; k < N; k++) {
			const u = (k + phase) / N;
			if (u <= 0.004) continue;
			sampleRing(u, pts);
			const base = (0.16 + 0.7 * smooth(0, 0.38, u)) * (1 - 0.25 * smooth(0.85, 1, u));

			// newborn ring carries the lacquer, cooling as it migrates out
			const lac = clamp01(1 - (k + phase) / 1.6);
			if (lac > 0.01) {
				ctx.strokeStyle = `rgba(${lacquerRgb[0]},${lacquerRgb[1]},${lacquerRgb[2]},${(0.9 * lac).toFixed(3)})`;
				ctx.beginPath();
				ctx.moveTo(pts[0], pts[1]);
				for (let i = 1; i < res; i++) ctx.lineTo(pts[i * 2], pts[i * 2 + 1]);
				ctx.closePath();
				ctx.stroke();
				continue;
			}

			for (let i = 0; i < res; i++) {
				const j = (i + 1) % res;
				const x0 = pts[i * 2], y0 = pts[i * 2 + 1];
				const x1 = pts[j * 2], y1 = pts[j * 2 + 1];
				// outward normal of a CW-in-screen ring segment
				let nx = y1 - y0;
				let ny = -(x1 - x0);
				const len = Math.hypot(nx, ny) || 1;
				nx /= len;
				ny /= len;
				// ink on a pale ground: faces turned to the light carry less ink
				const shade = -(nx * lx + ny * ly) * 0.5 + 0.5; // 0 lit … 1 shadow
				const a = base * (0.16 + 0.84 * shade * shade);
				const bi = Math.min(BUCKETS - 1, Math.floor(a * BUCKETS));
				buckets[bi].push(x0, y0, x1, y1);
			}
		}

		for (let b = 0; b < BUCKETS; b++) {
			const segs = buckets[b];
			if (!segs.length) continue;
			const alpha = ((b + 0.5) / BUCKETS).toFixed(3);
			ctx.strokeStyle = `rgba(${inkRgb[0]},${inkRgb[1]},${inkRgb[2]},${alpha})`;
			ctx.beginPath();
			for (let i = 0; i < segs.length; i += 4) {
				ctx.moveTo(segs[i], segs[i + 1]);
				ctx.lineTo(segs[i + 2], segs[i + 3]);
			}
			ctx.stroke();
		}
	}

	function drawSkins(ctx) {
		const { R, cx, cy } = geometry();
		const res = params.resolution;
		ctx.lineWidth = 1;
		for (const s of skins) {
			const t = s.age / s.life;
			const e = easeOutExpo(t * 1.4);
			const lift = -R * 0.55 * s.lift * e * params.drift;
			const swell = 1 + 0.32 * e * params.drift;
			const amp = R * 0.16 * smooth(0, 0.8, t) * params.drift;
			const alpha = 0.62 * (1 - smooth(0.42, 1, t)) * smooth(0, 0.04, t);
			if (alpha < 0.004) continue;
			const sway = s.sway * R * 0.08 * e;
			ctx.strokeStyle = `rgba(${inkRgb[0]},${inkRgb[1]},${inkRgb[2]},${alpha.toFixed(3)})`;
			const dashGap = 0.001 + 14 * smooth(0.05, 0.9, t);
			ctx.setLineDash([Math.max(1.2, 9 - 7 * t), dashGap]);
			ctx.beginPath();
			for (let i = 0; i <= res; i++) {
				const ii = i % res;
				const bx = s.pts[ii * 2];
				const by = s.pts[ii * 2 + 1];
				const nz = s.seed + s.age * 0.18 + offsets.drift;
				const dx = noise(bx * 0.0042, by * 0.0042, nz) * amp;
				const dy = noise(bx * 0.0042 + 31, by * 0.0042, nz) * amp * 0.7;
				const x = cx + (bx - cx) * swell + dx + sway;
				const y = cy + (by - cy) * swell + dy + lift;
				if (i === 0) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			ctx.stroke();
		}
		ctx.setLineDash([]);
	}

	function drawRain(ctx, glints) {
		ctx.lineWidth = 1;
		if (!glints) {
			ctx.strokeStyle = `rgba(${inkRgb[0]},${inkRgb[1]},${inkRgb[2]},0.11)`;
			ctx.beginPath();
			for (const d of drops) {
				ctx.moveTo(d.x, d.y);
				ctx.lineTo(d.x - d.len * 0.12, d.y - d.len);
			}
			ctx.stroke();
			return;
		}
		// where a drop crosses the shell it catches the light, like lacquer
		ctx.strokeStyle = "rgba(255,255,255,0.75)";
		ctx.beginPath();
		for (const d of drops) {
			if (d.glint < 0.05) continue;
			const l = d.len * 0.55 * d.glint;
			ctx.moveTo(d.x, d.y);
			ctx.lineTo(d.x - l * 0.12, d.y - l);
		}
		ctx.stroke();
	}

	reset();

	return {
		params,
		resize(w, h) {
			const regen = Math.abs(w - width) > 1 || Math.abs(h - height) > 1;
			width = w;
			height = h;
			if (regen) seedRain();
		},
		/* Advance without drawing so the first frame already has skins aloft. */
		prewarm(seconds) {
			const step = 1 / 30;
			for (let t = 0; t < seconds; t += step) update(step);
		},
		update,
		draw,
		setPointer(nx, ny) {
			pointer.tx = Math.max(-1, Math.min(1, nx));
			pointer.ty = Math.max(-1, Math.min(1, ny));
			pointer.active = true;
		},
		releasePointer() {
			pointer.active = false;
		},
		set(next) {
			const reseed = next.seed !== undefined && next.seed !== params.seed;
			Object.assign(params, next);
			inkRgb = hexToRgb(params.ink);
			lacquerRgb = hexToRgb(params.lacquer);
			if (reseed || next.rain !== undefined) reset();
		},
		reset,
	};
}

/*
 * The stack: an exploded view of the work itself. Three lacquered slabs —
 * Interface, API, Model — float one above another. Requests fall through
 * them as cool packets, responses climb back as lacquer-red ones, and each
 * layer lights as traffic passes. Hover a slab and it lifts out towards you
 * under a light that follows the pointer, sending a burst through that layer;
 * click it for a bigger one. Three.js renders; GSAP times everything.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const W = 3; // slab width (x)
const D = 2; // slab depth (z)
const H = 0.1; // slab thickness
const INK = "rgba(233, 237, 241, ";
const RED = "#fa4f43";
const COOL = "#9fd2ff";

/* Light conditions for the stage, after the earlier Overcast / Dusk / Night. */
export const CONDITIONS = {
	overcast: {
		label: "Overcast",
		tone: "light",
		top: "#f1f2f1",
		bottom: "#c7cccf",
		glow: "#ffffff",
		key: ["#ffffff", 2.2],
		rim: ["#dce8ff", 3.5],
		hemi: ["#d9e2ea", 0.5],
		env: 0.35,
		room: 1,
		exposure: 1,
		shadow: 1,
		lane: "#5b6670",
	},
	dusk: {
		label: "Dusk",
		tone: "light",
		top: "#ead8cb",
		bottom: "#aaa0a7",
		glow: "#ffdcc4",
		key: ["#ffb27d", 3],
		rim: ["#8fb0ff", 4.5],
		hemi: ["#7f6f8a", 0.45],
		env: 0.3,
		room: 0.8,
		exposure: 0.96,
		shadow: 0.85,
		lane: "#6c6470",
	},
	night: {
		label: "Night",
		tone: "dark",
		top: "#1b1f26",
		bottom: "#06070a",
		glow: "#33425c",
		key: ["#a9bcff", 0.8],
		rim: ["#7d9bff", 6],
		hemi: ["#20283a", 0.4],
		env: 0.2,
		room: 0.22,
		exposure: 1.05,
		shadow: 0.25,
		lane: "#3a4250",
	},
};

/* ── printed tops (canvas textures) ────────────────────────────────── */

function printCanvas(draw) {
	const c = document.createElement("canvas");
	c.width = 1200;
	c.height = 800;
	const g = c.getContext("2d");
	g.lineJoin = "round";
	g.lineCap = "round";
	draw(g, c.width, c.height);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	return t;
}

function roundRect(g, x, y, w, h, r) {
	g.beginPath();
	g.roundRect(x, y, w, h, r);
}

const MONO = "ui-monospace, SFMono-Regular, Consolas, monospace";

function drawInterface(g, w, h) {
	g.strokeStyle = INK + "0.6)";
	g.lineWidth = 3;
	roundRect(g, 60, 60, w - 120, h - 120, 26);
	g.stroke();
	// window bar
	g.beginPath();
	g.moveTo(60, 130);
	g.lineTo(w - 60, 130);
	g.stroke();
	[100, 130, 160].forEach((x) => {
		g.beginPath();
		g.arc(x, 95, 8, 0, Math.PI * 2);
		g.stroke();
	});
	roundRect(g, w / 2 - 190, 78, 380, 34, 17);
	g.stroke();
	g.fillStyle = INK + "0.55)";
	g.font = `500 20px ${MONO}`;
	g.textAlign = "center";
	g.fillText("mayank--dev.me", w / 2, 102);
	// nav
	g.fillStyle = INK + "0.75)";
	g.fillRect(110, 170, 36, 36);
	[0, 1, 2].forEach((i) => g.fillRect(w - 420 + i * 110, 182, 80, 12));
	// hero
	g.fillStyle = INK + "0.9)";
	g.fillRect(110, 270, 560, 44);
	g.fillRect(110, 330, 420, 44);
	g.fillStyle = INK + "0.4)";
	[0, 1, 2].forEach((i) => g.fillRect(110, 410 + i * 26, 470 - i * 70, 12));
	g.fillStyle = RED;
	roundRect(g, 110, 510, 170, 52, 26);
	g.fill();
	g.strokeStyle = INK + "0.6)";
	roundRect(g, 300, 510, 150, 52, 26);
	g.stroke();
	// media block
	g.strokeStyle = INK + "0.5)";
	roundRect(g, 740, 260, 340, 310, 18);
	g.stroke();
	g.beginPath();
	g.moveTo(760, 540);
	g.lineTo(860, 430);
	g.lineTo(930, 500);
	g.lineTo(980, 450);
	g.lineTo(1060, 540);
	g.stroke();
	// card row
	[0, 1, 2, 3].forEach((i) => {
		roundRect(g, 110 + i * 245, 610, 215, 90, 14);
		g.stroke();
	});
}

function drawApi(g, w, h) {
	g.textAlign = "left";
	g.font = `500 30px ${MONO}`;
	g.fillStyle = INK + "0.5)";
	g.fillText("app = FastAPI()", 90, 130);
	g.strokeStyle = INK + "0.25)";
	g.lineWidth = 2;
	g.beginPath();
	g.moveTo(90, 165);
	g.lineTo(w - 90, 165);
	g.stroke();
	const rows = [
		["GET", "/projects", "200", 0.32],
		["POST", "/chat", "200", 0.78],
		["GET", "/health", "200", 0.12],
		["POST", "/prompts/run", "201", 0.55],
		["GET", "/sessions/{id}", "200", 0.24],
	];
	rows.forEach(([m, path, code, lat], i) => {
		const y = 240 + i * 105;
		const post = m === "POST";
		g.strokeStyle = post ? RED : COOL;
		g.lineWidth = 3;
		roundRect(g, 90, y - 38, 120, 52, 10);
		g.stroke();
		g.fillStyle = post ? RED : COOL;
		g.font = `600 26px ${MONO}`;
		g.fillText(m, 112, y - 3);
		g.fillStyle = INK + "0.9)";
		g.font = `500 34px ${MONO}`;
		g.fillText(path, 240, y);
		g.fillStyle = INK + "0.5)";
		g.font = `500 26px ${MONO}`;
		g.fillText(code, 760, y - 2);
		g.fillStyle = INK + "0.18)";
		g.fillRect(860, y - 18, 250, 12);
		g.fillStyle = INK + "0.7)";
		g.fillRect(860, y - 18, 250 * lat, 12);
	});
}

function drawModel(g, w, h) {
	// attention heat-grid
	const cols = 26;
	const rows = 11;
	const cell = 36;
	const x0 = (w - cols * cell) / 2;
	const y0 = 90;
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			const v = Math.max(0, Math.sin(c * 0.55 + r * 0.9) * Math.cos(c * 0.21 - r * 0.4));
			const diag = Math.exp(-(((c / cols) * rows - r) ** 2) / 1.6);
			const a = 0.06 + 0.5 * v * v + 0.55 * diag;
			g.fillStyle = diag > 0.6 && c % 3 === 0 ? RED : INK + Math.min(0.85, a).toFixed(2) + ")";
			g.fillRect(x0 + c * cell + 3, y0 + r * cell + 3, cell - 6, cell - 6);
		}
	}
	// token strip
	const tokens = ["You", "are", "a", "careful", "code", "reviewer", "."];
	g.font = `500 30px ${MONO}`;
	let x = 90;
	tokens.forEach((t, i) => {
		const tw = g.measureText(t).width + 36;
		g.strokeStyle = i === 3 ? RED : INK + "0.55)";
		g.lineWidth = 3;
		roundRect(g, x, 560, tw, 60, 12);
		g.stroke();
		g.fillStyle = i === 3 ? RED : INK + "0.85)";
		g.fillText(t, x + 18, 600);
		x += tw + 16;
	});
	g.fillStyle = INK + "0.45)";
	g.font = `500 24px ${MONO}`;
	g.fillText("system prompt  →  tokens  →  attention", 90, 690);
}

/* ── backdrop ──────────────────────────────────────────────────────── */

const backdropShader = {
	vertexShader: /* glsl */ `
		varying vec2 vUv;
		void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }
	`,
	fragmentShader: /* glsl */ `
		uniform vec3 uTop; uniform vec3 uBottom; uniform vec3 uGlow; uniform vec2 uCenter;
		uniform float uTime; uniform float uAspect;
		varying vec2 vUv;
		float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
		float noise(vec2 p) {
			vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
			return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
		}
		void main() {
			vec3 col = mix(uBottom, uTop, smoothstep(0.0, 1.0, vUv.y));
			vec2 c = (vUv - uCenter) * vec2(uAspect, 1.0);
			col = mix(col, uGlow, 0.5 * exp(-dot(c, c) * 2.6));
			float mist = noise(vUv * vec2(3.0 * uAspect, 2.0) + vec2(uTime * 0.015, -uTime * 0.01));
			col += (mist - 0.5) * 0.02;
			gl_FragColor = vec4(col, 1.0);
			#include <colorspace_fragment>
		}
	`,
};

function radialTexture(inner, outer) {
	const c = document.createElement("canvas");
	c.width = c.height = 128;
	const g = c.getContext("2d");
	const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
	grd.addColorStop(0, inner);
	grd.addColorStop(1, outer);
	g.fillStyle = grd;
	g.fillRect(0, 0, 128, 128);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

/* ── the scene ─────────────────────────────────────────────────────── */

export function createStack({ canvas, hero, labels = [], reduced, small, condition = "overcast" }) {
	const preset = CONDITIONS[condition] ?? CONDITIONS.overcast;
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
	const pmrem = new THREE.PMREMGenerator(renderer);
	const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
	scene.environment = envTarget.texture;
	scene.environmentIntensity = preset.room;

	const backdrop = new THREE.Mesh(
		new THREE.PlaneGeometry(2, 2),
		new THREE.ShaderMaterial({
			...backdropShader,
			uniforms: {
				uTop: { value: new THREE.Color(preset.top) },
				uBottom: { value: new THREE.Color(preset.bottom) },
				uGlow: { value: new THREE.Color(preset.glow) },
				uCenter: { value: new THREE.Vector2(0.65, 0.5) },
				uTime: { value: 0 },
				uAspect: { value: 1 },
			},
			depthWrite: false,
			depthTest: false,
			toneMapped: false,
		})
	);
	backdrop.frustumCulled = false;
	backdrop.renderOrder = -10;
	scene.add(backdrop);

	const key = new THREE.DirectionalLight(...preset.key);
	key.position.set(-4, 6, 5);
	const rim = new THREE.DirectionalLight(...preset.rim);
	rim.position.set(4, 2, -5);
	const hemi = new THREE.HemisphereLight(preset.hemi[0], "#0b0c0e", preset.hemi[1]);
	scene.add(key, rim, hemi);
	renderer.toneMappingExposure = preset.exposure;

	/* stack */
	const rig = new THREE.Group(); // placement + scroll
	const stack = new THREE.Group(); // pointer tilt
	rig.add(stack);
	scene.add(rig);

	const slabGeo = new RoundedBoxGeometry(W, H, D, 4, 0.06);
	const printGeo = new THREE.PlaneGeometry(W * 0.94, D * 0.94);
	const lacquer = new THREE.MeshPhysicalMaterial({
		color: "#0b0c0e",
		metalness: 0,
		roughness: 0.45,
		clearcoat: 0.7,
		clearcoatRoughness: 0.12,
		envMapIntensity: preset.env,
	});
	const prints = [drawInterface, drawApi, drawModel].map(printCanvas);
	const layers = prints.map((tex) => {
		const group = new THREE.Group();
		const slab = new THREE.Mesh(slabGeo, lacquer);
		const printMat = new THREE.MeshBasicMaterial({
			map: tex,
			transparent: true,
			toneMapped: false,
			depthWrite: false,
		});
		const print = new THREE.Mesh(printGeo, printMat);
		print.rotation.x = -Math.PI / 2;
		print.position.y = H / 2 + 0.002;
		group.add(slab, print);
		stack.add(group);
		return { group, slab, printMat, flash: 0, drop: 0, lift: 0, dim: 0 };
	});

	/* model core: a slow point-cloud sphere hovering on the bottom slab */
	const corePts = [];
	for (let i = 0; i < 520; i++) {
		const y = 1 - (i / 519) * 2;
		const r = Math.sqrt(1 - y * y);
		const th = i * 2.399963;
		corePts.push(Math.cos(th) * r, y, Math.sin(th) * r);
	}
	const coreGeo = new THREE.BufferGeometry();
	coreGeo.setAttribute("position", new THREE.Float32BufferAttribute(corePts, 3));
	const coreMat = new THREE.PointsMaterial({
		color: RED,
		size: small ? 0.035 : 0.028,
		transparent: true,
		opacity: 0.9,
		toneMapped: false,
		depthWrite: false,
	});
	const core = new THREE.Points(coreGeo, coreMat);
	core.scale.setScalar(0.3);
	layers[2].group.add(core);

	/* traffic lanes */
	const LANES = [
		[-1.05, -0.45],
		[-0.35, 0.4],
		[0.45, -0.2],
		[1.1, 0.5],
	];
	const laneMat = new THREE.LineDashedMaterial({
		color: preset.lane,
		dashSize: 0.04,
		gapSize: 0.06,
		transparent: true,
		opacity: 0.55,
	});
	const lanes = LANES.map(([x, z]) => {
		const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 1, z), new THREE.Vector3(x, -1, z)]);
		const l = new THREE.Line(g, laneMat);
		l.computeLineDistances();
		stack.add(l);
		return l;
	});

	/* packets */
	const glowTex = radialTexture("rgba(255,255,255,1)", "rgba(255,255,255,0)");
	const packetGeo = new THREE.SphereGeometry(0.035, 12, 12);
	const packets = Array.from({ length: 14 }, () => {
		const mat = new THREE.MeshBasicMaterial({ color: COOL, toneMapped: false });
		const mesh = new THREE.Mesh(packetGeo, mat);
		const glow = new THREE.Sprite(
			new THREE.SpriteMaterial({
				map: glowTex,
				color: COOL,
				blending: THREE.AdditiveBlending,
				transparent: true,
				depthWrite: false,
				opacity: 0.8,
			})
		);
		glow.scale.setScalar(0.32);
		mesh.add(glow);
		mesh.visible = false;
		stack.add(mesh);
		return { mesh, glow, t: 0, dir: 1, lane: 0, busy: false, hit: 0 };
	});

	/* contact shadow */
	const shadow = new THREE.Mesh(
		new THREE.PlaneGeometry(W * 1.9, D * 2.2),
		new THREE.MeshBasicMaterial({
			map: radialTexture("rgba(20,24,28,0.42)", "rgba(20,24,28,0)"),
			transparent: true,
			opacity: preset.shadow,
			depthWrite: false,
		})
	);
	shadow.rotation.x = -Math.PI / 2;
	stack.add(shadow);

	/* ── state ── */
	const state = { gap: 1.3, open: 0, px: 0, py: 0, exit: 0, dolly: 0 };
	const quickX = gsap.quickTo(state, "px", { duration: 1.3, ease: "power3.out" });
	const quickY = gsap.quickTo(state, "py", { duration: 1.3, ease: "power3.out" });

	const spread = () => state.gap + state.open;
	const layerY = (i) => (1 - i) * spread() + layers[i].drop;

	/* placement: the stack sits right of the hero copy on wide screens */
	let width = 1;
	let height = 1;
	let wide = true;
	const resize = () => {
		const r = canvas.getBoundingClientRect();
		width = Math.max(1, r.width);
		height = Math.max(1, r.height);
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		camera.updateProjectionMatrix();
		wide = camera.aspect > 1.1;
		backdrop.material.uniforms.uAspect.value = camera.aspect;
		backdrop.material.uniforms.uCenter.value.set(wide ? 0.66 : 0.5, wide ? 0.5 : 0.4);
	};
	resize();

	/* labels: project each slab's right edge to screen space */
	const anchor = new THREE.Vector3();
	const placeLabels = () => {
		layers.forEach((l, i) => {
			const el = labels[i];
			if (!el) return;
			anchor.set(W / 2 + 0.08, 0, -D / 2 + 0.2);
			l.group.localToWorld(anchor);
			anchor.project(camera);
			const x = (anchor.x * 0.5 + 0.5) * width;
			const y = (-anchor.y * 0.5 + 0.5) * height;
			el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
			el.style.opacity = String(Math.max(0, Math.min(1, (1 - l.drop) * (1 - state.exit * 1.6))));
		});
	};

	let elapsed = 0;
	const render = (dt) => {
		elapsed += dt;
		backdrop.material.uniforms.uTime.value = elapsed;

		rig.position.set(wide ? 1.15 : 0.2, wide ? -0.05 + state.exit * 1.2 : -0.75 + state.exit * 1.2, 0);
		const s = wide ? 0.88 : 0.6;
		rig.scale.setScalar(s);
		stack.rotation.y = -0.62 + state.px * 0.28 + state.exit * 0.6 + Math.sin(elapsed * 0.2) * 0.03;
		stack.rotation.x = state.py * 0.08;

		pick();
		layers.forEach((l, i) => {
			// a hovered slab lifts and slides out towards the viewer; the others step back
			l.group.position.y = layerY(i) + Math.sin(elapsed * 0.8 + i * 1.3) * 0.02 + l.lift * 0.24;
			l.group.position.z = l.lift * 0.32;
			l.group.rotation.x = -l.lift * 0.07;
			l.printMat.color.setScalar(1 + l.flash * 0.9 + l.lift * 0.35);
			l.printMat.opacity = 1 - l.dim * 0.5;
		});
		hoverLight.intensity = hover.light;
		lanes.forEach((ln) => {
			ln.position.y = 0;
			ln.scale.y = spread();
		});
		shadow.position.y = layerY(2) - 0.55;

		coreSpin += dt * (0.35 + hover.core * 2.2);
		core.rotation.y = coreSpin;
		core.position.y = 0.42 + Math.sin(elapsed * 1.1) * 0.03;

		packets.forEach((p) => {
			if (!p.busy) return;
			const [x, z] = LANES[p.lane];
			const top = layerY(0);
			const bottom = layerY(2) + 0.42;
			const y = p.dir > 0 ? top + (bottom - top) * p.t : bottom + (top - bottom) * p.t;
			p.mesh.position.set(x, y, z);
			// light the API layer as the packet passes through it
			const mid = layerY(1);
			if (Math.abs(y - mid) < 0.05 && !p.hit) {
				p.hit = 1;
				gsap.fromTo(layers[1], { flash: 0.8 }, { flash: 0, duration: 0.6, ease: "power2.out" });
			}
		});

		camera.position.set(state.px * 0.25, 4.6 - state.py * 0.2, 8.6 + state.dolly);
		camera.lookAt(0, -0.1 + state.exit * 0.6, 0);
		renderer.render(scene, camera);
		placeLabels();
	};

	/* traffic */
	let trafficCall = null;
	const send = () => {
		launch(Math.random() < 0.55);
		trafficCall = gsap.delayedCall(0.35 + Math.random() * 0.55, send);
	};
	/* one packet: a request falling (cool) or a response climbing (red) */
	function launch(down, lane = Math.floor(Math.random() * LANES.length), quick = false) {
		const p = packets.find((q) => !q.busy);
		if (p) {
			p.busy = true;
			p.hit = 0;
			p.dir = down ? 1 : -1;
			p.lane = lane;
			const color = down ? COOL : RED;
			p.mesh.material.color.set(color);
			p.glow.material.color.set(color);
			p.mesh.visible = true;
			const start = down ? 0 : 2;
			const end = down ? 2 : 0;
			gsap.fromTo(layers[start], { flash: 0.6 }, { flash: 0, duration: 0.7 });
			gsap.fromTo(
				p,
				{ t: 0 },
				{
					t: 1,
					duration: (quick ? 0.8 : 1.5) + Math.random() * 0.6,
					ease: "power1.inOut",
					onComplete: () => {
						p.busy = false;
						p.mesh.visible = false;
						gsap.fromTo(layers[end], { flash: 1 }, { flash: 0, duration: 0.8, ease: "power2.out" });
						if (end === 2) gsap.fromTo(core.scale, { x: 0.36, y: 0.36, z: 0.36 }, { x: 0.3, y: 0.3, z: 0.3, duration: 0.6 });
					},
				}
			);
		}
	}

	/* ── hover ── */
	const raycaster = new THREE.Raycaster();
	const ndc = new THREE.Vector2();
	const slabs = layers.map((l) => l.slab);
	const hover = { index: -1, light: 0, core: 0, x: 0, y: 0, active: false };
	let coreSpin = 0;
	const HOT = [COOL, "#c9d6ff", RED];
	const hoverLight = new THREE.PointLight(COOL, 0, 2.6, 1.6);
	stack.add(hoverLight);
	const local = new THREE.Vector3();

	function setHover(i) {
		if (i === hover.index) return;
		hover.index = i;
		layers.forEach((l, k) => {
			gsap.to(l, { lift: k === i ? 1 : 0, dim: i >= 0 && k !== i ? 1 : 0, duration: 0.6, ease: "power3.out", overwrite: "auto" });
			labels[k]?.classList.toggle("is-hot", k === i);
		});
		labels[0]?.parentElement?.classList.toggle("has-hot", i >= 0);
		hero.classList.toggle("is-over-stack", i >= 0);
		gsap.to(hover, { light: i >= 0 ? 2.4 : 0, core: i === 2 ? 1 : 0, duration: 0.5, overwrite: "auto" });
		if (i < 0) return;
		hoverLight.color.set(HOT[i]);
		gsap.fromTo(layers[i], { flash: 0.7 }, { flash: 0, duration: 0.8, ease: "power2.out" });
		// a short burst through the layer under the pointer
		for (let n = 0; n < 2; n++) gsap.delayedCall(n * 0.12, () => launch(i < 2, undefined, true));
	}

	/* raycast once a frame against the three slabs */
	function pick() {
		if (!hover.active) return setHover(-1);
		ndc.set((hover.x / width) * 2 - 1, -(hover.y / height) * 2 + 1);
		raycaster.setFromCamera(ndc, camera);
		const hit = raycaster.intersectObjects(slabs, false)[0];
		const i = hit ? slabs.indexOf(hit.object) : -1;
		setHover(i);
		if (hit) {
			// the light glides over the surface just above the pointer
			local.copy(hit.point);
			stack.worldToLocal(local);
			hoverLight.position.lerp(local.setY(local.y + 0.45), 0.25);
		}
	}

	function onClickStack(e) {
		if (hover.index < 0 || e.target.closest("a, button")) return;
		const i = hover.index;
		gsap.fromTo(layers[i], { flash: 1.2 }, { flash: 0, duration: 1, ease: "power2.out" });
		for (let n = 0; n < 6; n++) gsap.delayedCall(n * 0.08, () => launch(n % 2 === 0, n % LANES.length, true));
		if (i === 2 || Math.random() < 0.5)
			gsap.fromTo(core.scale, { x: 0.46, y: 0.46, z: 0.46 }, { x: 0.3, y: 0.3, z: 0.3, duration: 0.9, ease: "elastic.out(1, 0.5)" });
	}

	/* loop control */
	let running = false;
	let visible = true;
	const tick = (_t, deltaMS) => render(Math.min(deltaMS, 50) / 1000);
	const play = () => {
		if (running || reduced || !visible || document.hidden) return;
		running = true;
		gsap.ticker.add(tick);
		trafficCall?.resume();
	};
	const pause = () => {
		running = false;
		gsap.ticker.remove(tick);
		trafficCall?.pause();
	};

	const ro = new ResizeObserver(() => {
		resize();
		if (!running) render(0);
	});
	ro.observe(canvas);
	const io = new IntersectionObserver(([e]) => {
		visible = e.isIntersecting;
		visible ? play() : pause();
	});
	io.observe(canvas);
	const onVisibility = () => (document.hidden ? pause() : play());
	document.addEventListener("visibilitychange", onVisibility);
	const onPointer = (e) => {
		quickX((e.clientX / window.innerWidth) * 2 - 1);
		quickY((e.clientY / window.innerHeight) * 2 - 1);
		const r = canvas.getBoundingClientRect();
		hover.x = e.clientX - r.left;
		hover.y = e.clientY - r.top;
		// the hero's own words, links and buttons win over the slabs behind them
		hover.active = !e.target.closest("a, button, .hero-title, .hero-lede");
	};
	const onLeave = () => {
		quickX(0);
		quickY(0);
		hover.active = false;
	};
	if (!reduced) {
		hero.addEventListener("pointermove", onPointer, { passive: true });
		hero.addEventListener("pointerleave", onLeave);
		hero.addEventListener("click", onClickStack);
	}

	const ctx = gsap.context(() => {
		if (reduced) return;
		// assembly: layers drop into place top to bottom, then traffic starts
		layers.forEach((l) => (l.drop = 4));
		gsap.to(layers, { drop: 0, duration: 1.6, ease: "expo.out", stagger: 0.16, delay: 0.15 });
		gsap.fromTo(state, { dolly: 2.4 }, { dolly: 0, duration: 2.6, ease: "expo.out" });
		gsap.fromTo(state, { gap: 1.6 }, { gap: 1.3, duration: 2.4, ease: "expo.out", delay: 0.3 });
		trafficCall = gsap.delayedCall(1.6, send);

		// scroll: the stack opens up and turns as the hero leaves
		ScrollTrigger.create({
			trigger: hero,
			start: "top top",
			end: "bottom top",
			scrub: 0.6,
			onUpdate: (self) => {
				state.exit = self.progress;
				state.open = self.progress * 0.75;
			},
		});
	});

	render(0);
	play();

	/* light conditions: every colour and intensity tweens together */
	const tint = (color, hex, vars) => {
		const c = new THREE.Color(hex);
		gsap.to(color, { r: c.r, g: c.g, b: c.b, ...vars });
	};
	const setCondition = (name) => {
		const p = CONDITIONS[name];
		if (!p) return;
		const vars = {
			duration: reduced ? 0 : 1.4,
			ease: "power2.inOut",
			overwrite: "auto",
			onUpdate: () => !running && render(0),
		};
		const u = backdrop.material.uniforms;
		tint(u.uTop.value, p.top, vars);
		tint(u.uBottom.value, p.bottom, vars);
		tint(u.uGlow.value, p.glow, vars);
		tint(key.color, p.key[0], vars);
		tint(rim.color, p.rim[0], vars);
		tint(hemi.color, p.hemi[0], vars);
		tint(laneMat.color, p.lane, vars);
		gsap.to(key, { intensity: p.key[1], ...vars });
		gsap.to(rim, { intensity: p.rim[1], ...vars });
		gsap.to(hemi, { intensity: p.hemi[1], ...vars });
		gsap.to(lacquer, { envMapIntensity: p.env, ...vars });
		gsap.to(scene, { environmentIntensity: p.room, ...vars });
		gsap.to(renderer, { toneMappingExposure: p.exposure, ...vars });
		gsap.to(shadow.material, { opacity: p.shadow, ...vars });
		if (reduced) render(0);
	};

	return {
		setCondition,
		dispose() {
			pause();
			trafficCall?.kill();
			ctx.revert();
			gsap.killTweensOf([state, ...layers, ...packets, core.scale, hover]);
			const u = backdrop.material.uniforms;
			gsap.killTweensOf([scene, key, rim, hemi, lacquer, renderer, shadow.material, key.color, rim.color, hemi.color, laneMat.color, u.uTop.value, u.uBottom.value, u.uGlow.value]);
			ro.disconnect();
			io.disconnect();
			document.removeEventListener("visibilitychange", onVisibility);
			hero.removeEventListener("pointermove", onPointer);
			hero.removeEventListener("pointerleave", onLeave);
			hero.removeEventListener("click", onClickStack);
			hero.classList.remove("is-over-stack");
			scene.traverse((o) => {
				o.geometry?.dispose();
				const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
				mats.forEach((m) => {
					m.map?.dispose();
					m.dispose();
				});
			});
			prints.forEach((t) => t.dispose());
			glowTex.dispose();
			envTarget.dispose();
			pmrem.dispose();
			renderer.dispose();
		},
	};
}

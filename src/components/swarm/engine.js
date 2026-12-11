/*
 * Swarm: the page blanks, a crew of multiplayer-style cursors (one per tool
 * in the stack) circles the mark, fans out and rebuilds the whole page in
 * front of the visitor. Work unlocks top-down as you scroll; the faster you
 * scroll the more cursors join, and anything scrolled past is finished at
 * once so the swarm keeps up. When everything is built they flock to you.
 *
 * Build vocabulary: crosshair boxes with a gray placeholder and live W × H,
 * images that sweep in, pen-tool lines for borders, I-beam typing (big
 * headings start at 18px and step up), ⌥-drag duplicates with red spacing
 * measurements, rulers, and red guides dragged out to the column edges.
 *
 * Inspired by Swarm Rebuild (DhvanilPatel/swarm-cursors) and Joel Califa's
 * Swarm; this implementation is written from scratch for this site.
 */
import gsap from "gsap";

const CREW = [
	["React", "#3d8bff"],
	["FastAPI", "#22b07d"],
	["Prompt", "#fa4f43"],
	["Next.js", "#e8e2d6"],
	["Python", "#f5a524"],
	["Tailwind", "#14b8c4"],
	["Node.js", "#5fbf4a"],
	["Three.js", "#a67cff"],
	["GSAP", "#b4e33d"],
	["MongoDB", "#2f9e6e"],
	["TypeScript", "#2f74c0"],
	["Redux", "#8b5cf6"],
	["Firebase", "#ffb020"],
	["Express", "#9aa3ad"],
	["Jest", "#c2410c"],
	["shadcn/ui", "#f4f4f5"],
	["LLM", "#ff6fb1"],
	["JavaScript", "#facc15"],
];

const SHAPES = {
	arrow: {
		hot: [3, 2],
		svg: (c) =>
			`<path d="M3 2 L3 18.5 L7.4 14.3 L10.3 21 L13.4 19.7 L10.5 13.1 L16.6 13.1 Z" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>`,
	},
	dup: {
		hot: [3, 2],
		svg: (c) =>
			`<path d="M7 6 L7 22.5 L11.4 18.3 L14.3 25 L17.4 23.7 L14.5 17.1 L20.6 17.1 Z" fill="#fff" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/><path d="M3 2 L3 18.5 L7.4 14.3 L10.3 21 L13.4 19.7 L10.5 13.1 L16.6 13.1 Z" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>`,
	},
	cross: {
		hot: [12, 12],
		svg: (c) =>
			`<path d="M12 3V21M3 12H21" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M12 3V21M3 12H21" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
	},
	pen: {
		hot: [3, 21],
		svg: (c) =>
			`<path d="M3 21 L6 13 L15 4 L20 9 L11 18 Z" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 21 L8.4 15.6" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><circle cx="9.4" cy="14.6" r="1.4" fill="#fff"/>`,
	},
	text: {
		hot: [12, 12],
		svg: (c) =>
			`<path d="M9 4h6M9 20h6M12 4v16" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M9 4h6M9 20h6M12 4v16" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
	},
};

/* never part of the build */
const SKIP =
	".stage, .guides, .opening, .stack-labels, .swarm, .swarm-tools, .work-preview, dialog, script, style, noscript, .sr-only, .skip";
const INLINE = new Set(["SPAN", "A", "EM", "STRONG", "B", "I", "BR", "CODE", "SMALL", "svg"]);
/* left edges that get a red guide dragged out to them */
const GUIDES = [".hero-copy", ".identity", ".body-main"];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const inkFor = (hex) => {
	const n = parseInt(hex.slice(1), 16);
	const l = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
	return l > 150 ? "#14171a" : "#ffffff";
};
const clear = (c) => c === "transparent" || /rgba\(.*,\s*0\)$/.test(c);
const CANCEL = Symbol("cancel");

/* ── reading the page ─────────────────────────────────────────────── */

const SIDES = ["Top", "Right", "Bottom", "Left"];

function boxy(cs) {
	const allBorders = SIDES.every((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none");
	return !clear(cs.backgroundColor) || cs.backgroundImage !== "none" || cs.boxShadow !== "none" || allBorders;
}

function oneSide(cs) {
	const sides = SIDES.filter(
		(s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none" && !clear(cs[`border${s}Color`])
	);
	return sides.length === 1 ? sides[0].toLowerCase() : null;
}

function inlineOnly(el) {
	return [...el.children].every(
		(c) => INLINE.has(c.tagName) && (c.tagName === "svg" || (!boxy(getComputedStyle(c)) && inlineOnly(c)))
	);
}
const textLeaf = (el) => el.textContent.trim().length > 0 && inlineOnly(el);

const groupKey = (el) =>
	el.tagName +
	"|" +
	[...el.classList]
		.filter((c) => !/^(selected|on|is-.*|sw-.*)$/.test(c))
		.sort()
		.join(".");

export function createSwarm({ layer, sound, mark, onState = () => {} }) {
	const W = () => window.innerWidth;
	const H = () => window.innerHeight;
	const pan = (x) => clamp((x / W()) * 2 - 1, -1, 1);
	const html = document.documentElement;

	let run = 0;
	let active = false;
	let building = false;
	let speed = 1.5;
	let tour = false;
	let resumeAt = 0; // when a tour paused by the visitor's own scrolling picks up again
	let elapsed = 0;
	let tasks = [];
	let activeCount = 6;
	let scrollV = 0;
	let lastScroll = window.scrollY;
	let frame = 0;
	let phase = "idle"; // idle | orbit | build | done
	const mouse = { x: 0, y: 0, t: -Infinity };

	/* element rects, read at most once per frame (avoids layout thrash with 18 busy cursors) */
	const rects = new Map();
	const rectOf = (el) => {
		let r = rects.get(el);
		if (!r) {
			r = el.getBoundingClientRect();
			rects.set(el, r);
		}
		return r;
	};
	const clearRects = () => rects.clear();
	let readyNow = [];
	const drawn = new Set(); // overlay pieces, some pinned to an element

	/* overlay furniture */
	const svgNS = "http://www.w3.org/2000/svg";
	const ink = document.createElementNS(svgNS, "svg");
	ink.setAttribute("class", "sw-ink");
	layer.appendChild(ink);
	const rulers = document.createElement("div");
	rulers.className = "sw-rulers";
	rulers.innerHTML = '<i class="sw-ruler-top"></i><i class="sw-ruler-left"></i>';
	layer.appendChild(rulers);
	const emblem = document.createElement("img");
	emblem.className = "sw-mark";
	emblem.alt = "";
	if (mark) emblem.src = mark;
	layer.appendChild(emblem);

	/* ── agents ── */
	const agents = CREW.map(([name, color], i) => {
		const el = document.createElement("div");
		el.className = "sw-agent";
		el.style.setProperty("--c", color);
		el.style.setProperty("--tag-ink", inkFor(color));
		el.innerHTML = `<svg class="sw-cursor" width="26" height="26" viewBox="0 0 26 26"></svg><span class="sw-tag">${name}</span>`;
		layer.appendChild(el);
		const a = {
			i,
			name,
			color,
			el,
			svg: el.firstChild,
			shape: "",
			x: -100,
			y: -100,
			vx: 0,
			vy: 0,
			busy: false, // working its own task
			lent: false, // helping a crewmate (pen letters)
			tween: null,
			dir: i % 2 ? 1 : -1,
			seed: Math.random() * 100,
			ring: 46 + (i % 6) * 13,
		};
		setShape(a, "arrow");
		return a;
	});

	function setShape(a, s) {
		if (a.shape === s) return;
		a.shape = s;
		const { hot, svg } = SHAPES[s];
		a.svg.innerHTML = svg(a.color);
		a.svg.style.transform = `translate(${-hot[0]}px, ${-hot[1]}px)`;
	}

	const guard = (token) => {
		if (token !== run) throw CANCEL;
	};
	const wait = (ms) => new Promise((r) => window.setTimeout(r, ms / speed));
	const tweenP = (target, { agent, duration, ...vars }) =>
		new Promise((resolve) => {
			const t = gsap.to(target, { ...vars, duration: duration / speed, onComplete: resolve, onInterrupt: resolve });
			if (agent) agent.tween = t;
		});

	function moveTo(a, x, y, { duration, ease = "power2.inOut" } = {}) {
		const sx = a.x;
		const sy = a.y;
		const dx = x - sx;
		const dy = y - sy;
		const d = Math.hypot(dx, dy);
		if (d < 1) return Promise.resolve();
		const bend = (Math.random() - 0.5) * Math.min(140, d * 0.3);
		const cx = sx + dx / 2 - (dy / d) * bend;
		const cy = sy + dy / 2 + (dx / d) * bend;
		const p = { t: 0 };
		a.tween?.kill();
		return tweenP(p, {
			t: 1,
			duration: duration ?? 0.26 + Math.min(0.8, d / 1900),
			ease,
			agent: a,
			onUpdate() {
				const t = p.t;
				const u = 1 - t;
				a.x = u * u * sx + 2 * u * t * cx + t * t * x;
				a.y = u * u * sy + 2 * u * t * cy + t * t * y;
			},
		});
	}

	/* the on-screen part of an element, so huge boxes are dragged where you can see them */
	function visible(r) {
		const top = clamp(r.top, -2, H());
		const bottom = clamp(r.bottom, top, H() + 2);
		return { left: r.left, top, width: r.width, height: bottom - top };
	}

	function makeBox(a, kind) {
		const b = document.createElement("div");
		b.className = `sw-box ${kind}`;
		b.style.setProperty("--c", a.color);
		b.style.setProperty("--tag-ink", inkFor(a.color));
		b.innerHTML = '<span class="sw-badge"></span>';
		layer.insertBefore(b, ink);
		drawn.add(b);
		return b;
	}
	function placeBox(b, x, y, w, h, label = true) {
		b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
		b.style.width = `${Math.max(0, w).toFixed(1)}px`;
		b.style.height = `${Math.max(0, h).toFixed(1)}px`;
		if (label) b.firstChild.textContent = `${Math.round(w)} × ${Math.round(h)}`;
	}
	/* the overlay is fixed to the screen: anything drawn on an element has to follow it as the page scrolls */
	function pinBox(b, el) {
		const ghost = b.classList.contains("is-ghost");
		b._pin = () => {
			const r = ghost ? rectOf(el) : visible(rectOf(el));
			placeBox(b, r.left, r.top, r.width, r.height, !ghost);
		};
	}
	function release(node, el, delay = 0.2) {
		if (el) pinBox(node, el);
		node.classList.add("is-done");
		gsap.to(node, {
			autoAlpha: 0,
			duration: 0.35,
			delay: delay / speed,
			onComplete() {
				node.remove();
				drawn.delete(node);
			},
		});
	}

	// state lives in data attributes: React rewrites className on re-render
	const turnOn = (el) => el.setAttribute("data-sw-on", "");
	const noteFor = (a, el, lift = 0, vel) => {
		const r = rectOf(el);
		sound.place({ area: r.width * r.height, x01: (r.left + r.width / 2) / W(), pan: pan(a.x), lift, vel });
	};

	/* ── blueprint ─────────────────────────────────────────────────── */

	function blueprint() {
		const list = [];
		const mk = (kind, el, parent, extra = {}) => {
			const t = { id: list.length, kind, el, parent, state: "todo", deps: [], ...extra };
			if (parent) t.deps.push(parent);
			list.push(t);
			if (kind === "line") el.setAttribute("data-sw-line", extra.side);
			else el.setAttribute("data-sw", kind);
			return t;
		};

		const visit = (el, parent) => {
			if (el.matches(SKIP)) return;
			const cs = getComputedStyle(el);
			if (cs.display === "none" || cs.visibility === "hidden") return;
			const r = rectOf(el);
			if (r.width < 1 || r.height < 1) return;

			let kind = null;
			if (el.classList.contains("hero-title")) kind = "pen";
			else if (el.tagName === "IMG" || (el.tagName === "FIGURE" && el.querySelector("img"))) kind = "media";
			else {
				const isBox = boxy(cs);
				const leaf = textLeaf(el);
				if (isBox && leaf) kind = "rect";
				else if (isBox) kind = "box";
				else if (leaf) kind = "text";
			}

			let task = parent;
			if (kind) task = mk(kind, el, parent);
			else {
				const side = oneSide(cs);
				if (side) mk("line", el, parent, { side });
			}
			if (kind && kind !== "box") return;

			// repeated siblings: build the first, ⌥-drag copies of it for the rest
			const kids = [...el.children];
			const counts = new Map();
			kids.forEach((k) => counts.set(groupKey(k), (counts.get(groupKey(k)) || 0) + 1));
			const masters = new Map();
			kids.forEach((k) => {
				const key = groupKey(k);
				const n = counts.get(key);
				const dupable =
					n >= 2 &&
					!/^(P|H\d|SECTION|ARTICLE|ASIDE|MAIN|DIV)$/.test(k.tagName) &&
					(k.classList.length > 0 || n >= 3 || k.tagName === "LI");
				if (dupable && masters.has(key) && !k.matches(SKIP)) {
					const kr = rectOf(k);
					if (kr.width < 1 || kr.height < 1) return;
					const master = masters.get(key);
					const dup = mk("dup", k, task, { master });
					dup.deps.push(...list.filter((t) => t !== dup && (t.el === master || master.contains(t.el))));
					return;
				}
				if (dupable) masters.set(key, k);
				visit(k, task);
			});
		};

		const nav = document.querySelector(".site-nav .nav");
		const mail = document.querySelector(".site-nav .pill-link");
		if (nav) visit(nav, null);
		if (mail) visit(mail, null);
		const main = document.querySelector("main");
		if (main) [...main.children].forEach((c) => visit(c, null));

		// a guide goes in just before the first task inside its column
		GUIDES.forEach((sel) => {
			const el = document.querySelector(sel);
			if (!el) return;
			const at = list.findIndex((t) => el.contains(t.el));
			const g = { kind: "guide", el, parent: null, state: "todo", deps: [] };
			if (at < 0) list.push(g);
			else list.splice(at, 0, g);
		});
		list.forEach((t, i) => (t.id = i));
		return list;
	}

	function resetPage() {
		document.querySelectorAll("[data-sw], [data-sw-line], [data-sw-on], [data-sw-line-on]").forEach((el) => {
			el.removeAttribute("data-sw");
			el.removeAttribute("data-sw-line");
			el.removeAttribute("data-sw-on");
			el.removeAttribute("data-sw-line-on");
			el.style.clipPath = "";
			el.style.fontSize = "";
		});
		document.querySelectorAll(".hero-title path").forEach((p) => (p.style.strokeDashoffset = ""));
	}

	/* ── build actions ─────────────────────────────────────────────── */

	async function dragBox(a, el, token, kind) {
		const r0 = visible(rectOf(el));
		if (a.shape !== "text") setShape(a, "cross");
		await moveTo(a, r0.left, r0.top);
		guard(token);
		sound.click(pan(a.x));
		const b = makeBox(a, kind);
		placeBox(b, r0.left, r0.top, 0, 0); // start at the corner, never at 0,0
		const p = { t: 0 };
		await tweenP(p, {
			t: 1,
			duration: clamp(0.3 + Math.sqrt(r0.width * r0.height) / 1200, 0.35, 0.9),
			ease: "power2.inOut",
			agent: a,
			onUpdate() {
				const r = visible(rectOf(el));
				placeBox(b, r.left, r.top, r.width * p.t, r.height * p.t);
				a.x = r.left + r.width * p.t;
				a.y = r.top + r.height * p.t;
			},
		});
		pinBox(b, el); // stays with the element while it is typed or filled
		guard(token);
		sound.click(pan(a.x), true);
		return b;
	}

	async function doRect(a, t, token) {
		const b = await dragBox(a, t.el, token, "is-fill");
		turnOn(t.el);
		noteFor(a, t.el);
		if (t.kind === "media") {
			gsap.fromTo(
				t.el,
				{ clipPath: "inset(0% 0% 100% 0%)" },
				{ clipPath: "inset(0% 0% 0% 0%)", duration: 0.7 / speed, ease: "power2.inOut", clearProps: "clipPath" }
			);
		}
		release(b, t.el, 0.15);
		setShape(a, "arrow");
	}

	async function doText(a, t, token) {
		const el = t.el;
		const big = parseFloat(getComputedStyle(el).fontSize) >= 30;
		if (big) el.style.fontSize = "18px";
		// measure every character without touching the DOM
		const chars = [];
		const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
		const range = document.createRange();
		const box = el.getBoundingClientRect(); // fresh: font size just changed
		while (walker.nextNode()) {
			const node = walker.currentNode;
			for (let i = 0; i < node.data.length; i++) {
				range.setStart(node, i);
				range.setEnd(node, i + 1);
				const rr = range.getClientRects()[0];
				if (rr) chars.push({ x: rr.right - box.left, top: rr.top - box.top, bottom: rr.bottom - box.top, ch: node.data[i] });
			}
		}
		const caret = document.createElement("div");
		caret.className = "sw-caret";
		caret.style.setProperty("--c", a.color);
		let b = null;
		try {
			setShape(a, "text");
			b = await dragBox(a, el, token, "is-text");
			if (!chars.length) return;
			el.style.clipPath = "inset(0 100% 100% 0)";
			turnOn(el);
			layer.appendChild(caret);
			drawn.add(caret);
			const w = box.width + 40;
			const chunk = Math.max(1, Math.ceil(chars.length / 110));
			for (let i = chunk - 1; ; i = Math.min(i + chunk, chars.length - 1)) {
				guard(token);
				const c = chars[i];
				// every finished line, plus the current line up to the caret
				el.style.clipPath = `polygon(-20px -20px, ${w}px -20px, ${w}px ${c.top}px, ${c.x}px ${c.top}px, ${c.x}px ${c.bottom + 4}px, -20px ${c.bottom + 4}px)`;
				const live = rectOf(el);
				const cx = live.left + c.x;
				const cy = live.top + c.top;
				caret.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
				caret.style.height = `${(c.bottom - c.top).toFixed(1)}px`;
				a.x = cx + 3;
				a.y = cy + (c.bottom - c.top) * 0.55;
				sound.key(pan(a.x), c.ch === " ");
				if (i >= chars.length - 1) break;
				await wait(/[,.:?]/.test(c.ch) ? 120 : 24 + Math.random() * 22);
			}
			el.style.clipPath = "";
			caret.remove();
			if (big) {
				// headings are typed at 18px, then stepped up to size
				el.style.fontSize = "";
				const full = parseFloat(getComputedStyle(el).fontSize);
				const steps = 6;
				for (let s = 1; s <= steps; s++) {
					guard(token);
					el.style.fontSize = `${18 + ((full - 18) * s) / steps}px`;
					const r = el.getBoundingClientRect(); // fresh: font size just changed
					a.x = r.right;
					a.y = r.bottom;
					sound.grow(s, pan(a.x));
					await wait(80);
				}
			}
			noteFor(a, el, 0, 0.1);
		} finally {
			caret.remove();
			drawn.delete(caret);
			el.style.clipPath = "";
			el.style.fontSize = "";
			turnOn(el);
			if (b) release(b, el, 0.1);
			setShape(a, "arrow");
		}
	}

	async function doLine(a, t, token) {
		const side = t.side;
		const ends = () => {
			const r = rectOf(t.el);
			if (side === "bottom") return [r.left, r.bottom - 0.5, r.right, r.bottom - 0.5];
			if (side === "top") return [r.left, r.top + 0.5, r.right, r.top + 0.5];
			if (side === "left") return [r.left + 0.5, r.top, r.left + 0.5, r.bottom];
			return [r.right - 0.5, r.top, r.right - 0.5, r.bottom];
		};
		const [x1, y1, x2, y2] = ends();
		setShape(a, "pen");
		await moveTo(a, x1, y1);
		guard(token);
		sound.click(pan(a.x));
		const g = document.createElementNS(svgNS, "g");
		g.setAttribute("class", "sw-pen");
		g.style.setProperty("--c", a.color);
		g.innerHTML = "<line></line><rect width='6' height='6'></rect><rect width='6' height='6'></rect>";
		ink.appendChild(g);
		const [line, ra, rb] = g.children;
		const drawLine = (k) => {
			const [sx, sy, ex, ey] = ends();
			const x = sx + (ex - sx) * k;
			const y = sy + (ey - sy) * k;
			line.setAttribute("x1", sx);
			line.setAttribute("y1", sy);
			line.setAttribute("x2", x);
			line.setAttribute("y2", y);
			ra.setAttribute("x", sx - 3);
			ra.setAttribute("y", sy - 3);
			rb.setAttribute("x", x - 3);
			rb.setAttribute("y", y - 3);
			return [x, y];
		};
		drawn.add(g);
		const p = { t: 0 };
		await tweenP(p, {
			t: 1,
			duration: clamp(Math.hypot(x2 - x1, y2 - y1) / 1100, 0.35, 0.95),
			ease: "power1.inOut",
			agent: a,
			onUpdate() {
				[a.x, a.y] = drawLine(p.t);
			},
		});
		guard(token);
		sound.click(pan(a.x), true);
		t.el.setAttribute("data-sw-line-on", "");
		noteFor(a, t.el, 2, 0.08);
		g._pin = () => drawLine(1);
		gsap.to(g, {
			opacity: 0,
			duration: 0.3,
			delay: 0.1,
			onComplete: () => {
				g.remove();
				drawn.delete(g);
			},
		});
		setShape(a, "arrow");
	}

	async function doDup(a, t, token) {
		const master = t.master;
		const m0 = rectOf(master);
		setShape(a, "dup");
		const gx = m0.width * 0.5;
		const gy = m0.height * 0.5;
		await moveTo(a, m0.left + gx, m0.top + gy);
		guard(token);
		sound.click(pan(a.x));
		const ghost = makeBox(a, "is-ghost");
		const gap = document.createElement("div");
		gap.className = "sw-gap";
		gap.innerHTML = '<span class="sw-badge"></span>';
		layer.insertBefore(gap, ink);
		drawn.add(gap);
		const placeDup = dupPlacer(master, t.el, ghost, gap, gx, gy);
		placeDup(0);
		const p = { t: 0 };
		await tweenP(p, {
			t: 1,
			duration: 0.5,
			ease: "power2.inOut",
			agent: a,
			onUpdate() {
				[a.x, a.y] = placeDup(p.t);
			},
		});
		guard(token);
		sound.click(pan(a.x), true);
		turnOn(t.el);
		noteFor(a, t.el, 1);
		release(ghost, t.el, 0.1);
		gap._pin = () => placeDup(1, true);
		gsap.to(gap, {
			autoAlpha: 0,
			duration: 0.3,
			delay: 0.15,
			onComplete: () => {
				gap.remove();
				drawn.delete(gap);
			},
		});
		setShape(a, "arrow");
	}

	function dupPlacer(master, el, ghost, gap, gx, gy) {
		return (k, gapOnly = false) => {
			const m = rectOf(master);
			const d = rectOf(el);
			const x = m.left + (d.left - m.left) * k;
			const y = m.top + (d.top - m.top) * k;
			if (!gapOnly) placeBox(ghost, x, y, d.width, d.height, false);
			// red spacing from the master to the copy
			const vertical = Math.abs(d.top - m.top) > Math.abs(d.left - m.left);
			const from = vertical ? m.bottom : m.right;
			const len = Math.max(0, (vertical ? y : x) - from);
			gap.style.transform = vertical
				? `translate(${(x + d.width / 2).toFixed(1)}px, ${from.toFixed(1)}px)`
				: `translate(${from.toFixed(1)}px, ${(y + d.height / 2).toFixed(1)}px)`;
			gap.style.width = vertical ? "1px" : `${len.toFixed(1)}px`;
			gap.style.height = vertical ? `${len.toFixed(1)}px` : "1px";
			gap.firstChild.textContent = `${Math.round(len)}`;
			return [x + gx, y + gy];
		};
	}

	async function doPen(a, t, token) {
		turnOn(t.el);
		const paths = [...t.el.querySelectorAll("path")];
		paths.forEach((p) => (p.style.strokeDashoffset = "1.02"));
		// this cursor takes the first letter; free crewmates take the rest
		const helpers = agents.filter((b) => b !== a && !b.busy && !b.lent).slice(0, paths.length - 1);
		helpers.forEach((b) => (b.lent = true));
		const crew = [a, ...helpers];
		try {
			// each cursor draws its letters in turn
			await Promise.all(
				crew.map(async (c, ci) => {
					for (let i = ci; i < paths.length; i += crew.length) await penLetter(c, paths[i], token, i);
				})
			);
		} finally {
			helpers.forEach((b) => {
				b.lent = false;
				setShape(b, "arrow");
			});
		}
	}

	async function penLetter(a, path, token, i) {
		const len = path.getTotalLength();
		const at = (l) => {
			const pt = path.getPointAtLength(l);
			return new DOMPoint(pt.x, pt.y).matrixTransform(path.getScreenCTM());
		};
		setShape(a, "pen");
		const s = at(0);
		await moveTo(a, s.x, s.y);
		guard(token);
		sound.click(pan(a.x));
		const px = len * path.getScreenCTM().a;
		const p = { t: 0 };
		let lx = a.x;
		let ly = a.y;
		await tweenP(p, {
			t: 1,
			duration: clamp(px / 480, 0.5, 1.5),
			ease: "power1.inOut",
			agent: a,
			onUpdate() {
				const q = at(p.t * len);
				sound.scratch(Math.min(1, Math.hypot(q.x - lx, q.y - ly) / 7));
				lx = a.x = q.x;
				ly = a.y = q.y;
				path.style.strokeDashoffset = String(1.02 * (1 - p.t));
			},
		});
		sound.scratch(0);
		guard(token);
		path.style.strokeDashoffset = "0";
		sound.place({ area: 9000, x01: a.x / W(), pan: pan(a.x), lift: i });
	}

	async function doGuide(a, t, token) {
		const line = document.createElement("div");
		line.className = "sw-guide";
		line.innerHTML = '<span class="sw-badge"></span>';
		layer.insertBefore(line, ink);
		drawn.add(line);
		setShape(a, "arrow");
		const y = clamp(a.y, 120, H() - 120);
		await moveTo(a, 9, y);
		guard(token);
		sound.click(pan(a.x));
		const p = { t: 0 };
		await tweenP(p, {
			t: 1,
			duration: 0.5,
			ease: "power3.inOut",
			agent: a,
			onUpdate() {
				const x = rectOf(t.el).left * p.t;
				line.style.transform = `translateX(${x.toFixed(1)}px)`;
				line.firstChild.textContent = `${Math.round(x)}`;
				line.firstChild.style.top = `${y}px`;
				a.x = x;
				a.y = y;
			},
		});
		guard(token);
		line._guide = true;
		line._pin = () => (line.style.transform = `translateX(${rectOf(t.el).left.toFixed(1)}px)`);
		sound.snap(pan(a.x));
	}

	function instant(t) {
		if (t.kind === "line") t.el.setAttribute("data-sw-line-on", "");
		else if (t.kind === "pen") {
			turnOn(t.el);
			t.el.querySelectorAll("path").forEach((p) => (p.style.strokeDashoffset = "0"));
		} else if (t.kind !== "guide") turnOn(t.el);
	}

	async function perform(a, t, token) {
		// scrolled past: finish it at once so the swarm keeps up with you
		if (t.kind !== "guide" && rectOf(t.el).bottom < -30) return instant(t);
		switch (t.kind) {
			case "box":
			case "rect":
			case "media":
				return doRect(a, t, token);
			case "text":
				return doText(a, t, token);
			case "line":
				return doLine(a, t, token);
			case "dup":
				return doDup(a, t, token);
			case "pen":
				return doPen(a, t, token);
			case "guide":
				return doGuide(a, t, token);
		}
	}

	/* ── scheduling ── */

	const depsDone = (t) => t.state === "todo" && t.deps.every((d) => d.state === "done");
	// on tour the crew only works on what is on screen, so the camera and the cursors stay together
	const reach = (t) => (t.kind === "guide" ? H() * 0.6 : tour ? H() * 0.85 : H() + 40);
	const ready = (t) => depsDone(t) && rectOf(t.el).top < reach(t);
	const refreshReady = () => (readyNow = tasks.filter(ready));

	async function worker(a, token) {
		for (;;) {
			guard(token);
			if (tasks.every((t) => t.state === "done")) return;
			if (a.lent || a.i >= activeCount) {
				await wait(80);
				continue;
			}
			const t = readyNow.find((x) => x.state === "todo");
			if (!t) {
				await wait(50);
				continue;
			}
			t.state = "taken";
			a.busy = true;
			try {
				await perform(a, t, token);
			} finally {
				instant(t);
				t.state = "done";
				a.busy = false;
			}
		}
	}

	async function build() {
		const token = ++run;
		building = true;
		phase = "orbit";
		html.classList.add("swarm-build");
		resetPage();
		tasks = blueprint();
		html.classList.add("swarm-ready");
		onState({ building: true });

		// cursors arrive from every edge and circle the mark
		agents.forEach((a, i) => {
			a.tween?.kill();
			a.busy = a.lent = false;
			const ang = (i / agents.length) * Math.PI * 2;
			a.x = W() / 2 + Math.cos(ang) * W() * 0.42;
			a.y = H() / 2 + Math.sin(ang) * H() * 0.48;
			a.vx = a.vy = 0;
		});
		rulers.classList.add("is-in");
		emblem.classList.add("is-in");
		sound.swell();
		try {
			await document.fonts?.ready;
			await wait(1500);
			guard(token);
			emblem.classList.remove("is-in");
			sound.fan();
			phase = "build";
			// fan out from the centre
			agents.forEach((a) => {
				const dx = a.x - W() / 2;
				const dy = a.y - H() / 2;
				const d = Math.hypot(dx, dy) || 1;
				a.vx = (dx / d) * 14;
				a.vy = (dy / d) * 14;
			});
			await wait(250);
			await Promise.all(agents.map((a) => worker(a, token)));
			finish(token);
		} catch (err) {
			if (err === CANCEL) return;
			console.warn("Swarm build stopped:", err);
			finish(token);
		}
	}

	function finish(token) {
		if (token !== run) return;
		building = false;
		tour = false;
		phase = "done";
		sound.chord();
		rulers.classList.remove("is-in");
		drawn.forEach((n) => {
			if (!n._guide) return;
			gsap.to(n, {
				autoAlpha: 0,
				duration: 0.6,
				onComplete: () => {
					n.remove();
					drawn.delete(n);
				},
			});
		});
		html.classList.remove("swarm-build", "swarm-ready");
		resetPage();
		onState({ building: false, tour: false, built: true });
	}

	/* ── frame loop ── */
	function tick(_t, deltaMS) {
		const dt = Math.min(deltaMS, 50) / 1000;
		const k = dt * 60;
		elapsed += dt;
		frame++;
		const now = performance.now();

		// scroll speed drives the crew size and the music
		const y = window.scrollY;
		const v = Math.abs(y - lastScroll) / Math.max(dt, 0.001);
		lastScroll = y;
		scrollV += (v - scrollV) * Math.min(1, dt * 6);
		sound.motion(scrollV);
		if (building && phase === "build" && frame % 3 === 0) refreshReady();
		if (building && phase === "build" && frame % 6 === 0) {
			const waiting = readyNow.filter((t) => t.state === "todo").length;
			activeCount = clamp(Math.round(3 + speed * 1.5 + waiting / 3 + scrollV / 160), 4, agents.length);

			// tour: auto-scroll at the pace the swarm can keep up with
			if (tour) {
				const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
				if (atEnd) {
					tour = false;
					onState({ tour: false });
				}
			}
		}
		if (resumeAt && now > resumeAt) {
			resumeAt = 0;
			if (building && phase === "build") {
				tour = true;
				onState({ tour: true });
			}
		}
		if (tour && building && phase === "build") {
			// follow the work: bring the next unstarted piece to a third of the way down,
			// but never scroll a piece that is still being worked on off the top
			let front = Infinity;
			let working = Infinity;
			for (const t of tasks) {
				if (t.state === "done" || t.kind === "guide") continue;
				const top = rectOf(t.el).top;
				if (t.state === "todo") front = Math.min(front, top);
				else working = Math.min(working, Math.max(top, 0));
			}
			if (front === Infinity) front = H();
			const ahead = Math.min(front - H() * 0.32, working - H() * 0.25);
			// instant: the page uses smooth scrolling, which would restart a glide every frame
			if (ahead > 1) window.scrollBy({ top: Math.min(ahead * 2, 230 * speed) * dt, behavior: "instant" });
		}

		let tx;
		let ty;
		const busy = agents.filter((a) => a.busy || a.lent);
		if (phase === "orbit") {
			tx = W() / 2;
			ty = H() / 2;
		} else if (building && busy.length) {
			tx = busy.reduce((s, a) => s + a.x, 0) / busy.length;
			ty = busy.reduce((s, a) => s + a.y, 0) / busy.length;
		} else if (building) {
			tx = W() / 2;
			ty = H() * 0.55;
		} else if (now - mouse.t < 9000) {
			tx = mouse.x;
			ty = mouse.y;
		} else {
			tx = W() * (0.62 + Math.cos(elapsed * 0.21) * 0.2);
			ty = H() * (0.55 + Math.sin(elapsed * 0.33) * 0.18);
		}

		agents.forEach((a, i) => {
			const moving = a.tween && a.tween.isActive();
			if (!a.busy && !a.lent && !moving) {
				const dx = tx - a.x;
				const dy = ty - a.y;
				const d = Math.hypot(dx, dy) + 0.001;
				const ring = phase === "orbit" ? 70 + (i % 4) * 16 : building ? a.ring + (tour ? 50 : 130) : a.ring;
				const orbit = phase === "orbit" ? 0.55 : 0.16;
				const radial = clamp((d - ring) * 0.012, -0.7, 1);
				let ax = (dx / d) * radial + (-dy / d) * orbit * a.dir;
				let ay = (dy / d) * radial + (dx / d) * orbit * a.dir;
				for (let j = 0; j < agents.length; j++) {
					if (j === i) continue;
					const b = agents[j];
					const ex = a.x - b.x;
					const ey = a.y - b.y;
					const e2 = ex * ex + ey * ey;
					if (e2 < 1444 && e2 > 0.01) {
						const e = Math.sqrt(e2);
						const f = ((38 - e) / 38) * 0.5;
						ax += (ex / e) * f;
						ay += (ey / e) * f;
					}
				}
				const mx = a.x - mouse.x;
				const my = a.y - mouse.y;
				const m2 = mx * mx + my * my;
				if (now - mouse.t < 9000 && m2 < 2500 && m2 > 0.01) {
					const m = Math.sqrt(m2);
					ax += (mx / m) * 1.2;
					ay += (my / m) * 1.2;
				}
				ax += Math.sin(elapsed * 1.3 + a.seed) * 0.05;
				ay += Math.cos(elapsed * 1.1 + a.seed * 1.7) * 0.05;
				a.vx = (a.vx + ax * k) * Math.pow(0.92, k);
				a.vy = (a.vy + ay * k) * Math.pow(0.92, k);
				const sp = Math.hypot(a.vx, a.vy);
				const max = phase === "orbit" ? 16 : 9;
				if (sp > max) {
					a.vx *= max / sp;
					a.vy *= max / sp;
				}
				a.x += a.vx * k;
				a.y += a.vy * k;
			}
			a.el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
		});

		// everything drawn stays pinned to its element, so scrolling never leaves a box behind
		drawn.forEach((n) => n._pin?.());
	}

	const onMove = (e) => {
		mouse.x = e.clientX;
		mouse.y = e.clientY;
		mouse.t = performance.now();
	};
	const onLeave = () => (mouse.t = -Infinity);
	// scrolling yourself hands you the camera; the tour picks up again once you stop
	const yieldTour = () => {
		if (!tour && !resumeAt) return;
		if (tour) {
			tour = false;
			onState({ tour: false });
		}
		resumeAt = performance.now() + 2500;
	};
	const onWheel = (e) => {
		if (Math.abs(e.deltaY) >= 4) yieldTour(); // ignore trackpad jitter
	};
	const onKeyScroll = (e) => {
		if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key)) yieldTour();
	};

	function listen(on) {
		const m = on ? "addEventListener" : "removeEventListener";
		window[m]("pointermove", onMove, { passive: true });
		window[m]("wheel", onWheel, { passive: true });
		window[m]("touchmove", yieldTour, { passive: true });
		window[m]("keydown", onKeyScroll);
		html[m]("pointerleave", onLeave);
	}

	return {
		start({ intro, tour: withTour = false }) {
			if (!active) {
				active = true;
				layer.hidden = false;
				gsap.ticker.add(clearRects, false, true);
				gsap.ticker.add(tick);
				listen(true);
				if (!intro) {
					// arrive from the edge and settle around the visitor
					agents.forEach((a, i) => {
						a.x = W() + 30 + (i % 3) * 20;
						a.y = H() * 0.3 + i * 22;
					});
					phase = "done";
				}
			}
			if (intro) {
				resumeAt = 0;
				build();
				tour = withTour;
				if (tour) onState({ tour: true });
			}
		},
		stop() {
			run++;
			resumeAt = 0;
			active = false;
			building = false;
			tour = false;
			phase = "idle";
			gsap.ticker.remove(tick);
			gsap.ticker.remove(clearRects);
			listen(false);
			agents.forEach((a) => {
				a.tween?.kill();
				a.busy = a.lent = false;
			});
			sound.scratch(0);
			sound.motion(0);
			drawn.forEach((n) => {
				gsap.killTweensOf(n);
				n.remove();
			});
			drawn.clear();
			ink.replaceChildren();
			rulers.classList.remove("is-in");
			emblem.classList.remove("is-in");
			tasks = [];
			resetPage();
			html.classList.remove("swarm-build", "swarm-ready");
			layer.hidden = true;
			onState({ building: false, tour: false });
		},
		setSpeed(s) {
			speed = s;
		},
		setTour(on) {
			resumeAt = 0; // the Tour button is a firm choice
			tour = Boolean(on) && building;
			return tour;
		},
		dispose() {
			this.stop();
			agents.forEach((a) => a.el.remove());
			ink.remove();
			rulers.remove();
			emblem.remove();
		},
	};
}

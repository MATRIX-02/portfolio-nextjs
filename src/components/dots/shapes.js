/*
 * What the dots can draw. A shape is a list of dots in units of its own
 * width: x 0..1, y 0..h, radius r, and c = 1 for a pink dot.
 *
 * Pictures come from dot maps in src/assets/dots: one pixel per dot, laid out
 * on a hexagonal grid. Red is how much ink the dot carries, green marks a pink one.
 *
 * A living shape has update(time, pointer), which moves its dots. The pointer
 * is given in the shape's own units, with `over` when it is inside.
 */
import portrait from "@/assets/dots/portrait.png";
import hunter from "@/assets/dots/hunter.png";
import tern from "@/assets/dots/tern.png";
import lotus from "@/assets/dots/lotus.png";

const ROW = Math.sqrt(3) / 2; // row height of a hexagonal grid, in pitches
const FULL = 0.6; // radius of a solid dot, in pitches: just overlaps its neighbours

function make(list, h, extra) {
	// Order dots in vertical stripes, up one and down the next. Every shape
	// shares the order, so a dot keeps roughly its place when shapes change.
	const stripe = (d) => Math.min(23, Math.floor(d[0] * 24));
	list.sort((a, b) => stripe(a) - stripe(b) || (stripe(a) % 2 ? b[1] - a[1] : a[1] - b[1]));
	const n = list.length;
	const s = { n, h, x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n), c: new Float32Array(n), ...extra };
	list.forEach((d, i) => {
		s.x[i] = d[0];
		s.y[i] = d[1];
		s.r[i] = d[2];
		s.c[i] = d[3];
	});
	if (extra?.tag) s.tag = list.map((d) => d[4]);
	return s;
}

function fromPixels({ data, width: cols, height: rows }) {
	const p = 1 / cols;
	const list = [];
	for (let j = 0; j < rows; j++) {
		for (let i = 0; i < cols; i++) {
			const k = (j * cols + i) * 4;
			if (data[k] < 6) continue;
			list.push([(i + (j % 2 ? 0.75 : 0.25)) * p, (j + 0.5) * p * ROW, Math.sqrt(data[k] / 255) * FULL * p, data[k + 1] > 128 ? 1 : 0]);
		}
	}
	return make(list, rows * p * ROW);
}

async function fromMap(asset) {
	const img = new Image();
	img.src = asset.src;
	await img.decode();
	const canvas = document.createElement("canvas");
	canvas.width = img.naturalWidth;
	canvas.height = img.naturalHeight;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	ctx.drawImage(img, 0, 0);
	return fromPixels(ctx.getImageData(0, 0, canvas.width, canvas.height));
}

/* Gives a picture a life of its own: move(dot, time, pointer) edits {x, y, r}. */
function alive(s, move) {
	const home = { x: s.x.slice(), y: s.y.slice(), r: s.r.slice() };
	const d = { x: 0, y: 0, r: 0, c: 0 };
	s.update = (time, pointer) => {
		for (let i = 0; i < s.n; i++) {
			d.x = home.x[i];
			d.y = home.y[i];
			d.r = home.r[i];
			d.c = s.c[i];
			move(d, time, pointer);
			s.x[i] = d.x;
			s.y[i] = d.y;
			s.r[i] = d.r;
		}
	};
	return s;
}

/* The ink breathes: a slow swell of dot size crossing the picture. */
const swell = (d, time, by) => 1 + by * Math.sin(d.x * 7 + d.y * 5 - time * 1.5);

/* His eyes follow the visitor, as they do in the app, and now and then he blinks. */
const hunterEyes = (d, time, pointer) => {
	d.r *= swell(d, time, 0.07);
	if (!d.c) return;
	const idle = pointer.seen ? 0 : 1;
	const ex = idle ? Math.sin(time * 0.7) : Math.max(-1, Math.min(1, (pointer.x - 0.5) * 1.4));
	const ey = idle ? Math.sin(time * 0.43) * 0.5 : Math.max(-1, Math.min(1, (pointer.y - 0.55) * 1.4));
	const blink = time % 4.6;
	if (blink < 0.16) d.r *= 0.1;
	d.x += ex * 0.017;
	d.y += ey * 0.008;
};

/* The feathers beat from the tail, the lead one least. */
const ternWings = (d, time) => {
	const tail = Math.max(0, 1 - d.x);
	d.y += Math.sin(time * 2.4 - d.x * 4) * 0.045 * tail * tail;
	d.x += Math.sin(time * 1.2) * 0.008;
};

/* The side petals open and close around the foot of the flower. */
const lotusPetals = (d, time) => {
	const open = Math.sin(time * 1.1);
	if (d.c) {
		d.y = 0.8 - (0.8 - d.y) * (1 + open * 0.025);
		d.r *= swell(d, time, 0.12);
		return;
	}
	const a = open * 0.06 * (d.x < 0.5 ? -1 : 1);
	const fx = d.x < 0.5 ? 0.43 : 0.57;
	const x = d.x - fx;
	const y = d.y - 0.75;
	d.x = fx + x * Math.cos(a) - y * Math.sin(a);
	d.y = 0.75 + x * Math.sin(a) + y * Math.cos(a);
};

const hiBounce = (d, time) => {
	if (d.c) d.y -= Math.abs(Math.sin(time * 2.3)) * 0.05;
	else d.y += Math.sin(time * 1.8 + d.x * 5) * 0.007;
};

/* Bolo: a live waveform above the script it becomes, coloured by who speaks. */
function bolo() {
	const p = 1 / 104;
	const h = 0.98;
	const mid = 0.2;
	const list = [];
	const speaker = (x) => (x < 0.34 || (x > 0.6 && x < 0.82) ? 1 : 0);
	for (let bar = 0; bar < 35; bar++) {
		const x = 0.02 + (bar / 34) * 0.95;
		for (let side = 0; side < 2; side++)
			for (let v = -20; v <= 20; v++) list.push([x + side * p, mid + v * p * 0.95, 0.5 * p, speaker(x), v]);
	}
	const pill = (x0, x1, y, rows, c) => {
		const half = (rows * p * ROW) / 2;
		for (let j = 0; j < rows; j++) {
			const yy = (j + 0.5) * p * ROW - half;
			for (let x = x0 + (j % 2) * p * 0.5; x <= x1; x += p) {
				// dots shrink over the last step so the ends read as round
				const over = Math.max(x0 + half - x, x - (x1 - half), 0);
				const inside = Math.min(1, (half - Math.hypot(over, yy)) / p + 0.75);
				if (inside > 0.15) list.push([x, y + yy, 0.55 * p * Math.sqrt(inside), c, null]);
			}
		}
	};
	// a centred cue, then the line, as Bolo's own mark is drawn
	pill(0.36, 0.58, 0.5, 7, 1);
	pill(0.1, 0.9, 0.59, 7, 0);
	pill(0.4, 0.62, 0.715, 7, 0);
	pill(0.1, 0.62, 0.805, 7, 0);
	pill(0.1, 0.76, 0.885, 7, 0);

	const s = make(list, h, { tag: true, live: true });
	const full = 0.5 * p;
	s.update = (time, pointer) => {
		for (let i = 0; i < s.n; i++) {
			const v = s.tag[i];
			if (v === null) continue;
			const x = s.x[i];
			const talk = Math.sin(x * 9 + time * 0.9) * 0.5 + 0.5;
			let amp = 1.5 + 15 * talk * Math.abs(Math.sin(x * 47 + time * 2.1) * 0.7 + Math.sin(x * 91 - time * 3.3) * 0.3);
			if (pointer.over) amp += 11 * Math.exp(-(((x - pointer.x) / 0.09) ** 2));
			const inside = amp - Math.abs(v);
			s.r[i] = full * Math.max(0, Math.min(1, inside + 0.5));
		}
	};
	s.update(0.8, { over: false });
	return s;
}

/* A greeting set in the site's own type. The dot of the i is pink, and it bounces. */
async function hi() {
	const cols = 118;
	const rows = 104;
	const k = 6;
	const family = getComputedStyle(document.body).fontFamily;
	// only the site's own face matters; the fallbacks after it may not exist here
	await document.fonts.load(`900 100px ${family.split(",")[0]}`, "hi.").catch(() => {});
	const paint = (text) => {
		const canvas = document.createElement("canvas");
		canvas.width = cols * k;
		canvas.height = rows * k;
		const ctx = canvas.getContext("2d", { willReadFrequently: true });
		ctx.font = `900 100px ${family}`;
		const full = ctx.measureText("hi.");
		const size = Math.min((canvas.width / full.width) * 96, (canvas.height / (full.actualBoundingBoxAscent || 72)) * 96);
		ctx.font = `900 ${size}px ${family}`;
		ctx.fillText(text, 0, canvas.height - 2 * k);
		return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
	};
	const whole = paint("hi.");
	const dotless = paint("h\u0131.");
	// how much of a dot's cell the letters cover
	const cover = (pixels, i, j) => {
		const x0 = Math.floor((i + (j % 2 ? 0.25 : -0.25)) * k);
		const y0 = Math.floor(j * k * ROW + rows * k * (1 - ROW));
		let sum = 0;
		for (let y = y0; y < y0 + k; y++) for (let x = x0; x < x0 + k; x++) sum += pixels[(y * cols * k + x) * 4 + 3] || 0;
		return sum / (k * k);
	};
	const data = new Uint8ClampedArray(cols * rows * 4);
	for (let j = 0; j < rows; j++)
		for (let i = 0; i < cols; i++) {
			const o = (j * cols + i) * 4;
			const ink = cover(whole, i, j);
			data[o] = ink * 0.8;
			data[o + 1] = j < rows * 0.4 && ink - cover(dotless, i, j) > ink / 2 ? 255 : 0;
		}
	return fromPixels({ data, width: cols, height: rows });
}

/* A halftone ramp the full width of a sheet: ink at the top, paper below. */
function ramp(width, height) {
	const cols = Math.max(48, Math.round(width / (width < 700 ? 6 : 9)));
	const p = 1 / cols;
	const h = height / width;
	const rows = Math.floor(h / (p * ROW));
	const list = [];
	for (let j = 0; j < rows; j++) {
		const ink = (1 - j / rows) ** 1.4;
		for (let i = 0; i <= cols; i++) list.push([(i + (j % 2 ? 0.5 : 0)) * p, j * p * ROW, Math.sqrt(ink) * FULL * p, 0]);
	}
	return make(list, h);
}

/* A printed drop shadow: dots thinning out below and to the right of a frame. */
function shadow(width, height) {
	const out = width < 700 ? 18 : 52; // how far it reaches past the frame, as in globals.css
	const pitch = width < 700 ? 6 : 8.5;
	const w = width - out;
	const h = height - out;
	const list = [];
	for (let j = 0, y = out * 0.6; y < height; j++, y += pitch * ROW)
		for (let x = out * 0.6 + (j % 2) * pitch * 0.5; x < width; x += pitch) {
			const past = Math.max(x - w, y - h);
			if (past < -pitch * 2) continue; // hidden behind the frame
			const ink = Math.max(0, 1 - Math.max(0, past) / out);
			if (ink > 0.02) list.push([x / width, y / width, (Math.sqrt(ink) * FULL * pitch) / width, 0]);
		}
	return make(list, height / width);
}

const BUILD = {
	portrait: async () => alive(await fromMap(portrait), (d, time) => void (d.r *= swell(d, time, 0.07))),
	hunter: async () => alive(await fromMap(hunter), hunterEyes),
	tern: async () => alive(await fromMap(tern), ternWings),
	lotus: async () => alive(await fromMap(lotus), lotusPetals),
	hi: async () => alive(await hi(), hiBounce),
	bolo,
};

/* Shapes cut to fit their stage, and cut again when it changes size. */
const FITTED = { ramp, shadow };

/* Width over height of each picture, so the page can reserve its space. */
export const ASPECT = {
	portrait: portrait.width / (portrait.height * ROW),
	hunter: hunter.width / (hunter.height * ROW),
	tern: tern.width / (tern.height * ROW),
	lotus: lotus.width / (lotus.height * ROW),
	bolo: 1 / 0.98,
	hi: 118 / (104 * ROW),
};

export const buildShape = (name) => BUILD[name]?.();
export const fitShape = (name, width, height) => FITTED[name]?.(width, height);

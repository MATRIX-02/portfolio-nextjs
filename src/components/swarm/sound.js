/*
 * The swarm's soundtrack, synthesised live with Web Audio (no files).
 *
 * Music: a marimba in D Dorian on a 92 BPM grid over a slow lo-fi pad
 * (Dm9 → G6/9 → Fmaj7 → Am7). Every built thing plays a note: big things
 * low, small things high, pitch rising left to right, panned to its cursor.
 * Scroll speed opens the pad's filter and lifts a soft wind.
 *
 * Foley: typing is a tick over a soft thud (deeper on spaces), presses
 * click, guides snap, growing headings tick upward, the pen scratches.
 */

const BPM = 92;
const STEP = 60 / BPM / 2; // eighth notes
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const CHORDS = [
	[50, 53, 57, 60, 64], // Dm9
	[43, 55, 59, 62, 64, 69], // G6/9
	[41, 53, 57, 60, 64], // Fmaj7
	[45, 55, 60, 64, 67], // Am7
];
const BAR = (60 / BPM) * 4;

const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dorian = (step) => 38 + Math.floor(step / 7) * 12 + DORIAN[((step % 7) + 7) % 7]; // step 0 = D2

export function createSound() {
	let ctx = null;
	let master;
	let wet;
	let noise;
	let scratch;
	let wind;
	let padFilter;
	let on = false;
	let padTimer = 0;
	let chord = 0;
	const slots = new Map(); // grid slot -> notes already placed there

	function impulse(seconds) {
		const len = Math.floor(ctx.sampleRate * seconds);
		const buf = ctx.createBuffer(2, len, ctx.sampleRate);
		for (let c = 0; c < 2; c++) {
			const d = buf.getChannelData(c);
			for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
		}
		return buf;
	}

	function loopNoise(filterType, freq, q) {
		const src = ctx.createBufferSource();
		src.buffer = noise;
		src.loop = true;
		const f = ctx.createBiquadFilter();
		f.type = filterType;
		f.frequency.value = freq;
		f.Q.value = q;
		const g = ctx.createGain();
		g.gain.value = 0;
		src.connect(f).connect(g).connect(master);
		src.start();
		return g;
	}

	/* only play into a running context: notes queued while it waits for a click would all fire at once */
	const live = () => on && ctx && ctx.state === "running";
	const GESTURES = ["pointerdown", "keydown", "touchend"];
	let go = () => {};
	const unlock = () => {
		if (!ctx) init();
		ctx.onstatechange = go;
		ctx.resume().then(go, () => {});
	};
	const listenGestures = (add) => GESTURES.forEach((g) => window[add ? "addEventListener" : "removeEventListener"](g, unlock, { capture: true }));

	function init() {
		ctx = new (window.AudioContext || window.webkitAudioContext)();
		const comp = ctx.createDynamicsCompressor();
		comp.threshold.value = -20;
		comp.ratio.value = 3;
		master = ctx.createGain();
		master.gain.value = 0;
		master.connect(comp).connect(ctx.destination);

		const room = ctx.createConvolver();
		room.buffer = impulse(2.6);
		wet = ctx.createGain();
		wet.gain.value = 0.4;
		wet.connect(room).connect(master);

		noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
		const n = noise.getChannelData(0);
		for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

		scratch = loopNoise("bandpass", 2200, 0.8);
		wind = loopNoise("lowpass", 900, 0.4);

		// one shared, scroll-controlled filter for the pad
		padFilter = ctx.createBiquadFilter();
		padFilter.type = "lowpass";
		padFilter.frequency.value = 520;
		padFilter.Q.value = 0.7;
		padFilter.connect(out(0, 0.6));
	}

	function out(pan = 0, send = 0.3) {
		const g = ctx.createGain();
		const p = ctx.createStereoPanner();
		p.pan.value = clamp(pan, -0.9, 0.9);
		g.connect(p).connect(master);
		if (send) {
			const s = ctx.createGain();
			s.gain.value = send;
			p.connect(s).connect(wet);
		}
		return g;
	}

	/* next free eighth on the grid (at most two notes per slot) */
	function grid() {
		const now = ctx.currentTime + 0.015;
		let slot = Math.ceil(now / STEP);
		while ((slots.get(slot) || 0) >= 2) slot++;
		slots.set(slot, (slots.get(slot) || 0) + 1);
		if (slots.size > 64) for (const k of slots.keys()) if (k < slot - 8) slots.delete(k);
		return slot * STEP;
	}

	function marimba(freq, when, vel = 0.2, pan = 0) {
		const dest = out(pan, 0.45);
		[
			[1, 1, 1.1],
			[3.98, 0.18, 0.28],
			[9.2, 0.05, 0.06],
		].forEach(([ratio, gain, decay]) => {
			const o = ctx.createOscillator();
			o.frequency.value = freq * ratio;
			const g = ctx.createGain();
			g.gain.setValueAtTime(0, when);
			g.gain.linearRampToValueAtTime(vel * gain, when + 0.004);
			g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
			o.connect(g).connect(dest);
			o.start(when);
			o.stop(when + decay + 0.05);
		});
	}

	function burst({ when, dur, freq, q = 1, gain, pan = 0, type = "bandpass" }) {
		const src = ctx.createBufferSource();
		src.buffer = noise;
		const f = ctx.createBiquadFilter();
		f.type = type;
		f.frequency.value = freq;
		f.Q.value = q;
		const g = ctx.createGain();
		g.gain.setValueAtTime(gain, when);
		g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
		src.connect(f).connect(g).connect(out(pan, 0.06));
		src.start(when, Math.random() * 0.8, dur + 0.02);
	}

	function blip(freq, when, dur, gain, pan, type = "sine", glideTo) {
		const o = ctx.createOscillator();
		o.type = type;
		o.frequency.setValueAtTime(freq, when);
		if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, when + dur);
		const g = ctx.createGain();
		g.gain.setValueAtTime(gain, when);
		g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
		o.connect(g).connect(out(pan, 0.05));
		o.start(when);
		o.stop(when + dur + 0.02);
	}

	function padChord() {
		if (!live()) return;
		const now = ctx.currentTime + 0.05;
		const len = BAR * 2;
		const notes = CHORDS[chord++ % CHORDS.length];
		const g = ctx.createGain();
		g.gain.setValueAtTime(0, now);
		g.gain.linearRampToValueAtTime(1, now + 2.2);
		g.gain.setValueAtTime(1, now + len);
		g.gain.linearRampToValueAtTime(0, now + len + 2.5);
		g.connect(padFilter);
		notes.forEach((m, i) =>
			[-7, 7].forEach((cents) => {
				const o = ctx.createOscillator();
				o.type = i === 0 ? "sine" : "sawtooth";
				o.frequency.value = mtof(m);
				o.detune.value = cents;
				const v = ctx.createGain();
				v.gain.value = i === 0 ? 0.05 : 0.008;
				o.connect(v).connect(g);
				o.start(now);
				o.stop(now + len + 2.6);
			})
		);
		padTimer = window.setTimeout(padChord, len * 1000);
	}

	const api = {
		get on() {
			return on;
		},
		/* on at once if the browser allows audio; otherwise armed until the first click or key */
		enable() {
			on = true;
			go = () => {
				if (!on || ctx?.state !== "running") return;
				listenGestures(false);
				master.gain.cancelScheduledValues(ctx.currentTime);
				master.gain.setTargetAtTime(0.85, ctx.currentTime, 0.3);
				window.clearTimeout(padTimer);
				padChord();
			};
			// before any click or key the browser would refuse; wait for one instead of warning
			const activated = !navigator.userActivation || navigator.userActivation.hasBeenActive;
			if (ctx?.state === "running") return go();
			listenGestures(true);
			if (activated) unlock();
		},
		disable() {
			on = false;
			listenGestures(false);
			window.clearTimeout(padTimer);
			if (!ctx) return;
			master.gain.cancelScheduledValues(ctx.currentTime);
			master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
			scratch.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
			wind.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
		},

		/* a built thing: size sets the register, x the step within it */
		place({ area, x01, pan = 0, vel = 0.15, lift = 0 }) {
			if (!live()) return;
			const size = clamp(Math.log10(Math.max(area, 100)) - 2, 0, 4); // 0 tiny … 4 huge
			const step = Math.round(17 - size * 3.6 + clamp(x01, 0, 1) * 4) + lift;
			marimba(mtof(dorian(clamp(step, 4, 24))), grid(), vel, pan);
		},
		/* typing: a tick over a soft thud, deeper on spaces */
		key(pan = 0, space = false) {
			if (!live()) return;
			const t = ctx.currentTime;
			burst({ when: t, dur: 0.022, freq: 3200 + Math.random() * 1500, q: 1.3, gain: 0.06, pan });
			blip(space ? 95 : 150 + Math.random() * 25, t, space ? 0.06 : 0.035, space ? 0.09 : 0.06, pan);
		},
		click(pan = 0, up = false) {
			if (!live()) return;
			const t = ctx.currentTime;
			burst({ when: t, dur: 0.018, freq: up ? 4200 : 3000, q: 2, gain: 0.08, pan });
			blip(up ? 1500 : 1100, t, 0.03, 0.045, pan, "triangle");
		},
		snap(pan = 0) {
			if (!live()) return;
			const t = ctx.currentTime;
			burst({ when: t, dur: 0.012, freq: 5200, q: 3, gain: 0.1, pan });
			blip(2400, t, 0.02, 0.05, pan, "triangle");
		},
		/* growing heading: each size step ticks a little higher */
		grow(i, pan = 0) {
			if (!live()) return;
			blip(600 * 2 ** (i / 6), ctx.currentTime, 0.04, 0.05, pan, "triangle");
		},
		scratch(level) {
			if (!live() || !scratch) return;
			scratch.gain.setTargetAtTime(clamp(level, 0, 1) * 0.045, ctx.currentTime, 0.03);
		},
		/* scroll speed in px/s: opens the pad and lifts the wind */
		motion(speed) {
			if (!live() || !padFilter) return;
			const s = clamp(speed / 2500, 0, 1);
			padFilter.frequency.setTargetAtTime(520 + s * 2600, ctx.currentTime, 0.12);
			wind.gain.setTargetAtTime(s * 0.035, ctx.currentTime, 0.12);
		},
		/* the page dissolves */
		swell() {
			if (!live()) return;
			const t = ctx.currentTime;
			const src = ctx.createBufferSource();
			src.buffer = noise;
			src.loop = true;
			const f = ctx.createBiquadFilter();
			f.type = "lowpass";
			f.frequency.setValueAtTime(300, t);
			f.frequency.exponentialRampToValueAtTime(5000, t + 1.1);
			const g = ctx.createGain();
			g.gain.setValueAtTime(0, t);
			g.gain.linearRampToValueAtTime(0.05, t + 0.7);
			g.gain.linearRampToValueAtTime(0, t + 1.4);
			src.connect(f).connect(g).connect(out(0, 0.5));
			src.start(t);
			src.stop(t + 1.5);
		},
		/* the swarm fans out: a quick D Dorian run */
		fan() {
			if (!live()) return;
			const t = grid();
			[62, 64, 65, 69, 71, 74].forEach((m, i) => marimba(mtof(m), t + i * STEP * 0.5, 0.12, -0.6 + i * 0.24));
		},
		/* the page is built: a rolled Dm9 */
		chord() {
			if (!live()) return;
			const t = grid();
			[50, 57, 60, 64, 65, 69].forEach((m, i) => marimba(mtof(m), t + i * 0.045, 0.14, -0.5 + i * 0.2));
		},
		/* swarm off: a falling sweep */
		sweep() {
			if (!live()) return;
			blip(1400, ctx.currentTime, 0.5, 0.06, 0, "sine", 180);
		},
		dispose() {
			api.disable();
			ctx?.close();
			ctx = null;
		},
	};
	return api;
}

"use client";

import { useEffect, useRef } from "react";

/*
 * One cursor, Mayank's. It builds the page as you reach it: it drags a box
 * across each heading and the letters drop in, draws the frame of each
 * screenshot, and deals out the phones. When there is nothing left to build
 * on screen it rests beside something useful and says one thing about it.
 *
 *   data-build="text | frame | spread"   something to build, once
 *   data-guide="note"                    somewhere to rest
 *
 * It lives in the document, not the viewport, so it scrolls with the page and
 * never follows the visitor's own pointer. Anything scrolled past is finished
 * at once, and nothing is hidden unless this is running (see layout.js).
 */
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default function Guide() {
	const cursorRef = useRef(null);
	const boxRef = useRef(null);

	useEffect(() => {
		const root = document.documentElement;
		const cursor = cursorRef.current;
		const box = boxRef.current;
		const tag = cursor.querySelector(".guide-tag");
		const words = cursor.querySelector(".guide-note");
		const size = box.querySelector("span");
		const anchors = [...document.querySelectorAll("[data-guide]")];
		const todo = new Set(document.querySelectorAll("[data-build]"));
		const moving = root.dataset.anim !== undefined;

		let gone = false;
		let busy = false;
		let poked = false;
		let resting = null;
		let queued = 0;
		const at = { x: innerWidth * 0.5 + scrollX, y: innerHeight + scrollY + 40 };

		root.dataset.guide = "on"; // tells the safety timer in layout.js that building has started

		const rect = (el) => {
			const r = el.getBoundingClientRect();
			return { left: r.left + scrollX, top: r.top + scrollY, right: r.right + scrollX, bottom: r.bottom + scrollY, width: r.width, height: r.height };
		};
		let tagWidth = tag.offsetWidth;
		const put = (x, y) => {
			at.x = x;
			at.y = y;
			cursor.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
			// slide the name along if it would run off the side
			const left = x - scrollX + 16;
			const room = Math.max(8, Math.min(left, root.clientWidth - 8 - tagWidth));
			cursor.style.setProperty("--nudge", `${Math.round(room - left)}px`);
		};
		const say = (note) => {
			words.textContent = note;
			if (note) cursor.dataset.note = "";
			else delete cursor.dataset.note;
			tagWidth = tag.offsetWidth;
		};
		/* Glide to a point, calling each(progress) on the way. */
		const glide = (x, y, ms, each) =>
			new Promise((done) => {
				const from = { ...at };
				let start = 0;
				const step = (now) => {
					if (gone) return;
					start ||= now;
					const t = clamp((now - start) / ms, 0, 1);
					const e = ease(t);
					// a slight arc, the way a hand moves
					const bow = Math.sin(t * Math.PI) * Math.min(26, Math.hypot(x - from.x, y - from.y) * 0.05);
					put(from.x + (x - from.x) * e, from.y + (y - from.y) * e - (each ? 0 : bow));
					each?.(e);
					t < 1 ? requestAnimationFrame(step) : done();
				};
				requestAnimationFrame(step);
			});
		const near = (x, y) => clamp(Math.hypot(x - at.x, y - at.y) * 0.55, 160, 520);

		const drawBox = (r, e, label) => {
			box.dataset.on = "";
			box.style.transform = `translate(${r.left}px, ${r.top}px)`;
			box.style.width = `${r.width * e}px`;
			box.style.height = `${r.height * e}px`;
			size.textContent = label ? `${Math.round(r.width * e)} × ${Math.round(r.height * e)}` : "";
		};
		const finish = (el) => {
			todo.delete(el);
			el.dataset.built = "";
		};

		const build = {
			async text(el, rush) {
				const letters = [...el.querySelectorAll(".letter")].map((l) => ({ l, r: rect(l) }));
				const pad = 8;
				const r = {
					left: Math.min(...letters.map((a) => a.r.left)) - pad,
					top: Math.min(...letters.map((a) => a.r.top)) + pad,
					right: Math.max(...letters.map((a) => a.r.right)) + pad,
					bottom: Math.max(...letters.map((a) => a.r.bottom)) - pad,
				};
				r.width = r.right - r.left;
				r.height = r.bottom - r.top;
				await glide(r.left, r.top, near(r.left, r.top) / rush);
				await glide(r.right, r.bottom, clamp(r.width * 0.75, 420, 760) / rush, (e) => {
					drawBox(r, e);
					const edge = r.left + r.width * e;
					for (const a of letters) if (a.r.left + a.r.width / 2 < edge) a.l.dataset.on = "";
				});
				finish(el);
			},
			async frame(el, rush) {
				const r = rect(el);
				await glide(r.left, r.top, near(r.left, r.top) / rush);
				// the corner may be below the fold: the cursor stops at the edge of the screen
				const y = Math.min(r.bottom, scrollY + innerHeight - 60);
				await glide(r.right, y, 620 / rush, (e) => drawBox(r, e, true));
				finish(el);
			},
			async spread(el, rush) {
				const items = [...el.children];
				const r = rect(items[0].firstElementChild);
				await glide(r.left, r.top, near(r.left, r.top) / rush);
				await glide(r.right, Math.min(r.bottom, scrollY + innerHeight - 60), 420 / rush, (e) => drawBox(r, e, true));
				items[0].dataset.on = "";
				delete box.dataset.on;
				for (const item of items.slice(1)) {
					// drag a copy out of the one before it
					item.dataset.on = "";
					const to = el.getBoundingClientRect().left + scrollX + item.offsetLeft - el.offsetLeft - el.scrollLeft + item.offsetWidth * 0.6;
					if (to < scrollX + innerWidth) await glide(to, at.y, 210 / rush);
				}
				finish(el);
			},
		};

		/* Beside something useful, with a note. */
		const rest = async () => {
			const h = innerHeight;
			let best = null;
			let gap = Infinity;
			for (const a of anchors) {
				const r = a.getBoundingClientRect();
				const y = r.top + r.height / 2;
				if (y < h * 0.06 || y > h * 0.97) continue;
				if (Math.abs(y - h * 0.5) < gap) [best, gap] = [a, Math.abs(y - h * 0.5)];
			}
			// nothing to point at: step out of the way until there is
			if (!best) return void (cursor.dataset.idle = "");
			delete cursor.dataset.idle;
			const spot = () => {
				const r = rect(best);
				return [r.right, r.top + r.height * 0.6];
			};
			const note = (poked && best.dataset.guidePoked) || best.dataset.guide;
			if (best === resting && words.textContent === note) return put(...spot());
			resting = best;
			const [x, y] = spot();
			if (moving) await glide(x, y, near(x, y) * 1.5);
			else put(x, y);
			if (gone || resting !== best) return;
			say(note);
			put(...spot());
		};

		const run = async () => {
			if (busy || gone) return;
			busy = true;
			for (;;) {
				const h = innerHeight;
				const ready = [];
				for (const el of todo) {
					const r = el.getBoundingClientRect();
					if (r.bottom < 0) finish(el);
					else if (r.top < h * (el.dataset.build === "text" ? 0.86 : 0.62)) ready.push(el);
				}
				if (!ready.length || gone) break;
				resting = null;
				delete cursor.dataset.idle;
				say("");
				await build[ready[0].dataset.build](ready[0], 1 + (ready.length - 1) * 0.6);
				delete box.dataset.on;
			}
			await rest();
			busy = false;
			// scrolled on while it was working
			if (!gone && [...todo].some((el) => el.getBoundingClientRect().top < innerHeight * 0.6)) queue();
		};
		const queue = () => {
			if (!queued)
				queued = requestAnimationFrame(() => {
					queued = 0;
					run();
				});
		};
		const onPoke = () => {
			poked = true;
			queue();
		};

		if (!moving) for (const el of todo) finish(el); // reduced motion: nothing to build, just the notes
		put(at.x, at.y);
		cursor.dataset.on = "";
		const start = setTimeout(queue, moving ? 350 : 0);
		window.addEventListener("scroll", queue, { passive: true });
		window.addEventListener("portrait:poked", onPoke);
		const resize = new ResizeObserver(queue);
		resize.observe(document.body);
		return () => {
			gone = true;
			clearTimeout(start);
			cancelAnimationFrame(queued);
			window.removeEventListener("scroll", queue);
			window.removeEventListener("portrait:poked", onPoke);
			resize.disconnect();
		};
	}, []);

	return (
		<div aria-hidden="true">
			<div ref={boxRef} className="guide-box">
				<i />
				<i />
				<i />
				<i />
				<span />
			</div>
			<div ref={cursorRef} className="guide">
				<svg viewBox="0 0 22 24" width="22" height="24">
					<path d="M2 2 L20 11 L12 13.4 L8.4 21 Z" />
				</svg>
				<span className="guide-tag">
					<b>Mayank</b>
					<span className="guide-note" />
				</span>
			</div>
		</div>
	);
}

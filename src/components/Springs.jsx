"use client";

import { useEffect } from "react";

const REACH = 150; // px around the pointer that letters lean away from

/*
 * Everything printed is a little loose. Big headings shy away from the
 * visitor's pointer and spring back; buttons fill from where they are touched.
 */
export default function Springs() {
	useEffect(() => {
		const quit = new AbortController();
		const { signal } = quit;
		const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

		document.addEventListener(
			"pointerover",
			(e) => {
				const b = e.target.closest?.(".button");
				if (!b) return;
				const r = b.getBoundingClientRect();
				b.style.setProperty("--x", `${e.clientX - r.left}px`);
				b.style.setProperty("--y", `${e.clientY - r.top}px`);
			},
			{ passive: true, signal }
		);
		if (still || !fine) return () => quit.abort();

		let letters = [];
		const measure = () => {
			letters = [...document.querySelectorAll("[data-letters] .letter")].map((el) => {
				const old = letters.find((l) => l.el === el);
				const r = el.getBoundingClientRect();
				// where it rests, without the offset it has right now
				return {
					el,
					cx: r.left + r.width / 2 + scrollX - (old?.x ?? 0),
					cy: r.top + r.height / 2 + scrollY - (old?.y ?? 0),
					x: old?.x ?? 0,
					y: old?.y ?? 0,
					vx: old?.vx ?? 0,
					vy: old?.vy ?? 0,
				};
			});
		};

		const pointer = { x: -1e4, y: -1e4 };
		let frame = 0;
		let last = 0;
		const step = (now) => {
			frame = 0;
			const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
			last = now;
			const px = pointer.x + scrollX;
			const py = pointer.y + scrollY;
			let busy = false;
			for (const l of letters) {
				const ox = l.cx - px;
				const oy = l.cy - py;
				const d = Math.hypot(ox, oy);
				let tx = 0;
				let ty = 0;
				if (d < REACH) {
					const f = (1 - d / REACH) ** 1.5 * 30;
					tx = (ox / (d || 1)) * f;
					ty = (oy / (d || 1)) * f;
				} else if (!l.x && !l.y) continue;
				l.vx += ((tx - l.x) * 190 - l.vx * 13) * dt;
				l.vy += ((ty - l.y) * 190 - l.vy * 13) * dt;
				l.x += l.vx * dt;
				l.y += l.vy * dt;
				if (!tx && !ty && Math.abs(l.x) + Math.abs(l.y) + Math.abs(l.vx) + Math.abs(l.vy) < 0.25) {
					l.x = l.y = l.vx = l.vy = 0;
					l.el.style.transform = "";
					continue;
				}
				busy = true;
				l.el.style.transform = `translate(${l.x.toFixed(2)}px, ${l.y.toFixed(2)}px) rotate(${(l.x * 0.5).toFixed(2)}deg)`;
			}
			if (busy) wake();
		};
		const wake = () => {
			if (!frame) frame = requestAnimationFrame(step);
		};

		measure();
		const resize = new ResizeObserver(measure);
		resize.observe(document.body);
		document.fonts?.ready.then(() => !signal.aborted && measure());
		const track = (e) => {
			if (e.pointerType === "touch") return;
			pointer.x = e.clientX;
			pointer.y = e.clientY;
			wake();
		};
		window.addEventListener("pointermove", track, { passive: true, signal });
		window.addEventListener("scroll", wake, { passive: true, signal });
		document.documentElement.addEventListener(
			"pointerleave",
			() => {
				pointer.x = pointer.y = -1e4;
				wake();
			},
			{ signal }
		);
		return () => {
			quit.abort();
			cancelAnimationFrame(frame);
			resize.disconnect();
		};
	}, []);
	return null;
}

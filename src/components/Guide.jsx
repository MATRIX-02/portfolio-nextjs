"use client";

import { useEffect, useRef, useState } from "react";

/*
 * One cursor, Mayank's, that shows you round. It rests on one thing per sheet
 * (any element with data-guide="note") and only moves when you do: once you
 * have scrolled on, it travels to the next thing worth looking at.
 *
 * It sits in the document rather than the viewport, so it never chases the
 * page or follows the visitor's own pointer.
 */
export default function Guide() {
	const ref = useRef(null);
	const [note, setNote] = useState("");
	const [side, setSide] = useState("right");

	useEffect(() => {
		const el = ref.current;
		const anchors = [...document.querySelectorAll("[data-guide]")];
		let current = null;
		let frame = 0;
		let poked = false;

		const place = (a) => {
			const r = a.getBoundingClientRect();
			const x = r.right + window.scrollX;
			const y = r.top + r.height * 0.6 + window.scrollY;
			el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
			// keep the note on screen: slide it along if it would run off either side
			const tag = el.lastElementChild;
			const w = tag.offsetWidth;
			const above = a.dataset.guideSide === "above";
			const left = above ? r.right - 16 - w : r.right + 16;
			const fit = Math.max(8, Math.min(left, document.documentElement.clientWidth - 8 - w));
			el.style.setProperty("--nudge", `${Math.round(fit - left)}px`);

			// and off the words it was asked to avoid: over or under them, whichever is nearer
			let lift = 0;
			const words = above && a.dataset.guideAvoid && document.querySelector(a.dataset.guideAvoid)?.getBoundingClientRect();
			if (words) {
				const bottom = r.top + r.height * 0.6 - parseFloat(getComputedStyle(tag).bottom);
				const top = bottom - tag.offsetHeight;
				if (fit < words.right && fit + w > words.left && bottom > words.top - 8 && top < words.bottom + 8) {
					const up = words.top - 8 - bottom;
					const down = words.bottom + 8 - top;
					lift = -up < down ? up : down;
				}
			}
			el.style.setProperty("--lift", `${Math.round(lift)}px`);
			if (above) setSide(lift > 0 ? "below" : "above");
		};
		const update = () => {
			frame = 0;
			const h = window.innerHeight;
			let best = null;
			let gap = Infinity;
			for (const a of anchors) {
				const r = a.getBoundingClientRect();
				const y = r.top + r.height / 2;
				if (y < h * 0.06 || y > h * 0.94) continue;
				const d = Math.abs(y - h * 0.5);
				if (d < gap) [best, gap] = [a, d];
			}
			if (!best) return;
			if (best !== current) {
				current = best;
				setSide(best.dataset.guideSide ?? "right");
				setNote(poked && best.dataset.guidePoked ? best.dataset.guidePoked : best.dataset.guide);
			}
			place(best);
			el.dataset.on = "";
		};
		const queue = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		const onPoke = () => {
			poked = true;
			if (current?.dataset.guidePoked) setNote(current.dataset.guidePoked);
		};

		const start = setTimeout(queue, 1500); // let the portrait arrive first
		const listen = () => {
			if (el.dataset.on !== undefined) queue();
		};
		window.addEventListener("scroll", listen, { passive: true });
		window.addEventListener("portrait:poked", onPoke);
		const resize = new ResizeObserver(listen);
		resize.observe(document.body);
		const reworded = new MutationObserver(listen); // a new note has a new width
		reworded.observe(el, { childList: true, subtree: true });
		return () => {
			clearTimeout(start);
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", listen);
			window.removeEventListener("portrait:poked", onPoke);
			resize.disconnect();
			reworded.disconnect();
		};
	}, []);

	return (
		<div ref={ref} className="guide" data-side={side} aria-hidden="true">
			<svg viewBox="0 0 22 24" width="22" height="24">
				<path d="M2 2 L20 11 L12 13.4 L8.4 21 Z" />
			</svg>
			<span className="guide-tag" key={note}>
				<b>Mayank</b> {note}
			</span>
		</div>
	);
}

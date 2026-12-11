"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { PLATES } from "@/data/projects";
import { ArrowLeft, ArrowRight, ArrowUpRight, Close } from "./icons";

/*
 * Project index: one row per project (year, name, kind, stack). On devices
 * with a fine pointer, a preview of the hovered project follows the cursor.
 * Each row opens the viewer with notes and links.
 */
export default function WorkList() {
	const listRef = useRef(null);
	const previewRef = useRef(null);
	const dialogRef = useRef(null);
	const [hovered, setHovered] = useState(null);
	const [armed, setArmed] = useState(false); // preview GIFs load on first hover
	const [index, setIndex] = useState(null);
	const plate = index === null ? null : PLATES[index];

	/* cursor-following preview */
	useEffect(() => {
		const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const list = listRef.current;
		const preview = previewRef.current;
		if (!fine || !list || !preview) return;
		gsap.set(preview, { xPercent: -50, yPercent: -50, scale: 0.85, autoAlpha: 0 });
		const dur = reduced ? 0 : 0.55;
		const toX = gsap.quickTo(preview, "x", { duration: dur, ease: "power3.out" });
		const toY = gsap.quickTo(preview, "y", { duration: dur, ease: "power3.out" });
		let shown = false;
		const pointer = { x: -1, y: -1 };
		const move = (e) => {
			toX(e.clientX);
			toY(e.clientY);
		};
		const enter = (e) => {
			shown = true;
			setArmed(true);
			gsap.set(preview, { x: e.clientX, y: e.clientY });
			gsap.to(preview, { autoAlpha: 1, scale: 1, duration: reduced ? 0 : 0.35, ease: "power3.out" });
		};
		const leave = () => {
			shown = false;
			gsap.to(preview, { autoAlpha: 0, scale: 0.85, duration: reduced ? 0 : 0.25, ease: "power2.out" });
			setHovered(null);
		};
		// a still mouse over a page that scrolls (auto-scroll, a jump to the top) may never
		// get a pointerleave, which left the empty preview stuck on screen: check on scroll
		const track = (e) => {
			pointer.x = e.clientX;
			pointer.y = e.clientY;
		};
		const recheck = () => {
			if (!shown) return;
			const under = pointer.x < 0 ? null : document.elementFromPoint(pointer.x, pointer.y);
			if (!under || !list.contains(under)) leave();
		};
		list.addEventListener("pointermove", move);
		list.addEventListener("pointerenter", enter);
		list.addEventListener("pointerleave", leave);
		window.addEventListener("pointermove", track, { passive: true });
		window.addEventListener("scroll", recheck, { passive: true });
		document.documentElement.addEventListener("pointerleave", leave);
		return () => {
			list.removeEventListener("pointermove", move);
			list.removeEventListener("pointerenter", enter);
			list.removeEventListener("pointerleave", leave);
			window.removeEventListener("pointermove", track);
			window.removeEventListener("scroll", recheck);
			document.documentElement.removeEventListener("pointerleave", leave);
		};
	}, []);

	/* viewer */
	useEffect(() => {
		const d = dialogRef.current;
		if (d && index !== null && !d.open) {
			d.showModal();
			document.body.classList.add("viewing");
		}
	}, [index]);
	const close = () => dialogRef.current?.close();
	const step = (dir) => setIndex((i) => (i + dir + PLATES.length) % PLATES.length);

	return (
		<>
			<ul className="work-list" role="list" ref={listRef}>
				{PLATES.map((p, i) => (
					<li key={p.name} data-reveal>
						<button
							type="button"
							className={`work-row${hovered !== null && hovered !== i ? " is-dim" : ""}`}
							onClick={() => setIndex(i)}
							onPointerEnter={() => setHovered(i)}
							onFocus={() => setHovered(i)}
							onBlur={() => setHovered(null)}
						>
							<span className="work-year">{p.year ?? "—"}</span>
							<span className="work-name">{p.name}</span>
							<span className="work-kind">{p.category}</span>
							<span className="work-stack">{p.tags.slice(0, 3).join(" · ")}</span>
							<span className="work-thumb" aria-hidden="true">
								<img src={p.image.src} width={p.image.width} height={p.image.height} alt="" loading="lazy" decoding="async" />
							</span>
							<ArrowUpRight className="work-arrow" />
						</button>
					</li>
				))}
			</ul>

			<div className="work-preview" ref={previewRef} aria-hidden="true">
				{PLATES.map((p, i) => (
					<img
						key={p.name}
						src={armed ? p.image.src : undefined}
						width={p.image.width}
						height={p.image.height}
						alt=""
						className={hovered === i ? "is-on" : undefined}
						decoding="async"
					/>
				))}
			</div>

			<dialog
				ref={dialogRef}
				className="viewer"
				aria-labelledby="viewer-title"
				onClose={() => {
					setIndex(null);
					document.body.classList.remove("viewing");
				}}
				onClick={(e) => {
					if (e.target === e.currentTarget) close();
				}}
				onKeyDown={(e) => {
					if (e.key === "ArrowRight") step(1);
					if (e.key === "ArrowLeft") step(-1);
				}}
			>
				{plate && (
					<div className="viewer-layout">
						<figure className="viewer-media">
							<img src={plate.image.src} width={plate.image.width} height={plate.image.height} alt={plate.alt} />
						</figure>
						<div className="viewer-copy">
							<div>
								<p className="label viewer-meta">
									{plate.category}
									{plate.year ? `, ${plate.year}` : ""}
								</p>
								<h3 id="viewer-title">{plate.name}</h3>
								<p className="viewer-notes">{plate.description}</p>
								<ul className="tags" role="list" aria-label="Built with">
									{plate.tags.map((t) => (
										<li key={t}>{t}</li>
									))}
								</ul>
								<div className="viewer-links">
									<a className="text-link" href={plate.live} target="_blank" rel="noreferrer">
										Open live site <ArrowUpRight />
									</a>
									{plate.source && (
										<a className="text-link" href={plate.source} target="_blank" rel="noreferrer">
											Source on GitHub <ArrowUpRight />
										</a>
									)}
								</div>
							</div>
							<div className="viewer-nav">
								<button type="button" onClick={() => step(-1)}>
									<ArrowLeft /> Previous
								</button>
								<span className="viewer-count" aria-live="polite">
									{index + 1} / {PLATES.length}
								</span>
								<button type="button" onClick={() => step(1)}>
									Next <ArrowRight />
								</button>
							</div>
						</div>
						<button type="button" className="close" onClick={close} aria-label="Close project">
							<Close />
						</button>
					</div>
				)}
			</dialog>
		</>
	);
}

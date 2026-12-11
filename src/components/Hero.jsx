"use client";

import { useEffect, useRef, useState } from "react";
import { LAYERS, PROFILE } from "@/data/projects";
import { ArrowRight, ArrowUpRight } from "./icons";

/* MAYANK, drawn as single-weight strokes so each letter can trace itself. */
const LIGHTS = [
	{ id: "overcast", label: "Overcast", tone: "light" },
	{ id: "dusk", label: "Dusk", tone: "light" },
	{ id: "night", label: "Night", tone: "dark" },
];
const STORE = "stack-light";

const LETTERS = [
	"M20 194 V18 L106 150 L192 18 V194",
	"M238 194 L324 18 L410 194 M268 134 H380",
	"M452 18 L540 112 L628 18 M540 112 V194",
	"M668 194 L754 18 L840 194 M698 134 H810",
	"M890 194 V18 L1040 194 V18",
	"M1094 18 V194 M1234 18 L1094 132 M1146 90 L1236 194",
];

export default function Hero() {
	const heroRef = useRef(null);
	const canvasRef = useRef(null);
	const labelRefs = useRef([]);
	const [status, setStatus] = useState("loading"); // loading | ready | failed
	const [light, setLight] = useState("overcast");
	const stackRef = useRef(null);
	const tone = LIGHTS.find((l) => l.id === light)?.tone ?? "light";

	// the fixed nav reads the hero tone to pick its glass
	useEffect(() => {
		document.documentElement.dataset.coverTone = tone;
	}, [tone]);

	const choose = (id) => {
		setLight(id);
		stackRef.current?.setCondition(id);
		try {
			localStorage.setItem(STORE, id);
		} catch {}
	};

	// arrow keys move between the three options (radio group pattern)
	const onLightsKey = (e) => {
		const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
		if (!step) return;
		e.preventDefault();
		const i = LIGHTS.findIndex((l) => l.id === light);
		const next = LIGHTS[(i + step + LIGHTS.length) % LIGHTS.length].id;
		choose(next);
		e.currentTarget.querySelector(`[data-light="${next}"]`)?.focus();
	};

	useEffect(() => {
		let disposed = false;
		let stack = null;
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const small = window.matchMedia("(max-width: 700px)").matches;
		let saved = "overcast";
		try {
			saved = localStorage.getItem(STORE) || "overcast";
		} catch {}
		if (!LIGHTS.some((l) => l.id === saved)) saved = "overcast";
		setLight(saved);

		import("./stack/scene")
			.then(({ createStack }) => {
				if (disposed) return;
				stack = createStack({
					canvas: canvasRef.current,
					hero: heroRef.current,
					labels: labelRefs.current,
					reduced,
					small,
					condition: saved,
				});
				stackRef.current = stack;
				setStatus("ready");
			})
			.catch((err) => {
				console.warn("3D stack unavailable, showing the still hero.", err);
				if (!disposed) setStatus("failed");
			});

		return () => {
			disposed = true;
			stack?.dispose();
			stackRef.current = null;
		};
	}, []);

	return (
		<section id="top" ref={heroRef} className={`hero is-${status}`} data-tone={tone} aria-labelledby="hero-title">
			<canvas ref={canvasRef} className="stage" aria-hidden="true" />

			<div className="opening" aria-hidden="true">
				<span>Loading</span>
			</div>

			<div className="guides" aria-hidden="true">
				<i className="guide-left" />
				<i />
				<i />
				<i className="guide-right" />
			</div>

			<div className="hero-copy">
				<h1 className="hero-title" id="hero-title">
					<span className="sr-only">Mayank Singh</span>
					<svg viewBox="0 0 1256 212" fill="none" stroke="currentColor" strokeWidth="11" aria-hidden="true">
						{LETTERS.map((d, i) => (
							<path key={d} d={d} pathLength="1" style={{ "--i": i }} />
						))}
					</svg>
				</h1>
				<p className="hero-lede">
					Software engineer building the whole stack: <span>interfaces</span>, <span>APIs</span> and the{" "}
					<span>prompts</span> between people and models.
				</p>
				<div className="hero-actions">
					<a className="button-solid" href="#work">
						See the work <ArrowRight />
					</a>
					<a className="text-link" href={`mailto:${PROFILE.email}`}>
						Write to me <ArrowUpRight />
					</a>
				</div>
			</div>

			<ul className="stack-labels" role="list" aria-label="What I build, top to bottom">
				{LAYERS.map((l, i) => (
					<li key={l.id} ref={(el) => (labelRefs.current[i] = el)} className="stack-label">
						<span className="stack-label-name">{l.name}</span>
						<span className="stack-label-tools">{l.tools}</span>
					</li>
				))}
			</ul>

			<div className="hero-foot">
				<span className="hero-now">Currently at {PROFILE.company}</span>
				<div className="glass lights" role="radiogroup" aria-label="Light" onKeyDown={onLightsKey}>
					{LIGHTS.map((l) => (
						<button
							key={l.id}
							type="button"
							role="radio"
							data-light={l.id}
							aria-checked={light === l.id}
							tabIndex={light === l.id ? 0 : -1}
							onClick={() => choose(l.id)}
						>
							{l.label}
						</button>
					))}
				</div>
				<a className="scroll-cue" href="#about">
					Scroll <span aria-hidden="true" className="scroll-rule" />
				</a>
			</div>
		</section>
	);
}

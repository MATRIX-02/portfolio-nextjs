"use client";

import { useEffect, useRef, useState } from "react";
import { createField } from "./field";

/* Mounts the dot field over every [data-dots] stage on the page. */
export default function DotField() {
	const ref = useRef(null);
	const [state, setState] = useState("loading"); // loading | ready | failed

	useEffect(() => {
		const quit = new AbortController();
		const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const stages = [...document.querySelectorAll("[data-dots]")];
		const onPoke = () => window.dispatchEvent(new Event("portrait:poked"));
		createField(ref.current, stages, { still, signal: quit.signal, onPoke })
			.then(() => !quit.signal.aborted && setState("ready"))
			.catch((err) => {
				console.warn("Dot field unavailable, showing the printed portrait.", err);
				if (!quit.signal.aborted) setState("failed");
			});
		return () => quit.abort();
	}, []);

	useEffect(() => {
		document.documentElement.dataset.field = state;
	}, [state]);

	return <canvas ref={ref} className="field" aria-hidden="true" />;
}

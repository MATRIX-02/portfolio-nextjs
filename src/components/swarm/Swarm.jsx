"use client";

import { useEffect, useRef } from "react";
import mark from "@/assets/mark.png";
import { createSwarm } from "./engine";
import { createSound } from "./sound";
import { swarmActions, swarmStore } from "./store";

const SPEEDS = [1, 1.5, 2, 3];

/* The cursor overlay. Desktop with a fine pointer only; never with reduced motion. */
export default function Swarm() {
	const layerRef = useRef(null);

	useEffect(() => {
		const html = document.documentElement;
		const ok =
			window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
			window.innerWidth > 700 &&
			!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (!ok) {
			html.classList.remove("swarm-build");
			return;
		}


		html.dataset.swarm = "on";
		const sound = createSound();
		const swarm = createSwarm({
			layer: layerRef.current,
			sound,
			mark: mark.src,
			onState: ({ built, ...patch }) => swarmStore.set(patch),
		});

		// first visit: build the page on a tour. Every visit after that: the swarm stays closed.
		let enabled = Boolean(html.dataset.swarmFirst);
		let speed = 1.5;
		swarm.setSpeed(speed);
		swarmStore.set({ available: true, enabled, sound: false, speed, tour: false });

		// sound is on by default; the browser lets it start at the visitor's first click or key
		const setSound = (on) => {
			if (on) {
				try {
					sound.enable();
				} catch {
					on = false;
				}
			} else {
				sound.sweep();
				sound.disable();
			}
			swarmStore.set({ sound: on });
		};

		if (enabled) {
			setSound(true);
			swarm.start({ intro: true, tour: true });
		} else html.classList.remove("swarm-build");

		swarmActions.toggle = () => {
			enabled = !enabled;
			swarmStore.set({ enabled });
			if (enabled) {
				window.scrollTo({ top: 0, behavior: "instant" });
				setSound(true);
				swarm.start({ intro: true, tour: true });
			} else {
				sound.sweep();
				swarm.stop();
				setSound(false);
			}
		};
		swarmActions.toggleSound = () => setSound(!sound.on);
		swarmActions.replay = () => {
			if (!enabled) {
				enabled = true;
				swarmStore.set({ enabled });
			}
			swarm.stop();
			window.scrollTo({ top: 0, behavior: "instant" });
			swarm.start({ intro: true, tour: true });
		};
		swarmActions.tour = () => swarmStore.set({ tour: swarm.setTour(!swarmStore.get().tour) });
		swarmActions.speed = (s) => {
			speed = s ?? SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
			swarm.setSpeed(speed);
			swarmStore.set({ speed });
		};

		// M sound · T tour · 1/2/3 speed · Esc skips the build
		const onKey = (e) => {
			if (e.metaKey || e.ctrlKey || e.altKey || !enabled) return;
			if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
			if (document.querySelector("dialog[open]")) return;
			const k = e.key.toLowerCase();
			if (k === "m") swarmActions.toggleSound();
			else if (k === "t" && swarmStore.get().building) swarmActions.tour();
			else if (["1", "2", "3"].includes(k)) swarmActions.speed(Number(k));
			else if (k === "escape" && swarmStore.get().building) {
				swarm.stop();
				swarm.start({ intro: false });
			}
		};
		window.addEventListener("keydown", onKey);

		return () => {
			window.removeEventListener("keydown", onKey);
			swarm.dispose();
			sound.dispose();
			Object.keys(swarmActions).forEach((k) => (swarmActions[k] = () => {}));
			swarmStore.set({ available: false, building: false, sound: false, tour: false });
			delete html.dataset.swarm;
		};
	}, []);

	return <div className="swarm" ref={layerRef} aria-hidden="true" hidden />;
}

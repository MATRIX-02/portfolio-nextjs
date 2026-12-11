"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * Scroll reveals for the dark sections: heading lines rise out of their
 * masks, everything marked [data-reveal] fades up in a short stagger, and
 * the hero copy drifts up as the hero scrolls away.
 */
export default function Reveals() {
	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		// when the cursor swarm is on, it builds the page instead
		if (document.documentElement.dataset.swarmOk) return;
		gsap.registerPlugin(ScrollTrigger);

		const ctx = gsap.context(() => {
			gsap.utils.toArray(".reveal-lines").forEach((h) => {
				gsap.from(h.querySelectorAll(".line > span"), {
					yPercent: 110,
					duration: 1.1,
					ease: "expo.out",
					stagger: 0.08,
					scrollTrigger: { trigger: h, start: "top 85%", once: true },
				});
			});

			gsap.set("[data-reveal]", { y: 28, autoAlpha: 0 });
			ScrollTrigger.batch("[data-reveal]", {
				start: "top 90%",
				once: true,
				onEnter: (els) =>
					gsap.fromTo(
						els,
						{ y: 28, autoAlpha: 0 },
						{ y: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", stagger: 0.09, overwrite: true }
					),
			});

			gsap.to(".hero-copy", {
				y: -120,
				autoAlpha: 0,
				ease: "none",
				scrollTrigger: { trigger: "#top", start: "top top", end: "70% top", scrub: 0.5 },
			});
		});

		// layout settles after fonts and images: re-measure triggers once
		const refresh = () => ScrollTrigger.refresh();
		document.fonts?.ready.then(refresh);
		window.addEventListener("load", refresh);

		return () => {
			ctx.revert();
			window.removeEventListener("load", refresh);
		};
	}, []);

	return null;
}

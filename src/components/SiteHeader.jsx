"use client";

import { useEffect, useState } from "react";
import { PROFILE } from "@/data/site";

/* Name and links. Slides away while you read down, comes back when you scroll up. */
export default function SiteHeader() {
	const [hidden, setHidden] = useState(false);
	const [sheet, setSheet] = useState("lime");

	useEffect(() => {
		const sheets = [...document.querySelectorAll("section[data-sheet]")];
		let last = window.scrollY;
		let frame = 0;
		const update = () => {
			frame = 0;
			const y = window.scrollY;
			if (Math.abs(y - last) > 6) {
				setHidden(y > last && y > 120);
				last = y;
			}
			const under = sheets.findLast?.((s) => s.getBoundingClientRect().top <= 32) ?? sheets[0];
			setSheet(under.dataset.sheet);
		};
		const queue = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", queue, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", queue);
		};
	}, []);

	return (
		<header className="site-header" data-hidden={hidden || undefined} data-sheet={sheet}>
			<a className="site-name" href="#top">
				{PROFILE.name}
			</a>
			<nav aria-label="Sections">
				<a href="#work">Work</a>
				<a href="#experience">Experience</a>
				<a href="#contact">Contact</a>
			</nav>
		</header>
	);
}

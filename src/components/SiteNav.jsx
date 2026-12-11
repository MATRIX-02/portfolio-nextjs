"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "./icons";
import { PROFILE } from "@/data/projects";
import SwarmControls from "./swarm/Controls";

const SECTIONS = [
	{ id: "top", label: "Home" },
	{ id: "about", label: "About" },
	{ id: "work", label: "Work" },
	{ id: "contact", label: "Contact" },
];

/* Fixed masthead: light glass over a light hero, dark glass over a Night hero and the sections. */
export default function SiteNav() {
	const [active, setActive] = useState("top");
	const [onCover, setOnCover] = useState(true);

	useEffect(() => {
		const nodes = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
		// active = the last section whose top has passed 40% of the viewport;
		// at the very bottom the last section wins, since it may never get there
		let frame = 0;
		const update = () => {
			frame = 0;
			const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
			if (atEnd) return setActive(nodes[nodes.length - 1]?.id ?? "top");
			const line = window.innerHeight * 0.4;
			let current = nodes[0]?.id ?? "top";
			for (const n of nodes) if (n.getBoundingClientRect().top <= line) current = n.id;
			setActive(current);
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);

		// the header sits ~90px tall: it is "on the cover" while the cover is under it
		const cover = document.getElementById("top");
		const tone = new IntersectionObserver(([e]) => setOnCover(e.isIntersecting), {
			rootMargin: "0px 0px -100% 0px",
			threshold: 0,
		});
		if (cover) tone.observe(cover);

		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			tone.disconnect();
		};
	}, []);

	return (
		<header className={`site-nav${onCover ? " on-cover" : ""}`}>
			<nav className="nav glass" aria-label="Sections">
				{SECTIONS.map((s) => (
					<a
						key={s.id}
						href={`#${s.id}`}
						className={active === s.id ? "selected" : undefined}
						aria-current={active === s.id ? "location" : undefined}
					>
						{s.label}
					</a>
				))}
			</nav>
			<div className="nav-end">
				<SwarmControls />
				<a className="glass pill-link" href={`mailto:${PROFILE.email}`}>
					Write to me <ArrowUpRight />
				</a>
			</div>
		</header>
	);
}

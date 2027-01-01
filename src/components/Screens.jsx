"use client";

import { useId, useRef, useState } from "react";

const NOTE = "The real app, running on made-up sample data.";

/* Every screen at once, as a row of phones. */
function Phones({ name, screens }) {
	return (
		<div className="screens" data-stage="">
			<ul className="phones" data-build="spread" role="list">
				{screens.map((s, i) => (
					<li key={s.name} className="phone" style={{ "--i": i }}>
						<div className="phone-frame">
							<img src={s.image.src} width={s.image.width} height={s.image.height} alt={`${name}, ${s.name}: ${s.text}`} loading="lazy" decoding="async" />
						</div>
						<p>
							<b>{s.name}</b> {s.text}
						</p>
					</li>
				))}
			</ul>
			<p className="screens-note">{NOTE}</p>
		</div>
	);
}

/* One big window, with a tab for each screen. Press it to see it full size. */
function Window({ name, screens, note }) {
	const [at, setAt] = useState(0);
	const id = useId();
	const tabs = useRef([]);
	const dialog = useRef(null);
	const now = screens[at];

	const onKey = (e) => {
		const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: screens.length - 1 }[e.key];
		if (to === undefined) return;
		e.preventDefault();
		const next = (to + screens.length) % screens.length;
		setAt(next);
		tabs.current[next]?.focus();
	};

	return (
		<div className="screens screens-window" data-stage="">
			<div className="screens-list">
				<div className="tabs" role="tablist" aria-label={`Screens of ${name}`} onKeyDown={onKey}>
					{screens.map((s, i) => (
						<button
							key={s.name}
							ref={(el) => (tabs.current[i] = el)}
							type="button"
							role="tab"
							id={`${id}-tab-${i}`}
							aria-selected={i === at}
							aria-controls={`${id}-panel`}
							tabIndex={i === at ? 0 : -1}
							onClick={() => setAt(i)}
						>
							{s.name}
						</button>
					))}
				</div>
				<p className="screens-text" aria-live="polite">
					{now.text}
				</p>
				<p className="screens-note">{NOTE}</p>
			</div>
			<div className="window" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${at}`}>
				<div className="window-shadow" data-dots="shadow" aria-hidden="true" />
				<button type="button" className="window-frame" data-build="frame" style={{ aspectRatio: `${now.image.width} / ${now.image.height}` }} onClick={() => dialog.current?.showModal()} aria-label={`See ${name}, ${now.name} full size`}>
					{screens.map((s, i) => (
						<img key={s.name} src={s.image.src} width={s.image.width} height={s.image.height} alt={i === at ? `${name}, ${s.name}: ${s.text}` : ""} data-on={i === at || undefined} loading="lazy" decoding="async" />
					))}
				</button>
				<i className="window-corner" data-guide={note} />
			</div>

			<dialog ref={dialog} className="full" aria-label={`${name}, ${now.name}`} onClick={() => dialog.current?.close()}>
				<img src={now.image.src} width={now.image.width} height={now.image.height} alt={`${name}, ${now.name}: ${now.text}`} loading="lazy" />
				<button type="button" className="button">
					Close
				</button>
			</dialog>
		</div>
	);
}

export default function Screens({ project: p }) {
	return p.phones ? <Phones name={p.name} screens={p.screens} /> : <Window name={p.name} screens={p.screens} note={p.screensGuide} />;
}

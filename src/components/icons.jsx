/* One authored set: 16px grid, 1.5 stroke, currentColor. */

const base = {
	width: 16,
	height: 16,
	viewBox: "0 0 16 16",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.5,
	strokeLinecap: "square",
	"aria-hidden": true,
	focusable: false,
};

export function ArrowUpRight(props) {
	return (
		<svg {...base} {...props}>
			<path d="M5 11 11 5M6 4.75h5.25V10" />
		</svg>
	);
}

export function ArrowLeft(props) {
	return (
		<svg {...base} {...props}>
			<path d="M13 8H3.5M7.25 4.25 3.5 8l3.75 3.75" />
		</svg>
	);
}

export function ArrowRight(props) {
	return (
		<svg {...base} {...props}>
			<path d="M3 8h9.5M8.75 4.25 12.5 8l-3.75 3.75" />
		</svg>
	);
}

export function Close(props) {
	return (
		<svg {...base} {...props}>
			<path d="m4 4 8 8M12 4l-8 8" />
		</svg>
	);
}

export function Cursor(props) {
	return (
		<svg {...base} strokeLinejoin="round" {...props}>
			<path d="M3.5 2.5v10l2.8-2.6 1.9 4.3 2-.9-1.9-4.2h3.9z" />
		</svg>
	);
}

export function Speaker(props) {
	return (
		<svg {...base} strokeLinejoin="round" {...props}>
			<path d="M2.5 6v4h2.75L9 13V3L5.25 6z" />
			<path d="M11.25 5.75a3.2 3.2 0 0 1 0 4.5M13 4a5.7 5.7 0 0 1 0 8" strokeLinecap="round" />
		</svg>
	);
}

export function SpeakerOff(props) {
	return (
		<svg {...base} strokeLinejoin="round" {...props}>
			<path d="M2.5 6v4h2.75L9 13V3L5.25 6z" />
			<path d="m11.5 6.5 3 3m0-3-3 3" strokeLinecap="round" />
		</svg>
	);
}

export function Replay(props) {
	return (
		<svg {...base} strokeLinecap="round" {...props}>
			<path d="M3 8a5 5 0 1 0 1.6-3.7" />
			<path d="M3.25 2.5v2.75H6" strokeLinejoin="round" />
		</svg>
	);
}

export function Play(props) {
	return (
		<svg {...base} strokeLinejoin="round" {...props}>
			<path d="M5 3.5v9l7-4.5z" />
		</svg>
	);
}

export function Pause(props) {
	return (
		<svg {...base} {...props}>
			<path d="M5.5 3.5v9M10.5 3.5v9" />
		</svg>
	);
}

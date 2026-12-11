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

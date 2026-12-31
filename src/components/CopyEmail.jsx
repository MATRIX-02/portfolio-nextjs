"use client";

import { useState } from "react";

export default function CopyEmail({ email }) {
	const [said, setSaid] = useState("");
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(email);
			setSaid("Copied");
		} catch {
			setSaid("Couldn't copy. Select the address instead.");
		}
		setTimeout(() => setSaid(""), 2400);
	};
	return (
		<>
			<button type="button" className="link" onClick={copy}>
				{said === "Copied" ? "Copied" : "Copy address"}
			</button>
			<span className="sr-only" role="status">
				{said}
			</span>
			{said && said !== "Copied" && <span aria-hidden="true">{said}</span>}
		</>
	);
}

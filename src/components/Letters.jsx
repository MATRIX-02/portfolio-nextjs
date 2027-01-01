/*
 * A heading set letter by letter, so Mayank's cursor can build it (`.pop`)
 * and the visitor's pointer can nudge it (`.letter`). Screen readers get the
 * plain text.
 */
export default function Letters({ as: Tag = "h2", lines, ...rest }) {
	return (
		<Tag {...rest} data-build="text" data-letters="">
			<span className="sr-only">{lines.join(" ")}</span>
			{lines.map((line) => (
				<span key={line} className="line" aria-hidden="true">
					{line.split(" ").map((word, i) => (
						<span key={i} className="word">
							{[...word].map((ch, k) => (
								<span key={k} className="letter">
									<span className="pop">{ch}</span>
								</span>
							))}
						</span>
					))}
				</span>
			))}
		</Tag>
	);
}

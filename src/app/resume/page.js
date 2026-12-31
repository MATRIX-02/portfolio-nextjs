import { ALSO, EDUCATION, EXPERIENCE, PROFILE, PROJECTS, SKILLS, SUMMARY } from "@/data/site";
import "./resume.css";

export const metadata = {
	title: "Mayank Singh, resume",
	description: SUMMARY,
};

const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function Entry({ title, href, aside, sub, points }) {
	return (
		<article>
			<h3>{href ? <a href={href}>{title}</a> : title}</h3>
			<p className="aside">{aside}</p>
			{sub && <p className="sub">{sub}</p>}
			<ul>
				{points.map((t) => (
					<li key={t}>{t}</li>
				))}
			</ul>
		</article>
	);
}

/* One A4 page. `npm run resume` prints it to public/Mayank-Singh-Resume.pdf. */
export default function Resume() {
	return (
		<div className="resume-desk">
			<nav className="resume-bar" aria-label="Resume">
				<a href="./">Back to the site</a>
				<a href={`./${PROFILE.resumeFile}`} download>
					Download PDF
				</a>
			</nav>
			<main className="resume">
				<header>
					<h1>{PROFILE.name}</h1>
					<p className="contact-line">
						<a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
						<a href={PROFILE.linkedin}>{bare(PROFILE.linkedin)}</a>
						<a href={PROFILE.github}>{bare(PROFILE.github)}</a>
					</p>
					<p>{SUMMARY}</p>
				</header>

				<section>
					<h2>Experience</h2>
					{EXPERIENCE.map((x) => (
						<Entry key={x.company} title={x.company} href={x.href} aside={x.when} sub={x.role} points={x.points} />
					))}
				</section>

				<section>
					<h2>Projects</h2>
					{PROJECTS.map((p) => (
						<Entry
							key={p.id}
							title={p.name}
							href={p.links.at(-1).href}
							aside={bare(p.links.at(-1).href)}
							sub={p.resume.stack}
							points={p.resume.points}
						/>
					))}
				</section>

				<section>
					<h2>Skills</h2>
					<dl>
						{SKILLS.map(([k, v]) => (
							<div key={k}>
								<dt>{k}</dt>
								<dd>{v}</dd>
							</div>
						))}
					</dl>
				</section>

				<section>
					<h2>Education</h2>
					<Entry title={EDUCATION.school} aside={EDUCATION.when} sub={EDUCATION.degree} points={ALSO} />
				</section>
			</main>
		</div>
	);
}

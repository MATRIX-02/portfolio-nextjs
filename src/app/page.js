import DotField from "@/components/dots/DotField";
import { ASPECT } from "@/components/dots/shapes";
import Guide from "@/components/Guide";
import Letters from "@/components/Letters";
import Screens from "@/components/Screens";
import SiteHeader from "@/components/SiteHeader";
import Springs from "@/components/Springs";
import CopyEmail from "@/components/CopyEmail";
import printed from "@/assets/dots/portrait-printed.webp";
import { ALSO, EDUCATION, EXPERIENCE, PROFILE, PROJECTS, SKILLS } from "@/data/site";

const away = { target: "_blank", rel: "noreferrer" };

/* The space a picture takes. The dot field draws into it. */
function Stage({ dots, children }) {
	return (
		<div className={`stage stage-${dots}`} data-dots={dots} style={{ "--aspect": ASPECT[dots] }}>
			{children}
		</div>
	);
}

function Project({ project: p }) {
	return (
		<section id={p.id} className="sheet project" data-sheet={p.sheet} aria-labelledby={`${p.id}-title`}>
			<div className="project-intro">
				<div className="project-text">
					<Letters id={`${p.id}-title`} lines={p.name.split(" ")} />
					<p className="need">{p.need}</p>
					<p>{p.about}</p>
					<dl className="facts">
						{p.facts.map(([k, v]) => (
							<div key={k}>
								<dt>{k}</dt>
								<dd>{v}</dd>
							</div>
						))}
					</dl>
					<p className="actions">
						<a className="button" href={p.links[0].href} {...away} data-guide={p.guide}>
							{p.links[0].label}
						</a>
						{p.links.slice(1).map((l) => (
							<a key={l.href} className="link" href={l.href} {...away}>
								{l.label}
								<span className="sr-only"> for {p.name} on GitHub</span>
							</a>
						))}
					</p>
				</div>
				<div className="project-stage" aria-hidden="true">
					<Stage dots={p.dots} />
				</div>
			</div>
			<Screens project={p} />
		</section>
	);
}

export default function Home() {
	return (
		<>
			<noscript>
				<style>{".printed{display:block!important}"}</style>
			</noscript>
			<a className="skip" href="#work">
				Skip to the work
			</a>
			<SiteHeader />
			<main>
				<section id="top" className="sheet hero" data-sheet="lime" aria-labelledby="hero-title">
					<div className="hero-stage" role="img" aria-label="Portrait of Mayank printed in dots: glasses, a beard and a dark jacket">
						<Stage dots="portrait">
							{/* shown only when the dot field cannot run */}
							<i className="printed" style={{ backgroundImage: `url(${printed.src})` }} />
							<i className="poke" data-guide="Go on, poke my face" data-guide-poked="Careful, those are my good glasses" />
						</Stage>
					</div>
					<div className="hero-text">
						<Letters as="h1" id="hero-title" lines={["I needed it,", "so I", "built it."]} />
						<p>
							I&rsquo;m {PROFILE.name}, a software engineer at{" "}
							<a href={PROFILE.companyUrl} {...away}>
								{PROFILE.company}
							</a>
							. I build web interfaces, Python services and Rust desktop apps.
						</p>
						<p className="actions">
							<a className="button" href="#work">
								See what I built
							</a>
							<a className="link" href={`./${PROFILE.resumeFile}`} {...away}>
								Resume (PDF)
							</a>
						</p>
					</div>
				</section>

				<div id="work">
					{PROJECTS.map((p) => (
						<Project key={p.id} project={p} />
					))}
				</div>

				<section id="experience" className="sheet experience" data-sheet="white" aria-labelledby="experience-title">
					<div className="stage-ramp" data-dots="ramp" aria-hidden="true" />
					<div className="experience-text">
						<div className="experience-lead">
							<Letters id="experience-title" lines={["The day job"]} />
							<p>
								I started with Java in 2017 and taught myself the rest. The tools above are my own. This is the work I do with a team.
							</p>
							<p className="actions">
								<a className="button" href={`./${PROFILE.resumeFile}`} {...away} data-guide="All of this on one page">
									Resume (PDF)
								</a>
								<a className="link" href="./resume">
									Read it here
								</a>
							</p>
						</div>
						<div className="experience-list">
							{EXPERIENCE.map((x) => (
								<article key={x.company}>
									<h3>
										{x.href ? (
											<a href={x.href} {...away}>
												{x.company}
											</a>
										) : (
											x.company
										)}
									</h3>
									<p className="role">
										{x.role}, {x.when}
									</p>
									<ul>
										{x.points.map((t) => (
											<li key={t}>{t}</li>
										))}
									</ul>
								</article>
							))}
							<article>
								<h3>{EDUCATION.school}</h3>
								<p className="role">
									{EDUCATION.degree}, {EDUCATION.when}
								</p>
								<ul>
									{ALSO.map((t) => (
										<li key={t}>{t}</li>
									))}
								</ul>
							</article>
							<dl className="skills">
								{SKILLS.map(([k, v]) => (
									<div key={k}>
										<dt>{k}</dt>
										<dd>{v}</dd>
									</div>
								))}
							</dl>
						</div>
					</div>
				</section>

				<section id="contact" className="sheet contact" data-sheet="lime" aria-labelledby="contact-title">
					<div className="contact-stage" aria-hidden="true">
						<Stage dots="hi" />
					</div>
					<div className="contact-text">
						<Letters id="contact-title" lines={["Need", "something", "built?"]} />
						<p>A role, a project, or a question about any of this. Email is the quickest way to reach me.</p>
						<p>
							<a className="mail" href={`mailto:${PROFILE.email}`} data-guide="Say hi back">
								{PROFILE.email}
							</a>
						</p>
						<p className="actions">
							<CopyEmail email={PROFILE.email} />
							<a className="link" href={PROFILE.linkedin} {...away}>
								LinkedIn
							</a>
							<a className="link" href={PROFILE.github} {...away}>
								GitHub
							</a>
						</p>
					</div>
					<footer>
						<p>Every dotted picture on this page is drawn by the same 15,000 dots.</p>
						<a className="link" href="#top">
							Back to the face
						</a>
					</footer>
				</section>
			</main>
			<DotField />
			<Guide />
			<Springs />
		</>
	);
}

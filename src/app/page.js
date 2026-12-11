import Hero from "@/components/Hero";
import SiteNav from "@/components/SiteNav";
import Reveals from "@/components/Reveals";
import WorkList from "@/components/WorkList";
import Swarm from "@/components/swarm/Swarm";
import { ArrowUpRight } from "@/components/icons";
import { ABOUT, EXPERIENCE, FEATURED, LAYERS, PROFILE } from "@/data/projects";
import mark from "@/assets/mark.png";

/* Heading whose lines rise out of a mask (see Reveals). */
function Lines({ as: Tag = "h2", id, lines }) {
	return (
		<Tag id={id} className="reveal-lines">
			{lines.map((line, i) => (
				<span key={i} className="line">
					<span>{line}</span>
				</span>
			))}
		</Tag>
	);
}

function SectionLine({ label, aside }) {
	return (
		<div className="section-line">
			<p className="label">
				<i className="section-square" aria-hidden="true" />
				{label}
			</p>
			{aside && <span className="label secondary">{aside}</span>}
		</div>
	);
}

export default function Home() {
	return (
		<>
			<a className="skip" href="#about">
				Skip to content
			</a>
			<SiteNav />
			<main>
				<Hero />

				{/* Split body: a sticky identity column beside the scrolling story. */}
				<div className="body-grid">
					<aside className="identity" aria-label="At a glance">
						<div className="identity-inner">
							<p className="identity-name">Mayank Singh</p>
							<p className="identity-role">
								{PROFILE.role} at{" "}
								<a href={PROFILE.companyUrl} target="_blank" rel="noreferrer">
									{PROFILE.company}
								</a>
							</p>
							<dl className="identity-stack">
								{LAYERS.map((l) => (
									<div key={l.id}>
										<dt className="label">{l.name}</dt>
										<dd>{l.tools}</dd>
									</div>
								))}
							</dl>
							<ul className="identity-links" role="list">
								<li>
									<a href={PROFILE.github} target="_blank" rel="noreferrer">
										GitHub <ArrowUpRight />
									</a>
								</li>
								<li>
									<a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
										LinkedIn <ArrowUpRight />
									</a>
								</li>
								<li>
									<a href={`mailto:${PROFILE.email}`}>
										Email <ArrowUpRight />
									</a>
								</li>
							</ul>
						</div>
					</aside>

					<div className="body-main">
						<section id="about" className="block" aria-labelledby="about-title">
							<SectionLine label="About" />
							<Lines
								id="about-title"
								lines={["The surface,", "and what is", <em key="u">underneath.</em>]}
							/>
							<div className="prose" data-reveal>
								{ABOUT.map((p) => (
									<p key={p.slice(0, 24)}>{p}</p>
								))}
							</div>
						</section>

						<section id="experience" className="block" aria-labelledby="experience-title">
							<SectionLine label="Experience" />
							<h2 id="experience-title" className="sr-only">
								Experience
							</h2>
							<ol className="timeline" role="list">
								{EXPERIENCE.map((x) => (
									<li key={x.company} className="timeline-row" data-reveal>
										<span className="label timeline-when">{x.when}</span>
										<div>
											<h3>
												{x.role}
												<span className="solidus"> · </span>
												<a href={x.href} target="_blank" rel="noreferrer">
													{x.company} <ArrowUpRight />
												</a>
											</h3>
											<p>{x.summary}</p>
											<ul className="tags" role="list" aria-label="Stack">
												{x.tags.map((t) => (
													<li key={t}>{t}</li>
												))}
											</ul>
										</div>
									</li>
								))}
							</ol>
						</section>

						<section id="work" className="block" aria-labelledby="work-title">
							<SectionLine label="Work" aside="2023 — 2024" />
							<Lines id="work-title" lines={["Selected", <em key="w">work.</em>]} />

							<article className="feature" aria-labelledby="featured-title" data-reveal>
								<figure className="feature-image">
									<img
										src={FEATURED.image.src}
										width={FEATURED.image.width}
										height={FEATURED.image.height}
										alt={FEATURED.alt}
										loading="lazy"
										decoding="async"
									/>
								</figure>
								<div className="feature-copy">
									<p className="label">
										<span className="dash" aria-hidden="true" /> Featured
										<span className="solidus" aria-hidden="true">
											/
										</span>
										{FEATURED.year}
									</p>
									<div>
										<h3 id="featured-title">
											Script<em>Quiz.</em>
										</h3>
										<p>{FEATURED.description}</p>
										<ul className="tags" role="list" aria-label="Built with">
											{FEATURED.tags.map((t) => (
												<li key={t}>{t}</li>
											))}
										</ul>
									</div>
									<div className="feature-links">
										<a className="under-button" href={FEATURED.live} target="_blank" rel="noreferrer">
											Open live site <ArrowUpRight />
										</a>
										<a className="under-button" href={FEATURED.source} target="_blank" rel="noreferrer">
											Source <ArrowUpRight />
										</a>
									</div>
								</div>
							</article>

							<p className="list-caption label secondary">More projects</p>
							<WorkList />
						</section>
					</div>
				</div>

				<section id="contact" className="contact" aria-labelledby="contact-title">
					<SectionLine label="Contact" aside="Email, LinkedIn, GitHub" />
					<div className="contact-body">
						<Lines id="contact-title" lines={["Have something", <>to <em>build?</em></>]} />
						<div className="contact-links" data-reveal>
							<a className="contact-mail" href={`mailto:${PROFILE.email}`}>
								{PROFILE.email}
							</a>
							<div className="contact-row">
								<a className="text-link" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
									LinkedIn <ArrowUpRight />
								</a>
								<a className="text-link" href={PROFILE.github} target="_blank" rel="noreferrer">
									GitHub <ArrowUpRight />
								</a>
							</div>
						</div>
					</div>

					<footer>
						<span className="signature">
							<img src={mark.src} width={44} height={44} alt="" />
							<span>
								Mayank
								<br />
								Singh
							</span>
						</span>
						<a className="back" href="#top">
							Back to top
						</a>
					</footer>
				</section>
			</main>
			<Reveals />
			<Swarm />
		</>
	);
}

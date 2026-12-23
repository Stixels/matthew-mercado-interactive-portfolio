import Image from "next/image";
import Link from "next/link";
import CaseFeatureSection from "@/components/CaseFeatureSection";
import FeedBank from "@/components/case/FeedBank";
import LitNumbers from "@/components/case/LitNumbers";
import { FilmVideo } from "@/components/FilmVideo";
import {
  getProjectById,
  portfolioProjects,
  type PortfolioProject,
} from "@/content/portfolio";
import { getPlace } from "@/content/portfolio/room";

function nameOf({ hubTitle, title }: PortfolioProject) {
  return hubTitle ?? title;
}

export default function ProjectView({ projectId }: { projectId: string }) {
  const project = getProjectById(projectId);
  if (!project) return null;

  const index = portfolioProjects.indexOf(project);
  const next = portfolioProjects[(index + 1) % portfolioProjects.length];
  const place = getPlace(project.id);
  const nextPlace = getPlace(next.id);
  const { headings } = project;
  const links = [
    project.liveUrl && { label: "Visit the live site", url: project.liveUrl },
    project.docsUrl && { label: "Read the docs", url: project.docsUrl },
    ...(project.links ?? []),
  ].filter((link): link is { label: string; url: string } => Boolean(link));
  const feeds = (project.screenshots ?? []).map((src, position) => ({
    src,
    label: project.screenshotDetails?.[position]?.label ?? project.title,
    description: project.screenshotDetails?.[position]?.description ?? "",
  }));
  const numbers =
    project.metrics ?? (project.outcomes ?? []).map((label) => ({ label }));

  return (
    <main
      className="case"
      style={{ "--case-accent": place.accent } as React.CSSProperties}
    >
      <header className="case-cover">
        <Image
          src={place.cover}
          alt=""
          fill
          priority
          sizes="100vw"
          className="case-cover-image"
        />
        <p className="er-feed" aria-hidden="true">
          <b>{place.camera}</b> {place.object}
        </p>
        <div className="mm-frame">
          <h1>{nameOf(project)}</h1>
          <p>{project.overview}</p>
          <p className="case-role">
            {project.role}, {project.timeline}
          </p>
          <div className="er-actions">
            {links.map((link, position) => (
              <a
                key={link.url}
                className={position === 0 ? "er-button" : "er-link"}
                href={link.url}
                target="_blank"
                rel="noreferrer"
              >
                {link.label}
              </a>
            ))}
            <Link
              className={links.length ? "er-link" : "er-button"}
              href={place.href}
            >
              Back to the room
            </Link>
          </div>
        </div>
      </header>

      {project.challenge && (
        <section className="block" aria-labelledby="case-brief">
          <div className="mm-frame case-brief">
            <h2 id="case-brief">{headings.brief}</h2>
            <p>{project.challenge}</p>
          </div>
        </section>
      )}

      {numbers.length > 0 && <LitNumbers numbers={numbers} />}

      {project.films?.map((film) => (
        <section key={film.src} className="block" aria-label={film.title}>
          <div className="mm-frame">
            <div className="case-split">
              <h2>{headings.filmsTitle ?? film.title}</h2>
              <p>{film.description}</p>
            </div>
            <div className="monitor">
              <FilmVideo
                src={film.src}
                poster={film.poster}
                label={`${film.title}, ${film.duration}`}
              />
              <p className="monitor-label" aria-hidden="true">
                {film.title} <span>{film.duration}</span>
              </p>
            </div>
          </div>
        </section>
      ))}

      {project.features?.map((feature) => (
        <CaseFeatureSection key={feature.title} feature={feature} />
      ))}

      {project.sections && project.sections.length > 0 && (
        <section className="block" aria-labelledby="case-build">
          <div className="mm-frame case-build">
            <h2 id="case-build">{headings.buildTitle ?? headings.build}</h2>
            <div>
              {project.sections.map((section) => (
                <article key={section.title}>
                  <h3>{section.title}</h3>
                  <p>{section.content}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {feeds.length > 0 && (
        <section className="block block-alt" aria-labelledby="case-feeds">
          <div className="mm-frame">
            <h2 id="case-feeds">{headings.footageTitle ?? "Footage"}</h2>
            <FeedBank feeds={feeds} ratio={project.screenshotRatio} />
          </div>
        </section>
      )}

      {feeds.length === 0 && project.mediaNote && (
        <section className="block block-alt" aria-label={headings.media}>
          <div className="mm-frame">
            <div className="monitor">
              <p className="case-no-signal">
                <strong>No signal</strong> {project.mediaNote}
              </p>
              <p className="monitor-label" aria-hidden="true">
                {place.camera} <span>{headings.media}</span>
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="block case-stack" aria-labelledby="case-stack">
        <div className="mm-frame">
          <h2 id="case-stack">{headings.stack}</h2>
          <p>{new Intl.ListFormat("en").format(project.stack)}.</p>
        </div>
      </section>

      <Link className="case-next" href={`/projects/${next.id}`}>
        <Image src={nextPlace.cover} alt="" fill sizes="100vw" />
        <span className="mm-frame">
          <span>Next, {nextPlace.object.toLowerCase()}</span>
          <strong>{nameOf(next)}</strong>
        </span>
      </Link>
    </main>
  );
}

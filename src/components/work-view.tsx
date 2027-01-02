import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Link2, Play } from "lucide-react";
import { useState } from "react";
import { Exhibit } from "@/components/exhibits";
import { ProjectLink } from "@/components/project-link";
import type { Block, Project } from "@/lib/content";
import { nextProject } from "@/lib/content";
import { useStudio } from "@/lib/studio-context";

export function WorkView({ project }: { project: Project }) {
  const next = nextProject(project.slug);
  const { copy } = useStudio();
  const [overview, ...blocks] = project.blocks;
  return (
    <main id="main" className={`case tone-${project.tone}`}>
      <header className="case-hero">
        <div className="case-bar">
          <Link to="/" hash="work" className="back">
            <ArrowLeft aria-hidden /> All projects
          </Link>
          <p>
            {project.kind}
            {project.badge ? <span className="badge">{project.badge}</span> : null}
          </p>
        </div>
        <h1>{project.title}</h1>
        <div className="case-intro">
          <p className="tagline">{project.tagline}</p>
          <div className="case-actions">
            {project.links.map((link, i) => (
              <a key={link.href} className={i ? "btn" : "btn solid"} href={link.href} target="_blank" rel="noreferrer">
                {link.label} <ArrowUpRight aria-hidden />
              </a>
            ))}
          </div>
        </div>
      </header>

      <div className={`case-media is-${project.media.kind === "video" ? "wide" : project.media.ratio}`}>
        <Media project={project} />
        {project.caption ? <p className="caption">{project.caption}</p> : null}
      </div>

      <dl className="case-facts">
        {project.facts.map((fact) => (
          <div key={fact.k}>
            <dt>{fact.k}</dt>
            <dd>{fact.v}</dd>
          </div>
        ))}
      </dl>

      <div className="case-body">
        <BlockView block={overview} />
      </div>

      <div className="case-body">
        <section className="block">
          <h2>My contribution</h2>
          <div className="prose">
            <p className="lead">{project.role}</p>
            <p>{project.contribution}</p>
            <ul className="points outcome-points" aria-label="Project outcomes">
              {project.outcomes.map((outcome) => (
                <li key={outcome.t}>
                  <h3>{outcome.t}</h3>
                  <p>{outcome.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <Exhibit project={project} />

      <div className="case-body">
        {blocks.map((block) => (
          <BlockView key={block.title} block={block} />
        ))}
        <section className="block">
          <h2>Built with</h2>
          <div>
            <ul className="stack">
              {project.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button type="button" className="text-link" onClick={() => copy(window.location.href, "Link copied")}>
              <Link2 aria-hidden /> Copy page link
            </button>
          </div>
        </section>
      </div>

      <ProjectLink slug={next.slug} className={`next-room tone-${next.tone}`}>
        <span className="next-label">Next project</span>
        <strong>{next.title}</strong>
        <span className="next-tagline">
          {next.tagline} <ArrowRight aria-hidden />
        </span>
        <img
          src={next.thumb}
          srcSet={next.thumbSet}
          sizes="(min-width: 900px) 30vw, 60vw"
          width={next.thumbSize[0]}
          height={next.thumbSize[1]}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </ProjectLink>
    </main>
  );
}

function Media({ project }: { project: Project }) {
  const media = project.media;
  const [failed, setFailed] = useState(false);
  if (media.kind === "video") return <Film id={media.id} title={media.title} project={project} />;
  if (failed) {
    return (
      <div className="shot plate" role="img" aria-label={media.alt}>
        <strong>{project.title}</strong>
      </div>
    );
  }
  return (
    <img
      className="shot"
      src={media.src}
      srcSet={media.srcSet}
      sizes={media.ratio === "portrait" ? "(min-width: 900px) 34rem, 88vw" : "(min-width: 900px) 88vw, 100vw"}
      width={media.size[0]}
      height={media.size[1]}
      alt={media.alt}
      fetchPriority="high"
      onError={() => setFailed(true)}
    />
  );
}

/** The player loads only when asked for, so the page stays light and private. */
function Film({ id, title, project }: { id: string; title: string; project: Project }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <div className="shot film">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <button type="button" className="shot film" onClick={() => setPlaying(true)}>
      <img
        src={project.thumb}
        srcSet={project.thumbSet}
        sizes="(min-width: 900px) 88vw, 100vw"
        width={project.thumbSize[0]}
        height={project.thumbSize[1]}
        alt={project.thumbAlt}
        fetchPriority="high"
      />
      <span className="btn solid">
        Play film <Play aria-hidden />
      </span>
    </button>
  );
}

function BlockView({ block }: { block: Block }) {
  if (block.kind === "prose") {
    return (
      <section className="block">
        <h2>{block.title}</h2>
        <div className="prose">
          {block.lead ? <p className="lead">{block.lead}</p> : null}
          {block.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>
    );
  }
  if (block.kind === "steps") {
    return (
      <section className="block block-steps">
        <h2>{block.title}</h2>
        <ol className="steps">
          {block.items.map((item) => (
            <li key={item.t}>
              <h3>{item.t}</h3>
              <p>{item.d}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  if (block.kind === "cards") {
    return (
      <section className="block">
        <h2>{block.title}</h2>
        <ul className="points">
          {block.items.map((item) => (
            <li key={item.t}>
              <h3>{item.t}</h3>
              <p>{item.d}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }
  return (
    <section className="block">
      <h2>{block.title}</h2>
      <div className="prose">
        <p>{block.body}</p>
        <ul className="swatches">
          {block.chips.map((chip) => (
            <li key={chip.label}>
              <i style={chip.hex ? { background: chip.hex } : undefined} aria-hidden>
                {chip.hex ? null : "Aa"}
              </i>
              {chip.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function MissingWork() {
  const { openSearch } = useStudio();
  return (
    <main id="main" className="missing">
      <h1>
        That project isn’t on the <em>shelf.</em>
      </h1>
      <p>This project isn’t listed in the index.</p>
      <Link to="/" hash="work" className="btn solid">
        Selected work
      </Link>
      <button type="button" className="btn" onClick={openSearch}>Search</button>
    </main>
  );
}

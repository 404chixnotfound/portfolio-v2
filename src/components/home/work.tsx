import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ProjectLink } from "@/components/project-link";
import { PROJECTS, type Project } from "@/lib/content";

const SIZES: Record<Project["tone"], string> = {
  nw: "(min-width: 900px) 62vw, 100vw",
  cv: "(min-width: 900px) 64vw, 100vw",
  hm: "(min-width: 900px) 60vw, 100vw",
  cp: "(min-width: 900px) 34vw, 70vw",
  mj: "(min-width: 900px) 62vw, 100vw",
};

/** HANGMAN GO! arrives with letters missing, as the game would have it. */
function RoomTitle({ project }: { project: Project }) {
  if (project.tone !== "hm") return <>{project.title}</>;
  const hidden = new Set([1, 4, 5, 8]);
  return (
    <span className="guess" aria-hidden>
      {project.title.split(" ").map((word, w) => (
        <span className="guess-word" key={word}>
          {[...word].map((letter, i) => {
            const at = w * word.length + i + w * 5;
            return (
              <span key={i} className={hidden.has(at) ? "slot" : undefined} style={{ ["--k" as string]: i }}>
                <i>{letter}</i>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

export function Work() {
  return (
    <section className="work" id="work">
      <div className="work-head">
        <h2 className="display">Selected work</h2>
        <nav
          aria-label="Selected projects"
          onKeyDown={(event) => {
            const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
            if (!step) return;
            event.preventDefault();
            const links = [...event.currentTarget.querySelectorAll("a")];
            const at = links.indexOf(document.activeElement as HTMLAnchorElement);
            links[Math.max(0, Math.min(links.length - 1, at + step))]?.focus();
          }}
        >
          <ol className="work-index">
            {PROJECTS.map((project) => (
              <li key={project.slug} className={`tone-${project.tone}`}>
                <a href={`#room-${project.slug}`}>
                  <span>{project.index}</span>
                  <b>{project.title}</b>
                  <span>{project.kind}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="rooms">
        {PROJECTS.map((project) => (
          <Room key={project.slug} project={project} />
        ))}
      </div>
    </section>
  );
}

function Room({ project }: { project: Project }) {
  const live = project.links[0];
  const room = useRef<HTMLElement>(null);
  // Phone rooms can be taller than the screen: the stylesheet needs the height
  // to let each one scroll through before it sticks.
  useEffect(() => {
    const el = room.current;
    if (!el) return;
    const observer = new ResizeObserver(() => el.style.setProperty("--room-h", `${el.offsetHeight}px`));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <span id={`room-${project.slug}`} className="room-anchor" />
      <article ref={room} className={`room room-${project.tone} tone-${project.tone}`}>
        <ProjectLink slug={project.slug} className="room-media" label={`${project.title} case study`}>
          <img
            src={project.thumb}
            srcSet={project.thumbSet}
            sizes={SIZES[project.tone]}
            width={project.thumbSize[0]}
            height={project.thumbSize[1]}
            alt={project.thumbAlt}
            loading="lazy"
            decoding="async"
          />
        </ProjectLink>
        <h3 className="room-title reveal" aria-label={project.title}>
          <RoomTitle project={project} />
        </h3>
        <div className="room-copy">
          <p className="room-kind">
            <span>{project.index}</span>
            {project.kind}
            {project.slug === "not-whot" && <span className="room-featured">Latest project</span>}
          </p>
          <p className="room-text">{project.summary}</p>
          <ul className="tags" aria-label="Built with">
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <div className="room-actions">
            <ProjectLink slug={project.slug} className="btn solid">
              Case study <ArrowRight aria-hidden />
            </ProjectLink>
            <a className="btn" href={live.href} target="_blank" rel="noreferrer">
              {live.label} <ArrowUpRight aria-hidden />
            </a>
          </div>
        </div>
      </article>
    </>
  );
}

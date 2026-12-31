import { ProjectLink } from "@/components/project-link";
import { PROJECTS } from "@/lib/content";
import { useClock } from "@/lib/studio-context";

export function About() {
  const clock = useClock();
  return (
    <section className="about" id="about">
      <h2 className="about-title" aria-label="Renovating technology">
        <span aria-hidden className="widen">
          Renovating
        </span>
        <span aria-hidden className="tighten">
          technology
        </span>
      </h2>

      <div className="about-grid">
        <p className="about-lead reveal">
          I’m Emmanuel Chukwuma, a software developer who treats code like both a tool and a <em>canvas.</em>
        </p>
        <dl className="facts reveal">
          <div>
            <dt>Location</dt>
            <dd>Abuja, Nigeria</dd>
          </div>
          <div>
            <dt>Focus</dt>
            <dd>Game and web app development</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>Open to work</dd>
          </div>
          <div>
            <dt>Local time</dt>
            <dd>
              <time>{clock}</time>
            </dd>
          </div>
        </dl>
        <div className="about-copy reveal">
          <p>
            I build web apps, games, and dapps, whether they run on-chain, in a browser, or as standalone software. My
            work moves across web application engineering, game development, UI/UX design and architecture, DaaS, and
            smart contracts. Between the bigger builds I make experiments, like a watermelon jelly you can pick up in
            the browser.
          </p>
          <p>
            The thread that ties it all together is <em>renovation</em>: I take familiar systems, strip them down, and
            rebuild them with fewer assumptions. Sometimes that means rewriting a game mechanic, or building a newer
            version of a web app. Always it means making the thing clearer, faster, or more honest.
          </p>
          <p>
            I’m drawn to the indie ethos: small teams, strong visions, and work that doesn’t need a marketing budget to
            be felt.
          </p>
        </div>
      </div>

      <div className="log">
        <h3 className="log-title">What I found, and what it became</h3>
        <ol>
          {PROJECTS.map((project) => (
            <li key={project.slug} className={`log-row reveal tone-${project.tone}`}>
              <ProjectLink slug={project.slug} label={`${project.found}, rebuilt as: ${project.rebuilt}. ${project.title} case study`}>
                <s className="log-old">{project.found}</s>
                <strong className="log-new">{project.rebuilt}</strong>
                <span className="log-name">{project.title}</span>
              </ProjectLink>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

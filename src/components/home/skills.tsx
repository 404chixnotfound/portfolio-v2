import { ProjectLink } from "@/components/project-link";
import { SKILLS, TOOL_PROJECTS, getProject } from "@/lib/content";

/** The toolkit, set as one wall of type. Numbers point to the project that used the tool. */
export function Skills() {
  return (
    <section className="skills" id="skills">
      <div className="skills-head">
        <h2 className="display">Skills</h2>
        <p>
          The small numbers point to the project where each tool was put to work.
        </p>
      </div>
      <div className="toolwall">
        {SKILLS.map((group) => (
          <section key={group.title} className="toolset reveal">
            <h3>{group.title}</h3>
            <ul>
              {group.items.map((item) => {
                const projects = (TOOL_PROJECTS[item] ?? []).flatMap((slug) => getProject(slug) ?? []);
                return (
                  <li key={item} className={projects[0] ? `is-used tone-${projects[0].tone}` : undefined}>
                    <span className="tool">{item}</span>
                    {projects.map((project) => (
                      <sup key={project.slug}>
                        <ProjectLink slug={project.slug} label={`${item}, used in ${project.title}`}>
                          {project.index}
                        </ProjectLink>
                      </sup>
                    ))}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

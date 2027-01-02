import { createFileRoute, notFound } from "@tanstack/react-router";
import { getProject } from "@/lib/content";
import { pageHead, projectSchema } from "@/lib/seo";
import { MissingWork, WorkView } from "@/components/work-view";

export const Route = createFileRoute("/work/$slug")({
  head: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) {
      return {
        meta: [
          { title: "Page not found — Chix.dev" },
          { name: "description", content: "That project isn’t on the shelf." },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    return pageHead({
      title: `${project.title}, ${project.kind.replace(/^[A-Z](?=[a-z]+ )/, (l) => l.toLowerCase())} — Chix.dev`,
      description: project.description,
      path: `/work/${project.slug}`,
      type: "article",
      image: `/og/${project.slug}.jpg`,
      schema: projectSchema(project),
    });
  },
  loader: ({ params }) => {
    if (!getProject(params.slug)) throw notFound();
    return null;
  },
  notFoundComponent: MissingWork,
  component: WorkRoute,
});

function WorkRoute() {
  const { slug } = Route.useParams();
  const project = getProject(slug);
  if (!project) return <MissingWork />;
  return <WorkView key={slug} project={project} />;
}

import { useNavigate } from "@tanstack/react-router";
import { Command } from "cmdk";
import { EMAIL, PROJECTS, SOCIALS } from "@/lib/content";
import { useStudio } from "@/lib/studio-context";
import { toggleTheme } from "@/lib/theme";

export function SearchDialog({
  open,
  onOpenChange,
  go,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  go: (hash: string) => void;
}) {
  const navigate = useNavigate();
  const { copy } = useStudio();
  const close = () => onOpenChange(false);
  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Search the portfolio"
      overlayClassName="cmdk-overlay"
      contentClassName="cmdk-dialog"
      loop
    >
      <Command.Input placeholder="Jump to a project, page, or action" />
      <Command.List>
        <Command.Empty>Nothing matches. Try a project name, or “email”.</Command.Empty>
        <Command.Group heading="Projects">
          {PROJECTS.map((project) => (
            <Command.Item
              key={project.slug}
              className={`tone-${project.tone}`}
              value={`${project.title} ${project.kind}`}
              onSelect={() => {
                close();
                void navigate({ to: "/work/$slug", params: { slug: project.slug } });
              }}
            >
              <span>
                <i className="swatch-dot" />
                {project.title}
              </span>
              <small>{project.kind}</small>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Pages">
          <Command.Item onSelect={() => go("about")}>About</Command.Item>
          <Command.Item onSelect={() => go("work")}>Work</Command.Item>
          <Command.Item onSelect={() => go("skills")}>Skills</Command.Item>
          <Command.Item onSelect={() => go("contact")}>Contact</Command.Item>
          <Command.Item
            value="2026 Wrap slides"
            onSelect={() => {
              close();
              window.location.assign("/wrap");
            }}
          >
            2026 Wrap
            <small>Slides</small>
          </Command.Item>
        </Command.Group>
        <Command.Group heading="Actions">
          <Command.Item
            onSelect={() => {
              close();
              copy(EMAIL, "Email copied");
            }}
          >
            Copy email
          </Command.Item>
          <Command.Item
            onSelect={() => {
              close();
              toggleTheme();
            }}
          >
            Toggle theme
          </Command.Item>
          {SOCIALS.map((social) => (
            <Command.Item
              key={social.href}
              onSelect={() => {
                window.open(social.href, "_blank", "noopener,noreferrer");
                close();
              }}
            >
              {social.label}
              <small>External</small>
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}

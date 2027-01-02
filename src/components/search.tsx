import { useNavigate } from "@tanstack/react-router";
import { Command } from "cmdk";
import * as Dialog from "@radix-ui/react-dialog";
import { EMAIL, PROJECTS, SOCIALS } from "@/lib/content";
import { useStudio } from "@/lib/studio-context";
import { toggleTheme } from "@/lib/theme";

export function SearchDialog({
  open,
  onOpenChange,
  go,
  restoreFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  go: (hash: string) => void;
  restoreFocus: () => void;
}) {
  const navigate = useNavigate();
  const { copy } = useStudio();
  const close = () => onOpenChange(false);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="cmdk-overlay" />
        <Dialog.Content
          className="cmdk-dialog"
          aria-label="Search the portfolio"
          aria-modal="true"
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreFocus();
          }}
        >
          <Dialog.Title className="sr-only">Search the portfolio</Dialog.Title>
          <Command label="Search projects, pages and actions" loop>
      <Command.Input aria-label="Search projects, pages and actions" placeholder="Jump to a project, page, or action" />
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
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

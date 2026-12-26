import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useStudio } from "@/lib/studio-context";

/** A real link that leaves through the project's coat of paint when motion is welcome. */
export function ProjectLink({
  slug,
  className,
  children,
  label,
}: {
  slug: string;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  const { depart } = useStudio();
  return (
    <Link
      to="/work/$slug"
      params={{ slug }}
      className={className}
      aria-label={label}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        event.preventDefault();
        depart(slug);
      }}
    >
      {children}
    </Link>
  );
}

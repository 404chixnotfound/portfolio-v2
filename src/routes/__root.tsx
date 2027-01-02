import { createRootRoute, HeadContent, Link, Outlet, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Studio } from "@/components/studio";
import { useStudio } from "@/lib/studio-context";
import { THEME_COLORS } from "@/lib/theme";
import appCss from "../styles.css?url";

const themeBoot = `try{var t=localStorage.getItem("theme");if(t!=="dark"&&t!=="light"){t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t;document.documentElement.classList.add("js");if(localStorage.getItem("sound")==="on")document.documentElement.dataset.sound="on"}catch(e){}`;

export const Route = createRootRoute({
  head: ({ match }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: match._notFound || match.status === "notFound" ? "Page not found — Chix.dev" : "Chix.dev" },
      ...(match._notFound || match.status === "notFound" ? [{ name: "robots", content: "noindex" }] : []),
      { name: "apple-mobile-web-app-title", content: "Chix.dev" },
      { name: "theme-color", content: THEME_COLORS.light },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "/fonts/archivo-var.woff2",
        crossOrigin: "anonymous",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icon-180.png" },
    ],
  }),
  shellComponent: RootShell,
  component: () => (
    <Studio>
      <Outlet />
    </Studio>
  ),
  notFoundComponent: MissingPage,
});

function MissingPage() {
  const { openSearch } = useStudio();
  return (
    <main id="main" className="missing">
      <h1>This page isn’t on the <em>shelf.</em></h1>
      <p>The address may have changed, or it was never built.</p>
      <Link to="/" className="btn solid">Back home</Link>
      <Link to="/" hash="work" className="btn">Selected work</Link>
      <button type="button" className="btn" onClick={openSearch}>Search</button>
    </main>
  );
}

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

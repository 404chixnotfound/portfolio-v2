import { createRootRoute, HeadContent, Link, Outlet, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { Studio } from "@/components/studio";
import { THEME_COLORS } from "@/lib/theme";
import appCss from "../styles.css?url";

const themeBoot = `try{var t=localStorage.getItem("theme");if(t!=="dark"&&t!=="light"){t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t;document.documentElement.classList.add("js");if(localStorage.getItem("sound")==="on")document.documentElement.dataset.sound="on"}catch(e){}`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Chix.dev" },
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
  notFoundComponent: () => (
    <main id="main" className="missing">
      <h1>
        This page isn’t on the <em>shelf.</em>
      </h1>
      <p>The address may have changed, or it was never built.</p>
      <Link to="/" className="btn solid">
        Back home
      </Link>
    </main>
  ),
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>{children}</AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}

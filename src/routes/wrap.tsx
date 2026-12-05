import { createFileRoute } from "@tanstack/react-router";
import wrapHtml from "@/wrap/wrap.html?raw";

/**
 * The 2026 Wrap: a self-contained slide deck at /wrap.
 * It ships as its own HTML document (own fonts, styles and script), so it is
 * served straight from a server handler, the same way sitemap.xml is.
 */
export const Route = createFileRoute("/wrap")({
  server: {
    handlers: {
      GET: () =>
        new Response(wrapHtml, {
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "public, max-age=300",
          },
        }),
    },
  },
});

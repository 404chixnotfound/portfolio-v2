import { createFileRoute } from "@tanstack/react-router";
import { HomeView } from "@/components/home-view";
import { HOME_SCHEMA, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "Chix.dev — Renovating technology",
      description:
        "Chix is a software developer in Abuja who strips familiar software down and rebuilds it: web platforms, games and on-chain apps. Open to work.",
      path: "/",
      schema: HOME_SCHEMA,
    }),
  component: HomeView,
});

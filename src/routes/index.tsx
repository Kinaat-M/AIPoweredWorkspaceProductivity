import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/workly-dashboard";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · Workly AI" },
      {
        name: "description",
        content: "Your seven AI productivity tools, together in one private Workly workspace.",
      },
      { property: "og:title", content: "Dashboard · Workly AI" },
      { property: "og:description", content: "Less busywork. More time for what matters." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

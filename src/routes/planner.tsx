import { createFileRoute } from "@tanstack/react-router";
import { ToolPage } from "@/components/workly-tool";
export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Task Planner · Workly AI" },
      { name: "description", content: "AI Task Planner in your private Workly AI workplace." },
      { property: "og:title", content: "AI Task Planner · Workly AI" },
      { property: "og:description", content: "Make work feel lighter with ai task planner." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ToolPage kind="planner" />;
}

import { createFileRoute } from "@tanstack/react-router";
import { ToolPage } from "@/components/workly-tool";
export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Productivity Insights · Workly AI" },
      {
        name: "description",
        content: "Productivity Insights in your private Workly AI workplace.",
      },
      { property: "og:title", content: "Productivity Insights · Workly AI" },
      { property: "og:description", content: "Make work feel lighter with productivity insights." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ToolPage kind="insights" />;
}

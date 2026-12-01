import { createFileRoute } from "@tanstack/react-router";
import { ToolPage } from "@/components/workly-tool";
export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant · Workly AI" },
      {
        name: "description",
        content: "AI Research Assistant in your private Workly AI workplace.",
      },
      { property: "og:title", content: "AI Research Assistant · Workly AI" },
      { property: "og:description", content: "Make work feel lighter with ai research assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ToolPage kind="research" />;
}

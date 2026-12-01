import { createFileRoute } from "@tanstack/react-router";
import { ToolPage } from "@/components/workly-tool";
export const Route = createFileRoute("/notes")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer · Workly AI" },
      {
        name: "description",
        content: "Meeting Notes Summarizer in your private Workly AI workplace.",
      },
      { property: "og:title", content: "Meeting Notes Summarizer · Workly AI" },
      {
        property: "og:description",
        content: "Make work feel lighter with meeting notes summarizer.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ToolPage kind="notes" />;
}

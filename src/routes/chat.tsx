import { createFileRoute } from "@tanstack/react-router";
import { ToolPage } from "@/components/workly-tool";
export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Workplace Chat · Workly AI" },
      { name: "description", content: "AI Workplace Chat in your private Workly AI workplace." },
      { property: "og:title", content: "AI Workplace Chat · Workly AI" },
      { property: "og:description", content: "Make work feel lighter with ai workplace chat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ToolPage kind="chat" />;
}

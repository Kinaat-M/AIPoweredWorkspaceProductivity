import { createFileRoute } from "@tanstack/react-router";
import { ToolPage } from "@/components/workly-tool";
export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator · Workly AI" },
      {
        name: "description",
        content: "Smart Email Generator in your private Workly AI workplace.",
      },
      { property: "og:title", content: "Smart Email Generator · Workly AI" },
      { property: "og:description", content: "Make work feel lighter with smart email generator." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ToolPage kind="email" />;
}

import { createFileRoute } from "@tanstack/react-router";
import { ToolPage } from "@/components/workly-tool";
export const Route = createFileRoute("/documents")({
  head: () => ({
    meta: [
      { title: "AI Document Assistant · Workly AI" },
      {
        name: "description",
        content: "AI Document Assistant in your private Workly AI workplace.",
      },
      { property: "og:title", content: "AI Document Assistant · Workly AI" },
      { property: "og:description", content: "Make work feel lighter with ai document assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ToolPage kind="documents" />;
}

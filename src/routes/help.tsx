import { createFileRoute, Link } from "@tanstack/react-router";
import { disclaimer } from "@/lib/workly";
export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & responsible AI · Workly AI" },
      {
        name: "description",
        content: "Privacy, responsible AI and help for your Workly workspace.",
      },
      { property: "og:title", content: "Help & responsible AI · Workly AI" },
      { property: "og:description", content: "Work confidently, with human judgment in control." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Help,
});
function Help() {
  return (
    <div className="help-page">
      <div className="eyebrow">WORK WITH CONFIDENCE</div>
      <h1>Help & Support</h1>
      <h2>Responsible AI</h2>
      <p>{disclaimer}</p>
      <h2>Your private workspace</h2>
      <p>
        Saved work is available only to your signed-in account. Raw documents are read in your
        browser; extracted text is sent for AI analysis and saved only when you choose Save. Avoid
        sharing sensitive information without authorization.
      </p>
      <h2>Research & accuracy</h2>
      <p>
        Workly does not browse the live internet. Research reports use your supplied material and AI
        analysis. Verify important facts, references, dates and recommendations independently.
      </p>
      <h2>Your saved work</h2>
      <p>
        Manage saved items in <Link to="/settings">Settings</Link>. Deleting a saved item is
        permanent.
      </p>
      <h2>When AI is unavailable</h2>
      <p>
        Your input stays on the page if generation fails. Check your account session and try again
        only when you're ready. No sample answers are substituted for real AI results.
      </p>
    </div>
  );
}

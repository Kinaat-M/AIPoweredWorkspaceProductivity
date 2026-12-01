import {
  Mail,
  NotebookPen,
  ListChecks,
  Search,
  MessagesSquare,
  FileText,
  ChartNoAxesCombined,
} from "lucide-react";
export const tools = [
  {
    id: "email",
    path: "/email",
    name: "Smart Email Generator",
    nav: "Email Generator",
    icon: Mail,
    color: "blue",
    description: "Find the right words, every time. Create polished emails in seconds.",
    action: "Generate Email",
    fields: [
      "Recipient / audience",
      "Email subject",
      "Purpose of email",
      "Key points to communicate",
      "Additional context",
    ],
    prompt:
      "Draft a subject line and complete email with appropriate greeting and closing. Respect selected tone and email type. Do not invent commitments.",
  },
  {
    id: "notes",
    path: "/notes",
    name: "Meeting Notes Summarizer",
    nav: "Notes Summarizer",
    icon: NotebookPen,
    color: "violet",
    description: "Turn long meetings into clear summaries, decisions, and next steps.",
    action: "Summarize Meeting",
    fields: ["Meeting title", "Meeting date", "Participants", "Meeting notes / transcript"],
    prompt:
      "Return executive summary, discussion points, decisions, outstanding questions and an action-item Markdown table with Task, Responsible person, Deadline, Status. Missing names and deadlines must be Not specified. Never invent decisions.",
  },
  {
    id: "planner",
    path: "/planner",
    name: "AI Task Planner",
    nav: "Task Planner",
    icon: ListChecks,
    color: "pink",
    description: "Bring order to your to-do list. Prioritize tasks and plan a productive day.",
    action: "Generate Schedule",
    fields: ["Availability", "Schedule period"],
    prompt:
      "Use Eisenhower priority quadrants. Return a realistic schedule table with time slots, tasks and priority, breaks, conflicts and delegation recommendations. Do not schedule outside stated availability; explicitly flag conflicts. Never invent deadlines.",
  },
  {
    id: "research",
    path: "/research",
    name: "AI Research Assistant",
    nav: "Research",
    icon: Search,
    color: "teal",
    description: "Explore ideas, simplify complex topics, and uncover useful insights.",
    action: "Create Research Report",
    fields: [
      "Research topic or question",
      "Research objective",
      "Intended audience",
      "Source material",
    ],
    prompt:
      "Return overview, key findings, insights, opportunities, risks/limitations, recommendations and provided sources. No live web search is available. Disclose this. Distinguish supplied evidence, AI analysis and unverified claims. Never fabricate URLs, citations, quotations or statistics.",
  },
  {
    id: "chat",
    path: "/chat",
    name: "AI Workplace Chat",
    nav: "AI Chat",
    icon: MessagesSquare,
    color: "coral",
    description: "A thinking partner for your workday. Ask, brainstorm, and get unstuck.",
    action: "Send",
    fields: [],
    prompt:
      "Respond to workplace questions with practical professional guidance. Use conversation context. Do not claim guaranteed facts or professional advice.",
  },
  {
    id: "documents",
    path: "/documents",
    name: "AI Document Assistant",
    nav: "Document Assistant",
    icon: FileText,
    color: "amber",
    description: "From lengthy documents to useful answers. Find what matters most.",
    action: "Analyze Document",
    fields: ["Document question"],
    prompt:
      "Use only document text. Return overview, key information, important dates, responsibilities, action items and risks. Answer document questions only from the document; if absent explicitly say the answer is not contained in the document.",
  },
  {
    id: "insights",
    path: "/insights",
    name: "Productivity Insights",
    nav: "Productivity Insights",
    icon: ChartNoAxesCombined,
    color: "green",
    description: "See your progress and discover a smarter way to work.",
    action: "Generate Weekly Report",
    fields: [],
    prompt:
      "Analyze supplied actual activity and tasks. Return patterns, bottlenecks, realistic goals and workflow recommendations. If insufficient data say so. Never invent metrics or verified time savings.",
  },
] as const;
export type ToolId = (typeof tools)[number]["id"];
export const toolIds = [
  "email",
  "notes",
  "planner",
  "research",
  "chat",
  "documents",
  "insights",
] as const;
export function priority(important: boolean, urgent: boolean) {
  return important ? (urgent ? "Do first" : "Schedule") : urgent ? "Delegate" : "Postpone";
}
export function validateDocument(name: string, size: number) {
  if (!/\.(pdf|docx|txt)$/i.test(name))
    throw new Error("Please choose a PDF, DOCX or TXT document.");
  if (size > 10 * 1024 * 1024) throw new Error("Documents must be 10 MB or smaller.");
}
export const disclaimer =
  "Workly AI uses artificial intelligence to assist with workplace productivity. AI-generated content may contain inaccuracies or incomplete information. Always review, verify and edit generated content before using it for important workplace decisions. Do not upload confidential or sensitive information unless you are authorized to do so.";

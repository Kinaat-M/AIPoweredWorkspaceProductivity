import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import {
  Sparkles,
  Copy,
  Save,
  Download,
  RotateCcw,
  Trash2,
  Upload,
  Send,
  Plus,
  Check,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { tools, priority, type ToolId } from "@/lib/workly";
import { useWorkspace } from "@/lib/workly-context";
import { generateWorkly } from "@/lib/workly.functions";
import { extractDocument } from "@/lib/document-extraction";
import { supabase } from "@/integrations/supabase/client";
export function ToolPage({ kind }: { kind: ToolId }) {
  const tool = tools.find((t) => t.id === kind);
  const workspace = useWorkspace();
  const generate = useServerFn(generateWorkly);
  const [values, setValues] = useState<Record<string, string>>({});
  const [tone, setTone] = useState("Professional");
  const [emailType, setEmailType] = useState("General business communication");
  const [detail, setDetail] = useState("Detailed");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [document, setDocument] = useState("");
  const [filename, setFilename] = useState("");
  const [savedId, setSavedId] = useState<string>();
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [duration, setDuration] = useState("30");
  const [important, setImportant] = useState(true);
  const [urgent, setUrgent] = useState(false);
  const [editingTask, setEditingTask] = useState<string>();
  if (!tool) return null;
  const entries = workspace.content.filter((c) => c.kind === kind);
  const set = (key: string, value: string) => setValues((v) => ({ ...v, [key]: value }));
  async function run(revision = "") {
    if (!workspace.user) {
      setError("Sign in to use AI in your private workspace.");
      return;
    }
    const raw = Object.entries(values)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    if (kind === "documents" && !document) {
      setError("Upload a document first.");
      return;
    }
    if (kind === "planner" && !workspace.tasks.length) {
      setError("Add at least one task first.");
      return;
    }
    if (kind === "planner" && !values["Availability"]) {
      setError("Please enter your available working hours.");
      return;
    }
    if (
      (kind === "email" && !values["Purpose of email"]) ||
      (kind === "notes" && !values["Meeting notes / transcript"]) ||
      (kind === "research" && !values["Research topic or question"]) ||
      (kind === "chat" && !values["Message"]?.trim())
    ) {
      setError("Please complete the main input before generating.");
      return;
    }
    if (
      kind === "insights" &&
      !workspace.tasks.length &&
      !workspace.activity.some((a) => a.activity_type !== "ai_request")
    ) {
      setError("More activity is needed before creating a meaningful report.");
      return;
    }
    setBusy(true);
    setError("");
    const input =
      kind === "chat"
        ? JSON.stringify([...messages, { role: "user", text: values["Message"] }])
        : `${raw}\nTone: ${tone}\nEmail type: ${emailType}\nDetail: ${detail}\n${kind === "documents" ? `Document: ${document}` : ""}${kind === "planner" ? `Tasks: ${JSON.stringify(workspace.tasks)}` : ""}${kind === "insights" ? `Actual activity: ${JSON.stringify(workspace.activity)}\nTasks: ${JSON.stringify(workspace.tasks)}` : ""}${revision ? `\nPrevious output: ${output}` : ""}`;
    try {
      const result = await generate({ data: { kind, input, revision } });
      if (result.error) {
        setError(result.error);
        return;
      }
      setOutput(result.output);
      if (kind === "chat") {
        setMessages((m) => [
          ...m,
          { role: "user", text: values["Message"] ?? "" },
          { role: "assistant", text: result.output },
        ]);
        set("Message", "");
      }
      await workspace.refresh();
    } catch {
      setError("Your request could not finish. Your input is preserved.");
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    try {
      await workspace.save(
        kind,
        filename || values[tool?.fields[0] ?? ""] || tool?.name || kind,
        { ...values, document, filename, messages, tone, emailType },
        kind === "chat" ? JSON.stringify(messages) : output,
        savedId,
      );
    } catch {
      toast.error("Could not save your work.");
    }
  }
  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const text = await extractDocument(file);
      if (text.length > 80000)
        throw new Error("This document is too long. Please split it into smaller documents.");
      setDocument(text);
      setFilename(file.name);
      setOutput("");
      setSavedId(undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Document could not be read.");
    } finally {
      setBusy(false);
    }
  }
  async function addTask() {
    if (!workspace.user) {
      setError("Sign in to save tasks.");
      return;
    }
    if (!taskTitle.trim()) {
      setError("Enter a task title.");
      return;
    }
    const payload = {
      user_id: workspace.user.id,
      title: taskTitle,
      description: taskDescription,
      deadline: deadline || null,
      estimated_duration: Number(duration),
      important,
      urgent,
    };
    const { error } = editingTask
      ? await supabase.from("tasks").update(payload).eq("id", editingTask)
      : await supabase.from("tasks").insert(payload);
    if (error) {
      setError("Could not save this task.");
      return;
    }
    setTaskTitle("");
    setTaskDescription("");
    setDeadline("");
    setEditingTask(undefined);
    await workspace.refresh();
  }
  async function taskAction(id: string, complete?: boolean) {
    if (complete === undefined && !window.confirm("Delete this task?")) return;
    const { error } =
      complete === undefined
        ? await supabase.from("tasks").delete().eq("id", id)
        : await supabase
            .from("tasks")
            .update({ status: complete ? "complete" : "pending" })
            .eq("id", id);
    if (error) toast.error("Could not update this task.");
    else await workspace.refresh();
  }
  function load(id: string) {
    const c = entries.find((e) => e.id === id);
    if (!c) return;
    setSavedId(c.id);
    setOutput(c.output);
    if (c.input && typeof c.input === "object" && !Array.isArray(c.input)) {
      const v: Record<string, string> = {};
      Object.entries(c.input).forEach(([k, x]) => {
        if (typeof x === "string") v[k] = x;
      });
      setValues(v);
      setDocument(v["document"] ?? "");
      setFilename(v["filename"] ?? "");
      setTone(v["tone"] ?? "Professional");
      setEmailType(v["emailType"] ?? "General business communication");
      if (kind === "chat") {
        try {
          setMessages(JSON.parse(c.output));
        } catch {
          setMessages([]);
        }
      }
    }
  }
  const exportText = () => {
    const url = URL.createObjectURL(
      new Blob(
        [kind === "chat" ? messages.map((m) => `${m.role}: ${m.text}`).join("\n\n") : output],
        { type: "text/plain" },
      ),
    );
    const a = window.document.createElement("a");
    a.href = url;
    a.download = `workly-${kind}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <div className="tool-page-heading">
        <span className={`icon-tile ${tool.color}`}>
          <tool.icon size={25} />
        </span>
        <div>
          <div className="eyebrow">YOUR WORKSPACE</div>
          <h1>{tool.name}</h1>
          <p>{tool.description}</p>
        </div>
      </div>
      {!workspace.user && (
        <div className="signin-notice">
          <ShieldNotice />
          <span>Your work belongs to you. Sign in to generate and save privately.</span>
          <Button asChild variant="outline" size="sm">
            <Link to="/auth">Sign in</Link>
          </Button>
        </div>
      )}
      {kind === "research" && (
        <p className="accuracy-note">
          Live web research is unavailable. Reports use your source material and AI analysis, not
          verified internet searches.
        </p>
      )}
      {kind === "insights" && (
        <div className="insights-overview">
          <div>
            <strong>{workspace.tasks.filter((t) => t.status === "complete").length}</strong>Tasks
            completed
          </div>
          <div>
            <strong>{workspace.tasks.filter((t) => t.status !== "complete").length}</strong>Tasks
            pending
          </div>
          <div>
            <strong>{workspace.activity.filter((a) => a.activity_type === "email").length}</strong>
            Emails generated
          </div>
          <div>
            <strong>{workspace.activity.filter((a) => a.activity_type === "notes").length}</strong>
            Meeting summaries
          </div>
          <div>
            <strong>
              {workspace.tasks.length
                ? Math.round(
                    (workspace.tasks.filter((t) => t.status === "complete").length /
                      workspace.tasks.length) *
                      100,
                  )
                : 0}
              %
            </strong>
            Overall completion
          </div>
        </div>
      )}
      {kind === "insights" && (
        <section className="activity-chart">
          <h3>Activity · last 7 days</h3>
          <div className="chart-bars">
            {Array.from({ length: 7 }, (_, i) => {
              const day = new Date();
              day.setDate(day.getDate() - 6 + i);
              const date = day.toISOString().slice(0, 10);
              const n = workspace.activity.filter(
                (a) => a.activity_type !== "ai_request" && a.created_at.startsWith(date),
              ).length;
              return (
                <div key={date}>
                  <strong>{n}</strong>
                  <meter
                    min="0"
                    max={Math.max(
                      1,
                      ...Array.from({ length: 7 }, (_, j) => {
                        const d = new Date();
                        d.setDate(d.getDate() - j);
                        return workspace.activity.filter(
                          (a) =>
                            a.activity_type !== "ai_request" &&
                            a.created_at.startsWith(d.toISOString().slice(0, 10)),
                        ).length;
                      }),
                    )}
                    value={n}
                  />
                  <span>{day.toLocaleDateString("en", { weekday: "short" })}</span>
                </div>
              );
            })}
          </div>
          <h3>Outstanding tasks</h3>
          {workspace.tasks
            .filter((t) => t.status !== "complete")
            .map((t) => (
              <p key={t.id}>
                {t.title} · {t.deadline ?? "No deadline"}
              </p>
            ))}
        </section>
      )}
      {kind === "planner" && (
        <section className="task-workspace">
          <h3>
            Your tasks <span>{workspace.tasks.length}</span>
          </h3>
          <div className="task-add">
            <label>
              Task title
              <Input
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="What needs to get done?"
              />
            </label>
            <label>
              Deadline
              <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </label>
            <label>
              Minutes
              <Input
                type="number"
                min="1"
                max="1440"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </label>
            <label>
              Description
              <Input value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} />
            </label>
            <div className="task-flags">
              <label>
                <input
                  type="checkbox"
                  checked={important}
                  onChange={(e) => setImportant(e.target.checked)}
                />{" "}
                Important
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={urgent}
                  onChange={(e) => setUrgent(e.target.checked)}
                />{" "}
                Urgent
              </label>
            </div>
            <Button onClick={() => void addTask()}>
              <Plus size={16} />
              {editingTask ? "Save task" : "Add task"}
            </Button>
          </div>
          <div className="task-list">
            {workspace.tasks.length === 0 ? (
              <p>No tasks yet. A clear day starts with a clear list.</p>
            ) : (
              workspace.tasks.map((t) => (
                <div
                  className={`task-row ${t.status === "complete" ? "task-complete" : ""}`}
                  key={t.id}
                >
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label={`Mark ${t.title} ${t.status === "complete" ? "pending" : "complete"}`}
                    onClick={() => void taskAction(t.id, t.status !== "complete")}
                  >
                    {t.status === "complete" && <Check size={16} />}
                  </Button>
                  <div>
                    <strong>{t.title}</strong>
                    <small>
                      {t.deadline ?? "No deadline"} · {t.estimated_duration} min ·{" "}
                      {priority(t.important, t.urgent)}
                    </small>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingTask(t.id);
                      setTaskTitle(t.title);
                      setTaskDescription(t.description);
                      setDeadline(t.deadline ?? "");
                      setDuration(String(t.estimated_duration));
                      setImportant(t.important);
                      setUrgent(t.urgent);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${t.title}`}
                    onClick={() => void taskAction(t.id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))
            )}
          </div>
        </section>
      )}
      <div className={`tool-workspace ${kind === "chat" ? "chat-workspace" : ""}`}>
        <section className="tool-input">
          <div className="panel-heading">
            <h3>
              {kind === "chat"
                ? "Conversation"
                : kind === "documents"
                  ? "Your document"
                  : kind === "insights"
                    ? "Weekly review"
                    : "Make it yours"}
            </h3>
            <Sparkles size={17} />
          </div>
          {kind === "documents" && (
            <>
              <label className="upload-zone">
                <Upload size={28} />
                <strong>{filename || "Choose a document"}</strong>
                <span>PDF, DOCX or TXT · up to 10 MB</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  aria-label="Upload document"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void upload(f);
                    e.target.value = "";
                  }}
                />
              </label>
              {document && (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setDocument("");
                      setFilename("");
                      setOutput("");
                      setSavedId(undefined);
                    }}
                  >
                    <Trash2 size={15} />
                    Remove document
                  </Button>
                  <label>
                    Extracted document text
                    <Textarea
                      value={document}
                      onChange={(e) => setDocument(e.target.value)}
                      rows={5}
                    />
                  </label>
                </>
              )}
            </>
          )}
          {kind === "chat" ? (
            <>
              <div className="chat-history">
                {messages.length === 0 ? (
                  <div className="chat-empty">
                    <span className="icon-tile violet">
                      <Sparkles size={25} />
                    </span>
                    <h3>What's on your mind?</h3>
                    <p>A fresh perspective for your workday.</p>
                    {[
                      "Help me plan my workday.",
                      "Draft a professional email.",
                      "Summarize these meeting notes.",
                      "Help me prioritize my tasks.",
                    ].map((p) => (
                      <Button key={p} variant="outline" onClick={() => set("Message", p)}>
                        {p}
                      </Button>
                    ))}
                  </div>
                ) : (
                  messages.map((m, i) => (
                    <div className={`chat-message ${m.role}`} key={i}>
                      <small>{m.role === "user" ? "YOU" : "WORKLY AI"}</small>
                      <p>{m.text}</p>
                      {m.role === "assistant" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Copy response"
                          aria-label="Copy response"
                          onClick={() =>
                            void navigator.clipboard
                              .writeText(m.text)
                              .then(() => toast.success("Copied"))
                          }
                        >
                          <Copy size={14} />
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
              <label>
                Message
                <Textarea
                  value={values["Message"] ?? ""}
                  onChange={(e) => set("Message", e.target.value)}
                  placeholder="Ask Workly anything about your workday…"
                  rows={3}
                />
              </label>
              <div className="chat-actions">
                <Button
                  variant="ghost"
                  onClick={() => {
                    if (
                      messages.length &&
                      !window.confirm("Clear this conversation? Unsaved messages will be lost.")
                    )
                      return;
                    setMessages([]);
                    setOutput("");
                    setSavedId(undefined);
                  }}
                >
                  <Plus size={16} />
                  New conversation
                </Button>
                <Button disabled={busy} onClick={() => void run()}>
                  <Send size={16} />
                  {busy ? "Thinking…" : "Send"}
                </Button>
              </div>
            </>
          ) : (
            <>
              {tool.fields.map((f, i) => (
                <label key={f}>
                  {f}
                  {f === "Meeting date" ? (
                    <Input
                      type="date"
                      value={values[f] ?? ""}
                      onChange={(e) => set(f, e.target.value)}
                    />
                  ) : f === "Schedule period" ? (
                    <select value={values[f] ?? "Daily"} onChange={(e) => set(f, e.target.value)}>
                      <option>Daily</option>
                      <option>Weekly</option>
                    </select>
                  ) : i >= 3 || f === "Purpose of email" || f === "Document question" ? (
                    <Textarea
                      rows={f.includes("transcript") ? 7 : 3}
                      value={values[f] ?? ""}
                      onChange={(e) => set(f, e.target.value)}
                      placeholder={
                        f === "Document question"
                          ? "Optional: ask a specific question about this document"
                          : `Enter ${f.toLowerCase()}…`
                      }
                    />
                  ) : (
                    <Input
                      value={values[f] ?? ""}
                      onChange={(e) => set(f, e.target.value)}
                      placeholder={
                        f === "Availability"
                          ? "e.g. Monday–Friday, 09:00–17:00"
                          : `Enter ${f.toLowerCase()}…`
                      }
                    />
                  )}
                </label>
              ))}
              {kind === "email" && (
                <div className="form-pair">
                  <label>
                    Tone
                    <select value={tone} onChange={(e) => setTone(e.target.value)}>
                      {["Formal", "Friendly", "Persuasive", "Professional", "Apologetic"].map(
                        (x) => (
                          <option key={x}>{x}</option>
                        ),
                      )}
                    </select>
                  </label>
                  <label>
                    Email type
                    <select value={emailType} onChange={(e) => setEmailType(e.target.value)}>
                      {[
                        "Business inquiry",
                        "Meeting request",
                        "Follow-up",
                        "Application",
                        "Thank-you email",
                        "Complaint",
                        "General business communication",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              {kind === "research" && (
                <label>
                  Level of detail
                  <select value={detail} onChange={(e) => setDetail(e.target.value)}>
                    <option>Concise</option>
                    <option>Detailed</option>
                    <option>Comprehensive</option>
                  </select>
                </label>
              )}
              {kind === "insights" && (
                <p className="accuracy-note">
                  Your report uses recorded task and AI activity. Time savings are not measured.
                </p>
              )}
              <Button
                className="generate-button"
                variant="coral"
                disabled={busy}
                onClick={() => void run()}
              >
                <Sparkles size={17} />
                {busy ? "Workly is thinking…" : tool.action}
              </Button>
            </>
          )}
          {error && (
            <div className="form-error" role="alert">
              {error}
              {!workspace.user && <Link to="/auth"> Sign in →</Link>}
            </div>
          )}
        </section>
        {kind !== "chat" && (
          <section className="tool-output">
            <div className="panel-heading">
              <h3>{kind === "planner" ? "Your schedule" : "Your AI workspace"}</h3>
              <span className="output-badge">EDITABLE OUTPUT</span>
            </div>
            {output ? (
              <>
                <div className="output-actions">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      void navigator.clipboard
                        .writeText(output)
                        .then(() => toast.success("Copied to clipboard"))
                    }
                  >
                    <Copy size={15} />
                    Copy
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => void save()}>
                    <Save size={15} />
                    Save
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Export output"
                    title="Export output"
                    onClick={exportText}
                  >
                    <Download size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={busy}
                    title="Regenerate"
                    aria-label="Regenerate"
                    onClick={() => void run()}
                  >
                    <RotateCcw size={15} />
                  </Button>
                </div>
                <Textarea
                  className="output-editor"
                  aria-label="Edit generated output"
                  value={output}
                  onChange={(e) => setOutput(e.target.value)}
                />
                {kind === "email" && (
                  <div className="revision-actions">
                    {["Make shorter", "Make more detailed", `Change tone to ${tone}`].map((r) => (
                      <Button
                        key={r}
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void run(r)}
                      >
                        {r}
                      </Button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="output-empty">
                <span className="empty-symbol">
                  <Sparkles size={32} />
                </span>
                <h3>A little input. A lot of possibility.</h3>
                <p>{busy ? "Creating a thoughtful response…" : "Your results will appear here."}</p>
                <span>Made by AI. Perfected by you.</span>
              </div>
            )}
            <p className="output-review">AI-generated content may require human review.</p>
          </section>
        )}
      </div>
      <section className="saved-section">
        <div className="section-title">
          <h3>{kind === "chat" ? "Conversation history" : "Saved work"}</h3>
          {kind === "chat" && messages.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => void save()}>
              <Save size={14} />
              Save conversation
            </Button>
          )}
        </div>
        {entries.length === 0 ? (
          <p className="saved-empty">
            {workspace.user
              ? "Nothing saved yet. Keep your best work here."
              : "Sign in to access your saved work."}
          </p>
        ) : (
          entries.map((c) => (
            <div className="saved-row" key={c.id}>
              <FileText size={17} />
              <Button variant="ghost" onClick={() => load(c.id)}>
                {c.title}
              </Button>
              <small>{new Date(c.created_at).toLocaleDateString()}</small>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${c.title}`}
                onClick={() => void workspace.remove(c.id)}
              >
                <Trash2 size={15} />
              </Button>
            </div>
          ))
        )}
      </section>
    </>
  );
}
function ShieldNotice() {
  return <FileText size={17} />;
}

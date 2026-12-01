import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Mail, MessagesSquare, Clock3, Zap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tools } from "@/lib/workly";
import { useWorkspace } from "@/lib/workly-context";
export function Dashboard() {
  const { user, tasks, activity } = useWorkspace();
  const completed = tasks.filter((t) => t.status === "complete").length;
  const emails = activity.filter((a) => a.activity_type === "email").length;
  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow">YOUR PERSONAL PRODUCTIVITY HUB</div>
          <h1>
            Let's make work feel lighter<span className="coral-dot">.</span>
          </h1>
          <p>Less busywork. More time for what matters.</p>
        </div>
        <span className="workspace-status">
          <span /> {user ? "Your private workspace" : "Your workspace, reimagined"}
        </span>
      </div>
      <section className="dashboard-hero">
        <div className="hero-content">
          <span className="powered-badge">
            <Sparkles size={13} /> Powered by AI
          </span>
          <h2>
            Your <span>AI workplace</span>
            <br />
            assistant
          </h2>
          <p>
            Automate emails, summarize meetings, plan your week, and research
            <br className="desktop-break" /> smarter — all from one beautifully simple workspace.
          </p>
          <div className="hero-actions">
            <Button asChild variant="coral" size="lg">
              <Link to="/email">
                <Mail size={17} /> Start with Email <ArrowRight size={17} />
              </Link>
            </Button>
            <Button asChild variant="heroOutline" size="lg">
              <Link to="/chat">
                <MessagesSquare size={17} /> Open AI Chat
              </Link>
            </Button>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="hero-symbol">
            <Sparkles strokeWidth={1.4} />
          </div>
          <span className="floating-icon float-mail">
            <Mail />
          </span>
          <span className="floating-icon float-chat">
            <MessagesSquare />
          </span>
          <span className="floating-icon float-zap">
            <Zap />
          </span>
          <span className="hero-art-label">A SMARTER WAY TO WORK</span>
        </div>
      </section>
      <div className="stats-grid">
        {[
          {
            icon: Clock3,
            value: user ? String(completed) : "8.5h",
            label: user ? "Tasks completed" : "Hours saved per week",
            color: "violet",
          },
          {
            icon: Zap,
            value: user ? String(emails) : "12×",
            label: user ? "Emails generated" : "Faster response time",
            color: "coral",
          },
          { icon: ShieldCheck, value: "100%", label: "Editable & private", color: "teal" },
        ].map((s, i) => (
          <div className="stat-card" key={s.label}>
            <div className={`icon-tile ${s.color}`}>
              <s.icon size={21} />
            </div>
            <div>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
            <small>
              {!user && i < 2
                ? "Illustrative estimate"
                : i === 2
                  ? "You stay in control"
                  : "Actual activity"}
            </small>
          </div>
        ))}
      </div>
      <section className="tools-section">
        <div className="section-title">
          <div>
            <h2>Productivity tools</h2>
            <p>Pick a tool to get started.</p>
          </div>
          <span>
            YOUR EVERYDAY SUPERPOWERS <Sparkles size={13} />
          </span>
        </div>
        <div className="tools-grid">
          {tools.map((t, i) => (
            <article className="tool-card" key={t.id}>
              <div className="tool-card-top">
                <span className={`icon-tile ${t.color}`}>
                  <t.icon size={23} />
                </span>
                <span className="tool-number">0{i + 1}</span>
              </div>
              <h3>{t.name}</h3>
              <p>{t.description}</p>
              <Button asChild variant="tool">
                <Link to={t.path}>
                  Open tool <ArrowRight size={16} />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </section>
      <div className="dashboard-note">
        <ShieldCheck size={16} />
        <span>Built to assist, not replace your judgment. You're always in control.</span>
      </div>
    </>
  );
}

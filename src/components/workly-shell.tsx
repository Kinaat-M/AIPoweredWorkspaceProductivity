import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  PanelLeft,
  ShieldCheck,
  Sun,
  Moon,
  Settings,
  CircleHelp,
  Sparkles,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { tools } from "@/lib/workly";
import { useWorkspace } from "@/lib/workly-context";
import { supabase } from "@/integrations/supabase/client";
export function WorklyShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [light, setLight] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useWorkspace();
  return (
    <div
      className={`workly-app ${collapsed ? "sidebar-collapsed" : ""} ${light ? "light-workspace" : ""}`}
    >
      <aside className="workly-sidebar">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Sparkles size={24} />
          </span>
          <span className="brand-text">
            WORKLY <span>AI</span>
            <small>YOUR WORK, SIMPLIFIED.</small>
          </span>
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          <Link to="/" className={`nav-item ${path === "/" ? "active" : ""}`} title="Dashboard">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
            {path === "/" && <ChevronRight className="nav-chevron" size={14} />}
          </Link>
          {tools.map((t) => (
            <Link
              key={t.id}
              to={t.path}
              title={t.nav}
              className={`nav-item ${path === t.path ? "active" : ""}`}
            >
              <t.icon size={19} />
              <span>{t.nav}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link
            to="/settings"
            className={`nav-item ${path === "/settings" ? "active" : ""}`}
            title="Settings"
          >
            <Settings size={19} />
            <span>Settings</span>
          </Link>
          <Link to="/help" className="nav-item" title="Help & Support">
            <CircleHelp size={19} />
            <span>Help & Support</span>
          </Link>
          <div className="sidebar-signature">
            <Sparkles size={18} />
            <span>
              Made for a better workday<small>Powered by Workly AI</small>
            </span>
          </div>
        </div>
      </aside>
      <div className="workly-body">
        <header className="topbar">
          <div className="topbar-left">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(!collapsed)}
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              <PanelLeft size={19} />
            </Button>
            <span className="topbar-divider" />
            <span className="breadcrumb">
              Workspace <ChevronRight size={13} />
              <strong>
                {tools.find((t) => t.path === path)?.nav ??
                  (path === "/"
                    ? "Dashboard"
                    : path === "/auth"
                      ? "Account"
                      : path === "/settings"
                        ? "Settings"
                        : "Help & Support")}
              </strong>
            </span>
          </div>
          <div className="topbar-right">
            <span className="ai-disclaimer">
              <ShieldCheck size={13} /> AI-generated content may require human review.
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLight(!light)}
              aria-label={light ? "Use dark theme" : "Use light theme"}
              title="Change theme"
            >
              {light ? <Moon size={18} /> : <Sun size={18} />}
            </Button>
            {user ? (
              <Button
                variant="ghost"
                size="icon"
                title="Sign out"
                aria-label="Sign out"
                onClick={() => void supabase.auth.signOut()}
              >
                <LogOut size={17} />
              </Button>
            ) : (
              <Button asChild variant="outline" size="sm">
                <Link to="/auth">Sign in</Link>
              </Button>
            )}
          </div>
        </header>
        <main className="workspace-main">{children}</main>
        <footer className="workly-footer">
          <span>© {new Date().getFullYear()} Workly AI</span>
          <span>
            <ShieldCheck size={12} /> A little AI. A lot more possibilities.
          </span>
        </footer>
      </div>
    </div>
  );
}

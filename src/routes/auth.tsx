import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { toast } from "sonner";
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Your account · Workly AI" },
      { name: "description", content: "Sign in or create your private Workly AI workspace." },
      { property: "og:title", content: "Your account · Workly AI" },
      { property: "og:description", content: "Your work, securely in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Auth,
});
function Auth() {
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name }, emailRedirectTo: window.location.origin + "/auth" },
        });
        if (error) throw error;
        if (!data.session) {
          setSent(true);
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      await navigate({ to: "/" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        setError(result.error.message);
        return;
      }
      if (!result.redirected) await navigate({ to: "/" });
    } catch {
      setError("Sign-in could not finish. Please try again.");
    }
  }
  return (
    <div className="account-panel">
      <span className="icon-tile violet mb-6">
        <Sparkles size={24} />
      </span>
      <h1>{sent ? "Check your inbox" : signup ? "Make room for better work." : "Welcome back."}</h1>
      <p>
        {sent
          ? "Click the confirmation link in your email, then sign in to your workspace."
          : "Your ideas. Your progress. Your private workspace."}
      </p>
      {!sent && (
        <>
          <form onSubmit={(e) => void submit(e)}>
            {signup && (
              <label>
                Full name
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </label>
            )}
            <label>
              Email address
              <Input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>
            <label>
              Password
              <Input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={signup ? "new-password" : "current-password"}
              />
            </label>
            <Button type="submit" variant="coral" disabled={busy}>
              {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
            </Button>
          </form>
          {!signup && (
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                if (!email) {
                  setError("Enter your email address first.");
                  return;
                }
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                  redirectTo: window.location.origin + "/settings",
                });
                if (error) setError(error.message);
                else toast.success("Check your inbox for a reset link.");
              }}
            >
              Forgot password?
            </Button>
          )}
          <div className="auth-divider">or continue with</div>
          <div className="social-buttons">
            <Button variant="outline" onClick={() => void social("google")}>
              <GoogleMark />
              Continue with Google
            </Button>
            <Button variant="outline" onClick={() => void social("lovable")}>
              <LovableMark />
              Continue with Lovable
            </Button>
          </div>
        </>
      )}
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="account-switch">
        <Button
          variant="ghost"
          onClick={() => {
            setSignup(!signup);
            setSent(false);
            setError("");
          }}
        >
          {signup ? "Already have an account? Sign in" : "New to Workly? Create an account"}
        </Button>
      </div>
    </div>
  );
}
function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

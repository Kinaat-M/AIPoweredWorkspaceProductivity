import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWorkspace } from "@/lib/workly-context";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Workly AI" },
      { name: "description", content: "Manage your Workly AI profile and private saved work." },
      { property: "og:title", content: "Settings · Workly AI" },
      { property: "og:description", content: "Stay in control of your workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Settings,
});
function Settings() {
  const { user, content, remove } = useWorkspace();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  return (
    <div className="settings-page">
      <div className="eyebrow">YOUR WORKSPACE, YOUR WAY</div>
      <h1>Account settings</h1>
      {user ? (
        <>
          <section>
            <h3>Your profile</h3>
            <p>
              {user.user_metadata["full_name"] || "Workly member"} · {user.email}
            </p>
            <label>
              Full name
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
            </label>
            <Button
              disabled={!name.trim()}
              onClick={async () => {
                const { error } = await supabase.auth.updateUser({ data: { full_name: name } });
                error ? toast.error(error.message) : toast.success("Profile updated");
              }}
            >
              Save profile
            </Button>
          </section>
          <section>
            <h3>Change password</h3>
            <label>
              New password
              <Input
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </label>
            <Button
              disabled={password.length < 8}
              onClick={async () => {
                const { error } = await supabase.auth.updateUser({ password });
                if (error) toast.error(error.message);
                else {
                  toast.success("Password updated");
                  setPassword("");
                }
              }}
            >
              Update password
            </Button>
          </section>
          <section>
            <h3>Saved content</h3>
            {content.length ? (
              content.map((c) => (
                <div key={c.id} className="saved-row">
                  <span>{c.title}</span>
                  <Button variant="ghost" size="sm" onClick={() => void remove(c.id)}>
                    Delete
                  </Button>
                </div>
              ))
            ) : (
              <p>You haven't saved anything yet.</p>
            )}
          </section>
          <Button variant="outline" onClick={() => void supabase.auth.signOut()}>
            Sign out
          </Button>
        </>
      ) : (
        <>
          <p>Sign in to manage your profile and saved content.</p>
          <Button asChild className="mt-5">
            <Link to="/auth">Sign in</Link>
          </Button>
        </>
      )}
    </div>
  );
}

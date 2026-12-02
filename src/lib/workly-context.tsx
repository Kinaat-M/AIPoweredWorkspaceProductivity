import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";
import { toast } from "sonner";
type Content = Database["public"]["Tables"]["workly_content"]["Row"];
type Task = Database["public"]["Tables"]["tasks"]["Row"];
type Activity = Database["public"]["Tables"]["productivity_records"]["Row"];
type Workspace = {
  user: User | null;
  ready: boolean;
  content: Content[];
  tasks: Task[];
  activity: Activity[];
  refresh: () => Promise<void>;
  save: (kind: string, title: string, input: NonNullable<Json>, output: string, id?: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
};
const Context = createContext<Workspace | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [content, setContent] = useState<Content[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  async function refresh() {
    const {
      data: { user: u },
    } = await supabase.auth.getUser();
    if (!u) return;
    const [c, t, a] = await Promise.all([
      supabase
        .from("workly_content")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("tasks").select("*").order("created_at", { ascending: false }).limit(500),
      supabase
        .from("productivity_records")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1000),
    ]);
    if (c.error || t.error || a.error) toast.error("Your saved workspace could not be loaded.");
    setContent(c.data ?? []);
    setTasks(t.data ?? []);
    setActivity(a.data ?? []);
  }
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setReady(true);
      if (data.user) void refresh();
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setUser(session?.user ?? null);
        setContent([]);
        setTasks([]);
        setActivity([]);
        if (session?.user) setTimeout(() => void refresh(), 0);
      }
    });
    return () => subscription.unsubscribe();
  }, []);
  async function save(kind: string, title: string, input: NonNullable<Json>, output: string, id?: string) {
    if (!user) {
      toast.error("Sign in to save to your private workspace.");
      return;
    }
    const payload = { kind, title, input, output, user_id: user.id };
    const result = id
      ? await supabase.from("workly_content").update(payload).eq("id", id)
      : await supabase.from("workly_content").insert(payload);
    if (result.error) throw result.error;
    toast.success("Saved to your workspace");
    await refresh();
  }
  async function remove(id: string) {
    if (!window.confirm("Delete this saved item? This cannot be undone.")) return;
    const { error } = await supabase.from("workly_content").delete().eq("id", id);
    if (error) {
      toast.error("Could not delete this item.");
      return;
    }
    await refresh();
  }
  return (
    <Context.Provider value={{ user, ready, content, tasks, activity, refresh, save, remove }}>
      {children}
    </Context.Provider>
  );
}
export function useWorkspace() {
  const c = useContext(Context);
  if (!c) throw new Error("Workspace provider missing");
  return c;
}

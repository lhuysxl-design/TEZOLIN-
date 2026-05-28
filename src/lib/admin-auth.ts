import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Real admin auth: backed by Supabase Auth + the `user_roles` table.
 * The first user to sign up becomes admin automatically (DB trigger).
 *
 * No shared password, no localStorage flag — admin status is verified
 * server-side via the `is_admin()` RLS function on every query.
 */
export function useAdminAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const checkRole = async (userId: string | undefined) => {
      if (!userId) {
        if (active) { setIsAdmin(false); setLoading(false); }
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      if (active) {
        setIsAdmin(!!data);
        setLoading(false);
      }
    };

    // Subscribe BEFORE getSession to avoid races
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      setEmail(session?.user?.email ?? null);
      // Defer role lookup to avoid deadlock inside the auth callback
      setTimeout(() => checkRole(session?.user?.id), 0);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      setEmail(session?.user?.email ?? null);
      checkRole(session?.user?.id);
    });

    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signup = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/admin` },
    });
    if (error) throw error;
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return { isAuthenticated, isAdmin, loading, email, login, signup, logout };
}

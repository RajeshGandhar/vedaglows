import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let authSubscription: { unsubscribe: () => void } | undefined;

    const loadSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setUser(data.session?.user ?? null);
      } catch (error) {
        console.warn("[Auth] Unable to initialize session", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadSession();

    try {
      const { data } = supabase.auth.onAuthStateChange((_e, session) => {
        setUser(session?.user ?? null);
      });
      authSubscription = data.subscription;
    } catch (error) {
      console.warn("[Auth] Unable to subscribe to auth changes", error);
    }

    return () => {
      mounted = false;
      authSubscription?.unsubscribe?.();
    };
  }, []);

  return { user, loading };
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactElement, ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

type AuthCtx = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<Profile | null>;
};

const Ctx = createContext<AuthCtx>({
  session: null,
  profile: null,
  loading: true,
  refreshProfile: () => Promise.resolve(null),
});

export function AuthProvider({ children }: { children: ReactNode }): ReactElement {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (uid: string | undefined) => {
    if (uid === undefined) {
      setProfile(null);
      return null;
    }
    const { data } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
    setProfile(data);
    return data;
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setTimeout(() => {
          void load(s?.user.id);
        }, 0);
      }
    });
    async function initialize(): Promise<void> {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      await load(data.session?.user.id);
      setLoading(false);
    }
    void initialize().catch(() => {
      setLoading(false);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [load]);

  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    return load(data.session?.user.id);
  }, [load]);

  return (
    <Ctx.Provider value={{ session, profile, loading, refreshProfile }}>{children}</Ctx.Provider>
  );
}

export const useAuth = (): AuthCtx => useContext(Ctx);

export const PHONE_SKIP_KEY = "pg_phone_skipped";

/**
 * Determines the next member step after sign-in.
 * @param session Verified member session.
 * @param profile Member profile loaded from the owner-only table.
 * @returns The next required route, or null when setup is complete.
 */
export function nextStepFor(
  session: Session,
  profile: Profile | null,
): "/signup" | "/onboarding" | null {
  const phoneDone = session.user.phone_confirmed_at !== null || profile?.phone_verified === true;
  const skipped = window.localStorage.getItem(PHONE_SKIP_KEY) === session.user.id;
  if (!phoneDone && !skipped) {
    return "/signup";
  }
  if (profile?.goal === null || profile?.goal === undefined) {
    return "/onboarding";
  }
  return null;
}

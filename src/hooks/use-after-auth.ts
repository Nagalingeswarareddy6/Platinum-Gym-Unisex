import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { linkImportedProfile } from "@/lib/auth.functions";
import { nextStepFor, useAuth } from "./use-auth";
import { safeRedirect } from "@/lib/gym-rules";

export const PLAN_KEY = "pg_selected_plan";

/**
 * Sends a signed-in member to the next required step or safe return destination.
 * @param redirect Optional same-origin path requested before sign-in.
 * @returns Resolves after the destination is selected.
 */
export function useAfterAuth(): (redirect?: string | null) => Promise<void> {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const linkImported = useServerFn(linkImportedProfile);
  return async (redirect?: string | null): Promise<void> => {
    const { data } = await supabase.auth.getSession();
    if (data.session === null) {
      return;
    }
    try {
      const linkResult = await linkImported();
      if (linkResult.status === "needs_email_verification") {
        toast.error("Verify your email before continuing.");
        return;
      }
      if (linkResult.status === "manual_review") {
        toast.error("Your previous profile needs help reconnecting. Please contact the gym.");
        return;
      }
    } catch {
      toast.error("Your member profile could not be loaded. Please try again.");
      return;
    }
    const profile = await refreshProfile();
    const step = nextStepFor(data.session, profile);
    if (step === "/signup") {
      await navigate({ to: "/signup", search: { step: 3 } });
      return;
    }
    if (step === "/onboarding") {
      await navigate({ to: "/onboarding" });
      return;
    }
    const plan = sessionStorage.getItem(PLAN_KEY);
    if (plan !== null && plan.length > 0) {
      sessionStorage.removeItem(PLAN_KEY);
      await navigate({ to: "/", hash: `plan-${plan}` });
      return;
    }
    const r = safeRedirect(redirect);
    if (r === "/profile") {
      await navigate({ to: "/profile" });
      return;
    }
    if (r === "/onboarding") {
      await navigate({ to: "/onboarding" });
      return;
    }
    await navigate({ to: "/" });
  };
}

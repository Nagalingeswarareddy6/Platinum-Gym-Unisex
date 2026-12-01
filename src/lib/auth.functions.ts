import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const mobile = z.string().regex(/^\+91[6-9]\d{9}$/u);

export const checkMobileAvailable = createServerFn({ method: "POST" })
  .validator((input) => z.object({ mobile }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [profileResult, legacyResult] = await Promise.all([
      supabaseAdmin.from("profiles").select("id").eq("mobile", data.mobile).maybeSingle(),
      supabaseAdmin
        .from("legacy_profile_imports")
        .select("original_user_id")
        .eq("mobile", data.mobile)
        .maybeSingle(),
    ]);
    if (profileResult.error !== null || legacyResult.error !== null) {
      throw new Error("Could not check this mobile number.");
    }
    return { available: profileResult.data === null && legacyResult.data === null };
  });

export const signInWithMobile = createServerFn({ method: "POST" })
  .validator((input) =>
    z.object({ mobile, password: z.string().min(1).max(200) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("email")
      .eq("mobile", data.mobile)
      .maybeSingle();
    if (error !== null || profile === null || profile.email === null) {
      return { error: "Mobile number or password is incorrect." };
    }

    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (url === undefined || key === undefined) {
      throw new Error("Member sign-in is unavailable right now.");
    }

    const { createClient } = await import("@supabase/supabase-js");
    const authClient = createClient(url, key, {
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (init?.headers !== undefined) {
            new Headers(init.headers).forEach((value, name) => {
              headers.set(name, value);
            });
          }
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await authClient.auth.signInWithPassword({
      email: profile.email,
      password: data.password,
    });
    if (authError !== null || authData.session === null) {
      return { error: "Mobile number or password is incorrect." };
    }
    return {
      access_token: authData.session.access_token,
      refresh_token: authData.session.refresh_token,
    };
  });

export const linkImportedProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: authData, error: authError } = await context.supabase.auth.getUser();
    const user = authData.user;
    if (authError !== null || user === null || user.id !== context.userId) {
      throw new Error("Your sign-in could not be verified.");
    }
    const verifiedEmail = user.email;
    if (
      user.email_confirmed_at === null ||
      verifiedEmail === undefined ||
      verifiedEmail.length === 0
    ) {
      return { status: "needs_email_verification" };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: legacyProfile, error: legacyError } = await supabaseAdmin
      .from("legacy_profile_imports")
      .select(
        "original_user_id, full_name, mobile, goal, experience_level, preferred_time, selected_plan, target_user_id",
      )
      .eq("normalized_email", verifiedEmail.toLowerCase())
      .maybeSingle();
    if (legacyError !== null) {
      throw new Error("Your previous member profile could not be checked.");
    }
    if (legacyProfile === null) {
      return { status: "not_imported" };
    }
    if (legacyProfile.target_user_id !== null) {
      return legacyProfile.target_user_id === user.id
        ? { status: "already_linked" }
        : { status: "manual_review" };
    }

    const { data: profile, error: profileError } = await context.supabase
      .from("profiles")
      .update({
        full_name: legacyProfile.full_name,
        mobile: legacyProfile.mobile,
        goal: legacyProfile.goal,
        experience_level: legacyProfile.experience_level,
        preferred_time: legacyProfile.preferred_time,
        selected_plan: legacyProfile.selected_plan,
      })
      .eq("id", user.id)
      .select("id")
      .maybeSingle();
    if (profileError !== null) {
      if (profileError.code === "23505") {
        return { status: "manual_review" };
      }
      throw new Error("Your previous member profile could not be restored.");
    }
    if (profile === null) {
      return { status: "manual_review" };
    }

    const { data: mapping, error: mappingError } = await supabaseAdmin
      .from("legacy_profile_imports")
      .update({ target_user_id: user.id, linked_at: new Date().toISOString() })
      .eq("original_user_id", legacyProfile.original_user_id)
      .is("target_user_id", null)
      .select("original_user_id")
      .maybeSingle();
    if (mappingError !== null || mapping === null) {
      throw new Error("Your previous member profile could not be linked.");
    }
    return { status: "linked" };
  });

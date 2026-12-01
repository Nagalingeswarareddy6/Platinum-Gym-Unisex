import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const profileSchema = readFileSync(
  resolve(process.cwd(), "drizzle/migrations/0000_create_member_profiles.sql"),
  "utf8",
);
const profileGrants = readFileSync(
  resolve(process.cwd(), "drizzle/migrations/0001_restrict_member_profile_grants.sql"),
  "utf8",
);
const legacyImportSchema = readFileSync(
  resolve(process.cwd(), "drizzle/migrations/0002_stage_legacy_member_profiles.sql"),
  "utf8",
);

describe("member profile access rules", () => {
  it("restricts profile reads to the authenticated owner", () => {
    expect(profileSchema).toContain(
      "FOR SELECT TO authenticated\n  USING ((select auth.uid()) = id);",
    );
  });

  it("restricts profile creation and edits to the authenticated owner", () => {
    expect(profileSchema).toContain(
      "FOR INSERT TO authenticated\n  WITH CHECK ((select auth.uid()) = id);",
    );
    expect(profileSchema).toContain(
      "FOR UPDATE TO authenticated\n  USING ((select auth.uid()) = id)\n  WITH CHECK ((select auth.uid()) = id);",
    );
  });

  it("removes anonymous access and keeps sensitive fields out of member updates", () => {
    expect(profileGrants).toContain("REVOKE ALL ON TABLE public.profiles FROM anon, PUBLIC;");
    expect(profileGrants).toContain(
      "GRANT UPDATE (full_name, mobile, goal, experience_level, preferred_time, selected_plan) ON TABLE public.profiles TO authenticated;",
    );
    expect(profileGrants).not.toContain("email");
    expect(profileGrants).not.toContain("GRANT DELETE");
  });

  it("keeps imported member profiles inaccessible to public and signed-in clients", () => {
    expect(legacyImportSchema).toContain(
      "GRANT ALL ON public.legacy_profile_imports TO service_role;",
    );
    expect(legacyImportSchema).toContain(
      "ALTER TABLE public.legacy_profile_imports ENABLE ROW LEVEL SECURITY;",
    );
    expect(legacyImportSchema).not.toContain("TO anon");
    expect(legacyImportSchema).not.toContain("TO authenticated");
  });
});

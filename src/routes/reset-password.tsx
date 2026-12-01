import { useEffect, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/site/AuthShell";
import { supabase } from "@/integrations/supabase/client";
import { useAfterAuth } from "@/hooks/use-after-auth";
import { isValidPassword } from "@/lib/gym-rules";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set New Password – Platinum Gym Unisex" },
      { name: "description", content: "Choose a new password for your Platinum Gym account." },
      { property: "og:title", content: "Set New Password – Platinum Gym Unisex" },
      {
        property: "og:description",
        content: "Choose a new password for your Platinum Gym account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Page,
});

function Page(): ReactElement {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const afterAuth = useAfterAuth();

  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    setRecoveryReady(fragment.get("type") === "recovery");
  }, []);

  async function submit(event: SyntheticEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!isValidPassword(password)) {
      toast.error("At least 8 characters with a letter and a number.");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error !== null) {
      toast.error("This reset link is invalid or expired. Request a new one.");
      return;
    }
    toast.success("Password updated.");
    await afterAuth();
  }

  return (
    <AuthShell title="Set a new password">
      {recoveryReady ? (
        <form
          onSubmit={(event) => {
            void submit(event);
          }}
          className="grid gap-4"
          noValidate
        >
          <div>
            <Label htmlFor="pw">New password</Label>
            <Input
              id="pw"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
              }}
              autoComplete="new-password"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="confirm">Confirm password</Label>
            <Input
              id="confirm"
              type="password"
              value={confirm}
              onChange={(event) => {
                setConfirm(event.target.value);
              }}
              autoComplete="new-password"
              className="mt-1.5"
            />
          </div>
          <Button
            type="submit"
            disabled={busy}
            className="bg-gradient-primary text-primary-foreground"
          >
            {busy && <Loader2 className="animate-spin" />} Update password
          </Button>
        </form>
      ) : (
        <div className="grid gap-4">
          <p className="text-sm text-muted-foreground">
            Open the password-reset link from your email, or request a new one.
          </p>
          <Button asChild variant="outline">
            <Link to="/forgot-password">Request a new link</Link>
          </Button>
        </div>
      )}
    </AuthShell>
  );
}

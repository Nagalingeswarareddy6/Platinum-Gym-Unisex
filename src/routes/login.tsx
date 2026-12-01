import { useState } from "react";
import type { SyntheticEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell, FieldError } from "@/components/site/AuthShell";
import { OtpBoxes, useCountdown } from "@/components/site/OtpBoxes";
import { supabase } from "@/integrations/supabase/client";
import { useAfterAuth } from "@/hooks/use-after-auth";
import { signInWithMobile } from "@/lib/auth.functions";
import { normalizeMobile } from "@/lib/gym-rules";

const LoginSearchSchema = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/login")({
  validateSearch: (search) => LoginSearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Sign In – Platinum Gym Unisex" },
      { name: "description", content: "Sign in to your Platinum Gym member account." },
      { property: "og:title", content: "Sign In – Platinum Gym Unisex" },
      { property: "og:description", content: "Sign in to your Platinum Gym member account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function parseId(v: string): { email: string } | { phone: string } | null {
  const t = v.trim();
  if (t.includes("@")) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(t) ? { email: t.toLowerCase() } : null;
  }
  const mobile = normalizeMobile(t);
  return mobile === null ? null : { phone: mobile };
}

function LoginPage() {
  const { redirect } = Route.useSearch();
  const [mode, setMode] = useState<"password" | "otp">("password");
  return (
    <AuthShell title="Welcome back" subtitle="Sign in with your email or mobile number.">
      <div className="mb-6 grid grid-cols-2 rounded-lg bg-secondary p-1 text-sm" role="tablist">
        {(["password", "otp"] as const).map((m) => (
          <Button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            variant={mode === m ? "secondary" : "ghost"}
            onClick={() => {
              setMode(m);
            }}
            className="h-10 w-full rounded-md font-medium"
          >
            {m === "password" ? "Password" : "Sign in with OTP"}
          </Button>
        ))}
      </div>
      {mode === "password" ? <PasswordForm redirect={redirect} /> : <OtpForm redirect={redirect} />}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link to="/signup" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

function PasswordForm({ redirect }: { redirect?: string | undefined }) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const afterAuth = useAfterAuth();
  const navigate = useNavigate();
  const mobileSignIn = useServerFn(signInWithMobile);

  async function submit(e: SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setFormError(undefined);
    const parsed = parseId(id);
    if (parsed === null) {
      setFormError("Enter a valid email or 10-digit mobile number.");
      return;
    }
    if (password.length === 0) {
      setFormError("Enter your password.");
      return;
    }
    setBusy(true);
    try {
      if ("email" in parsed) {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: parsed.email,
          password,
        });
        if (authError !== null) {
          if (authError.message.toLowerCase().includes("not confirmed")) {
            await supabase.auth.resend({ type: "signup", email: parsed.email });
            toast("Please verify your email first. We sent a new code.");
            await navigate({ to: "/signup", search: { email: parsed.email } });
            return;
          }
          setFormError("Email or password is incorrect.");
          return;
        }
      } else {
        const res = await mobileSignIn({ data: { mobile: parsed.phone, password } });
        if ("access_token" in res) {
          const refreshToken = res.refresh_token;
          if (refreshToken === undefined) {
            throw new Error("Member sign-in could not be completed.");
          }
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: res.access_token,
            refresh_token: refreshToken,
          });
          if (sessionError !== null) {
            throw sessionError;
          }
        } else {
          setFormError(res.error);
          return;
        }
      }
      toast.success("Signed in!");
      await afterAuth(redirect);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        void submit(event);
      }}
      className="grid gap-4"
      noValidate
    >
      <div>
        <Label htmlFor="identifier">Email or mobile number</Label>
        <Input
          id="identifier"
          value={id}
          onChange={(e) => {
            setId(e.target.value);
          }}
          autoComplete="username"
          className="mt-1.5"
        />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link to="/forgot-password" className="text-sm text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <div className="relative mt-1.5">
          <Input
            id="password"
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            autoComplete="current-password"
            className="pr-10"
            aria-describedby="login-err"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              setShow((previous) => !previous);
            }}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 h-full w-10 text-muted-foreground hover:text-foreground"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </Button>
        </div>
      </div>
      <FieldError id="login-err" msg={formError} />
      <Button
        type="submit"
        disabled={busy}
        className="bg-gradient-primary text-primary-foreground shadow-glow"
      >
        {busy && <Loader2 className="animate-spin" />} Sign In
      </Button>
    </form>
  );
}

function OtpForm({ redirect }: { redirect?: string | undefined }) {
  const [id, setId] = useState("");
  const [target, setTarget] = useState<{ email: string } | { phone: string } | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string>();
  const cd = useCountdown();
  const afterAuth = useAfterAuth();

  async function send(targetValue = parseId(id)): Promise<void> {
    setFormError(undefined);
    if (targetValue === null) {
      setFormError("Enter a valid email or 10-digit mobile number.");
      return;
    }
    setBusy(true);
    const result =
      "email" in targetValue
        ? await supabase.auth.signInWithOtp({
            email: targetValue.email,
            options: { shouldCreateUser: false },
          })
        : await supabase.auth.signInWithOtp({
            phone: targetValue.phone,
            options: { shouldCreateUser: false },
          });
    setBusy(false);
    if (result.error !== null) {
      setFormError(
        "email" in targetValue
          ? "We couldn't send a code to that email. Is it registered?"
          : "We couldn't send an SMS to that number. Try your email instead.",
      );
      return;
    }
    setTarget(targetValue);
    cd.start();
    toast.success("Code sent.");
  }
  async function verify(): Promise<void> {
    if (target === null || code.length !== 6) {
      return;
    }
    setBusy(true);
    const result =
      "email" in target
        ? await supabase.auth.verifyOtp({ email: target.email, token: code, type: "email" })
        : await supabase.auth.verifyOtp({ phone: target.phone, token: code, type: "sms" });
    setBusy(false);
    if (result.error !== null) {
      toast.error("That code is wrong or expired.");
      setCode("");
      return;
    }
    toast.success("Signed in!");
    await afterAuth(redirect);
  }

  if (target === null) {
    return (
      <div className="grid gap-4">
        <div>
          <Label htmlFor="otp-id">Email or mobile number</Label>
          <Input
            id="otp-id"
            value={id}
            onChange={(e) => {
              setId(e.target.value);
            }}
            className="mt-1.5"
            aria-describedby="otp-err"
          />
        </div>
        <FieldError id="otp-err" msg={formError} />
        <Button
          onClick={() => {
            void send();
          }}
          disabled={busy}
          className="bg-gradient-primary text-primary-foreground"
        >
          {busy && <Loader2 className="animate-spin" />} Send code
        </Button>
      </div>
    );
  }
  return (
    <div className="grid gap-5">
      <p className="text-sm text-muted-foreground">
        Enter the code sent to{" "}
        <span className="font-medium text-foreground">
          {"email" in target ? target.email : target.phone}
        </span>
        .
      </p>
      <OtpBoxes value={code} onChange={setCode} label="Sign-in code" />
      <Button
        onClick={() => {
          void verify();
        }}
        disabled={busy || code.length !== 6}
        className="bg-gradient-primary text-primary-foreground"
      >
        {busy && <Loader2 className="animate-spin" />} Verify & Sign In
      </Button>
      <div className="flex items-center justify-between text-sm">
        <Button
          type="button"
          variant="link"
          onClick={() => {
            setTarget(null);
            setCode("");
          }}
        >
          Change
        </Button>
        <Button
          type="button"
          variant="link"
          onClick={() => {
            void send(target);
          }}
          disabled={cd.left > 0}
        >
          {cd.left > 0 ? `Resend in ${cd.left}s` : "Resend code"}
        </Button>
      </div>
    </div>
  );
}

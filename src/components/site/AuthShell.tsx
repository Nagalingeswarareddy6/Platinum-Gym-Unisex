import type { ReactElement, ReactNode } from "react";
import { Logo } from "./Logo";

export function AuthShell({
  title,
  subtitle,
  children,
  top,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  top?: ReactNode;
}): ReactElement {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <Logo />
        </div>
        <div className="rounded-2xl border border-border bg-card/80 p-6 shadow-glow backdrop-blur sm:p-8">
          {top}
          <h1 className="text-3xl font-bold">{title}</h1>
          {subtitle !== undefined && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}

export function FieldError({
  id,
  msg,
}: {
  id: string;
  msg?: string | undefined;
}): ReactElement | null {
  if (msg === undefined || msg.length === 0) {
    return null;
  }
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-destructive">
      {msg}
    </p>
  );
}

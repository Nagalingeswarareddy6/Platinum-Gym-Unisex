import { ArrowRight, MapPin, Phone } from "lucide-react";
import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import { GYM } from "@/config/gym";
import heroAsset from "@/assets/gym-page-background.png.asset.json";

const STATS: Array<[string, string]> = [
  ["All are welcome", "A unisex training space"],
  ["7 days a week", "Morning or evening hours"],
  ["₹2,000", "One-month membership"],
  ["₹200", "Single-day pass"],
];

type Props = {
  session: boolean;
  firstName?: string | undefined;
  onJoin: () => void;
};

export function Hero({ session, firstName, onJoin }: Props): ReactElement {
  return (
    <section className="relative isolate flex min-h-[min(82svh,740px)] items-center overflow-hidden px-4 pb-12 pt-24 sm:pb-16">
      <img
        src={heroAsset.url}
        alt="Dark Platinum Gym floor with free weights and a No Pain No Gain mural"
        width={1365}
        height={768}
        fetchPriority="high"
        className="absolute inset-0 -z-10 size-full object-cover object-center"
      />
      <div aria-hidden className="hero-scrim absolute inset-0 -z-10" />

      <div className="mx-auto w-full max-w-6xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-hero-border bg-hero-surface px-4 py-2 text-xs font-semibold uppercase text-hero-muted backdrop-blur">
          <MapPin className="size-4 text-primary" aria-hidden="true" />
          Proddatur, Andhra Pradesh
        </span>
        <h1 className="mt-7 max-w-3xl text-5xl font-bold leading-[0.98] sm:text-7xl lg:text-8xl">
          <span className="block">Platinum</span>
          <span className="text-gradient">Gym Unisex</span>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-hero-muted sm:text-lg">
          {session
            ? `Welcome back, ${firstName ?? "member"}. Your next session starts here.`
            : "Train hard. Get stronger. A welcoming unisex training space in Proddatur with flexible plans and friendly coaching."}
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          {!session && (
            <Button
              size="lg"
              className="bg-gradient-primary text-primary-foreground shadow-glow sm:min-w-52"
              onClick={onJoin}
            >
              Start your membership <ArrowRight />
            </Button>
          )}
          <Button
            size="lg"
            variant="outline"
            asChild
            className="border-hero-border bg-hero-surface text-hero-foreground backdrop-blur hover:bg-hero-foreground/10 hover:text-hero-foreground sm:min-w-40"
          >
            <a href={`tel:${GYM.phoneTel}`}>
              <Phone /> Call {GYM.phoneDisplay}
            </a>
          </Button>
        </div>

        <dl className="mt-10 grid max-w-5xl overflow-hidden rounded-2xl border border-hero-border bg-hero-surface/90 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map(([k, v]) => (
            <div
              key={k}
              className="border-b border-hero-border px-5 py-4 last:border-b-0 sm:even:border-l sm:[&:nth-child(n+3)]:border-b-0 lg:border-b-0 lg:border-l lg:first:border-l-0"
            >
              <dt className="font-display text-xl font-bold sm:text-2xl">{k}</dt>
              <dd className="mt-1 text-sm text-hero-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

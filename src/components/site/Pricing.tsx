import { Check } from "lucide-react";
import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import { ADMISSION_FEE, PLANS } from "@/config/gym";
import { formatINR, perMonth } from "@/lib/gym-rules";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type Props = {
  onSelect: (planId: string) => void;
  cta?: string;
  recommended?: string | null;
  selected?: string | null;
};

export function PriceCards({
  onSelect,
  cta = "Join Now",
  recommended,
  selected,
}: Props): ReactElement {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {PLANS.map((p) => {
        const pm = perMonth(p);
        const isRec = recommended === p.id;
        const isSel = selected === p.id;
        const isFeatured = p.badge !== undefined || isRec;
        return (
          <article
            key={p.id}
            id={`plan-${p.id}`}
            className={cn(
              "card-lift relative flex min-h-64 flex-col rounded-2xl border border-border bg-card/90 p-6",
              isFeatured && "border-primary/50",
              isSel && "ring-2 ring-primary",
            )}
          >
            {isFeatured && (
              <span className="absolute -top-3 left-6 rounded-full bg-gradient-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                {isRec ? "Recommended for you" : p.badge}
              </span>
            )}
            <h3 className="text-lg font-semibold text-muted-foreground">{p.name}</h3>
            <p className="mt-3 font-display text-4xl font-bold">{formatINR(p.price)}</p>
            <p className="mt-1 h-5 text-sm text-muted-foreground">
              {p.detail ??
                (pm === null
                  ? p.months === null
                    ? "Single visit"
                    : "Monthly"
                  : `≈ ${formatINR(pm)} / month`)}
            </p>
            <Button
              className={cn(
                "mt-6 w-full",
                isFeatured ? "bg-gradient-primary text-primary-foreground" : "",
              )}
              variant={isFeatured ? "default" : "secondary"}
              onClick={() => {
                onSelect(p.id);
              }}
            >
              {isSel ? (
                <>
                  <Check /> Selected
                </>
              ) : (
                cta
              )}
            </Button>
          </article>
        );
      })}
    </div>
  );
}

export function AdmissionBanner(): ReactElement {
  return (
    <div className="mb-8 flex flex-col items-start justify-between gap-2 rounded-2xl border border-primary/40 bg-accent p-5 sm:flex-row sm:items-center">
      <div>
        <p className="font-display text-xl font-bold">
          Admission fee <span className="text-gradient">{formatINR(ADMISSION_FEE)}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          A one-time admission fee of {formatINR(ADMISSION_FEE)} applies to new memberships.
        </p>
      </div>
    </div>
  );
}

export function PricingSection({
  onSelect,
  id = "prices",
}: {
  onSelect: (planId: string) => void;
  id?: string;
}): ReactElement {
  return (
    <section id={id} className="scroll-mt-24 px-4 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <span className="eyebrow">02 / Plans</span>
          <h2 className="mt-4 text-4xl font-bold sm:text-5xl lg:text-6xl">
            Membership <span className="text-gradient">prices</span>
          </h2>
          <p className="mb-8 mt-4 leading-7 text-muted-foreground">
            Straightforward options for your schedule, with no hidden monthly surprises.
          </p>
          <AdmissionBanner />
          <PriceCards onSelect={onSelect} />
        </Reveal>
      </div>
    </section>
  );
}

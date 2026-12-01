import { useState } from "react";
import type { ReactElement } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PriceCards } from "@/components/site/Pricing";
import { Icon, WhatsAppIcon } from "@/components/site/icons";
import { EXPERIENCE, GOALS, GYM, TIMES } from "@/config/gym";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { planName, recommendedPlanId } from "@/lib/gym-rules";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Member Onboarding – Platinum Gym Unisex" },
      { name: "description", content: "Choose your fitness goal and membership at Platinum Gym." },
      { property: "og:title", content: "Member Onboarding – Platinum Gym Unisex" },
      {
        property: "og:description",
        content: "Choose your fitness goal and membership at Platinum Gym.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboarding,
});

function ChoiceRow({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: ReadonlyArray<string>;
  selected: string | null;
  onChange: (value: string) => void;
}): ReactElement {
  return (
    <fieldset className="mt-6">
      <legend className="mb-2 font-medium">
        {label} <span className="text-muted-foreground">(optional)</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Button
            key={option}
            type="button"
            variant={selected === option ? "default" : "outline"}
            aria-pressed={selected === option}
            onClick={() => {
              onChange(option);
            }}
          >
            {option}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

function Onboarding(): ReactElement {
  const { session, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [goal, setGoal] = useState<string | null>(null);
  const [experience, setExperience] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [plan, setPlan] = useState<string | null>(null);

  async function save(selectedPlan: string | null): Promise<void> {
    if (session === null) {
      return;
    }
    const { error } = await supabase
      .from("profiles")
      .update({
        goal,
        experience_level: experience,
        preferred_time: time,
        selected_plan: selectedPlan,
      })
      .eq("id", session.user.id);
    if (error !== null) {
      toast.error("Could not save. Please try again.");
      return;
    }
    setPlan(selectedPlan);
    await refreshProfile();
    setStep(4);
  }

  const goalTitle = GOALS.find((item) => item.id === goal)?.title ?? "";
  const message = `Hi, I am ${profile?.full_name ?? ""} (${profile?.mobile ?? ""}). My goal is ${goalTitle}. I am interested in the ${planName(plan) ?? "membership"} plan.`;

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10">
      <Progress value={(step / 4) * 100} aria-label={`Step ${step} of 4`} className="mb-8" />
      {step === 1 && (
        <>
          <h1 className="text-4xl font-bold">What is your fitness goal?</h1>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GOALS.map((item) => (
              <Button
                key={item.id}
                type="button"
                variant="outline"
                aria-pressed={goal === item.id}
                onClick={() => {
                  setGoal(item.id);
                  setStep(2);
                }}
                className={cn(
                  "card-lift h-full min-h-24 w-full justify-start gap-4 whitespace-normal rounded-2xl border-border bg-card p-5 text-left",
                  goal === item.id && "ring-2 ring-primary",
                )}
              >
                <Icon name={item.icon} className="size-8 shrink-0 text-primary" />
                <span>
                  <span className="block font-semibold">{item.title}</span>
                  <span className="text-sm text-muted-foreground">{item.desc}</span>
                </span>
              </Button>
            ))}
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <h1 className="text-4xl font-bold">A bit more about you</h1>
          <ChoiceRow
            label="Experience level"
            options={EXPERIENCE}
            selected={experience}
            onChange={setExperience}
          />
          <ChoiceRow label="Preferred time" options={TIMES} selected={time} onChange={setTime} />
          <div className="mt-8 flex gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setStep(1);
              }}
            >
              Back
            </Button>
            <Button
              type="button"
              className="bg-gradient-primary text-primary-foreground"
              onClick={() => {
                setStep(3);
              }}
            >
              Continue
            </Button>
          </div>
        </>
      )}
      {step === 3 && (
        <>
          <h1 className="mb-8 text-4xl font-bold">Choose your membership</h1>
          <PriceCards
            onSelect={(selectedPlan) => {
              void save(selectedPlan);
            }}
            cta="Choose"
            recommended={recommendedPlanId(goal)}
          />
          <Button
            type="button"
            variant="ghost"
            className="mt-6"
            onClick={() => {
              void save(null);
            }}
          >
            Skip for now
          </Button>
        </>
      )}
      {step === 4 && (
        <div className="py-16 text-center">
          <h1 className="text-4xl font-bold">You are set!</h1>
          <p className="mt-3 text-muted-foreground">Visit the gym or call {GYM.phoneDisplay}.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild className="bg-whatsapp text-background">
              <a
                href={`${GYM.whatsapp}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="size-5" /> Message on WhatsApp
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void navigate({ to: "/" });
              }}
            >
              Go to home
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}

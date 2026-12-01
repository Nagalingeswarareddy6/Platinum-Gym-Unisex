import { HOURS, PLANS } from "@/config/gym";
import type { Plan } from "@/config/gym";

export type ISTClock = { day: number; minutes: number };
export type BMIResult = { value: number; category: string };

export function perMonth(plan: Plan): number | null {
  if (plan.months === null || plan.months < 2) {
    return null;
  }
  return Math.round(plan.price / plan.months);
}

export function formatINR(n: number): string {
  return "₹" + n.toLocaleString("en-IN");
}

/**
 * Normalizes an Indian mobile number to the +91XXXXXXXXXX format.
 * @param input Number as entered by a member.
 * @returns Normalized number, or null when the number is invalid.
 */
export function normalizeMobile(input: string): string | null {
  const d = input
    .replaceAll(/[\s-]/gu, "")
    .replace(/^\+?91(?=\d{10}$)/u, "")
    .replace(/^0(?=\d{10}$)/u, "");
  return /^[6-9]\d{9}$/u.test(d) ? `+91${d}` : null;
}

export function isValidPassword(p: string): boolean {
  return p.length >= 8 && /[A-Za-z]/u.test(p) && /\d/u.test(p);
}

export function passwordStrength(p: string): 0 | 1 | 2 | 3 {
  let score = 0;
  if (p.length >= 8) {
    score += 1;
  }
  if (/[A-Za-z]/u.test(p) && /\d/u.test(p)) {
    score += 1;
  }
  if (p.length >= 12 || /[^A-Za-z0-9]/u.test(p)) {
    score += 1;
  }
  if (score === 0) {
    return 0;
  }
  if (score === 1) {
    return 1;
  }
  if (score === 2) {
    return 2;
  }
  return 3;
}

const LONG_GOALS = new Set(["weight_loss", "weight_gain", "muscle"]);
export function recommendedPlanId(goal: string | null | undefined): string {
  return goal !== null && goal !== undefined && LONG_GOALS.has(goal) ? "3m" : "1m";
}

export function planName(id: string | null | undefined): string | null {
  return PLANS.find((p) => p.id === id)?.name ?? null;
}

/**
 * Returns the current day and minute in India Standard Time.
 * @param date Date to convert.
 * @returns Local weekday index and minutes since midnight.
 */
export function istNow(date: Date = new Date()): ISTClock {
  const ist = new Date(date.getTime() + (date.getTimezoneOffset() + 330) * 60_000);
  return { day: ist.getDay(), minutes: ist.getHours() * 60 + ist.getMinutes() };
}

function toMin(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

export function isOpenAt(day: number, minutes: number): boolean {
  return (HOURS[day]?.slots ?? []).some(
    ([open, close]) => minutes >= toMin(open) && minutes < toMin(close),
  );
}

export function fmtTime(t: string): string {
  const minuteOfDay = toMin(t);
  const hour = Math.floor(minuteOfDay / 60);
  const minute = minuteOfDay % 60;
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const minuteLabel = minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`;
  return `${hour12}${minuteLabel} ${hour < 12 ? "AM" : "PM"}`;
}

export function bmi(heightCm: number, weightKg: number): BMIResult | null {
  if (heightCm === 0 || weightKg === 0) {
    return null;
  }
  const value = weightKg / (heightCm / 100) ** 2;
  const category =
    value < 18.5 ? "Underweight" : value < 25 ? "Normal" : value < 30 ? "Overweight" : "Obese";
  return { value: Math.round(value * 10) / 10, category };
}

export function safeRedirect(path: string | null | undefined): string | null {
  if (path === null || path === undefined || path.startsWith("//")) {
    return null;
  }
  return path.startsWith("/") ? path : null;
}

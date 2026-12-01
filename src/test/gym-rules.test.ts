import { describe, expect, it } from "vitest";
import { ADMISSION_FEE, PLANS } from "@/config/gym";
import {
  bmi,
  isOpenAt,
  normalizeMobile,
  perMonth,
  isValidPassword,
  recommendedPlanId,
} from "@/lib/gym-rules";

const plan = (id: string) => {
  const found = PLANS.find((item) => item.id === id);
  if (found === undefined) {
    throw new Error(`Unknown plan: ${id}`);
  }
  return found;
};

describe("gym rules", () => {
  it("preserves the source admission fee", () => {
    expect(ADMISSION_FEE).toBe(1500);
  });
  it("preserves every published membership price", () => {
    expect(PLANS.map(({ id, price }) => [id, price])).toEqual([
      ["day", 200],
      ["1m", 2000],
      ["3m", 5000],
      ["pt", 8000],
      ["12m", 15_000],
    ]);
  });
  it("per-month cost of multi-month plans", () => {
    expect(perMonth(plan("3m"))).toBe(1667);
    expect(perMonth(plan("pt"))).toBeNull();
    expect(perMonth(plan("12m"))).toBe(1250);
    expect(perMonth(plan("1m"))).toBeNull();
  });
  it("normalizes Indian mobiles", () => {
    expect(normalizeMobile("9876543210")).toBe("+919876543210");
    expect(normalizeMobile("+91 98765 43210")).toBe("+919876543210");
    expect(normalizeMobile("5876543210")).toBeNull();
    expect(normalizeMobile("98765")).toBeNull();
  });
  it("password needs 8 chars, a letter and a number", () => {
    expect(isValidPassword("abcdefg1")).toBe(true);
    expect(isValidPassword("abcdefgh")).toBe(false);
    expect(isValidPassword("abc1")).toBe(false);
  });
  it("opening hours", () => {
    // Monday morning is closed.
    expect(isOpenAt(1, 6 * 60)).toBe(false);
    expect(isOpenAt(1, 18 * 60)).toBe(true);
    // Thursday stays open through the afternoon.
    expect(isOpenAt(4, 14 * 60)).toBe(true);
    // Sunday evening is closed.
    expect(isOpenAt(0, 18 * 60)).toBe(false);
  });
  it("bmi categories", () => {
    expect(bmi(170, 50)?.category).toBe("Underweight");
    expect(bmi(170, 65)?.category).toBe("Normal");
    expect(bmi(170, 80)?.category).toBe("Overweight");
    expect(bmi(170, 95)?.category).toBe("Obese");
  });
  it("recommends 3 months for long goals", () => {
    expect(recommendedPlanId("weight_loss")).toBe("3m");
    expect(recommendedPlanId("cardio")).toBe("1m");
  });
});

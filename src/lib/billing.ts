import dayjs from "dayjs";
import type { BillingCycleKey, MembershipPlan } from "@/types";

export interface BillingOption {
  key: BillingCycleKey;
  label: string;
  months: number;
  durationDays: number;
  badge?: string;
}

export const BILLING_OPTIONS: BillingOption[] = [
  { key: "monthly", label: "Monthly", months: 1, durationDays: 30 },
  { key: "quarterly", label: "Quarterly", months: 3, durationDays: 90, badge: "Save ~8%" },
  { key: "half_yearly", label: "6 Months", months: 6, durationDays: 180, badge: "Save ~12%" },
  { key: "yearly", label: "Annual", months: 12, durationDays: 365, badge: "Best Value" },
];

export function getPlanPriceForCycle(plan: MembershipPlan, cycle: BillingCycleKey): number {
  switch (cycle) {
    case "monthly":
      return Number(plan.monthly_price);
    case "quarterly":
      return Number(plan.quarterly_price);
    case "half_yearly":
      return Number(plan.half_yearly_price);
    case "yearly":
      return Number(plan.yearly_price);
  }
}

export function calculateEndDate(startDate: string, cycle: BillingCycleKey): string {
  const option = BILLING_OPTIONS.find((item) => item.key === cycle) ?? BILLING_OPTIONS[0];
  return dayjs(startDate).add(option.durationDays, "day").format("YYYY-MM-DD");
}

export function getCycleDurationDays(cycle: BillingCycleKey): number {
  const option = BILLING_OPTIONS.find((item) => item.key === cycle) ?? BILLING_OPTIONS[0];
  return option.durationDays;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function getRemainingDays(endDate: string): number {
  const diff = dayjs(endDate).startOf("day").diff(dayjs().startOf("day"), "day");
  return Math.max(diff, 0);
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { Calendar, Check, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { createStripePaymentIntent } from "@/actions/payments";
import { createNewSubscription } from "@/actions/subscriptions";
import {
  BILLING_OPTIONS,
  calculateEndDate,
  formatCurrency,
  getCycleDurationDays,
  getPlanPriceForCycle,
} from "@/lib/billing";
import { StripeCheckoutModal } from "@/components/StripeCheckoutModal";
import type { BillingCycleKey, MembershipPlan } from "@/types";

interface PurchasePlanClientProps {
  plans: MembershipPlan[];
}

export function PurchasePlanClient({ plans }: PurchasePlanClientProps) {
  const router = useRouter();
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[0]?.id ?? "");
  const [cycle, setCycle] = useState<BillingCycleKey>("monthly");
  const [startDate, setStartDate] = useState<string>(dayjs().format("YYYY-MM-DD"));
  const [initializingPayment, setInitializingPayment] = useState(false);
  const [checkoutState, setCheckoutState] = useState<{
    clientSecret: string;
    amount: number;
    plan: MembershipPlan;
  } | null>(null);

  const selectedPlan = plans.find((p) => p.id === selectedPlanId) ?? plans[0] ?? null;

  const handleStartCheckout = async () => {
    if (!selectedPlan) return;
    setInitializingPayment(true);
    try {
      const result = await createStripePaymentIntent(selectedPlan.id, cycle);
      if (!result.success || !result.data) {
        toast.error(result.message || "Unable to start Stripe checkout.");
        return;
      }

      setCheckoutState({
        clientSecret: result.data.clientSecret,
        amount: result.data.amount,
        plan: selectedPlan,
      });
    } finally {
      setInitializingPayment(false);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    if (!checkoutState) return;
    const subResult = await createNewSubscription({
      planId: checkoutState.plan.id,
      cycle,
      startDate,
      paymentId: paymentIntentId,
    });

    if (!subResult.success) {
      toast.error(subResult.message || "Payment succeeded, but saving subscription failed.");
      return;
    }

    toast.success("Membership activated!");
    setCheckoutState(null);
    router.push("/account/user/subscriptions");
    router.refresh();
  };

  if (plans.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center">
        <p className="text-base font-medium text-white">No active plans available yet</p>
        <p className="mt-1.5 text-sm text-zinc-400">
          Ask an administrator to publish membership plans from the Admin Console.
        </p>
      </div>
    );
  }

  const calculatedPrice = selectedPlan ? getPlanPriceForCycle(selectedPlan, cycle) : 0;
  const calculatedEndDate = calculateEndDate(startDate, cycle);
  const durationDays = getCycleDurationDays(cycle);

  return (
    <div className="space-y-8">
      {/* Billing Cycle Selector */}
      <div className="card-obsidian flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border p-4">
        <div>
          <p className="text-sm font-medium text-white">Billing Cadence</p>
          <p className="text-xs text-zinc-400">Save more with multi-month passes</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {BILLING_OPTIONS.map((opt) => {
            const active = cycle === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setCycle(opt.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-accent text-canvas font-semibold"
                    : "border border-border bg-canvas text-zinc-300 hover:bg-surface-hover"
                }`}
              >
                {opt.label}
                {opt.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active ? "bg-canvas/20 text-canvas" : "bg-accent-soft text-accent"
                    }`}
                  >
                    {opt.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => {
          const isSelected = selectedPlan?.id === plan.id;
          const price = getPlanPriceForCycle(plan, cycle);

          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelectedPlanId(plan.id)}
              className={`card-obsidian flex flex-col justify-between rounded-2xl border p-6 text-left transition ${
                isSelected
                  ? "border-accent/60 ring-1 ring-accent/40 shadow-[0_0_40px_-18px_rgba(79,227,193,0.3)]"
                  : "border-border hover:border-border-strong"
              }`}
            >
              <div>
                {plan.images && plan.images.length > 0 && (
                  <div className="mb-4 overflow-hidden rounded-xl border border-border">
                    <img
                      src={plan.images[0]}
                      alt={plan.name}
                      className="h-36 w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                  {isSelected && (
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                      Selected
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm text-zinc-400">{plan.description}</p>

                <div className="mt-5 flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-3xl font-semibold text-white">{formatCurrency(price)}</span>
                  <span className="text-xs text-zinc-400">
                    / {BILLING_OPTIONS.find((o) => o.key === cycle)?.label.toLowerCase()}
                  </span>
                </div>

                <ul className="mt-5 space-y-2 border-t border-border pt-5">
                  {(plan.features ?? []).map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-xs text-zinc-300">
                      <span className="mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-accent text-canvas">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          );
        })}
      </div>

      {/* Checkout Summary Bar */}
      {selectedPlan && (
        <div className="card-obsidian rounded-2xl border border-border-strong p-6">
          <div className="grid gap-6 md:grid-cols-3 md:items-end">
            <div>
              <label
                htmlFor="start-date"
                className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-400"
              >
                <Calendar className="h-3.5 w-3.5 text-accent" />
                Membership Start Date
              </label>
              <input
                id="start-date"
                type="date"
                min={dayjs().format("YYYY-MM-DD")}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-white outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1 text-sm">
              <p className="text-xs text-zinc-400">Coverage Period</p>
              <p className="font-medium text-white tabular-nums">
                {startDate} → {calculatedEndDate}
              </p>
              <p className="text-xs text-zinc-500">
                {selectedPlan.name} · {durationDays} days
              </p>
            </div>

            <div className="flex flex-col items-stretch justify-end gap-2 sm:items-end">
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-xs text-zinc-400">Total</span>
                <span className="text-2xl font-semibold text-white">
                  {formatCurrency(calculatedPrice)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleStartCheckout}
                disabled={initializingPayment}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-canvas transition hover:bg-accent-hover disabled:opacity-50"
              >
                {initializingPayment ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Preparing Stripe...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Continue to Payment
                  </>
                )}
              </button>
              <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                <ShieldCheck className="h-3 w-3 text-accent" />
                Stripe Test Mode supported
              </span>
            </div>
          </div>
        </div>
      )}

      {checkoutState && (
        <StripeCheckoutModal
          clientSecret={checkoutState.clientSecret}
          amount={checkoutState.amount}
          planName={checkoutState.plan.name}
          onSuccess={handlePaymentSuccess}
          onClose={() => setCheckoutState(null)}
        />
      )}
    </div>
  );
}

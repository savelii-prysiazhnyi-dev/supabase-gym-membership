import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import {
  Activity,
  ArrowRight,
  Check,
  Clock,
  Dumbbell,
  Flame,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getActivePlans } from "@/actions/plans";
import { formatCurrency } from "@/lib/billing";
import type { MembershipPlan } from "@/types";

export const dynamic = "force-dynamic";

const FALLBACK_PLANS: MembershipPlan[] = [
  {
    id: "preview-essential",
    name: "Essential",
    description: "24/7 strength floor, cardio decks, and locker facilities.",
    features: [
      "24/7 gym floor & free weights",
      "Cardio & conditioning zone",
      "Locker room & sauna access",
      "Mobile check-in pass",
    ],
    monthly_price: 49,
    quarterly_price: 135,
    half_yearly_price: 255,
    yearly_price: 480,
    is_active: true,
    images: [],
    created_at: "",
    updated_at: "",
  },
  {
    id: "preview-performance",
    name: "Performance",
    description: "Unlimited group classes, recovery suite, and monthly scans.",
    features: [
      "Everything in Essential",
      "Unlimited HIIT, cycling & mobility classes",
      "Cold plunge & infrared recovery lounge",
      "Monthly InBody composition scan",
    ],
    monthly_price: 89,
    quarterly_price: 249,
    half_yearly_price: 479,
    yearly_price: 899,
    is_active: true,
    images: [],
    created_at: "",
    updated_at: "",
  },
  {
    id: "preview-elite",
    name: "All-Access Elite",
    description: "Dedicated personal coaching, custom programming, and priority access.",
    features: [
      "Everything in Performance",
      "4x 1-on-1 personal training sessions / mo",
      "Custom strength & nutrition programming",
      "Dedicated locker & unlimited guest passes",
    ],
    monthly_price: 159,
    quarterly_price: 449,
    half_yearly_price: 869,
    yearly_price: 1620,
    is_active: true,
    images: [],
    created_at: "",
    updated_at: "",
  },
];

export default async function LandingPage() {
  const { userId } = await auth();
  const plansResult = await getActivePlans();
  const plans =
    plansResult.success && plansResult.data && plansResult.data.length > 0
      ? plansResult.data
      : FALLBACK_PLANS;

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas text-zinc-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(16,185,129,0.11),transparent_48%)]" />

      {/* Top Navigation */}
      <header className="relative z-10 border-b border-border bg-canvas/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent ring-1 ring-accent/25">
              <Dumbbell className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-tight text-white">IronPulse</span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
            <a href="#facilities" className="transition hover:text-white">
              Facilities
            </a>
            <a href="#memberships" className="transition hover:text-white">
              Memberships
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {userId ? (
              <Link
                href="/account"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-accent-hover"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-300 transition hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-accent-hover"
                >
                  Join Club
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-20 md:pt-28">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Performance Training & Recovery Club
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
            Train with precision.{" "}
            <span className="text-zinc-400">Manage your membership in one place.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Competition-grade strength equipment, cold plunge recovery, and transparent flexible
            memberships. Choose your billing cadence, check in seamlessly, and track every cycle
            from your member portal.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href={userId ? "/account/user/purchase-plan" : "/sign-up"}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-accent-hover"
            >
              {userId ? "Explore Membership Plans" : "Start Your Membership"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#memberships"
              className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-surface px-5 py-3 text-sm font-medium text-zinc-200 transition hover:bg-surface-hover"
            >
              Compare Plans
            </a>
          </div>
        </div>

        {/* Highlights Strip */}
        <div
          id="facilities"
          className="mt-20 grid gap-4 border-t border-border pt-12 sm:grid-cols-2 lg:grid-cols-4"
        >
          {[
            {
              icon: Clock,
              title: "24/7 Club Access",
              desc: "Train on your schedule with biometric and mobile pass entry.",
            },
            {
              icon: Flame,
              title: "Strength & Conditioning",
              desc: "Calibrated plates, Olympic platforms, and turf sled lanes.",
            },
            {
              icon: Activity,
              title: "Recovery Suite",
              desc: "Finnish sauna, cold plunge tubs, and infrared therapy.",
            },
            {
              icon: ShieldCheck,
              title: "Flexible Billing",
              desc: "Monthly, quarterly, 6-month, or annual passes with Stripe checkout.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-border bg-surface/70 p-5 transition hover:border-border-strong"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Membership Plans */}
      <section
        id="memberships"
        className="relative z-10 border-t border-border bg-sidebar/50 py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Memberships
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                Transparent plans built for every goal
              </h2>
            </div>
            <p className="max-w-md text-sm text-zinc-400">
              Lock in quarterly, half-yearly, or annual savings directly inside your member
              dashboard.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {plans.map((plan, idx) => {
              const highlighted = idx === 1;
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-2xl border p-6 transition ${
                    highlighted
                      ? "border-accent/40 bg-surface shadow-[0_0_40px_-15px_rgba(16,185,129,0.28)]"
                      : "border-border bg-surface/70 hover:border-border-strong"
                  }`}
                >
                  <div>
                    {plan.images && plan.images.length > 0 && (
                      <div className="mb-5 overflow-hidden rounded-xl border border-border">
                        <img
                          src={plan.images[0]}
                          alt={plan.name}
                          className="h-40 w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                      {highlighted && (
                        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                          Most Popular
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{plan.description}</p>

                    <div className="mt-6 flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-3xl font-semibold text-white">
                        {formatCurrency(Number(plan.monthly_price))}
                      </span>
                      <span className="text-sm text-zinc-400">/ month</span>
                    </div>

                    <p className="mt-1 text-xs text-zinc-500 tabular-nums">
                      or {formatCurrency(Number(plan.yearly_price))} / year
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-border pt-6">
                      {(plan.features ?? []).map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-sm text-zinc-300"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={userId ? "/account/user/purchase-plan" : "/sign-up"}
                    className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                      highlighted
                        ? "bg-accent text-zinc-950 hover:bg-accent-hover"
                        : "border border-border-strong bg-canvas text-white hover:bg-surface-hover"
                    }`}
                  >
                    Select {plan.name}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-zinc-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <Dumbbell className="h-3.5 w-3.5 text-accent" />
            <span>IronPulse Athletic Club</span>
          </div>
          <p>Powered by Next.js, Supabase, Clerk, and Stripe.</p>
        </div>
      </footer>
    </div>
  );
}

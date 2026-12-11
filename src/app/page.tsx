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
      <div className="aurora-top pointer-events-none fixed inset-0" />
      <div className="aurora-grid pointer-events-none fixed inset-0" />

      {/* Top Navigation */}
      <header className="relative z-10 border-b border-border bg-canvas/45 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-accent ring-1 ring-accent/30">
              <Dumbbell className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-tight text-white">IronPulse</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-zinc-300/80 md:flex">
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
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-canvas transition hover:bg-accent-hover"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="rounded-full px-4 py-2 text-sm font-medium text-zinc-300 transition hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-white/[0.04] px-5 py-2 text-sm font-medium text-white backdrop-blur-sm transition hover:border-accent/40 hover:bg-white/[0.08]"
                >
                  Join Club
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-20 md:pt-28">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border-strong bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Performance Training & Recovery Club
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.06]">
            Train with precision.{" "}
            <span className="text-zinc-400">Manage your membership in one place.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Competition-grade strength equipment, cold plunge recovery, and transparent flexible
            memberships. Choose your billing cadence, check in seamlessly, and track every cycle
            from your member portal.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-zinc-300">
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-canvas">
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
              Instant activation with monthly, quarterly, 6-month, or annual passes.
            </li>
            <li className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-canvas">
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
              Full access to calibrated strength rigs, HIIT classes, and cold plunge recovery.
            </li>
          </ul>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href={userId ? "/account/user/purchase-plan" : "/sign-up"}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-canvas transition hover:bg-accent-hover"
            >
              {userId ? "Explore Membership Plans" : "Start Your Membership"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#memberships"
              className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-white/[0.03] px-6 py-3 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.07]"
            >
              Compare Plans
            </a>
          </div>
        </div>

        {/* Hairline Club Stats Strip */}
        <div className="mt-20 grid grid-cols-1 divide-y divide-border border-y border-border py-8 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { label: "CLUB ACCESS", value: "24/7" },
            { label: "WEEKLY CLASSES", value: "+40" },
            { label: "MEMBER RETENTION", value: "96%" },
          ].map((stat) => (
            <div key={stat.label} className="py-4 text-center sm:py-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400">
                {stat.label}
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-white tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Facilities Grid */}
        <div id="facilities" className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                className="card-obsidian rounded-2xl border border-border p-5 transition hover:border-border-strong"
              >
                <div className="mb-3.5 flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/20">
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
        className="relative z-10 border-t border-border bg-sidebar/60 py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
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
                  className={`card-obsidian flex flex-col justify-between rounded-2xl border p-6 transition ${
                    highlighted
                      ? "border-accent/40 shadow-[0_0_45px_-16px_rgba(79,227,193,0.3)]"
                      : "border-border hover:border-border-strong"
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
                        <span className="rounded-full bg-accent-soft px-3 py-0.5 text-xs font-medium text-accent ring-1 ring-accent/25">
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
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent text-canvas">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={userId ? "/account/user/purchase-plan" : "/sign-up"}
                    className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                      highlighted
                        ? "bg-accent text-canvas hover:bg-accent-hover"
                        : "border border-border-strong bg-white/[0.03] text-white hover:bg-white/[0.08]"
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

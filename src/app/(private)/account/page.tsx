import Link from "next/link";
import dayjs from "dayjs";
import {
  ArrowRight,
  Calendar,
  CreditCard,
  DollarSign,
  Layers,
  Receipt,
  UserCheck,
  Users,
} from "lucide-react";
import { getCurrentUserFromSupabase } from "@/actions/users";
import { getCurrentUserActiveSubscription } from "@/actions/subscriptions";
import { getAdminDashboardData } from "@/actions/dashboard";
import { formatCurrency, getRemainingDays } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function AccountOverviewPage() {
  const userResult = await getCurrentUserFromSupabase();
  const user = userResult.data;
  if (!user) return null;

  if (user.is_admin) {
    const dashboardRes = await getAdminDashboardData();
    const metrics = dashboardRes.data?.metrics ?? {
      total_users: 0,
      total_customers: 0,
      total_admins: 0,
      total_subscriptions: 0,
      active_subscriptions: 0,
      total_revenue: 0,
      total_plans: 0,
    };
    const recentSubscriptions = dashboardRes.data?.recentSubscriptions ?? [];

    const kpis = [
      {
        label: "Total Revenue",
        value: formatCurrency(metrics.total_revenue),
        sub: `${metrics.total_subscriptions} total subscriptions`,
        icon: DollarSign,
      },
      {
        label: "Active Memberships",
        value: String(metrics.active_subscriptions),
        sub: `${metrics.total_customers} paying customers`,
        icon: UserCheck,
      },
      {
        label: "Registered Users",
        value: String(metrics.total_users),
        sub: `${metrics.total_admins} admins`,
        icon: Users,
      },
      {
        label: "Active Plans",
        value: String(metrics.total_plans),
        sub: "Published tiers",
        icon: Layers,
      },
    ];

    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">Club Operations</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Real-time analytics powered by Supabase PostgreSQL RPC.
            </p>
          </div>
          <Link
            href="/account/admin/plans/add"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-canvas transition hover:bg-accent-hover"
          >
            Create Plan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="card-obsidian rounded-2xl border border-border p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-400">
                    {kpi.label}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/20">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-semibold text-white tabular-nums">{kpi.value}</p>
                <p className="mt-1 text-xs text-zinc-500">{kpi.sub}</p>
              </div>
            );
          })}
        </div>

        <div className="card-obsidian rounded-2xl border border-border">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-white">Recent Subscriptions</h2>
              <p className="text-xs text-zinc-400">Latest confirmed memberships</p>
            </div>
            <Link
              href="/account/admin/subscriptions"
              className="text-xs font-medium text-accent hover:underline"
            >
              View all →
            </Link>
          </div>

          {recentSubscriptions.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500">
              No subscriptions recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-sidebar/40 text-xs uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">Member</th>
                    <th className="px-6 py-3 font-medium">Plan</th>
                    <th className="px-6 py-3 font-medium">Period</th>
                    <th className="px-6 py-3 font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentSubscriptions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-surface-hover/50">
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-white">{sub.user?.name ?? "Member"}</p>
                        <p className="text-xs text-zinc-500">{sub.user?.email ?? ""}</p>
                      </td>
                      <td className="px-6 py-3.5 text-zinc-300">{sub.plan?.name ?? "Plan"}</td>
                      <td className="px-6 py-3.5 text-zinc-400 tabular-nums">
                        {sub.start_date} → {sub.end_date}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-accent tabular-nums">
                        {formatCurrency(Number(sub.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Member Overview
  const subRes = await getCurrentUserActiveSubscription();
  const activeSub = subRes.success ? (subRes.data ?? null) : null;
  const remainingDays = activeSub ? getRemainingDays(activeSub.end_date) : 0;
  const progressPct =
    activeSub && activeSub.total_duration > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((activeSub.total_duration - remainingDays) / activeSub.total_duration) * 100
            )
          )
        )
      : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Welcome back, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Manage your active gym pass, billing history, and plan upgrades.
        </p>
      </div>

      {activeSub ? (
        <div className="card-obsidian rounded-2xl border border-accent/35 p-6 shadow-[0_0_45px_-20px_rgba(79,227,193,0.3)]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Active Membership
              </span>
              <h2 className="mt-3 text-2xl font-semibold text-white">
                {activeSub.plan?.name ?? "Club Pass"}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Valid from {dayjs(activeSub.start_date).format("MMM D, YYYY")} to{" "}
                {dayjs(activeSub.end_date).format("MMM D, YYYY")}
              </p>
            </div>

            <div className="text-right tabular-nums">
              <p className="text-3xl font-semibold text-white">{remainingDays}</p>
              <p className="text-xs text-zinc-400">days remaining</p>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-1.5 flex justify-between text-xs text-zinc-400">
              <span>Cycle progress</span>
              <span className="tabular-nums">{progressPct}% elapsed</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-canvas">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5 text-xs text-zinc-400">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-accent" />
                {activeSub.total_duration}-day pass
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <CreditCard className="h-3.5 w-3.5 text-accent" />
                Paid {formatCurrency(Number(activeSub.amount))}
              </span>
            </div>
            <Link
              href="/account/user/subscriptions"
              className="font-medium text-accent hover:underline"
            >
              View receipts →
            </Link>
          </div>
        </div>
      ) : (
        <div className="card-obsidian rounded-2xl border border-border p-8">
          <h2 className="text-lg font-semibold text-white">No active membership yet</h2>
          <p className="mt-1.5 max-w-lg text-sm text-zinc-400">
            Activate a monthly, quarterly, 6-month, or annual plan to unlock full access to the
            strength floor, group classes, and recovery suite.
          </p>
          <Link
            href="/account/user/purchase-plan"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-canvas transition hover:bg-accent-hover"
          >
            Explore Plans
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/account/user/purchase-plan"
          className="card-obsidian group rounded-2xl border border-border p-5 transition hover:border-border-strong"
        >
          <CreditCard className="h-5 w-5 text-accent" />
          <h3 className="mt-3 text-sm font-semibold text-white group-hover:text-accent">
            Upgrade or Renew Plan
          </h3>
          <p className="mt-1 text-xs text-zinc-400">
            Compare tiers and lock in annual savings via Stripe checkout.
          </p>
        </Link>
        <Link
          href="/account/user/subscriptions"
          className="card-obsidian group rounded-2xl border border-border p-5 transition hover:border-border-strong"
        >
          <Receipt className="h-5 w-5 text-accent" />
          <h3 className="mt-3 text-sm font-semibold text-white group-hover:text-accent">
            Billing History
          </h3>
          <p className="mt-1 text-xs text-zinc-400">
            Review past payments, dates, and Stripe transaction references.
          </p>
        </Link>
      </div>
    </div>
  );
}

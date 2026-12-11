import Link from "next/link";
import dayjs from "dayjs";
import { ArrowRight, Receipt } from "lucide-react";
import { getAllSubscriptionsOfCurrentUser } from "@/actions/subscriptions";
import { formatCurrency } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function UserSubscriptionsPage() {
  const result = await getAllSubscriptionsOfCurrentUser();
  const subscriptions = result.success && result.data ? result.data : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">My Subscriptions</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Complete billing and membership history for your account.
          </p>
        </div>

        <Link
          href="/account/user/purchase-plan"
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-accent-hover"
        >
          Purchase Plan
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {subscriptions.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-12 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Receipt className="h-5 w-5" />
          </div>
          <h2 className="text-base font-semibold text-white">No subscriptions yet</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Select a membership plan to unlock 24/7 gym access and classes.
          </p>
          <Link
            href="/account/user/purchase-plan"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-accent-hover"
          >
            Browse Plans
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-sidebar/60 text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Plan</th>
                  <th className="px-5 py-3.5 font-medium">Period</th>
                  <th className="px-5 py-3.5 font-medium">Duration</th>
                  <th className="px-5 py-3.5 font-medium">Amount</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Payment Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {subscriptions.map((sub) => {
                  const isCurrent =
                    sub.is_active && !dayjs(sub.end_date).isBefore(dayjs().startOf("day"));
                  return (
                    <tr key={sub.id} className="transition hover:bg-surface-hover/50">
                      <td className="px-5 py-4 font-medium text-white">
                        {sub.plan?.name ?? "Membership"}
                      </td>
                      <td className="px-5 py-4 text-zinc-300 tabular-nums">
                        {sub.start_date} → {sub.end_date}
                      </td>
                      <td className="px-5 py-4 text-zinc-400 tabular-nums">
                        {sub.total_duration} days
                      </td>
                      <td className="px-5 py-4 font-medium text-white tabular-nums">
                        {formatCurrency(Number(sub.amount))}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            isCurrent ? "bg-accent-soft text-accent" : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isCurrent ? "bg-accent" : "bg-zinc-500"
                            }`}
                          />
                          {isCurrent ? "Active" : "Expired"}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-zinc-500">
                        {sub.payment_id.slice(0, 18)}
                        {sub.payment_id.length > 18 ? "..." : ""}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

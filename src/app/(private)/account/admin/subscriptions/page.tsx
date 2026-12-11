import { redirect } from "next/navigation";
import dayjs from "dayjs";
import { getCurrentUserFromSupabase } from "@/actions/users";
import { getAllSubscriptions } from "@/actions/subscriptions";
import { formatCurrency } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function AdminSubscriptionsPage() {
  const userRes = await getCurrentUserFromSupabase();
  if (!userRes.data?.is_admin) {
    redirect("/account");
  }

  const subsRes = await getAllSubscriptions();
  const subscriptions = subsRes.success && subsRes.data ? subsRes.data : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">All Subscriptions</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Every membership purchase synced from Stripe into Supabase PostgreSQL.
        </p>
      </div>

      {subscriptions.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-zinc-400">
          No subscriptions found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-sidebar/60 text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Member</th>
                  <th className="px-5 py-3.5 font-medium">Plan</th>
                  <th className="px-5 py-3.5 font-medium">Period</th>
                  <th className="px-5 py-3.5 font-medium">Amount</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Payment ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {subscriptions.map((sub) => {
                  const active =
                    sub.is_active && !dayjs(sub.end_date).isBefore(dayjs().startOf("day"));
                  return (
                    <tr key={sub.id} className="transition hover:bg-surface-hover/50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">{sub.user?.name ?? "Member"}</p>
                        <p className="text-xs text-zinc-500">{sub.user?.email ?? ""}</p>
                      </td>
                      <td className="px-5 py-4 text-zinc-200">{sub.plan?.name ?? "Plan"}</td>
                      <td className="px-5 py-4 text-zinc-400 tabular-nums">
                        {sub.start_date} → {sub.end_date}
                      </td>
                      <td className="px-5 py-4 font-medium text-white tabular-nums">
                        {formatCurrency(Number(sub.amount))}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            active ? "bg-accent-soft text-accent" : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          {active ? "Active" : "Expired"}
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

import dayjs from "dayjs";
import { Mail, Shield, UserCheck, UserCircle } from "lucide-react";
import { getCurrentUserFromSupabase } from "@/actions/users";
import { getCurrentUserActiveSubscription } from "@/actions/subscriptions";
import { formatCurrency } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function UserProfilePage() {
  const [userRes, subRes] = await Promise.all([
    getCurrentUserFromSupabase(),
    getCurrentUserActiveSubscription(),
  ]);

  const user = userRes.data;
  const activeSub = subRes.data;

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Profile</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Your synced member identity and current access credentials.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <UserCircle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">{user.name}</h2>
              <p className="text-xs text-zinc-400">Member ID: {user.id.slice(0, 8)}</p>
            </div>
          </div>

          <dl className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-zinc-400">
                <Mail className="h-4 w-4 text-zinc-500" />
                Email
              </dt>
              <dd className="font-medium text-zinc-100">{user.email}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-zinc-400">
                <Shield className="h-4 w-4 text-zinc-500" />
                Role
              </dt>
              <dd className="font-medium text-zinc-100">{user.is_admin ? "Admin" : "Member"}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-zinc-400">
                <UserCheck className="h-4 w-4 text-zinc-500" />
                Joined
              </dt>
              <dd className="font-medium text-zinc-100 tabular-nums">
                {dayjs(user.created_at).format("MMM D, YYYY")}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-base font-semibold text-white">Active Membership</h2>
          {activeSub ? (
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Plan</span>
                <span className="font-semibold text-accent">{activeSub.plan?.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Start Date</span>
                <span className="text-zinc-100 tabular-nums">{activeSub.start_date}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">End Date</span>
                <span className="text-zinc-100 tabular-nums">{activeSub.end_date}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Amount Paid</span>
                <span className="font-medium text-white tabular-nums">
                  {formatCurrency(Number(activeSub.amount))}
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-zinc-400">
              You do not currently have an active membership pass.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

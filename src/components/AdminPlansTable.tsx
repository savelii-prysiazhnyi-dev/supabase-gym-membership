"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { deletePlanById } from "@/actions/plans";
import { formatCurrency } from "@/lib/billing";
import type { MembershipPlan } from "@/types";

export function AdminPlansTable({ plans }: { plans: MembershipPlan[] }) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"? This also removes linked subscriptions.`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await deletePlanById(id);
      if (!res.success) {
        toast.error(res.message || "Failed to delete plan.");
        return;
      }
      toast.success("Plan deleted.");
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  };

  if (plans.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-zinc-400">
        No membership plans created yet.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-sidebar/60 text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-5 py-3.5 font-medium">Plan</th>
              <th className="px-5 py-3.5 font-medium">Monthly</th>
              <th className="px-5 py-3.5 font-medium">Quarterly</th>
              <th className="px-5 py-3.5 font-medium">Annual</th>
              <th className="px-5 py-3.5 font-medium">Status</th>
              <th className="px-5 py-3.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {plans.map((plan) => (
              <tr key={plan.id} className="transition hover:bg-surface-hover/50">
                <td className="px-5 py-4">
                  <p className="font-medium text-white">{plan.name}</p>
                  <p className="line-clamp-1 max-w-xs text-xs text-zinc-500">{plan.description}</p>
                </td>
                <td className="px-5 py-4 text-zinc-200 tabular-nums">
                  {formatCurrency(Number(plan.monthly_price))}
                </td>
                <td className="px-5 py-4 text-zinc-300 tabular-nums">
                  {formatCurrency(Number(plan.quarterly_price))}
                </td>
                <td className="px-5 py-4 text-zinc-300 tabular-nums">
                  {formatCurrency(Number(plan.yearly_price))}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      plan.is_active ? "bg-accent-soft text-accent" : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {plan.is_active ? "Active" : "Draft"}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/account/admin/plans/edit/${plan.id}`}
                      className="rounded-lg border border-border-strong p-1.5 text-zinc-300 transition hover:bg-surface-hover hover:text-white"
                      aria-label={`Edit ${plan.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(plan.id, plan.name)}
                      disabled={deletingId === plan.id}
                      className="rounded-lg border border-border-strong p-1.5 text-zinc-300 transition hover:border-red-500/40 hover:text-red-400 disabled:opacity-50"
                      aria-label={`Delete ${plan.name}`}
                    >
                      {deletingId === plan.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

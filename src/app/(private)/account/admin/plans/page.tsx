import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getCurrentUserFromSupabase } from "@/actions/users";
import { getAllPlans } from "@/actions/plans";
import { AdminPlansTable } from "@/components/AdminPlansTable";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  const userRes = await getCurrentUserFromSupabase();
  if (!userRes.data?.is_admin) {
    redirect("/account");
  }

  const plansRes = await getAllPlans();
  const plans = plansRes.success && plansRes.data ? plansRes.data : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Membership Plans</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configure pricing tiers, included benefits, and cover imagery.
          </p>
        </div>
        <Link
          href="/account/admin/plans/add"
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          New Plan
        </Link>
      </div>

      <AdminPlansTable plans={plans} />
    </div>
  );
}

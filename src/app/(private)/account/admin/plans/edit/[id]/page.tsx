import { notFound, redirect } from "next/navigation";
import { getCurrentUserFromSupabase } from "@/actions/users";
import { getPlanById } from "@/actions/plans";
import { PlanForm } from "@/components/PlanForm";

export const dynamic = "force-dynamic";

export default async function EditPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const userRes = await getCurrentUserFromSupabase();
  if (!userRes.data?.is_admin) {
    redirect("/account");
  }

  const { id } = await params;
  const planRes = await getPlanById(id);

  if (!planRes.success || !planRes.data) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Edit Plan</h1>
        <p className="mt-1 text-sm text-zinc-400">Update pricing, benefits, or visibility.</p>
      </div>
      <PlanForm mode="edit" initialPlan={planRes.data} />
    </div>
  );
}

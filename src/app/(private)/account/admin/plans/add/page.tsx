import { redirect } from "next/navigation";
import { getCurrentUserFromSupabase } from "@/actions/users";
import { PlanForm } from "@/components/PlanForm";

export const dynamic = "force-dynamic";

export default async function AddPlanPage() {
  const userRes = await getCurrentUserFromSupabase();
  if (!userRes.data?.is_admin) {
    redirect("/account");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Create Membership Plan</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Define billing tiers, member perks, and upload cover images to Supabase Storage.
        </p>
      </div>
      <PlanForm mode="add" />
    </div>
  );
}

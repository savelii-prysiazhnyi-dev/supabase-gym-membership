import { getActivePlans } from "@/actions/plans";
import { PurchasePlanClient } from "@/components/PurchasePlanClient";

export const dynamic = "force-dynamic";

export default async function PurchasePlanPage() {
  const result = await getActivePlans();
  const plans = result.success && result.data ? result.data : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Choose a Membership</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Pick a plan, select your billing cadence, and activate immediately with Stripe.
        </p>
      </div>

      <PurchasePlanClient plans={plans} />
    </div>
  );
}

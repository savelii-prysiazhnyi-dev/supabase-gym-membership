"use server";

import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdminUser } from "@/actions/users";
import type { ActionResult, DashboardMetrics, SubscriptionRecord } from "@/types";

export async function getAdminDashboardData(): Promise<
  ActionResult<{ metrics: DashboardMetrics; recentSubscriptions: SubscriptionRecord[] }>
> {
  try {
    await requireAdminUser();
    const supabase = getSupabaseAdmin();

    const [{ data: rpcData, error: rpcError }, { data: recentData, error: recentError }] =
      await Promise.all([
        supabase.rpc("users_reports"),
        supabase
          .from("subscriptions")
          .select("*, plans(name), user_profiles(name, email)")
          .order("created_at", { ascending: false })
          .limit(6),
      ]);

    if (rpcError) {
      throw new Error(rpcError.message);
    }

    if (recentError) {
      throw new Error(recentError.message);
    }

    const row = Array.isArray(rpcData) ? rpcData[0] : rpcData;
    const metrics: DashboardMetrics = {
      total_users: Number(row?.total_users ?? 0),
      total_customers: Number(row?.total_customers ?? 0),
      total_admins: Number(row?.total_admins ?? 0),
      total_subscriptions: Number(row?.total_subscriptions ?? 0),
      active_subscriptions: Number(row?.active_subscriptions ?? 0),
      total_revenue: Number(row?.total_revenue ?? 0),
      total_plans: Number(row?.total_plans ?? 0),
    };

    const recentSubscriptions = (recentData ?? []).map((item) => {
      const record = item as SubscriptionRecord & {
        plans?: { name: string };
        user_profiles?: { name: string; email: string };
      };
      return {
        ...record,
        plan: record.plans ?? null,
        user: record.user_profiles ?? null,
      };
    });

    return {
      success: true,
      data: {
        metrics,
        recentSubscriptions,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load dashboard metrics.";
    return { success: false, message };
  }
}

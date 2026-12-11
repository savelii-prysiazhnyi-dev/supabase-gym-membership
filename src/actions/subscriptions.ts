"use server";

import dayjs from "dayjs";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getCurrentUserFromSupabase, requireAdminUser } from "@/actions/users";
import { calculateEndDate, getCycleDurationDays, getPlanPriceForCycle } from "@/lib/billing";
import type { ActionResult, BillingCycleKey, MembershipPlan, SubscriptionRecord } from "@/types";

interface CreateSubscriptionInput {
  planId: string;
  cycle: BillingCycleKey;
  startDate: string;
  paymentId: string;
}

export async function createNewSubscription(
  input: CreateSubscriptionInput
): Promise<ActionResult<SubscriptionRecord>> {
  try {
    const userResult = await getCurrentUserFromSupabase();
    if (!userResult.success || !userResult.data) {
      return { success: false, message: "Authentication required." };
    }

    const supabase = getSupabaseAdmin();
    const { data: planData, error: planError } = await supabase
      .from("plans")
      .select("*")
      .eq("id", input.planId)
      .single();

    if (planError || !planData) {
      throw new Error("Selected plan could not be found.");
    }

    const plan = planData as MembershipPlan;
    const amount = getPlanPriceForCycle(plan, input.cycle);
    const totalDuration = getCycleDurationDays(input.cycle);
    const endDate = calculateEndDate(input.startDate, input.cycle);

    const { data: subscription, error: subError } = await supabase
      .from("subscriptions")
      .insert({
        plan_id: plan.id,
        user_id: userResult.data.id,
        payment_id: input.paymentId,
        start_date: input.startDate,
        end_date: endDate,
        is_active: true,
        amount,
        total_duration: totalDuration,
      })
      .select("*, plans(*)")
      .single();

    if (subError) {
      throw new Error(subError.message);
    }

    await supabase.from("user_profiles").update({ is_customer: true }).eq("id", userResult.data.id);

    revalidatePath("/account");
    revalidatePath("/account/user/subscriptions");
    revalidatePath("/account/admin/subscriptions");
    revalidatePath("/account/admin/customers");

    const formatted: SubscriptionRecord = {
      ...(subscription as SubscriptionRecord),
      plan: (subscription as { plans?: MembershipPlan }).plans ?? plan,
    };

    return {
      success: true,
      data: formatted,
      message: "Membership activated successfully.",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create subscription.";
    return { success: false, message };
  }
}

export async function getCurrentUserActiveSubscription(): Promise<
  ActionResult<SubscriptionRecord | null>
> {
  try {
    const userResult = await getCurrentUserFromSupabase();
    if (!userResult.success || !userResult.data) {
      return { success: false, data: null, message: "Not authenticated." };
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("subscriptions")
      .select("*, plans(*)")
      .eq("user_id", userResult.data.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1);

    if (error) {
      throw new Error(error.message);
    }

    if (!data || data.length === 0) {
      return { success: true, data: null };
    }

    const latest = data[0] as SubscriptionRecord & { plans?: MembershipPlan };
    if (dayjs(latest.end_date).isBefore(dayjs().startOf("day"))) {
      return { success: true, data: null };
    }

    return {
      success: true,
      data: {
        ...latest,
        plan: latest.plans ?? null,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load active subscription.";
    return { success: false, data: null, message };
  }
}

export async function getAllSubscriptionsOfCurrentUser(): Promise<
  ActionResult<SubscriptionRecord[]>
> {
  try {
    const userResult = await getCurrentUserFromSupabase();
    if (!userResult.success || !userResult.data) {
      return { success: false, message: "Authentication required." };
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("subscriptions")
      .select("*, plans(*)")
      .eq("user_id", userResult.data.id)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    const formatted = (data ?? []).map((item) => {
      const row = item as SubscriptionRecord & { plans?: MembershipPlan };
      return {
        ...row,
        plan: row.plans ?? null,
      };
    });

    return { success: true, data: formatted };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch subscriptions.";
    return { success: false, message };
  }
}

export async function getAllSubscriptions(): Promise<ActionResult<SubscriptionRecord[]>> {
  try {
    await requireAdminUser();
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("subscriptions")
      .select("*, plans(name), user_profiles(name, email)")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    const formatted = (data ?? []).map((item) => {
      const row = item as SubscriptionRecord & {
        plans?: { name: string };
        user_profiles?: { name: string; email: string };
      };
      return {
        ...row,
        plan: row.plans ?? null,
        user: row.user_profiles ?? null,
      };
    });

    return { success: true, data: formatted };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch all subscriptions.";
    return { success: false, message };
  }
}

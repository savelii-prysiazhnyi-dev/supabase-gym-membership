"use server";

import Stripe from "stripe";
import { getCurrentUserFromSupabase } from "@/actions/users";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getPlanPriceForCycle } from "@/lib/billing";
import type { ActionResult, BillingCycleKey, MembershipPlan } from "@/types";

export async function createStripePaymentIntent(
  planId: string,
  cycle: BillingCycleKey
): Promise<ActionResult<{ clientSecret: string; amount: number }>> {
  try {
    const userResult = await getCurrentUserFromSupabase();
    if (!userResult.success || !userResult.data) {
      return { success: false, message: "Please sign in to purchase a membership." };
    }

    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeSecretKey) {
      return {
        success: false,
        message: "Stripe is not configured. Add STRIPE_SECRET_KEY to .env.local.",
      };
    }

    const supabase = getSupabaseAdmin();
    const { data: planData, error: planError } = await supabase
      .from("plans")
      .select("*")
      .eq("id", planId)
      .single();

    if (planError || !planData) {
      return { success: false, message: "Selected membership plan not found." };
    }

    const plan = planData as MembershipPlan;
    const amount = getPlanPriceForCycle(plan, cycle);

    if (amount <= 0) {
      return { success: false, message: "Invalid membership amount." };
    }

    const stripe = new Stripe(stripeSecretKey);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: "usd",
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
      description: `Gym Membership - ${plan.name} (${cycle})`,
      metadata: {
        plan_id: plan.id,
        user_id: userResult.data.id,
        billing_cycle: cycle,
      },
    });

    if (!paymentIntent.client_secret) {
      throw new Error("Stripe did not return a client secret.");
    }

    return {
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        amount,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to initialize payment.";
    return { success: false, message };
  }
}

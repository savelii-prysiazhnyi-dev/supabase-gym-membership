"use server";

import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdminUser } from "@/actions/users";
import type { ActionResult, MembershipPlan, PlanFormPayload } from "@/types";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export async function getAllPlans(): Promise<ActionResult<MembershipPlan[]>> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .order("monthly_price", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return { success: true, data: (data ?? []) as MembershipPlan[] };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load plans.";
    return { success: false, message };
  }
}

export async function getActivePlans(): Promise<ActionResult<MembershipPlan[]>> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .eq("is_active", true)
      .order("monthly_price", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return { success: true, data: (data ?? []) as MembershipPlan[] };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load active plans.";
    return { success: false, message };
  }
}

export async function getPlanById(id: string): Promise<ActionResult<MembershipPlan>> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from("plans").select("*").eq("id", id).single();

    if (error) {
      throw new Error(error.message);
    }

    return { success: true, data: data as MembershipPlan };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Plan not found.";
    return { success: false, message };
  }
}

export async function addNewPlan(payload: PlanFormPayload): Promise<ActionResult<MembershipPlan>> {
  try {
    await requireAdminUser();
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("plans")
      .insert({
        name: payload.name.trim(),
        description: payload.description.trim(),
        features: payload.features.map((f) => f.trim()).filter(Boolean),
        monthly_price: Number(payload.monthly_price),
        quarterly_price: Number(payload.quarterly_price),
        half_yearly_price: Number(payload.half_yearly_price),
        yearly_price: Number(payload.yearly_price),
        is_active: payload.is_active,
        images: payload.images,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath("/");
    revalidatePath("/account/admin/plans");
    revalidatePath("/account/user/purchase-plan");
    return { success: true, data: data as MembershipPlan, message: "Plan created successfully." };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create plan.";
    return { success: false, message };
  }
}

export async function editPlanById(
  id: string,
  payload: PlanFormPayload
): Promise<ActionResult<MembershipPlan>> {
  try {
    await requireAdminUser();
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("plans")
      .update({
        name: payload.name.trim(),
        description: payload.description.trim(),
        features: payload.features.map((f) => f.trim()).filter(Boolean),
        monthly_price: Number(payload.monthly_price),
        quarterly_price: Number(payload.quarterly_price),
        half_yearly_price: Number(payload.half_yearly_price),
        yearly_price: Number(payload.yearly_price),
        is_active: payload.is_active,
        images: payload.images,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath("/");
    revalidatePath("/account/admin/plans");
    revalidatePath("/account/user/purchase-plan");
    return { success: true, data: data as MembershipPlan, message: "Plan updated successfully." };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update plan.";
    return { success: false, message };
  }
}

export async function deletePlanById(id: string): Promise<ActionResult> {
  try {
    await requireAdminUser();
    const supabase = getSupabaseAdmin();

    const { error } = await supabase.from("plans").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }

    revalidatePath("/");
    revalidatePath("/account/admin/plans");
    revalidatePath("/account/user/purchase-plan");
    return { success: true, message: "Plan deleted." };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete plan.";
    return { success: false, message };
  }
}

export async function uploadPlanImage(formData: FormData): Promise<ActionResult<string>> {
  try {
    await requireAdminUser();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return { success: false, message: "No image file provided." };
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return { success: false, message: "Only JPEG, PNG, WebP, or AVIF images are supported." };
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return { success: false, message: "Image must be smaller than 5 MB." };
    }

    const supabase = getSupabaseAdmin();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `plans/${Date.now()}-${sanitizedName}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from("plan-images")
      .upload(filePath, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data: urlData } = supabase.storage.from("plan-images").getPublicUrl(filePath);

    return { success: true, data: urlData.publicUrl };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to upload image.";
    return { success: false, message };
  }
}

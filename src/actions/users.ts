"use server";

import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { ActionResult, UserProfile } from "@/types";

export async function getCurrentUserFromSupabase(): Promise<ActionResult<UserProfile>> {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) {
      return { success: false, message: "Not authenticated." };
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("clerk_user_id", clerkUser.id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (data) {
      return { success: true, data: data as UserProfile };
    }

    const email = clerkUser.emailAddresses[0]?.emailAddress ?? "";
    const fullName =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim() ||
      clerkUser.username ||
      email.split("@")[0] ||
      "Member";

    const { error: upsertError } = await supabase.from("user_profiles").upsert(
      {
        clerk_user_id: clerkUser.id,
        email,
        name: fullName,
        is_active: true,
        is_admin: false,
        is_customer: false,
      },
      { onConflict: "clerk_user_id", ignoreDuplicates: true }
    );

    if (upsertError) {
      throw new Error(upsertError.message);
    }

    const { data: synced, error: refetchError } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("clerk_user_id", clerkUser.id)
      .single();

    if (refetchError) {
      throw new Error(refetchError.message);
    }

    return { success: true, data: synced as UserProfile };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load user profile.";
    return { success: false, message };
  }
}

export async function requireAdminUser(): Promise<UserProfile> {
  const result = await getCurrentUserFromSupabase();
  if (!result.success || !result.data) {
    throw new Error("Authentication required.");
  }
  if (!result.data.is_admin) {
    throw new Error("Admin privileges required.");
  }
  return result.data;
}

export async function getAllUsers(): Promise<ActionResult<UserProfile[]>> {
  try {
    await requireAdminUser();
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("user_profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return { success: true, data: (data ?? []) as UserProfile[] };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch users.";
    return { success: false, message };
  }
}

export async function getAllCustomers(): Promise<ActionResult<UserProfile[]>> {
  try {
    await requireAdminUser();
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("is_customer", true)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return { success: true, data: (data ?? []) as UserProfile[] };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch customers.";
    return { success: false, message };
  }
}

export async function updateUserFlags(
  userId: string,
  updates: { is_admin?: boolean; is_active?: boolean }
): Promise<ActionResult<UserProfile>> {
  try {
    const admin = await requireAdminUser();
    if (admin.id === userId && updates.is_admin === false) {
      return { success: false, message: "You cannot revoke your own admin role." };
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("user_profiles")
      .update(updates)
      .eq("id", userId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    revalidatePath("/account/admin/users");
    revalidatePath("/account/admin/customers");
    return { success: true, data: data as UserProfile, message: "User updated." };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update user.";
    return { success: false, message };
  }
}

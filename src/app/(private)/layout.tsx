import { redirect } from "next/navigation";
import { getCurrentUserFromSupabase } from "@/actions/users";
import { getCurrentUserActiveSubscription } from "@/actions/subscriptions";
import { WorkspaceShell } from "@/components/WorkspaceShell";

export const dynamic = "force-dynamic";

export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  const userResult = await getCurrentUserFromSupabase();

  if (!userResult.success || !userResult.data) {
    if (userResult.message === "Not authenticated.") {
      redirect("/sign-in");
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="max-w-md rounded-2xl border border-red-500/30 bg-surface p-6 text-center">
          <h1 className="text-lg font-semibold text-white">Database Connection Needed</h1>
          <p className="mt-2 text-sm text-zinc-400">
            {userResult.message || "Could not load your profile from Supabase."}
          </p>
          <p className="mt-4 text-xs text-zinc-500">
            Verify <code className="text-zinc-300">SUPABASE_URL</code>,{" "}
            <code className="text-zinc-300">SUPABASE_SERVICE_ROLE_KEY</code>, and run{" "}
            <code className="text-zinc-300">supabase/schema.sql</code> in Supabase SQL Editor.
          </p>
        </div>
      </div>
    );
  }

  const subResult = await getCurrentUserActiveSubscription();

  return (
    <WorkspaceShell
      initialUser={userResult.data}
      initialSubscription={subResult.success ? (subResult.data ?? null) : null}
    >
      {children}
    </WorkspaceShell>
  );
}

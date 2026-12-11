import { redirect } from "next/navigation";
import { getAllUsers, getCurrentUserFromSupabase } from "@/actions/users";
import { AdminUsersTable } from "@/components/AdminUsersTable";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const userRes = await getCurrentUserFromSupabase();
  if (!userRes.data?.is_admin) {
    redirect("/account");
  }

  const usersRes = await getAllUsers();
  const users = usersRes.success && usersRes.data ? usersRes.data : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Users</h1>
        <p className="mt-1 text-sm text-zinc-400">
          All accounts synchronized from Clerk into Supabase.
        </p>
      </div>

      <AdminUsersTable users={users} currentAdminId={userRes.data.id} />
    </div>
  );
}

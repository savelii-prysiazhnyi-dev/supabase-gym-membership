"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { Loader2, Shield, ShieldOff } from "lucide-react";
import toast from "react-hot-toast";
import { updateUserFlags } from "@/actions/users";
import type { UserProfile } from "@/types";

interface AdminUsersTableProps {
  users: UserProfile[];
  currentAdminId: string;
}

export function AdminUsersTable({ users, currentAdminId }: AdminUsersTableProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleToggleAdmin = async (user: UserProfile) => {
    setBusyId(user.id);
    try {
      const res = await updateUserFlags(user.id, { is_admin: !user.is_admin });
      if (!res.success) {
        toast.error(res.message || "Could not update role.");
        return;
      }
      toast.success(
        !user.is_admin ? `${user.name} promoted to Admin.` : `${user.name} set to Member.`
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-zinc-400">
        No registered users found.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-sidebar/60 text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-5 py-3.5 font-medium">User</th>
              <th className="px-5 py-3.5 font-medium">Role</th>
              <th className="px-5 py-3.5 font-medium">Customer</th>
              <th className="px-5 py-3.5 font-medium">Joined</th>
              <th className="px-5 py-3.5 text-right font-medium">Permissions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => {
              const isSelf = u.id === currentAdminId;
              return (
                <tr key={u.id} className="transition hover:bg-surface-hover/50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-white">{u.name}</p>
                    <p className="text-xs text-zinc-500">{u.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        u.is_admin ? "bg-accent-soft text-accent" : "bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {u.is_admin ? "Admin" : "Member"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-zinc-400">{u.is_customer ? "Yes" : "No"}</td>
                  <td className="px-5 py-4 text-zinc-400 tabular-nums">
                    {dayjs(u.created_at).format("MMM D, YYYY")}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      disabled={isSelf || busyId === u.id}
                      onClick={() => handleToggleAdmin(u)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {busyId === u.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : u.is_admin ? (
                        <ShieldOff className="h-3.5 w-3.5 text-zinc-400" />
                      ) : (
                        <Shield className="h-3.5 w-3.5 text-accent" />
                      )}
                      {u.is_admin ? "Revoke Admin" : "Make Admin"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

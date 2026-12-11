import { redirect } from "next/navigation";
import dayjs from "dayjs";
import { getAllCustomers, getCurrentUserFromSupabase } from "@/actions/users";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const userRes = await getCurrentUserFromSupabase();
  if (!userRes.data?.is_admin) {
    redirect("/account");
  }

  const customersRes = await getAllCustomers();
  const customers = customersRes.success && customersRes.data ? customersRes.data : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Customers</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Members who have completed at least one membership checkout.
        </p>
      </div>

      {customers.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-zinc-400">
          No paying customers yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-sidebar/60 text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Name</th>
                  <th className="px-5 py-3.5 font-medium">Email</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((customer) => (
                  <tr key={customer.id} className="transition hover:bg-surface-hover/50">
                    <td className="px-5 py-4 font-medium text-white">{customer.name}</td>
                    <td className="px-5 py-4 text-zinc-300">{customer.email}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          customer.is_active
                            ? "bg-accent-soft text-accent"
                            : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {customer.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-zinc-400 tabular-nums">
                      {dayjs(customer.created_at).format("MMM D, YYYY")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

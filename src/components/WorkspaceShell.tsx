"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  Layers,
  Menu,
  Receipt,
  Shield,
  UserCheck,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useUserStore } from "@/store/useUserStore";
import type { SubscriptionRecord, UserProfile } from "@/types";

interface WorkspaceShellProps {
  initialUser: UserProfile;
  initialSubscription: SubscriptionRecord | null;
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MEMBER_NAV: NavItem[] = [
  { label: "Overview", href: "/account", icon: LayoutDashboard },
  { label: "Purchase Plan", href: "/account/user/purchase-plan", icon: CreditCard },
  { label: "My Subscriptions", href: "/account/user/subscriptions", icon: Receipt },
  { label: "Profile", href: "/account/user/profile", icon: UserCircle },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/account", icon: LayoutDashboard },
  { label: "Plans", href: "/account/admin/plans", icon: Layers },
  { label: "Subscriptions", href: "/account/admin/subscriptions", icon: Receipt },
  { label: "Customers", href: "/account/admin/customers", icon: UserCheck },
  { label: "Users", href: "/account/admin/users", icon: Users },
];

export function WorkspaceShell({
  initialUser,
  initialSubscription,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const setCurrentUser = useUserStore((s) => s.setCurrentUser);
  const setActiveSubscription = useUserStore((s) => s.setActiveSubscription);

  useEffect(() => {
    setCurrentUser(initialUser);
    setActiveSubscription(initialSubscription);
  }, [initialUser, initialSubscription, setCurrentUser, setActiveSubscription]);

  const navItems = initialUser.is_admin ? ADMIN_NAV : MEMBER_NAV;

  const isActivePath = (href: string) => {
    if (href === "/account") return pathname === "/account";
    return pathname.startsWith(href);
  };

  return (
    <div className="relative flex min-h-screen bg-canvas text-zinc-100">
      <div className="aurora-top pointer-events-none fixed inset-0 opacity-65" />
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-sidebar transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-15 items-center justify-between border-b border-border px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-accent ring-1 ring-accent/30">
              <Dumbbell className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">IronPulse</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-zinc-400 hover:bg-surface hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <div className="mb-2 flex items-center justify-between px-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              {initialUser.is_admin ? "Admin Console" : "Member Portal"}
            </span>
            {initialUser.is_admin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent">
                <Shield className="h-2.5 w-2.5" />
                Admin
              </span>
            )}
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-surface text-white ring-1 ring-border-strong"
                      : "text-zinc-400 hover:bg-surface/60 hover:text-zinc-100"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-accent" : "text-zinc-500"}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {!initialUser.is_admin && (
            <div className="card-obsidian mt-6 rounded-2xl border border-border p-4">
              <p className="text-xs font-medium text-zinc-400">Membership Status</p>
              {initialSubscription ? (
                <div className="mt-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-accent" />
                    <span className="text-sm font-semibold text-white">
                      {initialSubscription.plan?.name ?? "Active Plan"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    Valid through {initialSubscription.end_date}
                  </p>
                </div>
              ) : (
                <div className="mt-1.5">
                  <p className="text-xs text-zinc-500">No active membership</p>
                  <Link
                    href="/account/user/purchase-plan"
                    className="mt-2 inline-block text-xs font-medium text-accent hover:underline"
                  >
                    Browse plans →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-border p-4">
          <div className="flex items-center gap-3">
            <UserButton />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-100">{initialUser.name}</p>
              <p className="truncate text-xs text-zinc-500">{initialUser.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="flex h-15 items-center justify-between border-b border-border bg-canvas/60 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-border p-1.5 text-zinc-300 hover:bg-surface lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span>{initialUser.is_admin ? "Admin" : "Member"}</span>
              <span>/</span>
              <span className="font-medium text-zinc-200">
                {navItems.find((item) => isActivePath(item.href))?.label ?? "Workspace"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {initialUser.is_admin ? (
              <Link
                href="/account/admin/plans/add"
                className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-canvas transition hover:bg-accent-hover"
              >
                + New Plan
              </Link>
            ) : (
              <Link
                href="/account/user/purchase-plan"
                className="rounded-full border border-border-strong bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-zinc-100 transition hover:border-accent/40 hover:bg-white/[0.08]"
              >
                {initialSubscription ? "Renew / Upgrade" : "Get Membership"}
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-7 lg:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

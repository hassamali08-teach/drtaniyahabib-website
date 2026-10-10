"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  CalendarClock,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Settings,
  Stethoscope,
  TrendingUp,
  Users,
  ExternalLink,
} from "lucide-react";

import { LogoMark } from "@/components/logo-mark";
import { cn } from "@/lib/utils";
import { isElevated, roleLabel } from "@/lib/roles";
import type { Role } from "@prisma/client";

export type DashboardUser = {
  name: string;
  email: string;
  role: Role;
};

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/leads", label: "Leads", icon: LayoutDashboard },
  { href: "/dashboard/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/dashboard/patients", label: "Patients", icon: Stethoscope },
  { href: "/dashboard/attendance", label: "Attendance", icon: CalendarClock },
  { href: "/dashboard/revenue", label: "Revenue", icon: TrendingUp, adminOnly: true },
  { href: "/dashboard/staff", label: "Staff", icon: Users, adminOnly: true },
  { href: "/dashboard/settings", label: "Site Settings", icon: Settings, adminOnly: true },
];

export function DashboardSidebar({ user }: { user: DashboardUser }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-card">
      <div className="flex items-center gap-2.5 border-b border-border px-5 py-5">
        <LogoMark className="size-8 text-sm" />
        <div>
          <p className="font-heading text-sm font-semibold leading-tight text-foreground">
            Dr. Taniya Habib
          </p>
          <p className="text-xs text-muted-foreground">Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems
          .filter((item) => !item.adminOnly || isElevated(user.role))
          .map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                )}
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}

        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
          View site
        </Link>
      </nav>

      <div className="border-t border-border p-3">
        <div className="rounded-lg px-3 py-2">
          <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-primary">
            {roleLabel(user.role)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

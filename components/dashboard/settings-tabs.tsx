"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard/settings", label: "General" },
  { href: "/dashboard/settings/services", label: "Services" },
  { href: "/dashboard/settings/time-slots", label: "Time Slots" },
  { href: "/dashboard/settings/billing", label: "Billing & Tax" },
  { href: "/dashboard/settings/reviews", label: "Reviews & Social" },
];

export function SettingsTabs() {
  const pathname = usePathname();

  return (
    <div className="flex gap-1 border-b border-border">
      {tabs.map((tab) => {
        const active =
          tab.href === "/dashboard/settings"
            ? pathname === "/dashboard/settings"
            : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
              active
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}

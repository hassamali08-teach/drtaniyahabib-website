"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { CalendarPlus, LogOut } from "lucide-react";

import { cn } from "@/lib/utils";

/** The slim bar above every signed-in account page. */
export function AccountNav({ name }: { name: string }) {
  const pathname = usePathname();
  const onBookings = pathname === "/account" || pathname.startsWith("/account/bookings");

  return (
    <div className="border-b border-border bg-secondary/30">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-3">
        <div className="flex items-center gap-5">
          <span className="text-sm text-muted-foreground">
            Signed in as <span className="font-medium text-foreground">{name}</span>
          </span>
          <Link
            href="/account"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              onBookings ? "text-primary" : "text-foreground"
            )}
          >
            My bookings
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/account/book"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <CalendarPlus className="size-3.5" aria-hidden="true" />
            Book
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

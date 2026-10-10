"use client";

import Link from "next/link";
import { SessionProvider, useSession } from "next-auth/react";
import { UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

function AccountLinkInner({ className }: { className?: string }) {
  const { data } = useSession();
  const patient = data?.user?.kind === "patient";

  return (
    <Link
      href={patient ? "/account" : "/account/login"}
      className={cn(
        "flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary",
        className
      )}
    >
      <UserRound className="size-4" aria-hidden="true" />
      {patient ? "My account" : "Sign in"}
    </Link>
  );
}

/**
 * "Sign in" / "My account" in the public header. Reads the session on the
 * client so the public pages stay statically cached; the label flips once
 * the session is known.
 */
export function AccountLink({ className }: { className?: string }) {
  return (
    <SessionProvider>
      <AccountLinkInner className={className} />
    </SessionProvider>
  );
}

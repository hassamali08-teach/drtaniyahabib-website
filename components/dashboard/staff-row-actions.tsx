"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { deactivateStaffAccount, reactivateStaffAccount } from "@/lib/actions/staff";

export function StaffRowActions({
  userId,
  active,
}: {
  userId: string;
  active: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onToggle() {
    setLoading(true);
    setError(null);
    try {
      if (active) {
        await deactivateStaffAccount(userId);
      } else {
        await reactivateStaffAccount(userId);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant={active ? "outline" : "secondary"}
        size="sm"
        disabled={loading}
        onClick={onToggle}
        className="cursor-pointer rounded-full"
      >
        {loading && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
        {active ? "Deactivate" : "Reactivate"}
      </Button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

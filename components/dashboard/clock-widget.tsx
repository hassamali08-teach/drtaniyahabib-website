"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Clock, LogIn, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { clockIn, clockOut } from "@/lib/actions/attendance";

export function ClockWidget({
  checkIn,
  checkOut,
}: {
  checkIn: Date | null;
  checkOut: Date | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState<"in" | "out" | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handle(action: "in" | "out") {
    setLoading(action);
    setError(null);
    try {
      if (action === "in") await clockIn();
      else await clockOut();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(null);
    }
  }

  const timeFmt = (d: Date) =>
    d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2">
        <Clock className="size-4 text-primary" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-foreground">Today</h2>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-6 text-sm">
        <div>
          <p className="text-muted-foreground">Checked in</p>
          <p className="font-medium text-foreground">
            {checkIn ? timeFmt(checkIn) : "—"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Checked out</p>
          <p className="font-medium text-foreground">
            {checkOut ? timeFmt(checkOut) : "—"}
          </p>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

      <div className="mt-4 flex gap-2">
        <Button
          size="sm"
          disabled={!!checkIn || loading === "in"}
          onClick={() => handle("in")}
          className="cursor-pointer rounded-full"
        >
          <LogIn className="size-3.5" aria-hidden="true" />
          Check In
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!checkIn || !!checkOut || loading === "out"}
          onClick={() => handle("out")}
          className="cursor-pointer rounded-full"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          Check Out
        </Button>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { requestCancellation, withdrawCancellation } from "@/lib/actions/patient-booking";

export function CancelRequestButton({
  appointmentId,
  requested,
}: {
  appointmentId: string;
  requested: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function run() {
    setPending(true);
    setError(null);
    try {
      if (requested) await withdrawCancellation(appointmentId);
      else await requestCancellation(appointmentId);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        type="button"
        variant={requested ? "outline" : "ghost"}
        onClick={run}
        disabled={pending}
        className="cursor-pointer rounded-full text-muted-foreground hover:text-destructive"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        {requested ? "Keep this booking" : "Request cancellation"}
      </Button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

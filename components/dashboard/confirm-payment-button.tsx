"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { confirmPayment, unconfirmPayment } from "@/lib/actions/patients";

/**
 * Marks a bank transfer as received. Until it is confirmed the payment sits
 * on the patient's record but stays out of revenue, so the day's takings
 * only ever reflect money the clinic actually has.
 */
export function ConfirmPaymentButton({
  paymentId,
  patientId,
  confirmed,
}: {
  paymentId: string;
  patientId: string;
  confirmed: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  async function run(action: "confirm" | "undo") {
    setLoading(true);
    try {
      if (action === "confirm") await confirmPayment(paymentId, patientId);
      else await unconfirmPayment(paymentId, patientId);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (confirmed) {
    return (
      <Button
        variant="ghost"
        size="sm"
        disabled={loading}
        title="Mark as not received after all"
        className="cursor-pointer text-muted-foreground hover:text-foreground"
        onClick={() => run("undo")}
      >
        {loading ? (
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Undo2 className="size-3.5" aria-hidden="true" />
        )}
        Undo
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      disabled={loading}
      className="cursor-pointer rounded-full"
      onClick={() => run("confirm")}
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Check className="size-3.5" aria-hidden="true" />
      )}
      Confirm received
    </Button>
  );
}

"use client";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Sends the receipt straight to the clinic's printer. */
export function PrintButton() {
  return (
    <Button
      size="sm"
      className="cursor-pointer rounded-full"
      onClick={() => window.print()}
    >
      <Printer className="size-3.5" aria-hidden="true" />
      Print receipt
    </Button>
  );
}

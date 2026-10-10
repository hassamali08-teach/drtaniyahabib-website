"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Plus } from "lucide-react";
import type { PaymentMethod } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { recordPayment } from "@/lib/actions/patients";
import { PAYMENT_METHODS, settlesImmediately } from "@/lib/payment-methods";
import { taxFromBase, formatRate } from "@/lib/tax";
import { formatPKR } from "@/lib/dashboard-utils";

export function RecordPaymentSheet({
  patientId,
  treatments,
  tax,
}: {
  patientId: string;
  treatments: { id: string; label: string }[];
  tax: { taxRateBps: number; taxLabel: string; taxMethods: string[] };
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [amount, setAmount] = React.useState("");
  const [method, setMethod] = React.useState<PaymentMethod>("CASH");
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [treatmentId, setTreatmentId] = React.useState<string>("none");
  const [applyTax, setApplyTax] = React.useState<boolean | undefined>(undefined);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const base = Number(amount) || 0;
  const split = taxFromBase(Math.round(base), method, tax, applyTax);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await recordPayment(patientId, {
        amount: Number(amount),
        method,
        date,
        applyTax,
        treatmentId: treatmentId === "none" ? undefined : treatmentId,
      });
      setOpen(false);
      setAmount("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button size="sm" variant="outline" className="cursor-pointer rounded-full" onClick={() => setOpen(true)}>
        <Plus className="size-3.5" aria-hidden="true" />
        Record Payment
      </Button>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">Record Payment</SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}
          <div>
            <Label htmlFor="payment-amount">Amount before tax (PKR)</Label>
            <Input
              id="payment-amount"
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="payment-method">Method</Label>
            <Select value={method} onValueChange={(v) => v && setMethod(v as PaymentMethod)}>
              <SelectTrigger id="payment-method" className="mt-1.5 h-10 w-full">
                <SelectValue>
                  {(value: PaymentMethod) =>
                    PAYMENT_METHODS.find((m) => m.value === value)?.label ?? "Select method"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {!settlesImmediately(method) && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              Saved as awaiting confirmation. It won&apos;t count towards revenue until
              you confirm the money has reached the account.
            </p>
          )}

          <div>
            <Label htmlFor="payment-date">Date</Label>
            <Input
              id="payment-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          {treatments.length > 0 && (
            <div>
              <Label htmlFor="payment-treatment">For treatment (optional)</Label>
              <Select value={treatmentId} onValueChange={(v) => setTreatmentId(v ?? "none")}>
                <SelectTrigger id="payment-treatment" className="mt-1.5 h-10 w-full">
                  <SelectValue>
                    {(value: string) =>
                      value === "none"
                        ? "Not linked to a specific treatment"
                        : (treatments.find((t) => t.id === value)?.label ??
                          "Not linked to a specific treatment")
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not linked to a specific treatment</SelectItem>
                  {treatments.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {base > 0 && (
            <div className="rounded-xl border border-border bg-secondary/40 p-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">{formatPKR(split.base)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={split.applied}
                    onChange={(e) => setApplyTax(e.target.checked)}
                    className="size-3.5 cursor-pointer accent-primary"
                  />
                  {tax.taxLabel} ({formatRate(tax.taxRateBps)})
                </label>
                <span className="tabular-nums">{formatPKR(split.tax)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-border pt-2 font-semibold">
                <span>Total payable</span>
                <span className="tabular-nums">{formatPKR(split.total)}</span>
              </div>
              {applyTax !== undefined && (
                <button
                  type="button"
                  onClick={() => setApplyTax(undefined)}
                  className="mt-1.5 cursor-pointer text-xs text-muted-foreground underline"
                >
                  Reset to clinic default for {method.toLowerCase()}
                </button>
              )}
            </div>
          )}

          <div className="mt-2 flex gap-2">
            <SheetClose
              render={<Button type="button" variant="outline" className="cursor-pointer" />}
            >
              Cancel
            </SheetClose>
            <Button
              type="submit"
              disabled={loading || !amount}
              className="flex-1 cursor-pointer rounded-full"
            >
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Save
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

import { Landmark } from "lucide-react";

import { formatPKR } from "@/lib/dashboard-utils";
import { CopyButton } from "@/components/account/copy-button";

export type BankDetails = {
  bankName: string | null;
  bankAccountName: string | null;
  bankAccountNumber: string | null;
  bankIban: string | null;
  bankInstructions: string | null;
};

export function hasBankDetails(b: BankDetails | null | undefined) {
  return Boolean(b && (b.bankAccountNumber || b.bankIban));
}

/**
 * The clinic's account, shown to a patient who chose to transfer. Amount and
 * reference sit at the top because they're what the patient actually types
 * into their banking app.
 */
export function BankDetailsCard({
  bank,
  amount,
  reference,
}: {
  bank: BankDetails;
  amount: number | null;
  reference: string;
}) {
  const rows: { label: string; value: string | null; mono?: boolean }[] = [
    { label: "Bank", value: bank.bankName },
    { label: "Account title", value: bank.bankAccountName },
    { label: "Account number", value: bank.bankAccountNumber, mono: true },
    { label: "IBAN", value: bank.bankIban, mono: true },
  ];

  return (
    <section className="rounded-2xl border border-primary/30 bg-card p-6">
      <div className="flex items-center gap-2">
        <Landmark className="size-4 text-primary" aria-hidden="true" />
        <h2 className="font-heading text-base font-semibold text-foreground">
          Pay by bank transfer
        </h2>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-secondary/40 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Amount to send
          </p>
          <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-foreground">
            {amount == null ? "Confirmed at the clinic" : formatPKR(amount)}
          </p>
        </div>
        <div className="rounded-xl bg-secondary/40 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Reference
          </p>
          <p className="mt-1 flex items-center gap-2 font-mono text-lg font-semibold text-foreground">
            {reference}
            <CopyButton value={reference} label="reference" />
          </p>
        </div>
      </div>

      <dl className="mt-4 divide-y divide-border">
        {rows
          .filter((r) => r.value)
          .map((r) => (
            <div key={r.label} className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-sm text-muted-foreground">{r.label}</dt>
              <dd
                className={`flex items-center gap-2 text-sm font-medium text-foreground ${
                  r.mono ? "font-mono" : ""
                }`}
              >
                <span className="break-all">{r.value}</span>
                <CopyButton value={r.value!} label={r.label} />
              </dd>
            </div>
          ))}
      </dl>

      {bank.bankInstructions && (
        <p className="mt-4 rounded-lg border border-border bg-secondary/30 px-3 py-2.5 text-sm text-foreground">
          {bank.bankInstructions}
        </p>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        Your booking shows as paid once the clinic confirms the transfer has arrived.
      </p>
    </section>
  );
}

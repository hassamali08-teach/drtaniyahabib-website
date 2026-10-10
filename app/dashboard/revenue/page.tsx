import type { Metadata } from "next";
import Link from "next/link";

import { formatPKR, formatDate, startOfDay, startOfWeek, startOfMonth } from "@/lib/dashboard-utils";
import { getRevenueSummary, getPaymentsInRange } from "@/lib/db/revenue-queries";
import { RevenueSummaryCards } from "@/components/dashboard/revenue-summary-cards";
import { formatReceiptNo } from "@/lib/tax";
import { methodLabel } from "@/lib/payment-methods";

export const metadata: Metadata = {
  title: "Revenue",
  robots: { index: false, follow: false },
};

const RANGE_OPTIONS = [
  { value: "day", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
] as const;

export default async function RevenuePage(props: PageProps<"/dashboard/revenue">) {
  const searchParams = await props.searchParams;
  const range = typeof searchParams?.range === "string" ? searchParams.range : "day";

  const now = new Date();
  const from =
    range === "week" ? startOfWeek(now) : range === "month" ? startOfMonth(now) : startOfDay(now);

  const [summary, payments] = await Promise.all([
    getRevenueSummary(now),
    getPaymentsInRange(from, now),
  ]);

  const total = payments.reduce((sum, p) => sum + p.amount, 0);
  const taxTotal = payments.reduce((sum, p) => sum + p.taxAmount, 0);

  return (
    <div className="max-w-4xl">
      <h1 className="font-heading text-2xl font-semibold text-foreground">Revenue</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Totals are calculated automatically from recorded payments.
      </p>

      <div className="mt-6">
        <RevenueSummaryCards summary={summary} />
      </div>

      {summary.pending.count > 0 && (
        <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <strong>{formatPKR(summary.pending.total)}</strong> across{" "}
          {summary.pending.count} bank transfer
          {summary.pending.count === 1 ? "" : "s"} is awaiting confirmation and is not
          counted above. Confirm it on the patient&apos;s record once it reaches the
          account.
        </p>
      )}

      <div className="mt-8 flex items-center gap-1 border-b border-border">
        {RANGE_OPTIONS.map((opt) => (
          <Link
            key={opt.value}
            href={`/dashboard/revenue?range=${opt.value}`}
            className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              range === opt.value
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {opt.label}
          </Link>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {payments.length} payment{payments.length === 1 ? "" : "s"} in this range
        </p>
        <div className="text-right">
          <p className="font-heading text-lg font-semibold tabular-nums text-foreground">
            {formatPKR(total)}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatPKR(total - taxTotal)} net · {formatPKR(taxTotal)} tax
          </p>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Treatment</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3 text-right">Net</th>
              <th className="px-4 py-3 text-right">Tax</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Receipt</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                  No payments in this range.
                </td>
              </tr>
            )}
            {payments.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(p.date, { month: "short", day: "numeric" })}
                </td>
                <td className="px-4 py-3 text-foreground">
                  <Link
                    href={`/dashboard/patients/${p.patient.id}`}
                    className="hover:text-primary hover:underline"
                  >
                    {p.patient.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {p.treatment?.service.name ?? "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{methodLabel(p.method)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                  {formatPKR(p.baseAmount ?? p.amount)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                  {p.taxAmount > 0 ? formatPKR(p.taxAmount) : "—"}
                </td>
                <td className="px-4 py-3 text-right font-medium tabular-nums text-foreground">
                  {formatPKR(p.amount)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/dashboard/receipts/${p.id}`}
                    className="text-primary hover:underline"
                  >
                    {formatReceiptNo(p.receiptNo)}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

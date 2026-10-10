import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { prisma } from "@/lib/db/prisma";
import { formatPKR, formatDate } from "@/lib/dashboard-utils";
import { formatRate, formatReceiptNo } from "@/lib/tax";
import { methodLabel } from "@/lib/payment-methods";
import { PrintButton } from "@/components/dashboard/print-button";
import { LogoMark } from "@/components/logo-mark";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function ReceiptPage(props: PageProps<"/dashboard/receipts/[id]">) {
  const { id } = await props.params;

  const [payment, settings] = await Promise.all([
    prisma.payment.findUnique({
      where: { id },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
        treatment: { include: { service: { select: { name: true } } } },
      },
    }),
    prisma.clinicSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!payment) notFound();

  const base = payment.baseAmount ?? payment.amount;
  const clinicName = settings?.receiptName || "Dr. Taniya Habib — Aesthetic & Dental";
  const lineLabel = payment.treatment?.service.name ?? "Consultation / treatment";

  return (
    <div className="mx-auto max-w-2xl">
      {/* Controls — hidden when printing */}
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link
          href={`/dashboard/patients/${payment.patient.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to patient
        </Link>
        <PrintButton />
      </div>

      {/* The receipt itself */}
      <article className="rounded-2xl border border-border bg-card p-8 print:rounded-none print:border-0 print:p-0">
        <header className="flex items-start justify-between gap-6 border-b border-border pb-6">
          <div className="flex items-start gap-3">
            <LogoMark className="size-11 shrink-0" />
            <div>
              <p className="font-heading text-lg font-semibold leading-tight text-foreground">
                {clinicName}
              </p>
              {settings?.phone && (
                <p className="text-xs text-muted-foreground">{settings.phone}</p>
              )}
              {settings?.email && (
                <p className="text-xs text-muted-foreground">{settings.email}</p>
              )}
              {settings?.taxNumber && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  NTN / STRN: {settings.taxNumber}
                </p>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Receipt
            </p>
            <p className="font-heading text-lg font-semibold tabular-nums text-foreground">
              {formatReceiptNo(payment.receiptNo)}
            </p>
            <p className="text-xs text-muted-foreground">{formatDate(payment.date)}</p>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-6 border-b border-border py-5 text-sm">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Patient
            </p>
            <p className="mt-1 font-medium text-foreground">{payment.patient.name}</p>
            <p className="text-muted-foreground">{payment.patient.phone}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Payment method
            </p>
            <p className="mt-1 font-medium text-foreground">{methodLabel(payment.method)}</p>
          </div>
        </section>

        <table className="w-full border-b border-border py-4 text-sm">
          <thead>
            <tr className="text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <th className="py-3">Description</th>
              <th className="py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-2 text-foreground">{lineLabel}</td>
              <td className="py-2 text-right tabular-nums text-foreground">
                {formatPKR(base)}
              </td>
            </tr>
          </tbody>
        </table>

        <section className="ml-auto mt-4 w-full max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums text-foreground">{formatPKR(base)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">
              {settings?.taxLabel ?? "Sales tax"}
              {payment.taxRateBps > 0 ? ` (${formatRate(payment.taxRateBps)})` : ""}
            </span>
            <span className="tabular-nums text-foreground">{formatPKR(payment.taxAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 font-heading text-base font-semibold">
            <span>{payment.confirmedAt ? "Total paid" : "Total due"}</span>
            <span className="tabular-nums">{formatPKR(payment.amount)}</span>
          </div>
        </section>

        {!payment.confirmedAt && (
          <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-center text-xs text-amber-900">
            Awaiting confirmation — this transfer has not yet been confirmed as
            received.
          </p>
        )}

        <footer className="mt-8 border-t border-border pt-4 text-center text-xs text-muted-foreground">
          {payment.taxAmount > 0 ? (
            <p>
              This amount includes {settings?.taxLabel?.toLowerCase() ?? "sales tax"} of{" "}
              {formatPKR(payment.taxAmount)} at {formatRate(payment.taxRateBps)}.
            </p>
          ) : (
            <p>No sales tax was applied to this payment.</p>
          )}
          <p className="mt-1">Thank you for visiting.</p>
        </footer>
      </article>
    </div>
  );
}

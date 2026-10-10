import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, Receipt } from "lucide-react";

import { requirePatient } from "@/lib/auth-helpers";
import { formatDate, formatPKR } from "@/lib/dashboard-utils";
import { methodLabel } from "@/lib/payment-methods";
import { formatReceiptNo } from "@/lib/tax";
import {
  getBillingSettings,
  getPatientBookings,
  getPatientPayments,
  splitBookings,
} from "@/lib/db/patient-portal-queries";
import { BookingCard } from "@/components/account/booking-card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My bookings",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const patient = await requirePatient();
  const [bookings, payments, { tax }] = await Promise.all([
    getPatientBookings(patient.id),
    getPatientPayments(patient.id),
    getBillingSettings(),
  ]);

  const { upcoming, past } = splitBookings(bookings);

  const firstName = patient.name?.split(" ")[0] ?? "there";

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">My account</p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-foreground">
            Hello, {firstName}
          </h1>
        </div>
        <Link href="/account/book" className={cn(buttonVariants({ size: "lg" }), "rounded-full")}>
          <CalendarPlus className="size-4" aria-hidden="true" />
          Book a visit
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="font-heading text-lg font-semibold text-foreground">Upcoming</h2>
        <div className="mt-4 space-y-3">
          {upcoming.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center">
              <p className="text-sm text-muted-foreground">Nothing booked yet.</p>
              <Link
                href="/account/book"
                className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
              >
                Book your next visit →
              </Link>
            </div>
          ) : (
            upcoming.map((b) => <BookingCard key={b.id} booking={b} tax={tax} />)
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="mt-10">
          <h2 className="font-heading text-lg font-semibold text-foreground">Past</h2>
          <div className="mt-4 space-y-3">
            {past.map((b) => (
              <BookingCard key={b.id} booking={b} tax={tax} />
            ))}
          </div>
        </section>
      )}

      {payments.length > 0 && (
        <section className="mt-10">
          <h2 className="font-heading text-lg font-semibold text-foreground">Payments</h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Receipt</th>
                  <th className="px-4 py-2.5 font-medium">Date</th>
                  <th className="px-4 py-2.5 font-medium">Method</th>
                  <th className="px-4 py-2.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2.5 font-mono text-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Receipt className="size-3.5 text-muted-foreground" aria-hidden="true" />
                        {formatReceiptNo(p.receiptNo)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{formatDate(p.date)}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {methodLabel(p.method)}
                      {!p.confirmedAt && (
                        <span className="ml-1.5 text-xs text-amber-700">
                          · awaiting confirmation
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                      {formatPKR(p.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

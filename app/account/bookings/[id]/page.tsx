import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

import { requirePatient } from "@/lib/auth-helpers";
import { formatLongDate, formatPKR, formatTime } from "@/lib/dashboard-utils";
import { methodLabel } from "@/lib/payment-methods";
import { amountDue } from "@/lib/booking-amount";
import { formatRate } from "@/lib/tax";
import {
  bookingReference,
  getBillingSettings,
  getPatientBooking,
} from "@/lib/db/patient-portal-queries";
import { BankDetailsCard, hasBankDetails } from "@/components/account/bank-details";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
  bookingStatusLabel,
} from "@/components/account/booking-status";
import { CancelRequestButton } from "@/components/account/booking-actions";

export const metadata: Metadata = {
  title: "Booking",
  robots: { index: false, follow: false },
};

export default async function BookingDetailPage(
  props: PageProps<"/account/bookings/[id]">
) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const justBooked = searchParams?.new === "1";

  const patient = await requirePatient();
  const [booking, { tax, bank }] = await Promise.all([
    getPatientBooking(patient.id, id),
    getBillingSettings(),
  ]);
  if (!booking) notFound();

  const due = amountDue(booking.service?.price, booking.intendedPaymentMethod, tax);
  const open =
    booking.status !== "CANCELLED" &&
    booking.status !== "COMPLETED" &&
    booking.status !== "NO_SHOW";
  const unpaid = booking.paymentStatus !== "PAID";
  const showBank =
    open && unpaid && booking.intendedPaymentMethod === "BANK_TRANSFER" && hasBankDetails(bank);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        My bookings
      </Link>

      {justBooked && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="font-medium text-foreground">Your request is in.</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              The clinic will confirm your time — you&apos;ll see the status change here
              {booking.intendedPaymentMethod === "BANK_TRANSFER"
                ? ", and the transfer details are below."
                : "."}
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-semibold text-foreground">
            {booking.service?.name ?? "Consultation"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {formatLongDate(booking.startAt)} at {formatTime(booking.startAt)}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <BookingStatusBadge status={booking.status} cancelRequested={booking.cancelRequested} />
            {open && <PaymentStatusBadge status={booking.paymentStatus} />}
          </div>
        </div>
        {open && (
          <CancelRequestButton appointmentId={booking.id} requested={booking.cancelRequested} />
        )}
      </div>

      {booking.cancelRequested && open && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You&apos;ve asked to cancel. The clinic will confirm the cancellation or get in touch
          if there&apos;s anything to discuss.
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold text-foreground">Status</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {booking.status === "SCHEDULED"
              ? "Waiting for the clinic to confirm your time."
              : bookingStatusLabel(booking.status)}
          </p>
          {booking.notes && (
            <>
              <p className="mt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Your note
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">{booking.notes}</p>
            </>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold text-foreground">Payment</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {booking.intendedPaymentMethod
              ? methodLabel(booking.intendedPaymentMethod)
              : "Settled at the clinic"}
          </p>
          {due ? (
            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>{booking.service?.name}</dt>
                <dd className="tabular-nums">{formatPKR(due.base)}</dd>
              </div>
              {due.tax > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <dt>
                    {tax.taxLabel} ({formatRate(due.rateBps)})
                  </dt>
                  <dd className="tabular-nums">{formatPKR(due.tax)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-1.5 font-semibold text-foreground">
                <dt>{booking.paymentStatus === "PAID" ? "Paid" : "Total due"}</dt>
                <dd className="tabular-nums">{formatPKR(due.total)}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-foreground">
              The price is confirmed at the clinic
              {booking.service?.priceNote ? ` (${booking.service.priceNote})` : ""}.
            </p>
          )}
        </section>
      </div>

      {showBank && (
        <div className="mt-4">
          <BankDetailsCard
            bank={bank}
            amount={due?.total ?? null}
            reference={bookingReference(booking.id)}
          />
        </div>
      )}
    </div>
  );
}

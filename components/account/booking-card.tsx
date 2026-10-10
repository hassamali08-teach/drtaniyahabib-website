import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { formatDate, formatPKR, formatTime } from "@/lib/dashboard-utils";
import { methodLabel } from "@/lib/payment-methods";
import { amountDue } from "@/lib/booking-amount";
import type { TaxSettings } from "@/lib/tax";
import type { PatientBooking } from "@/lib/db/patient-portal-queries";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/account/booking-status";

/** One row in the patient's list of bookings. */
export function BookingCard({ booking, tax }: { booking: PatientBooking; tax: TaxSettings }) {
  const due = amountDue(booking.service?.price, booking.intendedPaymentMethod, tax);
  const muted = booking.status === "CANCELLED" || booking.status === "NO_SHOW";

  return (
    <Link
      href={`/account/bookings/${booking.id}`}
      className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40 sm:p-5"
    >
      <div className="w-[96px] shrink-0 border-r border-border pr-4 sm:w-[112px]">
        <p className="whitespace-nowrap font-heading text-lg font-semibold leading-tight text-foreground">
          {formatTime(booking.startAt)}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(booking.startAt)}</p>
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-medium ${
            muted ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {booking.service?.name ?? "Consultation"}
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {booking.intendedPaymentMethod
            ? methodLabel(booking.intendedPaymentMethod)
            : "Payment at the clinic"}
          {due && booking.paymentStatus !== "PAID" && !muted ? ` · ${formatPKR(due.total)}` : ""}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <BookingStatusBadge status={booking.status} cancelRequested={booking.cancelRequested} />
          {!muted && <PaymentStatusBadge status={booking.paymentStatus} />}
        </div>
      </div>

      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}

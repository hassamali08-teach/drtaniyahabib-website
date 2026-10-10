import type { AppointmentStatus, VisitPaymentStatus } from "@prisma/client";

import { Badge } from "@/components/ui/badge";

/**
 * Patient-facing wording for a booking's state. Staff see "SCHEDULED"; the
 * patient sees "Pending confirmation", which is what it means to them.
 */
export function bookingStatusLabel(status: AppointmentStatus) {
  switch (status) {
    case "SCHEDULED":
      return "Pending confirmation";
    case "CONFIRMED":
      return "Confirmed";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    case "NO_SHOW":
      return "Missed";
  }
}

export function BookingStatusBadge({
  status,
  cancelRequested,
}: {
  status: AppointmentStatus;
  cancelRequested?: boolean;
}) {
  if (cancelRequested && status !== "CANCELLED" && status !== "COMPLETED") {
    return (
      <Badge variant="outline" className="border-amber-300 text-amber-700">
        Cancellation requested
      </Badge>
    );
  }
  switch (status) {
    case "CONFIRMED":
      return <Badge>Confirmed</Badge>;
    case "COMPLETED":
      return <Badge variant="secondary">Completed</Badge>;
    case "CANCELLED":
      return <Badge variant="destructive">Cancelled</Badge>;
    case "NO_SHOW":
      return <Badge variant="outline">Missed</Badge>;
    default:
      return (
        <Badge variant="outline" className="border-amber-300 text-amber-700">
          Pending confirmation
        </Badge>
      );
  }
}

export function PaymentStatusBadge({ status }: { status: VisitPaymentStatus }) {
  if (status === "PAID") return <Badge variant="secondary">Paid</Badge>;
  if (status === "PARTIAL") return <Badge variant="outline">Part-paid</Badge>;
  return (
    <Badge variant="outline" className="border-amber-300 text-amber-700">
      Payment due
    </Badge>
  );
}

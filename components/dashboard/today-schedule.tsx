import Link from "next/link";
import { AlertTriangle, CalendarDays, CornerDownRight } from "lucide-react";

import {
  endOfAppointment,
  formatDuration,
  formatTime,
  visitOutsideHours,
} from "@/lib/dashboard-utils";
import type { getTodaySchedule } from "@/lib/db/appointment-queries";
import { Badge } from "@/components/ui/badge";

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: "Scheduled",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
};

/**
 * The dashboard's schedule block. The client asked for the overview to show
 * what each visit actually is, not just the slot it sits in — so every row
 * carries the time, length, treatment and payment state.
 */
export function TodaySchedule({
  schedule,
}: {
  schedule: Awaited<ReturnType<typeof getTodaySchedule>>;
}) {
  const { appointments, settings, total, completed, unpaid, next } = schedule;
  const visible = appointments.slice(0, 6);

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-4 text-primary" aria-hidden="true" />
          <h2 className="font-heading text-base font-semibold text-foreground">
            Today&apos;s schedule
          </h2>
        </div>
        <Link
          href="/dashboard/appointments"
          className="text-sm font-medium text-primary hover:underline"
        >
          Full day
        </Link>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
        <span>
          <strong className="font-semibold text-foreground">{total}</strong> booked
        </span>
        <span>
          <strong className="font-semibold text-foreground">{completed}</strong> completed
        </span>
        <span>
          <strong className="font-semibold text-foreground">{unpaid}</strong> awaiting payment
        </span>
        {next && (
          <span>
            Next: <strong className="font-semibold text-foreground">
              {formatTime(next.startAt)}
            </strong>{" "}
            · {next.patient?.name ?? next.contactName}
          </span>
        )}
      </div>

      <div className="mt-4 space-y-1.5">
        {appointments.length === 0 && (
          <p className="rounded-xl bg-secondary/40 px-3 py-4 text-center text-sm text-muted-foreground">
            Nothing booked today.
          </p>
        )}

        {visible.map((appt) => {
          const outside = visitOutsideHours(
            appt.startAt,
            appt.durationMins,
            settings?.openTime,
            settings?.closeTime
          );
          return (
            <Link
              key={appt.id}
              href={`/dashboard/appointments/${appt.id}`}
              className="flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-secondary/50"
            >
              <div className="w-[74px] shrink-0">
                <p className="text-sm font-semibold text-foreground">
                  {formatTime(appt.startAt)}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {formatDuration(appt.durationMins)}
                </p>
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-medium ${
                    appt.status === "CANCELLED"
                      ? "text-muted-foreground line-through"
                      : "text-foreground"
                  }`}
                >
                  {appt.patient?.name ?? appt.contactName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {appt.service?.name ?? "Consultation"}
                  {appt.addOns.length > 0
                    ? ` + ${appt.addOns.length} add-on${appt.addOns.length === 1 ? "" : "s"}`
                    : ""}
                  {" · "}
                  {formatTime(appt.startAt)}–{formatTime(endOfAppointment(appt.startAt, appt.durationMins))}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {appt.isFollowUp && (
                  <CornerDownRight
                    className="size-3.5 text-muted-foreground"
                    aria-label="Follow-up visit"
                  />
                )}
                {outside && (
                  <AlertTriangle
                    className="size-3.5 text-amber-600"
                    aria-label="Outside clinic hours"
                  />
                )}
                <Badge
                  variant={appt.paymentStatus === "PAID" ? "secondary" : "outline"}
                  className={
                    appt.paymentStatus === "UNPAID"
                      ? "border-amber-300 text-amber-700"
                      : undefined
                  }
                >
                  {appt.paymentStatus === "PAID"
                    ? "Paid"
                    : appt.paymentStatus === "PARTIAL"
                      ? "Part"
                      : "Unpaid"}
                </Badge>
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  {STATUS_LABELS[appt.status]}
                </span>
              </div>
            </Link>
          );
        })}

        {appointments.length > visible.length && (
          <Link
            href="/dashboard/appointments"
            className="block px-3 pt-1 text-xs text-muted-foreground hover:text-primary"
          >
            + {appointments.length - visible.length} more today
          </Link>
        )}
      </div>
    </section>
  );
}

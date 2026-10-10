import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ChevronLeft, ChevronRight, CornerDownRight, Globe, XCircle } from "lucide-react";

import { prisma } from "@/lib/db/prisma";
import { getAppointmentsForDay } from "@/lib/db/appointment-queries";
import {
  addDays,
  endOfAppointment,
  formatDuration,
  formatTime,
  isNonWorkingDay,
  overlaps,
  toDateInput,
  visitOutsideHours, formatLongDate
} from "@/lib/dashboard-utils";
import { methodLabel } from "@/lib/payment-methods";
import { BookAppointmentSheet } from "@/components/dashboard/book-appointment-sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Appointments",
  robots: { index: false, follow: false },
};

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: "Scheduled",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
};

const PAYMENT_LABELS: Record<string, string> = {
  UNPAID: "Unpaid",
  PARTIAL: "Part-paid",
  PAID: "Paid",
};

function statusVariant(status: string) {
  if (status === "COMPLETED") return "secondary" as const;
  if (status === "CANCELLED" || status === "NO_SHOW") return "destructive" as const;
  if (status === "CONFIRMED") return "default" as const;
  return "outline" as const;
}

export default async function AppointmentsPage(props: PageProps<"/dashboard/appointments">) {
  const searchParams = await props.searchParams;
  const dateParam = typeof searchParams?.date === "string" ? searchParams.date : undefined;

  const parsed = dateParam ? new Date(`${dateParam}T00:00:00`) : new Date();
  const day = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const dayKey = toDateInput(day);
  const isToday = dayKey === toDateInput(new Date());

  const [appointments, settings, services, staff, patients] = await Promise.all([
    getAppointmentsForDay(day),
    prisma.clinicSettings.findUnique({ where: { id: "default" } }),
    prisma.service.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      include: { category: { select: { name: true } } },
    }),
    prisma.user.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.patient.findMany({
      orderBy: { name: "asc" },
      take: 500,
      select: { id: true, name: true },
    }),
  ]);

  const nonWorking = isNonWorkingDay(day, settings?.workingDays ?? []);
  const active = appointments.filter((a) => a.status !== "CANCELLED");
  const booked = active.reduce((sum, a) => sum + a.durationMins, 0);

  const serviceOptions = services.map((s) => ({
    id: s.id,
    name: s.name,
    categoryName: s.category.name,
  }));

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground">Appointments</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            The day&apos;s schedule with start times, duration and payment status.
          </p>
        </div>
        <BookAppointmentSheet
          services={serviceOptions}
          staff={staff}
          patients={patients}
          defaults={{ date: dayKey, time: settings?.openTime ?? "10:00", durationMins: 30 }}
        />
      </div>

      {/* day navigation */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            nativeButton={false}
            aria-label="Previous day"
            className="cursor-pointer"
            render={
              <Link href={`/dashboard/appointments?date=${toDateInput(addDays(day, -1))}`} />
            }
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            nativeButton={false}
            aria-label="Next day"
            className="cursor-pointer"
            render={
              <Link href={`/dashboard/appointments?date=${toDateInput(addDays(day, 1))}`} />
            }
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <div>
          <p className="font-heading text-lg font-semibold text-foreground">
            {formatLongDate(day)}
          </p>
          <p className="text-xs text-muted-foreground">
            {active.length} booking{active.length === 1 ? "" : "s"}
            {active.length > 0 ? ` · ${formatDuration(booked)} booked` : ""}
            {settings?.openTime && settings?.closeTime
              ? ` · clinic ${settings.openTime}–${settings.closeTime}`
              : ""}
          </p>
        </div>
        {!isToday && (
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            className="cursor-pointer"
            render={<Link href="/dashboard/appointments" />}
          >
            Today
          </Button>
        )}
        {nonWorking && (
          <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
            <AlertTriangle className="size-3" aria-hidden="true" />
            Non-working day
          </Badge>
        )}
      </div>

      {/* schedule */}
      <div className="mt-5 space-y-2">
        {appointments.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <p className="text-sm text-muted-foreground">
              Nothing booked for this day yet.
            </p>
          </div>
        )}

        {appointments.map((appt) => {
          const end = endOfAppointment(appt.startAt, appt.durationMins);
          const outside = visitOutsideHours(
            appt.startAt,
            appt.durationMins,
            settings?.openTime,
            settings?.closeTime
          );
          const clash =
            appt.status !== "CANCELLED" &&
            active.some(
              (other) =>
                other.id !== appt.id &&
                overlaps(appt.startAt, appt.durationMins, other.startAt, other.durationMins)
            );

          return (
            <Link
              key={appt.id}
              href={`/dashboard/appointments/${appt.id}`}
              className="flex gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <div className="w-[88px] shrink-0 border-r border-border pr-4">
                <p className="font-heading text-base font-semibold text-foreground">
                  {formatTime(appt.startAt)}
                </p>
                <p className="text-xs text-muted-foreground">{formatTime(end)}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDuration(appt.durationMins)}
                </p>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className={`font-medium ${
                      appt.status === "CANCELLED"
                        ? "text-muted-foreground line-through"
                        : "text-foreground"
                    }`}
                  >
                    {appt.patient?.name ?? appt.contactName}
                  </p>
                  {appt.isFollowUp && (
                    <Badge variant="outline" className="gap-1">
                      <CornerDownRight className="size-3" aria-hidden="true" />
                      Follow-up
                    </Badge>
                  )}
                </div>

                <p className="mt-0.5 text-sm text-muted-foreground">
                  {appt.service?.name ?? "Consultation"}
                  {appt.addOns.length > 0 && (
                    <>
                      {" + "}
                      {appt.addOns.map((a) => a.service?.name ?? a.label).join(", ")}
                    </>
                  )}
                </p>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  {appt.contactPhone}
                  {appt.assignedTo ? ` · ${appt.assignedTo.name}` : ""}
                  {appt.intendedPaymentMethod
                    ? ` · ${methodLabel(appt.intendedPaymentMethod)}`
                    : ""}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <Badge variant={statusVariant(appt.status)}>
                    {STATUS_LABELS[appt.status]}
                  </Badge>
                  <Badge
                    variant={appt.paymentStatus === "PAID" ? "secondary" : "outline"}
                    className={
                      appt.paymentStatus === "UNPAID"
                        ? "border-amber-300 text-amber-700"
                        : undefined
                    }
                  >
                    {PAYMENT_LABELS[appt.paymentStatus]}
                  </Badge>
                  {appt.cancelRequested && appt.status !== "CANCELLED" && (
                    <Badge variant="destructive" className="gap-1">
                      <XCircle className="size-3" aria-hidden="true" />
                      Cancellation requested
                    </Badge>
                  )}
                  {appt.intendedPaymentMethod && (
                    <Badge variant="outline" className="gap-1">
                      <Globe className="size-3" aria-hidden="true" />
                      Booked online
                    </Badge>
                  )}
                  {clash && (
                    <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
                      <AlertTriangle className="size-3" aria-hidden="true" />
                      Overlaps
                    </Badge>
                  )}
                  {outside && (
                    <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
                      <AlertTriangle className="size-3" aria-hidden="true" />
                      Outside clinic hours
                    </Badge>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

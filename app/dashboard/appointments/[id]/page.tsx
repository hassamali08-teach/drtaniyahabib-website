import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, CornerDownRight, Globe, Phone, XCircle } from "lucide-react";

import { prisma } from "@/lib/db/prisma";
import { getAppointmentById } from "@/lib/db/appointment-queries";
import {
  endOfAppointment,
  formatDuration,
  formatTime,
  isNonWorkingDay,
  toDateInput,
  toTimeInput,
  visitOutsideHours, formatLongDate
} from "@/lib/dashboard-utils";
import { methodLabel } from "@/lib/payment-methods";
import { BookAppointmentSheet } from "@/components/dashboard/book-appointment-sheet";
import {
  AddOnManager,
  AppointmentStatusSelect,
  DeleteAppointmentButton,
  VisitPaymentSelect,
} from "@/components/dashboard/appointment-controls";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function AppointmentDetailPage(
  props: PageProps<"/dashboard/appointments/[id]">
) {
  const { id } = await props.params;

  const [appointment, settings, services, staff, patients] = await Promise.all([
    getAppointmentById(id),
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

  if (!appointment) notFound();

  const end = endOfAppointment(appointment.startAt, appointment.durationMins);
  const outside = visitOutsideHours(
    appointment.startAt,
    appointment.durationMins,
    settings?.openTime,
    settings?.closeTime
  );
  const nonWorking = isNonWorkingDay(appointment.startAt, settings?.workingDays ?? []);

  const serviceOptions = services.map((s) => ({
    id: s.id,
    name: s.name,
    categoryName: s.category.name,
  }));

  return (
    <div className="max-w-3xl">
      <Link
        href={`/dashboard/appointments?date=${toDateInput(appointment.startAt)}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to schedule
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-semibold text-foreground">
              {appointment.patient?.name ?? appointment.contactName}
            </h1>
            {appointment.isFollowUp && (
              <Badge variant="outline" className="gap-1">
                <CornerDownRight className="size-3" aria-hidden="true" />
                Follow-up
              </Badge>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Phone className="size-3.5" aria-hidden="true" />
              {appointment.contactPhone}
            </span>
            {appointment.patient && (
              <Link
                href={`/dashboard/patients/${appointment.patient.id}`}
                className="text-primary hover:underline"
              >
                Patient record
              </Link>
            )}
            {appointment.lead && (
              <Link
                href={`/dashboard/leads/${appointment.lead.id}`}
                className="text-primary hover:underline"
              >
                Original enquiry
              </Link>
            )}
          </div>
        </div>
        <BookAppointmentSheet
          mode="edit"
          triggerLabel="Edit"
          triggerVariant="outline"
          services={serviceOptions}
          staff={staff}
          patients={patients}
          defaults={{
            id: appointment.id,
            contactName: appointment.contactName,
            contactPhone: appointment.contactPhone,
            patientId: appointment.patientId ?? undefined,
            serviceId: appointment.serviceId ?? undefined,
            date: toDateInput(appointment.startAt),
            time: toTimeInput(appointment.startAt),
            durationMins: appointment.durationMins,
            isFollowUp: appointment.isFollowUp,
            assignedToId: appointment.assignedToId ?? undefined,
            notes: appointment.notes ?? undefined,
          }}
        />
      </div>

      {appointment.cancelRequested && appointment.status !== "CANCELLED" && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-medium text-foreground">
              The patient has asked to cancel this booking.
            </p>
            <p className="mt-0.5 text-muted-foreground">
              Set the status to Cancelled to honour it, or contact them first if the time can
              be moved.
            </p>
          </div>
        </div>
      )}

      {(outside || nonWorking || appointment.intendedPaymentMethod) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {appointment.intendedPaymentMethod && (
            <Badge variant="outline" className="gap-1">
              <Globe className="size-3" aria-hidden="true" />
              Booked online · will pay by{" "}
              {methodLabel(appointment.intendedPaymentMethod).toLowerCase()}
            </Badge>
          )}
          {outside && (
            <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
              <AlertTriangle className="size-3" aria-hidden="true" />
              Outside clinic hours
            </Badge>
          )}
          {nonWorking && (
            <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
              <AlertTriangle className="size-3" aria-hidden="true" />
              Non-working day
            </Badge>
          )}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold text-foreground">When</h2>
          <p className="mt-3 font-heading text-2xl font-semibold text-foreground">
            {formatTime(appointment.startAt)} – {formatTime(end)}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {formatLongDate(appointment.startAt)}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Booked for {formatDuration(appointment.durationMins)}
            {appointment.assignedTo ? ` · ${appointment.assignedTo.name}` : ""}
          </p>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold text-foreground">Status</h2>
          <div className="mt-3 space-y-3">
            <div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Appointment
              </p>
              <AppointmentStatusSelect
                appointmentId={appointment.id}
                status={appointment.status}
              />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Payment
              </p>
              <VisitPaymentSelect
                appointmentId={appointment.id}
                paymentStatus={appointment.paymentStatus}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 sm:col-span-2">
          <h2 className="font-heading text-base font-semibold text-foreground">Treatment</h2>
          <p className="mt-2 text-sm text-foreground">
            {appointment.service?.name ?? "Consultation — no treatment set"}
          </p>
          <div className="mt-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Add-ons
            </p>
            <AddOnManager
              appointmentId={appointment.id}
              services={services.map((s) => ({ id: s.id, name: s.name }))}
              addOns={appointment.addOns.map((a) => ({
                id: a.id,
                label: a.label,
                service: a.service,
              }))}
            />
          </div>
        </section>

        {appointment.notes && (
          <section className="rounded-2xl border border-border bg-card p-5 sm:col-span-2">
            <h2 className="font-heading text-base font-semibold text-foreground">Notes</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">
              {appointment.notes}
            </p>
          </section>
        )}
      </div>

      <div className="mt-6 flex justify-end">
        <DeleteAppointmentButton appointmentId={appointment.id} />
      </div>
    </div>
  );
}

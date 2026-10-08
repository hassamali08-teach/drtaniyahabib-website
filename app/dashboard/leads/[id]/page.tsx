import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MessageCircle, Phone } from "lucide-react";

import { prisma } from "@/lib/db/prisma";
import { LeadDetailPanel } from "@/components/dashboard/lead-detail-panel";
import { LeadStatusBadge } from "@/components/dashboard/status-badge";
import { ConvertToPatientButton } from "@/components/dashboard/convert-to-patient-button";
import { ScheduleLeadButton } from "@/components/dashboard/schedule-lead-button";
import { toDateInput, toTimeInput } from "@/lib/dashboard-utils";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function LeadDetailPage(
  props: PageProps<"/dashboard/leads/[id]">
) {
  const { id } = await props.params;

  const [lead, staff] = await Promise.all([
    prisma.lead.findUnique({
      where: { id },
      include: {
        notes: {
          orderBy: { createdAt: "desc" },
          include: { author: { select: { name: true } } },
        },
        patient: { select: { id: true } },
        appointment: { select: { id: true } },
      },
    }),
    prisma.user.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!lead) notFound();

  const whatsappHref = `https://wa.me/${lead.whatsapp.replace(/[^0-9]/g, "")}`;

  return (
    <div className="max-w-4xl">
      <Link
        href="/dashboard/leads"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to leads
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            {lead.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Submitted{" "}
            {lead.createdAt.toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LeadStatusBadge status={lead.status} />
          <ScheduleLeadButton
            leadId={lead.id}
            timeSlotHint={lead.timeSlot}
            defaultDate={toDateInput(new Date())}
            defaultTime={toTimeInput(new Date())}
            existingAppointmentId={lead.appointment?.id}
          />
          <ConvertToPatientButton
            leadId={lead.id}
            existingPatientId={lead.patient?.id}
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">Contact</h2>
            <div className="mt-3 space-y-2.5 text-sm">
              <a
                href={`mailto:${lead.email}`}
                className="flex items-center gap-2 text-foreground hover:text-primary"
              >
                <Mail className="size-4 text-muted-foreground" aria-hidden="true" />
                {lead.email}
              </a>
              <a
                href={`tel:${lead.phone}`}
                className="flex items-center gap-2 text-foreground hover:text-primary"
              >
                <Phone className="size-4 text-muted-foreground" aria-hidden="true" />
                {lead.phone}
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-2 text-foreground hover:text-primary"
              >
                <MessageCircle className="size-4 text-muted-foreground" aria-hidden="true" />
                {lead.whatsapp} (WhatsApp)
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">Request details</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Service</dt>
                <dd className="text-right font-medium text-foreground">
                  {lead.serviceName}
                  {lead.categoryName && (
                    <span className="block text-xs font-normal text-muted-foreground">
                      {lead.categoryName}
                    </span>
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Preferred time</dt>
                <dd className="font-medium capitalize text-foreground">{lead.timeSlot}</dd>
              </div>
              {lead.message && (
                <div>
                  <dt className="text-muted-foreground">Message</dt>
                  <dd className="mt-1 rounded-xl bg-secondary/40 p-3 text-foreground">
                    {lead.message}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <LeadDetailPanel
          leadId={lead.id}
          status={lead.status}
          assignedToId={lead.assignedToId}
          staff={staff}
          notes={lead.notes}
        />
      </div>
    </div>
  );
}

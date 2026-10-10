import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, FileText, Globe, Phone } from "lucide-react";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { formatPKR, isNonWorkingDay, isOutsideClinicHours, formatDate
} from "@/lib/dashboard-utils";
import { formatReceiptNo } from "@/lib/tax";
import { methodLabel, settlesImmediately } from "@/lib/payment-methods";
import { ConfirmPaymentButton } from "@/components/dashboard/confirm-payment-button";
import { LogTreatmentSheet } from "@/components/dashboard/log-treatment-sheet";
import { AddFollowUpSheet } from "@/components/dashboard/add-followup-sheet";
import { RecordPaymentSheet } from "@/components/dashboard/record-payment-sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  robots: { index: false, follow: false },
};

const ORDINALS = [
  "First",
  "Second",
  "Third",
  "Fourth",
  "Fifth",
  "Sixth",
  "Seventh",
  "Eighth",
  "Ninth",
  "Tenth",
];

function ordinalFollowUpLabel(n: number) {
  return `${ORDINALS[n - 1] ?? `${n}th`} Follow-up`;
}

export default async function PatientDetailPage(
  props: PageProps<"/dashboard/patients/[id]">
) {
  const { id } = await props.params;
  const session = await auth();

  const [patient, services, staff, settings] = await Promise.all([
    prisma.patient.findUnique({
      where: { id },
      include: {
        treatments: {
          orderBy: { performedAt: "desc" },
          include: {
            service: { select: { name: true } },
            performedBy: { select: { name: true } },
          },
        },
        followUps: {
          orderBy: { sequenceNumber: "desc" },
          include: { treatment: { include: { service: { select: { name: true } } } } },
        },
        payments: { orderBy: { date: "desc" } },
        lead: { select: { id: true } },
      },
    }),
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
    prisma.clinicSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!patient) notFound();

  const confirmedPayments = patient.payments.filter((p) => p.confirmedAt);
  const totalPaid = confirmedPayments.reduce((sum, p) => sum + p.amount, 0);
  const awaiting = patient.payments
    .filter((p) => !p.confirmedAt)
    .reduce((sum, p) => sum + p.amount, 0);
  const nextFollowUpNumber = patient.followUps.length + 1;

  const treatmentOptions = patient.treatments.map((t) => ({
    id: t.id,
    label: `${t.service.name} — ${formatDate(t.performedAt, { month: "short", day: "numeric" })}`,
  }));

  return (
    <div className="max-w-5xl">
      <Link
        href="/dashboard/patients"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to patients
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            {patient.name}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Phone className="size-3.5" aria-hidden="true" />
              {patient.phone}
            </span>
            {patient.age && <span>{patient.age} years old</span>}
            {patient.passwordHash && (
              <Badge variant="outline" className="gap-1">
                <Globe className="size-3" aria-hidden="true" />
                Online account{patient.email ? ` (${patient.email})` : ""}
              </Badge>
            )}
            <span>
              Added{" "}
              {formatDate(patient.createdAt)}
            </span>
            {patient.lead && (
              <Link
                href={`/dashboard/leads/${patient.lead.id}`}
                className="text-primary hover:underline"
              >
                View original lead
              </Link>
            )}
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="cursor-pointer rounded-full"
          nativeButton={false}
          render={<Link href={`/dashboard/patients/${patient.id}/notes`} />}
        >
          <FileText className="size-3.5" aria-hidden="true" />
          Notes
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Treatment history
            </h2>
            <LogTreatmentSheet
              patientId={patient.id}
              services={services.map((s) => ({
                id: s.id,
                name: s.name,
                categoryName: s.category.name,
              }))}
              staff={staff}
              currentUserId={session!.user.id}
            />
          </div>
          <div className="mt-4 space-y-3">
            {patient.treatments.length === 0 && (
              <p className="text-sm text-muted-foreground">No treatments logged yet.</p>
            )}
            {patient.treatments.map((t) => {
              const outsideHours = isOutsideClinicHours(
                t.performedAt,
                settings?.openTime,
                settings?.closeTime
              );
              const nonWorking = isNonWorkingDay(t.performedAt, settings?.workingDays ?? []);
              return (
                <div key={t.id} className="rounded-xl bg-secondary/40 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">
                      {t.service.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(t.performedAt)}
                    </p>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    by {t.performedBy.name}
                  </p>
                  {(outsideHours || nonWorking) && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {outsideHours && (
                        <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
                          <AlertTriangle className="size-3" aria-hidden="true" />
                          Outside clinic hours
                        </Badge>
                      )}
                      {nonWorking && <Badge variant="outline">Non-working day</Badge>}
                    </div>
                  )}
                  {t.notes && <p className="mt-1.5 text-sm text-foreground">{t.notes}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Follow-ups
            </h2>
            <AddFollowUpSheet
              patientId={patient.id}
              treatments={treatmentOptions}
              nextSequenceLabel={ordinalFollowUpLabel(nextFollowUpNumber)}
            />
          </div>
          <div className="mt-4 space-y-3">
            {patient.followUps.length === 0 && (
              <p className="text-sm text-muted-foreground">No follow-ups yet.</p>
            )}
            {patient.followUps.map((f) => {
              const nonWorking = isNonWorkingDay(f.date, settings?.workingDays ?? []);
              return (
                <div key={f.id} className="rounded-xl bg-secondary/40 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">
                      {ordinalFollowUpLabel(f.sequenceNumber)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(f.date)}
                    </p>
                  </div>
                  {f.treatment && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Re: {f.treatment.service.name}
                    </p>
                  )}
                  {nonWorking && (
                    <div className="mt-1.5">
                      <Badge variant="outline">Non-working day</Badge>
                    </div>
                  )}
                  {f.notes && <p className="mt-1.5 text-sm text-foreground">{f.notes}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-base font-semibold text-foreground">
                Payments
              </h2>
              <p className="text-sm text-muted-foreground">
                Total paid: <span className="font-medium text-foreground">{formatPKR(totalPaid)}</span>
                {awaiting > 0 && (
                  <span className="ml-2 text-amber-700">
                    · {formatPKR(awaiting)} awaiting confirmation
                  </span>
                )}
              </p>
            </div>
            <RecordPaymentSheet
              patientId={patient.id}
              treatments={treatmentOptions}
              tax={{
                taxRateBps: settings?.taxRateBps ?? 1500,
                taxLabel: settings?.taxLabel ?? "Sales tax",
                taxMethods: settings?.taxMethods ?? ["CARD", "ONLINE"],
              }}
            />
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <th className="py-2">Date</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Method</th>
                  <th className="py-2 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {patient.payments.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-muted-foreground">
                      No payments recorded yet.
                    </td>
                  </tr>
                )}
                {patient.payments.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0">
                    <td className="py-2.5 text-muted-foreground">
                      {formatDate(p.date)}
                    </td>
                    <td className="py-2.5 font-medium text-foreground">
                      {formatPKR(p.amount)}
                      {p.taxAmount > 0 && (
                        <span className="block text-xs font-normal text-muted-foreground">
                          {formatPKR(p.baseAmount ?? p.amount)} + {formatPKR(p.taxAmount)} tax
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-muted-foreground">
                      {methodLabel(p.method)}
                      {!p.confirmedAt && (
                        <span className="mt-1 flex items-center gap-1.5">
                          <Badge variant="outline" className="border-amber-300 text-amber-700">
                            Awaiting confirmation
                          </Badge>
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!settlesImmediately(p.method) && (
                          <ConfirmPaymentButton
                            paymentId={p.id}
                            patientId={patient.id}
                            confirmed={Boolean(p.confirmedAt)}
                          />
                        )}
                        <Link
                          href={`/dashboard/receipts/${p.id}`}
                          className="text-primary hover:underline"
                        >
                          {formatReceiptNo(p.receiptNo)}
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

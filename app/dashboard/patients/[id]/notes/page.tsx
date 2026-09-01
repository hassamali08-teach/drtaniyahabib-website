import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { prisma } from "@/lib/db/prisma";
import { PatientNotesEditor } from "@/components/dashboard/patient-notes-editor";

export const metadata = {
  title: "Patient Notes",
  robots: { index: false, follow: false },
};

export default async function PatientNotesPage(
  props: PageProps<"/dashboard/patients/[id]/notes">
) {
  const { id } = await props.params;

  const patient = await prisma.patient.findUnique({
    where: { id },
    select: { id: true, name: true, notes: true },
  });
  if (!patient) notFound();

  return (
    <div className="max-w-3xl">
      <Link
        href={`/dashboard/patients/${patient.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to {patient.name}
      </Link>

      <h1 className="mt-4 font-heading text-2xl font-semibold text-foreground">
        Notes — {patient.name}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Consultation and treatment notes, visible to clinic staff only.
      </p>

      <div className="mt-6">
        <PatientNotesEditor patientId={patient.id} initialNotes={patient.notes ?? ""} />
      </div>
    </div>
  );
}

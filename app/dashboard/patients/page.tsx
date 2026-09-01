import Link from "next/link";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { AddPatientSheet } from "@/components/dashboard/add-patient-sheet";
import { PatientSearchInput } from "@/components/dashboard/patient-search-input";

export const metadata: Metadata = {
  title: "Patients",
  robots: { index: false, follow: false },
};

export default async function PatientsPage(props: PageProps<"/dashboard/patients">) {
  const searchParams = await props.searchParams;
  const q = typeof searchParams?.q === "string" ? searchParams.q : undefined;

  const where: Prisma.PatientWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const patients = await prisma.patient.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      _count: { select: { treatments: true, payments: true } },
    },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            Patients
          </h1>
          <p className="text-sm text-muted-foreground">
            {patients.length} patient{patients.length === 1 ? "" : "s"}
          </p>
        </div>
        <AddPatientSheet />
      </div>

      <div className="mt-6 max-w-sm">
        <PatientSearchInput />
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Age</th>
              <th className="px-4 py-3">Treatments</th>
              <th className="px-4 py-3">Added</th>
            </tr>
          </thead>
          <tbody>
            {patients.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  No patients yet.
                </td>
              </tr>
            )}
            {patients.map((patient) => (
              <tr
                key={patient.id}
                className="border-b border-border last:border-0 hover:bg-accent/30"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/patients/${patient.id}`}
                    className="font-medium text-foreground hover:text-primary hover:underline"
                  >
                    {patient.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{patient.phone}</td>
                <td className="px-4 py-3 text-muted-foreground">{patient.age ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {patient._count.treatments}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {patient.createdAt.toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

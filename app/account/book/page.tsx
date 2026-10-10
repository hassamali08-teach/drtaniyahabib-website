import type { Metadata } from "next";

import { prisma } from "@/lib/db/prisma";
import { requirePatient } from "@/lib/auth-helpers";
import { getBillingSettings } from "@/lib/db/patient-portal-queries";
import { PatientBookingForm } from "@/components/account/patient-booking-form";

export const metadata: Metadata = {
  title: "Book a visit",
  robots: { index: false, follow: false },
};

export default async function BookPage(props: PageProps<"/account/book">) {
  await requirePatient();
  const searchParams = await props.searchParams;
  const preselect = typeof searchParams?.service === "string" ? searchParams.service : undefined;

  const [categories, settings, { tax, bank }] = await Promise.all([
    prisma.serviceCategory.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      include: {
        services: {
          where: { active: true },
          orderBy: { sortOrder: "asc" },
          select: { id: true, slug: true, name: true, price: true, priceNote: true, group: true },
        },
      },
    }),
    prisma.clinicSettings.findUnique({ where: { id: "default" } }),
    getBillingSettings(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">Book a visit</p>
      <h1 className="mt-2 font-heading text-3xl font-semibold text-foreground">
        Choose a treatment and a time
      </h1>
      <p className="mt-2 text-muted-foreground">
        The clinic confirms every request, so your time is held as pending until they do.
      </p>

      <div className="mt-8">
        <PatientBookingForm
          categories={categories.map((c) => ({
            name: c.name,
            services: c.services,
          }))}
          preselectSlug={preselect}
          workingDays={settings?.workingDays ?? []}
          openTime={settings?.openTime ?? "10:00"}
          closeTime={settings?.closeTime ?? "19:00"}
          tax={tax}
          bank={bank}
        />
      </div>
    </div>
  );
}

import { prisma } from "@/lib/db/prisma";
import { SettingsTabs } from "@/components/dashboard/settings-tabs";
import { GeneralSettingsForm } from "@/components/dashboard/general-settings-form";

export const metadata = {
  title: "Site Settings",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  const settings = await prisma.clinicSettings.findUnique({ where: { id: "default" } });

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold text-foreground">
        Site Settings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Edit contact info, social links, working hours, services, and time slots.
      </p>

      <div className="mt-6">
        <SettingsTabs />
      </div>

      <div className="mt-6">
        <GeneralSettingsForm
          initial={{
            phone: settings?.phone ?? "",
            whatsappPhone: settings?.whatsappPhone ?? "",
            email: settings?.email ?? "",
            instagramUrl: settings?.instagramUrl ?? "",
            facebookUrl: settings?.facebookUrl ?? "",
            tiktokUrl: settings?.tiktokUrl ?? "",
            openTime: settings?.openTime ?? "09:00",
            closeTime: settings?.closeTime ?? "20:00",
            workingDays: settings?.workingDays ?? [],
          }}
        />
      </div>
    </div>
  );
}

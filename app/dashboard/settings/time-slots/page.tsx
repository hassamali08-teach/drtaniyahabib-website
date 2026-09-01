import { prisma } from "@/lib/db/prisma";
import { SettingsTabs } from "@/components/dashboard/settings-tabs";
import { TimeSlotsManager } from "@/components/dashboard/time-slots-manager";

export const metadata = {
  title: "Time Slot Settings",
  robots: { index: false, follow: false },
};

export default async function TimeSlotsSettingsPage() {
  const slots = await prisma.timeSlotOption.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold text-foreground">
        Site Settings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Manage the preferred-time options shown on the appointment form.
      </p>

      <div className="mt-6">
        <SettingsTabs />
      </div>

      <div className="mt-6">
        <TimeSlotsManager slots={slots} />
      </div>
    </div>
  );
}

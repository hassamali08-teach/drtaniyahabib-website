import { prisma } from "@/lib/db/prisma";
import { SettingsTabs } from "@/components/dashboard/settings-tabs";
import { ServicesManager } from "@/components/dashboard/services-manager";

export const metadata = {
  title: "Services Settings",
  robots: { index: false, follow: false },
};

export default async function ServicesSettingsPage() {
  const categories = await prisma.serviceCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { services: { orderBy: { sortOrder: "asc" } } },
  });

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold text-foreground">
        Site Settings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Add, edit, or hide services and categories — changes appear on the
        live site within a minute.
      </p>

      <div className="mt-6">
        <SettingsTabs />
      </div>

      <div className="mt-6">
        <ServicesManager
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            tagline: c.tagline ?? "",
            description: c.description ?? "",
            active: c.active,
            services: c.services.map((s) => ({
              id: s.id,
              name: s.name,
              description: s.description,
              active: s.active,
              categoryId: s.categoryId,
              price: s.price,
              priceNote: s.priceNote,
              group: s.group,
            })),
          }))}
        />
      </div>
    </div>
  );
}

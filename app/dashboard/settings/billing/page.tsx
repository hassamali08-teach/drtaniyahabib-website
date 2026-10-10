import { prisma } from "@/lib/db/prisma";
import { SettingsTabs } from "@/components/dashboard/settings-tabs";
import { BillingSettingsForm } from "@/components/dashboard/billing-settings-form";

export const metadata = {
  title: "Billing & Tax",
  robots: { index: false, follow: false },
};

export default async function BillingSettingsPage() {
  const settings = await prisma.clinicSettings.findUnique({ where: { id: "default" } });

  return (
    <div className="max-w-3xl">
      <h1 className="font-heading text-2xl font-semibold text-foreground">
        Billing &amp; Tax
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Sales tax, receipts, public pricing and the introductory offer.
      </p>

      <div className="mt-6">
        <SettingsTabs />
      </div>

      <div className="mt-6">
        <BillingSettingsForm
          base={{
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
          initial={{
            showPublicPrices: settings?.showPublicPrices ?? false,
            offerActive: settings?.offerActive ?? false,
            offerHeadline: settings?.offerHeadline ?? "",
            offerBody: settings?.offerBody ?? "",
            taxRatePercent: (settings?.taxRateBps ?? 1500) / 100,
            taxLabel: settings?.taxLabel ?? "Sales tax",
            taxMethods: settings?.taxMethods ?? ["CARD", "ONLINE"],
            taxNumber: settings?.taxNumber ?? "",
            receiptName: settings?.receiptName ?? "",
            bankName: settings?.bankName ?? "",
            bankAccountName: settings?.bankAccountName ?? "",
            bankAccountNumber: settings?.bankAccountNumber ?? "",
            bankIban: settings?.bankIban ?? "",
            bankInstructions: settings?.bankInstructions ?? "",
          }}
        />
      </div>
    </div>
  );
}

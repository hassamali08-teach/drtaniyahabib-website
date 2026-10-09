import type { Metadata } from "next";
import { Playfair_Display, Noto_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { SiteMotionConfig } from "@/components/providers/motion-config";
import { getClinicSettings, getServiceCategories } from "@/lib/db/queries";
import { siteConfig } from "@/lib/site-config";

// Header/footer pull from the database (services, contact/social links) —
// revalidate periodically rather than on every request or fully statically.
export const revalidate = 60;

// Elegant serif matching Dr. Taniya's real Instagram brand headlines.
const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const notoSans = Noto_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Dr. Taniya Habib | Aesthetic & Dental Clinic",
    template: "%s | Dr. Taniya Habib Clinic",
  },
  description:
    "Dr. Taniya Habib's aesthetic and dental clinic — premium, physician-led face, skin, lips, body, dental, and hair treatments delivered with care and precision.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [serviceCategories, settings] = await Promise.all([
    getServiceCategories(),
    getClinicSettings(),
  ]);

  const phone = settings?.phone ?? siteConfig.phone;
  const phoneHref = settings?.phone
    ? `tel:${settings.phone.replace(/[^0-9+]/g, "")}`
    : siteConfig.phoneHref;
  const whatsappHref = settings?.whatsappPhone
    ? `https://wa.me/${settings.whatsappPhone.replace(/[^0-9]/g, "")}`
    : siteConfig.whatsappHref;
  const email = settings?.email ?? siteConfig.email;
  const social = {
    instagram: settings?.instagramUrl || siteConfig.social.instagram,
    facebook: settings?.facebookUrl || siteConfig.social.facebook,
    tiktok: settings?.tiktokUrl || siteConfig.social.tiktok,
  };

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${notoSans.variable} h-full antialiased`}
    >
      {/* suppressHydrationWarning: some browser extensions (e.g. ColorZilla)
          inject attributes like cz-shortcut-listen onto <body> before React
          hydrates, which otherwise trips a false-positive hydration warning
          in dev. This only suppresses that one element's mismatch — it does
          not hide other real hydration bugs. */}
      <body
        className="min-h-full flex flex-col bg-background text-foreground"
        suppressHydrationWarning
      >
        <SiteMotionConfig>
          <SiteHeader
            serviceCategories={serviceCategories}
            phone={phone}
            phoneHref={phoneHref}
          />
          <main className="flex-1">{children}</main>
          <WhatsAppFloat href={whatsappHref} />
          <SiteFooter
            serviceCategories={serviceCategories}
            phone={phone}
            phoneHref={phoneHref}
            whatsappHref={whatsappHref}
            email={email}
            social={social}
          />
        </SiteMotionConfig>
      </body>
    </html>
  );
}

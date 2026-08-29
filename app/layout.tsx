import type { Metadata } from "next";
import { Playfair_Display, Noto_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SiteMotionConfig } from "@/components/providers/motion-config";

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
    "Dr. Taniya Habib's aesthetic and dental clinic — premium, physician-led face, body, dental, hair, and skin treatments delivered with care and precision.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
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
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </SiteMotionConfig>
      </body>
    </html>
  );
}

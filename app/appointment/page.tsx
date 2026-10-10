import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";

import { FadeIn } from "@/components/motion/fade-in";
import { BotanicalSprig } from "@/components/motion/botanical-sprig";
import { BookingForm } from "@/components/appointment/booking-form";
import { siteConfig } from "@/lib/site-config";
import { getServiceCategories, getTimeSlots } from "@/lib/db/queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Book an Appointment",
  description:
    "Book a consultation at Dr. Taniya Habib's clinic — tell us your preferred service and time, and our team will confirm your appointment.",
};

const reassurances = [
  {
    icon: ShieldCheck,
    title: "Physician-reviewed",
    description: "Every request is reviewed before your appointment is confirmed.",
  },
  {
    icon: Clock,
    title: "Fast response",
    description: "Our team typically confirms appointments within the same day.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp confirmation",
    description: "We'll message you directly to lock in your time slot.",
  },
];

export default async function AppointmentPage(
  props: PageProps<"/appointment">
) {
  const searchParams = await props.searchParams;
  const serviceParam = searchParams?.service;
  const defaultServiceSlug =
    typeof serviceParam === "string" ? serviceParam : undefined;

  const [serviceCategories, timeSlots] = await Promise.all([
    getServiceCategories(),
    getTimeSlots(),
  ]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-secondary/40">
        <BotanicalSprig className="pointer-events-none absolute -right-6 -top-4 -z-10 hidden h-56 w-32 text-gold/30 lg:block" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Book an Appointment
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Let&apos;s build your treatment plan
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Tell us a bit about what you&apos;re looking for, and our team will
              confirm your appointment by phone or WhatsApp.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Have an account?{" "}
              <Link
                href="/account/login?callbackUrl=%2Faccount%2Fbook"
                className="font-medium text-primary hover:underline"
              >
                Sign in
              </Link>{" "}
              to pick an exact time and track your booking, or{" "}
              <Link href="/account/signup" className="font-medium text-primary hover:underline">
                create one
              </Link>
              .
            </p>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <FadeIn>
              <h2 className="font-heading text-2xl font-semibold text-foreground">
                What happens next
              </h2>
              <div className="mt-6 space-y-5">
                {reassurances.map((item) => (
                  <div key={item.title} className="flex gap-3.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent">
                      <item.icon className="size-4.5 text-accent-foreground" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 space-y-3 border-t border-border pt-6">
                <p className="text-sm font-medium text-foreground">
                  Prefer to reach us directly?
                </p>
                <a
                  href={siteConfig.phoneHref}
                  className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  {siteConfig.phone}
                </a>
                <a
                  href={siteConfig.whatsappHref}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <Mail className="size-4" aria-hidden="true" />
                  {siteConfig.email}
                </a>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.1}>
            <BookingForm
              serviceCategories={serviceCategories}
              timeSlots={timeSlots}
              defaultServiceSlug={defaultServiceSlug}
            />
          </FadeIn>
        </div>
      </section>
    </>
  );
}

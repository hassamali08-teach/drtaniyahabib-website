import type { Metadata } from "next";

import { FadeIn } from "@/components/motion/fade-in";
import { DoctorProfile } from "@/components/doctors/doctor-profile";
import { CtaBanner } from "@/components/home/cta-banner";
import { doctors } from "@/lib/data/doctors";

export const metadata: Metadata = {
  title: "Our Doctors",
  description:
    "Meet the physician-led team at Dr. Taniya Habib's clinic — aesthetic and dental care delivered with genuine care and precision.",
};

export default function DoctorsPage() {
  return (
    <>
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeIn className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Our Doctors
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Meet the team behind your care
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Every treatment plan at the clinic is guided by a physician who
              takes the time to understand your goals first.
            </p>
          </FadeIn>
        </div>
      </section>

      {doctors.map((doctor, i) => (
        <DoctorProfile key={doctor.slug} doctor={doctor} reverse={i % 2 === 1} />
      ))}

      <CtaBanner />
    </>
  );
}

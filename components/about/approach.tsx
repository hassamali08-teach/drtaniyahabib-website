"use client";

import { CalendarCheck, ClipboardList, MessagesSquare, Wand2 } from "lucide-react";

import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/fade-in";

const steps = [
  {
    icon: MessagesSquare,
    step: "01",
    title: "Consultation",
    description:
      "We start by listening. Every visit begins with an honest conversation about your goals, concerns, and what's realistic for you.",
  },
  {
    icon: ClipboardList,
    step: "02",
    title: "Personalized Plan",
    description:
      "No two patients are alike. Your treatment plan is built around your skin, goals, and comfort — never a one-size-fits-all package.",
  },
  {
    icon: Wand2,
    step: "03",
    title: "Treatment",
    description:
      "Modern, evidence-based techniques delivered with a gentle approach, in a calm and hygienic clinic environment.",
  },
  {
    icon: CalendarCheck,
    step: "04",
    title: "Ongoing Care",
    description:
      "Your care doesn't end when you leave the chair. We follow up, answer questions, and adjust your plan as needed.",
  },
];

export function Approach() {
  return (
    <section className="bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Our Approach
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            How we work with every patient
          </h2>
        </FadeIn>

        <StaggerGroup className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <StaggerItem key={step.step}>
              <div className="group h-full rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow duration-300 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-accent transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <step.icon className="size-5 text-accent-foreground" aria-hidden="true" />
                  </div>
                  <span className="font-heading text-2xl font-semibold text-primary/25">
                    {step.step}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}

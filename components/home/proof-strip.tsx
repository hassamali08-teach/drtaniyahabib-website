import { HeartHandshake, LayoutGrid, ShieldCheck, Sparkle } from "lucide-react";

import { allServices, serviceCategories } from "@/lib/data/services";
import { FadeIn } from "@/components/motion/fade-in";

const stats = [
  {
    icon: LayoutGrid,
    value: `${serviceCategories.length}`,
    label: "Specialties under one roof",
  },
  {
    icon: Sparkle,
    value: `${allServices.length}+`,
    label: "Treatments offered",
  },
  {
    icon: ShieldCheck,
    value: "Physician-led",
    label: "Every treatment plan reviewed by Dr. Taniya",
  },
  {
    icon: HeartHandshake,
    value: "Personalized",
    label: "Care built around your goals",
  },
];

export function ProofStrip() {
  return (
    <section className="border-y border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <FadeIn key={stat.label} delay={i * 0.06} className="flex flex-col items-center text-center sm:items-start sm:text-left">
              <stat.icon className="size-5 text-primary" aria-hidden="true" />
              <p className="mt-3 font-heading text-2xl font-semibold text-foreground sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

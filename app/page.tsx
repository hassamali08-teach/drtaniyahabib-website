import { Hero } from "@/components/home/hero";
import { MarqueeTicker } from "@/components/home/marquee-ticker";
import { ProofStrip } from "@/components/home/proof-strip";
import { ServicesOverview } from "@/components/home/services-overview";
import { WhyDoctor } from "@/components/home/why-doctor";
import { Testimonials } from "@/components/home/testimonials";
import { CtaBanner } from "@/components/home/cta-banner";

export default function Home() {
  return (
    <>
      <Hero />
      <MarqueeTicker />
      <ProofStrip />
      <ServicesOverview />
      <WhyDoctor />
      <Testimonials />
      <CtaBanner />
    </>
  );
}

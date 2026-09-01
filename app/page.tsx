import { Hero } from "@/components/home/hero";
import { MarqueeTicker } from "@/components/home/marquee-ticker";
import { ProofStrip } from "@/components/home/proof-strip";
import { ServicesOverview } from "@/components/home/services-overview";
import { WhyDoctor } from "@/components/home/why-doctor";
import { Testimonials } from "@/components/home/testimonials";
import { CtaBanner } from "@/components/home/cta-banner";
import { getServiceCategories } from "@/lib/db/queries";

export const revalidate = 60;

export default async function Home() {
  const serviceCategories = await getServiceCategories();
  const serviceCount = serviceCategories.reduce(
    (total, category) => total + category.services.length,
    0
  );

  return (
    <>
      <Hero />
      <MarqueeTicker />
      <ProofStrip
        categoryCount={serviceCategories.length}
        serviceCount={serviceCount}
      />
      <ServicesOverview serviceCategories={serviceCategories} />
      <WhyDoctor />
      <Testimonials />
      <CtaBanner />
    </>
  );
}

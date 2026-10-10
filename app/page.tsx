import { Hero } from "@/components/home/hero";
import { MarqueeTicker } from "@/components/home/marquee-ticker";
import { ProofStrip } from "@/components/home/proof-strip";
import { ServicesOverview } from "@/components/home/services-overview";
import { FacialProfiling } from "@/components/home/facial-profiling";
import { SignaturePackages } from "@/components/home/signature-packages";
import { IntroOffer } from "@/components/home/intro-offer";
import { ReviewsSection } from "@/components/home/reviews-section";
import { WhyDoctor } from "@/components/home/why-doctor";
import { CtaBanner } from "@/components/home/cta-banner";
import {
  getServiceCategories,
  getPackages,
  getActiveOffer,
  getShowPublicPrices,
  getPublishedReviews,
} from "@/lib/db/queries";

export const revalidate = 60;

export default async function Home() {
  const [serviceCategories, packages, offer, showPrices, reviewData] = await Promise.all([
    getServiceCategories(),
    getPackages(),
    getActiveOffer(),
    getShowPublicPrices(),
    getPublishedReviews(),
  ]);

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
      <FacialProfiling />
      <SignaturePackages packages={packages} showPrices={showPrices} />
      {offer && <IntroOffer headline={offer.headline} body={offer.body} />}
      <WhyDoctor />
      <ReviewsSection
        reviews={reviewData.reviews}
        seeAllUrl={reviewData.seeAllUrl}
        rating={reviewData.rating}
        reviewCount={reviewData.reviewCount}
        widget={reviewData.widget}
      />
      <CtaBanner />
    </>
  );
}

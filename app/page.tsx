import { Hero } from "@/components/home/hero";
import { MarqueeTicker } from "@/components/home/marquee-ticker";
import { ProofStrip } from "@/components/home/proof-strip";
import { ServicesOverview } from "@/components/home/services-overview";
import { SignatureTreatments } from "@/components/home/signature-treatments";
import { FacialProfiling } from "@/components/home/facial-profiling";
import { SignaturePackages } from "@/components/home/signature-packages";
import { IntroOffer } from "@/components/home/intro-offer";
import { ReviewsSection } from "@/components/home/reviews-section";
import { WhyDoctor } from "@/components/home/why-doctor";
import { ClinicGallery } from "@/components/home/clinic-gallery";
import { CtaBanner } from "@/components/home/cta-banner";
import {
  getServiceCategories,
  getPackages,
  getActiveOffer,
  getShowPublicPrices,
  getPublishedReviews,
} from "@/lib/db/queries";
import { homeGallery } from "@/lib/data/clinic-photos";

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
      <div id="signature-treatments" className="scroll-mt-20">
        <SignatureTreatments />
      </div>
      <ServicesOverview serviceCategories={serviceCategories} />
      <FacialProfiling />
      <SignaturePackages packages={packages} showPrices={showPrices} />
      {offer && <IntroOffer headline={offer.headline} body={offer.body} />}
      <WhyDoctor />
      <ClinicGallery
        photos={homeGallery}
        intro="A physician-led clinic in Islamabad, designed to feel more like a lounge than a waiting room."
      />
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

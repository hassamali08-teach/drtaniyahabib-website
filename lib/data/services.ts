export type Service = {
  name: string;
  slug: string;
  description: string;
};

export type ServiceCategory = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  services: Service[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function svc(name: string, description: string): Service {
  return { name, slug: slugify(name), description };
}

export const serviceCategories: ServiceCategory[] = [
  {
    name: "Face",
    slug: "face",
    tagline: "Restore clarity, contour, and confidence",
    description:
      "Physician-led facial treatments spanning skin resurfacing, anti-aging injectables, and non-surgical contouring — tailored to your skin and goals.",
    services: [
      svc(
        "Laser Hair Reduction",
        "Advanced laser technology for smooth, long-lasting facial hair reduction with minimal discomfort."
      ),
      svc(
        "Chemical Peel",
        "Exfoliating peel treatments that improve texture, tone, and clarity for brighter, smoother skin."
      ),
      svc(
        "HIFU",
        "High-Intensity Focused Ultrasound for non-surgical skin tightening and lifting that stimulates natural collagen."
      ),
      svc(
        "HydraFacial",
        "A multi-step hydradermabrasion facial that cleanses, extracts, and hydrates for an instant, visible glow."
      ),
      svc(
        "Botox",
        "Botulinum toxin injections to soften fine lines and wrinkles for a naturally refreshed appearance."
      ),
      svc(
        "Filler",
        "Dermal fillers to restore lost volume, enhance facial contours, and smooth deeper lines."
      ),
      svc(
        "PRP",
        "Platelet-Rich Plasma therapy using your own plasma to stimulate collagen and improve overall skin quality."
      ),
      svc(
        "RF + Microneedling",
        "Radiofrequency microneedling that combines controlled micro-injury with heat energy to tighten skin and refine scarring."
      ),
      svc(
        "Q-Switch",
        "Q-switched laser treatment for pigmentation, and skin brightening concerns."
      ),
      svc(
        "Eyebag Treatment",
        "Targeted treatment to reduce under-eye puffiness and dark circles for a rested, refreshed look."
      ),
      svc(
        "Eyelid Lifting",
        "Lifting treatment to rejuvenate tired-looking eyes and restore a naturally youthful eye contour."
      ),
      svc(
        "Melasma",
        "A structured treatment protocol to manage and visibly reduce melasma and stubborn facial pigmentation."
      ),
      svc(
        "Double Chin",
        "Non-surgical fat-reduction treatment to contour and define the jawline and chin area."
      ),
      svc(
        "Open Pores",
        "Targeted treatment to minimize the appearance of enlarged pores for smoother-looking skin."
      ),
      svc(
        "Acne Scars",
        "Combination therapies designed to improve the appearance of acne scarring and uneven texture."
      ),
      svc(
        "Milia Removal",
        "Safe, precise removal of milia for clearer, smoother skin."
      ),
      svc(
        "Face Rejuvenation",
        "A comprehensive rejuvenation program combining treatments to restore radiance, firmness, and youthful contours."
      ),
    ],
  },
  {
    name: "Body",
    slug: "body",
    tagline: "Contour, tighten, and renew",
    description:
      "Non-surgical body treatments for skin tightening, tone, and texture — designed around your goals with an emphasis on comfort and safety.",
    services: [
      svc(
        "Glutathione",
        "Physician-supervised glutathione therapy to brighten and even out skin tone."
      ),
      svc(
        "Tattoo Removal",
        "Laser tattoo removal that safely and gradually fades unwanted tattoos over a guided treatment course."
      ),
      svc(
        "Body Laser",
        "Full-body laser hair reduction for smooth, long-lasting results across all skin types."
      ),
      svc(
        "Body Tightening RF",
        "Radiofrequency body tightening to firm loose skin and improve overall body contour."
      ),
      svc(
        "Stretch Marks Removal",
        "Advanced treatments to visibly reduce the appearance of stretch marks over time."
      ),
      svc(
        "Body Rejuvenation",
        "A comprehensive body rejuvenation program combining skin tightening, tone, and texture improvement."
      ),
      svc(
        "Hyperhidrosis",
        "Treatment to manage excessive sweating for lasting comfort and confidence."
      ),
    ],
  },
  {
    name: "Dental",
    slug: "dental",
    tagline: "Complete, comfortable dental care",
    description:
      "General and cosmetic dentistry under one roof — from routine hygiene to implants, delivered with a gentle, modern approach.",
    services: [
      svc(
        "Scaling & Polishing",
        "Professional cleaning that removes plaque and tartar for healthier gums and a brighter smile."
      ),
      svc(
        "Teeth Whitening",
        "In-clinic whitening treatment for a noticeably brighter, more confident smile."
      ),
      svc(
        "Filling",
        "Tooth-colored fillings that restore decayed or damaged teeth comfortably and naturally."
      ),
      svc(
        "Extraction",
        "Safe, gentle tooth extraction performed with modern technique for minimal discomfort."
      ),
      svc(
        "Surgical Extraction",
        "Specialized surgical extraction for impacted or complex tooth cases."
      ),
      svc(
        "Crown PFM",
        "Porcelain-fused-to-metal crowns offering durable, natural-looking tooth restoration."
      ),
      svc(
        "Crown Zirconia",
        "Premium zirconia crowns offering superior strength and a lifelike finish."
      ),
      svc(
        "RCT",
        "Root canal treatment to relieve pain and save a damaged or infected tooth."
      ),
      svc(
        "Braces",
        "Orthodontic braces to gradually and effectively straighten teeth and correct bite alignment."
      ),
      svc(
        "Dental Implants",
        "Long-term implant solutions that replace missing teeth with a natural look and feel."
      ),
    ],
  },
  {
    name: "Hair",
    slug: "hair",
    tagline: "Strengthen and restore, naturally",
    description:
      "Regenerative hair treatments that work with your body's own biology to support healthier, fuller-looking hair.",
    services: [
      svc(
        "PRP",
        "Platelet-Rich Plasma therapy to stimulate hair follicles and support natural hair growth."
      ),
      svc(
        "RF + PRP",
        "Combined radiofrequency and PRP therapy for enhanced scalp stimulation and hair restoration."
      ),
      svc(
        "Exosomes",
        "Advanced exosome therapy to support scalp health and strengthen hair growth."
      ),
    ],
  },
  {
    name: "Skin",
    slug: "skin",
    tagline: "Medically guided wellness and body composition",
    description:
      "Physician-supervised weight management and body composition programs, paired with nutrition guidance tailored to your goals.",
    services: [
      svc(
        "Fat Loss",
        "Personalized, non-surgical fat loss programs designed around your goals and body type."
      ),
      svc(
        "Fat Dissolving Injections",
        "Injectable lipolysis treatment to target and reduce stubborn, localized fat pockets."
      ),
      svc(
        "Diet Plan",
        "Customized nutrition and diet plans developed to support your treatment goals and overall wellness."
      ),
      svc(
        "Mounjaro Injections",
        "Physician-supervised Mounjaro (tirzepatide) therapy for medically guided weight management."
      ),
    ],
  },
];

export const allServices: (Service & { category: string; categorySlug: string })[] =
  serviceCategories.flatMap((category) =>
    category.services.map((service) => ({
      ...service,
      category: category.name,
      categorySlug: category.slug,
    }))
  );

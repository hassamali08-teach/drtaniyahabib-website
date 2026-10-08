/**
 * The practice's real service menu, transcribed from the printed card.
 *
 * Structure follows what the practice asked for: area as the top-level
 * category (how a patient browses), modality as the group inside it (how the
 * printed menu reads). Their own F / S / B / Lips marks on the pages decided
 * which area each item belongs to.
 *
 * Prices are whole PKR. `null` means quoted on request.
 *
 * Items flagged FLAGGED_* below are readings that still need the practice to
 * confirm — see the build brief. They are seeded with the best reading so the
 * catalogue is complete and usable; correcting one is a data edit, not a
 * rebuild.
 */

export type CatalogueService = {
  name: string;
  slug: string;
  description: string;
  price: number | null;
  priceNote?: string;
  group?: string;
  /** Needs confirmation from the practice before it's treated as final. */
  unconfirmed?: string;
};

export type CatalogueCategory = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  /** Group headings in menu order, with the printed sub-taglines. */
  groups?: { name: string; tagline: string }[];
  services: CatalogueService[];
};

export const catalogue: CatalogueCategory[] = [
  {
    name: "Face",
    slug: "face",
    tagline: "Refine · Balance · Restore",
    description:
      "Injectables, muscle-relaxing treatments and tightening, planned around the proportions of the whole face rather than one feature at a time.",
    groups: [
      { name: "Injectables & Fillers", tagline: "Volume · Contour · Hydration" },
      { name: "Botox & Tox", tagline: "Smooth · Refine · Prevent" },
      { name: "Tighten & Lift", tagline: "Tighten · Lift · Regenerate" },
    ],
    services: [
      { name: "Cheek Fillers", slug: "cheek-fillers", price: 45000, group: "Injectables & Fillers", description: "Restores mid-face volume and definition." },
      { name: "Under-eye Fillers", slug: "under-eye-fillers", price: 45000, group: "Injectables & Fillers", description: "Softens hollowing and shadowing beneath the eyes." },
      { name: "Chin Fillers", slug: "chin-fillers", price: 45000, group: "Injectables & Fillers", description: "Balances the chin against the profile." },
      { name: "Jaw Fillers", slug: "jaw-fillers", price: 45000, group: "Injectables & Fillers", description: "Defines the jawline and sharpens the lower face." },
      { name: "Profhilo", slug: "profhilo", price: 50000, group: "Injectables & Fillers", description: "Injectable skin hydration that improves quality and firmness." },
      { name: "Laugh Lines", slug: "laugh-lines", price: 50000, group: "Injectables & Fillers", description: "Softens the folds running from nose to mouth." },
      { name: "Liquid Rhinoplasty", slug: "liquid-rhinoplasty", price: 50000, group: "Injectables & Fillers", description: "Reshapes the nose with filler, without surgery." },

      { name: "Baby Botox", slug: "baby-botox", price: 35000, priceNote: "preventive", group: "Botox & Tox", description: "Light dosing that prevents lines from setting in." },
      { name: "Crow's Feet", slug: "crows-feet", price: 25000, group: "Botox & Tox", description: "Smooths the fine lines at the outer corners of the eyes." },
      { name: "Frown Lines", slug: "frown-lines", price: 15000, group: "Botox & Tox", description: "Relaxes the vertical lines between the brows." },
      { name: "Forehead Wrinkles", slug: "forehead-wrinkles", price: 35000, group: "Botox & Tox", description: "Softens horizontal forehead lines." },
      { name: "Masseter Botox", slug: "masseter-botox", price: 25000, group: "Botox & Tox", description: "Slims the jaw and eases clenching and grinding." },
      { name: "Brow Lift", slug: "brow-lift", price: 15000, group: "Botox & Tox", description: "Lifts and opens the brow without surgery." },
      { name: "Lower Face Botox", slug: "lower-face-botox", price: 35000, group: "Botox & Tox", description: "Refines the lower face and softens downward pull." },

      { name: "Threads", slug: "threads", price: 70000, group: "Tighten & Lift", description: "Lifts and repositions tissue using dissolvable threads." },
      { name: "Full Face HIFU", slug: "full-face-hifu", price: 75000, group: "Tighten & Lift", description: "Focused ultrasound tightening across the whole face.", unconfirmed: "Price read from an offset column on the menu." },
      { name: "Jawline HIFU", slug: "jawline-hifu", price: 35000, group: "Tighten & Lift", description: "Focused ultrasound tightening along the jawline.", unconfirmed: "Price read from an offset column on the menu." },
      { name: "Virtue RF Microneedling Face", slug: "virtue-rf-microneedling-face", price: 70000, group: "Tighten & Lift", description: "Radiofrequency microneedling for firmness and texture.", unconfirmed: "Price read from an offset column on the menu." },
      { name: "RF Face with Exosomes", slug: "rf-face-with-exosomes", price: 100000, group: "Tighten & Lift", description: "Radiofrequency microneedling paired with exosome therapy.", unconfirmed: "Price read from an offset column on the menu." },
    ],
  },

  {
    name: "Skin",
    slug: "skin",
    tagline: "Glow · Clarify · Renew",
    description:
      "Facials, peels and regenerative treatments chosen for your skin type rather than a fixed menu.",
    groups: [{ name: "Skin & Facial", tagline: "Glow · Clarify · Renew" }],
    services: [
      { name: "Signature Hydrafacial", slug: "signature-hydrafacial", price: 15000, group: "Skin & Facial", description: "Cleansing, exfoliation and hydration in one session." },
      { name: "Advanced Hydrafacial", slug: "advanced-hydrafacial", price: 20000, group: "Skin & Facial", description: "A deeper hydrafacial with targeted boosters." },
      { name: "Hydrafacial + Microdermabrasion", slug: "hydrafacial-microdermabrasion", price: 20000, group: "Skin & Facial", description: "Hydrafacial combined with mechanical resurfacing." },
      { name: "Hydrafacial + Glow Peel", slug: "hydrafacial-glow-peel", price: 35000, group: "Skin & Facial", description: "Hydrafacial finished with a brightening peel." },
      { name: "Chemical Peels", slug: "chemical-peels", price: 10000, group: "Skin & Facial", description: "Resurfacing peels for tone, texture and congestion." },
      { name: "Yellow Peel", slug: "yellow-peel", price: 20000, group: "Skin & Facial", description: "A retinol-based peel for pigmentation and dullness." },
      { name: "Pink Peel", slug: "pink-peel", price: 10000, group: "Skin & Facial", description: "A gentle brightening peel." },
      { name: "Face PRP + Microneedling", slug: "face-prp-microneedling", price: 25000, group: "Skin & Facial", description: "Microneedling with your own platelet-rich plasma.", unconfirmed: "Practice marked this 'F or S' — placed under Skin pending their decision." },
      { name: "Mesotherapy", slug: "mesotherapy", price: 20000, group: "Skin & Facial", description: "Micro-injections of vitamins and actives into the skin." },
      { name: "Microneedling + Mesotherapy", slug: "microneedling-mesotherapy", price: 25000, group: "Skin & Facial", description: "Microneedling paired with a mesotherapy cocktail." },
    ],
  },

  {
    name: "Lips",
    slug: "lips",
    tagline: "Shape · Volume · Definition",
    description:
      "Lip treatments grouped together, from subtle definition to colour correction.",
    services: [
      { name: "Lip Fillers", slug: "lip-fillers", price: 45000, description: "Adds volume and shape in proportion to the rest of the face." },
      { name: "Lip Flip Botox", slug: "lip-flip-botox", price: 20000, description: "Rolls the upper lip outward for a fuller edge, without filler." },
      { name: "Lip Neutralisation", slug: "lip-neutralisation", price: 25000, description: "Evens out lip pigmentation for a uniform tone.", unconfirmed: "Menu lists 25,000 and 35,000 in two places — seeded with 25,000." },
      { name: "Lip Blush", slug: "lip-blush", price: 45000, description: "Semi-permanent tint that enhances natural lip colour." },
      { name: "Lip Line Definition", slug: "lip-line-definition", price: 30000, description: "Defines the lip border for a crisper outline." },
    ],
  },

  {
    name: "Body & Wellness",
    slug: "body",
    tagline: "Slim · Glow · Revive",
    description:
      "Body contouring, intravenous therapies and wellness treatments.",
    services: [
      { name: "Fat Dissolving Injections", slug: "fat-dissolving-injections", price: 25000, description: "Targets small, stubborn pockets of fat." },
      { name: "Mounjaro / Ozempic", slug: "mounjaro-ozempic", price: null, description: "Medically supervised weight management. Priced on request." },
      { name: "Slimming Drips", slug: "slimming-drips", price: 25000, description: "Intravenous support alongside a weight management plan." },
      { name: "Brightening Drips", slug: "brightening-drips", price: 20000, description: "Intravenous antioxidants for overall skin brightness." },
      { name: "IV Glow Drips", slug: "iv-glow-drips", price: 15000, description: "A hydration and vitamin drip for a visible glow." },
      { name: "Keloid Removal", slug: "keloid-removal", price: 15000, description: "Treatment to flatten and soften raised scarring." },
      { name: "Body Sculpt", slug: "body-sculpt", price: 70000, description: "Non-surgical contouring for targeted areas." },
      { name: "Shoulder Botox", slug: "shoulder-botox", price: 25000, description: "Relaxes the trapezius to ease tension and lengthen the neckline.", unconfirmed: "Circled on the menu under Botox — moved to Body pending the practice's decision." },
    ],
  },

  {
    name: "Brows & Lashes",
    slug: "brows-lashes",
    tagline: "Shape · Define",
    description: "Brow and lash shaping treatments.",
    services: [
      { name: "Brow Lamination", slug: "brow-lamination", price: 10000, description: "Sets the brow hairs into a fuller, brushed-up shape." },
      { name: "Brow Tinting", slug: "brow-tinting", price: 2000, description: "Tints the brows for depth and definition." },
      { name: "Lash Lifting", slug: "lash-lifting", price: 10000, description: "Curls and lifts natural lashes from the root." },
    ],
  },

  {
    name: "Dental",
    slug: "dental",
    tagline: "Precision Cosmetic Dentistry",
    description:
      "Cosmetic and restorative dentistry, designed in relation to the face rather than the teeth alone.",
    services: [
      { name: "Teeth Whitening", slug: "teeth-whitening", price: 35000, description: "In-clinic whitening for a brighter, even shade." },
      { name: "Scaling with Polishing", slug: "scaling-with-polishing", price: 12000, description: "Removes build-up and polishes the tooth surface." },
      { name: "Composite Filling", slug: "composite-filling", price: 8000, description: "Tooth-coloured filling that blends with the natural tooth." },
      { name: "GIC Filling", slug: "gic-filling", price: 6000, description: "A glass ionomer filling that bonds to the tooth and releases fluoride — often chosen for comfort and for areas near the gum line." },
      { name: "Root Canal Treatment", slug: "root-canal-treatment", price: 15000, description: "Treats infection inside the tooth and saves the natural tooth." },
      { name: "Extraction", slug: "extraction", price: 10000, description: "Routine removal of a tooth." },
      { name: "Surgical Extraction", slug: "surgical-extraction", price: 15000, description: "Removal of a tooth that needs a surgical approach." },
      { name: "Zirconia", slug: "zirconia", price: 35000, description: "A strong, natural-looking ceramic crown." },
      { name: "Crown PFM", slug: "crown-pfm", price: 25000, description: "A porcelain-fused-to-metal crown." },
      { name: "Implants", slug: "implants", price: 120000, description: "A titanium root and crown replacing a missing tooth." },
      { name: "Hollywood Smile", slug: "hollywood-smile", price: 25000, priceNote: "per tooth", description: "A full smile design, planned tooth by tooth against the face." },
      { name: "Aligners", slug: "aligners", price: 250000, description: "Clear removable aligners that straighten teeth discreetly." },
      { name: "Braces", slug: "braces", price: 200000, description: "Fixed orthodontic treatment to correct alignment and bite." },
    ],
  },

  {
    name: "Hair Restoration",
    slug: "hair",
    tagline: "Repair · Strengthen · Regrow",
    description: "Treatments for thinning hair and scalp health.",
    services: [
      { name: "Hair Exosomes", slug: "hair-exosomes", price: 70000, description: "Exosome therapy to stimulate follicles and thicken growth." },
      { name: "Hair PRP", slug: "hair-prp", price: 20000, description: "Platelet-rich plasma injected into the scalp to support regrowth." },
      { name: "Hair Microneedling", slug: "hair-microneedling", price: 15000, description: "Micro-injury that stimulates circulation and follicle activity." },
      { name: "Hair Mesotherapy", slug: "hair-mesotherapy", price: 15000, description: "Nutrient micro-injections into the scalp." },
      { name: "Hair RF Microneedling", slug: "hair-rf-microneedling", price: 70000, description: "Radiofrequency microneedling for scalp and follicle health." },
    ],
  },
];

export type CataloguePackage = {
  kind: "SIGNATURE" | "LASER";
  name: string;
  slug: string;
  kicker?: string;
  description?: string;
  price: number | null;
  items: string[];
};

export const packages: CataloguePackage[] = [
  {
    kind: "SIGNATURE",
    name: "Bride-to-Be",
    slug: "bride-to-be",
    kicker: "The Wedding Edit",
    description: "A complete pre-wedding plan across skin, smile and glow.",
    price: 60000,
    items: ["Advanced Hydrafacial", "Glow Peel", "Teeth Whitening", "Glow Drip"],
  },
  {
    kind: "SIGNATURE",
    name: "Get the Glow",
    slug: "get-the-glow",
    kicker: "The Signature Reset",
    description: "A reset for skin and smile in a single visit.",
    price: 50000,
    items: ["BB Glow", "Scaling & Polishing", "Signature Hydrafacial", "Vitamin C Drip"],
  },
  {
    kind: "SIGNATURE",
    name: "Fab at 50",
    slug: "fab-at-50",
    kicker: "The Ageless Ritual",
    description: "Tightening, refinement and wellness for mature skin.",
    price: 150000,
    items: ["HIFU", "Forehead Botox", "Threads", "Immunity Booster Drip"],
  },
  {
    kind: "LASER",
    name: "Package One",
    slug: "laser-package-one",
    kicker: "Smooth & Refined",
    price: 20000,
    items: ["Face & Neck", "Full Arms", "Full Legs", "Pico Laser"],
  },
  {
    kind: "LASER",
    name: "Package Two",
    slug: "laser-package-two",
    kicker: "Smooth & Refined",
    price: 15000,
    items: ["Face & Neck", "Underarms", "Bikini Area", "Pico Laser"],
  },
];

export const introductoryOffer = {
  headline: "25% off",
  body:
    "Introductory discount on consultations with Dr. Taniya Habib. For new visitors and all certificate card holders — a warm welcome to the practice.",
};

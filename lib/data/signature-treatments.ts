import {
  clinicDental,
  treatmentInjectable,
  treatmentRoom,
} from "@/lib/data/clinic-photos";

/**
 * The four signature treatments the practice asked to feature on the home
 * page, each with its own detail page at /treatments/[slug].
 *
 * Names, subtitles and card lines are the practice's own wording. "What it
 * includes" lists only treatments that are on the clinic's menu
 * (lib/data/catalogue.ts); no results or outcomes are promised beyond the
 * practice's own descriptions.
 */

export type SignatureTreatment = {
  slug: string;
  /** The service category this treatment belongs to, for cross-linking. */
  categorySlug: string;
  /** Small label above the name, e.g. "Facial aesthetics". */
  category: string;
  name: string;
  subtitle: string;
  /** The one-line card description. */
  summary: string;
  image: { src: string; alt: string };
  intro: string[];
  includes: { name: string; detail: string }[];
  idealFor: string[];
  /** Pre-selects a menu service on the booking form, when one fits. */
  bookingService?: string;
};

/** The same four steps apply to every signature treatment. */
export const SIGNATURE_STEPS = [
  {
    title: "Consultation",
    detail:
      "You meet Dr. Taniya, talk through what you'd like to change, and she assesses your face, skin, smile or scalp as a whole.",
  },
  {
    title: "Your plan",
    detail:
      "She recommends which treatments suit you, how many sessions are needed and what it will cost — before anything begins.",
  },
  {
    title: "Treatment",
    detail:
      "Treatments are carried out at the clinic, in considered steps rather than all at once.",
  },
  {
    title: "Review",
    detail:
      "A follow-up visit to check how you're healing and whether any refinement is needed.",
  },
];

export const signatureTreatments: SignatureTreatment[] = [
  {
    slug: "the-profile-edit",
    categorySlug: "face",
    category: "Facial aesthetics",
    name: "The Profile Edit",
    subtitle: "Facial Profiling by Dr. Taniya Habib",
    summary:
      "Refine your profile. Restore facial balance. Achieve a naturally sculpted, soft snatched look.",
    image: {
      src: treatmentInjectable.src,
      alt: "Dr. Taniya Habib performing a facial profiling treatment",
    },
    intro: [
      "Facial profiling is the treatment Dr. Taniya is best known for. Rather than treating one feature in isolation, she looks at the face as a whole — its proportions, symmetry and character — and works out what can be refined to bring it into balance.",
      "Enhancements are carefully placed and built up in small steps, so the change reads as harmony rather than work: you look fresher and more defined, and still recognisably yourself.",
    ],
    includes: [
      { name: "Chin fillers", detail: "Balances the chin against the rest of the profile." },
      { name: "Jaw fillers", detail: "Defines the jawline and sharpens the lower face." },
      { name: "Cheek fillers", detail: "Restores mid-face volume and definition." },
      { name: "Liquid rhinoplasty", detail: "Reshapes the nose with filler, without surgery." },
      { name: "Under-eye fillers", detail: "Softens hollowing and shadowing beneath the eyes." },
      { name: "Masseter & lower face botox", detail: "Slims the jaw and refines the lower face." },
    ],
    idealFor: [
      "A soft or receding chin",
      "A jawline you'd like more defined",
      "Flat or hollow cheeks",
      "A nose bump or uneven profile",
      "Anyone who wants definition without an obvious 'done' look",
    ],
  },
  {
    slug: "the-glass-skin-reset",
    categorySlug: "skin",
    category: "Skin rejuvenation",
    name: "The Glass Skin Reset",
    subtitle: "Advanced Skin Rejuvenation",
    summary:
      "Restore radiance, refine texture and reveal your healthiest, luminous skin.",
    image: {
      src: treatmentRoom.src,
      alt: "Dr. Taniya Habib performing a skin treatment in the clinic",
    },
    intro: [
      "A skin programme built around what your skin actually needs, rather than a single facial. Dr. Taniya combines cleansing and hydration, resurfacing and regenerative treatments in the order that suits your skin type.",
      "The aim is clear, even, well-hydrated skin with a natural glow — the kind that looks good without make-up.",
    ],
    includes: [
      { name: "Hydrafacial", detail: "Cleansing, exfoliation and hydration, with boosters in the advanced version." },
      { name: "Glow, yellow and pink peels", detail: "Resurfacing peels for tone, pigmentation and dullness." },
      { name: "Microneedling with mesotherapy", detail: "Stimulates the skin while delivering vitamins and actives." },
      { name: "Face PRP with microneedling", detail: "Microneedling with your own platelet-rich plasma." },
      { name: "Profhilo", detail: "Injectable skin hydration that improves quality and firmness." },
      { name: "RF microneedling with exosomes", detail: "Radiofrequency microneedling paired with exosome therapy." },
    ],
    idealFor: [
      "Dull or tired-looking skin",
      "Uneven tone and pigmentation",
      "Rough texture and enlarged pores",
      "Dehydrated skin",
      "Preparing for a wedding or event",
    ],
  },
  {
    slug: "the-smile-transformation",
    categorySlug: "dental",
    category: "Cosmetic dentistry",
    name: "The Smile Transformation",
    subtitle: "Personalised Smile Design",
    summary:
      "From veneers to implants, transform your smile with precision, proportion and artistry.",
    image: {
      src: clinicDental.src,
      alt: "Dr. Taniya Habib in the clinic's dental suite",
    },
    intro: [
      "A smile is never designed in isolation. Dr. Taniya plans it in relation to your face, features and proportions, so the result suits you rather than following a template.",
      "Every detail — shade, shape, length and alignment — is considered so the finished smile feels effortless rather than artificial.",
    ],
    includes: [
      { name: "Hollywood smile", detail: "A full smile design, planned tooth by tooth." },
      { name: "Zirconia crowns", detail: "Strong, natural-looking ceramic crowns." },
      { name: "Dental implants", detail: "A titanium root and crown replacing a missing tooth." },
      { name: "Teeth whitening", detail: "In-clinic whitening for a brighter, even shade." },
      { name: "Clear aligners", detail: "Removable aligners that straighten teeth discreetly." },
    ],
    idealFor: [
      "Discoloured, chipped or worn teeth",
      "Gaps or uneven tooth shapes",
      "Missing teeth",
      "Crooked or crowded teeth",
    ],
    bookingService: "hollywood-smile",
  },
  {
    slug: "the-hair-regrowth-protocol",
    categorySlug: "hair",
    category: "Hair restoration",
    name: "The Hair Regrowth Protocol",
    subtitle: "Hair Loss & Regrowth Treatments",
    summary:
      "Target hair thinning and hair loss, strengthen follicles and support healthier, fuller hair growth.",
    image: {
      src: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200&q=80&auto=format&fit=crop",
      alt: "Healthy, flowing hair",
    },
    intro: [
      "A course of scalp treatments that work on the follicles themselves, combined according to the cause and stage of your hair loss.",
      "Dr. Taniya starts by looking at the pattern of thinning and your history, then sets out a protocol of sessions spaced to give the follicles time to respond.",
    ],
    includes: [
      { name: "Hair PRP", detail: "Platelet-rich plasma injected into the scalp to support regrowth." },
      { name: "Hair exosomes", detail: "Exosome therapy to stimulate follicles and thicken growth." },
      { name: "Hair microneedling", detail: "Stimulates circulation and follicle activity." },
      { name: "Hair mesotherapy", detail: "Nutrient micro-injections into the scalp." },
      { name: "Hair RF microneedling", detail: "Radiofrequency microneedling for the scalp and follicles." },
    ],
    idealFor: [
      "Thinning at the crown or parting",
      "Increased shedding",
      "Early hair loss or a receding hairline",
      "Hair that has lost density or strength",
    ],
    bookingService: "hair-prp",
  },
];

export function getSignatureTreatmentForCategory(categorySlug: string) {
  return signatureTreatments.find((t) => t.categorySlug === categorySlug) ?? null;
}

export function getSignatureTreatment(slug: string) {
  return signatureTreatments.find((t) => t.slug === slug) ?? null;
}

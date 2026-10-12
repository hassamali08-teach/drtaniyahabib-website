import { doctorPortraitClose, type ClinicPhoto } from "@/lib/data/clinic-photos";

export type Doctor = {
  slug: string;
  name: string;
  title: string;
  specialties: string[];
  bio: string[];
  signature?: { term: string; detail: string }[];
  closing?: string;
};

/**
 * Biography text supplied by the practice in her own words — no invented
 * degrees, institutions, or years-of-experience claims have been added.
 *
 * Spelling note: the practice's own draft wrote "Tanya", while the printed
 * menu, the domain and the rest of the site use "Taniya". Kept as Taniya for
 * consistency; a single edit here changes it everywhere if they prefer the
 * other spelling.
 */
/** Portrait for each profile, keyed by slug. */
export const doctorPhotos: Record<string, ClinicPhoto> = {
  "taniya-habib": doctorPortraitClose,
};

export const doctors: Doctor[] = [
  {
    slug: "taniya-habib",
    name: "Dr. Taniya Habib",
    title: "Cosmetic Dentist · Aesthetic Practitioner · Founder",
    specialties: ["Aesthetic Medicine", "Cosmetic Dentistry", "Facial Profiling"],
    bio: [
      "Dr. Taniya Habib brings together clinical expertise, an artistic vision and a naturally refined aesthetic eye to create results that are elegant, balanced and distinctly individual.",
      "For Dr. Taniya, aesthetics has never been about simply adding more. It is about understanding the face as a whole — its proportions, symmetry, features and character — and knowing precisely what can be refined to create greater harmony.",
      "When she looks at a face, she doesn't simply see where filler, contouring or another treatment could be placed. She sees the relationship between every feature. Her approach is therefore one of refinement rather than transformation: subtle, considered enhancements that allow a person's natural beauty to remain recognisably their own.",
      "This philosophy is at the heart of her signature approach to facial profiling, one of her most sought-after aesthetic treatments. Through carefully placed, incremental enhancements, Dr. Taniya creates balance and definition in a way that can transform the overall appearance without looking as though anything has been done.",
      "The goal is the kind of result that makes people notice that you look better, fresher and more harmonious — without being able to pinpoint why.",
      "Her philosophy extends naturally into cosmetic dentistry. A smile is never considered in isolation; it is designed in relation to the face, features, proportions and personality of the individual. Every detail is considered to create a result that feels effortless rather than artificial.",
      "With a creative mind and a deep appreciation for beauty, detail and design, Dr. Taniya has developed an aesthetic signature that is precise, feminine, sophisticated and understated.",
    ],
    signature: [
      { term: "Precision", detail: "in technique" },
      { term: "Harmony", detail: "in proportion" },
      { term: "Artistry", detail: "in the details" },
      { term: "Refinement", detail: "in the result" },
    ],
    closing:
      "She believes that true aesthetic work should not make you look like someone else. It should make you look like the most refined version of yourself.",
  },
];

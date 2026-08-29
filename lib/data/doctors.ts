export type Doctor = {
  slug: string;
  name: string;
  title: string;
  specialties: string[];
  bio: string[];
};

/**
 * Structured as a list so additional doctors/staff can be added later —
 * currently populated with Dr. Taniya only. Bio is intentionally
 * qualitative: no invented degrees, institutions, or years-of-experience
 * claims. Replace with her real credential details when provided.
 */
export const doctors: Doctor[] = [
  {
    slug: "taniya-habib",
    name: "Dr. Taniya Habib",
    title: "Founder & Lead Physician",
    specialties: ["Aesthetic Medicine", "Dental Care"],
    bio: [
      "Dr. Taniya Habib leads the clinic with a simple philosophy: every patient deserves an honest conversation and a treatment plan built around their actual goals — not a one-size-fits-all package.",
      "She combines dental and aesthetic expertise to offer care that spans face, body, dental, hair, and skin, all under one roof, delivered with modern, evidence-based techniques and a gentle, attentive approach.",
    ],
  },
];

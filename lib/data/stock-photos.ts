/**
 * Category card imagery. Face and Dental now use the practice's own photos
 * (see clinic-photos.ts). The rest are still PLACEHOLDER STOCK PHOTOGRAPHY
 * from Unsplash (free-to-use licence) — generic images that do NOT depict
 * the clinic, its staff or patients — until the practice sends treatment
 * photos for those categories.
 */

import { clinicDental, doctorConsultation } from "@/lib/data/clinic-photos";

type StockPhoto = {
  url: string;
  alt: string;
  credit: string;
};

function unsplash(id: string, params = "w=1200&q=80&auto=format&fit=crop") {
  return `https://images.unsplash.com/photo-${id}?${params}`;
}

export const heroPhoto: StockPhoto = {
  url: unsplash("1522337360788-8b13dee7a37e"),
  alt: "Person with healthy, flowing hair — stock photo, placeholder imagery",
  credit: "Unsplash",
};

/** Wide, full-bleed backdrop for the hero section. */
export const heroBackdrop: StockPhoto = {
  url: unsplash("1600334089648-b0d9d3028eb2", "w=2000&q=75&auto=format&fit=crop"),
  alt: "Calming spa treatment ambience — stock photo, placeholder imagery",
  credit: "Unsplash",
};

export const categoryPhotos: Record<string, StockPhoto> = {
  face: {
    url: doctorConsultation.src,
    alt: doctorConsultation.alt,
    credit: "Clinic photography",
  },
  body: {
    url: unsplash("1600334129128-685c5582fd35"),
    alt: "Hot stone body treatment — stock photo, placeholder imagery",
    credit: "Unsplash",
  },
  dental: {
    url: clinicDental.src,
    alt: clinicDental.alt,
    credit: "Clinic photography",
  },
  hair: {
    url: unsplash("1595476108010-b4d1f102b1b1"),
    alt: "Hair treatment being performed at a salon basin — stock photo, placeholder imagery",
    credit: "Unsplash",
  },
  skin: {
    url: unsplash("1616394584738-fc6e612e71b9"),
    alt: "Facial skincare mask treatment — stock photo, placeholder imagery",
    credit: "Unsplash",
  },
  lips: {
    url: unsplash("1583001809873-a128495da465"),
    alt: "Close-up of lips during a cosmetic treatment — stock photo, placeholder imagery",
    credit: "Unsplash",
  },
  "brows-lashes": {
    url: unsplash("1512496015851-a90fb38ba796"),
    alt: "Brow shaping treatment in progress — stock photo, placeholder imagery",
    credit: "Unsplash",
  },
};

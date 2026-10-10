/**
 * PLACEHOLDER STOCK PHOTOGRAPHY — sourced from Unsplash (free-to-use license,
 * no attribution required, but photographer credited below for reference).
 * These are generic stock images used to preview layout/tone only — they do
 * NOT depict Dr. Taniya Habib, her real clinic, staff, or actual patients.
 * Replace with real clinic photography before launch.
 */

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
    url: unsplash("1512290923902-8a9f81dc236c"),
    alt: "Facial aesthetic treatment being performed — stock photo, placeholder imagery",
    credit: "Unsplash",
  },
  body: {
    url: unsplash("1600334129128-685c5582fd35"),
    alt: "Hot stone body treatment — stock photo, placeholder imagery",
    credit: "Unsplash",
  },
  dental: {
    url: unsplash("1629909613654-28e377c37b09"),
    alt: "Modern dental treatment room — stock photo, placeholder imagery",
    credit: "Unsplash",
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

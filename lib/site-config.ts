export const siteConfig = {
  name: "Dr. Taniya Habib Clinic",
  shortName: "Dr. Taniya Habib",
  tagline: "Changing lives. Improving looks.",
  description:
    "Premium, physician-led aesthetic and dental care in Pakistan — face, skin, lips, body, dental, and hair treatments delivered with precision and care.",
  phone: "+92 304 8352221",
  phoneHref: "tel:+923048352221",
  whatsappHref: "https://wa.me/923048352221",
  email: "info@drtaniyahabib.com",
  address: "Pakistan",
  social: {
    instagram: "https://www.instagram.com/drtaniyahabib/",
    // PLACEHOLDER — Facebook/TikTok URLs not yet confirmed. Do not guess;
    // swap these for the clinic's actual links before launch.
    facebook: "#",
    tiktok: "#",
  },
} as const;

export const mainNav = [
  { title: "Home", href: "/" },
  { title: "Services", href: "/services" },
  { title: "About Us", href: "/about" },
  { title: "Our Doctors", href: "/doctors" },
] as const;

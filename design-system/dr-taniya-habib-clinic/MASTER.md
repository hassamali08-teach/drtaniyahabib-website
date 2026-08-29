# Dr. Taniya Habib Clinic — Design System (MASTER)

Source of truth for all pages. Read this before building any new page; check
`pages/<page-name>.md` in this folder for page-specific overrides first.

**Revision history:**
1. Initial version generated with `ui-ux-pro-max` (teal/gold, Figtree)
   and approved by the client on 2026-08-29.
2. **2026-08-30: replaced with Dr. Taniya's real Instagram brand**
   (`instagram.com/drtaniyahabib`) — cream / peach-apricot / olive-sage /
   charcoal palette, Playfair Display serif headings, a "TH" monogram —
   after the client pointed out the invented teal/gold system wasn't
   right and asked us to match her actual, already-live brand identity.
   Implemented in `app/globals.css` (CSS variable tokens), `app/layout.tsx`
   (fonts), and `components/logo-mark.tsx` (monogram).

## Style Direction

Editorial and elegant — warm cream backgrounds, an olive-sage primary,
peach/apricot accents, serif display headings. Generous whitespace, soft
rounded corners (12px radius base), restrained shadows. Premium
medical/aesthetic clinic feel, matching the clinic's real social brand
rather than a generic invented one.

## Color Tokens

Implemented as CSS variables in `app/globals.css` (`:root` / `.dark`),
consumed via Tailwind `@theme inline` mapping — use semantic Tailwind
classes (`bg-primary`, `text-muted-foreground`, etc.), never raw hex.
Values are `oklch()`; hex below is approximate for quick reference.

| Token | Light (approx. hex) | Use |
|---|---|---|
| `--primary` | `#6B7A4A` (olive-sage) | Buttons, links, nav accents, icons — matches her "LIMITED TIME" tag color |
| `--gold` (custom) | `#E0A968` (peach/apricot) | CTA highlights, badges, second headline word — matches her post accent blocks |
| `--background` | `#F7EFE3` (warm cream) | Page background |
| `--foreground` | `#3A322A` (warm charcoal) | Body text |
| `--card` | near-white cream | Cards/surfaces |
| `--secondary` / `--accent` | soft peach tint | Alternating section backgrounds, hover states |
| `--border` / `--input` | warm tan | Dividers, input borders |
| `--destructive` | `#DC2626` | Form errors |

Dark mode variants are defined (warm charcoal bg, lighter olive/peach) but
the site is designed light-first — dark mode is a supported fallback.

## Typography

- Heading font: **Playfair Display** (`--font-heading`, weights 500–700,
  italic available) — elegant serif matching the headline style seen on
  her real Instagram graphics (e.g. "AUGUST offers").
- Body font: **Noto Sans** (`--font-body`, weights 300–700) — kept for
  accessibility and multilingual glyph support; pairs cleanly with a
  serif display face.
- Base 16px, line-height 1.5–1.75, type scale 12/14/16/18/24/32/48px+
  (hero headline scales up to 7xl on desktop for a bolder, editorial feel).
- `h1`–`h6` get `font-heading` automatically via `app/globals.css` base layer.

## Logo

- `components/logo-mark.tsx` — an original "TH" monogram (circular badge,
  serif type) in the spirit of her real Instagram logo (a geometric TH
  mark over a "TANIYA HABIB" wordmark). **This is a re-creation, not an
  extraction of the real file** — her Instagram only exposes the mark
  embedded in compressed JPEG posts, not a clean vector asset. Swap
  `LogoMark` for her real logo file (SVG/PNG) as soon as she provides one.

## Spacing / Shape

- 4/8px spacing rhythm.
- Containers: `max-w-7xl` with `px-4 sm:px-6 lg:px-8`.
- Border radius: `--radius: 0.75rem` (12px) base; shadcn `radius-sm/md/lg/xl`
  scale derives from this.
- Section vertical rhythm: `py-20 sm:py-28` for full sections, `py-12` for
  compact strips (proof stats).

## Motion (Framer Motion)

Deliberately more expressive than a typical "subtle fade" corporate site —
the client explicitly asked for animated, premium, "amazing" motion, so
lean into it rather than defaulting to minimal.

- All motion routed through `MotionConfig reducedMotion="user"`
  (`components/providers/motion-config.tsx`) — respects
  `prefers-reduced-motion` automatically, no per-component checks needed.
- Scroll reveal: `<FadeIn>` (`components/motion/fade-in.tsx`) — spring
  physics (stiffness 120/damping 16), 36px travel + scale-in from 0.97.
  `<StaggerGroup>`/`<StaggerItem>` for grids — 120ms stagger, 40px travel,
  scale-in from 0.94, same spring.
- Hero (`components/home/hero.tsx`): NOT scroll-triggered — fires on
  mount. Word-by-word headline stagger (90ms/word, slight 3D tip via
  `rotateX`), floating blurred brand-color shapes (`FloatingShape`,
  entrance + infinite float loop, pattern adapted from 21st.dev's
  "HeroGeometric"), animated gradient wash, scroll-linked parallax on the
  backdrop photo (`useScroll`/`useTransform`), decorative hand-drawn SVG
  line (`components/motion/draw-line.tsx`), bouncing scroll-cue chevron.
- Marquee ticker (`components/home/marquee-ticker.tsx`): infinite
  horizontal scroll band, linear 28s loop — signature touch borrowed from
  premium clinic sites, sits right below the hero.
- Cards: real spring `whileHover`/`whileTap` (not just CSS transitions) —
  lift + scale on hover, image zoom via nested motion variants, icon
  pop/rotate. See `services-overview.tsx` for the pattern.
- Buttons: `<MotionPress>` (`components/motion/motion-press.tsx`) wraps
  every primary CTA for spring hover/tap scale, on top of shadcn's own
  states. Primary CTAs are `rounded-full` (pill) — a deliberate brand
  choice, not a mistake; keep new marketing CTAs pill-shaped too.
- Parallax depth: background blobs drift opposite scroll direction on
  scroll (see `WhyDoctor`'s `blobY` transform) — use sparingly, one per
  section max.

## Icon System

- **lucide-react** (already the project's shadcn `iconLibrary` choice —
  keep using this exclusively, do not mix in Phosphor/Heroicons).
- Note: this project's installed lucide-react version does **not** export
  brand/logo icons (Instagram, Facebook, etc. — likely removed for trademark
  reasons). Do not approximate brand logos with generic icons. For social
  links, use text labels (optionally + a generic `ArrowUpRight`), not faux
  brand glyphs.
- Icon sizing tokens in practice: `size-4` (16px) inline/inline-with-text,
  `size-5` (20px) section icons, `size-11` wrapper circles for feature
  icons.

## Site-wide Data

- `lib/site-config.ts` — clinic name, phone (`+92 304 8352221`), WhatsApp
  link, email, social links (⚠️ **placeholder URLs**, need real handles from
  client), main nav.
- `lib/data/services.ts` — full service taxonomy (5 categories × services
  with slugs + polished descriptions). This is the single source of truth
  for: header services mega-menu, footer treatment links, `/services`
  pages, and the appointment form's service dropdown. Do not duplicate this
  data elsewhere — import from here.

## Page Structure Pattern (from `ui-ux-pro-max` landing domain: "Trust &
Authority + Conversion", adapted)

Hero (mission/credibility) → Proof strip (stats) → Solution/services
overview → Credibility section (Why Dr. Taniya) → Social proof
(testimonials) → Final CTA → Footer.

## Known Placeholder Content (must be replaced before launch)

- **Testimonials** (`components/home/testimonials.tsx`): generic,
  non-specific sample copy, initials-only, not real patient quotes.
  Deliberately avoids naming any procedure outcome/condition/result.
  Needs real, consented patient reviews.
- **Social links** (`lib/site-config.ts`): Instagram is now the real,
  confirmed URL (`instagram.com/drtaniyahabib`). Facebook/TikTok are still
  `"#"` — not yet confirmed, nothing guessed.
- **"Why Dr. Taniya" bio**: intentionally kept qualitative/philosophy-level
  — no fabricated credentials, degrees, or years-of-experience claims were
  invented, and none will be until the client provides real bio/credential
  details. Applies to the About Us and Our Doctors pages too.
- **Imagery** (`lib/data/stock-photos.ts`): still generic Unsplash stock
  (free-to-use, no visible brand logos, no identifiable "this is the
  doctor" implication) for the Hero visual and the 5 service-category
  cards. Her real Instagram (`instagram.com/drtaniyahabib`) was checked
  for usable photography, but the feed is almost entirely promotional
  graphic cards (offers/pricing/quote cards) rather than clean lifestyle
  photos, and Instagram gates individual posts' full resolution behind a
  login we don't perform — only 640×640px thumbnails were visible, too
  low-res for a full-bleed hero. **Client is sending real high-res
  photos/video directly** to replace the stock hero backdrop — swap
  `heroBackdrop` in `stock-photos.ts` (or replace with local files in
  `/public`) once received. Category-card photos remain stock for now.

## Accessibility Checklist Applied

- Color contrast: olive-sage primary on cream card and warm-charcoal
  foreground on cream background both pass AA for body text; re-verify
  numerically if either token is adjusted further.
- All interactive elements have visible focus states (shadcn defaults) and
  `cursor-pointer`.
- No emoji-as-icons anywhere.
- Motion respects `prefers-reduced-motion` globally.
- Mobile nav (Sheet) is fully keyboard operable via Radix primitives.

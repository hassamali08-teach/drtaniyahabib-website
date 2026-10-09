/**
 * The practice's TH monogram — the "interlock" direction, with the gold T
 * sitting behind the deep-pink H.
 *
 * Drawn as paths rather than SVG <text> so the mark is identical everywhere:
 * it does not depend on a webfont having loaded, which matters for printed
 * receipts and for the favicon.
 *
 * Colours come from the brand tokens in globals.css, so the mark follows
 * light and dark automatically. `tone="mono"` renders it in a single
 * currentColor, for places where two colours would be noise.
 */
export function LogoMark({
  className,
  tone = "brand",
  title,
}: {
  className?: string;
  tone?: "brand" | "mono";
  title?: string;
}) {
  const gold = tone === "mono" ? "currentColor" : "var(--brand-gold)";
  const pink = tone === "mono" ? "currentColor" : "var(--brand-pink)";

  return (
    <svg
      viewBox="0 0 72 72"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="none"
    >
      {/* T — behind, gold */}
      <g fill={gold} opacity={tone === "mono" ? 0.55 : 1}>
        <path d="M6 11h38v5.5H6z" />
        <path d="M6 11h3v7H6zM41 11h3v7h-3z" />
        <path d="M22 16.5h6V50h-6z" />
        <path d="M16 50h18v3.5H16z" />
      </g>
      {/* H — in front, deep pink */}
      <g fill={pink}>
        <path d="M31 19h6.5v42H31zM55 19h6.5v42H55z" />
        <path d="M37.5 36H55v6H37.5z" />
        <path d="M27 19h14.5v3H27zM51 19h14.5v3H51z" />
        <path d="M27 58h14.5v3H27zM51 58h14.5v3H51z" />
      </g>
    </svg>
  );
}

/**
 * The mark inside the gold hairline ring, for spots that need a contained
 * badge rather than a bare monogram (the login page, the rotating badge).
 */
export function LogoBadge({ className }: { className?: string }) {
  return (
    <span
      className={`inline-grid place-items-center rounded-full border border-[var(--brand-gold)]/40 ${className ?? ""}`}
      aria-hidden="true"
    >
      <LogoMark className="size-[58%]" />
    </span>
  );
}

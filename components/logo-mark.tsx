/**
 * Simple "TH" monogram in the spirit of Dr. Taniya's real Instagram brand
 * mark (a geometric TH monogram over a "TANIYA HABIB" wordmark). This is
 * an original re-creation, not a copy of the real logo file — swap for her
 * actual vector logo asset when available.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border border-primary/30 font-heading text-[0.7em] font-semibold tracking-tight text-primary ${className ?? ""}`}
      aria-hidden="true"
    >
      TH
    </span>
  );
}

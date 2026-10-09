import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { formatPKR } from "@/lib/dashboard-utils";
import { Button } from "@/components/ui/button";

type PackageItem = { id: string; label: string };
type PackageRow = {
  id: string;
  kind: "SIGNATURE" | "LASER";
  name: string;
  kicker: string | null;
  description: string | null;
  price: number | null;
  items: PackageItem[];
};

function PackageCard({
  pack,
  showPrice,
  featured,
}: {
  pack: PackageRow;
  showPrice: boolean;
  featured?: boolean;
}) {
  return (
    <div
      className={`flex flex-col rounded-3xl border p-7 transition-colors ${
        featured
          ? "border-primary/40 bg-card shadow-sm"
          : "border-border bg-card/60 hover:border-primary/30"
      }`}
    >
      {pack.kicker && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          {pack.kicker}
        </p>
      )}
      <h3 className="mt-2 font-heading text-2xl font-semibold text-foreground">
        {pack.name}
      </h3>
      {pack.description && (
        <p className="mt-2 text-sm text-muted-foreground">{pack.description}</p>
      )}

      {showPrice && pack.price !== null && (
        <p className="mt-4 font-heading text-3xl font-semibold tabular-nums text-foreground">
          {formatPKR(pack.price)}
        </p>
      )}

      <ul className="mt-5 flex-1 space-y-2.5">
        {pack.items.map((item) => (
          <li key={item.id} className="flex items-start gap-2.5 text-sm text-foreground">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {item.label}
          </li>
        ))}
      </ul>

      <Button
        variant={featured ? "default" : "outline"}
        nativeButton={false}
        className="mt-6 w-full rounded-full"
        render={<Link href="/appointment" />}
      >
        Enquire about this package
      </Button>
    </div>
  );
}

export function SignaturePackages({
  packages,
  showPrices,
}: {
  packages: PackageRow[];
  showPrices: boolean;
}) {
  const signature = packages.filter((p) => p.kind === "SIGNATURE");
  const laser = packages.filter((p) => p.kind === "LASER");

  if (signature.length === 0 && laser.length === 0) return null;

  return (
    <section className="bg-secondary/25 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        {signature.length > 0 && (
          <>
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                Curated
              </p>
              <h2 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
                Signature packages
              </h2>
              <p className="mt-3 text-muted-foreground">
                Treatments grouped the way Dr. Taniya would plan them — each package
                combines skin, smile and wellness rather than a single procedure.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {signature.map((pack, i) => (
                <PackageCard
                  key={pack.id}
                  pack={pack}
                  showPrice={showPrices}
                  featured={i === 1}
                />
              ))}
            </div>
          </>
        )}

        {laser.length > 0 && (
          <div className="mt-16">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                Smooth &amp; Refined
              </p>
              <h2 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
                Laser hair removal
              </h2>
              <p className="mt-3 text-muted-foreground">
                Area packages, each finished with Pico laser.
              </p>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {laser.map((pack) => (
                <PackageCard key={pack.id} pack={pack} showPrice={showPrices} />
              ))}
            </div>
          </div>
        )}

        {!showPrices && (
          <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            Package pricing is shared during consultation.
            <Link href="/appointment" className="inline-flex items-center gap-1 text-primary hover:underline">
              Book one <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

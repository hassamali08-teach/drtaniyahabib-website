import { TrendingUp } from "lucide-react";

import { formatPKR } from "@/lib/dashboard-utils";
import type { getRevenueSummary } from "@/lib/db/revenue-queries";

/**
 * Three figures per period rather than one: what came in, what is held for
 * the revenue authority, and what the practice actually keeps. The practice
 * asked for the total to be separated from the tax so the amount owed is
 * never mistaken for earnings.
 */
export function RevenueSummaryCards({
  summary,
}: {
  summary: Awaited<ReturnType<typeof getRevenueSummary>>;
}) {
  const cards = [
    { label: "Today", ...summary.today },
    { label: "This week", ...summary.week },
    { label: "This month", ...summary.month },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="size-4" aria-hidden="true" />
            <p className="text-sm font-medium">{card.label}</p>
          </div>

          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-foreground">
            {formatPKR(card.total)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {card.count} payment{card.count === 1 ? "" : "s"} received
          </p>

          <dl className="mt-3 space-y-1 border-t border-border pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Net to clinic</dt>
              <dd className="font-medium tabular-nums text-foreground">
                {formatPKR(card.net)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tax collected</dt>
              <dd className="font-medium tabular-nums text-foreground">
                {formatPKR(card.tax)}
              </dd>
            </div>
          </dl>
        </div>
      ))}
    </div>
  );
}

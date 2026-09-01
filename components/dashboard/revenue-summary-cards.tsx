import { TrendingUp } from "lucide-react";

import { formatPKR } from "@/lib/dashboard-utils";
import type { getRevenueSummary } from "@/lib/db/revenue-queries";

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
          <p className="mt-2 font-heading text-2xl font-semibold text-foreground">
            {formatPKR(card.total)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {card.count} payment{card.count === 1 ? "" : "s"}
          </p>
        </div>
      ))}
    </div>
  );
}

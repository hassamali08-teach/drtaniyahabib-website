import { prisma } from "@/lib/db/prisma";
import { startOfDay, startOfWeek, startOfMonth } from "@/lib/dashboard-utils";

export async function getRevenueSummary(referenceDate: Date = new Date()) {
  const dayStart = startOfDay(referenceDate);
  const weekStart = startOfWeek(referenceDate);
  const monthStart = startOfMonth(referenceDate);

  const [today, week, month] = await Promise.all([
    prisma.payment.aggregate({
      _sum: { amount: true, taxAmount: true },
      _count: true,
      where: { date: { gte: dayStart }, confirmedAt: { not: null } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true, taxAmount: true },
      _count: true,
      where: { date: { gte: weekStart }, confirmedAt: { not: null } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true, taxAmount: true },
      _count: true,
      where: { date: { gte: monthStart }, confirmedAt: { not: null } },
    }),
  ]);

  const shape = (agg: {
    _sum: { amount: number | null; taxAmount: number | null };
    _count: number;
  }) => {
    const total = agg._sum.amount ?? 0;
    const tax = agg._sum.taxAmount ?? 0;
    // Net is what the practice keeps; tax is held for the revenue authority.
    return { total, tax, net: total - tax, count: agg._count };
  };

  // Transfers entered but not yet seen in the account. Shown separately so
  // the day's takings never include money that hasn't arrived.
  const pending = await prisma.payment.aggregate({
    _sum: { amount: true },
    _count: true,
    where: { confirmedAt: null },
  });

  return {
    today: shape(today),
    week: shape(week),
    month: shape(month),
    pending: { total: pending._sum.amount ?? 0, count: pending._count },
  };
}

export async function getPaymentsInRange(from: Date, to: Date) {
  return prisma.payment.findMany({
    where: { date: { gte: from, lte: to } },
    orderBy: { date: "desc" },
    include: {
      patient: { select: { id: true, name: true } },
      treatment: { include: { service: { select: { name: true } } } },
    },
  });
}

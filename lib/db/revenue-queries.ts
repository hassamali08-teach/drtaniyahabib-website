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
      where: { date: { gte: dayStart } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true, taxAmount: true },
      _count: true,
      where: { date: { gte: weekStart } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true, taxAmount: true },
      _count: true,
      where: { date: { gte: monthStart } },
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

  return { today: shape(today), week: shape(week), month: shape(month) };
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

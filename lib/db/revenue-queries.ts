import { prisma } from "@/lib/db/prisma";
import { startOfDay, startOfWeek, startOfMonth } from "@/lib/dashboard-utils";

export async function getRevenueSummary(referenceDate: Date = new Date()) {
  const dayStart = startOfDay(referenceDate);
  const weekStart = startOfWeek(referenceDate);
  const monthStart = startOfMonth(referenceDate);

  const [today, week, month] = await Promise.all([
    prisma.payment.aggregate({
      _sum: { amount: true },
      _count: true,
      where: { date: { gte: dayStart } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      _count: true,
      where: { date: { gte: weekStart } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      _count: true,
      where: { date: { gte: monthStart } },
    }),
  ]);

  return {
    today: { total: today._sum.amount ?? 0, count: today._count },
    week: { total: week._sum.amount ?? 0, count: week._count },
    month: { total: month._sum.amount ?? 0, count: month._count },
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

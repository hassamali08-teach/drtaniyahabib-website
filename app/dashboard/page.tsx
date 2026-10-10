import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Stethoscope, Users } from "lucide-react";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isElevated } from "@/lib/roles";
import { startOfDay } from "@/lib/dashboard-utils";
import { getRevenueSummary } from "@/lib/db/revenue-queries";
import { getTodaySchedule } from "@/lib/db/appointment-queries";
import { TodaySchedule } from "@/components/dashboard/today-schedule";
import { ClockWidget } from "@/components/dashboard/clock-widget";
import { RevenueSummaryCards } from "@/components/dashboard/revenue-summary-cards";

export const metadata: Metadata = {
  title: "Overview",
  robots: { index: false, follow: false },
};

export default async function DashboardOverviewPage() {
  const session = await auth();
  const user = session!.user;
  const isAdmin = isElevated(user.role);
  const today = startOfDay();

  const [todayRecord, newLeadsToday, activePatients, todayFollowUps, revenue, schedule] =
    await Promise.all([
      prisma.staffAttendance.findUnique({
        where: { staffId_date: { staffId: user.id, date: today } },
      }),
      prisma.lead.count({ where: { status: "NEW" } }),
      prisma.patient.count(),
      prisma.followUp.count({ where: { date: { gte: today } } }),
      isAdmin ? getRevenueSummary() : null,
      getTodaySchedule(),
    ]);

  const stats = [
    { label: "New leads", value: newLeadsToday, href: "/dashboard/leads", icon: Users },
    { label: "Patients", value: activePatients, href: "/dashboard/patients", icon: Stethoscope },
    {
      label: "Upcoming follow-ups",
      value: todayFollowUps,
      href: "/dashboard/patients",
      icon: CalendarClock,
    },
  ];

  return (
    <div>
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          Welcome back, {user.name}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here&apos;s what&apos;s happening at the clinic today.
        </p>
      </div>

      {isAdmin && revenue && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Daily revenue
            </h2>
            <Link
              href="/dashboard/revenue"
              className="text-sm font-medium text-primary hover:underline"
            >
              View details
            </Link>
          </div>
          <div className="mt-3">
            <RevenueSummaryCards summary={revenue} />
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center gap-2 text-muted-foreground">
              <stat.icon className="size-4" aria-hidden="true" />
              <p className="text-sm font-medium">{stat.label}</p>
            </div>
            <p className="mt-2 font-heading text-2xl font-semibold text-foreground">
              {stat.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-6">
        <TodaySchedule schedule={schedule} />
      </div>

      <div className="mt-6 max-w-sm">
        <ClockWidget checkIn={todayRecord?.checkIn ?? null} checkOut={todayRecord?.checkOut ?? null} />
      </div>
    </div>
  );
}

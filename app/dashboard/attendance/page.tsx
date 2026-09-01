import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { ClockWidget } from "@/components/dashboard/clock-widget";
import { isLateArrival, isEarlyDeparture, isNonWorkingDay, startOfDay } from "@/lib/dashboard-utils";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Attendance",
  robots: { index: false, follow: false },
};

export default async function AttendancePage() {
  const session = await auth();
  const isAdmin = session!.user.role === "ADMIN";
  const today = startOfDay();

  const [settings, todayRecord, records] = await Promise.all([
    prisma.clinicSettings.findUnique({ where: { id: "default" } }),
    prisma.staffAttendance.findUnique({
      where: { staffId_date: { staffId: session!.user.id, date: today } },
    }),
    prisma.staffAttendance.findMany({
      where: isAdmin ? {} : { staffId: session!.user.id },
      orderBy: { date: "desc" },
      take: 60,
      include: { staff: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="max-w-4xl">
      <h1 className="font-heading text-2xl font-semibold text-foreground">Attendance</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {isAdmin ? "Clock in/out and view attendance for all staff." : "Clock in and out for your shift."}
      </p>

      <div className="mt-6 max-w-sm">
        <ClockWidget checkIn={todayRecord?.checkIn ?? null} checkOut={todayRecord?.checkOut ?? null} />
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {isAdmin && <th className="px-4 py-3">Staff</th>}
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Check In</th>
              <th className="px-4 py-3">Check Out</th>
              <th className="px-4 py-3">Flags</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 5 : 4} className="px-4 py-10 text-center text-muted-foreground">
                  No attendance records yet.
                </td>
              </tr>
            )}
            {records.map((r) => {
              const late = r.checkIn && isLateArrival(r.checkIn, settings?.openTime);
              const early = r.checkOut && isEarlyDeparture(r.checkOut, settings?.closeTime);
              const nonWorking = isNonWorkingDay(r.date, settings?.workingDays ?? []);
              return (
                <tr key={r.id} className="border-b border-border last:border-0">
                  {isAdmin && (
                    <td className="px-4 py-3 font-medium text-foreground">{r.staff.name}</td>
                  )}
                  <td className="px-4 py-3 text-muted-foreground">
                    {r.date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {r.checkIn
                      ? r.checkIn.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {r.checkOut
                      ? r.checkOut.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {late && (
                        <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
                          <AlertTriangle className="size-3" aria-hidden="true" />
                          Late arrival
                        </Badge>
                      )}
                      {early && (
                        <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
                          <AlertTriangle className="size-3" aria-hidden="true" />
                          Left early
                        </Badge>
                      )}
                      {nonWorking && <Badge variant="outline">Non-working day</Badge>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

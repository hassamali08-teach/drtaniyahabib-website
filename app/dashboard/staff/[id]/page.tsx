import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";

import { prisma } from "@/lib/db/prisma";
import { isLateArrival, isEarlyDeparture } from "@/lib/dashboard-utils";
import { AddLeaveSheet } from "@/components/dashboard/add-leave-sheet";
import { DeleteLeaveButton } from "@/components/dashboard/delete-leave-button";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function StaffDetailPage(
  props: PageProps<"/dashboard/staff/[id]">
) {
  const { id } = await props.params;

  const [staff, settings] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      include: {
        attendance: { orderBy: { date: "desc" }, take: 30 },
        leaves: { orderBy: { startDate: "desc" } },
      },
    }),
    prisma.clinicSettings.findUnique({ where: { id: "default" } }),
  ]);

  if (!staff) notFound();

  return (
    <div className="max-w-3xl">
      <Link
        href="/dashboard/staff"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to staff
      </Link>

      <div className="mt-4">
        <h1 className="font-heading text-2xl font-semibold text-foreground">{staff.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {staff.email} · {staff.role === "ADMIN" ? "Admin" : "Staff"} ·{" "}
          {staff.active ? "Active" : "Inactive"}
        </p>
      </div>

      <section className="mt-8">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Attendance history
        </h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Check In</th>
                <th className="px-4 py-3">Check Out</th>
                <th className="px-4 py-3">Flags</th>
              </tr>
            </thead>
            <tbody>
              {staff.attendance.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No attendance recorded yet.
                  </td>
                </tr>
              )}
              {staff.attendance.map((r) => {
                const late = r.checkIn && isLateArrival(r.checkIn, settings?.openTime);
                const early = r.checkOut && isEarlyDeparture(r.checkOut, settings?.closeTime);
                return (
                  <tr key={r.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {r.date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="px-4 py-2.5 text-foreground">
                      {r.checkIn
                        ? r.checkIn.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
                        : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-foreground">
                      {r.checkOut
                        ? r.checkOut.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
                        : "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex gap-1.5">
                        {late && (
                          <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
                            <AlertTriangle className="size-3" aria-hidden="true" />
                            Late
                          </Badge>
                        )}
                        {early && (
                          <Badge variant="outline" className="gap-1 border-amber-300 text-amber-700">
                            <AlertTriangle className="size-3" aria-hidden="true" />
                            Early leave
                          </Badge>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Leave records
          </h2>
          <AddLeaveSheet staffId={staff.id} />
        </div>
        <div className="mt-3 space-y-2">
          {staff.leaves.length === 0 && (
            <p className="text-sm text-muted-foreground">No leave records yet.</p>
          )}
          {staff.leaves.map((leave) => (
            <div
              key={leave.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {leave.startDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  {leave.endDate.getTime() !== leave.startDate.getTime() && (
                    <>
                      {" "}
                      –{" "}
                      {leave.endDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                    </>
                  )}
                </p>
                {leave.reason && (
                  <p className="mt-0.5 text-sm text-muted-foreground">{leave.reason}</p>
                )}
              </div>
              <DeleteLeaveButton leaveId={leave.id} staffId={staff.id} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

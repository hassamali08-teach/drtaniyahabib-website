import Link from "next/link";

import { prisma } from "@/lib/db/prisma";
import { AddStaffSheet } from "@/components/dashboard/add-staff-sheet";
import { StaffRowActions } from "@/components/dashboard/staff-row-actions";
import { Badge } from "@/components/ui/badge";
import { isElevated, roleLabel } from "@/lib/roles";

export const metadata = {
  title: "Staff",
  robots: { index: false, follow: false },
};

export default async function StaffPage() {
  const staff = await prisma.user.findMany({
    orderBy: [{ active: "desc" }, { createdAt: "asc" }],
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground">Staff</h1>
          <p className="text-sm text-muted-foreground">
            Manage who can access the dashboard and leads.
          </p>
        </div>
        <AddStaffSheet />
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => (
              <tr
                key={member.id}
                className="border-b border-border last:border-0 hover:bg-accent/30"
              >
                <td className="px-4 py-3 font-medium text-foreground">
                  <Link
                    href={`/dashboard/staff/${member.id}`}
                    className="hover:text-primary hover:underline"
                  >
                    {member.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{member.email}</td>
                <td className="px-4 py-3">
                  <Badge variant={isElevated(member.role) ? "default" : "secondary"}>
                    {roleLabel(member.role)}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={member.active ? "secondary" : "outline"}>
                    {member.active ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <StaffRowActions userId={member.id} active={member.active} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import type { Role } from "@prisma/client";

/**
 * DEV and OWNER carry identical permissions. The distinction records who
 * the person is — the developer maintaining the site versus the practice
 * owner — not what they can reach. STAFF is the restricted front-desk role.
 */
export function isElevated(role: Role | null | undefined) {
  return role === "OWNER" || role === "DEV";
}

export function roleLabel(role: Role) {
  switch (role) {
    case "DEV":
      return "Developer";
    case "OWNER":
      return "Owner";
    default:
      return "Staff";
  }
}

export const ROLE_OPTIONS: { value: Role; label: string; hint: string }[] = [
  { value: "STAFF", label: "Staff", hint: "Patients, bookings, attendance. No revenue or settings." },
  { value: "OWNER", label: "Owner", hint: "Everything, including revenue, staff and settings." },
  { value: "DEV", label: "Developer", hint: "Same access as Owner, for whoever maintains the site." },
];

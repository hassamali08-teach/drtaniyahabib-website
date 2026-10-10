import { auth } from "@/lib/auth";
import { isElevated } from "@/lib/roles";

/**
 * Two kinds of signed-in user share one session mechanism: clinic staff
 * (who reach /dashboard) and patients (who reach /account). Every guard
 * checks the kind, not just that someone is signed in — a patient session
 * must never satisfy a staff check, however much the two look alike.
 */

/** Any signed-in staff member, whatever their role. */
export async function requireStaff() {
  const session = await auth();
  if (!session?.user || session.user.kind !== "staff") {
    throw new Error("Not authenticated.");
  }
  return session.user;
}

/** Owner or developer — the roles with full access. */
export async function requireOwner() {
  const user = await requireStaff();
  if (!isElevated(user.role)) throw new Error("Owner access required.");
  return user;
}

/** Kept so existing call sites read as before; owner-level access. */
export const requireAdmin = requireOwner;

/** A signed-in patient, for the account area. */
export async function requirePatient() {
  const session = await auth();
  if (!session?.user || session.user.kind !== "patient") {
    throw new Error("Please sign in to continue.");
  }
  return session.user;
}

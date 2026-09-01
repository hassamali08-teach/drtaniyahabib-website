import { Role } from "@prisma/client";

import { auth } from "@/lib/auth";

/** Any signed-in staff member (Admin or Staff). Throws if unauthenticated. */
export async function requireStaff() {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated.");
  return session.user;
}

/** Admin-only. Throws if unauthenticated or not an admin. */
export async function requireAdmin() {
  const user = await requireStaff();
  if (user.role !== Role.ADMIN) throw new Error("Admin access required.");
  return user;
}

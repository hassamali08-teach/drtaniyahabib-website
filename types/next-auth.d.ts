import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";

/**
 * One session shape for two kinds of user. `kind` is what every guard
 * branches on; `role` is only present for staff.
 */
type SessionKind = "staff" | "patient";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      kind: SessionKind;
      role?: Role;
    } & DefaultSession["user"];
  }

  interface User {
    kind: SessionKind;
    role?: Role;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    kind: SessionKind;
    role?: Role;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    kind: SessionKind;
    role?: Role;
  }
}

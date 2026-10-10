import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/db/prisma";

/**
 * Two credential providers, one session. Staff sign in against User and
 * reach the dashboard; patients sign in against Patient and reach their
 * account area. The provider id is what the login forms call, and `kind`
 * on the resulting session is what every route and action guard checks.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  trustHost: true,
  providers: [
    Credentials({
      id: "credentials",
      name: "Staff Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.active) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          kind: "staff" as const,
          role: user.role,
        };
      },
    }),

    Credentials({
      id: "patient",
      name: "Patient Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = (credentials?.email as string | undefined)?.trim().toLowerCase();
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const patient = await prisma.patient.findUnique({ where: { email } });
        // A record created at the desk has no password until the patient
        // signs up, so it can't be used to log in.
        if (!patient?.passwordHash) return null;

        const valid = await bcrypt.compare(password, patient.passwordHash);
        if (!valid) return null;

        return {
          id: patient.id,
          name: patient.name,
          email: patient.email,
          kind: "patient" as const,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.kind = user.kind;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.kind = token.kind;
        session.user.role = token.role;
      }
      return session;
    },
  },
});

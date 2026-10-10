import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Standard Next.js dev-mode singleton — prevents exhausting the DB
// connection pool from Fast Refresh re-instantiating PrismaClient on
// every module reload.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env and fill in your " +
        "Postgres connection string."
    );
  }

  // Neon's serverless compute suspends when idle and drops pooled
  // connections, so the first query after a quiet spell can fail with
  // ConnectionClosed / DatabaseNotReachable while it wakes. Keeping the
  // local pool small and allowing a generous connection timeout lets the
  // wake-up finish instead of erroring immediately.
  const adapter = new PrismaPg({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 15_000,
    idleTimeoutMillis: 30_000,
  });

  const client = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  // One retry on the connection-level errors Neon raises while waking. Only
  // these codes are retried — a genuine query error still fails immediately
  // rather than being run twice.
  const WAKE_UP_ERRORS = new Set(["P1001", "P1017", "P2024"]);

  return client.$extends({
    query: {
      async $allOperations({ args, query }) {
        try {
          return await query(args);
        } catch (error) {
          const code = (error as { code?: string })?.code;
          if (!code || !WAKE_UP_ERRORS.has(code)) throw error;
          await new Promise((r) => setTimeout(r, 400));
          return query(args);
        }
      },
    },
  }) as unknown as PrismaClient;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

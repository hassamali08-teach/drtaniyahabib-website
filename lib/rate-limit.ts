import { prisma } from "@/lib/db/prisma";

/**
 * Simple DB-backed rate limiter for the public appointment form.
 * No Redis/Upstash dependency — just counts recent Lead rows by IP,
 * which works reliably across Vercel's stateless serverless invocations
 * (an in-memory counter would not, since each invocation can be a fresh
 * instance).
 */
const WINDOW_MINUTES = 10;
const MAX_SUBMISSIONS_PER_WINDOW = 3;

export async function isRateLimited(ipAddress: string | null): Promise<boolean> {
  if (!ipAddress) return false; // can't rate-limit what we can't identify

  const since = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000);
  const count = await prisma.lead.count({
    where: {
      ipAddress,
      createdAt: { gte: since },
    },
  });

  return count >= MAX_SUBMISSIONS_PER_WINDOW;
}

/** Best-effort client IP extraction behind Vercel's proxy. */
export function getClientIp(headers: Headers): string | null {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp;
  return null;
}

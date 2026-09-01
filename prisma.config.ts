// Prisma 7 config — connection URL and migration settings live here now
// instead of inline in schema.prisma. See prisma/schema.prisma.
//
// Unlike Next.js, the Prisma CLI doesn't auto-load .env.local, so we load
// both explicitly here — .env first, then .env.local with override so it
// wins, matching Next.js's own precedence for local dev.
import { config as loadEnv } from "dotenv";
import { defineConfig } from "prisma/config";

loadEnv();
loadEnv({ path: ".env.local", override: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});

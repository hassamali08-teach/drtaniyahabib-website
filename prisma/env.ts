// Loads .env then .env.local (override) before anything else runs — used by
// standalone scripts (seed.ts) that execute outside the Next.js runtime,
// which auto-loads .env.local itself. Must be the FIRST import in any file
// that (transitively) imports lib/db/prisma, since ES import statements
// execute in source order but are hoisted above other top-level code.
import { config as loadEnv } from "dotenv";

loadEnv();
loadEnv({ path: ".env.local", override: true });

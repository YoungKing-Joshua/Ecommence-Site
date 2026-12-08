import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Next.js reads .env.local itself; the Prisma CLI needs it loaded explicitly.
config({ path: ".env.local", quiet: true });
config({ quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // Migrations prefer a direct (non-pooled) connection on pooled hosts: DIRECT_URL, or the
  // DATABASE_URL_UNPOOLED that the Vercel Neon integration provides. Falls back to DATABASE_URL.
  datasource: { url: process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED || env("DATABASE_URL") },
});
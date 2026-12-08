import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Next.js reads .env.local itself; the Prisma CLI needs it loaded explicitly.
config({ path: ".env.local", quiet: true });
config({ quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // DIRECT_URL (optional) is a non-pooled connection, which migrations prefer on pooled hosts such as Neon.
  datasource: { url: process.env.DIRECT_URL || env("DATABASE_URL") },
});
import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Next.js reads .env.local itself; the Prisma CLI needs it loaded explicitly.
config({ path: ".env.local", quiet: true });
config({ quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: env("DATABASE_URL") },
});
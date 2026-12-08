import "../scripts/load-env";

// Usage: npm run seed            (upsert catalogue)
//        npm run seed -- --reset (wipe products and orders first)
async function main() {
  const { prisma } = await import("../src/lib/db");
  const { seedProducts } = await import("../src/lib/seed");
  const n = await seedProducts(prisma, { reset: process.argv.includes("--reset") });
  console.log(`Seeded ${n} products.`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

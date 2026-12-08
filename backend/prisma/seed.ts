import { prisma } from "../src/db/prisma.js";

async function main() {
  await prisma.website.upsert({
    where: { id: "demo-store" },
    update: {
      name: "Demo Store",
      domain: "localhost",
    },
    create: {
      id: "demo-store",
      name: "Demo Store",
      domain: "localhost",
    },
  });

  console.log("Demo website seeded.");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
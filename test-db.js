require("dotenv").config();

const prisma = require("./db");

async function main() {
  await prisma.$connect();

  console.log("Successfully connected to PostgreSQL through Prisma!");

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error("Database connection failed:", error);
  process.exitCode = 1;
});

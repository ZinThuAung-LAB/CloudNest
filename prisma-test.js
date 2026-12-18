require("dotenv").config();

const prisma = require("./db");

async function main() {
  const files = await prisma.file.findMany({
    where: {
      OR: [
        {
          mimeType: "application/pdf",
        },
        {
          mimeType: {
            startsWith: "image/",
          },
        },
      ],
    },
    select: {
      originalName: true,
      mimeType: true,
      size: true,
    },
  });

  console.log(files);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });

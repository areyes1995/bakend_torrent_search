import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function seedContentTypes() { 
  const contentTypes = [
    "Movie",
    "Series",
    "Shows",
    "OVA",
    "Special",
    "Short Film",
    "Web Series",
    "Miniseries",
    "Documentary",
    "Reality Show",
    "Anime",
  ];

  for (const type of contentTypes) {
    const exists = await prisma.contentType.findFirst({
      where: { name: type.toLowerCase() },
    });

    if (!exists) {
      await prisma.contentType.create({
        data: { name: type.toLowerCase(), },
      });
    }
  }

  console.log('Content types inserted successfully without duplicates.');
}

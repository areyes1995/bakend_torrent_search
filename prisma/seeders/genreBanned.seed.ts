import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function seedGenreBanned() { 
  const contentTypes = [
    'game-show',
    'reality',
    'ecchi',
    'yuri',
    'yaoi',
  ];

  for (const type of contentTypes) {
    const exists = await prisma.genreBanned.findFirst({
      where: { name: type.toLowerCase() },
    });

    if (!exists) {
      await prisma.genreBanned.create({
        data: { name: type.toLowerCase(), },
      });
    }
  }

  console.log('Content types inserted successfully without duplicates.');
}

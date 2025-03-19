import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function seedSeries() { 
  const series = [
    // 2020
    "The 100",
    "The Queen's Gambit",
    "Dark",
    "La Casa de Papel",
    "The Umbrella Academy",
    "Lucifer",

    // 2021
    "Squid Game",
    "Arcane",
    "You",
    "The Witcher",
    "Sex Education",

    // 2022
    "Stranger Things",
    "Wednesday",
    "The Sandman",
    "Bridgerton",
    "Cobra Kai",

    // 2023
    "The Night Agent",
    "One Piece",
    "Black Mirror",
    "Ginny & Georgia",
    "You",

    // 2024
    "Arcane",
    "Cobra Kai",
    "Squid Game",
    "The Brothers Sun",
    "El problema de los 3 cuerpos",

    // 2025 (Posibles lanzamientos)
    "Stranger Things",
    "Bridgerton",
    "One Piece",
    "You",
    "The Witcher"
  ];

  for (const title of series) {
    const exists = await prisma.searchesLog.findFirst({
      where: { title: title.toLowerCase(), },
    });

    if (!exists) {
      await prisma.searchesLog.create({
        data: { title: title.toLowerCase(), searchCount: 0 },
      });
    }
  }

  console.log('Series insertadas correctamente sin duplicados.');
}

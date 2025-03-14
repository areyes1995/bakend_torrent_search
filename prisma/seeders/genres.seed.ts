import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function seedGenres() {
  const genres = [
    'action', 'adventure', 'comedy', 'drama', 'fantasy', 'horror', 'mystery', 'romance', 'sci-fi', 'science-fiction', 'thriller', 'animation', 'crime', 'documentary', 'family', 'musical', 'shonen', 'shojo', 'seinen', 'josei', 'isekai', 'reality', 'mecha', 'slice of life', 'horror', 'fantastical', 'sports', 'magical girl', 'yaoi', 'yuri', 'parody', 'ecchi', 'talk-show', 'game-show', 'documentary', 'anime',
  ];

  for (const name of genres) {
    await prisma.genre.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log('Géneros insertados correctamente');
}


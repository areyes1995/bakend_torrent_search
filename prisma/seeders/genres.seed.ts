import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function seedGenres() {
  const genres = [
    'action', 'adventure', 'comedy', 'drama', 'fantasy', 'horror', 'mystery', 'romance', 'sci-fi', 'science-fiction', 'thriller', 'animation', 'crime', 'documentary', 'family', 'musical', 'shonen', 'shojo', 'seinen', 'josei', 'isekai', 'reality', 'mecha', 'slice of life', 'horror', 'fantastical', 'sports', 'magical girl', 'yaoi', 'yuri', 'parody', 'ecchi', 'talk-show', 'game-show', 'documentary', 'anime',
  ];

  const banned = [
    'reality', 'ecchi', 'yaoi', 'yuri', 'josei', 'documentary', 'magical girl', 'seinen', 'shojo', 'shonen', 'game-show', 'talk-show'
  ];

  for (const name of genres) {
    const isBanned = banned.includes(name);
    await prisma.genre.upsert({
      where: { name, },
      update: { banned: isBanned },
      create: { name, banned: isBanned },
    });
  }

  console.log('Géneros insertados correctamente');
}


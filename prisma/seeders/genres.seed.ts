import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function seedGenres() {
  const genres = [
    'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy',
    'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller',
    'Animation', 'Crime', 'Documentary', 'Family', 'Musical',
    'Shonen', 'Shojo', 'Seinen', 'Josei', 'Isekai',
    'Mecha', 'Slice of Life', 'Horror', 'Fantastical', 'Sports',
    'Magical Girl', 'Yaoi', 'Yuri', 'Parody', 'Ecchi'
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


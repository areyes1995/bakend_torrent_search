import seedContentTypes from './contentType.seed';
import seedGenreBanned from './genreBanned.seed';
import seedGenres from './genres.seed';
import seedPlatforms from './platforms.seed';
import seedShows from './shows.seed';

class Seed {
  private seeds: Record<string, Function>;

  constructor() {
    this.seeds = {
      genres: seedGenres,
      searchesLog: seedShows,
      contentType: seedContentTypes,
      platforms: seedPlatforms,
      genreBanned: seedGenreBanned,
    };
  }

  async run(seedName?: string) {
    if (seedName) {
      const seedFunction = this.seeds[seedName];
      if (seedFunction) {
        console.log(`Ejecutando seed: ${seedName}`);
        await seedFunction();
      } else {
        console.error(`No se encontró el seed: ${seedName}`);
      }
    } else {
      console.log('Ejecutando todos los seeds...');
      for (const [name, seedFunction] of Object.entries(this.seeds)) {
        console.log(`Ejecutando seed: ${name}`);
        await seedFunction();
      }
    }
  }
}

// Ejecuta el seed según el argumento pasado desde la terminal
const seedName = process.argv[2];
const seeder = new Seed();
seeder.run(seedName).catch(err => {
  console.error('Error ejecutando seeds:', err);
  process.exit(1);
});

// npx ts-node prisma/seeders/seed.ts {nombre de otro seed (opcional)}
// "prisma": { "seed": "ts-node prisma/seed.ts"}, add this on package.json
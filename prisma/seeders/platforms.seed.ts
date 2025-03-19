import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function seedPlatforms() { 
  const contentTypes = [
    "Netflix", "HBO Max", "Disney+", "Disney+", "Prime Video", "Apple TV+", "Hulu", "Paramount+", "Peacock", "Star+", "Crunchyroll", "Funimation", "Rakuten TV", "Pluto TV", "Tubi", "YouTube", "Google TV", "iTunes Movies", "Vudu", "Microsoft Movies & TV", "Sling TV", "FuboTV", "YouTube TV", "DirecTV Stream", "HiDive", "Anime Onegai", "DocuBay", "MUBI", 

    "AMC", "BBC One", "FX", "Showtime", "CBS", "ABC", "NBC", "HBO", "Starz", "MTV", "Discovery Channel", "History Channel", "National Geographic", "Cartoon Network", "ESPN", "Syfy", "USA Network", "Comedy Central", "TBS", "Freeform", "VH1", "Telemundo", "Univisión", "Fox", "BBC America", "ITV", "Channel 4", "RTVE", "Telecinco", "Canal+", "Nickelodeon",
  ];

  for (const type of contentTypes) {
    const exists = await prisma.platforms.findFirst({
      where: { name: type.toLowerCase() },
    });

    if (!exists) {
      await prisma.platforms.create({
        data: { name: type.toLowerCase(), },
      });
    }
  }

  console.log('Content types inserted successfully without duplicates.');
}

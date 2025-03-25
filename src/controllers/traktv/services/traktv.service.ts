import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { TraktApiService, TraktAuthService } from '../../../services/traktv/api.traktv.service';

// type SearchMetadataWithoutId = Omit<SearchMetadata, 'id'>;

@Injectable()
export class TraktvService {
  constructor(public prisma: PrismaService, public readonly authService: TraktAuthService, public readonly apiService: TraktApiService, ) { }
  
  createUsers(data: any) {
    
  }

  async trakSearch(query: { [key: string]: any }, type: string) {        
    const searchQuery = new URLSearchParams(query).toString();
        
    if (!query) throw new HttpException('Debes proporcionar un término de búsqueda.', HttpStatus.BAD_REQUEST);
    if (!type) throw new HttpException('Debes especificar un tipo (movie, show, episode, person, list, all).', HttpStatus.BAD_REQUEST);

    try {      
      return await this.apiService.search(searchQuery, type);
    } catch (error) {    
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);       
    }
  }

  async search(search: string) {        
      try {
        const existingLog = await this.prisma.searchesLog.findFirst({ where: { title: search }, });
      
        if (existingLog) {
          const update = await this.prisma.searchesLog.updateMany({
            where: { title: { contains: search, },},
            data: { searchCount: { increment: 1, }, },
          });
          
          return update;
        }
      
        return this.prisma.searchesLog.create({
          data: { title: search, searchCount: 1 },
        });
      }
      catch(error) {
        
      }
  }

  async store_search_metadata(store?: boolean) { //adding trak data to SearchMetadata to database
    try {
        const all_series = await this.prisma.searchesLog.findMany({
          select: { 'id': true, 'title': true, 'searchCount': true},
          where: { 'addedToInfoAt': null, },
        });

        if (store) {
            let query_ = { page: 1, limit: 80, extended: 'full', };
            for (let shows in all_series) {
              query_['query'] = all_series[shows].title;
              const traktv = await <any>this.trakSearch(query_, 'show');
              
              this.storeTrakInfo(traktv, Number(all_series[shows].id));

              // console.log(all_series[shows].title+"\n");
              
              if (Number(shows) == 1) { //eliminar
                break;
              }
            }

            return { message: 'Todo ha sido enviado', status: true, };
        }
        
        return all_series;
      }
      catch(error) {
        throw new HttpException(error, HttpStatus.BAD_REQUEST);
      }
  }

  async storeTrakInfo(trak_data: any, searchesLogID: number) {
      try {
        const banned_genre = await this.prisma.genre.findMany({  select: { 'name': true, }, where: { banned: true } });

        for (let item in trak_data) {
          const hasBannedGenre = banned_genre.some(banned => trak_data[item]?.show?.genres.includes(banned.name) );

          if (!hasBannedGenre) { //si no hay baneados
            const existingSearchMetadata = await this.prisma.searchMetadata.findFirst({
              where: { name: trak_data[item]?.show?.title },
            });

            if (!existingSearchMetadata) {              
              await this.prisma.searchMetadata.create({
                data: {
                  'name': trak_data[item]?.show?.title,
                  'type': trak_data[item].type,
                  'imdb': trak_data[item]?.show?.ids?.imdb,
                  'info': trak_data[item],
                  'description': trak_data[item]?.show?.overview,
                  'genres': { //para conectar generos de forma many to many a las diferentes series
                    'connectOrCreate': trak_data[item]?.show?.genres.map((genreName: string) => ({
                      'where': { name: genreName },  // Busca si el género ya existe
                      'create': { name: genreName }  // Si no existe, lo crea
                    }))
                  },
                  ...(trak_data[item]?.show?.network && {
                    'platforms': {
                      'connectOrCreate': {
                        'where': { name: trak_data[item]?.show?.network },
                        'create': { name: trak_data[item]?.show?.network },
                      },
                    },
                  }),
                }
              }).catch((error) => {
                throw new HttpException('Error while creating [searchMetadata]', HttpStatus.INTERNAL_SERVER_ERROR);
              });
            }
          }
        }
      }
      catch(error) {
        throw new HttpException('Error while storing [search info]', HttpStatus.INTERNAL_SERVER_ERROR);
      }

      await this.prisma.searchesLog.update({
        where: { id: searchesLogID, },
        data: { addedToInfoAt: new Date(), },
      }).catch((error) => {
        throw new HttpException('Error while updating [searches]', HttpStatus.INTERNAL_SERVER_ERROR);
      });
  }

  async addSeasons() {
    const metadata = await this.prisma.searchMetadata.findMany({
      where: {
        NOT: { imdb: null, },
        OR: [ { metrics: null }, { metrics: { seasonCount: null } } ]
      },
      select: { id: true, imdb: true, },
    }).catch((error) => {
      throw new HttpException('Error while finding [metrics season]', HttpStatus.INTERNAL_SERVER_ERROR);
    });

    let count = 0;
    for (let item in metadata) {
      const season = await this.apiService.getShowsReference(metadata[item].imdb ?? '', 'seasons', true).catch((error) => {
        throw new HttpException('Error while finding [metrics season]', HttpStatus.INTERNAL_SERVER_ERROR);
      });

      this.prisma.searchMetrics.create({
        data: {
          seasonCount: season,
          metadata: {
            connect: { id: metadata[item].id }
          } 
        }
      }).catch((error) => {
        throw new HttpException('Error while addings [seasons]', HttpStatus.INTERNAL_SERVER_ERROR);
      });

      count++;

      if (metadata.length > 1) new Promise(resolve => setTimeout(resolve, 2000));
    }

    return { message: 'everything is added successfully', status: true, count }
  }

}

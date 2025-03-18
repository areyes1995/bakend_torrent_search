import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/services/prisma.service';
import { TraktApiService, TraktAuthService } from './api.traktv.service';
import { SearchParamDto } from '../dto/create-traktv.dto';
import { SearchInfo } from '@prisma/client';

type SearchInfoWithoutId = Omit<SearchInfo, 'id'>;

@Injectable()
export class TraktvService {
  constructor(private prisma: PrismaService, public readonly authService: TraktAuthService, public readonly apiService: TraktApiService, ) { }
  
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
      const existingLog = await this.prisma.searchesLog.findFirst({
        where: { title: search },
      });
    
      if (existingLog) {
        return existingLog;  
        // return { message: 'El título ya existe, no se creó un nuevo registro' };
      }
    
      return this.prisma.searchesLog.create({
        data: { title: search },
      });
  }

  async store_searches_to_searchInfo(showSearches?: boolean) { //adding trak data to SearchInfo to database
      try {
        const all_series = await this.prisma.searchesLog.findMany({
          select: { 'id': true, 'title': true,},
          where: { 'addedToInfoAt': null, },
        });

        if (showSearches) return all_series;

        let query_ = { page: 1, limit: 80, extended: 'full', };
        for (let shows in all_series) {
          query_['query'] = all_series[shows].title;
          const traktv = await <any>this.trakSearch(query_, 'show');

          this.storeTrakInfo(traktv, Number(all_series[shows].id));

          console.log(all_series[shows].title+"\n");
          
          if (Number(shows) == 1) { //eliminar
            break;
          }
        }

        return 'Todo ha sido enviado';
      }
      catch(error) {
        throw new HttpException(error, HttpStatus.BAD_REQUEST);
      }
  }

  async storeTrakInfo(trak_data: any, searchesLogID: number) {
      try {
        for (let item in trak_data) {
          const existingSearchInfo = await this.prisma.searchInfo.findFirst({
            where: { name: trak_data[item]?.show?.title },
          });
          
          if (!existingSearchInfo) {
            await this.prisma.searchInfo.create({
              data: {
                name: trak_data[item]?.show?.title,
                type: trak_data[item].type,
                imdb: trak_data[item]?.show?.ids?.imdb,
                info: trak_data[item],
                description: trak_data[item]?.show?.overview,
              }
            });
          }
        }
      }
      catch(error) {
        throw new HttpException('Error while storing [search info]', HttpStatus.BAD_REQUEST);
      }

      try {
        await this.prisma.searchesLog.update({
          where: {
            id: searchesLogID,
          },
          data: {
            addedToInfoAt: new Date(),
          },
        });
      }
      catch(error) {
        throw new HttpException('Error while updating [searches]', HttpStatus.BAD_REQUEST);
      }
  }

}

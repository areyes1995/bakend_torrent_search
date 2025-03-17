import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/services/prisma.service';
import { TraktApiService, TraktAuthService } from './api.traktv.service';
import { SearchParamDto } from '../dto/create-traktv.dto';

@Injectable()
export class TraktvService {
  constructor(private prisma: PrismaService, public readonly authService: TraktAuthService, public readonly apiService: TraktApiService, ) { }
  
  createUsers(data: any) {
    
  }

  async searchShow(query: { [key: string]: any }, type: string) {        
    const searchQuery = new URLSearchParams(query).toString();
        
    if (!query) throw new HttpException('Debes proporcionar un término de búsqueda.', HttpStatus.BAD_REQUEST);
    if (!type) throw new HttpException('Debes especificar un tipo (movie, show, episode, person, list, all).', HttpStatus.BAD_REQUEST);

    try {      
      return await this.apiService.search(searchQuery, type);
    } catch (error) {    
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);       
    }
  }
  
  async addSearchInfo(search: string, type: string) { //adding trak data to database
    // const existingLog = await this.prisma.searchesLog.findFirst({
    //   where: { 
    //     show: type,
    //     NOT: {
    //       title: search
    //     }
    //   },
    // });
  
    // if (existingLog) {
    //   return existingLog;  
    //   // return { message: 'El título ya existe, no se creó un nuevo registro' };
    // }
  
    // return this.prisma.searchesLog.create({
    //   data: { title: search },
    // });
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
}

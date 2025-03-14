import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/services/prisma.service';
import { TraktApiService, TraktAuthService } from './api.traktv.service';

@Injectable()
export class TraktvService {
  constructor(private prisma: PrismaService, public readonly authService: TraktAuthService, public readonly apiService: TraktApiService, ) { }
  
  createUsers(data: any) {
    
  }

  async search(query: { [key: string]: any }, type: string) {        
    const searchQuery = new URLSearchParams(query).toString();
        
    if (!query) throw new HttpException('Debes proporcionar un término de búsqueda.', HttpStatus.BAD_REQUEST);
    if (!type) throw new HttpException('Debes especificar un tipo (movie, show, episode, person, list, all).', HttpStatus.BAD_REQUEST);

    try {
      return await this.apiService.search(searchQuery, type);
    } catch (error) {           
      throw new HttpException('Error al realizar la búsqueda en Trakt.', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}

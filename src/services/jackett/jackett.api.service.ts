  // http-request.service.ts
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import axios from 'axios';
import { JackettModel } from './jackett.model'
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class JackettService {
  public _url = `${process.env.JACKETT_HOST}/api/v2.0/indexers/all/results`;
  public imdb = null;

  constructor(private prisma: PrismaService) {}

  get url() {
    return this._url;
  }

  set setImdb(imdb: string) {
    if (this.imdb === imdb) return;

    this._url = this._url = this._url+`?imdbid=${imdb}&apikey=${process.env.JACKETT_TOKEN}`;
  }

  handleError(data: any) {
    if (data && data.includes && data.includes('Connection refused')) {
      throw new HttpException('Error in the socket connection. Please check the server connection.', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    return data;
  }

  async getRequest(): Promise<JackettModel> {
    const findAll = await axios.get<any>(this._url).then((res) => {
      return this.handleError(res.data);
    }).catch((error: any) => {
      throw new HttpException('Issue while getting data from the selected video list.', HttpStatus.INTERNAL_SERVER_ERROR);
    });

    return findAll;
  }

  filterSeason(names: string[], targetSeason: string): string[] {
    const seasonPattern = new RegExp(`\\bS0?${targetSeason}\\b(?!E\\d+)(?!\\sS0?\\d+)`, 'i');
    
    return names.filter(name => seasonPattern.test(name));
  }

  filterBySeasonAndName(names: string[], targetSeason: string, targetNames: string[]): string[] {
    const filteredBySeason = this.filterSeason(names, targetSeason);
    
    return filteredBySeason.filter(name => 
      targetNames.some(searchTerm => name.toLowerCase().includes(searchTerm))
    );
  }

  filterByName(names: string[], targetNames: string[]): string[] {
    return names.filter(name => 
      targetNames.some(searchTerm => name.toLowerCase().includes(searchTerm))
    );
  }

  async addingMagnetLogs() {
    const searchMetadata = await this.prisma.searchMetadata.findMany({
      select: { id: true, name: true, type: true, imdb: true },
      where: {
        jackettCheckedAt: null,
        NOT: { imdb: null },
      },
    });    
  
    let jackett_result: any = [];
  
    for (let item of searchMetadata) {
      if (item.imdb !== null) {
        const check_jackett_metadata = await this.prisma.jackettMetadata.findFirst({ where: { search_metadata_id: item.id } }).catch((err) => {
          throw new HttpException('Error while getting Jackett Data', HttpStatus.INTERNAL_SERVER_ERROR);
        });
        
        if (!check_jackett_metadata) {
          this.setImdb = item.imdb;
          const jackettResponse = <any>await this.getRequest();
          const jackett_results = jackettResponse.Results;
          
          this.prisma.jackettMetadata.create({
            data: {
              name: item.name,
              metadata: jackettResponse,
              searchMetadata: {
                connect: {
                  id: item.id
                }
              },
            }
          });

          // if (Array.isArray(results)) {
          //   jackett_result = results.map(r => {return {titles: r.Title, metadata: results} });
          // }
        }
      }
  
      break; // si solo quieres hacer esto con el primer `imdb`
    }
  
    return jackett_result;
  }

  advanceSeeker() {

  }
}

// http://localhost:9117/api/v2.0/indexers/all/results?imdbid=tt2661044&apikey=eaytotl3kin4iyhf7aostrnhms0ait6v

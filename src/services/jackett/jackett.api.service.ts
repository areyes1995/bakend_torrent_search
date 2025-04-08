  // http-request.service.ts
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import axios from 'axios';
import { JackettModel } from './jackett.model'
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class JackettService {
  public _url = `${process.env.JACKETT_HOST}/api/v2.0/indexers/all/results?apikey=${process.env.JACKETT_TOKEN}`;
  public imdb: string | null =  null;

  constructor(private prisma: PrismaService) {}

  get url() {
    return this._url;
  }

  set setImdb(imdb: string | null) {
    if (this.imdb === imdb) return;

    this.imdb = `&imdbid=${imdb}`;
  }

  handleError(data: any) {
    if (data && data.includes && data.includes('Connection refused')) {
      throw new HttpException('Error in the socket connection. Please check the server connection.', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    return data;
  }

  async getRequest(): Promise<JackettModel> {
    const findAll = await axios.get<any>(this._url+this.imdb).then((res) => {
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

  async addingJackettLogs() {
    const search_metadata = await this.prisma.searchMetadata.findMany({
      select: { id: true, name: true, type: true, imdb: true },
      where: {
        jackettCheckedAt: null,
        NOT: { imdb: null },
      },
    });
  
    let jackett_results: any[] = [];

    for (let item of search_metadata) {
      try {
        
        const check_jackett_metadata = await this.prisma.jackettMetadata.findFirst({
          where: { search_metadata_id: item.id },
        });
        
        if (check_jackett_metadata) continue;
        
        this.setImdb = item.imdb;
        const jackettResponse = <any>await this.getRequest();
          
        await this.prisma.$transaction([
          this.prisma.jackettMetadata.create({
            data: {
              name: item.name,
              metadata: jackettResponse,
              search_metadata_id: item.id,
            },
          }),
          this.prisma.searchMetadata.update({
            where: { id: item.id },
            data: { jackettCheckedAt: new Date() },
          }),
        ]);

        jackett_results.push({
          title: item.name,
          metadata: jackettResponse.Results,
        });
          // if (Array.isArray(results)) {
          //   jackett_result = results.map(r => {return {titles: r.Title, metadata: results} });
          // 
      }
      catch(error) {
        throw new HttpException('Error while processing Jackett data', HttpStatus.INTERNAL_SERVER_ERROR,);
      }

      break;
    }
  
    return jackett_results;
  }

  advanceSeeker() {

  }
}

// http://localhost:9117/api/v2.0/indexers/all/results?imdbid=tt2661044&apikey=eaytotl3kin4iyhf7aostrnhms0ait6v

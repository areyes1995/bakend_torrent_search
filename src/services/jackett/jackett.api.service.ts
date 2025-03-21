  // http-request.service.ts
  import { Injectable } from '@nestjs/common';
  import { CatsService } from '../axios/cats.service';

  @Injectable()
  export class JackettService {
    public $url = ``;
    public imdb = ``;

    constructor(private httpService: CatsService,) {
      this.$url = `${process.env.JACKETT_URL}/api/v2.0/indexers/all/results?imdbid=${this.imdb}&apikey=${process.env.JACKETT_TOKEN}`
    }

    async getRequest(url?: string): Promise<any> {
      return this.httpService.findAll(url ?? this.$url);
    }
  }

// http://localhost:9117/api/v2.0/indexers/all/results?imdbid=tt2661044&apikey=eaytotl3kin4iyhf7aostrnhms0ait6v
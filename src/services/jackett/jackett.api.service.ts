  // http-request.service.ts
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class JackettService {
  public _url = `${process.env.JACKETT_HOST}/api/v2.0/indexers/all/results`;

  constructor() {}

  get url() {
    return this._url;
  }

  set setImdb(imdb: string) {
    this._url = this._url = this._url+`?imdbid=${imdb}&apikey=${process.env.JACKETT_TOKEN}`;
    console.log(this._url);
  }

  handleError(data: any) {
    if (data && data.includes && data.includes('Connection refused')) {
      throw new HttpException('Error in the socket connection. Please check the server connection.', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    return data;
  }

  async getRequest(): Promise<any> {
    const findAll = await axios.get<any>(this._url).then((res) => {
      return this.handleError(res.data);
    }).catch((error: any) => {
      throw new HttpException('Issue while getting data from the selected video list.', HttpStatus.INTERNAL_SERVER_ERROR);
    });

    // console.log(this._url);
    
    return findAll;
  }
}

// http://localhost:9117/api/v2.0/indexers/all/results?imdbid=tt2661044&apikey=eaytotl3kin4iyhf7aostrnhms0ait6v

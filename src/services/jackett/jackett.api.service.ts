// http-request.service.ts
import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class HttpRequestService {
  async getRequest(url: string): Promise<any> {
    try {
      const response = await axios.get(url);
      return response.data; // Retorna los datos de la respuesta
    } catch (error) {
      throw new Error(`Error making GET request to ${url}: ${error.message}`);
    }
  }
}
// http://localhost:9117/api/v2.0/indexers/all/results?imdbid=tt2661044&apikey=eaytotl3kin4iyhf7aostrnhms0ait6v
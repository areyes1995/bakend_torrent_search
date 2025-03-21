import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class TraktAuthService {
  private clientId = process.env.TRAK_CLIENT_ID || '';
  private clientSecret = process.env.TRAK_CLIENT_SECRET || '';
  private redirectUri = process.env.TRAK_REDIRECT_URI || '';
  private token: string | null = null;

  getAuthorizationUrl(): string {
    const url = `https://trakt.tv/oauth/authorize`;
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: 'public',
    });
    return `${url}?${params.toString()}`;
  }

  async getAccessToken(code: string): Promise<any> {
    const url = `https://trakt.tv/oauth/token`;
    const params = {
      client_id: this.clientId,
      client_secret: this.clientSecret,
      code,
      redirect_uri: this.redirectUri,
      grant_type: 'authorization_code',
    };

    try {
      const response = await axios.post(url, params, {
        headers: { 'Content-Type': 'application/json' },
      });
      this.token = response.data.access_token;
      return this.token;
    } catch (error) {
      // console.error('Error al obtener el token de acceso:', error.response?.data || error.message);
      throw new HttpException('Error al obtener el token de acceso', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  getToken(): string {
    if (!this.token) throw new HttpException('No hay un token de acceso. Inicia sesión primero.', HttpStatus.UNAUTHORIZED);
    return this.token;
  }
}

@Injectable()
export class TraktApiService {
  private baseUrl = 'https://api.trakt.tv';
  public token:string | null;
  public header:any = {};

  constructor(private readonly authService: TraktAuthService) {}

  setHeader() {
    this.token = this.authService.getToken();

    this.header = {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
      'trakt-api-version': '2',
      'trakt-api-key': process.env.TRAK_CLIENT_ID || '',
    }
  }
  async search(query: string, type: string) {
    const url = `${this.baseUrl}/search/${type}?${query}`;

    this.setHeader();

    return await axios.get(url, {
      headers: this.header,
    }).then((res) => {
      return res.data;
    }).catch(error => {
      throw new HttpException('Error al realizar la búsqueda en Trakt', HttpStatus.INTERNAL_SERVER_ERROR);
      // console.error('Error en la búsqueda:', error.response?.data || error.message);
    });
  }

  async getShowsReference(imdb: string, reference: string, showTotal?: boolean) {
    const url = `${this.baseUrl}/shows/${imdb}/${reference}`;

    this.setHeader();

    return await axios.get(url, {
      headers: this.header,
    }).then((res) => {
      if (showTotal) return res.data[res.data.length-1]

      return res.data;
    }).catch(error => {
      throw new HttpException('Error al realizar la búsqueda en Trakt', HttpStatus.INTERNAL_SERVER_ERROR);
    });
  }

}

//search?query=the%20100&type=show&page=1&limit=10&extended=images
// https://eztv.re/api/get-torrents?limit=100&imdb_id=${id}&page=${page}
// Jackett https://varhowto.com/install-jackett-ubuntu-20-04/
import axios from 'axios';
import { PrismaService } from 'prisma/prisma.service';
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class TraktAuthService {
  private clientId = process.env.TRAK_CLIENT_ID || '';
  private clientSecret = process.env.TRAK_CLIENT_SECRET || '';
  private redirectUri = process.env.TRAK_REDIRECT_URI || '';
  private token: string | null = null;
  private refreshToken: string | null = null;

  constructor(private readonly prisma: PrismaService) {}

  // URL para autorización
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

  async loadTokensFromDb(): Promise<void> {
    const storedToken = await this.prisma.traktvAuth_.findFirst({
      orderBy: { id: 'desc' },
    });

    if (storedToken) {
      this.refreshToken = storedToken.refresh_token;
    }
  }

  async getToken(): Promise<string> {
    if (!this.token) {
      await this.loadTokensFromDb();
      if (this.refreshToken) {
        await this.refreshAccessToken();
      } else {
        throw new HttpException('No token access. you must login first of all.', HttpStatus.UNAUTHORIZED);
      }
    }

    try {
      return this.token!;
    } catch (error) {
      throw new HttpException('Error while refreshing token.', HttpStatus.UNAUTHORIZED);
    }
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
      this.refreshToken = response.data.refresh_token;

      await this.saveTokensInDb(this.refreshToken);

      return this.token;
    } catch (error) {
      throw new HttpException('Error al obtener el token de acceso', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async refreshAccessToken(): Promise<any> {
    if (!this.refreshToken) {
      throw new HttpException('No se encontró un refresh token para refrescar el token de acceso.', HttpStatus.UNAUTHORIZED);
    }

    try {
      const response = await axios.post(`https://trakt.tv/oauth/token`, {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: this.refreshToken,
        grant_type: 'refresh_token',
      }, {
        headers: { 'Content-Type': 'application/json' },
      });

      
      this.token = response.data.access_token;
      this.refreshToken = response.data.refresh_token || this.refreshToken;
      await this.saveTokensInDb(this.refreshToken);

      return this.token;
    } catch (error) {
      throw new HttpException('Error while refreshing token access.', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async saveTokensInDb(refresh_token: any) {
    await this.prisma.traktvAuth_.upsert({
      where: { id: 1 },
      update: { refresh_token },
      create: { refresh_token },
    });
  }

}


@Injectable()
export class TraktApiService {
  private baseUrl = 'https://api.trakt.tv';
  private token: string | null = null;
  private header: any = {};

  constructor(private readonly authService: TraktAuthService) {}

  async setHeader() {
    this.token = await this.authService.getToken();
    this.header = {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
      'trakt-api-version': '2',
      'trakt-api-key': process.env.TRAK_CLIENT_ID || '',
    };
  }

  // Realizar búsqueda
  async search(query: string, type: string) {
    const url = `${this.baseUrl}/search/${type}?${query}`;
    await this.setHeader();

    try {
      const response = await axios.get(url, {
        headers: this.header,
      });
      
      return response.data;
    } catch (error) {
      throw new HttpException('Error while searching on Trakt', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // Obtener cualquier referencias de shows
  async getShowsReference(imdb: string, reference: string, showTotal?: boolean) {
    const url = `${this.baseUrl}/shows/${imdb}/${reference}`;
    await this.setHeader();

    try {
      const response = await axios.get(url, {
        headers: this.header,
      });
      if (showTotal) return response.data.length;
      return response.data;
    } catch (error) {
      throw new HttpException('Error while searching on Trakt', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
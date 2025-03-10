import { Controller, Get, Redirect, Query, Res, HttpException, HttpStatus } from '@nestjs/common';
import { TraktvService } from './services/traktv.service';
import { CreateTraktvDto } from './dto/create-traktv.dto';
import { UpdateTraktvDto } from './dto/update-traktv.dto';
import { TraktApiService, TraktAuthService } from './services/api.traktv.service';
import { Request, Response } from 'express';

@Controller()
export class TraktvController {
  constructor(private readonly authService: TraktAuthService, private readonly apiService: TraktApiService) {}

  @Get('login')
  @Redirect()
  login() {
    return { url: this.authService.getAuthorizationUrl() };
  }

  @Get('callback')
  async callback(@Query('code') code: string, @Res() res: Response) {
    if (!code) return res.status(400).send('No authorization code provided.');

    try {
      await this.authService.getAccessToken(code);
      res.send('Autenticación exitosa. Ahora puedes realizar búsquedas en Trakt.');
    } catch (error) {
      res.status(500).send('Error durante la autenticación.');
    }
  }

  @Get('search') //search?query=breaking%20bad&type=show
  async search(@Query('query') query: string, @Query('type') type: string) {
    if (!query) throw new HttpException('Debes proporcionar un término de búsqueda.', HttpStatus.BAD_REQUEST);
    if (!type) throw new HttpException('Debes especificar un tipo (movie, show, episode, person, list, all).', HttpStatus.BAD_REQUEST);

    return await this.apiService.search(query, type);
  }
}

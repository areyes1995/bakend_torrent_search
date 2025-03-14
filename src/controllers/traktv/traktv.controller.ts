import { Controller, Get, Redirect, Query, Res, HttpException, HttpStatus } from '@nestjs/common';
import { TraktvService } from './services/traktv.service';
import { CreateTraktvDto } from './dto/create-traktv.dto';
import { UpdateTraktvDto } from './dto/update-traktv.dto';
import { TraktApiService, TraktAuthService } from './services/api.traktv.service';
import { Request, Response } from 'express';

@Controller()
export class TraktvController {
  constructor(private readonly traktvService: TraktvService,) {}

  @Get('login')
  @Redirect()
  login() {
    return { url: this.traktvService.authService.getAuthorizationUrl() };
  }

  @Get('callback')
  async callback(@Query('code') code: string, @Res() res: Response) {
    if (!code) return res.status(400).send('No authorization code provided.');

    try {
      await this.traktvService.authService.getAccessToken(code);
      res.send('Autenticación exitosa. Ahora puedes realizar búsquedas en Trakt.');
    } catch (error) {
      res.status(500).send('Error durante la autenticación.');
    }
  }

  @Get('search') //search?query=the%20100&type=show&page=1&limit=10&extended=images
  async search(@Query() query: Record<string, any>) {
    let { type, showtrak, ...query_ } = query;
    const data = this.traktvService.search(query_, type);

    return data;
  }
}

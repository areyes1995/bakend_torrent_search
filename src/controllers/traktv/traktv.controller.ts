import { Controller, Get, Redirect, Query, Res, Param, HttpStatus, HttpException, } from '@nestjs/common';
import { TraktvService } from './services/traktv.service';
import { SearchParamDto } from './dto/create-traktv.dto';
import { Request, Response } from 'express';
import { JackettService } from 'src/services/jackett/jackett.api.service';

@Controller('traktv')
export class TraktvController {
  constructor(private readonly traktvService: TraktvService, private jackettService: JackettService,) {}

  @Get('login')
  @Redirect()
  login() {
    return { url: this.traktvService.authService.getAuthorizationUrl() };
  }
  
  @Get('refresh-token')
  async refreshToken() {
    await this.traktvService.authService.getToken();

    return { refreshed_token: true };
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

  @Get('searches-show') //search?query=the%20100&type=show&page=1&limit=10&extended=full
  async searchShow(@Query() query: Record<string, any>) {
    let { type, showtrak, ...query_ } = query;
    const data = this.traktvService.trakSearch(query_, type);

    return data;
  }
  
  @Get('metadata')
  async search(@Res() res: Response) {
    const trak_data = await <any>this.traktvService.store_search_metadata(true);
    
    if (trak_data.status) return res.redirect('/traktv/add-seasons');

    throw new HttpException('Not found.', HttpStatus.BAD_REQUEST);
  }
  
  @Get('add-seasons')
  async seasons() {
    return await this.traktvService.addSeasons();
  }
  
  @Get('jackett')
  async jackett() {
    this.jackettService.setImdb = 'tt2661044';
    const trak_data = await this.jackettService.getRequest();
    
    return trak_data;
  }
  
}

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
    const names = [
      "The 100 S01E03 720p WEB x265 MiNX TGx",
      "The 100 S01E03 WEB x264 TORRENTGALAXY",
      "The 100 2014 S01 S07 720p H265 Zero00",
      "The 100 S07E02 XviD AFG TGx",
      "The 100 S01 480p x264 ZMNT",
      "The 100 S01 XviD ZMNT",
      "The 100 2014 S01 S07 720p H265 Zero00",
      "The 100 S07E01 480p x264 ZMNT",
      "The 100 S02 480p x264 ZMNT",
      'The 100 S03 480p x264 ZMNT',
      'The 100 S04 720p x265 ZMNT'
  ];
  
  const targetSeason = "07";  // Cambia esto a la temporada que quieres buscar
  
  // Expresión regular para encontrar solo la temporada especificada sin episodio ni otra temporada en el nombre
  const seasonPattern = new RegExp(`\\bS0?${targetSeason}\\b(?!E\\d+)(?!\\sS0?\\d+)`, 'i');
  
  // Filtrar los nombres basados en la temporada seleccionada
  const filtered = names.filter(name => seasonPattern.test(name));
  
  return filtered;
    this.jackettService.setImdb = 'tt2661044';
    const trak_data = await this.jackettService.getRequest();
    
    return trak_data;
  }
  
}

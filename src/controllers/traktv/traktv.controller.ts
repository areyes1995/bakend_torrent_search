import { Controller, Get, Redirect, Query, Res, Param, HttpStatus, HttpException, } from '@nestjs/common';
import { SearchParamDto } from './dto/create-traktv.dto';
import { Request, Response } from 'express';
import { JackettService } from 'src/services/jackett/jackett.api.service';
import { TraktvService } from 'src/services/traktv/traktv.service';
import { PuppeteerService } from 'src/services/curl/puppeteer.service';

@Controller('traktv')
export class TraktvController {
  constructor(private readonly traktvService: TraktvService, private jackettService: JackettService, private puppeteerService: PuppeteerService) {}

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
  
  @Get('add-metadata')
  async addMetadata() {
    return await <any>this.traktvService.store_search_metadata(true);
  }
  
  @Get('curl')
  async callCurl() {
    return await this.jackettService.findMagnetLink();
    // return await this.puppeteerService.getMagnetLink('https://therarbg.to/post-detail/7c5637/the-100-s07e12-720p-web-h264-align-eztv/');
  }

  @Get('jackett')
  async jackett() {
    // this.jackettService.setImdb = 'tt2661044';
    // const jackett = await <any>this.jackettService.getRequest();
    const jackett = await <any>this.jackettService.addingJackettLogs();

    return jackett;
    
  //   const names = [
  //     "The 100 S01E03 720p WEB x265 MiNX TGx",
  //     "The 100 S01E03 WEB x264 TORRENTGALAXY",
  //     "The 100 2014 S01 S07 720p H265 Zero00",
  //     "The 100 S07E02 XviD AFG TGx",
  //     "The 100 S01 480p x264 ZMNT",
  //     "The 100 S01 XviD ZMNT",
  //     "The 100 2014 S01 S07 720p H265 Zero00",
  //     "The 100 S07E01 480p x264 ZMNT",
  //     "The 100 S02 480p x264 ZMNT",
  //     "The 100 S03 480p x264 ZMNT",
  //     "The 100 S04 720p x265 ZMNT"
  // ];
  
  // const targetNames = ["s01 s07"];
  
  // return this.jackettService.filterByName(names, targetNames)
  // return this.jackettService.filterSeason(names, '01')
  
  // return filtered;
    
    
    // return trak_data;
  }
  
}

import { Controller, Get, Redirect, Query, Res, Param, HttpStatus, HttpException, } from '@nestjs/common';
import { TraktvService } from './services/traktv.service';
import { SearchParamDto } from './dto/create-traktv.dto';
import { Request, Response } from 'express';
import { JackettService } from 'src/services/jackett/jackett.api.service';
import { CurlService, PuppeteerService } from 'src/services/traktv/traktv.autoAuth.service';

@Controller()
export class TraktvController {
  constructor(private readonly traktvService: TraktvService, private jackettService: JackettService,
    private readonly curlService: CurlService,
        private readonly puppeteerService: PuppeteerService,
  ) {}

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

  @Get('search-show') //search?query=the%20100&type=show&page=1&limit=10&extended=full
  async searchShow(@Query() query: Record<string, any>) {
    let { type, showtrak, ...query_ } = query;
    const data = this.traktvService.trakSearch(query_, type);

    return data;
  }
  
  @Get('search/:search')
  async search(@Param() param: SearchParamDto) {
    const trak_data = await this.traktvService.store_search_metadata(true);
    
    return trak_data;
    // throw new HttpException('Not found.', HttpStatus.BAD_REQUEST);
  }
  
  @Get('jackett')
  async jackett() {
    this.jackettService.setImdb = 'tt2661044';
    const trak_data = await this.jackettService.getRequest();
    
    return trak_data;
  }
  
  @Get('seasons')
  async seasons() {

    const season = await this.traktvService.apiService.getShowsReference('tt2661044', 'seasons', true);

    return season;
  }

  @Get('curl')
  async callCurl() {
    // const s = await this.curlService.executeCurl('http://localhost:3000/login',);
    // return s;
    return await this.puppeteerService.clickButton('https://trakt.tv/auth/signin', '.btn-success', 'abiezer.reyes95@gmail.com', '$Delakal21');
  }

  // @Get('click')
  // async clickButton(): Promise<string> {
  //   return this.puppeteerService.clickButton('https://example.com', '.btn-success');
  // }
}

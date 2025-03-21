import { Controller, Get, Redirect, Query, Res, Param, HttpStatus, HttpException, } from '@nestjs/common';
import { TraktvService } from './services/traktv.service';
import { SearchParamDto } from './dto/create-traktv.dto';
import { Request, Response } from 'express';

@Controller()
export class TraktvController {
  constructor(private readonly traktvService: TraktvService, ) {}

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
    // const trak_data = await this.jackettService.getRequest();
    
    // return trak_data;
    // throw new HttpException('Not found.', HttpStatus.BAD_REQUEST);
  }
}

import { Controller, Get, Param, Query, Render, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { TorrentStreamService } from 'src/services/webtorrent/torrentStream.service';
import { TorrentServiceReader } from 'src/services/webtorrent/torrentStreamReader.service';


@Controller('streaming')
export class StreamingController {
  constructor(private readonly torrentService: TorrentStreamService, private torrentServiceReader: TorrentServiceReader) {}

  @Get()
  @Render('index')
  getPlayer() {
    return { title: 'Reproductor de Video',  }
  }

  @Get('load-files')
  async torrent() {
    await this.torrentService.setMagnetURI('magnet:?xt=urn:btih:30B094BCE92B4D67EBE8C342C3B9B64D9A7A5C59&dn=The+100+2014+Season+1+S01+1080p+BluRay+x265+HEVC+10bit+DDP+5+1+EDGE2020&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.tracker.cl%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.demonii.com%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.stealth.si%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Fexodus.desync.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker1.bt.moack.co.kr%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fexplodie.org%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker-udp.gbitt.info%3A80%2Fannounce');

    const files = this.torrentService.listFiles();
    
    return files
      // info: this.torrentService.getTorrentInfo(),
  }

  @Get('reader/:filename')
  async streamFile(
    @Req() req: Request,
    @Res() res: Response,
    @Query('verify') verify: string,
    @Query('audio') audio: string,
    @Param('filename') filename: string,
  ) {
    req.params.filename = filename;
    req.query.verify = verify;
    req.query.audio = audio;
    
    return this.torrentServiceReader.streamFile(req, res, this.torrentService.engine);
  }
  
  @Get('audio-codec/:filename')
  async audioCodec(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    return this.torrentServiceReader.getAudioCodec(req, res);

    return res.send('asdas');
  }

  
}

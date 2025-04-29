import { Controller, Get, Query, Render } from '@nestjs/common';
import { TorrentStreamService } from 'src/services/webtorrent/torrentStream.service';
import { TorrentServiceReader } from 'src/services/webtorrent/torrentStreamReader.service';


@Controller('streaming')
export class StreamingController {
  constructor(private readonly torrentService: TorrentStreamService, private torrentReader: TorrentServiceReader) {}

  @Get()
  @Render('index')
  getPlayer() {
    return { title: 'Reproductor de Video',  }
  }

  @Get('torrent')
  async torrent() {
    await this.torrentService.setMagnetURI('magnet:?xt=urn:btih:30B094BCE92B4D67EBE8C342C3B9B64D9A7A5C59&dn=The+100+2014+Season+1+S01+1080p+BluRay+x265+HEVC+10bit+DDP+5+1+EDGE2020&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.tracker.cl%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.demonii.com%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.stealth.si%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Fexodus.desync.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker1.bt.moack.co.kr%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.theoks.net%3A6969%2Fannounce&tr=udp%3A%2F%2Fexplodie.org%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker-udp.gbitt.info%3A80%2Fannounce');

    const files = this.torrentService.listFiles();
    
    return files
      // info: this.torrentService.getTorrentInfo(),
  }

  @Get('reader')
  stream(@Query() query: {filename: string}) {
    return query;
  }

  
}

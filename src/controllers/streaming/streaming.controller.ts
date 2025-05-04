import { Controller, Get, Param, Query, Render, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { WebTorrentService } from 'src/services/webtorrent/webtorrent.service';
import * as mime from 'mime-types';

@Controller('streaming')
export class StreamingController {
  constructor(private webtorrent: WebTorrentService,) {}

  @Get()
  @Render('index')
  getPlayer() {
    return { title: 'Reproductor de Video',  }
  }

  @Get('add-magnet')
  async torrent() {
    const result = await this.webtorrent.ping('loader', {id: 1, magnet_uri: 'magnet:?xt=urn:btih:2D583F86019AF1C3255318434795E401D28C2A42&dn=The+100+-+Season+1+Complete+-+ChameE-S1&tr=udp://tracker.coppersurfer.tk:80&tr=udp://glotorrents.pw:6969/announce&tr=udp://tracker.leechers-paradise.org:6969&tr=udp://tracker.opentrackr.org:1337/announce&tr=udp://exodus.desync.com:6969'});

    return { message: result };
  }
  
  @Get('files')
  async files() {
    const result = await this.webtorrent.ping('files', {id: 1,});

    return result;
  }

  @Get('stream/:id/:filename')
  async streamFile(
    @Param('id') id: number,
    @Param('filename') filename: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const range = req.headers.range;
      if (!range) {
        return res.status(416).send('Range header is required');
      }
  
      const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
      const rangeStart = parseInt(startStr, 10);
      let rangeEnd = endStr ? parseInt(endStr, 10) : undefined;

      if (isNaN(rangeStart)) {
        return res.status(400).send('Invalid range start');
      }
  
      const fileInfo = await this.webtorrent.ping('getFileInfo', { id, filename });
      const fileSize = fileInfo?.data?.length;
      const CHUNK_SIZE = 10 ** 6; // 1MB

      if (fileSize === undefined || fileSize === null) {
        res.set({
          'Content-Type': 'video/mp4',
          'Accept-Ranges': 'bytes',
        });
      } else {
        rangeEnd = Math.min(rangeStart + CHUNK_SIZE - 1, fileSize - 1);
    
        if (isNaN(rangeEnd) || rangeEnd >= fileSize || rangeStart > rangeEnd) {
          return res.status(416).send('Invalid range end');
        }
    
        res.writeHead(206, {
          'Content-Range': `bytes ${rangeStart}-${rangeEnd}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': rangeEnd - rangeStart + 1,
          'Content-Type': 'video/mp4',
        });
      }
  
      let activeStream = false;
      res.on('close', () => {
        // console.log('Client disconnected, destroying stream');
        activeStream = true;
      });

      await this.webtorrent.streamFileToClient({ id, filename, rangeStart, rangeEnd, activeStream }, res);
    } catch (error) {
      console.error('Stream error:', error);
      res.status(500).send('Internal server error');
    }
  }
  
  @Get('audio-codec/:filename')
  async audioCodec(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    // return this.torrentServiceReader.getAudioCodec(req, res);

    return res.send('asdas');
  }

  
}

import * as path from 'path';
import * as fs from 'fs';
import { Request, Response } from 'express';
import { Controller, Get, Param, Query, Render, Req, Res } from '@nestjs/common';
import { WebTorrentService } from 'src/services/webtorrent/webtorrent.service';
// import * as mime from 'mime-types';

const SPRITE_DIR = path.join(__dirname, '..', '..', 'storage', 'video-sprites');
const VTT_DIR = path.join(__dirname, '..', '..', 'storage', 'frames-vtt');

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
    const result = await this.webtorrent.ping('loader', {id: 1, magnet_uri: 'magnet:?xt=urn:btih:e1edaadcacdcdebea3df8ae2de4d3ca21f0418b2&dn=%5BHR%5D+JUJUTSU+KAISEN+S01+%282020%29+COMPLETE+%2B+Extras+%28SHQ%29+%5BBluRay+1080p+HEVC+OPUS+Dual%5D+HR-DR&tr=http%3A%2F%2Ftracker.anirena.com%3A80%2Fannounce&tr=http%3A%2F%2Fh4.trakx.nibba.trade%3A80%2Fannounce&tr=http%3A%2F%2Ffxtt.ru%3A80%2Fannounce&tr=http%3A%2F%2Ftracker.bt4g.com%3A2095%2Fannounce&tr=http%3A%2F%2Ft.overflow.biz%3A6969%2Fannounce&tr=https%3A%2F%2Fmytracker.fly.dev%3A443%2Fannounce&tr=https%3A%2F%2Ftracker.nitrix.me%3A443%2Fannounce&tr=http%3A%2F%2Fipv4announce.sktorrent.eu%3A6969%2Fannounce&tr=https%3A%2F%2Ftracker.nanoha.org%3A443%2Fannounce&tr=http%3A%2F%2Fgooger.cc%3A1337%2Fannounce&tr=http%3A%2F%2Ftracker.files.fm%3A6969%2Fannounce&tr=http%3A%2F%2Fanidex.moe%3A6969%2Fannounce&tr=http%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Fcamera.lei001.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.0x.tf%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.tiny-vps.com%3A6969%2Fannounce&tr=udp%3A%2F%2Fmts.tvbit.co%3A6969%2Fannounce&tr=udp%3A%2F%2Fdiscord.heihachi.pw%3A6969%2Fannounce&tr=udp%3A%2F%2Fmovies.zsw.ca%3A6969%2Fannounce&tr=udp%3A%2F%2Fbt1.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Fbt2.archive.org%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.moeking.me%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.zerobytes.xyz%3A1337%2Fannounce&tr=udp%3A%2F%2Fopen.stealth.si%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.cyberia.is%3A6969%2Fannounce&tr=udp%3A%2F%2Fretracker.lanta-net.ru%3A2710%2Fannounce&tr=udp%3A%2F%2Fexodus.desync.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce'});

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
  
      // Obtener info del archivo para calcular tamaño
      const fileInfo = await this.webtorrent.ping('getFileInfo', { id, filename });
      const fileSize = fileInfo?.data?.length;
      const CHUNK_SIZE = 1024 * 1024; // 1MB
  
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
  
      // Cleanup si el cliente cierra conexión
      let activeStream = { cancel: false };
      res.on('close', () => {
        activeStream.cancel = true;
      });
  
      // Llamada al servicio que se comunica con el proceso hijo
      await this.webtorrent.streamFileToClient(
        { id, filename, rangeStart, rangeEnd, activeStream, userId: req.query.userID },
        res,
      );
    } catch (error) {
      console.error('Stream error:', error);
      res.status(500).send('Internal server error');
    }
  }
  
  
  @Get('thumbnail/batch')
  async getThumbnail(
    @Query('id') id: string,
    @Query('filename') filename: string,
    @Query('timestamp') timestamp: string,
    @Res() res: Response,
  ) {
    try {
      return this.webtorrent.generateThumbnail(
        {
          id: Number(id),
          filename,
          timestamp: Number(timestamp) || 10,
        },
        res,
      );
    }
    catch(error) {
      res.status(500).send('Internal server error');
    }
  }

  @Get('thumbnails/sprite/:filename')
  async getSprite(@Param('filename') filename: string, @Res() res: Response) {
    const filePath = path.join(SPRITE_DIR, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('Sprite not found');
    }
    res.sendFile(filePath);
  }

  @Get('thumbnails/vtt/:filename')
  async getVtt(@Param('filename') filename: string, @Res() res: Response) {
    const filePath = path.join(VTT_DIR, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('VTT not found');
    }
    res.sendFile(filePath);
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

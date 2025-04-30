import * as fs from 'fs';
import * as path from 'path';
import { Transform } from 'stream';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import { Request, Response } from 'express';
import { fileExists } from 'src/utils/default.utils';
import { HttpException, HttpStatus, Injectable, StreamableFile } from '@nestjs/common';

@Injectable()
export class TorrentServiceReader {
  torrent: any = null; // <-- tu motor de torrent
  storePath: any = null; // <-- tu motor de torrent

  constructor() {
    this.storePath = path.join(__dirname, '../../', 'storage');  
  }

  async storeCurrentTorrent(torrentEngine: TorrentStream.TorrentEngine | null = null){
    if (torrentEngine === null) {
      throw new HttpException('Must send the engine config for hashing the stream', HttpStatus.BAD_REQUEST);
    }

    this.torrent = torrentEngine;
  }
 
  async streamFile(req: Request, res: Response, torrentEngine?: TorrentStream.TorrentEngine | null) {
    this.torrent = torrentEngine;
  
    if (!this.torrent) {
      throw new HttpException(
        'Must have a valid Stream Engine running to continue streaming',
        HttpStatus.BAD_REQUEST,
      );
    }
  
    const verify = req.query.verify === 'true';
    const fileName = decodeURIComponent(String(req.params.filename));
    const torrent_file = this.torrent.files.find((f: any) => f.name === fileName);
  
    if (!torrent_file) {
      throw new HttpException('Engine streaming: file not found', HttpStatus.NOT_FOUND);
    }
  
    // Solo selecciona el archivo necesario
    this.torrent.files.forEach((f) => f.deselect());
    torrent_file.select();
  
    // Verificación simple sin streaming
    if (verify) return true;
  
    const fileSize = torrent_file.length;
    const range = req.headers.range;
  
    // 🎧 Modo solo audio (sin rango)
    if (req.query.audio === 'true') {
      console.log('🎧 Modo audio activado');
      const audioStream = ffmpeg(torrent_file.createReadStream())
        .format('mp3')
        .audioCodec('libmp3lame')
        .on('error', (err) => {
          console.error('ffmpeg error:', err);
          res.status(500).send('Error en la conversión de audio.');
        })
        .pipe();
  
      res.setHeader('Content-Type', 'audio/mpeg');
      audioStream.pipe(res);
      return;
    }
  
    // 🎥 Streaming de video
    if (range) {
      const start = Number(range.replace(/\D/g, ''));
      const CHUNK_SIZE = 10 ** 6;
      const end = Math.min(start + CHUNK_SIZE, fileSize - 1);
  
      const headers = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': 'video/mp4',
      };
  
      res.writeHead(206, headers);
  
      const stream = torrent_file.createReadStream({ start, end });
      const copyStream = new Transform({
        transform(chunk, encoding, callback) {
          callback(null, chunk);
        },
      });
  
      stream.pipe(copyStream).pipe(res);
  
      stream.on('error', (err) => {
        console.error('Streaming error:', err);
        res.status(500).send('Stream transmission error.');
      });
  
      stream.on('end', () => {
        console.log(`✅ Stream finalizado: ${fileName}`);
      });
    } else {
      // ⚠️ Si no hay range, enviar todo el archivo
      console.warn('⚠️ No se recibió header Range. Enviando archivo completo.');
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
        'Accept-Ranges': 'bytes',
      });
  
      torrent_file.createReadStream().pipe(res);
    }
  }

  async saveAudioToFile(stream: any, filename: string) {
    console.log('Creando archivo de audio');
  
    const ffmpegOptions = {
      audioCodec: 'aac',
      format: 'adts',
      contentType: 'audio/aac',
    };

    const outputPath = this.storePath+'/audio/'+`${filename}.aac`;

    if (!fs.existsSync(this.storePath+'/audio')) {
        fs.mkdirSync(this.storePath+'/audio');
    }

    const ffmpegProcess = ffmpeg(stream)
      .audioCodec(ffmpegOptions.audioCodec)
      .audioFrequency(16000) // Frecuencia de muestreo
      .audioChannels(1)
      .audioBitrate('128k')
      .format(ffmpegOptions.format)
      .on('error', (err) => {
          console.error('Error en FFmpeg:', err);
      })
      .on('end', () => {
          console.log('Transcodificación completada.');
      });

    ffmpegProcess.save(outputPath);
  }

  async getAudioCodec(req: Request, res: Response) {
    const videoFilePath = path.join(__dirname, '../../', 'storage/videos/'+req.params.filename);

    if (!fs.existsSync(videoFilePath)) throw new HttpException('Engine streaming: file not found', HttpStatus.NOT_FOUND);
    
    ffmpeg.ffprobe(videoFilePath, (err, metadata) => {
        if (err) {
        console.error('Error al obtener la metadata:', err);
            return res.status(500).send('Hubo un error al procesar el archivo.');
        }

        // Buscar el flujo de audio en los metadatos
        const audioStream = metadata.streams.find(stream => stream.codec_type === 'audio');
        
        if (audioStream) {
            return res.json({ audioCodec: audioStream.codec_name });
        } else {
            return res.status(404).send('No se encontró un códec de audio en este archivo.');
        }
    });
}
}

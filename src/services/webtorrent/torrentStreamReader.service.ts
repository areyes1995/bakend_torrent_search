import { Injectable, StreamableFile } from '@nestjs/common';
import { Request, Response } from 'express';
import { Transform } from 'stream';

@Injectable()
export class TorrentServiceReader {
  torrent: any; // <-- tu motor de torrent

  async streamFile(req: Request, res: Response) {
    const verify = req.query.verify === 'true';
    const fileName = decodeURIComponent(req.params.filename);
    const fileIndex = this.torrent.files.findIndex((f: any) => f.name === fileName);

    if (fileIndex === -1) {
      return res.status(404).send('Archivo no encontrado');
    }

    this.torrent.files.forEach((f) => f.deselect());
    const fileTorrent = this.torrent.files[fileIndex];
    fileTorrent.select();

    // Si es verificación, no proceses el rango.
    if (verify) {
      return this.saveFileForVerification(fileTorrent, fileName, res);
    }

    const range = req.headers.range;
    if (!range) {
      return res.status(416).send('Requiere rango en la solicitud');
    }

    const fileSize = fileTorrent.length;
    const CHUNK_SIZE = 10 ** 6; // 1MB por bloque
    const start = Number(range.replace(/\D/g, ''));
    const end = Math.min(start + CHUNK_SIZE, fileSize - 1);

    const headers = {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': req.query.audio === 'true' ? 'audio/aac' : 'video/mp4',
    };

    if (req.query.audio === 'true') {
      console.log('audio');
      const stream = fileTorrent.createReadStream();
      return this.saveAudioToFile(stream, fileName, res);
    }

    const stream = fileTorrent.createReadStream({ start, end });

    res.writeHead(206, headers);

    const copyStream = new Transform({
      transform(chunk, encoding, callback) {
        callback(null, chunk);
      },
    });

    stream.pipe(copyStream).pipe(res);

    stream.on('error', (err) => {
      console.error('Error en el streaming:', err);
      res.status(500).send('Error en la transmisión');
    });

    stream.on('end', () => {
      console.log(`Stream del archivo ${fileName} finalizado.`);
    });
  }

  // Métodos que debes tener también:
  private async saveFileForVerification(fileTorrent, fileName: string, res: Response) {
    const stream = fileTorrent.createReadStream();
    stream.pipe(res);
  }

  private async saveAudioToFile(stream, fileName: string, res: Response) {
    // Implementa aquí si quieres convertir a audio, usando fluent-ffmpeg por ejemplo
    stream.pipe(res);
  }
}

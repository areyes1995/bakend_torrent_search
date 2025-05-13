import webtorrent from 'webtorrent';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import { PassThrough } from 'stream';
// import path from 'path';
// import { fileURLToPath } from 'url';
// const __dirname = path.dirname(fileURLToPath(import.meta.url));
const client = new webtorrent();

class WebTorrent {
  torrents = null;
  thumbnailCache = null;

  constructor() {
    this.torrents = new Map();
    this.thumbnailCache = new Map();
  }

  ping(msg) {
    console.log('asdasd');
    process.send({ success: true, data: 'correctamente' });
  }

  loader(data) {
    try {
      const { id, magnet_uri } = data.params;

      if (this.torrents.has(id)) {
        return process.send({ success: true, id, data: { msg: 'Torrent already loaded', id } });
      }

      const torrent = client.add(magnet_uri, { download: false });

      torrent.on('metadata', () => {
        console.log('magnet iniciado');

        torrent.pause();
        torrent.files.forEach((file) => file.deselect());
        this.torrents.set(id, torrent);
        process.send({ success: true, data: { msg: 'Magnet has been added successfully', id } });
      });

      torrent.on('error', (err) => {
        process.send({ success: false, error: err.message });
      });
    } catch (error) {
      process.send({ success: false, error: error.message });
    }
  }

  files(data) {
    try {
      if (!this.torrents.has(data.params.id)) {
        return process.send({
          success: false,
          data: { error: 'Magnet ID not found', id: data.params.id },
        });
      }

      process.send({
        success: true,
        data: { files: this.torrents.get(data.params.id).files.map((f) => f.name) },
      });
    } catch (error) {
      return process.send({
        success: false,
        error: { msg: 'Magnet ID not found', id: data.params.id },
      });
    }
  }

  getFileInfo(data) {
    try {
      const { id, filename } = data.params;
  
      if (!this.torrents.has(Number(id))) {
        return process.send({
          success: false,
          data: { error: 'Magnet ID not found', id },
        });
      }
  
      const torrent = this.torrents.get(Number(id));
      const file = torrent.files.find((f) => f.name === filename);
  
      if (!file) {
        return process.send({
          success: false,
          data: { error: 'File not found', filename },
        });
      }
  
      const fileInfo = {
        filename: file.name,
        length: file.length,
      };
  
      process.send({
        success: true,
        data: fileInfo,
      });
    } catch (error) {
      process.send({
        success: false,
        error: { msg: error.message },
      });
    }
  }
  
  async streamFileToClient(data) {
    try {
      const { id, filename, rangeStart = 0, rangeEnd = null, activeStream, requestId } = data.params;
      
      if (!this.torrents.has(Number(id))) {
        return process.send({ success: false, error: 'Magnet ID not found' });
      }

      const torrent = this.torrents.get(Number(id));
      const file = torrent.files.find((f) => f.name === filename);

      if (!file) {
        return process.send({ success: false, error: 'File not found in torrent' });
      }

      file.select();

      const start = rangeStart;
      const end = rangeEnd !== null ? rangeEnd : file.length - 1;

      const stream = file.createReadStream({ start, end });

      stream.on('data', (chunk) => {
        if (activeStream?.cancel === true) {
          stream.destroy();
          return;
        }

        process.send({
          requestId,
          success: true,
          type: 'stream-chunk',
          data: chunk.toString('base64'),
        });
      });

      stream.on('end', () => {
        if (activeStream?.cancel === true) {
          stream.destroy();
          return;
        }

        process.send({
          requestId,
          success: true,
          type: 'stream-end',
          message: 'Stream completed',
        });
      });

      stream.on('error', (err) => {
        if (activeStream.cancel === true) {
          stream.destroy();
          return;
        }

        process.send({
          requestId,
          success: false,
          type: 'stream-error',
          error: err.message,
        });
      });
    } catch (error) {
      process.send({ success: false, error: error.message });
    }
  }
  

  async generateThumbnail(data) {
    try {
      const { id, filename, requestId } = data.params;
      const cacheKey = `${id}:${filename}`;
  
      // Si ya están en caché, enviarlos directamente
      if (this.thumbnailCache.has(cacheKey)) {
        return process.send({
          requestId,
          success: true,
          type: 'thumbnail',
          data: this.thumbnailCache.get(cacheKey),
        });
      }
  
      if (!this.torrents.has(Number(id))) {
        return process.send({
          requestId,
          success: false,
          type: 'thumbnail-error',
          error: 'Magnet ID not found',
        });
      }
  
      const torrent = this.torrents.get(Number(id));
      const file = torrent.files.find((f) => f.name === filename);
  
      if (!file) {
        return process.send({
          requestId,
          success: false,
          type: 'thumbnail-error',
          error: 'File not found in torrent',
        });
      }
  
      file.select();
  
      // Paso 1: Obtener duración del video con ffprobe
      const getDuration = () => {
        return new Promise((resolve, reject) => {
          const tempStream = new PassThrough();
          file.createReadStream().pipe(tempStream);
  
          ffmpeg(tempStream)
            .ffprobe((err, metadata) => {
              if (err) return reject(err);
              resolve(metadata.format.duration);
            });
        });
      };
  
      const duration = await getDuration();
      const interval = 15; // segundos
      const timestamps = [];
  
      let n = 0
      for (let t = 0; t < duration; t += interval) {
        if (n >= 5) {
          continue;
        }

        timestamps.push(t);
        n++;
      }
  
      // Paso 2: Procesar thumbnails por cada timestamp
      const generateThumbnails = async () => {
        const thumbnails = [];
        
        for (let t of timestamps) {
          const passThrough = new PassThrough();
          file.createReadStream().pipe(passThrough);
  
          const bufferChunks = [];
  
          await new Promise((resolve, reject) => {
            ffmpeg(passThrough)
              .setFfmpegPath(ffmpegPath)
              .inputOptions([`-ss ${t}`])
              .outputOptions(['-frames:v 1', '-f image2', '-q:v 2'])
              .on('error', (err) => {
                reject(new Error(`FFmpeg error at ${t}s: ${err.message}`));
              })
              .on('end', () => {
                const base64Img = Buffer.concat(bufferChunks).toString('base64');
                thumbnails.push({ timestamp: t, image: base64Img });
                resolve();
              })
              .pipe()
              .on('data', (chunk) => bufferChunks.push(chunk));
          });
        }

        return thumbnails;
      };

      
      const thumbnails = await generateThumbnails();
  
      // Guardar en caché para futuros requests
      this.thumbnailCache.set(cacheKey, thumbnails);
  
      // Enviar resultado al cliente
      process.send({
        requestId,
        success: true,
        type: 'thumbnail',
        data: thumbnails,
      });
  
    } catch (error) {
      process.send({
        requestId: data.params?.requestId || null,
        success: false,
        type: 'thumbnail-error',
        error: error.message,
      });
    }
  }
  
  
}

const service = new WebTorrent();

process.on('message', (msg) => {
  const methodName = msg?.type;

  if (typeof service[methodName] === 'function') {
    try {
      service[methodName](msg);
    } catch (err) {
      process.send({
        type: 'error',
        message: `Error executing ${methodName}: ${err.message}`,
      });
    }
  } else {
    process.send({
      type: 'error',
      message: `Unknown method: ${methodName}`,
    });
  }
});

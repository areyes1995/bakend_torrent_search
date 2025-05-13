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
      const { id, filename, timestamp = 10, requestId } = data.params;
      const cacheKey = `${id}:${filename}:${timestamp}`;
  
      // Verificar si el thumbnail ya está en caché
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
  
      const videoStream = file.createReadStream();
      const passThrough = new PassThrough();
      videoStream.pipe(passThrough);
  
      ffmpeg.setFfmpegPath(ffmpegPath);
  
      const buffers = [];
  
      ffmpeg(passThrough)
        .inputOptions([`-ss ${timestamp}`])
        .outputOptions(['-frames:v 1', '-f image2', '-q:v 2'])
        .on('error', (err) => {
          process.send({
            requestId,
            success: false,
            type: 'thumbnail-error',
            error: `FFmpeg error: ${err.message}`,
          });
        })
        .on('end', () => {
          const thumbnailBase64 = Buffer.concat(buffers).toString('base64');
          this.thumbnailCache.set(cacheKey, thumbnailBase64); // Guardar en caché
          process.send({
            requestId,
            success: true,
            type: 'thumbnail',
            data: thumbnailBase64,
          });
        })
        .pipe()
        .on('data', (chunk) => buffers.push(chunk));
  
    } catch (error) {
      process.send({
        requestId: data.params.requestId,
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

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

  constructor() {
    this.torrents = new Map();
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
    const { id, filename, time = 1, requestId } = data.params;
  
    try {
      // Verifica si el ID del magnet existe
      if (!this.torrents.has(Number(id))) {
        return process.send({ type: 'thumbnail-error', requestId, error: 'Magnet ID not found' });
      }
  
      const torrent = this.torrents.get(Number(id));
      const file = torrent.files.find((f) => f.name === filename);
  
      if (!file) {
        return process.send({ type: 'thumbnail-error', requestId, error: 'File not found in torrent' });
      }
  
      const readStream = file.createReadStream({ start: 0, end: 2 * 1024 * 1024 }); // ~2MB
      const pass = new PassThrough(); // Flujo de datos para recibir el resultado
      const chunks = [];
  
      // Procesa el archivo para obtener el thumbnail
      ffmpeg(readStream)
        .seekInput(time)
        .outputFormat('image2')
        .outputOptions('-vframes', '1')
        .on('error', (err) => {
          process.send({ type: 'thumbnail-error', requestId, error: err.message });
        })
        .on('end', () => {
          // Una vez procesado, convierte el resultado a base64 y envíalo
          const buffer = Buffer.concat(chunks);
          const base64 = buffer.toString('base64');
          process.send({
            type: 'thumbnail-success',
            requestId,
            data: `data:image/jpeg;base64,${base64}`, // Formato base64 con el tipo MIME
          });
        })
        .pipe(pass, { end: true }); // Pasa los datos al PassThrough
  
      // Acumula los chunks generados por el stream
      pass.on('data', (chunk) => chunks.push(chunk));
  
    } catch (error) {
      // En caso de error, envía el mensaje de error
      process.send({ type: 'thumbnail-error', requestId, error: error.message });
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

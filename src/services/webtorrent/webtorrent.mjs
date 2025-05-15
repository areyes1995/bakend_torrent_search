import webtorrent from 'webtorrent';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import WebTorrentThumbnails from './webtorret.thumbnails.mjs';

const client = new webtorrent();

ffmpeg.setFfmpegPath(ffmpegPath);

class WebTorrent extends WebTorrentThumbnails {
  torrents = null;

  constructor() {
    super();
    this.torrents = new Map();
  }

  ping(msg) {
    console.log('asdasd');
    process.send({ success: true, data: 'correctamente' });
  }

  loader(data) {
    try {
      const { id, magnet_uri, requestId } = data.params;

      if (this.torrents.has(id)) {
        return process.send({ success: true, id, data: { msg: 'Torrent already loaded', id } });
      }

      const torrent = client.add(magnet_uri, { download: false });

      torrent.on('metadata', () => {
        console.log('magnet iniciado');

        torrent.pause();
        torrent.files.forEach((file) => file.deselect());
        this.torrents.set(id, torrent);
        process.send({ requestId, success: true, data: { msg: 'Magnet has been added successfully', id } });
      });

      torrent.on('error', (err) => {
        process.send({ requestId, success: false, error: err.message });
      });
    } catch (error) {
      process.send({ requestId, success: false, error: error.message });
    }
  }

  files(data) {  
    try {
      const requestId = data.params.requestId;
      if (!this.torrents.has(data.params.id)) {
        return process.send({
          requestId,
          success: false,
          data: { error: 'Magnet ID not found', id: data.params.id },
        });
      }

      process.send({
        requestId,
        success: true,
        data: { files: this.torrents.get(data.params.id).files.map((f) => f.name) },
      });
    } catch (error) {
      return process.send({
        requestId,
        success: false,
        error: { msg: 'Magnet ID not found', id: data.params.id },
      });
    }
  }

  getFileInfo(data) {
    try {
      const { id, filename, requestId } = data.params;
  
      if (!this.torrents.has(Number(id))) {
        return process.send({
          requestId,
          success: false,
          data: { error: 'Magnet ID not found', id },
        });
      }
  
      const torrent = this.torrents.get(Number(id));
      const file = torrent.files.find((f) => f.name === filename);
  
      if (!file) {
        return process.send({
          requestId,
          success: false,
          data: { error: 'File not found', filename },
        });
      }
  
      const fileInfo = {
        filename: file.name,
        length: file.length,
      };
  
      process.send({
        requestId,
        success: true,
        data: fileInfo,
      });
    } catch (error) {
      process.send({
        requestId,
        success: false,
        error: { msg: error.message },
      });
    }
  }
  
  async streamFileToClient(data) {
    try {
      const { id, filename, rangeStart = 0, rangeEnd = null, requestId } = data.params;
  
      if (!this.torrents.has(Number(id))) {
        return process.send({ requestId, success: false, type: 'stream-error', error: 'Magnet ID not found' });
      }
  
      const torrent = this.torrents.get(Number(id));
      const file = torrent.files.find((f) => f.name === filename);
  
      if (!file) {
        return process.send({ requestId, success: false, type: 'stream-error', error: 'File not found in torrent' });
      }
  
      file.select();
  
      const start = rangeStart;
      const end = rangeEnd !== null ? rangeEnd : file.length - 1;
  
      const stream = file.createReadStream({ start, end, highWaterMark: 1024 * 1024 }); // 1MB chunks
  
      stream.on('data', (chunk) => {
        process.send({
          requestId,
          type: 'stream-chunk',
          success: true,
          data: chunk, // 👈 el buffer va aquí directamente
          // data: chunk.toString('base64'), // Usa directamente `chunk` si tu consumidor puede recibir Buffers
        });
      });
  
      stream.on('end', () => {
        process.send({
          requestId,
          type: 'stream-end',
          success: true,
          message: 'Stream completed',
        });
      });
  
      stream.on('error', (err) => {
        process.send({
          requestId,
          type: 'stream-error',
          success: false,
          error: err.message,
        });
      });
    } catch (error) {
      process.send({
        requestId: requestId,
        type: 'stream-error',
        success: false,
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

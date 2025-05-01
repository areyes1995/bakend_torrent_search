import webtorrent from 'webtorrent';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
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

  loadFiles(data) {
    try {
      const { id, magnet_uri } = data.params;

      if (this.torrents.has(id)) {
        return process.send({
          success: true,
          id,
          files: this.torrents.get(id).files.map(f => f.name),
          message: 'Torrent already loaded'
        });
      }

      const torrent = client.add(magnet_uri, { download: false });
  
      torrent.on('metadata', () => {
        torrent.pause();
        torrent.files.forEach((file) => file.deselect());
        this.torrents.set(id, torrent);
        
        process.send({ success: true, files: torrent.files.map(f => f.name) });
      });
  
      torrent.on('error', (err) => {
        process.send({ success: true, error: err.message });
      });
    } catch (error) {
      process.send({ success: true, error: error.message });
    }
  }
  
}

const service = new WebTorrent();

// Manejo dinámico
process.on('message', (msg) => {
  const methodName = msg?.type;

  if (typeof service[methodName] === 'function') {
    try {
      service[methodName](msg); // Llama al método dinámicamente
    } catch (err) {
      process.send({ type: 'error', message: `Error executing ${methodName}: ${err.message}` });
    }
  } else {
    process.send({ type: 'error', message: `Unknown method: ${methodName}` });
  }
});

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

  loader(data) {
    try {
      const { id, magnet_uri } = data.params;

      if (this.torrents.has(id)) {
        return process.send({ success: true, id, data: {msg: 'Torrent already loaded', id,} });
        // return process.send({ success: true, id, files: this.torrents.get(id).files.map(f => f.name), message: 'Torrent already loaded' });
      }
      
      const torrent = client.add(magnet_uri, { download: false });
  
      torrent.on('metadata', () => {
        console.log('magnet iniciado');
        
        torrent.pause();
        torrent.files.forEach((file) => file.deselect());
        this.torrents.set(id, torrent);
        // torrent.files.map(f => f.name)
        process.send({ success: true, data: {msg: 'Magnet has been added successfully', id,} });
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
        return process.send({ success: false, data: {error: 'Magnet ID not found', id: data.params.id,} });
      }
  
      process.send({ success: true, data: { files: this.torrents.get(data.params.id).files.map(f => f.name) } });
    }
    catch(error) {
      return process.send({ success: false, error: {msg: 'Magnet ID not found', id: data.params.id,} });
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

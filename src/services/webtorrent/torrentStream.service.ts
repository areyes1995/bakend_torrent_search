import { Injectable, OnModuleInit } from '@nestjs/common';
import * as torrentStream from 'torrent-stream';
import { Readable } from 'stream';
import * as path from 'path';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';

@Injectable()
export class TorrentStreamService implements OnModuleInit {
  private magnetURI: string = '';
  private engine: any;
  private readonly options = {
    path: path.resolve(__dirname, '..', '..', 'storage/videos'),
    verify: true,
    connections: 100,
    uploads: 10,
  };

  onModuleInit() {
    if (!this.magnetURI) {
      console.warn('⚠️ magnetURI no establecido. El torrent no se cargará hasta que se establezca.');
      return;
    }
  }

  async setMagnetURI(uri: string) {
    if (uri !== this.magnetURI) {
      this.magnetURI = uri;
      await this.loadTorrent();
    }
  }

  loadTorrent(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.magnetURI) {
        return reject(new Error('magnetURI no definido.'));
      }

      console.log('🔄 Cargando torrent...');

      this.engine = torrentStream(this.magnetURI, this.options);

      this.engine.on('ready', () => {
        console.log('✅ Torrent cargado');
        // this.engine.files.forEach((file) => {
        //   console.log(`📁 Archivo: ${file.name}`);
        // });
        resolve();
      });

      this.engine.on('error', (err) => {
        console.error('❌ Error al cargar el torrent:', err);
        reject(err);
      });
    });
  }

  listFiles(): string[] {
    if (!this.engine) return [];
    return this.engine.files.map((f) => f.name);
  }

  streamFile(fileName: string): Readable {
    if (!this.engine) {
      throw new Error('No hay torrent cargado.');
    }

    const file = this.engine.files.find((f) => f.name === fileName);
    if (!file) {
      throw new Error('Archivo no encontrado en el torrent.');
    }

    return file.createReadStream();
  }

  getTorrentInfo() {
    if (!this.engine) return null;

    return {
      files: this.engine.files.map((f) => ({
        name: f.name,
        length: f.length,
      })),
      downloaded: this.engine.swarm.downloaded,
      uploaded: this.engine.swarm.uploaded,
      peers: this.engine.swarm.wires.length,
    };
  }
}

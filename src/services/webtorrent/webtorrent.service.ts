import { Injectable } from '@nestjs/common';
import WebTorrent, { Torrent, TorrentFile } from 'webtorrent';
import * as fs from 'fs';
import * as path from 'path';
import { Transform } from 'stream';

@Injectable()
export class TorrentService {
    private client: WebTorrent.Instance;
    private torrent: Torrent | null = null;

    constructor() {
        this.client = new WebTorrent();
    }

    public loadTorrent(magnetURI: string) {
        return new Promise<void>((resolve, reject) => {
            console.log('Loading Torrent...');

            this.client.add(magnetURI, { path: path.resolve(__dirname, 'download') }, (torrent) => {
                console.log('Torrent cargado:', torrent.infoHash);

                torrent.pause();
                torrent.files.forEach((file) => file.deselect());

                this.torrent = torrent;
                resolve();
            });

            this.client.on('error', (err) => {
                console.error('Error del cliente WebTorrent:', err);
                reject(err);
            });
        });
    }

    public listFiles(): string[] {
        return this.torrent ? this.torrent.files.map((file) => file.name) : [];
    }

    public torrentPeersInfo(): void {
        if (!this.torrent) {
            console.log('No hay torrent cargado.');
            return;
        }

        setInterval(() => {
            console.clear();
            console.log(`Peers conectados: ${this.torrent!.numPeers}`);

            (this.torrent as any).wires.forEach((wire: any, index: number) => {
                const peer = wire.peerAddress || 'Peer desconocido';
                const downloadSpeed = (wire.downloadSpeed() / 1024 / 1024).toFixed(2);
                const uploadSpeed = (wire.uploadSpeed() / 1024 / 1024).toFixed(2);
              
                console.log(`${index + 1}: Peer: ${peer} - Download: ${downloadSpeed} MB/s - Upload: ${uploadSpeed} MB/s`);
              });
              
        }, 5000);
    }

    public async streamFile(fileName: string): Promise<NodeJS.ReadableStream | { error: string }> {
        if (!this.torrent) return { error: 'No hay torrent cargado' };

        const file = this.torrent.files.find((f) => f.name === fileName);
        if (!file) return { error: 'Archivo no encontrado' };

        return file.createReadStream();
    }

    public stopWebTorrent(callback: () => void): void {
        console.log('Deteniendo WebTorrent...');
        this.client.destroy((err) => {
            if (err) {
                console.error('Error al detener WebTorrent:', err);
            } else {
                console.log('WebTorrent detenido correctamente.');
                callback();
            }
        });
    }
}

import { Injectable } from '@nestjs/common';
import * as WebTorrent from 'webtorrent';
import * as fs from 'fs';
import * as path from 'path';
import { Transform } from 'stream';

@Injectable()
export class TorrentService {
    private client: WebTorrent;
    private torrent: WebTorrent.Torrent;
    private readonly magnetURI: string;

    constructor(magnetURI: string) {
        this.client = new WebTorrent();
        this.magnetURI = magnetURI;
        this.torrent = null;

        this.loadTorrent();
    }

    private loadTorrent() {
        console.log('Loading Torrent...');
        this.client.add(
            this.magnetURI,
            { download: false },
            (torrent: WebTorrent.Torrent) => {
                console.log('Torrent cargado:', torrent.infoHash);
                torrent.pause(); //avoid download on start
                torrent.files.forEach((file: any) => file.deselect()); //adding file list

                this.torrent = torrent; //passing Instance from webtorrent
            }
        );
    }

    public listFiles() {
        return this.torrent ? this.torrent.files.map((file: any) => file.name) : [];
    }

    torrentPeersInfo() {
        setInterval(() => {
            // console.clear();
            console.log(`Peers conectados: ${this.torrent.numPeers}`);
            
            this.torrent.wires.forEach((wire: any, index: any) => {
                const peer = wire.peerAddress || 'Peer desconocido'; // Dirección del peer
                const downloadSpeed = wire.downloadSpeed() || 0; // Velocidad de descarga en bytes/segundo
                const uploadSpeed = wire.uploadSpeed() || 0; // Velocidad de subida en bytes/segundo
        
                // Convertir las velocidades a KB/s para mejor legibilidad
                const downloadSpeedKB = (downloadSpeed / 1024).toFixed(2);
                const uploadSpeedKB = (uploadSpeed / 1024).toFixed(2);
        
                console.log(`${index + 1}: Peer: ${peer} - Download: ${downloadSpeedKB} KB/s - Upload: ${uploadSpeedKB} KB/s`);
            });
        }, 5000);
    }

    // private async saveAudioToFile(stream: NodeJS.ReadableStream, filename: string) {
    //     console.log('Creando archivo de audio');

    //     const ffmpegOptions = {
    //         audioCodec: 'aac',
    //         format: 'adts',
    //         contentType: 'audio/aac',
    //     };

    //     const outputPath = path.join(__dirname, 'audio', `${filename}.aac`);

    //     if (!fs.existsSync(path.join(__dirname, 'audio'))) {
    //         fs.mkdirSync(path.join(__dirname, 'audio'));
    //     }

    //     const ffmpegProcess = ffmpeg(stream)
    //         .audioCodec(ffmpegOptions.audioCodec)
    //         .audioFrequency(16000) // Frecuencia de muestreo
    //         .audioChannels(1)
    //         .audioBitrate('128k')
    //         .format(ffmpegOptions.format)
    //         .on('error', (err) => {
    //             console.error('Error en FFmpeg:', err);
    //         })
    //         .on('end', () => {
    //             console.log('Transcodificación completada.');
    //         });

    //     ffmpegProcess.save(outputPath);
    // }

    // private async saveFileForVerification(fileTorrent: WebTorrent.File, fileName: string, res: any) {
    //     const downloadPath = path.join(__dirname, 'download', fileName);

    //     if (fs.existsSync(downloadPath)) {
    //         console.log(`El archivo ${fileName} ya existe. No se realizará la verificación nuevamente.`);
    //         return { message: 'Verificación ya completada previamente.' };
    //     }

    //     // Descargamos 1MB del archivo para la verificación
    //     const fileSize = fileTorrent.length;
    //     const verifySize = Math.min(fileSize, 0.3 * 1024 * 1024);

    //     if (!fs.existsSync(path.dirname(downloadPath))) {
    //         fs.mkdirSync(path.dirname(downloadPath), { recursive: true });
    //     }

    //     const stream = fileTorrent.createReadStream({ start: 0, end: verifySize - 1 });

    //     const writeStream = fs.createWriteStream(downloadPath, { flags: 'a' });
    //     stream.pipe(writeStream);

    //     return new Promise((resolve, reject) => {
    //         writeStream.on('finish', () => resolve({ message: 'Verificación completada' }));
    //         writeStream.on('error', (err) => reject({ error: 'Error al escribir el archivo', details: err }));
    //     });
    // }

    // public async streamFile(fileName: string, verify: boolean, audio: boolean) {
    //     const fileIndex = this.torrent.files.findIndex((f) => f.name === fileName);

    //     if (fileIndex === -1) {
    //         return { error: 'Archivo no encontrado' };
    //     }

    //     const fileTorrent = this.torrent.files[fileIndex];

    //     // Si es verificación, no proceses el rango.
    //     if (verify) {
    //         return this.saveFileForVerification(fileTorrent, fileName, null);
    //     }

    //     if (audio) {
    //         console.log('audio');
    //         const stream = fileTorrent.createReadStream();
    //         return await this.saveAudioToFile(stream, fileName);
    //     }

    //     const range = 'bytes=0-999999'; // Este valor debe ser calculado según el rango solicitado
    //     const fileSize = fileTorrent.length;
    //     const start = 0; // Aquí deberías calcular el valor de inicio según el rango
    //     const end = Math.min(start + 10 ** 6, fileSize - 1);

    //     const headers = {
    //         'Content-Range': `bytes ${start}-${end}/${fileSize}`,
    //         'Accept-Ranges': 'bytes',
    //         'Content-Length': end - start + 1,
    //         'Content-Type': audio ? 'audio/aac' : 'video/mp4', // Cambiar tipo según el caso
    //     };

    //     const stream = fileTorrent.createReadStream({ start, end });

    //     return new Promise((resolve, reject) => {
    //         const copyStream = new Transform({
    //             transform(chunk, encoding, callback) {
    //                 callback(null, chunk);
    //             },
    //         });

    //         stream.pipe(copyStream);
    //         resolve(copyStream);
    //     });
    // }

    // public getAudioCodec(filename: string) {
    //     const videoFilePath = path.join(__dirname, 'download', filename);

    //     return new Promise((resolve, reject) => {
    //         ffmpeg.ffprobe(videoFilePath, (err, metadata) => {
    //             if (err) {
    //                 console.error('Error al obtener la metadata:', err);
    //                 reject({ error: 'Hubo un error al procesar el archivo.' });
    //             }

    //             // Buscar el flujo de audio en los metadatos
    //             const audioStream = metadata.streams.find((stream) => stream.codec_type === 'audio');

    //             if (audioStream) {
    //                 resolve({ audioCodec: audioStream.codec_name });
    //             } else {
    //                 reject({ error: 'No se encontró un códec de audio en este archivo.' });
    //             }
    //         });
    //     });
    // }

    // public stopWebTorrent(callback: Function) {
    //     console.log('Deteniendo WebTorrent...');
    //     this.client.destroy((err) => {
    //         if (err) {
    //             console.error('Error al detener WebTorrent:', err);
    //         } else {
    //             console.log('WebTorrent detenido correctamente.');
    //             callback(); // Ejecutar el callback tras detenerlo
    //         }
    //     });
    // }
}

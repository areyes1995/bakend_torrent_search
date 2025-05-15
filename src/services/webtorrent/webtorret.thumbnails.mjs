import sharp from 'sharp';
import fs  from 'fs-extra';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import { PassThrough } from 'stream';
import { fileURLToPath } from 'url';
import path, { join, dirname } from 'path';

ffmpeg.setFfmpegPath(ffmpegPath);

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const MAX_SPRITE_DIMENSION = 16384;

const SPRITE_DIR = join(__dirname, '..', '..', 'storage', 'video-sprites');
const VTT_DIR  = join(__dirname, '..', '..',  'storage', 'frames-vtt');
const SUBTITLE_DIR = join(__dirname, '..', '..', 'storage', 'subtitles-vtt');


export default class WebTorrentThumbnails {
    constructor() {
        this.torrents = null;
    }
  
    async getVideoDuration(file) {
        return new Promise((resolve, reject) => {
        const stream = new PassThrough();
        file.createReadStream().pipe(stream);

        ffmpeg(stream)
            .ffprobe((err, metadata) => {
                if (err) return reject(err);
                resolve(metadata.format.duration);
            });
        });
    }

    async extractFrames(file, timestamps) {
        console.log('frames')
        const frameBuffers = [];

        let n = 0;
        for (let t of timestamps) {
            const passThrough = new PassThrough();
            file.createReadStream().pipe(passThrough);

            const bufferChunks = [];

            await new Promise((resolve, reject) => {
                ffmpeg(passThrough)
                .inputOptions([`-ss ${t}`])
                .outputOptions(['-frames:v 1', '-f image2', '-q:v 2'])
                .on('error', err => reject(err))
                .on('end', () => resolve())
                .pipe()
                .on('data', chunk => bufferChunks.push(chunk));
            });

            frameBuffers.push(Buffer.concat(bufferChunks));
            
            n++;
        }

        return frameBuffers;
    }

    async composeSprites(buffers, thumbsPerRow = 5) {
        console.log('composing sprites')
        const sprites = [];
        const rowHeightInfo = await sharp(buffers[0]).metadata();
        const thumbWidth = rowHeightInfo.width;
        const thumbHeight = rowHeightInfo.height;

        let currentSprite = [];
        let rows = 0;
        let spriteIndex = 0;

        for (let i = 0; i < buffers.length; i++) {
            currentSprite.push({
                input: buffers[i],
                top: Math.floor(i / thumbsPerRow) * thumbHeight,
                left: (i % thumbsPerRow) * thumbWidth,
            });

            const rowsFilled = Math.ceil((i + 1) / thumbsPerRow);
            const spriteHeight = rowsFilled * thumbHeight;

            const reachedLimit = spriteHeight >= MAX_SPRITE_DIMENSION || i === buffers.length - 1;

            if (reachedLimit) {
                const spriteWidth = thumbWidth * thumbsPerRow;
                const spriteHeightActual = rowsFilled * thumbHeight;

                //jpeg({ quality: 70 }) tambien esta este y png pero webp es el mas liviano y igual calidad
                const buffer = await sharp({
                create: {
                    width: spriteWidth,
                    height: spriteHeightActual,
                    channels: 3,
                    background: { r: 0, g: 0, b: 0 },
                }
                }).composite(currentSprite).webp({ quality: 30 }).toBuffer();
                
                sprites.push(buffer);

                currentSprite = [];
                rows = 0;
                spriteIndex++;
            }
        }

        return sprites;
    }

    async saveSprites(sprites, baseName) {
        console.log('saving sprites')
        await fs.ensureDir(SPRITE_DIR);
        const filePaths = [];

        for (let i = 0; i < sprites.length; i++) {
            const spriteFilename = `${baseName}-sprite-${i + 1}.jpg`;
            const fullPath = path.join(SPRITE_DIR, spriteFilename);

            await fs.writeFile(fullPath, sprites[i]);
            filePaths.push(path.basename(fullPath));
        }

        return filePaths;
    }

    async generateImagesVTT(frameBuffers, baseName, thumbsPerRow = 5, interval = 15) {
        console.log('generating VTT');
        await fs.ensureDir(VTT_DIR);

        const thumbMeta = await sharp(frameBuffers[0]).metadata();
        const thumbWidth = thumbMeta.width;
        const thumbHeight = thumbMeta.height;

        const lines = ['WEBVTT\n'];
        let spriteIndex = 0;
        let frameCountInSprite = 0;

        for (let i = 0; i < frameBuffers.length; i++) {
            const start = i * interval;
            const end = start + interval;

            const hours = (t) => String(Math.floor(t / 3600)).padStart(2, '0');
            const minutes = (t) => String(Math.floor((t % 3600) / 60)).padStart(2, '0');
            const seconds = (t) => String(Math.floor(t % 60)).padStart(2, '0');
            const formatTime = (t) => `${hours(t)}:${minutes(t)}:${seconds(t)}.000`;

            const x = (frameCountInSprite % thumbsPerRow) * thumbWidth;
            const y = Math.floor(frameCountInSprite / thumbsPerRow) * thumbHeight;

            const spriteFilename = `http://localhost:3000/streaming/thumbnails/sprite/${baseName}-sprite-${spriteIndex + 1}.jpg`;

            lines.push(`${formatTime(start)} --> ${formatTime(end)}`);
            lines.push(`${spriteFilename}#xywh=${x},${y},${thumbWidth},${thumbHeight}\n`);

            frameCountInSprite++;

            const thumbsPerSprite = Math.floor(MAX_SPRITE_DIMENSION / thumbHeight) * thumbsPerRow;

            if (frameCountInSprite >= thumbsPerSprite) {
                spriteIndex++;
                frameCountInSprite = 0;
            }
        }

        const vttPath = path.join(VTT_DIR, `${baseName}.vtt`);
        await fs.writeFile(vttPath, lines.join('\n'));

        return path.basename(vttPath);
    }
    
    async extractSubtitlesWithMeta  (fileTorrent, baseName, maxTracks = 10) {
    const extracted = [];

    for (let i = 0; i < maxTracks; i++) {
        const outputPath = path.join(SUBTITLE_DIR, `${baseName}-track-${i + 1}.srt`);
        const stream = fileTorrent.createReadStream();

        const ff = ffmpeg(stream)
            .outputOptions([`-map 0:s:${i}`, '-c:s srt'])
            .save(outputPath);

        let stderrLog = '';
        ff.on('stderr', line => {
            stderrLog += line + '\n';
        });

        await new Promise((resolve) => {
            ff.on('end', async () => {
                const exists = await fs.pathExists(outputPath);
                if (exists) {
                    const stat = await fs.stat(outputPath);
                    if (stat.size > 0) {  // Intenta buscar el título desde stderr
                        const match = stderrLog.match(/title\s*:\s*(.+)/i);
                        const title = match ? match[1].trim() : `track-${i + 1}`;

                        extracted.push({
                            file: path.basename(outputPath),
                            track: i,
                            title,
                        });
                    } else {
                        await fs.remove(outputPath);
                    }
                }
                resolve();
            });

            ff.on('error', () => resolve());
        });
    }

    return extracted;
};


    waitForFileToBeAvailable(file, percent = 0.95, timeout = 30000) {
        return new Promise((resolve, reject) => {
            const start = Date.now();

            const check = () => {
                const downloaded = file.downloaded;
                const total = file.length;
                const ratio = downloaded / total;

                if (ratio >= percent) {
                    return resolve(true);
                }

                if (Date.now() - start > timeout) {
                    return reject(new Error('Timeout: File not sufficiently downloaded'));
                }

                setTimeout(check, 500); // revisa cada 0.5 segundos
            };

            check();
        });
    }

    async generateThumbnailSprite(data) {
        try {
        console.log('generating thumbnail')
        const { id, filename, requestId } = data.params;

        if (!this.torrents.has(Number(id))) {
            return process.send({ requestId, success: false, type: 'thumbnail-error', error: 'Magnet ID not found' });
        }

        const torrent = this.torrents.get(Number(id));
        const file = torrent.files.find(f => f.name === filename);

        if (!file) {
            return process.send({ requestId, success: false, type: 'thumbnail-error', error: 'File not found in torrent' });
        }

        file.select();

        const duration = await this.getVideoDuration(file);
        const interval = 15;
        const timestamps = [];

        for (let t = 0, n = 0; t < duration && n < 100; t += interval, n++) {
            if (n > 5) continue;
            
            timestamps.push(t);
        }

        // await this.waitForFileToBeAvailable(file, 0.95);
        // const subtitleFiles = await this.extractSubtitlesWithMeta(file, filename);

        // console.log(subtitleFiles)
        const frameBuffers = await this.extractFrames(file, timestamps);
        const sprites = await this.composeSprites(frameBuffers, 5);
        const savedPaths = await this.saveSprites(sprites, filename);

        const vttFilename = await this.generateImagesVTT(frameBuffers, filename);

        process.send({
            requestId,
            success: true,
            type: 'thumbnail',
            data: {
                sprites: savedPaths,
                folder: 'storage/video-sprites',
            },
            "hasVtt": vttFilename.length > 0,
            "hasSprite": vttFilename.length > 0
        });

            console.log('done')
        } catch (error) {
            console.log('error while generating thumbnail')
            process.send({
                requestId: data.params?.requestId || null,
                success: false,
                type: 'thumbnail-error',
                error: error.message,
            });
        }
    }

}
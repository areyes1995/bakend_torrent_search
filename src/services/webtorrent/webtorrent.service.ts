import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { spawn, ChildProcessWithoutNullStreams } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import { Response } from 'express';

@Injectable()
export class WebTorrentService implements OnModuleInit, OnModuleDestroy {
  private child: any;
  private pendingStreams = new Map<string, (msg: any) => void>();
  private readonly mjsPath = path.resolve(__dirname, './webtorrent.mjs');
  private readonly thumbNails_file = path.resolve(__dirname, './webtorret.thumbnails.mjs');

  private debounceTimers = new Map<string, NodeJS.Timeout>();
  private users_latestParams = new Map<string, any>(); // Guarda último params por usuario

  onModuleInit() {
    this.startChildProcess();
    this.watchForChanges();
  }

  onModuleDestroy() {
    this.stopChildProcess();
  }

  private startChildProcess() {
    //10240
    this.child = spawn('node', ['--max-old-space-size=10240', this.mjsPath], {
      stdio: ['pipe', 'pipe', 'pipe', 'ipc'],
    });

    this.child.stdout.on('data', (data: any) =>
      console.log('[Child stdout]', data.toString()),
    );
    this.child.stderr.on('data', (data: any) =>
      console.error('[Child stderr]', data.toString()),
    );

    this.child.on('message', (msg: any) => {
      const handler = this.pendingStreams.get(msg.requestId);
      if (typeof handler === 'function') handler(msg)
      
        if (!handler) this.pendingStreams.delete(msg.requestId); //for any ghost data leaked

      if (msg?.log) console.log('[Child log]', msg.log);
      if (msg?.error) console.error('[Child error]', msg.error);
    });
  }

  private stopChildProcess() {
    if (this.child) {
      this.child.kill();
      this.child = null;
    }
  }

  private watchForChanges() {
    const filesToWatch = [
      this.mjsPath,
      this.thumbNails_file,
    ];

    filesToWatch.forEach(filePath => {
      fs.watchFile(filePath, () => {
        console.log(`${filePath} changed. Restarting child process...`);
        this.stopChildProcess();
        this.startChildProcess();
      });
    });
  }

  ping(callback: string, params: any): Promise<any> {
    const requestId = crypto.randomUUID();

    return new Promise((resolve, reject) => {
      const handleMessage = (msg: any) => { //controller
        if (msg.requestId != requestId) return;

        this.pendingStreams.delete(requestId);

        resolve(msg);
      };

      this.pendingStreams.set(requestId, handleMessage);

      this.child.send({
        type: callback,
        params: { ...params, requestId },
      });
    });
  }

  async generateThumbnail(params: any, res: Response): Promise<void> {
    const requestId = crypto.randomUUID();
  
    return new Promise((resolve, reject) => {
      const handleMessage = (msg: any) => {
        if (msg.requestId !== requestId) return;
  
        if (msg.type === 'thumbnail') {
          res.setHeader('Content-Type', 'application/json');
          res.json({ success: true, thumbnails: msg.data }); // envía el array completo
          cleanup();
          resolve();
        } else if (msg.type === 'thumbnail-error') {
          res.status(500).json({ success: false, error: msg.error });
          cleanup();
          reject(new Error(msg.error));
        }
      };
  
      const cleanup = () => {
        this.pendingStreams.delete(requestId);
      };
  
      this.pendingStreams.set(requestId, handleMessage);
  
      this.child.send({
        type: 'generateThumbnailSprite',
        params: { ...params, requestId },
      });
    });
  }
  
  async streamFileToClient(params: any, res: Response): Promise<void> {
    const userId = params.userId || 'anonymous';
    const debounceDelay = 300; // ms

    // Cancelar debounce anterior si existe
    if (this.debounceTimers.has(userId)) {
      clearTimeout(this.debounceTimers.get(userId));
    }

    this.users_latestParams.set(userId, { ...params, res });

    // Reprogramar nuevo envío
    const timeout = setTimeout(() => {
      const { res, ...finalParams } = this.users_latestParams.get(userId);
      this._streamFileToClientInternal(finalParams, res);
      this.debounceTimers.delete(userId);
      this.users_latestParams.delete(userId);
    }, debounceDelay);

    this.debounceTimers.set(userId, timeout);
  }

  private _streamFileToClientInternal(params: any, res: Response): void {
    const requestId = crypto.randomUUID();
  
    const onMessage = (msg: any) => {
      if (msg.requestId !== requestId) return;
  
      if (msg.type === 'stream-chunk') {
        const buffer = Buffer.isBuffer(msg.data) ? msg.data : Buffer.from(msg.data.data);
        res.write(buffer);
      } else if (msg.type === 'stream-end') {
        res.end();
        cleanup();
      } else if (msg.type === 'stream-error') {
        res.status(500).send(`Stream error: ${msg.error}`);
        cleanup();
      }
    };
  
    const cleanup = () => {
      this.pendingStreams.delete(requestId);
      // this.child.off('message', onMessage);
    };

    this.pendingStreams.set(requestId, onMessage);
    // this.child.on('message', onMessage); // solo 1 vez por stream
  
    this.child.send({
      type: 'streamFileToClient',
      params: { ...params, requestId },
    });
  }
  
  async streamingServer(req, res, id, filename) {
    try {
      const range = req.headers.range;
      if (!range) {
        return res.status(416).send('Range header is required');
      }
  
      const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
      const rangeStart = parseInt(startStr, 10);
      let rangeEnd = endStr ? parseInt(endStr, 10) : undefined;
  
      if (isNaN(rangeStart)) {
        return res.status(400).send('Invalid range start');
      }
  
      // Obtener info del archivo para calcular tamaño
      const fileInfo = await this.ping('getFileInfo', { id, filename });
      const fileSize = fileInfo?.data?.length;
      const CHUNK_SIZE = 1024 * 1024; // 1MB
  
      if (fileSize === undefined || fileSize === null) {
        res.set({
          'Content-Type': 'video/mp4',
          'Accept-Ranges': 'bytes',
        });
      } else {
        rangeEnd = Math.min(rangeStart + CHUNK_SIZE - 1, fileSize - 1);
  
        if (isNaN(rangeEnd) || rangeEnd >= fileSize || rangeStart > rangeEnd) {
          return res.status(416).send('Invalid range end');
        }
  
        res.writeHead(206, {
          'Content-Range': `bytes ${rangeStart}-${rangeEnd}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': rangeEnd - rangeStart + 1,
          'Content-Type': 'video/mp4',
        });
      }
  
      // Llamada al servicio que se comunica con el proceso hijo
      await this.streamFileToClient(
        { id, filename, rangeStart, rangeEnd, userId: req.query.userID },
        res,
      );
    } catch (error) {
      console.error('Stream error:', error);
      res.status(500).send('Internal server error');
    }
  }
}

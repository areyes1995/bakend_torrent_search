import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { spawn, ChildProcessWithoutNullStreams } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class WebTorrentService implements OnModuleInit, OnModuleDestroy {
  private child: any;
  private readonly mjsPath = path.resolve(__dirname, './webtorrent.mjs');

  onModuleInit() {
    this.startChildProcess();
    this.watchForChanges();
  }

  onModuleDestroy() {
    this.stopChildProcess();
  }

  private startChildProcess() {
    this.child = spawn('node', [this.mjsPath], {
      stdio: ['pipe', 'pipe', 'pipe', 'ipc'],
    });

    // Opcional: para debug
    this.child.stdout.on('data', (data) => console.log('[Child stdout]', data.toString()));
    this.child.stderr.on('data', (data) => console.error('[Child stderr]', data.toString()));

    this.child.on('message', (msg) => {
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
    fs.watchFile(this.mjsPath, () => {
      console.log('webtorrent.mjs changed. Restarting child process...');
      this.stopChildProcess();
      this.startChildProcess();
    });
  }

  ping(callback: string, params: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const handleMessage = (msg: any) => {
        this.child.off('message', handleMessage);
        resolve(msg);
        // if (msg?.success === true) {
        //   this.child.off('message', handleMessage);
        //   resolve(msg);
        // } else if (msg?.success === false) {
        //   this.child.off('message', handleMessage);
        //   reject(msg.error || 'Unknown error');
        // }
      };

      this.child.on('message', handleMessage);
      this.child.send({ type: callback, params });
    });
  }
}

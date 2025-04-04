import { Injectable, Controller, Get } from '@nestjs/common';
import { exec } from 'child_process';
import puppeteer from 'puppeteer';

@Injectable()
export class CurlService {
  executeCurl(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      exec(`curl -s -o /dev/null -w "%{redirect_url}" "${url}"`, (error, stdout, stderr) => {
        if (error) {
          reject(`Error: ${stderr}`);
        }
        resolve(stdout.trim() || "No redirección encontrada");
      });
    });
  }
}

@Injectable()
export class PuppeteerService {
  async getMagnetLink(url: string): Promise<string> {
    const browser = await puppeteer.launch({
      headless: true, // Puedes cambiar a false si quieres ver el navegador en acción
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    try {
      // Establecer un user-agent como el de un navegador real
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      );

      await page.setJavaScriptEnabled(true);

      // Navegar a la página
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      // Esperar a que aparezca el botón
      await page.waitForSelector('button#copy_magnet', { timeout: 15000 });

      // Extraer el magnet link desde el atributo onclick
      const magnetLink = await page.$eval('button#copy_magnet', (button) => {
        const onclickAttr = button.getAttribute('onclick') || '';
        const match = onclickAttr.match(/copy\('([^']+)'/);
        return match ? match[1] : null;
      });

      if (!magnetLink) {
        throw new Error('No se pudo extraer el magnet link');
      }

      return magnetLink;
    } catch (error) {
      return `Error: ${error.message}`;
    } finally {
      await browser.close();
    }
  }
}
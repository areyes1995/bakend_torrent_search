import { Injectable, Controller, Get } from '@nestjs/common';
import { exec } from 'child_process';
import * as puppeteer from 'puppeteer';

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
  private browser: puppeteer.Browser | null = null;

  async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
    }
  }

  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  async setupPage(): Promise<puppeteer.Page> {
    if (!this.browser) {
      throw new Error('Browser not initialized. Call initBrowser() first.');
    }

    const page = await this.browser.newPage();

    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    await page.setJavaScriptEnabled(true);
    return page;
  }

  async getMagnetLinkFromPage(page: puppeteer.Page, url: string): Promise<string> {
    try {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      await page.waitForSelector('button#copy_magnet', { timeout: 15000 });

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
      await page.close(); // Cerramos solo la página, no el navegador
    }
  }

  async getMagnetLink(url: string): Promise<string> {
    await this.initBrowser();
    const page = await this.setupPage();
    return await this.getMagnetLinkFromPage(page, url);
  }

  async getMagnetLinkDirect(url: string): Promise<string> {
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
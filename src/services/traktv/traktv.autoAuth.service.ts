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
  async clickButton(url: string, buttonSelector: string, email: string, password: string) {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();
    
    try {
      await page.goto(url);
      await page.waitForSelector(buttonSelector);
      await page.click(buttonSelector);
      await page.waitForNavigation({ waitUntil: 'networkidle0' });
  
      await page.type('input[name="user[login]"]', email);
      await page.type('input[name="user[password]"]', password);
  
      // if (isLoginPage) {        
        
      //   const loginButton = await page.$('button[type="submit"]');
      //   if (loginButton) {
          // await loginButton.click();
          // await page.waitForNavigation();
          // await browser.close();
          // return 'Inicio de sesión exitoso';
      //   }
      // }
    } catch (error) {
      await browser.close();
      return `Error: ${error.message}`;
    }
  }

}


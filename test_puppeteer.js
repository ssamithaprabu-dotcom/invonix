import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));

  console.log('Navigating to app...');
  await page.goto('http://127.0.0.1:5173', { waitUntil: 'domcontentloaded' }).catch(e => console.log(e));
  
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  console.log('Navigating to invoice preview...');
  await page.goto('http://127.0.0.1:5173/invoices/preview/1?download=true', { waitUntil: 'domcontentloaded' }).catch(e => console.log(e));
  
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  console.log('Done.');
  await browser.close();
})();

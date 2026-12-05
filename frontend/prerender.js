import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';
import http from 'http';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// All routes that should be pre-rendered
const routes = [
  '/',
  '/bates-stamp-court-exhibits',
  '/redact-ssn-from-pdf',
  '/bates-number-discovery-documents',
  '/confidential-stamp-pdf',
  '/redact-bank-account-numbers-pdf',
  '/medical-records-hipaa-pdf-redaction',
  '/law-firm-pdf-exhibit-generator',
  '/guides',
  '/guides/what-is-bates-numbering-in-legal-discovery',
  '/guides/how-to-permanently-redact-pdf-without-metadata-leaks',
  '/guides/federal-court-exhibit-stamping-formatting-rules',
  '/guides/hipaa-and-pii-redaction-checklist-for-paralegals',
  '/privacy-policy',
  '/terms',
  '/about',
  '/contact',
  // Tool pages with /tools/ prefix
  '/tools/bates-stamp-court-exhibits',
  '/tools/redact-ssn-from-pdf',
  '/tools/bates-number-discovery-documents',
  '/tools/confidential-stamp-pdf',
  '/tools/redact-bank-account-numbers-pdf',
  '/tools/medical-records-hipaa-pdf-redaction',
  '/tools/law-firm-pdf-exhibit-generator',
  '/tools',
];

// Simple HTTP server to serve dist folder
function createServer(distDir, port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let filePath = path.join(distDir, req.url === '/' ? '/index.html' : req.url);

      // If no extension, assume it's a route and serve index.html
      if (!path.extname(filePath)) {
        filePath = path.join(distDir, req.url, 'index.html');
      }

      // If still no extension and not index.html, try adding /index.html
      if (!path.extname(filePath) && !filePath.endsWith('index.html')) {
        filePath = path.join(filePath, 'index.html');
      }

      fs.readFile(filePath, (err, data) => {
        if (err) {
          // Try index.html as fallback for SPA routes
          const indexPath = path.join(distDir, 'index.html');
          fs.readFile(indexPath, (err2, data2) => {
            if (err2) {
              res.writeHead(404);
              res.end('Not found');
              return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data2);
            return;
          });
          return;
        }

        const ext = path.extname(filePath);
        const contentType = {
          '.html': 'text/html',
          '.js': 'application/javascript',
          '.css': 'text/css',
          '.json': 'application/json',
          '.png': 'image/png',
          '.jpg': 'image/jpeg',
          '.svg': 'image/svg+xml',
          '.ico': 'image/x-icon',
          '.webmanifest': 'application/manifest+json',
        }[ext] || 'application/octet-stream';

        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
      });
    });

    server.listen(port, () => {
      console.log(`Prerender server running on http://localhost:${port}`);
      resolve(server);
    });

    server.on('error', reject);
  });
}

// Promisify server.close()
function closeServer(server) {
  return new Promise((resolve, reject) => {
    server.close((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

async function prerender() {
  const distDir = path.join(__dirname, 'dist');
  const port = 34567;
  let server = null;
  let browser = null;

  console.log('Starting prerender server...');
  server = await createServer(distDir, port);

  // Try to launch browser (may fail if Chrome not available)
  try {
    // Use the installed Chrome if available, otherwise let puppeteer find it
    const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      executablePath: chromePath || undefined,
    });
  } catch (launchError) {
    // Skip prerendering gracefully if Chrome isn't available (Vercel or local)
    console.warn('Skipping Puppeteer prerender — Chrome not available, falling back to Vite SPA build');
    console.warn('Launch error:', launchError.message);
    try {
      await closeServer(server);
    } catch {}
    process.exit(0);
  }

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    // Capture console messages from the page
    page.on('console', msg => console.log(`  [browser] ${msg.text()}`));
    page.on('pageerror', err => console.error(`  [browser error] ${err.message}`));

    for (const route of routes) {
      const url = `http://localhost:34567${route}`;
      console.log(`Prerendering: ${route}`);

      await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });

      // Wait briefly for React to render (SPA hydration)
      await new Promise(r => setTimeout(r, 2000));

      const html = await page.content();

      // Save to dist folder
      const outputDir = path.join(distDir, route === '/' ? '' : route);
      fs.mkdirSync(outputDir, { recursive: true });

      const outputFile = path.join(outputDir, 'index.html');
      fs.writeFileSync(outputFile, html);
      console.log(`✓ Prerendered: ${route} (${html.length} chars)`);
    }
  } catch (error) {
    console.error('Prerendering failed:', error);
    process.exit(1);
  } finally {
    // Ensure browser and server are always closed
    if (browser) {
      try {
        await browser.close();
      } catch (e) {
        console.error('Error closing browser:', e.message);
      }
    }
    if (server) {
      try {
        await closeServer(server);
      } catch (e) {
        console.error('Error closing server:', e.message);
      }
    }
  }

  console.log('Prerendering complete!');
  process.exit(0);
}

prerender().catch((err) => {
  console.error('Unhandled error:', err);
  process.exit(1);
});
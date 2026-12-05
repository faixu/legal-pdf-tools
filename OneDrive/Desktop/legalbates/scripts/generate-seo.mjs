import fs from 'fs';
import path from 'path';

const SITE_URL = process.env.VITE_SITE_URL || 'https://legal-bates-tool.vercel.app';

const routes = [
  '/',
  '/bates-numbering',
  '/pdf-redaction',
  '/batch-bates-stamp',
  '/remove-pdf-metadata',
  '/bates-numbering-discovery',
  '/foia-redaction-tool',
  '/dsar-redaction-tool',
  '/redact-medical-records',
  '/court-exhibit-stamping',
  '/adobe-acrobat-bates-alternative',
  '/redactable-alternative',
];

function generateSitemap() {
  const today = new Date().toISOString().split('T')[0];

  const urls = routes.map(route => {
    const priority = route === '/' ? '1.0' : '0.8';
    const changefreq = 'weekly';
    return `  <url>
    <loc>${SITE_URL}${route}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

function generateRobotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml

# Legal PDF Tool - 100% Client-Side PDF Processing
# All routes are static and indexable
`;
}

function main() {
  const publicDir = path.resolve('public');
  const distDir = path.resolve('dist');

  // Ensure public directory exists
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  // Generate sitemap.xml
  const sitemap = generateSitemap();
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
  console.log('Generated public/sitemap.xml');

  // Generate robots.txt
  const robots = generateRobotsTxt();
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots);
  console.log('Generated public/robots.txt');

  // Also copy to dist if it exists (for preview)
  if (fs.existsSync(distDir)) {
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);
    fs.writeFileSync(path.join(distDir, 'robots.txt'), robots);
    console.log('Copied to dist/');
  }

  console.log(`\nSite URL: ${SITE_URL}`);
  console.log(`Routes: ${routes.length}`);
  console.log('\nSEO generation complete!');
}

main();
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOL_CATEGORIES, getActiveTools } from '../../packages/shared/src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');

const resolvedOrigin =
  process.env.VITE_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : '') ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
  'https://alp-tools.vercel.app';

const baseUrl = resolvedOrigin.replace(/\/$/, '');

const staticRoutes = [
  '/',
  '/tools',
  '/about',
  '/changelog',
  '/contact',
  '/faq',
  '/blog',
  '/pricing',
  '/privacy-policy',
  '/terms-and-conditions',
  '/cookie-policy',
  '/refund-policy',
  '/disclaimer',
  '/accessibility',
  '/status',
];

const categoryRoutes = TOOL_CATEGORIES.filter((c) => c.isActive).map((c) => `/tools/${c.slug}`);
const toolRoutes = getActiveTools().map((t) => `/tools/${t.category}/${t.slug}`);

const allRoutes = [...staticRoutes, ...categoryRoutes, ...toolRoutes];
const today = new Date().toISOString().slice(0, 10);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (route) => `  <url>
    <loc>${baseUrl}${route}</loc>
    <lastmod>${today}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /business
Disallow: /admin
Disallow: /search
Disallow: /auth
Disallow: /login
Disallow: /register

Sitemap: ${baseUrl}/sitemap.xml
`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots, 'utf8');
console.log(`Generated sitemap.xml (${allRoutes.length} URLs) and robots.txt for ${baseUrl}.`);

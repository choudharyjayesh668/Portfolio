import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { loadDefaultPullRequests } from './server/prLoader.js';
import { loadDefaultCodingActivity } from './server/activityLoader.js';

function portfolioApiPlugin(): Plugin {
  return {
    name: 'portfolio-api-middleware',
    configureServer(server) {
      server.middlewares.use('/api/prs', async (_req, res) => {
        const payload = await loadDefaultPullRequests();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=60');
        res.end(JSON.stringify(payload));
      });

      server.middlewares.use('/api/activity', async (_req, res) => {
        const payload = await loadDefaultCodingActivity();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=60');
        res.end(JSON.stringify(payload));
      });
    },
    transformIndexHtml(html) {
      const defaultProdOrigin =
        process.env.VERCEL_ENV === 'production' ? 'https://jayesh-choudhary.vercel.app' : '';
      const origin = (process.env.SITE_ORIGIN || defaultProdOrigin).replace(/\/+$/, '');
      const ogImageUrl = origin ? `${origin}/og-image.svg` : '/og-image.svg';
      const canonicalTag = origin
        ? `<link rel="canonical" href="${origin}/" />\n    <meta property="og:url" content="${origin}/" />`
        : '';
      return html
        .replaceAll('__OG_IMAGE_URL__', ogImageUrl)
        .replace('__CANONICAL_TAG__', canonicalTag);
    },
  };
}

export default defineConfig({
  plugins: [react(), portfolioApiPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [new URL('./src/test/setup.ts', import.meta.url).pathname],
  },
});

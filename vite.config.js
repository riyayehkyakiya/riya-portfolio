import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { NOT_FOUND_META, SEO_ROUTES, renderSeoHead } from './src/seo/routes.js';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SEO_BLOCK_RE = /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/;

function replaceSeoBlock(html, replacement) {
  if (!SEO_BLOCK_RE.test(html)) {
    throw new Error('Missing <!-- SEO:START --> / <!-- SEO:END --> markers in dist/index.html');
  }
  return html.replace(
    SEO_BLOCK_RE,
    () => `<!-- SEO:START -->\n${replacement}\n    <!-- SEO:END -->`,
  );
}

function seoStaticRoutesPlugin(base) {
  return {
    name: 'seo-static-routes',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(ROOT_DIR, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) {
        throw new Error(`Expected built index.html at ${indexPath}`);
      }

      const templateHtml = fs.readFileSync(indexPath, 'utf8');
      const homeRoute = SEO_ROUTES.find((route) => route.path === '/');

      if (base === '/') {
        const homeHtml = replaceSeoBlock(
          templateHtml,
          renderSeoHead(homeRoute, { includeJsonLd: true }),
        );
        fs.writeFileSync(indexPath, homeHtml, 'utf8');

        for (const route of SEO_ROUTES) {
          if (route.path === '/') continue;
          const routeDir = path.join(distDir, route.path.replace(/^\/|\/$/g, ''));
          fs.mkdirSync(routeDir, { recursive: true });
          const routeHtml = replaceSeoBlock(
            templateHtml,
            renderSeoHead(route, { includeJsonLd: false }),
          );
          fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml, 'utf8');
        }

        const notFoundHtml = replaceSeoBlock(
          templateHtml,
          renderSeoHead(NOT_FOUND_META, { includeJsonLd: false }),
        );
        fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');
      } else {
        const previewHtml = replaceSeoBlock(
          templateHtml,
          renderSeoHead(homeRoute, {
            includeJsonLd: false,
            robotsOverride: 'noindex, nofollow',
          }),
        );
        fs.writeFileSync(indexPath, previewHtml, 'utf8');
        fs.writeFileSync(path.join(distDir, '404.html'), previewHtml, 'utf8');
      }
    },
  };
}

const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [react(), seoStaticRoutesPlugin(base)],
  server: {
    port: 5173,
  },
});

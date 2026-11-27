import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.nikolazvoisson.com',
  trailingSlash: 'always',
  outDir: process.env.PORTFOLIO_LOCAL === '1' ? './dist-local' : './dist',
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});

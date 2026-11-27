import type { APIRoute } from 'astro';
import { canRequestQuote } from '../data/form-config';
import { projects, site } from '../data/site';

export const GET: APIRoute = () => {
  const quotes = canRequestQuote(import.meta.env.DEV || process.env.PORTFOLIO_LOCAL === '1');
  const paths = ['/', '/projets/', '/edinamic/', '/about/', '/contact/', ...(quotes ? ['/devis/'] : []), '/legal/', '/confidentialite/', ...projects.map(({slug}) => `/projets/${slug}/`)];
  const entries = paths.map((path) => `  <url><loc>${site.origin}${path}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

import type { APIRoute } from 'astro';
import { projects, site } from '../data/site';

export const GET: APIRoute = () => {
  const paths = ['/', '/projets/', '/edinamic/', '/about/', '/contact/', '/devis/', '/legal/', '/confidentialite/', ...projects.map(({slug}) => `/projets/${slug}/`)];
  const entries = paths.map((path) => `  <url><loc>${site.origin}${path}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

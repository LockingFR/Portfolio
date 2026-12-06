import type { APIRoute } from 'astro';
import { portfolioPaths } from '../data/locales';
import { projects } from '../data/projects';
import { site } from '../data/site';

export const GET: APIRoute = () => {
  const paths = [
    ...Object.values(portfolioPaths.fr),
    ...Object.values(portfolioPaths.en),
    '/legal/', '/confidentialite/',
    ...projects.flatMap(({ slug }) => [`/projets/${slug}/`, `/en/projects/${slug}/`]),
  ];
  const entries = paths.map((path) => `  <url><loc>${site.origin}${path}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

export type Language = 'fr' | 'en';

export const portfolioPaths = {
  fr: { home: '/', projects: '/projets/', about: '/about/', contact: '/contact/' },
  en: { home: '/en/', projects: '/en/projects/', about: '/en/about/', contact: '/en/contact/' },
};

export function alternatePaths(path: string) {
  for (const key of Object.keys(portfolioPaths.fr) as (keyof typeof portfolioPaths.fr)[]) {
    if (path === portfolioPaths.fr[key] || path === portfolioPaths.en[key]) {
      return { fr: portfolioPaths.fr[key], en: portfolioPaths.en[key] };
    }
  }
  const match = path.match(/^\/(?:projets|en\/projects)\/([a-z0-9-]+)\/$/);
  if (match) return { fr: `/projets/${match[1]}/`, en: `/en/projects/${match[1]}/` };
}

import { site } from './site.ts';

export function isHostedPreview() {
  return process.env.VERCEL_ENV === 'preview';
}

export function previewFormOrigin() {
  const value = process.env.PREVIEW_FORM_ORIGIN;
  if (!value) return undefined;

  try {
    const url = new URL(value);
    const productionHost = new URL(site.origin).hostname;
    if (url.protocol === 'https:' && url.origin === value &&
        url.hostname !== productionHost && url.hostname !== productionHost.replace(/^www\./, '')) {
      return value;
    }
  } catch {
    return undefined;
  }
}

export function canRequestQuote(local: boolean) {
  if (local) return true;
  if (isHostedPreview()) return Boolean(previewFormOrigin());
  return process.env.EDINAMIC_QUOTES_ENABLED === 'true';
}

export function canShowContactEmail() {
  return !isHostedPreview() || !previewFormOrigin();
}

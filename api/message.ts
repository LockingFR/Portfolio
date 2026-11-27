import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { canRequestQuote, isHostedPreview, previewFormOrigin } from '../src/data/form-config.ts';
import { englishMessages, messages, otherService } from '../src/data/inquiry.ts';
import { services, site } from '../src/data/site.ts';

type Outcome = keyof typeof messages;

const maxBytes = 40_000;
const limitSeconds = 600;
const maxRequests = 10;
let localRate = { count: 0, expires: 0 };
const serviceNames = new Map(services.map(({ key, name }) => [key, name]));
serviceNames.set('autre', otherService);

function reply(request: Request, outcome: Outcome, status: number, retryAfter?: number) {
  const english = new URL(request.url).searchParams.get('lang') === 'en';
  const content = english ? englishMessages : messages;
  const headers = new Headers({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  if (retryAfter) headers.set('Retry-After', String(retryAfter));
  if (request.headers.get('accept')?.includes('application/json')) {
    return Response.json({ message: content[outcome] }, { status, headers });
  }
  const route = english ? '/en/contact/status' : '/contact/suivi';
  headers.set('Location', `${route}/${outcome}/`);
  return new Response(null, { status: 303, headers });
}

async function readFields(request: Request) {
  const fields = ['kind', 'name', 'email', 'message', 'website', 'service', 'cf-turnstile-response'];
  if (!request.body || Number(request.headers.get('content-length')) > maxBytes) return null;
  const reader = request.body.getReader();
  let size = 0;
  let text = '';
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  const entries = new URLSearchParams(text);
  if ([...entries.keys()].some((key) => !fields.includes(key) || entries.getAll(key).length > 1)) return null;
  return entries;
}

function isMailbox(value: string | undefined): value is string {
  if (!value || value.length > 254) return false;
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  const labels = domain.split('.');
  return local.length <= 64 && /^[a-z0-9_!#$%&'*+/=?^`{|}~-]+(?:\.[a-z0-9_!#$%&'*+/=?^`{|}~-]+)*$/i.test(local) &&
    labels.length >= 2 && labels.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

function localDelay() {
  const now = Date.now();
  if (localRate.expires <= now) localRate = { count: 0, expires: now + limitSeconds * 1000 };
  localRate.count++;
  return localRate.count > maxRequests ? Math.ceil((localRate.expires - now) / 1000) : 0;
}

async function rateLimitDelay(url: string, token: string, key: string) {
  const command = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return {n,redis.call('TTL',KEYS[1])}";
  if (new URL(url).protocol !== 'https:') throw new Error('Invalid redis URL');
  const response = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(['EVAL', command, 1, key, String(limitSeconds)]),
    signal: AbortSignal.timeout(3000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Rate limiter unavailable');
  const { result } = await response.json();
  if (!Array.isArray(result) || result.length !== 2) throw new Error('Invalid rate-limit response');
  const [count, ttl] = result;
  if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(ttl) || ttl < 0 || ttl > limitSeconds) {
    throw new Error('Invalid rate-limit values');
  }
  return count > maxRequests ? Math.max(1, ttl) : 0;
}

async function verifyChallenge(secret: string, token: string, hostname: string) {
  if (!token || token.length > 2048) return false;
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(4000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Challenge verification unavailable');
  const result = await response.json();
  return result.success === true && result.action === 'inquiry' && result.hostname === hostname;
}

async function send(request: Request) {
  const hosted = process.env.VERCEL === '1';
  const local = process.env.PORTFOLIO_LOCAL === '1' && !hosted;
  const preview = hosted && isHostedPreview();
  const production = hosted && process.env.VERCEL_ENV === 'production';
  const expectedOrigin = local ? new URL(request.url).origin : preview ? previewFormOrigin() : production ? site.origin : undefined;
  if (!expectedOrigin) return reply(request, 'unavailable', 503);
  if (request.headers.get('origin') !== expectedOrigin || request.headers.get('sec-fetch-site') === 'cross-site') {
    return reply(request, 'forbidden', 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/x-www-form-urlencoded') {
    return reply(request, 'invalid', 415);
  }

  try {
    const fields = await readFields(request);
    if (!fields) return reply(request, 'invalid', 400);
    const kind = fields.get('kind');
    const quote = kind === 'quote';
    const name = fields.get('name')?.trim() ?? '';
    const email = fields.get('email')?.trim();
    const message = fields.get('message')?.trim() ?? '';
    const service = serviceNames.get(fields.get('service') ?? '');

    if (
      fields.get('website') || (kind !== 'quote' && kind !== 'contact') || (quote && !service) ||
      name.length < 2 || name.length > 100 || /[\x00-\x1f\x7f]/.test(name) ||
      !isMailbox(email) || message.length < 20 || message.length > 3000
    ) return reply(request, 'invalid', 422);

    if (quote && !canRequestQuote(local)) return reply(request, 'quoteClosed', 503);

    if (local) {
      const retryAfter = localDelay();
      return retryAfter ? reply(request, 'limited', 429, retryAfter) : reply(request, 'preview', 200);
    }

    const { TURNSTILE_SECRET_KEY, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, RATE_LIMIT_SALT,
      RESEND_API_KEY, CONTACT_FROM, CONTACT_TO, CONTACT_TEST_TO } = process.env;
    const to = preview ? CONTACT_TEST_TO : CONTACT_TO;
    const client = request.headers.get('x-vercel-forwarded-for')?.trim() ?? '';
    if (!TURNSTILE_SECRET_KEY || !UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN ||
      !RATE_LIMIT_SALT || !RESEND_API_KEY || !isMailbox(CONTACT_FROM) || !isMailbox(to) || !isIP(client) ||
      (preview && [site.email, CONTACT_TO?.toLowerCase()].includes(to.toLowerCase()))) {
      return reply(request, 'unavailable', 503);
    }

    const digest = createHmac('sha256', RATE_LIMIT_SALT).update(client).digest('hex');
    const key = `portfolio:message:${preview ? 'preview' : 'production'}:${digest}`;
    const retryAfter = await rateLimitDelay(UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, key);
    if (retryAfter) return reply(request, 'limited', 429, retryAfter);

    const captcha = fields.get('cf-turnstile-response') ?? '';
    if (!await verifyChallenge(TURNSTILE_SECRET_KEY, captcha, new URL(expectedOrigin).hostname)) {
      return reply(request, 'challenge', 422);
    }

    const subject = quote ? 'E-DInamic · Nouvelle demande de devis' : 'Portfolio · Nouveau message';
    const delivery = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [to],
        reply_to: email,
        subject: preview ? `[RECETTE] ${subject}` : subject,
        text: [`Nom : ${name}`, `E-mail : ${email}`, ...(quote ? [`Prestation : ${service}`] : []), '', message].join('\n'),
      }),
      signal: AbortSignal.timeout(5000),
      redirect: 'error',
    });
    if (!delivery.ok) return reply(request, 'unavailable', 503);
    const result = await delivery.json();
    return typeof result.id === 'string' && result.id ? reply(request, 'sent', 200) : reply(request, 'unavailable', 503);
  } catch {
    return reply(request, 'unavailable', 503);
  }
}

export default {
  fetch(request: Request) {
    if (request.method === 'POST') return send(request);
    return new Response(null, { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } });
  },
};

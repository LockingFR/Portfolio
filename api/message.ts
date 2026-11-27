import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { messages } from '../src/data/inquiry.ts';
import { services, site } from '../src/data/site.ts';

type Outcome = keyof typeof messages;

const maxBytes = 40_000;
const limitSeconds = 600;
const localRequests = new Map<string, { count: number; expires: number }>();
const serviceNames = new Map(services.map(({ key, name }) => [key, name]));
serviceNames.set('autre', 'Plusieurs prestations ou autre besoin');

function reply(request: Request, outcome: Outcome, status: number) {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  if (status === 429) headers.set('Retry-After', String(limitSeconds));
  if (request.headers.get('accept')?.includes('application/json')) {
    return Response.json({ message: messages[outcome] }, { status, headers });
  }
  headers.set('Location', `/contact/suivi/${outcome}/`);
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

function localLimit(client: string) {
  const now = Date.now();
  for (const [key, value] of localRequests) {
    if (value.expires < now) localRequests.delete(key);
  }
  const current = localRequests.get(client) ?? { count: 0, expires: now + limitSeconds * 1000 };
  current.count++;
  localRequests.set(client, current);
  return current.count <= 10;
}

async function allowRequest(url: string, token: string, key: string) {
  const command = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n";
  if (new URL(url).protocol !== 'https:') throw new Error('Invalid redis URL');
  const response = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(['EVAL', command, 1, `portfolio:message:${key}`, String(limitSeconds)]),
    signal: AbortSignal.timeout(3000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Rate limiter unavailable');
  const { result } = await response.json();
  if (!Number.isSafeInteger(result)) throw new Error('Invalid rate-limit response');
  return result <= 10;
}

async function verifyChallenge(secret: string, token: string) {
  if (!token || token.length > 2048) return false;
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token }),
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error('Challenge verification unavailable');
  const result = await response.json();
  return result.success === true && result.action === 'inquiry' && result.hostname === new URL(site.origin).hostname;
}

async function send(request: Request) {
  const local = process.env.PORTFOLIO_LOCAL === '1' && process.env.VERCEL !== '1';
  const url = new URL(request.url);
  const expectedOrigin = local ? url.origin : site.origin;
  if (request.headers.get('origin') !== expectedOrigin || request.headers.get('sec-fetch-site') === 'cross-site') {
    return reply(request, 'forbidden', 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/x-www-form-urlencoded') {
    return reply(request, 'invalid', 415);
  }

  try {
    const fields = await readFields(request);
    if (!fields) return reply(request, 'invalid', 400);
    const quote = fields.get('kind') === 'quote';
    const kind = fields.get('kind');
    const name = fields.get('name')?.trim() ?? '';
    const email = fields.get('email')?.trim() ?? '';
    const message = fields.get('message')?.trim() ?? '';
    const service = serviceNames.get(fields.get('service') ?? '');

    if (fields.get('website')) return reply(request, 'invalid', 422);
    if (
      (kind !== 'quote' && kind !== 'contact') || (quote && !service) ||
      name.length < 2 || name.length > 100 || /[\x00-\x1f\x7f]/.test(name) ||
      email.length > 254 || !/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(email) ||
      message.length < 20 || message.length > 3000
    ) return reply(request, 'invalid', 422);

    if (local) {
      return localLimit('loopback') ? reply(request, 'preview', 200) : reply(request, 'limited', 429);
    }

    const { TURNSTILE_SECRET_KEY, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, RATE_LIMIT_SALT, RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } = process.env;
    const client = request.headers.get('x-vercel-forwarded-for')?.trim() ?? '';
    if (!TURNSTILE_SECRET_KEY || !UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN ||
      !RATE_LIMIT_SALT || !RESEND_API_KEY || !CONTACT_FROM || !CONTACT_TO || !isIP(client)) {
      return reply(request, 'unavailable', 503);
    }

    const key = createHmac('sha256', RATE_LIMIT_SALT).update(client).digest('hex');
    if (!await allowRequest(UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, key)) {
      return reply(request, 'limited', 429);
    }
    const captcha = fields.get('cf-turnstile-response') ?? '';
    if (!await verifyChallenge(TURNSTILE_SECRET_KEY, captcha)) {
      return reply(request, 'challenge', 422);
    }

    const delivery = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO],
        reply_to: email,
        subject: quote ? 'E-DInamic · Nouvelle demande de devis' : 'Portfolio · Nouveau message',
        text: [`Nom : ${name}`, `E-mail : ${email}`, ...(quote ? [`Prestation : ${service}`] : []), '', message].join('\n'),
      }),
      signal: AbortSignal.timeout(5000),
    });
    return delivery.ok ? reply(request, 'sent', 200) : reply(request, 'unavailable', 503);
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

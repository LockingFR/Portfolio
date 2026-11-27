import assert from 'node:assert/strict';
import { after, beforeEach, test } from 'node:test';
import handler from '../api/message.ts';

const production = 'https://www.nikolazvoisson.com';
const preview = 'https://preprod.example.test';
const local = 'http://127.0.0.1:4327';
const variables = {
  VERCEL: '1', VERCEL_ENV: 'production', EDINAMIC_QUOTES_ENABLED: 'true',
  PORTFOLIO_LOCAL: undefined, PREVIEW_FORM_ORIGIN: preview,
  TURNSTILE_SECRET_KEY: 'mock-turnstile-secret',
  UPSTASH_REDIS_REST_URL: 'https://redis.example.test',
  UPSTASH_REDIS_REST_TOKEN: 'mock-redis-secret', RATE_LIMIT_SALT: 'mock-rate-limit-secret',
  RESEND_API_KEY: 'mock-resend-secret', CONTACT_FROM: 'sender@example.test',
  CONTACT_TO: 'production@example.test', CONTACT_TEST_TO: 'qa@example.test',
};
const previous = Object.fromEntries(Object.keys(variables).map((key) => [key, process.env[key]]));
const originalFetch = globalThis.fetch;
const hosts = ['redis.example.test', 'challenges.cloudflare.com', 'api.resend.com'];

let calls;
let limiter;
let verification;
let delivery;

function setEnv(values) {
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

beforeEach(() => {
  setEnv(variables);
  calls = [];
  limiter = { result: [1, 600] };
  verification = { success: true, action: 'inquiry', hostname: new URL(production).hostname };
  delivery = { id: 'mock-message-id' };
  globalThis.fetch = async (url, options) => {
    const host = new URL(url).hostname;
    calls.push({ host, options });
    assert.equal(options.method, 'POST');
    assert.equal(options.redirect, 'error');
    if (host === hosts[0]) return Response.json(limiter);
    if (host === hosts[1]) return Response.json(verification);
    if (host === hosts[2]) return Response.json(delivery);
    assert.fail('Unexpected provider destination');
  };
});
after(() => {
  setEnv(previous);
  globalThis.fetch = originalFetch;
});

function submit({ origin = production, headers = {}, fields = {}, raw, english = false } = {}) {
  const request = new Request(origin + '/api/message/' + (english ? '?lang=en' : ''), {
    method: 'POST',
    headers: {
      origin, accept: 'application/json', 'x-vercel-forwarded-for': '192.0.2.12',
      'content-type': 'application/x-www-form-urlencoded', ...headers,
    },
    body: raw ?? new URLSearchParams({
      kind: 'quote', service: 'web', name: 'Recette locale', email: 'recette+quote@example.test',
      message: 'Message fictif pour la recette finale du portfolio.',
      'cf-turnstile-response': 'mock-token', ...fields,
    }),
  });
  return handler.fetch(request);
}

function observed() {
  return calls.map(({ host }) => host);
}

test('production refuses quotes before activation without calling a provider', async () => {
  setEnv({ EDINAMIC_QUOTES_ENABLED: 'false' });
  assert.equal((await submit()).status, 503);
  assert.deepEqual(observed(), []);
});

test('production contact remains independent of quote activation', async () => {
  setEnv({ EDINAMIC_QUOTES_ENABLED: 'false' });
  assert.equal((await submit({ fields: { kind: 'contact' } })).status, 200);
  assert.deepEqual(observed(), hosts);
  assert.equal(JSON.parse(calls[2].options.body).subject, 'Portfolio · Nouveau message');
});

test('production uses a single configured recipient and sends text only', async () => {
  const response = await submit({ fields: { message: 'Texte fictif avec des caractères < > & et é.' } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(observed(), hosts);
  const command = JSON.parse(calls[0].options.body);
  assert.match(command[3], /^portfolio:message:production:[a-f0-9]{64}$/);
  assert.equal(command[4], '600');
  assert.equal(calls[1].options.body.has('remoteip'), false);
  const message = JSON.parse(calls[2].options.body);
  assert.deepEqual(message.to, ['production@example.test']);
  assert.equal(message.reply_to, 'recette+quote@example.test');
  assert.match(message.text, /Prestation : Création et refonte de sites/);
  assert.match(message.text, /< > & et é/);
  assert.equal(Object.hasOwn(message, 'html'), false);
});

test('preview uses the configured origin and delivery test mailbox with a distinct Redis key', async () => {
  setEnv({ VERCEL_ENV: 'preview', EDINAMIC_QUOTES_ENABLED: undefined });
  verification.hostname = new URL(preview).hostname;
  assert.equal((await submit({ origin: preview })).status, 200);
  assert.deepEqual(observed(), hosts);
  const message = JSON.parse(calls[2].options.body);
  assert.deepEqual(message.to, ['qa@example.test']);
  assert.match(message.subject, /^\[RECETTE\]/);
  assert.match(JSON.parse(calls[0].options.body)[3], /^portfolio:message:preview:/);
});

test('preview cannot reuse the production origin', async () => {
  setEnv({ VERCEL_ENV: 'preview', PREVIEW_FORM_ORIGIN: production });
  assert.equal((await submit()).status, 503);
  assert.deepEqual(observed(), []);
});

test('preview fails closed when the test mailbox equals the production or public mailbox', async () => {
  setEnv({ VERCEL_ENV: 'preview', CONTACT_TEST_TO: 'Production@example.test' });
  assert.equal((await submit({ origin: preview })).status, 503);
  setEnv({ CONTACT_TEST_TO: 'contact@nikolazvoisson.com' });
  assert.equal((await submit({ origin: preview })).status, 503);
  setEnv({ CONTACT_TEST_TO: undefined });
  assert.equal((await submit({ origin: preview })).status, 503);
  assert.deepEqual(observed(), []);
});

test('untrusted origins are refused before processing', async () => {
  assert.equal((await submit({ origin: 'https://other.example.test' })).status, 403);
  assert.equal((await submit({ headers: { 'sec-fetch-site': 'cross-site' } })).status, 403);
  assert.deepEqual(observed(), []);
});

test('reply-to, sender and recipient must each be a single mailbox', async () => {
  assert.equal((await submit({ fields: { email: 'reply@example.test,\r\ncopy@example.test' } })).status, 422);
  setEnv({ CONTACT_TO: 'one@example.test,two@example.test' });
  assert.equal((await submit()).status, 503);
  setEnv({ CONTACT_TO: 'one@example.test', CONTACT_FROM: 'Display <sender@example.test>' });
  assert.equal((await submit()).status, 503);
  assert.deepEqual(observed(), []);
});

test('provider configuration and trusted client IP are both required', async () => {
  assert.equal((await submit({ headers: { 'x-vercel-forwarded-for': '' } })).status, 503);
  setEnv({ RESEND_API_KEY: undefined });
  assert.equal((await submit()).status, 503);
  assert.deepEqual(observed(), []);
});

test('refuses malformed and extraneous form fields', async () => {
  assert.equal((await submit({ fields: { service: 'unsupported' } })).status, 422);
  assert.equal((await submit({ fields: { message: 'Court' } })).status, 422);
  assert.equal((await submit({ fields: { website: 'test' } })).status, 422);
  assert.equal((await submit({ fields: { role: 'extraneous' } })).status, 400);
  assert.equal((await submit({ raw: 'kind=contact&kind=quote' })).status, 400);
  assert.deepEqual(observed(), []);
});

test('refuses overlong bodies, unsupported types and methods', async () => {
  assert.equal((await submit({ raw: 'message=' + 'x'.repeat(40_001) })).status, 400);
  assert.equal((await submit({ headers: { 'content-type': 'application/json' } })).status, 415);
  assert.equal((await handler.fetch(new Request(production + '/api/message/'))).status, 405);
  assert.deepEqual(observed(), []);
});

test('limits the number of requests and reports the remaining wait', async () => {
  limiter = { result: [11, 52] };
  const response = await submit();
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('retry-after'), '52');
  assert.deepEqual(observed(), [hosts[0]]);
});

test('a broken quota provider prevents mail delivery', async () => {
  limiter = { error: 'mock-error' };
  assert.equal((await submit()).status, 503);
  assert.deepEqual(observed(), [hosts[0]]);
});

test('requires the Turnstile token, action and hostname for each environment', async () => {
  assert.equal((await submit({ fields: { 'cf-turnstile-response': '' } })).status, 422);
  assert.deepEqual(observed(), [hosts[0]]);
  verification.hostname = 'wrong.example.test';
  assert.equal((await submit()).status, 422);
  verification.hostname = new URL(production).hostname;
  verification.action = 'wrong';
  assert.equal((await submit()).status, 422);
  verification.action = 'inquiry';
  verification.success = false;
  assert.equal((await submit()).status, 422);
  assert.equal(observed().includes(hosts[2]), false);
});

test('a provider error or a missing provider ID is not reported as accepted', async () => {
  delivery = {};
  assert.equal((await submit()).status, 503);
  globalThis.fetch = async (url) => {
    const host = new URL(url).hostname;
    if (host === hosts[0]) return Response.json(limiter);
    if (host === hosts[1]) return Response.json(verification);
    return new Response(null, { status: 502 });
  };
  assert.equal((await submit()).status, 503);
});

test('local simulation returns a success page without calling external providers', async () => {
  setEnv({ VERCEL: undefined, VERCEL_ENV: undefined, PORTFOLIO_LOCAL: '1', EDINAMIC_QUOTES_ENABLED: 'false' });
  const response = await submit({ origin: local, headers: { accept: 'text/html' } });
  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), '/contact/suivi/preview/');
  assert.deepEqual(observed(), []);
});

test('a local flag cannot bypass hosted production checks', async () => {
  setEnv({ PORTFOLIO_LOCAL: '1', EDINAMIC_QUOTES_ENABLED: 'false' });
  assert.equal((await submit()).status, 503);
  assert.deepEqual(observed(), []);
});

test('the other service is accepted without inventing a selected category', async () => {
  assert.equal((await submit({ fields: { service: 'autre' } })).status, 200);
  assert.match(JSON.parse(calls[2].options.body).text, /Autre \/ Je ne sais pas encore/);
});

test('English contact receives localized confirmation and errors', async () => {
  setEnv({ VERCEL: undefined, VERCEL_ENV: undefined, PORTFOLIO_LOCAL: '1' });
  const contact = { kind: 'contact' };
  const json = await submit({ origin: local, english: true, fields: contact });
  assert.match((await json.json()).message, /No email was sent/);
  const html = await submit({ origin: local, english: true, fields: contact, headers: { accept: 'text/html' } });
  assert.equal(html.headers.get('location'), '/en/contact/status/preview/');
  const bad = await submit({ origin: local, english: true, fields: { ...contact, email: 'invalid' } });
  assert.equal(bad.status, 422);
  assert.match((await bad.json()).message, /Check the required fields/);
  assert.deepEqual(observed(), []);
});

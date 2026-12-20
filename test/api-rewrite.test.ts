import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { onRequest, onRequestPost, __resetRateLimitForTests } from '../functions/api/rewrite.ts';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  __resetRateLimitForTests();
});

const env = { AI_BASE_URL: 'https://llm.example.com/v1', AI_API_KEY: 'secret-key', AI_MODEL: 'qwen-plus' };
const body = { text: '你好，报价多少', language: 'zh-CN', kind: 'email', tone: 'professional' };

function req(payload: unknown, method = 'POST', ip = '1.1.1.1') {
  return new Request('https://tools.example.com/api/rewrite', {
    method,
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip },
    body: method === 'POST' ? JSON.stringify(payload) : undefined,
  });
}

test('503 ai_not_configured when server key is missing', async () => {
  const res = await onRequestPost({ request: req(body), env: {} });
  assert.equal(res.status, 503);
  const data = await res.json();
  assert.equal(data.error, 'ai_not_configured');
});

test('400 invalid_json and validation errors', async () => {
  const bad = new Request('https://x/api/rewrite', { method: 'POST', body: 'not json', headers: { 'cf-connecting-ip': '1.1.1.2' } });
  assert.equal((await onRequestPost({ request: bad, env })).status, 400);
  const r1 = await onRequestPost({ request: req({ ...body, text: '  ' }, 'POST', '1.1.1.3'), env });
  assert.equal(r1.status, 400);
  assert.equal((await r1.json()).error, 'empty_text');
  const r2 = await onRequestPost({ request: req({ ...body, text: 'a'.repeat(5000) }, 'POST', '1.1.1.4'), env });
  assert.equal(r2.status, 413);
  const r3 = await onRequestPost({ request: req({ ...body, kind: 'x' }, 'POST', '1.1.1.5'), env });
  assert.equal(r3.status, 400);
});

test('GET is rejected with 405', async () => {
  const res = await onRequest({ request: req(null, 'GET'), env });
  assert.equal(res.status, 405);
});

test('success calls the configured OpenAI-compatible endpoint and returns text', async () => {
  let called: any = null;
  globalThis.fetch = (async (url: any, init: any) => {
    called = { url: String(url), init };
    return new Response(JSON.stringify({ choices: [{ message: { content: '```\nSubject: Quote\n\nHello,\nCould you share the price?\n```' } }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as any;
  const res = await onRequestPost({ request: req(body), env });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.text, 'Subject: Quote\n\nHello,\nCould you share the price?');
  assert.equal(called.url, 'https://llm.example.com/v1/chat/completions');
  assert.equal(called.init.method, 'POST');
  assert.equal(called.init.headers.authorization, 'Bearer secret-key');
  const sent = JSON.parse(called.init.body);
  assert.equal(sent.model, 'qwen-plus');
  assert.equal(sent.stream, false);
  assert.equal(sent.messages.length, 2);
  assert.match(sent.messages[1].content, /你好，报价多少/);
  // key never appears in the response
  assert.ok(!JSON.stringify(data).includes('secret-key'));
});

test('default model and base URL are used when env omits them', async () => {
  let called: any = null;
  globalThis.fetch = (async (url: any, init: any) => {
    called = { url: String(url), init };
    return new Response(JSON.stringify({ choices: [{ message: { content: 'Hello' } }] }), { status: 200 });
  }) as any;
  const res = await onRequestPost({ request: req(body, 'POST', '2.2.2.2'), env: { AI_API_KEY: 'k' } });
  assert.equal(res.status, 200);
  assert.equal(called.url, 'https://api.openai.com/v1/chat/completions');
  assert.equal(JSON.parse(called.init.body).model, 'gpt-4o-mini');
});

test('upstream 401 becomes 502 ai_unavailable, 429 passes through, 500 becomes 502', async () => {
  const respond = (status: number, payload: unknown) =>
    (async () => new Response(JSON.stringify(payload), { status })) as any;

  globalThis.fetch = respond(401, { error: { message: 'invalid api key' } });
  let r = await onRequestPost({ request: req(body, 'POST', '3.3.3.1'), env });
  assert.equal(r.status, 502);
  let d = await r.json();
  assert.equal(d.error, 'ai_unavailable');
  assert.ok(!JSON.stringify(d).includes('secret-key'));

  globalThis.fetch = respond(429, { error: { message: 'slow down' } });
  r = await onRequestPost({ request: req(body, 'POST', '3.3.3.2'), env });
  assert.equal(r.status, 429);

  globalThis.fetch = respond(500, { error: { message: 'boom' } });
  r = await onRequestPost({ request: req(body, 'POST', '3.3.3.3'), env });
  assert.equal(r.status, 502);
  assert.equal((await r.json()).error, 'upstream_error');
});

test('empty model output and network failure produce clear errors', async () => {
  globalThis.fetch = (async () => new Response(JSON.stringify({ choices: [{ message: { content: '   ' } }] }), { status: 200 })) as any;
  let r = await onRequestPost({ request: req(body, 'POST', '4.4.4.1'), env });
  assert.equal(r.status, 502);
  assert.equal((await r.json()).error, 'empty_output');

  globalThis.fetch = (async () => { throw new TypeError('fetch failed'); }) as any;
  r = await onRequestPost({ request: req(body, 'POST', '4.4.4.2'), env });
  assert.equal(r.status, 504);
  assert.equal((await r.json()).error, 'upstream_unreachable');
});

test('rate limiter rejects a flood from one IP', async () => {
  globalThis.fetch = (async () => new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), { status: 200 })) as any;
  let last = 200;
  for (let i = 0; i < 45; i++) {
    const r = await onRequestPost({ request: req(body, 'POST', '9.9.9.9'), env });
    last = r.status;
    if (last === 429) break;
  }
  assert.equal(last, 429);
});

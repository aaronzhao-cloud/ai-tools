import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  asrLanguage,
  buildTranscribeBody,
  encodeWavPcm16,
  extractTranscript,
  validateTranscribeRequest,
  DEFAULT_ASR_MODEL,
} from '../src/lib/asr.ts';
import { onRequest, onRequestPost, __resetRateLimitForTests } from '../functions/api/transcribe.ts';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  __resetRateLimitForTests();
});

const env = { AI_BASE_URL: 'https://ws-x.cn-beijing.maas.aliyuncs.com/compatible-mode/v1', AI_API_KEY: 'secret-key' };
const audio = 'data:audio/wav;base64,' + Buffer.from('RIFFxxxxWAVE').toString('base64');

function req(payload: unknown, method = 'POST', ip = '2.2.2.2') {
  return new Request('https://tools.example.com/api/transcribe', {
    method,
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip },
    body: method === 'POST' && payload !== undefined ? JSON.stringify(payload) : undefined,
  });
}

test('asr: 页面语言代码映射到 qwen3-asr-flash 的 language', () => {
  assert.equal(asrLanguage('zh-CN'), 'zh');
  assert.equal(asrLanguage('ja-JP'), 'ja');
  assert.equal(asrLanguage('id-ID'), 'id');
  assert.equal(asrLanguage('xx-YY'), '');
});

test('asr: validateTranscribeRequest 校验音频 data URL 与语种', () => {
  const ok = validateTranscribeRequest({ audio, language: 'zh-CN' });
  assert.deepEqual(ok, { ok: true, value: { audio, language: 'zh' } });
  assert.equal((validateTranscribeRequest(null) as any).code, 'bad_audio');
  assert.equal((validateTranscribeRequest({ audio: 'hello' }) as any).code, 'bad_audio');
  assert.equal((validateTranscribeRequest({ audio: 'data:text/plain;base64,aGk=' }) as any).code, 'bad_audio');
  assert.equal((validateTranscribeRequest({ audio, language: 'klingon' }) as any).code, 'bad_language');
  assert.equal((validateTranscribeRequest({ audio: 'data:audio/webm;base64,' + 'A'.repeat(10 * 1024 * 1024) }) as any).code, 'audio_too_long');
});

test('asr: buildTranscribeBody 生成 qwen3-asr-flash OpenAI 兼容请求体', () => {
  const b: any = buildTranscribeBody('', { audio, language: 'zh' });
  assert.equal(b.model, DEFAULT_ASR_MODEL);
  assert.equal(b.stream, false);
  assert.deepEqual(b.messages[0].content[0], { type: 'input_audio', input_audio: { data: audio } });
  assert.deepEqual(b.asr_options, { enable_itn: true, language: 'zh' });
  const b2: any = buildTranscribeBody('qwen3-asr-flash', { audio });
  assert.equal(b2.asr_options.language, undefined);
});

test('asr: extractTranscript 兼容字符串与数组两种 content', () => {
  assert.equal(extractTranscript({ choices: [{ message: { content: ' 你好 ' } }] }), '你好');
  assert.equal(extractTranscript({ choices: [{ message: { content: [{ text: '你好' }, { text: '世界' }] } }] }), '你好世界');
  assert.equal(extractTranscript({}), '');
  assert.equal(extractTranscript(null), '');
});

test('asr: encodeWavPcm16 生成合法 WAV 头与 PCM 数据', () => {
  const wav = encodeWavPcm16(new Float32Array([0, 0.5, -0.5, 1, -1]), 16000);
  const view = new DataView(wav.buffer);
  assert.equal(wav.length, 44 + 5 * 2);
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...wav.slice(8, 12)), 'WAVE');
  assert.equal(view.getUint32(24, true), 16000);
  assert.equal(view.getUint16(22, true), 1);
  assert.equal(view.getUint16(34, true), 16);
  assert.equal(view.getUint32(40, true), 10);
  assert.equal(view.getInt16(44, true), 0);
  assert.equal(view.getInt16(46, true), Math.trunc(0.5 * 0x7fff));
  assert.equal(view.getInt16(48, true), Math.trunc(-0.5 * 0x8000));
});

test('transcribe API: 未配置 key 返回 503 asr_not_configured', async () => {
  const res = await onRequestPost({ request: req({ audio }), env: {} });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'asr_not_configured');
});

test('transcribe API: GET 405，坏请求 400/413', async () => {
  assert.equal((await onRequest({ request: req(undefined, 'GET'), env })).status, 405);
  const bad = new Request('https://x/api/transcribe', { method: 'POST', body: 'not json', headers: { 'cf-connecting-ip': '2.2.2.3' } });
  assert.equal((await onRequestPost({ request: bad, env })).status, 400);
  const r = await onRequestPost({ request: req({ audio: 'nope' }, 'POST', '2.2.2.4'), env });
  assert.equal(r.status, 400);
  assert.equal((await r.json()).error, 'bad_audio');
});

test('transcribe API: 成功时调用兼容接口（可单独配 ASR_*），返回 text', async () => {
  let called: any = null;
  globalThis.fetch = (async (url: any, init: any) => {
    called = { url: String(url), init, body: JSON.parse(init.body) };
    return new Response(
      JSON.stringify({ choices: [{ message: { role: 'assistant', content: '你好，帮我把这封邮件翻译成英文。' } }] }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    );
  }) as any;
  const res = await onRequestPost({ request: req({ audio, language: 'zh-CN' }), env });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { text: '你好，帮我把这封邮件翻译成英文。' });
  assert.equal(called.url, 'https://ws-x.cn-beijing.maas.aliyuncs.com/compatible-mode/v1/chat/completions');
  assert.equal(called.init.headers.authorization, 'Bearer secret-key');
  assert.equal(called.body.model, 'qwen3-asr-flash');
  assert.equal(called.body.asr_options.language, 'zh');

  // 单独的 ASR_* 优先级更高
  called = null;
  const res2 = await onRequestPost({
    request: req({ audio }, 'POST', '2.2.2.9'),
    env: { ...env, ASR_BASE_URL: 'https://asr.example.com/v1/', ASR_API_KEY: 'asr-key', ASR_MODEL: 'asr-model' },
  });
  assert.equal(res2.status, 200);
  assert.equal(called.url, 'https://asr.example.com/v1/chat/completions');
  assert.equal(called.init.headers.authorization, 'Bearer asr-key');
  assert.equal(called.body.model, 'asr-model');
});

test('transcribe API: 上游失败/超时映射成可读错误', async () => {
  globalThis.fetch = (async () => new Response(JSON.stringify({ error: { message: 'Invalid API-key' } }), { status: 401 })) as any;
  const r1 = await onRequestPost({ request: req({ audio }, 'POST', '2.2.2.5'), env });
  assert.equal(r1.status, 502);
  assert.equal((await r1.json()).error, 'asr_unavailable');

  globalThis.fetch = (async () => {
    const e: any = new Error('aborted');
    e.name = 'AbortError';
    throw e;
  }) as any;
  const r2 = await onRequestPost({ request: req({ audio }, 'POST', '2.2.2.6'), env });
  assert.equal(r2.status, 504);
  assert.equal((await r2.json()).error, 'upstream_timeout');
});

test('transcribe API: 同一 IP 超过限流返回 429', async () => {
  globalThis.fetch = (async () => new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), { status: 200 })) as any;
  let last = 0;
  for (let i = 0; i < 31; i++) {
    const r = await onRequestPost({ request: req({ audio }, 'POST', '9.9.9.9'), env });
    last = r.status;
  }
  assert.equal(last, 429);
});
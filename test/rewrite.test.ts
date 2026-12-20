import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LANGUAGES, KINDS, TONES, DAILY_FREE_LIMIT, MAX_INPUT_CHARS, HISTORY_LIMIT,
  buildSystemPrompt, buildMessages, validateRewriteRequest, cleanOutput,
  extractAssistantText, normalizeBaseUrl, chatCompletionsUrl, describeUpstreamError,
  dayKey, normalizeQuota, remainingFree, consumeFree, normalizeHistory, pushHistory,
} from '../src/lib/rewrite.ts';

const valid = { text: '  你好，我想问一下报价  ', language: 'zh-CN', kind: 'email', tone: 'professional', context: ' 印尼客户 ' };

test('language list covers the target markets', () => {
  const codes = LANGUAGES.map((l) => l.code);
  for (const c of ['zh-CN', 'id-ID', 'vi-VN', 'es-ES', 'en-US']) assert.ok(codes.includes(c), c);
  assert.ok(LANGUAGES.length >= 5);
  assert.equal(new Set(codes).size, codes.length);
});

test('validateRewriteRequest accepts and trims a valid request', () => {
  const r = validateRewriteRequest(valid);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.text, '你好，我想问一下报价');
    assert.equal(r.value.context, '印尼客户');
  }
});

test('validateRewriteRequest rejects bad input', () => {
  const code = (x: unknown) => { const r = validateRewriteRequest(x); return r.ok ? 'ok' : r.code; };
  assert.equal(code(null), 'empty_text');
  assert.equal(code('string'), 'empty_text');
  assert.equal(code({ ...valid, text: '   ' }), 'empty_text');
  assert.equal(code({ ...valid, text: 'a'.repeat(MAX_INPUT_CHARS + 1) }), 'text_too_long');
  assert.equal(code({ ...valid, language: 'xx-XX' }), 'bad_language');
  assert.equal(code({ ...valid, kind: 'poem' }), 'bad_kind');
  assert.equal(code({ ...valid, tone: 'rude' }), 'bad_tone');
  assert.equal(code({ ...valid, context: 123 }), 'bad_context');
  assert.equal(code({ ...valid, context: undefined }), 'ok');
  // context is capped
  const long = validateRewriteRequest({ ...valid, context: 'x'.repeat(1000) });
  assert.ok(long.ok && long.value.context!.length === 300);
});

test('buildMessages carries instructions, context and the user text without inventing content', () => {
  const msgs = buildMessages({ text: '报价 100 美元，周五前回复', language: 'zh-CN', kind: 'email', tone: 'friendly', context: '印尼老客户' });
  assert.equal(msgs.length, 2);
  assert.equal(msgs[0].role, 'system');
  assert.match(msgs[0].content, /natural, idiomatic English/);
  assert.match(msgs[0].content, /Never invent/);
  assert.match(msgs[0].content, /简体中文/);
  assert.match(msgs[0].content, /warm, human/);
  assert.match(msgs[0].content, /Subject: \.\.\./);
  assert.match(msgs[1].content, /印尼老客户/);
  assert.match(msgs[1].content, /报价 100 美元，周五前回复/);
});

test('every kind and tone produces a distinct system prompt', () => {
  const prompts = new Set<string>();
  for (const kind of KINDS) for (const tone of TONES) {
    prompts.add(buildSystemPrompt({ language: 'en-US', kind, tone }));
  }
  assert.equal(prompts.size, KINDS.length * TONES.length);
  // no context line when context is blank
  const noCtx = buildMessages({ text: 'hi', language: 'en-US', kind: 'chat', tone: 'concise' });
  assert.doesNotMatch(noCtx[1].content, /Recipient/);
});

test('cleanOutput strips markdown code fences', () => {
  assert.equal(cleanOutput('```\nHello there\n```'), 'Hello there');
  assert.equal(cleanOutput('```email\nSubject: Hi\nBody\n```'), 'Subject: Hi\nBody');
  assert.equal(cleanOutput('  Just text  '), 'Just text');
});

test('extractAssistantText handles string, array parts and text fallback', () => {
  assert.equal(extractAssistantText({ choices: [{ message: { content: ' Hello ' } }] }), 'Hello');
  assert.equal(extractAssistantText({ choices: [{ message: { content: [{ type: 'text', text: 'A' }, { type: 'text', text: ' B' }] } }] }), 'A B');
  assert.equal(extractAssistantText({ choices: [{ text: 'Fenced ```x' }] }), 'Fenced ```x');
  assert.equal(extractAssistantText({}), '');
  assert.equal(extractAssistantText(null), '');
  assert.equal(extractAssistantText({ choices: [] }), '');
});

test('BYOK url normalisation', () => {
  assert.equal(normalizeBaseUrl(' https://api.openai.com/v1/ '), 'https://api.openai.com/v1');
  assert.throws(() => normalizeBaseUrl('http://api.openai.com/v1'));
  assert.throws(() => normalizeBaseUrl(''));
  assert.equal(chatCompletionsUrl('https://api.openai.com/v1'), 'https://api.openai.com/v1/chat/completions');
  assert.equal(chatCompletionsUrl('https://api.openai.com'), 'https://api.openai.com/v1/chat/completions');
  assert.equal(chatCompletionsUrl('https://x.com/v1/chat/completions/'), 'https://x.com/v1/chat/completions');
});

test('describeUpstreamError maps statuses to readable text without leaking anything', () => {
  assert.match(describeUpstreamError(401, {}), /rejected the API key/);
  assert.match(describeUpstreamError(429, {}), /rate-limiting/);
  assert.match(describeUpstreamError(500, { error: { message: 'boom' } }), /server error.*boom/);
  assert.match(describeUpstreamError(400, { error: { message: 'bad model' } }), /HTTP 400.*bad model/);
});

test('free quota: normalises, resets on a new day, caps at the limit', () => {
  const today = '2026-12-20';
  assert.deepEqual(normalizeQuota(null, today), { day: today, used: 0 });
  assert.deepEqual(normalizeQuota({ day: '2026-12-19', used: 4 }, today), { day: today, used: 0 });
  assert.deepEqual(normalizeQuota({ day: today, used: -3 }, today), { day: today, used: 0 });
  assert.deepEqual(normalizeQuota({ day: today, used: 99 }, today), { day: today, used: DAILY_FREE_LIMIT });
  assert.deepEqual(normalizeQuota({ day: today, used: 'x' }, today), { day: today, used: 0 });
  let q = { day: today, used: 0 };
  assert.equal(remainingFree(q, today), DAILY_FREE_LIMIT);
  for (let i = 0; i < DAILY_FREE_LIMIT; i++) q = consumeFree(q, today);
  assert.equal(remainingFree(q, today), 0);
  assert.equal(remainingFree(consumeFree(q, today), today), 0);
  assert.equal(remainingFree(q, '2026-12-21'), DAILY_FREE_LIMIT);
});

test('dayKey uses local calendar date', () => {
  assert.equal(dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(dayKey(new Date(2026, 11, 20, 0, 0)), '2026-12-20');
});

test('history is normalised, capped and newest first', () => {
  const mk = (n: number) => ({ ts: n, kind: 'email', tone: 'professional', language: 'zh-CN', source: 's' + n, output: 'o' + n });
  assert.deepEqual(normalizeHistory('nope'), []);
  const junk = normalizeHistory([null, { output: 'x' }, { source: 'a', output: 'b', kind: 'weird', tone: 'bad' }]);
  assert.equal(junk.length, 1);
  assert.equal(junk[0].kind, 'email');
  assert.equal(junk[0].tone, 'professional');
  let h = [];
  for (let i = 0; i < 12; i++) h = pushHistory(h, mk(i));
  assert.equal(h.length, HISTORY_LIMIT);
  assert.equal(h[0].source, 's11');
  assert.equal(h[HISTORY_LIMIT - 1].source, 's' + (12 - HISTORY_LIMIT));
});

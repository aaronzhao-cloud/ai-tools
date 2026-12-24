import test from 'node:test';
import assert from 'node:assert/strict';
import { assessAnthropicMax, INCLUDED_API_CREDITS } from '../src/lib/anthropicmax.ts';
import { toolBySlug } from '../src/data/tools.ts';

const base = {
  modelId: 'sonnet-5-5',
  requestsPerDay: 40,
  inputTokens: 30000,
  outputTokens: 1500,
  cacheHitPct: 70,
  cacheWritePct: 10,
  daysPerMonth: 22,
};

test('anthropicmax: default sample matches the Claude API-equivalent bill', () => {
  const a = assessAnthropicMax(base);
  assert.ok(Math.abs(a.cost.monthly - 32.208) < 1e-9);
  assert.equal(a.rec.id, 'pro');
  assert.equal(a.verdict.id, 'pro');
  assert.match(a.verdict.headline, /Pro is the cheaper fit/);
  assert.ok(a.breakEven.max != null && a.breakEven.max > 40);
});

test('anthropicmax: heavier usage makes Max the recommended fit', () => {
  const a = assessAnthropicMax({ ...base, requestsPerDay: 160 });
  assert.equal(a.rec.id, 'max');
  assert.equal(a.verdict.id, 'max');
  assert.ok(a.verdict.maxVsApi > 0);
  assert.match(a.verdict.detail, /Claude Platform API credits/);
});

test('anthropicmax: very heavy usage recommends Ultra', () => {
  const a = assessAnthropicMax({ ...base, requestsPerDay: 350 });
  assert.equal(a.rec.id, 'ultra');
  assert.equal(a.verdict.id, 'ultra');
  assert.match(a.verdict.headline, /Ultra/);
});

test('anthropicmax: tiny usage stays on API and reports Max break-even', () => {
  const a = assessAnthropicMax({ ...base, requestsPerDay: 3 });
  assert.equal(a.rec.id, 'api');
  assert.equal(a.verdict.id, 'api');
  assert.match(a.verdict.detail, /requests\/day/);
});

test('anthropicmax: included API credits match official plans and annual Pro price', () => {
  assert.deepEqual(INCLUDED_API_CREDITS, { pro: 0, max: 100, ultra: 200 });
  const annual = assessAnthropicMax(base, 'annual');
  assert.equal(annual.breakEven.pro, 22); // $17/mo annual / $0.0366 per request / 22 days
  assert.equal(toolBySlug('anthropic-max')?.guideOnly, true);
});

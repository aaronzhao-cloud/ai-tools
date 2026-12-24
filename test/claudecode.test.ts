import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateClaudeCost, effectiveRates, recommendPlan, CLAUDE_MODELS } from '../src/lib/claudecode.ts';

const base = {
  modelId: 'sonnet-5-5',
  requestsPerDay: 40,
  inputTokens: 30000,
  outputTokens: 1500,
  cacheHitPct: 70,
  cacheWritePct: 10,
  daysPerMonth: 22,
};

test('claudecode: Sonnet 5.5 sample cost matches hand calculation', () => {
  const r = calculateClaudeCost(base);
  // per request: uncached 6000*$2 + hit 21000*$0.10 + write 3000*$2.50 + output 1500*$10
  assert.ok(Math.abs(r.breakdown.uncachedInput - 0.012) < 1e-9);
  assert.ok(Math.abs(r.breakdown.cacheReads - 0.0021) < 1e-9);
  assert.ok(Math.abs(r.breakdown.cacheWrites - 0.0075) < 1e-9);
  assert.ok(Math.abs(r.breakdown.output - 0.015) < 1e-9);
  assert.ok(Math.abs(r.perRequest - 0.0366) < 1e-9);
  assert.ok(Math.abs(r.monthly - 32.208) < 1e-9);
});

test('claudecode: model prices differ and cache rates apply', () => {
  const sonnet = calculateClaudeCost(base).monthly;
  const opus = calculateClaudeCost({ ...base, modelId: 'opus-5-5' }).monthly;
  const fable = calculateClaudeCost({ ...base, modelId: 'fable-5-2' }).monthly;
  const haiku = calculateClaudeCost({ ...base, modelId: 'haiku-5-5' }).monthly;
  assert.ok(opus > sonnet && fable > opus && sonnet > haiku);
});

test('claudecode: Haiku 5.5 long-prompt threshold switches rates above 100K input', () => {
  const haiku = CLAUDE_MODELS.find((m) => m.id === 'haiku-5-5')!;
  assert.equal(effectiveRates(haiku, 100000).input, 0.1);
  assert.equal(effectiveRates(haiku, 100001).input, 0.5);
  const short = calculateClaudeCost({ ...base, modelId: 'haiku-5-5', inputTokens: 50000 }).monthly;
  const long = calculateClaudeCost({ ...base, modelId: 'haiku-5-5', inputTokens: 150000 }).monthly;
  assert.ok(long > short * 5);
});

test('claudecode: cache percentages clamp and zero usage costs zero', () => {
  const zero = calculateClaudeCost({ ...base, requestsPerDay: 0 });
  assert.equal(zero.monthly, 0);
  const over = calculateClaudeCost({ ...base, cacheHitPct: 80, cacheWritePct: 50 });
  assert.ok(over.monthly > 0);
  assert.equal(over.breakdown.uncachedInput, 0);
});

test('claudecode: recommendation changes by monthly API-equivalent cost', () => {
  assert.equal(recommendPlan(10).id, 'api');
  assert.equal(recommendPlan(50).id, 'pro');
  assert.equal(recommendPlan(150).id, 'max');
  assert.equal(recommendPlan(350).id, 'ultra');
  assert.match(recommendPlan(50).headline, /\$30\.00/);
});

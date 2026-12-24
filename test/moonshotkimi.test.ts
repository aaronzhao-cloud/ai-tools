import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateKimiCost, compareKimiModels, KIMI_MODELS, KIMI_FLASH, KIMI_PLANS } from '../src/lib/moonshotkimi.ts';
import { toolBySlug } from '../src/data/tools.ts';

const base = {
  modelId: 'kimi-k3.1-pro',
  currency: 'USD' as const,
  requestsPerDay: 40,
  inputTokens: 20000,
  outputTokens: 2000,
  cacheHitPct: 70,
  cacheWritePct: 15,
  daysPerMonth: 22,
  ttl: '5m' as const,
  batch: false,
};

test('moonshotkimi: K3.1 Pro default sample matches hand calculation', () => {
  const r = calculateKimiCost(base);
  // per request: uncached 3000*$2 + hit 14000*$0.20 + write 3000*$2 + output 2000*$10
  assert.ok(Math.abs(r.breakdown.uncachedInput - 0.006) < 1e-9);
  assert.ok(Math.abs(r.breakdown.cacheHits - 0.0028) < 1e-9);
  assert.ok(Math.abs(r.breakdown.cacheWrites - 0.006) < 1e-9);
  assert.ok(Math.abs(r.breakdown.output - 0.02) < 1e-9);
  assert.ok(Math.abs(r.perRequest - 0.0348) < 1e-9);
  assert.ok(Math.abs(r.monthly - 30.624) < 1e-9);
  assert.ok(r.cacheSavings > 0 && r.cacheSavingsPct === 42);
});

test('moonshotkimi: batch is 60% and only applies to eligible models', () => {
  const standard = calculateKimiCost(base).monthly;
  const batch = calculateKimiCost({ ...base, batch: true });
  assert.ok(Math.abs(batch.monthly - standard * 0.6) < 1e-9);
  assert.equal(batch.batchApplied, true);
  const highspeed = calculateKimiCost({ ...base, modelId: 'kimi-k3.1-pro-highspeed', batch: true });
  assert.equal(highspeed.batchApplied, false);
  assert.ok(Math.abs(highspeed.monthly - calculateKimiCost({ ...base, modelId: 'kimi-k3.1-pro-highspeed' }).monthly) < 1e-9);
});

test('moonshotkimi: 1h TTL costs more than 5m but cache still beats no cache', () => {
  const five = calculateKimiCost({ ...base, ttl: '5m' });
  const hour = calculateKimiCost({ ...base, ttl: '1h' });
  assert.ok(hour.monthly > five.monthly);
  const noCache = calculateKimiCost({ ...base, cacheHitPct: 0, cacheWritePct: 0 });
  assert.ok(five.monthly < noCache.monthly && hour.monthly < noCache.monthly);
});

test('moonshotkimi: currency switch uses official CNY rates', () => {
  const usd = calculateKimiCost({ ...base, currency: 'USD' });
  const cny = calculateKimiCost({ ...base, currency: 'CNY' });
  // 13/2 = 6.5 FX implied for K3.1 Pro flat rates; mixed rates vary slightly, so just check CN¥ is larger and positive.
  assert.ok(cny.monthly > usd.monthly * 5 && cny.monthly < usd.monthly * 7);
});

test('moonshotkimi: model ordering and zero usage', () => {
  const rows = compareKimiModels(base);
  assert.deepEqual(rows.map((r) => r.modelId), KIMI_MODELS.map((m) => m.id));
  const [pro, high, k3] = rows.map((r) => r.monthly);
  assert.ok(high > k3 && k3 > pro);
  const zero = calculateKimiCost({ ...base, requestsPerDay: 0 });
  assert.equal(zero.monthly, 0);
  assert.equal(zero.cacheSavingsPct, 0);
});

test('moonshotkimi: flash is marked unavailable and plans cover five tiers', () => {
  assert.equal(KIMI_FLASH.available, false);
  assert.equal(KIMI_PLANS.length, 5);
  assert.deepEqual(KIMI_PLANS.map((p) => p.monthly), [0, 19, 39, 99, 199]);
  assert.equal(toolBySlug('moonshot-kimi')?.guideOnly, true);
});

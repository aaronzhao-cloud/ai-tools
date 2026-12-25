import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  calculateOpusCost,
  resolveRates,
  compareModels,
  OPUS_MODELS,
  OPUS_MODEL_BY_ID,
  standardMonthlyFor,
  planPrice,
  CLAUDE_PLANS,
  breakEvenRequestsPerDay,
  type OpusCostInput,
} from '../src/lib/opus56.ts';
import { toolBySlug } from '../src/data/tools.ts';

const base: OpusCostInput = {
  modelId: 'opus-5-6',
  mode: 'standard',
  requestsPerDay: 40,
  inputTokens: 30000,
  outputTokens: 1500,
  cacheHitPct: 70,
  cacheWritePct: 10,
  cacheTtl: '5m',
  usOnly: false,
  daysPerMonth: 22,
};

test('opus56: default sample matches hand calculation', () => {
  const r = calculateOpusCost(base);
  // per request: uncached 6000*$4 + reads 21000*$0.20 + writes 3000*$5 + output 1500*$20
  assert.ok(Math.abs(r.breakdown.uncachedInput - 0.024) < 1e-9);
  assert.ok(Math.abs(r.breakdown.cacheReads - 0.0042) < 1e-9);
  assert.ok(Math.abs(r.breakdown.cacheWrites - 0.015) < 1e-9);
  assert.ok(Math.abs(r.breakdown.output - 0.03) < 1e-9);
  assert.ok(Math.abs(r.perRequest - 0.0732) < 1e-9);
  assert.ok(Math.abs(r.monthly - 64.416) < 1e-9);
});

test('opus56: Opus 5.6 and Opus 5.5 have identical list prices', () => {
  const a = calculateOpusCost(base).monthly;
  const b = calculateOpusCost({ ...base, modelId: 'opus-5-5' }).monthly;
  assert.equal(a, b);
  const cmp = compareModels({ ...base, modelId: 'opus-5-5' });
  assert.equal(cmp.find((m) => m.id === 'opus-5-5')!.deltaPct, 0);
  assert.equal(cmp.find((m) => m.id === 'opus-5-6')!.deltaPct, 0);
});

test('opus56: Batch halves the bill and Fast mode doubles it', () => {
  const std = calculateOpusCost(base).monthly;
  const batch = calculateOpusCost({ ...base, mode: 'batch' });
  const fast = calculateOpusCost({ ...base, mode: 'fast' });
  assert.ok(Math.abs(batch.monthly - std / 2) < 1e-9);
  assert.ok(Math.abs(fast.monthly - std * 2) < 1e-9);
  assert.equal(batch.rates.appliedMode, 'batch');
  assert.equal(fast.rates.appliedMode, 'fast');
  // Fast mode cache rates scale too: 1h write is $8 list -> $16 fast.
  const fast1h = resolveRates(OPUS_MODEL_BY_ID['opus-5-6'], 'fast', '1h');
  assert.equal(fast1h.cacheWrite, 16);
  assert.equal(fast1h.cacheRead, 0.4);
});

test('opus56: Fast mode falls back to standard on models without fast pricing', () => {
  const r = resolveRates(OPUS_MODEL_BY_ID['sonnet-5-6'], 'fast');
  assert.equal(r.appliedMode, 'standard');
  assert.equal(r.input, 2);
  assert.equal(r.output, 10);
});

test('opus56: US-only adds 10% on every token category', () => {
  const std = calculateOpusCost(base).monthly;
  const us = calculateOpusCost({ ...base, usOnly: true });
  assert.ok(Math.abs(us.monthly - std * 1.1) < 1e-9);
  assert.ok(Math.abs(us.rates.cacheRead - 0.22) < 1e-9);
});

test('opus56: 1-hour cache writes use the $8 rate', () => {
  const r = calculateOpusCost({ ...base, cacheTtl: '1h' });
  assert.ok(Math.abs(r.breakdown.cacheWrites - 0.024) < 1e-9);
  assert.ok(Math.abs(r.monthly - 72.336) < 1e-9);
});

test('opus56: cache split clamps and zero usage is zero', () => {
  const zero = calculateOpusCost({ ...base, requestsPerDay: 0 });
  assert.equal(zero.monthly, 0);
  const over = calculateOpusCost({ ...base, cacheHitPct: 80, cacheWritePct: 50 });
  assert.equal(over.breakdown.uncachedInput, 0);
  assert.ok(over.monthly > 0);
});

test('opus56: model comparison uses standard rates against Opus 5.6', () => {
  const cmp = compareModels(base);
  const byId = Object.fromEntries(cmp.map((m) => [m.id, m]));
  assert.ok(Math.abs(byId['sonnet-5-6'].monthly - 32.208) < 1e-9);
  assert.equal(byId['sonnet-5-6'].deltaPct, -50);
  assert.ok(Math.abs(byId['fable-5-2'].monthly - 125.136) < 1e-9);
  assert.equal(byId['fable-5-2'].deltaPct, 94);
  assert.ok(Math.abs(byId['haiku-5-5'].monthly - 1.7028) < 1e-9);
  assert.equal(byId['sonnet-5-5'].deltaPct, -50);
  // Deltas stay anchored to Opus 5.6 even when another model is selected.
  const fromSonnet = compareModels({ ...base, modelId: 'sonnet-5-6' });
  assert.equal(fromSonnet.find((m) => m.id === 'fable-5-2')!.deltaPct, 94);
});

test('opus56: Haiku 5.5 uses long-prompt rates above 100K input tokens', () => {
  assert.equal(resolveRates(OPUS_MODEL_BY_ID['haiku-5-5'], 'standard', '5m', false, 100000).input, 0.1);
  assert.equal(resolveRates(OPUS_MODEL_BY_ID['haiku-5-5'], 'standard', '5m', false, 100001).input, 0.5);
});

test('opus56: plan helpers still work for the Opus page', () => {
  const pro = CLAUDE_PLANS.find((p) => p.id === 'pro')!;
  assert.equal(planPrice(pro, 'monthly'), 20);
  const r = calculateOpusCost(base);
  assert.equal(breakEvenRequestsPerDay(20, r.perRequest, 22), 13);
  assert.ok(standardMonthlyFor(OPUS_MODEL_BY_ID['opus-5-6'], base) > 0);
});

test('opus56: tool is registered and wired into ToolPage', () => {
  const tool = toolBySlug('opus-5-6')!;
  assert.ok(tool, 'toolBySlug opus-5-6 should exist');
  assert.equal(tool.category, 'calc');
  assert.equal(tool.guideOnly, true);
  assert.ok(tool.title.length >= 55 && tool.title.length <= 60, `title length ${tool.title.length}`);
  assert.ok(tool.description.length >= 140 && tool.description.length <= 160, `description length ${tool.description.length}`);
  assert.ok(tool.faq.length >= 8);
  for (const f of tool.faq) assert.ok(f.a.length > 40, f.q);
  const tp = readFileSync('src/components/ToolPage.astro', 'utf8');
  assert.match(tp, /'opus-5-6':\s*Opus56Cost/);
  assert.ok(existsSync('src/pages/opus-5-6/guide.astro'));
  assert.ok(existsSync('src/components/tools/Opus56Cost.astro'));
});

test('opus56: every priced model keeps cache and batch rows consistent', () => {
  for (const m of OPUS_MODELS) {
    assert.ok(m.input > 0 && m.output > m.input, m.id);
    assert.ok(m.cacheRead < m.input, m.id);
    assert.ok(m.cacheWrite5m > m.input && m.cacheWrite1h > m.cacheWrite5m, m.id);
    assert.ok(Math.abs(m.batchInput - m.input / 2) < 1e-9, m.id);
    assert.ok(Math.abs(m.batchOutput - m.output / 2) < 1e-9, m.id);
  }
});
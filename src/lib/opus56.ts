// Claude Opus 5.6 pricing model. Rates checked against Anthropic's public pages on 2026-12-25.
// Sources:
// - https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6 (launch, Dec 21, 2026)
// - https://platform.claude.com/docs/en/about-claude/pricing (model, cache, batch, fast-mode and residency rates)
// - https://platform.claude.com/docs/en/models/overview (context window, cutoffs, efforts)
// All rates are USD per million tokens (MTok).

import { CLAUDE_PLANS, planPrice, recommendPlan, breakEvenRequestsPerDay } from './claudecode.ts';

export type PricingMode = 'standard' | 'batch' | 'fast';
export type CacheTtl = '5m' | '1h';
export type BillingMode = 'monthly' | 'annual';

export type OpusModel = {
  id: string;
  name: string;
  short: string;
  apiId: string;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite5m: number;
  cacheWrite1h: number;
  batchInput: number;
  batchOutput: number;
  fastInput?: number;
  fastOutput?: number;
  context: string;
  maxOutput: string;
  cutoff: string;
  effort: string;
  thinking: string;
  note: string;
  bestFor: string;
};

export const OPUS_MODELS: OpusModel[] = [
  {
    id: 'opus-5-6',
    name: 'Claude Opus 5.6',
    short: 'Opus 5.6',
    apiId: 'claude-opus-5-6',
    input: 4,
    output: 20,
    cacheRead: 0.2,
    cacheWrite5m: 5,
    cacheWrite1h: 8,
    batchInput: 2,
    batchOutput: 10,
    fastInput: 8,
    fastOutput: 40,
    context: '1M tokens',
    maxOutput: '128K tokens',
    cutoff: 'Oct 2026',
    effort: 'Medium (default)',
    thinking: 'Adaptive, always on',
    note: 'Flagship for long-running agentic coding, vision and 3D work. Same list price as Opus 5.5 (launched Dec 21, 2026).',
    bestFor: 'Long-running coding agents, front-end and 3D work, dense documents',
  },
  {
    id: 'opus-5-5',
    name: 'Claude Opus 5.5',
    short: 'Opus 5.5',
    apiId: 'claude-opus-5-5',
    input: 4,
    output: 20,
    cacheRead: 0.2,
    cacheWrite5m: 5,
    cacheWrite1h: 8,
    batchInput: 2,
    batchOutput: 10,
    context: '1M tokens',
    maxOutput: '128K tokens',
    cutoff: 'Jun 2026',
    effort: 'Medium (default)',
    thinking: 'Adaptive, always on',
    note: 'Previous flagship. Identical list prices to Opus 5.6, so 5.6 is the free upgrade.',
    bestFor: 'Existing 5.5 workloads that have not been migrated yet',
  },
  {
    id: 'sonnet-5-6',
    name: 'Claude Sonnet 5.6',
    short: 'Sonnet 5.6',
    apiId: 'claude-sonnet-5-6',
    input: 2,
    output: 10,
    cacheRead: 0.1,
    cacheWrite5m: 2.5,
    cacheWrite1h: 4,
    batchInput: 1,
    batchOutput: 5,
    context: '1M tokens',
    maxOutput: '128K tokens',
    cutoff: 'Oct 2026',
    effort: 'Medium (default)',
    thinking: 'Adaptive, always on',
    note: 'Half the Opus 5.6 price and now the default model on Claude’s Free plan.',
    bestFor: 'High-volume coding and everyday analysis where Opus is overkill',
  },
  {
    id: 'sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    short: 'Sonnet 5.5',
    apiId: 'claude-sonnet-5-5',
    input: 2,
    output: 10,
    cacheRead: 0.1,
    cacheWrite5m: 2.5,
    cacheWrite1h: 4,
    batchInput: 1,
    batchOutput: 5,
    context: '1M tokens',
    maxOutput: '128K tokens',
    cutoff: 'Jun 2026',
    effort: 'High (default)',
    thinking: 'Can skip up-front thinking',
    note: 'Previous Sonnet. Same list price as Sonnet 5.6.',
    bestFor: 'Legacy Sonnet 5.5 pipelines',
  },
  {
    id: 'fable-5-2',
    name: 'Claude Fable 5.2',
    short: 'Fable 5.2',
    apiId: 'claude-fable-5-2',
    input: 8,
    output: 40,
    cacheRead: 0.2,
    cacheWrite5m: 10,
    cacheWrite1h: 16,
    batchInput: 4,
    batchOutput: 20,
    fastInput: 16,
    fastOutput: 80,
    context: '1M tokens',
    maxOutput: '128K tokens',
    cutoff: 'Jun 2026',
    effort: 'High (default)',
    thinking: 'Adaptive, always on',
    note: 'Top model for demanding reasoning and long-horizon agentic work.',
    bestFor: 'Hard reasoning tasks where Opus 5.6 at max effort is not enough',
  },
  {
    id: 'haiku-5-5',
    name: 'Claude Haiku 5.5',
    short: 'Haiku 5.5',
    apiId: 'claude-haiku-5-5',
    input: 0.1,
    output: 0.5,
    cacheRead: 0.01,
    cacheWrite5m: 0.125,
    cacheWrite1h: 0.2,
    batchInput: 0.05,
    batchOutput: 0.25,
    context: '1M tokens',
    maxOutput: '128K tokens',
    cutoff: 'Jun 2026',
    effort: 'Medium (default)',
    thinking: 'Adaptive',
    note: 'Fast, low-cost model for classification, extraction and routing. Prompts over 100K tokens pay higher rates.',
    bestFor: 'High-volume, latency-sensitive tasks',
  },
];

export const OPUS_MODEL_BY_ID = Object.fromEntries(OPUS_MODELS.map((m) => [m.id, m])) as Record<string, OpusModel>;

/** Models shown in the headline comparison table on the page (current lineup). */
export const CURRENT_LINEUP = OPUS_MODELS.filter((m) => m.id !== 'opus-5-5' && m.id !== 'sonnet-5-5');

/** Haiku 5.5 charges higher rates when a single prompt exceeds 100K input tokens. */
export const HAIKU_LONG_PROMPT = {
  threshold: 100000,
  input: 0.5,
  output: 2.5,
  cacheRead: 0.05,
  cacheWrite5m: 0.625,
  cacheWrite1h: 1,
};

export type EffectiveRates = {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  /** Total multiplier applied to list rates (batch ×0.5, fast ×2, US-only ×1.1). */
  multiplier: number;
  /** The mode that was actually applied (fast is only available on models with fast pricing). */
  appliedMode: PricingMode;
};

/** Resolve the per-MTok rates for a model under a pricing mode, cache TTL and residency. */
export function resolveRates(
  model: OpusModel,
  mode: PricingMode = 'standard',
  ttl: CacheTtl = '5m',
  usOnly = false,
  inputTokens = 0,
): EffectiveRates {
  const long = model.id === 'haiku-5-5' && inputTokens > HAIKU_LONG_PROMPT.threshold;
  const baseInput = long ? HAIKU_LONG_PROMPT.input : model.input;
  const baseOutput = long ? HAIKU_LONG_PROMPT.output : model.output;
  const baseRead = long ? HAIKU_LONG_PROMPT.cacheRead : model.cacheRead;
  const baseWrite = long
    ? ttl === '1h'
      ? HAIKU_LONG_PROMPT.cacheWrite1h
      : HAIKU_LONG_PROMPT.cacheWrite5m
    : ttl === '1h'
      ? model.cacheWrite1h
      : model.cacheWrite5m;

  const appliedMode: PricingMode = mode === 'fast' && model.fastInput == null ? 'standard' : mode;
  let mult = 1;
  let input = baseInput;
  let output = baseOutput;
  let cacheRead = baseRead;
  let cacheWrite = baseWrite;

  if (appliedMode === 'batch') {
    mult *= 0.5;
  } else if (appliedMode === 'fast' && model.fastInput != null && model.fastOutput != null) {
    mult *= 2;
  }
  if (usOnly) mult *= 1.1;

  input *= mult;
  output *= mult;
  cacheRead *= mult;
  cacheWrite *= mult;
  return { input, output, cacheRead, cacheWrite, multiplier: mult, appliedMode };
}

export type OpusCostInput = {
  modelId: string;
  mode: PricingMode;
  requestsPerDay: number;
  inputTokens: number;
  outputTokens: number;
  cacheHitPct: number;
  cacheWritePct: number;
  cacheTtl: CacheTtl;
  usOnly: boolean;
  daysPerMonth: number;
};

export type CostBreakdown = {
  uncachedInput: number;
  cacheReads: number;
  cacheWrites: number;
  output: number;
};

export type OpusCostResult = {
  perRequest: number;
  perDay: number;
  monthly: number;
  totalRequests: number;
  rates: EffectiveRates;
  breakdown: CostBreakdown;
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : 0));

/** Cost of one request given split input percentages and output tokens. */
export function requestCost(
  rates: Pick<EffectiveRates, 'input' | 'output' | 'cacheRead' | 'cacheWrite'>,
  inputTokens: number,
  outputTokens: number,
  cacheHitPct: number,
  cacheWritePct: number,
): CostBreakdown {
  const hit = clamp(cacheHitPct, 0, 100);
  const write = clamp(cacheWritePct, 0, 100 - hit);
  const uncached = Math.max(0, 100 - hit - write);
  const M = 1_000_000;
  return {
    uncachedInput: (inputTokens * (uncached / 100) * rates.input) / M,
    cacheReads: (inputTokens * (hit / 100) * rates.cacheRead) / M,
    cacheWrites: (inputTokens * (write / 100) * rates.cacheWrite) / M,
    output: (outputTokens * rates.output) / M,
  };
}

export function calculateOpusCost(input: OpusCostInput): OpusCostResult {
  const model = OPUS_MODEL_BY_ID[input.modelId] ?? OPUS_MODELS[0];
  const requestsPerDay = clamp(input.requestsPerDay, 0, 100000);
  const inputTokens = clamp(input.inputTokens, 0, 10000000);
  const outputTokens = clamp(input.outputTokens, 0, 10000000);
  const hit = clamp(input.cacheHitPct, 0, 100);
  const write = clamp(input.cacheWritePct, 0, 100 - hit);
  const days = clamp(input.daysPerMonth, 0, 31);
  const rates = resolveRates(model, input.mode, input.cacheTtl, input.usOnly, inputTokens);
  const breakdown = requestCost(rates, inputTokens, outputTokens, hit, write);
  const perRequest = breakdown.uncachedInput + breakdown.cacheReads + breakdown.cacheWrites + breakdown.output;
  const perDay = perRequest * requestsPerDay;
  const monthly = perDay * days;
  return { perRequest, perDay, monthly, totalRequests: requestsPerDay * days, rates, breakdown };
}

/** Monthly cost of the same token and cache mix on another model, at standard list prices (no batch, fast or US-only). */
export function standardMonthlyFor(model: OpusModel, input: OpusCostInput): number {
  const inputTokens = clamp(input.inputTokens, 0, 10000000);
  const outputTokens = clamp(input.outputTokens, 0, 10000000);
  const hit = clamp(input.cacheHitPct, 0, 100);
  const write = clamp(input.cacheWritePct, 0, 100 - hit);
  const days = clamp(input.daysPerMonth, 0, 31);
  const requests = clamp(input.requestsPerDay, 0, 100000);
  const rates = resolveRates(model, 'standard', input.cacheTtl, false, inputTokens);
  const b = requestCost(rates, inputTokens, outputTokens, hit, write);
  return (b.uncachedInput + b.cacheReads + b.cacheWrites + b.output) * requests * days;
}

export type ModelComparison = {
  id: string;
  name: string;
  short: string;
  monthly: number;
  /** Percentage difference vs the selected model's standard monthly cost. Negative = cheaper. */
  deltaPct: number | null;
  isSelected: boolean;
};

export function compareModels(input: OpusCostInput): ModelComparison[] {
  const selected = OPUS_MODEL_BY_ID[input.modelId] ?? OPUS_MODELS[0];
  // Deltas are always measured against Opus 5.6 so the cards stay comparable when the user switches model.
  const base = standardMonthlyFor(OPUS_MODEL_BY_ID['opus-5-6'], input);
  return OPUS_MODELS.map((m) => {
    const monthly = standardMonthlyFor(m, input);
    return {
      id: m.id,
      name: m.name,
      short: m.short,
      monthly,
      deltaPct: base > 0 ? Math.round(((monthly - base) / base) * 100) : null,
      isSelected: m.id === selected.id,
    };
  });
}

/** Re-export the Claude plan helpers so the Opus page uses one source of truth. */
export { CLAUDE_PLANS, planPrice, recommendPlan, breakEvenRequestsPerDay };

export type { BillingMode };
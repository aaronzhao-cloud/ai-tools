// Kimi (Moonshot AI) API pricing. Rates checked on 2026-12-24 against:
// - https://www.kimi.ai/resources/kimi-k3-1-pro-pricing (USD)
// - https://platform.kimi.ai/docs/pricing/chat (billing rules)
// - https://platform.kimi.com/docs/pricing/chat (CNY list prices)
// All rates are per million tokens (MTok).

export type KimiCurrency = 'USD' | 'CNY';
export type KimiTtl = '5m' | '1h';

export type KimiPriceRow = {
  input: number;
  output: number;
  cacheHit: number;
  write5m: number;
  write1h: number;
};

export type KimiModel = {
  id: string;
  name: string;
  note: string;
  usd: KimiPriceRow;
  cny: KimiPriceRow;
  /** Batch API is available for kimi-k3.1-pro and kimi-k3 at 60% of standard prices. */
  batch: boolean;
  /** False for announced models that cannot be called on the API platform yet. */
  available: boolean;
};

export const KIMI_MODELS: KimiModel[] = [
  {
    id: 'kimi-k3.1-pro',
    name: 'Kimi K3.1 Pro',
    note: 'Flagship for long-horizon coding and knowledge work',
    usd: { input: 2, output: 10, cacheHit: 0.2, write5m: 2, write1h: 4 },
    cny: { input: 13, output: 68, cacheHit: 1.3, write5m: 13, write1h: 26 },
    batch: true,
    available: true,
  },
  {
    id: 'kimi-k3.1-pro-highspeed',
    name: 'Kimi K3.1 Pro Highspeed',
    note: 'Same model with faster output at higher token rates',
    usd: { input: 4, output: 20, cacheHit: 0.2, write5m: 4, write1h: 8 },
    cny: { input: 26, output: 136, cacheHit: 1.3, write5m: 26, write1h: 52 },
    batch: false,
    available: true,
  },
  {
    id: 'kimi-k3',
    name: 'Kimi K3',
    note: 'Previous-generation flagship; 1M-token context',
    usd: { input: 3, output: 15, cacheHit: 0.3, write5m: 3, write1h: 6 },
    cny: { input: 20, output: 100, cacheHit: 2, write5m: 20, write1h: 40 },
    batch: true,
    available: true,
  },
];

/** Published rate for K3.2 Flash (released 2026-12-24). API and open weights roll out in the coming weeks; not self-serve as of 2026-12-25. */
export const KIMI_FLASH: KimiModel = {
  id: 'kimi-k3.2-flash',
  name: 'Kimi K3.2 Flash',
  note: 'Released Dec 24, 2026; API opening in coming weeks — contact sales for access',
  usd: { input: 0.3, output: 1.2, cacheHit: 0.006, write5m: 0.3, write1h: 0.6 },
  cny: { input: 2, output: 8, cacheHit: 0.04, write5m: 2, write1h: 4 },
  batch: false,
  available: false,
};

export type KimiPlan = {
  id: 'free' | 'plus' | 'pro' | 'max' | 'ultra';
  name: string;
  monthly: number;
  annualMonthly: number;
  annualTotal: number;
  summary: string;
};

/** Kimi membership (consumer plans), separate from API pay-as-you-go. Checked 2026-12-24. */
export const KIMI_PLANS: KimiPlan[] = [
  { id: 'free', name: 'Free', monthly: 0, annualMonthly: 0, annualTotal: 0, summary: 'Limited usage' },
  { id: 'plus', name: 'Plus', monthly: 19, annualMonthly: 15, annualTotal: 180, summary: 'Kimi Code, research, office tasks and Agent Swarm' },
  { id: 'pro', name: 'Pro', monthly: 39, annualMonthly: 31, annualTotal: 372, summary: '2× Agent credits, Goal Mode, Kimi Claw and Highspeed access' },
  { id: 'max', name: 'Max', monthly: 99, annualMonthly: 79, annualTotal: 948, summary: '5× Agent credits, 4 parallel agent tasks, 100 projects' },
  { id: 'ultra', name: 'Ultra', monthly: 199, annualMonthly: 159, annualTotal: 1908, summary: '10× Agent credits and 25 scheduled / widget tasks' },
];

export type KimiCostInput = {
  modelId: string;
  currency: KimiCurrency;
  requestsPerDay: number;
  inputTokens: number;
  outputTokens: number;
  cacheHitPct: number;
  cacheWritePct: number;
  daysPerMonth: number;
  ttl: KimiTtl;
  batch: boolean;
};

export type KimiBreakdown = {
  uncachedInput: number;
  cacheHits: number;
  cacheWrites: number;
  output: number;
};

export type KimiCostResult = {
  perRequest: number;
  perDay: number;
  monthly: number;
  totalRequests: number;
  breakdown: KimiBreakdown;
  /** Monthly cache saving versus sending all input as uncached input, same batch setting. */
  cacheSavings: number;
  cacheSavingsPct: number;
  batchApplied: boolean;
  multiplier: number;
  effectiveRates: KimiPriceRow;
  rates: KimiPriceRow;
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : 0));

export function kimiBatchEligible(model: KimiModel): boolean {
  return model.batch;
}

export function calculateKimiCost(input: KimiCostInput): KimiCostResult {
  const model = KIMI_MODELS.find((m) => m.id === input.modelId) ?? KIMI_MODELS[0];
  const currency = input.currency === 'CNY' ? 'CNY' : 'USD';
  const rates = currency === 'CNY' ? model.cny : model.usd;
  const requestsPerDay = clamp(input.requestsPerDay, 0, 1_000_000);
  const inputTokens = clamp(input.inputTokens, 0, 10_000_000);
  const outputTokens = clamp(input.outputTokens, 0, 10_000_000);
  const hitPct = clamp(input.cacheHitPct, 0, 100);
  const writePct = clamp(input.cacheWritePct, 0, 100 - hitPct);
  const uncachedPct = Math.max(0, 100 - hitPct - writePct);
  const days = clamp(input.daysPerMonth, 0, 31);
  const batchApplied = Boolean(input.batch) && model.batch;
  const multiplier = batchApplied ? 0.6 : 1;
  const writeRate = input.ttl === '1h' ? rates.write1h : rates.write5m;
  const effectiveRates: KimiPriceRow = { ...rates, write5m: writeRate };

  const M = 1_000_000;
  const breakdown: KimiBreakdown = {
    uncachedInput: (inputTokens * (uncachedPct / 100) * rates.input * multiplier) / M,
    cacheHits: (inputTokens * (hitPct / 100) * rates.cacheHit * multiplier) / M,
    cacheWrites: (inputTokens * (writePct / 100) * writeRate * multiplier) / M,
    output: (outputTokens * rates.output * multiplier) / M,
  };
  const perRequest = breakdown.uncachedInput + breakdown.cacheHits + breakdown.cacheWrites + breakdown.output;
  const perDay = perRequest * requestsPerDay;
  const monthly = perDay * days;

  const noCachePerRequest = ((inputTokens * rates.input) / M + (outputTokens * rates.output) / M) * multiplier;
  const noCacheMonthly = noCachePerRequest * requestsPerDay * days;
  const cacheSavings = Math.max(0, noCacheMonthly - monthly);
  const cacheSavingsPct = noCacheMonthly > 0 ? Math.round((cacheSavings / noCacheMonthly) * 100) : 0;

  return {
    perRequest,
    perDay,
    monthly,
    totalRequests: requestsPerDay * days,
    breakdown,
    cacheSavings,
    cacheSavingsPct,
    batchApplied,
    multiplier,
    effectiveRates,
    rates,
  };
}

export function compareKimiModels(input: KimiCostInput): { modelId: string; name: string; monthly: number }[] {
  return KIMI_MODELS.map((m) => ({
    modelId: m.id,
    name: m.name,
    monthly: calculateKimiCost({ ...input, modelId: m.id }).monthly,
  }));
}

export function formatKimiMoney(value: number, currency: KimiCurrency, digits = 2): string {
  const sym = currency === 'CNY' ? '¥' : '$';
  return sym + value.toFixed(digits);
}

export function formatKimiMoney4(value: number, currency: KimiCurrency): string {
  const sym = currency === 'CNY' ? '¥' : '$';
  return sym + value.toFixed(4);
}

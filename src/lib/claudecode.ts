// Claude Code cost model. Prices checked against Anthropic's public pricing pages on 2026-12-25.
// Claude Opus 5.6 and Sonnet 5.6 launched 2026-12-21 at the same list prices as 5.5.
// All rates are USD per million tokens (MTok).

export type PriceRow = {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite5m: number;
};

export type ClaudeModel = {
  id: string;
  name: string;
  note: string;
  price: PriceRow;
  /** Claude Haiku 5.5 charges higher rates when the prompt is over 100K tokens. */
  longPrompt?: PriceRow & { threshold: number };
};

export const CLAUDE_MODELS: ClaudeModel[] = [
  {
    id: 'sonnet-5-6',
    name: 'Claude Sonnet 5.6',
    note: 'Newest default (Dec 21, 2026); same price as 5.5, 1M context, thinking always on',
    price: { input: 2, output: 10, cacheRead: 0.1, cacheWrite5m: 2.5 },
  },
  {
    id: 'opus-5-6',
    name: 'Claude Opus 5.6',
    note: 'Newest flagship for long-running agentic coding (Dec 21, 2026); same price as 5.5',
    price: { input: 4, output: 20, cacheRead: 0.2, cacheWrite5m: 5 },
  },
  {
    id: 'sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    note: 'Best mix of speed and intelligence; default for most Claude Code work',
    price: { input: 2, output: 10, cacheRead: 0.1, cacheWrite5m: 2.5 },
  },
  {
    id: 'opus-5-5',
    name: 'Claude Opus 5.5',
    note: 'Strongest model for long-running agentic coding',
    price: { input: 4, output: 20, cacheRead: 0.2, cacheWrite5m: 5 },
  },
  {
    id: 'fable-5-2',
    name: 'Claude Fable 5.2',
    note: 'Top model for demanding reasoning; included on Max and Ultra',
    price: { input: 8, output: 40, cacheRead: 0.2, cacheWrite5m: 10 },
  },
  {
    id: 'haiku-5-5',
    name: 'Claude Haiku 5.5',
    note: 'Fast, low-cost model for simple edits and high-volume tasks',
    price: { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite5m: 0.125 },
    longPrompt: { threshold: 100000, input: 0.5, output: 2.5, cacheRead: 0.05, cacheWrite5m: 0.625 },
  },
];

export type ClaudePlan = {
  id: 'pro' | 'max' | 'ultra';
  name: string;
  monthly: number;
  annualMonthly?: number;
  summary: string;
};

export const CLAUDE_PLANS: ClaudePlan[] = [
  {
    id: 'pro',
    name: 'Pro',
    monthly: 20,
    annualMonthly: 17,
    summary: 'Claude Code included. 1x usage; shared 5-hour and weekly limits with Claude apps. Fable is paid with usage credits.',
  },
  {
    id: 'max',
    name: 'Max',
    monthly: 100,
    summary: '5x Pro usage every 5 hours and every week. Fable included up to half your weekly limit. Includes $100/month API credits.',
  },
  {
    id: 'ultra',
    name: 'Ultra',
    monthly: 200,
    summary: '10x Pro weekly usage. No 5-hour limit for verified accounts. Fable up to half weekly limit. Includes $200/month API credits.',
  },
];

export type BillingMode = 'monthly' | 'annual';

/** Effective monthly price of a plan under the chosen billing mode. */
export function planPrice(plan: ClaudePlan, billing: BillingMode = 'monthly'): number {
  if (billing === 'annual' && plan.annualMonthly) return plan.annualMonthly;
  return plan.monthly;
}

export const TEAM_PLANS = [
  { name: 'Team Standard', monthly: 25, annualMonthly: 20, note: 'More usage than Pro; Claude Code included' },
  { name: 'Team Premium', monthly: 125, annualMonthly: 100, note: '5x Standard seat usage; Claude Code included' },
  { name: 'Enterprise', monthly: 20, annualMonthly: 20, note: 'Per seat + usage at API rates; 20-seat minimum, billed annually' },
];

export type ClaudeCostInput = {
  modelId: string;
  requestsPerDay: number;
  inputTokens: number;
  outputTokens: number;
  cacheHitPct: number;
  cacheWritePct: number;
  daysPerMonth: number;
};

export type CostBreakdown = {
  uncachedInput: number;
  cacheReads: number;
  cacheWrites: number;
  output: number;
};

export type ClaudeCostResult = {
  perRequest: number;
  perDay: number;
  monthly: number;
  totalRequests: number;
  effectiveRates: PriceRow;
  breakdown: CostBreakdown;
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : 0));

export function effectiveRates(model: ClaudeModel, inputTokens: number): PriceRow {
  if (model.longPrompt && inputTokens > model.longPrompt.threshold) {
    return {
      input: model.longPrompt.input,
      output: model.longPrompt.output,
      cacheRead: model.longPrompt.cacheRead,
      cacheWrite5m: model.longPrompt.cacheWrite5m,
    };
  }
  return model.price;
}

export function calculateClaudeCost(input: ClaudeCostInput): ClaudeCostResult {
  const model = CLAUDE_MODELS.find((m) => m.id === input.modelId) ?? CLAUDE_MODELS[0];
  const requestsPerDay = clamp(input.requestsPerDay, 0, 100000);
  const inputTokens = clamp(input.inputTokens, 0, 10000000);
  const outputTokens = clamp(input.outputTokens, 0, 10000000);
  const hitPct = clamp(input.cacheHitPct, 0, 100);
  const writePct = clamp(input.cacheWritePct, 0, 100 - hitPct);
  const uncachedPct = Math.max(0, 100 - hitPct - writePct);
  const days = clamp(input.daysPerMonth, 0, 31);
  const rates = effectiveRates(model, inputTokens);

  const M = 1_000_000;
  const breakdown: CostBreakdown = {
    uncachedInput: (inputTokens * (uncachedPct / 100) * rates.input) / M,
    cacheReads: (inputTokens * (hitPct / 100) * rates.cacheRead) / M,
    cacheWrites: (inputTokens * (writePct / 100) * rates.cacheWrite5m) / M,
    output: (outputTokens * rates.output) / M,
  };
  const perRequest = breakdown.uncachedInput + breakdown.cacheReads + breakdown.cacheWrites + breakdown.output;
  const perDay = perRequest * requestsPerDay;
  const monthly = perDay * days;
  return {
    perRequest,
    perDay,
    monthly,
    totalRequests: requestsPerDay * days,
    effectiveRates: rates,
    breakdown,
  };
}

export type Recommendation = {
  id: 'api' | 'pro' | 'max' | 'ultra';
  name: string;
  price: number;
  headline: string;
  detail: string;
};

/** Compare the API-equivalent monthly bill with list plan prices only. Plans have opaque usage caps, not token allowances. */
export function recommendPlan(monthlyApiCost: number, billing: BillingMode = 'monthly'): Recommendation {
  const cost = Math.max(0, Number.isFinite(monthlyApiCost) ? monthlyApiCost : 0);
  const pro = CLAUDE_PLANS.find((p) => p.id === 'pro')!;
  const max = CLAUDE_PLANS.find((p) => p.id === 'max')!;
  const ultra = CLAUDE_PLANS.find((p) => p.id === 'ultra')!;
  const proPrice = planPrice(pro, billing);
  const maxPrice = planPrice(max, billing);
  const ultraPrice = planPrice(ultra, billing);
  const proLabel = billing === 'annual' ? `$${proPrice}/month, annual billing` : `$${proPrice}/month`;
  if (cost < proPrice) {
    return {
      id: 'api',
      name: 'Pay-as-you-go API',
      price: cost,
      headline: `API is likely cheapest at about $${cost.toFixed(2)}/month`,
      detail: 'No subscription needed. You pay per token, but you do not get the Claude apps or a fixed plan allowance.',
    };
  }
  if (cost < maxPrice) {
    return {
      id: 'pro',
      name: 'Claude Pro',
      price: proPrice,
      headline: `Pro (${proLabel}) is cheaper than your API estimate by $${(cost - proPrice).toFixed(2)}/month`,
      detail: 'Pro includes Claude Code, but has 5-hour and weekly limits shared with Claude apps. Upgrade to Max if you hit those limits.',
    };
  }
  if (cost < ultraPrice) {
    return {
      id: 'max',
      name: 'Claude Max',
      price: maxPrice,
      headline: `Max ($${maxPrice}/month) is cheaper than your API estimate by $${(cost - maxPrice).toFixed(2)}/month`,
      detail: 'Max gives 5x Pro usage every 5 hours and every week, plus $100/month in API credits. Heavy parallel sessions can still hit weekly caps.',
    };
  }
  return {
    id: 'ultra',
    name: 'Claude Ultra',
    price: ultraPrice,
    headline: `Ultra ($${ultraPrice}/month) is cheaper than your API estimate by $${(cost - ultraPrice).toFixed(2)}/month`,
    detail: 'Ultra gives 10x Pro weekly usage and no 5-hour limit for verified accounts. Weekly limits still apply; API credits cover overflow.',
  };
}

/** Requests per day needed for a fixed-price plan to cost less than the API at the current token mix. */
export function breakEvenRequestsPerDay(planMonthlyPrice: number, perRequest: number, daysPerMonth: number): number | null {
  if (!Number.isFinite(planMonthlyPrice) || planMonthlyPrice <= 0) return null;
  if (!Number.isFinite(perRequest) || perRequest <= 0) return null;
  if (!Number.isFinite(daysPerMonth) || daysPerMonth <= 0) return null;
  return Math.ceil(planMonthlyPrice / (perRequest * daysPerMonth));
}

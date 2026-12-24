// Anthropic Max pricing model. Reuses the Claude price table checked on 2026-12-24.
import {
  CLAUDE_MODELS,
  CLAUDE_PLANS,
  calculateClaudeCost,
  recommendPlan,
  planPrice,
  breakEvenRequestsPerDay,
  type ClaudeCostInput,
  type BillingMode,
  type ClaudeCostResult,
  type Recommendation,
} from './claudecode.ts';

export { CLAUDE_MODELS, CLAUDE_PLANS };

/** Monthly Claude Platform API credits included with each plan, per claude.com/pricing (checked 2026-12-24). */
export const INCLUDED_API_CREDITS: Record<'pro' | 'max' | 'ultra', number> = {
  pro: 0,
  max: 100,
  ultra: 200,
};

export type MaxVerdict = {
  id: 'api' | 'pro' | 'max' | 'ultra';
  headline: string;
  detail: string;
  /** Monthly API-equivalent bill minus Max's list price. Positive = Max is cheaper than API alone. */
  maxVsApi: number;
};

export type MaxAssessment = {
  cost: ClaudeCostResult;
  rec: Recommendation;
  breakEven: { pro: number | null; max: number | null; ultra: number | null };
  verdict: MaxVerdict;
  includedCredits: { pro: number; max: number; ultra: number };
};

const fmt = (n: number) => '$' + n.toFixed(2);

/** Explain the Max decision in plain numbers, while still honouring any cheaper Pro/Ultra fit. */
export function assessAnthropicMax(input: ClaudeCostInput, billing: BillingMode = 'monthly'): MaxAssessment {
  const cost = calculateClaudeCost(input);
  const rec = recommendPlan(cost.monthly, billing);
  const pro = CLAUDE_PLANS.find((p) => p.id === 'pro')!;
  const max = CLAUDE_PLANS.find((p) => p.id === 'max')!;
  const ultra = CLAUDE_PLANS.find((p) => p.id === 'ultra')!;
  const maxPrice = planPrice(max, billing);
  const proPrice = planPrice(pro, billing);
  const ultraPrice = planPrice(ultra, billing);
  const days = input.daysPerMonth;
  const breakEven = {
    pro: breakEvenRequestsPerDay(proPrice, cost.perRequest, days),
    max: breakEvenRequestsPerDay(maxPrice, cost.perRequest, days),
    ultra: breakEvenRequestsPerDay(ultraPrice, cost.perRequest, days),
  };
  const maxVsApi = cost.monthly - maxPrice;
  const maxBe = breakEven.max == null ? '—' : `${breakEven.max} requests/day`;

  let verdict: MaxVerdict;
  if (rec.id === 'api') {
    verdict = {
      id: 'api',
      maxVsApi,
      headline: `Pay-as-you-go API is cheaper at this volume`,
      detail: `At ${fmt(cost.monthly)}/month, API costs less than Pro (${fmt(proPrice)}) and Max (${fmt(maxPrice)}). At your token mix, Max only beats API on price above about ${maxBe}.`,
    };
  } else if (rec.id === 'pro') {
    verdict = {
      id: 'pro',
      maxVsApi,
      headline: `Pro is the cheaper fit — Max costs ${fmt(maxPrice - cost.monthly)}/month more than your API estimate`,
      detail: `Pro is ${fmt(proPrice)}/month and your API-equivalent bill is ${fmt(cost.monthly)}. Max only beats API on price above about ${maxBe}; upgrade sooner if you keep hitting Pro's 5-hour limits.`,
    };
  } else if (rec.id === 'max') {
    verdict = {
      id: 'max',
      maxVsApi,
      headline: `Max is likely worth it: your API-equivalent bill is ${fmt(cost.monthly)}/month`,
      detail: `That is ${fmt(Math.max(0, maxVsApi))}/month above Max's ${fmt(maxPrice)} list price. Max also adds $100/month in Claude Platform API credits, which are separate from plan usage.`,
    };
  } else {
    verdict = {
      id: 'ultra',
      maxVsApi,
      headline: `At this volume Ultra is the better price fit`,
      detail: `Your API-equivalent bill is ${fmt(cost.monthly)}/month, above Ultra's ${fmt(ultraPrice)}. Max costs ${fmt(maxPrice)} and gives 5× Pro usage; Ultra adds 10× Pro weekly usage and no 5-hour limit for verified accounts.`,
    };
  }

  return {
    cost,
    rec,
    breakEven,
    verdict,
    includedCredits: { ...INCLUDED_API_CREDITS },
  };
}

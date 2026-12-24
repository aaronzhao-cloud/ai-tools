# Anthropic Max pricing & usage calculator

- Status: todo — not built.
- Planned slug / URL: `/anthropic-max` (standalone task page, English).
- Search task: `anthropic max pricing`, `claude max plan worth it`, `claude max usage limits`.
- Page type: pricing & usage calculator comparing Max ($100/month, 5x Pro every 5 hours and every week) with Pro ($20) and Ultra ($200, 10x Pro weekly, no 5-hour limit for verified accounts).
- Must verify on build day: exact plan names (old "Max 20x" now maps to Ultra), included API credits ($100 Max / $200 Ultra), Fable weekly cap, 5-hour and weekly limit wording from claude.com/pricing and support.claude.com.
- Inputs: requests/day or token volume, model, cache hit rate; output: API-equivalent monthly cost vs Max price, break-even usage, value of included API credits.
- Acceptance: official sources + checked date, no invented token quotas, clear note that plan limits are not fixed token allowances, mobile 390px no overflow, unit tests for break-even math.
- Guide page: `/<slug>/guide/` — all How it works / FAQ / sources go here; main page keeps only one light guide link and no FAQ/How it works blocks.

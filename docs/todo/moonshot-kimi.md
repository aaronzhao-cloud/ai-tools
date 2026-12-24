# Moonshot Kimi pricing & usage calculator

- Status: todo — not built.
- Planned slug / URL: `/moonshot-kimi` (standalone task page, English).
- Search task: `kimi pricing`, `moonshot kimi api pricing`, `kimi k2 cost calculator`.
- Page type: token cost calculator + plan/API comparison.
- Must verify on build day: Moonshot/Kimi official pricing page for current model IDs (K2 series and any newer models), RMB vs USD rates, context tiers, cache pricing and subscription plan prices; do not reuse stale prices from third-party blogs.
- Inputs: model, requests/day, input/output tokens, cache hit rate, days/month; output: monthly API estimate, cost per 1M tokens, and comparison with any available subscription plan.
- Acceptance: official source links + checked date, currency clearly labelled, mobile 390px no overflow, unit tests for the cost math.
- Guide page: `/<slug>/guide/` — all How it works / FAQ / sources go here; main page keeps only one light guide link and no FAQ/How it works blocks.

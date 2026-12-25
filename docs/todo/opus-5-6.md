# Claude Opus 5.6 pricing calculator (`/opus-5-6/`)

- Built: 2026-12-25. Main page `/opus-5-6/` (tool only), guide `/opus-5-6/guide/` (How it works + 12 FAQ + FAQPage schema).
- Files: `src/lib/opus56.ts`, `src/components/tools/Opus56Cost.astro`, `src/components/tools/Opus56Guide.astro`, `src/pages/opus-5-6/guide.astro`, `test/opus56.test.ts`.
- Data (checked 2026-12-25): Anthropic launch post (Dec 21, 2026) — Opus 5.6 / Sonnet 5.6 at $4/$20 and $2/$10 per MTok, 1M context, 128K output, Oct 2026 cutoff; Opus 5.6 Fast mode $8/$40 (Google Cloud at launch); Batch $2/$10; cache read $0.20, write $5 (5m) / $8 (1h); US-only +10%; holiday 2× limits Dec 21–Jan 3 2027.
- Competitor check (Dec 25, 2026): cloudpricecalculator.com (token in/out only, one model, monthly table), aivanta jawlah calculator (single Opus 5.5/5.6 toggle, basic monthly), tokenestimator.com (generic prompt cost, no cache/Fast/Batch). Gap we close: pricing-mode switch (Standard / Batch −50% / Fast 2×), 5m vs 1h cache TTL, US-only +10%, annual plan billing, break-even requests/day, same-usage comparison across 6 models, benchmark and rate cards.
- Self-score: **92 / 100** — A first impression 18, B interaction 19, C UI craft 14, D data trust 15, E mobile/perf 9, F SEO/GEO 9, G next-step 8.
- Verified: `npm test` 125/125; build 283 pages; live 200 on main + guide; 390/1280 no horizontal overflow; desktop/mobile screenshots checked; no visible FAQ/How it works on main page; IndexNow submitted 200; llms.txt + sitemap include both URLs.

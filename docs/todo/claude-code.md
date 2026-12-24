# Claude Code pricing calculator

- Status: **done** — live at `/claude-code`, guide at `/claude-code/guide/`.
- Search task: `claude code pricing`, `claude code cost calculator`, `claude pro vs max`.
- Page type: interactive API-cost calculator + official plan comparison (main page = tool only).

## Built
- Main: `src/components/tools/ClaudeCodeCost.astro`, logic `src/lib/claudecode.ts`, tests `test/claudecode.test.ts`.
- Guide: `src/pages/claude-code/guide.astro` + `src/components/tools/ClaudeCodeGuide.astro` (How it works, worked example, subscription vs API, rates, 6 FAQs, sources, back link).
- Main page: `guideOnly: true` — no How it works / FAQ / Questions blocks; one light `Pricing guide →` link to the guide; no FAQPage on main, FAQPage + Breadcrumb on guide.
- Interactivity: 3 quick presets (Light / Daily coding / Heavy agent), 4 models, monthly/annual plan switch, live API estimate + monthly breakdown, prompt-caching savings, break-even requests/day for Pro/Max/Ultra, dynamic best-fit plan card, copy estimate, reset; mobile fixed bottom summary bar.

## Data checked 2026-12-24
- `https://claude.com/pricing` — plans: Pro $20/mo ($17 annual, $200 up front), Max $100/mo, Ultra $200/mo, Team Standard $25/seat ($20 annual), Team Premium $125 ($100 annual), Enterprise $20/seat + API usage. Free has no Claude Code.
- `https://platform.claude.com/docs/en/about-claude/pricing` — API rates (USD/MTok): Sonnet 5.5 $2/$10, cache read $0.10, 5m cache write $2.50; Opus 5.5 $4/$20, $0.20, $5; Fable 5.2 $8/$40, $0.20, $10; Haiku 5.5 $0.10/$0.50, $0.01, $0.125 (over 100K prompt $0.50/$2.50, $0.05, $0.625).
- Default sample: Sonnet 5.5, 40 req/day × 22 days, 30K input / 1.5K output, 70% cache hit / 10% cache write = **$32.21/mo**, Pro ($20) recommended; caching saves $33.79/mo (51%).

## Benchmark before build (3 competitors + 2 directories/rankings)
- **OverpayingForAI** (`overpayingforai.com/guides/claude-agent-api-cost/`): big API-cost stat cards, token-type breakdown, cost-vs-plan comparison. Borrowed: result-first stat hierarchy + breakdown bars.
- **SessionWatcher** (`sessionwatcher.com/guides/claude-pay-as-you-go-pricing`): daily average cost + break-even table by plan. Borrowed: break-even requests/day callout and plan toggle.
- **Seats & Tokens** (`seatsandtokens.com/guides/claude-code-pricing`): plan comparison and subscription-vs-API framing. Borrowed: clean 3-plan cards + short caveat that caps are not token allowances.
- **Toolradar** (`toolradar.com/guides/best-ai-coding-tools`) / **NxCode** best-AI-tools ranking: category cards, “best for / price” comparison structure, trust signals. Borrowed: scannable presets, concise plan summaries, checked-date stamps — no copied images, code, copy or ratings.

## Why ours is better than those pages
- Real calculator with 4 models (including Haiku long-prompt threshold) rather than static example numbers.
- Cache hit/write levers with live “caching saves $X/mo (Y%)”.
- Monthly/annual plan switch + break-even requests/day for every plan + dynamic Best-fit card.
- Copy estimate, zero-usage safe math, full mobile layout with fixed bottom result bar.
- Main page has zero explanation walls; all method/FAQ/sources live in `/claude-code/guide/`.

## Self-score (100-point task page rubric, target ≥90)
| A first impression 20 | B interaction 20 | C UI craft 15 | D data trust 15 | E mobile/perf 10 | F SEO/GEO 10 | G next step 10 | Total |
|---|---|---|---|---|---|---|---|
| 18 | 19 | 14 | 14 | 9 | 10 | 9 | **93** |

## Acceptance
- `npm test` 95/95 pass; `npm run build` 275 pages.
- Main visible text contains no `How it works`, `FAQ`, `Questions`, `What it checks`, `Who is it for`; exactly one link to `/claude-code/guide/`; main JSON-LD = SoftwareApplication + BreadcrumbList (no FAQPage); guide JSON-LD = WebPage + FAQPage + BreadcrumbList; guide in sitemap.
- Desktop 1280 and mobile 390 screenshots checked: no horizontal overflow, no JS errors; presets, annual switch, reset, zero usage, copy and mobile bar verified.

# Claude Code pricing calculator

- Status: **done** — live page `/claude-code` in this repo.
- Search task: `claude code pricing`, `claude code cost calculator`, `claude pro vs max`.
- Page type: interactive API-cost calculator + official plan comparison.
- Built: `src/components/tools/ClaudeCodeCost.astro`, `src/lib/claudecode.ts`, `test/claudecode.test.ts`.
- Data: Anthropic plans and API rates checked 2026-12-24 from claude.com/pricing and platform.claude.com/docs/en/about-claude/pricing.
- Acceptance: browser-only math, mobile 390px no overflow, official sources linked on the page.

# Backlog: standalone task pages to build

These are separate, single-task pages planned for aivista.app. Each task gets its own page, its own URL and its own data check before launch.

1. [Claude Code pricing calculator](./claude-code.md) — **built** at `/claude-code`
2. [Anthropic Max pricing & usage calculator](./anthropic-max.md) — planned at `/anthropic-max`
3. [Apple Virtualization comparison & picker](./apple-virtualization.md) — planned at `/apple-virtualization`
4. [Moonshot Kimi pricing & usage calculator](./moonshot-kimi.md) — planned at `/moonshot-kimi`

Rules for every task page:
- One search task per page; no multi-tool hub inside a single task page.
- Verify every price, limit and plan name on the vendor's official page on the day of build; record the checked date and source links on the page.
- Calculator runs client-side; no upload and no login.
- English-first (`locales: ['en']`), mobile 390px must have no horizontal overflow.
- Add a data-backed short FAQ, a visible checked date and a clear "how the estimate works" note.

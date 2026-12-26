# Task page standard — 90-point gate (2026-12-24)

Full spec: `/Users/dragon/Documents/AIWeb/shared/任务内页90分规范-20261224.md`

## Hard rules (any violation = rework)

1. **The main task page is the tool, not an article.** No `How it works`, `Questions`, `FAQ`, `What it checks`, `Who is it for` or similar explanation blocks on the main page — not even the headings. Put all of that in a dedicated inner guide page: `/<slug>/guide/`.
2. **Main page keeps one light link** to its guide page (`Pricing guide →`). The guide page links back to the tool, is indexable, in the sitemap, and carries Breadcrumb + FAQPage (only because FAQ is visible there). Main page keeps WebApplication + Breadcrumb, **no FAQPage** unless FAQ is visible on that page.
3. **90-point gate.** Score every task page out of 100 (A first impression 20 / B tool interaction 20 / C UI craft 15 / D data trust & comparison 15 / E mobile & performance 10 / F SEO/GEO 10 / G next-step flow 10). Total ≥90 and no dimension below the floor in the spec; under 90 = not delivered.
4. **Benchmark before building.** Inspect 3–5 same-keyword competitors (real calculators / comparison pages with subscriptions or traffic) and 2 AI tool directories/ranking sites; write a short "what they have / how we beat it" note. Copy structure and information design only — never images, code, copy or ratings.
5. **Data from official pages only**, with checked date and source links on the page. No invented numbers, user counts or reviews.
6. **Main page must have real interactivity**: live calculation/result, quick scenario presets, mode switch (e.g. monthly/annual), comparison bars, copy/share result, reset — at least 3 of these. Not just a few inputs and a number.
7. English-first (`locales: ['en']`), 390px with no horizontal overflow, real desktop/mobile screenshots checked before delivery.

## Backlog

1. [Claude Code pricing calculator](./claude-code.md) — built at `/claude-code`, guide at `/claude-code/guide/`
2. [Anthropic Max pricing & usage calculator](./anthropic-max.md) — built at `/anthropic-max`, guide `/anthropic-max/guide/` — self-score **93**
3. [Apple Virtualization comparison & picker](./apple-virtualization.md) — built at `/apple-virtualization`, guide `/apple-virtualization/guide/` — self-score **91**
4. [Moonshot Kimi pricing & usage calculator](./moonshot-kimi.md) — built at `/moonshot-kimi`, guide `/moonshot-kimi/guide/` — self-score **93**
5. [Claude Opus 5.6 pricing calculator](./opus-5-6.md) — built at `/opus-5-6`, guide `/opus-5-6/guide/` — self-score **92**
6. [AI Agent Sandbox Picker](./gvisor.md) — built at `/gvisor`, guide `/gvisor/guide/` — self-score **94**
7. [HD-2D World Builder demos & prompt builder](./hd2d-world-builder.md) — built at `/hd2d-world-builder`, guide `/hd2d-world-builder/guide/` — self-score **94**
8. [GSQ RCO GGUF GPU selector](./gsq-rco.md) — built at `/gsq-rco`, guide `/gsq-rco/guide/` — self-score **94**

Each task = one standalone task page + one guide page. Do not put FAQ / How it works text blocks on the main page.

## Follow-ups (2026-12-24 evening)
- **IndexNow submitted:** Claude Code, Anthropic Max, Apple Virtualization and Moonshot Kimi task pages + their `/guide/` pages (8 URLs) were POSTed to `api.indexnow.org` (Bing/Yandex) — HTTP **202** accepted; key file `https://aivista.app/529782d8708ede3c09101784c4e5b8d0.txt` returns 200. All 8 live URLs rechecked 200.
- **Done — live sitemap (v113, 2026-12-24 晚):** `aiweb-platform` now merges all Astro paths into `https://aivista.app/sitemap.xml` (505 URLs, including the 8 task/guide pages + localized pages); `/sitemap-index.xml` returns a 200 sitemap index and `/sitemap-0.xml` 301s to `/sitemap.xml`. Worker Version `8a1e934e-0f02-41a4-ab97-ff5a19212392`; tests `test/v113-aivista-sitemap.test.ts` pass. GSC now shows `/sitemap.xml` submitted 2026-12-24 with 505 discovered pages.
- **Done — GSC Request indexing / quota:** GSC session is logged in again; all 20 domains' sitemap statuses checked and stale counts resubmitted (haircutstyle 280, virtualoutfit 1062, fridgerecipes 558, glassestryon 206, drawingtutorial 37, clonevoice 13, coloringpal 39, codetiny 138, elwyn 564). Request indexing for the 8 aivista URLs / clonevoice audio-translator URLs could not be queued today because GSC says daily quota exceeded ("超出了配额") — they are in the sitemaps now and will be picked up automatically; retry Request indexing tomorrow if still unindexed.

- **2026-12-25:** `/opus-5-6/` + `/opus-5-6/guide/` built and deployed (Pages `eb56681b`), IndexNow 200, Worker llms/sitemap updated.
- **2026-12-25:** `/gvisor/` + `/gvisor/guide/` upgraded from the 75-point Worker static page to the Astro interactive sandbox picker (self-score 94); Worker gvisor site disabled; sitemap/llms updated; IndexNow submitted.

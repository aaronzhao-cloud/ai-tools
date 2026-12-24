# Apple Virtualization comparison & picker

- Status: **done** — live at `/apple-virtualization`, guide at `/apple-virtualization/guide/`.
- Search task: `apple virtualization framework`, `apple virtualization vs utm`, `apple silicon vm docker alternatives`.
- Page type: three-answer picker + five-option comparison matrix + framework explainer (main page = tool only).

## Built
- Main: `src/components/tools/AppleVirtPicker.astro`, logic `src/lib/applevirt.ts` (5 options, 5 workloads, 2 budgets, 3 use types, scoring + price notes), tests `test/applevirt.test.ts` (7).
- Guide: `src/pages/apple-virtualization/guide.astro` + `src/components/tools/AppleVirtGuide.astro` (scoring method, framework capabilities/limits, option table, scenario playbook, pricing fine print, 6 FAQs, sources, back link).
- Main page: `guideOnly: true`, one light `Buyer's guide →` link, no FAQ / How it works blocks, no FAQPage on main; guide has FAQPage + BreadcrumbList.
- Interactivity: workload buttons (Windows apps / Linux VM / macOS VM / Containers / Build a VM app), Free only vs Paid, Personal / Commercial / Team, live best match + runner-up + price note, copy pick, official page switch, capability filters (Free tier / Windows / macOS guest / Containers), five cards with dynamic fit lines and pricing notes, quick-verdict table for best/free/team, framework spotlight, reset, mobile fixed bottom bar.
- Verified transitions: Linux VM free personal → OrbStack; Windows apps free → UTM, paid → Parallels Desktop; Build a VM app → Apple Virtualization framework; Containers → OrbStack (Docker Desktop for team); Linux commercial free → UTM (OrbStack commercial needs Pro; paid commercial → OrbStack).

## Data checked 2026-12-24
- **Apple Virtualization framework** (`developer.apple.com/documentation/virtualization`): macOS 11+, Swift/Objective-C API, macOS + Linux guests, same CPU architecture as host (arm64 on Apple silicon / x86_64 on Intel), VirtIO devices, shared directories, state save/restore; no standalone app, no Windows guest support, requires Xcode/Virtualization entitlement to adopt.
- **UTM** (`mac.getutm.app`, App Store id1538878817): free open source, Mac App Store $9.99 one-time, QEMU + Apple Virtualization backends, Windows 11 Arm / Linux / macOS guests, snapshots, GUI + utmctl.
- **OrbStack** (`orbstack.dev/pricing`): free for personal non-commercial use; Pro $8/user/month billed annually ($96/yr), required for commercial use; Linux machines + containers, macOS only.
- **Docker Desktop** (`docker.com/pricing`): free for personal, education, non-commercial OSS and small businesses (<250 employees and <$10M annual revenue); Pro $11/mo monthly or $9 annual; Team $16/$15; Business $24/user/month; containers only.
- **Parallels Desktop** (`parallels.com/products/desktop/buy/`): list prices Standard $99.99/yr, Pro $119.99/yr, Business $149.99/yr (promo at check $54.99 / $65.99 / $97.49); Standard one-time $219.99; Windows licence separate; Microsoft-authorized Windows 11 on Apple silicon, DirectX 11 / OpenGL 4.1, Coherence.

## Benchmark before build (3 competitors + 2 directories)
- **OrbStack vs UTM** (`docs.orbstack.dev/compare/utm`): direct feature comparison. Borrowed: crisp capability contrast.
- **Parallels vs UTM** (`parallels.com/products/desktop/compare-utm/`): Windows integration focus. Borrowed: “polish vs free” framing.
- **ScaleNinja Mac VM ranking** (`scaleninja.com/macvisor/vs`) and **TLDR.run compare** (`tools.tldr.run/compare/utm`): shortlist by use case. Borrowed: quick-verdict by job.
- **Toolradar** terminal/OrbStack pages + **alexandre-vazquez.com** Kubernetes comparison table: card/tag/price structure. Structure only; no copied images, code, copy or ratings.

## Why ours is better
- Answers the actual confusion first: Apple Virtualization is a framework, not an app; picker recommends framework vs app.
- Dynamic scoring across workload + budget + commercial/team licensing, with runner-up and evidence-backed price caveats.
- Filterable five-option comparison, quick-verdict table, accessible mobile card table (no horizontal scroll), framework explainer.
- Official data with checked date and links; no unverified benchmark claims; copyable pick; guide holds all method/FAQ/sources.

## Self-score (100-point task page rubric, target ≥90)
| A first impression 20 | B interaction 20 | C UI craft 15 | D data trust 15 | E mobile/perf 10 | F SEO/GEO 10 | G next step 10 | Total |
|---|---|---|---|---|---|---|---|
| 18 | 18 | 14 | 14 | 9 | 9 | 9 | **91** |

## Acceptance
- `npm test` 113/113 pass; `npm run build` 281 pages.
- Main has no `How it works` / `FAQ` / `Questions` / `What it checks` / `Who is it for`; one guide link; main JSON-LD = SoftwareApplication + BreadcrumbList, no FAQPage; guide JSON-LD includes FAQPage + BreadcrumbList; title 60 chars, description 157 chars; both URLs in Astro sitemap and llms.txt.
- Desktop 1280 and mobile 390 checked: scrollWidth = viewport, no JS exceptions, picker transitions, filters, copy and mobile bar verified.
- Open follow-up: live `https://aivista.app/sitemap.xml` is generated by `aiweb-platform` and does not yet include the new Astro task pages; needs a separate safe platform deploy.

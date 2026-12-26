# HD-2D World Builder (`/hd2d-world-builder/`)

- Built: 2026-12-26. Main page `/hd2d-world-builder/` (tool only), guide `/hd2d-world-builder/guide/` (workflow + samples + FAQPage).
- Files: `public/hd2d-world-builder/demo/{terraces,grove,basin,estuary}/index.html`（4 张由 MIT 示例世界生成、英文界面、可离线游玩的 Three.js 白模）, `src/lib/hd2d.ts`, `src/components/tools/Hd2dWorldBuilderTool.astro`, `src/components/tools/Hd2dWorldBuilderGuide.astro`, `src/pages/hd2d-world-builder/guide.astro`, `test/hd2d.test.ts`.
- What it does:
  1. 4 real walkable blockouts (Windchime Harbor / Forest Rest Stop / Spring Basin Market / Tidal Forest) playable in-page with overview/walk, follow-route, place jump, WASD + touch pad.
  2. Live prompt builder: town idea, start, destination, landmarks, route twist, coding agent, Stage 1 (compare 3 layouts) vs full 6-stage workflow, English/中文 output; quick presets; live word/char count; copy prompt; download `.md`; copy share link (URL params); reset.
  3. Attribution: demos generated from `Return7-T/hd2d-world-builder` v0.4.0 examples (MIT); English labels added for this page.

## 竞对拆解（2026-12-26 核对）

| 来源 | 类型 | 有什么 | 缺什么 / 我们怎么补 |
|---|---|---|---|
| [Return7-T/hd2d-world-builder](https://github.com/Return7-T/hd2d-world-builder) | 官方 GitHub（2026-12-21 开源，MIT，Upstar 12-25 榜单显示 400★） | 完整 Skill、4 个示例 world.json、双语 README、六段提示词、安装 zip、release v0.4.0 | 要装 Node 18+ / 克隆仓库 / 跑命令才能看白模；没有在线试玩，也没有按自己的场地生成提示词的表单。我们直接把 4 个白模搬到网页里，并做提示词构建器。 |
| [GameSlash 报道](https://gameslash.app/en/item/a-free-skill-lets-ai-build-octopath-traveler-style-hd-2d-game-towns-you-can-walk-d1dfe6fa)（2026-12-21） | 英文新闻文章 | 背景、Whitehearth 案例图、HD-2D 美术建议、安装步骤、一段固定示例 prompt | 静态文章；不能试走、不能按自己的入口/地标/路线改 prompt；我们做成交互工具页，并把玩法与限制写进 guide。 |
| [RepoRanking 周榜](https://reporanking.com/?ref=producthunt)（2026-12-24 更新） | 开源仓库排行榜 | 一句话简介 + 语言/协议 + GitHub 链接 | 只导流到 GitHub；没有可玩样例、没有 prompt 表单。我们用同一关键词做“试玩 + 生成提示词”落地页。 |
| [Upstar game-dev 周榜](https://upstar.dev/t/game-dev)（2026-12-25 更新，400★，本周 +400） | AI/开源趋势目录（目录 1） | 排名、7 天/24h 星增、一句话描述 | 同上，只是榜单条目，无工具能力。 |
| RepoRanking（目录 2，同上） | 开源趋势目录 | 周榜条目 | 只列条目，无互动。 |

补充核对（2026-12-26）：GitHub REST API 读取 `Return7-T/hd2d-world-builder` 为 MIT、v0.4.0 release；官方英文 README 列出的 4 个示例：terraces / grove / basin / estuary，及 6 个示例灯光。官方明确：目前聚焦室外地图，室内未覆盖；桌面 Godot 4.8 Forward+ 已端到端测试，Unity/Unreal 未充分测试；小树和小道具暂无碰撞。

## 差距与切入点

- 关键词 `hd2d-world-builder` 很新：12/21 才开源，Google 前页目前只有 GitHub、GameSlash 新闻、Upstar/RepoRanking 榜单和几篇聚合稿，没有专门的在线工具页。
- 搜索意图是“拿来就试 + 拿到能直接粘贴的提示词”；纯文章满足不了。我们把 4 张白模做成无需安装的在线试走，并把官方六段提示词做成交互表单，这是目前供给里没有的。
- 页面不复制官方素材图/代码；白模由 MIT 示例 world.json 通过仓库脚本生成，页面标注来源与协议；不冒充官方，不写“官方合作”。

## 自评（5 个 20 分维度 · Raphael 90 分锚点，2026-12-26）

- 1 首屏即工具：18/20 — 1280×900 首屏直接看到 4 个可走白模 + hero “Build my prompt ↓” 一键跳到提示词表单；390×844 首屏同样可见 CTA 与地图 tab；点击 CTA 后 builder 顶部正好落在 sticky header 下方。
- 2 首屏真证据：19/20 — 首屏就是可真实行走的 4 个官方示例白模（切 tab、Walk、Follow route、Go to place），提示词区有 4 个 sample brief、6 种路线偏好、Stage 1/全流程、中英切换与实时预览。
- 3 深度证明：19/20 — guide 含 6 段工作流、prompt 字段与官方 slot 对照表、4 个示例测试点、安装步骤、限制、12 条 FAQ、官方与媒体来源及核对日期。
- 4 结果后闭环：19/20 — 复制提示词、下载 .md、复制链接（参数写入 URL）、重置、切预设/语言/范围、切 4 个白模；下方 6 个相关工具；复制被浏览器拦截时自动全选提示词兜底。
- 5 矩阵与底线：19/20 — 390/1280 无横向溢出；主页无 FAQ/How it works/Questions 字样、只输出 SoftwareApplication+Breadcrumb；guide 输出 FAQPage+Breadcrumb；白模手机端顶栏已适配；4 个白模自包含约 0.6–0.95MB。
- **合计：94 / 100**

## 验收记录

- 2026-12-26：`npm test` 142/142 通过；`npm run build` 287 页。
- 本地 Chrome 实测 1280×900 / 390×844：4 个白模切换、iframe 内 Walk / Route、提示词输入/预设/Stage 1-全流程/EN-中文、复制/下载/复制链接/重置、hero CTA 跳转均通过；无横向溢出、无 JS 报错。
- 主页 JSON-LD：SoftwareApplication + BreadcrumbList；guide JSON-LD：WebPage + FAQPage + BreadcrumbList。
- 2026-12-26 上线：ai-tools commit `2f1122a`（功能）+ `f76da2e`（CSP 放行同源 iframe）；Cloudflare Pages `aivista` 生产部署 `727e75e5-7be0-4b76-acaa-fc2a412554dd`（source `f76da2e`）。
- 2026-12-26 中台：`aiweb-platform` 补 `/hd2d-world-builder/` 与 `/hd2d-world-builder/guide/` 到 `aivista-sitemap.ts`、同步 `aivista-extra-paths.ts`（286 条 Astro 路径）；Worker 部署版本 `37b4b756-1661-42e6-8f96-85444fc9fca9`；`v113-aivista-sitemap.test.ts` 3/3 通过。
- 2026-12-26 线上验收：主页、guide、4 个 demo 全 200；sitemap.xml 与 llms.txt 均包含主页和 guide；桌面 1280×900 / 手机 390×844 实测白模切换、Walk/Route、复制 835 字符提示词、预设、全流程中文、复制链接、重置均通过；第三方面板仅 AdSense 脚本有报错，页面自身无报错；IndexNow 提交主页 + guide 返回 200。


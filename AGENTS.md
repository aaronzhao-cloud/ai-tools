# 给 AI 的说明（ai-tools）

## 这是什么

一个多工具站：所有工具都在浏览器里跑，文件不上传。技术栈 Astro 5 静态站 + Cloudflare Pages。

## 加工具的正确姿势

1. `src/data/tools.ts` 加一条（唯一数据源，英文文案在这里）。
2. `src/components/tools/Xxx.astro` 写 UI + `<script>`，逻辑必须在浏览器端完成。
3. `src/components/ToolPage.astro` 的 `registry` 加映射。
4. 界面文案 key 加到 `src/i18n/messages/en.json`（服务端用 `t(locale)`，脚本里用 `ct` / `tt`），跑 `python3 scripts/translate_i18n.py` 生成其它语种。
5. `npm test && npm run build`。

## 多语言（按目录）

- 英文在根路径，其它语种各占一个目录：`/de/`、`/de/merge-pdf/`、`/zh/bazi-ziwei/`。语种表在 `src/i18n/config.ts` 的 `LOCALE_DEFS`（唯一源，路由/hreflang/语言切换/sitemap 都读它）。
- `src/i18n/messages/en.json` 是界面文案唯一源；`<code>.json` 由 `scripts/translate_i18n.py`（Google Translate + 本机 7890 代理，缓存在 `/tmp/ai_tools_i18n_cache`）生成，别手改。
- 工具文案：英文在 `src/data/tools.ts`，其它语种在 `src/i18n/tools/<code>.json`（同脚本生成，源是 tools.ts）。
- 只挂单一语种的工具在 `tools.ts` 写 `locales: ['zh']`（如 `bazi-ziwei`，中文原文手写在 `src/i18n/tools/zh.json`，脚本不覆盖）。
- 组件里服务端渲染用 `t(locale)`（`src/i18n/dict.ts`）；`<script>` 里的动态文案用 `src/i18n/client.ts` 的 `ct('key')` / `tt('toolKey','key',{vars})`（读 BaseLayout 注入的 `#app-i18n` JSON），不要写死英文。
- 加一门语言：`LOCALE_DEFS` 加一行 → `python3 scripts/translate_i18n.py <code>` → 提交生成文件。
- TriviaQuiz 题库/界面自带 6 语种（en/zh/es/de/fr/ja），页面语种在这 6 个里时自动默认选中；BaziZiwei 只挂 zh。

别在 `src/pages/` 里为单个工具建文件——`[...slug].astro` 会生成所有路由、sitemap、canonical、结构化数据。

## 硬约束

- 新功能不能引入服务端处理。需要服务器的功能（OCR、PDF→Word、重压缩）不做，页面里要明说不做。
- 重依赖用 `await import()` 懒加载，别进首屏。
- 每页只打一个关键词；title 55–60、description 140–160。
- 文案别吹，能做什么/不能做什么都写清楚。
- `public/` 下文件名不能和路由目录重名（踩过坑）。


## 任务内页硬规范（2026-12-24 起，先读 `docs/todo/README.md`）

- **主页只做工具和结果**：主页禁止出现 `How it works` / `Questions` / `FAQ` / `What it checks` 等说明文字块（连标题都不要）；全部放进独立 guide 内页 `/<slug>/guide/`，主页只留一条轻量内链。
- **90 分门槛**：按 100 分制自评，<90 分不交付；开工前拆 3 个同词竞对 + 2 个 AI 工具目录/排行榜站写对照，官方数据要标核对日期与外链。
- **主页必须有真交互**：实时计算/结果、快捷预设、模式切换（月付/年付）、对比条、复制/分享、重置，至少 3 项；不允许只摆输入框或纯文字说明。
- **FAQPage 只挂在有可见 FAQ 的页面**（guide 页 / pricing 页）；主页没有 FAQ 就不输出 FAQPage。
- 完整评分表与验收清单见 `~/Documents/AIWeb/shared/任务内页90分规范-20261224.md`。

## 验收

```bash
npm run build     # 必须过
```

改完工具功能，用无头浏览器实测一遍上传 → 处理 → 下载，别只看构建通过。

# ai-tools / NoUpload

浏览器本地处理的免费工具站。所有文件不上传，纯前端跑。

## 现有工具

| 路由 | 工具 | 依赖 |
|---|---|---|
| `/merge-pdf/` | 合并 PDF | pdf-lib |
| `/split-pdf/` | 拆分 PDF（每页一个 zip / 提取页码范围） | pdf-lib + fflate |
| `/jpg-to-pdf/` | 图片转 PDF（A4 或原图尺寸） | pdf-lib |

## 加一个新工具（3 步）

1. 在 `src/data/tools.ts` 的 `tools` 数组里加一条（slug / title / description / h1 / steps / faq）。
2. 在 `src/components/tools/` 建一个同名组件，写 UI + `<script>`（浏览器端逻辑）。
3. 在 `src/components/ToolPage.astro` 的 `registry` 里映射 slug → 组件。

路由、首页卡片、sitemap、canonical、FAQ 结构化数据都会自动生成。

## 开发

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # 产物在 dist/
```

Node 22.23.2，Astro 5（不能升 7，要求 Node ≥ 22.23.4）。

## 约定

- 新工具默认只加载自身脚本，重依赖（pdf-lib 等）用 `await import()` 动态加载，别进首屏。
- SEO 每页一个关键词，title 55–60、description 140–160。
- 不写"AI 味"开头，不吹牛，不能做的功能要在页面上明说（首页 "What it cannot do"）。
- 多语言：`src/i18n/dict.ts` 的 `locales` 加语言、补一套文案，`/ja/` `/de/` 目录路由自动生成。

# ai-tools / Aivista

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

## 两种部署模式（同一个仓库）

| 模式 | Cloudflare 项目设置 | 结果 |
|---|---|---|
| 目录站 | 不设 `SITE` | 全站，工具在 `/merge-pdf/` |
| 单工具站 | `SITE=merge-pdf` | 只构建这一个工具，挂在 `/` |

可选变量 `SITE_DOMAIN=https://mergepdf.com` 用来覆盖 canonical / sitemap / robots 里的域名，不填就默认 `https://<slug>.pages.dev`。

一个 GitHub 仓库可以连多个 Pages 项目，每个项目填不同的 `SITE`，就得到互相独立的域名。工具拆出去以后，把地址填进 `src/config/site.ts` 的 `toolDomains`，目录站会自动改成跳外部域名，单工具站会自动出现「其他工具」互链。

## 开发

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # 产物在 dist/
```

Node 22.23.2，Astro 5。Cloudflare Pages 环境变量 `NODE_VERSION` 必须写完整版本号 `22.23.2`（不能只写 `22`）；仓库里已放 `.node-version` / `.nvmrc` 同为 `22.23.2`。

## 约定

- 新工具默认只加载自身脚本，重依赖（pdf-lib 等）用 `await import()` 动态加载，别进首屏。
- SEO 每页一个关键词，title 55–60、description 140–160。
- 不写"AI 味"开头，不吹牛，不能做的功能要在页面上明说（首页 "What it cannot do"）。
- 多语言：`src/i18n/dict.ts` 的 `locales` 加语言、补一套文案，`/ja/` `/de/` 目录路由自动生成。

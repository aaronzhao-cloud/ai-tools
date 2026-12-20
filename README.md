# ai-tools / Aivista

浏览器本地处理的免费工具站。所有文件不上传，纯前端跑。

## 现有工具

| 路由 | 工具 | 依赖 |
|---|---|---|
| `/merge-pdf/` | 合并 PDF | pdf-lib |
| `/split-pdf/` | 拆分 PDF（每页一个 zip / 提取页码范围） | pdf-lib + fflate |
| `/jpg-to-pdf/` | 图片转 PDF（A4 或原图尺寸） | pdf-lib |
| `/speak-to-english/` | 说母语出英文邮件（需 /api/rewrite 或自带 API Key） | 浏览器录音（MediaRecorder→16k WAV）+ `/api/transcribe`（阿里云百炼 qwen3-asr-flash，国内可用）+ AI API；服务端没配时退回浏览器自带 SpeechRecognition |
| `/srt-to-vtt/` | SRT ↔ VTT 字幕互转（粘贴/拖文件，复制/下载） | 纯前端 `src/lib/subtitle.ts` |
| `/date-calculator/` | 日期间隔 + 加减天数 | 纯前端 `src/lib/datecalc.ts` |
| `/trivia-quiz/` | 世界通识问答（6 语种） | 纯前端 |
| `/zh/bazi-ziwei/` | 八字紫微排盘（只在中文目录，`locales: ['zh']`） | lunar-javascript + iztro |

每个工具还各自生成 23 个非英语语种目录（`/de/merge-pdf/` …），英文在根路径。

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

## 环境变量（Cloudflare Pages → Settings → Variables and secrets）

`/api/rewrite`（英文改写）和 `/api/transcribe`（语音转文字）共用同一套阿里云百炼 key：

| 变量 | 值 | 说明 |
|---|---|---|
| `AI_BASE_URL` | `https://<工作区>.cn-beijing.maas.aliyuncs.com/compatible-mode/v1` | 百炼工作区专用 OpenAI 兼容地址 |
| `AI_API_KEY` | 百炼 API Key（`sk-ws-...`） | 只在服务端用，不下发浏览器 |
| `AI_MODEL` | `qwen3.6-flash` | 改写用的文本模型 |

语音识别默认用同一个 `AI_BASE_URL` + `AI_API_KEY` 调 `qwen3-asr-flash`；想单独换一家再配 `ASR_BASE_URL` / `ASR_API_KEY` / `ASR_MODEL`。
没配时：`/api/rewrite` 返回 503 `ai_not_configured`（页面提示填自己的 key）；`/api/transcribe` 返回 503 `asr_not_configured`（页面自动退回浏览器自带语音识别——国内 Chrome 连不上 Google 会报 network）。
改完环境变量要在 Cloudflare 里重新部署一次（或再 push 一个提交）才生效。

## 约定

- 新工具默认只加载自身脚本，重依赖（pdf-lib 等）用 `await import()` 动态加载，别进首屏。
- SEO 每页一个关键词，title 55–60、description 140–160。
- 不写"AI 味"开头，不吹牛，不能做的功能要在页面上明说（首页 "What it cannot do"）。
- 多语言（按目录）：语种表 `src/i18n/config.ts` 的 `LOCALE_DEFS`（en 在根路径，其余在 `/<code>/`，含 `zh`）；界面文案源 `src/i18n/messages/en.json`，工具文案源 `src/data/tools.ts`；其它语种由 `python3 scripts/translate_i18n.py` 生成到 `messages/<code>.json` 和 `tools/<code>.json`（需要本机 7890 代理）。hreflang、语言切换菜单、sitemap 互指全部从配置自动生成。
- 测试：`npm test`（`node --test test/*.test.ts`，含字幕转换、日期计算、i18n 文案完整性、工具注册表、埋点等）。

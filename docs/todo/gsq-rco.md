# GSQ RCO GGUF GPU Selector (`/gsq-rco/`)

- Built: 2026-12-26. Main page `/gsq-rco/` (tool only), guide `/gsq-rco/guide/` (model-card guide + GPU fit table + FAQPage).
- Files: `src/lib/gsqrco.ts`, `src/components/tools/GsqRcoTool.astro`, `src/components/tools/GsqRcoGuide.astro`, `src/pages/gsq-rco/guide.astro`, `test/gsqrco.test.ts`.
- What it does:
  1. **GPU → build selector**: 9 VRAM presets (8–128 GB) + custom input, 0–24 GB headroom slider, Best retention / Smallest fit / Largest model sort, optional vision projector (`mmproj`) added to budget, family filter (All / Qwen / DeepSeek / Muse / Inkling / NemoChonk). Default: 16 GB with 2 GB headroom → 14 GB budget → **Qwen3.8-27B IQ3_S** (11.8 GB, 99.8% retention). Qwen4-35B-A3B IQ3_XXS is shown as a 0.03 GB miss at that default.
  2. **33 official builds from 8 ISTA-DASLab releases**: Qwen4-35B-A3B (8 builds incl. 4 K builds), Qwen3.8-27B (4), Qwen3.8-Flash-Next (4), Muse-Glimmer-1.5-30B (4), Inkling-2-Mini (4), NemoChonk-Nano-95B-A7B (5), DeepSeek-V4.1-Flash-1214 (3), Qwen3.8-Flash-Next Coder (1).
  3. **Real evidence on the page**: every build card carries bpw, GPU/resident size, main file + shared table, retention and bench set; basis labels (On GPU / Model size / Backbone / Resident) explain where a card has no separate On GPU row. Shared n-gram / Engram tables and token embeddings are explicitly kept out of the VRAM fit test and included in “Download”.
  4. **Result actions**: copy llama.cpp command, copy summary, copy share link (state in URL), download shortlist `.md`, tap any build card to inspect it, “Use top pick”, reset. Commands include model-specific flags: Qwen4 n-gram symlink, Flash-Next `-lm mmap --lazy-mode on`, DeepSeek `--ple …Engram-IQ4_NL.gguf`, Coder `IQ1_M/` path.
  5. **Guide**: details GSQ/RCO, On GPU vs file vs shared, retention and base-checkpoint caveats, fit formula, 9-row GPU fit table (highest retention + largest model), all 33 builds table, runtime flags table, limits, 12 FAQ items, sources with checked date.

## 竞对拆解（2026-12-26 核对）

| 来源 | 类型 | 有什么 | 缺什么 / 我们怎么补 |
|---|---|---|---|
| [ISTA-DASLab GSQ-RCO-GGUF collection](https://huggingface.co/collections/ISTA-DASLab/gsq-rco-gguf) + 8 official model cards | 官方发布目录（目录 1，主数据源） | 每个模型卡的 On GPU / 文件 / 共享表 / acceptance / task / 恢复率表；llama.cpp / LM Studio / Strata 指引；33 个构建 | 要逐个打开 8 张卡、在脑中做减法；没有按显卡/headroom/视觉投影/保留率统排；不提供跨模型选型或命令拼接。我们把 8 张卡的数据做成统一模型并出可交互选型。 |
| [本地 AI 模型库（localai.tuikar.cn/models）](https://localai.tuikar.cn/models) | 中文模型目录（目录 2） | 模型列表、用途标签、估算加载显存（如 14 GB）、最小权重文件 | 通用估算，不区分 GSQ-RCO 的特殊共享表/嵌入内存/保留率，也不说明 On GPU 与文件差；没有基于显卡的交互筛选。 |
| [make-profit.net Qwen4-35B-A3B GSQ-RCO IQ3_XXS 实机测试](https://make-profit.net/2026/12/15/genai-lab-203-qwen4-35b-a3b-gsq-rco-iq3-xxs-ista-daslab-on-rtx-5060-ti-16gb-x2-ollama-77-1-to-81-2-tok-s-vs-q4-k-m-44-2-to-72-4-vram-14gb-vs-23gb-3-25-bit-per-weight-per-tensor-precision-n-gram-table/) | 同词实测文章 | 双 RTX 5060 Ti 16GB 实测 Qwen4 IQ3_XXS 77.1–81.2 tok/s、约 14GB 显存；与 Q4_K_M 对比 | 单模型静态文章，没有 8 个发布/33 个构建的横向对比，也不处理 12GB/24GB/48GB 显卡的选型与 headroom。我们补“所有官方构建的 GPU 匹配 + 保留率 + 共享表 + 命令”。 |
| [MindStudio: Qwen3.8-27B GSQ-RCO quantization](https://www.mindstudio.ai/blog/qwen3-8-27b-gsq-rco-quantization) | 同词博客 | 解释 GSQ-RCO、Qwen3.8-27B 各档大小、llama.cpp 试跑 | 只有 Qwen3.8-27B 一款，不能按自己的 VRAM 筛，也不覆盖 Qwen4 的 8 个构建、Flash-Next、DeepSeek、Muse、Inkling、NemoChonk。 |
| [DEV: GSQ RCO GGUF for Inkling 2 Mini](https://dev.to/ginigen_ai_010d9180cbbdb1/gsq-rco-gguf-for-inkling-2-mini-where-the-bits-go-in-a-275-to-35-bit-mixed-precision-moe-and-222h) | 同词博客 | Inkling-2-Mini 的 2.75–3.5 bit 构建拆解、选哪个适合你的卡 | 单模型静态文章；无交互、无统一对比、无 URL 分享/下载。 |
| [HF Space: which-gguf-quant-fits-my-gpu](https://huggingface.co/spaces/dev72372672/which-gguf-quant-fits-my-gpu) / PyPI [`gguf-fit`](https://pypi.org/project/gguf-fit/) / [`ggufit`](https://pypi.org/project/ggufit/) | 通用 GGUF 显存计算器/CLI | 通用公式按参数量/量化类型估权重与 KV cache，部分支持 GGUF 头解析 | 不是 GSQ-RCO 专用：不认官方 On GPU 列、共享 n-gram/Engram 表、mmproj 选项与官方恢复率，也不会告诉你哪个 GSQ-RCO 构建最值得选。我们用官方卡实测值而非估算。 |

补充核对（2026-12-26）：collection 列出 10+ 个 GSQ-RCO-GGUF 仓库；本页只纳入有完整基准/大小表且已逐张核对的 8 个发布/33 个构建，guide 的「Limits」明确说明未覆盖没有分数表的变体。Qwen4 卡在 12/23 更新为 8 个构建（4 个 IQ + 4 个 K）；我们按最新卡收录了 Q3_K（官方推荐）和 Q4_K_S 等 K 构建，并在 guide 说明 IQ/K 使用不同 benchmark 集合（5 任务 vs 4 任务）。

## 差距与切入点

- 关键词 `GSQ RCO` / `GSQ-RCO GGUF` 很新（Qwen4 卡 12/23 更新，12/26 午报显示“刚冒头、盈利低 41、难度低（对比/选型页）”）。SERP 前页目前是 HF 官方卡、单模型实测/博客和通用 GGUF 计算器，没有“GSQ-RCO 专用的显卡选型页”。
- 搜索意图：用户看到一串 `IQ2_S / Q2_K_XL / IQ3_XXS / Q3_K / Q4_K_S` 不知道哪档能进自己的显卡、要不要留 headroom、共享表要不要算、哪个档保留率最高。我们直接用官方 On GPU / retention 数字回答，不编造显存估算。
- 差异化：33 个构建全部带官方数字；显式区分 On GPU / 文件 / 共享表 / 嵌入内存 / 视觉投影；按显卡和 headroom 实时推荐；一键复制对应模型的 llama.cpp 命令；手机端无横向溢出。

## 自评（5 个 20 分维度 · Raphael 90 分锚点，2026-12-26）

- 1 首屏即工具：18/20 — 1280×900 首屏看到 hero CTA「Check my GPU ↓」与完整选型器首屏（GPU 预设、headroom、结果卡）；390×844 首屏看到 CTA 与深色工具入口，点 CTA 后落到 picker，结果卡在首屏下方可见；默认 16GB/2GB 直接给出 Qwen3.8-27B IQ3_S 与 0.03GB 差一点的 Qwen4 IQ3_XXS 提示。
- 2 首屏真证据：19/20 — 首屏结果就是官方数字（11.80 GB、99.8%、11.80 GB download），不是估算；下方 33 张构建卡直接列出 bpw、On GPU/文件/共享表、retention、fit badge 与官方卡链接，可点任一张切换结果。
- 3 深度证明：19/20 — guide 覆盖 GSQ/RCO 来源、On GPU vs 文件 vs 共享、retention 口径与 base 差异、公式、8–128GB 选型表、33 个构建全表、运行 flags、限制、12 条 FAQ、来源与核对日期；主页无 FAQ/How it works 文字块。
- 4 结果后闭环：19/20 — 复制 llama.cpp 命令、复制摘要、复制链接（URL 保存 GPU/headroom/vision/sort/family/pick）、下载 .md、重置、Use top pick、预设/排序/家族筛选/视觉投影/点卡片检查；复制失败有降级提示。
- 5 矩阵与底线：19/20 — `npm test` 152/152、build 289 页；1280/390 实测无横向溢出、无页面自身 JS 报错（仅全站公共 404 `/share.js` 与 AdSense 策略日志）；主页只输出 SoftwareApplication+Breadcrumb，guide 输出 WebPage+FAQPage+Breadcrumb；sitemap/llms 补路径后上线验证。
- **合计：94 / 100**

## 验收记录

- 2026-12-26：`node --test test/gsqrco.test.ts` 10/10 通过；`npm test` 152/152；`npm run build` 289 页（/gsq-rco/ 与 /gsq-rco/guide/ 生成成功）。
- 本地 Chrome（CDP 9334）1280×900 实测：默认 16GB/2→Qwen3.8-27B IQ3_S；12GB/2→Muse IQ3_XXS（9.94GB，99.7%）；12GB/0→Qwen3.8-27B IQ3_S；16GB+vision→12.70GB；Largest→Qwen4 Q3_K_XXS；family=Qwen 仅显示 4 个 Qwen 发布；点 Qwen4 IQ3_XXS 卡片显示 Over budget 0.03GB 与含 symlink 的命令；Use top pick 回默认；复制命令到剪贴板成功；下载 .md 成功；无横向溢出。
- 本地 Chrome 390×844 实测：无横向溢出；headroom 输出胶囊不再换行；Also fits 按钮为深色卡片；24GB→Qwen4 Q4_K_S（19.42GB，2.58GB spare）；指南页无横向溢出（宽表仅在容器内滚动）。
- 主页 JSON-LD：SoftwareApplication + BreadcrumbList（由 ToolPage/BaseLayout 自动生成）；guide JSON-LD：WebPage + FAQPage + BreadcrumbList。
- 2026-12-26 上线：ai-tools commit `fb156ed` 推送到 master；Cloudflare Pages `aivista` 生产部署 `c6dac661-1a3f-4376-9fa8-5965548cb369`（source `fb156ed`）。
- 2026-12-26 中台：`aiweb-platform` 补 `/gsq-rco/` 与 `/gsq-rco/guide/` 到 `aivista-sitemap.ts`，同步 `aivista-extra-paths.ts`（288 条 Astro 路径）；`test/v113-aivista-sitemap.test.ts` 3/3 通过；Worker 部署版本 `7665fd2f-aa85-498f-8654-f793f7c74335`。
- 2026-12-26 线上验收：`https://aivista.app/gsq-rco/` 与 `/gsq-rco/guide/` 均 200；`sitemap.xml` 与 `llms.txt` 均包含两路径；桌面 1280×900 实测默认 16GB/2→Qwen3.8-27B IQ3_S、切 12GB→Muse IQ3_XXS、点 Qwen4 IQ3_XXS 卡片→Over budget 0.03GB + URL `?pick=...`、复制命令到剪贴板、无横向溢出、无坏请求；手机 390×844 实测 24GB→Qwen4 Q4_K_S、无横向溢出、Also fits 深色卡片正常；guide 12 条 FAQ、9 行 GPU 表、33 行构建表、WebPage+FAQPage+Breadcrumb JSON-LD、无横向溢出；仅第三方 AdSense 脚本出现既有 `Uncaught (in promise) undefined`；IndexNow 提交两 URL 返回 200。
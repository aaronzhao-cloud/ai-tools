# 给 AI 的说明（ai-tools）

## 这是什么

一个多工具站：所有工具都在浏览器里跑，文件不上传。技术栈 Astro 5 静态站 + Cloudflare Pages。

## 加工具的正确姿势

1. `src/data/tools.ts` 加一条（唯一数据源）。
2. `src/components/tools/Xxx.astro` 写 UI + `<script>`，逻辑必须在浏览器端完成。
3. `src/components/ToolPage.astro` 的 `registry` 加映射。

别在 `src/pages/` 里为单个工具建文件——`[...slug].astro` 会生成所有路由、sitemap、canonical、结构化数据。

## 硬约束

- 新功能不能引入服务端处理。需要服务器的功能（OCR、PDF→Word、重压缩）不做，页面里要明说不做。
- 重依赖用 `await import()` 懒加载，别进首屏。
- 每页只打一个关键词；title 55–60、description 140–160。
- 文案别吹，能做什么/不能做什么都写清楚。
- `public/` 下文件名不能和路由目录重名（踩过坑）。

## 验收

```bash
npm run build     # 必须过
```

改完工具功能，用无头浏览器实测一遍上传 → 处理 → 下载，别只看构建通过。

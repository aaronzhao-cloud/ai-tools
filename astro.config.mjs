// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site, toolDomains, isSingleSite } from './src/config/site';
import { LOCALE_DEFS } from './src/i18n/config';
import { includeInSitemap } from './src/lib/sitemap-filter';

// 已经拆到独立域名的工具：目录站里对应路径 301 过去，避免两站内容重复
const movedSlugs = isSingleSite ? [] : Object.keys(toolDomains);
const redirects = {};
for (const slug of movedSlugs) {
  redirects[`/${slug}`] = `${toolDomains[slug].replace(/\/$/, '')}/`;
}
// 八字工具只挂中文目录：旧的英文根路径 301 到 /zh/bazi-ziwei/
if (!isSingleSite) {
  redirects['/bazi-ziwei'] = '/zh/bazi-ziwei/';
}

// sitemap 里给每个页面带上 hreflang 互指（英文在根路径，其它语种在 /<code>/）
const sitemapLocales = Object.fromEntries(LOCALE_DEFS.map((d) => [d.code, d.htmlLang]));

export default defineConfig({
  site: site.domain,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'auto' },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: sitemapLocales },
      filter: (page) => includeInSitemap(page, { movedSlugs, isSingleSite }),
    }),
  ],
  redirects,
});
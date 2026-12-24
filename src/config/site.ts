// 站点配置 —— 一个仓库支持两种模式
//   1) 目录站（默认）：SITE 不传，所有工具在同一个域名下，路径 /merge-pdf/
//   2) 单工具站：SITE=merge-pdf，那个工具直接挂根路径 /，其余工具不生成
// 域名用 SITE_DOMAIN 覆盖，例如 SITE_DOMAIN=https://mergepdf.com
import { tools } from '../data/tools';

const hub = {
  name: 'Aivista',
  brandHtml: '<img class="brandmark" src="/favicon.svg" alt="" width="30" height="30">Ai<span>Vista</span>',
  domain: 'https://aivista.app',
  tagline: 'Free, fast tools for documents, text, writing, culture and trivia — no signup, no clutter.',
};

const rawSlug = (process.env.SITE ?? '').trim();
export const singleTool = rawSlug ? (tools.find((t) => t.slug === rawSlug) ?? null) : null;
if (rawSlug && !singleTool) {
  throw new Error(`SITE="${rawSlug}" 不是有效工具。可选：${tools.map((t) => t.slug).join(' | ')}`);
}
export const isSingleSite = Boolean(singleTool);

const domainOverride = (process.env.SITE_DOMAIN ?? '').trim().replace(/\/$/, '');

export const site = {
  name: singleTool ? singleTool.brand : hub.name,
  brandHtml: singleTool ? singleTool.brandHtml : hub.brandHtml,
  domain: domainOverride || (singleTool ? `https://${singleTool.slug}.pages.dev` : hub.domain),
  locale: 'en' as const,
  email: 'zhaoshaolong101@gmail.com',
  tagline: singleTool ? singleTool.description : hub.tagline,
  hubDomain: hub.domain,
  adsEnabled: true,
  adsenseClientId: 'ca-pub-4539828417898921', // AdSense：aivista.app 站点所有权验证 + 展示
  gaId: 'G-J0WRG7GZFT', // GA4 衡量 ID（aivista.app 数据流）；Cloudflare 环境变量 PUBLIC_GA_ID 优先
};

// 某个工具拆到独立域名后，把地址填这里。填了之后：
//   - 目录站首页卡片直接跳新域名
//   - 单工具站会显示「其他工具」互链
export const toolDomains: Record<string, string> = {
  // 'merge-pdf': 'https://mergepdf.com',
};

export const toolHref = (slug: string, locale = 'en') => {
  const external = toolDomains[slug];
  if (external) return external.replace(/\/$/, '') + '/';
  return locale === 'en' ? `/${slug}/` : `/${locale}/${slug}/`;
};

export const nav = isSingleSite
  ? [
      { label: 'All tools', href: `${hub.domain}/` },
      { label: 'How it works', href: '/how-it-works/' },
    ]
  : [
      { label: 'Tools', href: '/#tools' },
      { label: 'How it works', href: '/how-it-works/' },
    ];

export type Site = typeof site;

/**
 * aivista.app 的英文 /terms、/privacy 由中台 Worker 输出并带 noindex，
 * 不应再出现在 Astro 生成的 sitemap 里；其它语种的法务页仍可收录。
 */
export interface SitemapFilterOptions {
  movedSlugs: string[];
  isSingleSite: boolean;
}

export function includeInSitemap(page: string, opts: SitemapFilterOptions): boolean {
  if (opts.movedSlugs.some((slug) => page.includes(`/${slug}/`) || page.endsWith(`/${slug}`))) return false;
  if (!opts.isSingleSite) {
    try {
      const pathname = new URL(page).pathname.replace(/\/+$/, '') || '/';
      if (pathname === '/terms' || pathname === '/privacy') return false;
    } catch {
      // 非绝对 URL 时保持原有收录行为
    }
  }
  return true;
}
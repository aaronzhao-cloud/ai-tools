/**
 * /how-it-works 说明内页的 title / description。
 * 中日韩等短字符语言里 `nav.how — Aivista` 和 home.tagline 按字符数会偏短，
 * 改用已有的本地化首页标题/描述与权益句补齐，避免拼出过短或超长的 meta。
 */
export interface GuideMetaDict {
  meta: { homeTitle: string; homeDescription: string };
  nav: { how: string };
  home: { tagline: string; youGet1: string };
}

export function guideMeta(locale: string, d: GuideMetaDict, siteName: string): { title: string; description: string } {
  const shortTitle = `${d.nav.how} — ${siteName}`;
  const title = shortTitle.length >= 20 ? shortTitle : `${d.meta.homeTitle} · ${d.nav.how}`;
  const description = d.home.tagline.length >= 80
    ? d.home.tagline
    : `${d.meta.homeDescription} ${d.home.youGet1}`;
  return { title, description };
}
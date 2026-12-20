/**
 * 多语言配置 —— 唯一数据源（照 elwyn 的做法）。
 *
 * 英文在根路径（无前缀）；其它语言各占一个目录：/de/、/de/merge-pdf/、/zh/bazi-ziwei/ …
 * 加一门语言：在 LOCALE_DEFS 里加一行，然后跑
 *   python3 scripts/translate_i18n.py <code>
 * 路由、hreflang、语言切换、sitemap、工具文案都从这张表读。
 */
export const LOCALE_DEFS = [
  { code: 'en', label: 'English', short: 'EN', htmlLang: 'en', ogLocale: 'en_US', englishName: 'English' },
  { code: 'zh', label: '简体中文', short: '中文', htmlLang: 'zh-CN', ogLocale: 'zh_CN', englishName: 'Simplified Chinese' },
  { code: 'de', label: 'Deutsch', short: 'DE', htmlLang: 'de', ogLocale: 'de_DE', englishName: 'German' },
  { code: 'fr', label: 'Français', short: 'FR', htmlLang: 'fr', ogLocale: 'fr_FR', englishName: 'French' },
  { code: 'es', label: 'Español', short: 'ES', htmlLang: 'es', ogLocale: 'es_ES', englishName: 'Spanish' },
  { code: 'it', label: 'Italiano', short: 'IT', htmlLang: 'it', ogLocale: 'it_IT', englishName: 'Italian' },
  { code: 'pt', label: 'Português', short: 'PT', htmlLang: 'pt-BR', ogLocale: 'pt_BR', englishName: 'Brazilian Portuguese' },
  { code: 'nl', label: 'Nederlands', short: 'NL', htmlLang: 'nl', ogLocale: 'nl_NL', englishName: 'Dutch' },
  { code: 'pl', label: 'Polski', short: 'PL', htmlLang: 'pl', ogLocale: 'pl_PL', englishName: 'Polish' },
  { code: 'sv', label: 'Svenska', short: 'SV', htmlLang: 'sv', ogLocale: 'sv_SE', englishName: 'Swedish' },
  { code: 'da', label: 'Dansk', short: 'DA', htmlLang: 'da', ogLocale: 'da_DK', englishName: 'Danish' },
  { code: 'no', label: 'Norsk', short: 'NO', htmlLang: 'nb', ogLocale: 'nb_NO', englishName: 'Norwegian' },
  { code: 'fi', label: 'Suomi', short: 'FI', htmlLang: 'fi', ogLocale: 'fi_FI', englishName: 'Finnish' },
  { code: 'cs', label: 'Čeština', short: 'CS', htmlLang: 'cs', ogLocale: 'cs_CZ', englishName: 'Czech' },
  { code: 'hu', label: 'Magyar', short: 'HU', htmlLang: 'hu', ogLocale: 'hu_HU', englishName: 'Hungarian' },
  { code: 'ro', label: 'Română', short: 'RO', htmlLang: 'ro', ogLocale: 'ro_RO', englishName: 'Romanian' },
  { code: 'el', label: 'Ελληνικά', short: 'EL', htmlLang: 'el', ogLocale: 'el_GR', englishName: 'Greek' },
  { code: 'tr', label: 'Türkçe', short: 'TR', htmlLang: 'tr', ogLocale: 'tr_TR', englishName: 'Turkish' },
  { code: 'ja', label: '日本語', short: 'JA', htmlLang: 'ja', ogLocale: 'ja_JP', englishName: 'Japanese' },
  { code: 'ko', label: '한국어', short: 'KO', htmlLang: 'ko', ogLocale: 'ko_KR', englishName: 'Korean' },
  { code: 'id', label: 'Bahasa Indonesia', short: 'ID', htmlLang: 'id', ogLocale: 'id_ID', englishName: 'Indonesian' },
  { code: 'vi', label: 'Tiếng Việt', short: 'VI', htmlLang: 'vi', ogLocale: 'vi_VN', englishName: 'Vietnamese' },
  { code: 'th', label: 'ไทย', short: 'TH', htmlLang: 'th', ogLocale: 'th_TH', englishName: 'Thai' },
  { code: 'hi', label: 'हिन्दी', short: 'HI', htmlLang: 'hi', ogLocale: 'hi_IN', englishName: 'Hindi' },
] as const;

export type SiteLang = (typeof LOCALE_DEFS)[number]['code'];

export const DEFAULT_LANG: SiteLang = 'en';

/** 所有语种代码（含 en）。 */
export const ALL_LANGS: SiteLang[] = LOCALE_DEFS.map((d) => d.code);

/** 非英语语种（= 各自生成 /<code>/ 目录）。 */
export const locales: string[] = LOCALE_DEFS.filter((d) => d.code !== 'en').map((d) => d.code);

function pick(field: 'htmlLang' | 'ogLocale' | 'label' | 'short' | 'englishName'): Record<string, string> {
  return Object.fromEntries(LOCALE_DEFS.map((d) => [d.code, d[field]]));
}

export const HTML_LANG: Record<string, string> = pick('htmlLang');
export const OG_LOCALE: Record<string, string> = pick('ogLocale');
export const LOCALE_LABELS: Record<string, string> = pick('label');
export const LOCALE_SHORT: Record<string, string> = pick('short');
export const ENGLISH_NAME: Record<string, string> = pick('englishName');

export function isLocale(v: unknown): v is SiteLang {
  return typeof v === 'string' && (ALL_LANGS as string[]).includes(v);
}

/** 给站内路径加语言前缀：localizePath('de', '/merge-pdf/') → '/de/merge-pdf/'；en 不加前缀。 */
export function localizePath(locale: string, path: string): string {
  const p = path.startsWith('/') ? path : '/' + path;
  if (!locale || locale === 'en') return p;
  return `/${locale}${p}`;
}

/** 从路径里拆出语言和去掉语言前缀的路径：'/de/merge-pdf/' → { locale: 'de', path: '/merge-pdf/' }。 */
export function splitLocalePath(pathname: string): { locale: SiteLang; path: string } {
  const clean = '/' + pathname.replace(/^\/+/, '');
  const seg = clean.split('/').filter(Boolean);
  if (seg.length > 0 && isLocale(seg[0])) {
    const rest = seg.slice(1);
    return { locale: seg[0], path: rest.length ? `/${rest.join('/')}/` : '/' };
  }
  return { locale: 'en', path: clean.endsWith('/') || clean === '/' ? clean : clean + '/' };
}
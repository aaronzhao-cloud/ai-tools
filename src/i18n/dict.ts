import { getMessages, type Messages } from './messages/index';
import { localizePath } from './config';

export { locales, ALL_LANGS, LOCALE_DEFS, HTML_LANG, OG_LOCALE, LOCALE_LABELS, LOCALE_SHORT, isLocale, localizePath, splitLocalePath } from './config';

export type Dict = Messages;

/** 取某语种的界面文案；没有该语种时回退英文。 */
export const t = (locale: string): Dict => getMessages(locale as any);

/** 站内链接加语言前缀：href('de', '/merge-pdf/') → '/de/merge-pdf/'；en 不加前缀。 */
export const href = (locale: string, path: string) => localizePath(locale, path);
import type { Tool } from '../data/tools';

/**
 * Whether a tool page should render in guide-only mode (no How it works / FAQ blocks,
 * light link to /<slug>/guide/). guideOnlyLocales limits the change to selected locales
 * so the English page can be migrated first.
 */
export function isGuideMode(
  tool: Pick<Tool, 'guideOnly' | 'guideOnlyLocales'>,
  locale: string,
): boolean {
  if (!tool.guideOnly) return false;
  if (!tool.guideOnlyLocales || tool.guideOnlyLocales.length === 0) return true;
  return tool.guideOnlyLocales.includes(locale);
}

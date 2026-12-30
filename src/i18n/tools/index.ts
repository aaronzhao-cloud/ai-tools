// 工具文案的多语言覆盖：en 在 src/data/tools.ts，其它语种在 ./<lang>.json
// （./<lang>.json 由 scripts/translate_i18n.py 生成；只挂单一语种的工具如 bazi-ziwei 是手写原文）
import { tools, type Tool } from '../../data/tools';
import { ALL_LANGS } from '../config';
import zh from './zh.json';
import de from './de.json';
import fr from './fr.json';
import es from './es.json';
import it from './it.json';
import pt from './pt.json';
import nl from './nl.json';
import pl from './pl.json';
import sv from './sv.json';
import da from './da.json';
import no from './no.json';
import fi from './fi.json';
import cs from './cs.json';
import hu from './hu.json';
import ro from './ro.json';
import el from './el.json';
import tr from './tr.json';
import ja from './ja.json';
import ko from './ko.json';
import id from './id.json';
import vi from './vi.json';
import th from './th.json';
import hi from './hi.json';

export type ToolCopy = Pick<Tool, 'name' | 'title' | 'description' | 'h1' | 'intro' | 'steps' | 'faq' | 'guideLabel'>;

const TOOL_I18N: Record<string, Record<string, Partial<ToolCopy>>> = {
  zh, de, fr, es, it, pt, nl, pl, sv, da, no, fi, cs, hu, ro, el, tr, ja, ko, id, vi, th, hi,
} as unknown as Record<string, Record<string, Partial<ToolCopy>>>;

/** 该工具在哪些语种目录下存在。 */
export function localesForTool(tool: Pick<Tool, 'locales'>): string[] {
  return tool.locales && tool.locales.length ? tool.locales : ALL_LANGS;
}

/** 某语种下能看到的工具（过滤掉只挂单一语种的，如只挂 zh 的 bazi-ziwei）。 */
export function toolsForLocale(locale: string): Tool[] {
  return tools.filter((tool) => localesForTool(tool).includes(locale));
}

/** 某语种的工具文案（en 用 tools.ts 原文；缺翻译回退英文原文）。 */
export function localizeTool(tool: Tool, locale: string): Tool {
  if (locale === 'en') return tool;
  const copy = TOOL_I18N[locale]?.[tool.slug];
  return copy ? { ...tool, ...copy } : tool;
}
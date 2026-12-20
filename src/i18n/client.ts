// 页面里内嵌的客户端文案（BaseLayout 写在 <script id="app-i18n"> 里），给 <script> 里的交互逻辑用
export type ClientDict = Record<string, Record<string, string>>;

let cached: { common: ClientDict; tools: Record<string, ClientDict> } | null = null;

export function clientDict(): { common: ClientDict; tools: Record<string, ClientDict> } {
  if (cached) return cached;
  try {
    const el = document.getElementById('app-i18n');
    cached = el && el.textContent ? JSON.parse(el.textContent) : { common: {}, tools: {} };
  } catch {
    cached = { common: {}, tools: {} };
  }
  return cached!;
}

function fill(s: string, vars?: Record<string, string | number>): string {
  if (!vars) return s;
  let out = s;
  for (const k of Object.keys(vars)) out = out.split('{' + k + '}').join(String(vars[k]));
  return out;
}

/** 通用文案：ct('working') */
export function ct(key: string, vars?: Record<string, string | number>): string {
  return fill(clientDict().common?.[key] ?? '', vars);
}

/** 某个工具的文案：tt('merge', 'merged', { pages: 3, size: '1.2 MB' }) */
export function tt(tool: string, key: string, vars?: Record<string, string | number>): string {
  return fill(clientDict().tools?.[tool]?.[key] ?? '', vars);
}
/**
 * 多语言页面的 title / description 长度保护。
 * 审计口径按最终 HTML 原文算：`&`、`'`、`"` 等会被 Astro 转义成 `&amp;` / `&#39;` / `&quot;`，
 * 所以这里先把转义后的长度算进去，再按上限裁剪、放下限补齐。
 */
const ESCAPED: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function metaHtmlLen(value: string): number {
  let n = 0;
  for (const ch of value) n += ESCAPED[ch]?.length ?? 1;
  return n;
}

const normalize = (value: string) => value.replace(/\s+/g, ' ').trim();
const trimTail = (value: string) => value.replace(/[\s,;:|\-–—·]+$/u, '').trim();

function clipToLen(value: string, max: number): string {
  let out = '';
  for (const ch of value) {
    if (metaHtmlLen(out + ch) > max) break;
    out += ch;
  }
  return out;
}

function clipAtBoundary(value: string, max: number, min: number): string {
  if (metaHtmlLen(value) <= max) return value;
  // 先把整段截到上限内，再尽量退回上一个空格，避免英文等语言切在单词中间。
  let cut = clipToLen(value, max);
  if (cut.length < value.length && /\s/.test(value)) {
    const space = cut.lastIndexOf(' ');
    if (space > 0) {
      const back = trimTail(cut.slice(0, space));
      if (metaHtmlLen(back) >= min) cut = back;
    }
  }
  cut = trimTail(cut);
  return metaHtmlLen(cut) >= min ? cut : clipToLen(value, max);
}

export function fitMetaTitle(
  raw: string,
  opts: { max?: number; min?: number; shortSuffixes?: string[] } = {},
): string {
  const max = opts.max ?? 65;
  const min = opts.min ?? 20;
  let value = normalize(raw);
  if (metaHtmlLen(value) < min) {
    for (const suffix of opts.shortSuffixes ?? []) {
      const candidate = `${value} | ${suffix}`;
      if (metaHtmlLen(candidate) >= min && metaHtmlLen(candidate) <= max) {
        value = candidate;
        break;
      }
    }
  }
  if (metaHtmlLen(value) <= max) return value;

  // 1) 优先在标题里的分隔符处收句，保留完整的前半句。
  const separators = /\s+[—–|\-:]\s+/gu;
  let best = '';
  for (const match of value.matchAll(separators)) {
    const idx = match.index ?? 0;
    const head = trimTail(value.slice(0, idx));
    const len = metaHtmlLen(head);
    if (len >= min && len <= max && len > metaHtmlLen(best)) best = head;
  }
  if (best) return best;

  // 2) 否则按完整字符/单词裁到上限内。
  return clipAtBoundary(value, max, min);
}

export function fitMetaDescription(
  raw: string,
  opts: { max?: number; min?: number; extras?: string[] } = {},
): string {
  const max = opts.max ?? 165;
  const min = opts.min ?? 80;
  let value = normalize(raw);

  // 太短：依次拼接已有的本地化说明句，直到达到下限。
  if (metaHtmlLen(value) < min) {
    for (const extra of opts.extras ?? []) {
      const piece = normalize(extra);
      if (!piece) continue;
      value = `${value} ${piece}`.trim();
      if (metaHtmlLen(value) >= min) break;
    }
  }

  if (metaHtmlLen(value) <= max) return value;

  const budget = max - 1; // 留 1 个字符给省略号
  let cut = clipToLen(value, budget);
  // 优先收在完整句子的标点上。
  const sentenceEnd = Math.max(
    cut.lastIndexOf('. '),
    cut.lastIndexOf('! '),
    cut.lastIndexOf('? '),
    cut.lastIndexOf('。'),
    cut.lastIndexOf('！'),
    cut.lastIndexOf('？'),
  );
  if (sentenceEnd > 0 && metaHtmlLen(cut.slice(0, sentenceEnd + 1)) >= min) {
    return trimTail(cut.slice(0, sentenceEnd + 1));
  }
  // 再退到单词边界。
  if (cut.length < value.length && /\s/.test(value)) {
    const space = cut.lastIndexOf(' ');
    if (space > 0) {
      const back = trimTail(cut.slice(0, space));
      if (metaHtmlLen(back) >= min) cut = back;
    }
  }
  cut = trimTail(cut);
  const withEllipsis = `${cut}…`;
  return metaHtmlLen(withEllipsis) <= max ? withEllipsis : cut;
}

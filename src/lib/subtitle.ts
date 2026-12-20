// 字幕格式转换（纯函数，浏览器 / Node 测试共用）：SRT ↔ WebVTT

export type SubtitleFormat = 'srt' | 'vtt';

export interface SubtitleCue {
  start: number; // 毫秒
  end: number;
  text: string;
}

const TIME_RE = /^(?:(\d{1,3}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})$/;

/** 解析时间戳：HH:MM:SS,mmm / HH:MM:SS.mmm / MM:SS.mmm → 毫秒；不合法返回 null */
export function parseTime(s: string): number | null {
  const m = TIME_RE.exec(s.trim());
  if (!m) return null;
  const h = Number(m[1] ?? 0);
  const mi = Number(m[2]);
  const sec = Number(m[3]);
  let ms = m[4];
  if (ms.length === 1) ms = ms + '00';
  else if (ms.length === 2) ms = ms + '0';
  if (mi > 59 || sec > 59) return null;
  return ((h * 60 + mi) * 60 + sec) * 1000 + Number(ms);
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

/** 毫秒 → SRT 时间戳 00:00:01,000 */
export function formatSrtTime(ms: number): string {
  const t = Math.max(0, Math.round(ms));
  const h = Math.floor(t / 3600000);
  const m = Math.floor((t % 3600000) / 60000);
  const s = Math.floor((t % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(t % 1000, 3)}`;
}

/** 毫秒 → VTT 时间戳 00:00:01.000 */
export function formatVttTime(ms: number): string {
  return formatSrtTime(ms).replace(',', '.');
}

export function detectFormat(text: string): SubtitleFormat | null {
  const t = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (/^WEBVTT(\s|$)/i.test(t)) return 'vtt';
  if (/^\s*\d+\s*\n\s*\d{1,3}:\d{2}:\d{2}[,.]\d{1,3}\s*-->/m.test(t)) return 'srt';
  if (/^\s*\d{1,3}:\d{2}:\d{2}[,.]\d{1,3}\s*-->/m.test(t)) return 'srt';
  return null;
}

/** 解析 SRT / VTT 文本成 cue 列表；忽略 WEBVTT 头、NOTE / STYLE / REGION 块 */
export function parseCues(text: string): SubtitleCue[] {
  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n');
  const blocks = normalized.split(/\n\s*\n/);
  const cues: SubtitleCue[] = [];
  for (const raw of blocks) {
    const lines = raw.split('\n').map((l) => l.trimEnd());
    // 跳过空块和注释块
    if (!lines.length) continue;
    const first = lines[0].trim();
    if (/^(NOTE|STYLE|REGION)\b/i.test(first)) continue;
    const arrowIdx = lines.findIndex((l) => l.includes('-->'));
    if (arrowIdx === -1) continue;
    if (arrowIdx > 1) continue; // cue id 最多一行
    const timeLine = lines[arrowIdx].trim();
    const [left, rightRaw] = timeLine.split('-->');
    if (!left || !rightRaw) continue;
    const start = parseTime(left);
    const endStr = rightRaw.trim().split(/\s+/)[0]; // VTT 允许时间戳后跟 cue settings
    const end = parseTime(endStr);
    if (start === null || end === null) continue;
    const textLines = lines.slice(arrowIdx + 1);
    const body = textLines.join('\n').trim();
    if (!body) continue;
    cues.push({ start, end, text: body });
  }
  return cues;
}

/** SRT 里的样式标签：{\an8} 之类的 ASS 标签去掉，保留 <i>/<b>/<u> 等 VTT 也认识的 */
function cleanForVtt(body: string): string {
  return body
    .replace(/\{\\[^}]*\}/g, '')
    .replace(/<\/?(font)[^>]*>/gi, '')
    .replace(/&nbsp;/g, ' ');
}

/** VTT 里的标签 <v Bob>、<c.class>、<00:00:01.000> 等 SRT 不认识，去掉并还原实体 */
function cleanForSrt(body: string): string {
  return body
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lrm;|&rlm;/g, '');
}

/** SRT → VTT 文本 */
export function srtToVtt(input: string): string {
  const cues = parseCues(input);
  if (!cues.length) throw new Error('no cues');
  const body = cues
    .map((c) => `${formatVttTime(c.start)} --> ${formatVttTime(c.end)}\n${cleanForVtt(c.text)}`)
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

/** VTT → SRT 文本（重新编号 1..n） */
export function vttToSrt(input: string): string {
  const cues = parseCues(input);
  if (!cues.length) throw new Error('no cues');
  const body = cues
    .map((c, i) => `${i + 1}\n${formatSrtTime(c.start)} --> ${formatSrtTime(c.end)}\n${cleanForSrt(c.text)}`)
    .join('\n\n');
  return `${body}\n`;
}

export function convertSubtitle(input: string, to: SubtitleFormat): string {
  return to === 'vtt' ? srtToVtt(input) : vttToSrt(input);
}
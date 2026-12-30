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
/* ------------------------------------------------------------------ */
/* Detailed inspection + conversion used by the English SRT ↔ VTT UI.  */
/* The functions above are kept unchanged so localized pages and old   */
/* tests behave exactly as before.                                     */
/* ------------------------------------------------------------------ */

export type IssueSeverity = 'warn' | 'error';

export interface SubtitleIssue {
  severity: IssueSeverity;
  /** 1-based line number in the input where the problem starts (null = whole file). */
  line: number | null;
  code: string;
  message: string;
}

export interface SubtitleExample {
  id: string;
  label: string;
  hint: string;
  format: SubtitleFormat;
  text: string;
}

export const SUBTITLE_EXAMPLES: SubtitleExample[] = [
  {
    id: 'basic',
    label: 'Sample SRT',
    hint: '2 cues · SRT → VTT',
    format: 'srt',
    text: `1
00:00:01,000 --> 00:00:04,500
Hello world

2
00:00:05,250 --> 00:00:08,000
Second line
with a break
`,
  },
  {
    id: 'styled',
    label: 'Styled SRT',
    hint: 'ASS codes & <font> tags',
    format: 'srt',
    text: `1
00:00:01,000 --> 00:00:03,200
{\\an8}<font color="#ffcc00">Welcome back</font>

2
00:00:03,500 --> 00:00:06,000
<i>Previously on the show...</i>
`,
  },
  {
    id: 'vtt',
    label: 'WebVTT notes',
    hint: 'NOTE, cue settings & voice tag',
    format: 'vtt',
    text: `WEBVTT

NOTE This comment is dropped when converting to SRT

intro
00:00:01.000 --> 00:00:04.500 align:start position:10%
Hello world

00:00:05.250 --> 00:00:08.000
<v Bob>Second line
with a break</v>
`,
  },
  {
    id: 'warnings',
    label: 'Warnings demo',
    hint: 'overlap + reversed timing',
    format: 'srt',
    text: `1
00:00:01,000 --> 00:00:04,000
First speaker

2
00:00:03,500 --> 00:00:06,000
Overlaps the first cue by half a second

3
00:00:08,000 --> 00:00:07,000
Reversed timing to check
`,
  },
];

interface ParsedCue extends SubtitleCue {
  line: number;
}

export interface DetailedParseResult {
  format: SubtitleFormat | null;
  cues: ParsedCue[];
  /** Cue-like blocks found in the input, including the ones skipped with an error. */
  cueBlocks: number;
  issues: SubtitleIssue[];
  /** Lines whose timing line carried WebVTT cue settings (align:, position:, …). */
  settingsLines: number[];
  /** ASS-style codes ({\an8}) and <font> tags found in SRT cue text. */
  assTagCount: number;
  fontTagCount: number;
  /** WebVTT-only tags (<v>, <c>, <00:00:01.000>, <ruby> …) found in VTT cue text. */
  vttTagCount: number;
}

const shortClock = (ms: number): string => {
  const t = Math.max(0, Math.round(ms));
  const m = Math.floor(t / 60000);
  const s = Math.floor((t % 60000) / 1000);
  return `${m}:${pad(s)}.${pad(t % 1000, 3)}`;
};

const fmtSigned = (ms: number): string => `${ms < 0 ? '-' : '+'}${(Math.abs(ms) / 1000).toFixed(Math.abs(ms) % 1000 === 0 ? 0 : 1)}s`;

/** Parse a subtitle file while keeping line numbers and every problem found. */
export function parseCuesDetailed(text: string): DetailedParseResult {
  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const format = detectFormat(normalized);
  const lines = normalized.split('\n');
  const cues: ParsedCue[] = [];
  const issues: SubtitleIssue[] = [];
  const settingsLines: number[] = [];
  let assTagCount = 0;
  let fontTagCount = 0;
  let vttTagCount = 0;
  let cueBlocks = 0;
  let i = 0;

  while (i < lines.length) {
    while (i < lines.length && lines[i].trim() === '') i++;
    if (i >= lines.length) break;
    const startLine = i + 1;
    const block: string[] = [];
    while (i < lines.length && lines[i].trim() !== '') {
      block.push(lines[i]);
      i++;
    }
    const first = block[0].trim();
    if (/^(NOTE|STYLE|REGION)\b/i.test(first)) continue;
    if (/^WEBVTT(\s|$)/i.test(first)) continue;

    const arrowIdx = block.findIndex((l) => l.includes('-->'));
    if (arrowIdx === -1) {
      if (format === null) continue;
      issues.push({
        severity: 'warn',
        line: startLine,
        code: 'no-timing',
        message: `Line ${startLine}: block has no timing line (-->) and was skipped.`,
      });
      continue;
    }
    if (arrowIdx > 1) {
      cueBlocks++;
      issues.push({
        severity: 'error',
        line: startLine,
        code: 'extra-id',
        message: `Line ${startLine}: cue has more than one identifier line before its timing and was skipped.`,
      });
      continue;
    }

    cueBlocks++;
    const timeLineNo = startLine + arrowIdx;
    const timeLine = block[arrowIdx].trim();
    const parts = timeLine.split('-->');
    const left = parts[0]?.trim() ?? '';
    const rightRaw = parts[1]?.trim() ?? '';
    const rightTokens = rightRaw.split(/\s+/).filter(Boolean);
    const start = parseTime(left);
    const end = rightTokens.length ? parseTime(rightTokens[0]) : null;

    if (start === null || end === null) {
      issues.push({
        severity: 'error',
        line: timeLineNo,
        code: 'bad-time',
        message: `Line ${timeLineNo}: could not read the timestamp “${timeLine}” — that cue was skipped.`,
      });
      continue;
    }
    if (end <= start) {
      issues.push({
        severity: 'error',
        line: timeLineNo,
        code: 'end-before-start',
        message: `Line ${timeLineNo}: cue ends at or before it starts (${shortClock(start)} → ${shortClock(end)}) and was skipped.`,
      });
      continue;
    }
    if (rightTokens.length > 1) settingsLines.push(timeLineNo);

    const body = block.slice(arrowIdx + 1).join('\n').trim();
    if (!body) {
      issues.push({
        severity: 'warn',
        line: timeLineNo,
        code: 'empty-text',
        message: `Line ${timeLineNo}: cue has no subtitle text and was skipped.`,
      });
      continue;
    }

    const prev = cues[cues.length - 1];
    if (prev && start < prev.end) {
      const overlap = prev.end - start;
      issues.push({
        severity: 'warn',
        line: timeLineNo,
        code: 'overlap',
        message: `Line ${timeLineNo}: cue starts ${(overlap / 1000).toFixed(1)}s before the previous cue ends — kept as written, but check the overlap.`,
      });
    }

    assTagCount += (body.match(/\{\\[^}]*\}/g) || []).length;
    fontTagCount += (body.match(/<\/?font[^>]*>/gi) || []).length;
    const withoutAllowed = body.replace(/<\/?[ibu](\.[^>]*)?>/gi, '');
    const tags = withoutAllowed.match(/<[^>]+>/g) || [];
    vttTagCount += tags.length;

    cues.push({ start, end, text: body, line: timeLineNo });
  }

  return { format, cues, cueBlocks, issues, settingsLines, assTagCount, fontTagCount, vttTagCount };
}

function cleanForVttCounted(body: string): { text: string; removed: number } {
  let removed = 0;
  const text = body
    .replace(/\{\\[^}]*\}/g, () => {
      removed++;
      return '';
    })
    .replace(/<\/?(font)[^>]*>/gi, () => {
      removed++;
      return '';
    })
    .replace(/&nbsp;/g, ' ');
  return { text, removed };
}

function cleanForSrtCounted(body: string): { text: string; removed: number } {
  let removed = 0;
  const text = body
    .replace(/<[^>]+>/g, () => {
      removed++;
      return '';
    })
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lrm;|&rlm;/g, '');
  return { text, removed };
}

export interface DetailedConversionOptions {
  /** Shift every timestamp by this many seconds (negative = earlier). Default 0. */
  shiftSeconds?: number;
}

export interface SubtitleConversionResult {
  ok: boolean;
  output: string;
  target: SubtitleFormat;
  sourceFormat: SubtitleFormat | null;
  /** Cues written to the output. */
  cueCount: number;
  /** Cues found in the input before shifting/dropping. */
  inputCueCount: number;
  durationMs: number;
  sizeBytes: number;
  firstStart: number | null;
  lastEnd: number | null;
  removedTags: number;
  shiftMs: number;
  errors: string[];
  warnings: string[];
  issues: SubtitleIssue[];
}

/** Convert SRT ↔ WebVTT and return the problems found, so nothing is dropped silently. */
export function convertSubtitleDetailed(
  input: string,
  to: SubtitleFormat,
  opts: DetailedConversionOptions = {},
): SubtitleConversionResult {
  const raw = (input ?? '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const shiftSeconds = typeof opts.shiftSeconds === 'number' && Number.isFinite(opts.shiftSeconds) ? opts.shiftSeconds : 0;
  const shiftMs = Math.round(shiftSeconds * 1000);
  const result: SubtitleConversionResult = {
    ok: false,
    output: '',
    target: to,
    sourceFormat: detectFormat(raw),
    cueCount: 0,
    inputCueCount: 0,
    durationMs: 0,
    sizeBytes: 0,
    firstStart: null,
    lastEnd: null,
    removedTags: 0,
    shiftMs,
    errors: [],
    warnings: [],
    issues: [],
  };

  if (!raw.trim()) {
    result.errors.push('Paste subtitle text or drop an .srt / .vtt file first.');
    return result;
  }

  const parsed = parseCuesDetailed(raw);
  result.sourceFormat = parsed.format;
  result.inputCueCount = parsed.cueBlocks;
  const issues: SubtitleIssue[] = [...parsed.issues];

  if (!parsed.cues.length) {
    const errs = issues.filter((x) => x.severity === 'error').map((x) => x.message);
    result.errors = errs.length
      ? errs
      : ['No SRT or WebVTT cues were found. A cue needs a timing line like 00:00:01,000 --> 00:00:03,000 followed by the subtitle text.'];
    result.issues = issues;
    result.warnings = issues.filter((x) => x.severity === 'warn').map((x) => x.message);
    return result;
  }

  if (parsed.format === to) {
    const label = to === 'vtt' ? 'WebVTT' : 'SRT';
    issues.push({
      severity: 'warn',
      line: null,
      code: 'same-format',
      message: `The input already looks like ${label}. Switch the direction (or press Swap) if you meant to convert it to the other format.`,
    });
  }
  if (parsed.format === null) {
    issues.push({
      severity: 'warn',
      line: null,
      code: 'unknown-format',
      message: 'Could not tell whether the input is SRT or VTT from its header — converting to the selected output format.',
    });
  }

  let cues: ParsedCue[] = parsed.cues.map((c) => ({ ...c }));
  if (shiftMs !== 0) {
    const shifted: ParsedCue[] = [];
    for (const c of cues) {
      const start = c.start + shiftMs;
      const end = c.end + shiftMs;
      if (end <= 0) {
        issues.push({
          severity: 'warn',
          line: c.line,
          code: 'shift-dropped',
          message: `Line ${c.line}: cue ends before 00:00 after shifting by ${fmtSigned(shiftMs)} and was dropped.`,
        });
        continue;
      }
      shifted.push({ ...c, start: Math.max(0, start), end });
    }
    cues = shifted;
  }

  if (!cues.length) {
    result.errors.push('Every cue ended before 00:00:00 after shifting. Reduce the shift and try again.');
    result.issues = issues;
    result.warnings = issues.filter((x) => x.severity === 'warn').map((x) => x.message);
    return result;
  }

  if (to === 'srt' && parsed.settingsLines.length) {
    issues.push({
      severity: 'warn',
      line: parsed.settingsLines[0],
      code: 'settings-dropped',
      message: `Cue settings (align, position, line …) on line ${parsed.settingsLines[0]} were removed — SRT has no place for them.`,
    });
  }

  let removedTags = 0;
  const rendered = cues.map((c, idx) => {
    const cleaned = to === 'vtt' ? cleanForVttCounted(c.text) : cleanForSrtCounted(c.text);
    removedTags += cleaned.removed;
    const time = to === 'vtt'
      ? `${formatVttTime(c.start)} --> ${formatVttTime(c.end)}`
      : `${formatSrtTime(c.start)} --> ${formatSrtTime(c.end)}`;
    const head = to === 'vtt' ? time : `${idx + 1}\n${time}`;
    return `${head}\n${cleaned.text}`;
  });

  if (removedTags > 0) {
    if (to === 'vtt') {
      const bits = [
        parsed.assTagCount ? `${parsed.assTagCount} ASS positioning code${parsed.assTagCount === 1 ? '' : 's'} (like {\\an8})` : '',
        parsed.fontTagCount ? `${parsed.fontTagCount} <font> tag${parsed.fontTagCount === 1 ? '' : 's'}` : '',
      ].filter(Boolean);
      issues.push({
        severity: 'warn',
        line: null,
        code: 'tags-removed',
        message: `${removedTags} style tag${removedTags === 1 ? '' : 's'} were removed because WebVTT does not use them${bits.length ? ` (${bits.join(', ')})` : ''}.`,
      });
    } else {
      issues.push({
        severity: 'warn',
        line: null,
        code: 'tags-removed',
        message: `${removedTags} WebVTT tag${removedTags === 1 ? '' : 's'} (such as <v>, <c> or timestamp tags) were removed because SRT does not support them.`,
      });
    }
  }

  const output = to === 'vtt' ? `WEBVTT\n\n${rendered.join('\n\n')}\n` : `${rendered.join('\n\n')}\n`;
  const firstStart = cues[0].start;
  const lastEnd = cues.reduce((max, c) => Math.max(max, c.end), cues[0].end);
  const errors = issues.filter((x) => x.severity === 'error').map((x) => x.message);

  result.ok = true;
  result.output = output;
  result.cueCount = cues.length;
  result.durationMs = Math.max(0, lastEnd - firstStart);
  result.sizeBytes = new TextEncoder().encode(output).length;
  result.firstStart = firstStart;
  result.lastEnd = lastEnd;
  result.removedTags = removedTags;
  result.issues = issues;
  result.warnings = issues.filter((x) => x.severity === 'warn').map((x) => x.message);
  // errors describe skipped input cues; they stay visible even when the rest converted fine.
  result.errors = errors;
  return result;
}

/** Human duration for KPI cards: 4.5s / 1m 02s / 1h 02m 03s. */
export function formatSubtitleDuration(ms: number): string {
  const t = Math.max(0, Math.round(ms));
  const h = Math.floor(t / 3600000);
  const m = Math.floor((t % 3600000) / 60000);
  const s = Math.floor((t % 60000) / 1000);
  if (h > 0) return `${h}h ${pad(m)}m ${pad(s)}s`;
  if (m > 0) return `${m}m ${pad(s)}s`;
  const oneDecimal = (t / 1000).toFixed(1).replace(/\.0$/, '');
  return `${oneDecimal}s`;
}

// 「说母语出英文」的核心纯逻辑：请求校验、提示词构建、模型输出解析、免费额度与自带 Key 的地址处理。
// 纯 TS、不依赖 import.meta.env / DOM，浏览器端、Pages Function 与 node --test 共用。

export type MessageKind = 'email' | 'reply' | 'follow_up' | 'chat' | 'sales';
export type Tone = 'professional' | 'friendly' | 'concise' | 'confident';

export interface RewriteRequest {
  text: string;
  language: string;
  kind: MessageKind;
  tone: Tone;
  context?: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export const MAX_INPUT_CHARS = 4000;
export const MAX_CONTEXT_CHARS = 300;
export const DAILY_FREE_LIMIT = 5;

export const LANGUAGES = [
  { code: 'zh-CN', label: '简体中文', speech: 'zh-CN' },
  { code: 'id-ID', label: 'Bahasa Indonesia', speech: 'id-ID' },
  { code: 'vi-VN', label: 'Tiếng Việt', speech: 'vi-VN' },
  { code: 'es-ES', label: 'Español', speech: 'es-ES' },
  { code: 'en-US', label: 'English', speech: 'en-US' },
  { code: 'ja-JP', label: '日本語', speech: 'ja-JP' },
  { code: 'ko-KR', label: '한국어', speech: 'ko-KR' },
  { code: 'th-TH', label: 'ไทย', speech: 'th-TH' },
] as const;

export const KINDS: readonly MessageKind[] = ['email', 'reply', 'follow_up', 'chat', 'sales'];
export const TONES: readonly Tone[] = ['professional', 'friendly', 'concise', 'confident'];

const KIND_INSTRUCTIONS: Record<MessageKind, string> = {
  email:
    'a complete, ready-to-send email. Start with a "Subject: ..." line, then a short greeting, a clear body and a natural sign-off',
  reply:
    'a direct reply to a message the user received. Answer what was asked naturally; do not repeat the whole thread; include a greeting and sign-off only if it fits',
  follow_up:
    'a short, polite follow-up that nudges the recipient to reply or take the next step, without sounding pushy',
  chat: 'a short, natural instant message (WhatsApp / WeChat style). No subject line, no formal sign-off, at most a couple of short paragraphs',
  sales:
    'a persuasive but honest outreach message: one concrete value point for this specific recipient, one clear call to action, zero hype and zero invented claims',
};

const TONE_INSTRUCTIONS: Record<Tone, string> = {
  professional: 'polite, clear and businesslike; plain vocabulary; no slang',
  friendly: 'warm, human and approachable, still polite and clear',
  concise: 'as short as possible while staying complete and polite; cut filler',
  confident: 'direct and self-assured without being pushy or arrogant',
};

export function languageLabel(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.label ?? code;
}

/** 构建要求模型返回的 system prompt */
export function buildSystemPrompt(req: Pick<RewriteRequest, 'language' | 'kind' | 'tone'>): string {
  const lang = languageLabel(req.language);
  return [
    'You are an expert business-English editor. Rewrite the user\'s message into natural, idiomatic English that a native English speaker would actually write at work.',
    'Rules:',
    '- Keep every fact, number, name, date, link and request exactly as given. Never invent details, prices, deadlines, promises or names.',
    '- Output ONLY the final English message. No preamble, no notes, no translations, no markdown code fences.',
    `- Format: ${KIND_INSTRUCTIONS[req.kind]}.`,
    `- Tone: ${TONE_INSTRUCTIONS[req.tone]}.`,
    '- The user\'s text may come from speech recognition or machine translation: fix grammar, awkward phrasing and literal translations so it reads naturally.',
    `- The user's text is in ${lang}. Always answer in English.`,
  ].join('\n');
}

/** 构建 OpenAI 兼容的 messages 数组 */
export function buildMessages(req: RewriteRequest): ChatMessage[] {
  const lines: string[] = [];
  if (req.context && req.context.trim()) {
    lines.push(`Recipient / background: ${req.context.trim()}`);
    lines.push('');
  }
  lines.push('Message from the user (rough notes, may have speech-recognition errors):');
  lines.push('"""');
  lines.push(req.text.trim());
  lines.push('"""');
  lines.push('');
  lines.push('Write the polished English version now.');
  return [
    { role: 'system', content: buildSystemPrompt(req) },
    { role: 'user', content: lines.join('\n') },
  ];
}

export type ValidationResult =
  | { ok: true; value: RewriteRequest }
  | { ok: false; code: 'empty_text' | 'text_too_long' | 'bad_language' | 'bad_kind' | 'bad_tone' | 'bad_context' };

/** 校验来自浏览器的请求体（不信任任何字段） */
export function validateRewriteRequest(input: unknown): ValidationResult {
  if (!input || typeof input !== 'object') return { ok: false, code: 'empty_text' };
  const raw = input as Record<string, unknown>;
  const text = typeof raw.text === 'string' ? raw.text.trim() : '';
  if (!text) return { ok: false, code: 'empty_text' };
  if (text.length > MAX_INPUT_CHARS) return { ok: false, code: 'text_too_long' };
  const language = typeof raw.language === 'string' ? raw.language : '';
  if (!LANGUAGES.some((l) => l.code === language)) return { ok: false, code: 'bad_language' };
  const kind = raw.kind as MessageKind;
  if (!KINDS.includes(kind)) return { ok: false, code: 'bad_kind' };
  const tone = raw.tone as Tone;
  if (!TONES.includes(tone)) return { ok: false, code: 'bad_tone' };
  let context = '';
  if (raw.context !== undefined && raw.context !== null) {
    if (typeof raw.context !== 'string') return { ok: false, code: 'bad_context' };
    context = raw.context.trim().slice(0, MAX_CONTEXT_CHARS);
  }
  return { ok: true, value: { text, language, kind, tone, context } };
}

/** 去掉模型偶尔多带的代码围栏 / 开头寒暄 */
export function cleanOutput(raw: string): string {
  let out = raw.trim();
  const fenced = out.match(/^```[a-zA-Z]*\s*\n([\s\S]*?)\n?```$/);
  if (fenced) out = fenced[1].trim();
  return out;
}

/** 从 OpenAI 兼容的 /chat/completions 响应里取正文（兼容 content 为字符串或分段数组） */
export function extractAssistantText(payload: unknown): string {
  const choice = (payload as any)?.choices?.[0];
  const content = choice?.message?.content ?? choice?.text ?? '';
  if (typeof content === 'string') return cleanOutput(content);
  if (Array.isArray(content)) {
    return cleanOutput(
      content
        .map((part) => (typeof part === 'string' ? part : typeof part?.text === 'string' ? part.text : ''))
        .join('')
    );
  }
  return '';
}

// ---------- 自带 API Key（BYOK） ----------

export interface ByokConfig {
  baseUrl: string;
  model: string;
  key: string;
}

/** 规范化 API 地址：要求 https，去掉末尾斜杠和多余空格 */
export function normalizeBaseUrl(input: string): string {
  const url = input.trim().replace(/\/+$/, '');
  if (!url || !/^https:\/\/[^\s/]+/i.test(url)) {
    throw new Error('API base URL must start with https://');
  }
  return url;
}

/** 补全 /chat/completions（允许用户直接粘贴完整的 chat/completions 地址） */
export function chatCompletionsUrl(base: string): string {
  const b = normalizeBaseUrl(base);
  if (/\/chat\/completions$/i.test(b)) return b;
  if (/\/v1$/i.test(b)) return `${b}/chat/completions`;
  return `${b}/v1/chat/completions`;
}

/** 把上游错误响应压成一句可读的话，不泄露密钥 */
export function describeUpstreamError(status: number, body: unknown): string {
  const msg =
    typeof (body as any)?.error?.message === 'string'
      ? (body as any).error.message
      : typeof (body as any)?.message === 'string'
        ? (body as any).message
        : '';
  const short = msg ? `: ${msg.slice(0, 160)}` : '';
  if (status === 401 || status === 403) return `The AI provider rejected the API key (HTTP ${status})`;
  if (status === 429) return 'The AI provider is rate-limiting right now (HTTP 429) — wait a few seconds and try again';
  if (status >= 500) return `The AI provider had a server error (HTTP ${status})${short}`;
  return `The AI provider rejected the request (HTTP ${status})${short}`;
}

// ---------- 每日免费额度（纯函数，存储由调用方负责） ----------

export interface Quota {
  day: string;
  used: number;
}

/** 本地日期 YYYY-MM-DD */
export function dayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 读出来的额度记录可能过期或损坏 → 归一化 */
export function normalizeQuota(raw: unknown, today: string): Quota {
  const r = raw as Partial<Quota> | null;
  if (!r || typeof r !== 'object' || r.day !== today) return { day: today, used: 0 };
  const used = Number.isInteger(r.used) && (r.used as number) > 0 ? (r.used as number) : 0;
  return { day: today, used: Math.min(used, DAILY_FREE_LIMIT) };
}

export function remainingFree(quota: Quota, today: string, limit: number = DAILY_FREE_LIMIT): number {
  const q = normalizeQuota(quota, today);
  return Math.max(0, limit - q.used);
}

export function consumeFree(quota: Quota, today: string, limit: number = DAILY_FREE_LIMIT): Quota {
  const q = normalizeQuota(quota, today);
  return { day: today, used: Math.min(limit, q.used + 1) };
}

// ---------- 历史记录 ----------

export interface HistoryItem {
  ts: number;
  kind: MessageKind;
  tone: Tone;
  language: string;
  source: string;
  output: string;
}

export const HISTORY_LIMIT = 8;

export function normalizeHistory(raw: unknown): HistoryItem[] {
  if (!Array.isArray(raw)) return [];
  const out: HistoryItem[] = [];
  for (const item of raw) {
    const it = item as Partial<HistoryItem> | null;
    if (!it || typeof it !== 'object') continue;
    if (typeof it.output !== 'string' || typeof it.source !== 'string') continue;
    out.push({
      ts: typeof it.ts === 'number' ? it.ts : 0,
      kind: KINDS.includes(it.kind as MessageKind) ? (it.kind as MessageKind) : 'email',
      tone: TONES.includes(it.tone as Tone) ? (it.tone as Tone) : 'professional',
      language: typeof it.language === 'string' ? it.language : 'zh-CN',
      source: it.source.slice(0, MAX_INPUT_CHARS),
      output: it.output.slice(0, 20000),
    });
  }
  return out.slice(0, HISTORY_LIMIT);
}

export function pushHistory(history: HistoryItem[], item: HistoryItem): HistoryItem[] {
  return [item, ...normalizeHistory(history)].slice(0, HISTORY_LIMIT);
}
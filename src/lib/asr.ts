// 「说母语出英文」语音转写的纯逻辑：请求校验、阿里云百炼 qwen3-asr-flash 请求体构建、结果解析、WAV 编码。
// 纯 TS、不依赖 DOM / import.meta.env，浏览器端、Pages Function 与 node --test 共用。

export const DEFAULT_ASR_MODEL = 'qwen3-asr-flash';
/** 录音上限 60 秒（16kHz 单声道 16bit ≈ 1.9MB，base64 后约 2.6MB，远小于接口 10MB 限制）。 */
export const MAX_RECORD_MS = 60_000;
/** data URL 字符串上限（base64 后），超过直接拒绝。 */
export const MAX_AUDIO_DATA_URL_CHARS = 9 * 1024 * 1024;

const ASR_LANG_MAP: Record<string, string> = {
  'zh-CN': 'zh',
  'id-ID': 'id',
  'vi-VN': 'vi',
  'es-ES': 'es',
  'en-US': 'en',
  'ja-JP': 'ja',
  'ko-KR': 'ko',
  'th-TH': 'th',
};

const SUPPORTED_ASR_LANGS = new Set([
  'zh', 'yue', 'en', 'ja', 'de', 'ko', 'ru', 'fr', 'pt', 'ar', 'it', 'es', 'hi', 'id', 'th', 'tr',
  'uk', 'vi', 'cs', 'da', 'fil', 'fi', 'is', 'ms', 'no', 'pl', 'sv',
]);

/** 页面语言代码（zh-CN / ja-JP …）→ qwen3-asr-flash 的 language 参数；不认识就返回空串（让模型自动判断）。 */
export function asrLanguage(uiLangCode: string): string {
  return ASR_LANG_MAP[uiLangCode] ?? '';
}

const AUDIO_DATA_URL_RE = /^data:audio\/(wav|wave|x-wav|mpeg|mp3|mp4|m4a|x-m4a|webm|ogg|opus);base64,[A-Za-z0-9+/=\s]+$/;

export interface TranscribeRequest {
  audio: string;
  language?: string;
}

export type TranscribeCheck =
  | { ok: true; value: TranscribeRequest }
  | { ok: false; code: 'bad_audio' | 'audio_too_long' | 'bad_language' };

/** 校验 /api/transcribe 的请求体。 */
export function validateTranscribeRequest(body: unknown): TranscribeCheck {
  if (!body || typeof body !== 'object') return { ok: false, code: 'bad_audio' };
  const raw = body as Record<string, unknown>;
  const audio = typeof raw.audio === 'string' ? raw.audio.trim() : '';
  if (!audio || !AUDIO_DATA_URL_RE.test(audio)) return { ok: false, code: 'bad_audio' };
  if (audio.length > MAX_AUDIO_DATA_URL_CHARS) return { ok: false, code: 'audio_too_long' };
  let language = '';
  if (raw.language !== undefined && raw.language !== null && raw.language !== '') {
    if (typeof raw.language !== 'string') return { ok: false, code: 'bad_language' };
    const short = raw.language.split('-')[0].toLowerCase();
    if (!SUPPORTED_ASR_LANGS.has(short)) return { ok: false, code: 'bad_language' };
    language = short;
  }
  return { ok: true, value: { audio, language } };
}

/** 构建 OpenAI 兼容的 chat/completions 请求体（阿里云百炼 qwen3-asr-flash）。 */
export function buildTranscribeBody(model: string, req: TranscriptInput): Record<string, unknown> {
  const asrOptions: Record<string, unknown> = { enable_itn: true };
  if (req.language) asrOptions.language = req.language;
  return {
    model: model || DEFAULT_ASR_MODEL,
    messages: [
      {
        role: 'user',
        content: [{ type: 'input_audio', input_audio: { data: req.audio } }],
      },
    ],
    stream: false,
    asr_options: asrOptions,
  };
}

interface TranscriptInput {
  audio: string;
  language?: string;
}

/** 从响应 JSON 里取识别文本（兼容 content 为字符串或 [{text}] 数组两种形态）。 */
export function extractTranscript(payload: unknown): string {
  const p = payload as any;
  const msg = p && p.choices && p.choices[0] && p.choices[0].message;
  if (!msg) return '';
  const content = msg.content;
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part: any) => (part && typeof part.text === 'string' ? part.text : ''))
      .join('')
      .trim();
  }
  return '';
}

/** 把 Float32 单声道采样编码成 16-bit PCM WAV 字节。 */
export function encodeWavPcm16(samples: Float32Array, sampleRate = 16000): Uint8Array {
  const dataBytes = samples.length * 2;
  const out = new Uint8Array(44 + dataBytes);
  const view = new DataView(out.buffer);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return out;
}
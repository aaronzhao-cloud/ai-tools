// POST /api/transcribe — Cloudflare Pages Function
// 把浏览器录的一小段音频（data URL，WAV/MP3/WebM 等）转成文字，给「说母语出英文」的语音输入用。
// 为什么不在浏览器里直接用 Web Speech API：Chrome 的语音识别要连 Google 的语音服务器，中国大陆连不上，
// 会直接报 network 错误。改成录音上传到自己的接口，由服务端调阿里云百炼 qwen3-asr-flash（国内可访问）。
//
// 环境变量（Cloudflare Pages → Settings → Variables and secrets，Production 与 Preview 都配上）：
//   AI_BASE_URL / AI_API_KEY   —— 和 /api/rewrite 共用；阿里云百炼工作区地址形如
//                                 https://<workspace>.cn-beijing.maas.aliyuncs.com/compatible-mode/v1
//   ASR_BASE_URL / ASR_API_KEY —— 可选，单独给语音识别用另一家的 key（不填就用上面的 AI_*）
//   ASR_MODEL                  —— 可选，默认 qwen3-asr-flash
import {
  buildTranscribeBody,
  DEFAULT_ASR_MODEL,
  extractTranscript,
  validateTranscribeRequest,
} from '../../src/lib/asr.ts';

interface Env {
  AI_BASE_URL?: string;
  AI_API_KEY?: string;
  AI_MODEL?: string;
  ASR_BASE_URL?: string;
  ASR_API_KEY?: string;
  ASR_MODEL?: string;
}

const UPSTREAM_TIMEOUT_MS = 30_000;

// 每个 isolate 内存里的简陋防刷（只当兜底；重启/多实例后失效）
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, number[]>();

export function __resetRateLimitForTests() {
  hits.clear();
}

function rateLimited(ip: string, now: number): boolean {
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) {
    for (const key of hits.keys()) {
      if (hits.size <= 2500) break;
      hits.delete(key);
    }
  }
  return false;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function chatUrl(baseUrl: string): string {
  const base = baseUrl.trim().replace(/\/+$/, '');
  if (!/^https:\/\//.test(base)) throw new Error('bad base url');
  return base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;
  const apiKey = ((env.ASR_API_KEY ?? env.AI_API_KEY) ?? '').trim();
  const baseUrl = ((env.ASR_BASE_URL ?? env.AI_BASE_URL) ?? '').trim();
  if (!apiKey || !baseUrl) {
    return json({ error: 'asr_not_configured', message: 'Speech-to-text is not configured on this site yet.' }, 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid_json', message: 'Request body must be JSON.' }, 400);
  }

  const checked = validateTranscribeRequest(body);
  if (!checked.ok) {
    const messages: Record<typeof checked.code, [number, string]> = {
      bad_audio: [400, 'Send a base64 audio data URL (wav/mp3/webm/ogg/mp4).'],
      audio_too_long: [413, 'Audio clip is too long — keep it under about a minute.'],
      bad_language: [400, 'Unsupported language code.'],
    };
    const [status, message] = messages[checked.code];
    return json({ error: checked.code, message }, status);
  }

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (rateLimited(ip, Date.now())) {
    return json({ error: 'rate_limited', message: 'Too many requests — wait a few minutes and try again.' }, 429);
  }

  let url: string;
  try {
    url = chatUrl(baseUrl);
  } catch {
    return json({ error: 'asr_not_configured', message: 'AI_BASE_URL is not a valid https URL.' }, 503);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(buildTranscribeBody((env.ASR_MODEL ?? '').trim() || DEFAULT_ASR_MODEL, checked.value)),
      signal: controller.signal,
    });
  } catch (err: any) {
    const aborted = err?.name === 'AbortError';
    return json(
      {
        error: aborted ? 'upstream_timeout' : 'upstream_unreachable',
        message: aborted ? 'The speech-to-text service took too long to answer. Please try again.' : 'Could not reach the speech-to-text service.',
      },
      504
    );
  } finally {
    clearTimeout(timer);
  }

  if (!upstream.ok) {
    let detail = '';
    try {
      const errBody: any = await upstream.json();
      detail = (errBody && (errBody.error?.message || errBody.message)) || '';
    } catch {
      /* ignore */
    }
    const badKey = upstream.status === 401 || upstream.status === 403;
    const busy = upstream.status === 429 || upstream.status >= 500;
    return json(
      {
        error: badKey ? 'asr_unavailable' : busy ? 'asr_busy' : 'upstream_error',
        message: detail ? `Speech-to-text failed: ${String(detail).slice(0, 200)}` : `Speech-to-text failed (HTTP ${upstream.status}).`,
      },
      upstream.status === 429 ? 429 : 502
    );
  }

  let payload: unknown;
  try {
    payload = await upstream.json();
  } catch {
    return json({ error: 'upstream_bad_response', message: 'The speech-to-text service returned an unreadable response.' }, 502);
  }

  const text = extractTranscript(payload);
  return json({ text });
}

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  if (context.request.method === 'POST') return onRequestPost(context);
  return json({ error: 'method_not_allowed', message: 'Use POST.' }, 405);
}
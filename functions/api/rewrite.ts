// POST /api/rewrite — Cloudflare Pages Function
// 环境变量（在 Cloudflare Pages 项目 Settings → Environment variables 里配置）：
//   AI_BASE_URL  例：https://dashscope.aliyuncs.com/compatible-mode/v1   （OpenAI 兼容地址）
//   AI_API_KEY   服务商密钥，只在服务端使用，永不下发给浏览器
//   AI_MODEL     例：qwen-plus / gpt-4o-mini / deepseek-chat
// 未配置 AI_API_KEY 时返回 503 { error: 'ai_not_configured' }，前端会自动提示用户改用自带的 API Key。
import {
  buildMessages,
  chatCompletionsUrl,
  describeUpstreamError,
  extractAssistantText,
  validateRewriteRequest,
} from '../../src/lib/rewrite.ts';

interface Env {
  AI_BASE_URL?: string;
  AI_API_KEY?: string;
  AI_MODEL?: string;
}

const DEFAULT_MODEL = 'gpt-4o-mini';
const UPSTREAM_TIMEOUT_MS = 30_000;

// 每个 isolate 内存里做一层简陋的防刷（重启/多实例后失效，只当兜底）
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 40;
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
    // 防止内存无限增长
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

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;
  const apiKey = (env.AI_API_KEY ?? '').trim();
  if (!apiKey) {
    return json(
      { error: 'ai_not_configured', message: 'AI rewriting is not configured on this site yet.' },
      503
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid_json', message: 'Request body must be JSON.' }, 400);
  }

  const checked = validateRewriteRequest(body);
  if (!checked.ok) {
    const messages: Record<typeof checked.code, [number, string]> = {
      empty_text: [400, 'Say or type a message first.'],
      text_too_long: [413, 'The message is too long — keep it under 4000 characters.'],
      bad_language: [400, 'Unsupported language.'],
      bad_kind: [400, 'Unsupported message type.'],
      bad_tone: [400, 'Unsupported tone.'],
      bad_context: [400, 'Context must be plain text.'],
    };
    const [status, message] = messages[checked.code];
    return json({ error: checked.code, message }, status);
  }

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (rateLimited(ip, Date.now())) {
    return json(
      { error: 'rate_limited', message: 'Too many requests — please wait a few minutes and try again.' },
      429
    );
  }

  let url: string;
  try {
    url = chatCompletionsUrl(env.AI_BASE_URL || 'https://api.openai.com/v1');
  } catch {
    return json({ error: 'ai_not_configured', message: 'AI_BASE_URL is not a valid https URL.' }, 503);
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
      body: JSON.stringify({
        model: (env.AI_MODEL ?? '').trim() || DEFAULT_MODEL,
        messages: buildMessages(checked.value),
        temperature: 0.4,
        stream: false,
      }),
      signal: controller.signal,
    });
  } catch (err: any) {
    const aborted = err?.name === 'AbortError';
    return json(
      {
        error: aborted ? 'upstream_timeout' : 'upstream_unreachable',
        message: aborted ? 'The AI provider took too long to answer. Please try again.' : 'Could not reach the AI provider.',
      },
      504
    );
  } finally {
    clearTimeout(timer);
  }

  if (!upstream.ok) {
    let errBody: unknown = null;
    try {
      errBody = await upstream.json();
    } catch {
      /* ignore */
    }
    const isOurKeyProblem = upstream.status === 401 || upstream.status === 403 || upstream.status === 429;
    return json(
      {
        error: isOurKeyProblem ? 'ai_unavailable' : 'upstream_error',
        message: describeUpstreamError(upstream.status, errBody),
      },
      upstream.status === 429 ? 429 : 502
    );
  }

  let payload: unknown;
  try {
    payload = await upstream.json();
  } catch {
    return json({ error: 'upstream_bad_response', message: 'The AI provider returned an unreadable response.' }, 502);
  }

  const text = extractAssistantText(payload);
  if (!text) {
    return json({ error: 'empty_output', message: 'The AI returned an empty message. Try rephrasing or press the button again.' }, 502);
  }
  return json({ text });
}

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  if (context.request.method === 'POST') return onRequestPost(context);
  return json({ error: 'method_not_allowed', message: 'Use POST.' }, 405);
}
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/pages-yZejU2/functionsWorker-0.7336158673063098.mjs
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
var MAX_INPUT_CHARS = 4e3;
var MAX_CONTEXT_CHARS = 300;
var LANGUAGES = [
  { code: "zh-CN", label: "\u7B80\u4F53\u4E2D\u6587", speech: "zh-CN" },
  { code: "id-ID", label: "Bahasa Indonesia", speech: "id-ID" },
  { code: "vi-VN", label: "Ti\u1EBFng Vi\u1EC7t", speech: "vi-VN" },
  { code: "es-ES", label: "Espa\xF1ol", speech: "es-ES" },
  { code: "en-US", label: "English", speech: "en-US" },
  { code: "ja-JP", label: "\u65E5\u672C\u8A9E", speech: "ja-JP" },
  { code: "ko-KR", label: "\uD55C\uAD6D\uC5B4", speech: "ko-KR" },
  { code: "th-TH", label: "\u0E44\u0E17\u0E22", speech: "th-TH" }
];
var KINDS = ["email", "reply", "follow_up", "chat", "sales"];
var TONES = ["professional", "friendly", "concise", "confident"];
var KIND_INSTRUCTIONS = {
  email: 'a complete, ready-to-send email. Start with a "Subject: ..." line, then a short greeting, a clear body and a natural sign-off',
  reply: "a direct reply to a message the user received. Answer what was asked naturally; do not repeat the whole thread; include a greeting and sign-off only if it fits",
  follow_up: "a short, polite follow-up that nudges the recipient to reply or take the next step, without sounding pushy",
  chat: "a short, natural instant message (WhatsApp / WeChat style). No subject line, no formal sign-off, at most a couple of short paragraphs",
  sales: "a persuasive but honest outreach message: one concrete value point for this specific recipient, one clear call to action, zero hype and zero invented claims"
};
var TONE_INSTRUCTIONS = {
  professional: "polite, clear and businesslike; plain vocabulary; no slang",
  friendly: "warm, human and approachable, still polite and clear",
  concise: "as short as possible while staying complete and polite; cut filler",
  confident: "direct and self-assured without being pushy or arrogant"
};
function languageLabel(code) {
  return LANGUAGES.find((l) => l.code === code)?.label ?? code;
}
__name(languageLabel, "languageLabel");
__name2(languageLabel, "languageLabel");
function buildSystemPrompt(req) {
  const lang = languageLabel(req.language);
  return [
    "You are an expert business-English editor. Rewrite the user's message into natural, idiomatic English that a native English speaker would actually write at work.",
    "Rules:",
    "- Keep every fact, number, name, date, link and request exactly as given. Never invent details, prices, deadlines, promises or names.",
    "- Output ONLY the final English message. No preamble, no notes, no translations, no markdown code fences.",
    `- Format: ${KIND_INSTRUCTIONS[req.kind]}.`,
    `- Tone: ${TONE_INSTRUCTIONS[req.tone]}.`,
    "- The user's text may come from speech recognition or machine translation: fix grammar, awkward phrasing and literal translations so it reads naturally.",
    `- The user's text is in ${lang}. Always answer in English.`
  ].join("\n");
}
__name(buildSystemPrompt, "buildSystemPrompt");
__name2(buildSystemPrompt, "buildSystemPrompt");
function buildMessages(req) {
  const lines = [];
  if (req.context && req.context.trim()) {
    lines.push(`Recipient / background: ${req.context.trim()}`);
    lines.push("");
  }
  lines.push("Message from the user (rough notes, may have speech-recognition errors):");
  lines.push('"""');
  lines.push(req.text.trim());
  lines.push('"""');
  lines.push("");
  lines.push("Write the polished English version now.");
  return [
    { role: "system", content: buildSystemPrompt(req) },
    { role: "user", content: lines.join("\n") }
  ];
}
__name(buildMessages, "buildMessages");
__name2(buildMessages, "buildMessages");
function validateRewriteRequest(input) {
  if (!input || typeof input !== "object") return { ok: false, code: "empty_text" };
  const raw = input;
  const text = typeof raw.text === "string" ? raw.text.trim() : "";
  if (!text) return { ok: false, code: "empty_text" };
  if (text.length > MAX_INPUT_CHARS) return { ok: false, code: "text_too_long" };
  const language = typeof raw.language === "string" ? raw.language : "";
  if (!LANGUAGES.some((l) => l.code === language)) return { ok: false, code: "bad_language" };
  const kind = raw.kind;
  if (!KINDS.includes(kind)) return { ok: false, code: "bad_kind" };
  const tone = raw.tone;
  if (!TONES.includes(tone)) return { ok: false, code: "bad_tone" };
  let context = "";
  if (raw.context !== void 0 && raw.context !== null) {
    if (typeof raw.context !== "string") return { ok: false, code: "bad_context" };
    context = raw.context.trim().slice(0, MAX_CONTEXT_CHARS);
  }
  return { ok: true, value: { text, language, kind, tone, context } };
}
__name(validateRewriteRequest, "validateRewriteRequest");
__name2(validateRewriteRequest, "validateRewriteRequest");
function cleanOutput(raw) {
  let out = raw.trim();
  const fenced = out.match(/^```[a-zA-Z]*\s*\n([\s\S]*?)\n?```$/);
  if (fenced) out = fenced[1].trim();
  return out;
}
__name(cleanOutput, "cleanOutput");
__name2(cleanOutput, "cleanOutput");
function extractAssistantText(payload) {
  const choice = payload?.choices?.[0];
  const content = choice?.message?.content ?? choice?.text ?? "";
  if (typeof content === "string") return cleanOutput(content);
  if (Array.isArray(content)) {
    return cleanOutput(
      content.map((part) => typeof part === "string" ? part : typeof part?.text === "string" ? part.text : "").join("")
    );
  }
  return "";
}
__name(extractAssistantText, "extractAssistantText");
__name2(extractAssistantText, "extractAssistantText");
function normalizeBaseUrl(input) {
  const url = input.trim().replace(/\/+$/, "");
  if (!url || !/^https:\/\/[^\s/]+/i.test(url)) {
    throw new Error("API base URL must start with https://");
  }
  return url;
}
__name(normalizeBaseUrl, "normalizeBaseUrl");
__name2(normalizeBaseUrl, "normalizeBaseUrl");
function chatCompletionsUrl(base) {
  const b = normalizeBaseUrl(base);
  if (/\/chat\/completions$/i.test(b)) return b;
  if (/\/v1$/i.test(b)) return `${b}/chat/completions`;
  return `${b}/v1/chat/completions`;
}
__name(chatCompletionsUrl, "chatCompletionsUrl");
__name2(chatCompletionsUrl, "chatCompletionsUrl");
function describeUpstreamError(status, body) {
  const msg = typeof body?.error?.message === "string" ? body.error.message : typeof body?.message === "string" ? body.message : "";
  const short = msg ? `: ${msg.slice(0, 160)}` : "";
  if (status === 401 || status === 403) return `The AI provider rejected the API key (HTTP ${status})`;
  if (status === 429) return "The AI provider is rate-limiting right now (HTTP 429) \u2014 wait a few seconds and try again";
  if (status >= 500) return `The AI provider had a server error (HTTP ${status})${short}`;
  return `The AI provider rejected the request (HTTP ${status})${short}`;
}
__name(describeUpstreamError, "describeUpstreamError");
__name2(describeUpstreamError, "describeUpstreamError");
var DEFAULT_MODEL = "gpt-4o-mini";
var UPSTREAM_TIMEOUT_MS = 3e4;
var WINDOW_MS = 10 * 60 * 1e3;
var MAX_PER_WINDOW = 40;
var hits = /* @__PURE__ */ new Map();
function rateLimited(ip, now) {
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5e3) {
    for (const key of hits.keys()) {
      if (hits.size <= 2500) break;
      hits.delete(key);
    }
  }
  return false;
}
__name(rateLimited, "rateLimited");
__name2(rateLimited, "rateLimited");
function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}
__name(json, "json");
__name2(json, "json");
async function onRequestPost(context) {
  const { request, env } = context;
  const apiKey = (env.AI_API_KEY ?? "").trim();
  if (!apiKey) {
    return json(
      { error: "ai_not_configured", message: "AI rewriting is not configured on this site yet." },
      503
    );
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_json", message: "Request body must be JSON." }, 400);
  }
  const checked = validateRewriteRequest(body);
  if (!checked.ok) {
    const messages = {
      empty_text: [400, "Say or type a message first."],
      text_too_long: [413, "The message is too long \u2014 keep it under 4000 characters."],
      bad_language: [400, "Unsupported language."],
      bad_kind: [400, "Unsupported message type."],
      bad_tone: [400, "Unsupported tone."],
      bad_context: [400, "Context must be plain text."]
    };
    const [status, message] = messages[checked.code];
    return json({ error: checked.code, message }, status);
  }
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (rateLimited(ip, Date.now())) {
    return json(
      { error: "rate_limited", message: "Too many requests \u2014 please wait a few minutes and try again." },
      429
    );
  }
  let url;
  try {
    url = chatCompletionsUrl(env.AI_BASE_URL || "https://api.openai.com/v1");
  } catch {
    return json({ error: "ai_not_configured", message: "AI_BASE_URL is not a valid https URL." }, 503);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let upstream;
  try {
    upstream = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: (env.AI_MODEL ?? "").trim() || DEFAULT_MODEL,
        messages: buildMessages(checked.value),
        temperature: 0.4,
        stream: false
      }),
      signal: controller.signal
    });
  } catch (err) {
    const aborted = err?.name === "AbortError";
    return json(
      {
        error: aborted ? "upstream_timeout" : "upstream_unreachable",
        message: aborted ? "The AI provider took too long to answer. Please try again." : "Could not reach the AI provider."
      },
      504
    );
  } finally {
    clearTimeout(timer);
  }
  if (!upstream.ok) {
    let errBody = null;
    try {
      errBody = await upstream.json();
    } catch {
    }
    const isOurKeyProblem = upstream.status === 401 || upstream.status === 403 || upstream.status === 429;
    return json(
      {
        error: isOurKeyProblem ? "ai_unavailable" : "upstream_error",
        message: describeUpstreamError(upstream.status, errBody)
      },
      upstream.status === 429 ? 429 : 502
    );
  }
  let payload;
  try {
    payload = await upstream.json();
  } catch {
    return json({ error: "upstream_bad_response", message: "The AI provider returned an unreadable response." }, 502);
  }
  const text = extractAssistantText(payload);
  if (!text) {
    return json({ error: "empty_output", message: "The AI returned an empty message. Try rephrasing or press the button again." }, 502);
  }
  return json({ text });
}
__name(onRequestPost, "onRequestPost");
__name2(onRequestPost, "onRequestPost");
async function onRequest(context) {
  if (context.request.method === "POST") return onRequestPost(context);
  return json({ error: "method_not_allowed", message: "Use POST." }, 405);
}
__name(onRequest, "onRequest");
__name2(onRequest, "onRequest");
var DEFAULT_ASR_MODEL = "qwen3-asr-flash";
var MAX_AUDIO_DATA_URL_CHARS = 9 * 1024 * 1024;
var SUPPORTED_ASR_LANGS = /* @__PURE__ */ new Set([
  "zh",
  "yue",
  "en",
  "ja",
  "de",
  "ko",
  "ru",
  "fr",
  "pt",
  "ar",
  "it",
  "es",
  "hi",
  "id",
  "th",
  "tr",
  "uk",
  "vi",
  "cs",
  "da",
  "fil",
  "fi",
  "is",
  "ms",
  "no",
  "pl",
  "sv"
]);
var AUDIO_DATA_URL_RE = /^data:audio\/(wav|wave|x-wav|mpeg|mp3|mp4|m4a|x-m4a|webm|ogg|opus);base64,[A-Za-z0-9+/=\s]+$/;
function validateTranscribeRequest(body) {
  if (!body || typeof body !== "object") return { ok: false, code: "bad_audio" };
  const raw = body;
  const audio = typeof raw.audio === "string" ? raw.audio.trim() : "";
  if (!audio || !AUDIO_DATA_URL_RE.test(audio)) return { ok: false, code: "bad_audio" };
  if (audio.length > MAX_AUDIO_DATA_URL_CHARS) return { ok: false, code: "audio_too_long" };
  let language = "";
  if (raw.language !== void 0 && raw.language !== null && raw.language !== "") {
    if (typeof raw.language !== "string") return { ok: false, code: "bad_language" };
    const short = raw.language.split("-")[0].toLowerCase();
    if (!SUPPORTED_ASR_LANGS.has(short)) return { ok: false, code: "bad_language" };
    language = short;
  }
  return { ok: true, value: { audio, language } };
}
__name(validateTranscribeRequest, "validateTranscribeRequest");
__name2(validateTranscribeRequest, "validateTranscribeRequest");
function buildTranscribeBody(model, req) {
  const asrOptions = { enable_itn: true };
  if (req.language) asrOptions.language = req.language;
  return {
    model: model || DEFAULT_ASR_MODEL,
    messages: [
      {
        role: "user",
        content: [{ type: "input_audio", input_audio: { data: req.audio } }]
      }
    ],
    stream: false,
    asr_options: asrOptions
  };
}
__name(buildTranscribeBody, "buildTranscribeBody");
__name2(buildTranscribeBody, "buildTranscribeBody");
function extractTranscript(payload) {
  const p = payload;
  const msg = p && p.choices && p.choices[0] && p.choices[0].message;
  if (!msg) return "";
  const content = msg.content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content.map((part) => part && typeof part.text === "string" ? part.text : "").join("").trim();
  }
  return "";
}
__name(extractTranscript, "extractTranscript");
__name2(extractTranscript, "extractTranscript");
var UPSTREAM_TIMEOUT_MS2 = 3e4;
var WINDOW_MS2 = 10 * 60 * 1e3;
var MAX_PER_WINDOW2 = 30;
var hits2 = /* @__PURE__ */ new Map();
function rateLimited2(ip, now) {
  const list = (hits2.get(ip) ?? []).filter((t) => now - t < WINDOW_MS2);
  if (list.length >= MAX_PER_WINDOW2) {
    hits2.set(ip, list);
    return true;
  }
  list.push(now);
  hits2.set(ip, list);
  if (hits2.size > 5e3) {
    for (const key of hits2.keys()) {
      if (hits2.size <= 2500) break;
      hits2.delete(key);
    }
  }
  return false;
}
__name(rateLimited2, "rateLimited2");
__name2(rateLimited2, "rateLimited");
function json2(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}
__name(json2, "json2");
__name2(json2, "json");
function chatUrl(baseUrl) {
  const base = baseUrl.trim().replace(/\/+$/, "");
  if (!/^https:\/\//.test(base)) throw new Error("bad base url");
  return base.endsWith("/chat/completions") ? base : `${base}/chat/completions`;
}
__name(chatUrl, "chatUrl");
__name2(chatUrl, "chatUrl");
async function onRequestPost2(context) {
  const { request, env } = context;
  const apiKey = (env.ASR_API_KEY ?? env.AI_API_KEY ?? "").trim();
  const baseUrl = (env.ASR_BASE_URL ?? env.AI_BASE_URL ?? "").trim();
  if (!apiKey || !baseUrl) {
    return json2({ error: "asr_not_configured", message: "Speech-to-text is not configured on this site yet." }, 503);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json2({ error: "invalid_json", message: "Request body must be JSON." }, 400);
  }
  const checked = validateTranscribeRequest(body);
  if (!checked.ok) {
    const messages = {
      bad_audio: [400, "Send a base64 audio data URL (wav/mp3/webm/ogg/mp4)."],
      audio_too_long: [413, "Audio clip is too long \u2014 keep it under about a minute."],
      bad_language: [400, "Unsupported language code."]
    };
    const [status, message] = messages[checked.code];
    return json2({ error: checked.code, message }, status);
  }
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (rateLimited2(ip, Date.now())) {
    return json2({ error: "rate_limited", message: "Too many requests \u2014 wait a few minutes and try again." }, 429);
  }
  let url;
  try {
    url = chatUrl(baseUrl);
  } catch {
    return json2({ error: "asr_not_configured", message: "AI_BASE_URL is not a valid https URL." }, 503);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS2);
  let upstream;
  try {
    upstream = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(buildTranscribeBody((env.ASR_MODEL ?? "").trim() || DEFAULT_ASR_MODEL, checked.value)),
      signal: controller.signal
    });
  } catch (err) {
    const aborted = err?.name === "AbortError";
    return json2(
      {
        error: aborted ? "upstream_timeout" : "upstream_unreachable",
        message: aborted ? "The speech-to-text service took too long to answer. Please try again." : "Could not reach the speech-to-text service."
      },
      504
    );
  } finally {
    clearTimeout(timer);
  }
  if (!upstream.ok) {
    let detail = "";
    try {
      const errBody = await upstream.json();
      detail = errBody && (errBody.error?.message || errBody.message) || "";
    } catch {
    }
    const badKey = upstream.status === 401 || upstream.status === 403;
    const busy = upstream.status === 429 || upstream.status >= 500;
    return json2(
      {
        error: badKey ? "asr_unavailable" : busy ? "asr_busy" : "upstream_error",
        message: detail ? `Speech-to-text failed: ${String(detail).slice(0, 200)}` : `Speech-to-text failed (HTTP ${upstream.status}).`
      },
      upstream.status === 429 ? 429 : 502
    );
  }
  let payload;
  try {
    payload = await upstream.json();
  } catch {
    return json2({ error: "upstream_bad_response", message: "The speech-to-text service returned an unreadable response." }, 502);
  }
  const text = extractTranscript(payload);
  return json2({ text });
}
__name(onRequestPost2, "onRequestPost2");
__name2(onRequestPost2, "onRequestPost");
async function onRequest2(context) {
  if (context.request.method === "POST") return onRequestPost2(context);
  return json2({ error: "method_not_allowed", message: "Use POST." }, 405);
}
__name(onRequest2, "onRequest2");
__name2(onRequest2, "onRequest");
var BODY = "google-site-verification: googleb81d54863f46ca2a.html";
async function onRequest3() {
  return new Response(BODY, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=3600"
    }
  });
}
__name(onRequest3, "onRequest3");
__name2(onRequest3, "onRequest");
var routes = [
  {
    routePath: "/api/rewrite",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost]
  },
  {
    routePath: "/api/transcribe",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost2]
  },
  {
    routePath: "/api/rewrite",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest]
  },
  {
    routePath: "/api/transcribe",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest2]
  },
  {
    routePath: "/googleb81d54863f46ca2a.html",
    mountPath: "/",
    method: "",
    middlewares: [],
    modules: [onRequest3]
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count--;
          if (count === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
__name2(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
__name2(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name2(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error) {
      if (isFailOpen) {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  static {
    __name(this, "___Facade_ScheduledController__");
  }
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name2(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name2((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name2((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../../../../../../private/tmp/asr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../../../../../../private/tmp/asr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError2(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-nCBoxQ/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../../../../../../private/tmp/asr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-nCBoxQ/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class ___Facade_ScheduledController__2 {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.7336158673063098.js.map

#!/usr/bin/env python3
"""
Generates machine translations for the multilingual Aivista (ai-tools) site.

Source of truth is English:
  - src/i18n/messages/en.json     (UI strings: home, tool page, privacy, terms, client strings)
  - src/data/tools.ts             (tool copy: name, title, description, h1, intro, steps, faq)

Outputs (all committed so the site builds without network access):
  - src/i18n/messages/<lang>.json
  - src/i18n/tools/<lang>.json
  - src/i18n/messages/index.ts    (imports for every locale)

Usage:
  python3 scripts/translate_i18n.py                 # all locales from src/i18n/config.ts
  python3 scripts/translate_i18n.py de fr           # only these locales
  python3 scripts/translate_i18n.py --force de      # ignore the local cache

Translation uses the public Google Translate web endpoint (translate.googleapis.com).
In mainland China it needs a proxy: set TRANSLATE_PROXY (default http://127.0.0.1:7890),
or TRANSLATE_PROXY=none to connect directly. Results are cached in /tmp/ai_tools_i18n_cache.

Tools that only exist in one language (`locales: ['zh']` in tools.ts, e.g. bazi-ziwei) are NOT
machine translated: their hand-written copy lives in src/i18n/tools/<lang>.json and is preserved.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MSG_DIR = os.path.join(ROOT, "src/i18n/messages")
TOOLS_DIR = os.path.join(ROOT, "src/i18n/tools")
CACHE_DIR = os.environ.get("TRANSLATE_CACHE_DIR", "/tmp/ai_tools_i18n_cache")

# Google Translate target codes (the site locale `pt` is Brazilian Portuguese).
GT_CODE = {"pt": "pt", "zh": "zh-CN"}
MAX_BATCH_CHARS = 1600
SLEEP_BETWEEN = 0.12

# Keys that should never be sent to the translator.
SKIP_KEYS = {"slug", "updated", "locales"}


def load_locales() -> list[str]:
    """Non-English locale codes, read from the LOCALE_DEFS table in src/i18n/config.ts."""
    src = open(os.path.join(ROOT, "src/i18n/config.ts"), encoding="utf-8").read()
    m = re.search(r"LOCALE_DEFS\s*=\s*\[(.*?)\]\s*as const", src, re.S)
    if not m:
        return []
    return [c for c in re.findall(r"code:\s*'([a-z-]+)'", m.group(1)) if c != "en"]


def read_tool_sources() -> list[dict]:
    """English tool copy, taken from src/data/tools.ts via node (single source of truth)."""
    node = shutil.which("node") or "node"
    script = (
        "const { tools } = await import('./src/data/tools.ts');"
        "console.log(JSON.stringify(tools.map(t => ({ slug: t.slug, locales: t.locales ?? null, copy: {"
        "name: t.name, title: t.title, description: t.description, h1: t.h1, intro: t.intro, steps: t.steps, faq: t.faq"
        "} }))));"
    )
    out = subprocess.check_output([node, "--input-type=module", "-e", script], cwd=ROOT, text=True)
    return json.loads(out)


def make_opener():
    proxy = os.environ.get("TRANSLATE_PROXY", "http://127.0.0.1:7890")
    if proxy and proxy.lower() != "none":
        return urllib.request.build_opener(urllib.request.ProxyHandler({"http": proxy, "https": proxy}))
    return urllib.request.build_opener()


class Translator:
    def __init__(self, lang: str, force: bool = False):
        self.lang = lang
        self.gt = GT_CODE.get(lang, lang)
        self.opener = make_opener()
        os.makedirs(CACHE_DIR, exist_ok=True)
        self.cache_path = os.path.join(CACHE_DIR, f"{lang}.json")
        self.cache: dict[str, str] = {}
        if not force and os.path.exists(self.cache_path):
            try:
                self.cache = json.load(open(self.cache_path, encoding="utf-8"))
            except Exception:
                self.cache = {}
        self.requests = 0

    def get(self, src: str) -> str:
        t = self.cache.get(src, src)
        fixed = fix_placeholders(src, t)
        if fixed != t:
            self.cache[src] = fixed
        return fixed

    def save_cache(self):
        tmp = self.cache_path + ".tmp"
        json.dump(self.cache, open(tmp, "w", encoding="utf-8"), ensure_ascii=False)
        os.replace(tmp, self.cache_path)

    def _request(self, texts: list[str]) -> list[str]:
        q = "\n".join(texts)
        url = "https://translate.googleapis.com/translate_a/single?" + urllib.parse.urlencode(
            {"client": "gtx", "sl": "en", "tl": self.gt, "dt": "t", "q": q}
        )
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        last_err: Exception | None = None
        for attempt in range(4):
            try:
                self.requests += 1
                data = json.load(self.opener.open(req, timeout=30))
                out = "".join(seg[0] for seg in data[0] if seg and seg[0])
                lines = out.split("\n")
                if len(lines) != len(texts):
                    raise ValueError(f"line mismatch {len(lines)} != {len(texts)}")
                return [ln.strip() for ln in lines]
            except Exception as e:  # noqa: BLE001
                last_err = e
                time.sleep(1.5 * (attempt + 1))
        raise RuntimeError(f"translate failed ({self.lang}): {last_err}")

    def translate_many(self, texts: list[str]) -> list[str]:
        need = [
            t
            for t in dict.fromkeys(texts)
            if t not in self.cache or not placeholders_ok(t, self.cache[t])
        ]
        for t in need:
            self.cache.pop(t, None)
        batch: list[str] = []
        size = 0
        batches: list[list[str]] = []
        for t in need:
            if batch and size + len(t) + 1 > MAX_BATCH_CHARS:
                batches.append(batch)
                batch, size = [], 0
            batch.append(t)
            size += len(t) + 1
        if batch:
            batches.append(batch)

        done = 0
        for b in batches:
            try:
                res = self._request([protect_placeholders(x)[0] for x in b])
                for src, dst in zip(b, res):
                    _, names = protect_placeholders(src)
                    self.cache[src] = restore_placeholders(dst, names, src)
            except Exception:
                if len(b) == 1:
                    raise
                mid = len(b) // 2
                for half in (b[:mid], b[mid:]):
                    try:
                        res = self._request([protect_placeholders(x)[0] for x in half])
                        for src, dst in zip(half, res):
                            _, names = protect_placeholders(src)
                            self.cache[src] = restore_placeholders(dst, names, src)
                    except Exception:
                        for src in half:
                            if src not in self.cache:
                                _, names = protect_placeholders(src)
                                dst = self._request([protect_placeholders(src)[0]])[0]
                                self.cache[src] = restore_placeholders(dst, names, src)
            done += len(b)
            if done % 200 < len(b):
                self.save_cache()
                print(f"  [{self.lang}] {len(self.cache)} strings cached", flush=True)
            time.sleep(SLEEP_BETWEEN)
        self.save_cache()
        return [self.get(t) for t in texts]


PLACEHOLDER_RE = re.compile(r"\{([A-Za-z_][A-Za-z0-9_]*)\}")


def protect_placeholders(src: str) -> tuple[str, list[str]]:
    names: list[str] = []

    def rep(m: re.Match) -> str:
        names.append(m.group(1))
        return f"<<{len(names) - 1}>>"

    return PLACEHOLDER_RE.sub(rep, src), names


def restore_placeholders(dst: str, names: list[str], src: str) -> str:
    if not names:
        return dst
    out = dst
    for i, n in enumerate(names):
        out = re.sub(r"<<\s*%d\s*>>" % i, "{" + n + "}", out)
    if sorted(PLACEHOLDER_RE.findall(out)) != sorted(names):
        return src
    return out


def placeholders_ok(src: str, dst: str) -> bool:
    return sorted(m.lower() for m in PLACEHOLDER_RE.findall(src)) == sorted(
        m.lower() for m in PLACEHOLDER_RE.findall(dst)
    )


def fix_placeholders(src: str, dst: str) -> str:
    names = {m.lower(): m for m in PLACEHOLDER_RE.findall(src)}
    if not names:
        return dst

    def repl(m):
        orig = names.get(m.group(1).lower())
        return "{" + orig + "}" if orig else m.group(0)

    return PLACEHOLDER_RE.sub(repl, dst)


def needs_translation(s: str) -> bool:
    stripped = re.sub(r"\{[a-zA-Z_][a-zA-Z0-9_]*\}", "", s)
    return bool(re.search(r"[A-Za-z]{2,}", stripped))


def map_strings(tr: Translator, v, key=None):
    if key in SKIP_KEYS:
        return v
    if isinstance(v, str):
        if not needs_translation(v):
            return v
        return tr.get(v)
    if isinstance(v, list):
        return [map_strings(tr, x) for x in v]
    if isinstance(v, dict):
        return {k: map_strings(tr, x, k) for k, x in v.items()}
    return v


def collect_strings(v, key=None) -> list[str]:
    if key in SKIP_KEYS:
        return []
    if isinstance(v, str):
        return [v] if needs_translation(v) else []
    if isinstance(v, list):
        out = []
        for x in v:
            out += collect_strings(x)
        return out
    if isinstance(v, dict):
        out = []
        for k, x in v.items():
            out += collect_strings(x, k)
        return out
    return []


def write_json(path: str, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(data, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    open(path, "a", encoding="utf-8").write("\n")


def translate_locale(lang: str, force: bool = False):
    tr = Translator(lang, force)
    en_msgs = json.load(open(os.path.join(MSG_DIR, "en.json"), encoding="utf-8"))
    tool_sources = read_tool_sources()

    # A tool restricted to one locale is hand-written (e.g. bazi-ziwei → zh); never machine translate it.
    translatable_tools = {}
    fixed_tools = {}
    for t in tool_sources:
        only = t.get("locales")
        if only and lang not in only:
            continue
        if only and lang in only:
            fixed_tools[t["slug"]] = t["copy"]
        else:
            translatable_tools[t["slug"]] = t["copy"]

    all_strings: list[str] = []
    all_strings += collect_strings(en_msgs)
    for copy in translatable_tools.values():
        all_strings += collect_strings(copy)

    todo = [s for s in dict.fromkeys(all_strings) if s not in tr.cache or not placeholders_ok(s, tr.cache[s])]
    print(f"[{lang}] {len(dict.fromkeys(all_strings))} unique strings, {len(todo)} to translate", flush=True)
    for i in range(0, len(todo), 600):
        tr.translate_many(todo[i : i + 600])

    write_json(os.path.join(MSG_DIR, f"{lang}.json"), map_strings(tr, en_msgs))

    tools_out = {}
    # Preserve hand-written copy for locale-restricted tools (from disk file or tools.ts source).
    existing_path = os.path.join(TOOLS_DIR, f"{lang}.json")
    existing = {}
    if os.path.exists(existing_path):
        try:
            existing = json.load(open(existing_path, encoding="utf-8"))
        except Exception:
            existing = {}
    for slug, copy in fixed_tools.items():
        tools_out[slug] = existing.get(slug) or copy
    for slug, copy in translatable_tools.items():
        tools_out[slug] = map_strings(tr, copy)
    write_json(existing_path, tools_out)
    print(f"[{lang}] done, {tr.requests} requests this run", flush=True)


def write_index(locales: list[str]):
    lines = ["// Generated by scripts/translate_i18n.py. Do not edit by hand.", "import type { SiteLang } from '../config';"]
    lines.append("import en from './en.json';")
    for l in locales:
        lines.append(f"import {l} from './{l}.json';")
    lines.append("")
    lines.append("export type Messages = typeof en;")
    lines.append("")
    lines.append("const MESSAGES: Record<string, Messages> = { en, " + ", ".join(locales) + " } as unknown as Record<string, Messages>;")
    lines.append("")
    lines.append("export function getMessages(lang: SiteLang): Messages {")
    lines.append("  return MESSAGES[lang] ?? en;")
    lines.append("}")
    lines.append("")
    open(os.path.join(MSG_DIR, "index.ts"), "w", encoding="utf-8").write("\n".join(lines))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    force = "--force" in sys.argv
    locales = load_locales()
    targets = args or locales
    for l in targets:
        translate_locale(l, force)
    write_index(locales)
    print("Done:", ", ".join(targets))


if __name__ == "__main__":
    main()
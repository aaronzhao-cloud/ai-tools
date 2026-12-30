import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { toolBySlug } from '../src/data/tools.ts';
import { isGuideMode } from '../src/lib/tool-mode.ts';

const root = path.resolve(import.meta.dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');
const stripLangWords = (x: string) => {
  let out = x.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ');
  for (const w of ['中文', '简体', '繁體', '日本語', '한국어']) out = out.split(w).join('');
  return out;
};

test('speak-to-english: English homepage uses guide-only mode; localized pages keep legacy layout', () => {
  const tool = toolBySlug('speak-to-english')!;
  assert.equal(tool.guideOnly, true);
  assert.deepEqual(tool.guideOnlyLocales, ['en']);
  assert.equal(tool.guideLabel, 'Speak to English guide');
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'de'), false);
  assert.equal(isGuideMode(tool, 'zh'), false);
  assert.equal(tool.updated, '2026-12-30');
  assert.ok(tool.faq.length >= 8);
  assert.ok(tool.faq.some((f) => /voice uploaded/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /languages can i speak/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /message types and tones/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /free daily limit/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /own api key/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /recent rewrites/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /work offline/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /error messages/i.test(f.q)));
  assert.ok(tool.title.length >= 55 && tool.title.length <= 60, `title length ${tool.title.length}`);
  assert.ok(tool.description.length >= 140 && tool.description.length <= 160, `description length ${tool.description.length}`);
  const visibleCopy = [tool.title, tool.description, tool.h1, tool.intro, ...tool.steps, ...tool.faq.flatMap((f) => [f.q, f.a])].join(' ');
  assert.equal(/[\u4e00-\u9fff]/.test(visibleCopy), false);
  // honest privacy wording: it must say data is sent for AI rewriting, not claim nothing is uploaded
  assert.ok(tool.faq.some((f) => /speech-to-text service/i.test(f.a)));
  assert.ok(tool.faq.some((f) => /localStorage key ste\.quota\.v1/i.test(f.a)));
});

test('speak-to-english: guide page has WebPage, FAQPage, HowTo, Breadcrumb and verified sources', () => {
  const src = read('src/pages/speak-to-english/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /https:\/\/developer\.mozilla\.org\/en-US\/docs\/Web\/API\/MediaRecorder/);
  assert.match(src, /MediaDevices\/getUserMedia/);
  assert.match(src, /Web\/API\/SpeechRecognition/);
  assert.match(src, /Web\/API\/Window\/localStorage/);
  assert.match(src, /updated="December 30, 2026"/);
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `guide description length ${desc.length}`);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false);
  // the guide must not promise offline rewriting (this tool calls a server)
  assert.ok(!/works offline/i.test(src));
});

test('speak-to-english: component maps 404/405 API responses to not-configured errors', () => {
  const comp = read('src/components/tools/SpeakToEnglish.astro');
  assert.match(comp, /res\.status === 404 \|\| res\.status === 405/);
  assert.match(comp, /ToolError\('ai_not_configured'/);
  assert.match(comp, /ToolError\('asr_not_configured'/);
  // the Clear button label comes from the shared common dictionary (speak block has no clear key)
  assert.match(comp, /\{t\(locale\)\.common\.clear\}/);
  assert.match(comp, /ct\('clear'\)/);
});

test('speak-to-english: built English page has no guide blocks, FAQPage or Chinese text; guide is indexable', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/speak-to-english/index.html');
  assert.ok(!/<h[1-4][^>]*>\s*(How it works|Questions|FAQ|Frequently Asked Questions)/i.test(html));
  assert.ok(!/FAQPage/.test(html));
  assert.match(html, /href="\/speak-to-english\/guide\/"/);
  assert.match(html, /href="https:\/\/aivista\.app\/speak-to-english\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(html)), false);
  const title = html.match(/<title>(.*?)<\/title>/)![1];
  assert.ok(title.length >= 28 && title.length <= 68, `main title length ${title.length}`);

  const guide = read('dist/speak-to-english/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/speak-to-english\/guide\/"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /href="\/speak-to-english\/"/);
  assert.match(guide, /December 30, 2026/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(guide)), false);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500);

  // localized pages intentionally keep the legacy layout until the multilingual pass
  const de = read('dist/de/speak-to-english/index.html');
  assert.match(de, /"@type":"FAQPage"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/speak-to-english/guide/'));
});

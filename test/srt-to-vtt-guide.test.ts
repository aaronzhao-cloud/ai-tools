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

test('srt-to-vtt: English homepage uses guide-only mode; localized pages keep legacy layout', () => {
  const tool = toolBySlug('srt-to-vtt')!;
  assert.equal(tool.guideOnly, true);
  assert.deepEqual(tool.guideOnlyLocales, ['en']);
  assert.equal(tool.guideLabel, 'SRT to VTT guide');
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'de'), false);
  assert.equal(isGuideMode(tool, 'zh'), false);
  assert.equal(tool.updated, '2026-12-30');
  assert.ok(tool.faq.length >= 9);
  const faqTopics = [
    /difference between srt and webvtt/i,
    /uploaded.*work offline/i,
    /keep the timing/i,
    /files can i open/i,
    /malformed cues/i,
    /shift subtitle timing/i,
    /original file/i,
    /plain text/i,
    /batch mode/i,
    /notes and error messages/i,
  ];
  for (const re of faqTopics) assert.ok(tool.faq.some((f) => re.test(f.q)), `missing FAQ ${re}`);
  assert.ok(tool.title.length >= 55 && tool.title.length <= 60, `title length ${tool.title.length}`);
  assert.ok(tool.description.length >= 140 && tool.description.length <= 160, `description length ${tool.description.length}`);
  const visibleCopy = [tool.title, tool.description, tool.h1, tool.intro, ...tool.steps, ...tool.faq.flatMap((f) => [f.q, f.a])].join(' ');
  assert.equal(/[\u4e00-\u9fff]/.test(visibleCopy), false);
  // honest, specific claims that match what the component actually does
  assert.ok(tool.faq.some((f) => /No upload\./.test(f.a)));
  assert.ok(tool.faq.some((f) => /2 MB/.test(f.a)));
  assert.ok(tool.faq.some((f) => /00:00:00\.000/.test(f.a)));
  assert.ok(tool.faq.some((f) => /<v>, <c>/.test(f.a)));
});

test('srt-to-vtt: guide page has WebPage, FAQPage, HowTo, Breadcrumb and verified sources', () => {
  const src = read('src/pages/srt-to-vtt/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /https:\/\/www\.w3\.org\/TR\/webvtt1\//);
  assert.match(src, /developer\.mozilla\.org\/en-US\/docs\/Web\/API\/WebVTT_API/);
  assert.match(src, /developer\.mozilla\.org\/en-US\/docs\/Web\/HTML\/Element\/track/);
  assert.match(src, /developer\.mozilla\.org\/en-US\/docs\/Web\/API\/File/);
  assert.match(src, /developer\.mozilla\.org\/en-US\/docs\/Web\/API\/URL\/createObjectURL_static/);
  assert.match(src, /updated="December 30, 2026"/);
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `guide description length ${desc.length}`);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false);
  // worked examples must match the real converter output (checked against the tool on 2026-12-30)
  assert.match(src, /00:00:01\.000 --> 00:00:04\.500/);
  assert.match(src, /2 cues, 7s duration, 106 bytes/);
  assert.match(src, /3 style tags were removed because WebVTT does not use them/);
  assert.match(src, /cue starts 0\.5s before the previous cue ends/);
  assert.match(src, /cue ends at or before it starts \(0:08\.000 → 0:07\.000\)/);
  assert.match(src, /Every cue ended before 00:00:00 after shifting/);
});

test('srt-to-vtt: English component shows a real result on first load with local, honest controls', () => {
  const comp = read('src/components/tools/SubtitleConvertEn.astro');
  // default sample is converted server-side so the first screen already holds a real WebVTT result
  assert.match(comp, /convertSubtitleDetailed\(initialExample\.text, 'vtt'\)/);
  assert.match(comp, /<textarea id="sct-in"[^>]*>\{initialExample\.text\}<\/textarea>/);
  assert.match(comp, /<textarea id="sct-out"[^>]*>\{initial\.output\}<\/textarea>/);
  assert.match(comp, /loadExample\('basic'\)/);
  assert.match(comp, /Runs in your browser · nothing uploaded/);
  assert.match(comp, /Shift all timestamps/);
  assert.match(comp, /2 \* 1024 \* 1024/);
  assert.match(comp, /That file is larger than 2 MB/);
  assert.match(comp, /Unsupported file type\. Choose an \.srt, \.vtt or \.txt file\./);
  assert.match(comp, /metaKey \|\| e\.ctrlKey\) && e\.key === 'Enter'/);
  assert.match(comp, /Download \.vtt/);
  assert.match(comp, /data-example=\{ex\.id\}/);
  // responsive rules for narrow screens
  assert.match(comp, /@media \(max-width: 760px\)/);
  assert.match(comp, /@media \(max-width: 560px\)/);
  assert.match(comp, /overflow-wrap: anywhere/);
  // only the English page uses the new component; localized pages keep the legacy one
  const page = read('src/components/ToolPage.astro');
  assert.match(page, /tool\.slug === 'srt-to-vtt' && locale === 'en' \? SubtitleConvertEn : registry\[tool\.slug\]/);
  assert.match(read('src/components/tools/SubtitleConvert.astro'), /id="sc-root"/);
});

test('srt-to-vtt: built English page has no guide blocks, FAQPage or Chinese; guide is indexable', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/srt-to-vtt/index.html');
  assert.ok(!/<h[1-4][^>]*>\s*(How it works|Questions|FAQ|Frequently Asked Questions)/i.test(html));
  assert.ok(!/FAQPage/.test(html));
  assert.match(html, /href="\/srt-to-vtt\/guide\/"/);
  assert.match(html, /href="https:\/\/aivista\.app\/srt-to-vtt\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /id="sct-root"/);
  // first screen already contains the converted sample in the static HTML
  assert.match(html, /WEBVTT\s+00:00:01\.000 --&gt; 00:00:04\.500\s+Hello world/);
  assert.match(html, /00:00:05\.250 --&gt; 00:00:08\.000/);
  assert.match(html, /2 cues · 106 B/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(html)), false);
  const title = html.match(/<title>(.*?)<\/title>/)![1];
  assert.ok(title.length >= 28 && title.length <= 68, `main title length ${title.length}`);

  const guide = read('dist/srt-to-vtt/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/srt-to-vtt\/guide\/"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /href="\/srt-to-vtt\/"/);
  assert.match(guide, /December 30, 2026/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(guide)), false);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500);

  // localized pages intentionally keep the legacy layout until the multilingual pass
  const de = read('dist/de/srt-to-vtt/index.html');
  assert.match(de, /"@type":"FAQPage"/);
  assert.match(de, /id="sc-root"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/srt-to-vtt/guide/'));
});

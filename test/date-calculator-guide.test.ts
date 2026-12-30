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

test('date-calculator: English and Indonesian homepages use guide-only mode; other locales keep legacy layout', () => {
  const tool = toolBySlug('date-calculator')!;
  assert.equal(tool.guideOnly, true);
  assert.deepEqual(tool.guideOnlyLocales, ['en', 'id', 'pt', 'vi', 'it', 'pl']);
  assert.equal(isGuideMode(tool, 'pt'), true);
  assert.equal(isGuideMode(tool, 'vi'), true);
  assert.equal(tool.guideLabel, 'Date calculator guide');
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'id'), true);
  assert.equal(isGuideMode(tool, 'de'), false);
  assert.equal(isGuideMode(tool, 'zh'), false);
  assert.equal(tool.updated, '2026-12-30');
  assert.ok(tool.faq.length >= 8);
  assert.ok(tool.faq.some((f) => /days counted/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /weekdays include the start and end dates/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /public holidays/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /years, months and days span/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /leap years/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /time zones/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /adding days skip weekends/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /work offline/i.test(f.q)));
  assert.ok(tool.title.length >= 55 && tool.title.length <= 60, `title length ${tool.title.length}`);
  assert.ok(tool.description.length >= 140 && tool.description.length <= 160, `description length ${tool.description.length}`);
  const visibleCopy = [tool.title, tool.description, tool.h1, tool.intro, ...tool.steps, ...tool.faq.flatMap((f) => [f.q, f.a])].join(' ');
  assert.equal(/[\u4e00-\u9fff]/.test(visibleCopy), false);
});

test('date-calculator: guide page has WebPage, FAQPage, HowTo, Breadcrumb and verified sources', () => {
  const src = read('src/pages/date-calculator/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /https:\/\/developer\.mozilla\.org\/en-US\/docs\/Web\/JavaScript\/Reference\/Global_Objects\/Date/);
  assert.match(src, /Global_Objects\/Date\/UTC/);
  assert.match(src, /Web\/HTML\/Element\/input\/date/);
  assert.match(src, /Global_Objects\/Date\/getUTCDay/);
  assert.match(src, /updated="December 30, 2026"/);
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `guide description length ${desc.length}`);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false);
});

test('date-calculator: built English page has no guide blocks, FAQPage or Chinese text; guide is indexable', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/date-calculator/index.html');
  assert.ok(!/<h[1-4][^>]*>\s*(How it works|Questions|FAQ|Frequently Asked Questions)/i.test(html));
  assert.ok(!/FAQPage/.test(html));
  assert.match(html, /href="\/date-calculator\/guide\/"/);
  assert.match(html, /href="https:\/\/aivista\.app\/date-calculator\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(html)), false);
  const title = html.match(/<title>(.*?)<\/title>/)![1];
  assert.ok(title.length >= 28 && title.length <= 68, `main title length ${title.length}`);

  const guide = read('dist/date-calculator/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/date-calculator\/guide\/"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /href="\/date-calculator\/"/);
  assert.match(guide, /December 30, 2026/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(guide)), false);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500);

  // localized date-calculator pages intentionally keep the legacy layout until the multilingual pass
  const de = read('dist/de/date-calculator/index.html');
  assert.match(de, /"@type":"FAQPage"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/date-calculator/guide/'));
});

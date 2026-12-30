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

test('jpg-to-pdf: English homepage uses guide-only mode; localized pages keep legacy layout', () => {
  const tool = toolBySlug('jpg-to-pdf')!;
  assert.equal(tool.guideOnly, true);
  assert.deepEqual(tool.guideOnlyLocales, ['en']);
  assert.equal(tool.guideLabel, 'JPG to PDF guide');
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'de'), false);
  assert.equal(isGuideMode(tool, 'zh'), false);
  assert.equal(tool.updated, '2026-12-30');
  assert.ok(tool.faq.length >= 6);
  assert.ok(tool.faq.some((f) => /watermark/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /mix JPG, PNG and WebP/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /image quality and page size/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /which image formats/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /A4 margins/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /work offline/i.test(f.q)));
  assert.ok(tool.title.length >= 55 && tool.title.length <= 60, `title length ${tool.title.length}`);
  assert.ok(tool.description.length >= 140 && tool.description.length <= 160, `description length ${tool.description.length}`);
  const visibleCopy = [tool.title, tool.description, tool.h1, tool.intro, ...tool.steps, ...tool.faq.flatMap((f) => [f.q, f.a])].join(' ');
  assert.equal(/[\u4e00-\u9fff]/.test(visibleCopy), false);
});

test('jpg-to-pdf: guide page has WebPage, FAQPage, HowTo, Breadcrumb and verified sources', () => {
  const src = read('src/pages/jpg-to-pdf/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /https:\/\/github\.com\/Hopding\/pdf-lib/);
  assert.match(src, /https:\/\/developer\.mozilla\.org\/en-US\/docs\/Web\/API\/File_API/);
  assert.match(src, /https:\/\/developer\.mozilla\.org\/en-US\/docs\/Web\/API\/Window\/createImageBitmap/);
  assert.match(src, /https:\/\/developer\.mozilla\.org\/en-US\/docs\/Web\/API\/Blob/);
  assert.match(src, /updated="December 30, 2026"/);
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `guide description length ${desc.length}`);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false);
});

test('jpg-to-pdf: built English page has no guide blocks, FAQPage or Chinese text; guide is indexable', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/jpg-to-pdf/index.html');
  assert.ok(!/<h[1-4][^>]*>\s*(How it works|Questions|FAQ|Frequently Asked Questions)/i.test(html));
  assert.ok(!/FAQPage/.test(html));
  assert.match(html, /href="\/jpg-to-pdf\/guide\/"/);
  assert.match(html, /href="https:\/\/aivista\.app\/jpg-to-pdf\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(html)), false);
  const title = html.match(/<title>(.*?)<\/title>/)![1];
  assert.ok(title.length >= 28 && title.length <= 68, `main title length ${title.length}`);

  const guide = read('dist/jpg-to-pdf/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/jpg-to-pdf\/guide\/"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /href="\/jpg-to-pdf\/"/);
  assert.match(guide, /December 30, 2026/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(guide)), false);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500);

  // localized jpg-to-pdf pages intentionally keep the legacy layout until the multilingual pass
  const de = read('dist/de/jpg-to-pdf/index.html');
  assert.match(de, /"@type":"FAQPage"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/jpg-to-pdf/guide/'));
});
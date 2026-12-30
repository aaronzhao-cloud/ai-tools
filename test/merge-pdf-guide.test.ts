import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { toolBySlug } from '../src/data/tools.ts';
import { isGuideMode } from '../src/lib/tool-mode.ts';

const root = path.resolve(import.meta.dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

test('merge-pdf: English homepage uses guide-only mode; other locales keep the old layout for now', () => {
  const tool = toolBySlug('merge-pdf')!;
  assert.equal(tool.guideOnly, true);
  assert.deepEqual(tool.guideOnlyLocales, ['en']);
  assert.equal(tool.guideLabel, 'Merge PDF guide');
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'de'), false);
  assert.equal(isGuideMode(tool, 'zh'), false);
  // srt-to-vtt English page is guide-only now; its localized pages still keep the legacy layout
  assert.equal(isGuideMode(toolBySlug('srt-to-vtt')!, 'de'), false);
  // existing guide-only task tools keep working everywhere they exist
  assert.equal(isGuideMode(toolBySlug('sha-512')!, 'en'), true);

  const page = read('src/components/ToolPage.astro');
  assert.match(page, /isGuideMode\(tool, locale\)/);
  assert.match(page, /\{guideMode && \(/);
  assert.match(page, /\{!guideMode && \(/);
  assert.match(page, /href\(locale, `\/\$\{tool\.slug\}\/guide\/`\)/);

  const route = read('src/pages/[...slug].astro');
  assert.match(route, /const guideMode = tool \? isGuideMode\(tool, locale\) : false/);
  assert.match(route, /guideMode \? \[\] : \[\{/);
  assert.match(route, /hideGuideLink=\{guideMode\}/);
});

test('merge-pdf: guide page is real content with FAQPage, HowTo, Breadcrumb and source links', () => {
  const src = read('src/pages/merge-pdf/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /https:\/\/github\.com\/Hopding\/pdf-lib/);
  assert.match(src, /developer\.mozilla\.org/);
  assert.match(src, /updated="December 30, 2026"/);
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `guide description length ${desc.length}`);
  const tool = toolBySlug('merge-pdf')!;
  assert.ok(tool.faq.length >= 6);
  assert.ok(tool.faq.some((f) => /bookmarks|signature/i.test(f.q)));
  assert.ok(tool.faq.some((f) => /password/i.test(f.q)));
  assert.equal(tool.updated, '2026-12-30');
});

test('merge-pdf: built English page has no How-it-works/FAQ blocks or FAQPage; guide is indexable', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/merge-pdf/index.html');
  assert.ok(!/<h[1-4][^>]*>\s*(How it works|Questions|FAQ|Frequently Asked Questions)/i.test(html));
  assert.ok(!/FAQPage/.test(html));
  assert.match(html, /href="\/merge-pdf\/guide\/"/);
  assert.match(html, /href="https:\/\/aivista\.app\/merge-pdf\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  const title = html.match(/<title>(.*?)<\/title>/)![1];
  assert.ok(title.length >= 28 && title.length <= 68, `main title length ${title.length}`);

  const guide = read('dist/merge-pdf/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/merge-pdf\/guide\/"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /href="\/merge-pdf\/"/);
  assert.match(guide, /December 30, 2026/);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500);

  // localized merge-pdf pages intentionally keep the legacy layout until the multilingual pass
  const de = read('dist/de/merge-pdf/index.html');
  assert.match(de, /"@type":"FAQPage"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/merge-pdf/guide/'));
});

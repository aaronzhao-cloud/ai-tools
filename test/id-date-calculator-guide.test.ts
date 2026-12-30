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

test('id date-calculator: Indonesian homepage uses guide-only mode; other locales keep legacy layout', () => {
  const tool = toolBySlug('date-calculator')!;
  assert.deepEqual(tool.guideOnlyLocales, ['en', 'id', 'pt', 'vi', 'it', 'pl']);
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'id'), true);
  assert.equal(isGuideMode(tool, 'pt'), true);
  assert.equal(isGuideMode(tool, 'vi'), true);
  assert.equal(isGuideMode(tool, 'de'), false);
  assert.equal(isGuideMode(tool, 'fr'), false);

  const id = JSON.parse(read('src/i18n/tools/id.json'))['date-calculator'];
  assert.equal(id.guideLabel, 'Panduan kalkulator tanggal');
  assert.ok(id.faq.length >= 10, `id faq ${id.faq.length}`);
  assert.ok(id.faq.some((f) => /hari kerja menghitung tanggal mulai dan tanggal akhir/i.test(f.q)));
  assert.ok(id.faq.some((f) => /hari libur nasional/i.test(f.q)));
  assert.ok(id.faq.some((f) => /tahun kabisat/i.test(f.q) || /akhir bulan/i.test(f.q)));
  assert.ok(id.faq.some((f) => /offline/i.test(f.q)));
  assert.ok(id.faq.some((f) => /tanggal akhir lebih awal/i.test(f.q)));
  // keyword copy kept for the Indonesian search queries this page already ranks for
  assert.ok(id.faq.some((f) => /kalender kalkulator online/i.test(f.q)));
  assert.ok(id.faq.some((f) => /kurangi hari online/i.test(f.q)));
  assert.ok(id.intro.includes('30 hari terakhir'));
  assert.ok(id.steps.length >= 3);
  assert.ok(id.title.length >= 55 && id.title.length <= 60, `id title length ${id.title.length}`);
  assert.ok(id.description.length >= 140 && id.description.length <= 160, `id description length ${id.description.length}`);
  const visibleCopy = [id.title, id.description, id.h1, id.intro, ...id.steps, ...id.faq.flatMap((f) => [f.q, f.a])].join(' ');
  assert.equal(/[\u4e00-\u9fff]/.test(visibleCopy), false);
  assert.equal(tool.updated, '2026-12-30');
});

test('id date-calculator: Indonesian guide page has WebPage, FAQPage, HowTo, Breadcrumb and verified sources', () => {
  const src = read('src/pages/id/date-calculator/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /inLanguage: 'id'/);
  assert.match(src, /canonical = `\$\{site\.domain\}\/id\/date-calculator\/guide\/`/);
  assert.match(src, /locale="id"/);
  assert.match(src, /homeHref="\/id\/"/);
  assert.match(src, /toolHref="\/id\/date-calculator\/"/);
  assert.match(src, /availableLocales=\{\['en', 'id', 'pt', 'vi', 'it', 'pl'\]\}/);
  assert.match(src, /localizeTool\(toolBySlug\('date-calculator'\)!, 'id'\)/);
  // localized guide chrome labels, not English leftovers
  assert.match(src, /home: 'Beranda'/);
  assert.match(src, /guide: 'Panduan'/);
  assert.match(src, /openTool: 'Buka alat \{tool\}'/);
  assert.match(src, /faq: 'Pertanyaan umum'/);
  assert.match(src, /sources: 'Sumber'/);
  assert.match(src, /updated="30 Desember 2026"/);
  // verified MDN sources
  assert.match(src, /Global_Objects\/Date/);
  assert.match(src, /Global_Objects\/Date\/UTC/);
  assert.match(src, /Web\/HTML\/Element\/input\/date/);
  assert.match(src, /Global_Objects\/Date\/getUTCDay/);
  // worked examples match src/lib/datecalc.ts
  for (const fact of ['10 hari', '1 minggu dan 3 hari', '8 hari kerja', '45 hari', '32 hari kerja', '0 bulan 29 hari', '1 bulan 3 hari', '19 Januari 2027', '30 November 2026', '29 Februari']) {
    assert.ok(src.includes(fact), `missing worked example: ${fact}`);
  }
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `id guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `id guide description length ${desc.length}`);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false);
});

test('id date-calculator: built Indonesian page is guide-only, guide is indexable and other locales stay legacy', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/id/date-calculator/index.html');
  assert.ok(!/FAQPage/.test(html));
  assert.ok(!/<h[1-4][^>]*>\s*(Bagaimana cara kerjanya|Pertanyaan|How it works|FAQ)/i.test(html));
  assert.ok(!/class="tool-side"/.test(html));
  assert.match(html, /href="\/id\/date-calculator\/guide\/"/);
  assert.match(html, /Panduan kalkulator tanggal/);
  assert.match(html, /href="https:\/\/aivista\.app\/id\/date-calculator\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /<html lang="id">/);
  assert.match(html, /Kalkulator Tanggal Online — Hitung Hari Kerja &amp; Kurangi Hari/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(html)), false);

  const guide = read('dist/id/date-calculator/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/id\/date-calculator\/guide\/"/);
  assert.match(guide, /<html lang="id">/);
  assert.match(guide, /"@type":"WebPage"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /"@type":"Question"/);
  assert.match(guide, /href="\/id\/date-calculator\/"/);
  assert.match(guide, /href="\/id\/"/);
  assert.match(guide, /Beranda/);
  assert.match(guide, /Diperiksa 30 Desember 2026/);
  assert.match(guide, /Pertanyaan umum/);
  assert.match(guide, /<link rel="alternate" hreflang="en" href="https:\/\/aivista\.app\/date-calculator\/guide\/"/);
  assert.match(guide, /<link rel="alternate" hreflang="id" href="https:\/\/aivista\.app\/id\/date-calculator\/guide\/"/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(guide)), false);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500, 'id guide should have substantial visible copy');

  // the English guide stays guide-only and now cross-links hreflang with the Indonesian guide
  const enGuide = read('dist/date-calculator/guide/index.html');
  assert.match(enGuide, /<link rel="alternate" hreflang="id" href="https:\/\/aivista\.app\/id\/date-calculator\/guide\/"/);

  // other locales intentionally keep the legacy layout until their own pass
  const de = read('dist/de/date-calculator/index.html');
  assert.match(de, /"@type":"FAQPage"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/id/date-calculator/guide/'));
});
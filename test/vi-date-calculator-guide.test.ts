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

test('vi date-calculator: Vietnamese homepage uses guide-only mode; other locales keep legacy layout', () => {
  const tool = toolBySlug('date-calculator')!;
  assert.deepEqual(tool.guideOnlyLocales, ['en', 'id', 'pt', 'vi', 'it', 'pl']);
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'id'), true);
  assert.equal(isGuideMode(tool, 'pt'), true);
  assert.equal(isGuideMode(tool, 'vi'), true);
  assert.equal(isGuideMode(tool, 'it'), true);
  assert.equal(isGuideMode(tool, 'de'), false);

  const vi = JSON.parse(read('src/i18n/tools/vi.json'))['date-calculator'];
  assert.equal(vi.guideLabel, 'Hướng dẫn công cụ tính ngày');
  assert.equal(vi.faq.length, 12);
  assert.ok(vi.faq.some((f: any) => /tính cả ngày bắt đầu và ngày kết thúc/i.test(f.q)));
  assert.ok(vi.faq.some((f: any) => /ngày lễ/i.test(f.q)));
  assert.ok(vi.faq.some((f: any) => /năm nhuận/i.test(f.q) || /cuối tháng/i.test(f.a)));
  assert.ok(vi.faq.some((f: any) => /ngoại tuyến/i.test(f.q)));
  assert.ok(vi.faq.some((f: any) => /trước ngày bắt đầu/i.test(f.q)));
  assert.ok(vi.faq.some((f: any) => /múi giờ/i.test(f.q)));
  // keyword copy for the Vietnamese queries this page already ranks for
  assert.ok(vi.faq.some((f: any) => /cách tính ngày giữa hai ngày/i.test(f.q)));
  assert.ok(vi.faq.some((f: any) => /đếm ngày online/i.test(f.q)));
  assert.ok(vi.faq.some((f: any) => f.a.includes('30 ngày qua') && f.a.includes('Tháng này') && f.a.includes('Cộng 30 ngày')));
  assert.ok(vi.steps.some((s: string) => s.includes('30 ngày gần nhất')));
  assert.ok(vi.steps.length >= 3);
  assert.ok(vi.title.length >= 55 && vi.title.length <= 60, `vi title length ${vi.title.length}`);
  assert.ok(vi.description.length >= 140 && vi.description.length <= 160, `vi description length ${vi.description.length}`);
  const visibleCopy = [vi.name, vi.title, vi.description, vi.h1, vi.intro, ...vi.steps, ...vi.faq.flatMap((f: any) => [f.q, f.a])].join(' ');
  assert.equal(/[\u4e00-\u9fff]/.test(visibleCopy), false);
  // concrete numbers quoted in the Vietnamese FAQ match src/lib/datecalc.ts
  assert.ok(vi.faq.some((f: any) => f.a.includes('14/12/2026') && f.a.includes('5 ngày làm việc')));
  assert.ok(vi.faq.some((f: any) => f.a.includes('19/1/2027') && f.a.includes('30/11/2026')));
  assert.ok(vi.faq.some((f: any) => f.a.includes('31/1') && f.a.includes('0 tháng 29 ngày')));
});

test('vi date-calculator: Vietnamese quick presets and labels exist in the shared component and messages', () => {
  const src = read('src/components/tools/DateCalculator.astro');
  for (const label of ['Chọn nhanh:', '30 ngày qua', '30 ngày tới', 'Tháng này', 'Cộng 30 ngày', 'Trừ 7 ngày']) {
    assert.ok(src.includes(label), `missing vi preset label: ${label}`);
  }
  // Indonesian and Portuguese presets stay untouched
  for (const label of ['Coba cepat:', '30 hari terakhir', 'Kurangi 7 hari', 'Teste rápido:', 'Últimos 30 dias', 'Somar 30 dias']) {
    assert.ok(src.includes(label), `missing preset label: ${label}`);
  }
  assert.match(src, /const presetSet = presetSets\[locale\];/);
  assert.match(src, /data-dc-preset/);
  // Portuguese singular handling stays untouched
  assert.match(src, /PT_SINGULAR/);
  const msgs = JSON.parse(read('src/i18n/messages/vi.json')).tools.date;
  assert.equal(msgs.businessDays, '{n} ngày làm việc (Thứ Hai–Thứ Sáu)');
  assert.equal(msgs.errorOrder, 'Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.');
  assert.equal(msgs.invalid, 'Hãy chọn cả hai ngày trước.');
  assert.equal(msgs.add, 'Cộng ngày');
});

test('vi date-calculator: Vietnamese guide page has WebPage, FAQPage, HowTo, Breadcrumb and verified sources', () => {
  const src = read('src/pages/vi/date-calculator/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /inLanguage: 'vi'/);
  assert.match(src, /canonical = `\$\{site\.domain\}\/vi\/date-calculator\/guide\/`/);
  assert.match(src, /locale="vi"/);
  assert.match(src, /homeHref="\/vi\/"/);
  assert.match(src, /toolHref="\/vi\/date-calculator\/"/);
  assert.match(src, /availableLocales=\{\['en', 'id', 'pt', 'vi', 'it', 'pl'\]\}/);
  assert.match(src, /localizeTool\(toolBySlug\('date-calculator'\)!, 'vi'\)/);
  // localized guide chrome labels, not English leftovers
  assert.match(src, /home: 'Trang chủ'/);
  assert.match(src, /guide: 'Hướng dẫn'/);
  assert.match(src, /openTool: 'Mở công cụ \{tool\}'/);
  assert.match(src, /faq: 'Câu hỏi thường gặp'/);
  assert.match(src, /sources: 'Nguồn tham khảo'/);
  assert.match(src, /updated="30 tháng 12 năm 2026"/);
  // verified MDN sources
  assert.match(src, /Global_Objects\/Date/);
  assert.match(src, /Global_Objects\/Date\/UTC/);
  assert.match(src, /Web\/HTML\/Element\/input\/date/);
  assert.match(src, /Global_Objects\/Date\/getUTCDay/);
  // worked examples match src/lib/datecalc.ts
  for (const fact of ['10 ngày', '1 tuần và 3 ngày', '8 ngày làm việc', '45 ngày', '32 ngày làm việc', '0 tháng 29 ngày', '0 tháng 30 ngày', '1 tháng 3 ngày', '19/1/2027', '30/11/2026', '29/2']) {
    assert.ok(src.includes(fact), `missing worked example: ${fact}`);
  }
  // error copy in the guide matches src/i18n/messages/vi.json
  assert.ok(src.includes('Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.'));
  assert.ok(src.includes('Hãy chọn cả hai ngày trước.'));
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `vi guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `vi guide description length ${desc.length}`);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false);
});

test('vi date-calculator: built Vietnamese page is guide-only, guide is indexable and other locales stay legacy', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/vi/date-calculator/index.html');
  assert.ok(!/FAQPage/.test(html));
  assert.ok(!/<h[1-4][^>]*>\s*(Cách hoạt động|Câu hỏi|How it works|FAQ)/i.test(html));
  assert.ok(!/class="tool-side"/.test(html));
  assert.match(html, /href="\/vi\/date-calculator\/guide\/"/);
  assert.match(html, /Hướng dẫn công cụ tính ngày/);
  assert.match(html, /href="https:\/\/aivista\.app\/vi\/date-calculator\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /<html lang="vi">/);
  assert.match(html, /Công cụ tính ngày online miễn phí — đếm ngày giữa hai ngày/);
  assert.match(html, /data-dc-preset="last30"/);
  assert.match(html, /30 ngày qua/);
  assert.match(html, /Cộng 30 ngày/);
  assert.match(html, /ngày làm việc \(Thứ Hai–Thứ Sáu\)/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(html)), false);

  const guide = read('dist/vi/date-calculator/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/vi\/date-calculator\/guide\/"/);
  assert.match(guide, /<html lang="vi">/);
  assert.match(guide, /"@type":"WebPage"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /"@type":"Question"/);
  assert.match(guide, /href="\/vi\/date-calculator\/"/);
  assert.match(guide, /href="\/vi\/"/);
  assert.match(guide, /Trang chủ/);
  assert.match(guide, /Đã kiểm tra ngày 30 tháng 12 năm 2026/);
  assert.match(guide, /Câu hỏi thường gặp/);
  assert.match(guide, /<link rel="alternate" hreflang="en" href="https:\/\/aivista\.app\/date-calculator\/guide\/"/);
  assert.match(guide, /<link rel="alternate" hreflang="vi" href="https:\/\/aivista\.app\/vi\/date-calculator\/guide\/"/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(guide)), false);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500, 'vi guide should have substantial visible copy');

  // the English, Indonesian and Portuguese guides now cross-link hreflang with the Vietnamese guide
  const enGuide = read('dist/date-calculator/guide/index.html');
  assert.match(enGuide, /<link rel="alternate" hreflang="vi" href="https:\/\/aivista\.app\/vi\/date-calculator\/guide\/"/);
  const idGuide = read('dist/id/date-calculator/guide/index.html');
  assert.match(idGuide, /<link rel="alternate" hreflang="vi" href="https:\/\/aivista\.app\/vi\/date-calculator\/guide\/"/);
  const ptGuide = read('dist/pt/date-calculator/guide/index.html');
  assert.match(ptGuide, /<link rel="alternate" hreflang="vi" href="https:\/\/aivista\.app\/vi\/date-calculator\/guide\/"/);

  // other locales intentionally keep the legacy layout until their own pass
  const de = read('dist/de/date-calculator/index.html');
  assert.match(de, /"@type":"FAQPage"/);
  const deLegacy = read('dist/fr/date-calculator/index.html');
  assert.match(deLegacy, /"@type":"FAQPage"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/vi/date-calculator/guide/'));
});

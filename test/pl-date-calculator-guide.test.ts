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

test('pl date-calculator: Polish homepage uses guide-only mode; other locales keep legacy layout', () => {
  const tool = toolBySlug('date-calculator')!;
  assert.deepEqual(tool.guideOnlyLocales, ['en', 'id', 'pt', 'vi', 'it', 'pl']);
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'id'), true);
  assert.equal(isGuideMode(tool, 'pt'), true);
  assert.equal(isGuideMode(tool, 'vi'), true);
  assert.equal(isGuideMode(tool, 'it'), true);
  assert.equal(isGuideMode(tool, 'pl'), true);
  assert.equal(isGuideMode(tool, 'de'), false);
  assert.equal(isGuideMode(tool, 'fr'), false);

  const pl = JSON.parse(read('src/i18n/tools/pl.json'))['date-calculator'];
  assert.equal(pl.guideLabel, 'Przewodnik po kalkulatorze dni');
  assert.equal(pl.faq.length, 12);
  assert.ok(pl.faq.some((f: any) => /wiersz dni roboczych wlicza datę początkową i końcową/i.test(f.q)));
  assert.ok(pl.faq.some((f: any) => /świąteczne|święta/i.test(f.q)));
  assert.ok(pl.faq.some((f: any) => /lata przestępne/i.test(f.q) || /końcem miesiąca|przełomie miesiąca/i.test(f.a)));
  assert.ok(pl.faq.some((f: any) => /offline/i.test(f.q)));
  assert.ok(pl.faq.some((f: any) => /wcześniejsza niż początkowa/i.test(f.q)));
  assert.ok(pl.faq.some((f: any) => /strefę czasową/i.test(f.q)));
  // keyword copy for the Polish queries this page targets
  assert.ok(pl.faq.some((f: any) => /Jak obliczyć liczbę dni między dwiema datami/i.test(f.q)));
  assert.ok(pl.faq.some((f: any) => /kalkulator dni online jest darmowy i bez rejestracji/i.test(f.q)));
  assert.ok(pl.faq.some((f: any) => f.a.includes('Ostatnie 30 dni') && f.a.includes('Ten miesiąc') && f.a.includes('Dodaj 30 dni')));
  assert.ok(pl.steps.some((s: string) => s.includes('ostatnimi 30 dniami')));
  assert.ok(pl.steps.length >= 3);
  assert.ok(pl.title.length >= 55 && pl.title.length <= 60, `pl title length ${pl.title.length}`);
  assert.ok(pl.description.length >= 140 && pl.description.length <= 160, `pl description length ${pl.description.length}`);
  const visibleCopy = [pl.name, pl.title, pl.description, pl.h1, pl.intro, ...pl.steps, ...pl.faq.flatMap((f: any) => [f.q, f.a])].join(' ');
  assert.equal(/[\u4e00-\u9fff]/.test(visibleCopy), false);
  // concrete numbers quoted in the Polish FAQ match src/lib/datecalc.ts
  assert.ok(pl.faq.some((f: any) => f.a.includes('14.12.2026') && f.a.includes('dni roboczych jest 5')));
  assert.ok(pl.faq.some((f: any) => f.a.includes('19.01.2027') && f.a.includes('30.11.2026')));
  assert.ok(pl.faq.some((f: any) => f.a.includes('31.01') && f.a.includes('0 miesięcy i 29 dni')));
});

test('pl date-calculator: Polish quick presets, plural rules and labels exist in the shared component and messages', () => {
  const src = read('src/components/tools/DateCalculator.astro');
  for (const label of ['Szybki wybór:', 'Ostatnie 30 dni', 'Następne 30 dni', 'Ten miesiąc', 'Dodaj 30 dni', 'Odejmij 7 dni']) {
    assert.ok(src.includes(label), `missing pl preset label: ${label}`);
  }
  // Indonesian, Portuguese, Vietnamese and Italian presets stay untouched
  for (const label of ['Coba cepat:', '30 hari terakhir', 'Teste rápido:', 'Últimos 30 dias', 'Chọn nhanh:', 'Cộng 30 ngày', 'Prova rapida:', 'Ultimi 30 giorni', 'Sottrai 7 giorni']) {
    assert.ok(src.includes(label), `missing preset label: ${label}`);
  }
  assert.match(src, /const presetSet = presetSets\[locale\];/);
  assert.match(src, /data-dc-preset/);
  // Polish full plural rules: 1 dzień / 2–4 dni / 5+ dni, etc.
  assert.match(src, /const isPl = lang\.startsWith\('pl'\);/);
  assert.match(src, /function plNum\(n: number, one: string, few: string, many: string\)/);
  assert.match(src, /plNum\(n, 'dzień roboczy', 'dni robocze', 'dni roboczych'\)/);
  assert.match(src, /plNum\(n, 'miesiąc', 'miesiące', 'miesięcy'\)/);
  assert.match(src, /plNum\(n, 'rok', 'lata', 'lat'\)/);
  assert.match(src, /plNum\(n, 'tydzień', 'tygodnie', 'tygodni'\)/);
  const msgs = JSON.parse(read('src/i18n/messages/pl.json')).tools.date;
  assert.equal(msgs.startLabel, 'Data początkowa');
  assert.equal(msgs.endLabel, 'Data końcowa');
  assert.equal(msgs.businessDays, '{n} dni roboczych (pon.–pt.)');
  assert.equal(msgs.errorOrder, 'Data końcowa musi być taka sama jak data początkowa lub późniejsza.');
  assert.equal(msgs.invalid, 'Najpierw wybierz obie daty.');
  assert.equal(msgs.add, 'Dodaj dni');
  assert.equal(msgs.subtract, 'Odejmij dni');
  assert.equal(msgs.adjResult, 'Wynikowa data');
});

test('pl date-calculator: Polish guide page has WebPage, FAQPage, HowTo, Breadcrumb and verified sources', () => {
  const src = read('src/pages/pl/date-calculator/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /inLanguage: 'pl'/);
  assert.match(src, /canonical = `\$\{site\.domain\}\/pl\/date-calculator\/guide\/`/);
  assert.match(src, /locale="pl"/);
  assert.match(src, /homeHref="\/pl\/"/);
  assert.match(src, /toolHref="\/pl\/date-calculator\/"/);
  assert.match(src, /availableLocales=\{\['en', 'id', 'pt', 'vi', 'it', 'pl'\]\}/);
  assert.match(src, /localizeTool\(toolBySlug\('date-calculator'\)!, 'pl'\)/);
  // localized guide chrome labels, not English leftovers
  assert.match(src, /home: 'Strona główna'/);
  assert.match(src, /guide: 'Przewodnik'/);
  assert.match(src, /openTool: 'Otwórz narzędzie \{tool\}'/);
  assert.match(src, /faq: 'Często zadawane pytania'/);
  assert.match(src, /sources: 'Źródła'/);
  assert.match(src, /updated="30 grudnia 2026"/);
  // verified MDN sources
  assert.match(src, /Global_Objects\/Date/);
  assert.match(src, /Global_Objects\/Date\/UTC/);
  assert.match(src, /Web\/HTML\/Element\/input\/date/);
  assert.match(src, /Global_Objects\/Date\/getUTCDay/);
  // worked examples match src/lib/datecalc.ts
  for (const fact of ['10 dni', '1 tydzień i 3 dni', '8 dni roboczych', '45 dni', '32 dni robocze', '0 miesięcy i 29 dni', '0 miesięcy i 30 dni', '1 miesiąc i 3 dni', '19.01.2027', '30.11.2026', '29 lutego']) {
    assert.ok(src.includes(fact), `missing worked example: ${fact}`);
  }
  // error copy in the guide matches src/i18n/messages/pl.json
  assert.ok(src.includes('Data końcowa musi być taka sama jak data początkowa lub późniejsza.'));
  assert.ok(src.includes('Najpierw wybierz obie daty.'));
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `pl guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `pl guide description length ${desc.length}`);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false);
});

test('pl date-calculator: built Polish page is guide-only, guide is indexable and other locales stay legacy', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/pl/date-calculator/index.html');
  assert.ok(!/FAQPage/.test(html));
  assert.ok(!/<h[1-4][^>]*>\s*(Jak to działa|Pytania|How it works|FAQ)/i.test(html));
  assert.ok(!/class="tool-side"/.test(html));
  assert.match(html, /href="\/pl\/date-calculator\/guide\/"/);
  assert.match(html, /Przewodnik po kalkulatorze dni/);
  assert.match(html, /href="https:\/\/aivista\.app\/pl\/date-calculator\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /<html lang="pl">/);
  assert.match(html, /Kalkulator dni między datami online — ile dni między datami/);
  assert.match(html, /data-dc-preset="last30"/);
  assert.match(html, /Ostatnie 30 dni/);
  assert.match(html, /Dodaj 30 dni/);
  assert.match(html, /dni roboczych \(pon\.–pt\.\)/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(html)), false);

  const guide = read('dist/pl/date-calculator/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/pl\/date-calculator\/guide\/"/);
  assert.match(guide, /<html lang="pl">/);
  assert.match(guide, /"@type":"WebPage"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /"@type":"Question"/);
  assert.match(guide, /href="\/pl\/date-calculator\/"/);
  assert.match(guide, /href="\/pl\/"/);
  assert.match(guide, /Sprawdzono 30 grudnia 2026/);
  assert.match(guide, /Często zadawane pytania/);
  assert.match(guide, /<link rel="alternate" hreflang="en" href="https:\/\/aivista\.app\/date-calculator\/guide\/"/);
  assert.match(guide, /<link rel="alternate" hreflang="pl" href="https:\/\/aivista\.app\/pl\/date-calculator\/guide\/"/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(guide)), false);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500, 'pl guide should have substantial visible copy');

  // the English, Indonesian, Portuguese, Vietnamese and Italian guides now cross-link hreflang with the Polish guide
  for (const p of ['dist/date-calculator/guide/index.html', 'dist/id/date-calculator/guide/index.html', 'dist/pt/date-calculator/guide/index.html', 'dist/vi/date-calculator/guide/index.html', 'dist/it/date-calculator/guide/index.html']) {
    assert.match(read(p), /<link rel="alternate" hreflang="pl" href="https:\/\/aivista\.app\/pl\/date-calculator\/guide\/"/);
  }

  // other locales intentionally keep the legacy layout until their own pass
  const de = read('dist/de/date-calculator/index.html');
  assert.match(de, /"@type":"FAQPage"/);
  const es = read('dist/es/date-calculator/index.html');
  assert.match(es, /"@type":"FAQPage"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/pl/date-calculator/guide/'));
});

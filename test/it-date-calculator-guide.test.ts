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

test('it date-calculator: Italian homepage uses guide-only mode; other locales keep legacy layout', () => {
  const tool = toolBySlug('date-calculator')!;
  assert.deepEqual(tool.guideOnlyLocales, ['en', 'id', 'pt', 'vi', 'it', 'pl']);
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'id'), true);
  assert.equal(isGuideMode(tool, 'pt'), true);
  assert.equal(isGuideMode(tool, 'vi'), true);
  assert.equal(isGuideMode(tool, 'it'), true);
  assert.equal(isGuideMode(tool, 'de'), false);
  assert.equal(isGuideMode(tool, 'fr'), false);

  const it = JSON.parse(read('src/i18n/tools/it.json'))['date-calculator'];
  assert.equal(it.guideLabel, 'Guida al calcolo dei giorni tra due date');
  assert.equal(it.faq.length, 12);
  assert.ok(it.faq.some((f: any) => /giorni lavorativi include data di inizio e data di fine/i.test(f.q)));
  assert.ok(it.faq.some((f: any) => /festivi/i.test(f.q)));
  assert.ok(it.faq.some((f: any) => /anni bisestili/i.test(f.q) || /fine mese/i.test(f.a)));
  assert.ok(it.faq.some((f: any) => /offline/i.test(f.q)));
  assert.ok(it.faq.some((f: any) => /precedente alla data di inizio/i.test(f.q)));
  assert.ok(it.faq.some((f: any) => /fuso orario/i.test(f.q)));
  // keyword copy for the Italian queries this page already ranks for
  assert.ok(it.faq.some((f: any) => /calcolo giorni/i.test(f.q) || /calcolano i giorni/i.test(f.q)));
  assert.ok(it.faq.some((f: any) => /calcolo giorni online gratis e senza registrazione/i.test(f.q)));
  assert.ok(it.faq.some((f: any) => f.a.includes('Ultimi 30 giorni') && f.a.includes('Questo mese') && f.a.includes('Aggiungi 30 giorni')));
  assert.ok(it.steps.some((s: string) => s.includes('ultimi 30 giorni')));
  assert.ok(it.steps.length >= 3);
  assert.ok(it.title.length >= 55 && it.title.length <= 60, `it title length ${it.title.length}`);
  assert.ok(it.description.length >= 140 && it.description.length <= 160, `it description length ${it.description.length}`);
  const visibleCopy = [it.name, it.title, it.description, it.h1, it.intro, ...it.steps, ...it.faq.flatMap((f: any) => [f.q, f.a])].join(' ');
  assert.equal(/[\u4e00-\u9fff]/.test(visibleCopy), false);
  // concrete numbers quoted in the Italian FAQ match src/lib/datecalc.ts
  assert.ok(it.faq.some((f: any) => f.a.includes('14/12/2026') && f.a.includes('5 giorni lavorativi')));
  assert.ok(it.faq.some((f: any) => f.a.includes('19/1/2027') && f.a.includes('30/11/2026')));
  assert.ok(it.faq.some((f: any) => f.a.includes('31/1') && f.a.includes('0 mesi e 29 giorni')));
});

test('it date-calculator: Italian quick presets, labels and singular units exist in the shared component and messages', () => {
  const src = read('src/components/tools/DateCalculator.astro');
  for (const label of ['Prova rapida:', 'Ultimi 30 giorni', 'Prossimi 30 giorni', 'Questo mese', 'Aggiungi 30 giorni', 'Sottrai 7 giorni']) {
    assert.ok(src.includes(label), `missing it preset label: ${label}`);
  }
  // Indonesian, Portuguese and Vietnamese presets stay untouched
  for (const label of ['Coba cepat:', '30 hari terakhir', 'Kurangi 7 hari', 'Teste rápido:', 'Últimos 30 dias', 'Somar 30 dias', 'Chọn nhanh:', 'Cộng 30 ngày', 'Trừ 7 ngày']) {
    assert.ok(src.includes(label), `missing preset label: ${label}`);
  }
  assert.match(src, /const presetSet = presetSets\[locale\];/);
  assert.match(src, /data-dc-preset/);
  // Portuguese singular handling stays untouched; Italian gets its own singular map
  assert.match(src, /PT_SINGULAR/);
  assert.match(src, /IT_SINGULAR/);
  assert.match(src, /'giorni lavorativi': 'giorno lavorativo'/);
  const msgs = JSON.parse(read('src/i18n/messages/it.json')).tools.date;
  assert.equal(msgs.businessDays, '{n} giorni lavorativi (lun–ven)');
  assert.equal(msgs.errorOrder, 'La data di fine deve essere uguale o successiva alla data di inizio.');
  assert.equal(msgs.invalid, 'Inserisci entrambe le date.');
  assert.equal(msgs.add, 'Aggiungi giorni');
  assert.equal(msgs.subtract, 'Sottrai giorni');
  assert.equal(msgs.adjResult, 'Data risultante');
});

test('it date-calculator: Italian guide page has WebPage, FAQPage, HowTo, Breadcrumb and verified sources', () => {
  const src = read('src/pages/it/date-calculator/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /inLanguage: 'it'/);
  assert.match(src, /canonical = `\$\{site\.domain\}\/it\/date-calculator\/guide\/`/);
  assert.match(src, /locale="it"/);
  assert.match(src, /homeHref="\/it\/"/);
  assert.match(src, /toolHref="\/it\/date-calculator\/"/);
  assert.match(src, /availableLocales=\{\['en', 'id', 'pt', 'vi', 'it', 'pl'\]\}/);
  assert.match(src, /localizeTool\(toolBySlug\('date-calculator'\)!, 'it'\)/);
  // localized guide chrome labels, not English leftovers
  assert.match(src, /home: 'Home'/);
  assert.match(src, /guide: 'Guida'/);
  assert.match(src, /openTool: 'Apri lo strumento \{tool\}'/);
  assert.match(src, /faq: 'Domande frequenti'/);
  assert.match(src, /sources: 'Fonti'/);
  assert.match(src, /updated="30 dicembre 2026"/);
  // verified MDN sources
  assert.match(src, /Global_Objects\/Date/);
  assert.match(src, /Global_Objects\/Date\/UTC/);
  assert.match(src, /Web\/HTML\/Element\/input\/date/);
  assert.match(src, /Global_Objects\/Date\/getUTCDay/);
  // worked examples match src/lib/datecalc.ts
  for (const fact of ['10 giorni', '1 settimana e 3 giorni', '8 giorni lavorativi', '45 giorni', '32 giorni lavorativi', '0 mesi e 29 giorni', '0 mesi e 30 giorni', '1 mese e 3 giorni', '19/1/2027', '30/11/2026', '29 febbraio']) {
    assert.ok(src.includes(fact), `missing worked example: ${fact}`);
  }
  // error copy in the guide matches src/i18n/messages/it.json
  assert.ok(src.includes('La data di fine deve essere uguale o successiva alla data di inizio.'));
  assert.ok(src.includes('Inserisci entrambe le date.'));
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `it guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `it guide description length ${desc.length}`);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false);
});

test('it date-calculator: built Italian page is guide-only, guide is indexable and other locales stay legacy', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/it/date-calculator/index.html');
  assert.ok(!/FAQPage/.test(html));
  assert.ok(!/<h[1-4][^>]*>\s*(Come funziona|Domande|How it works|FAQ)/i.test(html));
  assert.ok(!/class="tool-side"/.test(html));
  assert.match(html, /href="\/it\/date-calculator\/guide\/"/);
  assert.match(html, /Guida al calcolo dei giorni tra due date/);
  assert.match(html, /href="https:\/\/aivista\.app\/it\/date-calculator\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /<html lang="it">/);
  assert.match(html, /Calcolo giorni tra due date online — calcolatore di date/);
  assert.match(html, /data-dc-preset="last30"/);
  assert.match(html, /Ultimi 30 giorni/);
  assert.match(html, /Aggiungi 30 giorni/);
  assert.match(html, /giorni lavorativi \(lun–ven\)/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(html)), false);

  const guide = read('dist/it/date-calculator/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/it\/date-calculator\/guide\/"/);
  assert.match(guide, /<html lang="it">/);
  assert.match(guide, /"@type":"WebPage"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /"@type":"Question"/);
  assert.match(guide, /href="\/it\/date-calculator\/"/);
  assert.match(guide, /href="\/it\/"/);
  assert.match(guide, /Verificato il 30 dicembre 2026/);
  assert.match(guide, /Domande frequenti/);
  assert.match(guide, /<link rel="alternate" hreflang="en" href="https:\/\/aivista\.app\/date-calculator\/guide\/"/);
  assert.match(guide, /<link rel="alternate" hreflang="it" href="https:\/\/aivista\.app\/it\/date-calculator\/guide\/"/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(guide)), false);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500, 'it guide should have substantial visible copy');

  // the English, Indonesian, Portuguese and Vietnamese guides now cross-link hreflang with the Italian guide
  for (const p of ['dist/date-calculator/guide/index.html', 'dist/id/date-calculator/guide/index.html', 'dist/pt/date-calculator/guide/index.html', 'dist/vi/date-calculator/guide/index.html']) {
    assert.match(read(p), /<link rel="alternate" hreflang="it" href="https:\/\/aivista\.app\/it\/date-calculator\/guide\/"/);
  }

  // other locales intentionally keep the legacy layout until their own pass
  const de = read('dist/de/date-calculator/index.html');
  assert.match(de, /"@type":"FAQPage"/);
  const fr = read('dist/fr/date-calculator/index.html');
  assert.match(fr, /"@type":"FAQPage"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/it/date-calculator/guide/'));
});

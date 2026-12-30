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

test('pt date-calculator: Portuguese homepage uses guide-only mode; other locales keep legacy layout', () => {
  const tool = toolBySlug('date-calculator')!;
  assert.deepEqual(tool.guideOnlyLocales, ['en', 'id', 'pt', 'vi', 'it', 'pl']);
  assert.equal(isGuideMode(tool, 'en'), true);
  assert.equal(isGuideMode(tool, 'id'), true);
  assert.equal(isGuideMode(tool, 'pt'), true);
  assert.equal(isGuideMode(tool, 'de'), false);
  assert.equal(isGuideMode(tool, 'vi'), true);
  assert.equal(isGuideMode(tool, 'fr'), false);

  const pt = JSON.parse(read('src/i18n/tools/pt.json'))['date-calculator'];
  assert.equal(pt.guideLabel, 'Guia da calculadora de datas');
  assert.equal(pt.faq.length, 12);
  assert.ok(pt.faq.some((f: any) => /dias úteis incluem as duas datas/i.test(f.q)));
  assert.ok(pt.faq.some((f: any) => /feriados/i.test(f.q)));
  assert.ok(pt.faq.some((f: any) => /anos bissextos/i.test(f.q) || /fim de mês/i.test(f.a)));
  assert.ok(pt.faq.some((f: any) => /offline/i.test(f.q)));
  assert.ok(pt.faq.some((f: any) => /anterior à data de início/i.test(f.q)));
  assert.ok(pt.faq.some((f: any) => /fuso horário/i.test(f.q)));
  // keyword copy for the Portuguese queries this page already ranks for
  assert.ok(pt.faq.some((f: any) => /calculadora de datas/i.test(f.q)));
  assert.ok(pt.faq.some((f: any) => /contar dias entre duas datas/i.test(f.q)));
  assert.ok(pt.intro.includes('Últimos 30 dias') && pt.intro.includes('Este mês'));
  assert.ok(pt.steps.length >= 3);
  assert.ok(pt.title.length >= 55 && pt.title.length <= 60, `pt title length ${pt.title.length}`);
  assert.ok(pt.description.length >= 140 && pt.description.length <= 160, `pt description length ${pt.description.length}`);
  const visibleCopy = [pt.title, pt.description, pt.h1, pt.intro, ...pt.steps, ...pt.faq.flatMap((f: any) => [f.q, f.a])].join(' ');
  assert.equal(/[\u4e00-\u9fff]/.test(visibleCopy), false);
  // concrete numbers quoted in the Portuguese FAQ match src/lib/datecalc.ts
  assert.ok(pt.faq.some((f: any) => f.a.includes('14/12/2026') && f.a.includes('5 dias úteis')));
  assert.ok(pt.faq.some((f: any) => f.a.includes('19/01/2027') && f.a.includes('30/11/2026')));
});

test('pt date-calculator: Portuguese quick presets exist in the shared component', () => {
  const src = read('src/components/tools/DateCalculator.astro');
  for (const label of ['Teste rápido:', 'Últimos 30 dias', 'Próximos 30 dias', 'Este mês', 'Somar 30 dias', 'Subtrair 7 dias']) {
    assert.ok(src.includes(label), `missing pt preset label: ${label}`);
  }
  // Indonesian presets stay untouched
  for (const label of ['Coba cepat:', '30 hari terakhir', 'Kurangi 7 hari']) {
    assert.ok(src.includes(label), `missing id preset label: ${label}`);
  }
  // other locales render no preset bar
  assert.match(src, /const presetSet = presetSets\[locale\];/);
  assert.match(src, /data-dc-preset/);
  // Portuguese singular units for 1 week / 1 month / 1 year / 1 day
  assert.match(src, /PT_SINGULAR/);
  assert.match(src, /semanas: 'semana'/);
  assert.match(src, /meses: 'mês'/);
});

test('pt date-calculator: Portuguese guide page has WebPage, FAQPage, HowTo, Breadcrumb and verified sources', () => {
  const src = read('src/pages/pt/date-calculator/guide.astro');
  assert.match(src, /'@type': 'WebPage'/);
  assert.match(src, /'@type': 'FAQPage'/);
  assert.match(src, /'@type': 'HowTo'/);
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /inLanguage: 'pt'/);
  assert.match(src, /canonical = `\$\{site\.domain\}\/pt\/date-calculator\/guide\/`/);
  assert.match(src, /locale="pt"/);
  assert.match(src, /homeHref="\/pt\/"/);
  assert.match(src, /toolHref="\/pt\/date-calculator\/"/);
  assert.match(src, /availableLocales=\{\['en', 'id', 'pt', 'vi', 'it', 'pl'\]\}/);
  assert.match(src, /localizeTool\(toolBySlug\('date-calculator'\)!, 'pt'\)/);
  // localized guide chrome labels, not English leftovers
  assert.match(src, /home: 'Início'/);
  assert.match(src, /guide: 'Guia'/);
  assert.match(src, /openTool: 'Abrir a ferramenta \{tool\}'/);
  assert.match(src, /faq: 'Perguntas frequentes'/);
  assert.match(src, /sources: 'Fontes'/);
  assert.match(src, /updated="30 de dezembro de 2026"/);
  // verified MDN sources
  assert.match(src, /Global_Objects\/Date/);
  assert.match(src, /Global_Objects\/Date\/UTC/);
  assert.match(src, /Web\/HTML\/Element\/input\/date/);
  assert.match(src, /Global_Objects\/Date\/getUTCDay/);
  // worked examples match src/lib/datecalc.ts
  for (const fact of ['10 dias', '1 semana e 3 dias', '8 dias úteis', '45 dias', '32 dias úteis', '0 meses e 29 dias', '0 meses e 30 dias', '1 mês e 3 dias', '19 de janeiro de 2027', '30 de novembro de 2026', '29 de fevereiro']) {
    assert.ok(src.includes(fact), `missing worked example: ${fact}`);
  }
  const title = src.match(/const title = '([^']+)'/)![1];
  const desc = src.match(/const description =\s*\n?\s*'([^']+)'/)![1];
  assert.ok(title.length >= 55 && title.length <= 60, `pt guide title length ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `pt guide description length ${desc.length}`);
  assert.equal(/[\u4e00-\u9fff]/.test(src), false);
});

test('pt date-calculator: built Portuguese page is guide-only, guide is indexable and other locales stay legacy', () => {
  const dist = path.join(root, 'dist');
  if (!fs.existsSync(dist)) return;
  const html = read('dist/pt/date-calculator/index.html');
  assert.ok(!/FAQPage/.test(html));
  assert.ok(!/<h[1-4][^>]*>\s*(Como funciona|Perguntas|How it works|FAQ)/i.test(html));
  assert.ok(!/class="tool-side"/.test(html));
  assert.match(html, /href="\/pt\/date-calculator\/guide\/"/);
  assert.match(html, /Guia da calculadora de datas/);
  assert.match(html, /href="https:\/\/aivista\.app\/pt\/date-calculator\/"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"BreadcrumbList"/);
  assert.match(html, /<html lang="pt(-BR)?">/);
  assert.match(html, /Calculadora de datas/);
  assert.match(html, /data-dc-preset="last30"/);
  assert.match(html, /Últimos 30 dias/);
  assert.match(html, /Somar 30 dias/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(html)), false);

  const guide = read('dist/pt/date-calculator/guide/index.html');
  assert.match(guide, /<link rel="canonical" href="https:\/\/aivista\.app\/pt\/date-calculator\/guide\/"/);
  assert.match(guide, /<html lang="pt(-BR)?">/);
  assert.match(guide, /"@type":"WebPage"/);
  assert.match(guide, /"@type":"FAQPage"/);
  assert.match(guide, /"@type":"HowTo"/);
  assert.match(guide, /"@type":"BreadcrumbList"/);
  assert.match(guide, /"@type":"Question"/);
  assert.match(guide, /href="\/pt\/date-calculator\/"/);
  assert.match(guide, /href="\/pt\/"/);
  assert.match(guide, /Início/);
  assert.match(guide, /Verificado em 30 de dezembro de 2026/);
  assert.match(guide, /Perguntas frequentes/);
  assert.match(guide, /<link rel="alternate" hreflang="en" href="https:\/\/aivista\.app\/date-calculator\/guide\/"/);
  assert.match(guide, /<link rel="alternate" hreflang="pt-BR" href="https:\/\/aivista\.app\/pt\/date-calculator\/guide\/"/);
  assert.equal(/[\u4e00-\u9fff]/.test(stripLangWords(guide)), false);
  const guideText = guide.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  assert.ok(guideText.split(/\s+/).filter(Boolean).length >= 500, 'pt guide should have substantial visible copy');

  // English and Indonesian guides now cross-link hreflang with the Portuguese guide
  const enGuide = read('dist/date-calculator/guide/index.html');
  assert.match(enGuide, /<link rel="alternate" hreflang="pt-BR" href="https:\/\/aivista\.app\/pt\/date-calculator\/guide\/"/);
  const idGuide = read('dist/id/date-calculator/guide/index.html');
  assert.match(idGuide, /<link rel="alternate" hreflang="pt-BR" href="https:\/\/aivista\.app\/pt\/date-calculator\/guide\/"/);

  // other locales intentionally keep the legacy layout until their own pass
  const de = read('dist/de/date-calculator/index.html');
  assert.match(de, /"@type":"FAQPage"/);
  const fr = read('dist/fr/date-calculator/index.html');
  assert.match(fr, /"@type":"FAQPage"/);

  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('https://aivista.app/pt/date-calculator/guide/'));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { altBySlug } from '../src/data/alternatives.ts';

const root = new URL('../', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), 'utf8');

test('aivista v129: iLovePDF 页首句直接回答 + 无上传验证步骤', () => {
  const a = altBySlug('ilovepdf-alternative-no-upload')!;
  assert.match(a.lead, /^Yes — /);
  assert.match(a.verdict, /^Yes — /);
  const proof = a.sections.find((s) => s.h === 'How to prove the file never leaves your device');
  assert.ok(proof?.steps && proof.steps.length === 3);
  assert.ok(a.faq.length >= 5);
});

test('aivista v129: 印尼语 date-calculator 有快捷预设且核心文案本地化', () => {
  const src = read('src/components/tools/DateCalculator.astro');
  assert.match(src, /data-dc-preset/);
  for (const label of ['30 hari terakhir', '30 hari ke depan', 'Bulan ini', 'Tambah 30 hari', 'Kurangi 7 hari']) {
    assert.ok(src.includes(label), label);
  }
  const id = JSON.parse(read('src/i18n/tools/id.json'));
  const dc = id['date-calculator'];
  assert.equal(dc.h1, 'Hitung Hari Kalender & Kurangi Hari Online');
  assert.ok(dc.faq.length >= 6);
});

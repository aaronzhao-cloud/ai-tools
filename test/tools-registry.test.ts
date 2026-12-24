import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tools, toolBySlug, toolSlugs } from '../src/data/tools.ts';

const EXPECTED = ['speak-to-english', 'bazi-ziwei', 'trivia-quiz', 'srt-to-vtt', 'date-calculator', 'claude-code'];
const zhTools = JSON.parse(
  fs.readFileSync(path.resolve(import.meta.dirname, '../src/i18n/tools/zh.json'), 'utf8')
);

test('新工具都已注册，且 slug 唯一、URL 安全', () => {
  for (const slug of EXPECTED) assert.ok(toolBySlug(slug), slug + ' missing');
  assert.equal(new Set(toolSlugs).size, toolSlugs.length);
  for (const s of toolSlugs) assert.match(s, /^[a-z0-9-]+$/);
  assert.ok(tools.length >= 8);
});

test('每个工具的 SEO 字段、步骤、FAQ 齐全', () => {
  for (const tool of tools) {
    assert.ok(tool.name.trim().length >= 2, tool.slug + ' name');
    assert.ok(tool.emoji.length >= 1, tool.slug + ' emoji');
    assert.ok(tool.brand && tool.brandHtml, tool.slug + ' brand');
    assert.ok(tool.title.length >= 15 && tool.title.length <= 70, `${tool.slug} title length ${tool.title.length}`);
    assert.ok(tool.description.length >= 45 && tool.description.length <= 175, `${tool.slug} description length ${tool.description.length}`);
    assert.ok(tool.h1.length >= 6, tool.slug + ' h1');
    assert.ok(tool.intro.length >= 20, tool.slug + ' intro');
    assert.ok(tool.steps.length >= 3, tool.slug + ' steps');
    assert.ok(tool.faq.length >= 3, tool.slug + ' faq');
    for (const f of tool.faq) {
      assert.ok(f.q.trim().length >= 5 && f.a.trim().length >= 20, tool.slug + ' faq entry');
    }
    assert.match(tool.updated, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('八字工具只挂中文目录，中文文案在 zh.json 里', () => {
  const bz = toolBySlug('bazi-ziwei')!;
  assert.equal(bz.category, 'culture');
  assert.deepEqual(bz.locales, ['zh']);
  const zh = zhTools['bazi-ziwei'];
  assert.ok(zh, 'zh.json missing bazi-ziwei');
  assert.match(zh.title, /八字|紫微/);
  assert.ok(zh.faq.some((f: { q: string }) => /真太阳时/.test(f.q)));
  assert.ok(zh.faq.some((f: { a: string }) => /娱乐参考/.test(f.a)));
});

test('分类正确、新增工具文案齐全', () => {
  const ste = toolBySlug('speak-to-english')!;
  assert.equal(ste.category, 'writing');
  assert.ok(ste.faq.some((f) => /voice|audio/i.test(f.q)));

  const tq = toolBySlug('trivia-quiz')!;
  assert.equal(tq.category, 'quiz');
  assert.match(tq.description, /6|six/i);

  const sub = toolBySlug('srt-to-vtt')!;
  assert.equal(sub.category, 'text');
  assert.match(sub.title, /SRT to VTT/i);

  const dc = toolBySlug('date-calculator')!;
  assert.equal(dc.category, 'calc');
  assert.match(dc.title, /Date Calculator/i);

  const cc = toolBySlug('claude-code')!;
  assert.equal(cc.category, 'calc');
  assert.deepEqual(cc.locales, ['en']);
  assert.match(cc.title, /Claude Code/i);
  assert.ok(cc.faq.some((f) => /Pro/i.test(f.q)));
});
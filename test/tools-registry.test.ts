import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tools, toolBySlug, toolSlugs } from '../src/data/tools.ts';

const EXPECTED = ['speak-to-english', 'bazi-ziwei', 'trivia-quiz'];

test('3 个新工具都已注册，且 slug 唯一、URL 安全', () => {
  for (const slug of EXPECTED) assert.ok(toolBySlug(slug), slug + ' missing');
  assert.equal(new Set(toolSlugs).size, toolSlugs.length);
  for (const s of toolSlugs) assert.match(s, /^[a-z0-9-]+$/);
  assert.ok(tools.length >= 6);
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

test('新工具的中文文案 + 分类正确', () => {
  const bz = toolBySlug('bazi-ziwei')!;
  assert.equal(bz.category, 'culture');
  assert.match(bz.title, /八字|紫微/);
  assert.ok(bz.faq.some((f) => /真太阳时/.test(f.q)));
  assert.ok(bz.faq.some((f) => /娱乐参考/.test(f.a)));

  const ste = toolBySlug('speak-to-english')!;
  assert.equal(ste.category, 'writing');
  assert.ok(ste.faq.some((f) => /voice|audio/i.test(f.q)));

  const tq = toolBySlug('trivia-quiz')!;
  assert.equal(tq.category, 'quiz');
  assert.match(tq.description, /6|six/i);
});

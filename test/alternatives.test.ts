import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternatives, altBySlug } from '../src/data/alternatives.ts';

test('/alternatives/ 对比文：6 篇、slug 唯一且 URL 安全', () => {
  assert.equal(alternatives.length, 6);
  const slugs = alternatives.map((a) => a.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of slugs) assert.match(s, /^[a-z0-9-]+$/);
  for (const a of alternatives) assert.equal(altBySlug(a.slug), a);
  assert.equal(altBySlug('nope'), undefined);
});

test('/alternatives/ 每篇字段完整：SEO 文案、对比表、章节、工具内链、FAQ', () => {
  for (const a of alternatives) {
    assert.ok(a.target.length > 1, `${a.slug} target`);
    assert.ok(a.title.length >= 30 && a.title.length <= 82, `${a.slug} title len ${a.title.length}`);
    assert.ok(a.description.length >= 110 && a.description.length <= 175, `${a.slug} desc len ${a.description.length}`);
    assert.ok(a.h1.length > 20, `${a.slug} h1`);
    assert.ok(a.lead.length > 80, `${a.slug} lead`);
    assert.ok(a.verdict.length > 40, `${a.slug} verdict`);
    assert.equal(a.table.columns.length, 3);
    assert.ok(a.table.rows.length >= 5, `${a.slug} rows`);
    for (const r of a.table.rows) assert.equal(r.length, 3);
    assert.ok(a.sections.length >= 3, `${a.slug} sections`);
    assert.ok(a.sections.some((s) => s.list || s.steps), `${a.slug} needs a list or steps`);
    assert.ok(a.tools.length >= 3, `${a.slug} tools`);
    for (const t of a.tools) {
      assert.match(t.href, /^\/tools\/[a-z0-9-]+\/$/, `${a.slug} tool href ${t.href}`);
      assert.ok(t.name && t.note, `${a.slug} tool text`);
    }
    assert.ok(a.faq.length >= 5, `${a.slug} faq`);
    for (const f of a.faq) assert.ok(f.q.length > 10 && f.a.length > 40, `${a.slug} faq q/a`);
    assert.match(a.updated, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('/alternatives/ 无重复内链、每篇工具链接互不重复', () => {
  for (const a of alternatives) {
    const hrefs = a.tools.map((t) => t.href);
    assert.equal(new Set(hrefs).size, hrefs.length, `${a.slug} duplicate tool link`);
  }
});
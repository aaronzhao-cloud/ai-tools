import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ALL_LANGS, LOCALE_DEFS, localizePath, splitLocalePath } from '../src/i18n/config.ts';
import { tools } from '../src/data/tools.ts';

const root = path.resolve(import.meta.dirname, '..');
const readJson = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const flatKeys = (o: any, prefix = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    return v && typeof v === 'object' && !Array.isArray(v) ? flatKeys(v, key) : [key];
  });

const enMessages = readJson('src/i18n/messages/en.json');

test('i18n: 路径工具函数（英文无前缀，其它语种各自目录）', () => {
  assert.equal(localizePath('en', '/merge-pdf/'), '/merge-pdf/');
  assert.equal(localizePath('de', '/merge-pdf/'), '/de/merge-pdf/');
  assert.equal(localizePath('zh', '/'), '/zh/');
  assert.equal(localizePath('ja', '/privacy/'), '/ja/privacy/');
  assert.deepEqual(splitLocalePath('/'), { locale: 'en', path: '/' });
  assert.deepEqual(splitLocalePath('/merge-pdf/'), { locale: 'en', path: '/merge-pdf/' });
  assert.deepEqual(splitLocalePath('/de/merge-pdf/'), { locale: 'de', path: '/merge-pdf/' });
  assert.deepEqual(splitLocalePath('/zh/'), { locale: 'zh', path: '/' });
  assert.deepEqual(splitLocalePath('/zh/bazi-ziwei/'), { locale: 'zh', path: '/bazi-ziwei/' });
});

test('i18n: 每个语种都有完整字典，键与英文完全一致', () => {
  const enKeys = flatKeys(enMessages).sort();
  assert.ok(enKeys.length > 100, 'en.json should contain all UI strings');
  for (const code of ALL_LANGS) {
    const file = code === 'en' ? enMessages : readJson(`src/i18n/messages/${code}.json`);
    assert.deepEqual(flatKeys(file).sort(), enKeys, `${code}.json key mismatch`);
    const check = (o: any, prefix = '') => {
      for (const [k, v] of Object.entries(o)) {
        if (v && typeof v === 'object') check(v, prefix + k + '.');
        else assert.ok(typeof v === 'string' && v.trim().length > 0, `${code}.${prefix}${k} empty`);
      }
    };
    check(file);
  }
});

test('i18n: 每个语种的工具文案齐全（八字只在 zh，其它工具全语种）', () => {
  const enTools = tools.filter((t) => !t.locales);
  const restricted = tools.filter((t) => t.locales);
  for (const code of ALL_LANGS) {
    if (code === 'en') continue;
    const file = readJson(`src/i18n/tools/${code}.json`);
    for (const t of enTools) {
      const c = file[t.slug];
      assert.ok(c, `${code}.json missing tool ${t.slug}`);
      for (const f of ['name', 'title', 'description', 'h1', 'intro']) {
        assert.ok(typeof c[f] === 'string' && c[f].trim().length >= 2, `${code}/${t.slug}.${f}`);
      }
      assert.ok(Array.isArray(c.steps) && c.steps.length >= 3, `${code}/${t.slug}.steps`);
      assert.ok(Array.isArray(c.faq) && c.faq.length >= 3, `${code}/${t.slug}.faq`);
      for (const f of c.faq) {
        assert.ok(f.q && f.a && f.a.length >= 6, `${code}/${t.slug} faq entry`);
      }
    }
    for (const t of restricted) {
      const allowed = (t.locales ?? []).includes(code);
      assert.equal(Boolean(file[t.slug]), allowed, `${code}.json ${t.slug} presence`);
    }
  }
});

test('i18n: 非英语工具文案不能和英文一模一样（除专有名词外的字段）', () => {
  // 抽查标题/描述：机器翻译后不应该原封不动等于英文
  for (const code of LOCALE_DEFS.filter((d) => d.code !== 'en').map((d) => d.code)) {
    const file = readJson(`src/i18n/tools/${code}.json`);
    for (const t of tools.filter((x) => !x.locales)) {
      assert.notEqual(file[t.slug].description, t.description, `${code}/${t.slug} description untranslated`);
    }
  }
});
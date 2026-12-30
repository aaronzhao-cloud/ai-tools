import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ALL_LANGS } from '../src/i18n/config.ts';
import { tools } from '../src/data/tools.ts';
import { fitMetaDescription, fitMetaTitle, metaHtmlLen } from '../src/lib/meta-fit.ts';

const HOST = 'aivista.app';
const root = path.resolve(import.meta.dirname, '..');
const readJson = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const messages = (locale: string) => (locale === 'en' ? readJson('src/i18n/messages/en.json') : readJson(`src/i18n/messages/${locale}.json`));
const toolCopy = (locale: string, slug: string) => (locale === 'en' ? null : readJson(`src/i18n/tools/${locale}.json`)?.[slug] ?? null);

test('meta-fit: 原始长度按 HTML 转义计数，裁剪不切断实体', () => {
  assert.equal(metaHtmlLen(`JPG'den & PDF`), `JPG&#39;den &amp; PDF`.length);
  const title = fitMetaTitle("X".repeat(80));
  assert.ok(metaHtmlLen(title) <= 65);
  assert.ok(metaHtmlLen(title) >= 20);
  const desc = fitMetaDescription('word '.repeat(60));
  assert.ok(metaHtmlLen(desc) <= 165);
  assert.ok(metaHtmlLen(desc) >= 80);
});

test('meta-fit: 全部语种的工具页、法务页、首页 title/description 都在 20–65 / 80–165', () => {
  for (const locale of ALL_LANGS) {
    const d = messages(locale);
    for (const raw of tools) {
      if (raw.locales && raw.locales.length && !raw.locales.includes(locale)) continue;
      const copy = toolCopy(locale, raw.slug);
      const tool = copy ? { ...raw, ...copy } : raw;
      const title = fitMetaTitle(tool.title);
      const desc = fitMetaDescription(tool.description, { extras: [d.home.youGet1, d.meta.homeDescription] });
      assert.ok(metaHtmlLen(title) >= 20 && metaHtmlLen(title) <= 65, `${locale}/${tool.slug} title ${metaHtmlLen(title)}: ${title}`);
      assert.ok(metaHtmlLen(desc) >= 80 && metaHtmlLen(desc) <= 165, `${locale}/${tool.slug} desc ${metaHtmlLen(desc)}`);
    }
    for (const [titleRaw, descRaw] of [
      [d.meta.privacyTitle, d.meta.privacyDescription],
      [d.meta.termsTitle, d.meta.termsDescription],
    ]) {
      const title = fitMetaTitle(titleRaw, { shortSuffixes: [HOST] });
      const desc = fitMetaDescription(descRaw, { extras: [d.home.youGet1, d.meta.homeDescription] });
      assert.ok(metaHtmlLen(title) >= 20 && metaHtmlLen(title) <= 65, `${locale} legal title ${metaHtmlLen(title)}: ${title}`);
      assert.ok(metaHtmlLen(desc) >= 80 && metaHtmlLen(desc) <= 165, `${locale} legal desc ${metaHtmlLen(desc)}`);
    }
    const homeTitle = fitMetaTitle(d.meta.homeTitle);
    const homeDesc = fitMetaDescription(d.meta.homeDescription, { extras: [d.home.tagline, d.home.youGet1] });
    assert.ok(metaHtmlLen(homeTitle) >= 20 && metaHtmlLen(homeTitle) <= 65, `${locale} home title ${metaHtmlLen(homeTitle)}`);
    assert.ok(metaHtmlLen(homeDesc) >= 80 && metaHtmlLen(homeDesc) <= 165, `${locale} home desc ${metaHtmlLen(homeDesc)}`);
  }
});

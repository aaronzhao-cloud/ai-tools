import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ALL_LANGS } from '../src/i18n/config.ts';
import { guideMeta } from '../src/lib/guide-meta.ts';

const root = path.resolve(import.meta.dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

test('guide: standalone /how-it-works inner page with real screenshots + FAQ schema (all locales)', () => {
  const route = read('src/pages/[...slug].astro');
  // 每个语种都生成 /how-it-works（locale 前缀复用现有路由）
  assert.match(route, /\/how-it-works`\.replace/);
  assert.match(route, /kind: 'guide'/);
  assert.match(route, /<GuidePage locale=\{locale\} \/>/);
  assert.ok(route.includes("'@type': 'FAQPage'"));
  assert.ok(route.includes('guideFaqs'));

  const guide = read('src/components/GuidePage.astro');
  // 真工具截图：页面引用的每张图都必须在 public 下真实存在
  const shots = [...guide.matchAll(/'\/guide\/([a-z0-9-]+\.jpg)'/g)].map((m) => m[1]);
  assert.ok(shots.length >= 8, `expected at least 8 screenshots, got ${shots.length}`);
  for (const f of shots) assert.ok(fs.existsSync(path.join(root, 'public/guide', f)), `missing public/guide/${f}`);
  // 每个工具都有步骤 + 可展开 FAQ
  assert.ok(guide.includes('tool.steps.map'));
  assert.ok(guide.includes('tool.faq.map'));
  // 首页不再放 How it works 文字块，导航/页脚改指内页
  const home = read('src/components/Home.astro');
  assert.ok(!home.includes('id="how"'));
  const layout = read('src/layouts/BaseLayout.astro');
  assert.ok(!layout.includes("/#how"));
  assert.ok(layout.includes("/how-it-works/"));
});

test('guide meta: every locale how-it-works page keeps title 20-65 and description 80-165', () => {
  for (const code of ALL_LANGS) {
    const file = code === 'en' ? 'src/i18n/messages/en.json' : `src/i18n/messages/${code}.json`;
    const d = JSON.parse(read(file));
    const meta = guideMeta(code, d, 'Aivista');
    assert.ok(meta.title.length >= 20 && meta.title.length <= 65, `${code} title length ${meta.title.length}: ${meta.title}`);
    assert.ok(meta.description.length >= 80 && meta.description.length <= 165, `${code} description length ${meta.description.length}`);
  }
});

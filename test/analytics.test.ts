import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

test('analytics: GA4 script + content_group on every page layout', () => {
  const src = read('src/layouts/BaseLayout.astro');
  assert.match(src, /googletagmanager\.com\/gtag\/js\?id=/);
  assert.match(src, /content_group:\s*pageType/);
  for (const t of ["pageType = 'home'", "pageType = 'tool'", "pageType = 'page'"]) assert.ok(src.includes(t), t);
  assert.ok(src.includes('PUBLIC_GA_ID'));
  const site = read('src/config/site.ts');
  assert.match(site, /gaId:\s*'G-[A-Z0-9]{6,}'/);
});

test('analytics: full tool funnel events wired in BaseLayout', () => {
  const src = read('src/layouts/BaseLayout.astro');
  for (const ev of [
    'tool_view', 'tool_start', 'tool_click', 'tool_copy', 'tool_download', 'file_upload',
    'link_click', 'faq_open', 'js_error', 'asset_error', 'api_error', 'page_slow',
  ]) {
    assert.ok(src.includes(`'${ev}'`), `BaseLayout should track ${ev}`);
  }
  assert.ok(src.includes("closest('[data-tool]')"));
  assert.ok(src.includes('HTMLAnchorElement'));
  assert.ok(src.includes('__ctDl'), 'programmatic downloads must be deduped');
  assert.ok(src.includes("url.protocol === 'blob:'"), 'blob links must not fire link_click');
  assert.ok(src.includes('max=') === false);
});

test('analytics: tool pages carry data-tool/category/mode and tracked sections', () => {
  const tp = read('src/components/ToolPage.astro');
  assert.ok(tp.includes('data-tool={tool.slug}'));
  assert.ok(tp.includes('data-tool-category={tool.category}'));
  assert.ok(tp.includes('data-tool-mode='));
  for (const s of ['how', 'faq', 'related']) assert.ok(tp.includes(`data-track-section="${s}"`), `ToolPage section ${s}`);
  const home = read('src/components/Home.astro');
  assert.ok(home.includes('data-track-section="tool_list"'));
  assert.ok(home.includes('data-track-section="how"'));
});

test('adsense: aivista.app has AdSense script, account meta and ads.txt', () => {
  const site = read('src/config/site.ts');
  assert.ok(site.includes('adsEnabled: true'));
  assert.ok(site.includes("adsenseClientId: 'ca-pub-4539828417898921'"));
  const layout = read('src/layouts/BaseLayout.astro');
  assert.ok(layout.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='));
  assert.ok(layout.includes('google-adsense-account'));
  const ads = read('public/ads.txt').trim();
  assert.equal(ads, 'google.com, pub-4539828417898921, DIRECT, f08c47fec0942fa0');
});

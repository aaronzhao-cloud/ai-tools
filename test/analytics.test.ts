import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

test('analytics: GA4 consent-gated + content_group on every page layout (v54)', () => {
  const src = read('src/layouts/BaseLayout.astro');
  // 不再直接加载 gtag.js；默认 denied，同意后由 /cookie-consent.js 动态加载并 config(content_group)
  assert.doesNotMatch(src, /<script[^>]+googletagmanager\.com\/gtag\/js/);
  assert.match(src, /gtag\('consent',\s*'default'/);
  assert.match(src, /analytics_storage:\s*'denied'/);
  assert.match(src, /window\.__AV_GA4__\s*=\s*gaId/);
  assert.match(src, /window\.__AV_GA_GROUP__\s*=\s*pageType/);
  assert.match(src, /\/cookie-consent\.js\?v=\d+/);
  assert.match(src, /data-cookie-settings/);
  const consent = read('public/cookie-consent.js');
  assert.match(consent, /content_group/);
  assert.match(consent, /googletagmanager\.com\/gtag\/js\?id=/);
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
  assert.ok(!home.includes('id="how"'), 'home no longer carries the how section');
  const guide = read('src/components/GuidePage.astro');
  for (const s of ['guide_live', 'guide_privacy', 'guide_tools']) assert.ok(guide.includes(`data-track-section="${s}"`), `GuidePage section ${s}`);
});

test('adsense: aivista.app has consent-gated AdSense, account meta and ads.txt', () => {
  const site = read('src/config/site.ts');
  assert.ok(site.includes('adsEnabled: true'));
  assert.ok(site.includes("adsenseClientId: 'ca-pub-4539828417898921'"));
  const layout = read('src/layouts/BaseLayout.astro');
  // 不直接加载 adsbygoogle.js：只有营销同意后由 /cookie-consent.js 注入
  assert.doesNotMatch(layout, /<script[^>]+pagead2\.googlesyndication\.com/);
  assert.ok(layout.includes('window.__AV_ADS_CLIENT__ = adsClient'));
  assert.ok(layout.includes('google-adsense-account'));
  const consent = read('public/cookie-consent.js');
  assert.ok(consent.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='));
  const ads = read('public/ads.txt').trim();
  assert.equal(ads, 'google.com, pub-4539828417898921, DIRECT, f08c47fec0942fa0');
});

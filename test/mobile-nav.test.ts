import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

test('mobile header hides the How-it-works link so the nav fits a 390px viewport', () => {
  const layout = fs.readFileSync(path.join(root, 'src/layouts/BaseLayout.astro'), 'utf8');
  assert.match(layout, /class="nav-how"[^>]*href=\{href\(locale, '\/how-it-works\/'\)\}/);
  const css = fs.readFileSync(path.join(root, 'src/styles/global.css'), 'utf8');
  const mobile = css.slice(css.indexOf('@media (max-width: 640px)'));
  assert.match(mobile, /header\.site nav > a\.nav-how \{ display: none; \}/);
  assert.match(mobile, /header\.site nav \{ gap: 0; min-width: 0; \}/);
});

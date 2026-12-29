import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

test('hreflang: pages default to their own locale instead of claiming every locale exists', () => {
  const src = fs.readFileSync(path.join(root, 'src/layouts/BaseLayout.astro'), 'utf8');
  assert.match(src, /Astro\.props\.availableLocales \?\? \[locale\]/);
  assert.doesNotMatch(src, /Astro\.props\.availableLocales \?\? ALL_LANGS/);
});

test('hreflang: standalone English guides do not declare localized alternates', () => {
  for (const rel of ['src/pages/gvisor/guide.astro', 'src/pages/alternatives/[slug].astro', 'src/pages/claude-code/guide.astro']) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.doesNotMatch(src, /availableLocales=\{ALL_LANGS\}/, rel);
  }
});

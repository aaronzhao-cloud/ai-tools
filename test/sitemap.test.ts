import test from 'node:test';
import assert from 'node:assert/strict';
import { includeInSitemap } from '../src/lib/sitemap-filter.ts';

const hub = { movedSlugs: [], isSingleSite: false };
const opts = (p: string) => includeInSitemap(p, hub);

test('sitemap: English noindex terms/privacy pages are excluded', () => {
  assert.equal(opts('https://aivista.app/terms/'), false);
  assert.equal(opts('https://aivista.app/terms'), false);
  assert.equal(opts('https://aivista.app/privacy/'), false);
  assert.equal(opts('https://aivista.app/privacy'), false);
});

test('sitemap: localized legal pages and normal pages stay included', () => {
  assert.equal(opts('https://aivista.app/ja/terms/'), true);
  assert.equal(opts('https://aivista.app/zh/privacy/'), true);
  assert.equal(opts('https://aivista.app/pricing/'), true);
  assert.equal(opts('https://aivista.app/how-it-works/'), true);
  assert.equal(opts('https://aivista.app/ja/how-it-works/'), true);
});

test('sitemap: moved tool slugs remain excluded', () => {
  assert.equal(includeInSitemap('https://aivista.app/merge-pdf/', { movedSlugs: ['merge-pdf'], isSingleSite: false }), false);
  assert.equal(includeInSitemap('https://aivista.app/pricing/', { movedSlugs: ['merge-pdf'], isSingleSite: false }), true);
});
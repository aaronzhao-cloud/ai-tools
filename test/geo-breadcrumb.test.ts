import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

test('tool page JSON-LD includes BreadcrumbList (home -> tool) alongside SoftwareApplication + FAQPage', () => {
  const src = fs.readFileSync(path.join(root, 'src/pages/[...slug].astro'), 'utf8');
  assert.match(src, /'@type': 'BreadcrumbList'/);
  assert.match(src, /itemListElement:/);
  assert.match(src, /position: 1/);
  assert.match(src, /position: 2/);
  const dist = path.join(root, 'dist');
  if (fs.existsSync(dist)) {
    const en = fs.readFileSync(path.join(dist, 'date-calculator/index.html'), 'utf8');
    const m = en.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(m, 'json-ld script missing');
    const data = JSON.parse(m![1]!);
    const graph = data['@graph'] as Array<Record<string, unknown>>;
    const bc = graph.find((x) => x['@type'] === 'BreadcrumbList');
    assert.ok(bc, 'BreadcrumbList missing in built page');
    const items = bc!.itemListElement as Array<Record<string, unknown>>;
    assert.equal(items.length, 2);
    assert.equal(items[0].position, 1);
    assert.equal(items[1].position, 2);
    assert.match(String(items[1].item), /\/date-calculator\/$/);
    // localized page: home item carries the locale prefix
    const id = fs.readFileSync(path.join(dist, 'id/date-calculator/index.html'), 'utf8');
    assert.match(id, /"@type":"BreadcrumbList"/);
    assert.match(id, /"item":"https:\/\/aivista\.app\/id\/?"/);
  }
});

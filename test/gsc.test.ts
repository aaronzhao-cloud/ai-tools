import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { onRequest } from '../functions/googleb81d54863f46ca2a.html.js';

const root = path.resolve(import.meta.dirname, '..');
const TOKEN = 'googleb81d54863f46ca2a.html';
const BODY = `google-site-verification: ${TOKEN}`;

test('gsc: verification file exists in public/ with the exact Google body', () => {
  const file = fs.readFileSync(path.join(root, 'public', TOKEN), 'utf8');
  assert.equal(file, BODY);
});

test('gsc: Pages Function answers the .html URL with 200 and the same body', async () => {
  const res = await onRequest();
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /^text\/html/);
  assert.equal(await res.text(), BODY);
});

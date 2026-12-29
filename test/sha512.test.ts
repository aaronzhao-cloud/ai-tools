import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import {
  ALGORITHMS,
  ALGORITHM_BY_ID,
  COLLISION_ROWS,
  GOAL_RECOMMENDATIONS,
  KNOWN_VECTORS,
  SELECTOR_GOALS,
  SHA512_PAPER,
  SHA512_STEPS,
  USE_CASES,
  VECTOR_PRESETS,
  compareSha512Checksum,
  formatDigest,
  hexToBase64,
  normalizeSha512Checksum,
  summarizeUseCases,
} from '../src/lib/sha512.ts';
import { toolBySlug } from '../src/data/tools.ts';

const root = new URL('../', import.meta.url);
const read = (rel: string) => readFileSync(new URL(rel, root), 'utf8');

test('sha512: tool is registered as a guide-only page with valid SEO lengths', () => {
  const tool = toolBySlug('sha-512');
  assert.ok(tool, 'tool entry exists');
  assert.equal(tool!.guideOnly, true);
  assert.equal(tool!.locales?.join(','), 'en');
  assert.equal(tool!.updated, '2026-12-29');
  assert.ok(tool!.title.length >= 55 && tool!.title.length <= 60, `title length ${tool!.title.length}`);
  assert.ok(tool!.description.length >= 140 && tool!.description.length <= 160, `description length ${tool!.description.length}`);
  assert.ok(tool!.faq.length >= 8);
  assert.ok(tool!.faq.every((f) => f.q.length > 8 && f.a.length > 60));
  assert.ok(existsSync(new URL('src/pages/sha-512/guide.astro', root)));
  assert.ok(existsSync(new URL('src/components/tools/Sha512Tool.astro', root)));
  assert.ok(existsSync(new URL('src/components/tools/Sha512Guide.astro', root)));
  const toolPage = read('src/components/ToolPage.astro');
  assert.match(toolPage, /import Sha512Tool from '\.\/tools\/Sha512Tool\.astro';/);
  assert.match(toolPage, /'sha-512': Sha512Tool/);
});

test('sha512: paper facts and 80-step collision table match ePrint 2026/3595', () => {
  assert.equal(SHA512_PAPER.url, 'https://eprint.iacr.org/2026/3595');
  assert.equal(SHA512_PAPER.approved, '2026-12-25');
  assert.deepEqual(SHA512_STEPS, { total: 80, practical: 38, theoretical: 39, untouched: 42, previousPractical: 36 });
  assert.equal(COLLISION_ROWS.length, 4);
  const bySteps = Object.fromEntries(COLLISION_ROWS.map((r) => [r.steps, r]));
  assert.match(bySteps[37].time, /2\^52\.39/);
  assert.equal(bySteps[37].memory, '99.29 MiB');
  assert.match(bySteps[38].time, /2\^53\.58/);
  assert.equal(bySteps[38].memory, '7.06 GiB');
  assert.equal(bySteps[38].kind, 'practical');
  assert.match(bySteps[39].time, /2\^93\.01/);
  assert.equal(bySteps[39].memory, '40 MiB');
  assert.equal(bySteps[39].kind, 'theoretical');
  assert.equal(bySteps[80].kind, 'full');
  assert.equal(bySteps[80].steps, SHA512_STEPS.total);
  assert.equal(SHA512_STEPS.total - SHA512_STEPS.practical, 42);
});

test('sha512: use-case triage covers real uses and summarizes correctly', () => {
  assert.equal(USE_CASES.length, 8);
  assert.equal(new Set(USE_CASES.map((u) => u.id)).size, 8);
  const statuses = USE_CASES.map((u) => u.status);
  assert.equal(statuses.filter((s) => s === 'safe').length, 5);
  assert.equal(statuses.filter((s) => s === 'watch').length, 1);
  assert.equal(statuses.filter((s) => s === 'change').length, 2);
  const ssh = USE_CASES.find((u) => u.id === 'ssh')!;
  assert.equal(ssh.status, 'safe');
  assert.match(ssh.detail, /RFC 8032/);
  const shadow = USE_CASES.find((u) => u.id === 'shadow')!;
  assert.equal(shadow.status, 'change');
  assert.match(shadow.detail, /sha512crypt/);
  const raw = USE_CASES.find((u) => u.id === 'raw-password')!;
  assert.match(raw.action, /Argon2id/);

  assert.deepEqual(summarizeUseCases([]).tone, 'empty');
  assert.equal(summarizeUseCases(['ssh']).tone, 'safe');
  assert.match(summarizeUseCases(['ssh', 'checksum']).headline, /No action needed/);
  assert.equal(summarizeUseCases(['signing']).tone, 'watch');
  const shadowOnly = summarizeUseCases(['shadow']);
  assert.equal(shadowOnly.tone, 'change');
  assert.match(shadowOnly.headline, /not because of this collision paper/i);
  const mixed = summarizeUseCases(['ssh', 'shadow']);
  assert.equal(mixed.tone, 'change');
  assert.equal(mixed.safe, 1);
  assert.equal(mixed.change, 1);
  assert.match(mixed.headline, /no action from the collision paper/i);
});

test('sha512: known vectors match Node crypto for SHA-512, SHA-256 and SHA-384', () => {
  assert.deepEqual(VECTOR_PRESETS, Object.keys(KNOWN_VECTORS));
  for (const text of VECTOR_PRESETS) {
    for (const alg of ['SHA-512', 'SHA-256', 'SHA-384'] as const) {
      const expected = createHash(alg.toLowerCase().replace('-', '')).update(text).digest('hex');
      assert.equal(KNOWN_VECTORS[text][alg], expected, `${alg} vector for ${JSON.stringify(text)}`);
    }
  }
});

test('sha512: digest formatting (hex, uppercase, base64) is correct', () => {
  const hex = KNOWN_VECTORS.abc['SHA-512'];
  assert.equal(formatDigest(hex, 'hex', false), hex);
  assert.equal(formatDigest(hex, 'hex', true), hex.toUpperCase());
  assert.equal(formatDigest(hex, 'base64', false), '3a81oZNherrMQXNJriBBMRLm+k6JqX6iCp7u5ktV05ohkpkqJ0/BqDa6PCOj/uu9RU1EI2Q86A4qmslPpUyknw==');
  assert.equal(hexToBase64(hex), formatDigest(hex, 'base64', false));
  assert.equal(hexToBase64('zz'), '');
});

test('sha512: checksum parsing accepts hex, spaced hex, SHA512SUMS lines, BSD lines and Base64', () => {
  const hex = KNOWN_VECTORS.abc['SHA-512'];
  const upper = hex.toUpperCase();
  const spaced = upper.match(/.{1,8}/g)!.join(' ');
  assert.deepEqual(normalizeSha512Checksum(hex), { hex, format: 'hex' });
  assert.deepEqual(normalizeSha512Checksum(upper), { hex, format: 'hex' });
  assert.deepEqual(normalizeSha512Checksum(spaced), { hex, format: 'hex' });
  assert.deepEqual(normalizeSha512Checksum(`${upper}  abc.txt`), { hex, format: 'hex' });
  assert.deepEqual(normalizeSha512Checksum(`${hex} *abc.txt`), { hex, format: 'hex' });
  assert.deepEqual(normalizeSha512Checksum(`SHA512 (abc.txt) = ${upper}`), { hex, format: 'hex' });
  assert.deepEqual(normalizeSha512Checksum(hexToBase64(hex)), { hex, format: 'base64' });
  assert.deepEqual(normalizeSha512Checksum('not a hash'), { hex: null, format: 'invalid' });
  assert.deepEqual(normalizeSha512Checksum(''), { hex: null, format: 'invalid' });

  assert.equal(compareSha512Checksum(hex, hex), 'match');
  assert.equal(compareSha512Checksum(`${upper}  abc.txt`, hex), 'match');
  assert.equal(compareSha512Checksum(hexToBase64(hex), hex), 'match');
  assert.equal(compareSha512Checksum('0'.repeat(128), hex), 'mismatch');
  assert.equal(compareSha512Checksum('abc', hex), 'invalid');
});

test('sha512: 7 algorithms compared and every selector goal maps to a valid pick', () => {
  assert.equal(ALGORITHMS.length, 7);
  assert.deepEqual(ALGORITHMS.map((a) => a.id), ['sha512', 'sha256', 'sha384', 'sha512-256', 'sha3-512', 'blake3', 'argon2id']);
  assert.equal(ALGORITHM_BY_ID.sha512.rounds, '80');
  assert.equal(ALGORITHM_BY_ID.sha512.block, '1024-bit block');
  assert.equal(ALGORITHM_BY_ID['sha3-512'].rounds, '24');
  assert.equal(ALGORITHM_BY_ID.argon2id.standard, 'RFC 9106 (PHC winner)');
  assert.equal(SELECTOR_GOALS.length, 6);
  for (const goal of SELECTOR_GOALS) {
    const rec = GOAL_RECOMMENDATIONS[goal.id];
    assert.ok(rec, `recommendation for ${goal.id}`);
    assert.ok(ALGORITHM_BY_ID[rec.pick], `pick ${rec.pick} exists in table`);
    assert.ok(rec.why.length > 60);
    assert.ok(rec.avoid.length > 2);
  }
  assert.equal(GOAL_RECOMMENDATIONS.general.pick, 'sha256');
  assert.equal(GOAL_RECOMMENDATIONS.fips.pick, 'sha256');
  assert.equal(GOAL_RECOMMENDATIONS.diversity.pick, 'sha3-512');
  assert.equal(GOAL_RECOMMENDATIONS.password.pick, 'argon2id');
  assert.equal(GOAL_RECOMMENDATIONS.speed.pick, 'blake3');
  assert.equal(GOAL_RECOMMENDATIONS.tls.pick, 'sha384');
});

test('sha512: main page has no FAQ/How-it-works blocks, guide has FAQPage and Breadcrumb JSON-LD', () => {
  const tool = read('src/components/tools/Sha512Tool.astro');
  assert.doesNotMatch(tool, /<h2[^>]*>\s*(FAQ|How it works|Frequently asked)/i);
  assert.match(tool, /id="sha-verdict"/);
  assert.match(tool, /id="sha-triage"/);
  assert.match(tool, /id="sha-hash"/);
  assert.match(tool, /id="sha-pick"/);
  assert.match(tool, /href="\/sha-512\/guide\/"/);
  assert.match(tool, /crypto|subtle\.digest/);
  const guide = read('src/pages/sha-512/guide.astro');
  assert.match(guide, /FAQPage/);
  assert.match(guide, /BreadcrumbList/);
  assert.match(guide, /canonical/);
  assert.match(guide, /sha-512\/guide\//);
  const guideComp = read('src/components/tools/Sha512Guide.astro');
  assert.match(guideComp, /eprint\.iacr\.org\/2026\/3595/);
  assert.match(guideComp, /href="\/sha-512\/"/);
  assert.match(guideComp, /SHA512_VERIFIED/);
});

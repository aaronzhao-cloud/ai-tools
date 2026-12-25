import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  DEFAULT_INPUT,
  SANDBOX_OPTIONS,
  SANDBOX_PRESETS,
  COMPARE_ROWS,
  SANDBOX_SOURCES,
  pickSandbox,
  scoreSandboxes,
} from '../src/lib/sandbox.ts';
import { toolBySlug } from '../src/data/tools.ts';

const read = (p: string) => readFileSync(p, 'utf8');

test('sandbox: default answers pick gVisor, managed API runner-up', () => {
  const res = pickSandbox(DEFAULT_INPUT);
  assert.equal(res.top.id, 'gvisor');
  assert.equal(res.top.score, 89);
  assert.equal(res.runnerUp.id, 'managed');
  assert.equal(res.runnerUp.score, 84);
  assert.equal(res.ranking.length, 5);
  assert.equal(res.reasons.length, 3);
  for (const r of res.reasons) assert.ok(r.length > 20);
});

test('sandbox: scores are 0-100, sorted and cover all five options', () => {
  const ranking = scoreSandboxes(DEFAULT_INPUT);
  assert.deepEqual(ranking.map((r) => r.id).sort(), ['docker', 'firecracker', 'gvisor', 'kata', 'managed']);
  for (let i = 0; i < ranking.length; i++) {
    assert.ok(ranking[i].score >= 0 && ranking[i].score <= 100);
    if (i > 0) assert.ok(ranking[i - 1].raw >= ranking[i].raw);
  }
});

test('sandbox: quick presets land on the intended engine', () => {
  const expected: Record<string, string> = {
    'llm-vm': 'gvisor',
    'bare-metal': 'firecracker',
    'k8s-gpu': 'kata',
    'no-ops': 'managed',
  };
  for (const p of SANDBOX_PRESETS) {
    const res = pickSandbox(p.input);
    assert.equal(res.top.id, expected[p.id], `preset ${p.id} → ${res.top.id}`);
    assert.ok(res.top.score >= 89, `preset ${p.id} score ${res.top.score}`);
  }
});

test('sandbox: KVM penalty and untrusted-code penalty work', () => {
  const onVm = scoreSandboxes({ host: 'vm', trust: 'llm', runtime: 'simple', priority: 'isolation' });
  const onMetal = scoreSandboxes({ host: 'baremetal', trust: 'llm', runtime: 'simple', priority: 'isolation' });
  const fcVm = onVm.find((r) => r.id === 'firecracker')!;
  const fcMetal = onMetal.find((r) => r.id === 'firecracker')!;
  assert.ok(fcMetal.score - fcVm.score >= 10);

  const dockerMulti = scoreSandboxes({ host: 'baremetal', trust: 'multitenant', runtime: 'simple', priority: 'isolation' });
  const dockerLlM = scoreSandboxes({ host: 'baremetal', trust: 'llm', runtime: 'simple', priority: 'isolation' });
  assert.ok(dockerMulti.find((r) => r.id === 'docker')!.score < 55);
  assert.ok(dockerLlM.find((r) => r.id === 'docker')!.score < 60);
  assert.ok(dockerMulti.find((r) => r.id === 'docker')!.score <= dockerLlM.find((r) => r.id === 'docker')!.score);
});

test('sandbox: GPU workload rules out Firecracker, favours gVisor and Kata', () => {
  const gpu = scoreSandboxes({ host: 'baremetal', trust: 'llm', runtime: 'gpu', priority: 'compat' });
  const fc = gpu.find((r) => r.id === 'firecracker')!;
  const gv = gpu.find((r) => r.id === 'gvisor')!;
  const kata = gpu.find((r) => r.id === 'kata')!;
  assert.equal(gpu[0].id, 'kata');
  assert.ok(fc.score < 75);
  assert.ok(gv.score > fc.score);
  assert.ok(kata.score > gv.score);
});

test('sandbox: data tables are complete', () => {
  for (const row of COMPARE_ROWS) {
    for (const o of SANDBOX_OPTIONS) assert.ok(row.values[o.id].length >= 2, `${row.label}/${o.id}`);
  }
  assert.ok(SANDBOX_SOURCES.length >= 8);
  for (const s of SANDBOX_SOURCES) assert.match(s.url, /^https:\/\//);
  assert.equal(SANDBOX_OPTIONS.length, 5);
});

test('gvisor tool registered as a guide-only task page with fresh copy', () => {
  const tool = toolBySlug('gvisor')!;
  assert.ok(tool, 'toolBySlug gvisor should exist');
  assert.equal(tool.guideOnly, true);
  assert.equal(tool.updated, '2026-12-25');
  assert.ok(tool.title.length >= 55 && tool.title.length <= 60, `title length ${tool.title.length}`);
  assert.ok(tool.description.length >= 140 && tool.description.length <= 160, `desc length ${tool.description.length}`);
  assert.match(tool.title, /gVisor vs Firecracker/);
  assert.ok(tool.faq.length >= 10);
  for (const f of tool.faq) assert.ok(f.a.length > 60, f.q);

  const tp = read('src/components/ToolPage.astro');
  assert.match(tp, /'gvisor':\s*GvisorSandboxPicker/);
  assert.ok(existsSync('src/pages/gvisor/guide.astro'));
  assert.ok(existsSync('src/components/tools/GvisorSandboxGuide.astro'));
});

test('gvisor main page has no visible FAQ/How-it-works blocks; guide does', () => {
  const main = read('src/components/tools/GvisorSandboxPicker.astro');
  const visible = main.split('<style>')[0];
  assert.ok(!/How it works/i.test(visible));
  assert.ok(!/\bFAQ\b/.test(visible));
  assert.ok(!/Questions/.test(visible));
  assert.match(main, /Copy my pick/);
  assert.match(main, /Copy link to these answers/);
  assert.match(main, /sb-preset/);
  assert.match(main, /sb-rank/);
  for (const id of ['sb-strip-name', 'sb-strip-score', 'sb-strip-run', 'sb-r-title', 'sb-tagline', 'sb-score-num', 'sb-badge', 'sb-license', 'sb-why', 'sb-runner-name', 'sb-runner-score', 'sb-runner-note', 'sb-setup', 'sb-caution', 'sb-srcline', 'sb-rank', 'sb-copy-state']) {
    assert.ok(main.includes(`id="${id}"`), `missing id=${id}`);
  }

  const guide = read('src/components/tools/GvisorSandboxGuide.astro');
  assert.match(guide, /How the score works/);
  assert.match(guide, /Frequently asked questions/);
  assert.match(guide, /id="sources"/);

  const guidePage = read('src/pages/gvisor/guide.astro');
  assert.match(guidePage, /'@type': 'FAQPage'/);
  assert.match(guidePage, /'@type': 'BreadcrumbList'/);
});
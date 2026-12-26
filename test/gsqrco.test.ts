import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  GSQ_DEFAULT_QUERY,
  GSQ_FAMILIES,
  GSQ_MODELS,
  buildGsqCommand,
  fmtGB,
  gsqCandidate,
  normalizeGsqQuery,
  pickGsqBuilds,
  summarizePick,
} from '../src/lib/gsqrco.ts';
import { toolBySlug } from '../src/data/tools.ts';

const root = new URL('../', import.meta.url);
const modelById = (id: string) => GSQ_MODELS.find((m) => m.id === id)!;

test('gsqrco: 8 official releases and 33 builds are registered with valid numbers', () => {
  assert.equal(GSQ_MODELS.length, 8);
  assert.equal(GSQ_MODELS.reduce((sum, m) => sum + m.builds.length, 0), 33);
  const seen = new Set<string>();
  for (const model of GSQ_MODELS) {
    assert.match(model.cardUrl, /^https:\/\/huggingface\.co\/ISTA-DASLab\//);
    assert.ok(model.builds.length >= 1);
    assert.ok(model.sharedNote.length > 30);
    for (const build of model.builds) {
      const key = `${model.id}:${build.id}`;
      assert.ok(!seen.has(key), `unique build ${key}`);
      seen.add(key);
      assert.ok(build.bpw > 1 && build.bpw < 6, `${key} bpw`);
      assert.ok(build.gpuGB > 0, `${key} GPU size`);
      assert.ok(build.fileGB > 0, `${key} file size`);
      assert.ok(build.gpuGB <= build.fileGB + 1e-9, `${key} GPU <= file size`);
      assert.ok(build.recoveryPct > 90 && build.recoveryPct <= 101, `${key} retention`);
      assert.ok(build.taskAvg > 60);
      assert.ok(build.benchSet.length > 3);
    }
  }
});

test('gsqrco: default 16 GB with 2 GB headroom picks Qwen3.8-27B IQ3_S and flags Qwen4 IQ3_XXS as 0.03 GB over', () => {
  const picks = pickGsqBuilds(GSQ_DEFAULT_QUERY);
  assert.equal(picks.budgetGB, 14);
  assert.equal(picks.fits[0].model.id, 'qwen3.8-27b');
  assert.equal(picks.fits[0].build.id, 'IQ3_S');
  assert.equal(picks.fits[0].neededGB, 11.8);
  assert.equal(picks.fits[0].build.recoveryPct, 99.8);
  assert.ok(picks.fits.every((c) => c.fit));
  const near = picks.nearMisses[0];
  assert.equal(near.model.id, 'qwen4-35b-a3b');
  assert.equal(near.build.id, 'IQ3_XXS');
  assert.equal(near.overByGB, 0.03);
  assert.equal(picks.alsoFits[0].model.id, 'muse-glimmer-1.5-30b');
  assert.ok(picks.alsoFits.every((c) => c.model.id !== picks.fits[0].model.id));
});

test('gsqrco: known GPU / headroom thresholds resolve to the right build', () => {
  const noHeadroom = pickGsqBuilds({ vramGB: 16, headroomGB: 0 });
  assert.equal(noHeadroom.fits[0].model.id, 'qwen4-35b-a3b');
  assert.equal(noHeadroom.fits[0].build.id, 'IQ3_XXS');
  assert.equal(noHeadroom.fits[0].build.recoveryPct, 100.2);

  const twelve = pickGsqBuilds({ vramGB: 12, headroomGB: 2 });
  assert.equal(twelve.budgetGB, 10);
  assert.equal(twelve.fits[0].model.id, 'muse-glimmer-1.5-30b');
  assert.equal(twelve.fits[0].build.id, 'IQ3_XXS');

  const twelveRaw = pickGsqBuilds({ vramGB: 12, headroomGB: 0 });
  assert.equal(twelveRaw.fits[0].model.id, 'qwen3.8-27b');
  assert.equal(twelveRaw.fits[0].build.id, 'IQ3_S');

  const eight = pickGsqBuilds({ vramGB: 8, headroomGB: 0 });
  assert.equal(eight.fits.length, 0);
  assert.equal(eight.smallest?.model.id, 'inkling-2-mini');
  assert.equal(eight.smallest?.build.id, 'IQ2_S');
  assert.equal(eight.smallest?.neededGB, 8.05);

  const twentyFour = pickGsqBuilds({ vramGB: 24, headroomGB: 2 });
  assert.equal(twentyFour.fits[0].model.id, 'qwen4-35b-a3b');
  assert.equal(twentyFour.fits[0].build.id, 'Q4_K_S');
  assert.equal(twentyFour.fits[0].build.recoveryPct, 100.6);
});

test('gsqrco: sorts and family filters are deterministic', () => {
  const smallest = pickGsqBuilds({ vramGB: 16, headroomGB: 2, sort: 'smallest' });
  assert.equal(smallest.fits[0].model.id, 'inkling-2-mini');
  assert.equal(smallest.fits[0].build.id, 'IQ2_S');

  const largest = pickGsqBuilds({ vramGB: 16, headroomGB: 2, sort: 'largest' });
  assert.equal(largest.fits[0].model.id, 'qwen4-35b-a3b');
  assert.equal(largest.fits[0].build.id, 'Q3_K_XXS');

  const qwen = pickGsqBuilds({ vramGB: 16, headroomGB: 2, family: 'qwen' });
  assert.ok(qwen.fits.length > 0);
  assert.ok(qwen.fits.every((c) => c.model.family === 'qwen'));
  assert.equal(qwen.fits[0].model.id, 'qwen3.8-27b');
  assert.ok(GSQ_FAMILIES.some((f) => f.value === 'qwen'));
});

test('gsqrco: vision projector is added to the VRAM budget only when requested', () => {
  const base = pickGsqBuilds({ vramGB: 16, headroomGB: 2 });
  const vision = pickGsqBuilds({ vramGB: 16, headroomGB: 2, includeVision: true });
  const q = modelById('qwen3.8-27b');
  const qBuild = q.builds.find((b) => b.id === 'IQ3_S')!;
  assert.equal(gsqCandidate(q, qBuild, { vramGB: 16, headroomGB: 2, includeVision: false }).neededGB, 11.8);
  assert.equal(gsqCandidate(q, qBuild, { vramGB: 16, headroomGB: 2, includeVision: true }).neededGB, 12.7);
  const muse = gsqCandidate(modelById('muse-glimmer-1.5-30b'), modelById('muse-glimmer-1.5-30b').builds[2], { vramGB: 16, headroomGB: 2, includeVision: true });
  assert.equal(muse.neededGB, 13.79);
  assert.ok(vision.fits.length <= base.fits.length);
  // Coder card lists no projector, so its size does not change.
  const coder = modelById('qwen3.8-flash-next-coder');
  assert.equal(gsqCandidate(coder, coder.builds[0], { vramGB: 48, headroomGB: 0, includeVision: true }).neededGB, 29.6);
});

test('gsqrco: total download includes required shared lookup tables', () => {
  const q4 = modelById('qwen4-35b-a3b');
  const q4c = gsqCandidate(q4, q4.builds.find((b) => b.id === 'IQ3_XXS')!, { vramGB: 16, headroomGB: 0, includeVision: false });
  assert.equal(q4c.downloadGB, 15.54);
  assert.equal(q4c.totalDownloadGB, 56.5);
  const ds = modelById('deepseek-v4.1-flash-1214');
  const dsc = gsqCandidate(ds, ds.builds[0], { vramGB: 256, headroomGB: 0, includeVision: false });
  assert.equal(dsc.neededGB, 103.84);
  assert.equal(dsc.totalDownloadGB, 214.44);
  const flash = modelById('qwen3.8-flash-next');
  const fc = gsqCandidate(flash, flash.builds.find((b) => b.id === 'IQ3_S')!, { vramGB: 64, headroomGB: 0, includeVision: false });
  assert.equal(fc.neededGB, 54.8);
  assert.equal(fc.totalDownloadGB, 83.6);
  const coder = modelById('qwen3.8-flash-next-coder');
  assert.equal(gsqCandidate(coder, coder.builds[0], { vramGB: 48, headroomGB: 0, includeVision: false }).totalDownloadGB, 58.4);
});

test('gsqrco: query normalization clamps bad input and rejects unknown focus', () => {
  const q = normalizeGsqQuery({ vramGB: 9999, headroomGB: -5, sort: 'nope' as never, family: 'nope' as never, focus: 'bad:build', includeVision: '1' as never });
  assert.equal(q.vramGB, 512);
  assert.equal(q.headroomGB, 0);
  assert.equal(q.sort, 'recovery');
  assert.equal(q.family, 'all');
  assert.equal(q.focus, undefined);
  assert.equal(q.includeVision, true);
  const focus = normalizeGsqQuery({ focus: 'muse-glimmer-1.5-30b:IQ3_XXS' });
  assert.equal(focus.focus, 'muse-glimmer-1.5-30b:IQ3_XXS');
  const picked = pickGsqBuilds({ vramGB: 24, headroomGB: 2, focus: 'muse-glimmer-1.5-30b:IQ3_XXS' });
  assert.equal(picked.focused?.model.id, 'muse-glimmer-1.5-30b');
  assert.equal(picked.focused?.neededGB, 9.94);
});

test('gsqrco: commands carry the model-specific flags and files', () => {
  const q4 = modelById('qwen4-35b-a3b');
  const q4cmd = buildGsqCommand(q4, q4.builds.find((b) => b.id === 'IQ3_XXS')!);
  assert.match(q4cmd, /hf download ISTA-DASLab\/Qwen4-35B-A3B-GSQ-RCO-GGUF/);
  assert.match(q4cmd, /ln -s ngram\/Qwen4-35B-A3B-ngram-BF16\.gguf Qwen4-35B-A3B-GSQ-RCO-IQ3_XXS-00002-of-00002\.gguf/);
  assert.match(q4cmd, /llama-cli -m Qwen4-35B-A3B-GSQ-RCO-IQ3_XXS-00001-of-00002\.gguf -ngl 99/);

  const flash = modelById('qwen3.8-flash-next');
  assert.match(buildGsqCommand(flash, flash.builds[3]), /-lm mmap --lazy-mode on/);

  const ds = modelById('deepseek-v4.1-flash-1214');
  const dscmd = buildGsqCommand(ds, ds.builds[1]);
  assert.match(dscmd, /DeepSeek-V4\.1-Flash-1214-Engram-IQ4_NL\.gguf/);
  assert.match(dscmd, /--ple DeepSeek-V4\.1-Flash-1214-Engram-IQ4_NL\.gguf/);

  const coder = modelById('qwen3.8-flash-next-coder');
  assert.match(buildGsqCommand(coder, coder.builds[0]), /IQ1_M\/Qwen3\.8-Flash-Next-GSQ-RCO-IQ1_M-00001-of-00002\.gguf/);

  const top = pickGsqBuilds(GSQ_DEFAULT_QUERY).fits[0];
  const summary = summarizePick(top, GSQ_DEFAULT_QUERY);
  assert.match(summary, /Qwen3\.8-27B · IQ3_S/);
  assert.match(summary, /99\.8% retention/);
  assert.match(summary, /11\.80 GB/);
});

test('gsqrco: task page config follows the 90-point pattern', () => {
  const tool = toolBySlug('gsq-rco')!;
  assert.ok(tool, 'tool registered');
  assert.equal(tool.guideOnly, true);
  assert.deepEqual(tool.locales, ['en']);
  assert.ok(tool.title.length >= 55 && tool.title.length <= 60, `title length ${tool.title.length}`);
  assert.ok(tool.description.length >= 140 && tool.description.length <= 160, `description length ${tool.description.length}`);
  assert.ok(tool.faq.length >= 10);
  assert.match(tool.title, /^GSQ RCO GGUF/);
  assert.deepEqual(tool.heroCta, { label: 'Check my GPU', href: '#gsq-picker' });
  assert.equal(tool.guideLabel, 'GSQ-RCO guide');

  const toolSource = readFileSync(new URL('src/components/tools/GsqRcoTool.astro', root), 'utf8');
  for (const banned of ['How it works', '>FAQ<', 'Questions', 'What it checks']) {
    assert.ok(!toolSource.includes(banned), `main page component should not mention ${banned}`);
  }
  for (const id of ['gsq-picker', 'gsq-copy-cmd', 'gsq-copy-summary', 'gsq-copy-link', 'gsq-download', 'gsq-reset', 'gsq-vision', 'gsq-headroom', 'gsq-vram-input']) {
    assert.ok(toolSource.includes(`id="${id}"`), `tool has #${id}`);
  }
  assert.ok(toolSource.includes('data-build-card'));
  assert.ok(toolSource.includes('data-vram='));
  assert.ok(toolSource.includes('data-sort='));
  assert.ok(toolSource.includes("querySelectorAll<HTMLButtonElement>('.gsq-fam-btn[data-family]')"));
  assert.ok(!toolSource.includes("querySelectorAll<HTMLButtonElement>('[data-family]')"));
});

test('gsqrco: guide page carries FAQPage + Breadcrumb and links back', () => {
  const guideSrc = readFileSync(new URL('src/pages/gsq-rco/guide.astro', root), 'utf8');
  const guideComp = readFileSync(new URL('src/components/tools/GsqRcoGuide.astro', root), 'utf8');
  assert.match(guideSrc, /FAQPage/);
  assert.match(guideSrc, /BreadcrumbList/);
  assert.match(guideSrc, /\/gsq-rco\/guide\//);
  assert.match(guideComp, /\/gsq-rco\//);
  assert.match(guideComp, /Which build fits which GPU\?/);
  assert.match(guideComp, /All \{totalBuilds\} builds compared/);
  assert.match(guideComp, /IST-DASLab\/GSQ/);
  assert.match(guideComp, /arxiv\.org\/abs\/2604\.18556/);
  assert.match(guideComp, /llama\.cpp\/pull\/33626/);
  assert.ok(guideComp.includes('faq.map'));
});
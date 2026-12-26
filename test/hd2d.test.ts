import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import {
  HD2D_DEFAULT_INPUT,
  HD2D_DEMOS,
  HD2D_PRESETS,
  HD2D_TWISTS,
  buildHd2dPrompt,
  normalizeHd2dInput,
} from '../src/lib/hd2d.ts';
import { toolBySlug } from '../src/data/tools.ts';

const root = new URL('../', import.meta.url);

test('hd2d: default prompt is a ready stage-1 route brief', () => {
  const out = buildHd2dPrompt(HD2D_DEFAULT_INPUT);
  assert.match(out.text, /^Use hd2d-world-builder in Claude Code to design a snowy mountain harbor town/);
  assert.match(out.text, /Start: the south gate\./);
  assert.match(out.text, /Destination: the bell tower\./);
  assert.match(out.text, /Keep these landmarks fixed: bell tower, covered bridge, hot spring\./);
  assert.match(out.text, /cross a bridge and later walk underneath that same bridge/);
  assert.match(out.text, /Wait for my choice before planning or building anything\./);
  assert.match(out.text, /Reply in English\./);
  assert.ok(!out.text.includes('six-stage workflow'));
  assert.equal(out.stageLabel, 'Stage 1 · compare routes');
  assert.equal(out.chars, out.text.length);
});

test('hd2d: full workflow adds stages 2-6 and stops after each stage', () => {
  const out = buildHd2dPrompt({ ...HD2D_DEFAULT_INPUT, mode: 'full' });
  assert.match(out.text, /full six-stage workflow/);
  assert.match(out.text, /2\. Plan the map\./);
  assert.match(out.text, /3\. Walk the blockout\./);
  assert.match(out.text, /4\. Build editable models\./);
  assert.match(out.text, /5\. Paint the surfaces\./);
  assert.match(out.text, /6\. Review in play\./);
  assert.match(out.text, /Stop after each stage and wait for my approval\./);
  assert.equal(out.stageLabel, '6-stage workflow');
  assert.ok(out.text.length > buildHd2dPrompt(HD2D_DEFAULT_INPUT).text.length + 600);
});

test('hd2d: Chinese prompt uses the official layout wording and asks for Chinese replies', () => {
  const out = buildHd2dPrompt({ ...HD2D_DEFAULT_INPUT, lang: 'zh', agent: 'codex', mode: 'full' });
  assert.match(out.text, /请在 Codex 里使用 hd2d-world-builder/);
  assert.match(out.text, /3 个原创新布局/);
  assert.match(out.text, /等我选完再做规划和白模/);
  assert.match(out.text, /六段流程/);
  assert.match(out.text, /每完成一个阶段就停下来等我确认/);
  assert.match(out.text, /请用中文回复/);
  assert.ok(!out.text.includes('Reply in English'));
});

test('hd2d: agent choice changes the opening line; any-agent omits the name', () => {
  const codex = buildHd2dPrompt({ ...HD2D_DEFAULT_INPUT, agent: 'codex' });
  assert.match(codex.text, /^Use hd2d-world-builder in Codex to design/);
  const any = buildHd2dPrompt({ ...HD2D_DEFAULT_INPUT, agent: 'any' });
  assert.match(any.text, /^Use hd2d-world-builder to design/);
  assert.ok(!any.text.includes(' in Antigravity '));
});

test('hd2d: every sample brief has a distinct prompt and every twist changes it', () => {
  const seen = new Set<string>();
  for (const p of HD2D_PRESETS) {
    const out = buildHd2dPrompt({ ...HD2D_DEFAULT_INPUT, ...p.input });
    assert.ok(out.text.includes(p.input.idea), p.id);
    assert.ok(out.text.includes(p.input.landmarks), p.id);
    assert.equal(HD2D_TWISTS.find((t) => t.value === p.input.twist)?.value, p.input.twist);
    assert.ok(!seen.has(out.text), `duplicate prompt for ${p.id}`);
    seen.add(out.text);
  }
  const variants = new Set(HD2D_TWISTS.map((t) => buildHd2dPrompt({ ...HD2D_DEFAULT_INPUT, twist: t.value }).text));
  assert.equal(variants.size, HD2D_TWISTS.length);
});

test('hd2d: normalization trims, caps length and falls back on invalid values', () => {
  const long = 'x'.repeat(500);
  const out = normalizeHd2dInput({
    idea: `  ${long}  `,
    start: '',
    end: 123,
    landmarks: 'a'.repeat(300),
    twist: 'nope' as never,
    agent: 'nope' as never,
    mode: 'full',
    lang: 'zh',
  });
  assert.equal(out.idea.length, 240);
  assert.equal(out.start, HD2D_DEFAULT_INPUT.start);
  assert.equal(out.end, HD2D_DEFAULT_INPUT.end);
  assert.equal(out.landmarks.length, 180);
  assert.equal(out.twist, HD2D_DEFAULT_INPUT.twist);
  assert.equal(out.agent, HD2D_DEFAULT_INPUT.agent);
  assert.equal(out.mode, 'full');
  assert.equal(out.lang, 'zh');
});

test('hd2d: four self-contained English demos exist and look playable', () => {
  assert.equal(HD2D_DEMOS.length, 4);
  for (const demo of HD2D_DEMOS) {
    const file = new URL(`public${demo.src}index.html`, root);
    assert.ok(existsSync(file), `${demo.id} demo exists`);
    const size = statSync(file).size;
    assert.ok(size > 500_000, `${demo.id} bundles Three.js (${size} bytes)`);
    const html = readFileSync(file, 'utf8');
    assert.match(html, /<html lang="en">/);
    for (const label of ['Overview', 'Walk', 'Follow route', 'Reset', 'Loading blockout…']) {
      assert.ok(html.includes(label), `${demo.id} has UI label ${label}`);
    }
    for (const leftover of ['鸟瞰', '试走', '沿路走', '载入白模中', '复位']) {
      assert.ok(!html.includes(leftover), `${demo.id} has no Chinese UI label ${leftover}`);
    }
    assert.ok(html.includes(demo.name), `${demo.id} title matches ${demo.name}`);
    assert.match(html, /three\.js/i);
    assert.ok(demo.blurb.length > 60);
    assert.ok(demo.chips.length >= 2);
  }
});

test('hd2d: task page config follows the 90-point pattern', () => {
  const tool = toolBySlug('hd2d-world-builder')!;
  assert.ok(tool, 'tool registered');
  assert.equal(tool.guideOnly, true);
  assert.deepEqual(tool.locales, ['en']);
  assert.ok(tool.title.length >= 55 && tool.title.length <= 60, `title length ${tool.title.length}`);
  assert.ok(tool.description.length >= 140 && tool.description.length <= 160, `description length ${tool.description.length}`);
  assert.ok(tool.faq.length >= 8);
  assert.match(tool.title, /^HD-2D World Builder/);

  const toolSource = readFileSync(new URL('src/components/tools/Hd2dWorldBuilderTool.astro', root), 'utf8');
  for (const banned of ['How it works', '>FAQ<', 'Questions', 'What it checks']) {
    assert.ok(!toolSource.includes(banned), `main page component should not mention ${banned}`);
  }
  assert.ok(toolSource.includes('id="hd-copy"'));
  assert.ok(toolSource.includes('id="hd-download"'));
  assert.ok(toolSource.includes('id="hd-share"'));
  assert.ok(toolSource.includes('id="hd-reset"'));
  assert.ok(toolSource.includes('id="hd-frame"'));
  assert.ok(toolSource.includes('data-preset='));
});

test('hd2d: guide page carries FAQPage + Breadcrumb and links back', () => {
  const guideSrc = readFileSync(new URL('src/pages/hd2d-world-builder/guide.astro', root), 'utf8');
  const guideComp = readFileSync(new URL('src/components/tools/Hd2dWorldBuilderGuide.astro', root), 'utf8');
  assert.match(guideSrc, /FAQPage/);
  assert.match(guideSrc, /BreadcrumbList/);
  assert.match(guideSrc, /\/hd2d-world-builder\/guide\//);
  assert.match(guideComp, /\/hd2d-world-builder\//);
  assert.match(guideComp, /Return7-T\/hd2d-world-builder/);
  assert.match(guideComp, /docs\/en\/prompts\.md/);
});
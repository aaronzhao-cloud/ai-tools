import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseTime, formatSrtTime, formatVttTime, detectFormat, parseCues, srtToVtt, vttToSrt, convertSubtitle,
} from '../src/lib/subtitle.ts';

const SRT = `1
00:00:01,000 --> 00:00:04,500
Hello world

2
00:00:05,250 --> 00:00:08,000
Second line
with a break
`;

const VTT = `WEBVTT

NOTE this is a comment

cue-id
00:00:01.000 --> 00:00:04.500 align:start position:10%
Hello world

00:05.250 --> 00:08.000
<v Bob>Second line
with a break</v>
`;

test('subtitle: 时间戳解析与格式化', () => {
  assert.equal(parseTime('00:00:01,000'), 1000);
  assert.equal(parseTime('01:02:03.456'), 3723456);
  assert.equal(parseTime('05:250'), null); // 秒必须两位
  assert.equal(parseTime('00:05.250'), 5250); // VTT 允许省略小时
  assert.equal(parseTime('00:99:00,000'), null);
  assert.equal(parseTime('bad'), null);
  assert.equal(formatSrtTime(3723456), '01:02:03,456');
  assert.equal(formatVttTime(3723456), '01:02:03.456');
  assert.equal(formatSrtTime(0), '00:00:00,000');
});

test('subtitle: 自动识别格式', () => {
  assert.equal(detectFormat(SRT), 'srt');
  assert.equal(detectFormat(VTT), 'vtt');
  assert.equal(detectFormat('hello world'), null);
  assert.equal(detectFormat('\uFEFF' + SRT), 'srt');
});

test('subtitle: 解析 cue（忽略 NOTE、cue settings、voice 标签）', () => {
  const cues = parseCues(VTT);
  assert.equal(cues.length, 2);
  assert.equal(cues[0].start, 1000);
  assert.equal(cues[0].end, 4500);
  assert.equal(cues[1].start, 5250);
  assert.equal(cues[1].text, '<v Bob>Second line\nwith a break</v>');
});

test('subtitle: SRT → VTT（WEBVTT 头、点号毫秒、去掉编号）', () => {
  const out = srtToVtt(SRT);
  assert.ok(out.startsWith('WEBVTT\n\n'));
  assert.ok(out.includes('00:00:01.000 --> 00:00:04.500\nHello world'));
  assert.ok(out.includes('00:00:05.250 --> 00:00:08.000\nSecond line\nwith a break'));
  assert.ok(!out.includes(',500'));
  assert.ok(!/^1$/m.test(out), 'SRT index numbers should be dropped');
});

test('subtitle: VTT → SRT（重新编号、逗号毫秒、去标签与实体、容忍 CRLF/BOM）', () => {
  const out = vttToSrt('\uFEFF' + VTT.replace(/\n/g, '\r\n'));
  assert.ok(!out.includes('WEBVTT'));
  assert.ok(out.startsWith('1\n00:00:01,000 --> 00:00:04,500\nHello world'));
  assert.ok(out.includes('2\n00:00:05,250 --> 00:00:08,000\nSecond line\nwith a break'));
  assert.ok(!out.includes('<v'));
  assert.ok(!out.includes('align:start'));
});

test('subtitle: 实体还原与 SRT 样式标签清理', () => {
  const srt = `1
00:00:01,000 --> 00:00:02,000
{\\an8}Tom &amp; Jerry &lt;3
`;
  const vtt = srtToVtt(srt);
  assert.ok(vtt.includes('Tom &amp; Jerry &lt;3'));
  assert.ok(!vtt.includes('\\an8'));
  const back = vttToSrt(vtt);
  assert.ok(back.includes('Tom & Jerry <3'));
});

test('subtitle: 无法解析时报错', () => {
  assert.throws(() => srtToVtt('not a subtitle'));
  assert.throws(() => vttToSrt('WEBVTT\n\nnothing here'));
  assert.equal(convertSubtitle(SRT, 'vtt').startsWith('WEBVTT'), true);
});
import {
  SUBTITLE_EXAMPLES,
  parseCuesDetailed,
  convertSubtitleDetailed,
  formatSubtitleDuration,
} from '../src/lib/subtitle.ts';

test('subtitle: detailed conversion keeps milliseconds and reports removed tags and cue settings', () => {
  const basic = convertSubtitleDetailed(SRT, 'vtt');
  assert.equal(basic.ok, true);
  assert.equal(basic.cueCount, 2);
  assert.equal(basic.sourceFormat, 'srt');
  assert.equal(basic.durationMs, 7000);
  assert.ok(basic.output.startsWith('WEBVTT\n\n'));
  assert.ok(basic.output.includes('00:00:05.250 --> 00:00:08.000\nSecond line\nwith a break'));
  assert.deepEqual(basic.warnings, []);
  assert.deepEqual(basic.errors, []);
  assert.equal(formatSubtitleDuration(basic.durationMs), '7s');

  const back = convertSubtitleDetailed(VTT, 'srt');
  assert.equal(back.ok, true);
  assert.equal(back.sourceFormat, 'vtt');
  assert.ok(back.output.startsWith('1\n00:00:01,000 --> 00:00:04,500\nHello world'));
  assert.ok(back.warnings.some((w) => /Cue settings.*line 6.*removed/i.test(w)));
  assert.ok(back.warnings.some((w) => /2 WebVTT tags.*removed/i.test(w)));

  const styled = SUBTITLE_EXAMPLES.find((e) => e.id === 'styled')!;
  const s = convertSubtitleDetailed(styled.text, 'vtt');
  assert.ok(s.output.includes('Welcome back'));
  assert.ok(s.output.includes('<i>Previously on the show...</i>'));
  assert.ok(!s.output.includes('an8'));
  assert.ok(!s.output.includes('<font'));
  assert.ok(s.warnings.some((w) => /3 style tags were removed/i.test(w)));
});

test('subtitle: detailed conversion lists bad cues and overlaps with line numbers', () => {
  const demo = SUBTITLE_EXAMPLES.find((e) => e.id === 'warnings')!;
  const r = convertSubtitleDetailed(demo.text, 'vtt');
  assert.equal(r.ok, true);
  assert.equal(r.inputCueCount, 3);
  assert.equal(r.cueCount, 2);
  assert.ok(r.warnings.some((w) => /^Line 6: cue starts 0\.5s before the previous cue ends/.test(w)));
  assert.ok(r.errors.some((e) => /^Line 10: cue ends at or before it starts/.test(e)));

  const badTime = convertSubtitleDetailed('1\n00:00:01,000 --> 00:00:99,000\nBad timing', 'vtt');
  assert.equal(badTime.ok, false);
  assert.ok(badTime.errors.some((e) => /Line 2: could not read the timestamp/.test(e)));

  const empty = convertSubtitleDetailed('   \n', 'vtt');
  assert.equal(empty.ok, false);
  assert.match(empty.errors[0], /Paste subtitle text/);

  const noCues = convertSubtitleDetailed('hello world', 'vtt');
  assert.equal(noCues.ok, false);
  assert.match(noCues.errors[0], /No SRT or WebVTT cues were found/);

  const noTiming = parseCuesDetailed(SRT + '\n1\nHello without timing\n');
  assert.ok(noTiming.issues.some((i) => i.code === 'no-timing' && i.severity === 'warn'));
});

test('subtitle: shift applies to all cues, clamps at zero and drops cues before 00:00', () => {
  const plus = convertSubtitleDetailed(SRT, 'vtt', { shiftSeconds: 1.5 });
  assert.ok(plus.output.includes('00:00:02.500 --> 00:00:06.000'));
  assert.ok(plus.output.includes('00:00:06.750 --> 00:00:09.500'));

  const minus1 = convertSubtitleDetailed(SRT, 'vtt', { shiftSeconds: -1 });
  assert.ok(minus1.output.includes('00:00:00.000 --> 00:00:03.500'));
  assert.ok(minus1.output.includes('00:00:04.250 --> 00:00:07.000'));

  const minus5 = convertSubtitleDetailed(SRT, 'vtt', { shiftSeconds: -5 });
  assert.equal(minus5.ok, true);
  assert.equal(minus5.cueCount, 1);
  assert.ok(minus5.output.includes('00:00:00.250 --> 00:00:03.000'));
  assert.ok(minus5.warnings.some((w) => /^Line 2: cue ends before 00:00 after shifting by -5s and was dropped/.test(w)));

  const allGone = convertSubtitleDetailed(SRT, 'vtt', { shiftSeconds: -60 });
  assert.equal(allGone.ok, false);
  assert.match(allGone.errors[0], /Every cue ended before 00:00:00/);
});

test('subtitle: input that already matches the target gets a direction warning', () => {
  const same = convertSubtitleDetailed(SRT, 'srt');
  assert.equal(same.ok, true);
  assert.ok(same.warnings.some((w) => /already looks like SRT/.test(w)));
  const vttSame = convertSubtitleDetailed(VTT, 'vtt');
  assert.equal(vttSame.ok, true);
  assert.ok(vttSame.warnings.some((w) => /already looks like WebVTT/.test(w)));
});

test('subtitle: duration formatting', () => {
  assert.equal(formatSubtitleDuration(0), '0s');
  assert.equal(formatSubtitleDuration(4500), '4.5s');
  assert.equal(formatSubtitleDuration(62000), '1m 02s');
  assert.equal(formatSubtitleDuration(3723000), '1h 02m 03s');
});

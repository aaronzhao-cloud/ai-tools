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
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  hourToTimeIndex, zhiToTimeRange, lunarMonthDays, lunarLeapMonth,
  validateBirthInput, resolveBirth, countFiveElements, evaluateStrength,
  tenGodOf, computeChart, interpretChart, currentDaYun, formatPillarsLine,
  ganWuXing, zhiWuXing, generatingElement, controllingElement,
  type BirthInput,
} from '../src/lib/bazi.ts';

const solarBirth: BirthInput = { calendar: 'solar', year: 1990, month: 5, day: 20, hour: 14, minute: 30, gender: 'male', isLeapMonth: false };

test('hour → 时辰索引 与 时辰时间范围', () => {
  const expected = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12];
  for (let h = 0; h < 24; h++) assert.equal(hourToTimeIndex(h), expected[h], 'hour ' + h);
  assert.equal(zhiToTimeRange('子'), '23:00–00:59');
  assert.equal(zhiToTimeRange('未'), '13:00–14:59');
  assert.equal(zhiToTimeRange('亥'), '21:00–22:59');
  assert.equal(zhiToTimeRange('X'), '');
});

test('五行基础映射', () => {
  assert.equal(ganWuXing('乙'), '木');
  assert.equal(zhiWuXing('酉'), '金');
  assert.equal(generatingElement('木'), '水');
  assert.equal(controllingElement('木'), '金');
  assert.deepEqual(countFiveElements(['庚', '辛', '乙', '癸'], ['午', '巳', '酉', '未']), { 木: 1, 火: 2, 土: 1, 金: 3, 水: 1 });
});

test('农历闰月、月天数工具', () => {
  assert.equal(lunarLeapMonth(2020), 4);
  assert.equal(lunarLeapMonth(2023), 2);
  assert.equal(lunarLeapMonth(2021), 0);
  assert.equal(lunarMonthDays(2020, 4, true), 29);
  assert.equal(lunarMonthDays(2020, 4, false), 30);
  assert.equal(lunarMonthDays(2020, 13, false), 0);
});

test('validateBirthInput：公历合法与非法', () => {
  const ok = validateBirthInput(solarBirth);
  assert.equal(ok.ok, true);
  const code = (x: unknown) => { const r = validateBirthInput(x); return r.ok ? 'ok' : r.code; };
  assert.equal(code({ ...solarBirth, year: 1800 }), 'bad_year');
  assert.equal(code({ ...solarBirth, year: 2101 }), 'bad_year');
  assert.equal(code({ ...solarBirth, month: 13 }), 'bad_month');
  assert.equal(code({ ...solarBirth, day: 31, month: 4 }), 'bad_day');
  assert.equal(code({ ...solarBirth, day: 30, month: 2 }), 'bad_day');
  assert.equal(code({ ...solarBirth, year: 2020, month: 2, day: 29 }), 'ok');
  assert.equal(code({ ...solarBirth, hour: 24 }), 'bad_time');
  assert.equal(code({ ...solarBirth, minute: 60 }), 'bad_time');
  assert.equal(code({ ...solarBirth, gender: 'x' }), 'bad_gender');
  assert.equal(code({ ...solarBirth, calendar: 'x' }), 'bad_calendar');
  assert.equal(code(null), 'invalid_date');
  // 没填时间默认 12:00
  const r = validateBirthInput({ ...solarBirth, hour: '', minute: undefined });
  assert.ok(r.ok && r.value.hour === 12 && r.value.minute === 0);
});

test('validateBirthInput：农历闰月与月天数', () => {
  const code = (x: unknown) => { const r = validateBirthInput(x); return r.ok ? 'ok' : r.code; };
  const lunar = { calendar: 'lunar', year: 2020, month: 4, day: 10, hour: 8, minute: 0, gender: 'female', isLeapMonth: true };
  assert.equal(code(lunar), 'ok');
  assert.equal(code({ ...lunar, year: 2020, isLeapMonth: false }), 'ok');
  assert.equal(code({ ...lunar, year: 2021 }), 'leap_month_not_exist');
  assert.equal(code({ ...lunar, month: 5 }), 'not_leap_month');
  assert.equal(code({ ...lunar, day: 30 }), 'bad_day'); // 2020 闰四月只有 29 天
  assert.equal(code({ ...lunar, day: 1, month: 13, isLeapMonth: false }), 'bad_month');
});

test('resolveBirth：公历转农历、农历转公历', () => {
  const r = resolveBirth(solarBirth);
  assert.equal(r.solarText, '1990年5月20日 14:30');
  assert.equal(r.lunarText, '一九九〇年四月廿六');
  assert.deepEqual(r.lunar, { year: 1990, month: 4, day: 26, isLeapMonth: false });
  assert.equal(r.hourZhi, '未');
  assert.equal(r.timeIndex, 7);
  assert.equal(r.timeRange, '13:00–14:59');

  const lunarBirth: BirthInput = { calendar: 'lunar', year: 1990, month: 5, day: 20, hour: 14, minute: 30, gender: 'male', isLeapMonth: false };
  const r2 = resolveBirth(lunarBirth);
  assert.equal(r2.solarYmd, '1990年6月12日');
  const leap: BirthInput = { calendar: 'lunar', year: 2020, month: 4, day: 10, hour: 8, minute: 0, gender: 'female', isLeapMonth: true };
  assert.equal(resolveBirth(leap).solarYmd, '2020年6月1日');
});

test('tenGodOf 十神推导', () => {
  assert.equal(tenGodOf('乙', '庚'), '正官');
  assert.equal(tenGodOf('乙', '辛'), '七杀');
  assert.equal(tenGodOf('乙', '甲'), '劫财');
  assert.equal(tenGodOf('乙', '乙'), '比肩');
  assert.equal(tenGodOf('乙', '癸'), '偏印');
  assert.equal(tenGodOf('乙', '壬'), '正印');
  assert.equal(tenGodOf('乙', '丙'), '伤官');
  assert.equal(tenGodOf('乙', '丁'), '食神');
  assert.equal(tenGodOf('乙', '戊'), '正财');
  assert.equal(tenGodOf('乙', '己'), '偏财');
});

test('computeChart：1990-05-20 14:30 男 的完整排盘', () => {
  const c = computeChart(solarBirth);
  assert.equal(formatPillarsLine(c.pillars), '庚午 辛巳 乙酉 癸未');
  assert.equal(c.pillars[0].shiShenGan, '正官');
  assert.equal(c.pillars[0].naYin, '路旁土');
  assert.equal(c.pillars[0].hideGan.join(''), '丁己');
  assert.deepEqual(c.pillars[1].hideShiShen, ['伤官', '正官', '正财']);
  assert.deepEqual(c.dayMaster, { gan: '乙', element: '木', yinYang: '阴' });
  assert.deepEqual(c.wuxingCount, { 木: 1, 火: 2, 土: 1, 金: 3, 水: 1 });
  assert.equal(c.strength.level, '身弱');
  assert.equal(c.strength.ratio, 0.22);
  assert.equal(c.taiYuan, '壬申');
  assert.equal(c.mingGong, '辛巳');
  assert.equal(c.shenGong, '己丑');
  assert.equal(c.yunStart.solarDate, '1995-12-10');
  assert.ok(c.daYun.length >= 8);
  assert.deepEqual(
    { gz: c.daYun[0].ganZhi, a: c.daYun[0].startAge, b: c.daYun[0].endAge, y: c.daYun[0].startYear, god: c.daYun[0].ganShiShen },
    { gz: '壬午', a: 6, b: 15, y: 1995, god: '正印' }
  );
  // 紫微
  assert.ok(c.ziwei, 'ziwei chart should exist');
  const zw = c.ziwei!;
  assert.equal(zw.palaces.length, 12);
  assert.equal(zw.soulBranch, '戌');
  assert.equal(zw.bodyBranch, '子');
  assert.equal(zw.fiveElementsClass, '土五局');
  const soul = zw.palaces.find((p) => p.name === '命宫')!;
  assert.deepEqual(soul.majorStars.map((s) => s.name), ['天机', '天梁']);
  const body = zw.palaces.find((p) => p.isBodyPalace)!;
  assert.equal(body.name, '福德宫');
  const career = zw.palaces.find((p) => p.name === '官禄宫')!;
  assert.equal(career.majorStars.length, 0);
  // 四化带出
  const fortune = zw.palaces.find((p) => p.name === '财帛宫')!;
  assert.equal(fortune.majorStars.find((s) => s.name === '天同')!.mutagen, '忌');
  assert.ok(fortune.majorStars.find((s) => s.name === '太阴')!.mutagen === '科');
  // 宫位名齐全
  assert.equal(new Set(zw.palaces.map((p) => p.name)).size, 12);
});

test('computeChart：女性盘与晚子时（23:xx）不报错', () => {
  const f = computeChart({ ...solarBirth, gender: 'female' });
  assert.ok(f.ziwei && f.ziwei.palaces.length === 12);
  assert.ok(f.daYun[0].ganZhi.length === 2);
  // 女命阳年大运逆排 → 第一步大运天干不同
  const m = computeChart(solarBirth);
  assert.notEqual(f.daYun[0].ganZhi, m.daYun[0].ganZhi);
  const late = computeChart({ ...solarBirth, hour: 23, minute: 10 });
  assert.equal(late.resolved.timeIndex, 12);
  assert.equal(late.resolved.hourZhi, '子');
  assert.equal(late.pillars.length, 4);
  assert.ok(late.ziwei && late.ziwei.palaces.length === 12);
  assert.ok(late.daYun.length >= 8);
});

test('currentDaYun 与 interpretChart 输出完整且没有 undefined / NaN', () => {
  const c = computeChart(solarBirth);
  assert.equal(currentDaYun(c, 1990), null);
  assert.equal(currentDaYun(c, 2026)?.ganZhi, '乙酉');
  const sections = interpretChart(c, 2026);
  assert.equal(sections.length, 8);
  const byKey = Object.fromEntries(sections.map((s) => [s.key, s.text]));
  for (const s of sections) {
    assert.ok(s.text.length > 10, s.key + ' text too short');
    assert.doesNotMatch(s.text, /undefined|NaN|\[object/);
  }
  assert.match(byKey.personality, /乙木日主/);
  assert.match(byKey.strength, /身弱/);
  assert.match(byKey.strength, /22%/);
  assert.match(byKey.shishen, /官杀|正官|七杀/);
  assert.match(byKey.wuxing, /金3/);
  assert.match(byKey.ziwei, /天机/);
  assert.match(byKey.ziwei, /天梁/);
  assert.match(byKey.career, /官禄宫/);
  assert.match(byKey.career, /财帛宫/);
  assert.match(byKey.relationships, /夫妻宫/);
  assert.match(byKey.dayun, /2026/);
  assert.match(byKey.dayun, /乙酉/);
  // 年份在起运前也有正常文案
  const early = interpretChart(c, 1992).find((s) => s.key === 'dayun')!.text;
  assert.match(early, /还没进入第一步大运/);
  assert.doesNotMatch(early, /undefined|NaN/);
});

test('空宫解读：官禄宫借对宫主星，且不崩', () => {
  const c = computeChart(solarBirth);
  const career = interpretChart(c, 2026).find((s) => s.key === 'career')!.text;
  assert.match(career, /「官禄宫」/);
  assert.match(career, /「财帛宫」主星 天同/);
});

test('evaluateStrength：极端盘也能给出合理区间', () => {
  const strong = evaluateStrength(['甲', '甲', '甲', '甲'], ['寅', '寅', '卯', '卯']);
  assert.equal(strong.level, '身强');
  const weak = evaluateStrength(['庚', '庚', '甲', '庚'], ['申', '申', '午', '申']);
  assert.equal(weak.level, '身弱');
});

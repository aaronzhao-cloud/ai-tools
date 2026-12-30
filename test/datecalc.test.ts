import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseYmd, formatYmd, diffDays, weeksAndDays, businessDays, calendarDiff, addDays,
} from '../src/lib/datecalc.ts';

const d = (s: string) => parseYmd(s)!;

test('datecalc: 解析与格式化日期', () => {
  assert.equal(formatYmd(d('2026-12-20')), '2026-12-20');
  assert.equal(parseYmd('2026-02-30'), null);
  assert.equal(parseYmd('2026-13-01'), null);
  assert.equal(parseYmd('2026/01/01'), null);
  assert.equal(parseYmd(''), null);
  assert.equal(formatYmd(d('2024-02-29')), '2024-02-29');
  assert.equal(parseYmd('2023-02-29'), null); // 非闰年
});

test('datecalc: 两个日期相差天数与周数', () => {
  assert.equal(diffDays(d('2026-12-20'), d('2026-12-20')), 0);
  assert.equal(diffDays(d('2026-03-01'), d('2026-03-02')), 1);
  assert.equal(diffDays(d('2026-03-02'), d('2026-03-01')), 1);
  assert.equal(diffDays(d('2024-02-28'), d('2024-03-01')), 2); // 闰年 2 月 29 天
  assert.equal(diffDays(d('2026-01-01'), d('2027-01-01')), 365);
  assert.deepEqual(weeksAndDays(30), { weeks: 4, days: 2 });
  assert.deepEqual(weeksAndDays(0), { weeks: 0, days: 0 });
  assert.deepEqual(weeksAndDays(14), { weeks: 2, days: 0 });
});

test('datecalc: 工作日（周一至周五，含起止两天）', () => {
  // 2026-12-14 是周一，2026-12-20 是周日 → 周一到周五共 5 天
  assert.equal(businessDays(d('2026-12-14'), d('2026-12-20')), 5);
  assert.equal(businessDays(d('2026-12-20'), d('2026-12-14')), 5);
  assert.equal(businessDays(d('2026-12-19'), d('2026-12-20')), 0); // 周六、周日
  assert.equal(businessDays(d('2026-12-14'), d('2026-12-14')), 1); // 周一
  assert.equal(businessDays(d('2026-12-01'), d('2026-12-31')), 23);
});

test('datecalc: 年月日差', () => {
  assert.deepEqual(calendarDiff(d('2020-01-31'), d('2024-03-05')), { years: 4, months: 1, days: 3 });
  assert.deepEqual(calendarDiff(d('2026-12-20'), d('2026-12-20')), { years: 0, months: 0, days: 0 });
  assert.deepEqual(calendarDiff(d('2026-12-20'), d('2027-01-05')), { years: 0, months: 0, days: 16 });
  assert.deepEqual(calendarDiff(d('2024-01-15'), d('2025-03-10')), { years: 1, months: 1, days: 23 });
  // 无序也按绝对值算
  assert.deepEqual(calendarDiff(d('2025-03-10'), d('2024-01-15')), { years: 1, months: 1, days: 23 });
  // 月末跨短月份：不能出现负数天数
  assert.deepEqual(calendarDiff(d('2026-01-31'), d('2026-03-01')), { years: 0, months: 0, days: 29 });
  assert.deepEqual(calendarDiff(d('2026-03-31'), d('2026-04-30')), { years: 0, months: 0, days: 30 });
  assert.deepEqual(calendarDiff(d('2026-01-31'), d('2027-01-01')), { years: 0, months: 11, days: 1 });
  for (const [from, to] of [['2026-01-31', '2026-03-01'], ['2026-03-31', '2026-04-30'], ['2024-02-29', '2025-02-28'], ['2026-08-31', '2026-09-30']]) {
    const r = calendarDiff(d(from), d(to));
    assert.ok(r.years >= 0 && r.months >= 0 && r.months < 12 && r.days >= 0, `${from} → ${to} = ${JSON.stringify(r)}`);
  }
});

test('datecalc: 加/减天数（跨月、跨年、闰年）', () => {
  assert.equal(formatYmd(addDays(d('2026-12-20'), 30)), '2027-01-19');
  assert.equal(formatYmd(addDays(d('2026-12-20'), -20)), '2026-11-30');
  assert.equal(formatYmd(addDays(d('2024-02-28'), 1)), '2024-02-29');
  assert.equal(formatYmd(addDays(d('2023-02-28'), 1)), '2023-03-01');
  assert.equal(formatYmd(addDays(d('2026-01-01'), 0)), '2026-01-01');
});
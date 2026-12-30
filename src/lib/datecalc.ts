// 日期计算（纯函数，浏览器 / Node 测试共用）：按 UTC 天数计算，不受时区和夏令时影响

/** 'YYYY-MM-DD' → UTC 零点 Date；不合法返回 null */
export function parseYmd(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function formatYmd(d: Date): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

const DAY = 86400000;

/** 两个日期相差的天数（绝对值，向下取整到整天；只按日期不看时间） */
export function diffDays(a: Date, b: Date): number {
  const da = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
  const db = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  return Math.round(Math.abs(db - da) / DAY);
}

/** 相差的天数拆成「几周零几天」 */
export function weeksAndDays(days: number): { weeks: number; days: number } {
  const n = Math.max(0, Math.floor(days));
  return { weeks: Math.floor(n / 7), days: n % 7 };
}

/** 两个日期（含起止当天）之间周一至周五的天数 */
export function businessDays(a: Date, b: Date): number {
  let start = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
  let end = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  if (start > end) [start, end] = [end, start];
  const total = Math.round((end - start) / DAY) + 1;
  const fullWeeks = Math.floor(total / 7);
  let count = fullWeeks * 5;
  const rest = total % 7;
  const startDay = new Date(start).getUTCDay(); // 0=周日
  for (let i = 0; i < rest; i++) {
    const wd = (startDay + i) % 7;
    if (wd !== 0 && wd !== 6) count++;
  }
  return count;
}

/** 起止日期之间的自然年/月/日差（如 2020-01-31 → 2024-03-05 = 4 年 1 个月 3 天） */
export function calendarDiff(a: Date, b: Date): { years: number; months: number; days: number } {
  let from = a;
  let to = b;
  if (from.getTime() > to.getTime()) [from, to] = [to, from];
  let years = to.getUTCFullYear() - from.getUTCFullYear();
  let months = to.getUTCMonth() - from.getUTCMonth();
  let days = to.getUTCDate() - from.getUTCDate();
  // 逐个月往前借天数，直到 days 不为负（处理 1 月 31 日 → 3 月 1 日这类跨过短月份的月末日期）
  let cursorY = to.getUTCFullYear();
  let cursorM = to.getUTCMonth() + 1; // 1-12
  while (days < 0) {
    months -= 1;
    const prev = new Date(Date.UTC(cursorY, cursorM - 1, 0));
    days += prev.getUTCDate();
    cursorY = prev.getUTCFullYear();
    cursorM = prev.getUTCMonth() + 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

/** 在日期上加（减）天数，返回新日期 */
export function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + Math.round(n) * DAY);
}
// 八字四柱 + 紫微斗数排盘的核心纯逻辑（浏览器端计算，不联网、不上传生日）。
// 依赖：lunar-javascript（历法/四柱/大运）与 iztro（紫微十二宫），都是 MIT 开源库。
import LJ from 'lunar-javascript';
import iztro from 'iztro';
import { buildInterpretation } from './bazi-text.ts';

const { Solar, Lunar, LunarYear, LunarMonth } = LJ as any;

export type CalendarType = 'solar' | 'lunar';
export type Gender = 'male' | 'female';

export interface BirthInput {
  calendar: CalendarType;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: Gender;
  isLeapMonth: boolean;
}

export type BirthErrorCode =
  | 'bad_year'
  | 'bad_month'
  | 'bad_day'
  | 'bad_time'
  | 'bad_gender'
  | 'bad_calendar'
  | 'leap_month_not_exist'
  | 'not_leap_month'
  | 'invalid_date';

export type ValidationResult =
  | { ok: true; value: BirthInput }
  | { ok: false; code: BirthErrorCode };

export const MIN_YEAR = 1900;
export const MAX_YEAR = 2100;

const GEN_WUXING: Record<string, string> = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
  己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
};
const ZHI_WUXING: Record<string, string> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
};
export const WUXING_ORDER = ['木', '火', '土', '金', '水'] as const;
/** 五行相生：木→火→土→金→水→木 */
export const GENERATES: Record<string, string> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
/** 我克（财）：木克土 … */
export const CONTROLS: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

export function ganWuXing(gan: string): string {
  return GEN_WUXING[gan] ?? '';
}
export function zhiWuXing(zhi: string): string {
  return ZHI_WUXING[zhi] ?? '';
}
/** 生我者（印） */
export function generatingElement(el: string): string {
  for (const k of Object.keys(GENERATES)) if (GENERATES[k] === el) return k;
  return '';
}
/** 克我者（官杀） */
export function controllingElement(el: string): string {
  for (const k of Object.keys(CONTROLS)) if (CONTROLS[k] === el) return k;
  return '';
}

/** 小时 → iztro 时辰索引：0 早子, 1 丑 … 11 亥, 12 晚子 */
export function hourToTimeIndex(hour: number): number {
  return Math.floor((hour + 1) / 2);
}

export function zhiToTimeRange(zhi: string): string {
  const idx = '子丑寅卯辰巳午未申酉戌亥'.indexOf(zhi);
  if (idx < 0) return '';
  const start = (idx * 2 + 23) % 24;
  const end = (start + 1) % 24;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(start)}:00–${pad(end)}:59`;
}

/** 某农历年某月（闰月带负数）有多少天；非法月份返回 0 */
export function lunarMonthDays(year: number, month: number, leap: boolean): number {
  try {
    const m = leap ? -Math.abs(month) : Math.abs(month);
    return LunarMonth.fromYm(year, m).getDayCount();
  } catch {
    return 0;
  }
}

/** 某农历年闰几月（0 = 无闰月） */
export function lunarLeapMonth(year: number): number {
  try {
    return LunarYear.fromYear(year).getLeapMonth() || 0;
  } catch {
    return 0;
  }
}

/** 校验并归一化出生输入（不信任任何字段） */
export function validateBirthInput(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== 'object') return { ok: false, code: 'invalid_date' };
  const r = raw as Record<string, unknown>;
  const calendar = r.calendar === 'lunar' ? 'lunar' : r.calendar === 'solar' ? 'solar' : null;
  if (!calendar) return { ok: false, code: 'bad_calendar' };
  const gender = r.gender === 'male' ? 'male' : r.gender === 'female' ? 'female' : null;
  if (!gender) return { ok: false, code: 'bad_gender' };
  const year = Number(r.year);
  const month = Number(r.month);
  const day = Number(r.day);
  const hour = r.hour === undefined || r.hour === null || r.hour === '' ? 12 : Number(r.hour);
  const minute = r.minute === undefined || r.minute === null || r.minute === '' ? 0 : Number(r.minute);
  if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) return { ok: false, code: 'bad_year' };
  if (!Number.isInteger(month) || month < 1 || month > 12) return { ok: false, code: 'bad_month' };
  if (!Number.isInteger(day) || day < 1 || day > 31) return { ok: false, code: 'bad_day' };
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return { ok: false, code: 'bad_time' };
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) return { ok: false, code: 'bad_time' };

  if (calendar === 'solar') {
    const dt = new Date(year, month - 1, day);
    if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
      return { ok: false, code: 'bad_day' };
    }
    return { ok: true, value: { calendar, year, month, day, hour, minute, gender, isLeapMonth: false } };
  }

  // 农历
  const isLeapMonth = Boolean(r.isLeapMonth);
  const leap = lunarLeapMonth(year);
  if (isLeapMonth) {
    if (!leap) return { ok: false, code: 'leap_month_not_exist' };
    if (leap !== month) return { ok: false, code: 'not_leap_month' };
  }
  const days = lunarMonthDays(year, month, isLeapMonth);
  if (days <= 0) return { ok: false, code: 'bad_month' };
  if (day > days) return { ok: false, code: 'bad_day' };
  return { ok: true, value: { calendar, year, month, day, hour, minute, gender, isLeapMonth } };
}

export interface ResolvedBirth {
  solar: { year: number; month: number; day: number; hour: number; minute: number };
  solarYmd: string;
  solarText: string;
  lunarText: string;
  lunar: { year: number; month: number; day: number; isLeapMonth: boolean } | null;
  hourZhi: string;
  timeIndex: number;
  timeRange: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 公历/农历 → 统一公历日期 + 农历信息 + 时辰 */
export function resolveBirth(input: BirthInput): ResolvedBirth {
  let sy = input.year;
  let sm = input.month;
  let sd = input.day;
  if (input.calendar === 'lunar') {
    const lunar = Lunar.fromYmd(input.year, input.isLeapMonth ? -input.month : input.month, input.day);
    const solar = lunar.getSolar();
    sy = solar.getYear();
    sm = solar.getMonth();
    sd = solar.getDay();
  }
  const solar = Solar.fromYmdHms(sy, sm, sd, input.hour, input.minute, 0);
  const lunar = solar.getLunar();
  const lunarMonthRaw = lunar.getMonth();
  const solarText = `${sy}年${sm}月${sd}日 ${pad2(input.hour)}:${pad2(input.minute)}`;
  const lunarText = `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`;
  const hourZhi = lunar.getTimeZhi();
  return {
    solar: { year: sy, month: sm, day: sd, hour: input.hour, minute: input.minute },
    solarYmd: `${sy}年${sm}月${sd}日`,
    solarText,
    lunarText,
    lunar: {
      year: lunar.getYear(),
      month: Math.abs(lunarMonthRaw),
      day: lunar.getDay(),
      isLeapMonth: lunarMonthRaw < 0,
    },
    hourZhi,
    timeIndex: hourToTimeIndex(input.hour),
    timeRange: zhiToTimeRange(hourZhi) || `${pad2(input.hour)}:00`,
  };
}

export interface Pillar {
  label: string;
  gan: string;
  zhi: string;
  ganWuxing: string;
  zhiWuxing: string;
  shiShenGan: string;
  hideGan: string[];
  hideShiShen: string[];
  naYin: string;
  diShi: string;
  xunKong: string;
}

export interface DaYunItem {
  index: number;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  ganZhi: string;
  ganShiShen: string;
}

export interface ZiweiStar {
  name: string;
  brightness: string;
  mutagen: string;
}

export interface ZiweiPalace {
  name: string;
  stem: string;
  branch: string;
  isBodyPalace: boolean;
  isSoulPalace: boolean;
  majorStars: ZiweiStar[];
  minorStars: string[];
  adjectiveStars: string[];
  decadal: { range: [number, number]; stem: string; branch: string } | null;
  changsheng12: string;
}

export interface ZiweiChart {
  soulBranch: string;
  bodyBranch: string;
  fiveElementsClass: string;
  soulStar: string;
  bodyStar: string;
  zodiac: string;
  sign: string;
  palaces: ZiweiPalace[];
}

export interface BaziChart {
  input: BirthInput;
  resolved: ResolvedBirth;
  /** 四柱：年、月、日、时 */
  pillars: [Pillar, Pillar, Pillar, Pillar];
  dayMaster: { gan: string; element: string; yinYang: '阳' | '阴' };
  wuxingCount: Record<string, number>;
  strength: { score: number; level: '身强' | '中和' | '身弱'; ratio: number; supportElements: string[] };
  shiShenTally: Record<string, number>;
  taiYuan: string;
  mingGong: string;
  shenGong: string;
  yunStart: { years: number; months: number; days: number; solarDate: string };
  daYun: DaYunItem[];
  ziwei: ZiweiChart | null;
  ziweiError?: string;
}

const YIN_YANG: Record<string, '阳' | '阴'> = {
  甲: '阳', 乙: '阴', 丙: '阳', 丁: '阴', 戊: '阳',
  己: '阴', 庚: '阳', 辛: '阴', 壬: '阳', 癸: '阴',
};

/** 计算五行数量（天干 4 + 地支 4，共 8 字）并评估日主强弱 */
export function countFiveElements(ganList: string[], zhiList: string[]): Record<string, number> {
  const count: Record<string, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const g of ganList) {
    const w = ganWuXing(g);
    if (w) count[w]++;
  }
  for (const z of zhiList) {
    const w = zhiWuXing(z);
    if (w) count[w]++;
  }
  return count;
}

/**
 * 日主强弱简化评估：
 * 支持日主的力量 = 同我（比劫，五行相同）+ 生我（印，生我的五行）；
 * 月支（月令）额外加权 +1。ratio = 支持分 / 总分。
 */
export function evaluateStrength(ganList: string[], zhiList: string[]): BaziChart['strength'] {
  const dayGan = ganList[2];
  const dm = ganWuXing(dayGan);
  const resource = generatingElement(dm);
  let total = 0;
  let support = 0;
  for (let i = 0; i < 4; i++) {
    const pairs: [string, number][] = [
      [ganWuXing(ganList[i]), 1],
      [zhiWuXing(zhiList[i]), i === 1 ? 2 : 1],
    ];
    for (const [wx, weight] of pairs) {
      total += weight;
      if (wx === dm || wx === resource) support += weight;
    }
  }
  const ratio = total > 0 ? support / total : 0;
  const level: BaziChart['strength']['level'] = ratio >= 0.5 ? '身强' : ratio <= 0.32 ? '身弱' : '中和';
  return { score: support, level, ratio: Math.round(ratio * 100) / 100, supportElements: [dm, resource] };
}

function buildPillars(ec: any): [Pillar, Pillar, Pillar, Pillar] {
  const labels = ['年柱', '月柱', '日柱', '时柱'];
  const gans = [ec.getYearGan(), ec.getMonthGan(), ec.getDayGan(), ec.getTimeGan()];
  const zhis = [ec.getYearZhi(), ec.getMonthZhi(), ec.getDayZhi(), ec.getTimeZhi()];
  const shiShenGan = [ec.getYearShiShenGan(), ec.getMonthShiShenGan(), ec.getDayShiShenGan(), ec.getTimeShiShenGan()];
  const hideGan = [ec.getYearHideGan(), ec.getMonthHideGan(), ec.getDayHideGan(), ec.getTimeHideGan()];
  const hideShiShen = [ec.getYearShiShenZhi(), ec.getMonthShiShenZhi(), ec.getDayShiShenZhi(), ec.getTimeShiShenZhi()];
  const naYin = [ec.getYearNaYin(), ec.getMonthNaYin(), ec.getDayNaYin(), ec.getTimeNaYin()];
  const diShi = [ec.getYearDiShi(), ec.getMonthDiShi(), ec.getDayDiShi(), ec.getTimeDiShi()];
  const xunKong = [ec.getYearXunKong(), ec.getMonthXunKong(), ec.getDayXunKong(), ec.getTimeXunKong()];
  const out: Pillar[] = [];
  for (let i = 0; i < 4; i++) {
    out.push({
      label: labels[i],
      gan: gans[i],
      zhi: zhis[i],
      ganWuxing: ganWuXing(gans[i]),
      zhiWuxing: zhiWuXing(zhis[i]),
      shiShenGan: shiShenGan[i],
      hideGan: hideGan[i] || [],
      hideShiShen: hideShiShen[i] || [],
      naYin: naYin[i],
      diShi: diShi[i],
      xunKong: xunKong[i],
    });
  }
  return out as [Pillar, Pillar, Pillar, Pillar];
}

/** 天干相对日主的十神（用于大运天干） */
export function tenGodOf(dayGan: string, otherGan: string): string {
  const dm = ganWuXing(dayGan);
  const wx = ganWuXing(otherGan);
  if (!dm || !wx) return '';
  const samePolarity = YIN_YANG[dayGan] === YIN_YANG[otherGan];
  if (wx === dm) return samePolarity ? '比肩' : '劫财';
  if (GENERATES[dm] === wx) return samePolarity ? '食神' : '伤官';
  if (CONTROLS[dm] === wx) return samePolarity ? '偏财' : '正财';
  if (CONTROLS[wx] === dm) return samePolarity ? '七杀' : '正官';
  if (GENERATES[wx] === dm) return samePolarity ? '偏印' : '正印';
  return '';
}

function tallyShiShen(pillars: Pillar[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of pillars) {
    if (p.shiShenGan && p.shiShenGan !== '日主') out[p.shiShenGan] = (out[p.shiShenGan] || 0) + 1;
    for (const s of p.hideShiShen) out[s] = (out[s] || 0) + 1;
  }
  return out;
}

function buildZiwei(resolved: ResolvedBirth, gender: Gender): { chart: ZiweiChart | null; error?: string } {
  try {
    const { year, month, day } = resolved.solar;
    const g = gender === 'male' ? '男' : '女';
    const astrolabe: any = iztro.astro.bySolar(`${year}-${month}-${day}`, resolved.timeIndex, g, true);
    if (!astrolabe || !Array.isArray(astrolabe.palaces)) return { chart: null, error: '紫微排盘没有返回结果' };
    const palaces: ZiweiPalace[] = astrolabe.palaces.map((p: any) => ({
      name: typeof p.name === 'string' && p.name.endsWith('宫') ? p.name : `${p.name}宫`,
      stem: p.heavenlyStem,
      branch: p.earthlyBranch,
      isBodyPalace: Boolean(p.isBodyPalace),
      isSoulPalace: p.name === '命宫',
      majorStars: (p.majorStars || []).map((s: any) => ({
        name: s.name,
        brightness: s.brightness || '',
        mutagen: s.mutagen || '',
      })),
      minorStars: (p.minorStars || []).map((s: any) => s.name),
      adjectiveStars: (p.adjectiveStars || []).map((s: any) => s.name),
      decadal: p.decadal && p.decadal.range
        ? {
            range: [p.decadal.range[0], p.decadal.range[1]] as [number, number],
            stem: p.decadal.heavenlyStem || '',
            branch: p.decadal.earthlyBranch || '',
          }
        : null,
      changsheng12: p.changsheng12 || '',
    }));
    return {
      chart: {
        soulBranch: astrolabe.earthlyBranchOfSoulPalace,
        bodyBranch: astrolabe.earthlyBranchOfBodyPalace,
        fiveElementsClass: astrolabe.fiveElementsClass,
        soulStar: astrolabe.soul || '',
        bodyStar: astrolabe.body || '',
        zodiac: astrolabe.zodiac || '',
        sign: astrolabe.sign || '',
        palaces,
      },
    };
  } catch {
    return { chart: null, error: '紫微排盘失败，请检查日期与时辰' };
  }
}

/** 完整排盘：四柱、五行、十神、大运、紫微 */
export function computeChart(input: BirthInput): BaziChart {
  const resolved = resolveBirth(input);
  const { year, month, day, hour, minute } = resolved.solar;
  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  const pillars = buildPillars(ec);
  const gans = pillars.map((p) => p.gan);
  const zhis = pillars.map((p) => p.zhi);
  const wuxingCount = countFiveElements(gans, zhis);
  const strength = evaluateStrength(gans, zhis);
  const dayGan = pillars[2].gan;
  const dayMaster = {
    gan: dayGan,
    element: ganWuXing(dayGan),
    yinYang: YIN_YANG[dayGan] || '阳',
  };

  const yun = ec.getYun(input.gender === 'male' ? 1 : 0);
  const yunStart = {
    years: yun.getStartYear(),
    months: yun.getStartMonth(),
    days: yun.getStartDay(),
    solarDate: yun.getStartSolar().toYmd(),
  };
  const daYun: DaYunItem[] = [];
  for (const d of yun.getDaYun()) {
    const gz = d.getGanZhi();
    if (!gz) continue;
    daYun.push({
      index: d.getIndex(),
      startAge: d.getStartAge(),
      endAge: d.getEndAge(),
      startYear: d.getStartYear(),
      endYear: d.getEndYear(),
      ganZhi: gz,
      ganShiShen: tenGodOf(dayGan, gz[0]),
    });
  }

  const zw = buildZiwei(resolved, input.gender);
  const shenGong = ec.getShenGong();

  return {
    input,
    resolved,
    pillars,
    dayMaster,
    wuxingCount,
    strength,
    shiShenTally: tallyShiShen(pillars),
    taiYuan: ec.getTaiYuan(),
    mingGong: ec.getMingGong(),
    shenGong,
    yunStart,
    daYun,
    ziwei: zw.chart,
    ziweiError: zw.error,
  };
}

/** 一行式排盘结果（用于测试和日志） */
export function formatPillarsLine(pillars: Pillar[]): string {
  return pillars.map((p) => `${p.gan}${p.zhi}`).join(' ');
}

/** 当前所在大运（按公历年份判断；起运前返回 null） */
export function currentDaYun(chart: BaziChart, year: number): DaYunItem | null {
  for (const d of chart.daYun) {
    if (year >= d.startYear && year <= d.endYear) return d;
  }
  return null;
}

export { buildInterpretation };
export type InterpretationSection = { key: string; title: string; text: string };

/** 解读（供 UI 调用；单独封装便于测试 mock 与付费闸门） */
export function interpretChart(chart: BaziChart, nowYear: number = new Date().getFullYear()): InterpretationSection[] {
  return buildInterpretation(chart, nowYear, currentDaYun(chart, nowYear));
}
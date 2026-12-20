// 多语种知识问答的纯逻辑：题库类型、抽题、选项乱序、计分、评级、最佳成绩存储结构。
export const LANGS = ['en', 'zh', 'es', 'de', 'fr', 'ja'] as const;
export type Lang = (typeof LANGS)[number];

export const TOPICS = ['geography', 'science', 'history', 'arts', 'sports'] as const;
export type Topic = (typeof TOPICS)[number];

export interface LocalizedQuestion {
  q: string;
  options: [string, string, string, string];
  e: string;
}

export interface Question {
  id: string;
  topic: Topic;
  /** 正确选项在本地化 options 中的下标（各语言保持同一顺序） */
  a: number;
  l: Record<Lang, LocalizedQuestion>;
}

export interface RoundQuestion {
  id: string;
  topic: Topic;
  q: string;
  options: [string, string, string, string];
  answer: number;
  e: string;
}

export const ROUND_SIZE_TOPIC = 5;
export const ROUND_SIZE_MIXED = 10;
export const MIXED_PER_TOPIC = ROUND_SIZE_MIXED / TOPICS.length;
export const TIME_PER_QUESTION = 15;
export const BASE_POINTS = 100;
export const SPEED_BONUS_MAX = 50;
export const STREAK_MIN = 3;
export const STREAK_BONUS_STEP = 10;
export const STREAK_BONUS_CAP = 50;

export type Rng = () => number;
export type GradeKey = 'legend' | 'expert' | 'good' | 'rookie';

/** 可复现的伪随机数（测试用） */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: readonly T[], rng: Rng = Math.random): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function isValidLang(x: unknown): x is Lang {
  return typeof x === 'string' && (LANGS as readonly string[]).includes(x);
}
export function isValidTopic(x: unknown): x is Topic {
  return typeof x === 'string' && (TOPICS as readonly string[]).includes(x);
}

/**
 * 抽一局题并本地化，选项顺序每局随机但正确答案会跟着映射。
 * - topic = 'mixed'：每个类别抽 MIXED_PER_TOPIC 道，共 10 道，再整体打乱；
 * - 其他：从该类别随机抽 5 道。
 */
export function buildRound(
  pool: readonly Question[],
  topic: Topic | 'mixed',
  lang: Lang,
  rng: Rng = Math.random
): RoundQuestion[] {
  if (!isValidLang(lang)) throw new Error('invalid lang: ' + lang);
  let picked: Question[];
  if (topic === 'mixed') {
    picked = [];
    for (const t of TOPICS) {
      const ofTopic = pool.filter((q) => q.topic === t);
      picked.push(...shuffle(ofTopic, rng).slice(0, MIXED_PER_TOPIC));
    }
    picked = shuffle(picked, rng);
  } else if (isValidTopic(topic)) {
    picked = shuffle(pool.filter((q) => q.topic === topic), rng).slice(0, ROUND_SIZE_TOPIC);
  } else {
    throw new Error('invalid topic: ' + topic);
  }
  return picked.map((q) => {
    const loc = q.l[lang];
    const order = shuffle([0, 1, 2, 3], rng);
    const options = order.map((i) => loc.options[i]) as [string, string, string, string];
    return {
      id: q.id,
      topic: q.topic,
      q: loc.q,
      options,
      answer: order.indexOf(q.a),
      e: loc.e,
    };
  });
}

export function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x));
}

/** 单题得分：答对得 100 + 最多 50 的速度奖励；答错 0 分 */
export function speedBonus(secondsLeft: number, limit: number = TIME_PER_QUESTION): number {
  if (!(secondsLeft > 0) || !(limit > 0)) return 0;
  return Math.round(SPEED_BONUS_MAX * clamp(secondsLeft / limit, 0, 1));
}

/** 连击奖励：连续答对 ≥3 题起，每多连对 1 题 +10，封顶 50 */
export function streakBonus(streakIncludingCurrent: number): number {
  if (streakIncludingCurrent < STREAK_MIN) return 0;
  return Math.min(STREAK_BONUS_CAP, (streakIncludingCurrent - STREAK_MIN + 1) * STREAK_BONUS_STEP);
}

export interface AnswerScore {
  correct: boolean;
  base: number;
  speed: number;
  streak: number;
  total: number;
  nextStreak: number;
}

export function scoreAnswer(opts: {
  correct: boolean;
  secondsLeft: number;
  streakBefore: number;
  limit?: number;
}): AnswerScore {
  if (!opts.correct) return { correct: false, base: 0, speed: 0, streak: 0, total: 0, nextStreak: 0 };
  const speed = speedBonus(opts.secondsLeft, opts.limit ?? TIME_PER_QUESTION);
  const nextStreak = Math.max(0, opts.streakBefore) + 1;
  const streak = streakBonus(nextStreak);
  return { correct: true, base: BASE_POINTS, speed, streak, total: BASE_POINTS + speed + streak, nextStreak };
}

export function maxScoreFor(questionCount: number): number {
  return questionCount * (BASE_POINTS + SPEED_BONUS_MAX + STREAK_BONUS_CAP);
}

export function gradeFor(score: number, maxScore: number): GradeKey {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.8) return 'legend';
  if (ratio >= 0.6) return 'expert';
  if (ratio >= 0.35) return 'good';
  return 'rookie';
}

export type BestScores = Partial<Record<Topic | 'mixed', number>>;

/** 清洗 localStorage 里读出来的最佳成绩，防脏数据 */
export function normalizeBest(raw: unknown): BestScores {
  const out: BestScores = {};
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  for (const key of [...TOPICS, 'mixed'] as const) {
    const v = r[key];
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) out[key] = Math.floor(v);
  }
  return out;
}

export function updateBest(best: BestScores, topic: Topic | 'mixed', score: number): { best: BestScores; isNew: boolean; prev: number } {
  const prev = best[topic] ?? 0;
  const isNew = score > prev;
  const next: BestScores = { ...best };
  if (isNew) next[topic] = score;
  return { best: next, isNew, prev };
}

/** 秒数显示（保留 1 位或整数） */
export function formatSeconds(secondsLeft: number): string {
  return String(Math.max(0, Math.ceil(secondsLeft)));
}

export interface ReviewItem {
  q: string;
  chosen: string | null;
  correct: string;
  ok: boolean;
  e: string;
}

/** 结果页回顾列表 */
export function buildReview(
  questions: readonly RoundQuestion[],
  answers: readonly (number | null)[]
): ReviewItem[] {
  return questions.map((q, i) => {
    const chosenIdx = answers[i];
    const ok = chosenIdx === q.answer;
    return {
      q: q.q,
      chosen: typeof chosenIdx === 'number' && q.options[chosenIdx] !== undefined ? q.options[chosenIdx] : null,
      correct: q.options[q.answer],
      ok,
      e: q.e,
    };
  });
}

/** 复制分享文案 */
export function buildShareText(title: string, score: number, maxScore: number, correct: number, total: number): string {
  return `🧠 ${title}: ${score}/${maxScore} — ${correct}/${total} correct`;
}

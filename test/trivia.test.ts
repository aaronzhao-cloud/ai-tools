import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LANGS, TOPICS, ROUND_SIZE_TOPIC, ROUND_SIZE_MIXED, MIXED_PER_TOPIC, TIME_PER_QUESTION,
  BASE_POINTS, SPEED_BONUS_MAX, STREAK_BONUS_CAP,
  mulberry32, shuffle, isValidLang, isValidTopic, buildRound, speedBonus, streakBonus,
  scoreAnswer, maxScoreFor, gradeFor, normalizeBest, updateBest, formatSeconds, buildReview, buildShareText,
} from '../src/lib/trivia.ts';
import { QUESTIONS } from '../src/data/trivia-questions.ts';

const langNames: Record<string, string> = { en: 'English', zh: '中文', es: 'Español', de: 'Deutsch', fr: 'Français', ja: '日本語' };

test('题库：40 题，5 类各 8 题，id 唯一', () => {
  assert.equal(QUESTIONS.length, 40);
  for (const topic of TOPICS) {
    const n = QUESTIONS.filter((q) => q.topic === topic).length;
    assert.equal(n, 8, topic);
  }
  const ids = QUESTIONS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('题库：每道题 6 种语言齐全、4 个不重复选项、答案下标合法、解释非空', () => {
  for (const q of QUESTIONS) {
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a <= 3, q.id + ' answer index');
    for (const lang of LANGS) {
      const loc = q.l[lang];
      assert.ok(loc, `${q.id} missing ${lang}`);
      assert.ok(loc.q.trim().length >= 5, `${q.id}/${lang} question too short`);
      assert.equal(loc.options.length, 4, `${q.id}/${lang} options count`);
      assert.equal(new Set(loc.options).size, 4, `${q.id}/${lang} duplicate options`);
      for (const o of loc.options) assert.ok(o.trim().length > 0, `${q.id}/${lang} empty option`);
      assert.ok(loc.e.trim().length >= 10, `${q.id}/${lang} explanation too short`);
      // 不能残留未翻译占位或明显的英文拷贝（数字题/符号题豁免）
      const hasLetters = /\p{L}/u.test(loc.q);
      if (lang === 'zh' && hasLetters) assert.match(loc.q, /[\u4e00-\u9fff]/, `${q.id}/zh not Chinese: ${loc.q}`);
      if (lang === 'ja' && hasLetters) assert.match(loc.q, /[\u3040-\u30ff\u4e00-\u9fff]/, `${q.id}/ja not Japanese: ${loc.q}`);
    }
  }
});

test('题库：中英文题干互不相同（确实做了母语本地化）', () => {
  for (const q of QUESTIONS) assert.notEqual(q.l.en.q, q.l.zh.q, q.id);
  assert.ok(Object.keys(langNames).length === 6);
});

test('shuffle 是排列且可复现', () => {
  const rng = mulberry32(42);
  const a = shuffle([1, 2, 3, 4, 5], rng);
  assert.deepEqual(a.slice().sort(), [1, 2, 3, 4, 5]);
  const rng2 = mulberry32(42);
  assert.deepEqual(shuffle([1, 2, 3, 4, 5], rng2), a);
});

test('isValidLang / isValidTopic', () => {
  assert.equal(isValidLang('zh'), true);
  assert.equal(isValidLang('ru'), false);
  assert.equal(isValidLang(null), false);
  assert.equal(isValidTopic('science'), true);
  assert.equal(isValidTopic('mixed'), false);
  assert.equal(isValidTopic(5), false);
});

test('buildRound：单类抽 5 题，选项乱序后正确答案映射正确', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const rng = mulberry32(seed);
    const round = buildRound(QUESTIONS, 'science', 'zh', rng);
    assert.equal(round.length, ROUND_SIZE_TOPIC);
    assert.equal(new Set(round.map((q) => q.id)).size, ROUND_SIZE_TOPIC);
    for (const rq of round) {
      const origin = QUESTIONS.find((q) => q.id === rq.id)!;
      assert.equal(origin.topic, 'science');
      assert.equal(rq.topic, 'science');
      const loc = origin.l.zh;
      assert.equal(rq.q, loc.q);
      assert.equal(rq.e, loc.e);
      assert.equal(rq.options[rq.answer], loc.options[origin.a]);
      assert.deepEqual(rq.options.slice().sort(), loc.options.slice().sort());
    }
  }
});

test('buildRound：混合 10 题，每类 2 题，6 种语言都能出题', () => {
  for (const lang of LANGS) {
    const round = buildRound(QUESTIONS, 'mixed', lang, mulberry32(7));
    assert.equal(round.length, ROUND_SIZE_MIXED);
    assert.equal(new Set(round.map((q) => q.id)).size, ROUND_SIZE_MIXED);
    for (const topic of TOPICS) {
      assert.equal(round.filter((q) => q.topic === topic).length, MIXED_PER_TOPIC, `${lang}/${topic}`);
    }
    for (const rq of round) {
      const origin = QUESTIONS.find((q) => q.id === rq.id)!;
      assert.equal(rq.options[rq.answer], origin.l[lang].options[origin.a]);
      assert.ok(rq.q.trim().length > 0);
      assert.ok(rq.options.every((o) => o.trim().length > 0));
    }
  }
});

test('buildRound：选项顺序会随随机数变化（真的有乱序）', () => {
  const orders = new Set<string>();
  for (let seed = 1; seed <= 30; seed++) {
    const round = buildRound(QUESTIONS, 'geography', 'en', mulberry32(seed));
    for (const rq of round) if (rq.id === 'geo-capital-au') orders.add(rq.options.join('|'));
  }
  // 如果该题没被抽到也不算失败；至少其他题有变化即可
  const all = new Set<string>();
  for (let seed = 1; seed <= 30; seed++) {
    for (const rq of buildRound(QUESTIONS, 'geography', 'en', mulberry32(seed))) all.add(rq.id + ':' + rq.options.join('|'));
  }
  assert.ok(all.size > 30);
});

test('buildRound：非法类别或语言抛错', () => {
  assert.throws(() => buildRound(QUESTIONS, 'science', 'ru' as any));
  assert.throws(() => buildRound(QUESTIONS, 'nope' as any, 'en'));
});

test('计分：速度奖励、连击奖励、答错清零', () => {
  assert.equal(speedBonus(15), SPEED_BONUS_MAX);
  assert.equal(speedBonus(0), 0);
  assert.equal(speedBonus(-3), 0);
  assert.equal(speedBonus(30), SPEED_BONUS_MAX); // 超额封顶
  assert.equal(speedBonus(7.5, 15), 25);
  assert.equal(streakBonus(1), 0);
  assert.equal(streakBonus(2), 0);
  assert.equal(streakBonus(3), 10);
  assert.equal(streakBonus(7), 50);
  assert.equal(streakBonus(20), STREAK_BONUS_CAP);

  const r1 = scoreAnswer({ correct: true, secondsLeft: 15, streakBefore: 0 });
  assert.deepEqual(r1, { correct: true, base: BASE_POINTS, speed: 50, streak: 0, total: 150, nextStreak: 1 });
  const r3 = scoreAnswer({ correct: true, secondsLeft: 0, streakBefore: 2 });
  assert.equal(r3.total, 100 + 10);
  assert.equal(r3.nextStreak, 3);
  const wrong = scoreAnswer({ correct: false, secondsLeft: 12, streakBefore: 5 });
  assert.deepEqual(wrong, { correct: false, base: 0, speed: 0, streak: 0, total: 0, nextStreak: 0 });
});

test('满分与评级', () => {
  const max = maxScoreFor(5);
  assert.equal(max, 5 * (BASE_POINTS + SPEED_BONUS_MAX + STREAK_BONUS_CAP));
  assert.equal(maxScoreFor(10), 2000);
  assert.equal(gradeFor(max, max), 'legend');
  assert.equal(gradeFor(max * 0.8, max), 'legend');
  assert.equal(gradeFor(max * 0.7, max), 'expert');
  assert.equal(gradeFor(max * 0.45, max), 'good');
  assert.equal(gradeFor(0, max), 'rookie');
  assert.equal(gradeFor(100, 0), 'rookie');
});

test('最佳成绩：清洗脏数据、只在更高分时更新', () => {
  assert.deepEqual(normalizeBest(null), {});
  assert.deepEqual(normalizeBest('x'), {});
  assert.deepEqual(normalizeBest({ science: 120, hacker: 999, geography: -5, arts: 'hi', sports: NaN, mixed: 10.9 }), { science: 120, mixed: 10 });
  let best = {};
  let u = updateBest(best, 'science', 300);
  assert.deepEqual(u, { best: { science: 300 }, isNew: true, prev: 0 });
  best = u.best;
  u = updateBest(best, 'science', 200);
  assert.deepEqual(u, { best: { science: 300 }, isNew: false, prev: 300 });
  u = updateBest(best, 'science', 301);
  assert.equal(u.isNew, true);
  assert.equal(u.prev, 300);
});

test('formatSeconds 与 buildReview / buildShareText', () => {
  assert.equal(formatSeconds(7.2), '8');
  assert.equal(formatSeconds(-1), '0');
  const round = [
    { id: 'a', topic: 'science' as const, q: 'Q1', options: ['A', 'B', 'C', 'D'] as [string, string, string, string], answer: 1, e: 'E1' },
    { id: 'b', topic: 'science' as const, q: 'Q2', options: ['A', 'B', 'C', 'D'] as [string, string, string, string], answer: 2, e: 'E2' },
    { id: 'c', topic: 'science' as const, q: 'Q3', options: ['A', 'B', 'C', 'D'] as [string, string, string, string], answer: 0, e: 'E3' },
  ];
  const rv = buildReview(round, [1, 0, null]);
  assert.equal(rv[0].ok, true);
  assert.equal(rv[0].chosen, 'B');
  assert.equal(rv[1].ok, false);
  assert.equal(rv[1].chosen, 'A');
  assert.equal(rv[1].correct, 'C');
  assert.equal(rv[2].chosen, null);
  assert.equal(rv[2].correct, 'A');
  assert.match(buildShareText('Science', 650, 750, 5, 5), /Science.*650\/750.*5\/5 correct/);
  assert.ok(TIME_PER_QUESTION === 15);
});

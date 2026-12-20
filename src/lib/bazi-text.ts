// 排盘解读的规则文案（纯文本库 + 组装函数）。全部是简化的传统文化/娱乐参考，不构成任何建议。
import type { BaziChart, InterpretationSection, DaYunItem, ZiweiPalace } from './bazi';

const DAY_MASTER_TEXT: Record<string, string> = {
  甲: '甲木日主，像一棵往上长的树：有主见、讲原则，愿意扛事，也喜欢带着别人一起往前走。优点是正直、有上进心；要留意的是有时太直、不太会转弯，压力大时容易硬撑。',
  乙: '乙木日主，像藤蔓和花草：灵活、细腻、会借力，适应环境的能力强。优点是韧劲足、人缘好、懂得变通；要留意的是有时想得太多，遇到选择容易犹豫。',
  丙: '丙火日主，像太阳：热情、外向、行动力强，喜欢被看见，也乐于照亮别人。优点是坦率大方、感染力强；要留意的是脾气来得快去得也快，耐心需要练。',
  丁: '丁火日主，像烛火和炉火：外柔内热，心思细、感受力强，做事有温度也有讲究。优点是专注、体贴、有审美；要留意的是容易把情绪憋在心里，别过度消耗自己。',
  戊: '戊土日主，像高山和大地：稳重、靠谱、包容，答应的事会扛到底。优点是踏实、有担当、让人安心；要留意的是有时比较固执、改变慢，不太爱表达内心。',
  己: '己土日主，像田园之土：务实、细致、善于照顾人和整合资源。优点是耐心、务实、会过日子；要留意的是容易操心、想太多，别把别人的事都揽到自己身上。',
  庚: '庚金日主，像刀剑和矿石：果断、直接、执行力强，讲义气、不怕冲突。优点是爽快、有魄力、解决问题快；要留意的是说话偏硬，容易得罪人而不自知。',
  辛: '辛金日主，像珠玉和细金：精致、敏锐、自尊心强，对品质要求高。优点是审美好、口才和判断力不错；要留意的是敏感、爱面子，遇挫时容易钻牛角尖。',
  壬: '壬水日主，像江河大海：聪明、视野宽、爱自由，点子多、适应力强。优点是格局大、思维活、社交广；要留意的是容易三分钟热度，需要给自己定锚。',
  癸: '癸水日主，像雨露和溪水：内敛、聪慧、直觉灵敏，善于观察细节。优点是心思细、有同理心、想得深；要留意的是情绪容易受环境影响，别闷着自己。',
};

const STRENGTH_TEXT: Record<string, string> = {
  身强: '日主的力量比较足（{ratio}% 的字在生扶你），做事有底气、扛得住压力，适合主动出击、独当一面。传统说法里这一类人更适合“泄、耗、克”——多输出、多担责、多做具体的事，而不是一味再补。',
  中和: '日主力量居中（{ratio}% 的字在生扶你），不算太强也不算弱，属于可进可退的类型。运势配合时容易顺，关键是保持节奏、别大起大落。',
  身弱: '生扶日主的力量偏少（{ratio}%），不是能力差，而是更适合借力：找靠谱的团队、平台和贵人，少硬扛；节奏上先蓄力再出手。传统说法里适合用印（学习、资质、长辈）和比劫（伙伴、同辈）来补。',
};

const SHISHEN_TEXT: Record<string, string> = {
  官杀: '「官杀」分量最重：责任心强、在意规则和评价，适合有明确职责和晋升路径的岗位；压力感也会比一般人重，学会给自己减压。',
  财星: '「财星」分量最重：现实感强，对钱和资源敏感，做事讲回报，适合跟业务、客户、交易打交道；注意别只看眼前收益。',
  食伤: '「食伤」分量最重：表达欲和创造力强，点子多、爱输出，适合内容、技术、设计、销售等靠才华吃饭的方向；注意说话留余地。',
  印星: '「印星」分量最重：爱学习、重安全感，靠知识、资质、平台和长辈贵人吃饭；注意别想得多做得少。',
  比劫: '「比劫」分量最重：独立、自尊心强，朋友多、讲情义，适合自己拿主意或跟伙伴合作；注意钱财往来要分明。',
};

const SHISHEN_GROUP: Record<string, string> = {
  正官: '官杀', 七杀: '官杀',
  正财: '财星', 偏财: '财星',
  食神: '食伤', 伤官: '食伤',
  正印: '印星', 偏印: '印星',
  比肩: '比劫', 劫财: '比劫',
};

export const MAJOR_STAR_TEXT: Record<string, string> = {
  紫微: '有主见、重面子，自带一点“领头”的气场，喜欢掌控局面，也愿意担责任；留意别太爱面子、听不进反对意见。',
  天机: '脑子转得快，善于分析、规划和变通，点子多、学东西快；留意别想太多、变来变去，定下的事尽量做完。',
  太阳: '热情大方，乐于付出，喜欢光明正大地做事，社交面广；留意别太操心别人的事，也别为了面子硬撑。',
  武曲: '务实、果断、执行力强，对钱和结果敏感，说做就做；留意别太刚、太直接，人情世故需要柔一点。',
  天同: '温和、随和、懂享受生活，人缘好、不爱争；留意别太安于舒适区，该争取的时候要主动。',
  廉贞: '有原则也有个性，爱憎分明，做事有冲劲，重感情；留意情绪起伏和较真，别让自己太紧绷。',
  天府: '稳重、保守、善于守成和管资源，让人有安全感，会过日子；留意别太求稳而错过机会。',
  太阴: '细腻、内敛、重感情，审美好，善于观察和储蓄；留意情绪敏感、容易多愁善感，别把话都憋着。',
  贪狼: '多才多艺、好奇心强、社交能力好，懂人情世故，也爱新鲜事物；留意欲望和节制，别什么都想要。',
  巨门: '口才和洞察力是强项，喜欢追根究底，适合靠“说”和“研究”吃饭；留意说话直、容易招口舌，多留口德。',
  天相: '重义气、讲体面，善于协调和辅佐，是很好的合作伙伴；留意别太在意别人眼光、优柔寡断。',
  天梁: '正直、有原则，爱照顾人、有贵人运，适合专业和管理路线；留意别太说教。',
  七杀: '果断、有冲劲、抗压能力强，敢闯敢拼，适合有挑战的岗位；留意脾气和节奏，别把自己逼得太紧。',
  破军: '敢破敢立，不喜欢一成不变，开创力强，人生常有转折；留意冲动决策，重大选择先想清楚再动。',
};

const DAYUN_TEXT: Record<string, string> = {
  比劫: '这十年更容易靠自己和同辈伙伴打开局面，自主性变强，但合作和钱财往来要先讲清楚。',
  食伤: '这十年更适合靠表达、作品、才华输出打开局面，适合做内容、技术、产品，也更愿意创新。',
  财星: '这十年对钱和机会更敏感，赚钱的动力和机会都会多，注意量力而行、别只图快。',
  官杀: '这十年事业压力与机会并存，适合争取晋升、承担责任、拿到更大的舞台，同时注意身心平衡。',
  印星: '这十年适合学习、拿资质、靠平台和贵人厚积薄发，节奏慢半拍但更稳。',
};

const OPPOSITE_BRANCH: Record<string, string> = {
  子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅',
  卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳',
};

function starLine(name: string): string {
  const t = MAJOR_STAR_TEXT[name];
  return t ? `${name}：${t}` : `${name}。`;
}

function palaceStars(palaces: ZiweiPalace[], name: string): { palace: ZiweiPalace | null; used: ZiweiPalace[]; borrowed: boolean } {
  const palace = palaces.find((p) => p.name === name) || null;
  if (!palace) return { palace: null, used: [], borrowed: false };
  if (palace.majorStars.length > 0) return { palace, used: palace.majorStars, borrowed: false };
  const oppBranch = OPPOSITE_BRANCH[palace.branch];
  const opp = palaces.find((p) => p.branch === oppBranch) || null;
  if (opp && opp.majorStars.length > 0) return { palace, used: opp.majorStars, borrowed: true };
  return { palace, used: [], borrowed: false };
}

function palindromeText(palaces: ZiweiPalace[], name: string): string {
  const { palace, used, borrowed } = palaceStars(palaces, name);
  if (!palace) return '';
  if (used.length === 0) return `「${name}」没有主星（空宫），这一块更看大运和后天环境，先把当下的事做扎实。`;
  const stars = used.slice(0, 2).map((s) => s.name + (s.mutagen ? `（化${s.mutagen}）` : ''));
  const prefix = borrowed ? `「${name}」空宫，借对宫主星 ${stars.join('、')} 来看：` : `「${name}」主星 ${stars.join('、')}：`;
  return prefix + used.slice(0, 2).map((s) => starLine(s.name)).join(' ');
}

function topGroups(tally: Record<string, number>): { group: string; count: number }[] {
  const groups: Record<string, number> = {};
  for (const [k, v] of Object.entries(tally)) {
    const g = SHISHEN_GROUP[k];
    if (g) groups[g] = (groups[g] || 0) + v;
  }
  return Object.entries(groups)
    .map(([group, count]) => ({ group, count }))
    .sort((a, b) => b.count - a.count);
}

/** 组装解读章节：性格 / 强弱 / 十神 / 五行 / 紫微命宫 / 事业财运 / 感情健康 / 大运 */
export function buildInterpretation(
  chart: BaziChart,
  nowYear: number,
  current: DaYunItem | null
): InterpretationSection[] {
  const sections: InterpretationSection[] = [];
  const dm = chart.dayMaster;

  sections.push({
    key: 'personality',
    title: `日主性格 · ${dm.yinYang}${dm.element}（${dm.gan}）`,
    text: DAY_MASTER_TEXT[dm.gan] || '',
  });

  const pct = Math.round(chart.strength.ratio * 100);
  sections.push({
    key: 'strength',
    title: `身强身弱 · ${chart.strength.level}`,
    text:
      `判断：${chart.strength.level}。` + STRENGTH_TEXT[chart.strength.level].replace('{ratio}', String(pct)) +
      ` 生扶你的五行为「${chart.strength.supportElements.join('、')}」。`,
  });

  const tally = chart.shiShenTally;
  const sortedGods = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  const groups = topGroups(tally);
  const shishenText = groups.length
    ? `十神出现次数：${sortedGods.map(([k, v]) => `${k}${v}`).join('、')}。其中${SHISHEN_TEXT[groups[0].group]}`
    : '本盘十神信息较少。';
  sections.push({ key: 'shishen', title: '十神结构', text: shishenText });

  const wx = chart.wuxingCount;
  const entries = Object.entries(wx).sort((a, b) => b[1] - a[1]);
  const most = entries[0];
  const least = entries[entries.length - 1];
  const missing = Object.keys(wx).filter((k) => wx[k] === 0);
  const drain = most[0];
  sections.push({
    key: 'wuxing',
    title: '五行平衡',
    text:
      `五行分布（四柱八字共 8 字）：${Object.keys(wx).map((k) => `${k}${wx[k]}`).join('、')}。` +
      `最旺的是「${most[0]}」（${most[1]} 个），最少的是「${least[0]}」（${least[1]} 个）` +
      (missing.length ? `，缺${missing.join('、')}。` : '。') +
      `传统命理讲究五行流通平衡：${drain}偏旺时，一般会用“克它的”和“泄它的”来调和，具体喜忌还要结合大运流年综合看，本站只做简化提示。`,
  });

  const zw = chart.ziwei;
  if (zw) {
    const soulStars = palaceStars(zw.palaces, '命宫');
    let ziweiText = `命宫在「${zw.soulBranch}」，身宫在「${zw.bodyBranch}」，五行局「${zw.fiveElementsClass}」，命主「${zw.soulStar}」、身主「${zw.bodyStar}」。`;
    if (soulStars.palace && soulStars.used.length > 0) {
      const names = soulStars.used.slice(0, 2).map((s) => s.name + (s.mutagen ? `（化${s.mutagen}）` : ''));
      ziweiText +=
        (soulStars.borrowed ? `命宫无主星，借对宫 ${names.join('、')} 来看：` : `命宫主星：${names.join('、')}。`) +
        soulStars.used.slice(0, 2).map((s) => starLine(s.name)).join(' ');
    } else {
      ziweiText += '命宫没有主星（空宫），性格更受后天环境和运势影响，参考对宫与三方四正综合看。';
    }
    sections.push({ key: 'ziwei', title: '紫微命宫', text: ziweiText });

    sections.push({
      key: 'career',
      title: '事业与财运',
      text: `${palindromeText(zw.palaces, '官禄宫')} ${palindromeText(zw.palaces, '财帛宫')}`,
    });
    sections.push({
      key: 'relationships',
      title: '感情与健康',
      text:
        `${palindromeText(zw.palaces, '夫妻宫')} ${palindromeText(zw.palaces, '疾厄宫')} ` +
        '健康方面以规律作息、定期体检为准，本页内容不构成医疗建议。',
    });
  } else {
    sections.push({ key: 'ziwei', title: '紫微命宫', text: `紫微盘未能排出：${chart.ziweiError || '未知原因'}。` });
  }

  let dayunText = '';
  if (!current) {
    const first = chart.daYun[0];
    dayunText = `${nowYear} 年还没进入第一步大运（约 ${chart.yunStart.years} 年 ${chart.yunStart.months} 个月后起运，公历约 ${chart.yunStart.solarDate} 起运）。`;
    if (first) dayunText += `第一步大运是 ${first.startAge}–${first.endAge} 岁的「${first.ganZhi}」（${first.startYear}–${first.endYear}）。`;
  } else {
    const group = SHISHEN_GROUP[current.ganShiShen] || '';
    dayunText =
      `${nowYear} 年你正走在 ${current.startAge}–${current.endAge} 岁（${current.startYear}–${current.endYear} 年）的「${current.ganZhi}」大运，` +
      `天干十神为「${current.ganShiShen || '—'}」。` +
      (group && DAYUN_TEXT[group] ? DAYUN_TEXT[group] : '');
  }
  const idx = current ? chart.daYun.findIndex((d) => d.index === current.index) : -1;
  const nextList = (idx >= 0 ? chart.daYun.slice(idx + 1, idx + 4) : chart.daYun.slice(0, 3))
    .map((d) => `${d.startAge}–${d.endAge} 岁 ${d.startYear}–${d.endYear}「${d.ganZhi}」${d.ganShiShen ? '（' + d.ganShiShen + '）' : ''}`);
  if (nextList.length) dayunText += ` 接下来几步大运：${nextList.join('；')}。`;
  sections.push({ key: 'dayun', title: '大运走势', text: dayunText });

  return sections;
}
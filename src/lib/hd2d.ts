// HD-2D World Builder prompt helper + sample map metadata.
// Sample blockouts are generated from the MIT-licensed Return7-T/hd2d-world-builder v0.4.0 examples.
export type Hd2dDemoId = 'terraces' | 'grove' | 'basin' | 'estuary';
export type Hd2dTwist = 'ask' | 'explore' | 'direct' | 'bridge' | 'climb' | 'loop';
export type Hd2dAgent = 'claude' | 'codex' | 'antigravity' | 'any';
export type Hd2dMode = 'route' | 'full';
export type Hd2dLang = 'en' | 'zh';

export interface Hd2dDemo {
  id: Hd2dDemoId;
  name: string;
  tab: string;
  src: string;
  blurb: string;
  chips: string[];
}

export const HD2D_DEMOS: Hd2dDemo[] = [
  {
    id: 'terraces',
    name: 'Windchime Harbor',
    tab: 'Terraced port',
    src: '/hd2d-world-builder/demo/terraces/',
    blurb:
      'A two-level harbor town. Climb the west ramp, cross the upper bridge, then take the stairs down and walk underneath the same bridge along the water.',
    chips: ['2 levels', 'Bridge over + under', '6 places'],
  },
  {
    id: 'grove',
    name: 'Forest Rest Stop',
    tab: 'Forest rest stop',
    src: '/hd2d-world-builder/demo/grove/',
    blurb:
      'A single-level clearing with one walk-in rest house, a campsite and a short loop — the simplest map to read when you want to see how a blockout feels.',
    chips: ['Single level', '3 places', 'Quick read'],
  },
  {
    id: 'basin',
    name: 'Spring Basin Market',
    tab: 'Oasis market',
    src: '/hd2d-world-builder/demo/basin/',
    blurb:
      'A deep spring splits the market into two banks. Stairs on the east and a ramp on the west make a loop around the pool, with an observatory terrace above.',
    chips: ['Loop route', 'Ramp + stairs', '11 places'],
  },
  {
    id: 'estuary',
    name: 'Tidal Forest',
    tab: 'Tidal forest',
    src: '/hd2d-world-builder/demo/estuary/',
    blurb:
      'A boardwalk crosses a tidal channel, then branches toward a lookout. Use “Follow route” to watch the crossing without steering.',
    chips: ['Boardwalk', 'Lookout', '5 places'],
  },
];

export const HD2D_TWISTS: Array<{
  value: Hd2dTwist;
  label: string;
  hint: string;
  en: string;
  zh: string;
}> = [
  {
    value: 'ask',
    label: 'Let the agent ask once',
    hint: 'Direct or exploratory?',
    en: 'If my route preference is unclear, ask me once whether I want a direct path or more exploration; otherwise make a reasonable assumption and note it.',
    zh: '只有走法不明确时，问一次「简单明了」还是「多些探索」；其他不影响方向的空白用可修改的假设填补。',
  },
  {
    value: 'explore',
    label: 'Explore side alleys',
    hint: 'Different way back',
    en: 'Prefer exploration: side alleys and a return route that differs from the way in.',
    zh: '偏好多些探索：路上有支路和绕行，回程要走一条和来路不同的路线。',
  },
  {
    value: 'direct',
    label: 'Direct main route',
    hint: 'Clear path, one side street',
    en: 'Prefer a direct main route from the entrance to the destination, with one clear side street.',
    zh: '偏好简单明了的主路线，从入口直接到目的地，途中保留一条清楚的支路。',
  },
  {
    value: 'bridge',
    label: 'Over + under a bridge',
    hint: 'Cross it, then walk beneath',
    en: 'Let players cross a bridge and later walk underneath that same bridge.',
    zh: '让玩家先走过一座桥，再从同一座桥下面穿过去。',
  },
  {
    value: 'climb',
    label: 'Winding climb to a landmark',
    hint: 'See it early, reach it later',
    en: 'Let players see the main landmark from the entrance, but take a winding climb to reach it.',
    zh: '让玩家在入口就能看见主地标，但要绕一段上坡路才到。',
  },
  {
    value: 'loop',
    label: 'Loop back to the start',
    hint: 'Return a different way',
    en: 'Make the return trip a different loop back to the entrance.',
    zh: '回程走另一条环线，绕回入口。',
  },
];

export const HD2D_AGENTS: Array<{ value: Hd2dAgent; label: string; nameEn: string; nameZh: string }> = [
  { value: 'claude', label: 'Claude Code', nameEn: 'Claude Code', nameZh: 'Claude Code' },
  { value: 'codex', label: 'Codex', nameEn: 'Codex', nameZh: 'Codex' },
  { value: 'antigravity', label: 'Antigravity', nameEn: 'Antigravity', nameZh: 'Antigravity' },
  { value: 'any', label: 'Any coding agent', nameEn: '', nameZh: '' },
];

export interface Hd2dPromptInput {
  idea: string;
  start: string;
  end: string;
  landmarks: string;
  twist: Hd2dTwist;
  agent: Hd2dAgent;
  mode: Hd2dMode;
  lang: Hd2dLang;
}

export const HD2D_DEFAULT_INPUT: Hd2dPromptInput = {
  idea: 'a snowy mountain harbor town with a bell tower, a covered wooden bridge and a hot spring',
  start: 'the south gate',
  end: 'the bell tower',
  landmarks: 'bell tower, covered bridge, hot spring',
  twist: 'bridge',
  agent: 'claude',
  mode: 'route',
  lang: 'en',
};

export const HD2D_PRESETS: Array<{
  id: string;
  label: string;
  hint: string;
  input: Pick<Hd2dPromptInput, 'idea' | 'start' | 'end' | 'landmarks' | 'twist'>;
}> = [
  {
    id: 'snow',
    label: 'Snow town',
    hint: 'Bell tower + bridge',
    input: {
      idea: 'a snowy mountain harbor town with a bell tower, a covered wooden bridge and a hot spring',
      start: 'the south gate',
      end: 'the bell tower',
      landmarks: 'bell tower, covered bridge, hot spring',
      twist: 'bridge',
    },
  },
  {
    id: 'oasis',
    label: 'Oasis market',
    hint: 'Spring splits the road',
    input: {
      idea: 'an oasis market town built around a deep spring, with rug stalls, spice lanes and a star observatory',
      start: 'the south caravan trail',
      end: 'the astrolabe gate',
      landmarks: 'spring pool, rug market, blue steps, astrolabe gate',
      twist: 'climb',
    },
  },
  {
    id: 'tidal',
    label: 'Tidal forest',
    hint: 'Boardwalk + lookout',
    input: {
      idea: 'a tidal forest with a boardwalk crossing a shallow channel and a lookout over the water',
      start: 'the forest gate',
      end: 'the tide watch',
      landmarks: 'tidal channel, boardwalk, tide-watch rock',
      twist: 'explore',
    },
  },
  {
    id: 'forest',
    label: 'Forest stop',
    hint: 'One rest house',
    input: {
      idea: 'a quiet forest rest stop with a single walk-in lodge, a campsite and a short trail',
      start: 'the grove gate',
      end: 'the campsite',
      landmarks: 'rest lodge, campsite',
      twist: 'direct',
    },
  },
];

export const HD2D_LIMITS = {
  idea: 240,
  short: 90,
  landmarks: 180,
};

export function normalizeHd2dInput(raw: Partial<Record<keyof Hd2dPromptInput, unknown>>): Hd2dPromptInput {
  const pick = (v: unknown, max: number, fallback: string): string => {
    if (typeof v !== 'string') return fallback;
    const clean = v.replace(/\s+/g, ' ').trim().slice(0, max);
    return clean || fallback;
  };
  const twist = HD2D_TWISTS.some((t) => t.value === raw.twist) ? (raw.twist as Hd2dTwist) : HD2D_DEFAULT_INPUT.twist;
  const agent = HD2D_AGENTS.some((a) => a.value === raw.agent) ? (raw.agent as Hd2dAgent) : HD2D_DEFAULT_INPUT.agent;
  const mode: Hd2dMode = raw.mode === 'full' ? 'full' : 'route';
  const lang: Hd2dLang = raw.lang === 'zh' ? 'zh' : 'en';
  return {
    idea: pick(raw.idea, HD2D_LIMITS.idea, HD2D_DEFAULT_INPUT.idea),
    start: pick(raw.start, HD2D_LIMITS.short, HD2D_DEFAULT_INPUT.start),
    end: pick(raw.end, HD2D_LIMITS.short, HD2D_DEFAULT_INPUT.end),
    landmarks: pick(raw.landmarks, HD2D_LIMITS.landmarks, HD2D_DEFAULT_INPUT.landmarks),
    twist,
    agent,
    mode,
    lang,
  };
}

const EN_FULL = `After I choose a layout, continue through the full six-stage workflow:
2. Plan the map. Keep the chosen plan. Write world.json and routes.json in metres, record footprints, connectors and heights at crossings, and test the trip out and back plus a path that should hit a real barrier.
3. Walk the blockout. Run check-world.mjs, then blockout.mjs in a new folder. Deliver offline HTML, a GLB and a Godot project. Show the overview and player camera; fix any blocked segment by position and floor and walk it again.
4. Build editable models. Preserve the approved routes. Start with the most representative area, share components where useful, check silhouettes, entrances, clearance and the reverse view with textures off, and list unfinished areas.
5. Paint the surfaces. Match the reference and the character's pixel scale. Separate repeating materials, whole doors and windows, and transparent props. Set UVs to real dimensions and check seams, identical wear marks and shimmer in motion.
6. Review in play. Keep the gameplay camera fixed. Compare neutral lighting, the intended lighting and depth of field separately. Walk the party out and back, fix the first stage that looks wrong, and deliver the source files, runnable build, test results and remaining gaps.

Stop after each stage and wait for my approval.`;

const ZH_FULL = `我选定布局后，继续走完六段流程：
2. 落地规划：以选定方案为准，写 world.json 和 routes.json（米制），记录建筑占地、不可走区域、坡道两端、入口、目标、灯点，标记来回路径和一条应被障碍拦住的路线；遇到叠层分别写站位和到达高度。
3. 白模试走：用 scripts/check-world.mjs 检查数据，再用 scripts/blockout.mjs 输出到新目录，交付可离线打开的 index.html、blockout.glb 和 Godot 预览工程；给我鸟瞰和玩家视角，按坐标和楼层定位并修好走不通的路段，修好后重走确认。
4. 精模：保留已确认路线，在 Blender 先做关键区域的可编辑精模，用实际游戏相机和角色尺度检查剪影、承重、净空、坡口台阶和回程；共享可复用构件，并列出未完成区域。
5. 材质与像素小件：按角色原画和实际镜头估算每米像素尺度，复用已有素材，分开可平铺表面、整门整窗和透明小件，检查接缝、重复磨损和移动闪烁，只返修有问题的部分。
6. 灯光、试玩与交付：保持游戏相机固定，分别比较 neutral、目标灯光和景深；沿去程和回程试走，修复最影响角色、认路和画风的问题，交付源文件、可启动版本、测试结果与已知问题。

每完成一个阶段就停下来等我确认。`;

export function buildHd2dPrompt(input: Hd2dPromptInput): { title: string; text: string; chars: number; stageLabel: string } {
  const s = normalizeHd2dInput(input);
  const twist = HD2D_TWISTS.find((t) => t.value === s.twist) ?? HD2D_TWISTS[0];
  const agent = HD2D_AGENTS.find((a) => a.value === s.agent) ?? HD2D_AGENTS[0];
  const stageLabel = s.mode === 'full' ? '6-stage workflow' : 'Stage 1 · compare routes';

  let text: string;
  if (s.lang === 'zh') {
    const lead = agent.nameZh
      ? `请在 ${agent.nameZh} 里使用 hd2d-world-builder，做一张这样的地图：${s.idea}。`
      : `请使用 hd2d-world-builder，做一张这样的地图：${s.idea}。`;
    const lines = [
      lead,
      '',
      `入口：${s.start}。`,
      `目的地：${s.end}。`,
      `保留这些不可动的地标：${s.landmarks}。`,
      `路线偏好：${twist.zh}`,
      '',
      '请先用一段话整理主题、规模、路线、不可动的地标和准备使用的引擎。请给 3 个原创新布局，统一画幅、镜头、时段和画风。逐案说明从入口能看见什么、玩家要怎么走、哪里有高低差、回程有没有捷径；优先改变连通关系、地标顺序、入口视线、分层方式中的两项。给每案画一张带方向的路线示意图。等我选完再做规划和白模。',
    ];
    if (s.mode === 'full') lines.push('', ZH_FULL);
    lines.push('', '请用中文回复。');
    text = lines.join('\n');
  } else {
    const lead = agent.nameEn
      ? `Use hd2d-world-builder in ${agent.nameEn} to design ${s.idea}.`
      : `Use hd2d-world-builder to design ${s.idea}.`;
    const lines = [
      lead,
      '',
      `Start: ${s.start}.`,
      `Destination: ${s.end}.`,
      `Keep these landmarks fixed: ${s.landmarks}.`,
      `Route preference: ${twist.en}`,
      '',
      'First, sum up the theme, scale, route, fixed landmarks and target engine in one paragraph. Then show me three original layouts with truly different routes, in the same style and camera view. For each layout, explain what players see from the entrance, how they walk the route, where the height changes are, and whether the return trip has a shortcut. Draw a route diagram with direction arrows for each layout. Wait for my choice before planning or building anything.',
    ];
    if (s.mode === 'full') lines.push('', EN_FULL);
    lines.push('', 'Reply in English.');
    text = lines.join('\n');
  }

  return {
    title: `HD-2D World Builder prompt · ${s.mode === 'full' ? 'full workflow' : 'stage 1'}`,
    text,
    chars: text.length,
    stageLabel,
  };
}
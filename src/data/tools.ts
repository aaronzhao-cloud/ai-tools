// 工具注册表 —— 加新工具只在这里加一条，路由/首页/sitemap 自动生成
export type ToolCategory = 'pdf' | 'image' | 'text' | 'writing' | 'culture' | 'quiz';

export type Tool = {
  slug: string;
  category: ToolCategory;
  emoji: string;
  name: string;
  brand: string; // 拆成独立站时的品牌名
  brandHtml: string;
  title: string; // 55–60 字符
  description: string; // 140–160 字符
  h1: string;
  intro: string;
  steps: string[];
  faq: { q: string; a: string }[];
  updated: string;
};

export const tools: Tool[] = [
  {
    slug: 'merge-pdf',
    category: 'pdf',
    emoji: '📎',
    name: 'Merge PDF',
    brand: 'MergePDF',
    brandHtml: 'Merge<span>PDF</span>',
    title: 'Merge PDF Without Uploading Files — Free, No Signup',
    description:
      'Merge PDF files right in your browser — nothing gets uploaded, no signup, no file-count limits, and it works offline on Mac, Windows and mobile.',
    h1: 'Merge PDF files without uploading them',
    intro:
      'Drop your PDFs, set the order, hit merge. Everything happens inside this page, so your documents never travel to a server — which is the whole point when the file is a contract, an invoice or a medical record.',
    steps: [
      'Drop two or more PDF files (or click to pick them).',
      'Reorder with the arrows — the list order is the page order.',
      'Click Merge, then Download. The file is built on your machine.',
    ],
    faq: [
      {
        q: 'Are my files uploaded anywhere?',
        a: 'No. The PDFs are read by your browser and merged in memory. There is no server doing the work, so nothing is transmitted.',
      },
      {
        q: 'Is there a file size or count limit?',
        a: 'No artificial limit. The practical ceiling is your device memory — a few hundred MB of PDFs is usually fine on a modern laptop.',
      },
      {
        q: 'Does it work offline?',
        a: 'Yes, once the page has loaded. Turn off Wi-Fi and it still merges.',
      },
    ],
    updated: '2026-12-15',
  },
  {
    slug: 'split-pdf',
    category: 'pdf',
    emoji: '✂️',
    name: 'Split PDF',
    brand: 'SplitPDF',
    brandHtml: 'Split<span>PDF</span>',
    title: 'Split PDF in Your Browser — Free, No Upload',
    description:
      'Split a PDF into single pages or extract just the pages you need, without uploading anything. Runs locally in your browser, free, no signup.',
    h1: 'Split a PDF without uploading it',
    intro:
      'Two ways to cut: one PDF per page (downloaded as a zip), or pull out a page range like 1-3, 7, 12-15 into a single new file. The document stays on your device.',
    steps: [
      'Drop one PDF.',
      'Choose "one file per page" or type a page range.',
      'Click Split, then download the zip or the single PDF.',
    ],
    faq: [
      {
        q: 'What page range format can I type?',
        a: 'Comma separated, with dashes for ranges: 1-3, 7, 12-15. Spaces are ignored.',
      },
      {
        q: 'Will the original file be changed?',
        a: 'Never. The tool only reads it and writes new files.',
      },
      {
        q: 'Is there a page limit?',
        a: 'No hard limit. Very large documents (500+ pages) may take a few seconds and more memory.',
      },
    ],
    updated: '2026-12-15',
  },
  {
    slug: 'jpg-to-pdf',
    category: 'image',
    emoji: '🖼️',
    name: 'JPG to PDF',
    brand: 'JPGtoPDF',
    brandHtml: 'JPG<span>toPDF</span>',
    title: 'JPG to PDF Converter — No Upload, Free, No Signup',
    description:
      'Turn JPG and PNG images into one PDF without uploading your files. Runs entirely in your browser — free, no watermark, no signup, no limit on pages.',
    h1: 'Convert JPG and PNG to PDF locally',
    intro:
      'Screenshots, receipts, scanned pages — drop them in, pick A4 or keep the original size, and get one clean PDF. No watermark, no upload.',
    steps: [
      'Drop your JPG or PNG images.',
      'Pick a page size (A4 with margins, or match the image).',
      'Click Convert, then Download the PDF.',
    ],
    faq: [
      {
        q: 'Does it add a watermark?',
        a: 'No. The PDF contains only your images.',
      },
      {
        q: 'Can I mix JPG and PNG?',
        a: 'Yes, and they keep their order in the list, which becomes the page order.',
      },
      {
        q: 'What happens to the image quality?',
        a: 'The images are embedded as-is, not re-compressed by a server.',
      },
    ],
    updated: '2026-12-15',
  },
  {
    slug: 'speak-to-english',
    category: 'writing',
    emoji: '🎙️',
    name: 'Speak to English',
    brand: 'SpeakEnglish',
    brandHtml: 'Speak<span>English</span>',
    title: 'Speak Your Language, Get Natural English Emails — Free',
    description:
      'Speak Chinese, Bahasa Indonesia, Vietnamese or Spanish and get a polished, natural English email or message in seconds. Free daily uses, no signup.',
    h1: 'Say it in your language. Send it in natural English.',
    intro:
      "Talk (or type) in your own language — say who you're writing to and what you need — and get back a clean, idiomatic English email or chat message. Built for cross-border sales, support and everyday work.",
    steps: [
      'Pick the language you speak, the kind of message you need and a tone.',
      'Tap the mic and talk (or type). Fix any word the speech recognition misheard.',
      'Press "Make it native English", then copy the result or tweak the tone and regenerate.',
    ],
    faq: [
      {
        q: 'Is my voice uploaded?',
        a: "No audio is sent to this site. Speech is turned into text by your browser's speech recognition — in Chrome that uses Google's speech service, in Safari Apple's — and only the recognised text is sent to our AI service to be rewritten. Chrome, Edge and Safari support voice input; in other browsers just type. Never include passwords or card details.",
      },
      {
        q: 'Which languages can I speak?',
        a: 'Chinese (Mandarin), Bahasa Indonesia, Vietnamese, Spanish, English, Japanese, Korean and Thai.',
      },
      {
        q: 'How good is the English?',
        a: 'The prompt asks the model for natural, idiomatic business English while keeping your facts and requests intact, without inventing details. Read it once before sending — you are responsible for the final message.',
      },
      {
        q: 'Is it free?',
        a: 'You get 5 free rewrites every day without an account; the count is kept in your browser. If you have your own OpenAI-compatible API key you can plug it in under Advanced settings.',
      },
    ],
    updated: '2026-12-20',
  },
  {
    slug: 'bazi-ziwei',
    category: 'culture',
    emoji: '☯️',
    name: '八字紫微排盘',
    brand: '命盘',
    brandHtml: '命<span>盘</span>',
    title: '八字排盘 × 紫微斗数在线命盘 — 免费四柱五行与大运解读',
    description:
      '输入公历或农历生日，在线免费排八字四柱、五行强弱、大运与紫微斗数十二宫命盘，并给出性格、事业、财运、感情的中文解读。',
    h1: '八字四柱 + 紫微斗数，一次排清楚',
    intro:
      '填生日、时辰和性别，马上得到四柱干支、五行分布、十步大运和紫微十二宫命盘，并配一份看得懂的中文解读。全部在浏览器里计算，生日资料不上传。',
    steps: [
      '选公历或农历，填出生日期、时辰和性别。',
      '点「开始排盘」，查看四柱、五行、大运和紫微十二宫。',
      '继续往下看性格、事业、财运、感情解读；所有计算只在本页完成。',
    ],
    faq: [
      {
        q: '排盘用的是真太阳时吗？',
        a: '默认按北京时间（UTC+8）标准时间排盘，没有做真太阳时校正。出生地在新疆、西藏等偏西地区，或恰好生在时辰交界前后，建议先自行换算真太阳时再输入。',
      },
      {
        q: '农历生日可以排吗？',
        a: '可以。切到「农历」，如果那一年有闰月且你生在闰月，勾选「闰月」即可，系统会先换算成公历再排盘。',
      },
      {
        q: '结果准不准？',
        a: '四柱、大运、十二宫和主星由开源历法库 lunar-javascript 和 iztro 计算，结果是确定性的。解读部分是简化的规则文案，属于传统文化与娱乐参考，不构成医疗、投资、法律或人生决策建议。',
      },
      {
        q: '我的生日会被保存吗？',
        a: '不会。排盘在你的浏览器里完成，出生信息不会上传服务器，也不需要账号。',
      },
    ],
    updated: '2026-12-20',
  },
  {
    slug: 'trivia-quiz',
    category: 'quiz',
    emoji: '🧠',
    name: 'World Trivia Quiz',
    brand: 'TriviaStar',
    brandHtml: 'Trivia<span>Star</span>',
    title: 'World Trivia Quiz — Free General Knowledge Game, 6 Languages',
    description:
      'Test your general knowledge across geography, science, history, arts and sports. Timed 10-question rounds, instant explanations, 6 languages, no signup.',
    h1: 'Quick-fire trivia: 10 questions, 5 topics, 6 languages',
    intro:
      'Pick a topic and race the clock. Every answer comes with a one-line explanation you can remember. Play in English, 简体中文, Español, Deutsch, Français or 日本語 — best scores are saved in your browser.',
    steps: [
      'Choose a language, then pick a topic or play mixed.',
      'Answer 10 questions before the 15-second timer runs out — speed and streaks add bonus points.',
      'See your score, review every answer, and share the result.',
    ],
    faq: [
      {
        q: 'Is it really free?',
        a: 'Yes — no account and nothing to install. The game is supported by ads.',
      },
      {
        q: 'Which languages are available?',
        a: 'English, Simplified Chinese, Spanish, German, French and Japanese. Translations were produced with AI assistance and may still contain wording a native speaker would polish.',
      },
      {
        q: 'How is my score calculated?',
        a: 'Each correct answer earns 100 points plus up to 50 for speed, and a streak of three or more adds a bonus. Your best score per topic is kept in your browser only.',
      },
      {
        q: 'Can I play offline?',
        a: 'After the page has loaded, yes — the whole question bank is part of the page.',
      },
    ],
    updated: '2026-12-20',
  },
];

export const toolBySlug = (slug: string) => tools.find((t) => t.slug === slug);
export const toolSlugs = tools.map((t) => t.slug);

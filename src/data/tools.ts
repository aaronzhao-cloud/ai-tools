// 工具注册表 —— 加新工具只在这里加一条，路由/首页/sitemap 自动生成
export type ToolCategory = 'pdf' | 'image' | 'text' | 'writing' | 'culture' | 'quiz' | 'calc';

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
  /** 只在这些语种目录下出现（不填 = 所有语种）。例如中文工具 bazi-ziwei 只挂 /zh/。 */
  locales?: string[];
  /** True = 主页只留工具本体，不渲染侧栏 How it works / FAQ 区块；说明统一放 /<slug>/guide/。 */
  guideOnly?: boolean;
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
        a: "When you tap the mic, a short audio clip is recorded and sent to our speech-to-text provider (Alibaba Cloud Model Studio) only to turn it into text, and the audio is not stored. The recognised text is then sent to our AI service to be rewritten. Your browser's own speech recognition is used as a fallback only if the server transcription is unavailable. Never include passwords or card details.",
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
    slug: 'srt-to-vtt',
    category: 'text',
    emoji: '💬',
    name: 'SRT to VTT Converter',
    brand: 'SubtitleConvert',
    brandHtml: 'Subtitle<span>Convert</span>',
    title: 'SRT to VTT Converter — Free, No Upload, Works Offline',
    description:
      'Convert SRT subtitles to VTT (WebVTT) or VTT back to SRT right in your browser. Files stay on your device — free, no signup, no watermark, no limits.',
    h1: 'Convert SRT to VTT (and VTT to SRT) in your browser',
    intro:
      'Paste a subtitle file or drop an .srt / .vtt file, pick a direction and download the result. Timestamps, line breaks and styling tags are handled automatically, and nothing is uploaded — the conversion runs on your device.',
    steps: [
      'Drop an .srt or .vtt file (or paste the text).',
      'Pick the direction: SRT → VTT or VTT → SRT.',
      'Click Convert, then copy the result or download the file.',
    ],
    faq: [
      {
        q: 'What is the difference between SRT and VTT?',
        a: 'SRT is the older, simple format used by most video players; VTT (WebVTT) is the web standard used by HTML5 video players and streaming platforms. The main visual difference is the WEBVTT header and a dot instead of a comma before the milliseconds.',
      },
      {
        q: 'Are my files uploaded?',
        a: 'No. The conversion runs entirely in your browser tab with JavaScript. Your subtitle file never leaves your device.',
      },
      {
        q: 'Does it keep the timing and line breaks?',
        a: 'Yes. Cue start and end times are kept to the millisecond, and multi-line subtitles stay on separate lines. SRT position tags like {\\an8} are removed because VTT does not use them.',
      },
      {
        q: 'Is there a file size limit?',
        a: 'No fixed limit — it depends on your browser memory. A typical 2-hour film subtitle (around 100 KB) converts instantly.',
      },
    ],
    updated: '2026-12-20',
  },
  {
    slug: 'date-calculator',
    category: 'calc',
    emoji: '📅',
    name: 'Date Calculator',
    brand: 'DateCalc',
    brandHtml: 'Date<span>Calc</span>',
    title: 'Date Calculator — Days Between Dates & Add or Subtract Days',
    description:
      'Count the days, weeks and weekdays between two dates, or add and subtract days from any date. Free, instant and works right in your browser — no signup.',
    h1: 'Days between dates and date arithmetic, right in your browser',
    intro:
      'Pick a start and end date to see the exact number of days, weeks and weekdays between them, or add and subtract days from any date. Calculations use plain calendar dates — no time zones, no signup, nothing leaves your device.',
    steps: [
      'Pick a start date and an end date.',
      'Read the total days, weeks and weekdays between them.',
      'Use the second box to add or subtract days from any date.',
    ],
    faq: [
      {
        q: 'How are the days counted?',
        a: 'The difference is the number of calendar days from the start date to the end date (the end date minus the start date). For example, March 1 to March 2 is 1 day.',
      },
      {
        q: 'Are weekends counted?',
        a: 'The total days include every day. The weekdays line counts only Monday to Friday inside the range (both dates included) and does not know about public holidays.',
      },
      {
        q: 'Does it handle leap years?',
        a: 'Yes. Dates are calculated on the real calendar, so February 29 is counted correctly in leap years.',
      },
      {
        q: 'Is my data sent anywhere?',
        a: 'No. All calculations happen in your browser with JavaScript; nothing is uploaded.',
      },
    ],
    updated: '2026-12-20',
  },
  {
    slug: 'bazi-ziwei',
    category: 'culture',
    emoji: '☯️',
    name: 'BaZi & Zi Wei Chart',
    brand: 'BaZi Chart',
    brandHtml: 'BaZi<span>Chart</span>',
    title: 'BaZi & Zi Wei Dou Shu Chart — Chinese-Language Reading',
    description:
      'Enter your solar or lunar birth date to calculate Four Pillars (BaZi), Five Elements, luck cycles and a Zi Wei Dou Shu chart in your browser. Chinese-language reading.',
    h1: 'BaZi Four Pillars + Zi Wei Dou Shu chart in one place',
    intro:
      'Enter your birth date, time and gender to get the Four Pillars, Five Elements balance, ten luck cycles and the twelve palaces of Zi Wei Dou Shu, with a plain-Chinese reading. Everything is calculated in your browser — your birth details are never uploaded. This tool is available in Simplified Chinese only.',
    steps: [
      'Choose the solar or lunar calendar and enter the birth date, time and gender.',
      'Click Start to see the Four Pillars, Five Elements, luck cycles and the Zi Wei twelve palaces.',
      'Scroll down for the personality, career, wealth and relationship reading; everything is calculated on this page.',
    ],
    faq: [
      {
        q: 'Does the chart use true solar time?',
        a: 'By default the chart uses Beijing time (UTC+8) without true-solar-time correction. If you were born far west of Beijing (e.g. Xinjiang, Tibet) or right at the edge of an hour period, convert to true solar time first.',
      },
      {
        q: 'Can I enter a lunar birthday?',
        a: 'Yes. Switch to Lunar, and if that year had a leap month and you were born in it, tick Leap month — the date is converted to the solar calendar first.',
      },
      {
        q: 'How accurate is the result?',
        a: 'The Four Pillars, luck cycles, palaces and main stars are calculated by the open-source lunar-javascript and iztro libraries, so the output is deterministic. The reading is simplified rule-based text for traditional culture and entertainment only — not medical, investment, legal or life advice.',
      },
      {
        q: 'Is my birthday stored?',
        a: 'No. The chart is calculated in your browser; birth details are never uploaded to a server and no account is needed.',
      },
    ],
    updated: '2026-12-20',
    locales: ['zh'],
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
  {
    slug: 'claude-code',
    category: 'calc',
    emoji: '🧮',
    name: 'Claude Code Pricing Calculator',
    brand: 'Claude Code Cost',
    brandHtml: 'Claude Code <span>Cost</span>',
    title: 'Claude Code Pricing Calculator — Pro vs Max vs Ultra vs API',
    description:
      'Estimate your monthly Claude Code cost from requests, tokens and cache hits, then compare Pro, Max, Ultra and pay-as-you-go API prices. Free, no signup.',
    h1: 'Claude Code pricing calculator: API cost vs Pro, Max & Ultra',
    intro:
      'See what Claude Code would cost you each month, then compare that API-equivalent bill with the official Pro, Max and Ultra plans. Everything updates live in your browser — no account and nothing uploaded.',
    steps: [
      'Pick the Claude model you use in Claude Code.',
      'Enter requests per day, average input/output tokens and your cache hit rate.',
      'Read the estimated monthly API cost, breakdown and cheapest plan by price.',
    ],
    faq: [
      {
        q: 'Is Claude Code included in Claude Pro?',
        a: 'Yes. Claude Code is included in every paid Claude plan: Pro ($20/month, or $17/month with annual billing), Max ($100/month), Ultra ($200/month) and Team seats. The Free plan does not include Claude Code.',
      },
      {
        q: 'Does any plan have a fixed token allowance?',
        a: 'No. Anthropic publishes usage limits rather than a fixed token number: paid plans have limits that reset on a rolling five-hour window plus weekly limits, and the same pool is shared across Claude on web, desktop, mobile and Claude Code. How far a token budget goes depends on the model, your codebase and how much you use auto-accept or parallel sessions.',
      },
      {
        q: 'Should I choose a subscription or pay-as-you-go API?',
        a: 'Use the estimate above as a price benchmark. If your API-equivalent cost is lower than $20/month, pay-as-you-go is likely cheaper. If it is above a plan price, the plan can be better value — but check the five-hour and weekly limits first, because heavy parallel sessions can hit them even when the average monthly spend looks low.',
      },
      {
        q: 'What is prompt caching and why does it change the cost?',
        a: 'Claude Code resends conversation history, files and tool output on each request. Prompt caching lets repeated input be read from cache at a much lower rate — for example, Claude Sonnet 5.5 input is $2 per million tokens while a cache read is $0.10 per million. Cache writes cost 1.25x the input price for the 5-minute cache. Raising the cache hit rate in the calculator lowers the estimate.',
      },
      {
        q: 'How accurate is the Claude Code cost estimate?',
        a: 'It multiplies your assumed requests, input tokens, output tokens and cache percentages by the official API list prices checked on December 24, 2026. Real bills vary with conversation length, tool calls, cache writes, fast mode and taxes. Use /cost and /status in Claude Code to replace the defaults with your real averages.',
      },
      {
        q: 'Does Claude Code send my code or usage data anywhere from this page?',
        a: 'No. This calculator runs entirely in your browser and does not upload or store any numbers you enter. Links to Anthropic open in a new tab only when you click them.',
      },
    ],
    updated: '2026-12-24',
    locales: ['en'],
    guideOnly: true,
  },
];

export const toolBySlug = (slug: string) => tools.find((t) => t.slug === slug);
export const toolSlugs = tools.map((t) => t.slug);

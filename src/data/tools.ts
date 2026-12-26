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
  /** 主页顶部那条轻量 guide 链接的文案，默认 Pricing guide。 */
  guideLabel?: string;
  /** 可选：hero 区直达工具的主 CTA（锚点或 URL）。 */
  heroCta?: { label: string; href: string };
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
  {
    slug: 'anthropic-max',
    category: 'calc',
    emoji: '🟠',
    name: 'Anthropic Max Pricing Calculator',
    brand: 'Anthropic Max Cost',
    brandHtml: 'Anthropic Max <span>Cost</span>',
    title: 'Anthropic Max Pricing Calculator — Is $100 Max Worth It?',
    description:
      'Estimate your monthly Claude API-equivalent cost, see when Anthropic Max at $100 beats Pro, Ultra and pay-as-you-go API, and weigh its $100 API credits.',
    h1: 'Anthropic Max pricing calculator: is Max worth $100 a month?',
    intro:
      'See what your Claude usage would cost on the API, then compare that bill with Pro, Max and Ultra. Quick presets and live results — nothing leaves your browser.',
    steps: [
      'Pick a Claude model and a usage preset that matches how you work.',
      'Adjust requests per day, tokens and cache rates to match your real sessions.',
      'Compare the API-equivalent bill with Pro, Max and Ultra, plus Max’s included API credits.',
    ],
    faq: [
      {
        q: 'How much does Anthropic Max cost?',
        a: 'Max is $100 per month before tax. Ultra is $200/month; Pro is $20/month or $17/month with annual billing ($200 billed upfront). Prices checked December 24, 2026 on claude.com/pricing.',
      },
      {
        q: 'What does Max include over Pro?',
        a: 'Max gives 5x Pro usage every 5 hours and every week, Fable included up to half your weekly limit, $100/month in Claude Platform API credits, priority access at high traffic times, early access to advanced features, and everything in Pro including Claude Code.',
      },
      {
        q: 'When is Max cheaper than paying for the Claude API?',
        a: 'When your monthly API-equivalent usage at your real token and cache mix costs more than $100. Use the calculator above to see your own break-even requests per day. There is no fixed message count because token use varies with the model, context and tools.',
      },
      {
        q: 'Are the $100 API credits the same as Max plan usage?',
        a: 'No. Plan usage covers Claude apps and Claude Code under the five-hour and weekly limits. The $100/month API credit is for building on the Claude Platform API, is separate from plan usage, and does not roll over to the next month.',
      },
      {
        q: 'Is Max or Ultra right for me?',
        a: 'Max ($100) gives 5x Pro usage every 5 hours and weekly. Ultra ($200) gives 10x Pro weekly usage, no 5-hour limit for verified accounts and $200/month in API credits. If you rarely hit the 5-hour cap and your API-equivalent usage is under $200, Max is the cheaper step up.',
      },
      {
        q: 'Does this calculator send my usage data anywhere?',
        a: 'No. Everything runs in your browser; nothing you enter is uploaded or stored.',
      },
    ],
    updated: '2026-12-24',
    locales: ['en'],
    guideOnly: true,
    guideLabel: 'Pricing guide',
  },
  {
    slug: 'opus-5-6',
    category: 'calc',
    emoji: '🟠',
    name: 'Claude Opus 5.6 Pricing Calculator',
    brand: 'Opus 5.6 Cost',
    brandHtml: 'Opus 5.6 <span>Cost</span>',
    title: 'Claude Opus 5.6 Pricing Calculator — API Cost & Fast Mode',
    description:
      'Calculate Claude Opus 5.6 API cost from tokens, cache hits, Batch or Fast mode, compare it with Opus 5.5 and Sonnet 5.6, and see when Pro or Max pays off.',
    h1: 'Claude Opus 5.6 pricing calculator: API cost, Fast mode & plan break-even',
    intro:
      'See what Claude Opus 5.6 costs each month from your real token and cache mix. Switch between standard, Batch and Fast mode, then compare the bill with Opus 5.5, Sonnet 5.6 and the Pro, Max and Ultra plans — live in your browser.',
    steps: [
      'Pick a model and pricing mode: standard, Batch −50% or Fast mode 2×.',
      'Enter requests per day, tokens per request, cache hit and cache write rates.',
      'Read the monthly API cost, compare it with other models and see which plan is cheapest.',
    ],
    faq: [
      {
        q: 'How much does Claude Opus 5.6 cost?',
        a: 'On the Claude Platform, Opus 5.6 costs $4 per million input tokens and $20 per million output tokens — the same list prices as Opus 5.5. Cache reads are $0.20, 5-minute cache writes $5, 1-hour cache writes $8, and Batch API calls $2 input / $10 output per million tokens.',
      },
      {
        q: 'Is Claude Opus 5.6 more expensive than Opus 5.5?',
        a: 'No. Both models list at $4 per million input tokens and $20 per million output tokens, with identical cache rates. Anthropic says Opus 5.6 scores higher in its benchmarks at a similar or lower cost per task from medium effort upward.',
      },
      {
        q: 'What is Opus 5.6 Fast mode and what does it cost?',
        a: 'Fast mode runs Opus 5.6 at up to 2.5× the output speed for $8 per million input tokens and $40 per million output tokens — double the standard rate. It is available on Google Cloud at launch and coming soon to the native Claude Platform, and it cannot be combined with the Batch API.',
      },
      {
        q: 'What is the difference between Opus 5.6 and Sonnet 5.6?',
        a: 'Sonnet 5.6 costs half as much ($2 input / $10 output per million tokens) and is the default model on Claude’s Free plan. Both have a 1M-token context window, 128K max output and an October 2026 knowledge cutoff. Opus 5.6 is the stronger pick for long-running agentic coding, vision and 3D work; Sonnet 5.6 suits high-volume everyday tasks.',
      },
      {
        q: 'Is Opus 5.6 included in Claude Pro, Max or Ultra?',
        a: 'Yes. Opus 5.6 is available on all paid Claude plans: Pro at $20/month ($17/month billed annually), Max at $100/month and Ultra at $200/month. The Free plan uses Sonnet 5.6 by default. Eligible paid plans get up to 2× usage limits from Dec 21, 2026 to Jan 3, 2027, 4 p.m. PT.',
      },
      {
        q: 'Does Opus 5.6 cost more for long context?',
        a: 'No. The full 1M-token context window is billed at standard rates, so a 900K-token request costs the same per token as a 9K-token request. The only add-on multipliers are Fast mode (2×), Batch API (−50%) and US-only inference (+10%).',
      },
      {
        q: 'How does prompt caching change the Opus 5.6 bill?',
        a: 'Cached input reads cost $0.20 per million tokens instead of $4. Writing to the cache costs $5 per million tokens for a 5-minute cache (1.25× input) or $8 for a 1-hour cache (2× input). In the default example on this page, caching cuts the monthly bill substantially; raise the cache hit rate to see your own savings.',
      },
      {
        q: 'Can Batch API and Fast mode be combined on Opus 5.6?',
        a: 'No. Batch API takes 50% off asynchronous input and output ($2 / $10 per million tokens) and cannot be combined with Fast mode. Prompt-caching discounts stack with Batch, and US-only inference (+10%) stacks with both modes.',
      },
      {
        q: 'Does thinking cost extra on Opus 5.6?',
        a: 'Thinking is always on for Opus 5.6, and requests that turn it off return an error. Thinking tokens are billed as output tokens, so raising the effort level or asking for deeper reasoning increases the output part of your bill.',
      },
      {
        q: 'Does this calculator send my usage data anywhere?',
        a: 'No. Everything runs in your browser; nothing you enter is uploaded or stored. Links to Anthropic open in a new tab only when you click them.',
      },
    ],
    updated: '2026-12-25',
    locales: ['en'],
    guideOnly: true,
    guideLabel: 'Pricing guide',
  },
  {
    slug: 'apple-virtualization',
    category: 'calc',
    emoji: '💻',
    name: 'Apple Virtualization Picker',
    brand: 'Apple Virt Picker',
    brandHtml: 'Apple Virt <span>Picker</span>',
    title: 'Apple Virtualization vs UTM, OrbStack & Parallels (2026)',
    description:
      'Compare Apple Virtualization framework, UTM, OrbStack, Docker Desktop and Parallels Desktop on price, Windows/Linux support, GUI and containers. Free picker.',
    h1: 'Apple Virtualization vs UTM, OrbStack, Docker Desktop & Parallels',
    intro:
      'Pick what you need to run, your budget and who will use it to get a Mac virtualization pick with a runner-up, or compare all five options side by side. Prices and capabilities come from official vendor pages, checked December 24, 2026.',
    steps: [
      'Choose what you need to run: Windows apps, a Linux VM, a macOS VM, containers or a VM inside your own app.',
      'Set your budget and whether it is for personal, commercial or team use.',
      'Read the recommended option, the runner-up and the price note for your use case.',
    ],
    faq: [
      {
        q: 'Is Apple Virtualization framework free?',
        a: 'Yes. It is a macOS developer framework included with macOS 11 and later; you build against it in Xcode with Swift or Objective-C. There is no standalone Apple VM app and no licence fee.',
      },
      {
        q: 'Can Apple Virtualization run Windows?',
        a: 'No. The framework runs macOS and Linux guests. For Windows 11 on Apple silicon, use UTM (free) or Parallels Desktop (paid, Microsoft-authorized).',
      },
      {
        q: 'What is the difference between the Virtualization framework and UTM?',
        a: 'Virtualization is a low-level API for developers embedding VMs in their own app. UTM is a finished, free and open-source app built on QEMU and Apple Virtualization that lets you create and run Windows, Linux, macOS and classic VMs without writing code.',
      },
      {
        q: 'Is OrbStack or Docker Desktop better for containers on Mac?',
        a: 'Both run Docker containers. OrbStack is Mac-only and free for personal use, with Pro at $8/user/month billed annually for commercial use. Docker Desktop is cross-platform, free for personal use, education, non-commercial open source and small businesses, and requires Pro from $9/user/month annual otherwise. For a team already using Docker across platforms, Docker Desktop is the safer default.',
      },
      {
        q: 'Does Parallels Desktop include a Windows licence?',
        a: 'No. Parallels is sold as a separate subscription: Standard $99.99/year list, Pro $119.99/year list and Business $149.99/year list (promos at check were lower). Windows 11 needs its own licence.',
      },
      {
        q: 'Which option is cheapest for a Mac user who only needs Linux?',
        a: 'UTM is free and open source, and Apple’s Virtualization framework is free if you are writing your own app. OrbStack is free for personal, non-commercial use; commercial use needs its $8/user/month Pro plan.',
      },
    ],
    updated: '2026-12-24',
    locales: ['en'],
    guideOnly: true,
    guideLabel: "Buyer's guide",
  },
  {
    slug: 'moonshot-kimi',
    category: 'calc',
    emoji: '🌙',
    name: 'Kimi API Pricing Calculator',
    brand: 'Kimi API Cost',
    brandHtml: 'Kimi API <span>Cost</span>',
    title: 'Kimi API Pricing Calculator — K3.1 Pro & K3.2 Flash Cost 2026',
    description:
      'Estimate Kimi K3.1 Pro, Highspeed, K3 and K3.2 Flash API costs from tokens, cache hits, TTL and batch mode, in USD or CNY. Compare models and Kimi plans. Free.',
    h1: 'Kimi API pricing calculator: K3.1 Pro, K3.2 Flash & K3 cost',
    intro:
      'Estimate your monthly Kimi API bill from requests, tokens and cache behavior, switch between USD and CNY, and compare K3.1 Pro, Highspeed and K3 side by side, plus the new K3.2 Flash published rates. Runs entirely in your browser.',
    steps: [
      'Pick a Kimi model, currency and whether the workload can use the Batch API.',
      'Enter requests, tokens, cache hit and cache write rates, then choose a 5-minute or 1-hour cache TTL.',
      'Read the monthly estimate, cache savings and the same usage priced across all three models.',
    ],
    faq: [
      {
        q: 'How much does the Kimi API cost?',
        a: 'Kimi API is pay-as-you-go and priced per million tokens. As of December 24, 2026, Kimi K3.1 Pro is $2 input / $10 output, cache hits $0.20 and cache writes $2 (5-minute) or $4 (1-hour). K3.1 Pro Highspeed is $4/$20, and Kimi K3 is $3/$15. CNY prices on the Chinese platform are ¥13/¥68, ¥26/¥136 and ¥20/¥100 respectively.',
      },
      {
        q: 'What is Kimi K3.1 Pro’s context window?',
        a: 'All current K3-series models support a 1,048,576-token (1M) context window. Kimi API prices do not tier up by context length, but longer prompts cost more simply because they contain more tokens.',
      },
      {
        q: 'How does Kimi context caching work?',
        a: 'The Kimi API automatically caches repeated request prefixes. Cache hits cost a fraction of uncached input: $0.20 versus $2.00 per million tokens on K3.1 Pro. Cache writes are billed separately by TTL: $2 per million for 5 minutes or $4 per million for 1 hour on K3.1 Pro. A longer TTL costs more up front but helps when requests arrive more than five minutes apart.',
      },
      {
        q: 'Does Kimi offer a Batch API discount?',
        a: 'Yes. Batch API is available for kimi-k3.1-pro and kimi-k3 and bills at 60% of standard prices. It is not listed for K3.1 Pro Highspeed, and it suits large, non-urgent jobs rather than interactive chat.',
      },
      {
        q: 'Is Kimi membership the same as Kimi API?',
        a: 'No. Kimi API is pay-as-you-go on the open platform with no subscription. Kimi membership (Free, Plus $19/mo, Pro $39/mo, Max $99/mo, Ultra $199/mo; annual billing lowers the effective monthly price) is a separate consumer plan with shared credits for Kimi apps and Kimi Code, not a fixed token allowance for API calls.',
      },
      {
        q: 'What is Kimi K3.2 Flash pricing?',
        a: 'Kimi has published K3.2 Flash at $0.30 input / $1.20 output, $0.006 cache hit, and $0.30 (5-minute) / $0.60 (1-hour) cache write per million tokens. As of December 24, 2026 it is not yet available on the self-serve Kimi API Platform; the official pricing page says to contact sales for access.',
      },
    ],
    updated: '2026-12-24',
    locales: ['en'],
    guideOnly: true,
    guideLabel: 'Pricing guide',
  },
  {
    slug: 'gvisor',
    category: 'calc',
    emoji: '🛡️',
    name: 'AI Agent Sandbox Picker',
    brand: 'Agent Sandbox Picker',
    brandHtml: 'Agent Sandbox <span>Picker</span>',
    title: 'gVisor vs Firecracker vs Kata: AI Agent Sandbox Picker 2026',
    description:
      'Pick the best AI agent sandbox in seconds: compare gVisor, Firecracker, Kata Containers, Docker and managed APIs on isolation, KVM, GPU and speed.',
    h1: 'AI agent sandbox picker: gVisor vs Firecracker vs Kata Containers',
    intro:
      'Tell us where your agent runs and whose code it executes. Get a best-fit isolation engine, a score out of 100, a runner-up and a setup path — plus a live matrix of all five options. Official docs checked December 25, 2026.',
    steps: [
      'Choose your host: bare metal or a KVM VM, a cloud VM without nested KVM, or API-only with no servers to manage.',
      'Pick whose code the agent runs, what it must run (packages, Docker, full Linux or GPU), and what matters most.',
      'Read the top pick, the runner-up and the fit score out of 100, then copy the result or share the link to your answers.',
    ],
    faq: [
      {
        q: 'Is gVisor or Firecracker better for an AI agent sandbox?',
        a: 'It depends on your host. Firecracker gives the stronger boundary — a separate Linux kernel behind KVM — and boots a microVM in under 125 ms, so it wins on bare metal or KVM hosts. gVisor does not need KVM: it intercepts syscalls in a user-space kernel called Sentry, which makes it the practical pick on standard cloud VMs, Kubernetes pods and GPU or TPU workloads. Use the picker above for your own setup.',
      },
      {
        q: 'Does gVisor need KVM?',
        a: 'No. gVisor’s default systrap platform uses seccomp (SECCOMP_RET_TRAP) to intercept system calls and runs on machines without hardware virtualization. The KVM platform is faster and gVisor recommends it on bare metal; ptrace still exists but is no longer supported and is expected to be removed.',
      },
      {
        q: 'Does Firecracker need bare metal?',
        a: 'Firecracker needs /dev/kvm on a Linux host. That can be bare metal, a VM with nested virtualization, or — on AWS — AWS Nitro Sandboxes, which Firecracker v1.18+ can launch on supported virtualized EC2 instance types without bare metal. Some KVM features such as snapshots, pause/resume and memory overcommit are not available in Nitro Sandboxes.',
      },
      {
        q: 'Does Firecracker support GPUs?',
        a: 'No. Firecracker uses a minimal virtio device model (network, block, vsock, serial console and a few others) and does not provide GPU or PCI passthrough. For VM-level isolation with GPUs, use Kata Containers with the QEMU or Cloud Hypervisor backend, or use gVisor’s nvproxy GPU support.',
      },
      {
        q: 'Does gVisor support GPUs?',
        a: 'Yes, for NVIDIA GPUs. nvproxy forwards supported ioctl calls to the NVIDIA kernel-mode driver and officially supports T4, A100, A10G, L4 and H100 (other chips from the same architectures likely work). gVisor says GPU-bound workloads see negligible overhead, but also warns that nvproxy does not isolate bugs inside NVIDIA’s driver, so keep drivers patched.',
      },
      {
        q: 'How much slower is gVisor than Firecracker?',
        a: 'gVisor pays on system calls because every call goes through the Sentry user-space kernel, while CPU-bound work runs directly. Firecracker runs a real guest kernel on KVM, so syscall-heavy work behaves close to native, but each microVM still has boot and memory overhead. We do not publish one percentage: gVisor points to its Performance Guide, and AWS Builder Center’s July 2026 EKS walkthrough reports a 5–15% overhead for syscall-heavy work on gVisor. Benchmark your own agent tasks.',
      },
      {
        q: 'Can I run Docker inside gVisor or Firecracker?',
        a: 'gVisor ships an OCI-compatible runtime (runsc) and documents running Docker inside gVisor, so Docker-style tasks usually work, though not every syscall is implemented. Firecracker boots a real Linux kernel, so Docker can run inside the guest; using it as a container runtime usually means firecracker-containerd. Kata Containers is the smoothest fit if you want OCI and Kubernetes-native containers inside VMs.',
      },
      {
        q: 'When should I use Kata Containers instead of Firecracker?',
        a: 'Kata is built for Kubernetes and containerd: a RuntimeClass puts each pod in a lightweight VM using QEMU, Cloud Hypervisor, Firecracker or Dragonball. Choose Kata when you want VM isolation without changing OCI/CRI workflows, need full Linux compatibility, or need GPU passthrough (QEMU or Cloud Hypervisor). Cold starts are slower than Firecracker for very short tasks.',
      },
      {
        q: 'Is a plain Docker container enough for AI agent code?',
        a: 'Only for code you trust. Docker and runc share the host kernel; namespaces, cgroups and seccomp limit what a process can reach but are not a hardware boundary. Untrusted LLM-generated code or multi-tenant workloads should run in gVisor, a Firecracker microVM, a Kata VM or a managed sandbox.',
      },
      {
        q: 'Can I use a managed sandbox instead of running hosts?',
        a: 'Yes. Managed options include E2B, Vercel Sandbox, Modal, Northflank, Fly Machines and AWS Lambda MicroVMs. E2B, Vercel Sandbox and Lambda MicroVMs use Firecracker microVMs; Modal uses gVisor by default, per E2B’s December 2026 vendor comparison. AWS Lambda MicroVMs preserve memory and disk state for up to 8 hours with suspend and resume. We do not list prices because per-second rates change — compare each vendor’s pricing page.',
      },
      {
        q: 'How is the fit score calculated?',
        a: 'Each of the five options earns up to 120 raw points across your four answers: priority 40, code trust 35, host 20 and runtime 25. The score shown is the raw points scaled to 100. It measures fit to your answers, not overall product quality — a low score for Docker can still be right for trusted code.',
      },
      {
        q: 'Does the picker send my answers anywhere?',
        a: 'No. All scoring runs in your browser. Your answers are only placed in the page URL so you can copy a link to your result; nothing is uploaded or stored by us.',
      },
    ],
    updated: '2026-12-25',
    locales: ['en'],
    guideOnly: true,
    guideLabel: 'Sandbox guide',
  },
  {
    slug: 'hd2d-world-builder',
    category: 'calc',
    emoji: '🗺️',
    name: 'HD-2D World Builder Prompt & Demo',
    brand: 'HD-2D World Builder',
    brandHtml: 'HD-2D <span>World Builder</span>',
    title: 'HD-2D World Builder — Playable Map Demos & Prompt Builder',
    description:
      'Try four real HD-2D World Builder blockouts in your browser, then turn a one-line town idea into a ready-to-paste prompt for Claude Code or Codex.',
    h1: 'HD-2D World Builder: walk a real blockout, then build the prompt',
    intro:
      'Play four walkable HD-2D town blockouts in your browser — no install — then turn your own town idea, landmarks and route twist into a copy-ready prompt for the MIT-licensed HD-2D World Builder skill.',
    steps: [
      'Pick one of the four sample blockouts and walk it with WASD, or use Follow route to watch a recorded path.',
      'Describe your town idea, start, destination, landmarks and route preference (or tap a sample brief).',
      'Choose Stage 1 to compare three layouts, or the full six-stage workflow, then copy or download the prompt.',
      'Install the free HD-2D World Builder skill in your coding agent and paste the prompt there.',
    ],
    faq: [
      {
        q: 'What is HD-2D World Builder?',
        a: 'HD-2D World Builder is a free, MIT-licensed Agent Skill open-sourced by Return7-T (睿奇Re7) on December 21, 2026. It guides coding agents such as Claude Code, Codex and Antigravity from a one-line town idea to several route layouts, a scale plan, and a walkable 3D blockout you can open in a browser or Godot before spending time on detailed models.',
      },
      {
        q: 'Is HD-2D World Builder free?',
        a: 'Yes. The Skill and its sample maps are published under the MIT license, and the download is free on GitHub. You still pay for whatever coding agent, image tools, Blender or Godot setup you choose to use. The demos and prompt builder on this page are free and need no account.',
      },
      {
        q: 'Which coding agents does it work with?',
        a: 'The official README and release notes name Claude Code, Codex and Antigravity. Any coding agent that can read a skill folder or a SKILL.md file should be able to follow it. The installed workflow is written in Chinese, but you can give instructions in English and ask for an English reply.',
      },
      {
        q: 'Do I need Node, Godot or Blender to use it?',
        a: 'Not to try the four demos on this page — they run in your browser. To generate your own blockout locally, the official workflow uses Node.js 18+ to run check-world.mjs and blockout.mjs. Those scripts produce an offline HTML blockout, a GLB and a Godot project; the official lighting preview uses Godot 4.8 Forward+. Blender is only needed when you move from blockout to detailed custom art.',
      },
      {
        q: 'Why does the skill show three layouts first?',
        a: 'The author says a one-shot request for a complex town often collapses into one plain straight road, because everyday words describe space poorly. The first stage asks the agent to compare two or three genuinely different layouts — entrance sightline, landmark order, height changes and return route — and wait for your choice before writing world.json or building a blockout.',
      },
      {
        q: 'Does it create finished HD-2D game assets?',
        a: 'No. The output is a layout plan and a gray-box blockout at game scale. Finished towns still need custom modeling, textures, pixel-art sprites, lighting and playtesting. The official README shows the oasis market blockout next to a custom-modeled and pixel-art version and says finished town assets are separate.',
      },
      {
        q: 'Does it cover indoor maps, Unity or Unreal Engine?',
        a: 'Not yet. As of v0.4.0 the official README says the Skill focuses on outdoor maps and does not cover indoor scenes. It has been tested end to end in desktop Godot; Unity and Unreal are not fully tested. Small trees and props also have no collision yet, so you can walk through them up close.',
      },
      {
        q: 'Can I use a map made with it commercially?',
        a: 'The Skill itself is MIT-licensed, which permits commercial use and modification under its license terms. Check the licenses of any extra tools, models, textures or reference art you bring in, and keep the MIT notice when you redistribute the Skill or its scripts.',
      },
      {
        q: 'Does this page upload my town idea?',
        a: 'No. The prompt is assembled in your browser and nothing is sent to a server. If you use Copy link, your settings are placed in the page URL so someone else can open the same prompt draft; the text only leaves your device when you paste it into your coding agent yourself.',
      },
      {
        q: 'Is this page affiliated with Return7-T or Square Enix?',
        a: 'No. This is an independent prompt helper and demo viewer. The four sample blockouts were generated with the MIT-licensed HD-2D World Builder examples and relabeled in English. HD-2D is a style term associated with Square Enix’s Octopath Traveler; neither Return7-T nor Square Enix endorses this page.',
      },
      {
        q: 'What does Follow route do in the blockout?',
        a: 'It moves the player character along a route recorded in the sample map’s routes.json so you can watch the path without steering. If a segment is blocked the demo stops and reports it. Use Walk or WASD to test any spot yourself, and Space to switch between overview and player camera.',
      },
    ],
    updated: '2026-12-26',
    locales: ['en'],
    guideOnly: true,
    guideLabel: 'Workflow guide',
    heroCta: { label: 'Build my prompt', href: '#hd-builder' },
  },
];

export const toolBySlug = (slug: string) => tools.find((t) => t.slug === slug);
export const toolSlugs = tools.map((t) => t.slug);

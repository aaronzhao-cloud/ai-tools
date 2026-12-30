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
  /** 只在这些语种启用 guideOnly（不填 = 全部语种）；用于先验证英文主页，再逐语种迁移。 */
  guideOnlyLocales?: string[];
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
    title: 'Merge PDF Files Without Uploading Them — Free, No Signup',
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
      {
        q: 'Can I choose the page order?',
        a: 'Yes. Use the up and down arrows next to each file before clicking Merge; the list order becomes the page order in the merged PDF.',
      },
      {
        q: 'Does merging reduce quality?',
        a: 'No rasterization happens. Pages are copied into a new PDF with their original text and images, so the tool does not re-compress your page content. Always check the downloaded file before deleting the originals.',
      },
      {
        q: 'Are bookmarks, forms and digital signatures kept?',
        a: 'No. The merged file is a new PDF built from copies of the pages. Document-level items such as bookmarks/outlines, tags and digital signatures are not carried over. Keep the originals if you need those.',
      },
      {
        q: 'Can I merge password-protected PDFs?',
        a: 'Not directly. If a PDF is encrypted or damaged, the tool shows an error instead of guessing. Remove the password in the app that created it (or with a PDF editor you trust), save a copy, and merge that copy.',
      },
      {
        q: 'What file types can I add?',
        a: 'PDF files only. To turn photos or screenshots into a PDF first, use the JPG to PDF tool; to split or extract pages, use Split PDF.',
      },
    ],
    updated: '2026-12-30',
    guideOnly: true,
    guideOnlyLocales: ['en'],
    guideLabel: 'Merge PDF guide',
  },
  {
    slug: 'split-pdf',
    category: 'pdf',
    emoji: '✂️',
    name: 'Split PDF',
    brand: 'SplitPDF',
    brandHtml: 'Split<span>PDF</span>',
    title: 'Split a PDF in Your Browser — Free, No Upload, No Signup',
    description:
      'Split a PDF into single pages or extract only the pages you need, right in your browser. Free, no upload, no signup, and nothing leaves your device.',
    h1: 'Split a PDF without uploading it',
    intro:
      'Two ways to cut: save every page as its own PDF in a zip, or pull out a page range like 1-3, 7, 12-15 into one new file. The PDF is read in your browser and never uploaded.',
    steps: [
      'Drop one PDF into the box, or click to choose a file.',
      'Pick "One PDF per page (zip)" or "Extract a page range" and type pages like 1-3, 7, 12-15.',
      'Click Split PDF, then download the zip or the extracted PDF from the result box.',
    ],
    faq: [
      {
        q: 'What page range format can I type?',
        a: 'Comma-separated page numbers and dash ranges, for example 1-3, 7, 12-15. Spaces around commas or dashes are ignored. Pages outside the document, reversed ranges like 5-3, or unknown characters produce an error before any file is created.',
      },
      {
        q: 'What do the two split modes produce?',
        a: '"One PDF per page (zip)" copies every page into its own PDF named page-001.pdf, page-002.pdf and so on, packed into one zip. "Extract a page range" creates a single PDF named extracted.pdf containing only the pages you listed.',
      },
      {
        q: 'Does the extracted PDF keep my page order?',
        a: 'Yes. Selected pages keep their original order in the document and duplicate page numbers appear once. This tool cannot reorder or reverse pages; rearrange the source PDF first if you need a different sequence.',
      },
      {
        q: 'Will the original PDF be changed?',
        a: 'No. The tool only reads the file you choose and creates new PDFs in memory. Your original file on disk is never edited or overwritten.',
      },
      {
        q: 'Does splitting reduce quality?',
        a: 'No rasterization happens. Pages are copied into new PDFs with their original text, vector graphics and images, so the tool does not re-compress page content. Always open the download once before deleting your original.',
      },
      {
        q: 'Are bookmarks, forms and signatures kept?',
        a: 'No. Each output is a new PDF built from copied pages. Document-level items such as bookmarks or outlines, tags, interactive form fields and digital signatures are not carried over. Keep the original if you need them.',
      },
      {
        q: 'Can I split a password-protected or damaged PDF?',
        a: 'Not directly. An encrypted or damaged file cannot be opened by the tool and shows an error. Remove the password in the app that created the PDF, save an unlocked copy, and split that copy.',
      },
      {
        q: 'Is there a page or size limit? Does it work offline?',
        a: 'There is no fixed page limit; the practical limit is your browser memory, and very large documents (500+ pages) may take a few seconds. The tool runs entirely in your browser, so after the page has loaded it keeps working offline and no PDF contents are uploaded.',
      },
    ],
    updated: '2026-12-30',
    guideOnly: true,
    guideOnlyLocales: ['en'],
    guideLabel: 'Split PDF guide',
  },
  {
    slug: 'jpg-to-pdf',
    category: 'image',
    emoji: '🖼️',
    name: 'JPG to PDF',
    brand: 'JPGtoPDF',
    brandHtml: 'JPG<span>toPDF</span>',
    title: 'JPG to PDF Converter — Free, Local, No Upload, No Signup',
    description:
      'Turn JPG, PNG and WebP images into one PDF in your browser. Pick A4 or match each image, reorder pages, add margins — no upload, no watermark, no signup.',
    h1: 'Turn JPG, PNG and WebP images into one PDF locally',
    intro:
      'Drop screenshots, receipts or scanned pages, reorder them, choose A4 with margins or match each image, and download one PDF. Everything runs in your browser — no upload, no watermark.',
    steps: [
      'Add JPG, PNG or WebP images — drag and drop them onto the box, or click it to pick files.',
      'Use the up and down arrows to put the list in the page order you want; ✕ removes a file.',
      'Choose A4 with a margin (0–40 mm) or Match image, then click Convert.',
      'Click Download PDF to save images.pdf.',
    ],
    faq: [
      {
        q: 'Does it add a watermark?',
        a: 'No. The PDF contains only your images on plain pages — there is no watermark, logo or extra cover page.',
      },
      {
        q: 'Can I mix JPG, PNG and WebP in one PDF?',
        a: 'Yes. JPEG and PNG files are embedded directly, and WebP images are decoded in the browser and converted to PNG before embedding. Pages follow the order of the file list, so use the up and down arrows to rearrange them.',
      },
      {
        q: 'What happens to image quality and page size?',
        a: 'JPEG and PNG images are embedded as-is, not re-compressed by a server. With Match image, the PDF page takes the image’s pixel dimensions (1 pixel = 1 PDF point), so pixels are kept but the page can be very large on paper. With A4, each image is scaled proportionally to fit inside the margins and centred on an A4 page.',
      },
      {
        q: 'Which image formats are supported?',
        a: 'JPEG, PNG and WebP only. Other formats such as HEIC, GIF, BMP, TIFF or SVG are ignored when you add them; convert them to JPG or PNG first. There is no batch folder picker — add files together or one after another.',
      },
      {
        q: 'How do A4 margins work?',
        a: 'In A4 mode the margin box accepts 0 to 40 mm (10 mm by default). The margin is applied on all four sides and the image is never cropped. In Match image mode the margin setting is hidden and not used.',
      },
      {
        q: 'Can I reorder, rotate, crop or merge an existing PDF?',
        a: 'You can reorder added images with the up and down arrows and remove any image with ✕. This tool does not rotate, crop, annotate or run OCR, and it creates a new PDF from images only — it cannot add pages to an existing PDF. Use Merge PDF to combine PDFs or Split PDF to separate pages.',
      },
      {
        q: 'Are my images uploaded? Does it work offline?',
        a: 'No upload. Files are read with the browser File API and the PDF is created by pdf-lib inside the tab; no image bytes are sent to aivista.app or any other server. After the page and its scripts have loaded, conversion keeps working without a network connection. Analytics and ads load only after you accept the cookie banner.',
      },
      {
        q: 'Is there a file or page limit? What is the output file?',
        a: 'There is no fixed number-of-images or file-size limit in the tool; the practical ceiling is your device memory, so dozens of large phone photos can take a while or run a tab out of memory. The output is always a plain PDF named images.pdf. It is not password-protected or encrypted; add a password in a PDF editor afterwards if you need one.',
      },
    ],
    updated: '2026-12-30',
    guideOnly: true,
    guideOnlyLocales: ['en'],
    guideLabel: 'JPG to PDF guide',
  },
  {
    slug: 'speak-to-english',
    category: 'writing',
    emoji: '🎙️',
    name: 'Speak to English',
    brand: 'SpeakEnglish',
    brandHtml: 'Speak<span>English</span>',
    guideOnly: true,
    guideOnlyLocales: ['en'],
    guideLabel: 'Speak to English guide',
    title: 'Speak Your Own Language, Get Natural English Emails — Free',
    description:
      'Speak or type in Chinese, Indonesian, Vietnamese, Spanish or 4 more languages and get a polished English email or chat message. 5 free rewrites a day.',
    h1: 'Say it in your language. Send it in natural English.',
    intro:
      "Pick the language you speak, the kind of message and a tone, then talk or type. The page turns your words into a ready-to-send English email, reply, follow-up, chat message or sales outreach, using the site's AI service or your own OpenAI-compatible API key under Advanced settings.",
    steps: [
      'Pick the language you speak, the message type (email, reply, follow-up, chat or sales outreach) and a tone.',
      'Tap the mic and speak a clip of up to 60 seconds, or type your text — up to 4,000 characters.',
      'Click "Make it native English", read the result, then copy it or click "Rewrite again" to regenerate.',
    ],
    faq: [
      {
        q: 'Is my voice uploaded?',
        a: "When you tap the mic, a short clip of up to 60 seconds is recorded and sent to our speech-to-text service only to turn it into text; the audio is not stored by this page. The recognised text is then sent to the AI service to be rewritten. If the server transcription is unavailable, the browser's own speech recognition is used as a fallback where supported. Never include passwords or card details in what you say or type.",
      },
      {
        q: 'Which languages can I speak or type?',
        a: 'Eight input languages: Chinese (Mandarin), Bahasa Indonesia, Vietnamese, Spanish, English, Japanese, Korean and Thai. The output is always English.',
      },
      {
        q: 'What message types and tones are available?',
        a: 'Five message types: Email (adds a Subject line, greeting, body and sign-off), Reply to a message, Follow-up, Chat message and Sales outreach. Four tones: Professional, Friendly, Concise and Confident. Re-running the rewrite with a different tone is the quickest way to compare.',
      },
      {
        q: 'How does the free daily limit work?',
        a: 'You get 5 free rewrites per day without an account. The count is kept in your browser (localStorage key ste.quota.v1) and resets at local midnight. Because it is stored per browser, clearing site data or using another device starts a fresh counter. With your own API key under Advanced settings the daily limit is not applied.',
      },
      {
        q: 'Can I use my own API key?',
        a: 'Yes. Open Advanced and enter an API Base URL (https), a model name and a key. The key is stored only in this browser (localStorage key ste.byok.v1) and requests go straight from your browser to that endpoint, never through our server. The provider must be OpenAI-compatible and allow browser (CORS) requests, for example OpenAI, OpenRouter, DeepSeek or DashScope compatible mode. If the key is rejected you will see an error asking you to check it.',
      },
      {
        q: 'Where are my recent rewrites stored?',
        a: 'The last 8 rewrites are saved in this browser under localStorage key ste.history.v1 so you can reopen them from the Recent list. They are not sent anywhere else. There is no one-click history clear button — clear this site’s data in your browser settings to remove them.',
      },
      {
        q: 'Does it work offline?',
        a: 'No. Unlike the PDF tools on this site, rewriting needs a network connection: your text is sent to the AI service (or to your own provider when using a key) and voice input is sent to the speech-to-text service. The page loads and the local quota counter still displays, but a rewrite cannot finish offline.',
      },
      {
        q: 'How good is the English?',
        a: 'The prompt asks the model for natural, idiomatic business English while keeping every fact, number, name, date, link and request as given, and fixing grammar or speech-recognition slips. It is told not to invent details. Read the result once before sending — you are responsible for the final message.',
      },
      {
        q: 'What do the error messages mean?',
        a: '“Say or type something first” means the text box is empty. “Too long” means more than 4,000 characters. “Used today’s 5 free rewrites” means the local quota is spent. “Rate limited” asks you to wait a few seconds. “AI rewriting is not set up” means the site’s AI service is unavailable — the page opens Advanced so you can add your own key. “Your API key was rejected” and the CORS message apply to a key you entered yourself.',
      },
    ],
    updated: '2026-12-30',
  },
  {
    slug: 'srt-to-vtt',
    category: 'text',
    emoji: '💬',
    name: 'SRT to VTT Converter',
    brand: 'SubtitleConvert',
    brandHtml: 'Subtitle<span>Convert</span>',
    guideOnly: true,
    guideOnlyLocales: ['en'],
    guideLabel: 'SRT to VTT guide',
    title: 'SRT to VTT Converter — Free, Local, No Upload, Offline Tool',
    description:
      'Convert SRT subtitles to WebVTT or VTT back to SRT in your browser. Live result, timestamp shift, line-by-line warnings, copy and download — no upload.',
    h1: 'Convert SRT to WebVTT (and VTT to SRT) in your browser',
    intro:
      'Paste or drop an .srt or .vtt file and the converted subtitle appears instantly — the page opens with a two-cue SRT sample already turned into WebVTT. Timestamps keep millisecond precision, malformed cues are listed with line numbers instead of vanishing, and the whole conversion runs in this tab: nothing is uploaded and no signup is needed.',
    steps: [
      'Paste subtitle text or drop an .srt, .vtt or .txt file (up to 2 MB).',
      'The direction is detected automatically — SRT becomes WebVTT and WebVTT becomes SRT. Use the toggle or Swap to force the other way.',
      'Optionally type a shift in seconds to move every timestamp earlier or later, and read any notes about skipped cues, removed tags or overlaps.',
      'Click Copy result or Download .vtt / .srt. The download keeps your file name with the new extension.',
    ],
    faq: [
      {
        q: 'What is the difference between SRT and WebVTT?',
        a: 'SRT is the older, simple subtitle format used by most desktop players and video editors. WebVTT (VTT) is the web standard used by HTML5 video, streaming players and most browser-based video tools. The visible differences are at the top and in the timestamps: a WebVTT file starts with the line WEBVTT and uses a dot before the milliseconds (00:00:01.000), while SRT cues are numbered and use a comma (00:00:01,000).',
      },
      {
        q: 'Are my subtitle files uploaded, and does it work offline?',
        a: 'No upload. Files are read with the browser File API and converted by JavaScript in this tab; no subtitle text is sent to aivista.app or any other server, and no account is needed. Once the page and its scripts have loaded, conversion keeps working with Wi-Fi switched off. Like most sites, analytics and ads load only after you accept the cookie banner, and the tool works without them.',
      },
      {
        q: 'Does it keep the timing, line breaks and styling?',
        a: 'Start and end times are kept to the millisecond and multi-line cue text stays on separate lines. Bold, italic and underline tags (<b>, <i>, <u>) are kept in both directions. SRT-to-VTT removes ASS positioning codes such as {\an8} and <font> tags, which WebVTT does not use; VTT-to-SRT removes WebVTT-only tags like <v>, <c> and timestamp tags, NOTE/STYLE blocks and cue settings such as align or position. Every removal is counted in the notes under the output.',
      },
      {
        q: 'Which files can I open, and is there a size limit?',
        a: 'You can paste text, drop an .srt, .vtt or .txt file, or click the drop area to pick one. Files are capped at 2 MB to keep the tab responsive; a typical two-hour film subtitle is around 100 KB, so the cap only affects unusually large files. There is no fixed cue-count limit beyond your browser memory, and one file is converted at a time.',
      },
      {
        q: 'What happens to malformed cues or overlaps?',
        a: 'Nothing is dropped silently. A cue with an unreadable timestamp or one that ends at or before it starts is skipped and listed with the line number in the input. A cue that starts before the previous cue ends is kept as written but flagged with the overlap length. If no valid cue is found at all, the output stays empty and the page explains what a cue needs: a timing line like 00:00:01,000 --> 00:00:03,000 followed by text.',
      },
      {
        q: 'Can I shift subtitle timing to fix out-of-sync captions?',
        a: 'Yes. The Shift all timestamps box takes a number of seconds, for example 0.5 to make subtitles appear half a second later or -2 earlier. The shift is applied to every cue in both directions. Cues that would fall before 00:00 are dropped with a note, and a cue that starts before 00:00 but ends after it is clamped to start at 00:00:00.000. Reset puts the shift back to 0.',
      },
      {
        q: 'Does it change the original file on my computer?',
        a: 'No. The tool reads the file you choose into memory and creates a new download named after your file with the new extension (for example movie.srt becomes movie.vtt). Your original file is never edited, moved or overwritten. Open the download once in your player before deleting or replacing the original.',
      },
      {
        q: 'Can it convert SRT to plain text, burn subtitles, or translate them?',
        a: 'No. This page only converts between SRT and WebVTT. It does not strip timestamps to make a text transcript, burn subtitles into video, translate them or convert other formats such as ASS, SSA, SBV or TTML. Use a video editor for burn-in or a transcription tool for plain text.',
      },
      {
        q: 'Is there a batch mode or an API?',
        a: 'No. There is no batch upload, zip download or public API — one subtitle at a time keeps the page simple and fully local. For several files, convert them one after another; each takes a moment and the download keeps the original file name with the new extension.',
      },
      {
        q: 'What do the notes and error messages mean?',
        a: 'Errors mean the input could not be converted yet: an empty box, no cues found, or every cue pushed before 00:00 by a large negative shift. Notes are non-fatal: an input that already matches the chosen output format, style tags or cue settings removed, skipped bad cues with their line numbers, and overlaps between consecutive cues. Fix the listed line or switch direction, and the output updates immediately.',
      },
    ],
    updated: '2026-12-30',
  },
  {
    slug: 'date-calculator',
    category: 'calc',
    emoji: '📅',
    name: 'Date Calculator',
    brand: 'DateCalc',
    brandHtml: 'Date<span>Calc</span>',
    guideOnly: true,
    guideOnlyLocales: ['en', 'id', 'pt', 'vi', 'it', 'pl'],
    guideLabel: 'Date calculator guide',
    title: 'Date Calculator — Days Between Dates & Add or Subtract Days',
    description:
      'Count the days, weeks and weekdays between two dates, or add and subtract days from any date. Free in your browser — no signup and no uploads.',
    h1: 'Count days between dates and add or subtract days locally',
    intro:
      'Pick a start and end date to see the calendar-day difference, weeks plus days, years/months/days span and Monday–Friday count. A second box adds or subtracts calendar days from any date. Everything runs in your browser on plain dates — no time zones, no signup, nothing uploaded.',
    steps: [
      'Pick a Start date and an End date — the tool opens with the last 30 days filled in.',
      'Read the total days, weeks and leftover days, calendar span and weekdays (Mon–Fri) between them.',
      'In Add or subtract days, choose a date and day count, then click Add days or Subtract days.',
    ],
    faq: [
      {
        q: 'How are the days counted?',
        a: 'The total is the number of calendar days from the start date to the end date (end date minus start date). For example, March 1 to March 2 is 1 day, and the same date is 0 days.',
      },
      {
        q: 'Do the weekdays include the start and end dates?',
        a: 'Yes. The weekdays line counts every Monday to Friday from the start date through the end date, including both dates. A single weekday shows 1 weekday and a single Saturday or Sunday shows 0.',
      },
      {
        q: 'Are public holidays excluded?',
        a: 'No. The weekdays line only skips Saturdays and Sundays. It does not know about public holidays in your country or company days off.',
      },
      {
        q: 'How is the years, months and days span calculated?',
        a: 'It uses whole calendar months and real month lengths. When the end day number is earlier than the start day number, it borrows the previous month’s length, so month-end ranges can show as zero months plus remaining days — for example January 31 to March 1, 2026 shows 0 months and 29 days.',
      },
      {
        q: 'Does it handle leap years?',
        a: 'Yes. Dates are checked against the real calendar, so February 29 is accepted in leap years such as 2024 and rejected in non-leap years such as 2026. February 28 to March 1 in 2024 is 2 days.',
      },
      {
        q: 'Does it account for time zones, daylight saving time or the time of day?',
        a: 'No. The tool compares plain calendar dates at midnight UTC, so the day count is the same regardless of your time zone or daylight saving changes.',
      },
      {
        q: 'What happens if the end date is before the start date?',
        a: 'The tool shows “The end date must be on or after the start date.” and hides the result. Swap the dates so the earlier date is the start date, and the full result including weekdays appears.',
      },
      {
        q: 'Does adding days skip weekends or holidays?',
        a: 'No. Add days and Subtract days move by calendar days, including weekends and holidays. Use the weekdays line in the first section when you need a Monday–Friday count.',
      },
      {
        q: 'Is my data sent anywhere, and does it work offline?',
        a: 'No. All calculations run in your browser tab with JavaScript; dates are never uploaded and no account is needed. Once loaded, the page keeps working offline.',
      },
    ],
    updated: '2026-12-30',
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
      'Test your general knowledge across geography, science, history, arts and sports. Timed 5- or 10-question rounds, instant explanations, 6 languages, no signup.',
    h1: 'Quick-fire trivia: 5 topics, 15-second rounds, 6 languages',
    intro:
      'Pick a topic or a mixed 10-question challenge and race the clock. Every answer comes with a one-line explanation you can remember. Play in English, Spanish, German, French, Japanese or Simplified Chinese — best scores are saved in your browser.',
    steps: [
      'Choose a quiz language, then pick a topic (5 questions) or the mixed challenge (10 questions).',
      'Answer before the 15-second timer for each question runs out — correct answers earn 100 points plus up to 50 for speed.',
      'See your score, review every answer and explanation, and copy the result to share.',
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
        q: 'How many questions are in the quiz?',
        a: 'The bank has 40 questions: 8 in each of 5 topics (Geography, Science, History, Arts and Sports). A single-topic round draws 5 questions; the mixed challenge draws 10, two from each topic.',
      },
      {
        q: 'How is my score calculated?',
        a: 'Each correct answer earns 100 points plus up to 50 for speed. A streak of three or more correct answers adds 10 per consecutive answer, capped at 50 bonus points. A wrong answer or timeout resets the streak and scores 0 for that question.',
      },
      {
        q: 'Can I use the keyboard?',
        a: 'Yes. Press A–D or 1–4 to pick an answer and Enter to move to the next question. Keyboard shortcuts are ignored while the language menu is focused.',
      },
      {
        q: 'Does the timer pause if I switch tabs?',
        a: 'No. Each 15-second countdown is based on elapsed time, so switching tabs does not pause it. Keep the tab visible while a round is running.',
      },
      {
        q: 'Where are my best scores stored?',
        a: 'Only in this browser using local storage. Your best score per topic (including the mixed challenge) and your chosen quiz language stay on the device; there is no account and no score upload. Clearing site data removes them.',
      },
      {
        q: 'Can I play offline?',
        a: 'Yes, while the page stays open — the whole question bank is already loaded in the page. Reloading while offline depends on your browser cache.',
      },
    ],
    updated: '2026-12-30',
    guideOnly: true,
    guideOnlyLocales: ['en'],
    guideLabel: 'Trivia quiz guide',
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
  {
    slug: 'gsq-rco',
    category: 'calc',
    emoji: '🧮',
    name: 'GSQ RCO GGUF GPU Selector',
    brand: 'GSQ RCO GGUF',
    brandHtml: 'GSQ RCO <span>GGUF Selector</span>',
    title: 'GSQ RCO GGUF: Which Build Fits Your GPU? Verified Sizes',
    description:
      'Compare 33 official GSQ RCO GGUF builds by GPU size, download and retention. Enter your GPU VRAM to get the best build that fits. Cards checked Dec 26, 2026.',
    h1: 'GSQ RCO GGUF: find the build for your GPU',
    intro:
      'Enter your GPU memory and headroom to see which official ISTA-DASLab GSQ-RCO GGUF build fits. The selector uses card-published On GPU, file and retention figures for 33 builds across 8 releases — and shows the shared lookup files that stay on SSD.',
    steps: [
      'Pick your GPU size or type a custom one, then set how much VRAM to keep back for context and display (default 2 GB).',
      'Choose Best retention, Smallest fit or Largest model; tick the vision projector box to add mmproj to the budget.',
      'Read the top pick: listed GPU size, retention vs its own base, total download, shared files and a copy-ready llama.cpp command.',
      'Tap any build card to inspect that build, or copy or download the shortlist; the state is kept in the page URL.',
    ],
    faq: [
      {
        q: 'What is GSQ-RCO?',
        a: 'GSQ-RCO is a mixed-precision quantization pipeline from ISTA DASLab. GSQ (Gumbel-Softmax Quantization) learns low-bit scalar grids and per-group scales, while RCO (Riemannian Constrained Optimization) assigns a bit-width to each tensor or group under an exact total size budget. The method is published in arXiv:2604.18556 and arXiv:2605.00649, with code in IST-DASLab/GSQ and IST-DASLab/RCO.',
      },
      {
        q: 'What is a GSQ-RCO GGUF?',
        a: 'It is an official llama.cpp GGUF conversion built with the GSQ-RCO pipeline and published by ISTA-DASLab on Hugging Face. The cards publish several builds per model at roughly 1.5 to 4.5 bits per weight, each with on-GPU size, file size and benchmark scores against the model’s base checkpoint.',
      },
      {
        q: 'Which GSQ-RCO build fits a 12 GB GPU?',
        a: 'With the whole 12 GB available for weights, Qwen3.8-27B IQ3_S is the highest-retention pick at 11.8 GB and 99.8% retention; Muse-Glimmer-1.5-30B IQ3_XXS is close at 9.94 GB and 99.7%. If you keep 2 GB headroom, the budget is 10 GB and Muse IQ3_XXS is the best fit. At 8 GB no official build fits the weights alone; the smallest is Inkling-2-Mini IQ2_S at 8.05 GB.',
      },
      {
        q: 'Which GSQ-RCO build fits a 16 GB GPU?',
        a: 'With 2 GB headroom the weight budget is 14 GB and Qwen3.8-27B IQ3_S fits at 11.8 GB with 99.8% retention. Qwen4-35B-A3B IQ3_XXS is 14.03 GB, only 0.03 GB over that budget, and fits if you set headroom to 1 GB or lower. With no headroom, Qwen4 Q3_K at 15.11 GB is the card’s recommended speed-quality balance and retains 99.8%.',
      },
      {
        q: 'Which GSQ-RCO build fits a 24 GB GPU?',
        a: 'With 2 GB headroom the budget is 22 GB, so Qwen4-35B-A3B Q4_K_S fits at 19.42 GB and has the highest table retention at 100.6% on the four-task K set. The card’s own pick is Qwen4 Q3_K at 15.11 GB (99.8%), and Qwen4 IQ3_XXS is 14.03 GB (100.2% on five tasks). NemoChonk-Nano-95B starts at 26.51 GB, so it does not fit 24 GB weights alone.',
      },
      {
        q: 'Why does a bigger quantization score lower than a smaller one?',
        a: 'Benchmark noise and different task sets. On Qwen4, IQ3_S (3.50 bpw) scored 98.4% while IQ3_XXS (3.25 bpw) scored 100.2%; on Muse, IQ3_S scored 98.8% while IQ3_XXS scored 99.7%. Qwen4’s IQ builds are averaged over five tasks while the K builds use four, so do not treat a fraction of a point as a real ordering.',
      },
      {
        q: 'What does “On GPU” mean, and why is my download bigger?',
        a: 'On GPU is llama.cpp VRAM with -ngl 99: transformer weights only. Token embeddings stay in system RAM, while shared lookup tables stay on SSD — for example Qwen4 adds a 40.96 GB BF16 n-gram table (21.76 GB as Q8_0), Qwen3.8-Flash-Next adds a 28.8 GB shard, and DeepSeek 1214 adds a 110.60 GB Engram file. Where a card publishes no On GPU row, our selector labels the basis as Model size, Resident or Backbone.',
      },
      {
        q: 'What is retention, and can I rank different models by it?',
        a: 'Retention is the build’s benchmark average divided by its own base model’s average on the same tasks. It tells you how much of that model survived quantization, not which model is smarter. Bases differ too: Qwen compares to BF16, Inkling to NVFP4/MXFP8, and NemoChonk and DeepSeek to FP8/FP4 checkpoints. Sort by Largest model if raw size matters more.',
      },
      {
        q: 'Which runtime runs GSQ-RCO GGUF files?',
        a: 'The cards target llama.cpp. Qwen4-35B-A3B needs a llama.cpp build with Qwen4 support (the card links PR #33626); Qwen3.8-Flash-Next uses -lm mmap --lazy-mode on for its SSD n-gram shard; DeepSeek 1214 uses --ple for the Engram file. The cards also show LM Studio, and several mention Strata for offloading to smaller GPUs. Ollama import depends on the runtime version.',
      },
      {
        q: 'Do I need a separate file for vision?',
        a: 'Yes, for multimodal input. Each card that supports vision publishes an optional mmproj projector: for example 0.90 GB for Qwen4, 0.90 GB for Qwen3.8-27B, 0.91 GB for Qwen3.8-Flash-Next, 3.85 GB BF16 for Muse, 0.64 GB for Inkling, 3.38 GB BF16 for NemoChonk and 0.97 GB BF16 for DeepSeek 1214. Tick the vision box in the selector to add it to the VRAM budget; the Coder card does not list a projector.',
      },
      {
        q: 'Does this selector count KV cache or long context?',
        a: 'No. It compares listed weight size with GPU VRAM minus the headroom you choose. The KV cache, operating-system and display overhead, and longer contexts are what headroom is for. Start with 2 GB on a desktop, allow 4 GB or more for long contexts, and check free VRAM after loading; a 1M-token context can require far more than the weights.',
      },
      {
        q: 'Is this page official, and how fresh is the data?',
        a: 'No. It is an independent selector and guide, not affiliated with ISTA DASLab. Every size, bit-width and score comes from the eight official model cards checked on December 26, 2026. If a card is updated later, the official Hugging Face card wins.',
      },
    ],
    updated: '2026-12-26',
    locales: ['en'],
    guideOnly: true,
    guideLabel: 'GSQ-RCO guide',
    heroCta: { label: 'Check my GPU', href: '#gsq-picker' },
  },
  {
    slug: 'sha-512',
    category: 'calc',
    emoji: '🔐',
    name: 'SHA-512 Collision Status & Hash Tool',
    brand: 'SHA-512 Tool',
    brandHtml: 'SHA-512 <span>Collision Tool</span>',
    title: 'SHA-512 Collision Status: 38 of 80 Steps — Is It Broken?',
    description:
      'Check if SHA-512 is broken after the 38/80-step collision paper. Pick your use case, hash or verify text and files, and compare SHA-512, SHA-256, SHA3-512.',
    h1: 'Is SHA-512 broken? Check your use, hash & verify',
    intro:
      'Yuan & Yu’s December 2026 paper made collisions practical on 37 and 38 of SHA-512’s 80 steps; the full 80-step function is still unbroken. Pick how you use SHA-512 to see whether you need to act, hash or verify text and files in your browser, and compare SHA-512 with SHA-256, SHA-384, SHA3-512, BLAKE3 and Argon2id.',
    steps: [
      'Read the collision status panel: 38 of 80 steps practical, 39 theoretical, 42 untouched.',
      'Pick every way you use SHA-512 (TLS, SSH Ed25519, HMAC, checksums, passwords and more) to get a plain no-action / watch / upgrade verdict.',
      'Type text or drop a file to get SHA-512, SHA-256 and SHA-384 locally, then paste an expected checksum or SHA512SUMS line to verify it.',
      'Choose a hashing goal in the selector to see which algorithm to use and which to avoid.',
    ],
    faq: [
      {
        q: 'Is SHA-512 broken?',
        a: 'No. Yuan & Yu (Tsinghua University) made collisions practical on 37 and 38 of SHA-512’s 80 steps, published in IACR ePrint 2026/3595 (approved 2026-12-25). The full 80-step function has no known collision attack; 42 steps remain untouched. There is no reason to plan an emergency migration.',
      },
      {
        q: 'What did the SHA-512 collision paper actually prove?',
        a: 'It reports the first practical standard-IV collisions on 37 steps (2^52.39 compressions, 99.29 MiB) and 38 steps (2^53.58 compressions, 7.06 GiB), with concrete colliding message pairs, plus a theoretical 39-step attack at 2^93.01 compressions with a semi-free-start example. The previous practical standard-IV record was 36 steps. It is an ePrint preprint, not peer reviewed.',
      },
      {
        q: 'Are my SSH Ed25519 keys or HMAC-SHA512 JWTs at risk?',
        a: 'No. Ed25519 uses SHA-512 internally, but PureEdDSA is designed so hash collisions do not break it (RFC 8032). HMAC-SHA512 and HS512 JWTs do not depend on collision resistance either. Do not rotate keys because of this paper.',
      },
      {
        q: 'Do TLS certificates or sha512sum checksums need to change?',
        a: 'No. TLS 1.3 handshake suites use SHA-256 or SHA-384, and certificates are typically signed with SHA-256 or SHA-384; forging a certificate needs a chosen-prefix collision on the full hash. Verifying a download against a published SHA-512 checksum is a second-preimage integrity check, which a collision attack does not undermine.',
      },
      {
        q: 'Should I switch from SHA-512 to SHA-256 or SHA3-512 now?',
        a: 'Not urgently. Full SHA-512 is unbroken. Pick SHA-256 for general and FIPS hashing where hardware acceleration matters, SHA-512 when a protocol names it or you need a 512-bit digest, and SHA3-512 for design diversity. Store an algorithm ID or version byte so switching later is a config change.',
      },
      {
        q: 'Is SHA-512 still safe for passwords?',
        a: 'Never use raw SHA-512 — even salted once — for passwords; it is too fast. The $6$ prefix in /etc/shadow is sha512crypt (salted and iterated), not raw SHA-512: this collision attack does not crack passwords, but sha512crypt is fast on GPUs. Move to Argon2id (RFC 9106) or yescrypt, with rehashing on next login.',
      },
      {
        q: 'Why is “38 of 80” not a progress bar?',
        a: 'Steps are not equally hard. Early steps are where attackers control message differences, and each extra step gets dramatically more expensive: the paper’s estimate jumps from 2^53.58 compressions at 38 steps to 2^93.01 at 39 steps. A reduced-step collision does not imply the full 80-step hash is half broken.',
      },
      {
        q: 'What is the difference between SHA-512 and SHA-512/256?',
        a: 'SHA-512/256 is a truncated variant with its own initial values, not SHA-512 with the end chopped off. It outputs 256 bits, runs 80 rounds and hides the full internal state, which also avoids length-extension weaknesses of plain SHA-512. Plain SHA-512 should not be used as sha512(secret || message); use HMAC instead.',
      },
      {
        q: 'Are my text or files uploaded when I use this tool?',
        a: 'No. Hashing uses the browser’s Web Crypto API, so text and files stay in the tab and nothing is sent to a server. Inputs are hashed as exact UTF-8 bytes — a trailing newline changes the digest. Files over 512 MB are refused because Web Crypto needs the whole file in memory; use sha512sum or shasum -a 512 for those.',
      },
      {
        q: 'How fresh is the data on this page?',
        a: 'All status figures, algorithm parameters and links were checked on December 29, 2026 against IACR ePrint 2026/3595, NIST FIPS 180-4, FIPS 202, RFC 8032, RFC 9106 and the BLAKE3 specification. If newer cryptanalysis appears, the official paper and standards take precedence.',
      },
    ],
    updated: '2026-12-29',
    locales: ['en'],
    guideOnly: true,
    guideLabel: 'SHA-512 guide',
    heroCta: { label: 'Check your use', href: '#sha-triage' },
  },
  {
    slug: 'packettriage',
    category: 'calc',
    emoji: '🛰️',
    name: 'PacketTriage & PCAP Tool Picker',
    brand: 'PacketTriage Tool',
    brandHtml: 'PacketTriage <span>PCAP Tool Picker</span>',
    title: 'PacketTriage vs Wireshark, A-Packets & NetworkMiner (2026)',
    description:
      'Compare PacketTriage, Wireshark, A-Packets, NetworkMiner and PacketSafari side by side — plus a free, private local PCAP first-look analyzer in your browser.',
    h1: 'PacketTriage vs Wireshark, A-Packets & NetworkMiner',
    intro:
      'PacketTriage is a free browser tool that reads a capture locally and lists network faults in plain language. Run a local PCAP first look, pick the right tool for your job, and compare six PCAP analyzers checked December 29, 2026.',
    steps: [
      'Drop a pcap or pcapng file — or load the synthetic demo — to see packet, host and TCP failure leads locally.',
      'Copy the Wireshark filter or report for any finding that needs a closer look.',
      'Pick the job you are trying to finish to see which PCAP tool to open first.',
      'Compare PacketTriage, Wireshark, A-Packets, NetworkMiner and PacketSafari in one table.',
    ],
    faq: [
      {
        q: 'Is PacketTriage free, and is it open source?',
        a: 'Yes. PacketTriage is free and open source under AGPL-3.0 on GitHub (devzeroo/PacketTriage). There is no account requirement and the browser app analyzes captures locally.',
      },
      {
        q: 'Does PacketTriage replace Wireshark?',
        a: 'No. PacketTriage’s own FAQ calls it the step before the deep dive in Wireshark. It is a first-look triage tool that surfaces plain-language leads and Wireshark filters; Wireshark remains the tool for packet-level inspection, stream following and protocol-level verification.',
      },
      {
        q: 'Does PacketTriage upload my PCAP file?',
        a: 'No. The official site says analysis runs in your browser in a Web Worker, with a Content Security Policy blocking outbound connections in the app. Optional VirusTotal and Flima AI lookups are only sent when you enable them with your own API key.',
      },
      {
        q: 'What capture formats and sizes does PacketTriage support?',
        a: 'It reads pcap, pcapng, gzip-compressed captures and pasted tcpdump text. The website says detailed browser analysis covers up to 6 million packets at a time, with a tested 5 GB capture; larger captures are counted and summarized.',
      },
      {
        q: 'How accurate is PacketTriage in beta?',
        a: 'Treat its findings as leads, not proof. The README says most signature tests use synthetic traffic and only 62 public real captures were in the accuracy table. Confirm each diagnosis against the cited packet and Wireshark filter before changing anything.',
      },
      {
        q: 'How does PacketTriage compare with A-Packets?',
        a: 'Both focus on quick analysis. PacketTriage runs locally in the browser with 330 signatures and plain-language diagnoses. A-Packets uploads the capture: its free public tier handles 25 MB and publishes the report in a public feed, private packs start at $6.99, workspaces from $11.99/month, and Pro/Advanced add REST API and alerts. A-Packets is better for shareable links and API workflows; PacketTriage is better for private first-look triage.',
      },
      {
        q: 'Do I need NetworkMiner or PacketSafari instead?',
        a: 'Only for specific jobs. NetworkMiner is a local network forensics tool for extracting hosts, credentials, files and images; the free edition lacks some features and Professional costs $1,300. PacketSafari is an enterprise forensics platform with one free qualified small case and contact-sales paid plans. Choose them when you need forensic artifacts or a managed platform, not a quick diagnosis.',
      },
      {
        q: 'Is the PCAP first-look tool on this page affiliated with PacketTriage?',
        a: 'No. It is an independent, lightweight browser parser that gives you a quick local summary for free. It does not run PacketTriage’s signature engine, does not reassemble streams and does not decrypt TLS. Use PacketTriage or Wireshark for deeper analysis.',
      },
      {
        q: 'Is my capture uploaded when I use the first-look tool?',
        a: 'No. The file is read in your browser tab and never sent anywhere. The built-in demo is synthetic traffic generated in your browser, so you can test without exposing a real capture.',
      },
      {
        q: 'How current is this comparison?',
        a: 'All stars, prices, limits and links were checked on December 29, 2026 against the official GitHub README, packettriage.com, Wireshark.org, A-Packets pricing, Netresec NetworkMiner and PacketSafari pricing. Vendor details can change; confirm the official page before buying or uploading a sensitive capture.',
      },
    ],
    updated: '2026-12-29',
    locales: ['en'],
    guideOnly: true,
    guideLabel: 'PacketTriage guide',
    heroCta: { label: 'Try the PCAP first look', href: '#pt-analyzer' },
  },
];

export const toolBySlug = (slug: string) => tools.find((t) => t.slug === slug);
export const toolSlugs = tools.map((t) => t.slug);

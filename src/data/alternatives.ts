// /alternatives/ 对比文内容源（英站）。一篇内容只服务一个「竞品替代」长尾词，真实对比、不吹。
// 渲染：src/pages/alternatives/[slug].astro + index.astro；sitemap 自动收录。
export type AltSection = {
  h?: string;
  p?: string[];
  list?: string[];
  steps?: string[];
};

export type AltToolLink = { href: string; name: string; note: string };

export type AltArticle = {
  slug: string;
  /** 竞品名，用于标题/表格 */
  target: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  updated: string;
  /** 一句话结论，放最上面 */
  verdict: string;
  table: {
    columns: [string, string, string];
    rows: [string, string, string][];
  };
  sections: AltSection[];
  tools: AltToolLink[];
  faq: { q: string; a: string }[];
};

const PDF_TOOLS: AltToolLink[] = [
  { href: '/tools/pdf-merge/', name: 'Merge PDF', note: 'Combine several PDFs into one, in your browser' },
  { href: '/tools/pdf-split/', name: 'Split PDF', note: 'Split by page range or pull out single pages' },
  { href: '/tools/pdf-organize/', name: 'Organize PDF', note: 'Reorder, rotate or delete pages before saving' },
  { href: '/tools/compress-pdf/', name: 'Compress PDF', note: 'Shrink a PDF to a target size such as 100 KB or 200 KB' },
  { href: '/tools/jpg-to-pdf/', name: 'JPG to PDF', note: 'Turn photos or screenshots into one PDF' },
  { href: '/tools/pdf-to-jpg/', name: 'PDF to JPG', note: 'Export PDF pages as images' },
];

export const alternatives: AltArticle[] = [
  {
    slug: 'ilovepdf-alternative-no-upload',
    target: 'iLovePDF',
    title: 'iLovePDF Alternative That Never Uploads Your Files — Free, Browser-Only',
    description:
      'Free iLovePDF alternative that merges, splits and compresses PDFs right in your browser. Your files are never uploaded, no account needed.',
    h1: 'iLovePDF alternative with no upload: PDF tools that run in your browser',
    lead:
      'iLovePDF is a solid online PDF toolkit — but its free tier works by uploading your files to its servers, and free users hit task and file-size limits. If you would rather keep contracts, payslips, medical records and ID scans on your own device, these browser-based tools do the same core jobs without an upload.',
    updated: '2026-12-24',
    verdict:
      'Short version: for merging, splitting, compressing, converting and organising PDFs, a local browser tool gives the same result with zero upload. Keep iLovePDF (or a desktop app) for things that genuinely need a server, like heavy OCR or e-signing.',
    table: {
      columns: ['', 'iLovePDF (free tier)', 'AI Vista browser PDF tools'],
      rows: [
        ['Where files are processed', 'Uploaded to iLovePDF servers', 'Inside your browser tab — nothing is sent'],
        ['Account required', 'No for basic tasks; needed for more free tasks', 'No account at all'],
        ['Free limits', 'Task and file-size limits on the free plan (check their pricing page)', 'No daily task counter, no watermark'],
        ['Merge, split, compress, JPG ↔ PDF', 'Yes', 'Yes'],
        ['Organise / rotate / delete pages', 'Yes', 'Yes'],
        ['Searchable OCR on scanned PDFs', 'Yes (paid or limited on free)', 'Basic text OCR available; not a full layout-preserving OCR'],
        ['E-sign, request signatures', 'Yes', 'No — use a dedicated e-sign service'],
        ['Works offline after first load', 'No', 'Yes — the tool is plain JavaScript already in the page'],
      ],
    },
    sections: [
      {
        h: 'What “no upload” actually means',
        p: [
          'An online PDF site that processes files on its servers has to receive your document first. That is normal and legitimate, but it means a copy of your file leaves your device and is subject to that company’s retention policy.',
          'A browser tool such as the ones below uses JavaScript running on your own machine (for example the pdf-lib library). The PDF is opened, edited and saved in memory in the tab. You can disconnect from the internet after the page has loaded and it still works — which is the simplest proof that nothing is being uploaded.',
        ],
      },
      {
        h: 'iLovePDF vs browser-only tools: what is the same and what is different',
        p: [
          'For everyday single-file jobs the output is practically identical: merging two contracts, splitting a 40-page report into chapters, compressing a scanned form under a portal’s size limit, or turning phone photos into a single PDF. The difference is where the work happens, not the result.',
          'The real gaps are in server-heavy features. Large-scale OCR to rebuild a searchable text layer, e-signature workflows with audit trails, and converting very large or password-protected files are things a pure browser tool either does at a smaller scale or does not do at all. If you need those, a paid plan on a dedicated service is the right tool.',
        ],
      },
      {
        h: 'How to merge PDFs without uploading them',
        steps: [
          'Open the Merge PDF tool — it loads entirely into your browser.',
          'Pick the PDFs from your computer. On the page you can drag them into the order you want.',
          'Press Merge and then download the combined file. The files never left your device.',
        ],
      },
      {
        h: 'How to compress a PDF to a specific size (100 KB, 200 KB…)',
        steps: [
          'Open the Compress PDF tool and choose a target such as 100 KB or 200 KB — useful for government forms and visa portals with strict upload limits.',
          'Select the PDF. The heavy lifting happens locally with the pdf.js engine.',
          'Download the result and check the page count; if the portal accepts a smaller file, try the next tier down.',
        ],
      },
      {
        h: 'When you should still use iLovePDF',
        list: [
          'You need OCR that rebuilds a fully searchable, layout-preserving PDF from a big scan.',
          'You want legally binding e-signatures with a certificate and audit log.',
          'You are on a phone or locked-down computer where the browser cannot run local processing comfortably.',
          'You already pay for Pro and use its batch and cloud-storage features.',
        ],
      },
      {
        h: 'A quick privacy checklist for any online PDF tool',
        list: [
          'Does the site say where files are processed — “uploaded” or “in your browser”?',
          'Does it delete files automatically, and after how long?',
          'Is there a free watermark or a per-task counter?',
          'Can you use the tool once with the network disconnected? If yes, it is local.',
        ],
      },
    ],
    tools: PDF_TOOLS,
    faq: [
      {
        q: 'Is there a free iLovePDF alternative with no upload?',
        a: 'Yes. Browser-based PDF tools process the file inside your own browser tab, so the document is never uploaded. You can merge, split, organise, compress and convert PDFs without an account.',
      },
      {
        q: 'Is iLovePDF free to use?',
        a: 'iLovePDF has a free tier with limits on tasks and file size; a paid plan removes those limits and unlocks heavier tools. Check their pricing page for current numbers — tiers change.',
      },
      {
        q: 'Can browser tools really handle a 100 MB PDF?',
        a: 'Simple operations like splitting or rotating pages usually work on large files, but memory use grows with file size. Very large scans and heavy OCR are better in a desktop application or a paid server-side service.',
      },
      {
        q: 'Do these PDF tools add a watermark?',
        a: 'No. The browser PDF tools here do not add watermarks or require a sign-up, and there is no daily task counter.',
      },
      {
        q: 'Are browser PDF tools safe for contracts and ID documents?',
        a: 'Because the file never leaves your device, there is no upload for anyone to retain. For full confidence, load the page first, then turn off Wi-Fi and confirm the tool still works.',
      },
    ],
  },
  {
    slug: 'smallpdf-alternative',
    target: 'Smallpdf',
    title: 'Smallpdf Alternative — Free PDF Tools Without Uploading or Sign-Up',
    description:
      'Looking for a Smallpdf alternative without uploads, sign-ups or daily limits? Merge, split, compress and convert PDFs locally in your browser for free.',
    h1: 'A Smallpdf alternative that works locally, with no sign-up and no daily limit',
    lead:
      'Smallpdf is polished and covers a lot of ground, but the free plan is a trial-style tier: limited tasks per day, frequent nudges to upgrade, and every file goes to its servers. If your main needs are merging, splitting, compressing and converting PDFs, the tools below do them in your browser, free, without an account.',
    updated: '2026-12-24',
    verdict:
      'Use local browser tools for the common PDF chores; keep Smallpdf (or a similar suite) if you need a full document workspace such as e-signatures, team sharing or heavy OCR on large scans.',
    table: {
      columns: ['', 'Smallpdf (free tier)', 'AI Vista browser PDF tools'],
      rows: [
        ['Processing location', 'Smallpdf servers', 'Your browser tab'],
        ['Free daily task limit', 'Yes — a small number of tasks per day on the free plan', 'No counter'],
        ['Account needed', 'Yes for more than a few free tasks', 'No'],
        ['Watermark on free output', 'Usually no on basic tools, some features need Pro', 'No'],
        ['Merge / split / compress / convert', 'Yes', 'Yes'],
        ['Organise and rotate pages', 'Yes', 'Yes'],
        ['E-signature and team workspace', 'Yes (paid)', 'No'],
        ['Offline use after page load', 'No', 'Yes'],
      ],
    },
    sections: [
      {
        h: 'Why people look for a Smallpdf alternative',
        list: [
          'The free tier only gives a handful of tasks per day before asking you to pay.',
          'Creating an account is pushed early, even for a single merge.',
          'Files are uploaded to servers — a concern for contracts, payslips or medical papers.',
          'The interface is large and busy when all you need is one quick button.',
        ],
      },
      {
        h: 'What you can do without uploading a file',
        p: [
          'Everything that is a single-document transformation can run locally: merging several PDFs, splitting by page range, rotating or deleting pages, turning photos into a PDF, exporting PDF pages as JPG, and shrinking a PDF to a size limit.',
          'These tools use JavaScript libraries loaded into the page. When you press the button, the file is read from your disk into the tab’s memory, transformed, and offered back as a download. Nothing is posted to a server.',
        ],
      },
      {
        h: 'How to split a PDF by page range without uploading',
        steps: [
          'Open the Split PDF tool.',
          'Choose the PDF and enter the page range you want (for example pages 5–12 or single pages).',
          'Press Split and download the result. For multiple single pages you get them as a ZIP.',
        ],
      },
      {
        h: 'How to shrink a PDF for a portal that limits file size',
        steps: [
          'Open the Compress PDF tool and choose the target size the portal asks for — 100 KB, 200 KB or 20 KB variants are one click away.',
          'Upload the PDF. Compression runs locally with the pdf.js renderer.',
          'If the first result is too large, try the next smaller preset; if it is under the limit, stop there to keep the text crisp.',
        ],
      },
      {
        h: 'Where Smallpdf still wins',
        list: [
          'OCR on large scanned documents that need a clean, searchable text layer.',
          'E-signatures, shared workspaces and team admin features.',
          'PDF editing that changes existing paragraph text in place.',
          'A single suite where you are already comfortable with the UI and the file is not sensitive.',
        ],
      },
      {
        h: 'Privacy check before you choose any PDF site',
        list: [
          'Look for the words “processed on your device” or “in your browser” versus “uploaded”.',
          'Check how long files are retained — “deleted after one hour” is better than nothing, but local is simpler.',
          'Prefer tools that work with the network disconnected after the page loads.',
        ],
      },
    ],
    tools: PDF_TOOLS,
    faq: [
      {
        q: 'Is there a free Smallpdf alternative with no daily limit?',
        a: 'Yes. The browser PDF tools linked above have no account, no daily task counter and no watermark — you can merge, split, compress and convert as often as you like.',
      },
      {
        q: 'Does Smallpdf have a free plan?',
        a: 'Smallpdf offers a free tier with a daily cap on tasks and pushes its paid plan for unlimited use and extra features. Check their pricing page for the current limits.',
      },
      {
        q: 'Is it safe to merge contracts with an online PDF tool?',
        a: 'Server-based tools upload your files, so it depends on their retention policy. A browser tool never uploads the file at all — you can verify by disconnecting from the internet after the page loads.',
      },
      {
        q: 'Can I use these PDF tools on a phone?',
        a: 'The pages are responsive and work in mobile Chrome and Safari. For very large PDFs a desktop browser is more comfortable because the file is processed in the tab’s memory.',
      },
      {
        q: 'What is the best Smallpdf alternative for OCR?',
        a: 'Light OCR on a scanned PDF is available in the browser, but heavy OCR that rebuilds an accurate, layout-preserving text layer is still better on a server-based suite or a desktop app.',
      },
    ],
  },
  {
    slug: 'camscanner-alternative-no-watermark',
    target: 'CamScanner',
    title: 'CamScanner Alternative With No Watermark — Scan to PDF Free in Your Browser',
    description:
      'Free CamScanner alternative: turn phone or webcam photos of documents into a clean PDF right in your browser. No watermark, no sign-up, no upload.',
    h1: 'CamScanner alternative with no watermark: scan documents to PDF in your browser',
    lead:
      'CamScanner-style apps are convenient, but the free version adds watermarks and ads, wants an account, and uploads every scan to the cloud. If all you need is “photos of paper → one clean PDF”, the browser tool below does it without a watermark, a sign-up or an upload.',
    updated: '2026-12-24',
    verdict:
      'For a handful of pages, a browser scan-to-PDF tool gives a clean, unwatermarked PDF and keeps the documents on your device. If you scan dozens of pages a day, want automatic edge detection and OCR on a phone, a dedicated app with a paid plan may still be faster.',
    table: {
      columns: ['', 'CamScanner (free version)', 'AI Vista browser scan tools'],
      rows: [
        ['Watermark on exported PDF', 'Free version adds branding', 'None'],
        ['Account required', 'Yes', 'No'],
        ['Where scans go', 'App and cloud services', 'Stay in your browser tab — never uploaded'],
        ['Auto edge detection and perspective fix', 'Yes', 'Crop/rotate controls; auto edge detection is manual'],
        ['Photos to one PDF', 'Yes', 'Yes — JPG to PDF tool'],
        ['Scanned PDF to text (OCR)', 'Yes (often paid)', 'Basic OCR on images and PDFs in the browser'],
        ['Price for clean output', 'Subscription', 'Free'],
      ],
    },
    sections: [
      {
        h: 'Why look for a CamScanner alternative without a watermark',
        list: [
          'The free export carries a watermark, which looks unprofessional on invoices, ID copies or homework.',
          'Creating an account is required before the first useful scan.',
          'Cloud sync is on by default — not what you want for ID cards, medical letters or contracts.',
          'You only scan a few pages a month and do not need another subscription.',
        ],
      },
      {
        h: 'How to scan documents to PDF with no watermark',
        steps: [
          'Take photos of each page with your phone or webcam. Straight, evenly lit, plain background gives the best result.',
          'Open the JPG to PDF tool on a computer or phone browser and select the photos in page order.',
          'Choose the page size (A4 or original image), press Convert and download the PDF. There is no watermark and nothing was uploaded.',
        ],
      },
      {
        h: 'How to make a scanned PDF searchable',
        p: [
          'If you need to copy text out of a scan, run it through a browser OCR tool: image OCR reads text from a photo or screenshot, and OCR PDF extracts text from a scanned PDF. Everything runs locally, which matters when the scan is an ID or a medical document.',
          'For long, multi-page scans with dense layout, a dedicated OCR application or a paid service will usually produce a cleaner, layout-preserving result.',
        ],
      },
      {
        h: 'Tips for a clean scan without an app',
        list: [
          'Shoot from directly above at a right angle — it beats any filter.',
          'Use soft, even daylight; turn off the flash to avoid glare.',
          'Crop each photo before converting, or use Organize PDF to rotate pages afterwards.',
          'If the PDF is too big for a form, compress it to 100 KB or 200 KB before uploading.',
        ],
      },
      {
        h: 'When CamScanner (or a similar app) is still worth it',
        list: [
          'You scan many pages a day and need automatic edge detection and batch processing on a phone.',
          'You want the app’s OCR, cloud sync across devices and team sharing.',
          'You are scanning on the go where a mobile browser is inconvenient.',
        ],
      },
    ],
    tools: [
      { href: '/tools/scan-to-pdf/', name: 'Scan to PDF', note: 'Crop and straighten photos of pages, then export one PDF' },
      { href: '/tools/jpg-to-pdf/', name: 'JPG to PDF', note: 'Combine photos or screenshots into a single PDF, A4 or original size' },
      { href: '/tools/image-ocr/', name: 'Image OCR', note: 'Read the text out of a photo or screenshot — locally in your browser' },
      { href: '/tools/ocr-pdf/', name: 'OCR PDF', note: 'Pull text out of a scanned PDF without uploading it' },
      { href: '/tools/pdf-organize/', name: 'Organize PDF', note: 'Rotate, reorder or remove pages from the scanned PDF' },
      { href: '/tools/compress-pdf/', name: 'Compress PDF', note: 'Shrink the finished PDF to a portal’s file-size limit' },
    ],
    faq: [
      {
        q: 'How do I scan a document to PDF without a watermark for free?',
        a: 'Photograph each page, open the browser-based Scan to PDF or JPG to PDF tool, select the photos in order and download the PDF. There is no watermark, no account and the images never leave the device.',
      },
      {
        q: 'Does CamScanner add a watermark in the free version?',
        a: 'The free version of CamScanner has added branding or ads on exported documents and pushes its paid plan; the exact behaviour can change by version and region — check the app before you scan.',
      },
      {
        q: 'Is a browser scan tool safe for ID cards and medical records?',
        a: 'Yes — the photos and PDF are processed in your browser tab and never uploaded. Load the page first, then you can disconnect from the network and still convert the images.',
      },
      {
        q: 'Can I make the scanned PDF text searchable?',
        a: 'Run the scan through the browser OCR tool to extract its text, or use a dedicated OCR application for long documents where layout accuracy matters. Basic OCR handles a few pages well.',
      },
      {
        q: 'Can I scan on a phone without installing an app?',
        a: 'Yes. Take photos with the phone camera, open the browser tool, select the photos and export the PDF. For large batches a computer is more comfortable.',
      },
    ],
  },
];

export const altBySlug = (slug: string) => alternatives.find((a) => a.slug === slug);
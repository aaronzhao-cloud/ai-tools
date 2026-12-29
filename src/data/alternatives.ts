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
    title: 'iLovePDF Alternative: Merge PDFs in Your Browser Without Uploading',
    description:
      'Free iLovePDF alternative that merges, splits and compresses PDFs right in your browser — files are never uploaded, no account needed.',
    h1: 'iLovePDF alternative with no upload: merge PDFs in your browser',
    lead:
      'Yes — you can merge, split, compress and organise PDFs without uploading them to iLovePDF or any server. These browser-based tools run the same core jobs inside your own tab. iLovePDF is still a solid toolkit, but its free tier uploads your files to its servers and limits tasks and file size; if you want contracts, payslips, medical records and ID scans to stay on your device, use the local tools below.',
    updated: '2026-12-29',
    verdict:
      'Yes — for merging, splitting, compressing, converting and organising PDFs, a local browser tool gives the same result with zero upload. Keep iLovePDF (or a desktop app) for things that genuinely need a server, like heavy OCR or e-signing.',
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
        h: 'How to prove the file never leaves your device',
        steps: [
          'Open the Merge PDF tool and wait until the page has completely finished loading.',
          'For a visual check, open DevTools → Network, clear the request list, merge two PDFs, and watch for any request that carries the file. There should be no upload request — only your download at the end.',
          'For the simplest check, turn off Wi-Fi after the page loads and merge the PDFs again. A browser-only tool still produces the download; an upload-based site cannot.',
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
  {
      slug: 'tinypng-alternative-no-upload',
      target: 'TinyPNG',
      title: 'TinyPNG Alternative With No Upload and No 5 MB Limit — Free',
      description:
        'Free TinyPNG alternative that compresses JPG, PNG and WebP in your browser — no upload, no 5 MB cap, no sign-up. Shrink an image to an exact KB target.',
      h1: 'TinyPNG alternative with no upload: compress images to an exact KB size in your browser',
      lead:
        'TinyPNG is very good at what it does — “looks the same, weighs less” compression — but the free web version works by uploading your files to its servers, with a 20-image batch cap, a 5 MB limit per image and 3 format conversions per session. If your photo is larger than 5 MB, has to hit an exact KB limit for a portal, or is a private screenshot you would rather not upload, a browser compressor does the same job on your own device.',
      updated: '2026-12-24',
      verdict:
        'Short version: for shrinking ordinary JPG, PNG and WebP photos to a size limit, a browser compressor is quicker to use, has no upload and no 5 MB cap. Keep TinyPNG for AVIF or JPEG XL output, flat-colour PNG artwork where its smart lossy pass beats basic re-encoding, or big drag-and-drop batches you run every week.',
      table: {
        columns: ['', 'TinyPNG (free web)', 'AI Vista browser compressor'],
        rows: [
          ['Where images are processed', 'Uploaded to TinyPNG servers', 'Inside your browser tab — nothing is sent'],
          ['Free limits', 'Up to 20 images at once, max 5 MB each; 3 conversions per session (check tinypng.com)', 'No daily counter, no batch cap, no 5 MB ceiling — only your device’s memory'],
          ['Account required', 'No', 'No account at all'],
          ['Exact target size', 'No — it chooses the best quality for you', 'Yes — pick 200, 100, 50 or 20 KB (or any custom KB) and quality auto-tunes to fit'],
          ['Output formats', 'PNG, JPG, WebP, AVIF, JPEG XL, SVG and GIF, kept in their format', 'JPG or WebP, from JPG, PNG or WebP input'],
          ['Smart lossy compression', 'Yes — its speciality', 'Basic canvas re-encoding; great for photos, weaker on flat-colour PNG logos'],
          ['Works offline after page load', 'No', 'Yes'],
        ],
      },
      sections: [
        {
          h: 'What “no upload” means for your images',
          p: [
            'A regular online compressor has to receive the picture before it can shrink it. That is normal and legitimate, but it does mean a copy of the photo leaves your device and falls under that service’s retention policy.',
            'A browser compressor uses the canvas encoder built into your own browser to re-encode the picture in memory. The file is never sent anywhere. Load the page first, then turn off Wi-Fi — the tool still works, which is the simplest proof that it is local.',
          ],
        },
        {
          h: 'TinyPNG vs browser compression: what is the same and what is different',
          p: [
            'For everyday jobs the result is close enough: a 4 MB phone photo becomes a few hundred KB, a screenshot rejected by an upload form drops under 200 KB, and WebP output is usually smaller than the original JPG. The difference is where the work happens and what controls you get.',
            'TinyPNG’s smart lossy pass removes detail the eye cannot see, which makes it especially strong on flat-colour PNG graphics and logos, and it can output AVIF or JPEG XL. The browser tool here re-encodes to JPG or WebP and auto-tunes quality until the file fits the target size — ideal when a form says “max 100 KB”, which is exactly the case TinyPNG does not let you aim for.',
          ],
        },
        {
          h: 'How to compress a photo to 100 KB without uploading it',
          steps: [
            'Open the Compress Image to KB tool — it loads entirely into your browser.',
            'Pick the photo. Choose 100 KB (or 200, 50, 20 KB, or type a custom number) and an output format: JPG for the smallest file, WebP to keep transparency.',
            'Press Compress image. Quality is lowered step by step until the file fits the target size.',
            'Download the result. If the picture looks soft, raise the target a little or set Max width closer to the original.',
          ],
        },
        {
          h: 'When you should still use TinyPNG',
          list: [
            'You need AVIF or JPEG XL output, or have to keep the original format.',
            'You are shrinking flat-colour PNG logos and illustrations where its “removes detail you cannot see” pass still wins.',
            'You run big drag-and-drop batches every week and already pay for Web Pro or Web Ultra.',
            'You call the Tinify API inside your own build pipeline.',
          ],
        },
        {
          h: 'A quick privacy checklist for any online image compressor',
          list: [
            'Does the page say the image is uploaded, or processed in your browser?',
            'Is there a free file-size cap — 5 MB is common — and what happens to bigger photos?',
            'Is there a batch counter, ads or a watermark on the free tier?',
            'Can you run it once with the network disconnected? If yes, it is local.',
          ],
        },
      ],
      tools: [
        { href: '/tools/compress-image/', name: 'Compress Image to KB', note: 'Shrink a JPG, PNG or WebP to an exact size such as 100 KB — in your browser' },
        { href: '/tools/image-converter/', name: 'Image Converter', note: 'Batch convert between PNG, JPG, WebP and AVIF with quality control' },
        { href: '/tools/heic-to-jpg/', name: 'HEIC to JPG', note: 'Convert iPhone HEIC photos to JPG locally, then compress them' },
        { href: '/tools/jpg-to-pdf/', name: 'JPG to PDF', note: 'Put compressed photos into one PDF for a form or printout' },
      ],
      faq: [
        {
          q: 'Is there a free TinyPNG alternative that does not upload my images?',
          a: 'Yes. A browser-based compressor re-encodes the image inside your own browser tab, so the file is never uploaded. You can pick a target size such as 100 KB and download the result without an account.',
        },
        {
          q: 'Can I compress images larger than 5 MB?',
          a: 'Yes. The browser tool has no 5 MB cap — the only practical limit is your device’s memory. Very large images simply take a bit longer to re-encode.',
        },
        {
          q: 'Can I choose the exact output size, like 100 KB or 200 KB?',
          a: 'Yes. Pick a preset such as 200, 100, 50 or 20 KB or type a custom number. Quality is adjusted step by step until the file fits, which is useful for upload forms with strict limits.',
        },
        {
          q: 'Will the image look the same as after TinyPNG?',
          a: 'For photos it is usually close. TinyPNG’s smart lossy pass is stronger on flat-colour PNG logos and illustrations, and it can output AVIF or JPEG XL. If you need those, keep TinyPNG for that job.',
        },
        {
          q: 'Does the browser compressor add a watermark or require sign-up?',
          a: 'No. There is no watermark, no account and no daily task counter.',
        },
      ],
    },
    {
      slug: 'iloveimg-alternative',
      target: 'iLoveIMG',
      title: 'iLoveIMG Alternative With No Upload or Ads — Compress Images Free',
      description:
        'Free iLoveIMG alternative that compresses, resizes and converts images in your browser. No upload, no ads, no sign-up, and you can aim for an exact KB size.',
      h1: 'iLoveIMG alternative with no upload: compress, convert and resize images in your browser',
      lead:
        'iLoveIMG is the image side of the iLovePDF family — a tidy set of compress, resize, crop and convert tools. The free plan still uploads your pictures to process them, limits how much it will handle and shows ads, with Premium sold as unlimited processing. For the everyday jobs most people use it for, your own browser can compress, resize and convert images without an upload and without seeing an ad.',
      updated: '2026-12-24',
      verdict:
        'Short version: to compress a photo to a size limit, resize it by width, convert between PNG, JPG and WebP, or turn iPhone HEIC photos into JPG, browser tools do it locally with no upload or account. Keep iLoveIMG for its AI extras — background removal, face blur, upscaling, watermarking — or when you need cropping and rotating in the same place.',
      table: {
        columns: ['', 'iLoveIMG (free plan)', 'AI Vista browser image tools'],
        rows: [
          ['Where images are processed', 'Uploaded to iLoveIMG servers', 'Inside your browser tab — nothing is sent'],
          ['Free plan', 'Limited document processing and ads; Premium for unlimited processing (check iLoveIMG pricing)', 'No task counter, no ads, no watermark, no account'],
          ['Aim for an exact size', 'Compress lowers quality/size; an exact KB is not guaranteed', 'Yes — name 200, 100, 50 or 20 KB and quality auto-tunes to fit'],
          ['Resize', 'Yes, with width/height and percentage options', 'Max width control inside the compressor'],
          ['Format conversion', 'PNG, JPG and many other formats', 'PNG, JPG, WebP and AVIF, plus HEIC to JPG — locally'],
          ['AI extras: remove background, blur face, upscale, watermark, meme', 'Yes, via AI tools and credits', 'No — use a dedicated service for these'],
          ['Works offline after page load', 'No', 'Yes'],
        ],
      },
      sections: [
        {
          h: 'Why an upload-free image toolkit matters',
          p: [
            'Any “online” converter has to receive the picture before it can process it. That is fine for a public product photo, but people also run ID scans, medical letters, screenshots of chats and photos of kids through these tools. Once uploaded, a copy sits on someone else’s server and follows that company’s retention policy.',
            'A browser tool does the work with the codecs already inside your browser: the picture is decoded, resized and re-encoded in memory. Nothing leaves the device, and the page keeps working if you disconnect from the internet after it loads.',
          ],
        },
        {
          h: 'iLoveIMG vs browser tools: what matches and what does not',
          p: [
            'Compressing under a limit, resizing to a width and converting to JPG or WebP are the three jobs most people open iLoveIMG for, and browser tools handle all three. In fact, being able to type the target size is often quicker than guessing a quality percentage.',
            'Where iLoveIMG still has an edge is breadth: cropping, rotating, adding a watermark, making memes, and the AI extras such as background removal and face blur are not something a plain compressor does. If that is your job, iLoveIMG — or a dedicated editor — is the right tool.',
          ],
        },
        {
          h: 'How to compress an image for a web form without uploading it',
          steps: [
            'Open the Compress Image to KB tool.',
            'Choose the picture and a target such as 200 KB or 100 KB. Pick JPG for the smallest file, or WebP if you need transparency.',
            'If the picture is huge, set Max width (for example 1600 px) so it is also resized along the way.',
            'Press Compress image, check the preview and download it.',
          ],
        },
        {
          h: 'How to convert iPhone HEIC photos to JPG in your browser',
          steps: [
            'Open the HEIC to JPG tool and pick one or more .heic photos — they are converted on your device.',
            'Download the JPGs. If a form has a size limit, run them through the compressor next.',
            'Need PNG, WebP or AVIF instead? Use the Image Converter.',
          ],
        },
        {
          h: 'When iLoveIMG is still the better choice',
          list: [
            'You want background removal, face blur, upscaling or watermarking in the same place.',
            'You need cropping and rotating with a visual editor.',
            'You are editing 100+ images at once and already pay for Premium.',
            'You are on a locked-down computer where running local processing is awkward.',
          ],
        },
      ],
      tools: [
        { href: '/tools/compress-image/', name: 'Compress Image to KB', note: 'Hit 200, 100, 50 or 20 KB — quality auto-tunes, plus optional max width' },
        { href: '/tools/image-converter/', name: 'Image Converter', note: 'Batch convert PNG, JPG, WebP and AVIF in your browser' },
        { href: '/tools/heic-to-jpg/', name: 'HEIC to JPG', note: 'Turn iPhone HEIC photos into JPG without uploading them' },
        { href: '/tools/image-ocr/', name: 'Image OCR', note: 'Pull the text out of a screenshot or photo locally' },
        { href: '/tools/jpg-to-pdf/', name: 'JPG to PDF', note: 'Combine photos into one PDF, A4 or original size' },
      ],
      faq: [
        {
          q: 'Is there a free iLoveIMG alternative with no upload?',
          a: 'Yes. Browser-based image tools compress, resize and convert pictures inside your own browser tab, so the files are never uploaded and you do not need an account.',
        },
        {
          q: 'Can I compress an image to an exact KB size?',
          a: 'Yes. Enter a target such as 200, 100, 50 or 20 KB, or any custom value, and the tool lowers quality step by step until the image fits.',
        },
        {
          q: 'Does it resize images too?',
          a: 'Yes, partly. The compressor has a Max width setting so the image is scaled down while it is compressed. For cropping, rotating or editing a single image, use a dedicated editor or iLoveIMG.',
        },
        {
          q: 'Can I convert HEIC photos from an iPhone?',
          a: 'Yes. The HEIC to JPG tool converts iPhone photos locally, and the Image Converter handles PNG, JPG, WebP and AVIF.',
        },
        {
          q: 'Does the free version add watermarks or ads?',
          a: 'No. There is no watermark, no advertising block and no daily task counter.',
        },
      ],
    },
    {
      slug: 'onlineocr-alternative',
      target: 'OnlineOCR.net',
      title: 'OnlineOCR.net Alternative That Runs in Your Browser — Free, Private',
      description:
        'Free OnlineOCR.net alternative: extract text from images and add a searchable text layer to scanned PDFs right in your browser — no upload, English OCR.',
      h1: 'OnlineOCR alternative with no upload: image-to-text and searchable PDF in your browser',
      lead:
        'OnlineOCR.net is a long-running web OCR service: guest mode is capped per hour, a free account adds a limited page quota, and it recognises 46 languages. The trade-off is the same as with most online converters — the scanned page or photo is uploaded to its servers first. If your documents are in English, a browser OCR engine can read the text and even add a searchable layer to a scanned PDF locally.',
      updated: '2026-12-24',
      verdict:
        'Short version: for English screenshots, receipts, letters and printed PDF scans, browser OCR gives you the text with no upload and no hour cap. Keep OnlineOCR.net (or a dedicated OCR app) for its 46 languages, layout-preserving Word/Excel exports, or handwriting.',
      table: {
        columns: ['', 'OnlineOCR.net (free)', 'AI Vista browser OCR'],
        rows: [
          ['Where files are processed', 'Uploaded to OnlineOCR servers', 'Inside your browser tab — nothing is sent'],
          ['Free limits', 'Guest mode is capped per hour; a free account adds a limited page quota (check onlineocr.net)', 'No daily counter, no sign-up'],
          ['Languages', '46 languages including Chinese, Japanese, Korean and European languages', 'English — the built-in OCR model is the English one'],
          ['Image to editable text', 'Yes — exports Word, Excel, RTF, HTML, TXT', 'Yes — plain text you can copy or save as .txt'],
          ['Scanned PDF to searchable PDF', 'Converts scans to editable documents (check its output options)', 'Yes — adds an invisible text layer to every page locally'],
          ['Tables, columns and handwriting', 'Better on paid tiers', 'No — plain reading-order text, suited to receipts, letters and printed pages'],
          ['Works offline after page load', 'No', 'Yes — engine and language data load from the same site, then run locally'],
        ],
      },
      sections: [
        {
          h: 'What “runs in your browser” means for OCR',
          p: [
            'A web OCR service sends your scan to a server, runs recognition there and sends back the text. A browser OCR tool downloads the recognition engine and its language data from the site instead, and runs them inside your tab using WebAssembly. Your page never leaves your device.',
            'The engine loads once from this site — no other server is involved — and the recognition itself happens locally. After the page has loaded, disconnecting from the network does not stop it, which is the simplest way to prove nothing is uploaded.',
          ],
        },
        {
          h: 'OnlineOCR vs browser OCR: what is the same and what is different',
          p: [
            'For a clean English screenshot, a printed receipt or a typed letter that was scanned, the extracted text is usually good enough to copy straight out. Adding a searchable text layer to a scanned PDF means you can press Ctrl+F in your PDF reader and find words on pages that previously had no text.',
            'The gaps are languages and layout. Browser OCR here recognises English, so documents in Chinese, Japanese, Korean or European languages need a service like OnlineOCR.net or a paid OCR tool. The same goes for preserving columns and tables in a Word export, and for handwriting.',
          ],
        },
        {
          h: 'How to extract text from an image without uploading it',
          steps: [
            'Open the Image to Text (OCR) tool — the engine is loaded from this site and runs in your browser.',
            'Pick a screenshot or photo with clear, printed English text.',
            'Wait for recognition to finish, then copy the text or save it as a .txt file.',
            'If the photo is skewed or blurry, straighten or crop it first — OCR accuracy depends a lot on the input.',
          ],
        },
        {
          h: 'How to make a scanned PDF searchable in your browser',
          steps: [
            'Open the OCR PDF tool and choose the scanned PDF. Each page is rendered inside your browser.',
            'The OCR engine reads the page and adds an invisible text layer on top of the original scan.',
            'Download the new PDF. The pages still look the same, but now you can select and search the text.',
          ],
        },
        {
          h: 'When you should still use OnlineOCR.net or a dedicated OCR app',
          list: [
            'The document is in a language other than English.',
            'You need tables and multi-column layouts exported to Word or Excel.',
            'You are reading handwriting.',
            'You have a 200-page batch and need speed; a desktop OCR application is more comfortable for that.',
          ],
        },
      ],
      tools: [
        { href: '/tools/image-ocr/', name: 'Image to Text (OCR)', note: 'Extract English text from a screenshot or photo — locally, copy or save .txt' },
        { href: '/tools/ocr-pdf/', name: 'OCR PDF', note: 'Add an invisible text layer to a scanned PDF so you can search it' },
        { href: '/tools/scan-to-pdf/', name: 'Scan to PDF', note: 'Turn photos of paper into one clean PDF before running OCR' },
        { href: '/tools/pdf-to-jpg/', name: 'PDF to JPG', note: 'Export PDF pages as images if you need to OCR them one by one' },
      ],
      faq: [
        {
          q: 'Is there a free OnlineOCR alternative that does not upload my files?',
          a: 'Yes. The browser OCR tools here run the recognition engine inside your own browser tab, so the picture or PDF is never uploaded. They are free and need no account.',
        },
        {
          q: 'Which languages does the browser OCR support?',
          a: 'English. The built-in recognition model is the English one. If you need Chinese, Japanese, Korean or European languages, OnlineOCR.net lists 46 languages, or use a dedicated OCR app.',
        },
        {
          q: 'Can it make a scanned PDF searchable?',
          a: 'Yes. The OCR PDF tool adds an invisible text layer to every page in your browser, so the scan looks the same but the text can be selected and searched.',
        },
        {
          q: 'How accurate is browser OCR?',
          a: 'On clean, printed English text — screenshots, receipts, typed letters — it is usually reliable. Skewed photos, low resolution, tables and handwriting reduce accuracy; straighten and crop the image first if you can.',
        },
        {
          q: 'Does OnlineOCR.net have free limits?',
          a: 'Yes. Its guest mode is capped per hour and a free account adds a limited page quota; check its site for the current numbers, as tiers change. The browser tools here have no daily counter.',
        },
      ],
    },
];

export const altBySlug = (slug: string) => alternatives.find((a) => a.slug === slug);
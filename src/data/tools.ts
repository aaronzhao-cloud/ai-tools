// 工具注册表 —— 加新工具只在这里加一条，路由/首页/sitemap 自动生成
export type ToolCategory = 'pdf' | 'image' | 'text';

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
];

export const toolBySlug = (slug: string) => tools.find((t) => t.slug === slug);

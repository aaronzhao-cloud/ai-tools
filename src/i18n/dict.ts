// 界面文案。目前只上线英文站；加 ja/de 时在这里补一套，页面自动生成 /ja/ /de/
export const locales = ['en'] as const;
export type Locale = (typeof locales)[number];

export const dict = {
  en: {
    navTools: 'All tools',
    badge: 'No signup · no accounts · most tools run 100% in your browser',
    pickFiles: 'Choose files',
    dropHere: 'Drop files here, or click to choose',
    reorderHint: 'Use ↑ ↓ to change the order.',
    clear: 'Clear',
    download: 'Download',
    working: 'Working…',
    merged: 'Merged. Your file is ready.',
    splitDone: 'Split finished.',
    converted: 'PDF ready.',
    noFiles: 'Pick at least one file first.',
    remove: 'Remove',
    moveUp: 'Move up',
    moveDown: 'Move down',
    pages: 'pages',
    oneFilePerPage: 'One PDF per page (zip)',
    extractRange: 'Extract a page range',
    rangeLabel: 'Pages, e.g. 1-3, 7, 12-15',
    pageSize: 'Page size',
    a4: 'A4 (with margins)',
    matchImage: 'Match image size',
    margin: 'Margin (mm)',
    howTitle: 'How it works',
    faqTitle: 'Questions',
    otherTools: 'Other tools',
    privacyTitle: 'Privacy',
    privacyBody:
      'This site has no backend. Files you open are read and processed by JavaScript running in your browser tab; they are never sent over the network. There is no upload endpoint to send them to.',
    termsTitle: 'Terms',
    termsBody:
      'The tools are provided as-is, free of charge, without warranty. Keep a copy of your original files — no software is bug-free.',
    footerNote: 'No signup. Most tools run right in your browser.',
  },
} satisfies Record<string, Record<string, string>>;

export type Dict = (typeof dict)['en'];
export const t = (locale: string): Dict => (dict as Record<string, Dict>)[locale] ?? dict.en;
export const href = (locale: string, path: string) =>
  locale === 'en' ? path : `/${locale}${path}`;

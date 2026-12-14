// 站点全局配置 —— 换站只改这里
export const site = {
  name: 'NoUpload',
  brandHtml: 'No<span>Upload</span>',
  domain: 'https://noupload.pages.dev', // 上线后换成真实域名
  locale: 'en' as const,
  email: 'zhaoshaolong101@gmail.com',
  tagline: 'Free PDF and image tools that run inside your browser. Your files never get uploaded.',
  nav: [
    { label: 'Tools', href: '/#tools' },
    { label: 'How it works', href: '/#how' },
  ],
  footerLinks: [
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
  ],
  adsEnabled: false,
  adsenseClientId: '',
};

export type Site = typeof site;

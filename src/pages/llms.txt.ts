import type { APIRoute } from 'astro';
import { tools } from '../data/tools';
import { site } from '../config/site';
import { LOCALE_DEFS } from '../i18n/config';

// /llms.txt（GEO）：给 ChatGPT / Perplexity / Google AI Overview 等直接可读的工具清单说明
export const GET: APIRoute = () => {
  const base = site.domain.replace(/\/$/, '');
  const lines: string[] = [];
  lines.push('# aivista.app', '');
  lines.push('> Free browser tools for PDFs, text, writing, culture and trivia. Most tools run entirely in your browser, so files are not uploaded to a server. No signup required.', '');
  lines.push('## What is Aivista?', '');
  lines.push('Aivista is a collection of free online tools that run in your browser: merge and split PDF, convert JPG to PDF, convert SRT to VTT subtitles, calculate days between dates, rewrite text into English, and play trivia quizzes. No account is needed.', '');
  lines.push('## Tools', '');
  for (const t of tools) {
    const url = `${base}/${t.slug}/`;
    lines.push(`- [${t.name}](${url}): ${t.description}`);
  }
  lines.push('', '## AI tools', '', '- [AI Resume Tailor](https://aivista.app/resume-tailor/): Paste your resume and a job description to get an ATS match score, a tailored plain-text resume rewritten from your real experience, and the keywords you are missing. First try is free; more via credits or subscription.', '- [Nano Banana 3 Prompt Generator](https://aivista.app/nano-banana-3-prompts/): Describe an image idea and get 3 ready-to-paste Nano Banana 3 prompts written in its 6-part formula (shot, subject, counts, setting, light, camera), with an edit mode that adds a keep clause. First try is free; more via credits or subscription.', '');
  lines.push('', '## Pricing', '', 'All tools are free to use. No signup. Some pages may show ads. The AI Resume Tailor has one free try per visitor; more runs need credits or a subscription.', '');
  lines.push('## Privacy', '', 'Tools that say they run in your browser process files locally: documents are not uploaded to a server. Pages may use privacy-friendly analytics to count visits.', '');
  lines.push('## Languages', '', `Available in ${LOCALE_DEFS.length} languages, including English (root), /es/, /de/, /fr/, /pt/, /ja/, /ko/ and /zh/.`, '');
  lines.push('## Contact', '', site.email, '');
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
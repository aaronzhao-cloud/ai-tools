// Google Search Console HTML-file verification for aivista.app.
// Cloudflare Pages 308-redirects "*.html" paths to the extensionless URL, which
// can break GSC's fetch of the exact verification URL. This route answers
// /googleb81d54863f46ca2a.html directly with the same body as the public file.
const BODY = 'google-site-verification: googleb81d54863f46ca2a.html';

export async function onRequest() {
  return new Response(BODY, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
}

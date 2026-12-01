// Cloudflare Pages serves a generated index.html for each locale prefix.
// English content is used until the corresponding README/site translation is published.
const LOCALES = ['ru','lv','de','fr','es','it','pt','nl','pl','cs','uk','sv','da','no','fi','tr','ja'];

export const onRequest = async ({ request }) => {
  const url = new URL(request.url);
  const first = url.pathname.split('/')[1];
  if (!LOCALES.includes(first)) return undefined;
  const target = new URL(url.pathname.slice(first.length + 1) || '/', url.origin);
  if (url.pathname === `/${first}`) target.pathname = '/';
  return fetch(new Request(target, request));
};

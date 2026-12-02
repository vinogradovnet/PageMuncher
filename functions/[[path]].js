// Cloudflare Pages serves a generated index.html for each locale prefix.
// English content is used until the corresponding README/site translation is published.
const LOCALES = ['ru','lv','de','fr','es','it','pt','nl','pl','cs','uk','sv','da','no','fi','tr','ja'];

export const onRequest = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const first = url.pathname.split('/')[1];
  if (!LOCALES.includes(first)) return context.next();
  const target = new URL(url.pathname.slice(first.length + 1) || '/', url.origin);
  target.search = url.search;
  if (url.pathname === `/${first}`) target.pathname = '/';
  return env.ASSETS.fetch(new Request(target, request));
};

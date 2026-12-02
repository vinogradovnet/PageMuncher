// Resolve packaged assets in both the Chrome extension and the public web Studio.
// Web assets live under /extract/ (shared by /extract/ and /<lang>/extract/); no remote scripts are used.
export function assetUrl(relativePath) {
  if (globalThis.chrome?.runtime?.getURL) {
    return globalThis.chrome.runtime.getURL(relativePath);
  }
  const clean = String(relativePath).replace(/^\.\//, '');
  const baseAttr = globalThis.document?.documentElement?.dataset?.assetBase;
  const base = baseAttr
    ? new URL(baseAttr, globalThis.document.baseURI)
    : globalThis.document.baseURI;
  return new URL(clean, base).href;
}

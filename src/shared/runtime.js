// Resolve packaged assets in both the Chrome extension and the public web Studio.
// Web assets live beside index.html under /extract/; no remote scripts are used.
export function assetUrl(relativePath) {
  if (globalThis.chrome?.runtime?.getURL) {
    return globalThis.chrome.runtime.getURL(relativePath);
  }
  return new URL(`./${relativePath}`, document.baseURI).href;
}

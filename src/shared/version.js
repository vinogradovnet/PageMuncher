// esbuild `define` replaces this expression with the manifest version string.
export const APP_VERSION = typeof __PAGEMUNCHER_VERSION__ !== 'undefined' ? __PAGEMUNCHER_VERSION__ : 'dev';

export function getAppVersion() {
  if (APP_VERSION !== 'dev') return APP_VERSION;
  try {
    return globalThis.chrome?.runtime?.getManifest?.()?.version ?? 'dev';
  } catch {
    return 'dev';
  }
}

// Page bitmap capture, pixel-signature deduplication, and automatic 2-column spread splitting.

const DEFAULT_BACKGROUND = '#ffffff';
const DECODE_TIMEOUT = 3000;
const SPREAD_ASPECT = 1.2;
const SIGNATURE_SIDE = 128;
const GUTTER_TOLERANCE = 12;

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

let signatureCanvas = null;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const asImage = (el) => (el?.localName === 'img' ? el : null);

export async function waitDecoded(element) {
  const image = asImage(element);
  if (!image) return true;
  if (image.complete && image.naturalWidth) return true;
  const settled = await Promise.race([
    image.decode().then(() => true, () => false),
    wait(DECODE_TIMEOUT).then(() => false)
  ]);
  return settled && image.naturalWidth > 0;
}

export function naturalSize(element) {
  const image = asImage(element);
  return {
    width: image ? (image.naturalWidth || image.width) : element.width,
    height: image ? (image.naturalHeight || image.height) : element.height
  };
}

export function isWide(width, height) {
  return height > 0 && width / height >= SPREAD_ASPECT;
}

export function regionsFor(width, height, split) {
  if (!width || !height) return [];
  if (!split || !isWide(width, height)) {
    return [{ sx: 0, sy: 0, sw: width, sh: height }];
  }
  const half = Math.floor(width / 2);
  return [
    { sx: 0, sy: 0, sw: half, sh: height },
    { sx: half, sy: 0, sw: width - half, sh: height }
  ];
}

export function fingerprintDataUrl(dataUrl, width = 0, height = 0) {
  let hash = FNV_OFFSET;
  const mix = (text) => {
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, FNV_PRIME) >>> 0;
    }
  };
  const mid = Math.floor(dataUrl.length / 2);
  mix(`${width}x${height}:${dataUrl.length}`);
  mix(dataUrl.slice(0, 512));
  mix(dataUrl.slice(mid, mid + 512));
  mix(dataUrl.slice(-512));
  return `${width}x${height}-${dataUrl.length.toString(36)}-${hash.toString(36)}`;
}

function samplePixels(source, region) {
  signatureCanvas ??= document.createElement('canvas');
  signatureCanvas.width = SIGNATURE_SIDE;
  signatureCanvas.height = SIGNATURE_SIDE;
  const ctx = signatureCanvas.getContext('2d', { alpha: false, willReadFrequently: true });
  if (!ctx) return null;
  try {
    ctx.fillStyle = DEFAULT_BACKGROUND;
    ctx.fillRect(0, 0, SIGNATURE_SIDE, SIGNATURE_SIDE);
    ctx.drawImage(source, region.sx, region.sy, region.sw, region.sh, 0, 0, SIGNATURE_SIDE, SIGNATURE_SIDE);
    return ctx.getImageData(0, 0, SIGNATURE_SIDE, SIGNATURE_SIDE).data;
  } catch {
    return null;
  }
}

export function hasCenterGutter(pixels, side = SIGNATURE_SIDE) {
  const rowBytes = side * 4;
  const center = rowBytes / 2;
  let hasContent = false;
  for (let i = 0; i < pixels.length; i += 4) {
    const col = i % rowBytes;
    const gutter = col < center ? center - 4 : center;
    const contrast = Math.max(
      Math.abs(pixels[i] - pixels[gutter]),
      Math.abs(pixels[i + 1] - pixels[gutter + 1]),
      Math.abs(pixels[i + 2] - pixels[gutter + 2])
    );
    if (contrast <= GUTTER_TOLERANCE) continue;
    if (col === gutter) return false;
    hasContent = true;
  }
  return hasContent;
}

function signatureOf(region, pixels) {
  if (!pixels) return null;
  let hash = FNV_OFFSET;
  for (let i = 0; i < pixels.length; i++) {
    if ((i & 3) === 3) continue;
    hash ^= pixels[i];
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  return `${region.sw}x${region.sh}-${hash.toString(36)}`;
}

export async function inspectViews(element, splitSpreads = true) {
  if (!(await waitDecoded(element))) return [];
  const { width, height } = naturalSize(element);
  if (!width || !height) return [];

  const whole = { sx: 0, sy: 0, sw: width, sh: height };
  const pixels = samplePixels(element, whole);

  if (splitSpreads && isWide(width, height) && pixels && hasCenterGutter(pixels)) {
    return regionsFor(width, height, true).map((region) => ({
      region,
      signature: signatureOf(region, samplePixels(element, region))
    }));
  }

  return [{
    region: whole,
    signature: signatureOf(whole, pixels)
  }];
}

export function renderRegion(element, region, quality = 0.92, lossless = false) {
  const { sx, sy, sw, sh } = region;
  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  const bg = element.closest?.('[data-background-color]')?.dataset?.backgroundColor;
  ctx.fillStyle = /^#[0-9a-f]{3,8}$/i.test(bg || '') ? bg : DEFAULT_BACKGROUND;
  ctx.fillRect(0, 0, sw, sh);
  ctx.drawImage(element, sx, sy, sw, sh, 0, 0, sw, sh);

  const mime = lossless ? 'image/png' : 'image/jpeg';
  const dataUrl = lossless ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality);
  return { width: sw, height: sh, mime, dataUrl };
}

/**
 * Hash a dataUrl screenshot (used in Universal tab-capture mode).
 */
export async function signatureForDataUrl(dataUrl) {
  const img = new Image();
  const loaded = await new Promise((resolve) => {
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = dataUrl;
  });
  if (!loaded || !img.naturalWidth) {
    return { width: 0, height: 0, signature: fingerprintDataUrl(dataUrl) };
  }
  const region = { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight };
  const pixels = samplePixels(img, region);
  return {
    width: img.naturalWidth,
    height: img.naturalHeight,
    signature: signatureOf(region, pixels) || fingerprintDataUrl(dataUrl, img.naturalWidth, img.naturalHeight)
  };
}

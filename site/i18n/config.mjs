// Canonical site locale metadata shared by the static site builder, renderer, and tests.
export const SITE_ORIGIN = 'https://pagemuncher.org';

// Bing Webmaster Tools site ownership verification (public token, must stay in <head>).
export const BING_SITE_VERIFICATION = 'BD0BB3C4A760A3E0BA64A58260C46B80';

// Microsoft Edge Add-ons product detail page (publisher PageMuncher).
export const EDGE_ADDONS_URL =
  'https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll';

// Chrome Web Store listing (item lmfhdhegccdaenkbejhcccnohbfemfcd).
export const CHROME_WEB_STORE_URL =
  'https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd';

export const SITE_LOCALES = [
  { code: 'en', prefix: '', tesseract: 'en', localeFile: 'en', label: 'English', langFull: 'EN / Language', shortCode: 'EN', ogLocale: 'en_US' },
  { code: 'ru', prefix: 'ru', tesseract: 'ru', localeFile: 'rus', label: 'Русский', langFull: 'RU / Язык', shortCode: 'RU', ogLocale: 'ru_RU' },
  { code: 'lv', prefix: 'lv', tesseract: 'lav', localeFile: 'lav', label: 'Latviešu', langFull: 'LV / Valoda', shortCode: 'LV', ogLocale: 'lv_LV' },
  { code: 'de', prefix: 'de', tesseract: 'deu', localeFile: 'deu', label: 'Deutsch', langFull: 'DE / Sprache', shortCode: 'DE', ogLocale: 'de_DE' },
  { code: 'fr', prefix: 'fr', tesseract: 'fra', localeFile: 'fra', label: 'Français', langFull: 'FR / Langue', shortCode: 'FR', ogLocale: 'fr_FR' },
  { code: 'es', prefix: 'es', tesseract: 'spa', localeFile: 'spa', label: 'Español', langFull: 'ES / Idioma', shortCode: 'ES', ogLocale: 'es_ES' },
  { code: 'it', prefix: 'it', tesseract: 'ita', localeFile: 'ita', label: 'Italiano', langFull: 'IT / Lingua', shortCode: 'IT', ogLocale: 'it_IT' },
  { code: 'pt', prefix: 'pt', tesseract: 'por', localeFile: 'por', label: 'Português', langFull: 'PT / Idioma', shortCode: 'PT', ogLocale: 'pt_PT' },
  { code: 'nl', prefix: 'nl', tesseract: 'nld', localeFile: 'nld', label: 'Nederlands', langFull: 'NL / Taal', shortCode: 'NL', ogLocale: 'nl_NL' },
  { code: 'pl', prefix: 'pl', tesseract: 'pol', localeFile: 'pol', label: 'Polski', langFull: 'PL / Język', shortCode: 'PL', ogLocale: 'pl_PL' },
  { code: 'cs', prefix: 'cs', tesseract: 'ces', localeFile: 'ces', label: 'Čeština', langFull: 'CS / Jazyk', shortCode: 'CS', ogLocale: 'cs_CZ' },
  { code: 'uk', prefix: 'uk', tesseract: 'ukr', localeFile: 'ukr', label: 'Українська', langFull: 'UK / Мова', shortCode: 'UK', ogLocale: 'uk_UA' },
  { code: 'sv', prefix: 'sv', tesseract: 'swe', localeFile: 'swe', label: 'Svenska', langFull: 'SV / Språk', shortCode: 'SV', ogLocale: 'sv_SE' },
  { code: 'da', prefix: 'da', tesseract: 'dan', localeFile: 'dan', label: 'Dansk', langFull: 'DA / Sprog', shortCode: 'DA', ogLocale: 'da_DK' },
  { code: 'no', prefix: 'no', tesseract: 'nor', localeFile: 'nor', label: 'Norsk', langFull: 'NO / Språk', shortCode: 'NO', ogLocale: 'nb_NO' },
  { code: 'fi', prefix: 'fi', tesseract: 'fin', localeFile: 'fin', label: 'Suomi', langFull: 'FI / Kieli', shortCode: 'FI', ogLocale: 'fi_FI' },
  { code: 'tr', prefix: 'tr', tesseract: 'tur', localeFile: 'tur', label: 'Türkçe', langFull: 'TR / Dil', shortCode: 'TR', ogLocale: 'tr_TR' },
  { code: 'ja', prefix: 'ja', tesseract: 'jpn', localeFile: 'jpn', label: '日本語', langFull: 'JA / 言語', shortCode: 'JA', ogLocale: 'ja_JP' }
];

export const SITE_PAGES = [
  { id: 'home', path: '', priority: '1.0' },
  { id: 'extract', path: 'extract/', priority: '1.0' },
  { id: 'privacy', path: 'privacy/', priority: '0.3' },
  { id: 'terms', path: 'terms/', priority: '0.3' }
];

export function localePath(locale, pagePath = '') {
  const cleanPage = pagePath.replace(/^\/+/, '');
  if (!locale.prefix) return `/${cleanPage}`;
  return `/${locale.prefix}/${cleanPage}`;
}

export function localeUrl(locale, pagePath = '') {
  return `${SITE_ORIGIN}${localePath(locale, pagePath)}`;
}

// Generate Chrome/Edge store localization files from the UI locale descriptions.
import fs from 'node:fs';
import path from 'node:path';
import { SUPPORTED_LOCALES, toBcp47 } from '../src/shared/i18n.js';

const ROOT = process.cwd();
const NAME = 'PageMuncher — OCR & Text Extractor for Kindle & Web Readers';
const DESCRIPTIONS = {
  en: 'Capture pages in Kindle for Web and other readers, run local OCR, and export TXT, Markdown, searchable PDF or ZIP.',
  ru: 'Захватывайте страницы в Kindle для веба и других читалках, распознавайте текст локально и экспортируйте TXT, Markdown, PDF и ZIP.',
  lv: 'Ieveriet lapas Kindle for Web un citās lasītājās, atpazīstiet tekstu lokāli un eksportējiet TXT, Markdown, PDF un ZIP.',
  de: 'Erfassen Sie Seiten in Kindle for Web und anderen Readern, erkennen Sie Text lokal und exportieren Sie TXT, Markdown, PDF und ZIP.',
  fr: 'Capturez des pages dans Kindle for Web et d’autres lecteurs, reconnaissez le texte localement et exportez TXT, Markdown, PDF et ZIP.',
  es: 'Captura páginas en Kindle para la web y otros lectores, reconoce texto localmente y exporta TXT, Markdown, PDF y ZIP.',
  it: 'Acquisisci pagine in Kindle per il web e altri lettori, riconosci il testo in locale ed esporta TXT, Markdown, PDF e ZIP.',
  pt: 'Capture páginas no Kindle para a web e em outros leitores, reconheça texto localmente e exporte TXT, Markdown, PDF e ZIP.',
  nl: 'Leg pagina’s vast in Kindle voor het web en andere readers, herken tekst lokaal en exporteer TXT, Markdown, PDF en ZIP.',
  pl: 'Przechwytuj strony w Kindle dla przeglądarki i innych czytnikach, rozpoznawaj tekst lokalnie i eksportuj TXT, Markdown, PDF i ZIP.',
  cs: 'Zachytávejte stránky v Kindle pro web a dalších čtečkách, rozpoznávejte text lokálně a exportujte TXT, Markdown, PDF a ZIP.',
  uk: 'Захоплюйте сторінки в Kindle для вебу та інших читалках, розпізнавайте текст локально та експортуйте TXT, Markdown, PDF і ZIP.',
  sv: 'Fånga sidor i Kindle för webben och andra läsare, känn igen text lokalt och exportera TXT, Markdown, PDF och ZIP.',
  da: 'Optag sider i Kindle til nettet og andre læsere, genkend tekst lokalt og eksportér TXT, Markdown, PDF og ZIP.',
  no: 'Ta opp sider i Kindle for nettet og andre lesere, gjenkjenn tekst lokalt og eksporter TXT, Markdown, PDF og ZIP.',
  fi: 'Kaappaa sivuja, tunnista teksti paikallisesti ja vie TXT-, Markdown-, PDF- ja ZIP-tiedostoina.',
  tr: 'Sayfaları yakalayın, metni yerel olarak tanıyın ve TXT, Markdown, PDF veya ZIP olarak dışa aktarın.',
  ja: 'Kindle for Web やその他のリーダーのページを取得し、テキストをローカルで認識して、TXT、Markdown、検索可能な PDF、ZIP に書き出します。'
};

for (const { code } of SUPPORTED_LOCALES) {
  const locale = toBcp47(code);
  const description = DESCRIPTIONS[locale];
  if (!description) throw new Error(`Missing store description for ${locale}`);
  if (description.length > 132) throw new Error(`Store description too long for ${locale}: ${description.length}`);
  const dir = path.join(ROOT, '_locales', locale);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'messages.json'), JSON.stringify({
    extensionName: { message: NAME },
    extensionDescription: { message: description }
  }, null, 2) + '\n');
}
console.log(`Generated store locales for ${SUPPORTED_LOCALES.length} languages`);

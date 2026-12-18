# PageMuncher

**Bezmaksas, neierobežots, lokāls pārlūka Chrome paplašinājums (Manifest V3) kā alternatīva [TextMuncher](https://textmuncher.com/).**

**Valodas:** [English](../README.md) · [Русский](README.ru.md) · **Latviešu** · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Pieejams Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Iegūt no Microsoft Edge](../site/assets/edge-badge/lv.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Izmaiņu žurnāls](../CHANGELOG.md) · [Līdzdalība](../CONTRIBUTING.md) · [Trešo pušu paziņojumi](../THIRD_PARTY_NOTICES.md) · [Licence (MIT)](../LICENSE)

PageMuncher automatizē lapu uztveri Kindle Cloud Reader un citos tīmekļa lasītājos, veic paralēlu OCR pārlūkā ar Tesseract.js v6 (WASM), tieši izvelk EPUB failus un eksportē tīrus **TXT**, **Markdown**, **Searchable PDF** vai **ZIP** arhīvus — **bez lapu limitu, abonementiem, kontiem un jebkādas telemetrijas**.

> **Juridiskais paziņojums un godīga lietošana**
> Izmanto PageMuncher tikai personīgai mācībai, piezīmju veikšanai, pieejamības nodrošināšanai un grāmatām, kuras tev likumīgi pieder vai kuru kopēšanai tev ir atļauja. PageMuncher **ne** noņem DRM un nelejupielādē aizsargātus grāmatu failus; tas automatizē jau pārlūkā attēlotu lapu uztveri un veic lokālu OCR tavā datorā.

## Juridiskie paziņojumi un lietošanas noteikumi

PageMuncher tiek izplatīts saskaņā ar [MIT licenci](../LICENSE). Šī licence attiecas tikai uz PageMuncher pirmkodu, nevis uz dokumentiem, kurus programma apstrādā. Iekļautās trešo pušu komponentes saglabā savas licences: [trešo pušu licences](../THIRD_PARTY_NOTICES.md).

Tu esi atbildīgs par tiesībām piekļūt, kopēt, pārveidot un eksportēt katru dokumentu. Grāmatas iegāde vai abonements pats par sevi nedod tiesības saturu reproducēt vai izplatīt. Neizmantojiet PageMuncher, lai pārkāptu autortiesības, likumu vai pakalpojuma lietošanas noteikumus, apietu DRM vai citus piekļuves ierobežojumus, apietu maksas saturu vai pieteikšanos vai izplatītu aizsargātu saturu bez atļaujas. PageMuncher nepiedāvā tiesības uz apstrādājamiem materiāliem.

Pilnie noteikumi ir publicēti projekta tīmekļa vietnē:

- [Privātuma politika](https://pagemuncher.org/privacy/)
- [Lietošanas noteikumi](https://pagemuncher.org/terms/)

PageMuncher ir neatkarīgs projekts. Tam nav saiknes ar Amazon, Google, OverDrive vai citu vietņu un pakalpojumu pārziņiem, un neviens no šiem uzņēmumiem nav to apstiprinājis vai pilnvarojis. Produktu nosaukumi tiek izmantoti tikai saderības norādīšanai. OCR rezultāti var saturēt kļūdas: pārbaudi svarīgo tekstu un saglabā oriģinālus. Pārlūka glabātuves vieta nav dublējums.

**PROGRAMA TIEK SNIEGTA „TĀDA, KĀDA IR”, BEZ JEBKĀDĀM GARANTIJĀM. MAKSIMĀLĀ LIKUMA ATĻAUTAJĀ APMĒRĀ AUTORI UN TIESĪBU IEŅĒMĒJI NAV ATBILDĪGI PAR PRASĪBĀM, ZAUDĒJUMIEM, DATU ZAUDĒŠANU VAI CITĀM SAISTĪBĀM AR PROGRAMMU VAI TĀS IZMANTOŠANU.**

## PageMuncher pret TextMuncher

| Iespēja | TextMuncher | PageMuncher |
| --- | --- | --- |
| Lapu limits | 30 lapas bez maksas; Pro $9.99/mo vai $48/yr | **Neierobežots (vienmēr bez maksas)** |
| Nepieciešams konts / pieteikšanās | Jā (pilnam darbplūsmai un Pro) | **Nē** |
| Lokālais OCR dzinis | Tesseract.js (4 workers, 17 languages) | **Tesseract.js v6 (4–6 workers, 18 languages)** |
| Pilnībā darbojas bezsaistē | Nepieciešama tīmekļa lietotne (`textmuncher.com/extract`) | **Jā** (`eng` + `rus` iekļauti bezsaistē; vēl 16 kešoti IndexedDB) |
| Kindle Cloud Reader automātiskā uztvere | Jā | **Jā** (20 Amazon domains, 6 page-turn strategies, izklāstu sadalīšana, LTR/RTL, atsākšana) |
| Citi tīmekļa lasītāji | Nē | **Jā** (tastatūra vai CSS selector: Libby, Google Play Books, tīmekļa PDF) |
| Tieša EPUB izvilkšana | Jā (Structured / Raw) | **Jā** (Structured Markdown / Raw Plain Text) |
| Bojātu lapu pārlasīšana (Quality Mode) | Apmaksāts mākonis (Claude Vision) | **Optional BYOK** (pēc noklusējuma izslēgts: lokāls Ollama, Gemini, OpenRouter, OpenAI, pielāgots endpoint) |
| Eksporta formāti | Kopēšana, `.TXT`, Searchable `.PDF` | **Kopēšana (+ token count), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Saskarnes valodas | English | **18 UI languages** (automātiska noteikšana + manuāla pārslēgšana) |
| Licence | Proprietary | **MIT** |

## Iespējas

- **Neierobežota Kindle Cloud Reader automātiskā uztvere (`read.amazon.*`)**
  - Atbalsta visus 20 reģionālos Amazon Kindle Cloud Reader domēnus.
  - Vairāku stratēģiju lapu pagriešanas pārbaude (tastatūras notikumi, klikšķi ar rādītāju, klikšķi pie malām), kas izvēlas pirmo stratēģiju, kura maina pikseļu parakstu.
  - Gaida `<img>` dekodēšanu, deduplikē lapas pēc FNV-1a pikseļu nospieduma, atbalsta atsākšanu caur IndexedDB, automātiski sadala 2 lapu izklāstus pie centra atdales, atbalsta LTR un RTL (manga/japāņu valoda) un uztver vietēji pieejamu ekrāna lasītāja teksta slāni.
- **Universālais tīmekļa lasītāja režīms**
  - Uztver jebkuru tīmekļa lasītāju, izmantojot tastatūras taustiņus (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) vai pielāgotu CSS selector pogai „Next”.
- **Iebūvētā lokālā OCR Studio**
  - Pēc noklusējuma 4 paralēli Tesseract.js v6 WASM workers (konfigurējami līdz 6).
  - **English (`eng`)** un **Русский (`rus`)** valodu modeļi ir iekļauti paplašinājumā, lai OCR darbotos 100% bezsaistē.
  - Vēl **16 valodu** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) lejupielādē pēc pieprasījuma un kešo lokāli IndexedDB.
  - **Tieša EPUB izvilkšana** (OCR nav nepieciešams) caur JSZip: `Structured (Markdown)` un `Raw Plain Text`.
  - **Manuāls imports** ekrāna attēliem (`PNG`, `JPG`, `WEBP`) un `ZIP` arhīviem.
- **Bojājumu noteikšana + pēc izvēles Vision BYOK pārlasīšana**
  - Automātiski atzīmē zema uzticamības, kļūdainas vai īsas OCR lapas.
  - Pēc izvēles pārlasa **tikai atzīmētās lapas**, izmantojot tavu Vision modeli (pēc noklusējuma izslēgts): lokāls **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** vai jebkura ar OpenAI saderīga vārteja Hybrid Mode režīmā (attēls + OCR melnraksts).
- **Eksports ar vienu klikšķi**
  - Kopē attīrīto tekstu starpliktuvē (gatavs ChatGPT / Claude / NotebookLM) ar vārdu, rakstzīmju un tokenu aplēsi.
  - `.TXT` un `.MD` (Markdown) ar zemsvītras noņemšanu un Kindle galveņu/kājenņu attīrīšanu.
  - **Searchable `.PDF`** ar neredzamu Unicode teksta slāni (`Liberation Sans` TTF, iekļauts `pdf-lib` + `@pdf-lib/fontkit` ar latīņu, kirilicas un baltu diakritikas atbalstu) Original, A4 vai US Letter lapas izmērā.
  - `.ZIP` arhīvs ar visiem lapu attēliem un OCR teksta failiem.
- **18 saskarnes valodas (bezsaistē)**
  - Popup, OCR Studio un uztveres HUD ir tulkoti 18 valodās: angļu, krievu, latviešu, vācu, franču, spāņu, itāļu, portugāļu, holandiešu, poļu, čehu, ukraiņu, zviedru, dāņu, norvēģu, somu, turku un japāņu valodā.
  - Pirmajā palaišanā automātiski pielāgo `navigator.languages` un nodrošina manuālu valodas izvēli gan popup, gan OCR Studio galvenē (saglabāts `chrome.storage.local`).

## Privātums un atļaujas

- **Nav telemetrijas un ārējo serveru pēc noklusējuma.** Viss paliek tava pārlūka IndexedDB.
- Ārēji tīkla pieprasījumi tiek veikti **tikai**, ja tu skaidri:
  1. Izvēlies vienu no 16 neiekļautajām OCR valodām (vienreiz lejupielādē Tesseract `.traineddata.gz` un kešo lokāli).
  2. Ieslēdz pēc izvēles BYOK Vision AI pārlasīšanu (sūta tikai atzīmētās lapas attēlu uz tevis konfigurēto endpoint — vai paliek 100% lokāls ar Ollama).
- `host_permissions` aptver 20 `read.amazon.*` domēnus Kindle Cloud Reader uztverei.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) tiek pieprasītas tikai tad, ja izmanto Universālā tīmekļa lasītāja režīmu vai pielāgotu Vision API endpoint.

## Instalācija (Chrome / Edge / Brave / Arc)

### Instalēšana no Chrome Web Store

[![Pieejams Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Chrome, Brave, Arc, Vivaldi un citām Chromium pārlūkprogrammām. Atjauninājumi instalējas automātiski.

### Instalēšana no Microsoft Edge Add-ons

[![Iegūt no Microsoft Edge](../site/assets/edge-badge/lv.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Bezmaksas, OCR ierīcē, 18 valodas, bez konta.

### 1. variants: gatavs ZIP (ieteicams)

1. Lejupielādē `pagemuncher-v<version>.zip` no [Releases](../../../releases).
2. Izpako to pastāvīgā mapē (neizdzēs šo mapi — Chrome ielādē paplašinājumu no tās).
3. Atver `chrome://extensions/`.
4. Ieslēdz **Developer mode** (augšējā labajā stūrī).
5. Noklikšķini **Load unpacked** un izvēlies izpakoto mapi `pagemuncher/` (to, kurā atrodas `manifest.json`).
6. Piesien **PageMuncher** rīku joslai.

### 2. variants: būvēšana no avota

Nepieciešams **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Ielādē `dist/extension/` vietnē `chrome://extensions/` caur **Load unpacked** vai izpluto `dist/pagemuncher-v<version>.zip`.

## Ātrais starts

1. Atver grāmatu [Kindle Cloud Reader](https://read.amazon.com/) (tīrākā izkārtojuma ir viena kolonna, taču 2 lapu izklāsti tiek automātiski sadalīti).
2. Noklikšķini uz **PageMuncher** ikonas → iestadi maksimālo lapu skaitu (`0` = visa grāmata) → noklikšķini **Start / Resume Capture**.
3. Kad uztvere būs pabeigta, noklikšķini **Open OCR Studio & Export**.
4. Izvēlies OCR valodu(-as) (piemēram, `English`, `Русский` vai `English + Русский`) → noklikšķini **Run OCR**.
5. Kopē tekstu vai eksportē `.TXT`, `.MD`, **Searchable `.PDF`** vai `.ZIP`.

## Projekta struktūra

```text
pagemuncher/
├── assets/fonts/           # Iekļauts LiberationSans-Regular.ttf (SIL OFL 1.1) Searchable PDF
├── docs/                   # Lokalizēti README tulkojumi (17 valodas)
├── src/
│   ├── background/         # MV3 service worker (ziņas, Studio cilne, nozīme)
│   ├── content/            # Kindle DOM selektori (dom.js), lapu pagriešanas pārbaude, uztvere un HUD
│   ├── popup/              # Paplašinājuma popup saskarne
│   ├── studio/             # Iebūvētā lokālā OCR Studio un eksporta darba vide
│   └── shared/             # IndexedDB, EPUB, teksta attīrīšana, Searchable PDF, Vision BYOK, i18n
│
│       └── locales/        # 18 iekļauti saskarnes tulkojumu JSON faili
├── test/                   # Node native testu kopa (`node --test`)
├── build.mjs               # esbuild komplektētājs + ikonu/vendor/locale/fontu pakotājs
├── pack.mjs                # Izplatāmo ZIP arhīvu ģenerators
└── manifest.json           # Chrome Manifest V3
```

## Licence

MIT — skati [LICENSE](../LICENSE) un [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

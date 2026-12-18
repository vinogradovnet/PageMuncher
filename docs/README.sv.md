# PageMuncher

**Gratis, obegränsat och lokalt Chrome-tillägg (Manifest V3) som ett alternativ till [TextMuncher](https://textmuncher.com/).**

**Språk:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · **Svenska** · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Finns i Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Hämta från Microsoft Edge](../site/assets/edge-badge/sv.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Ändringslogg](../CHANGELOG.md) · [Bidra](../CONTRIBUTING.md) · [Tredjepartslicenser](../THIRD_PARTY_NOTICES.md) · [Licens (MIT)](../LICENSE)

PageMuncher automatiserar sidfångst i Kindle Cloud Reader och andra webbäs läsare, kör parallell OCR i webbläsaren med Tesseract.js v6 (WASM), extraherar EPUB-filer direkt och exporterar ren **TXT**, **Markdown**, **Searchable PDF** eller **ZIP**-arkiv — **utan sidgränser, utan prenumerationer, utan konton och utan telemetri**.

> **Juridiskt meddelande och schyst användning**
> Använd endast PageMuncher för personligt studium, anteckningar, tillgänglighet och böcker du lagligt äger eller har tillstånd att kopiera. PageMuncher tar **inte** bort DRM eller laddar ner skyddade bokfiler; det automatiserar skärmfångst av sidor som redan renderas i din webbläsare och kör lokal OCR på din dator.

## Juridiska meddelanden och villkor

PageMuncher tillhandahålls enligt [MIT-licensen](../LICENSE). Denna licens gäller PageMunchers källkod, inte de dokument som programvaran bearbetar. Medföljande tredjepartskomponenter omfattas av sina respektive licenser; se [Tredjepartslicenser](../THIRD_PARTY_NOTICES.md).

Du ansvarar själv för att ha nödvändiga rättigheter att komma åt, fånga, reproducera, konvertera och exportera vilket dokument som helst. Att äga en kopia av en bok eller ha en läsprenumeration ger inte i sig rätten att reproducera eller distribuera innehållet. Använd inte PageMuncher för att kränka upphovsrätt, bryta mot tillämplig lag eller en tjänsts villkor, kringgå DRM eller andra åtkomstkontroller, undvika betalväggar eller inloggningsbegränsningar, eller distribuera skyddat innehåll utan tillstånd. PageMuncher ger inga rättigheter till materialet du bearbetar.

Fullständiga villkor publiceras på projektets webbplats:

- [Integritetspolicy](https://pagemuncher.org/privacy/)
- [Användarvillkor](https://pagemuncher.org/terms/)

PageMuncher är ett oberoende projekt. Det är inte knutet till, godkänt av eller auktoriserat av Amazon, Google, OverDrive eller andra webbplats- eller tjänsteoperatörer. Produktnamn används endast för att beskriva kompatibilitet. OCR-resultat kan innehålla fel: kontrollera viktig text och behåll originalfilerna. Webbläsarens lagring ersätter inte en säkerhetskopia.

**PROGRAMVARAN TILLHANDAHÅLLS ”I BEFINTLIGT SKICK”, UTAN NÅGRA GARANTIER. I DEN UTSTRÄCKNING SOM TILLÅTS ENLIGT LAG ÄR UPPHOVSMÄNNEN OCH UPPHOVSRÄTTSINNEHAVARE INTE ANSVARIGA FÖR NÅGRA ANSPRÅK, SKADOR, FÖRLUST AV DATA ELLER ANNAT ANSVAR SOM UPPSTÅR TILL FÖLJD AV PROGRAMVARAN ELLER DESS ANVÄNDNING.**

## PageMuncher vs TextMuncher

| Funktion | TextMuncher | PageMuncher |
| --- | --- | --- |
| Sidgräns | 30 sidor gratis; Pro $9.99/mo eller $48/yr | **Obegränsat (gratis för alltid)** |
| Konto / inloggning krävs | Ja (för fullständigt arbetsflöde och Pro) | **Nej** |
| Lokal OCR-motor | Tesseract.js (4 workers, 17 språk) | **Tesseract.js v6 (4–6 workers, 18 språk)** |
| Fungerar helt offline | Kräver webbapp (`textmuncher.com/extract`) | **Ja** (`eng` + `rus` ingår offline; 16 fler cachas i IndexedDB) |
| Automatisk sidfångst i Kindle Cloud Reader | Ja | **Ja** (20 Amazon-domäner, 6 sidbytesstrategier, delning av uppslag, LTR/RTL, återupptagning) |
| Allmänna webbäs läsare | Nej | **Ja** (tangentbord eller CSS-väljare: Libby, Google Play Books, webb-PDF:er) |
| Direkt EPUB-extrahering | Ja (Structured / Raw) | **Ja** (Structured Markdown / Raw Plain Text) |
| Återläsning av skadade sidor (Quality Mode) | Betald molntjänst (Claude Vision) | **Valfri BYOK** (av som standard: lokal Ollama, Gemini, OpenRouter, OpenAI, egen endpoint) |
| Exportformat | Kopiera, `.TXT`, Searchable `.PDF` | **Kopiera (+ antal token), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Gränssnittsspråk | Engelska | **18 gränssnittsspråk** (automatisk identifiering + manuellt byte) |
| Licens | Proprietär | **MIT** |

## Funktioner

- **Obegränsad automatisk sidfångst i Kindle Cloud Reader (`read.amazon.*`)**
  - Stöder alla 20 regionala Amazon Kindle Cloud Reader-domäner.
  - Provar sidbytesstrategier automatiskt (tangentbordshändelser, pekarklick, klick på kanterna) och väljer den första strategin som ger en förändring av pixelsignaturen.
  - Väntar på att `<img>` avkodas, tar bort dubbletter av sidor med FNV-1a-pixelavtryck, stöder återupptagning via IndexedDB, delar automatiskt tvåsidiga uppslag vid mitten, stöder LTR och RTL (manga/japanska) och fångar inbyggda textlager för skärmläsare när sådana finns.
- **Universellt läge för webbäs läsare**
  - Fånga valfri webbaserad läsare med tangenterna (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) eller en anpassad CSS-väljare för knappen ”Nästa”.
- **Inbyggd lokal OCR Studio**
  - 4 parallella Tesseract.js v6 WASM-workers som standard (kan justeras upp till 6).
  - Språkmodellerna **English (`eng`)** och **Русский (`rus`)** ingår i tillägget för 100 % offline-OCR.
  - Ytterligare **16 språk** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) hämtas vid behov och cachas lokalt i IndexedDB.
  - **Direkt EPUB-extrahering** (ingen OCR behövs) via JSZip: `Structured (Markdown)` och `Raw Plain Text`.
  - **Manuell import** av skärmbilder (`PNG`, `JPG`, `WEBP`) och `ZIP`-arkiv.
- **Damage Detector + valfri återläsning med Vision AI (BYOK)**
  - Markerar automatiskt sidor med låg confidence, förvrängd text eller för kort OCR.
  - Läser vid behov om **endast markerade sidor** med din Vision-modell (av som standard): lokal **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** eller valfri OpenAI-kompatibel gateway i Hybrid Mode (bild + OCR-utkast).
- **Export med ett klick**
  - Kopierar rensad text till urklipp (redo för ChatGPT / Claude / NotebookLM) med uppskattningar av antal ord, tecken och token.
  - `.TXT` och `.MD` (Markdown) med sammanfogning av avstavade ord och borttagning av Kindles sidhuvuden och sidfötter.
  - **Searchable `.PDF`** med osynligt Unicode-textlager (`Liberation Sans` TTF i delmängd via `pdf-lib` + `@pdf-lib/fontkit`, med stöd för latinska, kyrilliska och baltiska diakritiska tecken) i formaten Original, A4 eller US Letter.
  - `.ZIP`-arkiv med alla sidbilder och OCR-textfiler.
- **18 gränssnittsspråk (offline)**
  - Popup, OCR Studio och fångst-HUD är översatta till 18 språk: engelska, ryska, lettiska, tyska, franska, spanska, italienska, portugisiska, nederländska, polska, tjeckiska, ukrainska, svenska, danska, norska, finska, turkiska och japanska.
  - Matchar automatiskt `navigator.languages` vid första körningen och erbjuder manuellt val både i popupens och OCR Studios rubrik (sparas i `chrome.storage.local`).

## Integritet och behörigheter

- **Ingen telemetri och inga externa servrar som standard.** Allt stannar i din webbläsares IndexedDB.
- Externa nätverksanrop sker **endast** när du uttryckligen:
  1. Väljer ett av de 16 OCR-språk som inte ingår i paketet (hämtar `.traineddata.gz` en gång och cachar det lokalt).
  2. Aktiverar valfri återläsning med BYOK Vision AI (skickar endast den markerade sidbilden till den endpoint du anger — eller förblir helt lokal med Ollama).
- `host_permissions` täcker de 20 `read.amazon.*`-domänerna för sidfångst i Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) begärs endast om du använder Universellt läge för webbäs läsare eller en anpassad Vision API-endpoint.

## Installation (Chrome / Edge / Brave / Arc)

### Installera från Chrome Web Store

[![Finns i Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

För Chrome, Brave, Arc, Vivaldi och andra Chromium-webbläsare. Uppdateringar installeras automatiskt.

### Installation från Microsoft Edge Add-ons

[![Hämta från Microsoft Edge](../site/assets/edge-badge/sv.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Gratis, OCR på enheten, 18 språk, inget konto.

### Alternativ 1: Färdig ZIP (rekommenderas)

1. Hämta `pagemuncher-v<version>.zip` från [Releases](../../../releases).
2. Extrahera den till en permanent mapp (ta inte bort mappen — Chrome läser in tillägget från den).
3. Öppna `chrome://extensions/`.
4. Aktivera **Utvecklarläge (Developer mode)** uppe till höger.
5. Klicka på **Läs in opackad (Load unpacked)** och välj den extraherade mappen `pagemuncher/` (den som innehåller `manifest.json`).
6. Fäst **PageMuncher** i verktygsfältet.

### Alternativ 2: Bygg från källkod

Kräver **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Läs in `dist/extension/` i `chrome://extensions/` via **Load unpacked**, eller distribuera `dist/pagemuncher-v<version>.zip`.

## Snabbstart

1. Öppna en bok i [Kindle Cloud Reader](https://read.amazon.com/) (enkolumnslayout är tydligast, men tvåsidiga uppslag delas automatiskt).
2. Klicka på ikonen **PageMuncher** → ange maximalt antal sidor (`0` = hela boken) → klicka på **Starta / återuppta fångst**.
3. När fångsten är klar klickar du på **Öppna OCR Studio och exportera**.
4. Välj OCR-språk (t.ex. `English`, `Русский` eller `English + Русский`) → klicka på **Kör OCR**.
5. Kopiera text eller exportera `.TXT`, `.MD`, **Searchable `.PDF`** eller `.ZIP`.

## Projektstruktur

```text
pagemuncher/
├── assets/fonts/           # Medföljande LiberationSans-Regular.ttf (SIL OFL 1.1) för Searchable PDF
├── docs/                   # Lokaliserade README-översättningar (17 språk)
├── src/
│   ├── background/         # MV3 service worker (meddelanden, Studio-flik, märke)
│   ├── content/            # Kindle-väljare (dom.js), sidbytesprovning, fångst och HUD
│   ├── popup/              # Gränssnitt för tilläggets popup
│   ├── studio/             # Inbyggd lokal OCR Studio och exportarbetsbänk
│   └── shared/             # IndexedDB, EPUB, textrensning, Searchable PDF, Vision BYOK, i18n

│       └── locales/        # 18 medföljande JSON-filer för gränssnittsöversättningar
├── test/                   # Inbyggd testsvit för Node.js (`node --test`)
├── build.mjs               # esbuild-packeterare + paketerare av ikoner, leverantörer, språk och teckensnitt
├── pack.mjs                # Genererar distribuerbara ZIP-arkiv
└── manifest.json           # Chrome Manifest V3
```

## Licens

MIT — se [LICENSE](../LICENSE) och [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

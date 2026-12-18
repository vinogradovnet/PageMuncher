# PageMuncher

**Gratis, ubegrænset og lokalt Chrome-udvidelse (Manifest V3) som et alternativ til [TextMuncher](https://textmuncher.com/).**

**Sprog:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · **Dansk** · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Tilgængelig i Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Hent fra Microsoft Edge](../site/assets/edge-badge/da.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Ændringslog](../CHANGELOG.md) · [Bidrag](../CONTRIBUTING.md) · [Tredjepartslicenser](../THIRD_PARTY_NOTICES.md) · [Licens (MIT)](../LICENSE)

PageMuncher automatiserer sideopsamling i Kindle Cloud Reader og andre webbaserede læsere, kører parallel OCR i browseren med Tesseract.js v6 (WASM), udtrækker EPUB-filer direkte og eksporterer ren **TXT**, **Markdown**, **Searchable PDF** eller **ZIP**-arkiver — **uden sidegrænser, uden abonnementer, uden konti og uden telemetri**.

> **Juridisk meddelelse og fair brug**
> Brug kun PageMuncher til personligt studie, noter, tilgængelighed og bøger, du lovligt ejer eller har tilladelse til at kopiere. PageMuncher fjerner **ikke** DRM og downloader ikke beskyttede bogfiler; det automatiserer skærmoptagelse af sider, der allerede vises i din browser, og kører lokal OCR på din computer.

## Juridiske meddelelser og vilkår

PageMuncher stilles til rådighed under [MIT-licensen](../LICENSE). Denne licens gælder for PageMunchers kildekode, ikke for de dokumenter, som programmet behandler. Indlejrede tredjepartskomponenter er stadig omfattet af deres respektive licenser; se [Tredjepartslicenser](../THIRD_PARTY_NOTICES.md).

Du er selv ansvarlig for at have de nødvendige rettigheder til at få adgang til, fange, gengive, konvertere og eksportere ethvert dokument. Besiddelse af en kopi af en bog eller et læseabonnement giver ikke i sig selv ret til at gengive eller videredistribuere indholdet. Brug ikke PageMuncher til at krænke ophavsret, overtræde gældende lovgivning eller en tjenestes vilkår, omgå DRM eller andre adgangskontroller, undgå betalingsmure eller loginbegrænsninger eller videredistribuere beskyttet indhold uden tilladelse. PageMuncher giver ingen rettigheder til det materiale, du behandler.

De fulde vilkår er offentliggjort på projektets websted:

- [Privatlivspolitik](https://pagemuncher.org/privacy/)
- [Brugervilkår](https://pagemuncher.org/terms/)

PageMuncher er et uafhængigt projekt. Det er ikke tilknyttet, godkendt eller autoriseret af Amazon, Google, OverDrive eller andre operatører af websteder og tjenester. Produktnavne bruges kun til at beskrive kompatibilitet. OCR-resultater kan indeholde fejl: kontrollér vigtig tekst, og behold dine originaler. Browserlagring er ikke en sikkerhedskopi.

**PROGRAMMET LEVERES ”SOM DET ER”, UDEN NOGEN FORM FOR GARANTI. I DET MAKSIMALE OMFANG, DER TILLADES AF LOVEN, ER FORFATTERNE OG INDEHAVERNE AF OPHAVSRETTEN IKKE ANSVARLIGE FOR NOGENSOMHELST KRAV, SKADER, TAB AF DATA ELLER ANDET ANSVAR, DER OPSTÅR SOM FØLGE AF PROGRAMMET ELLER DETS ANVENDELSE.**

## PageMuncher vs TextMuncher

| Funktion | TextMuncher | PageMuncher |
| --- | --- | --- |
| Sidegrænse | 30 sider gratis; Pro $9.99/mo eller $48/yr | **Ubegrænset (gratis for altid)** |
| Konto / login krævet | Ja (til komplet arbejdsgang og Pro) | **Nej** |
| Lokal OCR-motor | Tesseract.js (4 workers, 17 sprog) | **Tesseract.js v6 (4–6 workers, 18 sprog)** |
| Fungerer helt offline | Kræver webapp (`textmuncher.com/extract`) | **Ja** (`eng` + `rus` følger med offline; 16 flere cachelokalt i IndexedDB) |
| Automatisk sideopsamling i Kindle Cloud Reader | Ja | **Ja** (20 Amazon-domæner, 6 sidebladsstrategier, opdeling af opslag, LTR/RTL, genoptagelse) |
| Generelle webbaserede læsere | Nej | **Ja** (tastatur eller CSS-vælger: Libby, Google Play Books, web-PDF'er) |
| Direkte EPUB-udtrækning | Ja (Structured / Raw) | **Ja** (Structured Markdown / Raw Plain Text) |
| Genlæsning af beskadigede sider (Quality Mode) | Betalt cloud (Claude Vision) | **Valgfri BYOK** (slået fra som standard: lokal Ollama, Gemini, OpenRouter, OpenAI, egen endpoint) |
| Eksportformater | Kopiér, `.TXT`, Searchable `.PDF` | **Kopiér (+ antal tokens), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Grænsefladesprog | Engelsk | **18 grænsefladesprog** (automatisk registrering + manuelt skift) |
| Licens | Proprietær | **MIT** |

## Funktioner

- **Ubegrænset automatisk sideopsamling i Kindle Cloud Reader (`read.amazon.*`)**
  - Understøtter alle 20 regionale Amazon Kindle Cloud Reader-domæner.
  - Afprøver sidebladsstrategier automatisk (tastaturhændelser, pekeklik, kantklik) og vælger den første strategi, der giver en ændring i piksignaturen.
  - Venter på at `<img>` afkodes, fjerner dublerede sider med FNV-1a-pikfingeraftryk, understøtter genoptagelse via IndexedDB, opdeler automatisk tosidige opslag ved midterkilden, understøtter LTR og RTL (manga/japansk) og opsamler indbyggede tekstlag for skærmlæsere, når de findes.
- **Universel tilstand for webbaserede læsere**
  - Opsaml enhver webbaseret læser med tasterne (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) eller en tilpasset CSS-vælger til knappen ”Næste”.
- **Indbygget lokal OCR Studio**
  - 4 parallelle Tesseract.js v6 WASM-workers som standard (kan justeres op til 6).
  - Sprogmodellerne **English (`eng`)** og **Русский (`rus`)** følger med udvidelsen til 100 % offline-OCR.
  - Yderligere **16 sprog** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) downloades efter behov og cachelokalt i IndexedDB.
  - **Direkte EPUB-udtrækning** (ingen OCR nødvendig) via JSZip: `Structured (Markdown)` og `Raw Plain Text`.
  - **Manuel import** af skærmbilleder (`PNG`, `JPG`, `WEBP`) og `ZIP`-arkiver.
- **Damage Detector + valgfri genlæsning med Vision AI (BYOK)**
  - Markerer automatisk sider med lav confidence, ødelagtig tekst eller for kort OCR.
  - Læser efter behov **kun markerede sider** igen med din Vision-model (slået fra som standard): lokal **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** eller enhver OpenAI-kompatibel gateway i Hybrid Mode (billede + OCR-kladde).
- **Eksport med ét klik**
  - Kopierer renset tekst til udklipsholder (klar til ChatGPT / Claude / NotebookLM) med estimater af antal ord, tegn og tokens.
  - `.TXT` og `.MD` (Markdown) med samling af opdelte ord og fjernelse af Kindles sidehoveder og sidefødder.
  - **Searchable `.PDF`** med usynligt Unicode-tekstlag (`Liberation Sans` TTF-undermængde via `pdf-lib` + `@pdf-lib/fontkit`, med understøttelse af latinske, kyrilliske og baltiske diakritiske tegn) i formatet Original, A4 eller US Letter.
  - `.ZIP`-arkiv med alle sidebilleder og OCR-tekstfiler.
- **18 grænsefladesprog (offline)**
  - Popup, OCR Studio og opsamlings-HUD er oversat til 18 sprog: engelsk, russisk, lettisk, tysk, fransk, spansk, italiensk, portugisisk, hollandsk, polsk, tjekkisk, ukrainsk, svensk, dansk, norsk, finsk, tyrkisk og japansk.
  - Matcher automatisk `navigator.languages` ved første kørsel og giver et manuelt valg både i popup og OCR Studios overskrift (gemmes i `chrome.storage.local`).

## Privatliv og tilladelser

- **Ingen telemetri og ingen eksterne servere som standard.** Alt bliver i din browsers IndexedDB.
- Eksterne netværkskald sker **kun**, når du udtrykkeligt:
  1. Vælger et af de 16 OCR-sprog, der ikke følger med pakken (download `.traineddata.gz` én gang og cacher det lokalt).
  2. Aktiverer valgfri genlæsning med BYOK Vision AI (sender kun det markerede sidebillede til den endpoint, du angiver — eller forbliver 100 % lokalt med Ollama).
- `host_permissions` dækker de 20 `read.amazon.*`-domæner til sideopsamling i Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) anmodes kun, hvis du bruger Universel tilstand for webbaserede læsere eller en tilpasset Vision API-endpoint.

## Installation (Chrome / Edge / Brave / Arc)

### Installér fra Chrome Web Store

[![Tilgængelig i Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Til Chrome, Brave, Arc, Vivaldi og andre Chromium-browsere. Opdateringer installeres automatisk.

### Installation fra Microsoft Edge Add-ons

[![Hent fra Microsoft Edge](../site/assets/edge-badge/da.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Gratis, OCR på enheden, 18 sprog, ingen konto.

### Mulighed 1: Færdig ZIP (anbefales)

1. Download `pagemuncher-v<version>.zip` fra [Releases](../../../releases).
2. Udpak den til en permanent mappe (slet ikke mappen — Chrome indlæser udvidelsen fra den).
3. Åbn `chrome://extensions/`.
4. Aktivér **Udviklertilstand (Developer mode)** øverst til højre.
5. Klik på **Indlæs upakket (Load unpacked)** og vælg den udpakkede mappe `pagemuncher/` (den, der indeholder `manifest.json`).
6. Fastgør **PageMuncher** på værktøjslinjen.

### Mulighed 2: Byg fra kildekode

Kræver **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Indlæs `dist/extension/` i `chrome://extensions/` via **Load unpacked**, eller distribuer `dist/pagemuncher-v<version>.zip`.

## Hurtig start

1. Åbn en bog i [Kindle Cloud Reader](https://read.amazon.com/) (layout med én kolonne er tydeligst, men tosidige opslag opdeles automatisk).
2. Klik på ikonen **PageMuncher** → angiv maksimalt antal sider (`0` = hele bogen) → klik på **Start / genoptag opsamling**.
3. Når opsamlingen er færdig, klik på **Åbn OCR Studio og eksportér**.
4. Vælg OCR-sprog (f.eks. `English`, `Русский` eller `English + Русский`) → klik på **Kør OCR**.
5. Kopiér teksten, eller eksportér `.TXT`, `.MD`, **Searchable `.PDF`** eller `.ZIP`.

## Projektstruktur

```text
pagemuncher/
├── assets/fonts/           # Vedlagt LiberationSans-Regular.ttf (SIL OFL 1.1) til Searchable PDF
├── docs/                   # Lokaliserede README-oversættelser (17 sprog)
├── src/
│   ├── background/         # MV3 service worker (beskeder, Studio-fane, badge)
│   ├── content/            # Kindle-vælgere (dom.js), sidebladsafprøvning, opsamling og HUD
│   ├── popup/              # Grænseflade til udvidelsens popup
│   ├── studio/             # Indbygget lokal OCR Studio og eksportarbejdsbænk
│   └── shared/             # IndexedDB, EPUB, tekstrensning, Searchable PDF, Vision BYOK, i18n

│       └── locales/        # 18 vedlagte JSON-filer til grænsefladeoversættelser
├── test/                   # Indbygget testsuite til Node.js (`node --test`)
├── build.mjs               # esbuild-pakker + pakker til ikoner, leverandører, sprog og skrifttyper
├── pack.mjs                # Genererer distribuerbare ZIP-arkiver
└── manifest.json           # Chrome Manifest V3
```

## Licens

MIT — se [LICENSE](../LICENSE) og [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

# PageMuncher

**Gratis, ubegrenset og lokal først-alternativ til [TextMuncher](https://textmuncher.com/) som Chrome-utvidelse (Manifest V3).**

**Språk:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · **Norsk** · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Tilgjengelig i Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Hent fra Microsoft Edge](../site/assets/edge-badge/no.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Endringslogg](../CHANGELOG.md) · [Bidra](../CONTRIBUTING.md) · [Tredjepartsmerknader](../THIRD_PARTY_NOTICES.md) · [Lisens (MIT)](../LICENSE)

PageMuncher automatiserer sidefangst i Kindle Cloud Reader og andre nettlesere, kjører parallell OCR i nettleseren med Tesseract.js v6 (WASM), trekker ut EPUB-filer direkte og eksporterer ren **TXT**, **Markdown**, **Searchable PDF** eller **ZIP**-arkiver — med **ingen sidegrenser, ingen abonnementer, ingen kontoer og ingen telemetri**.

> **Juridisk varsel og rettferdig bruk**
> Bruk PageMuncher kun til personlig studier, notater, tilgjengelighet og bøker du eier lovlig eller har tillatelse til å kopiere. PageMuncher fjerner **ikke** DRM og laster ikke ned beskyttede bokfiler; det automatiserer skjermfangst av sider som allerede er vist i nettleseren, og kjører lokal OCR på maskinen din.

## Juridiske merknader og vilkår

PageMuncher tilbys under [MIT-lisensen](../LICENSE). Denne lisensen gjelder kildekoden til PageMuncher, ikke dokumentene programvaren behandler. Innbundne tredjepartskomponenter fortsetter å være underlagt sine respektive lisenser; se [Tredjepartsmerknader](../THIRD_PARTY_NOTICES.md).

Du er selv ansvarlig for å ha nødvendige rettigheter til å få tilgang til, fange, gjengi, konvertere og eksportere ethvert dokument. Å eie en kopi av en bok eller ha et leseabonnement gir ikke i seg selv rett til å gjengi eller redistribuere innholdet. Ikke bruk PageMuncher til å krenke opphavsrett, brute gjeldende lovverk eller en tjenestes vilkår, omgå DRM eller andre tilgangskontroller, unngå betalingsmurer eller innloggingsbegrensninger, eller redistribuere beskyttet innhold uten tillatelse. PageMuncher gir ingen rettigheter til materialet du behandler.

Fullstendige vilkår er publisert på prosjektets nettsted:

- [Personvernerklæring](https://pagemuncher.org/privacy/)
- [Bruksvilkår](https://pagemuncher.org/terms/)

PageMuncher er et uavhengig prosjekt. Det er ikke tilknyttet, godkjent eller autorisert av Amazon, Google, OverDrive eller andre operatører av nettsteder og tjenester. Produktnavn brukes bare for å beskrive kompatibilitet. OCR-resultater kan inneholde feil: kontroller viktig tekst og behold originalene. Nettleserlagring er ikke en sikkerhetskopi.

**PROGRAMVAREN LEVERES «SOM DEN ER», UTEN NOEN SOM HELST GARANTI. I MAKSIMALT OMFANG SOM TILLATES AV LOV, ER FORFATTERNE OG INNEHAVERNE AV OPPHAVSRETTEN IKKE ANSVARLIGE FOR NOEN SOM HELST KRAV, SKADER, TAP AV DATA ELLER ANNET ANSVAR SOM OPPSTÅR SOM FØLGE AV PROGRAMVAREN ELLER BRUKEN AV DEN.**

## PageMuncher vs TextMuncher

| Funksjon | TextMuncher | PageMuncher |
| --- | --- | --- |
| Sidegrense | 30 sider gratis; Pro $9.99/mnd eller $48/år | **Ubegrenset (gratis for alltid)** |
| Konto / innlogging påkrevd | Ja (for full arbeidsflyt og Pro) | **Nei** |
| Lokal OCR-motor | Tesseract.js (4 arbeidere, 17 språk) | **Tesseract.js v6 (4–6 arbeidere, 18 språk)** |
| Fungerer helt frakoblet | Krever nettapp (`textmuncher.com/extract`) | **Ja** (`eng` + `rus` er medledningsløst; 16 flere mellomlagres i IndexedDB) |
| Automatisk fangst i Kindle Cloud Reader | Ja | **Ja** (20 Amazon-domener, 6 strategier for sidebytte, deling av oppslag, LTR/RTL, gjenoppta) |
| Andre nettlesere | Nei | **Ja** (tastatur eller CSS-velger: Libby, Google Play Books, nett-PDF-er) |
| Direkte EPUB-uttrekking | Ja (Structured / Raw) | **Ja** (Structured Markdown / Raw Plain Text) |
| Lesing av skadede sider på nytt (Quality Mode) | Betalt sky (Claude Vision) | **Valgfri BYOK** (av som standard: lokal Ollama, Gemini, OpenRouter, OpenAI, egendefinert endpoint) |
| Eksportformater | Kopier, `.TXT`, Searchable `.PDF` | **Kopier (+ tokenantall), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Grensesnittspråk | Engelsk | **18 språk i grensesnittet** (automatisk gjenkjenning + manuelt bytte) |
| Lisens | Proprietær | **MIT** |

## Funksjoner

- **Ubegrenset automatisk fangst i Kindle Cloud Reader (`read.amazon.*`)**
  - Støtter alle 20 regionale Amazon Kindle Cloud Reader-domener.
  - Prøver flere strategier for sidebytte (tastaturhendelser, pekerklikk, klikk på kantene) og velger den første strategien som gir en reell endring i piksignaturen.
  - Venter på at `<img>` dekodes, fjerner dupliserte sider med FNV-1a-pikselfingeravtrykk, støtter gjenoppta via IndexedDB, deler automatisk oppslag med 2 sider ved midtkilden, støtter LTR og RTL (manga/japansk), og fanger opp innlagde tekstlag fra skjermleser når de finnes.
- **Universell modus for nettlesere**
  - Fang hvilken som helst nettleser med tastene (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) eller en egendefinert CSS-velger for knappen «Neste».
- **Innebygd lokal OCR Studio**
  - 4 parallelle Tesseract.js v6 WASM-arbeidere som standard (kan justeres opp til 6).
  - Språkmodellene **English (`eng`)** og **Русский (`rus`)** er inkludert i utvidelsen for 100 % frakoblet OCR.
  - **16 ytterligere språk** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) lastes ned ved behov og mellomlagres lokalt i IndexedDB.
  - **Direkte EPUB-uttrekking** (ingen OCR nødvendig) via JSZip: `Structured (Markdown)` og `Raw Plain Text`.
  - **Manuell import** av skjermbilder (`PNG`, `JPG`, `WEBP`) og `ZIP`-arkiver.
- **Damage Detector + valgfri ny lesing med Vision via BYOK**
  - Merker automatisk sider med lav sikkerhet, uleselig tekst eller for lite OCR-resultater.
  - Kan ved behov lese **bare merkede sider** på nytt med din egen Vision-modell (av som standard): lokal **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** eller enhver OpenAI-kompatibel gateway i Hybrid Mode (bilde + OCR-utkast).
- **Eksport med ett klikk**
  - Kopier renset tekst til utklippstavlen (klar for ChatGPT / Claude / NotebookLM) med estimater for antall ord, tegn og token.
  - `.TXT` og `.MD` (Markdown) med sammenføying av ord delt av bindestrek og fjerning av Kindle-hode/bunntekst.
  - **Searchable `.PDF`** med usynlig Unicode-tekstlag (`Liberation Sans` TTF, subsettet via `pdf-lib` + `@pdf-lib/fontkit`, med støtte for latinske, kyrilliske og baltiske diakritiske tegn) i Original, A4 eller US Letter-sidestørrelse.
  - `.ZIP`-pakke med alle sidebilder og OCR-tekstfiler.
- **18 språk i grensesnittet (frakoblet)**
  - Popup, OCR Studio og fangst-HUD er oversatt til 18 språk: engelsk, russisk, latvisk, tysk, fransk, spansk, italiensk, portugisisk, nederlandsk, polsk, tsjekkisk, ukrainsk, svensk, dansk, norsk, finsk, tyrkisk og japansk.
  - Tilpasses automatisk `navigator.languages` ved første kjøring, og det finnes en manuell språkvelger både i popup-vinduet og i hodet på OCR Studio (lagres i `chrome.storage.local`).

## Personvern og tillatelser

- **Ingen telemetri og ingen eksterne servere som standard.** Alt blir i nettleserens IndexedDB.
- Eksterne nettverksforespørsler skjer **bare** når du uttrykkelig:
  1. Velger ett av de 16 OCR-språkene som ikke er inkludert (laster ned `.traineddata.gz` én gang og mellomlagrer det lokalt).
  2. Aktiverer valgfri ny lesing med BYOK Vision AI (sender bare bildet av den merkede siden til endpoint du konfigurerer — eller forblir 100 % lokalt med Ollama).
- `host_permissions` dekker de 20 `read.amazon.*`-domenene for fangst i Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) forespørres bare hvis du bruker universell modus for nettlesere eller et egendefinert Vision API-endpoint.

## Installasjon (Chrome / Edge / Brave / Arc)

### Installer fra Chrome Web Store

[![Tilgjengelig i Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

For Chrome, Brave, Arc, Vivaldi og andre Chromium-nettlesere. Oppdateringer installeres automatisk.

### Installasjon fra Microsoft Edge Add-ons

[![Hent fra Microsoft Edge](../site/assets/edge-badge/no.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Gratis, OCR på enheten, 18 språk, ingen konto.

### Alternativ 1: Ferdigbygd ZIP (anbefalt)

1. Last ned `pagemuncher-v<version>.zip` fra [Releases](../../../releases).
2. Pakk den ut til en fast mappe (ikke slett denne mappen — Chrome laster utvidelsen fra den).
3. Åpne `chrome://extensions/`.
4. Aktiver **Utviklermodus (Developer mode)** øverst til høyre.
5. Klikk **Last inn pakket ut (Load unpacked)** og velg den utpakkede `pagemuncher/`-mappen (den som inneholder `manifest.json`).
6. Fest **PageMuncher** i verktøylinjen.

### Alternativ 2: Bygg fra kildekode

Krever **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Last inn `dist/extension/` i `chrome://extensions/` via **Load unpacked**, eller distribuer `dist/pagemuncher-v<version>.zip`.

## Rask start

1. Åpne en bok i [Kindle Cloud Reader](https://read.amazon.com/) (én kolonne er enklest, men oppslag med 2 sider deles automatisk).
2. Klikk på **PageMuncher**-ikonet → angi maks antall sider (`0` = hele boken) → klikk **Start / Gjenoppta fangst**.
3. Når fangsten er ferdig, klikk **Åpne OCR Studio og eksport**.
4. Velg OCR-språk (for eksempel `English`, `Русский` eller `English + Русский`) → klikk **Kjør OCR**.
5. Kopier teksten eller eksporter `.TXT`, `.MD`, **Searchable `.PDF`** eller `.ZIP`.

## Prosjektstruktur

```text
pagemuncher/
├── assets/fonts/           # Medfølgende LiberationSans-Regular.ttf (SIL OFL 1.1) for Searchable PDF
├── docs/                   # Lokaliserte README-oversettelser (17 språk)
├── src/
│   ├── background/         # MV3 service worker (meldinger, Studio-fane, merke)
│   ├── content/            # Kindle DOM-velgere (dom.js), sidebytteprøving, fangst og HUD
│   ├── popup/              # Grensesnitt for utvidelsens popup-vindu
│   ├── studio/             # Innebygd lokal OCR Studio og eksportarbeidsbenk
│   └── shared/             # IndexedDB, EPUB, tekstopprydding, Searchable PDF, Vision BYOK, i18n
│       └── locales/        # 18 medfølgende JSON-filer for oversettelse av grensesnittet
├── test/                   # Node native test-suite (`node --test`)
├── build.mjs               # esbuild-pakking + ikon-/leverandør-/lokaliserings-/fontpakker
├── pack.mjs                # Genererer distribuerbar ZIP
└── manifest.json           # Chrome Manifest V3
```

## Lisens

MIT — se [LICENSE](../LICENSE) og [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

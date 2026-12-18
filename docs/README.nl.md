# PageMuncher

**Gratis, onbeperkt en lokaal Chrome-extensie (Manifest V3) als alternatief voor [TextMuncher](https://textmuncher.com/).**

**Talen:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · **Nederlands** · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Beschikbaar in de Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Downloaden via Microsoft Edge](../site/assets/edge-badge/nl.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Changelog](../CHANGELOG.md) · [Contributing](../CONTRIBUTING.md) · [Third-Party Notices](../THIRD_PARTY_NOTICES.md) · [Licentie (MIT)](../LICENSE)

PageMuncher automatiseert het vastleggen van pagina's in Kindle Cloud Reader en andere weblezers, voert parallelle OCR in de browser uit met Tesseract.js v6 (WASM), extraheert EPUB-bestanden rechtstreeks en exporteert schone **TXT**, **Markdown**, **Searchable PDF** of **ZIP**-archieven — met **geen paginalimieten, geen abonnementen, geen accounts en geen telemetrie**.

> **Juridische kennisgeving en fair use**
> Gebruik PageMuncher alleen voor persoonlijke studie, aantekeningen, toegankelijkheid en boeken die je rechtmatig bezit of mag kopiëren. PageMuncher verwijdert **geen** DRM en downloadt geen beschermde boekbestanden; het automatiseert het vastleggen van pagina's die al in je browser worden weergegeven en voert lokale OCR op je computer uit.

## Juridische kennisgevingen en voorwaarden

PageMuncher wordt aangeboden onder de [MIT-licentie](../LICENSE). Die licentie geldt voor de broncode van PageMuncher, niet voor documenten die door de software worden verwerkt. Meegeleverde componenten van derden blijven onder hun eigen licenties vallen; zie [Kennisgevingen van derden](../THIRD_PARTY_NOTICES.md).

Je bent zelf verantwoordelijk voor het hebben van de nodige rechten om documenten die je verwerkt te openen, vast te leggen, te vermenigvuldigen, te converteren en te exporteren. Het bezit van een exemplaar of een leesabonnement geeft op zichzelf geen recht op reproductie of herdistributie. Gebruik PageMuncher niet om inbreuk te maken op auteursrechten, de toepasselijke wetgeving of de voorwaarden van een dienst te schenden, DRM of andere toegangscontroles te omzeilen, betaalmuur- of inlogbeperkingen te ontwijken, of beschermde inhoud zonder toestemming te herdistribueren. PageMuncher verleent geen rechten op de materialen die je verwerkt.

De volledige beleidsregels zijn gepubliceerd op de website van het project:

- [Privacybeleid](https://pagemuncher.org/privacy/)
- [Gebruiksvoorwaarden](https://pagemuncher.org/terms/)

PageMuncher is onafhankelijk en is niet verbonden met, goedgekeurd door of geautoriseerd door Amazon, Google, OverDrive of andere exploitanten van websites of diensten. Productnamen worden alleen gebruikt om compatibiliteit te beschrijven. OCR-resultaten kunnen fouten bevatten; controleer belangrijke tekst en bewaar je originelen. Browseropslag is geen back-up.

**DE SOFTWARE WORDT “AS IS” GELEVERD, ZONDER ENIGE GARANTIE, EXPLICIET OF IMPLICIET, MET INBEGRIP VAN, MAAR NIET BEPERKT TOT, DE IMPLICIETE GARANTIES VAN VERKOOPBAARHEID, GESCHIKTHEID VOOR EEN BEPAALD DOEL EN NIET-INBREUK. VOOR ZOVER MAXIMAAL TOEGESTAAN DOOR DE WET ZIJN DE AUTEURS EN RECHTHEBBENDEN NIET AANSPRAKELIJK VOOR ENIGE VORDERING, SCHADE, DATAVERLIES OF ANDERE AANSPRAKELIJKHEID DIE VOORTVLOEIT UIT DE SOFTWARE OF HET GEBRUIK ERVAN.**

## PageMuncher versus TextMuncher

| Functie | TextMuncher | PageMuncher |
| --- | --- | --- |
| Paginalimiet | 30 pagina's gratis; Pro $9.99/maand of $48/jaar | **Onbeperkt (voor altijd gratis)** |
| Account / inloggen vereist | Ja (voor de volledige workflow en Pro) | **Nee** |
| Lokale OCR-engine | Tesseract.js (4 workers, 17 talen) | **Tesseract.js v6 (4–6 workers, 18 talen)** |
| Werkt volledig offline | Vereist webapp (`textmuncher.com/extract`) | **Ja** (`eng` + `rus` offline meegeleverd; 16 extra lokaal in de cache in IndexedDB) |
| Automatische vastlegging in Kindle Cloud Reader | Ja | **Ja** (20 Amazon-domeinen, 6 strategieën voor omslaan, splitsen van dubbele pagina's, LTR/RTL, hervatten) |
| Algemene weblezers | Nee | **Ja** (toetsenbord of CSS-selector: Libby, Google Play Books, web-pdf's) |
| Rechtstreekse EPUB-extractie | Ja (Structured / Raw) | **Ja** (Structured Markdown / Raw Plain Text) |
| Beschadigde pagina's opnieuw lezen (Quality Mode) | Betaalde cloud (Claude Vision) | **Optionele BYOK** (standaard uit: lokale Ollama, Gemini, OpenRouter, OpenAI, eigen endpoint) |
| Exportformaten | Kopiëren, `.TXT`, Searchable `.PDF` | **Kopiëren (+ tokenaantal), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Interfacetalen | Engels | **18 interfacetalen** (automatische detectie + handmatige selectie) |
| Licentie | Eigenaarsoftware | **MIT** |

## Functies

- **Onbeperkte automatische vastlegging in Kindle Cloud Reader (`read.amazon.*`)**
  - Ondersteunt alle 20 regionale Amazon Kindle Cloud Reader-domeinen.
  - Automatisch de strategie voor omslaan proberen (toetsenbordgebeurtenissen, aanwijzerklikken, randklikken) en de eerste strategie kiezen die een pixelhandtekeningwijziging oplevert.
  - Wacht op het decoderen van `<img>`, verwijdert dubbele pagina's op basis van de FNV-1a-pixelvingerafdruk, ondersteunt hervatten via IndexedDB, splitst dubbele pagina's automatisch in het midden bij de rug, ondersteunt LTR en RTL (manga/Japans) en legt native tekstlagen voor schermlezers vast wanneer deze aanwezig zijn.
- **Universele weblezermodus**
  - Leg elke weblezer vast met de toetsen (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) of een aangepaste CSS-selector voor de knop "Volgende".
- **Ingebouwde lokale OCR-studio**
  - Standaard 4 parallelle Tesseract.js v6 WASM-workers (in te stellen tot maximaal 6).
  - De taalmodelen **Engels (`eng`)** en **Russisch (`rus`)** zijn in de extensie meegeleverd voor 100% offline OCR.
  - Nog eens **16 talen** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) worden op verzoek gedownload en lokaal in de cache opgeslagen in IndexedDB.
  - **Rechtstreekse EPUB-extractie** (geen OCR nodig) via JSZip: `Structured (Markdown)` en `Raw Plain Text`.
  - **Handmatige import** van schermafbeeldingen (`PNG`, `JPG`, `WEBP`) en `ZIP`-archieven.
- **Schadedetector + optionele BYOK Vision-herlezing**
  - Markeert automatisch OCR-pagina's met een lage betrouwbaarheid, onleesbare of te korte tekst.
  - Leest optioneel **alleen gemarkeerde pagina's** opnieuw via je eigen Vision-model (standaard uit): lokale **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** of een willekeurige OpenAI-compatibele gateway in hybride modus (afbeelding + OCR-concept).
- **Exporteren met één klik**
  - Kopieert schone tekst naar het klembord (klaar voor ChatGPT / Claude / NotebookLM) met schattingen van het aantal woorden, tekens en tokens.
  - `.TXT` en `.MD` (Markdown) met samenvoeging van afgebroken woorden en verwijdering van Kindle-kop- en voetteksten.
  - **Searchable `.PDF`** met een onzichtbare Unicode-tekstlaag (`Liberation Sans` TTF, onderverzameld via `pdf-lib` + `@pdf-lib/fontkit`, met ondersteuning voor Latijnse, Cyrillische en Baltische diacritische tekens) in het formaat Original, A4 of US Letter.
  - `.ZIP`-bundel met alle pagina-afbeeldingen en OCR-tekstbestanden.
- **18 interfacetalen (offline)**
  - De popup, OCR Studio en vastleggings-HUD zijn vertaald in 18 talen: Engels, Russisch, Lets, Duits, Frans, Spaans, Italiaans, Portugees, Nederlands, Pools, Tsjechisch, Oekraïens, Zweeds, Deens, Noors, Fins, Turks en Japans.
  - Stemt automatisch overeen met `navigator.languages` bij de eerste keer opstarten en biedt een handmatige kiezer in zowel de popup als de kop van OCR Studio (opgeslagen in `chrome.storage.local`).

## Privacy en machtigingen

- **Geen telemetrie, standaard geen externe servers.** Alles blijft in de IndexedDB van je browser.
- Externe netwerkverzoeken vinden **alleen** plaats wanneer je expliciet een van de volgende handelingen verricht:
  1. Een van de 16 niet-meegeleverde OCR-talen selecteert (downloadt `.traineddata.gz` eenmaal en slaat het lokaal in de cache op).
  2. De optionele BYOK Vision AI-herlezing inschakelt (stuurt alleen de afbeelding van de gemarkeerde pagina naar het door jou ingestelde endpoint — of blijft volledig lokaal met Ollama).
- `host_permissions` dekken de 20 `read.amazon.*`-domeinen voor het vastleggen in Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) worden alleen gevraagd als je de universele weblezermodus of een eigen Vision API-endpoint gebruikt.

## Installatie (Chrome / Edge / Brave / Arc)

### Installeren via de Chrome Web Store

[![Beschikbaar in de Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Voor Chrome, Brave, Arc, Vivaldi en andere Chromium-browsers. Updates worden automatisch geïnstalleerd.

### Installeren via Microsoft Edge Add-ons

[![Downloaden via Microsoft Edge](../site/assets/edge-badge/nl.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Gratis, OCR op het apparaat, 18 talen, zonder account.

### Optie 1: vooraf gebouwd ZIP-bestand (aanbevolen)

1. Download `pagemuncher-v<version>.zip` vanuit [Releases](../../../releases).
2. Pak het uit in een permanente map (verwijder deze map niet — Chrome laadt de extensie vanaf daar).
3. Open `chrome://extensions/`.
4. Schakel de **Ontwikkelaarsmodus (Developer mode)** in rechtsboven in.
5. Klik op **Uitgepakte extensie laden (Load unpacked)** en selecteer de uitgepakte map `pagemuncher/` (de map met `manifest.json`).
6. Maak **PageMuncher** vast aan je werkbalk.

### Optie 2: bouwen vanuit broncode

Vereist **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Laad `dist/extension/` in `chrome://extensions/` via **Uitgepakte extensie laden (Load unpacked)** of distribueer `dist/pagemuncher-v<version>.zip`.

## Snel starten

1. Open een boek in [Kindle Cloud Reader](https://read.amazon.com/) (eenkolomsindeling is het netst, maar dubbele pagina's worden automatisch gesplitst).
2. Klik op het pictogram **PageMuncher** → stel het maximale aantal pagina's in (`0` = volledig boek) → klik op **Vastleggen starten / hervatten**.
3. Klik nadat het vastleggen is voltooid op **OCR Studio openen en exporteren**.
4. Kies de OCR-taal of -talen (bijvoorbeeld `English`, `Русский` of `English + Русский`) → klik op **OCR starten**.
5. Kopieer de tekst of exporteer `.TXT`, `.MD`, **Searchable `.PDF`** of `.ZIP`.

## Projectstructuur

```text
pagemuncher/
├── assets/fonts/           # Meegeleverde LiberationSans-Regular.ttf (SIL OFL 1.1) voor Searchable PDF
├── docs/                   # Gelokaliseerde README-vertalingen (17 talen)
├── src/
│   ├── background/         # MV3-serviceworker (berichten, Studio-tabblad, badge)
│   ├── content/            # Kindle-DOM-selectors (dom.js), omslaan testen, vastleggen en HUD
│   ├── popup/              # Popupinterface van de extensie
│   ├── studio/             # Ingebouwde lokale OCR Studio en exportwerkbank
│   └── shared/             # IndexedDB, EPUB, tekstopschoning, Searchable PDF, Vision BYOK, i18n
│       └── locales/        # 18 meegeleverde JSON-vertaalbestanden voor de interface
├── test/                   # Native testsuite van Node (`node --test`)
├── build.mjs               # esbuild-bundler + verpakking van pictogrammen/vendor/vertalingen/lettertypen
├── pack.mjs                # Generator voor het distribueerbare ZIP-bestand
└── manifest.json           # Chrome Manifest V3
```

## Licentie

MIT — zie [LICENSE](../LICENSE) en [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

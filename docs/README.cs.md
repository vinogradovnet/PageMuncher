# PageMuncher

**Bezplatné, neomezené a lokální rozšíření pro Chrome (Manifest V3) jako alternativa k [TextMuncher](https://textmuncher.com/).**

**Jazyky:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · **Čeština** · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![K dispozici v Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Získat z Microsoft Edge](../site/assets/edge-badge/cs.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Historie změn](../CHANGELOG.md) · [Příspěvek k vývoji](../CONTRIBUTING.md) · [Licence třetích stran](../THIRD_PARTY_NOTICES.md) · [Licence (MIT)](../LICENSE)

PageMuncher automatizuje zachytávání stránek v Kindle Cloud Reader a dalších webových čtečkách, provádí paralelní OCR v prohlížeči pomocí Tesseract.js v6 (WASM), přímo extrahuje soubory EPUB a exportuje čisté **TXT**, **Markdown**, **Searchable PDF** nebo archivy **ZIP** — **bez limitu stránek, bez předplatného, bez účtů a bez telemetrie**.

> **Právní upozornění a férové použití**
> PageMuncher používejte pouze pro osobní studium, psaní poznámek, zpřístupnění obsahu a knihy, které legálně vlastníte nebo máte povolení je kopírovat. PageMuncher **neodstraňuje** DRM ani nestahuje chráněné soubory knih; automatizuje zachytávání obrazovky stránek, které již prohlížeč zobrazuje, a spouští lokální OCR ve vašem počítači.

## Právní upozornění a podmínky použití

PageMuncher je poskytován na základě [licence MIT](../LICENSE). Tato licence se vztahuje na zdrojový kód PageMuncher, nikoli na dokumenty zpracovávané softwarem. Přibalené komponenty třetích stran podléají svým vlastním licencím; viz [Oznámení třetích stran](../THIRD_PARTY_NOTICES.md).

Za získání potřebných práv k přístupu, zachytávání, rozmnožování, převodu a exportu každého zpracovávaného dokumentu odpovídáte sami. Vlastnictví výtisku nebo čtenářské předplatné samo o sobě neuděluje právo na reprodukci ani další šíření. Nepoužívejte PageMuncher k porušování autorských práv, platných zákonů nebo podmínek služby, k obcházení DRM či jiných mechanismů řízení přístupu, k vyhýbání se platebním nebo přihlašovacím omezením ani k šíření chráněného obsahu bez oprávnění. PageMuncher neposkytuje žádná práva ke zpracovávaným materiálům.

Úplné zásady jsou zveřejněny na webu projektu:

- [Zásady ochrany soukromí](https://pagemuncher.org/privacy/)
- [Podmínky použití](https://pagemuncher.org/terms/)

PageMuncher je nezávislý projekt. Není spojen se společnostmi Amazon, Google, OverDrive ani s jinými provozovateli webů a služeb a není jimi schválen či autorizován. Názvy produktů se používají pouze k popisu kompatibility. Výsledky OCR mohou obsahovat chyby; ověřujte důležitý text a uchovávejte originály. Úložiště prohlížeče není zálohou.

**SOFTWARE JE POSKYTOVÁN „TAK, JAK JE“, BEZ JAKÉKOLI ZÁRUKY, VÝSLOVNÉ NEBO PŘEDPOKLÁDANÉ, ZEJMÉNA VŠAK BEZ PŘEDPOKLÁDANÝCH ZÁRUK OBCHODOVATELNOSTI, VHODNOSTI PRO URČITÝ ÚČEL A NEPORUŠOVÁNÍ PRÁV. V MAXIMÁLNÍM ROZSAHU POVOLENÉM PRÁVEM AUTORI A DRŽITELÉ AUTORSKÝCH PRÁV NEODPOVÍDAJÍ ZA ŽÁDNÉ NÁROKY, ŠKODY, ZTRÁTU DAT ANI JINOU ODPOVĚDNOST VYPLÝVAJÍCÍ ZE SOFTWARU NEBO JEHO POUŽITÍ.**

## PageMuncher vs TextMuncher

| Funkce | TextMuncher | PageMuncher |
| --- | --- | --- |
| Limit stránek | 30 stránek zdarma; Pro $9.99/mo nebo $48/yr | **Neomezeně (navždy zdarma)** |
| Vyžadován účet / přihlášení | Ano (pro plný pracovní postup a Pro) | **Ne** |
| Lokální OCR engine | Tesseract.js (4 workers, 17 jazyků) | **Tesseract.js v6 (4–6 workers, 18 jazyků)** |
| Plně offline funguje | Vyžaduje webovou aplikaci (`textmuncher.com/extract`) | **Ano** (`eng` + `rus` jsou součástí offline balíčku; dalších 16 se ukládá do mezipaměti v IndexedDB) |
| Automatické zachytávání Kindle Cloud Reader | Ano | **Ano** (20 domén Amazon, 6 strategií otáčení stránek, rozdělení rozvrhů, LTR/RTL, obnovení) |
| Obecné webové čtečky | Ne | **Ano** (klávesnice nebo CSS selektor: Libby, Google Play Books, webová PDF) |
| Přímá extrakce EPUB | Ano (Structured / Raw) | **Ano** (Structured Markdown / Raw Plain Text) |
| Opětovné načtení poškozené stránky (Quality Mode) | Placený cloud (Claude Vision) | **Volitelný BYOK** (ve výchozím stavu vypnuto: lokální Ollama, Gemini, OpenRouter, OpenAI, vlastní endpoint) |
| Formáty exportu | Kopírování, `.TXT`, Searchable `.PDF` | **Kopírování (+ počet tokenů), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Jazyky rozhraní | Angličtina | **18 jazyků rozhraní** (automatická detekce + ruční přepnutí) |
| Licence | Proprietární | **MIT** |

## Funkce

- **Neomezené automatické zachytávání Kindle Cloud Reader (`read.amazon.*`)**
  - Podpora všech 20 regionálních domén Amazon Kindle Cloud Reader.
  - Automatické zkoušení strategií otáčení stránek (události klávesnice, kliknutí ukazatelem, kliknutí na okraje), které vybere první strategii způsobující změnu pixelového podpisu.
  - Čeká na dekódování `<img>`, odstranuje duplicity stránek podle pixelového otisku FNV-1a, podporuje obnovení přes IndexedDB, automaticky rozděluje dvoustránkové rozvrhy ve středové mezeře, podporuje LTR a RTL (manga/japonština) a zachytává nativní textové vrstvy screen readeru, pokud jsou přítomny.
- **Univerzální režim webových čteček**
  - Zachytávání libovolné webové čtečky pomocí kláves (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) nebo vlastního CSS selektoru tlačítka „Další“.
- **Vestavěné lokální OCR Studio**
  - Ve výchozím stavu 4 paralelní workers Tesseract.js v6 WASM (nastavitelných až na 6).
  - Jazykové modely **English (`eng`)** a **Русский (`rus`)** jsou součástí rozšíření pro 100% offline OCR.
  - Dalších **16 jazyků** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) se stahuje na vyžádání a ukládá lokálně do mezipaměti v IndexedDB.
  - **Přímá extrakce EPUB** (bez potřeby OCR) přes JSZip: `Structured (Markdown)` a `Raw Plain Text`.
  - **Ruční import** snímků obrazovky (`PNG`, `JPG`, `WEBP`) a archivů `ZIP`.
- **Damage Detector + volitelné opětovné načtení pomocí Vision AI (BYOK)**
  - Automaticky označuje stránky s nízkou confidence, zkomoleným textem nebo příliš krátkým OCR.
  - Volitelně znovu načítá **pouze označené stránky** vaším modelem Vision (ve výchozím stavu vypnuto): lokální **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** nebo libovolná brána kompatibilní s OpenAI v Hybrid Mode (obrázek + koncept OCR).
- **Export jedním kliknutím**
  - Kopíruje vyčištěný text do schránky (připravené pro ChatGPT / Claude / NotebookLM) s odhadem počtu slov, znaků a tokenů.
  - `.TXT` a `.MD` (Markdown) se sloučením rozdělených slov a odstraněním záhlaví a zápatí Kindle.
  - **Searchable `.PDF`** s neviditelnou textovou vrstvou Unicode (podmnožina fontu `Liberation Sans` TTF přes `pdf-lib` + `@pdf-lib/fontkit`, s podporou latiny, cyrilice a baltských diakritik) ve formátu Original, A4 nebo US Letter.
  - Archiv `.ZIP` se všemi obrázky stránek a textovými soubory OCR.
- **18 jazyků rozhraní (offline)**
  - Popup, OCR Studio a zachytávací HUD jsou přeloženy do 18 jazyků: angličtiny, ruštiny, lotyštiny, němčiny, francouzštiny, španělštiny, italštiny, portugalštiny, nizozemštiny, polštiny, češtiny, ukrajinštiny, švédštiny, dánštiny, norštiny, finštiny, turečtiny a japonštiny.
  - Při prvním spuštění automaticky odpovídá `navigator.languages` a nabízí ruční výběr v záhlaví popupu i OCR Studio (uloženo v `chrome.storage.local`).

## Soukromí a oprávnění

- **Žádná telemetrie a ve výchozím stavu žádné externí servery.** Vše zůstává v IndexedDB vašeho prohlížeče.
- Externí síťové požadavky probíhají **pouze**, když výslovně:
  1. Vyberete jeden z 16 jazyků OCR, které nejsou součástí balíčku (soubor `.traineddata.gz` se stáhne jednou a uloží lokálně do mezipaměti).
  2. Zapnete volitelné opětovné načtení pomocí BYOK Vision AI (pošle pouze obrázek označené stránky na vámi nastavený endpoint — nebo zůstane zcela lokální s Ollama).
- `host_permissions` pokrývají 20 domén `read.amazon.*` pro zachytávání Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) se vyžadují pouze při použití Univerzálního režimu webových čteček nebo vlastního endpointu Vision API.

## Instalace (Chrome / Edge / Brave / Arc)

### Instalace z Chrome Web Store

[![K dispozici v Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Pro Chrome, Brave, Arc, Vivaldi a další prohlížeče Chromium. Aktualizace se instalují automaticky.

### Instalace z Microsoft Edge Add-ons

[![Získat z Microsoft Edge](../site/assets/edge-badge/cs.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Zdarma, OCR v zařízení, 18 jazyků, bez účtu.

### Možnost 1: Předpřipravený ZIP (doporučeno)

1. Stáhněte `pagemuncher-v<version>.zip` z [Releases](../../../releases).
2. Extrahujte jej do trvalé složky (tuto složku nemažte — Chrome načítá rozšíření z ní).
3. Otevřete `chrome://extensions/`.
4. Zapněte **Režim pro vývojáře (Developer mode)** vpravo nahoře.
5. Klikněte na **Načíst nerozbalené (Load unpacked)** a vyberte extrahovanou složku `pagemuncher/` (tu, která obsahuje `manifest.json`).
6. Připněte **PageMuncher** k panelu nástrojů.

### Možnost 2: Sestavení ze zdrojů

Vyžaduje **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Načtěte `dist/extension/` v `chrome://extensions/` přes **Load unpacked** nebo distribuujte `dist/pagemuncher-v<version>.zip`.

## Rychlý start

1. Otevřete knihu v [Kindle Cloud Reader](https://read.amazon.com/) (nejpřehlednější je jedno sloupcové rozložení, ale dvoustránkové rozvrhy se automaticky rozdělují).
2. Klikněte na ikonu **PageMuncher** → nastavte maximální počet stránek (`0` = celá kniha) → klikněte na **Spustit / obnovit zachytávání**.
3. Po dokončení zachytávání klikněte na **Otevřít OCR Studio a export**.
4. Vyberte jazyky OCR (např. `English`, `Русский` nebo `English + Русский`) → klikněte na **Spustit OCR**.
5. Zkopírujte text nebo exportujte `.TXT`, `.MD`, **Searchable `.PDF`** nebo `.ZIP`.

## Struktura projektu

```text
pagemuncher/
├── assets/fonts/           # Přiložený LiberationSans-Regular.ttf (SIL OFL 1.1) pro Searchable PDF
├── docs/                   # Lokalizované překlady README (17 jazyků)
├── src/
│   ├── background/         # MV3 service worker (zprávy, karta Studio, odznak)
│   ├── content/            # Selektory Kindle (dom.js), zkoušení otáčení, zachytávání a HUD
│   ├── popup/              # Rozhraní popupu rozšíření
│   ├── studio/             # Vestavěné lokální OCR Studio a export
│   └── shared/             # IndexedDB, EPUB, čištění textu, Searchable PDF, Vision BYOK, i18n

│       └── locales/        # 18 přiložených JSON souborů překladu rozhraní
├── test/                   # Sada nativních testů Node.js (`node --test`)
├── build.mjs               # esbuild bundler + balíčkovač ikon, vendoru, lokalizací a fontů
├── pack.mjs                # Generátor distribučních archivů ZIP
└── manifest.json           # Chrome Manifest V3
```

## Licence

MIT — viz [LICENSE](../LICENSE) a [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

# PageMuncher

**Darmowe, nielimitowane i lokalne rozszerzenie do Chrome (Manifest V3), będące alternatywą dla [TextMuncher](https://textmuncher.com/).**

**Języki:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · **Polski** · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Dostępne w Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Pobierz z Microsoft Edge](../site/assets/edge-badge/pl.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Historia zmian](../CHANGELOG.md) · [Współpraca](../CONTRIBUTING.md) · [Licencje stron trzecich](../THIRD_PARTY_NOTICES.md) · [Licencja (MIT)](../LICENSE)

PageMuncher automatyzuje przechwytywanie stron w Kindle Cloud Reader i innych czytnikach internetowych, wykonuje równoległe OCR w przeglądarce za pomocą Tesseract.js v6 (WASM), bezpośrednio wyodrębnia pliki EPUB i eksportuje oczyszczone **TXT**, **Markdown**, **Searchable PDF** lub archiwa **ZIP** — **bez limitu stron, bez subskrypcji, bez kont i bez telemetrii**.

> **Informacja prawna i dotycząca dozwolonego użytku**
> Używaj PageMuncher wyłącznie do osobistej nauki, robienia notatek, zapewniania dostępności i pracy z książkami, które legalnie posiadasz lub masz zezwolenie na ich kopiowanie. PageMuncher **nie** usuwa DRM ani nie pobiera chronionych plików książek; automatyzuje przechwytywanie stron już wyświetlonych w przeglądarce i wykonuje lokalne OCR na Twoim komputerze.

## Informacje prawne i warunki użytkowania

PageMuncher jest udostępniany na podstawie [licencji MIT](../LICENSE). Licencja ta dotyczy kodu źródłowego PageMuncher, a nie dokumentów przetwarzanych przez oprogramowanie. Dołączone komponenty osób trzecich pozostają objęte własnymi licencjami; zobacz [Licencje stron trzecich](../THIRD_PARTY_NOTICES.md).

Użytkownik odpowiada za posiadanie niezbędnych praw do dostępu, przechwytywania, powielania, konwertowania i eksportowania każdego przetwarzanego dokumentu. Posiadanie egzemplarza lub subskrypcja czytelnicza same w sobie nie przyznają prawa do reprodukcji ani redystrybucji. Nie używaj PageMuncher do naruszania praw autorskich, obowiązującego prawa lub warunków świadczenia usług, obchodzenia DRM lub innych mechanizmów kontroli dostępu, omijania płatnego dostępu lub ograniczeń logowania ani do rozpowszechniania treści chronionych bez upoważnienia. PageMuncher nie przyznaje praw do przetwarzanych materiałów.

Pełne zasady zostały opublikowane w serwisie projektu:

- [Polityka prywatności](https://pagemuncher.org/privacy/)
- [Warunki korzystania](https://pagemuncher.org/terms/)

PageMuncher jest niezależnym projektem. Nie jest powiązany z Amazon, Google, OverDrive ani innymi operatorami witryn i usług, nie jest przez nich zatwierdzony ani autoryzowany. Nazwy produktów służą wyłącznie do opisu zgodności. Wyniki OCR mogą zawierać błędy; sprawdzaj ważny tekst i zachowuj oryginały. Pamięć przeglądarki nie zastępuje kopii zapasowej.

**OPROGRAMOWANIE JEST DOSTARCZANE „TAK, JAK JEST”, BEZ JAKIEJKOLWIEK GWARANCJI, WYRAŹNEJ LUB DOROZUMIANEJ, W TYM MIĘDZY INNYMI DOROZUMIANYCH GWARANCJI HANDLOWOŚCI, PRZYDATNOŚCI DO OKREŚLONEGO CELU I NIENARUSZANIA PRAW. W MAKSYMALNYM ZAKRESIE DOZWOLONYM PRZEZ PRAWO AUTORZY I POSIADACZE PRAW AUTORSKICH NIE PONOSZĄ ODPOWIEDZIALNOŚCI ZA JAKIEKOLWIEK ROSZCZENIA, SZKODY, UTRATĘ DANYCH LUB INNĄ ODPOWIEDZIALNOŚĆ WYNIKAJĄCĄ Z OPROGRAMOWANIA LUB JEGO KORZYSTANIA.**

## PageMuncher kontra TextMuncher

| Funkcja | TextMuncher | PageMuncher |
| --- | --- | --- |
| Limit stron | 30 stron bezpłatnie; Pro $9.99/mies. lub $48/rok | **Bez limitu (bezpłatnie na zawsze)** |
| Wymagane konto / logowanie | Tak (dla pełnego procesu i Pro) | **Nie** |
| Lokalny silnik OCR | Tesseract.js (4 workery, 17 języków) | **Tesseract.js v6 (4–6 workerów, 18 języków)** |
| Działa całkowicie offline | Wymaga aplikacji internetowej (`textmuncher.com/extract`) | **Tak** (`eng` + `rus` wbudowane offline; kolejne 16 zapisywane w pamięci podręcznej w IndexedDB) |
| Automatyczne przechwytywanie Kindle Cloud Reader | Tak | **Tak** (20 domen Amazon, 6 strategii przewijania stron, dzielenie rozkłówek, LTR/RTL, wznawianie) |
| Ogólne czytniki internetowe | Nie | **Tak** (klawiatura lub selektor CSS: Libby, Google Play Books, pliki PDF w sieci) |
| Bezpośrednie wyodrębnianie EPUB | Tak (Structured / Raw) | **Tak** (Structured Markdown / Raw Plain Text) |
| Ponowne odczytanie uszkodzonych stron (Quality Mode) | Płatna chmura (Claude Vision) | **Opcjonalne BYOK** (domyślnie wyłączone: lokalny Ollama, Gemini, OpenRouter, OpenAI, własny endpoint) |
| Formaty eksportu | Kopiowanie, `.TXT`, Searchable `.PDF` | **Kopiowanie (+ liczba tokenów), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Języki interfejsu | Angielski | **18 języków interfejsu** (wykrywanie automatyczne + ręczne przełączanie) |
| Licencja | Własnościowa | **MIT** |

## Funkcje

- **Nielimitowane automatyczne przechwytywanie Kindle Cloud Reader (`read.amazon.*`)**
  - Obsługuje wszystkie 20 regionalnych domen Amazon Kindle Cloud Reader.
  - Automatycznie testuje strategie przewijania stron (zdarzenia klawiatury, kliknięcia wskaźnikiem, kliknięcia brzegu) i wybiera pierwszą strategię dającą zmianę sygnatury pikseli.
  - Czeka na dekodowanie `<img>`, usuwa duplikaty stron na podstawie odcisku palców pikseli FNV-1a, umożliwia wznawianie przez IndexedDB, automatycznie dzieli dwustronicowe rozkłówki w środku przy grzbiecie, obsługuje LTR i RTL (manga/japoński) i przechwytuje natywne warstwy tekstu czytnika ekranu, gdy są obecne.
- **Uniwersalny tryb czytników internetowych**
  - Przechwytuje dowolny czytnik internetowy za pomocą klawiszy (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) lub własnego selektora CSS przycisku „Dalej”.
- **Wbudowane lokalne studio OCR**
  - Domyślnie 4 równoległe workery Tesseract.js v6 WASM (konfigurowalne do 6).
  - Modele językowe **angielski (`eng`)** i **rosyjski (`rus`)** są wbudowane w rozszerzenie, aby zapewnić OCR w 100% offline.
  - Kolejne **16 języków** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) pobierane są na żądanie i zapisywane lokalnie w pamięci podręcznej w IndexedDB.
  - **Bezpośrednie wyodrębnianie EPUB** (bez potrzeby OCR) przez JSZip: `Structured (Markdown)` i `Raw Plain Text`.
  - **Ręczny import** zrzutów ekranu (`PNG`, `JPG`, `WEBP`) i archiwów `ZIP`.
- **Wykrywacz uszkodzeń + opcjonalne ponowne odczytanie Vision przez BYOK**
  - Automatycznie oznacza strony OCR o niskim poziomie pewności, niezrozumiałym lub zbyt krótkim tekście.
  - Opcjonalnie ponownie odczytuje **tylko oznaczone strony** za pomocą Twojego modelu Vision (domyślnie wyłączone): lokalnego **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** lub dowolnej bramy zgodnej z OpenAI w trybie hybrydowym (obraz + wstępny szkic OCR).
- **Eksport jednym kliknięciem**
  - Kopiuje oczyszczony tekst do schowka (gotowy do ChatGPT / Claude / NotebookLM) wraz z szacowaną liczbą słów, znaków i tokenów.
  - `.TXT` i `.MD` (Markdown) ze scalaniem rozdzielonych wyrazów oraz usuwaniem nagłówków i stopek Kindle.
  - **Searchable `.PDF`** z niewidoczną warstwą tekstu Unicode (podzbiór czcionki `Liberation Sans` TTF przez `pdf-lib` + `@pdf-lib/fontkit`, z obsługą znaków diakrytycznych alfabetu łacińskiego, cyrylicy i języków bałtyckich) w formacie Original, A4 lub US Letter.
  - Archiwum `.ZIP` zawierające wszystkie obrazy stron i pliki tekstowe OCR.
- **18 języków interfejsu (offline)**
  - Popup, OCR Studio i HUD przechwytywania są przetłumaczone na 18 języków: angielski, rosyjski, łotewski, niemiecki, francuski, hiszpański, włoski, portugalski, niderlandzki, polski, czeski, ukraiński, szwedzki, duński, norweski, fiński, turecki i japoński.
  - Automatycznie dopasowuje język do `navigator.languages` przy pierwszym uruchomieniu i udostępnia ręczny wybór zarówno w popupie, jak i nagłówku OCR Studio (zapisywany w `chrome.storage.local`).

## Prywatność i uprawnienia

- **Zero telemetrii, domyślnie żadnych zewnętrznych serwerów.** Wszystko pozostaje w IndexedDB Twojej przeglądarki.
- Zewnętrzne żądania sieciowe występują **wyłącznie**, gdy jawnie wykonasz jedną z następujących czynności:
  1. Wybierzesz jeden z 16 niewbudowanych języków OCR (pobiera `.traineddata.gz` jeden raz i zapisuje go lokalnie w pamięci podręcznej).
  2. Włączysz opcjonalne ponowne odczytanie Vision AI przez BYOK (wysyła tylko obraz oznaczonej strony do skonfigurowanego endpointu — albo pozostaje w 100% lokalne z Ollama).
- `host_permissions` obejmują 20 domen `read.amazon.*` do przechwytywania Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) są żądane tylko wtedy, gdy używasz uniwersalnego trybu czytników internetowych lub własnego endpointu Vision API.

## Instalacja (Chrome / Edge / Brave / Arc)

### Instalacja z Chrome Web Store

[![Dostępne w Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Dla Chrome, Brave, Arc, Vivaldi i innych przeglądarek Chromium. Aktualizacje instalują się automatycznie.

### Instalacja z Microsoft Edge Add-ons

[![Pobierz z Microsoft Edge](../site/assets/edge-badge/pl.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Bezpłatnie, OCR na urządzeniu, 18 języków, bez konta.

### Opcja 1: gotowe archiwum ZIP (zalecane)

1. Pobierz `pagemuncher-v<version>.zip` z sekcji [Releases](../../../releases).
2. Wypakuj archiwum do stałego folderu (nie usuwaj tego folderu — Chrome ładuje z niego rozszerzenie).
3. Otwórz `chrome://extensions/`.
4. Włącz **Tryb dewelopera (Developer mode)** w prawym górnym rogu.
5. Kliknij **Załaduj rozpakowane (Load unpacked)** i wybierz wypakowany folder `pagemuncher/` (ten zawierający `manifest.json`).
6. Przypnij **PageMuncher** do paska narzędzi.

### Opcja 2: kompilacja ze źródeł

Wymagane **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Załaduj `dist/extension/` w `chrome://extensions/` przez **Załaduj rozpakowane (Load unpacked)** lub rozpowszechnij `dist/pagemuncher-v<version>.zip`.

## Szybki start

1. Otwórz książkę w [Kindle Cloud Reader](https://read.amazon.com/) (układ jednokolumnowy jest najczystszy, choć dwustronicowe rozkłówki są automatycznie dzielone).
2. Kliknij ikonę **PageMuncher** → ustaw maksymalną liczbę stron (`0` = cała książka) → kliknij **Rozpocznij / wznów przechwytywanie**.
3. Po zakończeniu przechwytywania kliknij **Otwórz OCR Studio i eksportuj**.
4. Wybierz język lub języki OCR (np. `English`, `Русский` lub `English + Русский`) → kliknij **Uruchom OCR**.
5. Skopiuj tekst lub wyeksportuj `.TXT`, `.MD`, **Searchable `.PDF`** lub `.ZIP`.

## Struktura projektu

```text
pagemuncher/
├── assets/fonts/           # Wbudowany LiberationSans-Regular.ttf (SIL OFL 1.1) dla Searchable PDF
├── docs/                   # Zlokalizowane tłumaczenia README (17 języków)
├── src/
│   ├── background/         # Service worker MV3 (wiadomości, karta Studio, plakietka)
│   ├── content/            # Selektory DOM Kindle (dom.js), testowanie przewijania, przechwytywanie i HUD
│   ├── popup/              # Interfejs popup rozszerzenia
│   ├── studio/             # Wbudowane lokalne OCR Studio i stanowisko eksportu
│   └── shared/             # IndexedDB, EPUB, czyszczenie tekstu, Searchable PDF, Vision BYOK, i18n
│       └── locales/        # 18 wbudowanych plików JSON z tłumaczeniami interfejsu
├── test/                   # Natywny zestaw testów Node (`node --test`)
├── build.mjs               # Bundler esbuild + pakowanie ikon/vendora/tłumaczeń/czcionek
├── pack.mjs                # Generator dystrybucyjnego archiwum ZIP
└── manifest.json           # Chrome Manifest V3
```

## Licencja

MIT — zobacz [LICENSE](../LICENSE) i [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

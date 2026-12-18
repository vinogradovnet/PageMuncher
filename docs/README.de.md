# PageMuncher

**Kostenlose, unbegrenzte, lokale Chrome-Erweiterung (Manifest V3) als Alternative zu [TextMuncher](https://textmuncher.com/).**

**Sprachen:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · **Deutsch** · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Verfügbar im Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Jetzt bei Microsoft Edge holen](../site/assets/edge-badge/de.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Changelog](../CHANGELOG.md) · [Mitwirken](../CONTRIBUTING.md) · [Hinweise zu Drittanbietern](../THIRD_PARTY_NOTICES.md) · [Lizenz (MIT)](../LICENSE)

PageMuncher automatisiert die Seitenerfassung in Kindle Cloud Reader und anderen Web-Readern, führt parallele OCR im Browser mit Tesseract.js v6 (WASM) durch, extrahiert EPUB-Dateien direkt und exportiert saubere **TXT**, **Markdown**, **Searchable PDF** oder **ZIP**-Archive — **ohne Seitenlimits, Abos, Konten und ohne Telemetrie**.

> **Rechtlicher Hinweis und faire Nutzung**
> Verwende PageMuncher nur zum persönlichen Lernen, für Notizen, zur Barrierefreiheit und für Bücher, die du rechtmäßig besitzt oder kopieren darfst. PageMuncher entfernt **kein** DRM und lädt keine geschützten Buchdateien herunter; es automatisiert die Bildschirmaufnahme von Seiten, die bereits in deinem Browser gerendert sind, und führt OCR lokal auf deinem Rechner aus.

## Rechtliche Hinweise und Bedingungen

PageMuncher wird unter der [MIT-Lizenz](../LICENSE) bereitgestellt. Diese Lizenz gilt für den Quellcode von PageMuncher, nicht für die Dokumente, die mit der Software verarbeitet werden. Mitgelieferte Komponenten von Drittanbietern stehen weiterhin unter ihren jeweiligen Lizenzen; siehe [Hinweise zu Drittanbietern](../THIRD_PARTY_NOTICES.md).

Du bist dafür verantwortlich, die erforderlichen Rechte zum Zugriff auf sowie zum Erfassen, Vervielfältigen, Konvertieren und Exportieren jedes Dokuments zu besitzen, das du verarbeitest. Der Besitz eines Exemplars oder ein Leseabonnement begründet für sich allein noch kein Recht zur Vervielfältigung oder Weiterverbreitung. Verwende PageMuncher nicht, um Urheberrechte zu verletzen, geltendes Recht oder Nutzungsbedingungen eines Dienstes zu verletzen, DRM oder andere Zugriffskontrollen zu umgehen, Bezahlschranken oder Anmeldebeschränkungen zu umgehen oder geschützte Inhalte ohne Genehmigung weiterzuverbreiten. PageMuncher gewährt keine Rechte an den von dir verarbeiteten Materialien.

Die vollständigen Richtlinien sind auf der Projektwebsite veröffentlicht:

- [Datenschutzerklärung](https://pagemuncher.org/privacy/)
- [Nutzungsbedingungen](https://pagemuncher.org/terms/)

PageMuncher ist unabhängig und steht in keiner Verbindung zu Amazon, Google, OverDrive oder anderen Betreibern von Websites oder Diensten und wird von diesen weder unterstützt noch autorisiert. Produktnamen werden nur zur Beschreibung der Kompatibilität verwendet. OCR-Ergebnisse können Fehler enthalten; überprüfe wichtige Texte und bewahre deine Originale auf. Der Browserspeicher ist kein Backup.

**DIE SOFTWARE WIRD „WIE BESEHEN“ BEREITGESTELLT, OHNE JEGLICHE AUSDRÜCKLICHE ODER STILLSCHWEIGENDE GARANTIE, EINSCHLIESSLICH, ABER NICHT BESCHRÄNKT AUF DIE STILLSCHWEIGENDEN GARANTIEN DER MARKTGÄNGIGKEIT, EIGNUNG FÜR EINEN BESTIMMTEN ZWECK UND NICHTVERLETZUNG. IM MAXIMAL GESETZLICH ZULÄSSIGEN UMFANG HAFTEN DIE AUTOREN UND URHEBERRECHTSINHABER NICHT FÜR ANSPRÜCHE, SCHÄDEN, DATENVERLUSTE ODER SONSTIGE HAFTUNG, DIE AUS DER SOFTWARE ODER IHRER NUTZUNG ENTSTEHEN.**

## PageMuncher vs. TextMuncher

| Funktion | TextMuncher | PageMuncher |
| --- | --- | --- |
| Seitenlimit | 30 Seiten kostenlos; Pro $9.99/mo oder $48/yr | **Unbegrenzt (für immer kostenlos)** |
| Konto / Anmeldung erforderlich | Ja (für vollständigen Workflow und Pro) | **Nein** |
| Lokale OCR-Engine | Tesseract.js (4 workers, 17 languages) | **Tesseract.js v6 (4–6 workers, 18 languages)** |
| Vollständig offline nutzbar | Web-App erforderlich (`textmuncher.com/extract`) | **Ja** (`eng` + `rus` offline gebündelt; 16 weitere in IndexedDB zwischengespeichert) |
| Automatische Kindle Cloud Reader-Aufnahme | Ja | **Ja** (20 Amazon domains, 6 page-turn strategies, Doppelseitenaufteilung, LTR/RTL, Fortsetzen) |
| Allgemeine Web-Reader | Nein | **Ja** (Tastatur oder CSS selector: Libby, Google Play Books, Web-PDFs) |
| Direkte EPUB-Extraktion | Ja (Structured / Raw) | **Ja** (Structured Markdown / Raw Plain Text) |
| Erneutes Lesen beschädigter Seiten (Quality Mode) | Kostenpflichtige Cloud (Claude Vision) | **Optional BYOK** (standardmäßig aus: lokales Ollama, Gemini, OpenRouter, OpenAI, eigener endpoint) |
| Exportformate | Kopieren, `.TXT`, Searchable `.PDF` | **Kopieren (+ token count), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Sprachen der Benutzeroberfläche | English | **18 UI languages** (automatisch erkannt + manuell umschaltbar) |
| Lizenz | Proprietary | **MIT** |

## Funktionen

- **Unbegrenzte automatische Kindle Cloud Reader-Aufnahme (`read.amazon.*`)**
  - Unterstützt alle 20 regionalen Amazon-Kindle-Cloud-Reader-Domains.
  - Prüft mehrere Strategien zum Umblättern (Tastaturereignisse, Klicks mit dem Zeiger, Klicks am Rand) und wählt die erste Strategie, die eine Änderung der Pixelsignatur bewirkt.
  - Wartet auf die Dekodierung von `<img>`, dedupliziert Seiten anhand des FNV-1a-Pixel-Fingerprints, unterstützt Fortsetzen über IndexedDB, teilt 2-seitige Doppelseiten automatisch am Mittelsteg, unterstützt LTR und RTL (Manga/Japanisch) und erfasst vorhandene native Textlayer des Screenreaders.
- **Universeller Web-Reader-Modus**
  - Erfasst jeden Web-Reader mit Tastaturtasten (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) oder einem eigenen CSS selector für die Schaltfläche „Next“.
- **Integriertes lokales OCR Studio**
  - Standardmäßig 4 parallele Tesseract.js v6 WASM workers (bis zu 6 konfigurierbar).
  - Die Sprachmodelle **English (`eng`)** und **Русский (`rus`)** sind für 100 % offline OCR in der Erweiterung gebündelt.
  - **16 weitere Sprachen** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) werden bei Bedarf heruntergeladen und lokal in IndexedDB zwischengespeichert.
  - **Direkte EPUB-Extraktion** (keine OCR nötig) über JSZip: `Structured (Markdown)` und `Raw Plain Text`.
  - **Manueller Import** von Screenshots (`PNG`, `JPG`, `WEBP`) und `ZIP`-Archiven.
- **Schadenserkennung + optionales erneutes Lesen mit Vision BYOK**
  - Markiert automatisch OCR-Seiten mit geringer Konfidenz, verstümmeltem oder zu kurzem Text.
  - Liest optional **nur markierte Seiten** mit deinem eigenen Vision-Modell erneut (standardmäßig aus): lokales **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** oder ein beliebiges OpenAI-kompatibles Gateway im Hybrid Mode (Bild + OCR-Entwurf).
- **Export mit einem Klick**
  - Kopiert bereinigten Text in die Zwischenablage (bereit für ChatGPT / Claude / NotebookLM) mit Schätzungen zu Wörtern, Zeichen und Tokens.
  - `.TXT` und `.MD` (Markdown) mit Entfernung von Silbentrennungen und Bereinigung von Kindle-Kopf- und Fußzeilen.
  - **Searchable `.PDF`** mit unsichtbarer Unicode-Textebene (`Liberation Sans` TTF, über `pdf-lib` + `@pdf-lib/fontkit` eingebettet, mit Unterstützung für lateinische, kyrillische und baltische Diakritika) in Original-, A4- oder US-Letter-Format.
  - `.ZIP`-Paket mit allen Seitenbildern und OCR-Textdateien.
- **18 Sprachen der Benutzeroberfläche (offline)**
  - Popup, OCR Studio und Erfassungs-HUD sind in 18 Sprachen übersetzt: Englisch, Russisch, Lettisch, Deutsch, Französisch, Spanisch, Italienisch, Portugiesisch, Niederländisch, Polnisch, Tschechisch, Ukrainisch, Schwedisch, Dänisch, Norwegisch, Finnisch, Türkisch und Japanisch.
  - Passt sich beim ersten Start automatisch an `navigator.languages` an und bietet eine manuelle Sprachauswahl sowohl im Popup als auch in der Kopfzeile des OCR Studio (gespeichert in `chrome.storage.local`).

## Datenschutz und Berechtigungen

- **Keine Telemetrie, standardmäßig keine externen Server.** Alles bleibt in der IndexedDB deines Browsers.
- Externe Netzwerkanfragen erfolgen **nur**, wenn du ausdrücklich:
  1. Eine der 16 nicht gebündelten OCR-Sprachen auswählst (lädt die Tesseract-`.traineddata.gz` einmal herunter und speichert sie lokal zwischen).
  2. Das optionale erneute Lesen mit BYOK Vision AI aktivierst (sendet nur das Bild der markierten Seite an den von dir konfigurierten endpoint — oder bleibt mit Ollama zu 100 % lokal).
- `host_permissions` decken die 20 `read.amazon.*`-Domains für die Kindle Cloud Reader-Aufnahme ab.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) werden nur angefordert, wenn du den universellen Web-Reader-Modus oder einen eigenen Vision-API-endpoint verwendest.

## Installation (Chrome / Edge / Brave / Arc)

### Installation aus dem Chrome Web Store

[![Verfügbar im Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Für Chrome, Brave, Arc, Vivaldi und andere Chromium-Browser. Updates werden automatisch installiert.

### Installation über Microsoft Edge Add-ons

[![Jetzt bei Microsoft Edge holen](../site/assets/edge-badge/de.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Kostenlos, OCR auf dem Gerät, 18 Sprachen, ohne Konto.

### Option 1: Fertiges ZIP (empfohlen)

1. Lade `pagemuncher-v<version>.zip` von [Releases](../../../releases) herunter.
2. Entpacke es in einen dauerhaften Ordner (lösche diesen Ordner nicht — Chrome lädt die Erweiterung von dort).
3. Öffne `chrome://extensions/`.
4. Aktiviere **Developer mode** (oben rechts).
5. Klicke auf **Load unpacked** und wähle den entpackten Ordner `pagemuncher/` (den mit `manifest.json`).
6. Hefte **PageMuncher** an deine Symbolleiste.

### Option 2: Aus dem Quellcode bauen

Erfordert **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Lade `dist/extension/` über **Load unpacked** in `chrome://extensions/` oder verteile `dist/pagemuncher-v<version>.zip`.

## Schnellstart

1. Öffne ein Buch im [Kindle Cloud Reader](https://read.amazon.com/) (einspaltiges Layout ist am übersichtlichsten, 2-seitige Doppelseiten werden jedoch automatisch geteilt).
2. Klicke auf das **PageMuncher**-Symbol → lege die maximale Seitenzahl fest (`0` = ganzes Buch) → klicke auf **Start / Resume Capture**.
3. Klicke nach Abschluss der Aufnahme auf **Open OCR Studio & Export**.
4. Wähle die OCR-Sprache(n) (z. B. `English`, `Русский` oder `English + Русский`) → klicke auf **Run OCR**.
5. Kopiere den Text oder exportiere `.TXT`, `.MD`, **Searchable `.PDF`** oder `.ZIP`.

## Projektstruktur

```text
pagemuncher/
├── assets/fonts/           # Gebündelte LiberationSans-Regular.ttf (SIL OFL 1.1) für Searchable PDF
├── docs/                   # Lokalisierte README-Übersetzungen (17 Sprachen)
├── src/
│   ├── background/         # MV3 service worker (Messaging, Studio-Tab, Badge)
│   ├── content/            # Kindle-DOM-Selektoren (dom.js), Umblätterprüfung, Aufnahme & HUD
│   ├── popup/              # Benutzeroberfläche des Erweiterungs-Popups
│   ├── studio/             # Integriertes lokales OCR Studio & Export-Werkbank
│   └── shared/             # IndexedDB, EPUB, Textbereinigung, Searchable PDF, Vision BYOK, i18n
│
│       └── locales/        # 18 gebündelte UI-Übersetzungsdateien im JSON-Format
├── test/                   # Native Node-Testsuite (`node --test`)
├── build.mjs               # esbuild-Bundler + Icon-/Vendor-/Locale-/Font-Paketierer
├── pack.mjs                # Generator für vertriebsfähige ZIP-Archive
└── manifest.json           # Chrome Manifest V3
```

## Lizenz

MIT — siehe [LICENSE](../LICENSE) und [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

# PageMuncher

**Estensione per Chrome (Manifest V3) gratuita, illimitata e locale, alternativa a [TextMuncher](https://textmuncher.com/).**

**Lingue:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · **Italiano** · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Disponibile nel Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Ottieni da Microsoft Edge](../site/assets/edge-badge/it.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Changelog](../CHANGELOG.md) · [Contributing](../CONTRIBUTING.md) · [Third-Party Notices](../THIRD_PARTY_NOTICES.md) · [Licenza (MIT)](../LICENSE)

PageMuncher automatizza l'acquisizione delle pagine in Kindle Cloud Reader e in altri lettori web, esegue l'OCR parallelo nel browser con Tesseract.js v6 (WASM), estrae direttamente i file EPUB ed esporta **TXT**, **Markdown**, **Searchable PDF** o archivi **ZIP** puliti — **senza limiti di pagine, senza abbonamenti, senza account e senza alcuna telemetria**.

> **Avviso legale e sull'uso lecito**
> Utilizzare PageMuncher solo per studio personale, appunti, accessibilità e libri che si possiedono legalmente o che si è autorizzati a copiare. PageMuncher **non** rimuove DRM né scarica file di libri protetti: automatizza l'acquisizione delle pagine già visualizzate nel browser ed esegue l'OCR in locale sul proprio computer.

## Note legali e condizioni

PageMuncher è fornito secondo la [licenza MIT](../LICENSE). Tale licenza si applica al codice sorgente di PageMuncher, non ai documenti elaborati dal software. I componenti di terze parti inclusi restano soggetti alle rispettive licenze; consultare [Third-Party Notices](../THIRD_PARTY_NOTICES.md).

L'utente è responsabile del possesso dei diritti necessari per accedere, acquisire, riprodurre, convertire ed esportare qualsiasi documento elaborato. Il possesso di una copia o un abbonamento di lettura non conferisce di per sé diritti di riproduzione o redistribuzione. Non utilizzare PageMuncher per violare il copyright, la legge applicabile o le condizioni di un servizio, aggirare DRM o altri controlli di accesso, eludere restrizioni di pagamento o di accesso, oppure redistribuire contenuti protetti senza autorizzazione. PageMuncher non concede diritti sui materiali elaborati.

Le politiche complete sono pubblicate sul sito del progetto:

- [Informativa sulla privacy](https://pagemuncher.org/privacy/)
- [Condizioni di utilizzo](https://pagemuncher.org/terms/)

PageMuncher è indipendente e non è affiliato, approvato o autorizzato da Amazon, Google, OverDrive o altri operatori di siti web e servizi. I nomi dei prodotti sono utilizzati solo per descrivere la compatibilità. I risultati OCR possono contenere errori: verificare i testi importanti e conservare gli originali. L'archiviazione del browser non è un backup.

**IL SOFTWARE VIENE FORNITO «COSÌ COM'È», SENZA ALCUNA GARANZIA, ESPRESSA O IMPLICITA, INCLUSE, A TITOLO ESEMPLIFICATIVO, LE GARANZIE IMPLICITE DI COMMERCIABILITÀ, IDONEITÀ A UNO SCOPO PARTICOLARE E NON VIOLAZIONE. NELLA MASSIMA MISURA CONSENTITA DALLA LEGGE, GLI AUTORI E I TITOLARI DEL COPYRIGHT NON SONO RESPONSABILI PER RECLAMI, DANNI, PERDITE DI DATI O ALTRE RESPONSABILITÀ DERIVANTI DAL SOFTWARE O DAL SUO UTILIZZO.**

## PageMuncher contro TextMuncher

| Funzionalità | TextMuncher | PageMuncher |
| --- | --- | --- |
| Limite di pagine | 30 pagine gratis; Pro $9.99/mese o $48/anno | **Illimitato (gratis per sempre)** |
| Account / accesso richiesto | Sì (per il flusso completo e Pro) | **No** |
| Motore OCR locale | Tesseract.js (4 worker, 17 lingue) | **Tesseract.js v6 (4–6 worker, 18 lingue)** |
| Funziona completamente offline | Richiede l'app web (`textmuncher.com/extract`) | **Sì** (`eng` + `rus` inclusi offline; altri 16 memorizzati nella cache in IndexedDB) |
| Acquisizione automatica di Kindle Cloud Reader | Sì | **Sì** (20 domini Amazon, 6 strategie di voltamento pagina, divisione dei fascicoli, LTR/RTL, ripresa) |
| Lettori web generici | No | **Sì** (tastiera o selettore CSS: Libby, Google Play Books, PDF web) |
| Estrazione diretta EPUB | Sì (Structured / Raw) | **Sì** (Structured Markdown / Raw Plain Text) |
| Rilettura delle pagine danneggiate (Quality Mode) | Cloud a pagamento (Claude Vision) | **BYOK opzionale** (disattivato per impostazione predefinita: Ollama locale, Gemini, OpenRouter, OpenAI, endpoint personalizzato) |
| Formati di esportazione | Copia, `.TXT`, Searchable `.PDF` | **Copia (+ conteggio token), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Lingue dell'interfaccia | Inglese | **18 lingue dell'interfaccia** (rilevamento automatico + selezione manuale) |
| Licenza | Proprietaria | **MIT** |

## Funzionalità

- **Acquisizione automatica illimitata di Kindle Cloud Reader (`read.amazon.*`)**
  - Supporta tutti i 20 domini regionali di Amazon Kindle Cloud Reader.
  - Verifica automatica della strategia di voltamento pagina (eventi della tastiera, clic del puntatore, clic sui bordi) che seleziona la prima strategia che produce una modifica della firma dei pixel.
  - Attende la decodifica di `<img>`, deduplica le pagine tramite l'impronta dei pixel FNV-1a, supporta la ripresa tramite IndexedDB, divide automaticmente i fascicoli di 2 pagine in corrispondenza della rilegatura centrale, supporta LTR e RTL (manga/giapponese) e acquisisce i livelli di testo nativi per screen reader quando presenti.
- **Modalità universale per lettori web**
  - Acquisisce qualsiasi lettore web utilizzando i tasti (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) o un selettore CSS personalizzato per il pulsante "Avanti".
- **Studio OCR locale integrato**
  - 4 worker Tesseract.js v6 WASM paralleli per impostazione predefinita (configurabili fino a 6).
  - I modelli linguistici **inglese (`eng`)** e **russo (`rus`)** sono inclusi nell'estensione per l'OCR completamente offline.
  - Altre **16 lingue** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) vengono scaricate su richiesta e memorizzate localmente nella cache in IndexedDB.
  - **Estrazione diretta EPUB** (senza OCR) tramite JSZip: `Structured (Markdown)` e `Raw Plain Text`.
  - **Importazione manuale** di screenshot (`PNG`, `JPG`, `WEBP`) e archivi `ZIP`.
- **Rilevatore di danni + rilettura Vision opzionale con BYOK**
  - Segnala automaticamente le pagine OCR con bassa affidabilità, testo illeggibile o troppo breve.
  - Facoltativamente rilegge **solo le pagine segnalate** tramite il proprio modello Vision (disattivato per impostazione predefinita): **Ollama** locale (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** o qualsiasi gateway compatibile con OpenAI in modalità ibrida (immagine + bozza OCR).
- **Esportazione con un clic**
  - Copia il testo pulito negli appunti (pronto per ChatGPT / Claude / NotebookLM) con stime di parole, caratteri e token.
  - `.TXT` e `.MD` (Markdown) con deiphenazione e rimozione di intestazioni/piè di pagina di Kindle.
  - **Searchable `.PDF`** con livello di testo Unicode invisibile (font `Liberation Sans` TTF, sottoinsieme tramite `pdf-lib` + `@pdf-lib/fontkit`, con supporto per latino, cirillico e diacritici baltici) in formato Original, A4 o US Letter.
  - Archivio `.ZIP` contenente tutte le immagini delle pagine e i file di testo OCR.
- **18 lingue dell'interfaccia (offline)**
  - Popup, OCR Studio e HUD di acquisizione sono tradotti in 18 lingue: inglese, russo, lettone, tedesco, francese, spagnolo, italiano, portoghese, olandese, polacco, ceco, ucraino, svedese, danese, norvegese, finlandese, turco e giapponese.
  - Corrisponde automaticamente a `navigator.languages` al primo avvio e offre un selettore manuale sia nel popup sia nell'intestazione di OCR Studio (salvato in `chrome.storage.local`).

## Privacy e autorizzazioni

- **Nessuna telemetria, nessun server esterno per impostazione predefinita.** Tutto rimane nell'IndexedDB del browser.
- Le richieste di rete esterne avvengono **solo** quando si eseguono esplicitamente le seguenti azioni:
  1. Selezionare una delle 16 lingue OCR non incluse (scarica `.traineddata.gz` una sola volta e lo memorizza localmente nella cache).
  2. Attivare la rilettura Vision AI BYOK opzionale (invia solo l'immagine della pagina segnalata all'endpoint configurato — oppure rimane interamente locale con Ollama).
- `host_permissions` coprono i 20 domini `read.amazon.*` per l'acquisizione di Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) vengono richieste solo se si utilizza la modalità universale per lettori web o un endpoint Vision API personalizzato.

## Installazione (Chrome / Edge / Brave / Arc)

### Installa dal Chrome Web Store

[![Disponibile nel Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Per Chrome, Brave, Arc, Vivaldi e gli altri browser Chromium. Gli aggiornamenti si installano automaticamente.

### Installazione da Microsoft Edge Add-ons

[![Ottieni da Microsoft Edge](../site/assets/edge-badge/it.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Gratuito, OCR sul dispositivo, 18 lingue, senza account.

### Opzione 1: ZIP precompilato (consigliata)

1. Scaricare `pagemuncher-v<version>.zip` da [Releases](../../../releases).
2. Estrarlo in una cartella permanente (non eliminare questa cartella — Chrome carica l'estensione da lì).
3. Aprire `chrome://extensions/`.
4. Attivare la **Modalità sviluppatore (Developer mode)** in alto a destra.
5. Fare clic su **Carica estensione non pacchettizzata (Load unpacked)** e selezionare la cartella `pagemuncher/` estratta (quella contenente `manifest.json`).
6. Fissare **PageMuncher** sulla barra degli strumenti.

### Opzione 2: compilazione dal codice sorgente

Richiede **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Caricare `dist/extension/` in `chrome://extensions/` tramite **Carica estensione non pacchettizzata (Load unpacked)** oppure distribuire `dist/pagemuncher-v<version>.zip`.

## Avvio rapido

1. Aprire un libro in [Kindle Cloud Reader](https://read.amazon.com/) (la disposizione a colonna singola è la più pulita, ma i fascicoli di 2 pagine vengono divisi automaticamente).
2. Fare clic sull'icona **PageMuncher** → impostare il numero massimo di pagine (`0` = libro intero) → fare clic su **Avvia / riprendi acquisizione**.
3. Al termine dell'acquisizione, fare clic su **Apri OCR Studio ed esporta**.
4. Scegliere la lingua o le lingue OCR (ad esempio `English`, `Русский` o `English + Русский`) → fare clic su **Avvia OCR**.
5. Copiare il testo o esportare `.TXT`, `.MD`, **Searchable `.PDF`** o `.ZIP`.

## Struttura del progetto

```text
pagemuncher/
├── assets/fonts/           # LiberationSans-Regular.ttf incluso (SIL OFL 1.1) per Searchable PDF
├── docs/                   # Traduzioni localizzate del README (17 lingue)
├── src/
│   ├── background/         # Service worker MV3 (messaggi, scheda Studio, badge)
│   ├── content/            # Selettori DOM di Kindle (dom.js), verifica voltamento pagina, acquisizione e HUD
│   ├── popup/              # Interfaccia popup dell'estensione
│   ├── studio/             # Studio OCR locale integrato ed esportazione
│   └── shared/             # IndexedDB, EPUB, pulizia del testo, Searchable PDF, Vision BYOK, i18n
│       └── locales/        # 18 file JSON di traduzione dell'interfaccia inclusi
├── test/                   # Suite di test nativa di Node (`node --test`)
├── build.mjs               # Bundler esbuild + pacchettizzazione di icone/vendor/localizzazioni/font
├── pack.mjs                # Generatore dell'archivio ZIP distribuibile
└── manifest.json           # Chrome Manifest V3
```

## Licenza

MIT — consultare [LICENSE](../LICENSE) e [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

# PageMuncher

**Extension Chrome gratuite, illimitée et locale (Manifest V3), alternative à [TextMuncher](https://textmuncher.com/).**

**Langues :** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · **Français** · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Disponible sur le Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Obtenir depuis Microsoft Edge](../site/assets/edge-badge/fr.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Journal des modifications](../CHANGELOG.md) · [Contribuer](../CONTRIBUTING.md) · [Avis relatifs aux tiers](../THIRD_PARTY_NOTICES.md) · [Licence (MIT)](../LICENSE)

PageMuncher automatise la capture des pages dans Kindle Cloud Reader et autres lecteurs web, exécute l’OCR en parallèle dans le navigateur avec Tesseract.js v6 (WASM), extrait directement les fichiers EPUB et exporte du **TXT**, du **Markdown**, des **Searchable PDF** ou des archives **ZIP** propres — **sans limite de pages, sans abonnements, sans comptes et sans télémétrie**.

> **Mention juridique et utilisation équitable**
> Utilise PageMuncher uniquement pour l’étude personnelle, la prise de notes, l’accessibilité et les livres que tu possèdes légalement ou que tu es autorisé à copier. PageMuncher **ne** supprime pas le DRM et ne télécharge pas de fichiers de livres protégés ; il automatise la capture des pages déjà affichées dans ton navigateur et effectue l’OCR localement sur ta machine.

## Mentions juridiques et conditions

PageMuncher est fourni sous la [licence MIT](../LICENSE). Cette licence s’applique au code source de PageMuncher, et non aux documents traités par le logiciel. Les composants tiers inclus restent soumis à leurs licences respectives ; voir [Avis relatifs aux tiers](../THIRD_PARTY_NOTICES.md).

Tu es responsable de l’obtention des droits nécessaires pour accéder à tout document que tu traites, le capturer, le reproduire, le convertir et l’exporter. La possession d’un exemplaire ou un abonnement de lecture ne confère pas, à elle seule, de droit de reproduction ou de redistribution. N’utilise pas PageMuncher pour enfreindre le droit d’auteur, la loi applicable ou les conditions d’un service, contourner un DRM ou d’autres contrôles d’accès, éluder des restrictions de paiement ou de connexion, ou redistribuer des contenus protégés sans autorisation. PageMuncher n’accorde aucun droit sur les documents que tu traites.

Les politiques complètes sont publiées sur le site du projet :

- [Politique de confidentialité](https://pagemuncher.org/privacy/)
- [Conditions d’utilisation](https://pagemuncher.org/terms/)

PageMuncher est indépendant et n’est affilié à Amazon, Google, OverDrive ou à d’autres opérateurs de sites web ou de services, ni approuvé ou autorisé par eux. Les noms de produits sont utilisés uniquement pour décrire la compatibilité. Les résultats de l’OCR peuvent contenir des erreurs ; vérifie les textes importants et conserve tes originaux. Le stockage du navigateur ne constitue pas une sauvegarde.

**LE LOGICIEL EST FOURNI « EN L’ÉTAT », SANS AUCUNE GARANTIE EXPRESSE OU IMPLICITE, Y COMPRIS, MAIS SANS S’Y LIMITER, LES GARANTIES IMPLICITES DE QUALITÉ MARCHANDE, D’ADÉQUATION À UN USAGE PARTICULIER ET D’ABSENCE DE CONTREFAÇON. DANS LA MESURE MAXIMALE AUTORISÉE PAR LA LOI, LES AUTEURS ET LES DÉTENTEURS DU DROIT D’AUTEUR NE SONT PAS RESPONSABLES DE RÉCLAMATION, DOMMAGE, PERTE DE DONNÉES OU AUTRE RESPONSABILITÉ DÉCOULANT DU LOGICIEL OU DE SON UTILISATION.**

## PageMuncher contre TextMuncher

| Fonctionnalité | TextMuncher | PageMuncher |
| --- | --- | --- |
| Limite de pages | 30 pages gratuites ; Pro $9.99/mo ou $48/yr | **Illimité (gratuit pour toujours)** |
| Compte / connexion requis | Oui (pour le flux complet et Pro) | **Non** |
| Moteur OCR local | Tesseract.js (4 workers, 17 languages) | **Tesseract.js v6 (4–6 workers, 18 languages)** |
| Fonctionnement entièrement hors ligne | Application web requise (`textmuncher.com/extract`) | **Oui** (`eng` + `rus` inclus hors ligne ; 16 autres en cache dans IndexedDB) |
| Capture automatique dans Kindle Cloud Reader | Oui | **Oui** (20 Amazon domains, 6 page-turn strategies, découpe des doubles pages, LTR/RTL, reprise) |
| Lecteurs web génériques | Non | **Oui** (clavier ou CSS selector : Libby, Google Play Books, PDF web) |
| Extraction EPUB directe | Oui (Structured / Raw) | **Oui** (Structured Markdown / Raw Plain Text) |
| Relecture des pages endommagées (Quality Mode) | Cloud payante (Claude Vision) | **Optional BYOK** (désactivé par défaut : Ollama local, Gemini, OpenRouter, OpenAI, endpoint personnalisé) |
| Formats d’export | Copie, `.TXT`, Searchable `.PDF` | **Copie (+ token count), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Langues de l’interface | English | **18 UI languages** (détection automatique + changement manuel) |
| Licence | Proprietary | **MIT** |

## Fonctionnalités

- **Capture automatique illimitée dans Kindle Cloud Reader (`read.amazon.*`)**
  - Prend en charge les 20 domaines régionaux Amazon Kindle Cloud Reader.
  - Teste plusieurs stratégies de changement de page (événements clavier, clics du pointeur, clics sur les bords) et sélectionne la première stratégie qui modifie la signature des pixels.
  - Attend le décodage de `<img>`, déduplique les pages par empreinte de pixels FNV-1a, permet la reprise via IndexedDB, découpe automatiquement les doubles pages de 2 pages au niveau de la gouttière centrale, prend en charge LTR et RTL (manga/japonais) et capture la couche de texte native du lecteur d’écran lorsqu’elle est présente.
- **Mode lecteur web universel**
  - Capture n’importe quel lecteur web avec les touches du clavier (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) ou un CSS selector personnalisé pour le bouton « Next ».
- **OCR Studio local intégré**
  - 4 workers Tesseract.js v6 WASM parallèles par défaut (configurables jusqu’à 6).
  - Les modèles de langue **English (`eng`)** et **Русский (`rus`)** sont inclus dans l’extension pour un OCR 100 % hors ligne.
  - **16 langues supplémentaires** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) sont téléchargées à la demande et mises en cache localement dans IndexedDB.
  - **Extraction EPUB directe** (sans OCR) via JSZip : `Structured (Markdown)` et `Raw Plain Text`.
  - **Import manuel** de captures d’écran (`PNG`, `JPG`, `WEBP`) et d’archives `ZIP`.
- **Détection des dommages + relecture Vision BYOK facultative**
  - Signale automatiquement les pages OCR à faible confiance, au texte altéré ou trop court.
  - Relit facultativement **uniquement les pages signalées** avec ton propre modèle Vision (désactivé par défaut) : **Ollama** local (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** ou toute passerelle compatible OpenAI en Hybrid Mode (image + brouillon OCR).
- **Export en un clic**
  - Copie le texte nettoyé dans le presse-papiers (prêt pour ChatGPT / Claude / NotebookLM) avec des estimations du nombre de mots, de caractères et de tokens.
  - `.TXT` et `.MD` (Markdown) avec suppression des traits d’union et nettoyage des en-têtes et pieds de page Kindle.
  - **Searchable `.PDF`** avec une couche de texte Unicode invisible (`Liberation Sans` TTF, incorporée via `pdf-lib` + `@pdf-lib/fontkit`, avec prise en charge des diacritiques latins, cyrilliques et baltes) au format Original, A4 ou US Letter.
  - Archive `.ZIP` contenant toutes les images de pages et les fichiers texte OCR.
- **18 langues d’interface (hors ligne)**
  - Le popup, l’OCR Studio et le HUD de capture sont traduits en 18 langues : anglais, russe, letton, allemand, français, espagnol, italien, portugais, néerlandais, polonais, tchèque, ukrainien, suédois, danois, norvégien, finnois, turc et japonais.
  - Correspond automatiquement à `navigator.languages` au premier lancement et propose un sélecteur manuel dans le popup et l’en-tête de l’OCR Studio (enregistré dans `chrome.storage.local`).

## Confidentialité et autorisations

- **Aucune télémétrie, aucun serveur externe par défaut.** Tout reste dans l’IndexedDB de ton navigateur.
- Les requêtes réseau externes ont lieu **uniquement** lorsque tu :
  1. Sélectionnes l’une des 16 langues OCR non incluses (télécharge le `.traineddata.gz` de Tesseract une seule fois et le met en cache localement).
  2. Actives la relecture Vision AI BYOK facultative (envoie uniquement l’image de la page signalée à l’endpoint que tu configures — ou reste 100 % locale avec Ollama).
- `host_permissions` couvre les 20 domaines `read.amazon.*` pour la capture dans Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) sont demandées uniquement si tu utilises le mode lecteur web universel ou un endpoint Vision API personnalisé.

## Installation (Chrome / Edge / Brave / Arc)

### Installer depuis le Chrome Web Store

[![Disponible sur le Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Pour Chrome, Brave, Arc, Vivaldi et les autres navigateurs Chromium. Les mises à jour s’installent automatiquement.

### Installation depuis Microsoft Edge Add-ons

[![Obtenir depuis Microsoft Edge](../site/assets/edge-badge/fr.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Gratuit, OCR sur l'appareil, 18 langues, sans compte.

### Option 1 : ZIP précompilé (recommandé)

1. Télécharge `pagemuncher-v<version>.zip` depuis [Releases](../../../releases).
2. Extrais-le dans un dossier permanent (ne supprime pas ce dossier — Chrome charge l’extension depuis celui-ci).
3. Ouvre `chrome://extensions/`.
4. Active **Developer mode** (en haut à droite).
5. Clique sur **Load unpacked** et sélectionne le dossier extrait `pagemuncher/` (celui qui contient `manifest.json`).
6. Épingle **PageMuncher** dans ta barre d’outils.

### Option 2 : compilation depuis les sources

Nécessite **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Charge `dist/extension/` dans `chrome://extensions/` via **Load unpacked**, ou distribue `dist/pagemuncher-v<version>.zip`.

## Démarrage rapide

1. Ouvre un livre dans [Kindle Cloud Reader](https://read.amazon.com/) (la disposition sur une colonne est la plus claire, mais les doubles pages de 2 pages sont automatiquement découpées).
2. Clique sur l’icône **PageMuncher** → définis le nombre maximal de pages (`0` = livre entier) → clique sur **Start / Resume Capture**.
3. Une fois la capture terminée, clique sur **Open OCR Studio & Export**.
4. Choisis la ou les langues OCR (par exemple `English`, `Русский` ou `English + Русский`) → clique sur **Run OCR**.
5. Copie le texte ou exporte `.TXT`, `.MD`, **Searchable `.PDF`** ou `.ZIP`.

## Structure du projet

```text
pagemuncher/
├── assets/fonts/           # LiberationSans-Regular.ttf inclus (SIL OFL 1.1) pour Searchable PDF
├── docs/                   # Traductions localisées du README (17 langues)
├── src/
│   ├── background/         # service worker MV3 (messagerie, onglet Studio, badge)
│   ├── content/            # Sélecteurs DOM Kindle (dom.js), test de changement de page, capture et HUD
│   ├── popup/              # Interface du popup de l’extension
│   ├── studio/             # OCR Studio local intégré et espace d’export
│   └── shared/             # IndexedDB, EPUB, nettoyage du texte, Searchable PDF, Vision BYOK, i18n
│
│       └── locales/        # 18 fichiers JSON de traduction de l’interface inclus
├── test/                   # Suite de tests native Node (`node --test`)
├── build.mjs               # Bundler esbuild + empaqueteur d’icônes/vendor/locales/polices
├── pack.mjs                # Générateur d’archives ZIP distribuables
└── manifest.json           # Chrome Manifest V3
```

## Licence

MIT — voir [LICENSE](../LICENSE) et [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

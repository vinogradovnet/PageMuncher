# PageMuncher

**Ilmainen, rajaton ja paikallisesti toimiva Chrome-laajennus (Manifest V3), joka on vaihtoehto [TextMuncherille](https://textmuncher.com/).**

**Kielet:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · **Suomi** · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Saatavilla Chrome Web Storesta](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Hanki Microsoft Edgestä](../site/assets/edge-badge/fi.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Muutosloki](../CHANGELOG.md) · [Osallistuminen](../CONTRIBUTING.md) · [Kolmannen osapuolen ilmoitukset](../THIRD_PARTY_NOTICES.md) · [Lisenssi (MIT)](../LICENSE)

PageMuncher automatisoi sivujen kaappaamisen Kindle Cloud Readerissa ja muissa verkkolukijoissa, suorittaa rinnakkaista OCR:ää selaimessa Tesseract.js v6:lla (WASM), poimii EPUB-tiedostot suoraan ja vie siistittyä **TXT**-, **Markdown**-, **Searchable PDF**- tai **ZIP**-muotoa — **ilman sivurajoja, tilauksia, tilejä ja telemetriaa**.

> **Oikeudellinen ja kohtuullisen käytön ilmoitus**
> Käytä PageMuncheria vain henkilökohtaiseen opiskeluun, muistiinpanoihin, saavutettavuuteen ja kirjoihin, joita omistat laillisesti tai joihin sinulla on oikeus kopioida. PageMuncher **ei** poista DRM:ää tai lataa suojattuja kirjatiedostoja; se automatisoi selaimessa jo näkyvien sivujen kaappaamisen ja suorittaa paikallista OCR:ää laitteellasi.

## Oikeudelliset huomautukset ja käyttöehdot

PageMuncherin lähdekoodi jaetaan [MIT-lisenssillä](../LICENSE). Lisenssi koskee vain PageMuncherin lähdekoodia, ei ohjelmalla käsiteltäviä asiakirjoja. Mukana olevat kolmannen osapuolen komponentit säilyttävät omat lisenssinsä: [kolmannen osapuolen lisenssit](../THIRD_PARTY_NOTICES.md).

Olet itse vastuussa oikeudestasi käyttää, kopioida, muuntaa ja viedä jokainen asiakirja. Kirjan ostaminen tai tilaus ei itsessään anna oikeutta monistaa tai levittää sisältöä. Älä käytä PageMuncheria tekijänoikeuden, lain tai palvelun käyttöehtojen rikkomiseen, DRM:n tai muiden käyttörajoitusten kiertämiseen, maksullisen sisällön tai kirjautumisen ohittamiseen tai suojatun sisällön levittämiseen ilman lupaa. PageMuncher ei myönnä oikeuksia käsiteltäviin aineistoihin.

Täydet ehdot on julkaistu projektin verkkosivustolla:

- [Tietosuojakäytäntö](https://pagemuncher.org/privacy/)
- [Käyttöehdot](https://pagemuncher.org/terms/)

PageMuncher on riippumaton projekti. Sillä ei ole yhteyttä Amazoniin, Googleen, OverDriveen eikä muihin sivustojen ja palveluiden ylläpitäjiin, eivätkä ne ole hyväksyneet tai valtuuttaneet sitä. Tuotenimiä käytetään vain yhteensopivuuden ilmaisemiseen. OCR-tulokset voivat sisältää virheitä: tarkista tärkeä teksti ja säilytä alkuperäiset. Selaimen tallennustila ei korvaa varmuuskopioita.

**OHJELMA TOIMITETAAN ”SELLAISENAAN”, ILMAN MITÄÄN TAKUUTA. LAIN SALLIMASSA ENIMMÄISMÄÄRÄSSÄ TEKIJÄT JA OIKEUDENHALTIJAT EIVÄT OLE VASTUUSSA VAATEISTA, VAHINGOISTA, TIETOJEN MENETYKSESTÄ TAI MUISTA OHJELMAAN TAI SEN KÄYTTÖÖN LIITTYVISTÄ VELVOITTEISTA.**

## PageMuncher vs TextMuncher

| Ominaisuus | TextMuncher | PageMuncher |
| --- | --- | --- |
| Sivuraja | 30 sivua ilmaiseksi; Pro $9.99/kk tai $48/v | **Rajaton (ilmainen ainaisesti)** |
| Tili / kirjautuminen vaaditaan | Kyllä (koko työnkulkuun ja Pro-tilaukseen) | **Ei** |
| Paikallinen OCR-moottori | Tesseract.js (4 työntekijää, 17 kieltä) | **Tesseract.js v6 (4–6 työntekijää, 18 kieltä)** |
| Toimii täysin offline-tilassa | Vaatii verkkosovelluksen (`textmuncher.com/extract`) | **Kyllä** (`eng` + `rus` toimitetaan mukana offline-käyttöön; 16 muuta välimuistissa IndexedDB:ssä) |
| Kindle Cloud Readerin automaattikaappaus | Kyllä | **Kyllä** (20 Amazonin verkkotunnusta, 6 sivunkäännöstrategiaa, aukeamien jakaminen, LTR/RTL, jatkaminen) |
| Muut verkkolukijat | Ei | **Kyllä** (näppäimistö tai CSS-valitsin: Libby, Google Play Books, verkkopdf:t) |
| EPUB:n suora poiminta | Kyllä (Structured / Raw) | **Kyllä** (Structured Markdown / Raw Plain Text) |
| Vaurioituneiden sivujen uudelleenluku (Quality Mode) | Maksettu pilvi (Claude Vision) | **Valinnainen BYOK** (oletuksena pois: paikallinen Ollama, Gemini, OpenRouter, OpenAI, mukautettu endpoint) |
| Vientimuodot | Kopioi, `.TXT`, Searchable `.PDF` | **Kopioi (+ tokenmäärä), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Käyttöliittymän kielet | Englanti | **18 käyttöliittymän kieltä** (automaattinen tunnistus + manuaalinen vaihto) |
| Lisenssi | Suljettu | **MIT** |

## Ominaisuudet

- **Rajaton Kindle Cloud Readerin automaattikaappaus (`read.amazon.*`)**
  - Tukee kaikkia 20 alueellista Amazon Kindle Cloud Reader -verkkotunnusta.
  - Kokelee useita sivunkäännöstrategioita (näppäimistötapahtumat, osoittimen napsautukset, reunannapsautukset) ja valitsee ensimmäisen strategian, joka tuottaa pikselivarmenteen muutoksen.
  - Odottaa `<img>`-kuvan dekoodausta, poistaa sivujen kaksoiskappaleet FNV-1a-pikselisormenjäljen perusteella, tukee jatkamista IndexedDB:n kautta, jakaa kaksisivuiset aukeamat automaattisesti keskikipeilistä, tukee LTR- ja RTL-suuntia (manga/japani) ja kaappaa selaimen valmiit näytönlukijan tekstikerrokset, kun ne ovat saatavilla.
- **Yleinen verkkolukijatila**
  - Kaappaa mikä tahansa verkkolukija näppäimillä (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) tai mukautetulla CSS-valitsimella »Seuraava»-painikkeelle.
- **Sisäänrakennettu paikallinen OCR Studio**
  - Oletuksena 4 rinnakkaista Tesseract.js v6 WASM -työntekijää (voi säätää enintään 6:een).
  - **English (`eng`)**- ja **Русский (`rus`)**-kielimallit toimitetaan laajennuksen mukana 100 % offline-OCR:ää varten.
  - **16 lisäkieltä** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) ladataan tarpeen mukaan ja tallennetaan paikallisesti IndexedDB:ään.
  - **EPUB:n suora poiminta** (OCR ei tarpeen) JSZipin kautta: `Structured (Markdown)` ja `Raw Plain Text`.
  - **Manuaalinen tuonti** kuvakaappauksille (`PNG`, `JPG`, `WEBP`) ja `ZIP`-arkistoille.
- **Damage Detector + valinnainen Vision-uudelleenluku BYOK:lla**
  - Merkitsee automaattisesti sivut, joiden OCR-tulos on epävarma, sekaisin tai liian lyhyt.
  - Lukee tarvittaessa **vain merkittyjä sivuja** uudelleen omalla Vision-mallillasi (oletuksena pois käytöstä): paikallinen **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** tai mikä tahansa OpenAI-yhteensopiva yhdyskäytävä Hybrid Mode -tilassa (kuva + OCR-luonnos).
- **Vienti yhdellä napsautuksella**
  - Kopioi siivotun tekstin leikepöydälle (valmiina ChatGPT:lle / Claudelle / NotebookLM:lle) sekä arviot sanojen, merkkien ja tokenien määrästä.
  - `.TXT` ja `.MD` (Markdown) yhdyssanan poistolla ja Kindle-otsikko-/alatunnisteiden siivouksella.
  - **Searchable `.PDF`**, jossa on näkymätön Unicode-tekstikerros (`Liberation Sans` TTF, subsetistoitu `pdf-lib`- ja `@pdf-lib/fontkit`-kirjastoilla; tukee latinalaisia, kyrillisiä ja balttilaisia diakriittisiä merkkejä) Original-, A4- tai US Letter -sivukoon mukaan.
  - `.ZIP`-paketti, joka sisältää kaikki sivukuvat ja OCR-tekstitiedostot.
- **18 käyttöliittymän kieltä (offline)**
  - Popup, OCR Studio ja kaappauksen HUD on käännetty 18 kielelle: englanti, venäjä, latvia, saksa, ranska, espanja, italia, portugali, hollanti, puola, tšekki, ukraina, ruotsi, tanska, norja, suomi, turkki ja japani.
  - Kieli valitaan automaattisesti `navigator.languages`-arvon perusteella ensimmäisellä käynnistyksellä, ja sitä voi vaihtaa manuaalisesti sekä popup-ikkunassa että OCR Studion otsikossa (tallennetaan `chrome.storage.local`-muistioon).

## Yksityisyys ja käyttöoikeudet

- **Ei telemetriaa eikä ulkoisia palvelimia oletuksena.** Kaikki pysyy selaimen IndexedDB:ssä.
- Ulkoisia verkkopyyntöjä tehdään **vain**, kun teet nimenomaan seuraavaa:
  1. Valitset yhden 16:sta OCR-kielestä, jotka eivät sisälly toimitukseen (lataa `.traineddata.gz`-tiedoston kerran ja tallentaa sen paikallisesti välimuistiin).
  2. Otat käyttöön valinnaisen BYOK Vision AI -uudelleenluvun (lähettää vain merkityn sivun kuvan määrittämääsi endpointiin — tai pysyy täysin paikallisena Ollaman avulla).
- `host_permissions` kattaa 20 `read.amazon.*`-verkkotunnusta Kindle Cloud Reader -kaappausta varten.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) pyydetään vain, jos käytät yleistä verkkolukijatilaa tai mukautettua Vision API -endpointia.

## Asennus (Chrome / Edge / Brave / Arc)

### Asenna Chrome Web Storesta

[![Saatavilla Chrome Web Storesta](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Chromelle, Bravelle, Arcille, Vivaldille ja muille Chromium-selaimille. Päivitykset asentuvat automaattisesti.

### Asennus Microsoft Edge Add-onsista

[![Hanki Microsoft Edgestä](../site/assets/edge-badge/fi.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Ilmainen, OCR laitteella, 18 kieltä, ei tiliä.

### Vaihtoehto 1: Valmis ZIP (suositeltu)

1. Lataa `pagemuncher-v<version>.zip`-tiedosto [Releases](../../../releases)-osiosta.
2. Pura se pysyvään kansioon (älä poista kansiota — Chrome lataa laajennuksen sieltä).
3. Avaa `chrome://extensions/`.
4. Ota **Kehittäjätila (Developer mode)** käyttöön oikeasta yläkulmasta.
5. Napsauta **Lataa pakkaamaton (Load unpacked)** ja valitse purettu `pagemuncher/`-kansio (se, jossa on `manifest.json`).
6. Kiinnitä **PageMuncher** työkalupalkkiin.

### Vaihtoehto 2: Rakenna lähdekoodista

Vaatii **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Lataa `dist/extension/`-kansio osoitteessa `chrome://extensions/` kohdalla **Load unpacked**, tai jakele `dist/pagemuncher-v<version>.zip`.

## Pika-aloitus

1. Avaa kirja [Kindle Cloud Readerissa](https://read.amazon.com/) (yksisarakkeinen asettelu on selkein, vaikka kaksisivuiset aukeamat jaetaan automaattisesti).
2. Napsauta **PageMuncher**-kuvaketta → aseta sivujen enimmäismäärä (`0` = koko kirja) → napsauta **Aloita / Jatka kaappausta**.
3. Kun kaappaus on valmis, napsauta **Avaa OCR Studio ja vie**.
4. Valitse OCR-kieli (esimerkiksi `English`, `Русский` tai `English + Русский`) → napsauta **Suorita OCR**.
5. Kopioi teksti tai vie `.TXT`, `.MD`, **Searchable `.PDF`** tai `.ZIP`-muodossa.

## Projektin rakenne

```text
pagemuncher/
├── assets/fonts/           # Mukana toimitettu LiberationSans-Regular.ttf (SIL OFL 1.1) Searchable PDF:ää varten
├── docs/                   # Kielikohtaiset README-käännökset (17 kieltä)
├── src/
│   ├── background/         # MV3 service worker (viestit, Studio-välilehti, kuvake)
│   ├── content/            # Kindle DOM -valitsimet (dom.js), sivunkäännön kokeilu, kaappaus ja HUD
│   ├── popup/              # Laajennuksen popup-käyttöliittymä
│   ├── studio/             # Sisäänrakennettu paikallinen OCR Studio ja vientityöpiste
│   └── shared/             # IndexedDB, EPUB, tekstin siivous, Searchable PDF, Vision BYOK, i18n
│       └── locales/        # 18 mukana toimitettua käyttöliittymän käännöstiedostoa JSON-muodossa
├── test/                   # Natiivin Node-testipaketin (`node --test`) testit
├── build.mjs               # esbuild-pakkaaja + kuvake-/toimittaja-/kielipakkaaja ja fonttien pakkaus
├── pack.mjs                # Jaettavan ZIP-arkiston luoja
└── manifest.json           # Chrome Manifest V3
```

## Lisenssi

MIT — katso [LICENSE](../LICENSE) ja [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

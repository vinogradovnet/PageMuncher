# PageMuncher

**Ücretsiz, sınırsız ve yerel öncelikli [TextMuncher](https://textmuncher.com/) alternatifi olarak çalışan Chrome uzantısı (Manifest V3).**

**Diller:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · **Türkçe** · [日本語](README.ja.md)

[![Chrome Web Store'da mevcut](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Microsoft Edge'den edinin](../site/assets/edge-badge/tr.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Değişiklik Günlüğü](../CHANGELOG.md) · [Katkıda Bulunma](../CONTRIBUTING.md) · [Üçüncü Taraf Bildirimleri](../THIRD_PARTY_NOTICES.md) · [Lisans (MIT)](../LICENSE)

PageMuncher, Kindle Cloud Reader ve diğer web okuyucularında sayfa yakalamayı otomatikleştirir; tarayıcıda Tesseract.js v6 (WASM) ile paralel OCR çalıştırır, EPUB dosyalarını doğrudan çıkarır ve temiz **TXT**, **Markdown**, **Searchable PDF** veya **ZIP** arşivleri dışa aktarır — **sayfa sınırı, abonelik, hesap veya telemetri olmadan**.

> **Yasal ve Adil Kullanım Bildirimi**
> PageMuncher'ı yalnızca kişisel çalışma, not alma, erişilebilirlik ve yasal olarak sahip olduğunuz veya kopyalama izniniz olan kitaplar için kullanın. PageMuncher DRM'yi **kaldırmaz** ve korunan kitap dosyalarını indirmez; tarayıcınızda zaten görüntülenen sayfaların ekran yakalamasını otomatikleştirir ve makinenizde yerel OCR çalıştırır.

## Yasal Bildirimler ve Kullanım Koşulları

PageMuncher [MIT lisansı](../LICENSE) altında dağıtılır. Bu lisans yalnızca PageMuncher kaynak kodunu kapsar; uygulamanın işledtiği belgeleri kapsamaz. Üçüncü taraf bileşenler kendi lisanslarını korur: [üçüncü taraf lisansları](../THIRD_PARTY_NOTICES.md).

Her belgeye erişim, kopyalama, dönüştürme ve dışa aktarma haklarından siz sorumlusunuz. Bir kitabı satın almak veya abone olmak tek başına içeriği çoğaltma veya dağıtma hakkı vermez. PageMuncher'ı telif hakkı, yasa veya hizmet kullanım koşullarını ihlal etmek, DRM'yi veya diğer erişim kısıtlamalarını aşmak, ücretli içeriği veya giriş ekranını atlamak ya da izinsiz korumalı içerik dağıtmak için kullanmayın. PageMuncher işlenen materyaller üzerinde herhangi bir hak vermez.

Koşulların tamamı proje web sitesinde yayınlanmıştır:

- [Gizlilik Politikası](https://pagemuncher.org/privacy/)
- [Kullanım Koşulları](https://pagemuncher.org/terms/)

PageMuncher bağımsız bir projedir. Amazon, Google, OverDrive veya diğer site ve hizmet işletmecileriyle bağlantılı değildir ve onlar tarafından onaylanmış veya yetkilendirilmiş değildir. Ürün adları yalnızca uyumluluğu belirtmek için kullanılır. OCR sonuçları hatalar içerebilir: önemli metni doğrulayın ve orijinallerini saklayın. Tarayıcı depolama alanı yedeklemenin yerini tutmaz.

**PROGRAM "OLDUĞU GİBİ", HİÇBİR GARANTİ OLMAKSIZIN SUNULUR. YASANIN İZİN VERDİĞİ AZAMİ ÖLÇÜDE YAZARLAR VE TELİF HAKKI SAHİPLERİ PROGRAMDAN VEYA PROGRAMIN KULLANIMINDAN KAYNAKLANAN İDDİALAR, ZARARLAR, VERİ KAYBI VEYA DİĞER YÜKÜMLÜLÜKLER İÇİN SORUMLU DEĞİLDİR.**

## PageMuncher ve TextMuncher Karşılaştırması

| Özellik | TextMuncher | PageMuncher |
| --- | --- | --- |
| Sayfa sınırı | Ücretsiz 30 sayfa; Pro $9.99/ay veya $48/yıl | **Sınırsız (sonsuza kadar ücretsiz)** |
| Hesap / giriş gerekli mi | Evet (tam iş akışı ve Pro için) | **Hayır** |
| Yerel OCR motoru | Tesseract.js (4 çalışan, 17 dil) | **Tesseract.js v6 (4–6 çalışan, 18 dil)** |
| Tamamen çevrimdışı çalışır mı | Web uygulaması gerekir (`textmuncher.com/extract`) | **Evet** (`eng` + `rus` çevrimdışı olarak pakette; 16 dil daha IndexedDB'de önbelleğe alınır) |
| Kindle Cloud Reader otomatik yakalama | Evet | **Evet** (20 Amazon alan adı, 6 sayfa çevirme stratejisi, açılış ayırma, LTR/RTL, kaldığı yerden devam) |
| Diğer web okuyucular | Hayır | **Evet** (klavye veya CSS seçici: Libby, Google Play Books, web PDF'leri) |
| Doğrudan EPUB çıkarma | Evet (Structured / Raw) | **Evet** (Structured Markdown / Raw Plain Text) |
| Bozuk sayfayı yeniden okuma (Quality Mode) | Ücretli bulut (Claude Vision) | **İsteğe bağlı BYOK** (varsayılan olarak kapalı: yerel Ollama, Gemini, OpenRouter, OpenAI, özel endpoint) |
| Dışa aktarma biçimleri | Kopyalama, `.TXT`, Searchable `.PDF` | **Kopyalama (+ token sayısı), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Arayüz dilleri | İngilizce | **18 arayüz dili** (otomatik algılama + elle değiştirme) |
| Lisans | Tescilli | **MIT** |

## Özellikler

- **Sınırsız Kindle Cloud Reader Otomatik Yakalama (`read.amazon.*`)**
  - 20 bölgesel Amazon Kindle Cloud Reader alan adının tamamını destekler.
  - Birden fazla sayfa çevirme stratejisini dener (klavye olayları, işaretçi tıklamaları, kenar tıklamaları) ve piksel imzasında gerçek bir değişiklik üreten ilk stratejiyi seçer.
  - `<img>` kod çözülmesini bekler, sayfaları FNV-1a piksel parmak iziyle tekilleştirir, IndexedDB aracılığıyla kaldığı yerden devam etmeyi destekler, iki sayfalık açılışları orta cilt payında otomatik ayırır, LTR ve RTL (manga/Japonca) destekler ve mevcutsa yerel ekran okuyucu metin katmanlarını yakalar.
- **Evrensel Web Okuyucu Modu**
  - Klavye tuşları (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) veya «İleri» düğmesi için özel bir CSS seçiciyle herhangi bir web okuyucuyu yakalar.
- **Yerleşik Yerel OCR Studio**
  - Varsayılan olarak 4 paralel Tesseract.js v6 WASM çalışanı (en fazla 6'ya kadar yapılandırılabilir).
  - **English (`eng`)** ve **Русский (`rus`)** dil modelleri, %100 çevrimdışı OCR için uzantıya dahildir.
  - **16 ek dil** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) gerektiğinde indirilir ve IndexedDB'de yerel olarak önbelleğe alınır.
  - JSZip aracılığıyla **doğrudan EPUB çıkarma** (OCR gerekmez): `Structured (Markdown)` ve `Raw Plain Text`.
  - Ekran görüntülerinin (`PNG`, `JPG`, `WEBP`) ve `ZIP` arşivlerinin **elle içe aktarılması**.
- **Damage Detector + İsteğe Bağlı BYOK Vision ile Yeniden Okuma**
  - Düşük güvenilirlikli, bozuk veya çok kısa OCR sayfalarını otomatik işaretler.
  - İsteğe bağlı olarak **yalnızca işaretli sayfaları** kendi Vision modelinizle yeniden okur (varsayılan olarak kapalı): yerel **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** veya Hibrit Modda herhangi bir OpenAI uyumlu ağ geçidi (görsel + OCR taslağı).
- **Tek Tıkla Dışa Aktarma**
  - Temizlenmiş metni panoya kopyalar (ChatGPT / Claude / NotebookLM için hazır) ve kelime, karakter ve token tahminleri sunar.
  - Tireyle bölünmüş kelimeleri birleştiren ve Kindle başlık/altbilgilerini temizleyen `.TXT` ve `.MD` (Markdown).
  - Görünmez Unicode metin katmanlı **Searchable `.PDF`** (`pdf-lib` + `@pdf-lib/fontkit` ile alt kümesi alınmış `Liberation Sans` TTF; Latin, Kiril ve Baltık aksan işaretlerini destekler) ve Original, A4 veya US Letter sayfa boyutu.
  - Tüm sayfa görsellerini ve OCR metin dosyalarını içeren `.ZIP` paketi.
- **18 Arayüz Dili (Çevrimdışı)**
  - Popup, OCR Studio ve yakalama HUD'u 18 dile çevrilmiştir: İngilizce, Rusça, Letonca, Almanca, Fransızca, İspanyolca, İtalyanca, Portekizce, Hollandaca, Lehçe, Çekçe, Ukraynaca, İsveççe, Danca, Norveççe, Fince, Türkçe ve Japonca.
  - İlk çalıştırmada `navigator.languages` değerine göre otomatik eşleşir ve hem popup'ta hem de OCR Studio başlığında elle dil seçimi sunar (`chrome.storage.local` içinde saklanır).

## Gizlilik ve İzinler

- **Varsayılan olarak sıfır telemetri ve sıfır harici sunucu.** Her şey tarayıcınızın IndexedDB'sinde kalır.
- Harici ağ istekleri yalnızca aşağıdakileri açıkça yaptığınızda gerçekleşir:
  1. Pakete dahil olmayan 16 OCR dilinden birini seçmeniz (`.traineddata.gz` dosyasını bir kez indirir ve yerel olarak önbelleğe alır).
  2. İsteğe bağlı BYOK Vision AI yeniden okumayı etkinleştirmeniz (yalnızca işaretli sayfanın görselini yapılandırdığınız endpoint'e gönderir — veya Ollama ile %100 yerel kalır).
- `host_permissions`, Kindle Cloud Reader yakalaması için 20 `read.amazon.*` alan adını kapsar.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) yalnızca Evrensel Web Okuyucu modunu veya özel bir Vision API endpoint'i kullandığınızda istenir.

## Kurulum (Chrome / Edge / Brave / Arc)

### Chrome Web Store'dan kurulum

[![Chrome Web Store'da mevcut](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Chrome, Brave, Arc, Vivaldi ve diğer Chromium tarayıcıları için. Güncellemeler otomatik olarak yüklenir.

### Microsoft Edge Add-ons üzerinden kurulum

[![Microsoft Edge'den edinin](../site/assets/edge-badge/tr.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Ücretsiz, cihazda OCR, 18 dil, hesap gerekmez.

### Seçenek 1: Önceden Derlenmiş ZIP (Önerilen)

1. [Releases](../../../releases) bölümünden `pagemuncher-v<version>.zip` dosyasını indirin.
2. Kalıcı bir klasöre çıkarın (bu klasörü silmeyin — Chrome uzantıyı buradan yükler).
3. `chrome://extensions/` adresini açın.
4. Sağ üstten **Geliştirici modu (Developer mode)** seçeneğini etkinleştirin.
5. **Paketlenmemiş öğe yükle (Load unpacked)** seçeneğine tıklayın ve çıkarılan `pagemuncher/` klasörünü (`manifest.json` dosyasını içeren klasör) seçin.
6. **PageMuncher** simgesini araç çubuğunuza sabitleyin.

### Seçenek 2: Kaynak Koddan Derleme

**Node.js >= 20** gereklidir.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

`dist/extension/` klasörünü `chrome://extensions/` üzerinden **Load unpacked** ile yükleyin veya `dist/pagemuncher-v<version>.zip` dosyasını dağıtın.

## Hızlı Başlangıç

1. [Kindle Cloud Reader](https://read.amazon.com/) üzerinde bir kitap açın (tek sütunlu düzen en temiz olsa da iki sayfalık açılışlar otomatik ayırılır).
2. **PageMuncher** simgesine tıklayın → en fazla sayfa sayısını ayarlayın (`0` = kitabın tamamı) → **Yakalamayı Başlat / Sürdür** seçeneğine tıklayın.
3. Yakalama tamamlandığında **OCR Studio'yı Aç ve Dışa Aktar** seçeneğine tıklayın.
4. OCR dilini/dillerini seçin (ör. `English`, `Русский` veya `English + Русский`) → **OCR'yi Çalıştır** seçeneğine tıklayın.
5. Metni kopyalayın veya `.TXT`, `.MD`, **Searchable `.PDF`** ya da `.ZIP` olarak dışa aktarın.

## Proje Yapısı

```text
pagemuncher/
├── assets/fonts/           # Searchable PDF için paketlenmiş LiberationSans-Regular.ttf (SIL OFL 1.1)
├── docs/                   # Yerelleştirilmiş README çevirileri (17 dil)
├── src/
│   ├── background/         # MV3 service worker (mesajlaşma, Studio sekmesi, rozet)
│   ├── content/            # Kindle DOM seçicileri (dom.js), sayfa çevirme denemesi, yakalama ve HUD
│   ├── popup/              # Uzantının popup arayüzü
│   ├── studio/             # Yerleşik yerel OCR Studio ve dışa aktarma çalışma alanı
│   └── shared/             # IndexedDB, EPUB, metin temizleme, Searchable PDF, Vision BYOK, i18n
│       └── locales/        # Paketlenmiş 18 arayüz çevirisi JSON dosyası
├── test/                   # Node yerel test paketi (`node --test`)
├── build.mjs               # esbuild paketleyici + simge/sağlayıcı/yerelleştirme/yazı tipi paketleyici
├── pack.mjs                # Dağıtılabilir ZIP oluşturucu
└── manifest.json           # Chrome Manifest V3
```

## Lisans

MIT — [LICENSE](../LICENSE) ve [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) dosyalarına bakın.

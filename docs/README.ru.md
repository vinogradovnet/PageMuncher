# PageMuncher

**Бесплатная, безлимитная и локальная альтернатива [TextMuncher](https://textmuncher.com/) в формате Chrome-расширения (Manifest V3).**

**Языки:** [English](../README.md) · **Русский** · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Доступно в Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Скачать в Microsoft Edge](../site/assets/edge-badge/ru.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[История изменений](../CHANGELOG.md) · [Участие в разработке](../CONTRIBUTING.md) · [Сторонние лицензии](../THIRD_PARTY_NOTICES.md) · [Лицензия (MIT)](../LICENSE)

PageMuncher автоматизирует захват страниц в Kindle Cloud Reader и других веб-читалках, выполняет параллельный локальный OCR в браузере на базе Tesseract.js v6 (WASM), напрямую извлекает текст из EPUB и экспортирует чистые **TXT**, **Markdown**, **Searchable PDF** и **ZIP**-архивы — **без лимита страниц, без подписок, без аккаунтов и без телеметрии**.

> **Правовое уведомление**
> Используй PageMuncher только для личного обучения, заметок, обеспечения доступности и работы с книгами, которые ты легально приобрёл или на копирование которых имеешь право. PageMuncher **не** снимает DRM и не скачивает защищённые файлы книг — расширение автоматизирует захват страниц, уже отображаемых в твоём браузере, и выполняет локальный OCR на твоём компьютере.

## Правовые уведомления и условия

PageMuncher распространяется по [лицензии MIT](../LICENSE). Она относится к исходному коду PageMuncher, а не к документам, которые обрабатывает программа. Встроенные сторонние компоненты сохраняют свои лицензии: [сторонние лицензии](../THIRD_PARTY_NOTICES.md).

Ты сам отвечаешь за наличие прав на доступ, копирование, преобразование и экспорт каждого документа. Наличие купленной книги или подписки само по себе не даёт права на воспроизведение или распространение содержимого. Не используй PageMuncher для нарушения авторских прав, закона или условий сервиса, обхода DRM и других ограничений доступа, обхода платного доступа или авторизации, а также для распространения защищённого контента без разрешения. PageMuncher не предоставляет прав на обрабатываемые материалы.

Полные условия опубликованы на сайте проекта:

- [Политика конфиденциальности](https://pagemuncher.org/privacy/)
- [Условия использования](https://pagemuncher.org/terms/)

PageMuncher — независимый проект. Он не связан с Amazon, Google, OverDrive и другими операторами сайтов и сервисов, не одобрен и не авторизован ими. Названия продуктов используются только для обозначения совместимости. Результаты OCR могут содержать ошибки: проверяй важный текст и сохраняй оригиналы. Хранилище браузера не заменяет резервную копию.

**ПРОГРАММА ПРЕДОСТАВЛЯЕТСЯ «КАК ЕСТЬ», БЕЗ КАКИХ-ЛИБО ГАРАНТИЙ. В МАКСИМАЛЬНОЙ СТЕПЕНИ, ДОПУСКАЕМОЙ ЗАКОНОМ, АВТОРЫ И ПРАВООБЛАДАТЕЛИ НЕ НЕСУТ ОТВЕТСТВЕННОСТИ ЗА ИСКИ, УБЫТКИ, ПОТЕРЮ ДАННЫХ ИЛИ ИНУЮ ОТВЕТСТВЕННОСТЬ, СВЯЗАННУЮ С ПРОГРАММОЙ ИЛИ ЕЁ ИСПОЛЬЗОВАНИЕМ.**

## PageMuncher против TextMuncher

| Возможность | TextMuncher | PageMuncher |
| --- | --- | --- |
| Лимит страниц | 30 страниц бесплатно; Pro $9.99/мес или $48/год | **Безлимитно и бесплатно** |
| Аккаунт и вход | Требуются (для полного цикла и Pro) | **Не требуются** |
| Локальный OCR | Tesseract.js (4 воркера, 17 языков) | **Tesseract.js v6 (4–6 воркеров, 18 языков)** |
| Полная работа офлайн | Нужен веб-сайт (`textmuncher.com/extract`) | **Да** (`eng` + `rus` вшиты офлайн; ещё 16 кэшируются в IndexedDB) |
| Автозахват Kindle Cloud Reader | Да | **Да** (20 доменов Amazon, 6 стратегий перелистывания, резка разворотов, LTR/RTL, resume) |
| Другие веб-читалки | Нет | **Да** (клавиши или CSS-селектор: Libby, Google Play Books, веб-PDF) |
| Прямое извлечение EPUB | Да (Structured / Raw) | **Да** (Structured Markdown / Raw Plain Text) |
| Перепроход сложных страниц (Quality Mode) | Платное облако (Claude Vision) | **Опциональный BYOK** (выключен по умолчанию: локальный Ollama, Gemini, OpenRouter, OpenAI, свой endpoint) |
| Форматы экспорта | Копирование, `.TXT`, Searchable `.PDF` | **Копирование (+ подсчёт токенов), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Языки интерфейса | Английский | **18 языков интерфейса** (автовыбор + ручное переключение) |
| Лицензия | Проприетарная | **MIT** |

## Возможности

- **Безлимитный автозахват Kindle Cloud Reader (`read.amazon.*`)**
  - Поддержка всех 20 региональных доменов Amazon Kindle Cloud Reader.
  - Автоподбор стратегии перелистывания (события клавиатуры, клики указателем, клики по краям) — выбирается первая стратегия, дающая реальное изменение пиксельной сигнатуры.
  - Ожидание декодирования `<img>`, дедупликация страниц по пиксельному отпечатку FNV-1a, возобновление (resume) через IndexedDB, автоматическая нарезка 2-страничных разворотов по центру, поддержка LTR и RTL (манга/японский), захват встроенного текстового слоя screen-reader при его наличии.
- **Универсальный режим для любых веб-читалок**
  - Захват любой веб-читалки с перелистыванием клавишами (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) или по CSS-селектору кнопки «Далее».
- **Встроенная локальная OCR Studio**
  - 4 параллельных воркера Tesseract.js v6 WASM по умолчанию (настраивается до 6).
  - Модели **English (`eng`)** и **Русский (`rus`)** вшиты в пакет расширения для полностью автономного OCR.
  - Ещё **16 языков** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) загружаются по требованию и кэшируются локально в IndexedDB.
  - **Прямое извлечение EPUB** (без OCR) через JSZip: `Structured (Markdown)` и `Raw Plain Text`.
  - **Ручной импорт** скриншотов (`PNG`, `JPG`, `WEBP`) и `ZIP`-архивов.
- **Damage Detector + опциональный перепроход через Vision AI (BYOK)**
  - Автоматически помечает страницы с низким confidence, мусором или обрывками текста.
  - По желанию перечитывает **только помеченные страницы** через твою модель Vision (выключено по умолчанию): локальный **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** или любой OpenAI-совместимый шлюз в гибридном режиме (изображение + черновик OCR).
- **Экспорт в один клик**
  - Копирование очищенного текста в буфер обмена (для ChatGPT / Claude / NotebookLM) с оценкой числа слов, символов и токенов.
  - `.TXT` и `.MD` (Markdown) со склейкой переносов и очисткой колонтитулов Kindle.
  - **Searchable `.PDF`** с невидимым текстовым слоем Unicode (шрифт `Liberation Sans` TTF через `pdf-lib` + `@pdf-lib/fontkit` с поддержкой латиницы, кириллицы и балтийских диакритик) в формате Original, A4 или US Letter.
  - `.ZIP`-архив со всеми изображениями страниц и распознанными текстами.
- **18 языков интерфейса (офлайн)**
  - Popup, OCR Studio и HUD захвата переведены на 18 языков: английский, русский, латышский, немецкий, французский, испанский, итальянский, португальский, нидерландский, польский, чешский, украинский, шведский, датский, норвежский, финский, турецкий и японский.
  - Язык автоматически подбирается по `navigator.languages` при первом запуске и свободно переключается вручную в popup и шапке OCR Studio (сохраняется в `chrome.storage.local`).

## Приватность и разрешения

- **Никакой телеметрии и внешних серверов по умолчанию.** Все данные остаются в IndexedDB браузера.
- Внешние сетевые запросы выполняются **только** при твоём явном действии:
  1. Выбор одного из 16 невстроенных языков OCR (однократно скачивает `.traineddata.gz` и кэширует локально).
  2. Включение опционального режима BYOK Vision AI (отправляет только помеченные страницы на указанный тобой endpoint — или остаётся полностью локальным с Ollama).
- `host_permissions` охватывают 20 доменов `read.amazon.*` для захвата Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) запрашиваются только при использовании универсального режима веб-читалок или внешнего Vision API.

## Установка (Chrome / Edge / Brave / Arc)

### Установка из Chrome Web Store

[![Доступно в Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Для Chrome, Brave, Arc, Vivaldi и других браузеров на Chromium. Обновления ставятся автоматически.

### Установка из Microsoft Edge Add-ons

[![Скачать в Microsoft Edge](../site/assets/edge-badge/ru.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Бесплатно, OCR на устройстве, 18 языков, без аккаунта.

### Вариант 1: Готовая сборка ZIP (ручная установка)

1. Скачай `pagemuncher-v<version>.zip` из раздела [Releases](../../../releases).
2. Распакуй архив в постоянную папку (не удаляй её — браузер читает расширение оттуда).
3. Открой `chrome://extensions/`.
4. Включи **Режим разработчика (Developer mode)** в правом верхнем углу.
5. Нажми **Загрузить распакованное расширение (Load unpacked)** и выбери папку `pagemuncher/` (ту, где лежит `manifest.json`).
6. Закрепи иконку **PageMuncher** на панели расширений.

### Вариант 2: Сборка из исходников

Требуется **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Загрузи `dist/extension/` в `chrome://extensions/` через **Load unpacked** или используй `dist/pagemuncher-v<version>.zip`.

## Быстрый старт

1. Открой книгу в [Kindle Cloud Reader](https://read.amazon.com/) (оптимальна раскладка в 1 колонку, но 2-страничные развороты тоже автоматически разрезаются).
2. Нажми на иконку **PageMuncher** → задай лимит страниц (`0` = вся книга) → нажми **Запустить / продолжить захват**.
3. После завершения нажми **Открыть OCR Studio & Экспорт**.
4. Выбери язык OCR (например `English`, `Русский` или `English + Русский`) → нажми **Запустить OCR**.
5. Скопируй текст или экспортируй `.TXT`, `.MD`, **Searchable `.PDF`** или `.ZIP`.

## Структура проекта

```text
pagemuncher/
├── assets/fonts/           # Встроенный LiberationSans-Regular.ttf (SIL OFL 1.1) для Searchable PDF
├── docs/                   # Локализованные версии README (17 языков)
├── src/
│   ├── background/         # MV3 service worker (сообщения, вкладка Studio, значок)
│   ├── content/            # Селекторы Kindle (dom.js), перелистывание, захват и HUD
│   ├── popup/              # Интерфейс popup расширения
│   ├── studio/             # Встроенная локальная OCR Studio и экспорт
│   └── shared/             # IndexedDB, EPUB, очистка текста, Searchable PDF, Vision BYOK, i18n
│       └── locales/        # 18 встроенных JSON-файлов переводов интерфейса
├── test/                   # Автотесты на встроенном `node --test`
├── build.mjs               # Сборщик esbuild + генерация иконок, копирование WASM/локалей/шрифта
├── pack.mjs                # Упаковщик дистрибутивного ZIP-архива
└── manifest.json           # Chrome Manifest V3
```

## Лицензия

MIT — см. [LICENSE](../LICENSE) и [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

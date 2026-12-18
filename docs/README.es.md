# PageMuncher

**Extensión de Chrome gratuita, ilimitada y local (Manifest V3), alternativa a [TextMuncher](https://textmuncher.com/).**

**Idiomas:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Español** · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Disponible en Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Obtener en Microsoft Edge](../site/assets/edge-badge/es.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Registro de cambios](../CHANGELOG.md) · [Contribuir](../CONTRIBUTING.md) · [Avisos de terceros](../THIRD_PARTY_NOTICES.md) · [Licencia (MIT)](../LICENSE)

PageMuncher automatiza la captura de páginas en Kindle Cloud Reader y otros lectores web, ejecuta OCR en paralelo en el navegador con Tesseract.js v6 (WASM), extrae archivos EPUB directamente y exporta **TXT**, **Markdown**, **Searchable PDF** o archivos **ZIP** limpios — **sin límites de páginas, sin suscripciones, sin cuentas y sin telemetría**.

> **Aviso legal y de uso justo**
> Usa PageMuncher solo para estudio personal, toma de notas, accesibilidad y libros que poseas legalmente o tengas permiso para copiar. PageMuncher **no** elimina DRM ni descarga archivos de libros protegidos; automatiza la captura de pantalla de páginas ya renderizadas en tu navegador y ejecuta OCR local en tu equipo.

## Avisos legales y condiciones

PageMuncher se distribuye bajo la [licencia MIT](../LICENSE). Esta licencia se aplica al código fuente de PageMuncher, no a los documentos procesados por el software. Los componentes de terceros incluidos siguen bajo sus respectivas licencias; consulta [Avisos de terceros](../THIRD_PARTY_NOTICES.md).

Eres responsable de disponer de los derechos necesarios para acceder, capturar, reproducir, convertir y exportar cualquier documento que proceses. La posesión de una copia o una suscripción de lectura no otorga por sí sola derechos de reproducción o redistribución. No uses PageMuncher para infringir derechos de autor, infringir la ley aplicable o las condiciones de un servicio, eludir DRM u otros controles de acceso, saltarte restricciones de pago o de inicio de sesión, ni redistribuir contenido protegido sin autorización. PageMuncher no otorga derechos sobre los materiales que procesas.

Las políticas completas están publicadas en el sitio web del proyecto:

- [Política de privacidad](https://pagemuncher.org/privacy/)
- [Condiciones de uso](https://pagemuncher.org/terms/)

PageMuncher es independiente y no está afiliado, avalado ni autorizado por Amazon, Google, OverDrive ni otros operadores de sitios web o servicios. Los nombres de productos se utilizan únicamente para describir la compatibilidad. Los resultados de OCR pueden contener errores; verifica el texto importante y conserva los originales. El almacenamiento del navegador no es una copia de seguridad.

**EL SOFTWARE SE PROPORCIONA «TAL CUAL», SIN GARANTÍA DE NINGÚN TIPO, EXPRESA O IMPLÍCITA, INCLUIDAS, ENTRE OTRAS, LAS GARANTÍAS IMPLÍCITAS DE COMERCIABILIDAD, IDONEIDAD PARA UN FIN DETERMINADO Y NO INFRACCIÓN. EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEY, LOS AUTORES Y TITULARES DE LOS DERECHOS DE AUTOR NO SERÁN RESPONSABLES DE NINGUNA RECLAMACIÓN, DAÑO, PÉRDIDA DE DATOS U OTRA RESPONSABILIDAD QUE SURJA DEL SOFTWARE O DE SU USO.**

## PageMuncher frente a TextMuncher

| Característica | TextMuncher | PageMuncher |
| --- | --- | --- |
| Límite de páginas | 30 páginas gratis; Pro $9.99/mo o $48/yr | **Ilimitado (gratis para siempre)** |
| Cuenta / inicio de sesión obligatorio | Sí (para el flujo completo y Pro) | **No** |
| Motor OCR local | Tesseract.js (4 workers, 17 languages) | **Tesseract.js v6 (4–6 workers, 18 languages)** |
| Funciona completamente sin conexión | Requiere aplicación web (`textmuncher.com/extract`) | **Sí** (`eng` + `rus` incluidos sin conexión; otros 16 en caché en IndexedDB) |
| Captura automática en Kindle Cloud Reader | Sí | **Sí** (20 Amazon domains, 6 page-turn strategies, división de páginas dobles, LTR/RTL, reanudación) |
| Lectores web genéricos | No | **Sí** (teclado o CSS selector: Libby, Google Play Books, PDF web) |
| Extracción directa de EPUB | Sí (Structured / Raw) | **Sí** (Structured Markdown / Raw Plain Text) |
| Relectura de páginas dañadas (Quality Mode) | Nube de pago (Claude Vision) | **Optional BYOK** (desactivado por defecto: Ollama local, Gemini, OpenRouter, OpenAI, endpoint personalizado) |
| Formatos de exportación | Copiar, `.TXT`, Searchable `.PDF` | **Copiar (+ token count), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Idiomas de la interfaz | English | **18 UI languages** (detección automática + cambio manual) |
| Licencia | Proprietary | **MIT** |

## Características

- **Captura automática ilimitada en Kindle Cloud Reader (`read.amazon.*`)**
  - Admite los 20 dominios regionales de Amazon Kindle Cloud Reader.
  - Prueba varias estrategias de paso de página (eventos de teclado, clics del puntero, clics en los bordes) y selecciona la primera que produzca un cambio en la firma de píxeles.
  - Espera la decodificación de `<img>`, deduplica páginas mediante la huella de píxeles FNV-1a, permite reanudar mediante IndexedDB, divide automáticamente las páginas dobles de 2 páginas por el centro, admite LTR y RTL (manga/japonés) y captura la capa de texto nativa del lector de pantalla cuando está presente.
- **Modo de lector web universal**
  - Captura cualquier lector web con las teclas del teclado (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) o un CSS selector personalizado para el botón «Next».
- **OCR Studio local integrado**
  - 4 workers Tesseract.js v6 WASM en paralelo por defecto (configurables hasta 6).
  - Los modelos de idioma **English (`eng`)** y **Русский (`rus`)** están incluidos en la extensión para OCR 100 % sin conexión.
  - **16 idiomas adicionales** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) se descargan a demanda y se guardan en caché localmente en IndexedDB.
  - **Extracción directa de EPUB** (sin necesidad de OCR) mediante JSZip: `Structured (Markdown)` y `Raw Plain Text`.
  - **Importación manual** de capturas de pantalla (`PNG`, `JPG`, `WEBP`) y archivos `ZIP`.
- **Detector de daños + relectura Vision BYOK opcional**
  - Marca automáticamente las páginas OCR con baja confianza, texto corrupto o demasiado corto.
  - Opcionalmente vuelve a leer **solo las páginas marcadas** con tu propio modelo Vision (desactivado por defecto): **Ollama** local (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** o cualquier puerta de enlace compatible con OpenAI en Hybrid Mode (imagen + borrador OCR).
- **Exportación con un clic**
  - Copia el texto limpio al portapapeles (listo para ChatGPT / Claude / NotebookLM) con estimaciones de palabras, caracteres y tokens.
  - `.TXT` y `.MD` (Markdown) con eliminación de guiones de separación y limpieza de encabezados y pies de página de Kindle.
  - **Searchable `.PDF`** con capa de texto Unicode invisible (`Liberation Sans` TTF, incorporada mediante `pdf-lib` + `@pdf-lib/fontkit`, compatible con diacríticos latinos, cirílicos y bálticos) en tamaño Original, A4 o US Letter.
  - Archivo `.ZIP` con todas las imágenes de páginas y archivos de texto OCR.
- **18 idiomas de interfaz (sin conexión)**
  - El popup, OCR Studio y el HUD de captura están traducidos a 18 idiomas: inglés, ruso, letón, alemán, francés, español, italiano, portugués, neerlandés, polaco, checo, ucraniano, sueco, danés, noruego, finés, turco y japonés.
  - Detecta automáticamente `navigator.languages` en el primer inicio y ofrece un selector manual tanto en el popup como en el encabezado de OCR Studio (guardado en `chrome.storage.local`).

## Privacidad y permisos

- **Cero telemetría y cero servidores externos por defecto.** Todo permanece en IndexedDB de tu navegador.
- Las solicitudes de red externas ocurren **solo** cuando tú:
  1. Seleccionas uno de los 16 idiomas OCR no incluidos (descarga el `.traineddata.gz` de Tesseract una vez y lo guarda en caché localmente).
  2. Activas la relectura opcional con BYOK Vision AI (envía solo la imagen de la página marcada al endpoint que configures — o permanece 100 % local con Ollama).
- `host_permissions` cubre los 20 dominios `read.amazon.*` para la captura en Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) se solicitan solo si usas el modo de lector web universal o un endpoint de Vision API personalizado.

## Instalación (Chrome / Edge / Brave / Arc)

### Instalar desde Chrome Web Store

[![Disponible en Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Para Chrome, Brave, Arc, Vivaldi y otros navegadores Chromium. Las actualizaciones se instalan automáticamente.

### Instalación desde Microsoft Edge Add-ons

[![Obtener en Microsoft Edge](../site/assets/edge-badge/es.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Gratis, OCR en el dispositivo, 18 idiomas, sin cuenta.

### Opción 1: ZIP precompilado (recomendado)

1. Descarga `pagemuncher-v<version>.zip` desde [Releases](../../../releases).
2. Extráelo en una carpeta permanente (no borres esta carpeta — Chrome carga la extensión desde ella).
3. Abre `chrome://extensions/`.
4. Activa **Developer mode** (arriba a la derecha).
5. Haz clic en **Load unpacked** y selecciona la carpeta extraída `pagemuncher/` (la que contiene `manifest.json`).
6. Fija **PageMuncher** en tu barra de herramientas.

### Opción 2: compilar desde el código fuente

Requiere **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Carga `dist/extension/` en `chrome://extensions/` mediante **Load unpacked**, o distribuye `dist/pagemuncher-v<version>.zip`.

## Inicio rápido

1. Abre un libro en [Kindle Cloud Reader](https://read.amazon.com/) (el diseño de una columna es el más limpio, aunque las páginas dobles de 2 páginas se dividen automáticamente).
2. Haz clic en el icono **PageMuncher** → establece el máximo de páginas (`0` = libro completo) → haz clic en **Start / Resume Capture**.
3. Cuando termine la captura, haz clic en **Open OCR Studio & Export**.
4. Elige el idioma o los idiomas de OCR (por ejemplo, `English`, `Русский` o `English + Русский`) → haz clic en **Run OCR**.
5. Copia el texto o exporta `.TXT`, `.MD`, **Searchable `.PDF`** o `.ZIP`.

## Estructura del proyecto

```text
pagemuncher/
├── assets/fonts/           # LiberationSans-Regular.ttf incluida (SIL OFL 1.1) para Searchable PDF
├── docs/                   # Traducciones localizadas del README (17 idiomas)
├── src/
│   ├── background/         # service worker MV3 (mensajería, pestaña Studio, insignia)
│   ├── content/            # Selectores DOM de Kindle (dom.js), prueba de paso de página, captura y HUD
│   ├── popup/              # Interfaz del popup de la extensión
│   ├── studio/             # OCR Studio local integrado y mesa de exportación
│   └── shared/             # IndexedDB, EPUB, limpieza de texto, Searchable PDF, Vision BYOK, i18n
│
│       └── locales/        # 18 archivos JSON de traducción de interfaz incluidos
├── test/                   # Suite de pruebas nativa de Node (`node --test`)
├── build.mjs               # Empaquetador esbuild + empaquetador de iconos/vendor/idiomas/fuentes
├── pack.mjs                # Generador de archivos ZIP distribuibles
└── manifest.json           # Chrome Manifest V3
```

## Licencia

MIT — consulta [LICENSE](../LICENSE) y [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

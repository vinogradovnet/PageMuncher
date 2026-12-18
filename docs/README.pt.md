# PageMuncher

**Extensão gratuita, ilimitada e local para Chrome (Manifest V3), alternativa ao [TextMuncher](https://textmuncher.com/).**

**Idiomas:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · **Português** · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

[![Disponível na Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Obter no Microsoft Edge](../site/assets/edge-badge/pt.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Changelog](../CHANGELOG.md) · [Contributing](../CONTRIBUTING.md) · [Third-Party Notices](../THIRD_PARTY_NOTICES.md) · [Licença (MIT)](../LICENSE)

O PageMuncher automatiza a captura de páginas no Kindle Cloud Reader e em outros leitores web, executa OCR paralelo no navegador com Tesseract.js v6 (WASM), extrai arquivos EPUB diretamente e exporta **TXT**, **Markdown**, **Searchable PDF** ou arquivos **ZIP** limpos — **sem limite de páginas, sem assinaturas, sem contas e sem telemetria**.

> **Aviso legal e de uso justo**
> Use o PageMuncher apenas para estudo pessoal, anotações, acessibilidade e livros que você possui legalmente ou tem permissão para copiar. O PageMuncher **não** remove DRM nem baixa arquivos de livros protegidos; ele automatiza a captura das páginas já renderizadas no navegador e executa o OCR localmente no seu computador.

## Avisos legais e condições

O PageMuncher é distribuído sob a [Licença MIT](../LICENSE). Essa licença se aplica ao código-fonte do PageMuncher, não aos documentos processados pelo software. Os componentes de terceiros incluídos permanecem sob suas respectivas licenças; consulte [Avisos de terceiros](../THIRD_PARTY_NOTICES.md).

Você é responsável por ter os direitos necessários para acessar, capturar, reproduzir, converter e exportar qualquer documento que processar. A posse de uma cópia ou uma assinatura de leitura não concede, por si só, direitos de reprodução ou redistribuição. Não use o PageMuncher para infringir direitos autorais, violar a lei aplicável ou os termos de um serviço, contornar DRM ou outros controles de acesso, burlar restrições de pagamento ou login, ou redistribuir conteúdo protegido sem autorização. O PageMuncher não concede direitos sobre os materiais que você processa.

As políticas completas estão publicadas no site do projeto:

- [Política de Privacidade](https://pagemuncher.org/privacy/)
- [Termos de Uso](https://pagemuncher.org/terms/)

O PageMuncher é independente e não é afiliado, endossado ou autorizado pela Amazon, Google, OverDrive ou outros operadores de sites e serviços. Os nomes de produtos são usados apenas para descrever compatibilidade. Os resultados do OCR podem conter erros; verifique textos importantes e mantenha os originais. O armazenamento do navegador não é um backup.

**O SOFTWARE É FORNECIDO “COMO ESTÁ”, SEM GARANTIA DE QUALQUER TIPO, EXPRESSA OU IMPLÍCITA, INCLUINDO, MAS NÃO SE LIMITANDO ÀS GARANTIAS IMPLÍCITAS DE COMERCIALIZAÇÃO, ADEQUAÇÃO A UM DETERMINADO FIM E NÃO VIOLAÇÃO. NA MEDIDA MÁXIMA PERMITIDA PELA LEI, OS AUTORES E DETENTORES DOS DIREITOS AUTORAIS NÃO SE RESPONSABILIZAM POR RECLAMAÇÕES, DANOS, PERDA DE DADOS OU OUTRA RESPONSABILIDADE DECORRENTE DO SOFTWARE OU DE SEU USO.**

## PageMuncher vs TextMuncher

| Recurso | TextMuncher | PageMuncher |
| --- | --- | --- |
| Limite de páginas | 30 páginas grátis; Pro $9.99/mês ou $48/ano | **Ilimitado (grátis para sempre)** |
| Conta / login obrigatório | Sim (para o fluxo completo e o Pro) | **Não** |
| Motor de OCR local | Tesseract.js (4 workers, 17 idiomas) | **Tesseract.js v6 (4–6 workers, 18 idiomas)** |
| Funciona totalmente offline | Requer o aplicativo web (`textmuncher.com/extract`) | **Sim** (`eng` + `rus` incluídos offline; mais 16 em cache no IndexedDB) |
| Captura automática do Kindle Cloud Reader | Sim | **Sim** (20 domínios da Amazon, 6 estratégias de virar página, divisão de spreads, LTR/RTL, retomada) |
| Leitores web genéricos | Não | **Sim** (teclado ou seletor CSS: Libby, Google Play Books, PDFs web) |
| Extração direta de EPUB | Sim (Structured / Raw) | **Sim** (Structured Markdown / Raw Plain Text) |
| Releitura de páginas danificadas (Quality Mode) | Nuvem paga (Claude Vision) | **BYOK opcional** (desativado por padrão: Ollama local, Gemini, OpenRouter, OpenAI, endpoint personalizado) |
| Formatos de exportação | Copiar, `.TXT`, Searchable `.PDF` | **Copiar (+ contagem de tokens), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Idiomas da interface | Inglês | **18 idiomas de interface** (detecção automática + seleção manual) |
| Licença | Proprietária | **MIT** |

## Recursos

- **Captura automática ilimitada do Kindle Cloud Reader (`read.amazon.*`)**
  - Suporte a todos os 20 domínios regionais do Amazon Kindle Cloud Reader.
  - Teste automático da estratégia de virar página (eventos de teclado, cliques do ponteiro, cliques nas bordas) que seleciona a primeira estratégia que produz uma alteração na assinatura de pixels.
  - Aguarda a decodificação de `<img>`, remove páginas duplicadas pela impressão digital de pixels FNV-1a, permite retomar pelo IndexedDB, divide automaticamente spreads de 2 páginas na margem central, oferece suporte a LTR e RTL (mangá/japonês) e captura camadas de texto nativas do leitor de tela quando presentes.
- **Modo universal para leitores web**
  - Captura qualquer leitor web usando as teclas (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) ou um seletor CSS personalizado para o botão "Avançar".
- **Estúdio de OCR local integrado**
  - 4 workers Tesseract.js v6 WASM paralelos por padrão (configuráveis até 6).
  - Os modelos de idioma **inglês (`eng`)** e **russo (`rus`)** estão incluídos na extensão para OCR totalmente offline.
  - Outros **16 idiomas** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) são baixados sob demanda e armazenados em cache localmente no IndexedDB.
  - **Extração direta de EPUB** (sem necessidade de OCR) via JSZip: `Structured (Markdown)` e `Raw Plain Text`.
  - **Importação manual** de capturas de tela (`PNG`, `JPG`, `WEBP`) e arquivos `ZIP`.
- **Detector de danos + releitura Vision opcional com BYOK**
  - Sinaliza automaticamente páginas de OCR com baixa confiança, texto corrompido ou muito curto.
  - Opcionalmente, relê **apenas as páginas sinalizadas** usando seu próprio modelo Vision (desativado por padrão): **Ollama** local (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI** ou qualquer gateway compatível com OpenAI no Modo Híbrido (imagem + rascunho de OCR).
- **Exportação com um clique**
  - Copia o texto limpo para a área de transferência (pronto para ChatGPT / Claude / NotebookLM) com estimativas de palavras, caracteres e tokens.
  - `.TXT` e `.MD` (Markdown) com remoção de hifenização e limpeza de cabeçalhos/rodapés do Kindle.
  - **Searchable `.PDF`** com camada de texto Unicode invisível (fonte `Liberation Sans` TTF subconjunta via `pdf-lib` + `@pdf-lib/fontkit`, com suporte a latino, cirílico e diacríticos bálticos) no tamanho Original, A4 ou US Letter.
  - Arquivo `.ZIP` contendo todas as imagens das páginas e os arquivos de texto do OCR.
- **18 idiomas de interface (offline)**
  - O popup, o OCR Studio e o HUD de captura estão traduzidos em 18 idiomas: inglês, russo, letão, alemão, francês, espanhol, italiano, português, holandês, polonês, tcheco, ucraniano, sueco, dinamarquês, norueguês, finlandês, turco e japonês.
  - Detecta automaticamente `navigator.languages` na primeira execução e oferece um seletor manual no popup e no cabeçalho do OCR Studio (salvo em `chrome.storage.local`).

## Privacidade e permissões

- **Zero telemetria, zero servidores externos por padrão.** Tudo permanece no IndexedDB do navegador.
- Solicitações de rede externas ocorrem **somente** quando você executa explicitamente uma destas ações:
  1. Seleciona um dos 16 idiomas de OCR não incluídos (baixa o `.traineddata.gz` uma vez e o armazena em cache localmente).
  2. Ativa a releitura Vision AI opcional com BYOK (envia apenas a imagem da página sinalizada ao endpoint configurado — ou permanece 100% local com o Ollama).
- `host_permissions` cobrem os 20 domínios `read.amazon.*` para a captura do Kindle Cloud Reader.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) são solicitadas apenas se você usar o modo universal para leitores web ou um endpoint de API Vision personalizado.

## Instalação (Chrome / Edge / Brave / Arc)

### Instalar pela Chrome Web Store

[![Disponível na Chrome Web Store](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Para Chrome, Brave, Arc, Vivaldi e outros navegadores Chromium. As atualizações são instaladas automaticamente.

### Instalação a partir do Microsoft Edge Add-ons

[![Obter no Microsoft Edge](../site/assets/edge-badge/pt.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Gratuito, OCR no dispositivo, 18 idiomas, sem conta.

### Opção 1: ZIP pré-compilado (recomendado)

1. Baixe `pagemuncher-v<version>.zip` em [Releases](../../../releases).
2. Extraia para uma pasta permanente (não exclua esta pasta — o Chrome carrega a extensão a partir dela).
3. Abra `chrome://extensions/`.
4. Ative o **Modo de desenvolvedor (Developer mode)** no canto superior direito.
5. Clique em **Carregar sem compactação (Load unpacked)** e selecione a pasta `pagemuncher/` extraída (aquela que contém `manifest.json`).
6. Fixe o **PageMuncher** na barra de ferramentas.

### Opção 2: compilar a partir do código-fonte

Requer **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Carregue `dist/extension/` em `chrome://extensions/` por **Carregar sem compactação (Load unpacked)** ou distribua `dist/pagemuncher-v<version>.zip`.

## Início rápido

1. Abra um livro no [Kindle Cloud Reader](https://read.amazon.com/) (o layout de uma única coluna é o mais limpo, mas spreads de 2 páginas são divididos automaticamente).
2. Clique no ícone **PageMuncher** → defina o máximo de páginas (`0` = livro completo) → clique em **Iniciar / retomar captura**.
3. Quando a captura terminar, clique em **Abrir OCR Studio e exportar**.
4. Escolha o(s) idioma(s) do OCR (por exemplo, `English`, `Русский` ou `English + Русский`) → clique em **Executar OCR**.
5. Copie o texto ou exporte `.TXT`, `.MD`, **Searchable `.PDF`** ou `.ZIP`.

## Estrutura do projeto

```text
pagemuncher/
├── assets/fonts/           # LiberationSans-Regular.ttf incluído (SIL OFL 1.1) para Searchable PDF
├── docs/                   # Traduções localizadas do README (17 idiomas)
├── src/
│   ├── background/         # Service worker MV3 (mensagens, aba Studio, selo)
│   ├── content/            # Seletores DOM do Kindle (dom.js), teste de virada de página, captura e HUD
│   ├── popup/              # Interface popup da extensão
│   ├── studio/             # Estúdio de OCR local integrado e área de exportação
│   └── shared/             # IndexedDB, EPUB, limpeza de texto, Searchable PDF, Vision BYOK, i18n
│       └── locales/        # 18 arquivos JSON de tradução da interface incluídos
├── test/                   # Suíte de testes nativa do Node (`node --test`)
├── build.mjs               # Bundler esbuild + empacotamento de ícones/vendor/localizações/fontes
├── pack.mjs                # Gerador do ZIP distribuível
└── manifest.json           # Chrome Manifest V3
```

## Licença

MIT — consulte [LICENSE](../LICENSE) e [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

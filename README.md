# Site do Akalantos of Grimwell

Landing page pública (pt-BR e EN): status do servidor, história sem spoiler, reinos, classes, o que tem no jogo, tutoriais, ranking do playtest, novidades,
o Despertar, downloads e contato. O plano que criou o site foi arquivado (15/11): resumo e decisões em
[../docs/CORE/PLANOS_CONCLUIDOS.md › Landing page](../docs/CORE/PLANOS_CONCLUIDOS.md#landing-page); as regras que valem estão aqui.

HTML + CSS + JS puro, sem build. Publicado pelo GitHub Pages no repo público
`Project-Games505/Project-Games505.github.io` → **https://project-games505.github.io/**
(o repo do jogo é privado e o Pages grátis só publica repo público). A fonte fica aqui em `site/`; para
publicar, copie o conteúdo desta pasta para a raiz da `main` do repo público.
O jeito oficial é `tools/publish-site-downloads.ps1` (`-OnlySite` só sincroniza). **Nunca edite o repo público direto**: o sync espelha
`site/` na raiz e apaga o resto, então o que não estiver aqui some (o script recusa rodar nesse caso, e preserva o `CNAME` do domínio próprio).
Mudança de site vai por branch/PR do repo do jogo e entra no `dev` **antes** do próximo deploy.

## Mexer sem tocar em código

| O que | Arquivo | Campo |
|---|---|---|
| Estado do servidor | `status.json` | `estado`: `playtest` \| `online` \| `manutencao`; `jogadoresOnline` (número, só aparece com `online`); `versao`; `proximoDespertar` (data ISO ou `null`); `atualizadoEm` |
| E-mail de contato | `config.json` | `contato.email` — vazio mostra "E-mail do jogo em breve" |
| Discord | `config.json` | `contato.discord` — URL do convite; vazio mostra "em breve" |
| Downloads | `config.json` | `downloads.windows` / `downloads.android`: `url`, `versao`, `tamanho` — sem `url` o botão fica "Em breve" (ou "Pedir acesso" quando há e-mail) |
| Endereço público do AccountService (notícias e wiki do painel) | `config.json` | `api.url` — **https** do AccountService público (Caddy, ex.: `https://152-67-32-199.sslip.io`). Vazio: as Novidades vêm do `data/novidades.json` e a seção Wiki fica oculta. O AccountService precisa ter a origem do site em `Site:AllowedOrigins` (padrão já tem `https://project-games505.github.io` e `https://akalantosofgrimwell.com.br`, com e sem `www`) |
| Link "Minha conta" (menu e rodapé) | `config.json` | `conta.url` — **https** da área `/conta/` do AccountService público (ex.: `https://152-67-32-199.sslip.io/conta/`). Vazio: usa a mesma origem de `conta.exclusaoUrl` + `/conta/`; sem os dois, o link não aparece |
| Formulário de exclusão de conta | `config.json` | `conta.exclusaoUrl` — endereço **https** público do `excluir-conta.html` servido pelo AccountService (ADR-50). Vazio: `excluir-conta.html` daqui mostra só o pedido por e-mail |

**Exclusão de conta (Google Play):** o link a cadastrar na Play Console ("Exclusão de conta → URL") é
`https://project-games505.github.io/excluir-conta.html`. Ele explica o caminho pelo jogo e pela web e leva ao
formulário do AccountService quando `conta.exclusaoUrl` estiver preenchido.

Os botões de download podem apontar para um asset de Release do repo público (ex.:
`https://github.com/Project-Games505/Project-Games505.github.io/releases/download/v0.6.0/mmorpg3d.apk`).
O multiplayer continua restrito ao playtest pelo servidor; o modo offline é livre.

## Vitrine ("O que tem no jogo") e Novidades

Plano: [../docs/PLANO_VITRINE.md](../docs/CORE/PLANOS_CONCLUIDOS.md#vitrine-de-funcionalidades); auditoria e ganchos (rascunho para aprovação):
[../docs/VITRINE_FUNCIONALIDADES.md](../docs/VITRINE_FUNCIONALIDADES.md).

- `data/vitrine.json` e `data/novidades.json` são **gerados, não se editam à mão**: `python tools/gerar-vitrine.py` (da raiz do
  repositório) lê `docs/MINIGUIAS/*.md` e `docs/CHANGELOG.md`. `--check` só confere se os JSON commitados estão em dia.
- **Card novo ou texto de card:** edite o miniguia (bloco `<!-- vitrine -->` logo depois do título: `gancho`, `onde` (como achar ou começar) e `quando` (nível ou requisito), os dois obrigatórios se completo, 3 `topicos`,
  `foto` ou `foto-falta`, `estado: completo | em breve`) e rode o gerador. O título `# Miniguia:` fica na 1ª linha: o
  `MiniguiasTests` depende disso. A ordem dos cards está em `ORDEM`, no gerador.
- **Foto:** arquivo existente em `img/vitrine/`; sem foto, `foto-falta` descreve a cena e a landing mostra "foto: …".
  `foto-nota: provisória` / `ilustrativa` aparece como selo na foto.
- **Novidades:** as 8 seções `###` mais novas do CHANGELOG, mesmas regras da tela de Novidades do jogo (`WhatsNew.cs`):
  título sem o parêntese final, 1ª frase do 1º item (até 140 letras), `<!-- sem-tela -->` fica de fora. Só em português.
- **Inglês:** os cards em inglês estão em `js/i18n.js` (`VT_EN`, por `id` do miniguia). **Rascunho para revisão**
  (`EN_REVISADO = false`). Card novo sem entrada em `VT_EN` aparece em português no site em inglês.
- Sem os JSON (ou com erro), as duas seções ficam ocultas.
- Testes: `python -m unittest` (na raiz).

**Padrão:** o tema é a Sombra (escolha salva em `localStorage` vale depois). **Trailer:** volume inicial 30 %, entra com fade de ~1,2 s e o volume escolhido pela pessoa fica salvo (`volumeTrailer`).

**Cache:** `index.html` chama `css/style.css`, `js/i18n.js` e `js/main.js` com `?v=AAAAMMDDx`. Ao mudar qualquer um desses três, troque o `v` (o Pages deixa o navegador guardar os arquivos por ~10 min e a página nova ficava com script velho).

## Notícias e wiki pelo painel (sem deploy)

- Com `api.url` preenchido, a seção **Novidades** mostra as notícias publicadas no painel admin (**Conteúdo do site → Notícias**,
  `GET /news`); se não houver nenhuma publicada, ou a API estiver fora, volta para o `data/novidades.json` gerado do CHANGELOG.
- A seção **Wiki** (`#wiki`) lista as páginas publicadas no painel (`GET /wiki`) e abre o texto no lugar (`GET /wiki/{slug}`).
  Sem `api.url` (ou com a API fora) ela fica oculta. Conteúdo inicial: `backend/AccountService/Content/WikiSeed.cs`.
- Texto sempre com `textContent` (nunca HTML). Publicar no painel aparece aqui em até 1 min (cache da API).
- A vitrine **não** foi para o painel: continua gerada dos miniguias (`tools/gerar-vitrine.py`).

## Ranking sempre à vista, contador e gamificação (Frente 4)

- **Faixa fixa "Top 5 do reino"** (`#flutuante`): no PC, cartão no canto direito desde o topo (o título recolhe/abre); no
  celular, barra no rodapé da tela que abre o top 5 por cima. Links para `#ranking` e "Entre no top 100" (`#baixar`).
- **CTA "Baixar o jogo" que acompanha a rolagem**: some enquanto um botão de baixar de verdade está na tela (hero ou `#baixar`).
- **Fonte do ranking**: com `api.url`, `GET /ranking?top=20` do AccountService (ao vivo, cache 30 s); sem ela ou com a
  API fora, `data/ranking.json` como antes. A mesma resposta alimenta a tabela `#ranking` e a faixa fixa.
- **Contador animado no hero** (`#hero-contador`): `GET /stats/live` (online agora, ativos em 24 h, heróis no ranking,
  nível mais alto — só agregados). Sem API: heróis e nível mais alto saem do ranking e o online do `status.json`
  (só com `estado: online`). Item sem número fica oculto; "reduzir movimento" mostra o número direto.
- **Vitrine viva**: o card inclina de leve com o mouse e a foto anda com a rolagem (parallax). Desligado no toque e com
  "reduzir movimento".
- **Fragmentos do Grimório**: barrinha de leitura sob o topo; a cada marco de rolagem um trecho da história aparece
  (`MSG.fragments`, PT/EN, sem spoiler), com "Ler mais na wiki" quando a wiki carregou. Progresso no `localStorage`
  (`fragmentos`), sem conta.

## Ranking do playtest

- `data/ranking.json` é **gerado, não se edita à mão**: `.\tools\gerar-ranking-site.ps1 [-Api <AccountService>] [-ServiceKey <chave>] [-Top 20]`
  lê `GET /leaderboard/site` (X-Service-Key) e grava só nome do herói, classe, nível e Ascendido — sem login, e-mail, conta nem
  contas de teste (ADR-55). O site não chama a API (ela fica na tailnet); publique o site depois de gerar.
- JSON vazio mostra "Ninguém no ranking ainda"; sem o arquivo, "O ranking não carregou agora". Textos em `MSG.pt/en` (`rk*`) e `EN` (`rk.*`).
- Mapa completo (offline × online × site × contas de teste): [../docs/RANKING.md](../docs/RANKING.md).

## Textos e idiomas

- O pt-BR está no próprio `index.html` (atributos `data-i18n`). O inglês está em `js/i18n.js` (`EN`), com as
  mesmas chaves. Frases montadas pelo JS (classes, status, Grimório) ficam em `MSG.pt` / `MSG.en`.
- Nomes próprios seguem `docs/LIVROS_EN.md` (Aurora, Nocturna e Lúmen não traduzem).
- **Spoiler:** nunca escrever o nome do que dorme nem que o herói quebra a tranca (tabela abaixo; o Marcio é o dono
  do enredo e aprova texto novo de história).

### Regra de ouro de spoiler

| Pode mostrar | Não mostrar (só jogando) |
|---|---|
| "Algo dorme sob a Vila do Poço", frase *"dorme, e os ossos obedecem"* | O nome **Vëruthal** (no jogo "o nome que ninguém diz"; só lido no fim da main quest) |
| Dois reinos rivais (Aurora × Nocturna), Lúmen na lanterna | Quem é o Regente Velado, a verdade do Poço sem Fundo |
| Que o Guardião da Gruta é uma "tranca" | Que **o jogador** quebra a tranca (a culpa é do herói) |
| O Despertar existe como evento de servidor | Resultado/recompensas, o chefe final |

### Estrutura da página (rolagem narrativa, Luz ↔ Sombra)

A página alterna seções claras e escuras: **LUZ** (topo com vídeo da Vila, status do servidor ao vivo e "Baixar") →
Capítulo I, a Idade das Asas (dia vira noite ao rolar) → Capítulo II, a Vila do Poço (acolhedor) → Capítulo III, o
que dorme (**SOMBRA**: quase preto, nome tapado por ▮▮▮▮▮) → dois reinos lado a lado (Aurora × Nocturna, a escolha
sem o desfecho) → o que tem no jogo e classes → tutoriais (vitrine) → ranking → o Despertar (contagem/teaser) →
downloads (detecta o sistema) → contato → rodapé (créditos, licenças, versão, CHANGELOG). Seção nova entra no lugar
do tom dela (luz ou sombra), sem quebrar a alternância.

## Imagens

Em `img/`, já reduzidas (WebP ≤ 150 KB, teaser MP4 ≈ 4 MB). O teaser ilustrado do site tem 16 s, H.264/AAC, 1600 × 900, 24 fps, legendas PT/EN e pôster extraído aos 9,5 s. Usa as artes da vila e do Guardião de Ossos. A ondulação da água sugere o tremor sem revelar a criatura do Poço. O vídeo do menu do Unity permanece separado. `hero-vila.webp` é a captura da vila recortada sem a HUD.

## Testar local

```bash
cd site && python3 -m http.server 8765   # abrir http://localhost:8765
```

No celular (sem hover) a lanterna do Cap. III vagueia sozinha, desce com a rolagem e vai até o dedo quando ele encosta ou arrasta;
com mouse ela segue o ponteiro. Conferir desktop e celular, Luz/Sombra, PT/EN e "reduzir movimento" do sistema (desliga lanterna, tremor e
animações).

## SEO, Analytics (LGPD) e o que o Lucas ajusta depois

Tudo já nasce estruturado (canonical, `hreflang` `pt-BR`/`en`/`x-default`, Open Graph + Twitter Card 1200×630, JSON-LD `VideoGame` + `Organization`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `404.html`), e **analytics nasce 100 % DESLIGADO** até um ID ser preenchido em `site/config.json`:

| O que o Lucas ajusta depois | Onde mexer | Observação |
|---|---|---|
| Domínio canônico | `site/CNAME`, `site/config.json` (`seo.canonicalBase`), `site/index.html`, `site/robots.txt` + rodar `python tools/verificar-site.py --write-sitemap` | Hoje aponta para `https://akalantosofgrimwell.com.br` |
| Google Search Console | `site/config.json` → `seo.googleSiteVerification` (ou meta `<meta name="google-site-verification">` no `<head>` / TXT no DNS) | Vazio = nada é injetado |
| Analytics (Plausible recomendado ou GA4) | `site/config.json` → `analytics.provider` (`"plausible"` ou `"ga4"`), `plausibleDomain` ou `ga4MeasurementId` | **Recomendação: Plausible** (< 1 KB, sem cookies, pronto para LGPD). Enquanto vazio, **zero script externo, zero cookie e zero banner**; ao configurar, o banner PT/EN aparece com "Recusar" no mesmo peso de "Aceitar", respeitando Do-Not-Track/GPC. Prévia local do banner: `?consentPreview=1`. Eventos mínimos após aceite: `download_click` (`windows`/`android`), `lang_change` (`pt`/`en`), `vitrine_view`. |
| Textos e imagens de divulgação | `site/index.html` (PT-BR), `site/js/i18n.js` (EN), `site/img/` (WebP ≤ 150 KiB) | Manter regra anti-spoiler e paridade PT/EN; rodar `python tools/verificar-site.py` |

## Garantia de qualidade (QA web + mobile + Lighthouse)

```bash
# 1. Validação estática (spoiler, segurança, i18n, WebP <= 150 KiB, SEO, sitemap)
python tools/verificar-site.py

# 2. Validação estática + QA real em 6 viewports (360x640, 390x844, 412x915, 768x1024, 1280x720, 1920x1080) × PT/EN
python tools/verificar-site.py --qa --qa-out Builds/divulgacao/site-qa-latest
# (usa Node 20+ e Edge/Chrome headless via CDP, sem instalar dependências; em 127.0.0.1 a API remota é omitida salvo ?liveApi=1)

# 3. Lighthouse mobile (alvo: Perf >= 90, A11y >= 95, SEO = 100, Best Practices >= 95)
# Com o servidor local em site/ rodando (ex.: http://127.0.0.1:8765):
npx lighthouse http://127.0.0.1:8765/ --preset=perf --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless=new"
```

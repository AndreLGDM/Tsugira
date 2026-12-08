# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-08

## Onde estamos

- **Fases 1 a 8:** mescladas (a Fase 8, entrega, em #43). **Tag `v1.0.0` e release publicadas** no
  commit `cefb91c`, com o CI verde em `main`. Números em [`07-testes.md`](07-testes.md); checklist do
  edital com evidência em [`01-visao.md`](01-visao.md). Entrega em **2026-12-14**.
  **Repositório:** `AndreLGDM/Tsugira`.
- **Depois da tag, todos mesclados:**
  - #44: capturas `entrega-*` com o cabeçalho atual e F7-14 resolvido;
  - #45: painel do Menu no celular distinto do bloco de abertura (RNF-10 / CA-24);
  - #46: link do vídeo de demonstração no README e no [`08-entrega.md`](08-entrega.md);
  - #47: resumo da descrição no cartão, migração `V6` com as descrições novas da demonstração e
    P-26 ([cenários](cenarios/descricao-no-cartao.md)).
- **A `V6` já rodou no site publicado.** Conferido em 2026-12-08 pelo Playwright: o detalhe das
  quatro oportunidades mostra as frases novas, sem "Atualizada em", e a busca por "curso" traz as
  duas que são cursos, com o resumo no cartão.
- **Congelamento de código em 2026-12-11:** depois dessa data, só documentação.
- **Última fatia: encerramento da entrega** (branch `docs/encerramento`, só documentação). Inclui
  este estado e as notas da release `v1.1.0` em
  [`notas-da-release-v1.1.0.md`](notas-da-release-v1.1.0.md). Quem publica a release é o usuário.

## Vídeo de demonstração

- **Link:** <https://youtu.be/k5H6Dt8d4wc>, publicado como não listado, com 4 min 36 s, em 4K a
  60 fps, gravado no site publicado. O arquivo fica fora do repositório; o
  [`video/plano-b-admin.mp4`](video/plano-b-admin.mp4) continua como plano B do `ADMIN`.
- **Música de fundo:** a faixa tem reivindicação de direitos autorais no YouTube, sem impacto no
  vídeo hoje.

## Tarefas do usuário até 14/12

- A categoria "Educação financeira" do site publicado virou "Finanças pessoais" no vídeo (decisão
  do usuário); "Gestão financeira do negócio" continua.
- Memória no Northflank.
- Publicar a release `v1.1.0` com as notas revisadas.

## Depois de 14/12

- **Site e banco:** tirar do ar ou manter o site publicado (Netlify) e o banco (Northflank). A
  decisão é do usuário, na época.
- **Segredos:** apagar o secret group `tsugira-api` do Northflank (banco, `JWT_SECRET`,
  `ADMIN_SENHA`, `DEMO_SENHA` e SMTP) junto com o serviço; se o site continuar no ar, trocar os
  valores em vez de apagar, porque o backend não sobe sem eles.
- **Dependabot:** reativar: tirar o `open-pull-requests-limit: 0` de
  [`.github/dependabot.yml`](../.github/dependabot.yml) e religar os PRs automáticos de segurança no
  repositório.
- **Senha do ADMIN publicado:** trocar por "Meus dados" (FV-9), depois da avaliação.
- **`tsugira_dev`:** recriar com a demonstração (`DEMO_ATIVA=true`).
- **Música do vídeo:** se o detentor mudar a política no YouTube, trocar a faixa só no áudio, sem
  mexer na imagem.

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do #42.
- Pendências da descrição no cartão: no corpo do #47 (itens 4, 10 e 11 dos cenários, termo buscado
  fora do trecho visível, "…" duplicado, `V6` sem filtro pelas contas da demonstração).
- Histórico das categorias: só gravado, sem tela de consulta (registrado no `08-entrega.md`).
- Pasta local `music/` (faixa do vídeo) não rastreada; não entra no repositório.
- `02-requisitos.md`, `03-seguranca.md`, `classes.md` e `06-rastreabilidade.md` mantêm no grafo os
  nós anteriores à Fase 8 (grandes demais para um extrator).
- Skills `security-baseline`, `react-components` e `criterios-do-andre` editadas só localmente
  (`.claude/` está no `.gitignore`).

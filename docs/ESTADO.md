# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-07

## Onde estamos

- **Fases 1 a 8:** mescladas (a Fase 8, entrega, em #43). **Tag `v1.0.0` e release publicadas** no
  commit `cefb91c`, com o CI verde em `main`. Números em [`07-testes.md`](07-testes.md); checklist do
  edital com evidência em [`01-visao.md`](01-visao.md). Entrega em **2026-12-14**.
  **Repositório:** `AndreLGDM/Tsugira`.
- **Depois da tag:** #45 (RNF-10 / CA-24, painel do Menu no celular distinto do bloco de abertura) e
  #44 (capturas `entrega-*` com o cabeçalho atual, F7-14 resolvido; mesclado por squash, sem o vídeo
  local reprovado no histórico).
- **Branch `docs/link-video`: PR #46 aberto, aguardando a aprovação do usuário.** Cita o vídeo de
  demonstração no README e no [`08-entrega.md`](08-entrega.md). Não muda código.

## Vídeo de demonstração

- **Link:** <https://youtu.be/k5H6Dt8d4wc>, não listado, 4 min 36 s, 4K a 60 fps, gravado no site
  publicado. O arquivo fica fora do repositório; o
  [`video/plano-b-admin.mp4`](video/plano-b-admin.mp4) continua como plano B do `ADMIN`.
- **Música de fundo:** é uma faixa com reivindicação de direitos autorais no YouTube, sem impacto
  no vídeo. Se o detentor mudar a política, a faixa pode ser trocada só no áudio, sem mexer na
  imagem.

## Próximo passo, na ordem do usuário (2026-12-07)

**PR da busca:** descrição no cartão de oportunidade, cortada em 2 linhas com reticências, abaixo do
título (busca, "Minhas oportunidades" e onde mais o cartão aparece; conferir em 360 px, zoom de 200%
e ordem de leitura); as quatro descrições das oportunidades de demonstração no `DemoInicializador`
(mostrar as frases ao usuário antes de mudar e dizer como aplicar em produção); decisão P- em
`02-requisitos.md` e na rastreabilidade: o público prioritário orienta a busca e o destaque (RF-17),
mas não trava a inscrição. O selo "Para mulheres" não muda.

## Tarefas do usuário

- A categoria "Educação financeira" do site publicado virou "Finanças pessoais" no vídeo (decisão
  do usuário); "Gestão financeira do negócio" continua.
- Memória no Northflank; recriar o `tsugira_dev`; trocar a senha do ADMIN publicado depois da
  avaliação, por "Meus dados" (FV-9).

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do #42.
- Histórico das categorias: só gravado, sem tela de consulta (registrado no `08-entrega.md`).
- Pasta local `music/` (faixa do vídeo) não rastreada; não entra no repositório.
- `02-requisitos.md`, `03-seguranca.md`, `classes.md` e `06-rastreabilidade.md` mantêm no grafo os
  nós anteriores à Fase 8 (grandes demais para um extrator).
- Skills `security-baseline`, `react-components` e `criterios-do-andre` editadas só localmente
  (`.claude/` está no `.gitignore`).

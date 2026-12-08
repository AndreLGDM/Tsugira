# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-08

## Onde estamos

- **Fases 1 a 8:** mescladas (a Fase 8, entrega, em #43). **Tag `v1.0.0` e release publicadas** no
  commit `cefb91c`, com o CI verde em `main`. Números em [`07-testes.md`](07-testes.md); checklist do
  edital com evidência em [`01-visao.md`](01-visao.md). Entrega em **2026-12-14**.
  **Repositório:** `AndreLGDM/Tsugira`.
- **Depois da tag:** #45 (RNF-10 / CA-24, painel do Menu no celular distinto do bloco de abertura),
  #44 (capturas `entrega-*` com o cabeçalho atual, F7-14 resolvido; mesclado por squash, sem o vídeo
  local reprovado no histórico) e #46 (link do vídeo de demonstração no README e no
  [`08-entrega.md`](08-entrega.md); `music/` no `.gitignore`).
- **Branch `feat/descricao-no-cartao`: PR aberto (#47), aguardando o CI e o merge do usuário.**

## Vídeo de demonstração

- **Link:** <https://youtu.be/k5H6Dt8d4wc>, não listado, 4 min 36 s, 4K a 60 fps, gravado no site
  publicado. O arquivo fica fora do repositório; o
  [`video/plano-b-admin.mp4`](video/plano-b-admin.mp4) continua como plano B do `ADMIN`.
- **Música de fundo:** é uma faixa com reivindicação de direitos autorais no YouTube, sem impacto
  no vídeo. Se o detentor mudar a política, a faixa pode ser trocada só no áudio, sem mexer na
  imagem.

## Fatia da descrição no cartão (PR #47)

- **Entrou:** campo `resumo` (até 140 caracteres, `Oportunidade.resumoDaDescricao()`) na busca e em
  "Minhas oportunidades"; o cartão o mostra em até 2 linhas, abaixo do título; migração `V6` com as
  quatro descrições novas da demonstração (só onde o texto é exatamente o antigo, sem `editada_em`);
  P-26 (inscrição fora do público prioritário). Decisões em
  [`cenarios/descricao-no-cartao.md`](cenarios/descricao-no-cartao.md).
- **No site publicado:** a `V6` roda sozinha na próxima implantação; não há passo manual.
- **Pendências no corpo do PR:** itens 4, 10 e 11 dos cenários; termo buscado fora do trecho
  visível; texto só de pontuação vira "…"; "…" duplicado no corte; a `V6` sem filtro pelas contas
  da demonstração.
- Diagrama e matriz feitos pelo orquestrador: o `uml-architect` e o `security-architect` (Fable)
  estão sem cota até 12/12.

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

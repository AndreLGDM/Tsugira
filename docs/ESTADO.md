# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-07

## Onde estamos

- **Fases 1 a 8:** mescladas (a Fase 8, entrega, em #43). **Tag `v1.0.0` e release publicadas** no
  commit `cefb91c`, com o CI verde em `main`. Números em [`07-testes.md`](07-testes.md); checklist do
  edital com evidência em [`01-visao.md`](01-visao.md). Entrega em **2026-12-14**.
  **Repositório:** `AndreLGDM/Tsugira`.
- **#45 mesclado:** RNF-10 / CA-24, o painel do Menu abaixo de 768 px com fundo próprio, borda
  dourada e sombra escura, distinto do bloco de abertura da página inicial.
- **Branch `docs/video-demonstracao`: PR #44 aberto, aguardando a aprovação do usuário.** Leva as
  capturas `entrega-*` refeitas com o cabeçalho atual e o F7-14 resolvido. Não muda código. Mesclar
  com **Squash and merge**: um commit antigo da branch adicionou e outro apagou o vídeo local não
  aprovado, e o squash impede que ele chegue ao histórico da `main`.
- **Vídeo de demonstração:** o gravado no ambiente local não foi aprovado e saiu do PR. O vídeo
  final, gravado no site publicado, fica fora do repositório. O
  [`video/plano-b-admin.mp4`](video/plano-b-admin.mp4) fica como reserva.

## O que o PR #44 entrega

- 13 capturas `img/entrega-*` refeitas no site publicado com o cabeçalho da Fase 8; as de Ajuda e
  Indicadores em 360 px saíram iguais às anteriores (nessa largura o cabeçalho é o botão "Menu").
- F7-14 resolvido: o selo do Netlify foi desligado no painel e sumiu do site.
- Conta órfã `percurso.fase8@example.com` desativada pelo usuário ([`cenarios/fase-7.md`](cenarios/fase-7.md)).

## Próximos passos, na ordem do usuário (2026-12-07)

1. **PR do link do YouTube:** o vídeo final do caminho feliz vai para o README e o `08-entrega.md`;
   a cópia local `docs/video/demonstracao-caminho-feliz.mp4` (não rastreada) é apagada.
2. **PR da busca:** descrição no cartão de oportunidade, cortada em 2 linhas; as quatro descrições
   das oportunidades de demonstração (mostrar as frases ao usuário antes de mudar e dizer como
   aplicar em produção); decisão P- sobre o público prioritário não travar a inscrição. O selo
   "Para mulheres" não muda.

## Tarefas do usuário

- A categoria "Educação financeira" do site publicado virou "Finanças pessoais" no vídeo (decisão
  do usuário); "Gestão financeira do negócio" continua.
- Memória no Northflank; recriar o `tsugira_dev`; trocar a senha do ADMIN publicado depois da
  avaliação, por "Meus dados" (FV-9).

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do #42.
- Histórico das categorias: só gravado, sem tela de consulta (registrado no `08-entrega.md`).
- `02-requisitos.md`, `03-seguranca.md`, `classes.md` e `06-rastreabilidade.md` mantêm no grafo os
  nós anteriores à Fase 8 (grandes demais para um extrator).
- Skills `security-baseline`, `react-components` e `criterios-do-andre` editadas só localmente
  (`.claude/` está no `.gitignore`).

# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-07

## Onde estamos

- **Fases 1 a 8:** mescladas (a Fase 8, entrega, em #43). **Tag `v1.0.0` e release publicadas** no
  commit `cefb91c`, com o CI verde em `main`. Números em [`07-testes.md`](07-testes.md); checklist do
  edital com evidência em [`01-visao.md`](01-visao.md). Entrega em **2026-12-14**.
  **Repositório:** `AndreLGDM/Tsugira`.
- **Branch `docs/video-demonstracao`: PR aberto, aguardando a aprovação do usuário.** Leva o vídeo de
  demonstração do caminho feliz, as capturas `entrega-*` refeitas com o cabeçalho atual e o F7-14
  resolvido. Não muda código.

## O que este PR entrega

- [`video/demonstracao-caminho-feliz.mp4`](video/demonstracao-caminho-feliz.mp4) (3 min, 1280 px):
  visitante, cadastro e análise da organização, aprovação e categoria pelo `ADMIN`, publicação,
  inscrição da cidadã e aceite. Gravado no ambiente local, com o `ADMIN` de teste só no processo e
  no schema `tsugira_test`; citado no README e no [`08-entrega.md`](08-entrega.md#vídeo-de-demonstração).
- 13 capturas `img/entrega-*` refeitas no site publicado com o cabeçalho da Fase 8; as de Ajuda e
  Indicadores em 360 px saíram iguais às anteriores (nessa largura o cabeçalho é o botão "Menu").
- F7-14 resolvido: o selo do Netlify foi desligado no painel e sumiu do site; a conta órfã
  `percurso.fase8@example.com` foi desativada pelo usuário ([`cenarios/fase-7.md`](cenarios/fase-7.md)).

## Tarefas do usuário

- Memória no Northflank; recriar o `tsugira_dev`; trocar a senha do ADMIN publicado depois da
  avaliação, por "Meus dados" (FV-9).

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do #42.
- Histórico das categorias: só gravado, sem tela de consulta (registrado no `08-entrega.md`).
- `02-requisitos.md`, `03-seguranca.md`, `classes.md` e `06-rastreabilidade.md` mantêm no grafo os
  nós anteriores à Fase 8 (grandes demais para um extrator).
- Skills `security-baseline`, `react-components` e `criterios-do-andre` editadas só localmente
  (`.claude/` está no `.gitignore`).

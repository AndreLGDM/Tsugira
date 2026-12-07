# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-07

## Onde estamos

- **Fase 5 (construção) e Fase 6 (integração):** mescladas (a 6 em #41).
- **Fase 7 (verificação):** branch `feat/fase-7`, **PR aberto aguardando o CI e o merge do usuário**.
  `/gate` da rodada 2 verde: backend 2469 testes (0 falhas, 98,5 % de linhas em service + controller),
  frontend 2772 testes (99,03 %), lint limpo. Números em [`07-testes.md`](07-testes.md); checklist
  do edital marcado com evidência em [`01-visao.md`](01-visao.md); auditoria em
  [`auditoria-fase-7.md`](auditoria-fase-7.md); cenários em [`cenarios/fase-7.md`](cenarios/fase-7.md).
- **Repositório:** `AndreLGDM/Tsugira`. Entrega em **2026-12-14**.

## Próximos passos (depois do merge)

1. Percurso no site publicado ([ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md)): uma
   requisição de data extrema depois do deploy; busca por BPC, Bolsa Família, auxílio e CadÚnico.
2. `/graphify . --update` (reextração dos documentos), se ainda não rodou.
3. `/entrega` (Fase 8): README de entrega, `08-entrega.md`, tag e release (só com a entrega aprovada
   e o CI verde em `main`).

## Tarefas do usuário, em paralelo

- Selo do Netlify.
- Memória no Northflank.
- Recriar o `tsugira_dev` (passo a passo já enviado).
- Conferir as metas da ONU em [`01-visao.md`](01-visao.md).
- Trocar a `ADMIN_SENHA` depois da avaliação, pela tela "Meus dados" (FV-9: a variável só é lida
  quando a conta é criada).

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do PR.
- Pendências que não bloqueiam: lista no corpo do PR e em [`auditoria-fase-7.md`](auditoria-fase-7.md).
- Skills `security-baseline` e `react-components` editadas só localmente (`.claude/` está no `.gitignore`).

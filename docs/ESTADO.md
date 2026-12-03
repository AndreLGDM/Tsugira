# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-03

## Onde estamos

- **Fase atual:** 5 — Construção. Fatias 1 (#15) e 2 (#23), PR de senhas (#21) e PR 4 (#22)
  mesclados.
- **Fatia 3 (categorias, CRUD 1) começando** na branch `feat/categorias`. Já entraram nela as
  respostas do usuário ao PR #23: o aviso de privacidade próprio do cadastro de organização (RS-31)
  e o `Table` fora das listas de componentes.
- **Repositório:** `AndreLGDM/tsugira`. A cópia local `backup/fatia-2-gate9` pode ser apagada.

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 a 4 — Planejamento | até 3/12 | entregues e mescladas em 1/12 |
| 5 — Construção | 4 a 9/12 (meta: 7/12) | fatias 1 e 2 mescladas; faltam as fatias 3 a 6 |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Meta do usuário (2026-12-03):** fatias 3 a 6 prontas até **07/12** e publicação (Netlify +
Northflank, ADR-037) em **08/12**.

**Modo de trabalho (2026-12-03):**
- **Por fatia:** cenários e resumo do plano, uma única aprovação do usuário, construção sem
  perguntas, `/gate` e PR.
- **No `/gate`:** cada revisor lista tudo na primeira rodada, e as correções vão num lote só.
- **Depois do contrato:** `test-writer`, `backend-dev` e `frontend-dev` trabalham em paralelo.
- **Critério obrigatório de tela:** a skill `criterios-do-andre`.
- **Teste no navegador antes do PR é de Claude** (desde a fatia 3): Playwright MCP em 360 e
  1280 px, fluxos novos de ponta a ponta, resumo e capturas no PR (passo 1a do `/gate`).
- **Grafo:** só `graphify update .` em cada fatia; a reextração dos documentos fica para o fim da
  fatia 6.

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 3/12: adiantado. A fatia 2 foi mesclada antes do início previsto da Fase 5.

## Decisões do usuário

- Fases 0 a 4: registradas em `01-visao.md`, `02-requisitos.md`, `03-seguranca.md` e nos ADR-001 a
  ADR-024. Nome Tsugira (ADR-028).
- **`.env`:** o usuário cria e edita; ninguém mais o lê nem o edita.
- **Git:** nunca `reset --hard`, `checkout --` nem `clean` com alterações não commitadas sem
  perguntar; reposicionar branch com `git stash` antes.
- **Ordem da Fase 5:** essenciais, depois importantes, por último o desejável. Nenhum RF é cortado.
- **Mudança só de apresentação** (inclusive um componente novo, como o `Toast`) entra no máximo na
  lista de componentes de `classes.md`, sem diagrama de sequência nem matriz.
- **Sucesso passageiro vai num `Toast`.** Erros e avisos que pedem ação ficam fixos num `Alert`.
- **Publicação, Fase 8 (ADR-037, substitui o ADR-035):** frontend no Netlify com proxy de `/api/*`;
  API e MySQL 8.4 no Northflank (Developer Sandbox, US Central). Dockerfile, `netlify.toml` e perfil
  de produção só em 08/12; nenhum recurso criado sem confirmação; o usuário digita o `.env` no painel.
- Esqueci minha senha (fluxo completo), o RF-05 com confirmação e a página "Como funciona": fatia 6.
  Paginação e filtro de cidade: fatia 4. Próximo passo depois da inscrição: fatia 5.
- Fase 6: S5 (colar uma data em outro formato) e o resumo de erros no topo dos formulários.
- **Respostas ao PR #23 (2026-12-03):** o aviso de privacidade da organização fala dos dados da
  organização e do responsável, para análise e publicação (texto no RS-31); o `Table` sai das
  listas; a conta de teste do `ux-reviewer` pode ser apagada.

## Perguntas em aberto para o usuário

- Ainda da Fase 1: conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU.
- RR-23 e CN-7 (do PR #23): o usuário responde depois; seguir sem eles.
- A conta de teste `ux.revisor.1796277894@exemplo.com` ainda existe em `tsugira_dev`: apagar
  exige a senha do `tsugira_app`, que só o usuário tem.

## Próximo passo exato

1. `/feature categorias` (fatia 3), na branch `feat/categorias`, que já existe.
2. Metas: fatias 3 a 6 até 07/12 e publicação em 08/12 (ADR-037).

## Bloqueios

Nenhum.

## Pendências técnicas conhecidas

- **Sugestões do `/gate` da fatia 2 que não foram feitas** (estão no corpo do PR #23):
  - a mensagem de saída é a mesma para falha de rede e erro 500, e diz "conexão" onde o resto da
    tela diz "internet";
  - não há caminho de ajuda quando a saída continua falhando;
  - o `disabled` do `Button` tira o foco enquanto carrega;
  - o favicon existe só em SVG;
  - o efeito `refazendo` está duplicado em duas páginas;
  - a tela recusa IPv6 e portas acima de 65535, o que é mais rígido que a API.
- Deixados para a fatia que precisar: tratamento de `HandlerMethodValidationException` e a rota `*`.
- Uma sessão antiga pode ter o PATH sem `gh` e sem `mysql`. Nesse caso, usar o caminho completo.
- **`ux-reviewer` em todo `/gate`:** comparar com NBR 17225, NBR 17060, eMAG e gov.br, depois WCAG, depois NN/g e Baymard (sem GOV.UK; decisão de 2026-12-03) e preencher pelo Playwright
  o formulário inteiro, primeiro errado e depois certo. Safari e iPhone não foram testados.

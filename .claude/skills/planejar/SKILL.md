---
name: planejar
description: Executa uma fase de planejamento (1 descoberta, 2 segurança, 3 UML, 4 arquitetura) e para para aprovação do usuário.
disable-model-invocation: true
argument-hint: [fase: 1 | 2 | 3 | 4]
---

Execute a fase de planejamento "$ARGUMENTS" e **somente ela**. Sem argumento, use a próxima fase
pendente segundo `docs/ESTADO.md`. Nenhuma linha de código de produção é escrita aqui.

## Antes de começar

1. Leia `docs/ESTADO.md` e consulte o grafo (`graphify query`) sobre a fase.
2. Confirme que a fase anterior está **aprovada pelo usuário e com o PR mesclado**. Se não
   estiver, pare e diga o que falta.
3. Crie a branch a partir de `main` atualizada: `docs/fase-<n>-<nome>` (skill `git-workflow`).

## A fase

| Fase | Agent | Entregas |
|---|---|---|
| **1 Descoberta** | `product-analyst` | `docs/01-visao.md` (problema, ODS com metas conferidas na fonte oficial da ONU, público, impacto, checklist do edital) e `docs/02-requisitos.md` (RF-xx, RNF-xx, histórias com critérios de aceitação). Antes de acionar o agent, confirme com o usuário se a proposta da seção 1 de `PROMPT_CLAUDE_CODE.md` está mantida |
| **2 Segurança** | `security-architect` | `docs/03-seguranca.md` (ativos, atores, fluxos, STRIDE por fluxo, RS-xx com teste associado), ADRs de autenticação e de armazenamento do token, skill `security-baseline` alinhada aos RS-xx aprovados |
| **3 UML** | `uml-architect` | `docs/04-uml/` completo (casos de uso, atividades, classes, um arquivo de sequência por caso de uso, ER) e `docs/06-rastreabilidade.md` iniciada |
| **4 Arquitetura** | `uml-architect` e depois `db-engineer` | `docs/05-arquitetura.md` (camadas, versões fixadas, lista de endpoints, backlog de fatias verticais ordenado), `docs/06-rastreabilidade.md` completa, primeira migração Flyway e `.env.example` (o banco já é criado por `db/criar-banco.sql`; sem Docker, ADR-002) |

No prompt de cada agent, informe: a fase, os documentos de entrada já aprovados, as entregas da
tabela, e a regra de consultar o grafo antes de abrir arquivos.

## Ao terminar

1. Revise o que o agent produziu contra a seção correspondente de `PROMPT_CLAUDE_CODE.md`
   (seção 11 para a Fase 2, seção 12 para a Fase 3) e contra o checklist do edital. Na Fase 2 e
   em diante, acione `security-reviewer` para conferir a coerência com os RS-xx.
2. Decisões questionáveis viram ADR em `docs/decisoes/`.
3. Atualize `docs/ESTADO.md` e o grafo (`/graphify . --update`).
4. Commits `docs:` na branch; acione `docs-release` para abrir o PR com o template.
5. **Pare.** Apresente um resumo das entregas, as decisões tomadas e as perguntas em aberto, e
   peça a aprovação do usuário. Não comece a fase seguinte.

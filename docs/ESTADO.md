# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Toda sessão nova começa com `/retomar`.

**Atualizado em:** 2026-12-01

## Onde estamos

- **Fase atual:** 1 — Descoberta, **concluída e aprovada** (PR #7 mesclado em 1/12). A próxima é
  a Fase 2 — Segurança.
- **Fatia atual:** nenhuma (a construção só começa na Fase 5).
- **Repositório:** `AndreLGDM/ponte-transforma-futuros` (privado) no GitHub.
- **Fase 0:** concluída; PRs #1 (bootstrap) e #6 (grafo) mesclados em `main`.

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 — Descoberta | — | entregue em 1/12 |
| 2 a 4 — Segurança, UML e Arquitetura | até 3/12 | a fazer |
| 5 — Construção | 4 a 9/12 | a fazer |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 1/12: dentro do prazo.

## Concluído na Fase 1

- [`01-visao.md`](01-visao.md): problema, solução, ODS 10 (metas 10.2 e 10.3) e ODS 5 (metas 5.b
  e 5.a), público-alvo, impacto esperado, fora de escopo e checklist do edital com 9 itens.
- [`02-requisitos.md`](02-requisitos.md): 27 RF, 8 RNF, uma história por RF e 140 critérios de
  aceitação. Prioridades: 20 RF essenciais (110 critérios), 6 importantes (28) e 1 desejável (2).
- Os três CRUDs do edital: `Categoria` (`ADMIN`), `Oportunidade` (`ORGANIZACAO` aprovada) e
  `Inscricao` (`CIDADAO`; a `ORGANIZACAO` altera o status).
- ADR-004 (catálogo sem mapa geográfico), ADR-005 (cancelar inscrição remove o registro),
  ADR-006 (quebras de linha em LF) e ADR-007 (exclusão da própria conta).

## Decisões do usuário

- Portão da Fase 0: proposta "Ponte" mantida; stack mantida; ADR-001, ADR-002 e ADR-003; nenhum
  commit ou PR leva atribuição a IA; plugins `feature-dev` e `pr-review-toolkit` desativados.
- Fase 1: ADR-004, ADR-005 e ADR-007 aprovados. P-1 a P-8 decididas: valem as opções da tabela
  em [`02-requisitos.md`](02-requisitos.md#pontos-decididos-pelo-usuário); em P-3, a pessoa
  pode excluir a própria conta (RF-27).
- **Economia de cota:** cada agent tem `model` no frontmatter e a extração semântica do graphify
  roda em subagent `sonnet` (lista no `CLAUDE.md`). Os orquestradores rodam no modelo da sessão.
- **Ordem de construção da Fase 5:** requisitos essenciais primeiro, depois os importantes e por
  último o desejável (tabela em [`02-requisitos.md`](02-requisitos.md#prioridades)). Nenhum RF
  nem critério é cortado.
- As hipóteses H1 a H3 da visão continuam "a validar"; o usuário traz os números. Não inventar
  estatísticas.
- Nas Fases 1 a 4, o grafo é atualizado **uma única vez ao fim de cada fase**, só com os
  documentos alterados e sem editar nós à mão. Se o graphify recusar a gravação, vale a regra da
  trava no `CLAUDE.md`.
- ADR-006: quebras de linha em LF pelo `.gitattributes`.

## Próximo passo exato

1. Usuário mescla o PR da branch `chore/mysql-instalado`.
2. `/retomar` e então `/planejar 2` (Segurança: `docs/03-seguranca.md`).

## Bloqueios

Nenhum. O **MySQL 8.4.9** está instalado e rodando no Windows desde 1/12 (serviço `MySQL84`,
início automático, porta 3306, `bin` no PATH).

- Na Fase 4 (prazo: 3/12), **o próprio usuário** executa
  `mysql -u root -p -e "source db/criar-banco.sql"` e copia a senha gerada de `ponte_app` para o
  `.env`. O script não é executado antes disso nem por agent: a senha de `root` nunca é pedida.

## Perguntas em aberto para o usuário

- Conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU Brasil citados em
  `01-visao.md`: a conferência automática comparou os textos, mas não exibiu a página.

## Pendências técnicas conhecidas

- `db/criar-banco.sql` nunca foi executado: validar na Fase 4, contra o MySQL 8.4.9. Se o Flyway
  pedir um privilégio que `ponte_app` não tem, ajustar o script, nunca usar `root`.
- O CI usa a imagem `mysql:8`, sem a versão menor: fixar em `mysql:8.4` na Fase 4, quando as
  versões exatas são registradas, para o CI rodar a mesma série da máquina local.
- Os jobs de backend e frontend do CI só fazem algo quando `backend/pom.xml` e
  `frontend/package-lock.json` existirem; precisam ser validados na primeira fatia. Os PRs #2 a
  #5 do Dependabot (versões das actions) foram mesclados em 1/12.
- Fase 2: escolher a ferramenta de verificação de vulnerabilidades do backend no CI; numerar como
  RS-xx o usuário de banco de privilégio mínimo; definir regras de senha, sessão e a criação
  segura da conta `ADMIN` (RF-01, RF-04, RNF-08); avaliar o risco da pergunta P-7 e a
  confirmação por senha da exclusão de conta (RF-27).
- `.env.example`, `backend/` e `frontend/` nascem nas Fases 4 e 5.
- Não foi confirmado se `ponytail:ponytail` e `frontend-design:frontend-design` são de fato
  pré-carregadas pelo campo `skills` dos agents de código; testar na primeira fatia.
- O Context7 está instalado, mas ainda pede autenticação (`/mcp`).
- Grafo: os ajustes feitos depois da atualização da Fase 1 (RF-27, prioridades, ADR-007, este
  arquivo e o `CLAUDE.md`) entram na extração semântica do fim da Fase 2. As 45 arestas de
  `.claude/agents/` perdidas no PR #6 não foram reextraídas, por decisão do usuário. O hook de
  checkout do graphify regrava `graph.html` ao trocar de branch: regenerar com
  `graphify export html`. O graphify não lê `.sql` sem o extra `graphifyy[sql]`.

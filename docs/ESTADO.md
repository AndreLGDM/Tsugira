# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Toda sessão nova começa com `/retomar`.

**Atualizado em:** 2026-12-01

## Onde estamos

- **Fase atual:** 1 — Descoberta, entregue e **aguardando a aprovação do usuário** (PR da branch
  `docs/fase-1-descoberta`).
- **Fatia atual:** nenhuma (a construção só começa na Fase 5).
- **Branch:** `docs/fase-1-descoberta`.
- **Repositório:** `AndreLGDM/ponte-transforma-futuros` (privado) no GitHub.
- **Fase 0:** concluída; PRs #1 (bootstrap) e #6 (grafo) mesclados em `main`.

## Concluído na Fase 1

- [`01-visao.md`](01-visao.md): problema, solução, ODS 10 (metas 10.2 e 10.3) e ODS 5 (metas 5.b
  e 5.a), público-alvo, impacto esperado, fora de escopo e checklist do edital com 9 itens.
- [`02-requisitos.md`](02-requisitos.md): 26 RF (RF-26 é desejável), 8 RNF, uma história por RF e
  133 critérios de aceitação.
- Os três CRUDs do edital: `Categoria` (`ADMIN`), `Oportunidade` (`ORGANIZACAO` aprovada) e
  `Inscricao` (`CIDADAO`; a `ORGANIZACAO` altera o status).
- ADR-004 (catálogo sem mapa geográfico) e ADR-005 (cancelar inscrição remove o registro).
- `.gitattributes` com quebras de linha em LF (ADR-006).

## Decisões do usuário

- Portão da Fase 0: proposta "Ponte" mantida; stack mantida; ADR-001, ADR-002 e ADR-003; nenhum
  commit ou PR leva atribuição a IA; plugins `feature-dev` e `pr-review-toolkit` desativados.
- Nas Fases 1 a 4, o grafo é atualizado **uma única vez ao fim de cada fase**, sem editar nós à
  mão. Se o graphify recusar a gravação, vale a regra da trava no `CLAUDE.md`: forçar só quando
  os nós que somem vêm de arquivos reescritos na fase; senão, perguntar.
- ADR-006: quebras de linha em LF pelo `.gitattributes`, para o cache do graphify não tratar
  documentos intactos como alterados. Na atualização do grafo, extrair só o que mudou na fase.

## Próximo passo exato

1. Usuário confere os documentos, responde às perguntas abaixo e aprova ou pede ajustes no PR.
2. Com o PR mesclado: `/retomar` e então `/planejar 2` (Segurança: `docs/03-seguranca.md`).

## Bloqueios

- **MySQL 8 não está instalado.** Não bloqueia as Fases 2 e 3. Antes da Fase 4, o usuário instala
  o MySQL 8 e executa `mysql -u root -p -e "source db/criar-banco.sql"`, copiando a senha gerada
  de `ponte_app` para o `.env`.

## Perguntas em aberto para o usuário

- P-1 a P-8 em [`02-requisitos.md`](02-requisitos.md#perguntas-em-aberto): cada uma traz a opção
  que o texto adota até a decisão (público prioritário, moderação, exclusão de conta, CNPJ,
  vagas, inscrições de oportunidade removida, reanálise de organização, organização não aprovada).
- Aprovar ou recusar o ADR-004 e o ADR-005.
- Conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU Brasil citados em
  `01-visao.md`: a conferência automática comparou os textos, mas não exibiu a página.
- A visão não traz estatísticas: as páginas do IBGE responderam 403. Se quiser números, indicar a
  fonte.
- PRs #2 a #5 do Dependabot (actions do CI) estão abertos.

## Pendências técnicas conhecidas

- `db/criar-banco.sql` nunca foi executado (não há MySQL nesta máquina): validar na instalação.
  Se o Flyway pedir um privilégio que `ponte_app` não tem, ajustar o script, nunca usar `root`.
- Os jobs de backend e frontend do CI só fazem algo quando `backend/pom.xml` e
  `frontend/package-lock.json` existirem; precisam ser validados na primeira fatia.
- Fase 2: escolher a ferramenta de verificação de vulnerabilidades do backend no CI; numerar como
  RS-xx o usuário de banco de privilégio mínimo; definir regras de senha, sessão e a criação
  segura da conta `ADMIN` (RF-01, RF-04, RNF-08); avaliar o risco da pergunta P-7.
- `.env.example`, `backend/` e `frontend/` nascem nas Fases 4 e 5.
- Não foi confirmado se `ponytail:ponytail` e `frontend-design:frontend-design` são de fato
  pré-carregadas pelo campo `skills` dos agents de código; testar na primeira fatia.
- O Context7 está instalado, mas ainda pede autenticação (`/mcp`).
- Grafo: 45 arestas de documentos de `.claude/agents/` ficaram sem destino na reconstrução do
  PR #6 e não foram reextraídas, por decisão do usuário. O hook de checkout do graphify regrava
  `graph.html` ao trocar de branch: regenerar com `graphify export html`. O graphify não lê
  `.sql` sem o extra `graphifyy[sql]`.

# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Toda sessão nova começa com `/retomar`.

**Atualizado em:** 2026-12-01

## Onde estamos

- **Fase atual:** 3 — UML, **entregue com as respostas Q-1 a Q-9 aplicadas**; falta o merge
  do PR #13 (branch `docs/fase-3-uml`).
- **Fatia atual:** nenhuma (a construção só começa na Fase 5).
- **Repositório:** `AndreLGDM/ponte-transforma-futuros` (privado) no GitHub.
- **Mesclados em `main`:** Fases 0 a 2 (PRs #1, #6, #7, #12), Dependabot (#2 a #5) e
  infraestrutura (#9 a #11).

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 — Descoberta | — | entregue em 1/12 |
| 2 — Segurança | até 3/12 | entregue e mesclada em 1/12 |
| 3 e 4 — UML e Arquitetura | até 3/12 | Fase 3 entregue em 1/12; Fase 4 a fazer |
| 5 — Construção | 4 a 9/12 | a fazer |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 1/12: dentro do prazo.

## Entregue na Fase 3

- `docs/04-uml/`: casos de uso (34 UCs, UC-01 a UC-34), atividades (5 fluxos, incluindo o
  limite de login do RS-04), classes (contrato com assinaturas completas e a tabela de rotas),
  ER (6 tabelas) e 34 diagramas de sequência, mais `sequencia/transversal-cadeia-de-seguranca.md`.
- 32 endpoints. UC-33 (criar `ADMIN`) e UC-34 (dados de demonstração) não têm endpoint.
- [`06-rastreabilidade.md`](06-rastreabilidade.md) iniciada: 27 RF, 35 RS e RNF-08 → UC →
  sequência → endpoint. A coluna de testes fica para a Fase 4 e as seguintes.
- ADR-014 a ADR-019 **aceitos**: remoção lógica e exclusão de conta, `perfil` recusado com 400
  em qualquer nível dos DTOs de cadastro (`@Null`), operação pública ignora o cookie, `ADMIN` sem
  data de nascimento, desenho das rotas (pares verbo e padrão), limite de vagas sem trava (RR-14).
- `security-reviewer`: aprovado com ressalvas; todos os achados resolvidos (1, 2, 6, 7 e 10 nos
  diagramas; 3, 4, 5, 8 e 9 pelas respostas Q-2 a Q-5).
- Respostas Q-1 a Q-9 aplicadas: `02-requisitos.md` (158 critérios: RF-27/CA-7 em 403, RF-03/CA-6,
  RF-19/CA-9 e os 404 RF-21/CA-6, RF-23/CA-5, RF-24/CA-8, RF-25/CA-6), `03-seguranca.md` (RS-10,
  RS-12, RS-22, `sort` no RS-26, RR-14; registro na seção 8), diagramas, matriz e skill
  `api-conventions` (`Location`).

## Perguntas em aberto para o usuário

- Ainda da Fase 1: conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU
  citados em `01-visao.md`.

## Decisões do usuário

- Fases 0 a 3: registradas em `01-visao.md`, `02-requisitos.md` (P-1 a P-8) e na seção 8 de
  `03-seguranca.md` (PA-1 a PA-5 e Q-1 a Q-9); ADR-001 a ADR-019 aceitos.
- **Git:** nunca `reset --hard`, `checkout --` nem `clean` com alterações não commitadas sem
  perguntar; reposicionar branch com `git stash` antes (regra no `CLAUDE.md` e no `git-workflow`).
- **Trava do graphify:** `--force` sem perguntar se o total de nós não cai mais de 10% e nenhum arquivo some (regra no `CLAUDE.md`, revista em 1/12).
- **Economia de cota:** cada agent tem `model` no frontmatter (lista no `CLAUDE.md`).
- **Ordem de construção da Fase 5:** essenciais, depois importantes, por último o desejável.
  Nenhum RF nem critério é cortado.
- Hipóteses H1 a H3 da visão "a validar"; o usuário traz os números. Não inventar estatísticas.
- Nas Fases 1 a 4, o grafo é atualizado **uma única vez ao fim de cada fase**.
- ADR-006: quebras de linha em LF pelo `.gitattributes`.

## Próximo passo exato

1. Usuário faz o merge do PR #13.
2. `/clear`, `/retomar` e então `/planejar 4` (Arquitetura).

## Bloqueios

Nenhum. MySQL 8.4.9 instalado (serviço `MySQL84`, porta 3306).

- Na Fase 4 (prazo: 3/12), **o próprio usuário** executa
  `mysql -u root -p -e "source db/criar-banco.sql"` e copia a senha de `ponte_app` para o
  `.env`. A senha de `root` nunca é pedida.

## Pendências técnicas conhecidas

- **Fase 4:** confirmar no Context7 os 14 mecanismos do Spring listados no fim de `classes.md`.
  O de maior risco é o cookie `XSRF-TOKEN` na primeira resposta, inclusive em 401. Confirmar
  também os mecanismos citados em `03-seguranca.md`. Fixar: a rota exata do OpenAPI, as versões
  (gitleaks, `mysql:8.4` no CI), as variáveis do `.env.example` e um agrupamento que diferencie
  acentos na coluna de e-mail. Validar `db/criar-banco.sql` contra o MySQL 8.4.9.
- Os Mermaid da Fase 3 não foram renderizados; só foi conferido que os blocos fecham. Conferir
  no GitHub (PR #13).
- Validar na primeira fatia: a resolução transitiva do Maven no OSV-Scanner; os jobs de backend
  e frontend do CI (rodam só quando existirem `backend/pom.xml` e `frontend/package-lock.json`);
  se `ponytail:ponytail` e `frontend-design:frontend-design` são pré-carregadas pelo campo
  `skills` dos agents.
- Dependabot pode registrar erro de arquivo não encontrado em `maven` e `npm` até a Fase 5.
- O Context7 ainda pede autenticação (`/mcp`).
- Grafo atualizado ao fim da Fase 3 (485 → 748 nós; 66 saíram, 329 entraram, `--force`). As
  respostas Q-1 a Q-9 entraram depois e são reextraídas na atualização do fim da Fase 4. Os hooks de checkout e de commit disparam uma reconstrução em segundo plano que regrava
  `graphify-out/`. O graphify não lê `.sql` sem o extra `graphifyy[sql]`.
- O PATH de uma sessão antiga pode não enxergar `gh` e `mysql`; usar o caminho completo ou
  reabrir o terminal.

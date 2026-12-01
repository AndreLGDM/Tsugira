# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Toda sessão nova começa com `/retomar`.

**Atualizado em:** 2026-12-01

## Onde estamos

- **Fase atual:** 2 — Segurança, **entregue com as respostas do usuário aplicadas**; falta o
  merge do PR #12 (branch `docs/fase-2-seguranca`).
- **Fatia atual:** nenhuma (a construção só começa na Fase 5).
- **Repositório:** `AndreLGDM/ponte-transforma-futuros` (privado) no GitHub.
- **Mesclados em `main`:** Fase 0 (PRs #1 e #6), Fase 1 (PR #7), Dependabot (#2 a #5), MySQL
  instalado (#9), economia de cota e agent `graphify-extractor` (#10), test-writer no `opus` e
  conectores desligados no projeto (#11).

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 — Descoberta | — | entregue em 1/12 |
| 2 — Segurança | até 3/12 | entregue em 1/12, PR #12 aguardando merge |
| 3 e 4 — UML e Arquitetura | até 3/12 | a fazer |
| 5 — Construção | 4 a 9/12 | a fazer |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 1/12: dentro do prazo.

## Entregue na Fase 2

- [`03-seguranca.md`](03-seguranca.md): 7 ativos, 6 atores, STRIDE em 10 fluxos (F1 a F10),
  35 requisitos RS-01 a RS-35 com teste associado, riscos residuais RR-1 a RR-13. Revisado
  pelo `security-reviewer` (aprovado com ressalvas; os 13 achados foram corrigidos).
- ADR-008 (JWT de 30 min), ADR-009 (token em cookie `HttpOnly` + CSRF, frontend e API no mesmo
  host com proxy do Vite), ADR-010 (limite de tentativas de login), ADR-011 (OSV-Scanner no
  CI), ADR-012 (conta `ADMIN` pelo `.env`), ADR-013 (política de senha). Todos aceitos.
- [`02-requisitos.md`](02-requisitos.md) ajustado pela PA-3, PA-2, PA-4 e PA-5: 27 RF e 152
  critérios (essenciais 121, importantes 29, desejável 2).
- CI: OSV-Scanner `v2.7.1` no job `seguranca` (pulado até existir `backend/pom.xml`);
  Dependabot com `maven` (`/backend`) e `npm` (`/frontend`).
- Skills `security-baseline`, `api-conventions` (429, `size` máximo 50) e `react-components`
  (sessão por cookie, `apiClient` com caminho relativo e `X-XSRF-TOKEN`) alinhadas.

## Decisões do usuário

- Portão da Fase 0: proposta "Ponte" mantida; stack mantida; ADR-001, ADR-002 e ADR-003; nenhum
  commit ou PR leva atribuição a IA; plugins `feature-dev` e `pr-review-toolkit` desativados.
- Fase 1: ADR-004 a ADR-007 aprovados; P-1 a P-8 decididas (tabela em
  [`02-requisitos.md`](02-requisitos.md#pontos-decididos-pelo-usuário)).
- Fase 2 (1/12): PA-1 cookie `HttpOnly` + CSRF + proxy do Vite; PA-2 (a) o nome da organização
  não muda depois de aprovado (RS-35; restringe P-7); PA-3 os cinco ajustes em
  `02-requisitos.md`; PA-4 dois avisos contra golpe (RF-16 e RF-19); PA-5 (a) histórico das
  decisões de aprovar e rejeitar (RS-15). Registro na seção 8 de `03-seguranca.md`.
- **Trava do graphify:** reagrupamento de nós grava com `--force` sem perguntar, registrando no
  PR quantos nós mudaram (regra no `CLAUDE.md`).
- **Economia de cota:** cada agent tem `model` no frontmatter (lista no `CLAUDE.md`).
- **Ordem de construção da Fase 5:** essenciais, depois importantes, por último o desejável.
  Nenhum RF nem critério é cortado.
- Hipóteses H1 a H3 da visão "a validar"; o usuário traz os números. Não inventar estatísticas.
- Nas Fases 1 a 4, o grafo é atualizado **uma única vez ao fim de cada fase**.
- ADR-006: quebras de linha em LF pelo `.gitattributes`.

## Próximo passo exato

1. Usuário faz o merge do PR #12.
2. `/clear`, `/retomar` e então `/planejar 3` (UML).

## Bloqueios

Nenhum. MySQL 8.4.9 instalado (serviço `MySQL84`, porta 3306).

- Na Fase 4 (prazo: 3/12), **o próprio usuário** executa
  `mysql -u root -p -e "source db/criar-banco.sql"` e copia a senha de `ponte_app` para o
  `.env`. A senha de `root` nunca é pedida.
- O PATH da sessão do Claude Code pode estar desatualizado: `gh` e `mysql` estão no PATH do
  Windows (máquina e usuário), mas uma sessão antiga não os enxerga. Usar o caminho completo
  (`C:\Program Files\GitHub CLI\gh.exe`) ou reabrir o terminal.

## Perguntas em aberto para o usuário

- Conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU citados em
  `01-visao.md`.

## Pendências técnicas conhecidas

- Grafo: as respostas da Fase 2 (`02-requisitos.md`, `03-seguranca.md`, ADR-008 a 013, skills
  e CI) entraram depois da atualização do grafo desta fase; são reextraídas na atualização do
  fim da Fase 3.
- Fase 3: o 400 de `perfil` em RF-01/CA-4 não pode vir de uma regra global que recuse campos
  desconhecidos (RF-11/CA-6, RF-05/CA-5 e RF-07/CA-5 ignoram o campo); seção 7 de
  `03-seguranca.md` lista os pedidos às Fases 3 e 4.
- Fase 4: fixar versões (gitleaks, `mysql:8.4` no CI); validar a resolução transitiva do Maven
  no OSV-Scanner na primeira fatia; validar `db/criar-banco.sql` contra o MySQL 8.4.9; confirmar
  no Context7 os mecanismos do Spring citados em `03-seguranca.md`; fixar as variáveis no
  `.env.example`.
- Dependabot pode registrar erro de arquivo não encontrado em `maven` e `npm` até `backend/` e
  `frontend/` nascerem na Fase 5; não afeta o CI.
- Jobs de backend e frontend do CI só rodam quando `backend/pom.xml` e
  `frontend/package-lock.json` existirem; validar na primeira fatia.
- Não confirmado se `ponytail:ponytail` e `frontend-design:frontend-design` são pré-carregadas
  pelo campo `skills` dos agents de código; testar na primeira fatia.
- O Context7 ainda pede autenticação (`/mcp`).
- Grafo: o hook de checkout regrava `graph.html`; regenerar com `graphify export html`. O
  graphify não lê `.sql` sem o extra `graphifyy[sql]`.

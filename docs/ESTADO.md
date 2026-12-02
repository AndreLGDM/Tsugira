# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Toda sessão nova começa com `/retomar`.

**Atualizado em:** 2026-12-01

## Onde estamos

- **Fase atual:** 5 — Construção. Fatia 1 mesclada (PR #15).
- **Em andamento:** PR da identidade visual Kintsugi (branch `feat/identidade-visual-kintsugi`,
  `/gate` verde), aguardando a aprovação do usuário. Depois, dois PRs pedidos pelo usuário, nesta
  ordem: (1) logo com a rachadura dourada entre TSUGI e RA; (2) tirar do repositório as ferramentas
  de IA (`git rm --cached`, `.gitignore`, sem reescrever histórico; cópia em
  `C:\Users\andre\Documents\tsugira-ferramentas-ia-backup-2026-12-02`). Só então a fatia 2.
- **Repositório:** `AndreLGDM/tsugira` (renomeado; descrição atualizada).
- **Mesclados em `main`:** Fases 0 a 4 e fatia 1 (PRs #1, #6, #7, #12 a #16), Dependabot (#2 a #5)
  e infraestrutura (#9 a #11).

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 a 4 — Planejamento | até 3/12 | entregues e mescladas em 1/12 |
| 5 — Construção | 4 a 9/12 | fatia 1 entregue em 1/12; faltam as fatias 2 a 6 |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 1/12: adiantado (fatia 1 pronta antes do início previsto da Fase 5).

## Entregue na fatia 1

- Backend (Spring Boot 4.2): cadastro de cidadão, entrar, sair, consultar os próprios dados,
  conta `ADMIN` na inicialização e a cadeia de segurança (JWT em cookie, CSRF, CORS, erros
  problem+json). 139 testes; linhas: `service` 100 %, `controller` 93,0 %.
- Frontend (React 19 + Vite 8): `App`, `SessaoProvider`, `HomePage` (casca), `LoginPage`,
  `CadastroCidadaoPage` e os componentes da fatia. 71 testes; 99,25 % de linhas.
- Contrato corrigido durante a fatia, com aprovação do usuário: filtro JWT registrado à mão
  (ADR-026, RS-08); tentativa de login reservada antes da conferência da senha e teto que
  preserva bloqueios (ADR-027, ADR-010 revisado, RS-04); teste do `SessaoProvider` para
  RF-06 / CA-1 passa para a fatia 2.
- Pendências da Fase 4 confirmadas: `spring.config.import` do `.env`, `@AuthenticationPrincipal
  Long`, cookie XSRF-TOKEN mesmo em 401, Swagger em `/swagger-ui/**`, `ddl-auto=validate`.

## Perguntas em aberto para o usuário

- Ainda da Fase 1: conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU.

## Decisões do usuário

- Fases 0 a 3: registradas em `01-visao.md`, `02-requisitos.md` (P-1 a P-8) e na seção 8 de
  `03-seguranca.md` (PA-1 a PA-5 e Q-1 a Q-9); ADR-001 a ADR-019 aceitos.
- **Fase 4:** ADR-020 a ADR-024 e RR-15 aceitos; interface do Swagger só no perfil `dev` (RS-09,
  ADR-023); backlog das 6 fatias aceito como está em `05-arquitetura.md`; testes de controller
  contra o `tsugira_test`, com toda regra de negócio dos services em teste de unidade com Mockito,
  sem banco (skill `tdd-cycle`).
- **Nome:** Tsugira (ADR-028); slogan e frase de destaque com o texto exato do RF-28. Banco
  `tsugira_*`; o usuário roda `db/remover-banco-antigo.sql` para apagar o `ponte_*`.
- **`.env`:** o usuário cria e edita; o assistente e os agents nunca o leem nem o editam.
- **Git:** nunca `reset --hard`, `checkout --` nem `clean` com alterações não commitadas sem
  perguntar; reposicionar branch com `git stash` antes.
- **Trava do graphify:** `--force` sem perguntar se o total de nós não cai mais de 10% e nenhum
  arquivo some.
- **Economia de cota:** cada agent tem `model` no frontmatter (lista no `CLAUDE.md`).
- **Ordem de construção da Fase 5:** essenciais, depois importantes, por último o desejável.
  Nenhum RF nem critério é cortado.
- Hipóteses H1 a H3 da visão "a validar"; o usuário traz os números. Não inventar estatísticas.
- Nas Fases 1 a 4, o grafo é atualizado uma única vez ao fim de cada fase.
- ADR-006: quebras de linha em LF pelo `.gitattributes`.

## Próximo passo exato

1. O usuário aprova e faz o merge do PR da identidade visual (diagramas UC-01, UC-03 e UC-35
   alterados; ADR-025 aceito).
2. PR do logo: branch `feat/logo-tsugi-ra`; a rachadura de `Marca` e do SVG do README passa para
   entre TSUGI e RA; ajustar teste, ADR-025 e README.
3. PR das ferramentas de IA: branch `chore/remover-ferramentas-ia`; `.gitignore` + `git rm --cached`
   de `CLAUDE.md`, `PROMPT_CLAUDE_CODE.md`, `.claude/` e `graphify-out/`; tirar as referências do
   README e de `docs/` (o CI não depende deles).
4. Depois, `/clear`, `/retomar` e `/feature 2`.

## Bloqueios

Nenhum. `db/criar-banco.sql` já executado pelo usuário; `.env` criado por ele (com `DB_PASSWORD`;
as demais variáveis ele acrescenta a partir do `.env.example`).

## Pendências técnicas conhecidas

- Validar no PR da fatia 1: resolução transitiva do Maven no OSV-Scanner e os jobs de backend e
  frontend do CI; login com cookie `Secure` em `http://localhost` no Chrome e no Firefox (teste
  manual, com o backend rodando).
- `uf CHAR(2)` só é conferido pelo `ddl-auto=validate` quando a entidade `Organizacao` existir
  (fatia 2). Enum em `VARCHAR` precisa de `@JdbcTypeCode(SqlTypes.VARCHAR)`.
- Sugestões não bloqueantes do `/gate` para a fatia 2: teste do cookie de sessão com valor em
  branco (RS-07); a suíte para por classe, não inteira, quando o banco de teste não responde
  (falta `junit-platform-launcher`); avisos de `act()` no teste da `CadastroCidadaoPage`.
- Deixados para a fatia que precisar: `AcessoNegadoException`, tratamento de
  `HandlerMethodValidationException`, `apiClient.get(caminho, parametros)`, rota `*`.
- O graphify não lê `.sql` sem o extra `graphifyy[sql]`; os hooks de checkout e de commit
  reconstroem `graphify-out/` em segundo plano.
- O PATH de uma sessão antiga pode não enxergar `gh` e `mysql`; usar o caminho completo.

# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Toda sessão nova começa com `/retomar`.

**Atualizado em:** 2026-12-01

## Onde estamos

- **Fase atual:** 4 — Arquitetura, **entregue e aguardando a aprovação do usuário** (branch
  `docs/fase-4-arquitetura`, PR aberto).
- **Fatia atual:** nenhuma (a construção começa na Fase 5, pela fatia 1).
- **Repositório:** `AndreLGDM/ponte-transforma-futuros` (privado) no GitHub.
- **Mesclados em `main`:** Fases 0 a 3 (PRs #1, #6, #7, #12, #13), Dependabot (#2 a #5) e
  infraestrutura (#9 a #11).

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 — Descoberta | — | entregue em 1/12 |
| 2 — Segurança | até 3/12 | entregue e mesclada em 1/12 |
| 3 e 4 — UML e Arquitetura | até 3/12 | Fase 3 mesclada em 1/12; Fase 4 entregue em 1/12 |
| 5 — Construção | 4 a 9/12 | a fazer |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 1/12: adiantado (Fase 4 entregue dois dias antes do prazo).

## Entregue na Fase 4

- [`05-arquitetura.md`](05-arquitetura.md): camadas, versões fixadas (Spring Boot 4.2.0 com
  Jackson 3, springdoc `-webmvc-api` 3.2.1, React 19.3.1, Vite 8.4.0 etc.), variáveis de ambiente,
  os 32 endpoints, rotas do frontend e o backlog das 6 fatias.
- [`06-rastreabilidade.md`](06-rastreabilidade.md) completa: coluna de testes e fatia em cada linha.
- Os 14 mecanismos do Spring conferidos no Context7 e no código-fonte (fim de `classes.md`).
  Três ajustes no contrato: `CsrfCookieFilter` (ADR-021), recusa da senha acima de 72 bytes antes
  do BCrypt (ADR-022) e só `GET /v3/api-docs` público, com a interface do Swagger desligada (ADR-023).
- ADR-020 a ADR-023 **propostos**, aguardando a aprovação do usuário.
- `er.md`: e-mail com `utf8mb4_bin` e `chk_usuario_email_minusculo` (o `as_ci` deixava variantes
  Unicode contornarem o RS-04); cidade fica no padrão `utf8mb4_0900_ai_ci`.
- Migrações `V1__criar_tabelas.sql` e `V2__inserir_categorias_iniciais.sql` em
  `backend/src/main/resources/db/migration/`; `.env.example` com valores que fazem o backend
  recusar iniciar se forem copiados sem troca.
- `03-seguranca.md`: RS-03, 08, 09, 16, 19, 27, 29 e 32 e a seção 7 atualizados; RR-15 (token CSRF
  não trocado ao entrar e ao sair). CI com `mysql:8.4` e gitleaks v8.30.1.
- `security-reviewer`: reprovou na primeira rodada (e-mail com `as_ci`) e aprovou depois das
  correções dos 8 achados.

## Perguntas em aberto para o usuário

1. Aprovar ADR-020 a ADR-023 (o RR-15 é o resíduo do ADR-021).
2. Interface do Swagger desligada: aceitar? Ligar exige ampliar o RS-09 com três rotas.
3. Backlog: UC-06, UC-07 e UC-08 na fatia 6 e UC-02 na fatia 2?
4. Testes de controller exercitam a aplicação inteira pelo MockMvc até o `ponte_test` (decisão do
   `uml-architect` na matriz). Se aceito, ajustar "Camadas" em `03-seguranca.md` e a ordem da
   skill `tdd-cycle` para as consultas JPQL.
5. Ainda da Fase 1: conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU.

## Decisões do usuário

- Fases 0 a 3: registradas em `01-visao.md`, `02-requisitos.md` (P-1 a P-8) e na seção 8 de
  `03-seguranca.md` (PA-1 a PA-5 e Q-1 a Q-9); ADR-001 a ADR-019 aceitos.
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

1. O usuário aplica V1 e V2 no `ponte_test` com o comando de `05-arquitetura.md` / PR, confere e
   limpa o schema; responde as perguntas acima e faz o merge do PR da Fase 4.
2. `/clear`, `/retomar` e então `/feature 1` (autenticação e cadastro).

## Bloqueios

Nenhum. `db/criar-banco.sql` já executado pelo usuário; `.env` criado por ele (com `DB_PASSWORD`;
as demais variáveis ele acrescenta a partir do `.env.example`).

## Pendências técnicas conhecidas

- **V1 e V2 ainda não passaram por um MySQL real** (ninguém além do usuário tem a senha de
  `ponte_app`). Se o teste dele ou os testes de repositório do RS-16 na fatia 1 falharem, o
  desenho do e-mail volta para revisão.
- Validar na fatia 1: leitura do `.env` por `spring.config.import` (confirmar no Context7);
  `ddl-auto=validate` contra `uf CHAR(2)` e listas de valores em `VARCHAR`; resolução transitiva
  do Maven no OSV-Scanner; jobs de backend e frontend do CI; login com cookie `Secure` em
  `http://localhost` no Chrome e no Firefox; se o campo `skills` dos agents pré-carrega
  `ponytail:ponytail` e `frontend-design:frontend-design`.
- Os Mermaid das Fases 3 e 4 não foram renderizados; conferir no GitHub (PR da Fase 4).
- Dependabot pode registrar erro de arquivo não encontrado em `maven` e `npm` até a Fase 5.
- O graphify não lê `.sql` sem o extra `graphifyy[sql]`; os hooks de checkout e de commit
  reconstroem `graphify-out/` em segundo plano.
- O PATH de uma sessão antiga pode não enxergar `gh` e `mysql`; usar o caminho completo.

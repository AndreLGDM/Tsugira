# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-02

## Onde estamos

- **Fase atual:** 5 — Construção. Fatia 1 mesclada (PR #15); PR de senhas mesclado (#21).
- **Em andamento:** PR 4, base de usabilidade (branch `feat/base-de-usabilidade`), aberto e
  aguardando revisão e merge do usuário. Backend 281 testes (`service` 97,8 %, `controller`
  93,5 %); frontend 741 testes (99,58 % de linhas). Pendente do PR 4: RF-03 / CA-10 ficou para a
  fatia 2; o 4º caso da Ajuda (RF-32, e-mail de nova senha) e `esquecer()` para a fatia 6;
  `formatarData` para a fatia 4. Perguntas ao usuário no corpo do PR (aviso "Entre para ver esta
  página." e `document.title` por página).
- **Repositório:** `AndreLGDM/tsugira` (renomeado; descrição atualizada).
- **Mesclados em `main`:** Fases 0 a 4 e fatia 1 (PRs #1, #6, #7, #12 a #18), planejamento das
  lacunas (#19), arquivos de apoio fora do repositório (#20), Dependabot (#2 a #5) e
  infraestrutura (#9 a #11).

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 a 4 — Planejamento | até 3/12 | entregues e mescladas em 1/12 |
| 5 — Construção | 4 a 9/12 | fatia 1 entregue em 1/12; faltam as fatias 2 a 6 |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 2/12: adiantado (fatia 1, PR de senhas e PR 4 prontos antes do início previsto da Fase 5).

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
  sem banco (TDD).
- **Nome:** Tsugira (ADR-028); slogan e frase de destaque com o texto exato do RF-28. Banco
  `tsugira_*`; o usuário roda `db/remover-banco-antigo.sql` para apagar o `ponte_*`.
- **`.env`:** o usuário cria e edita; ninguém mais o lê nem o edita.
- **Git:** nunca `reset --hard`, `checkout --` nem `clean` com alterações não commitadas sem
  perguntar; reposicionar branch com `git stash` antes.
- **Ordem de construção da Fase 5:** essenciais, depois importantes, por último o desejável.
  Nenhum RF nem critério é cortado.
- Hipóteses H1 a H3 da visão "a validar"; o usuário traz os números. Não inventar estatísticas.
- ADR-006: quebras de linha em LF pelo `.gitattributes`.
- **Publicação, Fase 8 (decisão de 2026-12-03, não fazer nada antes; ADR-035):** uma máquina
  virtual Oracle Cloud Always Free com backend, MySQL e frontend no mesmo endereço (cookie no mesmo
  host, ADR-009). Sem Netlify, Railway ou Render. Infraestrutura pelo MCP oficial da Oracle
  (`oci-cloud-mcp-server`, via `uvx`, autenticação em `~/.oci/config`), nada de MCP de terceiros.
  Dentro da máquina (Java, MySQL, HTTPS, deploy), por SSH, com permissão do usuário a cada passo.
  Antes de criar qualquer recurso, confirmar com o usuário e conferir que está no Always Free.
  E-mail da recuperação de senha: SMTP real no `.env` na publicação; link no console no
  desenvolvimento. O cadastro na Oracle é por conta do usuário.

## Próximo passo exato

1. Mesclados: logo (#18), planejamento das lacunas (#19) e arquivos de apoio fora do
   repositório (#20).
2. Decisões do usuário de 2026-12-02 que orientam os próximos PRs:
   - Esqueci minha senha: fluxo completo na fatia 6. E-mail atrás de uma interface: no perfil dev
     o link sai no console do backend; nos outros, SMTP do `.env`. Token de uso único e curto,
     mesma resposta para e-mail existente ou não, limite de tentativas. Reabrir o RR-9; RF, RS,
     ADR e diagramas novos.
   - Confirmar senha: RF-01 (no PR de senhas), RF-03 (fatia 2) e RF-05 (fatia 6).
   - Sem renovação de sessão: no 401 no meio do uso, "Sua sessão expirou. Entre de novo." e, após
     o login, volta à tela de origem. Sem login automático: após o cadastro, o login vem com o
     e-mail preenchido.
   - Oportunidade ganha local (endereço ou "online") e data/horário de início (fatia 4).
   - Denúncia de oportunidade: desejável, depois da fatia 6, se houver tempo.
   - PR 4 entregue (aguarda merge); cada fatia acrescenta seus itens ao menu por perfil. Valem em
     toda tela nova as regras do RNF-10: toda lista com carregando, vazio e erro com "Tentar de novo"; todo
     campo com `autocomplete` e `inputmode` corretos.
   - Fatia 2: link para o cadastro de organização; aviso de organização pendente antes de
     preencher a oportunidade; confirmação nas ações do ADMIN. Fatia 4: paginação; filtro de
     cidade com sugestões e "Limpar filtros". Fatia 5: próximo passo após inscrição e aceite.
     Fatia 6: página "Como funciona".
3. Depois do merge do PR 4: fatia 2 (`/feature organizacoes`).

## Bloqueios

Nenhum. `db/criar-banco.sql` já executado pelo usuário; `.env` criado por ele (com `DB_PASSWORD`;
as demais variáveis ele acrescenta a partir do `.env.example`).

## Pendências técnicas conhecidas

- Validar no PR da fatia 1: resolução transitiva do Maven no OSV-Scanner e os jobs de backend e
  frontend do CI; login com cookie `Secure` em `http://localhost` no Chrome e no Firefox (teste
  manual, com o backend rodando).
- `uf CHAR(2)` só é conferido pelo `ddl-auto=validate` quando a entidade `Organizacao` existir
  (fatia 2). Enum em `VARCHAR` precisa de `@JdbcTypeCode(SqlTypes.VARCHAR)`.
- Sugestões não bloqueantes do portão de qualidade para a fatia 2: teste do cookie de sessão com valor em
  branco (RS-07); a suíte para por classe, não inteira, quando o banco de teste não responde
  (falta `junit-platform-launcher`); avisos de `act()` no teste da `CadastroCidadaoPage`.
- Deixados para a fatia que precisar: `AcessoNegadoException`, tratamento de
  `HandlerMethodValidationException`, `apiClient.get(caminho, parametros)`, rota `*`.
- O PATH de uma sessão antiga pode não enxergar `gh` e `mysql`; usar o caminho completo.
- **Regra nova do `ux-reviewer` (todo `/gate`):** comparar com GOV.UK, NN/g e Baymard e preencher o
  formulário completo, errado e certo, pelo Playwright.
- **Sugestões da revisão de experiência não feitas (PR 4):** S3, o login mantém "Conta criada" junto
  do erro 401; S4, senha vazia no envio diz "pelo menos 8 caracteres" em vez de "Informe a senha.";
  S5, colar `01/05/90` ou `1990-05-01` aproveita só parte; S6, sem resumo de erros nem "Erro:" no
  título da página. Safari e iPhone não foram testados.

# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-02

## Onde estamos

- **Fase atual:** 5 — Construção. Fatia 1 mesclada (PR #15).
- **Em andamento:** PR de senhas (branch `feat/senhas`). Planejamento commitado e aguardando a
  aprovação do usuário: RF-01, RF-03, RF-04, RF-05, RF-27, RF-29 e RNF-09 em `02-requisitos.md`
  (P-21 a P-25); RS-01, RS-02, RS-03, RS-17, RS-29, RS-32, RS-46 e RS-47 (PS-1 a PS-8); ADR-013
  revisado e ADR-031 a ADR-033; UC-01, UC-02, UC-03, UC-07, UC-08 e UC-37; `classes.md`; seção
  "PR de senhas, antes do PR 4" em `05-arquitetura.md`; matriz com 251 critérios e 47 RS. Depois
  da aprovação: conferir a API do `@zxcvbn-ts/*` na documentação oficial, testes vermelhos,
  backend, frontend, `.env.example`, portão. Já mesclados: o planejamento das
  lacunas (#19: RF-29 a RF-32, RNF-10, RS-36 a RS-45, ADR-029 e ADR-030, UC-36 a UC-42, matriz
  com 238 critérios) e o PR que tira do repositório os arquivos de apoio ao desenvolvimento
  (#20). Sequência seguinte, cada PR com o portão de qualidade verde e aviso ao usuário ao
  abrir: PR 4, base de usabilidade (ver "Próximo passo exato"); só então a fatia 2.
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
- Aprovar o planejamento do PR de senhas (ver "Em andamento"), incluindo a decisão técnica PS-8
  (na redefinição, a comparação com a senha anterior só acontece ao gravar e gastar o link).
- Antes do código da fatia 6: onde roda a consulta de senha vazada do RS-47 (backend, com um 13º
  par no RS-09, ou navegador, mudando o aviso de privacidade do RS-31); ver a seção de pontos em
  aberto do PR de senhas em `06-rastreabilidade.md`.
- Conferir no `.env` local: `ADMIN_SENHA` e `DEMO_SENHA` precisam de símbolo e só de caracteres
  do teclado sem acento, senão o backend não inicia depois do PR de senhas (RS-29).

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
   - PR 4 (base de usabilidade, depois do PR de senhas e antes da fatia 2): menu completo por
     perfil que recolhe em 360 px (cada fatia acrescenta seus itens); links cruzados entrar/criar
     conta; erro de login que diz o que fazer; "Você saiu da sua conta."; 404 com caminho de
     volta; foco após erro e sucesso; cabeçalho sem sumir enquanto a sessão carrega; datas
     dd/mm/aaaa; textos de tela de todos os valores fixos; "Cancelar" e aviso de alterações não
     salvas; data de nascimento em dia, mês e ano com teclado numérico (o calendário nativo some;
     se restar algum seletor de data nativo, o ícone ganha ponteiro e hover). Três ajustes
     pedidos (sugestões da revisão de experiência no PR 18): mais respiro entre o fio e o "I" da marca no
     cabeçalho; mensagem de senha longa "A senha pode ter até 72
     caracteres."; todas as dicas de campo terminam com ponto final. Valem em toda tela nova as
     regras do RNF-10: toda lista com carregando, vazio e erro com "Tentar de novo"; todo
     campo com `autocomplete` e `inputmode` corretos.
   - Fatia 2: link para o cadastro de organização; aviso de organização pendente antes de
     preencher a oportunidade; confirmação nas ações do ADMIN. Fatia 4: paginação; filtro de
     cidade com sugestões e "Limpar filtros". Fatia 5: próximo passo após inscrição e aceite.
     Fatia 6: página "Como funciona".
3. **PR de senhas** (esta branch, `feat/senhas`): BCrypt custo 12 (ADR-013, RS-01; senhas
   antigas continuam valendo);
   cadastro com "confirmar senha" obrigatório (RF-01), conferência em tempo real, medidor de força
   com `zxcvbn-ts` + dicionário pt-br carregado só no cadastro (ADR da dependência); impedir
   copiar e recortar das senhas (inclusive com o olho aberto), colar permitido em todos os campos
   e no login. Registrar para a fatia 6, critério exato: "Senha vazada/comum (HIBP por
   k-anonymity) e reuso da própria senha geram AVISO, não bloqueio." (Pwned Passwords por
   k-anonimato no cadastro e na troca; sem resposta, segue sem aviso; aviso de senha igual à
   anterior; ADR de avisar em vez de bloquear; RS novo; o diagrama decide se sai do back ou do
   front.)
   Regra de caracteres da senha (decisão do usuário): só ASCII imprimível sem espaço (letras sem
   acento, números e os símbolos da lista OWASP, incluindo `_` e `-`), validada no front e no back
   no cadastro, no login e na troca. Prevenção de erros: abaixo do campo, desde o início, a lista
   "Pelo menos 8 caracteres", "Letras, números e símbolos", "Sem espaços ou acentos", cada item marcado em
   tempo real (ícone + texto); aviso imediato ao digitar ou colar: "A senha não pode ter
   espaços." / "A senha não pode ter acentos." (ç conta como acento) / "A senha não pode ter
   espaços nem acentos." / "Use só letras sem acento, números e símbolos do teclado." (outros);
   o caractere não é apagado sozinho. Símbolo obrigatório no cadastro e na troca (decisão do usuário, contra a recomendação
   OWASP/NIST de não exigir composição; registrar no ADR-013); faltando: "A senha deve ter pelo
   menos uma letra, um número e um símbolo."; no login a composição não é exigida (senhas antigas
   continuam entrando). Senha longa só como erro: "A senha pode ter até 72
   caracteres." Login: sem a lista, só o aviso imediato, sem contar tentativa. Troca: lista
   completa. Confirmar senha: "As senhas são iguais" / "As senhas ainda não são iguais" em tempo
   real. Atualizar RS-02, ADR-013 e dica; testes antes. Senhas antigas com acento ou espaço
   deixam de entrar (hoje só contas de teste; registrar no ADR).
4. **PR 4, base de usabilidade**, além dos itens acima, com dois achados da auditoria aprovados
   pelo usuário, sempre passando antes pelo diagrama: (a) o login e `GET /api/usuarios/eu`
   devolvem o mesmo formato de usuário, ou o `entrar` do frontend chama `buscarEu`; (b) o nome é
   aparado antes de validar e de gravar, no service e no frontend, com o critério do RF-01
   atualizado e um teste.
5. Depois, a fatia 2.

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

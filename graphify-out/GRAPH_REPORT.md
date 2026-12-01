# Graph Report - RecodeTalentos  (2026-12-01)

## Corpus Check
- 32 files · ~46,259 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 485 nodes · 818 edges · 34 communities (17 shown, 17 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.88)
- Token cost: 188,445 input · 0 output

## Community Hubs (Navigation)
- Contrato, docs e entregas
- Agents de código e revisão
- PR, gate e estado
- Skill security-baseline
- CI: jobs e passos
- Visão e checklist do edital
- Domínio e ameaças
- Entrega e documentação
- Convenções da API e banco
- Requisitos de perfil e moderação
- test-writer e TDD
- /bootstrap (orquestrador)
- STRIDE, riscos e perguntas da Fase 2
- Cadastro, idade e LGPD
- CI: serviço MySQL
- Dependabot
- ADR-006 — LF
- Perfis e acesso
- PA-5 e RS-15
- Prioridades
- RNF-01 Responsividade
- RNF-03 Linguagem simples
- RNF-06 Tecnologias do edital
- RNF-07 Qualidade

## God Nodes (most connected - your core abstractions)
1. `PROMPT_CLAUDE_CODE.md — especificação do projeto` - 29 edges
2. `README provisório — Ponte` - 23 edges
3. `Estado do projeto (ESTADO.md)` - 23 edges
4. `Ponte (mapa único de oportunidades gratuitas)` - 19 edges
5. `docs-delivery (skill)` - 16 edges
6. `Skill feature: fatia vertical com TDD, do diagrama ao PR` - 16 edges
7. `/bootstrap (orquestrador)` - 15 edges
8. `frontend-dev (agent)` - 15 edges
9. `Requisitos numerados RS-xx` - 14 edges
10. `tdd-cycle (skill)` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Contrato do código (diagramas de classes e de sequência)` --semantically_similar_to--> `Diagrama antes do método`  [INFERRED] [semantically similar]
  .claude/agents/uml-architect.md → CLAUDE.md
- `security-reviewer (agent)` --semantically_similar_to--> `/security-review (comando nativo)`  [INFERRED] [semantically similar]
  .claude/agents/security-reviewer.md → PROMPT_CLAUDE_CODE.md
- `Integridade garantida no banco (NOT NULL, FK, unicidade)` --conceptually_related_to--> `Inscrição (entidade)`  [INFERRED]
  .claude/agents/db-engineer.md → PROMPT_CLAUDE_CODE.md
- `README de entrega (Fase 8)` --semantically_similar_to--> `Definição de pronto da entrega`  [INFERRED] [semantically similar]
  .claude/skills/docs-delivery/SKILL.md → PROMPT_CLAUDE_CODE.md
- `Falha de conexão tem de ser óbvia` --conceptually_related_to--> `ADR-002 — MySQL instalado no Windows, sem Docker`  [INFERRED]
  .claude/skills/tdd-cycle/SKILL.md → docs/decisoes/ADR-002-mysql-local-sem-docker.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Cadeia de rastreabilidade: RF/RS → caso de uso → diagrama de sequência → endpoint → testes** — docs_04_uml_casos_de_uso_uc, docs_04_uml_sequencia_readme, docs_05_arquitetura_lista_de_endpoints, docs_07_testes [EXTRACTED 1.00]
- **Diagrama de classes e diagramas de sequência formam o contrato do código** — docs_04_uml_classes, docs_04_uml_sequencia_readme, docs_04_uml_classes_contrato_do_codigo, docs_04_uml_sequencia_readme_diagrama_antes_da_implementacao [EXTRACTED 1.00]
- **Documentos UML escritos na Fase 3 pelo uml-architect** — docs_04_uml_atividades, docs_04_uml_casos_de_uso, docs_04_uml_classes, docs_04_uml_er, docs_04_uml_sequencia_readme, docs_04_uml_atividades_uml_architect [EXTRACTED 1.00]
- **Fases de planejamento 1 a 4 aprovadas antes de qualquer código** — _claude_skills_planejar_skill_fase_1_descoberta, _claude_skills_planejar_skill_fase_2_segurança, _claude_skills_planejar_skill_fase_3_uml, _claude_skills_planejar_skill_fase_4_arquitetura, _claude_skills_planejar_skill_aprovação_do_usuário, prompt_claude_code_fase_5_construcao [EXTRACTED 1.00]
- **Revisores acionados em paralelo pelo /gate** — _claude_skills_gate_skill_contract_guardian, _claude_skills_gate_skill_code_reviewer, _claude_skills_gate_skill_security_reviewer [EXTRACTED 1.00]
- **Separação entre test-writer e devs garante o TDD** — _claude_agents_test_writer, prompt_claude_code_backend_dev, prompt_claude_code_frontend_dev, _claude_agents_test_writer_somente_testes, _claude_skills_tdd_cycle_skill_vermelho_verde_refatorar, _claude_skills_tdd_cycle_skill_proibido_alterar_teste, claude_tdd_estrito [EXTRACTED 1.00]
- **Arranjo de sessao: cookie HttpOnly, CSRF e mesmo host** — docs_03_seguranca_rs_07, docs_03_seguranca_rs_08, docs_03_seguranca_rs_24, docs_03_seguranca_rs_05 [EXTRACTED 1.00]
- **Autorizacao em camadas: login, perfil, dono, campos de controle, verificacao** — docs_03_seguranca_rs_09, docs_03_seguranca_rs_10, docs_03_seguranca_rs_11, docs_03_seguranca_rs_12, docs_03_seguranca_rs_13 [EXTRACTED 1.00]
- **Requisitos LGPD** — docs_03_seguranca_rs_30, docs_03_seguranca_rs_31, docs_03_seguranca_rs_32, docs_03_seguranca_rs_33 [EXTRACTED 1.00]
- **Três CRUDs do edital (Categoria, Oportunidade, Inscricao)** — docs_02_requisitos_rf_09, docs_02_requisitos_rf_11, docs_02_requisitos_rf_19, docs_02_requisitos_tres_cruds [EXTRACTED 1.00]
- **Fluxo de inscrição (RF-19 a RF-24)** — docs_02_requisitos_rf_19, docs_02_requisitos_rf_20, docs_02_requisitos_rf_21, docs_02_requisitos_rf_22, docs_02_requisitos_rf_23, docs_02_requisitos_rf_24 [EXTRACTED 1.00]
- **Decisões de autenticação e sessão da Fase 2 (ADR-008, 009, 010, 013)** — docs_decisoes_adr_008_autenticacao_jwt, docs_decisoes_adr_009_token_em_cookie_httponly, docs_decisoes_adr_010_limite_de_tentativas_de_login, docs_decisoes_adr_013_politica_de_senha [INFERRED 0.85]
- **Decisões sobre remoção de registros e dados pessoais (ADR-005, ADR-007)** — docs_decisoes_adr_005_cancelar_inscricao_remove_registro, docs_decisoes_adr_007_exclusao_da_propria_conta, docs_01_visao_fora_de_escopo [INFERRED 0.75]

## Communities (34 total, 17 thin omitted)

### Community 0 - "Contrato, docs e entregas"
Cohesion: 0.06
Nodes (52): Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs-delivery (skill), docs/01-visao.md, docs/02-requisitos.md, docs/03-seguranca.md, docs/04-uml/ (+44 more)

### Community 1 - "Agents de código e revisão"
Cohesion: 0.08
Nodes (45): backend-dev (agent), code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), db-engineer (agent), Usuário ponte_app de privilégio mínimo (nunca root), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px) (+37 more)

### Community 2 - "PR, gate e estado"
Cohesion: 0.06
Nodes (43): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, docs/ESTADO.md, Evidência de testes e cobertura, /gate, graphify update ., ponytail-review (+35 more)

### Community 3 - "Skill security-baseline"
Cohesion: 0.06
Nodes (30): Agent graphify-extractor, Skill retomar, Skill security-baseline, Regras para quem revisa (atendido ou não atendido por RS), Tabela de como cumprir cada RS (Spring e React), CLAUDE.md do projeto Ponte, Agents e modelo por agent (economia de cota), Regras de uso do graphify (+22 more)

### Community 4 - "CI: jobs e passos"
Cohesion: 0.06
Nodes (42): defaults, env, name, runs-on, steps, run, DB_PASSWORD, DB_TEST_URL (+34 more)

### Community 5 - "Visão e checklist do edital"
Cohesion: 0.07
Nodes (21): Requisitos do edital (inegociáveis), 01 — Visão (docs/01-visao.md), Checklist do edital (9 itens com evidência), Fora de escopo, Hipóteses H1 a H3 (a validar), Impacto esperado, ODS 10 (principal): metas 10.2 e 10.3, ODS 5 (secundária): metas 5.b e 5.a (+13 more)

### Community 6 - "Domínio e ameaças"
Cohesion: 0.13
Nodes (23): Organização falsa tentando aplicar golpe (ator de ameaça), Entidade Categoria, Entidade Inscricao, Entidade Oportunidade, Entidade Organizacao, Público prioritário (lista fixa, da oportunidade), Entidade Usuario, ADR-005 — Cancelar inscrição remove o registro (+15 more)

### Community 7 - "Entrega e documentação"
Cohesion: 0.16
Nodes (22): Seed de demonstração, docs-release (agent), product-analyst (agent), docs/08-entrega.md, README de entrega (Fase 8), /entrega (orquestrador), docs-release (agent), Fase 8 — Entrega (+14 more)

### Community 8 - "Convenções da API e banco"
Cohesion: 0.10
Nodes (21): api-conventions (skill), Bean Validation em todo Request (@Valid), Códigos HTTP (200, 201, 204, 400, 401, 403, 404, 409), DTOs Request/Response separados das entidades, Banco e Flyway (convenções de migração), Formato único de erro (application/problem+json, RFC 9457), Paginação com teto de size, Rotas REST (/api, substantivos no plural em português) (+13 more)

### Community 9 - "Requisitos de perfil e moderação"
Cohesion: 0.10
Nodes (21): Oportunidade disponível, aberta e encerrada, Pontos decididos pelo usuário (P-1 a P-8), RF-04 Entrar e sair, RF-07 Consultar e editar o perfil da própria organização, RF-08 Aprovar ou rejeitar organizações, RF-09 Gerenciar categorias (CRUD 1), RF-10 Restrições de tema e de idade do edital, RF-11 Criar oportunidade (CRUD 2) (+13 more)

### Community 10 - "test-writer e TDD"
Cohesion: 0.14
Nodes (13): test-writer (agent), Identificadores rastreáveis (RF-xx, RNF-xx, RS-xx, UC-xx, ADR-NNN), tdd-cycle (skill), Banco nos testes (ponte_test recriado pelo Flyway), Nomes de teste com identificador do requisito, Teste de componente React (Testing Library), Teste de controller (MockMvc com segurança ativa), Teste de repository (MySQL real, ponte_test) (+5 more)

### Community 11 - "/bootstrap (orquestrador)"
Cohesion: 0.11
Nodes (18): /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), Fase 0 — Bootstrap, frontend-design (recomendado), Playwright MCP (recomendado), ponytail (obrigatório), Portão da Fase 0 (manter ou trocar a proposta) (+10 more)

### Community 12 - "STRIDE, riscos e perguntas da Fase 2"
Cohesion: 0.12
Nodes (9): Condicoes para uma implantacao publica, Confirmacao por senha na exclusao da conta (RF-27), Modelo de ameacas STRIDE por fluxo (F1 a F10), PA-1 Onde o token fica no navegador, PA-4 Avisos contra golpe na tela, Riscos residuais aceitos RR-1 a RR-13, RR-3 Sem limite de taxa geral nem CAPTCHA, RR-4 Organizacao aprovada pode publicar golpe ate o ADMIN agir (+1 more)

### Community 13 - "Cadastro, idade e LGPD"
Cohesion: 0.19
Nodes (12): RF-01 Cadastro de cidadão, RF-02 Idade mínima de 18 anos validada no backend, RF-03 Cadastro de organização, RF-05 Consultar e editar os próprios dados, RF-14 Remover oportunidade (CRUD 2), RF-20 Listar as próprias inscrições (CRUD 3), RF-21 Editar a mensagem da inscrição (CRUD 3), RF-22 Cancelar inscrição (CRUD 3) (+4 more)

### Community 14 - "CI: serviço MySQL"
Cohesion: 0.20
Nodes (10): services, MYSQL_DATABASE, MYSQL_PASSWORD, MYSQL_RANDOM_ROOT_PASSWORD, MYSQL_USER, env, image, options (+2 more)

### Community 15 - "Dependabot"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 16 - "ADR-006 — LF"
Cohesion: 0.50
Nodes (4): ADR-006 — Quebras de linha em LF, fixadas no `.gitattributes`, Cache semântico do graphify usa os bytes do arquivo como chave, core.autocrlf=true no Windows regrava os arquivos em CRLF a cada troca de branch, .gitattributes: * text=auto eol=lf (exceções *.bat e *.cmd em CRLF)

## Knowledge Gaps
- **91 isolated node(s):** `security-architect (agent)`, `Quem cancela pode se inscrever de novo e a vaga aceita é liberada`, `Status CANCELADA (alternativa descartada)`, `JDK 21 (Temurin) no CI`, `JDK 23 local compilando para o nível 21` (+86 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 173 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `README provisório — Ponte` connect `Entrega e documentação` to `Agents de código e revisão`, `PR, gate e estado`, `Skill security-baseline`, `Visão e checklist do edital`, `Domínio e ameaças`, `test-writer e TDD`?**
  _High betweenness centrality (0.247) - this node is a cross-community bridge._
- **What connects `security-architect (agent)`, `Quem cancela pode se inscrever de novo e a vaga aceita é liberada`, `Status CANCELADA (alternativa descartada)` to the rest of the system?**
  _91 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Contrato, docs e entregas` be split into smaller, more focused modules?**
  _Cohesion score 0.05764411027568922 - nodes in this community are weakly interconnected._
- **Why does `Estado do projeto (ESTADO.md)` connect `Skill security-baseline` to `Contrato, docs e entregas`, `Agents de código e revisão`, `Visão e checklist do edital`, `Domínio e ameaças`, `Entrega e documentação`, `/bootstrap (orquestrador)`?**
  _High betweenness centrality (0.222) - this node is a cross-community bridge._
- **Should `Agents de código e revisão` be split into smaller, more focused modules?**
  _Cohesion score 0.07896575821104122 - nodes in this community are weakly interconnected._
- **Why does `PROMPT_CLAUDE_CODE.md — especificação do projeto` connect `Entrega e documentação` to `Contrato, docs e entregas`, `Agents de código e revisão`, `Skill security-baseline`, `Domínio e ameaças`, `Convenções da API e banco`, `/bootstrap (orquestrador)`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Should `PR, gate e estado` be split into smaller, more focused modules?**
  _Cohesion score 0.06280193236714976 - nodes in this community are weakly interconnected._
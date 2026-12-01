# Graph Report - RecodeTalentos  (2026-12-01)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 427 nodes · 884 edges · 18 communities
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 93 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f53c05bc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Diagramas UML e rastreabilidade
- git-workflow (skill)
- Especificação, README e entrega
- frontend-dev (agent)
- Fatia, portão e contrato
- Agents, orquestradores e convenções
- CLAUDE.md, estado e ADR-002
- Produto Ponte e descoberta
- Visão e checklist do edital
- security-baseline (skill)
- CI: serviço MySQL
- CI: parâmetros das actions
- CI: jobs e permissões
- CI: passos
- Dependabot
- CI: job frontend
- CI: job backend
- CI: gatilhos

## God Nodes (most connected - your core abstractions)
1. `PROMPT_CLAUDE_CODE.md — especificação do projeto` - 31 edges
2. `Agents e orquestradores` - 26 edges
3. `security-baseline (skill)` - 24 edges
4. `README provisório — Ponte` - 23 edges
5. `Ponte (mapa único de oportunidades gratuitas)` - 20 edges
6. `Stack (fixa)` - 18 edges
7. `frontend-dev (agent)` - 18 edges
8. `CLAUDE.md — regras permanentes do projeto Ponte` - 18 edges
9. `docs-delivery (skill)` - 17 edges
10. `Skill feature: fatia vertical com TDD, do diagrama ao PR` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Contrato do código (diagramas de classes e de sequência)` --semantically_similar_to--> `Regra 3: diagrama antes do método`  [INFERRED] [semantically similar]
  .claude/agents/uml-architect.md → CLAUDE.md
- `README de entrega (Fase 8)` --semantically_similar_to--> `Definição de pronto da entrega`  [INFERRED] [semantically similar]
  .claude/skills/docs-delivery/SKILL.md → PROMPT_CLAUDE_CODE.md
- `security-reviewer (agent)` --semantically_similar_to--> `/security-review (comando nativo)`  [INFERRED] [semantically similar]
  .claude/agents/security-reviewer.md → PROMPT_CLAUDE_CODE.md
- `Modelo de ameaças STRIDE` --conceptually_related_to--> `Modelo de ameaças STRIDE por fluxo`  [INFERRED]
  .claude/skills/security-baseline/SKILL.md → PROMPT_CLAUDE_CODE.md
- `Verificação de organização (PENDENTE/REJEITADA não publica)` --conceptually_related_to--> `Verificação de organizações (nasce PENDENTE)`  [INFERRED]
  .claude/skills/security-baseline/SKILL.md → PROMPT_CLAUDE_CODE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Cadeia de rastreabilidade: RF/RS → caso de uso → diagrama de sequência → endpoint → testes** — docs_02_requisitos_rf, docs_03_seguranca_rs, docs_04_uml_casos_de_uso_uc, docs_04_uml_sequencia_readme, docs_05_arquitetura_lista_de_endpoints, docs_07_testes [EXTRACTED 1.00]
- **Diagrama de classes e diagramas de sequência formam o contrato do código** — docs_04_uml_classes, docs_04_uml_sequencia_readme, docs_04_uml_classes_contrato_do_codigo, docs_04_uml_sequencia_readme_diagrama_antes_da_implementacao [EXTRACTED 1.00]
- **Documentos UML escritos na Fase 3 pelo uml-architect** — docs_04_uml_atividades, docs_04_uml_casos_de_uso, docs_04_uml_classes, docs_04_uml_er, docs_04_uml_sequencia_readme, docs_04_uml_atividades_uml_architect [EXTRACTED 1.00]
- **Fases de planejamento 1 a 4 aprovadas antes de qualquer código** — _claude_skills_planejar_skill_fase_1_descoberta, _claude_skills_planejar_skill_fase_2_segurança, _claude_skills_planejar_skill_fase_3_uml, _claude_skills_planejar_skill_fase_4_arquitetura, _claude_skills_planejar_skill_aprovação_do_usuário, prompt_claude_code_fase_5_construcao [EXTRACTED 1.00]
- **Revisores acionados em paralelo pelo /gate** — _claude_skills_gate_skill_contract_guardian, _claude_skills_gate_skill_code_reviewer, _claude_skills_gate_skill_security_reviewer [EXTRACTED 1.00]
- **Separação entre test-writer e devs garante o TDD** — _claude_agents_test_writer, prompt_claude_code_backend_dev, prompt_claude_code_frontend_dev, _claude_agents_test_writer_somente_testes, _claude_skills_tdd_cycle_skill_vermelho_verde_refatorar, _claude_skills_tdd_cycle_skill_proibido_alterar_teste, claude_tdd_estrito [EXTRACTED 1.00]
- **Banco MySQL local sem Docker com usuário de privilégio mínimo** — docs_decisoes_adr_002_mysql_local_sem_docker, db_criar_banco, docs_decisoes_adr_002_mysql_local_sem_docker_schemas, _claude_agents_db_engineer_usuario_ponte_app, _claude_skills_tdd_cycle_skill_banco_nos_testes, _claude_skills_security_baseline_skill_banco, _claude_skills_api_conventions_skill_flyway [INFERRED 0.85]
- **Orquestradores do fluxo de fases (bootstrap, retomar, planejar, feature, gate, entrega)** — _claude_skills_bootstrap_skill, _claude_skills_retomar_skill, _claude_skills_planejar_skill, _claude_skills_feature_skill, _claude_skills_gate_skill, _claude_skills_entrega_skill [INFERRED 0.85]

## Communities (18 total, 0 thin omitted)

### Community 0 - "Diagramas UML e rastreabilidade"
Cohesion: 0.06
Nodes (53): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, docs/ESTADO.md, Evidência de testes e cobertura, /gate, graphify update ., ponytail-review (+45 more)

### Community 1 - "git-workflow (skill)"
Cohesion: 0.15
Nodes (9): git-workflow (skill), Pull request com o template, Dependências (Dependabot, verificação no CI), Segredos (variáveis de ambiente, gitleaks no CI), Limites de cobertura (JaCoCo ≥ 80%, v8 ≥ 70%), GitHub Actions (CI), JaCoCo (≥ 80% em service e controller), JDK 21 (Temurin) no CI (+1 more)

### Community 2 - "Especificação, README e entrega"
Cohesion: 0.18
Nodes (19): docs-release (agent), docs/08-entrega.md, README de entrega (Fase 8), /entrega (orquestrador), Definição de pronto (conferência), docs-release (agent), Fase 8 — Entrega, Tag v1.0.0 e release (+11 more)

### Community 3 - "frontend-dev (agent)"
Cohesion: 0.08
Nodes (42): backend-dev (agent), code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px), services/apiClient.js (cliente HTTP único), security-architect (agent) (+34 more)

### Community 4 - "Fatia, portão e contrato"
Cohesion: 0.07
Nodes (49): graphify (obrigatório), ponytail (obrigatório), Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs-delivery (skill), docs/01-visao.md, docs/02-requisitos.md (+41 more)

### Community 5 - "Agents, orquestradores e convenções"
Cohesion: 0.07
Nodes (39): db-engineer (agent), Seed de demonstração, test-writer (agent), Fluxos alternativos (400, 401, 403, 404, 409), uml-architect (agent), api-conventions (skill), Códigos HTTP (200, 201, 204, 400, 401, 403, 404, 409), Banco e Flyway (convenções de migração) (+31 more)

### Community 6 - "CLAUDE.md, estado e ADR-002"
Cohesion: 0.06
Nodes (40): Usuário ponte_app de privilégio mínimo (nunca root), Rotas REST (/api, substantivos no plural em português), /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), Fase 0 — Bootstrap, Playwright MCP (recomendado), Portão da Fase 0 (manter ou trocar a proposta) (+32 more)

### Community 7 - "Produto Ponte e descoberta"
Cohesion: 0.13
Nodes (25): product-analyst (agent), Organização falsa tentando aplicar golpe (ator de ameaça), LGPD (coleta mínima, consentimento, sem dado pessoal em log), Regra do edital (menor de 18 não se cadastra, validado no backend), Requisitos do edital (inegociáveis), Componentes genéricos mantêm os nomes do edital (Navbar, Card, Modal, Footer), H2 em memória (alternativa descartada), Categoria (entidade) (+17 more)

### Community 8 - "Visão e checklist do edital"
Cohesion: 0.10
Nodes (23): 01 — Visão do produto, API em Java, Checklist do edital, Edital 1: alinhado a pelo menos uma das ODS 4, 5, 8 ou 10, Edital 2: não voltado a menores de 18 anos (cadastro valida idade mínima de 18), Edital 3: não trata de esporte, saúde ou religião, Edital 5: backend com API em Java, funcional, Edital 6: pelo menos 3 CRUDs completos operáveis pela interface (+15 more)

### Community 9 - "security-baseline (skill)"
Cohesion: 0.09
Nodes (26): Bean Validation em todo Request (@Valid), DTOs Request/Response separados das entidades, Paginação com teto de size, frontend-design (recomendado), Skill react-components: Componentes React, Acessibilidade (não negociável), Button (componente de exemplo), Componentes reutilizáveis (Navbar, Footer, Card, Button, Input, FormField, Table, Modal, Alert, Pagination, ProtectedRoute) (+18 more)

### Community 10 - "CI: serviço MySQL"
Cohesion: 0.20
Nodes (10): services, MYSQL_DATABASE, MYSQL_PASSWORD, MYSQL_RANDOM_ROOT_PASSWORD, MYSQL_USER, env, image, options (+2 more)

### Community 11 - "CI: parâmetros das actions"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, distribution, fetch-depth, java-version, name, node-version (+1 more)

### Community 12 - "CI: jobs e permissões"
Cohesion: 0.25
Nodes (7): jobs, seguranca, name, permissions, contents, name, runs-on

### Community 13 - "CI: passos"
Cohesion: 0.46
Nodes (8): steps, steps, steps, if, name, run, uses, working-directory

### Community 15 - "Dependabot"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 16 - "CI: job frontend"
Cohesion: 0.29
Nodes (7): defaults, run, defaults, name, runs-on, frontend, working-directory

### Community 17 - "CI: job backend"
Cohesion: 0.29
Nodes (7): env, name, runs-on, DB_PASSWORD, DB_TEST_URL, DB_USER, backend

### Community 18 - "CI: gatilhos"
Cohesion: 0.50
Nodes (4): on, pull_request, push, branches

## Knowledge Gaps
- **66 isolated node(s):** `Capturas de tela (360 px, 768 px e 1280 px)`, `graphify update .`, `ponytail-review`, `test-writer`, `Ativos, atores e fluxos` (+61 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 115 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `README provisório — Ponte` connect `Especificação, README e entrega` to `Diagramas UML e rastreabilidade`, `frontend-dev (agent)`, `Agents, orquestradores e convenções`, `CLAUDE.md, estado e ADR-002`, `Produto Ponte e descoberta`, `Visão e checklist do edital`?**
  _High betweenness centrality (0.201) - this node is a cross-community bridge._
- **What connects `Capturas de tela (360 px, 768 px e 1280 px)`, `graphify update .`, `ponytail-review` to the rest of the system?**
  _66 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Diagramas UML e rastreabilidade` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Why does `PROMPT_CLAUDE_CODE.md — especificação do projeto` connect `Especificação, README e entrega` to `git-workflow (skill)`, `frontend-dev (agent)`, `Fatia, portão e contrato`, `Agents, orquestradores e convenções`, `CLAUDE.md, estado e ADR-002`, `Produto Ponte e descoberta`, `Visão e checklist do edital`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **Should `frontend-dev (agent)` be split into smaller, more focused modules?**
  _Cohesion score 0.0797872340425532 - nodes in this community are weakly interconnected._
- **Why does `01 — Visão do produto` connect `Visão e checklist do edital` to `Diagramas UML e rastreabilidade`, `Especificação, README e entrega`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `Fatia, portão e contrato` be split into smaller, more focused modules?**
  _Cohesion score 0.0660377358490566 - nodes in this community are weakly interconnected._
# Graph Report - RecodeTalentos  (2026-12-01)

## Corpus Check
- 50 files · ~19,734 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 419 nodes · 887 edges · 23 communities (21 shown, 2 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.88)
- Token cost: 437,713 input · 0 output

## Graph Freshness
- Built from commit: `db210a1c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Regras do projeto e agents
- security-architect (agent)
- with
- Convenções de API, React e segurança
- Visão e checklist do edital
- Ponte (projeto final Transforma Futuros)
- Rastreabilidade e template de PR
- Skill feature: fatia vertical com TDD, do diagrama ao PR
- Diagramas UML (Fase 3)
- ADR-001 idioma do código
- env
- ci.yml
- steps
- Estado do projeto
- frontend
- Arquitetura (Fase 4)
- Dependabot
- Modelo de ameaças (Fase 2)
- backend
- Entrega (Fase 8)
- on
- ADR-002-mysql-local-sem-docker.md
- ADR-003-java-nivel-21.md

## God Nodes (most connected - your core abstractions)
1. `CLAUDE.md (regras permanentes do projeto)` - 32 edges
2. `uml-architect (agent)` - 26 edges
3. `README.md (Ponte — em planejamento)` - 24 edges
4. `frontend-dev (agent)` - 23 edges
5. `Stack (fixa)` - 22 edges
6. `backend-dev (agent)` - 21 edges
7. `Requisitos de segurança RS-xx` - 21 edges
8. `security-architect (agent)` - 21 edges
9. `Skill security-baseline: Linha de base de segurança` - 19 edges
10. `Ponte (projeto final Transforma Futuros)` - 19 edges

## Surprising Connections (you probably didn't know these)
- `security-reviewer (agent)` --semantically_similar_to--> `/security-review (comando nativo do Claude Code)`  [INFERRED] [semantically similar]
  .claude/agents/security-reviewer.md → PROMPT_CLAUDE_CODE.md
- `Contrato do código (diagramas de classes e de sequência)` --semantically_similar_to--> `Diagrama antes do método`  [INFERRED] [semantically similar]
  .claude/agents/uml-architect.md → CLAUDE.md
- `Organização falsa tentando aplicar golpe (ator de ameaça)` --conceptually_related_to--> `Verificação de organizações (nasce PENDENTE, ADMIN aprova)`  [INFERRED]
  .claude/agents/security-architect.md → PROMPT_CLAUDE_CODE.md
- `Checklist do pull request` --references--> `Contrato do código`  [INFERRED]
  .github/pull_request_template.md → docs/04-uml/classes.md
- `Evidência de testes e cobertura` --conceptually_related_to--> `Diagrama antes da implementação`  [INFERRED]
  .github/pull_request_template.md → docs/04-uml/sequencia/README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Cadeia de rastreabilidade: RF/RS → caso de uso → diagrama de sequência → endpoint → testes** — docs_02_requisitos_rf, docs_03_seguranca_rs, docs_04_uml_casos_de_uso_uc, docs_04_uml_sequencia_readme, docs_05_arquitetura_lista_de_endpoints, docs_07_testes [EXTRACTED 1.00]
- **Diagrama de classes e diagramas de sequência formam o contrato do código** — docs_04_uml_classes, docs_04_uml_sequencia_readme, docs_04_uml_classes_contrato_do_codigo, docs_04_uml_sequencia_readme_diagrama_antes_da_implementacao [EXTRACTED 1.00]
- **Documentos UML escritos na Fase 3 pelo uml-architect** — docs_04_uml_atividades, docs_04_uml_casos_de_uso, docs_04_uml_classes, docs_04_uml_er, docs_04_uml_sequencia_readme, docs_04_uml_atividades_uml_architect [EXTRACTED 1.00]
- **Fluxo /feature: fatia vertical com TDD, do diagrama ao PR** — prompt_claude_code_feature, _claude_agents_uml_architect, _claude_agents_db_engineer, _claude_agents_test_writer, _claude_agents_backend_dev, _claude_agents_frontend_dev, prompt_claude_code_gate, _claude_agents_docs_release [EXTRACTED 1.00]
- **Portão de qualidade /gate: revisores em paralelo que bloqueiam o PR** — prompt_claude_code_gate, _claude_agents_contract_guardian, _claude_agents_code_reviewer, _claude_agents_security_reviewer, prompt_claude_code_security_review [EXTRACTED 1.00]
- **Revisores acionados em paralelo pelo /gate** — _claude_skills_gate_skill_contract_guardian, _claude_skills_gate_skill_code_reviewer, _claude_skills_gate_skill_security_reviewer [EXTRACTED 1.00]
- **Cadeia de rastreabilidade RF/RS → UC → sequência → endpoint → testes** — _claude_skills_docs_delivery_skill_identificadores_rastreáveis, _claude_skills_docs_delivery_skill_06_rastreabilidade, _claude_skills_uml_mermaid_skill_casos_de_uso, _claude_skills_uml_mermaid_skill_sequencia, _claude_skills_uml_mermaid_skill_classes, _claude_skills_contract_check_skill_diagrama_antes_do_método [INFERRED 0.85]
- **Contrato do código: diagramas, matriz de rastreabilidade e guardião** — prompt_claude_code_docs_04_uml_classes, prompt_claude_code_docs_04_uml_sequencia, prompt_claude_code_docs_04_uml_er, prompt_claude_code_docs_06_rastreabilidade, claude_diagrama_antes_do_metodo, _claude_agents_contract_guardian, _claude_agents_uml_architect [INFERRED 0.85]
- **Orquestradores do fluxo de fases (bootstrap, retomar, planejar, feature, gate, entrega)** — _claude_skills_bootstrap_skill, _claude_skills_retomar_skill, _claude_skills_planejar_skill, _claude_skills_feature_skill, _claude_skills_gate_skill, _claude_skills_entrega_skill [INFERRED 0.85]

## Communities (23 total, 2 thin omitted)

### Community 0 - "Regras do projeto e agents"
Cohesion: 0.06
Nodes (80): backend-dev (agent), code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), db-engineer (agent), docs-release (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px) (+72 more)

### Community 1 - "security-architect (agent)"
Cohesion: 0.28
Nodes (11): security-architect (agent), Organização falsa tentando aplicar golpe (ator de ameaça), JWT, Spring Security, Ativos e atores, docs/03-seguranca.md (modelo de ameaças e requisitos RS-xx), docs/decisoes/ (ADRs curtos), LGPD (coleta mínima, consentimento, edição e exclusão da própria conta) (+3 more)

### Community 2 - "with"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, distribution, fetch-depth, java-version, name, node-version (+1 more)

### Community 3 - "Convenções de API, React e segurança"
Cohesion: 0.06
Nodes (44): Skill api-conventions: Convenções de API e banco, Bean Validation com @Valid, Códigos HTTP (200, 201, 204, 400, 401, 403, 404, 409), DTOs Request/Response separados das entidades, Migrações Flyway, Formato único de erro application/problem+json (RFC 9457), Paginação com teto de size, Rotas REST com prefixo /api e substantivos no plural (+36 more)

### Community 4 - "Visão e checklist do edital"
Cohesion: 0.11
Nodes (23): 01 — Visão do produto, API em Java, Checklist do edital, Edital 1: alinhado a pelo menos uma das ODS 4, 5, 8 ou 10, Edital 2: não voltado a menores de 18 anos (cadastro valida idade mínima de 18), Edital 3: não trata de esporte, saúde ou religião, Edital 5: backend com API em Java, funcional, Edital 6: pelo menos 3 CRUDs completos operáveis pela interface (+15 more)

### Community 5 - "Ponte (projeto final Transforma Futuros)"
Cohesion: 0.20
Nodes (21): Seed de demonstração, product-analyst (agent), Requisitos do edital (inegociáveis), PROMPT_CLAUDE_CODE.md (especificação completa do projeto), Autorização: perfil no endpoint e dono do recurso no service, Categoria (entidade), Definição de pronto da entrega, docs/01-visao.md (problema, ODS, público, impacto, checklist do edital) (+13 more)

### Community 6 - "Rastreabilidade e template de PR"
Cohesion: 0.18
Nodes (11): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, Evidência de testes e cobertura, /gate, graphify update ., ponytail-review, test-writer (+3 more)

### Community 7 - "Skill feature: fatia vertical com TDD, do diagrama ao PR"
Cohesion: 0.06
Nodes (71): Skill bootstrap: Fase 0 completa, Fase 0 (bootstrap idempotente), graphify (grafo de conhecimento), Playwright MCP, ponytail, PROMPT_CLAUDE_CODE.md, Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados) (+63 more)

### Community 8 - "Diagramas UML (Fase 3)"
Cohesion: 0.24
Nodes (14): Edital 4: banco de dados MySQL estruturado, com tabelas relacionadas, MySQL, /planejar, Diagramas de atividades, Aprovação de organização, Fase 3, uml-architect, Casos de uso (+6 more)

### Community 9 - "ADR-001 idioma do código"
Cohesion: 0.12
Nodes (17): Ciclo de vida da inscrição, Publicação de oportunidade, Controllers, DTOs, Services, ADR-001 — Idioma dos identificadores no código, /api/oportunidades, CIDADAO (perfil) (+9 more)

### Community 10 - "env"
Cohesion: 0.20
Nodes (10): services, MYSQL_DATABASE, MYSQL_PASSWORD, MYSQL_RANDOM_ROOT_PASSWORD, MYSQL_USER, env, image, options (+2 more)

### Community 11 - "ci.yml"
Cohesion: 0.25
Nodes (7): jobs, seguranca, name, permissions, contents, name, runs-on

### Community 12 - "steps"
Cohesion: 0.46
Nodes (8): steps, steps, steps, if, name, run, uses, working-directory

### Community 13 - "Estado do projeto"
Cohesion: 0.25
Nodes (8): Bloqueios, Concluído na Fase 0, Decisões do usuário no portão da Fase 0, Estado do projeto, Onde estamos, Pendências técnicas conhecidas, Perguntas em aberto para o usuário, Próximo passo exato

### Community 14 - "frontend"
Cohesion: 0.29
Nodes (7): defaults, run, defaults, name, runs-on, frontend, working-directory

### Community 15 - "Arquitetura (Fase 4)"
Cohesion: 0.20
Nodes (12): Fase 7 (portão final), 05 — Arquitetura, Backlog ordenado de fatias verticais, db-engineer, Fase 4, Lista de endpoints, Versões fixadas das tecnologias, Visão em camadas (+4 more)

### Community 16 - "Dependabot"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 17 - "Modelo de ameaças (Fase 2)"
Cohesion: 0.40
Nodes (6): 03 — Segurança, Ativos, atores e fluxos, Fase 2, Requisitos de segurança (RS-xx), security-architect, Modelo de ameaças STRIDE por fluxo

### Community 18 - "backend"
Cohesion: 0.29
Nodes (7): env, name, runs-on, DB_PASSWORD, DB_TEST_URL, DB_USER, backend

### Community 19 - "Entrega (Fase 8)"
Cohesion: 0.40
Nodes (5): docs-release, 08 — Entrega, /entrega, Fase 8, Roteiro de demonstração e de apresentação

### Community 20 - "on"
Cohesion: 0.50
Nodes (4): on, pull_request, push, branches

## Knowledge Gaps
- **56 isolated node(s):** `Padrões proibidos (dangerouslySetInnerHTML, concatenação em consulta, permitAll, stack trace, dado pessoal em log)`, `Spring Data JPA`, `OpenAPI gerado por springdoc`, `contract-check (skill)`, `.claude/CLAUDE.md (instrução graphify)` (+51 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 103 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `CLAUDE.md (regras permanentes do projeto)` connect `Regras do projeto e agents` to `security-architect (agent)`, `Ponte (projeto final Transforma Futuros)`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `frontend-dev (agent)` (e.g. with `backend-dev (agent)` and `Diagrama antes do método`) actually correct?**
  _`frontend-dev (agent)` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Padrões proibidos (dangerouslySetInnerHTML, concatenação em consulta, permitAll, stack trace, dado pessoal em log)`, `Spring Data JPA`, `OpenAPI gerado por springdoc` to the rest of the system?**
  _56 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Regras do projeto e agents` be split into smaller, more focused modules?**
  _Cohesion score 0.06264609630668537 - nodes in this community are weakly interconnected._
- **Why does `06 — Matriz de rastreabilidade` connect `Arquitetura (Fase 4)` to `Diagramas UML (Fase 3)`, `Modelo de ameaças (Fase 2)`, `Rastreabilidade e template de PR`, `ADR-001 idioma do código`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `Convenções de API, React e segurança` be split into smaller, more focused modules?**
  _Cohesion score 0.05858585858585859 - nodes in this community are weakly interconnected._
- **Why does `Skill security-baseline: Linha de base de segurança` connect `Convenções de API, React e segurança` to `Skill feature: fatia vertical com TDD, do diagrama ao PR`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
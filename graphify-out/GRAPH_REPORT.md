# Graph Report - RecodeTalentos  (2026-12-01)

## Corpus Check
- 54 files · ~30,800 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 502 nodes · 1180 edges · 24 communities (23 shown, 1 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 112 edges (avg confidence: 0.9)
- Token cost: 437,713 input · 0 output

## Graph Freshness
- Built from commit: `2f2bb4dc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Especificação, agents e orquestradores
- Requisitos funcionais e CRUDs
- 03 — Segurança
- docs/ESTADO.md — estado do projeto
- ADR-002 — MySQL instalado no Windows, sem Docker
- product-analyst (agent)
- Fatia, portão e contrato
- Checklist do edital
- CI: serviço MySQL
- CI: parâmetros das actions
- CI: jobs e permissões
- CI: passos
- Dependabot
- CI: job frontend
- CI: job backend
- CI: gatilhos
- Stack (fixa)
- /bootstrap (orquestrador)
- README provisório — Ponte
- 06 — Matriz de rastreabilidade
- uml-architect
- Diagrama de classes
- Checklist do pull request
- ADR-007-exclusao-da-propria-conta.md

## God Nodes (most connected - your core abstractions)
1. `Requisitos funcionais (RF-xx)` - 32 edges
2. `PROMPT_CLAUDE_CODE.md — especificação do projeto` - 31 edges
3. `Agents e orquestradores` - 26 edges
4. `Oportunidade (entidade)` - 24 edges
5. `security-baseline (skill)` - 24 edges
6. `README provisório — Ponte` - 23 edges
7. `docs/ESTADO.md — estado do projeto` - 22 edges
8. `Os três CRUDs exigidos pelo edital (Categoria, Oportunidade, Inscricao)` - 20 edges
9. `Stack (fixa)` - 20 edges
10. `RF-15 Busca pública com filtros` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Contrato do código (diagramas de classes e de sequência)` --semantically_similar_to--> `Regra 3: diagrama antes do método`  [INFERRED] [semantically similar]
  .claude/agents/uml-architect.md → CLAUDE.md
- `README de entrega (Fase 8)` --semantically_similar_to--> `Definição de pronto da entrega`  [INFERRED] [semantically similar]
  .claude/skills/docs-delivery/SKILL.md → PROMPT_CLAUDE_CODE.md
- `security-reviewer (agent)` --semantically_similar_to--> `/security-review (comando nativo)`  [INFERRED] [semantically similar]
  .claude/agents/security-reviewer.md → PROMPT_CLAUDE_CODE.md
- `Integridade garantida no banco (NOT NULL, FK, unicidade)` --conceptually_related_to--> `Inscrição (entidade)`  [INFERRED]
  .claude/agents/db-engineer.md → PROMPT_CLAUDE_CODE.md
- `Pendências técnicas conhecidas` --conceptually_related_to--> `graphify (grafo de conhecimento)`  [INFERRED]
  docs/ESTADO.md → CLAUDE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Alinhamento do Ponte às ODS 10 e 5 pelas metas e requisitos** — prompt_claude_code_ods_10, docs_01_visao_meta_10_2, docs_01_visao_meta_10_3, prompt_claude_code_ods_5, docs_01_visao_meta_5_b, docs_01_visao_meta_5_a, docs_02_requisitos_rf_15, docs_02_requisitos_rf_17, docs_02_requisitos_rf_26 [EXTRACTED 1.00]
- **Cadeia de rastreabilidade: RF/RS → caso de uso → diagrama de sequência → endpoint → testes** — docs_02_requisitos_rf, docs_03_seguranca_rs, docs_04_uml_casos_de_uso_uc, docs_04_uml_sequencia_readme, docs_05_arquitetura_lista_de_endpoints, docs_07_testes [EXTRACTED 1.00]
- **Diagrama de classes e diagramas de sequência formam o contrato do código** — docs_04_uml_classes, docs_04_uml_sequencia_readme, docs_04_uml_classes_contrato_do_codigo, docs_04_uml_sequencia_readme_diagrama_antes_da_implementacao [EXTRACTED 1.00]
- **Documentos UML escritos na Fase 3 pelo uml-architect** — docs_04_uml_atividades, docs_04_uml_casos_de_uso, docs_04_uml_classes, docs_04_uml_er, docs_04_uml_sequencia_readme, docs_04_uml_atividades_uml_architect [EXTRACTED 1.00]
- **Fases de planejamento 1 a 4 aprovadas antes de qualquer código** — _claude_skills_planejar_skill_fase_1_descoberta, _claude_skills_planejar_skill_fase_2_segurança, _claude_skills_planejar_skill_fase_3_uml, _claude_skills_planejar_skill_fase_4_arquitetura, _claude_skills_planejar_skill_aprovação_do_usuário, prompt_claude_code_fase_5_construcao [EXTRACTED 1.00]
- **Revisores acionados em paralelo pelo /gate** — _claude_skills_gate_skill_contract_guardian, _claude_skills_gate_skill_code_reviewer, _claude_skills_gate_skill_security_reviewer [EXTRACTED 1.00]
- **Separação entre test-writer e devs garante o TDD** — _claude_agents_test_writer, prompt_claude_code_backend_dev, prompt_claude_code_frontend_dev, _claude_agents_test_writer_somente_testes, _claude_skills_tdd_cycle_skill_vermelho_verde_refatorar, _claude_skills_tdd_cycle_skill_proibido_alterar_teste, claude_tdd_estrito [EXTRACTED 1.00]
- **Os três CRUDs completos exigidos pelo edital** — docs_02_requisitos_cruds_do_edital, prompt_claude_code_categoria, prompt_claude_code_oportunidade, docs_02_requisitos_inscricao, docs_01_visao_edital_requisito_6 [EXTRACTED 1.00]
- **Banco MySQL local sem Docker com usuário de privilégio mínimo** — docs_decisoes_adr_002_mysql_local_sem_docker, db_criar_banco, docs_decisoes_adr_002_mysql_local_sem_docker_schemas, _claude_agents_db_engineer_usuario_ponte_app, _claude_skills_tdd_cycle_skill_banco_nos_testes, _claude_skills_security_baseline_skill_banco, _claude_skills_api_conventions_skill_flyway [INFERRED 0.85]
- **Moderação humana que mantém a plataforma nas regras do edital** — docs_02_requisitos_rf_08, docs_02_requisitos_rf_10, docs_02_requisitos_rf_18, docs_01_visao_organizacoes_verificadas, docs_01_visao_edital_requisito_3 [INFERRED 0.85]
- **Orquestradores do fluxo de fases (bootstrap, retomar, planejar, feature, gate, entrega)** — _claude_skills_bootstrap_skill, _claude_skills_retomar_skill, _claude_skills_planejar_skill, _claude_skills_feature_skill, _claude_skills_gate_skill, _claude_skills_entrega_skill [INFERRED 0.85]

## Communities (24 total, 1 thin omitted)

### Community 0 - "Especificação, agents e orquestradores"
Cohesion: 0.06
Nodes (72): backend-dev (agent), code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px), services/apiClient.js (cliente HTTP único), security-architect (agent) (+64 more)

### Community 1 - "Requisitos funcionais e CRUDs"
Cohesion: 0.09
Nodes (77): Edital 1: alinhado a pelo menos uma das ODS 4, 5, 8 ou 10, Edital 2: não voltado a menores de 18 anos (cadastro valida idade mínima de 18), Edital 3: não trata de esporte, saúde ou religião, Edital 6: pelo menos 3 CRUDs completos operáveis pela interface, Fora de escopo (edital, privacidade e primeira entrega), Meta 10.2: inclusão social, econômica e política de todos, Meta 10.3: igualdade de oportunidades, Meta 5.a: direitos iguais das mulheres aos recursos econômicos (contribuição indireta) (+69 more)

### Community 2 - "03 — Segurança"
Cohesion: 0.18
Nodes (13): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Evidência de testes e cobertura, /gate, ponytail-review, 03 — Segurança, Ativos, atores e fluxos, Fase 2 (+5 more)

### Community 3 - "docs/ESTADO.md — estado do projeto"
Cohesion: 0.06
Nodes (34): git-workflow (skill), Pull request com o template, /planejar (orquestrador), CLAUDE.md — regras permanentes do projeto Ponte, Comandos (PowerShell 5.1), graphify (grafo de conhecimento), 01 — Visão do produto, Edital 8: proposta deixa claro problema, ODS, público-alvo e impacto esperado (+26 more)

### Community 4 - "ADR-002 — MySQL instalado no Windows, sem Docker"
Cohesion: 0.08
Nodes (28): db-engineer (agent), Seed de demonstração, Usuário ponte_app de privilégio mínimo (nunca root), api-conventions (skill), Bean Validation em todo Request (@Valid), Códigos HTTP (200, 201, 204, 400, 401, 403, 404, 409), DTOs Request/Response separados das entidades, Banco e Flyway (convenções de migração) (+20 more)

### Community 5 - "product-analyst (agent)"
Cohesion: 0.22
Nodes (12): product-analyst (agent), LGPD (coleta mínima, consentimento, sem dado pessoal em log), Regra do edital (menor de 18 não se cadastra, validado no backend), Requisitos do edital (inegociáveis), Componentes genéricos mantêm os nomes do edital (Navbar, Card, Modal, Footer), H2 em memória (alternativa descartada), docs/01-visao.md, docs/02-requisitos.md (+4 more)

### Community 6 - "Fatia, portão e contrato"
Cohesion: 0.06
Nodes (54): graphify (obrigatório), ponytail (obrigatório), Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs-delivery (skill), docs/01-visao.md, docs/02-requisitos.md (+46 more)

### Community 7 - "Checklist do edital"
Cohesion: 0.18
Nodes (14): Checklist do edital, Edital 4: banco de dados MySQL estruturado, com tabelas relacionadas, Edital 5: backend com API em Java, funcional, Edital 7: frontend em ReactJS componentizado (nenhuma página monolítica), Edital 9: site responsivo, Fase 7 (portão final), Critérios de aceitação (dado / quando / então) verificáveis por teste, Requisitos não funcionais (RNF-xx) (+6 more)

### Community 8 - "CI: serviço MySQL"
Cohesion: 0.20
Nodes (10): services, MYSQL_DATABASE, MYSQL_PASSWORD, MYSQL_RANDOM_ROOT_PASSWORD, MYSQL_USER, env, image, options (+2 more)

### Community 9 - "CI: parâmetros das actions"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, distribution, fetch-depth, java-version, name, node-version (+1 more)

### Community 10 - "CI: jobs e permissões"
Cohesion: 0.25
Nodes (7): jobs, seguranca, name, permissions, contents, name, runs-on

### Community 11 - "CI: passos"
Cohesion: 0.46
Nodes (8): steps, steps, steps, if, name, run, uses, working-directory

### Community 12 - "Dependabot"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 13 - "CI: job frontend"
Cohesion: 0.29
Nodes (7): defaults, run, defaults, name, runs-on, frontend, working-directory

### Community 14 - "CI: job backend"
Cohesion: 0.29
Nodes (7): env, name, runs-on, DB_PASSWORD, DB_TEST_URL, DB_USER, backend

### Community 15 - "CI: gatilhos"
Cohesion: 0.50
Nodes (4): on, pull_request, push, branches

### Community 16 - "Stack (fixa)"
Cohesion: 0.09
Nodes (22): ADR (até 15 linhas: contexto, decisão, alternativas, consequência), Dependências (Dependabot, verificação no CI), Segredos (variáveis de ambiente, gitleaks no CI), Limites de cobertura (JaCoCo ≥ 80%, v8 ≥ 70%), BCrypt, Bean Validation, GitHub Actions (CI), JaCoCo (≥ 80% em service e controller) (+14 more)

### Community 17 - "/bootstrap (orquestrador)"
Cohesion: 0.12
Nodes (17): /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), Fase 0 — Bootstrap, frontend-design (recomendado), Playwright MCP (recomendado), Portão da Fase 0 (manter ou trocar a proposta), Skill react-components: Componentes React (+9 more)

### Community 18 - "README provisório — Ponte"
Cohesion: 0.17
Nodes (16): docs-release (agent), docs/08-entrega.md, README de entrega (Fase 8), docs-release (agent), Fase 8 — Entrega, Tag v1.0.0 e release, docs-release, 08 — Entrega (+8 more)

### Community 19 - "06 — Matriz de rastreabilidade"
Cohesion: 0.22
Nodes (11): 05 — Arquitetura, Backlog ordenado de fatias verticais, db-engineer, Fase 4, Lista de endpoints, Versões fixadas das tecnologias, Visão em camadas, 06 — Matriz de rastreabilidade (+3 more)

### Community 20 - "uml-architect"
Cohesion: 0.24
Nodes (10): Diagramas de atividades, Aprovação de organização, Cadastro com validação de idade, Ciclo de vida da inscrição, Fase 3, Publicação de oportunidade, uml-architect, Casos de uso (+2 more)

### Community 21 - "Diagrama de classes"
Cohesion: 0.28
Nodes (7): Diagrama de classes, Controllers, DTOs, Repositories, Services, Diagramas de sequência, Fluxos alternativos (400, 401, 403, 404, 409)

### Community 22 - "Checklist do pull request"
Cohesion: 0.40
Nodes (4): Checklist do pull request, docs/ESTADO.md, graphify update ., test-writer

## Knowledge Gaps
- **64 isolated node(s):** `services/apiClient.js (cliente HTTP único)`, `Padrões proibidos (dangerouslySetInnerHTML, concatenação em consulta, permitAll, stack trace, dado pessoal em log)`, `Teste de componente React (Testing Library)`, `Teste de service (JUnit 5 + Mockito)`, `.claude/CLAUDE.md (instrução graphify)` (+59 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 119 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `README provisório — Ponte` connect `README provisório — Ponte` to `Especificação, agents e orquestradores`, `Requisitos funcionais e CRUDs`, `03 — Segurança`, `docs/ESTADO.md — estado do projeto`, `product-analyst (agent)`, `Stack (fixa)`, `06 — Matriz de rastreabilidade`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **What connects `services/apiClient.js (cliente HTTP único)`, `Padrões proibidos (dangerouslySetInnerHTML, concatenação em consulta, permitAll, stack trace, dado pessoal em log)`, `Teste de componente React (Testing Library)` to the rest of the system?**
  _64 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Especificação, agents e orquestradores` be split into smaller, more focused modules?**
  _Cohesion score 0.055600106923282544 - nodes in this community are weakly interconnected._
- **Why does `PROMPT_CLAUDE_CODE.md — especificação do projeto` connect `Especificação, agents e orquestradores` to `Requisitos funcionais e CRUDs`, `docs/ESTADO.md — estado do projeto`, `ADR-002 — MySQL instalado no Windows, sem Docker`, `product-analyst (agent)`, `Fatia, portão e contrato`, `Stack (fixa)`, `/bootstrap (orquestrador)`, `README provisório — Ponte`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Should `Requisitos funcionais e CRUDs` be split into smaller, more focused modules?**
  _Cohesion score 0.08925673482635509 - nodes in this community are weakly interconnected._
- **Why does `docs/ESTADO.md — estado do projeto` connect `docs/ESTADO.md — estado do projeto` to `Especificação, agents e orquestradores`, `Requisitos funcionais e CRUDs`, `ADR-002 — MySQL instalado no Windows, sem Docker`, `Fatia, portão e contrato`, `/bootstrap (orquestrador)`, `README provisório — Ponte`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Should `docs/ESTADO.md — estado do projeto` be split into smaller, more focused modules?**
  _Cohesion score 0.06377551020408163 - nodes in this community are weakly interconnected._
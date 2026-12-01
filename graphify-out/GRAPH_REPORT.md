# Graph Report - RecodeTalentos  (2026-12-01)

## Corpus Check
- 53 files · ~29,729 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 500 nodes · 1179 edges · 16 communities
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 112 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Especificação, agents e orquestradores
- Requisitos funcionais e CRUDs
- README, UML e rastreabilidade
- Estado, CLAUDE.md e stack
- Segurança, banco e convenções
- Entrega, edital e fases
- Fatia, portão e contrato
- Visão, checklist e RNF
- CI: serviço MySQL
- CI: parâmetros das actions
- CI: jobs e permissões
- CI: passos
- Dependabot
- CI: job frontend
- CI: job backend
- CI: gatilhos

## God Nodes (most connected - your core abstractions)
1. `Requisitos funcionais (RF-xx)` - 32 edges
2. `PROMPT_CLAUDE_CODE.md — especificação do projeto` - 31 edges
3. `Agents e orquestradores` - 26 edges
4. `Oportunidade (entidade)` - 24 edges
5. `security-baseline (skill)` - 24 edges
6. `README provisório — Ponte` - 23 edges
7. `docs/ESTADO.md — estado do projeto` - 22 edges
8. `Stack (fixa)` - 20 edges
9. `Os três CRUDs exigidos pelo edital (Categoria, Oportunidade, Inscricao)` - 20 edges
10. `CLAUDE.md — regras permanentes do projeto Ponte` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Contrato do código (diagramas de classes e de sequência)` --semantically_similar_to--> `Regra 3: diagrama antes do método`  [INFERRED] [semantically similar]
  .claude/agents/uml-architect.md → CLAUDE.md
- `Falha de conexão tem de ser óbvia` --conceptually_related_to--> `ADR-002 — MySQL instalado no Windows, sem Docker`  [INFERRED]
  .claude/skills/tdd-cycle/SKILL.md → docs/decisoes/ADR-002-mysql-local-sem-docker.md
- `README de entrega (Fase 8)` --semantically_similar_to--> `Definição de pronto da entrega`  [INFERRED] [semantically similar]
  .claude/skills/docs-delivery/SKILL.md → PROMPT_CLAUDE_CODE.md
- `Modelo de ameaças STRIDE` --conceptually_related_to--> `Modelo de ameaças STRIDE por fluxo`  [INFERRED]
  .claude/skills/security-baseline/SKILL.md → PROMPT_CLAUDE_CODE.md
- `security-reviewer (agent)` --semantically_similar_to--> `/security-review (comando nativo)`  [INFERRED] [semantically similar]
  .claude/agents/security-reviewer.md → PROMPT_CLAUDE_CODE.md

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
- **Os três CRUDs completos exigidos pelo edital** — docs_02_requisitos_cruds_do_edital, prompt_claude_code_categoria, prompt_claude_code_oportunidade, docs_02_requisitos_inscricao, docs_01_visao_edital_requisito_6 [EXTRACTED 1.00]
- **Alinhamento do Ponte às ODS 10 e 5 pelas metas e requisitos** — prompt_claude_code_ods_10, docs_01_visao_meta_10_2, docs_01_visao_meta_10_3, prompt_claude_code_ods_5, docs_01_visao_meta_5_b, docs_01_visao_meta_5_a, docs_02_requisitos_rf_15, docs_02_requisitos_rf_17, docs_02_requisitos_rf_26 [EXTRACTED 1.00]
- **Moderação humana que mantém a plataforma nas regras do edital** — docs_02_requisitos_rf_08, docs_02_requisitos_rf_10, docs_02_requisitos_rf_18, docs_01_visao_organizacoes_verificadas, docs_01_visao_edital_requisito_3 [INFERRED 0.85]

## Communities (16 total, 0 thin omitted)

### Community 0 - "Especificação, agents e orquestradores"
Cohesion: 0.05
Nodes (69): backend-dev (agent), code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px), services/apiClient.js (cliente HTTP único), security-architect (agent) (+61 more)

### Community 1 - "Requisitos funcionais e CRUDs"
Cohesion: 0.10
Nodes (73): Edital 2: não voltado a menores de 18 anos (cadastro valida idade mínima de 18), Edital 3: não trata de esporte, saúde ou religião, Edital 6: pelo menos 3 CRUDs completos operáveis pela interface, Fora de escopo (edital, privacidade e primeira entrega), Meta 10.2: inclusão social, econômica e política de todos, Meta 10.3: igualdade de oportunidades, Meta 5.a: direitos iguais das mulheres aos recursos econômicos (contribuição indireta), Meta 5.b: tecnologias de informação para o empoderamento das mulheres (+65 more)

### Community 2 - "README, UML e rastreabilidade"
Cohesion: 0.05
Nodes (56): docs-release (agent), Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, docs/ESTADO.md, Evidência de testes e cobertura, /gate, graphify update . (+48 more)

### Community 3 - "Estado, CLAUDE.md e stack"
Cohesion: 0.05
Nodes (46): Usuário ponte_app de privilégio mínimo (nunca root), /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), Fase 0 — Bootstrap, frontend-design (recomendado), Playwright MCP (recomendado), Portão da Fase 0 (manter ou trocar a proposta) (+38 more)

### Community 4 - "Segurança, banco e convenções"
Cohesion: 0.05
Nodes (43): db-engineer (agent), Seed de demonstração, Fluxos alternativos (400, 401, 403, 404, 409), api-conventions (skill), Bean Validation em todo Request (@Valid), Códigos HTTP (200, 201, 204, 400, 401, 403, 404, 409), DTOs Request/Response separados das entidades, Banco e Flyway (convenções de migração) (+35 more)

### Community 5 - "Entrega, edital e fases"
Cohesion: 0.07
Nodes (38): product-analyst (agent), docs-delivery (skill), docs/01-visao.md, docs/02-requisitos.md, docs/03-seguranca.md, docs/07-testes.md, docs/08-entrega.md, Checklist do edital com link para a evidência (+30 more)

### Community 6 - "Fatia, portão e contrato"
Cohesion: 0.09
Nodes (36): graphify (obrigatório), ponytail (obrigatório), Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs/04-uml/, docs/05-arquitetura.md, docs/06-rastreabilidade.md (+28 more)

### Community 7 - "Visão, checklist e RNF"
Cohesion: 0.08
Nodes (30): 01 — Visão do produto, Checklist do edital, Edital 1: alinhado a pelo menos uma das ODS 4, 5, 8 ou 10, Edital 4: banco de dados MySQL estruturado, com tabelas relacionadas, Edital 5: backend com API em Java, funcional, Edital 7: frontend em ReactJS componentizado (nenhuma página monolítica), Edital 8: proposta deixa claro problema, ODS, público-alvo e impacto esperado, Edital 9: site responsivo (+22 more)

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

## Knowledge Gaps
- **64 isolated node(s):** `Capturas de tela (360 px, 768 px e 1280 px)`, `graphify update .`, `ponytail-review`, `test-writer`, `Ativos, atores e fluxos` (+59 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 117 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `README provisório — Ponte` connect `README, UML e rastreabilidade` to `Especificação, agents e orquestradores`, `Requisitos funcionais e CRUDs`, `Estado, CLAUDE.md e stack`, `Entrega, edital e fases`, `Visão, checklist e RNF`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **What connects `Capturas de tela (360 px, 768 px e 1280 px)`, `graphify update .`, `ponytail-review` to the rest of the system?**
  _64 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Especificação, agents e orquestradores` be split into smaller, more focused modules?**
  _Cohesion score 0.05362614913176711 - nodes in this community are weakly interconnected._
- **Why does `PROMPT_CLAUDE_CODE.md — especificação do projeto` connect `Especificação, agents e orquestradores` to `Requisitos funcionais e CRUDs`, `README, UML e rastreabilidade`, `Estado, CLAUDE.md e stack`, `Segurança, banco e convenções`, `Entrega, edital e fases`, `Visão, checklist e RNF`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Should `Requisitos funcionais e CRUDs` be split into smaller, more focused modules?**
  _Cohesion score 0.09513513513513513 - nodes in this community are weakly interconnected._
- **Why does `docs/ESTADO.md — estado do projeto` connect `Estado, CLAUDE.md e stack` to `Especificação, agents e orquestradores`, `Requisitos funcionais e CRUDs`, `README, UML e rastreabilidade`, `Entrega, edital e fases`, `Fatia, portão e contrato`, `Visão, checklist e RNF`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Should `README, UML e rastreabilidade` be split into smaller, more focused modules?**
  _Cohesion score 0.05084745762711865 - nodes in this community are weakly interconnected._
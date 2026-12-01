# Graph Report - RecodeTalentos  (2026-12-01)

## Corpus Check
- 63 files · ~77,772 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 748 nodes · 1242 edges · 66 communities (53 shown, 13 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 132 edges (avg confidence: 0.84)
- Token cost: 302,363 input · 0 output

## Community Hubs (Navigation)
- Segurança: STRIDE e RS
- Skills e fases de entrega
- Estado, matriz e UML
- Sequência: oportunidades e categorias (UC-09 a 17)
- Sequência: remoções e listagens (UC-18 a 30)
- Sequência: cadastro, login e conta
- Domínio e orquestração
- Skills de API e React
- Inscrição: status e cancelamento
- Entrega, testes e PR
- Especificação e Fases 3 e 4
- README e Fase 1
- Três CRUDs do edital
- CLAUDE.md e regras
- Agents de segurança
- Requisitos: restrições e remoção
- Sequência: sair e meus dados
- Moderação pelo ADMIN
- Agents de código
- TDD
- Orquestradores e git
- Skill security-baseline
- Usuário e organização (entidade e tabela)
- /gate e revisores
- db-engineer e banco
- ADRs de idioma e Java
- CI: serviço MySQL
- Prioridades e cadastro
- Perfil da organização
- CI: cache e setup
- Busca e detalhe
- Auth: services e controller
- Rotas públicas (verbo, padrão)
- CI: jobs
- CI: passos
- RF de acesso por perfil
- Services de oportunidade e categoria
- 05 — Arquitetura
- Dependabot
- CI: frontend
- CI: backend
- Oportunidade e inscrição (entidade e tabela)
- Inicializadores ADMIN e demo
- Visão: problema e solução
- Organização: service e senha
- DTOs com perfil @Null
- UC-19 Inscrições da oportunidade
- UC-21 Inscrever-se
- UC-23 Editar mensagem
- UC-31 Listar usuários
- ADR-006 — LF
- Frontend: serviços e rotas
- CI: gatilhos
- Tratamento de erro
- Paginação
- graphify-extractor
- Checklist do edital
- Impacto esperado
- ODS 10
- ODS 5
- Público-alvo
- DTOs de saída
- Mecanismos a confirmar
- Repositories
- Regras do banco

## God Nodes (most connected - your core abstractions)
1. `03 — Segurança` - 58 edges
2. `02 - Requisitos` - 35 edges
3. `PROMPT_CLAUDE_CODE.md — especificação do projeto` - 29 edges
4. `README provisório — Ponte` - 21 edges
5. `Estado do projeto` - 19 edges
6. `Ponte (mapa único de oportunidades gratuitas)` - 19 edges
7. `docs-delivery (skill)` - 16 edges
8. `Skill feature: fatia vertical com TDD, do diagrama ao PR` - 15 edges
9. `/bootstrap (orquestrador)` - 15 edges
10. `Requisitos numerados RS-xx` - 14 edges

## Surprising Connections (you probably didn't know these)
- `security-reviewer (agent)` --semantically_similar_to--> `/security-review (comando nativo)`  [INFERRED] [semantically similar]
  .claude/agents/security-reviewer.md → PROMPT_CLAUDE_CODE.md
- `README de entrega (Fase 8)` --semantically_similar_to--> `Definição de pronto da entrega`  [INFERRED] [semantically similar]
  .claude/skills/docs-delivery/SKILL.md → PROMPT_CLAUDE_CODE.md
- `Idade 18 anos com relogio no fuso de Brasilia` --implements--> `RF-02 Idade minima de 18 anos no backend`  [INFERRED]
  .claude/skills/security-baseline/SKILL.md → docs/02-requisitos.md
- `ProtectedRoute por perfil` --conceptually_related_to--> `RF-06 Acesso por perfil e por dono`  [INFERRED]
  .claude/skills/react-components/SKILL.md → docs/02-requisitos.md
- `Tabela de como cumprir cada RS (RS-01 a RS-35)` --conceptually_related_to--> `Bloqueio de login apos 5 falhas`  [INFERRED]
  .claude/skills/security-baseline/SKILL.md → docs/02-requisitos.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Fases de planejamento 1 a 4 aprovadas antes de qualquer código** — _claude_skills_planejar_skill_fase_1_descoberta, _claude_skills_planejar_skill_fase_2_segurança, _claude_skills_planejar_skill_fase_3_uml, _claude_skills_planejar_skill_fase_4_arquitetura, _claude_skills_planejar_skill_aprovação_do_usuário, prompt_claude_code_fase_5_construcao [EXTRACTED 1.00]
- **Revisores acionados em paralelo pelo /gate** — _claude_skills_gate_skill_contract_guardian, _claude_skills_gate_skill_code_reviewer, _claude_skills_gate_skill_security_reviewer [EXTRACTED 1.00]
- **Separação entre test-writer e devs garante o TDD** — _claude_agents_test_writer, prompt_claude_code_backend_dev, prompt_claude_code_frontend_dev, _claude_agents_test_writer_somente_testes, _claude_skills_tdd_cycle_skill_vermelho_verde_refatorar, _claude_skills_tdd_cycle_skill_proibido_alterar_teste [EXTRACTED 1.00]
- **Decisões sobre remoção de registros e dados pessoais (ADR-005, ADR-007)** — docs_decisoes_adr_005_cancelar_inscricao_remove_registro, docs_decisoes_adr_007_exclusao_da_propria_conta, docs_01_visao_fora_de_escopo [INFERRED 0.75]
- **CRUD de Oportunidade** — docs_02_requisitos_rf_11, docs_02_requisitos_rf_12, docs_02_requisitos_rf_13, docs_02_requisitos_rf_14, docs_02_requisitos_rf_15, docs_02_requisitos_rf_16 [EXTRACTED 1.00]
- **CRUD de Inscricao** — docs_02_requisitos_rf_19, docs_02_requisitos_rf_20, docs_02_requisitos_rf_21, docs_02_requisitos_rf_22, docs_02_requisitos_rf_23, docs_02_requisitos_rf_24 [EXTRACTED 1.00]
- **Sessao segura: cookie, CSRF e apiClient** — _claude_skills_security_baseline_skill_jwt_cookie, _claude_skills_security_baseline_skill_csrf, _claude_skills_react_components_skill_sessao_cookie, _claude_skills_react_components_skill_api_client [INFERRED 0.85]
- **Cadeia de sessão: JWT, cookie HttpOnly, CSRF e mesmo host** — docs_03_seguranca_rs_05, docs_03_seguranca_rs_06, docs_03_seguranca_rs_07, docs_03_seguranca_rs_08, docs_03_seguranca_rs_24 [EXTRACTED 1.00]
- **Controle de acesso em camadas** — docs_03_seguranca_rs_09, docs_03_seguranca_rs_10, docs_03_seguranca_rs_11, docs_03_seguranca_rs_12 [EXTRACTED 1.00]
- **Requisitos de LGPD** — docs_03_seguranca_rs_30, docs_03_seguranca_rs_31, docs_03_seguranca_rs_32, docs_03_seguranca_rs_33 [EXTRACTED 1.00]
- **Mecanismo de operação pública por par (verbo, caminho)** — docs_04_uml_classes_securityconfig, docs_04_uml_classes_cookietokenresolver, docs_decisoes_adr_018_rotas_eu_minha_exclusao_aprovacao, docs_decisoes_adr_016_resolver_ignora_cookie_em_publicas [EXTRACTED 0.95]
- **Fluxo de autenticação e sessão** — docs_04_uml_classes_authservice, docs_04_uml_classes_tokenservice, docs_04_uml_classes_tentativaloginservice, docs_04_uml_classes_usuariodetailsservice, docs_04_uml_classes_usuariojwtconverter [EXTRACTED 0.95]
- **Exclusão de conta com remoção lógica** — docs_decisoes_adr_014_remocao_logica_oportunidade_removida, docs_04_uml_er_apagado_vs_marcado, docs_04_uml_classes_usuarioservice, docs_04_uml_classes_oportunidaderepository, docs_04_uml_classes_inscricaorepository [INFERRED 0.85]
- **Cinco fluxos de negócio da Fase 3** — docs_04_uml_atividades_cadastro_com_validacao_de_idade, docs_04_uml_atividades_aprovacao_de_organizacao, docs_04_uml_atividades_publicacao_de_oportunidade, docs_04_uml_atividades_ciclo_de_vida_da_inscricao, docs_04_uml_atividades_limite_de_tentativas_de_senha [EXTRACTED 1.00]
- **Classes da cadeia de segurança por requisição** — docs_04_uml_sequencia_transversal_cadeia_de_seguranca_securityconfig, docs_04_uml_sequencia_transversal_cadeia_de_seguranca_cookietokenresolver, docs_04_uml_sequencia_transversal_cadeia_de_seguranca_usuariojwtconverter, docs_04_uml_sequencia_transversal_cadeia_de_seguranca_usuariorepository [EXTRACTED 1.00]
- **Cadastro, login e logout compartilham a cadeia de autenticação** — docs_04_uml_sequencia_uc_01_cadastrar_cidadao_endpoint_post_usuarios, docs_04_uml_sequencia_uc_03_entrar_endpoint_post_auth_login, docs_04_uml_sequencia_uc_04_sair_endpoint_post_auth_logout [INFERRED 0.75]
- **Operações que contam falhas no mesmo contador de tentativas** — docs_04_uml_sequencia_uc_03_entrar_tentativaloginservice, docs_04_uml_sequencia_uc_07_trocar_senha_usuarioservice_alterarsenha, docs_04_uml_sequencia_uc_08_excluir_conta_usuarioservice_excluirconta [EXTRACTED 1.00]
- **CRUD de oportunidade pela organização** — docs_04_uml_sequencia_uc_15_criar_oportunidade_oportunidadeservice_criar, docs_04_uml_sequencia_uc_16_listar_minhas_oportunidades_oportunidadeservice_listarminhas, docs_04_uml_sequencia_uc_17_editar_oportunidade_oportunidadeservice_atualizar [EXTRACTED 1.00]
- **CRUD 3: inscrições (UC-19 a UC-24)** — docs_04_uml_sequencia_uc_19_listar_inscricoes_da_oportunidade, docs_04_uml_sequencia_uc_20_alterar_status_da_inscricao, docs_04_uml_sequencia_uc_21_inscrever_se, docs_04_uml_sequencia_uc_22_listar_minhas_inscricoes, docs_04_uml_sequencia_uc_23_editar_mensagem_da_inscricao, docs_04_uml_sequencia_uc_24_cancelar_inscricao [EXTRACTED 1.00]
- **CRUD 1: categorias (UC-28 a UC-30)** — docs_04_uml_sequencia_uc_28_criar_categoria, docs_04_uml_sequencia_uc_29_editar_categoria, docs_04_uml_sequencia_uc_30_remover_categoria [EXTRACTED 1.00]

## Communities (66 total, 13 thin omitted)

### Community 0 - "Segurança: STRIDE e RS"
Cohesion: 0.05
Nodes (67): 03 — Segurança, Ativos A1 a A7, Atores incluindo organização falsa, O que os requisitos pedem à Fase 3 (UML), O que os requisitos pedem à Fase 4 (arquitetura), Fronteiras de confiança navegador, API e MySQL, Condições para uma implantação pública, PA-1 Token em cookie HttpOnly decidida (+59 more)

### Community 1 - "Skills e fases de entrega"
Cohesion: 0.05
Nodes (52): graphify (obrigatório), Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs-delivery (skill), docs/01-visao.md, docs/02-requisitos.md, docs/03-seguranca.md (+44 more)

### Community 2 - "Estado, matriz e UML"
Cohesion: 0.08
Nodes (40): Diagramas de atividades, Fluxo: aprovação de organização, Fluxo: cadastro com validação de idade, Fluxo: ciclo de vida da inscrição, Fluxo: limite de tentativas de senha (RS-04), Fluxo: publicação de oportunidade, Casos de uso (UC-01 a UC-34), Atores: Visitante, Cidadão, Organização, Admin, Sistema (+32 more)

### Community 3 - "Sequência: oportunidades e categorias (UC-09 a 17)"
Cohesion: 0.11
Nodes (28): UC-09 Listar categorias, BuscaPage, CategoriaService.listar, GET /api/categorias, UC-10 Buscar oportunidades, BuscaPage, GET /api/oportunidades, OportunidadeRepository.buscarDisponiveisAbertas (+20 more)

### Community 4 - "Sequência: remoções e listagens (UC-18 a 30)"
Cohesion: 0.08
Nodes (29): O que é apagado e o que é só marcado, Chaves, unicidade e índices (sem cascata), UC-18 — Remover oportunidade, DELETE /api/oportunidades/{id}, MinhasOportunidadesPage, OportunidadeService.remover, Remoção lógica de oportunidade (removida=true), UC-22 — Listar minhas inscrições (+21 more)

### Community 5 - "Sequência: cadastro, login e conta"
Cohesion: 0.11
Nodes (21): UC-01 Cadastrar-se como cidadão, CadastroCidadaoPage, POST /api/usuarios, UsuarioService.criarUsuario, UC-02 Cadastrar organização, CadastroOrganizacaoPage, POST /api/organizacoes, OrganizacaoService.cadastrar (+13 more)

### Community 6 - "Domínio e orquestração"
Cohesion: 0.12
Nodes (21): Organização falsa tentando aplicar golpe (ator de ameaça), /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), Fase 0 — Bootstrap, frontend-design (recomendado), Playwright MCP (recomendado), ponytail (obrigatório) (+13 more)

### Community 7 - "Skills de API e React"
Cohesion: 0.11
Nodes (19): Tabela de codigos HTTP, Skill api-conventions, DTOs Request e Response separados da entidade, Erro application/problem+json RFC 9457 com campos, Convencao snake_case singular e constraints nomeadas, Paginacao page/size teto 50 (RS-26), Rotas REST /api substantivo plural, apiClient unico cliente HTTP (+11 more)

### Community 8 - "Inscrição: status e cancelamento"
Cohesion: 0.12
Nodes (16): Fora de escopo, InscricaoController, InscricaoRepository, InscricaoService, UC-20 — Alterar status da inscrição, PUT /api/inscricoes/{id}/status, InscricaoService.alterarStatus, InscricoesOportunidadePage (+8 more)

### Community 9 - "Entrega, testes e PR"
Cohesion: 0.12
Nodes (17): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, docs/ESTADO.md, Evidência de testes e cobertura, /gate, graphify update ., ponytail-review (+9 more)

### Community 10 - "Especificação e Fases 3 e 4"
Cohesion: 0.19
Nodes (13): uml-architect (agent), PROMPT_CLAUDE_CODE.md — especificação do projeto, ci.yml com três jobs (backend, frontend, segurança), docs/04-uml/ (casos de uso, atividades, classes, sequência, ER), docs/05-arquitetura.md, Fase 3 — UML, Fase 4 — Arquitetura, Fase 5 — Construção (+5 more)

### Community 11 - "README e Fase 1"
Cohesion: 0.19
Nodes (15): docs-release (agent), product-analyst (agent), docs/01-visao.md, docs/02-requisitos.md, docs/07-testes.md, docs/08-entrega.md, Fase 1 — Descoberta, Idade mínima de 18 anos no cadastro (+7 more)

### Community 12 - "Três CRUDs do edital"
Cohesion: 0.22
Nodes (16): Entidade Categoria, Entidade Inscricao, Entidade Oportunidade, Entidade Organizacao, Entidade Usuario, Regra Link https, RF-09 Gerenciar categorias (CRUD 1), RF-11 Criar oportunidade (CRUD 2) (+8 more)

### Community 13 - "CLAUDE.md e regras"
Cohesion: 0.20
Nodes (8): Banco MySQL e migracoes Flyway, Ciclo entre fases: PR, merge, clear, retomar, CLAUDE.md instrucoes do projeto, Regras do graphify, Memoria externa: grafo e ESTADO.md, Projeto Ponte - Transforma Futuros, Requisitos do edital inegociaveis, Stack fixa (Java 21, Spring Boot, MySQL, React/Vite)

### Community 14 - "Agents de segurança"
Cohesion: 0.26
Nodes (12): security-architect (agent), security-reviewer (agent), Padrões proibidos (dangerouslySetInnerHTML, concatenação em consulta, permitAll, stack trace, dado pessoal em log), Autorização por perfil e dono do recurso, docs/03-seguranca.md, Fase 2 — Segurança, Fase 7 — Verificação, LGPD (+4 more)

### Community 15 - "Requisitos: restrições e remoção"
Cohesion: 0.24
Nodes (14): Acessibilidade nao negociavel, 02 - Requisitos, Moderacao humana depois da publicacao, Aviso Oportunidade indisponivel, RF-10 Restricoes de tema e idade do edital, RF-14 Remover oportunidade, RF-18 Admin remove oportunidade fora das regras, RF-22 Cancelar inscricao (+6 more)

### Community 16 - "Sequência: sair e meus dados"
Cohesion: 0.23
Nodes (12): UC-04 Sair, POST /api/auth/logout, SessaoProvider.sair, TokenService.cookieDeEncerramento, UC-05 Consultar os próprios dados, GET /api/usuarios/eu, MeusDadosPage, SessaoProvider (recuperação da sessão) (+4 more)

### Community 17 - "Moderação pelo ADMIN"
Cohesion: 0.18
Nodes (14): UC-26 — Aprovar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only), POST /api/organizacoes/{id}/aprovacao, OrganizacaoService.aprovar, UC-27 — Rejeitar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only) (+6 more)

### Community 18 - "Agents de código"
Cohesion: 0.29
Nodes (10): backend-dev (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px), test-writer (agent), graphify (grafo de conhecimento, gatilho /graphify), context7 (documentação atual das bibliotecas), frontend-design (plugin), frontend-dev (agent) (+2 more)

### Community 19 - "TDD"
Cohesion: 0.15
Nodes (9): Identificadores rastreáveis (RF-xx, RNF-xx, RS-xx, UC-xx, ADR-NNN), tdd-cycle (skill), Limites de cobertura (JaCoCo ≥ 80%, v8 ≥ 70%), Nomes de teste com identificador do requisito, Teste de componente React (Testing Library), Teste de controller (MockMvc com segurança ativa), Teste de página React (cliente HTTP mockado), Teste de service (JUnit 5 + Mockito) (+1 more)

### Community 20 - "Orquestradores e git"
Cohesion: 0.17
Nodes (11): .claude/CLAUDE.md (instrução graphify), Skill git-workflow, Branches por fase ou fatia, nunca em main, Pull request com template e merge pelo usuário, /planejar (orquestrador), Fase 3 — UML, Skill retomar, backend-dev (agent) (+3 more)

### Community 21 - "Skill security-baseline"
Cohesion: 0.20
Nodes (11): Sessao por cookie HttpOnly e XSRF (ADR-009), CSRF ligado, nunca desligar, Skill security-baseline, Fonte de verdade docs/03-seguranca.md, Idade 18 anos com relogio no fuso de Brasilia, JWT HS256 em cookie HttpOnly Secure SameSite Strict, LGPD: coleta minima, aceite, exclusao, Log so com ids (+3 more)

### Community 22 - "Usuário e organização (entidade e tabela)"
Cohesion: 0.27
Nodes (10): Diagrama de classes, DecisaoOrganizacao (entidade, histórico só de inserções), Enumerações do domínio (Perfil, StatusOrganizacao, StatusInscricao, Modalidade, PublicoPrioritario, Uf), Organizacao (entidade), Usuario (entidade), Modelo entidade-relacionamento, Tabela decisao_organizacao, Tabela organizacao (+2 more)

### Community 23 - "/gate e revisores"
Cohesion: 0.27
Nodes (10): code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), contract-check (skill), contract-guardian (agent), docs/06-rastreabilidade.md (matriz de rastreabilidade), /gate (portão de qualidade), graphify (skill de terceiros) (+2 more)

### Community 24 - "db-engineer e banco"
Cohesion: 0.24
Nodes (7): db-engineer (agent), Seed de demonstração, Usuário ponte_app de privilégio mínimo (nunca root), Fase 4 — Arquitetura, Banco nos testes (ponte_test recriado pelo Flyway), Teste de repository (MySQL real, ponte_test), ADR-002 — MySQL instalado no Windows, sem Docker

### Community 25 - "ADRs de idioma e Java"
Cohesion: 0.20
Nodes (9): ADR (até 15 linhas: contexto, decisão, alternativas, consequência), ADR-001 — Idioma dos identificadores no código, Componentes genéricos mantêm os nomes do edital (Navbar, Card, Modal, Footer), Sufixos técnicos em inglês (Service, Controller, findBy), Termos do domínio em português sem acentos, ADR-003 — Java no nível de linguagem 21, ADR-003 — Java no nível de linguagem 21, JDK 21 (Temurin) no CI (+1 more)

### Community 26 - "CI: serviço MySQL"
Cohesion: 0.20
Nodes (10): services, MYSQL_DATABASE, MYSQL_PASSWORD, MYSQL_RANDOM_ROOT_PASSWORD, MYSQL_USER, env, image, options (+2 more)

### Community 27 - "Prioridades e cadastro"
Cohesion: 0.33
Nodes (9): Aceite do aviso de privacidade, Perfil Visitante, Prioridades Essencial, Importante, Desejavel, Regra E-mail normalizado ASCII, Regra Senha 8 a 72 bytes, RF-01 Cadastro de cidadao, RF-02 Idade minima de 18 anos no backend, RF-03 Cadastro de organizacao (+1 more)

### Community 28 - "Perfil da organização"
Cohesion: 0.36
Nodes (7): UC-13 Consultar perfil da organização, GET /api/organizacoes/minha, MinhaOrganizacaoPage, OrganizacaoService.buscarMinha, UC-14 Editar perfil da organização, PUT /api/organizacoes/minha, OrganizacaoService.atualizarMinha

### Community 29 - "CI: cache e setup"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, distribution, fetch-depth, java-version, name, node-version (+1 more)

### Community 30 - "Busca e detalhe"
Cohesion: 0.29
Nodes (8): Quatro estados de tela: carregando, vazio, erro, sucesso, Oportunidade disponivel, aberta ou encerrada, Publico prioritario (lista fixa de sete), Regra Cidade 2 a 80, RF-15 Busca publica com filtros, RF-16 Detalhe da oportunidade, RF-17 Destaque para oportunidades para mulheres, RF-26 Indicadores publicos

### Community 31 - "Auth: services e controller"
Cohesion: 0.29
Nodes (8): AuthController, AuthService, OrganizacaoRepository, TentativaLoginService (contador em memória), TokenService (JWT HS256 em cookie ponte_sessao), UsuarioController, UsuarioDetailsService, UsuarioService

### Community 32 - "Rotas públicas (verbo, padrão)"
Cohesion: 0.32
Nodes (5): CookieTokenResolver, SecurityConfig, UsuarioJwtConverter, ADR-016 Operação pública ignora cookie de sessão, ADR-018 Desenho das rotas

### Community 33 - "CI: jobs"
Cohesion: 0.25
Nodes (7): jobs, seguranca, name, permissions, contents, name, runs-on

### Community 34 - "CI: passos"
Cohesion: 0.46
Nodes (8): steps, steps, steps, if, name, run, uses, working-directory

### Community 35 - "RF de acesso por perfil"
Cohesion: 0.38
Nodes (7): Tabela de como cumprir cada RS (RS-01 a RS-35), Historico de decisoes da organizacao, Nome travado apos aprovacao, RF-06 Acesso por perfil e por dono, RF-07 Perfil da propria organizacao, RF-08 Aprovar ou rejeitar organizacoes, RNF-05 Seguranca

### Community 36 - "Services de oportunidade e categoria"
Cohesion: 0.29
Nodes (7): CategoriaController, CategoriaService, DemoInicializador, IndicadorController, OportunidadeController, OportunidadeRepository, OportunidadeService

### Community 37 - "05 — Arquitetura"
Cohesion: 0.29
Nodes (7): 05 — Arquitetura, Backlog ordenado de fatias verticais, db-engineer, Fase 4, Lista de endpoints, Versões fixadas das tecnologias, Visão em camadas

### Community 38 - "Dependabot"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 39 - "CI: frontend"
Cohesion: 0.29
Nodes (7): defaults, run, defaults, name, runs-on, frontend, working-directory

### Community 40 - "CI: backend"
Cohesion: 0.29
Nodes (7): env, name, runs-on, DB_PASSWORD, DB_TEST_URL, DB_USER, backend

### Community 41 - "Oportunidade e inscrição (entidade e tabela)"
Cohesion: 0.47
Nodes (6): Categoria (entidade), Inscricao (entidade), Oportunidade (entidade), Tabela categoria, Tabela inscricao, Tabela oportunidade

### Community 42 - "Inicializadores ADMIN e demo"
Cohesion: 0.33
Nodes (6): UC-33 — Criar conta ADMIN na inicialização, AdminInicializador, CadastroUsuarioRequest, UC-34 — Carregar dados de demonstração, CadastroUsuarioRequest, DemoInicializador

### Community 43 - "Visão: problema e solução"
Cohesion: 0.40
Nodes (4): Hipóteses H1 a H3 (a validar), Problema: adultos vulneráveis sem acesso a serviços gratuitos, Solução: catálogo único de oportunidades gratuitas, ADR-004 — "Mapa" é um catálogo pesquisável, sem mapa geográfico

### Community 44 - "Organização: service e senha"
Cohesion: 0.40
Nodes (5): AdminInicializador, UsuarioService.criarUsuario (único caminho de criação de conta), OrganizacaoController, OrganizacaoService, PasswordEncoder (BCrypt, custo 10 ou maior)

### Community 45 - "DTOs com perfil @Null"
Cohesion: 0.40
Nodes (4): CadastroOrganizacaoRequest, CadastroUsuarioRequest, DTOs de entrada (records com Bean Validation), ADR-015 Campo perfil recusado no cadastro

### Community 46 - "UC-19 Inscrições da oportunidade"
Cohesion: 0.50
Nodes (5): UC-19 — Listar inscrições da oportunidade, GET /api/inscricoes?oportunidadeId=, InscricaoService.listarPorOportunidade, InscricoesOportunidadePage, InscritoResponse (sem data de nascimento nem senha)

### Community 47 - "UC-21 Inscrever-se"
Cohesion: 0.50
Nodes (5): UC-21 — Inscrever-se em oportunidade, POST /api/inscricoes, Unicidade de inscrição por usuário e oportunidade (409), InscricaoService.criar, OportunidadeDetalhePage

### Community 48 - "UC-23 Editar mensagem"
Cohesion: 0.50
Nodes (5): UC-23 — Editar mensagem da inscrição, PUT /api/inscricoes/{id}, InscricaoMensagemRequest, InscricaoService.atualizarMensagem, MinhasInscricoesPage

### Community 49 - "UC-31 Listar usuários"
Cohesion: 0.50
Nodes (5): UC-31 — Listar usuários, AdminUsuariosPage, GET /api/usuarios, UsuarioResumoResponse (sem senha nem data de nascimento), UsuarioService.listar

### Community 50 - "ADR-006 — LF"
Cohesion: 0.50
Nodes (4): ADR-006 — Quebras de linha em LF, fixadas no `.gitattributes`, Cache semântico do graphify usa os bytes do arquivo como chave, core.autocrlf=true no Windows regrava os arquivos em CRLF a cada troca de branch, .gitattributes: * text=auto eol=lf (exceções *.bat e *.cmd em CRLF)

### Community 51 - "Frontend: serviços e rotas"
Cohesion: 0.50
Nodes (4): apiClient (único ponto de rede do frontend), Páginas do frontend e SessaoProvider, Serviços do frontend (authService, usuarioService, organizacaoService, categoriaService, oportunidadeService, inscricaoService, indicadorService), Tabela de rotas (32 endpoints + contrato OpenAPI)

### Community 52 - "CI: gatilhos"
Cohesion: 0.50
Nodes (4): on, pull_request, push, branches

## Knowledge Gaps
- **134 isolated node(s):** `Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados)`, `Veredito APROVADO / REPROVADO`, `code-reviewer (agent)`, `contract-guardian (agent)`, `security-reviewer (agent)` (+129 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 203 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `README provisório — Ponte` connect `README e Fase 1` to `Segurança: STRIDE e RS`, `Skills e fases de entrega`, `Estado, matriz e UML`, `05 — Arquitetura`, `Entrega, testes e PR`, `Especificação e Fases 3 e 4`, `Agents de segurança`, `/gate e revisores`?**
  _High betweenness centrality (0.310) - this node is a cross-community bridge._
- **What connects `Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados)`, `Veredito APROVADO / REPROVADO`, `code-reviewer (agent)` to the rest of the system?**
  _134 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Segurança: STRIDE e RS` be split into smaller, more focused modules?**
  _Cohesion score 0.051228070175438595 - nodes in this community are weakly interconnected._
- **Why does `03 — Segurança` connect `Segurança: STRIDE e RS` to `README e Fase 1`?**
  _High betweenness centrality (0.281) - this node is a cross-community bridge._
- **Should `Skills e fases de entrega` be split into smaller, more focused modules?**
  _Cohesion score 0.05454545454545454 - nodes in this community are weakly interconnected._
- **Why does `UC-33 — Criar conta ADMIN na inicialização` connect `Inicializadores ADMIN e demo` to `Segurança: STRIDE e RS`, `Usuário e organização (entidade e tabela)`?**
  _High betweenness centrality (0.188) - this node is a cross-community bridge._
- **Should `Estado, matriz e UML` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
# Graph Report - RecodeTalentos  (2026-12-01)

## Corpus Check
- 69 files · ~94,113 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 714 nodes · 1161 edges · 63 communities (51 shown, 12 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 104 edges (avg confidence: 0.88)
- Token cost: 248,476 input · 0 output

## Community Hubs (Navigation)
- Classes, controllers e services
- Segurança: RS e security-baseline
- Banco, seed e testes
- Sequência: remoções e listagens
- Template de PR e /gate
- Entidades e enumerações
- Skill react-components
- Agents de segurança
- Contract-check
- Casos de uso e atores
- Endpoints de oportunidade e inscrição
- Contrato do código
- Entrega e docs-release
- TDD e test-writer
- Fatia vertical e backlog
- Agents de código
- docs-delivery
- Consulta pública (categorias, indicadores)
- Bootstrap e plugins
- Cadastros (UC-01, 02, 21)
- ADR-001 idioma
- Diagramas de atividades
- Requisitos do edital
- CI: serviço MySQL
- Especificação e fases 5 e 6
- Skill api-conventions
- Cancelar inscrição
- Login e senha
- Sair e sessão
- Perfil da organização
- CI: cache e setup
- Estado do projeto
- CI: jobs
- CI: passos
- Regras de trabalho
- Planejamento das fases
- Skill git-workflow
- Migração V1
- Modelo de ameaças
- Cadeia de segurança e CSRF
- Busca e detalhe
- Dependabot
- CI: frontend
- CI: backend
- CLAUDE.md e memória
- Visão: problema e solução
- Requisitos: perfis e vocabulário
- Oportunidade e privacidade
- ADR-006 quebras de linha
- db-engineer
- Banco e Flyway
- P-7 perfil da organização
- Dependências e OSV-Scanner
- CI: gatilhos
- graphify-extractor
- Checklist do edital
- Impacto esperado
- ODS 10
- ODS 5
- Público-alvo
- RS-25 cabeçalhos

## God Nodes (most connected - your core abstractions)
1. `PROMPT_CLAUDE_CODE.md — especificação do projeto` - 29 edges
2. `README provisório — Ponte` - 21 edges
3. `Índice dos 32 endpoints por caso de uso` - 20 edges
4. `Ponte (mapa único de oportunidades gratuitas)` - 19 edges
5. `docs-delivery (skill)` - 16 edges
6. `Estado do projeto` - 15 edges
7. `/bootstrap (orquestrador)` - 15 edges
8. `Skill feature: fatia vertical com TDD, do diagrama ao PR` - 14 edges
9. `Requisitos numerados RS-xx` - 14 edges
10. `security-architect (agent)` - 14 edges

## Surprising Connections (you probably didn't know these)
- `security-reviewer (agent)` --semantically_similar_to--> `/security-review (comando nativo)`  [INFERRED] [semantically similar]
  .claude/agents/security-reviewer.md → PROMPT_CLAUDE_CODE.md
- `README de entrega (Fase 8)` --semantically_similar_to--> `Definição de pronto da entrega`  [INFERRED] [semantically similar]
  .claude/skills/docs-delivery/SKILL.md → PROMPT_CLAUDE_CODE.md
- `RS-26 Paginacao com tamanho maximo e sort fixo` --semantically_similar_to--> `Paginacao page/size com teto 50`  [INFERRED] [semantically similar]
  docs/03-seguranca.md → .claude/skills/api-conventions/SKILL.md
- `Sem atribuicao a IA em commits e PRs` --semantically_similar_to--> `Regras de Git do projeto`  [INFERRED] [semantically similar]
  .claude/skills/git-workflow/SKILL.md → CLAUDE.md
- `Operacoes git proibidas sem pedir ao usuario` --semantically_similar_to--> `Regras de Git do projeto`  [INFERRED] [semantically similar]
  .claude/skills/git-workflow/SKILL.md → CLAUDE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Fases de planejamento 1 a 4 aprovadas antes de qualquer código** — _claude_skills_planejar_skill_fase_1_descoberta, _claude_skills_planejar_skill_fase_2_segurança, _claude_skills_planejar_skill_fase_3_uml, _claude_skills_planejar_skill_fase_4_arquitetura, _claude_skills_planejar_skill_aprovação_do_usuário, prompt_claude_code_fase_5_construcao [EXTRACTED 1.00]
- **Revisores acionados em paralelo pelo /gate** — _claude_skills_gate_skill_contract_guardian, _claude_skills_gate_skill_code_reviewer, _claude_skills_gate_skill_security_reviewer [EXTRACTED 1.00]
- **Separação entre test-writer e devs garante o TDD** — _claude_agents_test_writer, prompt_claude_code_backend_dev, prompt_claude_code_frontend_dev, _claude_agents_test_writer_somente_testes, _claude_skills_tdd_cycle_skill_vermelho_verde_refatorar, _claude_skills_tdd_cycle_skill_proibido_alterar_teste [EXTRACTED 1.00]
- **Decisões sobre remoção de registros e dados pessoais (ADR-005, ADR-007)** — docs_decisoes_adr_005_cancelar_inscricao_remove_registro, docs_decisoes_adr_007_exclusao_da_propria_conta, docs_01_visao_fora_de_escopo [INFERRED 0.75]
- **CRUD de oportunidade pela organização** — docs_04_uml_sequencia_uc_15_criar_oportunidade_oportunidadeservice_criar [EXTRACTED 1.00]
- **CRUD 1: categorias (UC-28 a UC-30)** — docs_04_uml_sequencia_uc_28_criar_categoria, docs_04_uml_sequencia_uc_29_editar_categoria, docs_04_uml_sequencia_uc_30_remover_categoria [EXTRACTED 1.00]
- **Autenticacao por JWT em cookie HttpOnly com CSRF** — docs_03_seguranca_rs_05, docs_03_seguranca_rs_06, docs_03_seguranca_rs_07, docs_03_seguranca_rs_08, docs_03_seguranca_rs_24 [EXTRACTED 0.90]
- **Cadeia de autorizacao: login, perfil, dono e campos de controle** — docs_03_seguranca_rs_09, docs_03_seguranca_rs_10, docs_03_seguranca_rs_11, docs_03_seguranca_rs_12, docs_03_seguranca_rs_13 [EXTRACTED 0.90]
- **Tres CRUDs exigidos pelo edital** — docs_02_requisitos_rf_09, docs_02_requisitos_rf_11, docs_02_requisitos_rf_19_22 [EXTRACTED 0.90]
- **Camadas do backend: controller, service, repository** — docs_04_uml_classes_controllers, docs_04_uml_classes_services, docs_04_uml_classes_repositories [EXTRACTED 1.00]
- **Cadeia de segurança da API** — docs_04_uml_classes_securityconfig, docs_04_uml_classes_cookietokenresolver, docs_04_uml_classes_usuariojwtconverter, docs_04_uml_classes_csrfcookiefilter [EXTRACTED 1.00]
- **Três CRUDs do edital: categorias, oportunidades e inscrições** — docs_05_arquitetura_fatia3, docs_05_arquitetura_fatia4, docs_05_arquitetura_fatia5 [EXTRACTED 1.00]
- **Conferência de senha com limite de 72 bytes e contador de falhas compartilhado** — docs_04_uml_sequencia_uc_03_entrar_authservice_login, docs_04_uml_sequencia_uc_07_trocar_senha_alterarsenha, docs_04_uml_sequencia_uc_08_excluir_conta_excluirconta, docs_04_uml_sequencia_uc_03_entrar_tentativaloginservice [EXTRACTED 0.95]
- **CRUD 3: inscrições (criar, listar, editar mensagem, alterar status)** — docs_04_uml_sequencia_uc_21_inscrever_se_criar, docs_04_uml_sequencia_uc_22_listar_minhas_inscricoes_listarminhas, docs_04_uml_sequencia_uc_23_editar_mensagem_da_inscricao_atualizarmensagem, docs_04_uml_sequencia_uc_20_alterar_status_da_inscricao_alterarstatus, docs_04_uml_sequencia_uc_19_listar_inscricoes_da_oportunidade_listarporoportunidade [EXTRACTED 0.95]
- **ADRs propostos na Fase 4 (020 a 023)** — docs_decisoes_adr_020_spring_boot_4_jackson_3_flyway_do_boot, docs_decisoes_adr_021_filtro_do_cookie_csrf, docs_decisoes_adr_022_senha_acima_de_72_bytes, docs_decisoes_adr_023_openapi_so_o_documento_e_publico [EXTRACTED 1.00]
- **Decisoes sobre rotas publicas e sessao (016, 018, 021, 023)** — docs_decisoes_adr_016_operacao_publica_ignora_cookie_de_sessao, docs_decisoes_adr_018_desenho_das_rotas, docs_decisoes_adr_021_filtro_do_cookie_csrf, docs_decisoes_adr_023_openapi_so_o_documento_e_publico [INFERRED 0.75]

## Communities (63 total, 12 thin omitted)

### Community 0 - "Classes, controllers e services"
Cohesion: 0.05
Nodes (68): Diagrama de classes, AdminInicializador, apiClient.js (único ponto de rede do frontend), ApiExceptionHandler, AuthController, AuthService, CategoriaController, CategoriaRepository (+60 more)

### Community 1 - "Segurança: RS e security-baseline"
Cohesion: 0.06
Nodes (43): Tabela de codigos HTTP (200 a 429), Skill security-baseline, Matriz de como cumprir cada RS (Spring e React), Regras para quem implementa (Context7, sem log pessoal, sem segredo padrao), Regras para quem revisa (atendido ou nao atendido por RS), Agents, modelos e orquestradores do projeto, Regras transversais: Link, Senha, E-mail, Cidade, Oportunidade disponivel, RF-01 Cadastro de cidadao (+35 more)

### Community 2 - "Banco, seed e testes"
Cohesion: 0.10
Nodes (31): Seed de demonstração, product-analyst (agent), Organização falsa tentando aplicar golpe (ator de ameaça), 07 — Testes, Cobertura de backend e frontend, docs-release, Estratégia de testes, 08 — Entrega (+23 more)

### Community 3 - "Sequência: remoções e listagens"
Cohesion: 0.07
Nodes (32): UC-18 — Remover oportunidade, DELETE /api/oportunidades/{id}, MinhasOportunidadesPage, OportunidadeService.remover, Remoção lógica de oportunidade (removida=true), UC-22 Listar as próprias inscrições, InscricaoService.listarMinhas (filtro opcional oportunidadeId, oportunidadeDisponivel), UC-26 — Aprovar organização (+24 more)

### Community 4 - "Template de PR e /gate"
Cohesion: 0.09
Nodes (22): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, docs/ESTADO.md, Evidência de testes e cobertura, /gate, graphify update ., ponytail-review (+14 more)

### Community 5 - "Entidades e enumerações"
Cohesion: 0.16
Nodes (21): Categoria (entidade), DecisaoOrganizacao (entidade), Enumerações e entidades, Enumerações Perfil, StatusOrganizacao, StatusInscricao, Modalidade, PublicoPrioritario, Uf, Inscricao (entidade), Oportunidade (entidade), Organizacao (entidade), Usuario (entidade) (+13 more)

### Community 6 - "Skill react-components"
Cohesion: 0.10
Nodes (20): Acessibilidade nao negociavel, apiClient unico cliente HTTP, Arvore frontend/src components pages services styles, Componentes reutilizaveis previstos, CSS Modules mobile-first 360/768/1280, Skill react-components, ProtectedRoute por perfil, Quatro estados de tela: carregando, vazio, erro, sucesso (+12 more)

### Community 7 - "Agents de segurança"
Cohesion: 0.22
Nodes (14): code-reviewer (agent), Veredito APROVADO ou REPROVADO, security-architect (agent), security-reviewer (agent), Padrões proibidos (dangerouslySetInnerHTML, concatenação em consulta, permitAll, stack trace, dado pessoal em log), Autorização por perfil e dono do recurso, docs/03-seguranca.md, Fase 2 — Segurança (+6 more)

### Community 8 - "Contract-check"
Cohesion: 0.18
Nodes (15): Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs/04-uml/, docs/06-rastreabilidade.md, Agent contract-guardian, Fase 3 — UML, Skill uml-mermaid: UML em Mermaid (+7 more)

### Community 9 - "Casos de uso e atores"
Cohesion: 0.18
Nodes (17): Casos de uso, Ator Admin, Ator Cidadão, Cobertura dos requisitos funcionais por casos de uso, Ator Organização, Ator Sistema (inicialização), UC-33 Criar a conta ADMIN na inicialização, 34 casos de uso UC-01 a UC-34 (+9 more)

### Community 10 - "Endpoints de oportunidade e inscrição"
Cohesion: 0.14
Nodes (17): Índice dos 32 endpoints por caso de uso, UC-16 Listar as próprias oportunidades, OportunidadeService.listarMinhas (organização da sessão, sem removidas), UC-17 Editar oportunidade, OportunidadeService.atualizar (dono, organização APROVADA, vagas >= aceitas), UC-19 Listar as inscrições de uma oportunidade, InscricaoService.listarPorOportunidade (InscritoResponse sem data de nascimento), UC-20 Alterar o status de uma inscrição (+9 more)

### Community 11 - "Contrato do código"
Cohesion: 0.21
Nodes (12): contract-guardian (agent), uml-architect (agent), contract-check (skill), contract-guardian (agent), docs/04-uml/ (casos de uso, atividades, classes, sequência, ER), docs/05-arquitetura.md, docs/06-rastreabilidade.md (matriz de rastreabilidade), Fase 3 — UML (+4 more)

### Community 12 - "Entrega e docs-release"
Cohesion: 0.17
Nodes (13): docs-release (agent), docs/08-entrega.md, README de entrega (Fase 8), /entrega (orquestrador), Definição de pronto (conferência), docs-release (agent), Fase 8 — Entrega, Definição de pronto da entrega (+5 more)

### Community 13 - "TDD e test-writer"
Cohesion: 0.15
Nodes (12): Identificadores rastreáveis (RF-xx, RNF-xx, RS-xx, UC-xx, ADR-NNN), tdd-cycle (skill), Banco nos testes (ponte_test recriado pelo Flyway), Limites de cobertura (JaCoCo ≥ 80%, v8 ≥ 70%), Nomes de teste com identificador do requisito, Teste de componente React (Testing Library), Teste de controller (MockMvc com segurança ativa), Teste de página React (cliente HTTP mockado) (+4 more)

### Community 14 - "Fatia vertical e backlog"
Cohesion: 0.21
Nodes (14): graphify (obrigatório), docs/05-arquitetura.md, Skill feature: fatia vertical com TDD, do diagrama ao PR, Agent backend-dev, Backlog de fatias (autenticação e cadastro, organizações e aprovação, categorias, oportunidades, inscrições, usuários e indicadores), Fatia vertical, Agent frontend-dev, Agent test-writer (+6 more)

### Community 15 - "Agents de código"
Cohesion: 0.29
Nodes (10): backend-dev (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px), test-writer (agent), graphify (grafo de conhecimento, gatilho /graphify), context7 (documentação atual das bibliotecas), frontend-design (plugin), frontend-dev (agent) (+2 more)

### Community 16 - "docs-delivery"
Cohesion: 0.18
Nodes (12): docs-delivery (skill), docs/01-visao.md, docs/02-requisitos.md, docs/07-testes.md, Checklist do edital com link para a evidência, Critério de aceitação bem escrito (verificável por teste), docs/ESTADO.md (documento), code-reviewer (agent) (+4 more)

### Community 17 - "Consulta pública (categorias, indicadores)"
Cohesion: 0.24
Nodes (12): UC-09 Listar categorias, BuscaPage, CategoriaService.listar, GET /api/categorias, UC-12 Ver indicadores, GET /api/indicadores, IndicadoresPage, OportunidadeService.calcularIndicadores (+4 more)

### Community 18 - "Bootstrap e plugins"
Cohesion: 0.18
Nodes (11): .claude/CLAUDE.md (instrução graphify), /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), Fase 0 — Bootstrap, frontend-design (recomendado), Playwright MCP (recomendado), ponytail (obrigatório) (+3 more)

### Community 19 - "Cadastros (UC-01, 02, 21)"
Cohesion: 0.20
Nodes (11): UC-01 Cadastrar-se como cidadão, UsuarioService.criarUsuario (idade mínima 18, BCrypt, e-mail único), UC-02 Cadastrar organização, OrganizacaoService.cadastrar (usuário e organização na mesma transação, status PENDENTE), UC-21 Inscrever-se em oportunidade, Três avisos do formulário de inscrição (dados sensíveis, gratuidade, visibilidade), InscricaoService.criar (status inicial PENDENTE, uma inscrição por pessoa e oportunidade), UC-33 Criar a conta ADMIN na inicialização (+3 more)

### Community 20 - "ADR-001 idioma"
Cohesion: 0.18
Nodes (10): ADR (até 15 linhas: contexto, decisão, alternativas, consequência), ADR-001 — Idioma dos identificadores no código, Componentes genéricos mantêm os nomes do edital (Navbar, Card, Modal, Footer), Sufixos técnicos em inglês (Service, Controller, findBy), Termos do domínio em português sem acentos, ADR-003 — Java no nível de linguagem 21, ADR-003 — Java no nível de linguagem 21, JDK 21 (Temurin) no CI (+2 more)

### Community 21 - "Diagramas de atividades"
Cohesion: 0.18
Nodes (6): Diagramas de atividades, Fluxo: aprovação de organização, Fluxo: cadastro com validação de idade, Fluxo: ciclo de vida da inscrição, Fluxo: publicação de oportunidade, Fluxo: limite de tentativas de senha

### Community 22 - "Requisitos do edital"
Cohesion: 0.27
Nodes (10): Requisitos do edital (inegociaveis), RF-02 Idade minima de 18 anos no backend, RF-08 Aprovar ou rejeitar organizacoes, RF-09 Gerenciar categorias (CRUD 1), RF-10 Restricoes de tema e idade do edital, RF-12 a RF-14 Listar, editar e remover oportunidade (CRUD 2), RF-18 Admin remove oportunidade fora das regras, RS-15 So ADMIN decide status e historico de decisoes (+2 more)

### Community 23 - "CI: serviço MySQL"
Cohesion: 0.20
Nodes (10): services, MYSQL_DATABASE, MYSQL_PASSWORD, MYSQL_RANDOM_ROOT_PASSWORD, MYSQL_USER, env, image, options (+2 more)

### Community 24 - "Especificação e fases 5 e 6"
Cohesion: 0.29
Nodes (10): PROMPT_CLAUDE_CODE.md — especificação do projeto, ci.yml com três jobs (backend, frontend, segurança), Fase 5 — Construção, Fase 6 — Integração, /feature (orquestrador), /gate (portão de qualidade), graphify (skill de terceiros), Playwright MCP (+2 more)

### Community 25 - "Skill api-conventions"
Cohesion: 0.25
Nodes (9): Skill api-conventions, DTOs Request e Response separados da entidade, Erro application/problem+json (RFC 9457) com campos, Paginacao page/size com teto 50, Rotas REST /api com substantivo plural, RNF-01 a RNF-03 Responsividade, acessibilidade, linguagem simples, RS-22 Respostas so com o necessario, RS-23 Erros sem detalhe interno (+1 more)

### Community 26 - "Cancelar inscrição"
Cohesion: 0.25
Nodes (7): Fora de escopo, UC-24 — Cancelar inscrição, DELETE /api/inscricoes/{id}, InscricaoService.cancelar, MinhasInscricoesPage, ADR-005 — Cancelar inscrição remove o registro, ADR-007 — A pessoa exclui a própria conta, e as inscrições dela são removidas

### Community 27 - "Login e senha"
Cohesion: 0.28
Nodes (7): UC-03 Entrar, AuthService.login (bloqueio antes da senha, 429, cookie ponte_sessao), TentativaLoginService (contador de falhas RS-04), UC-07 Trocar a senha, UsuarioService.alterarSenha (senha atual conferida, contador compartilhado com login), UC-08 Excluir a própria conta, UsuarioService.excluirConta (transação única; cidadão apaga inscrições, organização marca oportunidades removidas)

### Community 28 - "Sair e sessão"
Cohesion: 0.31
Nodes (8): UC-04 Sair, POST /api/auth/logout, SessaoProvider.sair, TokenService.cookieDeEncerramento, UC-05 Consultar os próprios dados e recuperar a sessão, UsuarioService.buscarEu (GET /api/usuarios/eu), UC-06 Editar os próprios dados, UsuarioService.atualizarEu (só o nome é editável)

### Community 29 - "Perfil da organização"
Cohesion: 0.36
Nodes (7): UC-13 Consultar perfil da organização, GET /api/organizacoes/minha, MinhaOrganizacaoPage, OrganizacaoService.buscarMinha, UC-14 Editar perfil da organização, PUT /api/organizacoes/minha, OrganizacaoService.atualizarMinha

### Community 30 - "CI: cache e setup"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, distribution, fetch-depth, java-version, name, node-version (+1 more)

### Community 31 - "Estado do projeto"
Cohesion: 0.25
Nodes (8): Bloqueios, Concluído na Fase 0, Decisões do usuário no portão da Fase 0, Estado do projeto, Onde estamos, Pendências técnicas conhecidas, Perguntas em aberto para o usuário, Próximo passo exato

### Community 32 - "CI: jobs"
Cohesion: 0.25
Nodes (7): jobs, seguranca, name, permissions, contents, name, runs-on

### Community 33 - "CI: passos"
Cohesion: 0.46
Nodes (8): steps, steps, steps, if, name, run, uses, working-directory

### Community 34 - "Regras de trabalho"
Cohesion: 0.33
Nodes (3): Conventional Commits em portugues (test antes de feat), Ciclo vermelho → verde → refatorar, Regras de trabalho em ordem de precedencia

### Community 35 - "Planejamento das fases"
Cohesion: 0.29
Nodes (6): docs/03-seguranca.md, /planejar (orquestrador), Fase 1 — Descoberta, Fase 2 — Segurança, product-analyst (agent), security-architect (agent)

### Community 36 - "Skill git-workflow"
Cohesion: 0.33
Nodes (6): Skill git-workflow, Branches por fase ou fatia, nunca em main, Operacoes git proibidas sem pedir ao usuario, Pull request por fase/fatia com template e gate verde, Skill retomar, Regras de Git do projeto

### Community 37 - "Migração V1"
Cohesion: 0.62
Nodes (6): categoria, decisao_organizacao, inscricao, oportunidade, organizacao, usuario

### Community 38 - "Modelo de ameaças"
Cohesion: 0.38
Nodes (7): RF-24 Alterar status de inscricao, 03 Seguranca (STRIDE e RS-01 a RS-35), Ativos A1 a A7 e atores (incluindo organizacao falsa), Condicoes para uma implantacao publica, Modelo de ameacas STRIDE por fluxo F1 a F10, Perguntas decididas pelo usuario PA-1 a PA-5 e Q-1 a Q-9, Riscos residuais aceitos RR-1 a RR-15

### Community 39 - "Cadeia de segurança e CSRF"
Cohesion: 0.29
Nodes (7): Diagramas de sequência (índice e convenções), Regras que valem para todos os casos de uso (CSRF, 401, 500, problem+json), Trecho comum: a cadeia de segurança em toda requisição, CsrfCookieFilter (garante o cookie XSRF-TOKEN, ADR-021), Operação pública como par (verbo, padrão de caminho), RS-09, UsuarioJwtConverter e CookieTokenResolver (usuário e perfil lidos do banco a cada requisição), SessaoProvider recupera a sessão perguntando ao servidor

### Community 40 - "Busca e detalhe"
Cohesion: 0.43
Nodes (6): UC-10 Buscar oportunidades, OportunidadeRepository.buscarDisponiveisAbertas (JPQL parametrizado, filtro no banco), UC-11 Ver detalhe da oportunidade, GET /api/oportunidades/{id}, OportunidadeDetalhePage, OportunidadeService.detalhar

### Community 41 - "Dependabot"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 42 - "CI: frontend"
Cohesion: 0.29
Nodes (7): defaults, run, defaults, name, runs-on, frontend, working-directory

### Community 43 - "CI: backend"
Cohesion: 0.29
Nodes (7): env, name, runs-on, DB_PASSWORD, DB_TEST_URL, DB_USER, backend

### Community 44 - "CLAUDE.md e memória"
Cohesion: 0.40
Nodes (5): Memoria externa: grafo, ESTADO.md e ADRs, CLAUDE.md instrucoes do projeto Ponte, Regras do graphify (query antes de grep), Stack fixa (Java 21, Spring Boot, MySQL, React/Vite), RNF-05 a RNF-07 Seguranca, tecnologias do edital, qualidade verificavel

### Community 45 - "Visão: problema e solução"
Cohesion: 0.40
Nodes (4): Hipóteses H1 a H3 (a validar), Problema: adultos vulneráveis sem acesso a serviços gratuitos, Solução: catálogo único de oportunidades gratuitas, ADR-004 — "Mapa" é um catálogo pesquisável, sem mapa geográfico

### Community 46 - "Requisitos: perfis e vocabulário"
Cohesion: 0.40
Nodes (5): 02 Requisitos (RF e RNF), Perfis: Visitante, CIDADAO, ORGANIZACAO, ADMIN, Pontos decididos pelo usuario P-1 a P-8, Prioridades: 27 RF, 158 criterios de aceitacao, Vocabulario do dominio (Usuario, Organizacao, Categoria, Oportunidade, Inscricao)

### Community 47 - "Oportunidade e privacidade"
Cohesion: 0.40
Nodes (5): RF-11 Criar oportunidade (CRUD 2), RF-23 Listar inscricoes de uma oportunidade, RNF-04 Privacidade e coleta minima de dados, RS-13 So organizacao aprovada publica e acessa inscricoes, RS-30 Coleta minima de dados pessoais

### Community 48 - "ADR-006 quebras de linha"
Cohesion: 0.50
Nodes (4): ADR-006 — Quebras de linha em LF, fixadas no `.gitattributes`, Cache semântico do graphify usa os bytes do arquivo como chave, core.autocrlf=true no Windows regrava os arquivos em CRLF a cada troca de branch, .gitattributes: * text=auto eol=lf (exceções *.bat e *.cmd em CRLF)

### Community 50 - "Banco e Flyway"
Cohesion: 0.67
Nodes (4): Banco MySQL e migracoes Flyway, Convencao snake_case singular e constraints nomeadas, Banco: usuario ponte_app, nunca root, RS-19 Banco com usuario de privilegio minimo

### Community 53 - "CI: gatilhos"
Cohesion: 0.50
Nodes (4): on, pull_request, push, branches

## Knowledge Gaps
- **135 isolated node(s):** `Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados)`, `Veredito APROVADO / REPROVADO`, `code-reviewer (agent)`, `contract-guardian (agent)`, `security-reviewer (agent)` (+130 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 218 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `README provisório — Ponte` connect `Banco, seed e testes` to `Classes, controllers e services`, `Template de PR e /gate`, `Modelo de ameaças`, `Agents de segurança`, `Contrato do código`, `Entrega e docs-release`, `Especificação e fases 5 e 6`, `Estado do projeto`?**
  _High betweenness centrality (0.402) - this node is a cross-community bridge._
- **What connects `Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados)`, `Veredito APROVADO / REPROVADO`, `code-reviewer (agent)` to the rest of the system?**
  _135 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Classes, controllers e services` be split into smaller, more focused modules?**
  _Cohesion score 0.05477477477477478 - nodes in this community are weakly interconnected._
- **Why does `Matriz de rastreabilidade (Fase 4)` connect `Template de PR e /gate` to `Banco, seed e testes`, `Requisitos do edital`?**
  _High betweenness centrality (0.208) - this node is a cross-community bridge._
- **Should `Segurança: RS e security-baseline` be split into smaller, more focused modules?**
  _Cohesion score 0.05568627450980392 - nodes in this community are weakly interconnected._
- **Why does `Arquitetura` connect `Classes, controllers e services` to `Casos de uso e atores`, `Banco, seed e testes`, `Entidades e enumerações`?**
  _High betweenness centrality (0.200) - this node is a cross-community bridge._
- **Should `Banco, seed e testes` be split into smaller, more focused modules?**
  _Cohesion score 0.09747899159663866 - nodes in this community are weakly interconnected._
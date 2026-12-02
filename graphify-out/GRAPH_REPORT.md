# Graph Report - RecodeTalentos  (2026-12-01)

## Corpus Check
- 205 files · ~116,259 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: .properties 3, (none) 2, .example 1)

## Summary
- 1482 nodes · 3307 edges · 105 communities (69 shown, 36 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 388 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- org.junit.jupiter.api.DisplayName
- TesteDeIntegracao
- UsuarioService
- TentativaLoginServiceTest
- Trecho comum - a cadeia de seguranca em toda requisicao
- frontend-dev (agent)
- /bootstrap (orquestrador)
- ApiExceptionHandler.java
- VerificacaoDoBancoDeTeste.java
- 03 - Seguranca (requisitos RS-xx e modelo de ameacas)
- Diagramas de sequência (índice e convenções)
- Skill feature: fatia vertical com TDD, do diagrama ao PR
- SessaoProvider.jsx
- RS-04 Limite de tentativas de senha
- PROMPT_CLAUDE_CODE.md — especificação do projeto
- UsuarioService.java
- Ponte (mapa único de oportunidades gratuitas)
- Usuario
- package.json
- security-architect (agent)
- UC-11 Ver detalhe da oportunidade
- App.jsx
- db-engineer (agent)
- Skill react-components
- CadastroCidadaoPage.jsx
- docs-delivery (skill)
- UsuarioServiceTest
- CsrfCookieFilter.java
- Prioridades Essencial, Importante, Desejavel
- UC-05 Consultar os próprios dados
- AuthController.java
- UsuarioRepository
- ADR-012-criacao-da-conta-admin.md
- UC-26 — Aprovar organização
- org.springframework.context.annotation.Bean
- TokenService
- 02 - Requisitos
- UC-17 Editar oportunidade
- uml-architect (agent)
- UsuarioJwtConverter.java
- UC-02 Cadastrar organização
- apiClient.js
- RF-01 Cadastro de cidadao
- CLAUDE.md instrucoes do projeto
- Checklist do pull request
- AdminInicializador.java
- ConfiguracaoDeTeste.java
- UC-10 Buscar oportunidades
- UC-20 — Alterar status da inscrição
- env
- Skill security-baseline
- UC-14 Editar perfil da organização
- CadastroCidadaoPage.test.jsx
- with
- RF-15 Busca publica com filtros
- PonteApplication.java
- react
- ci.yml
- steps
- Tabela de como cumprir cada RS (RS-01 a RS-35)
- V1__criar_tabelas.sql
- RelogioAjustavel
- updates
- frontend
- backend
- RS-27 Segredos so por variavel de ambiente
- scripts
- FormField.jsx
- validarCadastro()
- LoginPage.test.jsx
- Problema: adultos vulneráveis sem acesso a serviços gratuito
- CadastroUsuarioRequest
- UC-19 — Listar inscrições da oportunidade
- UC-21 — Inscrever-se em oportunidade
- UC-23 — Editar mensagem da inscrição
- UC-31 — Listar usuários
- on
- RS-13 So organizacao aprovada publica e acessa inscricoes
- RS-22 Respostas so com o necessario (DTO de saida)
- RS-30 Coleta minima de dados pessoais
- CategoriaService
- Servicos do frontend e paginas
- PaginaResponse
- eslint.config.js
- usuarioService.js
- RS-20 Nenhum HTML vindo de dados
- ADR-027-tentativa-reservada-antes-da-conferencia.md
- Agent graphify-extractor
- Checklist do edital (9 itens com evidência)
- Impacto esperado
- ODS 10 (principal): metas 10.2 e 10.3
- ODS 5 (secundária): metas 5.b e 5.a
- Público-alvo e perfis CIDADAO, ORGANIZACAO, ADMIN
- RS-25 Cabecalhos de seguranca padrao mantidos
- RS-28 Dependencias vigiadas e verificadas no CI
- DTOs de entrada (records com Bean Validation)
- Repositories (Spring Data JPA)
- Validadores (SenhaValidaValidator, ValorDeEnumValidator)
- ADR-010 — Limite de tentativas de login por e-mail, com esta
- br.com.ponte:ponte

## God Nodes (most connected - your core abstractions)
1. `TesteDeIntegracao` - 39 edges
2. `Diagramas de sequência (índice e convenções)` - 38 edges
3. `Usuario` - 38 edges
4. `Casos de uso (UC-01 a UC-34)` - 37 edges
5. `02 - Requisitos` - 35 edges
6. `SecurityConfigTest` - 35 edges
7. `PROMPT_CLAUDE_CODE.md — especificação do projeto` - 29 edges
8. `UsuarioControllerTest` - 29 edges
9. `UsuarioRepository` - 25 edges
10. `TentativaLoginServiceTest` - 23 edges

## Surprising Connections (you probably didn't know these)
- `ADR-026 — O filtro do JWT é registrado à mão, sem o configurer `oauth2ResourceServer()`` --references--> `CsrfCookieFilter`  [INFERRED]
  docs/decisoes/ADR-026-filtro-jwt-registrado-a-mao.md → backend/src/main/java/br/com/ponte/config/CsrfCookieFilter.java
- `security-reviewer (agent)` --semantically_similar_to--> `/security-review (comando nativo)`  [INFERRED] [semantically similar]
  .claude/agents/security-reviewer.md → PROMPT_CLAUDE_CODE.md
- `README de entrega (Fase 8)` --semantically_similar_to--> `Definição de pronto da entrega`  [INFERRED] [semantically similar]
  .claude/skills/docs-delivery/SKILL.md → PROMPT_CLAUDE_CODE.md
- `ProtectedRoute por perfil` --conceptually_related_to--> `RF-06 Acesso por perfil e por dono`  [INFERRED]
  .claude/skills/react-components/SKILL.md → docs/02-requisitos.md
- `Tabela de como cumprir cada RS (RS-01 a RS-35)` --conceptually_related_to--> `Bloqueio de login apos 5 falhas`  [INFERRED]
  .claude/skills/security-baseline/SKILL.md → docs/02-requisitos.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Autenticacao: login generico, limite de tentativas, JWT e conferencia no banco** — docs_03_seguranca_rs_03, docs_03_seguranca_rs_04, docs_03_seguranca_rs_05, docs_03_seguranca_rs_06 [EXTRACTED 0.90]
- **Cadeia de seguranca: CsrfCookieFilter, filtro JWT a mao e resolvedor de cookie** — docs_04_uml_sequencia_transversal_cadeia_de_seguranca_csrfcookiefilter, docs_04_uml_sequencia_transversal_cadeia_de_seguranca_cookietokenresolver, docs_04_uml_sequencia_transversal_cadeia_de_seguranca_usuariojwtconverter, docs_decisoes_adr_026_filtro_jwt_registrado_a_mao_adr_026 [EXTRACTED 0.90]
- **Controle de tentativas de senha (login, troca de senha, exclusao de conta)** — docs_04_uml_classes_tentativaloginservice, docs_04_uml_classes_authservice, docs_04_uml_classes_usuarioservice, docs_04_uml_atividades_limite_tentativas, docs_04_uml_classes_senha_72_bytes [EXTRACTED 0.90]
- **Verificacao de organizacoes** — docs_03_seguranca_rs_13, docs_03_seguranca_rs_14, docs_03_seguranca_rs_15, docs_03_seguranca_rs_35 [EXTRACTED 0.90]
- **Cadeia de seguranca da sessao por cookie com CSRF** — docs_04_uml_classes_securityconfig, docs_04_uml_classes_cookietokenresolver, docs_04_uml_classes_usuariojwtconverter, docs_04_uml_classes_csrfcookiefilter, docs_04_uml_classes_tokenservice [EXTRACTED 0.95]
- **Sessao segura: cookie HttpOnly, CSRF e mesmo host** — docs_03_seguranca_rs_07, docs_03_seguranca_rs_08, docs_03_seguranca_rs_24 [EXTRACTED 0.95]
- **Casos de uso que conferem senha pelo mesmo TentativaLoginService.tentar** — docs_04_uml_sequencia_uc_03_entrar_uc_03, docs_04_uml_sequencia_uc_07_trocar_senha_uc_07, docs_04_uml_sequencia_uc_08_excluir_conta_uc_08, docs_04_uml_sequencia_uc_03_entrar_tentar [EXTRACTED 0.95]
- **CRUD 1: categorias (UC-28 a UC-30)** — docs_04_uml_sequencia_uc_28_criar_categoria, docs_04_uml_sequencia_uc_29_editar_categoria, docs_04_uml_sequencia_uc_30_remover_categoria [EXTRACTED 1.00]
- **CRUD de Inscricao** — docs_02_requisitos_rf_19, docs_02_requisitos_rf_20, docs_02_requisitos_rf_21, docs_02_requisitos_rf_22, docs_02_requisitos_rf_23, docs_02_requisitos_rf_24 [EXTRACTED 1.00]
- **CRUD 3: inscrições (UC-19 a UC-24)** — docs_04_uml_sequencia_uc_19_listar_inscricoes_da_oportunidade, docs_04_uml_sequencia_uc_20_alterar_status_da_inscricao, docs_04_uml_sequencia_uc_21_inscrever_se, docs_04_uml_sequencia_uc_22_listar_minhas_inscricoes, docs_04_uml_sequencia_uc_23_editar_mensagem_da_inscricao, docs_04_uml_sequencia_uc_24_cancelar_inscricao [EXTRACTED 1.00]
- **CRUD de Oportunidade** — docs_02_requisitos_rf_11, docs_02_requisitos_rf_12, docs_02_requisitos_rf_13, docs_02_requisitos_rf_14, docs_02_requisitos_rf_15, docs_02_requisitos_rf_16 [EXTRACTED 1.00]
- **Fases de planejamento 1 a 4 aprovadas antes de qualquer código** — _claude_skills_planejar_skill_fase_1_descoberta, _claude_skills_planejar_skill_fase_2_segurança, _claude_skills_planejar_skill_fase_3_uml, _claude_skills_planejar_skill_fase_4_arquitetura, _claude_skills_planejar_skill_aprovação_do_usuário, prompt_claude_code_fase_5_construcao [EXTRACTED 1.00]
- **Revisores acionados em paralelo pelo /gate** — _claude_skills_gate_skill_contract_guardian, _claude_skills_gate_skill_code_reviewer, _claude_skills_gate_skill_security_reviewer [EXTRACTED 1.00]
- **Separação entre test-writer e devs garante o TDD** — _claude_agents_test_writer, prompt_claude_code_backend_dev, prompt_claude_code_frontend_dev, _claude_agents_test_writer_somente_testes [EXTRACTED 1.00]
- **CRUD de oportunidade pela organização** — docs_04_uml_sequencia_uc_15_criar_oportunidade_oportunidadeservice_criar, docs_04_uml_sequencia_uc_16_listar_minhas_oportunidades_oportunidadeservice_listarminhas, docs_04_uml_sequencia_uc_17_editar_oportunidade_oportunidadeservice_atualizar [EXTRACTED 1.00]
- **Decisões sobre remoção de registros e dados pessoais (ADR-005, ADR-007)** — docs_decisoes_adr_005_cancelar_inscricao_remove_registro, docs_decisoes_adr_007_exclusao_da_propria_conta, docs_01_visao_fora_de_escopo [INFERRED 0.75]
- **Sessao segura: cookie, CSRF e apiClient** — _claude_skills_security_baseline_skill_jwt_cookie, _claude_skills_security_baseline_skill_csrf, _claude_skills_react_components_skill_sessao_cookie, _claude_skills_react_components_skill_api_client [INFERRED 0.85]

## Communities (105 total, 36 thin omitted)

### Community 0 - "org.junit.jupiter.api.DisplayName"
Cohesion: 0.07
Nodes (8): AdminInicializadorTest, SecurityConfigInicializacaoTest, SecurityConfigTest, ApiExceptionHandlerTest, AuthControllerTest, UsuarioControllerTest, UsuarioRepositoryTest, TokenServiceTest

### Community 1 - "TesteDeIntegracao"
Cohesion: 0.06
Nodes (4): CookieTokenResolver, NoPerfilDev, Inicializacao, TesteDeIntegracao

### Community 2 - "UsuarioService"
Cohesion: 0.05
Nodes (43): Fluxo 2: Aprovacao de organizacao, Fluxo 4: Ciclo de vida da inscricao, Fluxo 5: Limite de tentativas de senha, Fluxo 3: Publicacao de oportunidade, AdminInicializador, ApiExceptionHandler, AuthController, AuthService (+35 more)

### Community 3 - "TentativaLoginServiceTest"
Cohesion: 0.12
Nodes (5): LoginRequest, TentativaLoginService, Entrada, AuthServiceTest, TentativaLoginServiceTest

### Community 4 - "Trecho comum - a cadeia de seguranca em toda requisicao"
Cohesion: 0.08
Nodes (36): CookieTokenResolver, CsrfCookieFilter, Operacao publica como par (verbo, padrao de caminho), Trecho comum - a cadeia de seguranca em toda requisicao, UsuarioJwtConverter, AuthService.login, Cookie ponte_sessao (HttpOnly, Secure, SameSite=Strict, Path=/api, 30 min), TentativaLoginService.tentar(email, conferencia) (+28 more)

### Community 6 - "frontend-dev (agent)"
Cohesion: 0.09
Nodes (25): backend-dev (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px), test-writer (agent), graphify (grafo de conhecimento, gatilho /graphify), Skill tdd-cycle, Banco nos testes (ponte_test, sem Docker), Limites de cobertura (JaCoCo 80%, v8 70%) (+17 more)

### Community 7 - "/bootstrap (orquestrador)"
Cohesion: 0.07
Nodes (29): .claude/CLAUDE.md (instrução graphify), /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), Fase 0 — Bootstrap, frontend-design (recomendado), Playwright MCP (recomendado), ponytail (obrigatório) (+21 more)

### Community 8 - "ApiExceptionHandler.java"
Cohesion: 0.13
Nodes (4): ApiExceptionHandler, ConflitoException, MuitasTentativasException, NaoEncontradoException

### Community 9 - "VerificacaoDoBancoDeTeste.java"
Cohesion: 0.09
Nodes (3): SenhaValida, SenhaValidaValidator, VerificacaoDoBancoDeTeste

### Community 10 - "03 - Seguranca (requisitos RS-xx e modelo de ameacas)"
Cohesion: 0.08
Nodes (22): Fora de escopo, 03 - Seguranca (requisitos RS-xx e modelo de ameacas), Perguntas decididas pelo usuario (PA-1 a PA-5, Q-1 a Q-9), Fronteiras de confianca (navegador, API, MySQL), Modelo de ameacas STRIDE por fluxo (F1 a F10), Ator organizacao falsa, Analise do risco de P-7 (editar perfil de organizacao aprovada), Riscos residuais aceitos RR-1 a RR-15 (+14 more)

### Community 11 - "Diagramas de sequência (índice e convenções)"
Cohesion: 0.09
Nodes (31): Casos de uso (UC-01 a UC-34), Atores: Visitante, Cidadão, Organização, Admin, Sistema, Cobertura dos requisitos funcionais (RF-01 a RF-27), Tabela de casos de uso e requisitos, UC-33 e UC-34: casos do Sistema na inicialização, Diagramas de sequência (índice e convenções), Convenções de leitura dos diagramas de sequência, Índice dos 32 endpoints por caso de uso (+23 more)

### Community 12 - "Skill feature: fatia vertical com TDD, do diagrama ao PR"
Cohesion: 0.11
Nodes (28): graphify (obrigatório), Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs/04-uml/, docs/05-arquitetura.md, docs/06-rastreabilidade.md, Skill feature: fatia vertical com TDD, do diagrama ao PR (+20 more)

### Community 13 - "SessaoProvider.jsx"
Cohesion: 0.12
Nodes (17): MENU, Navbar(), authService, renderizar(), usuarioService, ProtectedRoute(), authService, CIDADAO (+9 more)

### Community 14 - "RS-04 Limite de tentativas de senha"
Cohesion: 0.08
Nodes (26): Condicoes para uma implantacao publica, Confirmacao por senha na exclusao da conta (secao 5.2), RR-13 Tempo de resposta do login revela conta desativada, RR-15 Token CSRF nao ligado a sessao, RR-7 Contador de tentativas em memoria, RS-03 Erro de login generico, RS-04 Limite de tentativas de senha, RS-07 Token so em cookie HttpOnly (+18 more)

### Community 15 - "PROMPT_CLAUDE_CODE.md — especificação do projeto"
Cohesion: 0.13
Nodes (23): docs-release (agent), docs/08-entrega.md, README de entrega (Fase 8), /entrega (orquestrador), Definição de pronto (conferência), docs-release (agent), Fase 8 — Entrega, 08 — Entrega (+15 more)

### Community 16 - "UsuarioService.java"
Cohesion: 0.12
Nodes (9): UsuarioController, UsuarioResponse, UsuarioResumoResponse, CampoInvalidoException, Perfil, ADMIN, CIDADAO, ORGANIZACAO (+1 more)

### Community 17 - "Ponte (mapa único de oportunidades gratuitas)"
Cohesion: 0.16
Nodes (20): Seed de demonstração, product-analyst (agent), Organização falsa tentando aplicar golpe (ator de ameaça), Categoria (entidade), docs/01-visao.md, docs/02-requisitos.md, Fase 1 — Descoberta, Idade mínima de 18 anos no cadastro (+12 more)

### Community 19 - "package.json"
Cohesion: 0.12
Nodes (21): devDependencies, eslint@10.16.0, jsdom@31.0.1, @testing-library/jest-dom@8.0.0, @testing-library/user-event@14.6.13, vite@8.4.0, @vitejs/plugin-react@6.3.0, vitest@5.1.2 (+13 more)

### Community 20 - "security-architect (agent)"
Cohesion: 0.17
Nodes (20): code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), security-architect (agent), security-reviewer (agent), Padrões proibidos (dangerouslySetInnerHTML, concatenação em consulta, permitAll, stack trace, dado pessoal em log), Autorização por perfil e dono do recurso, contract-check (skill) (+12 more)

### Community 21 - "UC-11 Ver detalhe da oportunidade"
Cohesion: 0.13
Nodes (20): UC-11 Ver detalhe da oportunidade, GET /api/oportunidades/{id}, OportunidadeDetalhePage, OportunidadeService.detalhar, UC-16 Listar as próprias oportunidades, GET /api/organizacoes/minha/oportunidades, MinhasOportunidadesPage, OportunidadeService.listarMinhas (+12 more)

### Community 22 - "App.jsx"
Cohesion: 0.15
Nodes (11): @testing-library/react@16.3.3, App(), protegida(), abrir(), authService, CIDADAO, usuarioService, Footer() (+3 more)

### Community 23 - "db-engineer (agent)"
Cohesion: 0.10
Nodes (16): db-engineer (agent), Usuário ponte_app de privilégio mínimo (nunca root), Banco MySQL e migracoes Flyway, ADR (até 15 linhas: contexto, decisão, alternativas, consequência), er.md (diagrama ER), Stack fixa (Java 21, Spring Boot, MySQL, React/Vite), ADR-001 — Idioma dos identificadores no código, Componentes genéricos mantêm os nomes do edital (Navbar, Card, Modal, Footer) (+8 more)

### Community 25 - "Skill react-components"
Cohesion: 0.11
Nodes (20): Tabela de codigos HTTP, Skill api-conventions, DTOs Request e Response separados da entidade, Erro application/problem+json RFC 9457 com campos, Convencao snake_case singular e constraints nomeadas, Paginacao page/size teto 50 (RS-26), Rotas REST /api substantivo plural, Acessibilidade nao negociavel (+12 more)

### Community 26 - "CadastroCidadaoPage.jsx"
Cohesion: 0.20
Nodes (8): Alert(), PAPEL, Button(), Card(), FormField(), CadastroCidadaoPage(), INICIAL, LoginPage()

### Community 27 - "docs-delivery (skill)"
Cohesion: 0.13
Nodes (17): docs-delivery (skill), docs/01-visao.md, docs/02-requisitos.md, docs/03-seguranca.md, docs/07-testes.md, Checklist do edital com link para a evidência, Critério de aceitação bem escrito (verificável por teste), Identificadores rastreáveis (RF-xx, RNF-xx, RS-xx, UC-xx, ADR-NNN) (+9 more)

### Community 31 - "Prioridades Essencial, Importante, Desejavel"
Cohesion: 0.24
Nodes (16): Entidade Categoria, Entidade Inscricao, Entidade Oportunidade, Entidade Organizacao, Entidade Usuario, Prioridades Essencial, Importante, Desejavel, RF-09 Gerenciar categorias (CRUD 1), RF-11 Criar oportunidade (CRUD 2) (+8 more)

### Community 32 - "UC-05 Consultar os próprios dados"
Cohesion: 0.19
Nodes (13): UC-04 Sair, POST /api/auth/logout, SessaoProvider.sair, TokenService.cookieDeEncerramento, UC-05 Consultar os próprios dados, GET /api/usuarios/eu, MeusDadosPage, SessaoProvider (recuperação da sessão) (+5 more)

### Community 35 - "ADR-012-criacao-da-conta-admin.md"
Cohesion: 0.16
Nodes (8): RS-01 Senha so como hash BCrypt, RS-02 Politica de senha, ADR-008 — Autenticação por JWT de 30 minutos, sem renovação, ADR-009 Token em cookie HttpOnly, ADR-009 — O token fica em cookie `HttpOnly`, fora do alcance do JavaScript, ADR-012 — Conta `ADMIN` e contas de demonstração criadas a partir do ambiente, ADR-013 Política de senha, ADR-013 — Política de senha: tamanho, uma letra e um número

### Community 36 - "UC-26 — Aprovar organização"
Cohesion: 0.18
Nodes (14): UC-26 — Aprovar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only), POST /api/organizacoes/{id}/aprovacao, OrganizacaoService.aprovar, UC-27 — Rejeitar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only) (+6 more)

### Community 39 - "02 - Requisitos"
Cohesion: 0.27
Nodes (13): 02 - Requisitos, Moderacao humana depois da publicacao, Aviso Oportunidade indisponivel, RF-10 Restricoes de tema e idade do edital, RF-14 Remover oportunidade, RF-18 Admin remove oportunidade fora das regras, RF-22 Cancelar inscricao, RF-27 Excluir a propria conta (+5 more)

### Community 40 - "UC-17 Editar oportunidade"
Cohesion: 0.27
Nodes (11): UC-09 Listar categorias, BuscaPage, CategoriaService.listar, GET /api/categorias, UC-15 Criar oportunidade, POST /api/oportunidades, OportunidadeFormPage, OportunidadeService.criar (+3 more)

### Community 41 - "uml-architect (agent)"
Cohesion: 0.23
Nodes (9): uml-architect (agent), docs/04-uml/ (casos de uso, atividades, classes, sequência, ER), docs/05-arquitetura.md, Fase 3 — UML, Fase 4 — Arquitetura, Fase 5 — Construção, Fatias verticais (backlog ordenado), uml-architect (agent) (+1 more)

### Community 43 - "UC-02 Cadastrar organização"
Cohesion: 0.26
Nodes (8): UC-01 Cadastrar-se como cidadão, CadastroCidadaoPage, POST /api/usuarios, UsuarioService.criarUsuario, UC-02 Cadastrar organização, CadastroOrganizacaoPage, POST /api/organizacoes, OrganizacaoService.cadastrar

### Community 44 - "apiClient.js"
Cohesion: 0.20
Nodes (4): ErroApi, lerTokenCsrf(), requisitar(), apiClient

### Community 45 - "RF-01 Cadastro de cidadao"
Cohesion: 0.22
Nodes (11): Idade 18 anos com relogio no fuso de Brasilia, LGPD: coleta minima, aceite, exclusao, Aceite do aviso de privacidade, Perfil Visitante, Regra E-mail normalizado ASCII, Regra Link https, Regra Senha 8 a 72 bytes, RF-01 Cadastro de cidadao (+3 more)

### Community 46 - "CLAUDE.md instrucoes do projeto"
Cohesion: 0.29
Nodes (6): Ciclo entre fases: PR, merge, clear, retomar, CLAUDE.md instrucoes do projeto, Regras do graphify, Memoria externa: grafo e ESTADO.md, Projeto Ponte - Transforma Futuros, Requisitos do edital inegociaveis

### Community 47 - "Checklist do pull request"
Cohesion: 0.22
Nodes (9): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, docs/ESTADO.md, Evidência de testes e cobertura, /gate, graphify update ., ponytail-review (+1 more)

### Community 50 - "UC-10 Buscar oportunidades"
Cohesion: 0.33
Nodes (9): UC-10 Buscar oportunidades, BuscaPage, GET /api/oportunidades, OportunidadeRepository.buscarDisponiveisAbertas, OportunidadeService.buscar, UC-12 Ver indicadores, GET /api/indicadores, IndicadoresPage (+1 more)

### Community 51 - "UC-20 — Alterar status da inscrição"
Cohesion: 0.24
Nodes (10): UC-20 — Alterar status da inscrição, PUT /api/inscricoes/{id}/status, InscricaoService.alterarStatus, InscricoesOportunidadePage, Limite de vagas conferido por contagem de ACEITA, UC-24 — Cancelar inscrição, DELETE /api/inscricoes/{id}, InscricaoService.cancelar (+2 more)

### Community 52 - "env"
Cohesion: 0.20
Nodes (10): services, MYSQL_DATABASE, MYSQL_PASSWORD, MYSQL_RANDOM_ROOT_PASSWORD, MYSQL_USER, env, image, options (+2 more)

### Community 53 - "Skill security-baseline"
Cohesion: 0.25
Nodes (9): Sessao por cookie HttpOnly e XSRF (ADR-009), CSRF ligado, nunca desligar, Skill security-baseline, Fonte de verdade docs/03-seguranca.md, JWT HS256 em cookie HttpOnly Secure SameSite Strict, Log so com ids, Regras para quem implementa, Regras para quem revisa (+1 more)

### Community 54 - "UC-14 Editar perfil da organização"
Cohesion: 0.36
Nodes (7): UC-13 Consultar perfil da organização, GET /api/organizacoes/minha, MinhaOrganizacaoPage, OrganizacaoService.buscarMinha, UC-14 Editar perfil da organização, PUT /api/organizacoes/minha, OrganizacaoService.atualizarMinha

### Community 55 - "CadastroCidadaoPage.test.jsx"
Cohesion: 0.22
Nodes (5): authService, campo, MARIA, renderizar(), usuarioService

### Community 56 - "with"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, distribution, fetch-depth, java-version, name, node-version (+1 more)

### Community 57 - "RF-15 Busca publica com filtros"
Cohesion: 0.29
Nodes (8): Quatro estados de tela: carregando, vazio, erro, sucesso, Oportunidade disponivel, aberta ou encerrada, Publico prioritario (lista fixa de sete), Regra Cidade 2 a 80, RF-15 Busca publica com filtros, RF-16 Detalhe da oportunidade, RF-17 Destaque para oportunidades para mulheres, RF-26 Indicadores publicos

### Community 59 - "react"
Cohesion: 0.29
Nodes (6): dependencies, react@19.3.1, react-dom@19.3.1, react-router@8.5.3, react, react-dom

### Community 60 - "ci.yml"
Cohesion: 0.25
Nodes (7): jobs, seguranca, name, permissions, contents, name, runs-on

### Community 61 - "steps"
Cohesion: 0.46
Nodes (8): steps, steps, steps, if, name, run, uses, working-directory

### Community 62 - "Tabela de como cumprir cada RS (RS-01 a RS-35)"
Cohesion: 0.38
Nodes (7): Tabela de como cumprir cada RS (RS-01 a RS-35), Historico de decisoes da organizacao, Nome travado apos aprovacao, RF-06 Acesso por perfil e por dono, RF-07 Perfil da propria organizacao, RF-08 Aprovar ou rejeitar organizacoes, RNF-05 Seguranca

### Community 63 - "V1__criar_tabelas.sql"
Cohesion: 0.62
Nodes (6): categoria, decisao_organizacao, inscricao, oportunidade, organizacao, usuario

### Community 65 - "updates"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 66 - "frontend"
Cohesion: 0.29
Nodes (7): defaults, run, defaults, name, runs-on, frontend, working-directory

### Community 67 - "backend"
Cohesion: 0.29
Nodes (7): env, name, runs-on, DB_PASSWORD, DB_TEST_URL, DB_USER, backend

### Community 68 - "RS-27 Segredos so por variavel de ambiente"
Cohesion: 0.33
Nodes (6): RS-05 Token JWT curto, assinado, sem dados pessoais, RS-06 Usuario conferido no banco a cada requisicao, RS-12 Campos de controle nunca vem do cliente, RS-27 Segredos so por variavel de ambiente, RS-29 Conta ADMIN e demo sem senha no repositorio, Variaveis de ambiente do .env.example

### Community 69 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, coverage, dev, lint, test

### Community 71 - "validarCadastro()"
Cohesion: 0.53
Nodes (5): enviar(), doisDigitos(), validarCadastro(), validarIdade(), validarSenha()

### Community 72 - "LoginPage.test.jsx"
Cohesion: 0.33
Nodes (3): authService, renderizar(), usuarioService

### Community 73 - "Problema: adultos vulneráveis sem acesso a serviços gratuito"
Cohesion: 0.40
Nodes (4): Hipóteses H1 a H3 (a validar), Problema: adultos vulneráveis sem acesso a serviços gratuitos, Solução: catálogo único de oportunidades gratuitas, ADR-004 — "Mapa" é um catálogo pesquisável, sem mapa geográfico

### Community 74 - "CadastroUsuarioRequest"
Cohesion: 0.50
Nodes (3): Fluxo 1: Cadastro com validacao de idade, CadastroOrganizacaoRequest, CadastroUsuarioRequest

### Community 75 - "UC-19 — Listar inscrições da oportunidade"
Cohesion: 0.50
Nodes (5): UC-19 — Listar inscrições da oportunidade, GET /api/inscricoes?oportunidadeId=, InscricaoService.listarPorOportunidade, InscricoesOportunidadePage, InscritoResponse (sem data de nascimento nem senha)

### Community 76 - "UC-21 — Inscrever-se em oportunidade"
Cohesion: 0.50
Nodes (5): UC-21 — Inscrever-se em oportunidade, POST /api/inscricoes, Unicidade de inscrição por usuário e oportunidade (409), InscricaoService.criar, OportunidadeDetalhePage

### Community 77 - "UC-23 — Editar mensagem da inscrição"
Cohesion: 0.50
Nodes (5): UC-23 — Editar mensagem da inscrição, PUT /api/inscricoes/{id}, InscricaoMensagemRequest, InscricaoService.atualizarMensagem, MinhasInscricoesPage

### Community 78 - "UC-31 — Listar usuários"
Cohesion: 0.50
Nodes (5): UC-31 — Listar usuários, AdminUsuariosPage, GET /api/usuarios, UsuarioResumoResponse (sem senha nem data de nascimento), UsuarioService.listar

### Community 79 - "on"
Cohesion: 0.50
Nodes (4): on, pull_request, push, branches

### Community 80 - "RS-13 So organizacao aprovada publica e acessa inscricoes"
Cohesion: 0.67
Nodes (3): RS-13 So organizacao aprovada publica e acessa inscricoes, RS-14 Organizacao nao aprovada nao aparece em resposta publica, RS-15 So o ADMIN decide o status; decisao registrada em historico

### Community 81 - "RS-22 Respostas so com o necessario (DTO de saida)"
Cohesion: 0.67
Nodes (3): RS-22 Respostas so com o necessario (DTO de saida), RS-23 Erros sem detalhe interno (problem+json), RS-26 Paginacao com tamanho maximo e ordenacao fixa

### Community 82 - "RS-30 Coleta minima de dados pessoais"
Cohesion: 0.67
Nodes (3): RS-30 Coleta minima de dados pessoais, RS-31 Consentimento no cadastro, RS-34 Idade minima de 18 anos validada no backend

### Community 83 - "CategoriaService"
Cohesion: 0.67
Nodes (3): CategoriaController, CategoriaRepository, CategoriaService

### Community 84 - "Servicos do frontend e paginas"
Cohesion: 0.67
Nodes (3): Controllers (um por recurso), apiClient.js (unico ponto de rede do frontend), Servicos do frontend e paginas

## Knowledge Gaps
- **154 isolated node(s):** `ADR-010 — Limite de tentativas de login por e-mail, com estado em memória`, `Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados)`, `Veredito APROVADO / REPROVADO`, `Fatia vertical`, `/security-review` (+149 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 409 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `03 - Seguranca (requisitos RS-xx e modelo de ameacas)` connect `03 - Seguranca (requisitos RS-xx e modelo de ameacas)` to `ADR-012-criacao-da-conta-admin.md`, `Trecho comum - a cadeia de seguranca em toda requisicao`, `frontend-dev (agent)`, `Diagramas de sequência (índice e convenções)`, `PROMPT_CLAUDE_CODE.md — especificação do projeto`, `UC-20 — Alterar status da inscrição`, `UC-14 Editar perfil da organização`, `db-engineer (agent)`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **What connects `ADR-010 — Limite de tentativas de login por e-mail, com estado em memória`, `Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados)`, `Veredito APROVADO / REPROVADO` to the rest of the system?**
  _154 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `org.junit.jupiter.api.DisplayName` be split into smaller, more focused modules?**
  _Cohesion score 0.06648308418568057 - nodes in this community are weakly interconnected._
- **Why does `README provisório — Ponte` connect `PROMPT_CLAUDE_CODE.md — especificação do projeto` to `frontend-dev (agent)`, `/bootstrap (orquestrador)`, `uml-architect (agent)`, `03 - Seguranca (requisitos RS-xx e modelo de ameacas)`, `Ponte (mapa único de oportunidades gratuitas)`, `security-architect (agent)`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `TesteDeIntegracao` be split into smaller, more focused modules?**
  _Cohesion score 0.05627545353572751 - nodes in this community are weakly interconnected._
- **Why does `Casos de uso (UC-01 a UC-34)` connect `Diagramas de sequência (índice e convenções)` to `UC-05 Consultar os próprios dados`, `UC-26 — Aprovar organização`, `UC-17 Editar oportunidade`, `03 - Seguranca (requisitos RS-xx e modelo de ameacas)`, `UC-02 Cadastrar organização`, `UC-19 — Listar inscrições da oportunidade`, `UC-21 — Inscrever-se em oportunidade`, `UC-23 — Editar mensagem da inscrição`, `UC-31 — Listar usuários`, `UC-10 Buscar oportunidades`, `UC-20 — Alterar status da inscrição`, `UC-11 Ver detalhe da oportunidade`, `UC-14 Editar perfil da organização`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `UsuarioService` be split into smaller, more focused modules?**
  _Cohesion score 0.05176470588235294 - nodes in this community are weakly interconnected._
# Graph Report - RecodeTalentos  (2026-12-02)

## Corpus Check
- 219 files · ~131,650 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .properties 3, .woff2 3, (none) 2)

## Summary
- 1759 nodes · 3918 edges · 112 communities (70 shown, 42 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 372 edges (avg confidence: 0.85)
- Token cost: 830,352 input · 0 output

## Graph Freshness
- Built from commit: `c7864535`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- org.junit.jupiter.api.DisplayName
- Tsugira
- TesteDeIntegracao
- UC-26 — Aprovar organização
- Diagramas de sequência (índice e convenções)
- env
- Camada components
- Matriz de rastreabilidade (06)
- classes.md: diagrama de classes
- VerificacaoDoBancoDeTeste.java
- Oportunidade
- .comTokenCsrf
- Mecanismos do Spring confirmados na Fase 4 (14 itens)
- Configuração por variáveis de ambiente (.env)
- Contract-check
- TokenService
- react-router
- Stack e decisões fixas
- Contract-check
- UsuarioJwtConverter.java
- classes.md: diagrama de classes
- DTOs de entrada (records)
- TentativaLoginService
- UsuarioServiceTest
- UsuarioService.java
- Usuario
- Entidades e enumerações
- UsuarioRepository
- RF-01 Cadastro de cidadao
- Contrato do código
- Entrega e docs-release
- Estado do projeto
- /bootstrap (orquestrador)
- Diagramas de atividades
- App.jsx
- SessaoProvider
- UsuarioServiceTest
- Consulta pública (categorias, indicadores)
- Entrega e docs-release
- @testing-library/react
- ADR-008-autenticacao-jwt.md
- Entidades e enumerações
- Árvore do frontend (React + Vite)
- UsuarioService
- PROMPT_CLAUDE_CODE.md
- Modelo entidade-relacionamento
- CadastroUsuarioRequest.java
- 05-arquitetura.md
- CsrfCookieFilter.java
- graphify (grafo de conhecimento, gatilho /graphify)
- Entrega e docs-release
- .tokenInvalido
- UC-29 — Editar categoria
- 05-arquitetura.md
- SobreONomePage.jsx
- ApiExceptionHandler
- 03 - Seguranca
- /bootstrap (orquestrador)
- Checklist do pull request
- apiClient.js
- ADR-012-criacao-da-conta-admin.md
- OportunidadeService
- TokenServiceTest.java
- ci.yml
- App
- CookieTokenResolver.java
- ConfiguracaoDeTeste.java
- Perfil da organização
- AuthServiceTest
- scripts
- @testing-library/react
- with
- Migração V1
- TentativaLoginServiceTest
- Dependabot
- RelogioAjustavel
- steps
- scripts
- TsugiraApplication.java
- P-7 perfil da organização
- ADR-009 Token em cookie HttpOnly
- validarCadastro
- br.com.tsugira:tsugira
- org.junit.jupiter.api.Test
- frontend
- Requisitos do edital
- Público-alvo
- Versões fixadas
- Modelo entidade-relacionamento
- LoginPage.test.jsx
- backend
- graphify-extractor
- Orquestrador /planejar
- br.com.tsugira:tsugira
- RF-12 Listar as proprias oportunidades
- RF-13 Editar oportunidade
- RF-20 Listar as proprias inscricoes
- RF-21 Editar a mensagem da inscricao
- RNF-02 Acessibilidade basica
- Vocabulario do dominio (Usuario, Organizacao, Categoria, Oportunidade, Inscricao)
- RS-25 cabeçalhos
- RS-33 Nenhum dado pessoal em log nem em URL
- AdminInicializadorTest.java
- global.test.js
- ApiExceptionHandlerTest
- UsuarioService.java
- on

## God Nodes (most connected - your core abstractions)
1. `classes.md: diagrama de classes` - 72 edges
2. `Diagramas de sequência (índice e convenções)` - 43 edges
3. `Casos de uso (UC-01 a UC-35)` - 42 edges
4. `TesteDeIntegracao` - 39 edges
5. `Usuario` - 38 edges
6. `SecurityConfigTest` - 35 edges
7. `Versões fixadas` - 34 edges
8. `Contrato do código` - 32 edges
9. `03 - Seguranca` - 30 edges
10. `UsuarioControllerTest` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Quatro estados de tela: carregando, vazio, erro, sucesso` --conceptually_related_to--> `RF-15 Busca publica com filtros`  [INFERRED]
  .claude/skills/react-components/SKILL.md → docs/02-requisitos.md
- `Agent frontend-dev` --references--> `Skill frontend-design`  [EXTRACTED]
  .claude/skills/feature/SKILL.md → PROMPT_CLAUDE_CODE.md
- `Fase 8 — Entrega` --references--> `docs/08-entrega.md`  [EXTRACTED]
  .claude/skills/entrega/SKILL.md → PROMPT_CLAUDE_CODE.md
- `README de entrega (Fase 8)` --conceptually_related_to--> `README (vitrine, situação em planejamento)`  [INFERRED]
  .claude/skills/docs-delivery/SKILL.md → README.md
- `Fatia 3 Categorias (CRUD 1)` --references--> `Fatia 3 categorias`  [INFERRED]
  docs/05-arquitetura.md → PROMPT_CLAUDE_CODE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Cadeia de segurança de uma requisição** — docs_04_uml_classes_securityconfig, docs_04_uml_classes_csrfcookiefilter, docs_04_uml_classes_cookietokenresolver, docs_04_uml_sequencia_transversal_cadeia_de_seguranca_usuario_jwt_converter [EXTRACTED 0.95]
- **Conferência de senha via TentativaLoginService.tentar (UC-03, UC-07, UC-08)** — docs_04_uml_sequencia_uc_03_entrar, docs_04_uml_sequencia_uc_08_excluir_conta, docs_04_uml_classes_tentativaloginservice [EXTRACTED 0.95]
- **CRUD 3: inscrições (criar, listar, editar mensagem, alterar status)** — docs_04_uml_sequencia_uc_21_inscrever_se_criar, docs_04_uml_sequencia_uc_22_listar_minhas_inscricoes_listarminhas, docs_04_uml_sequencia_uc_23_editar_mensagem_da_inscricao_atualizarmensagem, docs_04_uml_sequencia_uc_20_alterar_status_da_inscricao_alterarstatus, docs_04_uml_sequencia_uc_19_listar_inscricoes_da_oportunidade_listarporoportunidade [EXTRACTED 0.95]
- **Conferência de senha com limite de 72 bytes e contador de falhas compartilhado** — docs_04_uml_sequencia_uc_07_trocar_senha_alterarsenha [EXTRACTED 0.95]
- **ADRs que ajustam o contrato de segurança da fatia 1** — docs_decisoes_adr_026_filtro_jwt_registrado_a_mao, docs_decisoes_adr_027_tentativa_reservada_antes_da_conferencia, docs_06_rastreabilidade [EXTRACTED 1.00]
- **Mecanismo de sessão por cookie e CSRF** — docs_04_uml_classes_securityconfig, docs_04_uml_classes_cookietokenresolver, docs_04_uml_classes_usuariojwtconverter, docs_04_uml_classes_csrfcookiefilter, docs_04_uml_classes_tokenservice [EXTRACTED 1.00]
- **Fluxo controller para service para repository** — docs_04_uml_classes_oportunidadecontroller, docs_04_uml_classes_oportunidadeservice, docs_04_uml_classes_oportunidaderepository [EXTRACTED 1.00]
- **CRUD 1: categorias (UC-28 a UC-30)** — docs_04_uml_sequencia_uc_28_criar_categoria, docs_04_uml_sequencia_uc_29_editar_categoria, docs_04_uml_sequencia_uc_30_remover_categoria [EXTRACTED 1.00]
- **Agents revisores sem edição** — _claude_skills_gate_skill_code_reviewer, _claude_skills_gate_skill_contract_guardian, _claude_skills_gate_skill_security_reviewer [EXTRACTED 1.00]
- **Revisores acionados em paralelo pelo /gate** — _claude_skills_gate_skill_contract_guardian, _claude_skills_gate_skill_code_reviewer, _claude_skills_gate_skill_security_reviewer [EXTRACTED 1.00]
- **Sessao segura: JWT curto, cookie HttpOnly e CSRF** — docs_03_seguranca_rs_05, docs_03_seguranca_rs_07, docs_03_seguranca_rs_08, docs_03_seguranca_rs_24 [EXTRACTED 1.00]
- **Tres CRUDs do edital (Categoria, Oportunidade, Inscricao)** — docs_02_requisitos_rf_09, docs_02_requisitos_rf_11, docs_02_requisitos_rf_19 [EXTRACTED 1.00]
- **CRUD de oportunidade pela organização** — docs_04_uml_sequencia_uc_15_criar_oportunidade_oportunidadeservice_criar [EXTRACTED 1.00]
- **Verificacao de organizacoes (aprovacao, nome fixo, publicacao restrita)** — docs_03_seguranca_rs_13, docs_03_seguranca_rs_14, docs_03_seguranca_rs_15, docs_03_seguranca_rs_35 [EXTRACTED 1.00]
- **Decisões sobre remoção de registros e dados pessoais (ADR-005, ADR-007)** — docs_decisoes_adr_005_cancelar_inscricao_remove_registro, docs_decisoes_adr_007_exclusao_da_propria_conta, docs_01_visao_fora_de_escopo [INFERRED 0.75]

## Communities (112 total, 42 thin omitted)

### Community 1 - "Tsugira"
Cohesion: 0.06
Nodes (52): Acessibilidade nao negociavel, apiClient unico cliente HTTP, Arvore frontend/src components pages services styles, Componentes reutilizaveis previstos, CSS Modules mobile-first 360/768/1280, Skill react-components, ProtectedRoute por perfil, Quatro estados de tela: carregando, vazio, erro, sucesso (+44 more)

### Community 4 - "Diagramas de sequência (índice e convenções)"
Cohesion: 0.07
Nodes (46): Casos de uso (UC-01 a UC-35), Atores: Visitante, Cidadão, Organização, Admin, Sistema, Cobertura dos requisitos funcionais por caso de uso, Diagramas de sequência (índice e convenções), Ordem geral dos ramos de erro (403 CSRF, 401, 403 perfil, 400, 404, 403 dono, 400 regra, 409), UC-01 Cadastrar-se como cidadão, UsuarioService.criarUsuario (idade mínima 18, BCrypt, e-mail único), UC-02 Cadastrar organização (+38 more)

### Community 5 - "env"
Cohesion: 0.20
Nodes (10): services, MYSQL_DATABASE, MYSQL_PASSWORD, MYSQL_RANDOM_ROOT_PASSWORD, MYSQL_USER, env, image, options (+2 more)

### Community 6 - "Camada components"
Cohesion: 0.22
Nodes (17): ADR-028 nome Tsugira, Alert, Button, Card, Componentes reutilizáveis (skill react-components), Footer, FormField, Identidade RF-28 (nome Tsugira e slogan) (+9 more)

### Community 7 - "Matriz de rastreabilidade (06)"
Cohesion: 0.07
Nodes (29): Skill security-baseline, Regras para quem revisa (atendido ou não atendido por RS), 01 - Visao do produto, 02 - Requisitos, UC-24 — Cancelar inscrição, DELETE /api/inscricoes/{id}, InscricaoService.cancelar, MinhasInscricoesPage (+21 more)

### Community 8 - "classes.md: diagrama de classes"
Cohesion: 0.23
Nodes (22): AcessoNegadoException, ADR-018 desenho das rotas, ADR-023 OpenAPI só o documento é público, ApiExceptionHandler, AuthController, CampoInvalidoException, CategoriaController, classes.md: diagrama de classes (+14 more)

### Community 9 - "VerificacaoDoBancoDeTeste.java"
Cohesion: 0.09
Nodes (3): SenhaValida, SenhaValidaValidator, VerificacaoDoBancoDeTeste

### Community 10 - "Oportunidade"
Cohesion: 0.12
Nodes (27): ADR-014 remoção lógica e exclusão de conta, CategoriaResponse, ContagemResponse, DecisaoOrganizacao, DTOs de saída (records), IndicadoresResponse, Inscricao, InscricaoResponse (+19 more)

### Community 12 - "Mecanismos do Spring confirmados na Fase 4 (14 itens)"
Cohesion: 0.08
Nodes (36): ADR-016 operação pública casa por par, ADR-020 Spring Boot 4, Jackson 3, Flyway, ADR-021 filtro do cookie CSRF, ADR-026 filtro JWT registrado à mão, BearerTokenResolver, CadastroCidadaoPage, Cookie tsugira_sessao (HttpOnly, Secure, SameSite=Strict), CookieTokenResolver (+28 more)

### Community 13 - "Configuração por variáveis de ambiente (.env)"
Cohesion: 0.12
Nodes (22): AdminInicializador, ADR-012 conta ADMIN pelo ambiente, ADR-017 ADMIN sem data de nascimento, ApplicationRunner, DemoInicializador, Mecanismo 13: ordem dos ApplicationRunner, Mecanismo 14: Validator.validateValue para senha do ADMIN, RS-29 conta ADMIN e demonstração (+14 more)

### Community 14 - "Contract-check"
Cohesion: 0.21
Nodes (13): Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs/04-uml/, docs/06-rastreabilidade.md, Skill uml-mermaid: UML em Mermaid, atividades.md (diagramas de atividades), casos-de-uso.md (diagrama de casos de uso via flowchart) (+5 more)

### Community 16 - "react-router"
Cohesion: 0.24
Nodes (8): dependencies, react@19.3.1, react-dom@19.3.1, react-router@8.5.3, Footer(), renderizar(), react-dom, react-router

### Community 17 - "Stack e decisões fixas"
Cohesion: 0.09
Nodes (24): ADR-003 Java nível 21, Definição de pronto da entrega, docs/07-testes.md, Edital: 3 CRUDs completos operáveis pela interface, Edital: API em Java funcional, Edital: frontend React componentizado, Edital: site responsivo, GitHub: PR por fase e fatia, CI com três jobs (+16 more)

### Community 18 - "Contract-check"
Cohesion: 0.13
Nodes (34): graphify (obrigatório), Skill feature: fatia vertical com TDD, do diagrama ao PR, Agent backend-dev, Fatia vertical, Agent frontend-dev, Agent test-writer, Skill gate: Portão de qualidade, Agent code-reviewer (+26 more)

### Community 20 - "classes.md: diagrama de classes"
Cohesion: 0.18
Nodes (21): ADR-010 limite de tentativas de login, ADR-022 senha acima de 72 bytes, ADR-027 tentativa reservada antes da conferência, apiClient, AuthenticationManager, AuthService, DecisaoOrganizacaoRepository, InscricaoRepository (+13 more)

### Community 21 - "DTOs de entrada (records)"
Cohesion: 0.09
Nodes (27): ADR-015 campo perfil recusado no cadastro, CadastroOrganizacaoRequest, CadastroUsuarioRequest, CategoriaRequest, DTOs de entrada (records), ExclusaoContaRequest, InscricaoMensagemRequest, InscricaoRequest (+19 more)

### Community 24 - "UsuarioService.java"
Cohesion: 0.11
Nodes (6): UsuarioResponse, CampoInvalidoException, Perfil, ADMIN, CIDADAO, ORGANIZACAO

### Community 26 - "Entidades e enumerações"
Cohesion: 0.10
Nodes (25): ADR-001 idioma do código, Contrato do código, Diagramas de sequência (sequencia/), Mecanismo 9: paginação 20/50 e sort ignorado, Oportunidade.pertenceA, Regra: datas com Clock America/Sao_Paulo, Regra: erros em problem+json com campos, Regra: Location só em POST /api/oportunidades (+17 more)

### Community 27 - "UsuarioRepository"
Cohesion: 0.11
Nodes (4): AdminInicializador, UsuarioRepository, UsuarioDetailsService, UsuarioService

### Community 28 - "RF-01 Cadastro de cidadao"
Cohesion: 0.10
Nodes (25): Checklist do edital (9 itens), Fora de escopo, Hipoteses H1 a H3 (a validar), Problema: servicos gratuitos dispersos para adultos vulneraveis, Solucao: catalogo unico de oportunidades por organizacoes verificadas, Tres CRUDs exigidos pelo edital (Categoria, Oportunidade, Inscricao), RF-01 Cadastro de cidadao, RF-02 Idade minima de 18 anos no backend (+17 more)

### Community 29 - "Contrato do código"
Cohesion: 0.14
Nodes (20): product-analyst (agent), uml-architect (agent), Fase 0 — Bootstrap, CLAUDE.md, Comece agora: Fase 0 (seção 16), docs/01-visao.md, docs/02-requisitos.md, docs/03-seguranca.md (+12 more)

### Community 30 - "Entrega e docs-release"
Cohesion: 0.09
Nodes (23): README de entrega (Fase 8), ADR-002 MySQL local sem Docker, Edital: banco MySQL estruturado, Edital: não voltado a menores de 18 anos, .env e .env.example, Requisitos RS-xx com teste, Segurança: abuso (limite de login, paginação), Segurança: autorização por perfil e dono (+15 more)

### Community 31 - "Estado do projeto"
Cohesion: 0.12
Nodes (20): devDependencies, eslint@10.16.0, jsdom@31.0.1, @testing-library/jest-dom@8.0.0, @testing-library/react@16.3.3, vite@8.4.0, @vitejs/plugin-react@6.3.0, vitest@5.1.2 (+12 more)

### Community 32 - "/bootstrap (orquestrador)"
Cohesion: 0.13
Nodes (14): Skill git-workflow, Branches por fase ou fatia, nunca em main, Conventional Commits em portugues (test antes de feat), Operacoes git proibidas sem pedir ao usuario, Pull request por fase/fatia com template e gate verde, Skill retomar, Bloqueios, Concluído na Fase 0 (+6 more)

### Community 33 - "Diagramas de atividades"
Cohesion: 0.09
Nodes (15): Diagramas de atividades, Fluxo: aprovação de organização, Fluxo: cadastro com validação de idade, Fluxo: ciclo de vida da inscrição, Fluxo: publicação de oportunidade, Fluxo: limite de tentativas de senha, UC-03 Entrar, POST /api/auth/login (+7 more)

### Community 34 - "App.jsx"
Cohesion: 0.15
Nodes (10): protegida(), Alert(), PAPEL, Card(), ProtectedRoute(), INICIAL, LoginPage(), apiClient (+2 more)

### Community 35 - "SessaoProvider"
Cohesion: 0.09
Nodes (17): @testing-library/user-event@14.6.13, Button(), MENU, Navbar(), authService, renderizar(), usuarioService, authService (+9 more)

### Community 36 - "UsuarioServiceTest"
Cohesion: 0.12
Nodes (19): eslint 10.16.0, GitHub CLI 2.106.0, gitleaks v8.30.1 (CI), JaCoCo 0.8.16, jsdom 31.0.1, Maven 3.9.9, MySQL Connector/J 26.10.0, Node.js 24.15.0 e npm 11.12.1 (+11 more)

### Community 37 - "Consulta pública (categorias, indicadores)"
Cohesion: 0.17
Nodes (16): UC-09 Listar categorias, BuscaPage, CategoriaService.listar, GET /api/categorias, UC-12 Ver indicadores, GET /api/indicadores, IndicadoresPage, OportunidadeService.calcularIndicadores (+8 more)

### Community 39 - "Entrega e docs-release"
Cohesion: 0.10
Nodes (23): docs-delivery (skill), docs/01-visao.md, docs/02-requisitos.md, docs/03-seguranca.md, docs/05-arquitetura.md, docs/07-testes.md, docs/08-entrega.md, Checklist do edital com link para a evidência (+15 more)

### Community 40 - "@testing-library/react"
Cohesion: 0.36
Nodes (3): FormField(), Input(), Olho()

### Community 41 - "ADR-008-autenticacao-jwt.md"
Cohesion: 0.13
Nodes (17): RF-04 Entrar e sair, RF-22 Cancelar inscricao, RF-25 Listar, desativar e reativar usuarios, RF-27 Excluir a propria conta, RS-01 Senha so como hash BCrypt, RS-03 Erro de login generico, RS-04 Limite de tentativas de senha, RS-05 Token JWT curto, assinado e sem dados pessoais (+9 more)

### Community 42 - "Entidades e enumerações"
Cohesion: 0.20
Nodes (13): Modelo entidade-relacionamento, O que é apagado e o que é só marcado, Tabela categoria, Seis categorias iniciais (migração V2), Chaves, unicidade e índices, Agrupamentos (collation), Tabela decisao_organizacao, Tabela inscricao (+5 more)

### Community 43 - "Árvore do frontend (React + Vite)"
Cohesion: 0.25
Nodes (7): apiClient.js usa fetch do navegador, App.jsx (rotas React Router), styles/ (variáveis CSS), vite.config.js (proxy /api e Vitest), Árvore do frontend (React + Vite), armazenamento, htmlDeDados

### Community 44 - "UsuarioService"
Cohesion: 0.17
Nodes (11): CadastroCidadaoPage(), enviar(), authService, campo, MARIA, renderizar(), usuarioService, doisDigitos() (+3 more)

### Community 45 - "PROMPT_CLAUDE_CODE.md"
Cohesion: 0.14
Nodes (13): Comando /security-review, docs/ESTADO.md, Memória e continuidade (seção 10), Skill context7, Skill frontend-design, Skill graphify, Skills de terceiros, UML: casos de uso (UC-xx) (+5 more)

### Community 48 - "05-arquitetura.md"
Cohesion: 0.18
Nodes (14): Agrupamento utf8mb4_bin em usuario.email, Backend API Spring Boot, Banco de dados, Camada pages, Camada services do frontend, er.md, Flyway, Frontend React (navegador) (+6 more)

### Community 50 - "graphify (grafo de conhecimento, gatilho /graphify)"
Cohesion: 0.06
Nodes (29): backend-dev (agent), code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), docs-release (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px), security-architect (agent) (+21 more)

### Community 51 - "Entrega e docs-release"
Cohesion: 0.18
Nodes (12): Prioridades dos requisitos (essencial, importante, desejavel), RNF-07 Qualidade verificavel, 07 - Testes, Cobertura minima (80% backend, 70% frontend), Estrategia de testes TDD por camada, Numeros da fatia 1 (139 testes backend, 71 frontend), ESTADO - Estado do projeto, Calendario de entrega (2026-12-14) (+4 more)

### Community 53 - "UC-29 — Editar categoria"
Cohesion: 0.18
Nodes (13): UC-28 — Criar categoria, AdminCategoriasPage, CategoriaService.criar, POST /api/categorias, UC-29 — Editar categoria, AdminCategoriasPage, CategoriaService.atualizar, PUT /api/categorias/{id} (+5 more)

### Community 54 - "05-arquitetura.md"
Cohesion: 0.25
Nodes (9): application.properties, db/migration V1 e V2, JaCoCo 80% em service e controller, Pacote br.com.tsugira (backend por camada), Pacote controller, Pacote dto, Pacote repository, Pacote service (+1 more)

### Community 55 - "SobreONomePage.jsx"
Cohesion: 0.16
Nodes (11): FraseDestaque(), Marca(), CACOS, HomePage(), renderizar(), junta(), SECOES, SobreONomePage() (+3 more)

### Community 56 - "ApiExceptionHandler"
Cohesion: 0.14
Nodes (3): ApiExceptionHandler, ConflitoException, NaoEncontradoException

### Community 57 - "03 - Seguranca"
Cohesion: 0.13
Nodes (14): RF-24 Alterar o status de uma inscricao, RNF-05 Seguranca (nivel de produto), 03 - Seguranca, Ativos e atores (A1 a A7, organizacao falsa), Condicoes para uma implantacao publica, Perguntas decididas pelo usuario (PA-1 a PA-5, Q-1 a Q-9), Riscos residuais aceitos (RR-1 a RR-15), RS-28 Dependencias vigiadas e verificadas no CI (+6 more)

### Community 58 - "/bootstrap (orquestrador)"
Cohesion: 0.10
Nodes (18): .claude/CLAUDE.md (instrução graphify), /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), frontend-design (recomendado), Playwright MCP (recomendado), ponytail (obrigatório), Portão da Fase 0 (manter ou trocar a proposta) (+10 more)

### Community 59 - "Checklist do pull request"
Cohesion: 0.22
Nodes (9): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, docs/ESTADO.md, Evidência de testes e cobertura, /gate, graphify update ., ponytail-review (+1 more)

### Community 60 - "apiClient.js"
Cohesion: 0.20
Nodes (4): ErroApi, lerTokenCsrf(), requisitar(), apiClient

### Community 61 - "ADR-012-criacao-da-conta-admin.md"
Cohesion: 0.13
Nodes (12): Regra de senha (8 caracteres a 72 bytes, letra e numero), RF-05 Consultar e editar os proprios dados, RNF-08 Dados de demonstracao, RS-02 Politica de senha, RS-27 Segredos so por variavel de ambiente, RS-29 Conta ADMIN e demo sem senha no repositorio, Variaveis de ambiente do .env.example, ADR-010 Limite de tentativas de login (+4 more)

### Community 62 - "OportunidadeService"
Cohesion: 0.06
Nodes (56): AdminCategoriasPage, AdminOrganizacoesPage, AdminUsuariosPage, BuscaPage, CadastroOrganizacaoPage, Categoria, CategoriaRepository, CategoriaService (+48 more)

### Community 63 - "TokenServiceTest.java"
Cohesion: 0.16
Nodes (13): UC-26 — Aprovar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only), POST /api/organizacoes/{id}/aprovacao, OrganizacaoService.aprovar, UC-27 — Rejeitar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only) (+5 more)

### Community 64 - "ci.yml"
Cohesion: 0.22
Nodes (8): jobs, seguranca, name, permissions, contents, name, runs-on, Stack: CI GitHub Actions

### Community 65 - "App"
Cohesion: 0.25
Nodes (5): App(), abrir(), authService, CIDADAO, usuarioService

### Community 68 - "Perfil da organização"
Cohesion: 0.36
Nodes (7): UC-13 Consultar perfil da organização, GET /api/organizacoes/minha, MinhaOrganizacaoPage, OrganizacaoService.buscarMinha, UC-14 Editar perfil da organização, PUT /api/organizacoes/minha, OrganizacaoService.atualizarMinha

### Community 69 - "AuthServiceTest"
Cohesion: 0.25
Nodes (9): ADR-020 Spring Boot 4, Jackson 3, Flyway, ADR-021 filtro do cookie CSRF, ADR-022 senha acima de 72 bytes, ADR-023 OpenAPI só o documento é público, Contrato OpenAPI (GET /v3/api-docs), Decisões desta fase, springdoc-openapi 3.2.1, springdoc-openapi-starter-webmvc-ui (+1 more)

### Community 70 - "scripts"
Cohesion: 0.22
Nodes (9): Dependências do pom.xml, Flyway 12.11.0, mysql-connector-j, spring-boot-starter-data-jpa, spring-boot-starter-flyway e flyway-mysql, spring-boot-starter-security, spring-boot-starter-validation, spring-boot-starter-webmvc (+1 more)

### Community 71 - "@testing-library/react"
Cohesion: 0.18
Nodes (5): authService, CIDADAO, renderizar(), usuarioService, @testing-library/react

### Community 72 - "with"
Cohesion: 0.22
Nodes (9): with, cache, cache-dependency-path, distribution, fetch-depth, java-version, name, node-version (+1 more)

### Community 73 - "Migração V1"
Cohesion: 0.62
Nodes (6): categoria, decisao_organizacao, inscricao, oportunidade, organizacao, usuario

### Community 74 - "TentativaLoginServiceTest"
Cohesion: 0.29
Nodes (7): Hibernate ORM 7.4.15.Final, Jackson 3.1.8, JUnit Jupiter 6.1.3, Mockito 5.24.0, Spring Boot 4.2.0, Spring Framework 7.1.0, Tomcat 11.0.27

### Community 75 - "Dependabot"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 78 - "steps"
Cohesion: 0.46
Nodes (8): steps, steps, steps, if, name, run, uses, working-directory

### Community 79 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, coverage, dev, lint, test

### Community 82 - "ADR-009 Token em cookie HttpOnly"
Cohesion: 0.50
Nodes (4): Regra de link (somente https), RF-16 Detalhe da oportunidade, RS-20 Nenhum HTML vindo de dados, RS-21 Links externos so https com noopener noreferrer

### Community 84 - "validarCadastro"
Cohesion: 0.50
Nodes (3): ADR-008 autenticação JWT, spring-boot-starter-oauth2-resource-server, Spring Security 7.2.0

### Community 87 - "frontend"
Cohesion: 0.29
Nodes (7): defaults, run, defaults, name, runs-on, frontend, working-directory

### Community 88 - "Requisitos do edital"
Cohesion: 0.67
Nodes (3): RNF-04 Privacidade e coleta minima de dados, RS-22 Respostas so com o necessario (DTOs de saida), RS-30 Coleta minima de dados pessoais

### Community 93 - "backend"
Cohesion: 0.29
Nodes (7): env, name, runs-on, DB_PASSWORD, DB_TEST_URL, DB_USER, backend

### Community 108 - "AdminInicializadorTest.java"
Cohesion: 0.13
Nodes (3): AdminInicializadorTest, SecurityConfigInicializacaoTest, Inicializacao

### Community 111 - "UsuarioService.java"
Cohesion: 0.20
Nodes (3): AuthController, UsuarioController, AuthService

### Community 112 - "on"
Cohesion: 0.50
Nodes (4): on, pull_request, push, branches

## Knowledge Gaps
- **232 isolated node(s):** `ADMIN`, `CIDADAO`, `ORGANIZACAO`, `br.com.tsugira:tsugira`, `Acessibilidade nao negociavel` (+227 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 507 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `03 - Seguranca` connect `03 - Seguranca` to `Diagramas de atividades`, `Diagramas de sequência (índice e convenções)`, `Consulta pública (categorias, indicadores)`, `Perfil da organização`, `Matriz de rastreabilidade (06)`, `ADR-008-autenticacao-jwt.md`, `Entidades e enumerações`, `graphify (grafo de conhecimento, gatilho /graphify)`, `Entrega e docs-release`, `ADR-012-criacao-da-conta-admin.md`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **What connects `ADMIN`, `CIDADAO`, `ORGANIZACAO` to the rest of the system?**
  _232 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `org.junit.jupiter.api.DisplayName` be split into smaller, more focused modules?**
  _Cohesion score 0.13520408163265307 - nodes in this community are weakly interconnected._
- **Why does `classes.md: diagrama de classes` connect `classes.md: diagrama de classes` to `Camada components`, `Oportunidade`, `Mecanismos do Spring confirmados na Fase 4 (14 itens)`, `Configuração por variáveis de ambiente (.env)`, `05-arquitetura.md`, `classes.md: diagrama de classes`, `DTOs de entrada (records)`, `Entidades e enumerações`, `OportunidadeService`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `Tsugira` be split into smaller, more focused modules?**
  _Cohesion score 0.05656108597285068 - nodes in this community are weakly interconnected._
- **Why does `Fase 5 Construção` connect `OportunidadeService` to `Contract-check`, `Mecanismos do Spring confirmados na Fase 4 (14 itens)`, `Contrato do código`, `Entrega e docs-release`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `TesteDeIntegracao` be split into smaller, more focused modules?**
  _Cohesion score 0.09065679925994449 - nodes in this community are weakly interconnected._
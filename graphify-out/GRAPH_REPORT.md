# Graph Report - RecodeTalentos  (2026-12-02)

## Corpus Check
- 229 files · ~208,682 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .properties 3, .woff2 3, (none) 2)

## Summary
- 1778 nodes · 3970 edges · 114 communities (76 shown, 38 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 373 edges (avg confidence: 0.85)
- Token cost: 830,352 input · 0 output

## Graph Freshness
- Built from commit: `2cddb4f8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- .comTokenCsrf
- org.junit.jupiter.api.DisplayName
- TesteDeIntegracao
- UC-26 — Aprovar organização
- Diagramas de sequência (índice e convenções)
- env
- Visão em camadas
- Matriz de rastreabilidade (06)
- Matriz de rastreabilidade (06)
- VerificacaoDoBancoDeTeste.java
- Oportunidade
- OportunidadeService
- Mecanismos do Spring confirmados na Fase 4 (14 itens)
- Configuração por variáveis de ambiente (.env)
- Contract-check
- TokenService
- UsuarioRepository
- Tsugira
- Contract-check
- org.junit.jupiter.api.Test
- classes.md: diagrama de classes
- DTOs de entrada (records)
- PROMPT_CLAUDE_CODE.md
- UsuarioServiceTest
- Pacote br.com.tsugira (backend por camada)
- Usuario
- Entidades e enumerações
- AdminInicializadorTest.java
- RF-10 Restricoes de tema e de idade do edital
- Contrato do código
- Entrega e docs-release
- Estado do projeto
- /bootstrap (orquestrador)
- org.springframework.context.annotation.Bean
- App.jsx
- SessaoProvider
- UsuarioServiceTest
- Consulta pública (categorias, indicadores)
- Entrega e docs-release
- @testing-library/react
- RS-04 Limite de tentativas de senha
- Modelo entidade-relacionamento
- Árvore do frontend (React + Vite)
- CadastroCidadaoPage.test.jsx
- CsrfCookieFilter.java
- AuthServiceTest
- UC-03 Entrar
- RF-15 Busca publica com filtros
- AdminInicializador.java
- graphify (grafo de conhecimento, gatilho /graphify)
- UsuarioService.java
- RF-01 Cadastro de cidadao
- UC-29 — Editar categoria
- SobreONomePage.jsx
- ApiExceptionHandler
- 03 - Seguranca
- Camada components
- Checklist do pull request
- ADR-002-mysql-local-sem-docker.md
- ADR-012-criacao-da-conta-admin.md
- UsuarioJwtConverter.java
- UC-18 — Remover oportunidade
- ci.yml
- react-router
- CookieTokenResolver.java
- ConfiguracaoDeTeste.java
- Perfil da organização
- AuthServiceTest
- scripts
- UC-26 — Aprovar organização
- with
- Migração V1
- TentativaLoginServiceTest
- Dependabot
- App.test.jsx
- Skill react-components
- steps
- Checklist do edital (9 itens)
- P-7 perfil da organização
- ADR-009 Token em cookie HttpOnly
- frontend
- validarCadastro
- br.com.tsugira:tsugira
- TentativaLoginServiceTest
- backend
- Requisitos do edital
- Público-alvo
- Versões fixadas
- Modelo entidade-relacionamento
- LoginPage.test.jsx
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
- TentativaLoginService.java
- global.test.js
- ESTADO - Estado do projeto
- UsuarioService.java
- scripts
- validarCadastro
- RF-06 Acesso por perfil e por dono do registro
- on

## God Nodes (most connected - your core abstractions)
1. `classes.md: diagrama de classes` - 72 edges
2. `Diagramas de sequência (índice e convenções)` - 43 edges
3. `Casos de uso (UC-01 a UC-35)` - 42 edges
4. `TesteDeIntegracao` - 39 edges
5. `Usuario` - 38 edges
6. `SecurityConfigTest` - 35 edges
7. `03 - Seguranca` - 35 edges
8. `Versões fixadas` - 34 edges
9. `Contrato do código` - 32 edges
10. `UsuarioControllerTest` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Fatia 3 Categorias (CRUD 1)` --references--> `Fatia 3 categorias`  [INFERRED]
  docs/05-arquitetura.md → PROMPT_CLAUDE_CODE.md
- `Fatia 4 Oportunidades (CRUD 2)` --references--> `Fatia 4 oportunidades`  [INFERRED]
  docs/05-arquitetura.md → PROMPT_CLAUDE_CODE.md
- `Fatia 5 Inscrições (CRUD 3)` --references--> `Fatia 5 inscrições`  [INFERRED]
  docs/05-arquitetura.md → PROMPT_CLAUDE_CODE.md
- `Agent frontend-dev` --references--> `Skill frontend-design`  [EXTRACTED]
  .claude/skills/feature/SKILL.md → PROMPT_CLAUDE_CODE.md
- `README de entrega (Fase 8)` --conceptually_related_to--> `README (vitrine, situação em planejamento)`  [INFERRED]
  .claude/skills/docs-delivery/SKILL.md → README.md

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

## Communities (114 total, 38 thin omitted)

### Community 1 - "org.junit.jupiter.api.DisplayName"
Cohesion: 0.11
Nodes (3): SecurityConfigTest, ApiExceptionHandlerTest, TokenServiceTest

### Community 4 - "Diagramas de sequência (índice e convenções)"
Cohesion: 0.10
Nodes (31): Casos de uso (UC-01 a UC-35), Atores: Visitante, Cidadão, Organização, Admin, Sistema, Cobertura dos requisitos funcionais por caso de uso, Diagramas de sequência (índice e convenções), Ordem geral dos ramos de erro (403 CSRF, 401, 403 perfil, 400, 404, 403 dono, 400 regra, 409), UC-01 Cadastrar-se como cidadão, UsuarioService.criarUsuario (idade mínima 18, BCrypt, e-mail único), UC-02 Cadastrar organização (+23 more)

### Community 5 - "env"
Cohesion: 0.20
Nodes (10): services, MYSQL_DATABASE, MYSQL_PASSWORD, MYSQL_RANDOM_ROOT_PASSWORD, MYSQL_USER, env, image, options (+2 more)

### Community 6 - "Visão em camadas"
Cohesion: 0.11
Nodes (17): Agrupamento utf8mb4_bin em usuario.email, Backend API Spring Boot, Banco de dados, Camada pages, Camada services do frontend, er.md, Flyway, Frontend React (navegador) (+9 more)

### Community 7 - "Matriz de rastreabilidade (06)"
Cohesion: 0.08
Nodes (27): 01 - Visao do produto, 02 - Requisitos, UC-05 Consultar os próprios dados e recuperar a sessão, UsuarioService.buscarEu (GET /api/usuarios/eu), SessaoProvider recupera a sessão perguntando ao servidor, UC-24 — Cancelar inscrição, DELETE /api/inscricoes/{id}, InscricaoService.cancelar (+19 more)

### Community 8 - "Matriz de rastreabilidade (06)"
Cohesion: 0.07
Nodes (28): Skill security-baseline, Regras para quem revisa (atendido ou não atendido por RS), RF-22 Cancelar inscricao, RF-27 Excluir a propria conta, RNF-07 Qualidade verificavel, RS-04 Limite de tentativas de senha, RS-32 A pessoa corrige e exclui os proprios dados, Diagramas de atividades (+20 more)

### Community 9 - "VerificacaoDoBancoDeTeste.java"
Cohesion: 0.07
Nodes (3): SenhaValida, SenhaValidaValidator, VerificacaoDoBancoDeTeste

### Community 10 - "Oportunidade"
Cohesion: 0.11
Nodes (34): ADR-014 remoção lógica e exclusão de conta, ADR-018 desenho das rotas, ADR-023 OpenAPI só o documento é público, AuthController, CategoriaController, CategoriaResponse, ContagemResponse, DTOs de saída (records) (+26 more)

### Community 11 - "OportunidadeService"
Cohesion: 0.06
Nodes (54): AdminCategoriasPage, BuscaPage, CadastroCidadaoPage, Categoria, CategoriaRepository, CategoriaService, HomePage, IndicadoresPage (+46 more)

### Community 12 - "Mecanismos do Spring confirmados na Fase 4 (14 itens)"
Cohesion: 0.12
Nodes (26): ADR-016 operação pública casa por par, ADR-021 filtro do cookie CSRF, ADR-026 filtro JWT registrado à mão, BearerTokenResolver, Cookie tsugira_sessao (HttpOnly, Secure, SameSite=Strict), CookieTokenResolver, CsrfCookieFilter, Mecanismo 10: validação de parâmetro de consulta (+18 more)

### Community 13 - "Configuração por variáveis de ambiente (.env)"
Cohesion: 0.11
Nodes (23): AdminInicializador, ADR-012 conta ADMIN pelo ambiente, ADR-017 ADMIN sem data de nascimento, ApplicationRunner, DemoInicializador, Mecanismo 13: ordem dos ApplicationRunner, Mecanismo 14: Validator.validateValue para senha do ADMIN, RS-29 conta ADMIN e demonstração (+15 more)

### Community 14 - "Contract-check"
Cohesion: 0.21
Nodes (13): Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs/04-uml/, docs/06-rastreabilidade.md, Skill uml-mermaid: UML em Mermaid, atividades.md (diagramas de atividades), casos-de-uso.md (diagrama de casos de uso via flowchart) (+5 more)

### Community 16 - "UsuarioRepository"
Cohesion: 0.15
Nodes (4): UsuarioRepository, AuthService, UsuarioDetailsService, UsuarioRepositoryTest

### Community 17 - "Tsugira"
Cohesion: 0.07
Nodes (46): Impacto esperado, ADMIN, ADR-003 Java nível 21, ADR-028 nome Tsugira, CIDADAO, Definição de pronto da entrega, Edital: 3 CRUDs completos operáveis pela interface, Edital: alinhado a ODS 4, 5, 8 ou 10 (+38 more)

### Community 18 - "Contract-check"
Cohesion: 0.14
Nodes (31): graphify (obrigatório), ponytail (obrigatório), Skill feature: fatia vertical com TDD, do diagrama ao PR, Agent backend-dev, Fatia vertical, Agent frontend-dev, Agent test-writer, Skill gate: Portão de qualidade (+23 more)

### Community 20 - "classes.md: diagrama de classes"
Cohesion: 0.12
Nodes (42): AdminOrganizacoesPage, AdminUsuariosPage, ADR-010 limite de tentativas de login, ADR-022 senha acima de 72 bytes, ADR-027 tentativa reservada antes da conferência, apiClient, AuthenticationManager, AuthService (+34 more)

### Community 21 - "DTOs de entrada (records)"
Cohesion: 0.10
Nodes (26): ADR-015 campo perfil recusado no cadastro, ADR-020 Spring Boot 4, Jackson 3, Flyway, CadastroOrganizacaoRequest, CadastroUsuarioRequest, CategoriaRequest, DTOs de entrada (records), ExclusaoContaRequest, InscricaoMensagemRequest (+18 more)

### Community 22 - "PROMPT_CLAUDE_CODE.md"
Cohesion: 0.10
Nodes (20): Comando /security-review, docs/07-testes.md, docs/ESTADO.md, GitHub: PR por fase e fatia, CI com três jobs, Memória e continuidade (seção 10), Orquestrador /gate, Orquestrador /retomar, Orquestradores (disable-model-invocation) (+12 more)

### Community 24 - "Pacote br.com.tsugira (backend por camada)"
Cohesion: 0.15
Nodes (17): AcessoNegadoException, ApiExceptionHandler, CampoInvalidoException, Mecanismo 8: ProblemDetail com campos, MuitasTentativasException, NaoEncontradoException, ResponseEntityExceptionHandler, application.properties (+9 more)

### Community 26 - "Entidades e enumerações"
Cohesion: 0.11
Nodes (22): ADR-001 idioma do código, Contrato do código, Diagramas de sequência (sequencia/), LoginRequest, Mecanismo 9: paginação 20/50 e sort ignorado, Oportunidade.pertenceA, Regra: datas com Clock America/Sao_Paulo, Regra: erros em problem+json com campos (+14 more)

### Community 27 - "AdminInicializadorTest.java"
Cohesion: 0.16
Nodes (3): AdminInicializadorTest, SecurityConfigInicializacaoTest, Inicializacao

### Community 28 - "RF-10 Restricoes de tema e de idade do edital"
Cohesion: 0.22
Nodes (9): Fora de escopo, Hipoteses H1 a H3 (a validar), Problema: servicos gratuitos dispersos para adultos vulneraveis, Solucao: catalogo unico de oportunidades por organizacoes verificadas, RF-08 Aprovar ou rejeitar organizacoes, RF-10 Restricoes de tema e de idade do edital, RF-14 Remover oportunidade, RF-18 Remover oportunidade que foge as regras (ADMIN) (+1 more)

### Community 29 - "Contrato do código"
Cohesion: 0.14
Nodes (20): product-analyst (agent), uml-architect (agent), Fase 0 — Bootstrap, CLAUDE.md, Comece agora: Fase 0 (seção 16), docs/01-visao.md, docs/02-requisitos.md, docs/03-seguranca.md (+12 more)

### Community 30 - "Entrega e docs-release"
Cohesion: 0.10
Nodes (21): README de entrega (Fase 8), ADR-002 MySQL local sem Docker, Edital: banco MySQL estruturado, .env e .env.example, Requisitos RS-xx com teste, Segurança: abuso (limite de login, paginação), Segurança: autorização por perfil e dono, Segurança: banco com privilégio mínimo (+13 more)

### Community 31 - "Estado do projeto"
Cohesion: 0.12
Nodes (20): devDependencies, eslint@10.16.0, jsdom@31.0.1, @testing-library/jest-dom@8.0.0, @testing-library/react@16.3.3, vite@8.4.0, @vitejs/plugin-react@6.3.0, vitest@5.1.2 (+12 more)

### Community 32 - "/bootstrap (orquestrador)"
Cohesion: 0.09
Nodes (21): .claude/CLAUDE.md (instrução graphify), /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), frontend-design (recomendado), Playwright MCP (recomendado), Portão da Fase 0 (manter ou trocar a proposta), Skill git-workflow (+13 more)

### Community 34 - "App.jsx"
Cohesion: 0.16
Nodes (12): App(), protegida(), Alert(), PAPEL, Button(), Card(), ProtectedRoute(), CadastroCidadaoPage() (+4 more)

### Community 35 - "SessaoProvider"
Cohesion: 0.22
Nodes (6): MENU, Navbar(), authService, CIDADAO, renderizar(), usuarioService

### Community 36 - "UsuarioServiceTest"
Cohesion: 0.12
Nodes (19): eslint 10.16.0, GitHub CLI 2.106.0, gitleaks v8.30.1 (CI), JaCoCo 0.8.16, jsdom 31.0.1, Maven 3.9.9, MySQL Connector/J 26.10.0, Node.js 24.15.0 e npm 11.12.1 (+11 more)

### Community 37 - "Consulta pública (categorias, indicadores)"
Cohesion: 0.17
Nodes (16): UC-09 Listar categorias, BuscaPage, CategoriaService.listar, GET /api/categorias, UC-12 Ver indicadores, GET /api/indicadores, IndicadoresPage, OportunidadeService.calcularIndicadores (+8 more)

### Community 39 - "Entrega e docs-release"
Cohesion: 0.10
Nodes (24): docs-delivery (skill), docs/01-visao.md, docs/02-requisitos.md, docs/03-seguranca.md, docs/05-arquitetura.md, docs/07-testes.md, docs/08-entrega.md, Checklist do edital com link para a evidência (+16 more)

### Community 40 - "@testing-library/react"
Cohesion: 0.33
Nodes (4): FormField(), Input(), Olho(), @testing-library/react

### Community 41 - "RS-04 Limite de tentativas de senha"
Cohesion: 0.17
Nodes (13): RF-04 Entrar e sair, RF-25 Listar, desativar e reativar usuarios, RS-01 Senha so como hash BCrypt, RS-03 Erro de login generico, RS-05 Token JWT curto, assinado e sem dados pessoais, RS-06 Usuario conferido no banco a cada requisicao, RS-07 Token so em cookie HttpOnly, RS-08 Protecao CSRF ligada (+5 more)

### Community 42 - "Modelo entidade-relacionamento"
Cohesion: 0.20
Nodes (13): Modelo entidade-relacionamento, O que é apagado e o que é só marcado, Tabela categoria, Seis categorias iniciais (migração V2), Chaves, unicidade e índices, Agrupamentos (collation), Tabela decisao_organizacao, Tabela inscricao (+5 more)

### Community 43 - "Árvore do frontend (React + Vite)"
Cohesion: 0.25
Nodes (7): apiClient.js usa fetch do navegador, App.jsx (rotas React Router), styles/ (variáveis CSS), vite.config.js (proxy /api e Vitest), Árvore do frontend (React + Vite), armazenamento, htmlDeDados

### Community 44 - "CadastroCidadaoPage.test.jsx"
Cohesion: 0.07
Nodes (21): @testing-library/user-event@14.6.13, authService, renderizar(), usuarioService, authService, CIDADAO, renderizar(), usuarioService (+13 more)

### Community 47 - "UC-03 Entrar"
Cohesion: 0.13
Nodes (9): UC-03 Entrar, POST /api/auth/login, UC-07 Trocar a senha, UsuarioService.alterarSenha (senha atual conferida, contador compartilhado com login), UC-08 Excluir a própria conta, POST /api/usuarios/eu/exclusao, UC-37 — Redefinir a senha pelo link, ADR-029 — Envio de e-mail atrás de uma interface: console no perfil `dev`, SMTP nos demais (+1 more)

### Community 48 - "RF-15 Busca publica com filtros"
Cohesion: 0.21
Nodes (13): Quatro estados de tela: carregando, vazio, erro, sucesso, Nome Tsugira (Kintsugi + Libra) e slogan, ODS 10 Reducao das desigualdades (principal; metas 10.2 e 10.3), ODS 5 Igualdade de genero (secundaria; metas 5.b e 5.a), Oportunidade disponivel, aberta e encerrada, RF-15 Busca publica com filtros, RF-17 Destaque para oportunidades voltadas a mulheres, RF-26 Indicadores publicos (+5 more)

### Community 50 - "graphify (grafo de conhecimento, gatilho /graphify)"
Cohesion: 0.11
Nodes (16): backend-dev (agent), code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), docs-release (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px), security-architect (agent) (+8 more)

### Community 51 - "UsuarioService.java"
Cohesion: 0.24
Nodes (5): UsuarioResponse, Perfil, ADMIN, CIDADAO, ORGANIZACAO

### Community 52 - "RF-01 Cadastro de cidadao"
Cohesion: 0.36
Nodes (8): RF-01 Cadastro de cidadao, RF-02 Idade minima de 18 anos no backend, RF-03 Cadastro de organizacao, RF-19 Inscrever-se em oportunidade (CRUD 3), RS-12 Campos de controle nunca vem do cliente, RS-16 Toda entrada validada no backend, com limites, RS-17 Validacao espelhada nos formularios, RS-31 Consentimento no cadastro

### Community 53 - "UC-29 — Editar categoria"
Cohesion: 0.15
Nodes (14): UC-28 — Criar categoria, AdminCategoriasPage, CategoriaService.criar, POST /api/categorias, UC-29 — Editar categoria, AdminCategoriasPage, CategoriaService.atualizar, PUT /api/categorias/{id} (+6 more)

### Community 55 - "SobreONomePage.jsx"
Cohesion: 0.15
Nodes (11): FraseDestaque(), Marca(), CACOS, HomePage(), renderizar(), junta(), SECOES, SobreONomePage() (+3 more)

### Community 56 - "ApiExceptionHandler"
Cohesion: 0.13
Nodes (4): ApiExceptionHandler, CampoInvalidoException, ConflitoException, NaoEncontradoException

### Community 57 - "03 - Seguranca"
Cohesion: 0.12
Nodes (14): RF-24 Alterar o status de uma inscricao, RNF-05 Seguranca (nivel de produto), 03 - Seguranca, Ativos e atores (A1 a A7, organizacao falsa), Condicoes para uma implantacao publica, Perguntas decididas pelo usuario (PA-1 a PA-5, Q-1 a Q-9), Riscos residuais aceitos (RR-1 a RR-15), RS-28 Dependencias vigiadas e verificadas no CI (+6 more)

### Community 58 - "Camada components"
Cohesion: 0.20
Nodes (18): ADR-028 nome Tsugira, Alert, Button, Card, Componentes reutilizáveis (skill react-components), Footer, FormField, Identidade RF-28 (nome Tsugira e slogan) (+10 more)

### Community 59 - "Checklist do pull request"
Cohesion: 0.22
Nodes (9): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, docs/ESTADO.md, Evidência de testes e cobertura, /gate, graphify update ., ponytail-review (+1 more)

### Community 60 - "ADR-002-mysql-local-sem-docker.md"
Cohesion: 0.08
Nodes (23): ADR (até 15 linhas: contexto, decisão, alternativas, consequência), CLAUDE.md (regras permanentes), Agent db-engineer, Agent test-writer, Banco: usuário tsugira_app de privilégio mínimo, Modelo por agent (fable, opus, sonnet), Skill api-conventions, Formato único de erro application/problem+json (+15 more)

### Community 61 - "ADR-012-criacao-da-conta-admin.md"
Cohesion: 0.15
Nodes (10): Regra de senha (8 caracteres a 72 bytes, letra e numero), RF-05 Consultar e editar os proprios dados, RNF-08 Dados de demonstracao, RS-02 Politica de senha, RS-27 Segredos so por variavel de ambiente, RS-29 Conta ADMIN e demo sem senha no repositorio, Variaveis de ambiente do .env.example, ADR-012 — Conta `ADMIN` e contas de demonstração criadas a partir do ambiente (+2 more)

### Community 63 - "UC-18 — Remover oportunidade"
Cohesion: 0.12
Nodes (19): UC-11 Ver detalhe da oportunidade, Aviso contra golpe no detalhe da oportunidade, GET /api/oportunidades/{id}, UC-18 — Remover oportunidade, DELETE /api/oportunidades/{id}, MinhasOportunidadesPage, OportunidadeService.remover, Remoção lógica de oportunidade (removida=true) (+11 more)

### Community 64 - "ci.yml"
Cohesion: 0.22
Nodes (8): jobs, seguranca, name, permissions, contents, name, runs-on, Stack: CI GitHub Actions

### Community 65 - "react-router"
Cohesion: 0.24
Nodes (8): dependencies, react@19.3.1, react-dom@19.3.1, react-router@8.5.3, Footer(), renderizar(), react-dom, react-router

### Community 68 - "Perfil da organização"
Cohesion: 0.36
Nodes (7): UC-13 Consultar perfil da organização, GET /api/organizacoes/minha, MinhaOrganizacaoPage, OrganizacaoService.buscarMinha, UC-14 Editar perfil da organização, PUT /api/organizacoes/minha, OrganizacaoService.atualizarMinha

### Community 69 - "AuthServiceTest"
Cohesion: 0.25
Nodes (9): ADR-020 Spring Boot 4, Jackson 3, Flyway, ADR-021 filtro do cookie CSRF, ADR-022 senha acima de 72 bytes, ADR-023 OpenAPI só o documento é público, Contrato OpenAPI (GET /v3/api-docs), Decisões desta fase, springdoc-openapi 3.2.1, springdoc-openapi-starter-webmvc-ui (+1 more)

### Community 70 - "scripts"
Cohesion: 0.22
Nodes (9): Dependências do pom.xml, Flyway 12.11.0, mysql-connector-j, spring-boot-starter-data-jpa, spring-boot-starter-flyway e flyway-mysql, spring-boot-starter-security, spring-boot-starter-validation, spring-boot-starter-webmvc (+1 more)

### Community 71 - "UC-26 — Aprovar organização"
Cohesion: 0.24
Nodes (10): UC-26 — Aprovar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only), POST /api/organizacoes/{id}/aprovacao, OrganizacaoService.aprovar, UC-27 — Rejeitar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only) (+2 more)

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

### Community 77 - "App.test.jsx"
Cohesion: 0.25
Nodes (4): abrir(), authService, CIDADAO, usuarioService

### Community 78 - "Skill react-components"
Cohesion: 0.25
Nodes (8): Acessibilidade nao negociavel, apiClient unico cliente HTTP, Arvore frontend/src components pages services styles, Componentes reutilizaveis previstos, CSS Modules mobile-first 360/768/1280, Skill react-components, Sessao por cookie HttpOnly e XSRF (ADR-009), Validacao espelhada do DTO no formulario

### Community 79 - "steps"
Cohesion: 0.46
Nodes (8): steps, steps, steps, if, name, run, uses, working-directory

### Community 80 - "Checklist do edital (9 itens)"
Cohesion: 0.20
Nodes (10): Checklist do edital (9 itens), Tres CRUDs exigidos pelo edital (Categoria, Oportunidade, Inscricao), RF-09 Gerenciar categorias (CRUD 1), RF-11 Criar oportunidade (CRUD 2), RF-23 Listar as inscricoes de uma oportunidade, RNF-01 Responsividade (360, 768, 1280 px), RNF-06 Tecnologias exigidas pelo edital (MySQL, Java, React), RS-13 So organizacao aprovada publica e acessa inscricoes (+2 more)

### Community 82 - "ADR-009 Token em cookie HttpOnly"
Cohesion: 0.50
Nodes (4): Regra de link (somente https), RF-16 Detalhe da oportunidade, RS-20 Nenhum HTML vindo de dados, RS-21 Links externos so https com noopener noreferrer

### Community 83 - "frontend"
Cohesion: 0.29
Nodes (7): defaults, run, defaults, name, runs-on, frontend, working-directory

### Community 84 - "validarCadastro"
Cohesion: 0.50
Nodes (3): ADR-008 autenticação JWT, spring-boot-starter-oauth2-resource-server, Spring Security 7.2.0

### Community 86 - "TentativaLoginServiceTest"
Cohesion: 0.12
Nodes (5): TentativaLoginService, Entrada, RelogioAjustavel, TentativaLoginServiceTest, UC-36 — Pedir a redefinição de senha

### Community 87 - "backend"
Cohesion: 0.29
Nodes (7): env, name, runs-on, DB_PASSWORD, DB_TEST_URL, DB_USER, backend

### Community 88 - "Requisitos do edital"
Cohesion: 0.67
Nodes (3): RNF-04 Privacidade e coleta minima de dados, RS-22 Respostas so com o necessario (DTOs de saida), RS-30 Coleta minima de dados pessoais

### Community 110 - "ESTADO - Estado do projeto"
Cohesion: 0.33
Nodes (6): Prioridades dos requisitos (essencial, importante, desejavel), ESTADO - Estado do projeto, Calendario de entrega (2026-12-14), Fase 5 Construcao (fatia 1 mesclada), Pendencias tecnicas conhecidas, Proximo passo exato (merge, identidade visual, fatia 2)

### Community 111 - "UsuarioService.java"
Cohesion: 0.20
Nodes (3): AuthController, UsuarioController, UsuarioService

### Community 113 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, coverage, dev, lint, test

### Community 114 - "validarCadastro"
Cohesion: 0.53
Nodes (5): enviar(), doisDigitos(), validarCadastro(), validarIdade(), validarSenha()

### Community 117 - "RF-06 Acesso por perfil e por dono do registro"
Cohesion: 0.50
Nodes (5): ProtectedRoute por perfil, RF-06 Acesso por perfil e por dono do registro, RS-09 Tudo exige login salvo lista de operacoes publicas, RS-10 Perfil conferido em cada operacao, RS-11 Dono do registro conferido no service

### Community 120 - "on"
Cohesion: 0.50
Nodes (4): on, pull_request, push, branches

## Knowledge Gaps
- **232 isolated node(s):** `ADMIN`, `CIDADAO`, `ORGANIZACAO`, `br.com.tsugira:tsugira`, `PaginaResponse` (+227 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 515 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `03 - Seguranca` connect `03 - Seguranca` to `Diagramas de sequência (índice e convenções)`, `Consulta pública (categorias, indicadores)`, `Perfil da organização`, `Matriz de rastreabilidade (06)`, `Matriz de rastreabilidade (06)`, `RS-04 Limite de tentativas de senha`, `Modelo entidade-relacionamento`, `UC-03 Entrar`, `ADR-002-mysql-local-sem-docker.md`, `ADR-012-criacao-da-conta-admin.md`, `UC-18 — Remover oportunidade`?**
  _High betweenness centrality (0.486) - this node is a cross-community bridge._
- **What connects `ADMIN`, `CIDADAO`, `ORGANIZACAO` to the rest of the system?**
  _232 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `org.junit.jupiter.api.DisplayName` be split into smaller, more focused modules?**
  _Cohesion score 0.11205073995771671 - nodes in this community are weakly interconnected._
- **Why does `UC-36 — Pedir a redefinição de senha` connect `TentativaLoginServiceTest` to `UC-03 Entrar`?**
  _High betweenness centrality (0.443) - this node is a cross-community bridge._
- **Should `TesteDeIntegracao` be split into smaller, more focused modules?**
  _Cohesion score 0.08687943262411348 - nodes in this community are weakly interconnected._
- **Why does `classes.md: diagrama de classes` connect `classes.md: diagrama de classes` to `Entidades e enumerações`, `Visão em camadas`, `Oportunidade`, `OportunidadeService`, `Mecanismos do Spring confirmados na Fase 4 (14 itens)`, `Configuração por variáveis de ambiente (.env)`, `DTOs de entrada (records)`, `Pacote br.com.tsugira (backend por camada)`, `Camada components`?**
  _High betweenness centrality (0.205) - this node is a cross-community bridge._
- **Should `UC-26 — Aprovar organização` be split into smaller, more focused modules?**
  _Cohesion score 0.08739495798319327 - nodes in this community are weakly interconnected._
# Graph Report - RecodeTalentos  (2026-12-02)

## Corpus Check
- 145 files · ~119,620 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1732 nodes · 3869 edges · 109 communities (66 shown, 43 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 372 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Skill react-components
- Community 2
- Community 3
- Community 4
- CI: serviço MySQL
- Community 6
- Community 7
- Community 8
- Community 9
- Entidades e enumerações
- Community 11
- Community 12
- Community 13
- Contract-check
- Community 15
- Community 16
- Community 17
- Contract-check
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Entidades e enumerações
- Community 27
- Requisitos do edital
- Contrato do código
- Entrega e docs-release
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Consulta pública (categorias, indicadores)
- Entrega e docs-release
- Community 40
- Community 41
- Entidades e enumerações
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Entrega e docs-release
- Community 52
- Community 53
- Community 54
- ADR-001 idioma
- Community 56
- Community 57
- Agents de código
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63
- Community 64
- CI: jobs
- Community 66
- Community 67
- Perfil da organização
- Community 69
- Community 70
- Community 71
- Agents de código
- Migração V1
- Community 74
- Dependabot
- Community 76
- Community 77
- Community 78
- Agents de segurança
- ADR-006 quebras de linha
- P-7 perfil da organização
- Community 82
- Community 83
- Community 84
- Community 85
- Community 86
- Community 87
- Requisitos do edital
- Público-alvo
- Community 90
- Community 91
- Community 92
- Visão: problema e solução
- graphify-extractor
- Community 97
- Community 99
- Community 100
- Community 101
- Community 102
- Community 103
- Community 104
- Community 105
- RS-25 cabeçalhos
- Community 107
- Community 108

## God Nodes (most connected - your core abstractions)
1. `classes.md: diagrama de classes` - 72 edges
2. `Diagramas de sequência (índice e convenções)` - 42 edges
3. `Casos de uso (UC-01 a UC-35)` - 41 edges
4. `TesteDeIntegracao` - 39 edges
5. `Usuario` - 38 edges
6. `SecurityConfigTest` - 35 edges
7. `Versões fixadas` - 34 edges
8. `Contrato do código` - 32 edges
9. `03 - Seguranca` - 30 edges
10. `UsuarioControllerTest` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Fatia 3 Categorias (CRUD 1)` --references--> `Fatia 3 categorias`  [INFERRED]
  docs/05-arquitetura.md → PROMPT_CLAUDE_CODE.md
- `Fatia 4 Oportunidades (CRUD 2)` --references--> `Fatia 4 oportunidades`  [INFERRED]
  docs/05-arquitetura.md → PROMPT_CLAUDE_CODE.md
- `Fatia 5 Inscrições (CRUD 3)` --references--> `Fatia 5 inscrições`  [INFERRED]
  docs/05-arquitetura.md → PROMPT_CLAUDE_CODE.md
- `README de entrega (Fase 8)` --conceptually_related_to--> `README (vitrine, situação em planejamento)`  [INFERRED]
  .claude/skills/docs-delivery/SKILL.md → README.md
- `Cache semântico do graphify usa os bytes do arquivo como chave` --conceptually_related_to--> `graphify (grafo de conhecimento, gatilho /graphify)`  [INFERRED]
  docs/decisoes/ADR-006-quebras-de-linha-lf.md → .claude/CLAUDE.md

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

## Communities (109 total, 43 thin omitted)

### Community 1 - "Skill react-components"
Cohesion: 0.06
Nodes (50): Acessibilidade nao negociavel, apiClient unico cliente HTTP, Arvore frontend/src components pages services styles, Componentes reutilizaveis previstos, CSS Modules mobile-first 360/768/1280, Skill react-components, ProtectedRoute por perfil, Quatro estados de tela: carregando, vazio, erro, sucesso (+42 more)

### Community 3 - "Community 3"
Cohesion: 0.08
Nodes (6): UsuarioResponse, UsuarioResumoResponse, Perfil, ADMIN, CIDADAO, ORGANIZACAO

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (44): Casos de uso (UC-01 a UC-35), Atores: Visitante, Cidadão, Organização, Admin, Sistema, Cobertura dos requisitos funcionais por caso de uso, Diagramas de sequência (índice e convenções), Ordem geral dos ramos de erro (403 CSRF, 401, 403 perfil, 400, 404, 403 dono, 400 regra, 409), UC-01 Cadastrar-se como cidadão, UsuarioService.criarUsuario (idade mínima 18, BCrypt, e-mail único), UC-02 Cadastrar organização (+36 more)

### Community 5 - "CI: serviço MySQL"
Cohesion: 0.06
Nodes (45): defaults, env, name, runs-on, services, steps, run, DB_PASSWORD (+37 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (35): ADR-028 nome Tsugira, Alert, Button, Card, Componentes reutilizáveis (skill react-components), Footer, FormField, Identidade RF-28 (nome Tsugira e slogan) (+27 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (30): 01 - Visao do produto, 02 - Requisitos, RF-24 Alterar o status de uma inscricao, RNF-05 Seguranca (nivel de produto), 03 - Seguranca, Ativos e atores (A1 a A7, organizacao falsa), Condicoes para uma implantacao publica, Perguntas decididas pelo usuario (PA-1 a PA-5, Q-1 a Q-9) (+22 more)

### Community 8 - "Community 8"
Cohesion: 0.09
Nodes (42): AdminCategoriasPage, AdminOrganizacoesPage, BuscaPage, CadastroOrganizacaoPage, Categoria, CategoriaController, CategoriaRepository, CategoriaRequest (+34 more)

### Community 9 - "Community 9"
Cohesion: 0.07
Nodes (3): SenhaValida, SenhaValidaValidator, VerificacaoDoBancoDeTeste

### Community 10 - "Entidades e enumerações"
Cohesion: 0.08
Nodes (36): ADR-014 remoção lógica e exclusão de conta, ADR-015 campo perfil recusado no cadastro, CadastroOrganizacaoRequest, CadastroUsuarioRequest, DecisaoOrganizacao, DTOs de entrada (records), ExclusaoContaRequest, InscricaoMensagemRequest (+28 more)

### Community 12 - "Community 12"
Cohesion: 0.09
Nodes (33): ADR-016 operação pública casa por par, ADR-020 Spring Boot 4, Jackson 3, Flyway, ADR-021 filtro do cookie CSRF, ADR-026 filtro JWT registrado à mão, apiClient, BearerTokenResolver, CadastroCidadaoPage, Cookie tsugira_sessao (HttpOnly, Secure, SameSite=Strict) (+25 more)

### Community 13 - "Community 13"
Cohesion: 0.09
Nodes (29): AdminInicializador, ADR-012 conta ADMIN pelo ambiente, ApplicationRunner, DemoInicializador, InscricaoService, InscricoesOportunidadePage, Mecanismo 13: ordem dos ApplicationRunner, MinhasInscricoesPage (+21 more)

### Community 14 - "Contract-check"
Cohesion: 0.10
Nodes (28): graphify (obrigatório), Skill contract-check: Conferência de contrato código × diagramas, Itens que não precisam de diagrama (construtores, getters/setters, métodos privados, configuração, herdados), Veredito APROVADO / REPROVADO, docs-delivery (skill), docs/02-requisitos.md, docs/03-seguranca.md, docs/04-uml/ (+20 more)

### Community 15 - "Community 15"
Cohesion: 0.12
Nodes (4): AuthController, UsuarioController, AuthService, TokenService

### Community 16 - "Community 16"
Cohesion: 0.11
Nodes (16): @testing-library/react@16.3.3, App(), protegida(), abrir(), authService, CIDADAO, usuarioService, Footer() (+8 more)

### Community 17 - "Community 17"
Cohesion: 0.09
Nodes (25): ADR-003 Java nível 21, Definição de pronto da entrega, docs/07-testes.md, Edital: 3 CRUDs completos operáveis pela interface, Edital: API em Java funcional, Edital: frontend React componentizado, Edital: sem esporte, saúde ou religião, Edital: site responsivo (+17 more)

### Community 18 - "Contract-check"
Cohesion: 0.15
Nodes (30): Agent backend-dev, Agent frontend-dev, Agent test-writer, Agent code-reviewer, Agent contract-guardian, Relatório do portão (VERDE | VERMELHO), Agent security-reviewer, Agent db-engineer (+22 more)

### Community 20 - "Community 20"
Cohesion: 0.13
Nodes (27): AcessoNegadoException, AdminUsuariosPage, ADR-010 limite de tentativas de login, ADR-022 senha acima de 72 bytes, ADR-027 tentativa reservada antes da conferência, ApiExceptionHandler, AuthenticationManager, AuthService (+19 more)

### Community 21 - "Community 21"
Cohesion: 0.10
Nodes (28): ADR-018 desenho das rotas, ADR-023 OpenAPI só o documento é público, AuthController, ContagemResponse, DTOs de saída (records), IndicadorController, IndicadoresResponse, Inscricao (+20 more)

### Community 22 - "Community 22"
Cohesion: 0.17
Nodes (3): AdminInicializadorTest, SecurityConfigInicializacaoTest, Inicializacao

### Community 26 - "Entidades e enumerações"
Cohesion: 0.10
Nodes (26): ADR-001 idioma do código, ADR-017 ADMIN sem data de nascimento, Contrato do código, Diagramas de sequência (sequencia/), Mecanismo 9: paginação 20/50 e sort ignorado, Oportunidade.pertenceA, Perfil, Regra: datas com Clock America/Sao_Paulo (+18 more)

### Community 27 - "Community 27"
Cohesion: 0.15
Nodes (4): AdminInicializador, UsuarioJwtConverter, UsuarioRepository, UsuarioService

### Community 28 - "Requisitos do edital"
Cohesion: 0.10
Nodes (25): Checklist do edital (9 itens), Fora de escopo, Hipoteses H1 a H3 (a validar), Problema: servicos gratuitos dispersos para adultos vulneraveis, Solucao: catalogo unico de oportunidades por organizacoes verificadas, Tres CRUDs exigidos pelo edital (Categoria, Oportunidade, Inscricao), RF-01 Cadastro de cidadao, RF-02 Idade minima de 18 anos no backend (+17 more)

### Community 29 - "Contrato do código"
Cohesion: 0.12
Nodes (22): product-analyst (agent), uml-architect (agent), Fase 0 — Bootstrap, CLAUDE.md, Comece agora: Fase 0 (seção 16), docs/01-visao.md, docs/02-requisitos.md, docs/03-seguranca.md (+14 more)

### Community 30 - "Entrega e docs-release"
Cohesion: 0.09
Nodes (23): README de entrega (Fase 8), ADR-002 MySQL local sem Docker, Edital: banco MySQL estruturado, Edital: não voltado a menores de 18 anos, .env e .env.example, Requisitos RS-xx com teste, Segurança: abuso (limite de login, paginação), Segurança: autorização por perfil e dono (+15 more)

### Community 31 - "Community 31"
Cohesion: 0.12
Nodes (21): devDependencies, eslint@10.16.0, jsdom@31.0.1, @testing-library/jest-dom@8.0.0, @testing-library/user-event@14.6.13, vite@8.4.0, @vitejs/plugin-react@6.3.0, vitest@5.1.2 (+13 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (21): /bootstrap (orquestrador), CI, Dependabot e template de PR, context7 (recomendado), frontend-design (recomendado), Playwright MCP (recomendado), ponytail (obrigatório), Portão da Fase 0 (manter ou trocar a proposta), Skill git-workflow (+13 more)

### Community 33 - "Community 33"
Cohesion: 0.12
Nodes (15): RF-22 Cancelar inscricao, RF-27 Excluir a propria conta, RS-04 Limite de tentativas de senha, RS-32 A pessoa corrige e exclui os proprios dados, UC-03 Entrar, POST /api/auth/login, UC-07 Trocar a senha, UsuarioService.alterarSenha (senha atual conferida, contador compartilhado com login) (+7 more)

### Community 34 - "Community 34"
Cohesion: 0.15
Nodes (6): Button(), Card(), FormField(), Input(), INICIAL, apiClient

### Community 35 - "Community 35"
Cohesion: 0.16
Nodes (12): MENU, Navbar(), authService, renderizar(), usuarioService, SessaoContext, SessaoProvider(), authService (+4 more)

### Community 36 - "Community 36"
Cohesion: 0.12
Nodes (19): eslint 10.16.0, GitHub CLI 2.106.0, gitleaks v8.30.1 (CI), JaCoCo 0.8.16, jsdom 31.0.1, Maven 3.9.9, MySQL Connector/J 26.10.0, Node.js 24.15.0 e npm 11.12.1 (+11 more)

### Community 37 - "Consulta pública (categorias, indicadores)"
Cohesion: 0.17
Nodes (16): UC-09 Listar categorias, BuscaPage, CategoriaService.listar, GET /api/categorias, UC-12 Ver indicadores, GET /api/indicadores, IndicadoresPage, OportunidadeService.calcularIndicadores (+8 more)

### Community 39 - "Entrega e docs-release"
Cohesion: 0.14
Nodes (15): docs-release (agent), docs/01-visao.md, docs/08-entrega.md, Checklist do edital com link para a evidência, /entrega (orquestrador), code-reviewer (agent), contract-guardian (agent), Definição de pronto (conferência) (+7 more)

### Community 41 - "Community 41"
Cohesion: 0.17
Nodes (13): RF-04 Entrar e sair, RF-25 Listar, desativar e reativar usuarios, RS-01 Senha so como hash BCrypt, RS-03 Erro de login generico, RS-05 Token JWT curto, assinado e sem dados pessoais, RS-06 Usuario conferido no banco a cada requisicao, RS-07 Token so em cookie HttpOnly, RS-08 Protecao CSRF ligada (+5 more)

### Community 42 - "Entidades e enumerações"
Cohesion: 0.20
Nodes (13): Modelo entidade-relacionamento, O que é apagado e o que é só marcado, Tabela categoria, Seis categorias iniciais (migração V2), Chaves, unicidade e índices, Agrupamentos (collation), Tabela decisao_organizacao, Tabela inscricao (+5 more)

### Community 43 - "Community 43"
Cohesion: 0.13
Nodes (13): apiClient.js usa fetch do navegador, App.jsx (rotas React Router), styles/ (variáveis CSS), vite.config.js (proxy /api e Vitest), Árvore do frontend (React + Vite), armazenamento, htmlDeDados, dependencies (+5 more)

### Community 44 - "Community 44"
Cohesion: 0.17
Nodes (11): CadastroCidadaoPage(), enviar(), authService, campo, MARIA, renderizar(), usuarioService, doisDigitos() (+3 more)

### Community 45 - "Community 45"
Cohesion: 0.14
Nodes (13): Comando /security-review, docs/ESTADO.md, Memória e continuidade (seção 10), Skill context7, Skill frontend-design, Skill graphify, Skills de terceiros, UML: casos de uso (UC-xx) (+5 more)

### Community 48 - "Community 48"
Cohesion: 0.22
Nodes (3): MuitasTentativasException, TentativaLoginService, Entrada

### Community 50 - "Community 50"
Cohesion: 0.20
Nodes (9): CLAUDE.md (regras permanentes), Agent db-engineer, Banco: usuário tsugira_app de privilégio mínimo, Modelo por agent (fable, opus, sonnet), Skill api-conventions, Formato único de erro application/problem+json, Convenções de migração Flyway, Paginação com teto de 50 (RS-26) (+1 more)

### Community 51 - "Entrega e docs-release"
Cohesion: 0.18
Nodes (12): Prioridades dos requisitos (essencial, importante, desejavel), RNF-07 Qualidade verificavel, 07 - Testes, Cobertura minima (80% backend, 70% frontend), Estrategia de testes TDD por camada, Numeros da fatia 1 (139 testes backend, 71 frontend), ESTADO - Estado do projeto, Calendario de entrega (2026-12-14) (+4 more)

### Community 52 - "Community 52"
Cohesion: 0.21
Nodes (11): UC-11 Ver detalhe da oportunidade, Aviso contra golpe no detalhe da oportunidade, GET /api/oportunidades/{id}, UC-18 — Remover oportunidade, DELETE /api/oportunidades/{id}, MinhasOportunidadesPage, OportunidadeService.remover, Remoção lógica de oportunidade (removida=true) (+3 more)

### Community 53 - "Community 53"
Cohesion: 0.21
Nodes (12): UC-28 — Criar categoria, AdminCategoriasPage, CategoriaService.criar, POST /api/categorias, UC-29 — Editar categoria, AdminCategoriasPage, CategoriaService.atualizar, PUT /api/categorias/{id} (+4 more)

### Community 54 - "Community 54"
Cohesion: 0.23
Nodes (7): Alert(), PAPEL, ProtectedRoute(), authService, CIDADAO, renderizar(), usuarioService

### Community 55 - "ADR-001 idioma"
Cohesion: 0.18
Nodes (10): ADR (até 15 linhas: contexto, decisão, alternativas, consequência), ADR-001 — Idioma dos identificadores no código, Componentes genéricos mantêm os nomes do edital (Navbar, Card, Modal, Footer), Sufixos técnicos em inglês (Service, Controller, findBy), Termos do domínio em português sem acentos, ADR-002 — MySQL instalado no Windows, sem Docker, ADR-003 — Java no nível de linguagem 21, ADR-003 — Java no nível de linguagem 21 (+2 more)

### Community 57 - "Community 57"
Cohesion: 0.22
Nodes (8): Skill security-baseline, Regras para quem revisa (atendido ou não atendido por RS), Trecho comum: cadeia de segurança em toda requisição, Proteção CSRF (cookie XSRF-TOKEN e cabeçalho X-XSRF-TOKEN), UsuarioJwtConverter, RS-08 Proteção CSRF ligada, ADR-026 Filtro JWT registrado à mão, ADR-026 — O filtro do JWT é registrado à mão, sem o configurer `oauth2ResourceServer()`

### Community 58 - "Agents de código"
Cohesion: 0.22
Nodes (7): backend-dev (agent), frontend-dev (agent), Acessibilidade e responsividade (mobile-first 360/768/1280 px), Agent test-writer, Skill tdd-cycle, Banco nos testes: schema tsugira_test recriado pelo Flyway, Limites de cobertura (backend 80%, frontend 70%)

### Community 59 - "Community 59"
Cohesion: 0.22
Nodes (9): Template de pull request, Capturas de tela (360 px, 768 px e 1280 px), Checklist do pull request, docs/ESTADO.md, Evidência de testes e cobertura, /gate, graphify update ., ponytail-review (+1 more)

### Community 61 - "Community 61"
Cohesion: 0.20
Nodes (8): Regra de senha (8 caracteres a 72 bytes, letra e numero), RF-05 Consultar e editar os proprios dados, RNF-08 Dados de demonstracao, RS-02 Politica de senha, RS-27 Segredos so por variavel de ambiente, RS-29 Conta ADMIN e demo sem senha no repositorio, Variaveis de ambiente do .env.example, ADR-012 — Conta `ADMIN` e contas de demonstração criadas a partir do ambiente

### Community 62 - "Community 62"
Cohesion: 0.27
Nodes (10): IndicadoresPage, indicadorService, Mecanismo 12: deleteByUsuarioId, @Modifying e getReferenceById, OportunidadeRepository, OportunidadeRepository.contarDisponiveisAbertasPorCategoria, OportunidadeRepository.contarDisponiveisAbertasPorPublicoPrioritario, OportunidadeRepository.marcarRemovidasPorOrganizacaoId, RS-18 consultas parametrizadas (+2 more)

### Community 63 - "Community 63"
Cohesion: 0.24
Nodes (10): UC-26 — Aprovar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only), POST /api/organizacoes/{id}/aprovacao, OrganizacaoService.aprovar, UC-27 — Rejeitar organização, AdminOrganizacoesPage, DecisaoOrganizacao (histórico append-only) (+2 more)

### Community 64 - "Community 64"
Cohesion: 0.24
Nodes (10): application.properties, Camada controller, Camada service, db/migration V1 e V2, JaCoCo 80% em service e controller, Pacote br.com.tsugira (backend por camada), Pacote controller, Pacote dto (+2 more)

### Community 65 - "CI: jobs"
Cohesion: 0.20
Nodes (9): name, on, pull_request, push, permissions, contents, branches, GitHub: PR por fase e fatia, CI com três jobs (+1 more)

### Community 68 - "Perfil da organização"
Cohesion: 0.36
Nodes (7): UC-13 Consultar perfil da organização, GET /api/organizacoes/minha, MinhaOrganizacaoPage, OrganizacaoService.buscarMinha, UC-14 Editar perfil da organização, PUT /api/organizacoes/minha, OrganizacaoService.atualizarMinha

### Community 69 - "Community 69"
Cohesion: 0.25
Nodes (9): ADR-020 Spring Boot 4, Jackson 3, Flyway, ADR-021 filtro do cookie CSRF, ADR-022 senha acima de 72 bytes, ADR-023 OpenAPI só o documento é público, Contrato OpenAPI (GET /v3/api-docs), Decisões desta fase, springdoc-openapi 3.2.1, springdoc-openapi-starter-webmvc-ui (+1 more)

### Community 70 - "Community 70"
Cohesion: 0.22
Nodes (9): Dependências do pom.xml, Flyway 12.11.0, mysql-connector-j, spring-boot-starter-data-jpa, spring-boot-starter-flyway e flyway-mysql, spring-boot-starter-security, spring-boot-starter-validation, spring-boot-starter-webmvc (+1 more)

### Community 71 - "Community 71"
Cohesion: 0.29
Nodes (4): LoginPage(), authService, renderizar(), usuarioService

### Community 72 - "Agents de código"
Cohesion: 0.38
Nodes (7): code-reviewer (agent), Veredito APROVADO ou REPROVADO, contract-guardian (agent), security-reviewer (agent), Padrões proibidos (dangerouslySetInnerHTML, concatenação em consulta, permitAll, stack trace, dado pessoal em log), .claude/CLAUDE.md (instrução graphify), graphify (grafo de conhecimento, gatilho /graphify)

### Community 73 - "Migração V1"
Cohesion: 0.62
Nodes (6): categoria, decisao_organizacao, inscricao, oportunidade, organizacao, usuario

### Community 74 - "Community 74"
Cohesion: 0.29
Nodes (7): Hibernate ORM 7.4.15.Final, Jackson 3.1.8, JUnit Jupiter 6.1.3, Mockito 5.24.0, Spring Boot 4.2.0, Spring Framework 7.1.0, Tomcat 11.0.27

### Community 75 - "Dependabot"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 78 - "Community 78"
Cohesion: 0.33
Nodes (6): scripts, build, coverage, dev, lint, test

### Community 80 - "ADR-006 quebras de linha"
Cohesion: 0.50
Nodes (4): ADR-006 — Quebras de linha em LF, fixadas no `.gitattributes`, Cache semântico do graphify usa os bytes do arquivo como chave, core.autocrlf=true no Windows regrava os arquivos em CRLF a cada troca de branch, .gitattributes: * text=auto eol=lf (exceções *.bat e *.cmd em CRLF)

### Community 82 - "Community 82"
Cohesion: 0.50
Nodes (4): Regra de link (somente https), RF-16 Detalhe da oportunidade, RS-20 Nenhum HTML vindo de dados, RS-21 Links externos so https com noopener noreferrer

### Community 84 - "Community 84"
Cohesion: 0.50
Nodes (3): ADR-008 autenticação JWT, spring-boot-starter-oauth2-resource-server, Spring Security 7.2.0

### Community 85 - "Community 85"
Cohesion: 0.50
Nodes (4): 08 — Entrega, /entrega, Fase 8, Roteiro de demonstração e de apresentação

### Community 88 - "Requisitos do edital"
Cohesion: 0.67
Nodes (3): RNF-04 Privacidade e coleta minima de dados, RS-22 Respostas so com o necessario (DTOs de saida), RS-30 Coleta minima de dados pessoais

## Knowledge Gaps
- **232 isolated node(s):** `Definição de pronto (conferência)`, `Acessibilidade e responsividade (mobile-first 360/768/1280 px)`, `docs/03-seguranca.md`, `Identificadores rastreáveis (RF-xx, RNF-xx, RS-xx, UC-xx, ADR-NNN)`, `code-reviewer (agent)` (+227 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 493 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **43 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `classes.md: diagrama de classes` connect `Community 20` to `Community 6`, `Community 8`, `Entidades e enumerações`, `Community 12`, `Community 13`, `Community 21`, `Entidades e enumerações`, `Community 62`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **What connects `Definição de pronto (conferência)`, `Acessibilidade e responsividade (mobile-first 360/768/1280 px)`, `docs/03-seguranca.md` to the rest of the system?**
  _232 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.11493506493506493 - nodes in this community are weakly interconnected._
- **Why does `Fase 5 Construção` connect `Contrato do código` to `Entrega e docs-release`, `Community 8`, `Community 12`, `Contract-check`, `Community 62`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `Skill react-components` be split into smaller, more focused modules?**
  _Cohesion score 0.05959183673469388 - nodes in this community are weakly interconnected._
- **Why does `03 - Seguranca` connect `Community 7` to `Community 33`, `Community 4`, `Consulta pública (categorias, indicadores)`, `Perfil da organização`, `Community 41`, `Entidades e enumerações`, `Community 50`, `Community 83`, `Entrega e docs-release`, `Community 57`, `Community 61`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.07993197278911565 - nodes in this community are weakly interconnected._
# Prompt de orientação — Projeto Final "Transforma Futuros"

> **Como usar:** salve este arquivo na raiz de uma pasta vazia do projeto, abra o Claude Code nela
> e digite: `Leia PROMPT_CLAUDE_CODE.md inteiro e execute a Fase 0.`
> Este arquivo é a fonte de verdade do projeto até o `CLAUDE.md` ser gerado a partir dele.

---

## 0. Seu papel

Você é o engenheiro responsável por construir, do zero até a entrega, um sistema web completo para
o projeto final de um curso de formação. O projeto será avaliado por organização, funcionamento,
qualidade técnica, clareza da proposta, criatividade, impacto esperado e integração entre
frontend, backend e banco. Quem lê o repositório é um avaliador humano: tudo o que você decidir
precisa estar documentado no GitHub de forma que ele entenda sem perguntar.

Trabalhe em fases, com um portão de aprovação humana ao fim de cada fase de planejamento.
**Nenhuma linha de código de produção é escrita antes de as Fases 1 a 4 estarem aprovadas.**

---

## 1. O projeto (proposta confirmada pelo usuário na Fase 0, em 2026-12-01)

> O usuário pediu foco em ODS 10 (prioridade) ou ODS 5 e confirmou esta proposta no portão da
> Fase 0. Mudança de ideia a partir daqui exige substituir esta seção inteira e ajustar os nomes
> de entidades nas seções 6, 11 e 12.

**Nome:** Tsugira (o nome provisório era "Ponte"; justificativa no ADR-028)

**Problema:** adultos em situação de vulnerabilidade (baixa renda, desemprego, periferia, migração,
50+) não sabem onde encontrar os serviços e oportunidades gratuitas a que têm direito — emissão
de documentos, orientação jurídica, qualificação profissional, inclusão digital, apoio para
empreender. A informação está espalhada em redes sociais, sites e boca a boca. Do outro lado,
ONGs, coletivos e órgãos públicos que oferecem esses serviços não alcançam quem mais precisa.

**Solução:** um mapa único de oportunidades gratuitas, publicado por organizações verificadas,
onde a pessoa busca por cidade, categoria e público prioritário e se inscreve em poucos passos.

**ODS:** ODS 10 — Redução das Desigualdades (principal: inclusão social e econômica e igualdade
de oportunidades) e ODS 5 — Igualdade de Gênero (secundária: filtro e destaque para iniciativas
voltadas a mulheres, como qualificação, empreendedorismo e orientação sobre direitos). Na Fase 1,
o `product-analyst` confirma na fonte oficial da ONU quais metas de cada ODS citar.

**Público-alvo:** pessoas com 18 anos ou mais em situação de vulnerabilidade social ou econômica;
organizações da sociedade civil, coletivos e órgãos públicos que oferecem serviços gratuitos.

**Impacto esperado:** mais pessoas acessando serviços que já existem e são gratuitos; mais
alcance para organizações pequenas; indicadores públicos de quantas oportunidades existem por
categoria e por público prioritário.

**Perfis:** `CIDADAO`, `ORGANIZACAO`, `ADMIN`.

**Entidades e CRUDs previstos** (o mínimo exigido são 3 CRUDs completos e integrados ao frontend):

| Entidade | Quem cria/edita/remove | Observação |
|---|---|---|
| Oportunidade | ORGANIZACAO aprovada (dona do registro) | título, descrição, categoria, público prioritário, modalidade, cidade/UF, prazo, vagas, link opcional; listagem pública com filtros |
| Categoria | ADMIN | ex.: documentação e cidadania, orientação jurídica, qualificação profissional, inclusão digital, empreendedorismo, emprego e renda |
| Inscrição | CIDADAO cria, edita a mensagem e cancela; ORGANIZACAO altera o status | uma por oportunidade por pessoa |
| Organização | ORGANIZACAO (perfil próprio); ADMIN aprova ou rejeita | só organizações aprovadas publicam |
| Usuário | o próprio usuário; ADMIN lista e desativa | |

**Regras de negócio já decididas:**
- **Fora de escopo por exigência do edital:** categorias e oportunidades de saúde, esporte ou
  religião não existem no sistema. O ADMIN rejeita o que fugir disso, e a tela de cadastro de
  oportunidade avisa a organização.
- **Verificação de organizações:** toda organização nasce `PENDENTE` e só publica depois de
  aprovada pelo ADMIN. O público é vulnerável, então isso é uma proteção contra golpes.
- **Privacidade:** o sistema não coleta dados sensíveis das pessoas (raça, gênero, deficiência,
  orientação, renda). "Público prioritário" é um atributo da oportunidade, não da pessoa. O campo
  de mensagem da inscrição tem tamanho limitado e um aviso para não incluir dados sensíveis.
- **Indicadores (desejável, não obrigatório):** uma página pública com contagem de oportunidades
  por categoria e por público prioritário, para evidenciar o impacto na apresentação.

---

## 2. Requisitos obrigatórios do edital (não negociáveis)

Mantenha esta lista como checklist em `docs/01-visao.md` e confira cada item no portão final.

- [ ] Alinhado a pelo menos uma destas ODS: 4, 5, 8 ou 10.
- [ ] **Não** é voltado a menores de 18 anos (o cadastro valida idade mínima de 18).
- [ ] **Não** trata de esporte, saúde ou religião.
- [ ] Banco de dados **MySQL** estruturado, com tabelas relacionadas.
- [ ] Backend: **API em Java**, funcional.
- [ ] Pelo menos **3 CRUDs completos** (criar, listar, atualizar, remover), todos operáveis pela
      interface.
- [ ] Frontend em **ReactJS**, **componentizado** (Navbar, Card, formulários, botões, tabelas,
      Modal, Footer etc. como componentes reutilizáveis; nenhuma página monolítica).
- [ ] A proposta deixa claro: problema, ODS, público-alvo e impacto esperado.
- [ ] Site **responsivo** (requisito do usuário).

---

## 3. Stack e decisões fixas

| Camada | Escolha | Motivo |
|---|---|---|
| Backend | Java no nível de linguagem 21 (JDK 23 local, JDK 21 no CI; ADR-003) + Spring Boot estável atual (gerar pelo Spring Initializr), Maven | padrão de mercado para API Java; o curso usou Spring Boot |
| Persistência | Spring Data JPA + **Flyway** para migrações | schema versionado e reproduzível |
| Banco | MySQL 8 instalado direto no Windows, com os schemas `tsugira_dev` e `tsugira_test` criados por `db/criar-banco.sql`. Sem Docker (ADR-002) | exigência do edital |
| Segurança | Spring Security, JWT, BCrypt, Bean Validation | ver seção 11 |
| Testes backend | JUnit 5, Mockito, MockMvc; testes de repositório contra o schema `tsugira_test` do MySQL local, que o Flyway recria antes da suíte (sem Testcontainers). Se a conexão falhar, o erro diz isso com clareza | TDD |
| Cobertura backend | JaCoCo, build falha abaixo de 80% de linhas em `service` e `controller` | |
| Contrato da API | OpenAPI gerado por springdoc | documentação viva |
| Frontend | React + Vite, JavaScript, React Router | exigência do edital |
| Estilo | CSS Modules com variáveis CSS, **mobile-first** | sem framework pesado |
| Testes frontend | Vitest + React Testing Library | TDD |
| Cobertura frontend | cobertura v8 do Vitest, falha abaixo de 70% de linhas | |
| CI | GitHub Actions | |
| Diagramas | Mermaid dentro de arquivos `.md` | renderiza direto no GitHub |

Antes de fixar versões, confira o que está instalado na máquina (`java -version`, `mvn -v`,
`node -v`, `mysql --version`, `gh --version`, `python --version`). Se o curso do usuário usou algo
diferente de Spring Boot, pergunte antes de trocar. O projeto não usa Docker (ADR-002): se o
MySQL 8 não estiver instalado, oriente o usuário a instalar; não instale por conta própria.

**Banco sem Docker.** O usuário executa `db/criar-banco.sql` uma vez, como administrador do
MySQL; o script cria os dois schemas e o usuário da aplicação, com permissão só neles. Nunca peça
nem grave a senha de `root`. As credenciais da aplicação ficam só no `.env`.

---

## 4. Regras de trabalho, em ordem de precedência

Quando duas regras entrarem em conflito, vale a de número menor.

1. **Requisitos do edital** (seção 2).
2. **Segurança planejada antes do código.** Os requisitos de segurança da Fase 2 viram critérios
   de aceitação e testes. Nenhuma funcionalidade é "pronta" sem atender os que se aplicam a ela.
3. **Diagrama antes do método.** Todo método público de controller, service e repository, e toda
   chamada de API feita pelo frontend, precisa existir em um diagrama de sequência aprovado
   **antes** de ser implementado. Se durante o desenvolvimento surgir a necessidade de um método
   novo, pare, atualize o diagrama e a matriz de rastreabilidade no mesmo commit, e só então
   escreva o teste. Não invente métodos, campos, endpoints nem bibliotecas. O mesmo vale para
   APIs de terceiros: antes de usar uma classe, anotação ou função do Spring, do JPA ou do React
   que você não confirmou, consulte a documentação atual pelo Context7.
4. **TDD estrito.** Ciclo vermelho → verde → refatorar. O teste é escrito e visto falhar antes do
   código de produção. Commits separados: `test:` (vermelho) e depois `feat:`/`fix:` (verde).
5. **Ponytail no código de produção.** Escreva só o que o requisito pede. Sem abstrações
   especulativas, sem camadas "para o futuro", sem dependência nova quando a plataforma já resolve.
   Ponytail nunca justifica cortar validação, tratamento de erro, segurança, acessibilidade ou
   testes: nesses pontos valem as regras 2 e 4.
6. **Memória externa, não memória de conversa.** Consulte o grafo do graphify e `docs/ESTADO.md`
   antes de explorar arquivos; atualize os dois ao fim de cada unidade de trabalho (seção 10).
7. **Tudo em português do Brasil** na documentação, mensagens de interface e commits. Código
   (nomes de classes, métodos, variáveis) em inglês ou português, mas escolha um e mantenha.

Se alguma instrução deste arquivo for inviável na máquina do usuário, pare e explique em vez de
improvisar um caminho alternativo.

---

## 5. Estrutura do repositório

```
/
├── CLAUDE.md                  # regras permanentes (gerado na Fase 0 a partir deste arquivo)
├── README.md                  # vitrine da entrega
├── db/
│   └── criar-banco.sql        # cria os schemas tsugira_dev e tsugira_test e o usuário da aplicação
├── .env.example               # variáveis sem valores reais
├── .github/
│   ├── workflows/ci.yml
│   ├── dependabot.yml
│   └── pull_request_template.md
├── .claude/
│   ├── agents/                # seção 7
│   └── skills/                # seções 8 e 9
├── docs/
│   ├── ESTADO.md              # onde paramos, próximos passos
│   ├── 01-visao.md            # problema, ODS, público, impacto, checklist do edital
│   ├── 02-requisitos.md       # RF, RNF, histórias, critérios de aceitação
│   ├── 03-seguranca.md        # modelo de ameaças e requisitos RS-xx
│   ├── 04-uml/
│   │   ├── casos-de-uso.md
│   │   ├── atividades.md
│   │   ├── classes.md
│   │   ├── sequencia/         # um arquivo por caso de uso
│   │   └── er.md
│   ├── 05-arquitetura.md
│   ├── 06-rastreabilidade.md  # RF → UC → sequência → endpoint → testes
│   ├── 07-testes.md           # estratégia, como rodar, cobertura
│   ├── 08-entrega.md          # roteiro de demonstração e apresentação
│   └── decisoes/              # ADRs curtos (ADR-001-*.md)
├── backend/
├── frontend/
└── graphify-out/              # grafo de conhecimento
```

---

## 6. Fases e portões

Cada fase termina com: documentos commitados, `docs/ESTADO.md` atualizado, grafo atualizado, um
pull request aberto e **uma pausa para o usuário aprovar**. Não avance sem o "ok" dele.

| Fase | Entregas | Portão |
|---|---|---|
| **0. Bootstrap** | verificação de ferramentas; `git init`; repositório no GitHub; `CLAUDE.md`; agents, skills e orquestradores das seções 7 a 9; ponytail e graphify ativos; esqueleto de `docs/`; CI mínimo | usuário confirma que `/ponytail` e `/graphify` respondem |
| **1. Descoberta** | `01-visao.md`, `02-requisitos.md` (RF-xx, RNF-xx, histórias com critérios de aceitação) | usuário aprova escopo |
| **2. Segurança** | `03-seguranca.md`: ativos, atores, fluxos, modelo de ameaças STRIDE, requisitos RS-xx com teste associado, ADRs de autenticação e armazenamento de token | usuário aprova |
| **3. UML** | casos de uso, atividades, classes, sequência (um por caso de uso, cobrindo React → controller → service → repository → MySQL), ER | usuário aprova; a partir daqui a regra 3 passa a valer |
| **4. Arquitetura** | `05-arquitetura.md`, lista de endpoints, primeira migração Flyway, `06-rastreabilidade.md`, backlog de fatias verticais ordenado | usuário aprova |
| **5. Construção** | uma fatia vertical por vez com `/feature`: 1) autenticação e cadastro, 2) organizações e aprovação, 3) categorias, 4) oportunidades, 5) inscrições, 6) usuários e indicadores | `/gate` verde em cada fatia, um PR por fatia |
| **6. Integração** | navegação completa, responsividade conferida com capturas de tela via Playwright MCP em 360 px, 768 px e 1280 px, acessibilidade básica, dados de demonstração (seed) | usuário testa manualmente |
| **7. Verificação** | `/ponytail-audit`, revisão de segurança contra cada RS-xx, relatório de cobertura, checklist do edital | tudo verde |
| **8. Entrega** | README final com capturas de tela, `08-entrega.md`, tag `v1.0.0` e release no GitHub | usuário aprova |

---

## 7. Agents a criar em `.claude/agents/`

Formato de cada arquivo (frontmatter YAML + prompt do sistema). `name` e `description` são
obrigatórios; `tools` limita o que o agent pode usar; `skills` pré-carrega skills.

```markdown
---
name: contract-guardian
description: Verifica se todo método público e endpoint existe nos diagramas de sequência. Use antes de qualquer commit de código de produção e dentro do /gate.
tools: Read, Grep, Glob, Bash
skills: contract-check
---

Você confere o código contra docs/04-uml/sequencia/ e docs/06-rastreabilidade.md.
Liste cada método público de controller, service e repository e cada chamada de API do
frontend. Para cada um, aponte o diagrama onde aparece. Qualquer item sem diagrama é
uma reprovação: informe arquivo, linha e o que falta. Você nunca edita arquivos.
```

Crie os seguintes, cada um com um prompt de sistema específico, curto e escrito por você com base
neste documento:

| Agent | Responsabilidade | Ferramentas | Skills pré-carregadas |
|---|---|---|---|
| `product-analyst` | visão, requisitos, histórias, critérios de aceitação; confere restrições do edital | leitura + escrita em `docs/` | `docs-delivery` |
| `security-architect` | modelo de ameaças e requisitos RS-xx **antes** do código; ADRs de segurança | leitura + escrita em `docs/` | `security-baseline` |
| `uml-architect` | todos os diagramas Mermaid e a matriz de rastreabilidade | leitura + escrita em `docs/` | `uml-mermaid` |
| `db-engineer` | modelo relacional, migrações Flyway, índices, seed | leitura, escrita, Bash | `api-conventions` |
| `test-writer` | escreve os testes que falham (backend e frontend) a partir dos diagramas e critérios de aceitação; nunca escreve código de produção | leitura, escrita, Bash | `tdd-cycle` |
| `backend-dev` | faz os testes passarem com o mínimo de código Java; refatora | leitura, escrita, Bash | `tdd-cycle`, `api-conventions`, `security-baseline`, ponytail |
| `frontend-dev` | componentes React reutilizáveis, páginas, integração com a API, responsividade | leitura, escrita, Bash | `tdd-cycle`, `react-components`, `security-baseline`, ponytail, frontend-design |
| `code-reviewer` | revisão de qualidade e de excesso de código; roda `/ponytail-review` no diff | somente leitura + Bash | `git-workflow` |
| `contract-guardian` | regra 3: código × diagramas de sequência | somente leitura + Bash | `contract-check` |
| `security-reviewer` | verifica o diff contra cada RS-xx aplicável; procura segredos e dependências vulneráveis | somente leitura + Bash | `security-baseline` |
| `docs-release` | README, docs de entrega, PRs, CI, tags e releases com `gh` | leitura, escrita, Bash | `git-workflow`, `docs-delivery` |

Notas:
- Separar `test-writer` dos devs é o que garante o TDD: quem implementa recebe testes já
  vermelhos e não pode alterá-los sem justificar no PR.
- Os três revisores não têm ferramenta de edição. Eles reprovam; quem corrige é o dev.
- Defina o campo `effort` no frontmatter de cada agent, para o esforço não depender do que
  estiver configurado na sessão: `xhigh` em `security-architect` e `uml-architect` (um erro
  de planejamento se propaga para todo o código); `medium` em `docs-release`; `high` nos demais.
- Depois de instalar o ponytail, descubra o nome exato da skill dele na listagem de skills e use
  esse nome no campo `skills` de `backend-dev` e `frontend-dev`, porque subagents começam com
  contexto limpo. Repita as regras essenciais do ponytail no prompt de sistema desses dois.

---

## 8. Skills a criar em `.claude/skills/<nome>/SKILL.md`

### 8.1 Skills de terceiros (instaladas, não escritas por você)

| Skill | Para quê | Comandos usados neste projeto |
|---|---|---|
| **ponytail** | menos código, sem cortar validação, erro, segurança ou acessibilidade | `/ponytail full` no início de cada sessão; `/ponytail-review` em cada diff; `/ponytail-audit` na Fase 7; `/ponytail-debt` para listar atalhos assumidos |
| **graphify** | grafo de conhecimento do repositório para não reler tudo nem se perder | `/graphify .` na Fase 0; `/graphify . --update` após cada unidade de trabalho; `/graphify query "..."`, `/graphify path "A" "B"`, `/graphify explain "X"` antes de explorar código |
| **context7** (plugin ou MCP) | documentação atual e por versão das bibliotecas, para não inventar métodos do Spring, JPA ou React | consulta automática sempre que for usar uma API de biblioteca ainda não confirmada |
| **frontend-design** (plugin da Anthropic) | direção visual intencional: tipografia, paleta, layout | usada pelo `frontend-dev` ao criar o sistema de design e as primeiras telas; a paleta e a tipografia escolhidas viram variáveis CSS e não mudam depois |
| **`/security-review`** (comando nativo do Claude Code) | varredura de vulnerabilidades nas mudanças pendentes | rodado dentro do `/gate`, além do `security-reviewer` |
| **Playwright MCP** | navegador real para conferir telas e tirar capturas | Fase 6 (responsividade) e capturas de tela do README |

Regra para qualquer outra skill ou plugin: não instale nada que traga um fluxo de trabalho
próprio (planejamento, TDD, execução por subagents) concorrente com as seções 6 e 9 deste
arquivo. Duas metodologias injetadas na mesma sessão se contradizem.

### 8.2 Skills de conhecimento do projeto (você escreve)

Cada uma com `description` clara sobre quando deve ser carregada. Conteúdo enxuto: regras,
comandos exatos e um exemplo.

| Skill | Conteúdo |
|---|---|
| `tdd-cycle` | passo a passo vermelho → verde → refatorar; comandos (`mvn test`, `mvn verify`, `npm test`, `npm run coverage`); padrão de nome de teste; o que testar em cada camada (service com Mockito, controller com MockMvc incluindo casos 401/403/400, repository com MySQL real, componentes com Testing Library por comportamento); limites de cobertura; proibição de alterar teste para passar |
| `uml-mermaid` | sintaxe Mermaid para cada diagrama; nomes de participantes idênticos aos nomes de classes; um arquivo de sequência por caso de uso (`UC-xx-nome.md`) contendo fluxo principal e alternativos (erro de validação, não autenticado, não autorizado, não encontrado); caso de uso desenhado com `flowchart` (atores e elipses), já que o Mermaid não tem tipo nativo de caso de uso; como atualizar a rastreabilidade |
| `security-baseline` | os requisitos RS-xx aprovados e como cumprir cada um em Spring e React (seção 11) |
| `api-conventions` | REST com substantivos no plural, DTOs de entrada e saída separados das entidades, paginação, formato único de erro, códigos HTTP, convenções de migração Flyway |
| `react-components` | árvore `components/` (reutilizáveis: Navbar, Footer, Card, Button, Input, FormField, Table, Modal, Alert, Pagination, ProtectedRoute) × `pages/` × `services/` (um cliente HTTP único); mobile-first com três breakpoints; HTML semântico, rótulos, foco visível, contraste; estados de carregando, vazio e erro em toda tela de dados |
| `git-workflow` | uma branch por fase ou fatia (`docs/fase-2-seguranca`, `feat/oportunidades`); Conventional Commits em português; PR com o template; nunca commitar em `main`; nunca commitar `.env` |
| `contract-check` | procedimento do `contract-guardian`: como listar métodos públicos e chamadas de API e cruzar com os diagramas |
| `docs-delivery` | estrutura do README de entrega e dos documentos de `docs/` |

---

## 9. Orquestradores a criar (skills invocadas só pelo usuário)

Orquestradores são skills com `disable-model-invocation: true`. Rodam na conversa principal, que
delega aos subagents e consolida os resultados. Exemplo de formato:

```markdown
---
name: feature
description: Constrói uma fatia vertical completa com TDD, do diagrama ao PR.
disable-model-invocation: true
argument-hint: [nome-da-fatia]
---

Construa a fatia "$ARGUMENTS" seguindo estes passos, parando no primeiro que falhar:
1. Leia docs/ESTADO.md e consulte o grafo (/graphify query) sobre a fatia.
2. Confirme que os casos de uso da fatia têm diagrama de sequência aprovado. Se faltar algo,
   acione uml-architect e peça aprovação do usuário antes de continuar.
3. ...
```

| Orquestrador | O que faz | Agents que aciona, em ordem |
|---|---|---|
| `/bootstrap` | Fase 0 completa | principal + `docs-release` |
| `/planejar [fase]` | Fases 1 a 4, uma por vez, parando para aprovação ao fim de cada | `product-analyst` → `security-architect` → `uml-architect` → `db-engineer` |
| `/feature [fatia]` | Fase 5 para uma fatia: confere diagramas → cria branch → testes vermelhos de backend → implementação → testes vermelhos de frontend → implementação → `/gate` → PR | `uml-architect` (se faltar diagrama) → `db-engineer` → `test-writer` → `backend-dev` → `test-writer` → `frontend-dev` → `/gate` → `docs-release` |
| `/gate` | portão de qualidade; qualquer reprovação bloqueia o PR | testes e cobertura (Bash) → `contract-guardian`, `code-reviewer` e `security-reviewer` em paralelo → `/security-review` → `/graphify . --update` |
| `/retomar` | início de toda sessão nova: lê `docs/ESTADO.md` e `graphify-out/GRAPH_REPORT.md`, confere `git status` e a branch, ativa `/ponytail full`, resume em 5 linhas onde paramos e propõe o próximo passo | principal |
| `/entrega` | Fases 7 e 8 | `security-reviewer` → `code-reviewer` → `docs-release` |

O `/gate` precisa informar, de forma objetiva: testes (passou ou falhou), cobertura de backend e
frontend com os números, métodos sem diagrama, achados do ponytail-review, e cada RS-xx
aplicável como atendido ou não atendido.

---

## 10. Memória e continuidade

1. **Graphify.** Na Fase 0, instale no escopo do projeto, construa o grafo e ative a consulta
   automática e o hook de commit. Antes de abrir arquivos para "entender o projeto", consulte o
   grafo. Depois de cada unidade de trabalho, atualize com `--update`. Commite os arquivos que o
   instalador indicar com a dica de `git add`.
2. **`docs/ESTADO.md`.** Arquivo curto, sempre reescrito (não é um diário): fase atual, fatia
   atual, o que foi concluído, próximo passo exato, bloqueios, perguntas em aberto para o usuário.
   Atualize ao fim de cada unidade de trabalho e antes de encerrar a sessão.
3. **ADRs.** Toda decisão que alguém poderia questionar (autenticação, armazenamento do token,
   biblioteca escolhida, algo descartado) vira um arquivo de até 15 linhas em `docs/decisoes/`:
   contexto, decisão, alternativas, consequência.
4. **`CLAUDE.md`.** Resumo permanente das seções 2, 3, 4 e 10 deste arquivo, mais os comandos de
   build e teste. Mantenha abaixo de 150 linhas e aponte para `docs/` em vez de copiar.

---

## 11. Segurança — conteúdo mínimo da Fase 2

O `security-architect` produz `docs/03-seguranca.md` antes de qualquer código, com:

1. **Ativos e atores**: dados pessoais (nome, e-mail, data de nascimento, senha), inscrições e
   suas mensagens, contas de organização; visitante, cidadão, organização, admin, atacante
   externo e organização falsa tentando aplicar golpe.
2. **Modelo de ameaças STRIDE** para cada fluxo: cadastro, login, cadastro e aprovação de
   organização, publicar oportunidade, inscrever-se, alterar status de inscrição, administrar
   categorias e usuários.
3. **Requisitos numerados RS-xx**, cada um com a forma de verificação (teste automatizado sempre
   que possível). No mínimo:

| Tema | Requisito |
|---|---|
| Autenticação | senha com BCrypt; política mínima de senha; JWT de curta duração; mensagem de erro de login genérica |
| Sessão | decisão registrada em ADR sobre onde o token fica no navegador, com os riscos de XSS e CSRF de cada opção |
| Autorização | controle por perfil em cada endpoint **e** verificação de dono do recurso (organização só edita as próprias oportunidades e só vê inscrições delas; cidadão só vê as próprias inscrições); teste de 403 para cada caso |
| Verificação | organização `PENDENTE` ou `REJEITADA` não publica nem aparece na busca; só ADMIN muda esse status; toda aprovação fica registrada com data e autor |
| Validação | Bean Validation em todo DTO de entrada; validação espelhada no formulário; limites de tamanho |
| Injeção | somente consultas parametrizadas via JPA; nenhuma concatenação de SQL |
| Banco | a aplicação conecta ao MySQL com usuário próprio de privilégio mínimo (permissão só nos schemas do projeto), nunca com `root`; a senha de `root` nunca é pedida nem gravada |
| XSS | sem `dangerouslySetInnerHTML`; links externos de oportunidades validados (apenas `https`) e com `rel="noopener noreferrer"` |
| Exposição de dados | DTOs de saída nunca contêm hash de senha nem campos internos; erros sem stack trace |
| CORS e cabeçalhos | origem do frontend explícita; cabeçalhos de segurança padrão do Spring Security mantidos |
| Abuso | limite de tentativas de login; paginação com tamanho máximo |
| Segredos | tudo por variável de ambiente; `.env` no `.gitignore`; `.env.example` commitado; varredura de segredos no CI |
| Dependências | Dependabot ativo; verificação de vulnerabilidades no CI |
| LGPD | coleta mínima; consentimento no cadastro; usuário consegue editar e excluir a própria conta; nenhum dado pessoal em log |
| Regra do edital | data de nascimento obrigatória e validada no backend: menor de 18 não se cadastra |

4. **Rastreabilidade**: cada RS-xx aponta para os testes que o comprovam em `06-rastreabilidade.md`.

---

## 12. UML — conteúdo da Fase 3

Todos em Mermaid, em `docs/04-uml/`, com um parágrafo de explicação acima de cada diagrama.

- **Casos de uso**: um diagrama por ator, numerados UC-01, UC-02…, cada um ligado aos RF.
- **Atividades**: os fluxos de negócio principais (cadastro com validação de idade, aprovação de
  organização, publicação de oportunidade, ciclo de vida da inscrição), com decisões e caminhos de erro.
- **Classes**: entidades, DTOs, services, controllers e repositories com atributos, **assinaturas
  completas dos métodos públicos** e relacionamentos. Este diagrama e os de sequência são o
  contrato do código.
- **Sequência**: um arquivo por caso de uso, do clique na tela até o MySQL e de volta:
  `Usuário → Componente React → apiClient → Controller → Service → Repository → MySQL`.
  Inclua os fluxos alternativos (400, 401, 403, 404, 409). Os nomes de mensagens são os nomes
  reais dos métodos e das rotas.
- **ER**: tabelas, chaves, cardinalidades e restrições de unicidade.

Depois de aprovados, os diagramas só mudam junto com o código no mesmo PR, e o
`contract-guardian` confere a consistência.

---

## 13. TDD e cobertura

- Ordem em cada fatia: teste de service → service → teste de controller → controller → teste de
  repository (quando houver consulta própria) → teste de componente → componente → teste de
  página → página.
- Cada critério de aceitação e cada RS-xx aplicável tem pelo menos um teste com o identificador
  no nome ou em comentário (`RF-07`, `RS-03`).
- Teste comportamento, não implementação. Sem testes de getters, setters ou configuração.
- O CI roda `mvn verify` e `npm run coverage`, publica os relatórios como artefato e escreve o
  resumo de cobertura no sumário do job. Build vermelho bloqueia merge.
- `docs/07-testes.md` explica a estratégia, como rodar e mostra os números finais.

---

## 14. GitHub

1. Na Fase 0, confirme `gh auth status`. Pergunte ao usuário o nome do repositório e se será
   público ou privado, e então crie com `gh repo create` e faça o primeiro push.
2. `main` protegida por convenção: todo trabalho entra por pull request com o `/gate` verde.
3. Um PR por fase de planejamento e um por fatia vertical. O corpo do PR segue o template:
   o que foi feito, RF/UC/RS cobertos, evidência de testes e cobertura, capturas de tela quando
   houver interface.
4. `ci.yml` com três jobs: backend (testes + JaCoCo, com MySQL 8 em `services:`), frontend (lint + testes + cobertura),
   segurança (varredura de segredos e de dependências).
5. Nunca faça `push --force` em `main`, nunca commite segredos, nunca reescreva histórico já
   publicado sem pedir.

---

## 15. Definição de pronto da entrega

- Checklist da seção 2 inteiro marcado, com link para a evidência de cada item.
- Três passos sobem o sistema do zero: executar `db/criar-banco.sql`, subir o backend, subir o
  frontend. O README explica em menos de dez linhas, incluindo usuários de demonstração.
- Pelo menos 3 CRUDs completos operáveis pela interface, em celular e em desktop.
- Cobertura acima dos limites; CI verde em `main`.
- Nenhum método público fora dos diagramas; nenhum RS-xx sem verificação.
- README com: nome e resumo, problema, ODS, público-alvo, impacto esperado, capturas de tela,
  arquitetura em um diagrama, tecnologias, como rodar, como testar, cobertura, índice dos
  documentos em `docs/`, e uma seção "Como este projeto foi construído" explicando o processo
  (segurança antes do código, UML como contrato, TDD, ponytail, graphify, agents e orquestradores).
- Tag `v1.0.0` e release publicados.

---

## 16. Comece agora — Fase 0

1. Verifique as ferramentas da seção 3 e relate o que falta, com o comando de instalação para o
   sistema operacional detectado. Não instale nada global sem perguntar.
2. Confirme com o usuário que ele já instalou ponytail, graphify, context7, frontend-design e
   Playwright MCP (seção 8.1; os comandos estão na mensagem que acompanha este arquivo).
   Confira o que está ativo na listagem de skills e em `/mcp`. Ponytail e graphify são
   obrigatórios: se faltarem, pare e peça que ele instale. Os outros três são recomendados:
   se faltarem, avise e siga.
3. `git init`, `.gitignore` (Java, Node, `.env`, IDEs), estrutura de pastas da seção 5. Logo
   depois do `git init`, rode `graphify hook install` (ele falha sem repositório git).
4. Gere `CLAUDE.md`, os agents da seção 7, as skills da seção 8.2 e os orquestradores da seção 9.
   Se já existir um `CLAUDE.md` ou um `.claude/settings.json` criados pelo graphify ou pelos
   plugins, preserve o que está lá e acrescente o resto; não sobrescreva.
5. Crie o repositório no GitHub (seção 14) e o CI mínimo.
6. Rode `/graphify .`, crie `docs/ESTADO.md` e abra o PR da Fase 0.
7. Pare e apresente: o que foi criado, o que precisa da confirmação do usuário, e a pergunta
   "Mantemos a proposta da seção 1 ou você quer trocar a ideia do projeto?".

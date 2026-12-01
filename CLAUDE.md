# Transforma Futuros — "Ponte" (nome provisório)

Projeto final de curso: mapa único de oportunidades gratuitas (documentação, orientação jurídica,
qualificação, inclusão digital, empreendedorismo, emprego e renda) publicadas por organizações
verificadas, para adultos em situação de vulnerabilidade. ODS 10 (principal) e ODS 5 (secundária).

- Especificação completa do projeto: `PROMPT_CLAUDE_CODE.md` (fases, agents, segurança, UML, entrega).
- Onde paramos e o próximo passo: `docs/ESTADO.md`. **Toda sessão nova começa com `/retomar`.**
- **Ciclo entre fases:** fase termina → PR → merge → o usuário roda `/clear` e depois `/retomar`.
- Quem lê o repositório é um avaliador humano: toda decisão fica documentada em `docs/`.

## Requisitos do edital (inegociáveis)

Checklist com evidências em `docs/01-visao.md`.

- Alinhado a ODS 4, 5, 8 ou 10.
- Não é voltado a menores de 18 anos: o cadastro valida idade mínima de 18 no backend.
- Não trata de esporte, saúde ou religião (nem categorias, nem oportunidades).
- MySQL estruturado, com tabelas relacionadas.
- API em Java, funcional.
- Pelo menos 3 CRUDs completos, todos operáveis pela interface.
- Frontend em ReactJS componentizado; nenhuma página monolítica.
- Proposta clara: problema, ODS, público-alvo e impacto esperado.
- Site responsivo.

## Stack (fixa)

| Camada | Escolha |
|---|---|
| Backend | Java no nível de linguagem 21 (JDK 23 local, JDK 21 no CI; ADR-003) + Spring Boot estável atual, Maven |
| Persistência | Spring Data JPA + Flyway |
| Banco | MySQL 8 instalado direto no Windows; schemas `ponte_dev` e `ponte_test`. Sem Docker (ADR-002) |
| Segurança | Spring Security, JWT, BCrypt, Bean Validation |
| Testes backend | JUnit 5, Mockito, MockMvc; repositórios contra `ponte_test` (Flyway recria o schema antes da suíte); JaCoCo ≥ 80% de linhas em `service` e `controller` |
| Contrato da API | OpenAPI gerado por springdoc |
| Frontend | React + Vite, JavaScript, React Router |
| Estilo | CSS Modules com variáveis CSS, mobile-first (360 / 768 / 1280 px) |
| Testes frontend | Vitest + React Testing Library; cobertura v8 ≥ 70% de linhas |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |
| Diagramas | Mermaid dentro de `.md` |

Versões exatas são fixadas na Fase 4 e registradas em `docs/05-arquitetura.md`.

## Regras de trabalho, em ordem de precedência

Em conflito, vale a de número menor.

1. **Requisitos do edital** (acima).
2. **Segurança planejada antes do código.** Os RS-xx de `docs/03-seguranca.md` são critérios de
   aceitação e testes. Nada está "pronto" sem atender os que se aplicam.
3. **Diagrama antes do método.** Todo método público de controller, service e repository e toda
   chamada de API do frontend existe em um diagrama de sequência aprovado antes de ser
   implementado. Precisou de método novo: pare, atualize diagrama e `docs/06-rastreabilidade.md`
   no mesmo commit e só então escreva o teste. Não invente métodos, campos, endpoints nem
   bibliotecas. API de terceiros (Spring, JPA, React) não confirmada: consulte o Context7 antes.
4. **TDD estrito.** Vermelho → verde → refatorar. O teste é visto falhar antes do código de
   produção. Commits separados: `test:` (vermelho) e depois `feat:`/`fix:` (verde).
5. **Ponytail no código de produção.** Só o que o requisito pede; sem abstração especulativa nem
   dependência nova quando a plataforma resolve. Nunca corta validação, tratamento de erro,
   segurança, acessibilidade ou testes.
6. **Memória externa, não memória de conversa.** Grafo e `docs/ESTADO.md` antes de explorar
   arquivos; os dois atualizados ao fim de cada unidade de trabalho.
7. **Português do Brasil** em documentação, interface e commits. No código, termos do domínio em
   português sem acentos (`Oportunidade`, `inscricao`) e sufixos técnicos em inglês
   (`OportunidadeService`, `findBy...`) — ver `docs/decisoes/ADR-001-idioma-do-codigo.md`.

**Nenhuma linha de código de produção antes de as Fases 1 a 4 estarem aprovadas.** Cada fase
termina com documentos commitados, `ESTADO.md` e grafo atualizados, um PR aberto e uma pausa para
o "ok" do usuário. Se uma instrução for inviável na máquina, pare e explique; não improvise.

**Banco.** A aplicação e os testes conectam com o usuário `ponte_app`, de privilégio mínimo,
nunca com `root`. Nunca peça, use nem grave a senha de `root`: `db/criar-banco.sql` é executado
pelo usuário. Credenciais da aplicação só no `.env`.

## Memória e continuidade

- **Grafo (graphify):** regras na seção `## graphify` abaixo. Depois de mexer em código:
  `graphify update .`; depois de mexer em documentos: `/graphify . --update`.
- **Trava de gravação do graphify:** se ele recusar gravar o `graph.json`, grave com `--force`
  sem perguntar sempre que o total de nós não cair mais de 10% e nenhum arquivo inteiro sumir do
  grafo. Registre no PR quantos nós saíram e entraram. Fora disso, pare e pergunte ao usuário.
- **`docs/ESTADO.md`:** curto e sempre reescrito (não é diário): fase, fatia, concluído, próximo
  passo exato, bloqueios, perguntas em aberto.
- **ADRs:** toda decisão questionável vira `docs/decisoes/ADR-NNN-titulo.md` com até 15 linhas
  (contexto, decisão, alternativas, consequência).
- **Este arquivo:** fica abaixo de 150 linhas e aponta para `docs/` em vez de copiar.

## Comandos

O shell é PowerShell 5.1: encadeie com `;`, não com `&&`. `backend/` e `frontend/` nascem na Fase 5.

| Para | Comando |
|---|---|
| Criar o banco (uma vez; quem executa é o usuário) | `mysql -u root -p -e "source db/criar-banco.sql"` |
| Backend: testes | `cd backend; mvn test` |
| Backend: testes + cobertura (falha abaixo do limite) | `cd backend; mvn verify` |
| Backend: rodar | `cd backend; mvn spring-boot:run` |
| Frontend: instalar e rodar | `cd frontend; npm install; npm run dev` |
| Frontend: testes | `cd frontend; npm test` |
| Frontend: lint e cobertura | `cd frontend; npm run lint; npm run coverage` |
| Atualizar o grafo | `graphify update .` |

## Agents e orquestradores

- Agents em `.claude/agents/`: `product-analyst`, `security-architect`, `uml-architect`,
  `db-engineer`, `test-writer`, `backend-dev`, `frontend-dev`, `code-reviewer`,
  `contract-guardian`, `security-reviewer`, `docs-release`, `graphify-extractor`. Os três revisores não editam arquivos.
- **Modelo por agent (economia de cota):** cada agent declara `model` no frontmatter. `fable`:
  `security-architect` e `uml-architect` (com `effort: xhigh`). `opus`: `product-analyst`,
  `test-writer` (no TDD os testes definem o correto), `code-reviewer`, `contract-guardian` e
  `security-reviewer`. `sonnet`: `backend-dev`, `frontend-dev`, `db-engineer`, `docs-release` e
  `graphify-extractor`. Os orquestradores não declaram `model`: em skill ele só vale no turno da invocação.
- **Nunca usar subagent `general-purpose`** (nem `Explore`/`Plan`, que herdam o modelo da sessão).
  Todo trabalho delegado vai para um agent deste projeto. A extração semântica do `/graphify` usa
  `subagent_type: "graphify-extractor"`, mesmo onde a skill do graphify manda `general-purpose`.
- Orquestradores (só o usuário invoca): `/bootstrap`, `/planejar [fase]`, `/feature [fatia]`,
  `/gate`, `/retomar`, `/entrega`.
- Skills de conhecimento em `.claude/skills/`: `tdd-cycle`, `uml-mermaid`, `security-baseline`,
  `api-conventions`, `react-components`, `git-workflow`, `contract-check`, `docs-delivery`.
- Não instalar plugin ou skill que traga metodologia própria de planejamento, TDD ou execução
  por subagents: concorre com as fases e os orquestradores deste projeto. Por isso `feature-dev`
  e `pr-review-toolkit` ficam desativados em `.claude/settings.json`; não os reative.

## Git

Uma branch por fase ou fatia; nunca commitar em `main` nem `.env`; nunca `push --force` em `main`;
todo trabalho entra por PR com `/gate` verde. Detalhes na skill `git-workflow`.
Nunca rodar `git reset --hard`, `git checkout --` nem `git clean` com alterações não commitadas
sem perguntar ao usuário antes; para reposicionar uma branch, faça `git stash` primeiro.

**Sem atribuição a IA.** Nenhum commit, PR, tag ou release deste projeto leva `Co-Authored-By`
nem a linha "Generated with Claude Code" (ou equivalente). O autor é sempre o usuário, com o
`user.name` e o `user.email` do git dele. A chave `attribution` de `.claude/settings.json` fica
com `commit` e `pr` vazios; não a remova. Vale também para todo subagent.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

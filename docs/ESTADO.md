# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Toda sessão nova começa com `/retomar`.

**Atualizado em:** 2026-12-01

## Onde estamos

- **Fase atual:** 0 — Bootstrap, com o PR #1 aberto, aguardando o usuário mesclar.
- **Fatia atual:** nenhuma (a construção só começa na Fase 5).
- **Branch:** `chore/fase-0-bootstrap`.
- **Repositório:** `AndreLGDM/ponte-transforma-futuros` (privado) no GitHub.

## Concluído na Fase 0

- Ferramentas conferidas: Java 23.0.1, Maven 3.9.9, Node 24.15, npm 11.12, Python 3.12, Git 2.45,
  GitHub CLI 2.106 (autenticado), graphify 0.9.124.
- Repositório git e GitHub; hooks do graphify instalados; CI verde no PR #1.
- `CLAUDE.md` (regras permanentes), 11 agents, 8 skills de conhecimento e 6 orquestradores.
- Esqueleto de `docs/`, README provisório, CI mínimo, Dependabot e template de PR.
- Grafo de conhecimento em `graphify-out/` (cerca de 420 nós; o hook de commit o mantém atualizado).
- `db/criar-banco.sql` (schemas `ponte_dev` e `ponte_test`, usuário `ponte_app`).

## Decisões do usuário no portão da Fase 0

- A proposta "Ponte" (seção 1 de `PROMPT_CLAUDE_CODE.md`) está **mantida**.
- O curso usou Spring Boot: a stack fica como está.
- ADR-001: domínio em português, sufixos técnicos em inglês.
- ADR-002: MySQL 8 instalado no Windows, sem Docker nem Testcontainers.
- ADR-003: nível de linguagem Java 21 (JDK 23 local, JDK 21 no CI).
- Nenhum commit ou PR leva atribuição a IA (`attribution` vazio em `.claude/settings.json`).
- Plugins `feature-dev` e `pr-review-toolkit` desativados neste projeto.
- Hooks do graphify em `.claude/settings.json` usam o comando `graphify` (sem caminho absoluto);
  testado em sessão nova: o hook dispara.

## Próximo passo exato

1. Usuário mescla o PR #1.
2. Sessão nova (para carregar agents e orquestradores), `/retomar` e então `/planejar 1`
   (Descoberta: `docs/01-visao.md` e `docs/02-requisitos.md`).

## Bloqueios

- **MySQL 8 não está instalado** (`mysql --version` não existe, nenhum serviço, porta 3306
  livre). Não bloqueia as Fases 1 a 3. Antes da Fase 4, o usuário instala o MySQL 8 e executa
  `mysql -u root -p -e "source db/criar-banco.sql"`, copiando a senha gerada de `ponte_app` para
  o `.env`.

## Perguntas em aberto para o usuário

Nenhuma.

## Pendências técnicas conhecidas

- `db/criar-banco.sql` nunca foi executado (não há MySQL nesta máquina): validar na instalação.
  Se o Flyway pedir um privilégio que `ponte_app` não tem, ajustar o script, nunca usar `root`.
- Os jobs de backend e frontend do CI só fazem algo quando `backend/pom.xml` e
  `frontend/package-lock.json` existirem; precisam ser validados na primeira fatia.
- Verificação de vulnerabilidades das dependências do backend no CI: ferramenta a decidir na Fase 2.
- O requisito "usuário de banco de privilégio mínimo, nunca root" precisa virar um RS-xx
  numerado na Fase 2.
- `.env.example`, `backend/` e `frontend/` nascem nas Fases 4 e 5.
- Não foi confirmado se `ponytail:ponytail` e `frontend-design:frontend-design` são de fato
  pré-carregadas pelo campo `skills` dos agents; os prompts dos dois devs repetem as regras
  essenciais do ponytail por garantia. Testar com um agent na Fase 1.
- O Context7 está instalado, mas ainda pede autenticação (`/mcp`).
- Grafo: vários documentos mudaram depois da extração; rodar `/graphify . --update` ao fim da
  Fase 1. Onze das 22 comunidades estão com nome provisório (`with`, `steps`…), que o `--update`
  corrige. O graphify não lê `.sql` sem o extra `graphifyy[sql]`.

# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Toda sessão nova começa com `/retomar`.

**Atualizado em:** 2026-12-01

## Onde estamos

- **Fase atual:** 0 — Bootstrap, com o PR aberto, aguardando o portão do usuário.
- **Fatia atual:** nenhuma (a construção só começa na Fase 5).
- **Branch:** `chore/fase-0-bootstrap`.
- **Repositório:** `ponte-transforma-futuros` (privado) no GitHub.

## Concluído na Fase 0

- Ferramentas conferidas: Java 23.0.1, Maven 3.9.9, Node 24.15, npm 11.12, Python 3.12, Git 2.45,
  GitHub CLI 2.106 (autenticado), graphify 0.9.124.
- Repositório git iniciado; hooks do graphify instalados (post-commit, post-checkout, post-merge,
  post-rewrite) e merge driver de `graphify-out/graph.json` registrado.
- `CLAUDE.md` (regras permanentes), 11 agents, 8 skills de conhecimento e 6 orquestradores.
- Esqueleto de `docs/`, README provisório, ADR-001 (idioma do código).
- CI mínimo (`.github/workflows/ci.yml`, três jobs), Dependabot e template de PR.
- Grafo de conhecimento em `graphify-out/`: 416 nós, 885 arestas, 22 comunidades.
- Regra registrada: nenhum commit ou PR leva atribuição a IA (`attribution` vazio em
  `.claude/settings.json`).
- **Projeto sem Docker (ADR-002):** especificação, regras, skills, agents e CI atualizados;
  `db/criar-banco.sql` criado.

## Próximo passo exato

1. Usuário aprova e mescla o PR da Fase 0 e responde às perguntas abaixo.
2. `/planejar 1` (Descoberta: `docs/01-visao.md` e `docs/02-requisitos.md`).

## Bloqueios

- **MySQL 8 não está instalado** (`mysql --version` não existe, nenhum serviço, porta 3306
  livre). Não bloqueia as Fases 1 a 3. Antes da Fase 4, o usuário instala o MySQL 8 e executa
  `mysql -u root -p -e "source db/criar-banco.sql"`, copiando a senha gerada de `ponte_app` para
  o `.env`.

## Perguntas em aberto para o usuário

1. Mantemos a proposta da seção 1 de `PROMPT_CLAUDE_CODE.md` ("Ponte") ou a ideia do projeto muda?
2. O curso usou Spring Boot? (A stack assume que sim.)
3. JDK instalado é o 23, que não é LTS. Proposta: compilar com nível de linguagem 21 usando o
   JDK 23 local e o JDK 21 no CI, sem instalar nada. Confirma, ou prefere instalar o JDK 21?
4. ADR-001: termos do domínio em português e sufixos técnicos em inglês. Confirma?
5. Os plugins `feature-dev` e `pr-review-toolkit` estão ativos na sua conta e trazem fluxo
   próprio de desenvolvimento e revisão, que concorre com `/feature` e `/gate`. Desativar neste
   projeto?
6. `.claude/settings.json` guarda o caminho absoluto do `graphify.EXE` na sua máquina (foi o
   graphify que escreveu assim). Manter ou trocar por `graphify`?

## Pendências técnicas conhecidas

- `db/criar-banco.sql` nunca foi executado (não há MySQL nesta máquina): validar na instalação.
  Se o Flyway pedir um privilégio que `ponte_app` não tem, ajustar o script, nunca usar `root`.
- Os jobs de backend e frontend do CI só fazem algo quando `backend/pom.xml` e
  `frontend/package-lock.json` existirem; precisam ser validados na primeira fatia, inclusive o
  MySQL em `services:`.
- Verificação de vulnerabilidades das dependências do backend no CI: ferramenta a decidir na Fase 2.
- O requisito "usuário de banco de privilégio mínimo, nunca root" precisa virar um RS-xx
  numerado na Fase 2.
- `.env.example`, `backend/` e `frontend/` nascem nas Fases 4 e 5.
- Não foi confirmado se `ponytail:ponytail` e `frontend-design:frontend-design` são de fato
  pré-carregadas pelo campo `skills` dos agents; os prompts dos dois devs repetem as regras
  essenciais do ponytail por garantia. Testar com um agent na Fase 1.
- O Context7 está instalado, mas ainda pede autenticação (`/mcp`).
- Grafo: vários documentos mudaram depois da extração (plano sem Docker, este arquivo, ADR-002);
  rodar `/graphify . --update` ao fim da Fase 1. O hook de commit reagrupou o grafo e deixou 11
  das 22 comunidades com nome provisório (`with`, `steps`…); o `--update` renomeia. O diagnóstico
  apontou 33 arestas duplicadas entre os mesmos nós, fundidas em uma só (não afeta as consultas).
- O graphify não lê `.sql` sem o extra `graphifyy[sql]`: `db/criar-banco.sql` está fora do grafo.

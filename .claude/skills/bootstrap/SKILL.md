---
name: bootstrap
description: Fase 0 completa - confere ferramentas, repositório, agents, skills, grafo e CI, criando só o que faltar.
disable-model-invocation: true
---

Execute (ou confira) a Fase 0 de `PROMPT_CLAUDE_CODE.md`, seção 16. É idempotente: para cada item,
verifique primeiro; crie só o que faltar; **nunca sobrescreva** `CLAUDE.md` nem
`.claude/settings.json` — preserve o que existe e acrescente. Pare no primeiro passo que falhar.

1. **Ferramentas.** Rode `java -version`, `mvn -v`, `node -v`, `mysql --version`,
   `gh --version`, `python --version`, `graphify --version`. Relate o que falta com o comando de
   instalação para o sistema detectado. Não instale nada global sem perguntar. O projeto não usa
   Docker (ADR-002): sem MySQL 8 instalado, oriente o usuário a instalar e a executar
   `db/criar-banco.sql`; nunca peça a senha de `root`.
2. **Skills e MCPs de terceiros.** Confira na listagem de skills e em `claude mcp list`: ponytail
   e graphify são obrigatórios (se faltarem, pare); context7, frontend-design e Playwright MCP são
   recomendados (se faltarem, avise e siga).
3. **Git.** `git init -b main` se não houver repositório; `.gitignore`; `graphify hook install`.
4. **Estrutura.** `CLAUDE.md`, os 11 agents de `.claude/agents/`, as 8 skills de conhecimento e os
   6 orquestradores de `.claude/skills/`, o esqueleto de `docs/`, `.github/` (CI, Dependabot,
   template de PR).
5. **GitHub.** `gh auth status`. Pergunte o nome do repositório e se é público ou privado; crie
   com `gh repo create` e faça o primeiro push. Acione `docs-release` para abrir o PR.
6. **Grafo e estado.** `/graphify .`, reescreva `docs/ESTADO.md`, abra o PR da Fase 0.
7. **Portão.** Apresente o que foi criado, o que precisa de confirmação e pergunte: "Mantemos a
   proposta da seção 1 ou você quer trocar a ideia do projeto?". Espere a resposta.

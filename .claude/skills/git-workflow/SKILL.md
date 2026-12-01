---
name: git-workflow
description: Fluxo de Git e GitHub do projeto - branches por fase ou fatia, Conventional Commits em português, pull requests com o template, o que nunca commitar. Carregue antes de criar branch, commitar, abrir PR, criar tag ou release.
---

# Fluxo de Git e GitHub

## Branches

- **Nunca commitar em `main`.** Todo trabalho entra por pull request com o `/gate` verde.
- Uma branch por fase de planejamento ou por fatia vertical, saindo de `main` atualizada:

| Tipo | Padrão | Exemplo |
|---|---|---|
| Fase de planejamento | `docs/fase-<n>-<nome>` | `docs/fase-2-seguranca` |
| Fatia vertical | `feat/<fatia>` | `feat/oportunidades` |
| Correção | `fix/<assunto>` | `fix/validacao-idade` |
| Infraestrutura | `chore/<assunto>` | `chore/fase-0-bootstrap` |

- **Depois de cada merge**, o `/retomar` apaga a branch local já mesclada: `git checkout main;
  git pull; git branch -d <branch>; git fetch --prune`. Só `-d` (nunca `-D`) e nunca a `main`.

## Commits — Conventional Commits em português

`<tipo>: <resumo no imperativo, minúsculo, sem ponto final>` e, quando couber, o identificador do
requisito no fim: `test: exige 403 para organização que não é dona (RS-05)`.

| Tipo | Uso |
|---|---|
| `test` | teste novo, ainda vermelho (sempre **antes** do `feat`/`fix` correspondente) |
| `feat` | código de produção que faz o teste passar |
| `fix` | correção de defeito |
| `refactor` | mudança sem alterar comportamento, com tudo verde |
| `docs` | documentação, diagramas, ADRs, `ESTADO.md` |
| `ci` / `chore` | pipeline, configuração, dependências |

**Sem atribuição a IA:** nenhuma mensagem de commit e nenhum corpo de PR leva `Co-Authored-By`
nem "Generated with Claude Code". O autor é o usuário, pelo `user.name`/`user.email` do git.

Diagrama e `docs/06-rastreabilidade.md` alterados por causa de um método novo entram **no mesmo
commit** (regra 3).

## Antes de cada commit

1. `git status` e `git diff --staged`: confira arquivo por arquivo. Adicione por caminho; evite
   `git add .` às cegas.
2. **Nunca** commitar `.env`, segredo, senha, token ou dado real de pessoa. `.env.example` leva
   só nomes de variáveis.
3. Nunca usar `--no-verify`: os hooks do graphify atualizam o grafo a cada commit.

## Pull request

- Um PR por fase de planejamento e um por fatia vertical.
- Corpo segue `.github/pull_request_template.md`: o que foi feito, RF/UC/RS cobertos, evidência de
  testes e cobertura (saída do `/gate`), capturas de tela quando houver interface.
- Abrir com `gh pr create --base main --title "<tipo>: <resumo>" --body-file <arquivo>`.
- CI vermelho bloqueia o merge. **Quem faz o merge é o usuário**, depois de aprovar.

## Proibido sem pedir ao usuário

- `git push --force` (em `main`, nunca).
- Reescrever histórico já publicado (`rebase`, `commit --amend` depois do push).
- Apagar branch ou tag remota; fazer merge do PR.
- `git reset --hard`, `git checkout -- <arquivo>`, `git restore` sem `--staged` ou `git clean`
  com alterações não commitadas: descartam trabalho sem volta. Para reposicionar uma branch,
  rode `git stash` primeiro (ou pergunte).

## Tags e release (Fase 8)

`git tag -a v1.0.0 -m "Entrega do projeto final"` em `main` com CI verde, depois
`git push origin v1.0.0` e `gh release create v1.0.0 --generate-notes`.

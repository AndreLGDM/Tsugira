---
name: entrega
description: Fases 7 e 8 - verificação final e publicação da entrega (README, tag v1.0.0, release).
disable-model-invocation: true
---

Execute a verificação final e a entrega. Pré-requisito: todas as fatias da Fase 5 e a Fase 6
mescladas em `main`, com CI verde. Pare no primeiro item que reprovar.

## Fase 7 — Verificação

1. Leia `docs/ESTADO.md` e consulte o grafo. Crie a branch `docs/fase-7-verificacao`.
2. `/ponytail-audit` no repositório inteiro e `/ponytail-debt` para listar os atalhos assumidos.
3. Acione `security-reviewer` contra **cada** RS-xx de `docs/03-seguranca.md`, no código inteiro:
   atendido ou não atendido, com o teste que comprova.
4. Acione `code-reviewer` e `contract-guardian` no código inteiro (nenhum método público fora dos
   diagramas).
5. Rode `mvn -B verify` e `npm run coverage`; registre os números finais em `docs/07-testes.md`.
6. Percorra o checklist do edital em `docs/01-visao.md`: marque cada item com o **link para a
   evidência** (arquivo, teste, captura de tela).
7. Confira a definição de pronto (seção 15 de `PROMPT_CLAUDE_CODE.md`), inclusive subir o sistema
   do zero em três passos: executar `db/criar-banco.sql`, subir o backend, subir o frontend.
8. Qualquer reprovação: volte ao dev responsável, corrija por PR e repita. **Só avance com tudo verde.**

## Fase 8 — Entrega

1. Acione `docs-release` para: README final (estrutura na skill `docs-delivery`) com capturas de
   tela em 360, 768 e 1280 px tiradas pelo Playwright MCP; `docs/08-entrega.md` com o roteiro de
   demonstração e de apresentação; PR da entrega.
2. Atualize `docs/ESTADO.md` e o grafo.
3. **Pare e peça a aprovação do usuário.** Só depois do PR mesclado e do CI verde em `main`,
   acione `docs-release` para criar a tag `v1.0.0` e publicar a release no GitHub.

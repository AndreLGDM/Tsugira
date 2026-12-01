---
name: feature
description: Constrói uma fatia vertical completa com TDD, do diagrama ao PR.
disable-model-invocation: true
argument-hint: [nome-da-fatia]
---

Construa a fatia "$ARGUMENTS" seguindo estes passos, **parando no primeiro que falhar**. Fatias, em
ordem: 1) autenticação e cadastro, 2) organizações e aprovação, 3) categorias, 4) oportunidades,
5) inscrições, 6) usuários e indicadores. O backlog detalhado está em `docs/05-arquitetura.md`.

1. **Contexto.** Leia `docs/ESTADO.md` e consulte o grafo (`graphify query`) sobre a fatia.
   Confirme que as Fases 1 a 4 estão aprovadas e que a fatia anterior está mesclada em `main`.
2. **Contrato.** Confirme que cada caso de uso da fatia tem diagrama de sequência aprovado e
   linha em `docs/06-rastreabilidade.md`. Se faltar algo, acione `uml-architect` e **peça
   aprovação do usuário** antes de continuar.
3. **Branch.** `feat/<fatia>` a partir de `main` atualizada.
4. **Banco.** Acione `db-engineer` se a fatia precisar de migração Flyway ou de seed.
5. **Testes vermelhos de backend.** Acione `test-writer` com os diagramas, os critérios de
   aceitação e os RS-xx da fatia. Ele entrega os testes falhando e o commit `test:`. Confira que
   falham pelo motivo certo.
6. **Backend.** Acione `backend-dev` para fazer os testes passarem com o mínimo de código, na
   ordem service → controller → repository. Commits `feat:`. Ele não altera testes.
7. **Testes vermelhos de frontend.** Acione `test-writer` para componentes e páginas da fatia.
8. **Frontend.** Acione `frontend-dev`: componentes reutilizáveis, páginas, integração pelo
   `apiClient`, responsividade em 360, 768 e 1280 px.
9. **Portão.** Execute os passos de `/gate`. Qualquer reprovação volta ao dev responsável (os
   revisores não editam); repita o `/gate` até ficar verde.
10. **Entrega da fatia.** Atualize `docs/ESTADO.md`, `docs/07-testes.md` (números de cobertura) e
    o grafo (`graphify update .`). Acione `docs-release` para abrir o PR com a saída do `/gate` e
    as capturas de tela.
11. **Pare** e apresente ao usuário: o que a fatia entrega, o resultado do `/gate` e o link do PR.

Regras válidas em todos os passos: se surgir a necessidade de um método, campo ou endpoint que
não está nos diagramas, **pare**, atualize diagrama e rastreabilidade no mesmo commit e só então
escreva o teste. Em todo prompt de agent, inclua a regra de consultar o grafo antes de abrir
arquivos.

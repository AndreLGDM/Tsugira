---
name: retomar
description: Início de toda sessão nova - recupera o estado do projeto e propõe o próximo passo.
disable-model-invocation: true
---

Retome o projeto sem depender da memória de conversas anteriores. Não edite nenhum arquivo.

1. Leia `docs/ESTADO.md` inteiro.
2. Leia `graphify-out/GRAPH_REPORT.md` (se não existir, avise que o grafo precisa ser construído
   com `/graphify .`).
3. Rode `git status --short --branch` e `git log --oneline -5`. Aponte divergências com o
   `ESTADO.md`: branch diferente da esperada, alterações sem commit, commits que o estado não cita.
   Se a branch atual já foi mesclada na `main`, apague-a como manda a skill `git-workflow`.
4. Se houver `gh`, rode `gh pr list --state open` e informe PRs aguardando aprovação.
5. Ative o ponytail no nível completo (skill `ponytail:ponytail`, nível `full`).
6. Responda em **no máximo 5 linhas**: fase e fatia atuais, o que foi concluído por último, o que
   está pendente de aprovação do usuário, bloqueios, e o **próximo passo exato** com o comando que
   o executa (`/planejar <fase>`, `/feature <fatia>`, `/gate` ou `/entrega`).
7. Pare e espere o usuário confirmar o próximo passo.

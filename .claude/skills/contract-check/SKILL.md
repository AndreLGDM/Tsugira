---
name: contract-check
description: Procedimento para conferir o código contra os diagramas de sequência e a matriz de rastreabilidade (regra "diagrama antes do método"). Carregue antes de qualquer commit de código de produção e dentro do /gate.
---

# Conferência de contrato: código × diagramas

Objetivo: provar que **todo método público de controller, service e repository e toda chamada de
API do frontend** existe em `docs/04-uml/classes.md`, em um arquivo de `docs/04-uml/sequencia/` e
em `docs/06-rastreabilidade.md`. Quem confere **não edita arquivos**.

## Procedimento

1. **Delimite o alvo.** No `/gate`, o diff da branch: `git diff --name-only main...HEAD`. Na
   Fase 7, o código inteiro.
2. **Liste os métodos públicos do backend** (controllers, services, repositories):
   - classes: `Glob` em `backend/src/main/java/**/*Controller.java`, `*Service.java`,
     `*Repository.java`;
   - métodos: `Grep` por `^\s*public\s+[\w<>\[\], ?]+\s+\w+\s*\(` nesses arquivos; em interfaces de
     repository, todo método declarado conta (inclusive consultas derivadas `findBy...`);
   - rotas: `Grep` por `@(Get|Post|Put|Delete|Patch|Request)Mapping`.
3. **Liste as chamadas de API do frontend:** `Grep` por `apiClient\.(get|post|put|delete|patch)\(`
   em `frontend/src/`. Qualquer `fetch(` ou cliente HTTP fora de `services/apiClient.js` já é
   reprovação.
4. **Cruze cada item** com os diagramas: `Grep` do nome do método ou da rota em
   `docs/04-uml/sequencia/` e em `docs/04-uml/classes.md`. Confira também a **assinatura**
   (parâmetros e retorno) contra `classes.md` e o **verbo + caminho** de cada rota.
5. **Sentido inverso:** endpoint de `docs/06-rastreabilidade.md` que a fatia declara entregar e
   que não existe no código também é apontado.
6. **Confira os testes** citados na matriz para cada RF e RS da fatia: o arquivo existe e contém
   o identificador (`RF-xx`, `RS-xx`).

## Não precisam de diagrama

Construtores, getters e setters, `equals`/`hashCode`/`toString`, métodos privados, classes de
configuração, métodos herdados não redeclarados (`save`, `findById` de `JpaRepository`) — embora
as chamadas a eles apareçam nos diagramas de sequência.

## Saída

Uma tabela com **todos** os itens e, ao final, o veredito:

| Item | Arquivo:linha | Diagrama | Situação |
|---|---|---|---|
| `OportunidadeService.criar(OportunidadeRequest, Long)` | `backend/.../OportunidadeService.java:27` | `sequencia/UC-04-publicar-oportunidade.md` | ok |
| `GET /api/oportunidades/recentes` | `backend/.../OportunidadeController.java:54` | — | **sem diagrama** |

- **APROVADO:** nenhum item sem diagrama, sem divergência de assinatura ou de rota.
- **REPROVADO:** liste arquivo, linha e o que falta (diagrama, linha na matriz, teste). A correção
  é atualizar o diagrama **com aprovação do usuário** ou remover o código — nunca "ajustar depois".

---
name: uml-mermaid
description: Como desenhar os diagramas UML do projeto em Mermaid (casos de uso, atividades, classes, sequência, ER) e manter a matriz de rastreabilidade. Carregue antes de criar ou alterar qualquer arquivo em docs/04-uml/ ou docs/06-rastreabilidade.md.
---

# UML em Mermaid

Todos os diagramas ficam em `docs/04-uml/`, dentro de blocos ` ```mermaid `, com **um parágrafo de
explicação acima de cada diagrama**. Os diagramas de classes e de sequência são o contrato do
código: os nomes de participantes, classes, métodos e rotas são **idênticos** aos do código.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `casos-de-uso.md` | um diagrama por ator; casos numerados UC-01, UC-02…, cada um ligado aos RF |
| `atividades.md` | cadastro com validação de idade, aprovação de organização, publicação de oportunidade, ciclo de vida da inscrição — com decisões e caminhos de erro |
| `classes.md` | entidades, DTOs, services, controllers e repositories com atributos, **assinaturas completas dos métodos públicos** e relacionamentos |
| `sequencia/UC-xx-nome.md` | um arquivo por caso de uso, do clique até o MySQL e de volta |
| `er.md` | tabelas, chaves, cardinalidades e restrições de unicidade |

## Sintaxe por diagrama

**Casos de uso** — o Mermaid não tem tipo nativo; use `flowchart` com ator e elipses:

```mermaid
flowchart LR
    cidadao["👤 Cidadão"]
    subgraph Sistema
        UC05(["UC-05 Buscar oportunidades"])
        UC06(["UC-06 Inscrever-se em oportunidade"])
    end
    cidadao --> UC05
    cidadao --> UC06
```

**Atividades** — `flowchart TD` com losangos de decisão (`{...}`) e os caminhos de erro desenhados.

**Classes** — `classDiagram`, com visibilidade, tipos e retorno:

```mermaid
classDiagram
    class OportunidadeService {
        +criar(OportunidadeRequest request, Long usuarioId) OportunidadeResponse
    }
    OportunidadeController --> OportunidadeService
```

**Sequência** — `sequenceDiagram`, participantes sempre nesta ordem e com o nome real da classe:
`Usuário → <Componente React> → apiClient → <Controller> → <Service> → <Repository> → MySQL`.
As mensagens são os nomes reais dos métodos e das rotas. Fluxos alternativos em blocos `alt`/`else`:

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as OportunidadeFormPage
    participant A as apiClient
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant R as OportunidadeRepository
    participant DB as MySQL
    U->>P: envia o formulário
    P->>A: post("/api/oportunidades", dados)
    A->>C: POST /api/oportunidades
    alt dados inválidos
        C-->>A: 400 com os campos inválidos
    else organização não aprovada
        C->>S: criar(request, usuarioId)
        S-->>C: AcessoNegadoException
        C-->>A: 403
    else sucesso
        C->>S: criar(request, usuarioId)
        S->>R: save(oportunidade)
        R->>DB: INSERT oportunidade
        S-->>C: OportunidadeResponse
        C-->>A: 201
    end
```

Todo arquivo de sequência cobre o fluxo principal e os alternativos que se aplicam: **400**
(validação), **401** (não autenticado), **403** (não autorizado), **404** (não encontrado) e
**409** (conflito).

**ER** — `erDiagram` com tipos, `PK`, `FK`, `UK` e cardinalidades (`||--o{`).

## Rastreabilidade

`docs/06-rastreabilidade.md` tem uma linha por requisito funcional e uma por requisito de segurança:

| RF / RS | UC | Sequência | Endpoint | Testes |
|---|---|---|---|---|
| RF-07 | UC-06 | `sequencia/UC-06-inscrever-se.md` | `POST /api/inscricoes` | `InscricaoServiceTest`, `InscricaoControllerTest` |

Regras:
- Diagrama novo ou alterado → a matriz muda **no mesmo commit**.
- Depois da aprovação da Fase 3, diagrama só muda junto com o código no mesmo PR.
- Nenhum método público, campo ou endpoint aparece no código sem estar em `classes.md` e em um
  arquivo de sequência.
- Confira que o Mermaid renderiza (sem erro de sintaxe) antes de commitar.

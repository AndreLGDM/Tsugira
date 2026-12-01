# UC-09 — Listar categorias

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-09 (CA-4), RF-10 (CA-1) |
| Segurança | RS-09, RS-20, RS-22, RS-26 |
| Endpoint | `GET /api/categorias` |
| Perfil | público |
| Página | `BuscaPage`, `OportunidadeFormPage`, `AdminCategoriasPage` |

A lista de categorias é pública porque alimenta o filtro da busca. Vem inteira, em ordem
alfabética, sem paginação: é uma lista pequena, mantida pelo `ADMIN` (RS-26). As três páginas
fazem a mesma chamada: a busca para montar o filtro, o formulário de oportunidade para a escolha
da categoria e a administração para a tabela. Com o banco recém-criado, a lista tem exatamente
as seis categorias iniciais inseridas por migração (RF-10 / CA-1).

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as BuscaPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as CategoriaController
    participant S as CategoriaService
    participant RC as CategoriaRepository
    participant DB as MySQL
    U->>P: abre a busca
    P->>A: get("/api/categorias")
    A->>SEG: GET /api/categorias
    SEG->>C: listar()
    C->>S: listar()
    S->>RC: findAllByOrderByNomeAsc()
    RC->>DB: SELECT categoria ORDER BY nome
    S-->>C: lista de CategoriaResponse
    C-->>A: 200 lista de CategoriaResponse
    A-->>P: categorias
    P-->>U: filtro de categoria preenchido
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | sempre, com ou sem login: todas as categorias, em ordem alfabética | RF-09 / CA-4, RS-09 |

Não há fluxo 401, 403, 404 nem 409: a operação é pública, só de leitura e sem parâmetros. O nome
da categoria é exibido como texto pelo React, nunca como HTML (RS-20).

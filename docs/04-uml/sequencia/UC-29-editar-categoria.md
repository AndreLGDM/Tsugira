# UC-29 — Editar categoria

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-09 (CA-5, CA-9), RF-10 (CA-3) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-16, RS-20 |
| Endpoint | `PUT /api/categorias/{id}` |
| Perfil | `ADMIN` |
| Página | `AdminCategoriasPage` |

CRUD 1, atualizar. Só o nome muda, com as mesmas regras da criação; o nome novo não pode ser o de
**outra** categoria. Como a oportunidade aponta para a categoria por chave estrangeira, toda
oportunidade vinculada passa a exibir o nome novo, sem outra gravação. O formulário repete o
aviso de RF-10 / CA-3.

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminCategoriasPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as CategoriaController
    participant S as CategoriaService
    participant RC as CategoriaRepository
    participant DB as MySQL
    U->>P: altera o nome de uma categoria e salva
    P->>A: put("/api/categorias/{id}", dados)
    A->>SEG: PUT /api/categorias/{id}
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: atualizar(id, request)
        alt nome ausente ou fora de 3 a 60 caracteres (RS-16)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: atualizar(id, request)
            S->>RC: findById(id)
            RC->>DB: SELECT categoria WHERE id = ?
            alt categoria inexistente
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else outra categoria já tem este nome
                S->>RC: existsByNomeIgnoreCaseAndIdNot(nome, id)
                RC->>DB: SELECT categoria WHERE nome = ? AND id diferente
                S-->>C: ConflitoException
                C-->>A: 409
            else sucesso
                S->>RC: existsByNomeIgnoreCaseAndIdNot(nome, id)
                RC->>DB: SELECT categoria WHERE nome = ? AND id diferente
                S->>RC: save(categoria)
                RC->>DB: UPDATE categoria SET nome = ?
                S-->>C: CategoriaResponse
                C-->>A: 200 CategoriaResponse
                A-->>P: categoria atualizada
                P-->>U: o nome novo aparece na tabela
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | nome alterado; as oportunidades vinculadas passam a exibir o nome novo | RF-09 / CA-5 |
| 400 `campos.nome` | nome fora de 3 a 60 caracteres | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-09 / CA-9, RS-10 |
| 404 | identificador de categoria que não existe | RF-09 / CA-9 |
| 409 | "Já existe uma categoria com este nome." | RF-09 / CA-2 |

Mudar só maiúsculas e minúsculas do próprio nome é aceito: a conferência exclui a própria
categoria.

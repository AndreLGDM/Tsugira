# UC-28 — Criar categoria

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-09 (CA-1 a CA-3, CA-9), RF-10 (CA-3), RF-06 (CA-3) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-16, RS-20 |
| Endpoint | `POST /api/categorias` |
| Perfil | `ADMIN` |
| Página | `AdminCategoriasPage` |

CRUD 1, criar. O nome tem de 3 a 60 caracteres e é único sem diferenciar maiúsculas de
minúsculas. O formulário mostra o aviso "Não crie categorias de saúde, esporte ou religião: o
edital não permite." (RF-10 / CA-3); a moderação do tema é humana.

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
    U->>P: informa o nome da nova categoria e salva
    P->>A: post("/api/categorias", dados)
    A->>SEG: POST /api/categorias
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: criar(request)
        alt nome ausente ou fora de 3 a 60 caracteres (RS-16)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: criar(request)
            S->>RC: existsByNomeIgnoreCase(nome)
            RC->>DB: SELECT categoria WHERE nome = ?, sem diferenciar maiúsculas
            alt já existe categoria com este nome
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>P: erro 409
                P-->>U: "Já existe uma categoria com este nome."
            else sucesso
                S->>RC: save(categoria)
                RC->>DB: INSERT categoria
                S-->>C: CategoriaResponse
                C-->>A: 201 CategoriaResponse
                A-->>P: categoria criada
                P-->>U: a categoria aparece na tabela
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 201 | categoria criada; passa a aparecer na tabela e no filtro da busca pública | RF-09 / CA-1 |
| 400 `campos.nome` | nome com 2 ou com 61 caracteres; nada é criado | RF-09 / CA-3, RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`; nada é criado | RF-09 / CA-9, RF-06 / CA-3, RS-10 |
| 409 | "Já existe uma categoria com este nome.", sem diferenciar maiúsculas | RF-09 / CA-2 |

O nome é exibido em toda página pública como texto, nunca como HTML (RS-20).

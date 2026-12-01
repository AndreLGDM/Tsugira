# UC-30 — Remover categoria

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-09 (CA-6 a CA-9) |
| Segurança | RS-06, RS-08, RS-09, RS-10 |
| Endpoint | `DELETE /api/categorias/{id}` |
| Perfil | `ADMIN` |
| Página | `AdminCategoriasPage` |

CRUD 1, remover. A categoria só é removida se nenhuma oportunidade apontar para ela. A
conferência conta **toda** oportunidade vinculada, inclusive a que foi removida: a remoção de
oportunidade é só uma marca e a linha continua ligada à categoria
([ADR-014](../../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)). A tela confirma antes
em uma janela; "Cancelar" não chama a API (RF-09 / CA-8).

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminCategoriasPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as CategoriaController
    participant S as CategoriaService
    participant RC as CategoriaRepository
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    U->>P: escolhe remover uma categoria
    P-->>U: janela "Remover a categoria 'nome'?"
    alt escolhe Cancelar
        P-->>U: fecha a janela, sem chamar a API
    else confirma
        P->>A: delete("/api/categorias/{id}")
        A->>SEG: DELETE /api/categorias/{id}
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else perfil diferente de ADMIN (RS-10)
            SEG-->>A: 403
        else autorizado
            SEG->>C: remover(id)
            C->>S: remover(id)
            S->>RC: findById(id)
            RC->>DB: SELECT categoria WHERE id = ?
            alt categoria inexistente
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else há oportunidade vinculada
                S->>ROP: existsByCategoriaId(id)
                ROP->>DB: SELECT oportunidade WHERE categoria_id = ?
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>P: erro 409
                P-->>U: "Esta categoria tem oportunidades vinculadas e não pode ser removida."
            else sucesso
                S->>ROP: existsByCategoriaId(id)
                ROP->>DB: SELECT oportunidade WHERE categoria_id = ?
                S->>RC: delete(categoria)
                RC->>DB: DELETE categoria WHERE id = ?
                S-->>C: concluído
                C-->>A: 204
                A-->>P: removida
                P-->>U: a categoria some da tabela e do filtro
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 204 | categoria sem oportunidades | RF-09 / CA-6 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-09 / CA-9, RS-10 |
| 404 | identificador de categoria que não existe | RF-09 / CA-9 |
| 409 | "Esta categoria tem oportunidades vinculadas e não pode ser removida."; a categoria continua existindo | RF-09 / CA-7 |

# UC-25 — Listar organizações

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-08 (CA-1, CA-6), RF-27 (CA-6) |
| Segurança | RS-06, RS-09, RS-10, RS-16, RS-20, RS-22, RS-26 |
| Endpoint | `GET /api/organizacoes?status=&page=&size=` |
| Perfil | `ADMIN` |
| Página | `AdminOrganizacoesPage` |

O `ADMIN` vê a fila de análise, com filtro opcional de status. A resposta traz só os dados da
organização (nome, descrição, cidade, UF, link, status e data de cadastro), nenhum do
responsável (RS-22). A organização cujo responsável excluiu a conta não tem mais usuário e não
aparece (RF-27 / CA-6,
[ADR-014](../../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)).

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminOrganizacoesPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant DB as MySQL
    U->>P: abre a lista de organizações e escolhe o filtro de status
    P->>A: get("/api/organizacoes", parametros)
    A->>SEG: GET /api/organizacoes
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listar(status, pageable)
        alt status fora da lista (RS-16)
            C-->>A: 400
        else filtro válido
            C->>S: listar(status, pageable)
            alt sem o filtro de status
                S->>RO: findByUsuarioIsNotNull(pageable)
                RO->>DB: SELECT organizacao WHERE usuario_id IS NOT NULL
            else com o filtro de status
                S->>RO: findByStatusAndUsuarioIsNotNull(status, pageable)
                RO->>DB: SELECT organizacao WHERE status = ? AND usuario_id IS NOT NULL
            end
            S-->>C: página de OrganizacaoResponse
            C-->>A: 200 página de OrganizacaoResponse
            A-->>P: página de organizações
            P-->>U: nome, descrição, cidade, UF, link, status e data de cadastro
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | todas as organizações com responsável, ou só as do status pedido | RF-08 / CA-1 |
| 400 | `status` fora de `PENDENTE`, `APROVADA` e `REJEITADA` | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-08 / CA-6, RS-10 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26). Nome, descrição e
link são exibidos como texto; o
link só vira link se começar com `https://` (RS-20, RS-21).

# UC-13 — Consultar o perfil da organização

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-07 (CA-1), RF-08 (CA-4) |
| Segurança | RS-06, RS-09, RS-10, RS-11, RS-13, RS-22 |
| Endpoint | `GET /api/organizacoes/minha` |
| Perfil | `ORGANIZACAO`, em qualquer status |
| Página | `MinhaOrganizacaoPage` |

O responsável vê os dados da organização, o status e, se foi rejeitada, o motivo. A rota não
recebe id: a organização é sempre a do usuário da sessão (RS-11, caso d). Ver o próprio perfil
continua permitido à organização `PENDENTE` ou `REJEITADA` (RS-13).

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as MinhaOrganizacaoPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant DB as MySQL
    U->>P: abre o perfil da organização
    P->>A: get("/api/organizacoes/minha")
    A->>SEG: GET /api/organizacoes/minha
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: buscarMinha(usuarioId)
        C->>S: buscarMinha(usuarioId)
        S->>RO: findByUsuarioId(usuarioId)
        RO->>DB: SELECT organizacao WHERE usuario_id = ?
        S-->>C: OrganizacaoResponse
        C-->>A: 200 OrganizacaoResponse
        A-->>P: organização
        P-->>U: nome, descrição, cidade, UF, link, status e motivo da rejeição
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | sempre que a sessão é de `ORGANIZACAO`: dados, `status` e `motivoRejeicao` | RF-07 / CA-1, RF-08 / CA-4 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RF-06, RS-10 |

Com a organização `APROVADA`, a página mostra o campo do nome bloqueado, com a explicação "O nome
não pode ser alterado depois da aprovação." (RF-07 / CA-6, RS-35). A resposta só tem dados da
organização, nenhum do responsável (RS-22).

# UC-27 — Rejeitar organização

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-08 (CA-3 a CA-8), RF-10 |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-14, RS-15, RS-16, RS-20 |
| Endpoint | `POST /api/organizacoes/{id}/rejeicao` |
| Perfil | `ADMIN` |
| Página | `AdminOrganizacoesPage` |

O `ADMIN` rejeita uma organização em qualquer status, inclusive uma já aprovada, sempre com um
motivo de 10 a 500 caracteres. O efeito é imediato e não exige outra gravação: como o status é
lido do banco em cada operação, as oportunidades da organização saem da busca, o detalhe delas
passa a responder 404 (RS-14) e ela deixa de criar e editar oportunidades e de ler os inscritos
(RS-13). O service grava o motivo na organização, para o responsável ver (UC-13), e acrescenta o
registro ao histórico com decisão, data e hora, id do `ADMIN` e motivo (RS-15).

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminOrganizacoesPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant RD as DecisaoOrganizacaoRepository
    participant DB as MySQL
    U->>P: escolhe Rejeitar, informa o motivo e confirma
    P->>A: post("/api/organizacoes/{id}/rejeicao", dados)
    A->>SEG: POST /api/organizacoes/{id}/rejeicao
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10, RS-15)
        SEG-->>A: 403
    else autorizado
        SEG->>C: rejeitar(id, request, usuarioId)
        alt motivo ausente ou fora de 10 a 500 caracteres (RS-16)
            C-->>A: 400 com campos
            A-->>P: erro 400
            P-->>U: "Informe o motivo da rejeição."
        else DTO válido
            C->>S: rejeitar(id, request, usuarioId)
            S->>RO: findByIdAndUsuarioIsNotNull(id)
            RO->>DB: SELECT organizacao WHERE id = ? AND usuario_id IS NOT NULL
            alt não existe, ou o responsável excluiu a conta
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else sucesso
                S->>RO: save(organizacao)
                RO->>DB: UPDATE organizacao SET status = REJEITADA, motivo_rejeicao = ?
                S->>RD: save(decisaoOrganizacao)
                RD->>DB: INSERT decisao_organizacao com REJEITADA, motivo, data e hora e id do ADMIN
                S-->>C: OrganizacaoResponse
                C-->>A: 200 OrganizacaoResponse
                A-->>P: organização rejeitada
                P-->>U: o status passa a Rejeitada
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | status `REJEITADA`, motivo gravado e um novo registro no histórico | RF-08 / CA-4, CA-8, RS-15 |
| 200 | organização que estava `APROVADA`: as oportunidades dela saem da busca e o detalhe responde 404 | RF-08 / CA-5, RS-14 |
| 400 `campos.motivo` | sem motivo: "Informe o motivo da rejeição."; o status não muda | RF-08 / CA-3, RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`; ou sem o token CSRF | RF-08 / CA-6, RS-10, RS-15, RS-08 |
| 404 | identificador de organização que não existe | RF-08 / CA-7 |

O motivo é texto escrito pelo `ADMIN` e exibido ao responsável como texto, nunca como HTML
(RS-20). As inscrições já feitas nas oportunidades da organização continuam na lista de cada
pessoa, com "Oportunidade indisponível" (RF-20 / CA-3).

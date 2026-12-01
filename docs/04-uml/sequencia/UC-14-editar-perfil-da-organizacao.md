# UC-14 — Editar o perfil da organização

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-07 (CA-2 a CA-6) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-15, RS-16, RS-21, RS-35 |
| Endpoint | `PUT /api/organizacoes/minha` |
| Perfil | `ORGANIZACAO`, em qualquer status |
| Página | `MinhaOrganizacaoPage` |

O responsável corrige os dados da organização. O `OrganizacaoRequest` não tem `status`: se o
corpo o trouxer, é ignorado, e nenhum caminho daqui leva a `APROVADA` (RF-07 / CA-5, RS-12,
RS-15). O tratamento do nome depende do status lido do banco
([RS-35](../../03-seguranca.md#rs-35)): `PENDENTE` ou `REJEITADA` pode mudar o nome; `APROVADA`
que envia um nome diferente do gravado tem a requisição inteira recusada. A organização
`REJEITADA` que salva volta para `PENDENTE`, com o motivo apagado; a `APROVADA` continua aprovada,
sem nova análise (P-7).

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
    U->>P: altera os dados e salva
    P->>A: put("/api/organizacoes/minha", dados)
    A->>SEG: PUT /api/organizacoes/minha
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: atualizarMinha(request, usuarioId)
        alt campos fora das regras ou link que não é https (RS-16, RS-21)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: atualizarMinha(request, usuarioId)
            S->>RO: findByUsuarioId(usuarioId)
            RO->>DB: SELECT organizacao WHERE usuario_id = ?
            alt status APROVADA e nome diferente do gravado (RS-35)
                S-->>C: CampoInvalidoException("nome")
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>U: "O nome não pode ser alterado depois da aprovação."
            else status REJEITADA
                S->>RO: save(organizacao)
                RO->>DB: UPDATE organizacao SET dados, status = PENDENTE, motivo_rejeicao = NULL
                S-->>C: OrganizacaoResponse
                C-->>A: 200 OrganizacaoResponse
                A-->>P: organização
                P-->>U: "Dados enviados para nova análise."
            else status PENDENTE, ou APROVADA com o mesmo nome
                S->>RO: save(organizacao)
                RO->>DB: UPDATE organizacao SET dados, sem mudar o status
                S-->>C: OrganizacaoResponse
                C-->>A: 200 OrganizacaoResponse
                A-->>P: organização
                P-->>U: "Dados atualizados."
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | `APROVADA` com o mesmo nome: os demais campos mudam e o status continua `APROVADA` | RF-07 / CA-2, CA-6, RS-35 |
| 200 | `REJEITADA`: os dados mudam e o status volta para `PENDENTE` | RF-07 / CA-3, RS-15 |
| 200 | `PENDENTE`: os dados mudam, inclusive o nome; `status` no corpo não tem efeito | RF-07 / CA-5, RS-12 |
| 400 `campos` | nome vazio ou outro campo fora das regras; nada muda | RF-07 / CA-4, RS-16 |
| 400 `campos.nome` | `APROVADA` com outro nome: "O nome não pode ser alterado depois da aprovação."; nem o nome nem a descrição mudam | RF-07 / CA-6, RS-35 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN`; ou sem o token CSRF | RS-10, RS-08 |

A página decide entre "Dados enviados para nova análise." e "Dados atualizados." comparando o
status que tinha antes de salvar com o da resposta.

# UC-20 — Alterar o status de uma inscrição

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-24 (CA-1 a CA-8), RF-22 (CA-3) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-13, RS-16, RS-22 |
| Endpoint | `PUT /api/inscricoes/{id}/status` |
| Perfil | `ORGANIZACAO`, dona da oportunidade e com a organização `APROVADA` |
| Página | `InscricoesOportunidadePage` |

CRUD 3, atualizar pela organização. O novo status só pode ser `ACEITA` ou `RECUSADA`: `PENDENTE`
ou qualquer outro valor responde 400. A organização pode trocar uma decisão pela outra para
corrigir um engano. Aceitar exige vaga livre: o service conta as inscrições `ACEITA` da
oportunidade e compara com `vagas`; a contagem não inclui a própria inscrição quando ela já está
aceita. O service confere o dono pela oportunidade da inscrição (RS-11, caso b) e o status da
organização no banco (RS-13).

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as InscricoesOportunidadePage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as InscricaoController
    participant S as InscricaoService
    participant RI as InscricaoRepository
    participant DB as MySQL
    U->>P: escolhe Aceitar ou Recusar em uma inscrição
    P->>A: put("/api/inscricoes/{id}/status", dados)
    A->>SEG: PUT /api/inscricoes/{id}/status
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: alterarStatus(id, request, usuarioId)
        alt status ausente, PENDENTE ou fora da lista (RS-16)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: alterarStatus(id, request, usuarioId)
            S->>RI: findById(id)
            RI->>DB: SELECT inscricao, com a oportunidade e a organização
            alt inscrição inexistente, ou de oportunidade removida
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else a oportunidade é de outra organização (RS-11)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else organização dona não está APROVADA (RS-13)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else vai para ACEITA e não há vaga livre
                S->>RI: countByOportunidadeIdAndStatus(oportunidadeId, StatusInscricao.ACEITA)
                RI->>DB: SELECT COUNT inscricao WHERE oportunidade_id = ? AND status = ACEITA
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>P: erro 409
                P-->>U: "Todas as vagas desta oportunidade já foram preenchidas."
            else sucesso
                opt vai para ACEITA
                    S->>RI: countByOportunidadeIdAndStatus(oportunidadeId, StatusInscricao.ACEITA)
                    RI->>DB: SELECT COUNT inscricao WHERE oportunidade_id = ? AND status = ACEITA
                end
                S->>RI: save(inscricao)
                RI->>DB: UPDATE inscricao SET status = ?
                S-->>C: InscritoResponse
                C-->>A: 200 InscritoResponse
                A-->>P: inscrição atualizada
                P-->>U: o novo status aparece na lista
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | `PENDENTE` para `ACEITA`, com vaga livre | RF-24 / CA-1 |
| 200 | `PENDENTE` para `RECUSADA`; `ACEITA` para `RECUSADA` e o contrário | RF-24 / CA-2, CA-4 |
| 400 `campos.status` | `PENDENTE`, `XYZ` ou ausente; o status não muda | RF-24 / CA-5, RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RS-10 |
| 403 | a inscrição é de oportunidade de outra organização | RF-24 / CA-6, RS-11 |
| 403 | a organização dona está `PENDENTE` ou `REJEITADA`; o status continua `PENDENTE` | RF-24 / CA-7, RS-13 |
| 404 | inscrição de oportunidade removida, ou inexistente; o status continua como estava | RF-24 / CA-8 |
| 409 | "Todas as vagas desta oportunidade já foram preenchidas."; a inscrição continua como estava | RF-24 / CA-3 |

Quando uma pessoa aceita cancela a inscrição (UC-24) ou exclui a conta (UC-08), a linha deixa de
existir e a vaga volta a estar livre nesta contagem (RF-22 / CA-3, RF-27 / CA-3). A contagem é
feita sem trava de concorrência
([ADR-019](../../decisoes/ADR-019-limite-de-vagas-sem-trava.md)): duas aceitações simultâneas da
mesma organização são o risco aceito RR-14. Para a organização, a inscrição de uma oportunidade
removida deixa de existir: por isso o 404, com o status inalterado (RF-24 / CA-8).

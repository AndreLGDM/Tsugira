# UC-19 — Listar as inscrições de uma oportunidade

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-23 (CA-1 a CA-5) |
| Segurança | RS-06, RS-09, RS-10, RS-11, RS-13, RS-20, RS-22, RS-26 |
| Endpoint | `GET /api/inscricoes?oportunidadeId=&page=&size=` |
| Perfil | `ORGANIZACAO`, dona da oportunidade e com a organização `APROVADA` |
| Página | `InscricoesOportunidadePage` |

CRUD 3, listar pela organização. A organização vê de cada pessoa inscrita **só** nome, e-mail,
mensagem, data e status: o `InscritoResponse` não tem data de nascimento nem senha (RS-22,
RNF-04). O service confere que a oportunidade é da organização do usuário da sessão (RS-11,
caso b) e que a organização está `APROVADA` no banco: a rejeitada deixa de ler os inscritos, até
os das oportunidades que publicou antes (RS-13). No 403, a resposta não traz nome nem e-mail de
ninguém.

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as InscricoesOportunidadePage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as InscricaoController
    participant S as InscricaoService
    participant ROP as OportunidadeRepository
    participant RI as InscricaoRepository
    participant DB as MySQL
    U->>P: abre as inscrições de uma oportunidade
    P->>A: get("/api/inscricoes", parametros)
    A->>SEG: GET /api/inscricoes?oportunidadeId=
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listarPorOportunidade(oportunidadeId, usuarioId, pageable)
        alt oportunidadeId ausente ou não numérico (RS-16)
            C-->>A: 400
        else parâmetro válido
            C->>S: listarPorOportunidade(oportunidadeId, usuarioId, pageable)
            S->>ROP: findByIdAndRemovidaFalse(oportunidadeId)
            ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false
            alt não existe ou foi removida
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else é de outra organização (RS-11)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else organização dona não está APROVADA (RS-13)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else sucesso
                S->>RI: findByOportunidadeId(oportunidadeId, pageable)
                RI->>DB: SELECT inscricao WHERE oportunidade_id = ?
                S-->>C: página de InscritoResponse
                C-->>A: 200 página de InscritoResponse
                A-->>P: página de inscrições
                alt lista vazia
                    P-->>U: "Ainda não há inscrições nesta oportunidade."
                else há inscrições
                    P-->>U: nome, e-mail, mensagem, data e status de cada pessoa
                end
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | oportunidade própria de organização aprovada; só nome, e-mail, mensagem, data e status | RF-23 / CA-1, CA-3, RS-22 |
| 400 | `oportunidadeId` ausente ou inválido | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RS-10 |
| 403 | a oportunidade é de outra organização | RF-23 / CA-2, RS-11 |
| 403 | a organização dona está `PENDENTE` ou `REJEITADA` | RF-23 / CA-4, RS-13 |
| 404 | oportunidade removida, pela organização ou pelo `ADMIN`, ou inexistente | RF-23 / CA-5 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26). Na tela, a lista
tem o `Pagination` de 20 por página e a página no endereço
(`/minhas-oportunidades/:id/inscricoes?pagina=2`, regra comum do
[UC-10](UC-10-buscar-oportunidades.md), RNF-10 / CA-12). A mensagem de cada
inscrição é exibida como texto, nunca como HTML (RS-20). Para a organização, a oportunidade
removida deixa de existir: o 404 não traz nome nem e-mail de ninguém (RF-23 / CA-5).

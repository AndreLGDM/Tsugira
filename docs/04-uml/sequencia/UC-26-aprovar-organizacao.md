# UC-26 — Aprovar organização

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-08 (CA-2, CA-6, CA-7, CA-8), RF-10; RNF-10 (CA-15), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-15 |
| Endpoint | `POST /api/organizacoes/{id}/aprovacao` |
| Perfil | `ADMIN` |
| Página | `AdminOrganizacoesPage` |

Só o `ADMIN` leva uma organização a `APROVADA`, a partir de qualquer status (RS-15). A aprovação
não tem corpo. Na mesma transação, o service muda o status, apaga o motivo de uma rejeição
anterior e **acrescenta** um registro a `DecisaoOrganizacao`, com a decisão, a data e a hora do
relógio injetado e o id do `ADMIN` da sessão; nenhum desses valores vem do cliente (RS-12).
Registros anteriores nunca são alterados. A rota é um `POST` porque cada chamada cria um registro
do histórico ([ADR-018](../../decisoes/ADR-018-desenho-das-rotas.md)).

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
    U->>P: escolhe Aprovar em uma organização
    P->>A: post("/api/organizacoes/{id}/aprovacao")
    A->>SEG: POST /api/organizacoes/{id}/aprovacao
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10, RS-15)
        SEG-->>A: 403
    else autorizado
        SEG->>C: aprovar(id, usuarioId)
        C->>S: aprovar(id, usuarioId)
        S->>RO: findByIdAndUsuarioIsNotNull(id)
        RO->>DB: SELECT organizacao WHERE id = ? AND usuario_id IS NOT NULL
        alt não existe, ou o responsável excluiu a conta
            S-->>C: NaoEncontradoException
            C-->>A: 404
        else sucesso
            S->>RO: save(organizacao)
            RO->>DB: UPDATE organizacao SET status = APROVADA, motivo_rejeicao = NULL
            S->>RD: save(decisaoOrganizacao)
            RD->>DB: INSERT decisao_organizacao com APROVADA, data e hora e id do ADMIN
            S-->>C: OrganizacaoResponse
            C-->>A: 200 OrganizacaoResponse
            A-->>P: organização aprovada
            P-->>U: o status passa a Aprovada, e um Toast mostra "Organização aprovada.", sem tirar o foco do lugar (RNF-10 / CA-15)
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | status `APROVADA` e um novo registro no histórico; a organização passa a poder criar oportunidades | RF-08 / CA-2, CA-8, RS-13, RS-15 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`; ou sem o token CSRF | RF-08 / CA-6, RS-10, RS-15, RS-08 |
| 404 | identificador de organização que não existe | RF-08 / CA-7 |

Aprovar uma organização que já está aprovada também responde 200 e acrescenta um registro: toda
decisão fica registrada. O histórico não tem tela nem endpoint.

Na tela (fatia 2, decisão do usuário em 2026-12-03; RNF-10 / CA-15), o resultado aparece num
`Toast`, o aviso passageiro ([contrato](../classes.md#componentes-reutilizáveis)): anunciado por
leitor de tela, sem tirar o foco do lugar, fechado sozinho em 5 segundos ou por "Fechar aviso". O
erro da ação (404, falha de rede ou 5xx) continua no `Alert`, com o foco (RNF-10 / CA-4).

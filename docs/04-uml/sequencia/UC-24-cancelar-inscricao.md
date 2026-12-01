# UC-24 — Cancelar inscrição

| | |
|---|---|
| Ator | Cidadão |
| Requisitos | RF-22 (CA-1 a CA-6), RF-06 (CA-5) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11 |
| Endpoint | `DELETE /api/inscricoes/{id}` |
| Perfil | `CIDADAO`, dono da inscrição |
| Página | `MinhasInscricoesPage` |

CRUD 3, remover. Cancelar **apaga** a inscrição
([ADR-005](../../decisoes/ADR-005-cancelar-inscricao-remove-registro.md)): ela deixa de existir
para a pessoa e para a organização, a vaga aceita é liberada e a pessoa pode se inscrever de
novo. É permitido em qualquer status e mesmo com a oportunidade indisponível. O service confere
que a inscrição é do usuário da sessão (RS-11, caso c). A tela confirma antes em uma janela;
"Voltar" não chama a API (RF-22 / CA-6).

```mermaid
sequenceDiagram
    actor U as Cidadão
    participant P as MinhasInscricoesPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as InscricaoController
    participant S as InscricaoService
    participant RI as InscricaoRepository
    participant DB as MySQL
    U->>P: escolhe cancelar uma inscrição
    P-->>U: janela "Cancelar a inscrição em 'título'?"
    alt escolhe Voltar
        P-->>U: fecha a janela, sem chamar a API
    else confirma
        P->>A: delete("/api/inscricoes/{id}")
        A->>SEG: DELETE /api/inscricoes/{id}
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else perfil ORGANIZACAO ou ADMIN (RS-10)
            SEG-->>A: 403
        else autorizado
            SEG->>C: cancelar(id, usuarioId)
            C->>S: cancelar(id, usuarioId)
            S->>RI: findById(id)
            RI->>DB: SELECT inscricao WHERE id = ?
            alt inscrição inexistente
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else inscrição de outra pessoa (RS-11)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else sucesso
                S->>RI: delete(inscricao)
                RI->>DB: DELETE inscricao WHERE id = ?
                S-->>C: concluído
                C-->>A: 204
                A-->>P: cancelada
                P-->>U: a inscrição some de Minhas inscrições
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 204 | inscrição própria, em qualquer status e com a oportunidade disponível ou não | RF-22 / CA-1 a CA-3 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `ORGANIZACAO` ou `ADMIN` | RS-10 |
| 403 | a inscrição é de outra pessoa; ela continua existindo | RF-22 / CA-4, RF-06 / CA-5, RS-11 |
| 404 | identificador de inscrição que não existe | RF-22 / CA-5 |

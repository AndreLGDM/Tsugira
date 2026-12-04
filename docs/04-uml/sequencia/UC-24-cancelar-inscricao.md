# UC-24 — Cancelar inscrição

| | |
|---|---|
| Ator | Cidadão |
| Requisitos | RF-22 (CA-1 a CA-8), RF-06 (CA-5) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-23 |
| Endpoint | `DELETE /api/inscricoes/{id}` |
| Perfil | `CIDADAO`, dono da inscrição |
| Página | `MinhasInscricoesPage` |

CRUD 3, remover. Cancelar **apaga** a inscrição
([ADR-005](../../decisoes/ADR-005-cancelar-inscricao-remove-registro.md)): ela deixa de existir
para a pessoa e para a organização, a vaga aceita é liberada e a pessoa pode se inscrever de
novo. É permitido em qualquer status e mesmo com a oportunidade indisponível. O service confere
que a inscrição é do usuário da sessão (RS-11, caso c). A tela confirma antes em uma janela;
"Voltar" não chama a API (RF-22 / CA-6).

**Fatia 5 (decisões do usuário em 2026-12-04 sobre
[`cenarios/fatia-5.md`](../../cenarios/fatia-5.md), itens 5, 8 e 12; RF-22 / CA-6 a CA-8).** A
API não muda. Depois do 204, a página pede a lista de novo
([UC-22](UC-22-listar-minhas-inscricoes.md)), na mesma página ou na anterior, se a atual ficou
vazia. O 404 que chega **depois de uma tentativa sem confirmação** (rede ou 20 s sem resposta) é
tratado pela tela como sucesso: o primeiro pedido já tinha apagado a inscrição.

**Dois cancelamentos ao mesmo tempo (rodada 1 do `/gate` da fatia 5; RS-23, RF-22 / CA-5,
CA-8).** Quando dois pedidos de cancelamento da mesma inscrição passam juntos pelo `findById`, o
`DELETE` do segundo não apaga nenhuma linha. O service chama `flush()` logo depois de
`delete(inscricao)`, para a falha aparecer dentro dele, e converte a
`OptimisticLockingFailureException` em `NaoEncontradoException`: 404, "Inscrição não
encontrada.", a mesma resposta da inscrição cancelada antes do pedido, como no
[UC-20](UC-20-alterar-status-da-inscricao.md), e não 409 nem 500. A rota, a assinatura e as
demais respostas não mudam.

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
            else pode apagar
                S->>RI: delete(inscricao)
                S->>RI: flush()
                RI->>DB: DELETE inscricao WHERE id = ?
                alt outro pedido cancelou a inscrição ao mesmo tempo (RS-23)
                    RI-->>S: OptimisticLockingFailureException, nenhuma linha apagada
                    S-->>C: NaoEncontradoException
                    C-->>A: 404
                else apagada
                    S-->>C: concluído
                    C-->>A: 204
                    A-->>P: cancelada
                    P->>A: get("/api/inscricoes/minhas", parametros)
                    A-->>P: página de inscrições, a mesma ou a anterior (UC-22)
                    P-->>U: a inscrição some de Minhas inscrições, com "Inscrição cancelada." onde ela estava
                end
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
| 404 | identificador de inscrição que não existe, inclusive a inscrição já cancelada por um pedido anterior ou por outro pedido ao mesmo tempo (o `DELETE` não apaga linha); a resposta não é 409 nem 500 | RF-22 / CA-5, CA-8; RS-23 |

## Na tela

`MinhasInscricoesPage` (fatia 5). Textos, janela e foco são apresentação; ficam aqui para os
testes de página.

| Regra | Como | Critério |
|---|---|---|
| Janela | título `Cancelar a inscrição em "<título>"?`, o texto "Se você já foi aceita, perde a vaga.", o botão destrutivo "Cancelar inscrição" (`Button` com `variant="danger"`) e "Voltar", que recebe o foco; "Voltar" e `Esc` não chamam a API e devolvem o foco ao botão que abriu a janela | RF-22 / CA-6 |
| Depois do 204 | a lista é pedida de novo, na mesma página; página que ficou vazia leva à anterior; `Toast` "Inscrição cancelada." onde a inscrição estava; o foco vai para a inscrição seguinte ou, se era a última da página, para o título da lista | RF-22 / CA-7, RNF-10 / CA-15 |
| Cancelamento sem confirmação | com `semConfirmacao(erro)` (`status` 0 ou 5xx), a inscrição continua na lista, com a falha de rede de RNF-10 / CA-16; se a nova tentativa responder **404**, a tela trata como sucesso e segue a linha "Depois do 204", sem mensagem de erro. O 404 sem tentativa anterior sem confirmação continua erro | RF-22 / CA-8, CA-5 |

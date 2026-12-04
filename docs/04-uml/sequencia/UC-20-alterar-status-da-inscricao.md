# UC-20 — Alterar o status de uma inscrição

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-24 (CA-1 a CA-10), RF-22 (CA-3), RF-23 (CA-6, CA-7) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-13, RS-16, RS-22, RS-23 |
| Endpoint | `PUT /api/inscricoes/{id}/status` |
| Perfil | `ORGANIZACAO`, dona da oportunidade e com a organização `APROVADA` |
| Página | `InscricoesOportunidadePage` |

CRUD 3, atualizar pela organização. O novo status só pode ser `ACEITA` ou `RECUSADA`: `PENDENTE`
ou qualquer outro valor responde 400. A organização pode trocar uma decisão pela outra para
corrigir um engano. Aceitar exige vaga livre: o service conta as inscrições `ACEITA` da
oportunidade e compara com `vagas`; a contagem não inclui a própria inscrição quando ela já está
aceita. O service confere o dono pela oportunidade da inscrição (RS-11, caso b) e o status da
organização no banco (RS-13).

**Fatia 5 (decisões do usuário em 2026-12-04 sobre
[`cenarios/fatia-5.md`](../../cenarios/fatia-5.md), itens 16, 18 e 29; RF-23 / CA-6, CA-7).** A
inscrição que a pessoa cancelou não existe mais ([ADR-005](../../decisoes/ADR-005-cancelar-inscricao-remove-registro.md)):
aceitar ou recusar responde 404, nunca 500. Isso vale também quando o cancelamento acontece
**entre a leitura e a gravação** desta operação: por isso a gravação passa a ser
`saveAndFlush(inscricao)`, no lugar de `save`, para a falha aparecer dentro do service, que a
converte em `NaoEncontradoException`. Depois do 200, a página pede a lista de novo
([UC-19](UC-19-listar-inscricoes-da-oportunidade.md)), na mesma página: é de lá que vêm o status
novo e o "N de M vagas preenchidas" atualizado. A ordem da lista não muda.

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
    U->>P: escolhe Aceitar, ou confirma Recusar na janela, em uma inscrição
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
            alt inscrição inexistente (inclusive a cancelada), ou de oportunidade removida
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
            else pode gravar
                opt vai para ACEITA
                    S->>RI: countByOportunidadeIdAndStatus(oportunidadeId, StatusInscricao.ACEITA)
                    RI->>DB: SELECT COUNT inscricao WHERE oportunidade_id = ? AND status = ACEITA
                end
                S->>RI: saveAndFlush(inscricao)
                RI->>DB: UPDATE inscricao SET status = ? WHERE id = ?
                alt a inscrição foi cancelada entre a leitura e a gravação (RS-23)
                    RI-->>S: OptimisticLockingFailureException, nenhuma linha alterada
                    S-->>C: NaoEncontradoException
                    C-->>A: 404
                else gravada
                    S-->>C: InscritoResponse
                    C-->>A: 200 InscritoResponse
                    A-->>P: inscrição atualizada
                    P->>A: get("/api/inscricoes", parametros)
                    A-->>P: InscricoesOportunidadeResponse, da mesma página (UC-19)
                    P-->>U: o novo status na linha e "N de M vagas preenchidas" atualizado
                end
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
| 404 | inscrição cancelada pela pessoa, antes do pedido ou entre a leitura e a gravação; nada é gravado e a resposta nunca é 500 | RF-22 / CA-1, RS-23; item 29 dos cenários |
| 409 | "Todas as vagas desta oportunidade já foram preenchidas."; a inscrição continua como estava | RF-24 / CA-3 |

Quando uma pessoa aceita cancela a inscrição (UC-24) ou exclui a conta (UC-08), a linha deixa de
existir e a vaga volta a estar livre nesta contagem (RF-22 / CA-3, RF-27 / CA-3). A contagem é
feita sem trava de concorrência
([ADR-019](../../decisoes/ADR-019-limite-de-vagas-sem-trava.md)): duas aceitações simultâneas da
mesma organização são o risco aceito RR-14, e a corrida entre editar a oportunidade e aceitar uma
inscrição (item 29, parte (a)) fica no mesmo risco. Para a organização, a inscrição de uma
oportunidade removida deixa de existir: por isso o 404, com o status inalterado (RF-24 / CA-8).

**Cancelada no meio da operação.** A `Inscricao` não tem `versao`. Quando a linha é apagada
depois do `findById`, o `UPDATE` do `saveAndFlush` não altera nenhuma linha, e o Hibernate acusa
a falha, que o Spring entrega como `OptimisticLockingFailureException`; o service a converte em
`NaoEncontradoException`, com a mesma mensagem da inscrição inexistente. É o mesmo desenho do
409 de versão do [UC-17](UC-17-editar-oportunidade.md), com outra resposta. Conferido na documentação do
Hibernate (Context7, 2026-12-04): o `UPDATE` sem linha alterada vira `StaleStateException`, o JPA a entrega como
`OptimisticLockException` e o Spring a traduz para `ObjectOptimisticLockingFailureException`, que é uma
`OptimisticLockingFailureException`; o service captura a classe-base, como o diagrama já diz.

## Na tela

`InscricoesOportunidadePage` (fatia 5). Textos, janelas e foco são apresentação; ficam aqui para
os testes de página.

| Regra | Como | Critério |
|---|---|---|
| Aceitar | sem janela: envia direto `{ status: "ACEITA" }` | RF-24 / CA-1, CA-9 |
| Recusar | abre a janela `Recusar a inscrição de "<nome>"?`, com o botão destrutivo "Recusar inscrição" e "Cancelar", que recebe o foco; "Cancelar" e `Esc` não chamam a API; confirmada, envia `{ status: "RECUSADA" }` | RF-24 / CA-9 |
| Botões por pessoa | nomes acessíveis "Aceitar inscrição de <nome>" e "Recusar inscrição de <nome>"; enquanto o pedido de uma linha não termina, só os botões dela ficam bloqueados; depois da resposta, o status novo é anunciado junto da linha (`aria-live="polite"`) e o foco vai para ela | RF-24 / CA-10, RNF-09 / CA-2 |
| 409 e 404 | a mensagem da API aparece junto da linha, que continua com o status que tinha; a lista não é pedida de novo | RF-24 / CA-3, CA-8 |

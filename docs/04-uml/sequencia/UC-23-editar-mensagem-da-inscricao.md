# UC-23 — Editar a mensagem da inscrição

| | |
|---|---|
| Ator | Cidadão |
| Requisitos | RF-21 (CA-1 a CA-7), RF-19 (CA-13), RF-06 (CA-5) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-16, RS-23 |
| Endpoint | `PUT /api/inscricoes/{id}` |
| Perfil | `CIDADAO`, dono da inscrição |
| Página | `MinhasInscricoesPage`, com o componente `InscricaoNaLista`, da pasta dela (o cartão de cada inscrição, com o formulário da mensagem) |

CRUD 3, atualizar pelo cidadão. Só a mensagem muda: o `InscricaoMensagemRequest` não tem outro
campo, então `status` ou dono no corpo não têm efeito (RS-12). O service confere que a inscrição
é do usuário da sessão (RS-11, caso c). A mensagem só pode ser alterada enquanto a inscrição
está `PENDENTE` e a oportunidade continua disponível; oportunidade encerrada pelo prazo ainda é
disponível e não impede a edição.

**Fatia 5 (item 14 de [`cenarios/fatia-5.md`](../../cenarios/fatia-5.md), decisão do usuário em
2026-12-04; RF-19 / CA-13, RS-16).** A nova mensagem segue a mesma regra do
[UC-21](UC-21-inscrever-se.md): o service tira os caracteres invisíveis com
`TextoNormalizado.semInvisiveis` e grava nulo quando ela vem ausente ou fica vazia depois de
normalizada. Salvar a mensagem vazia apaga a mensagem; não é erro.

**Quem chama a API (rodada 1 do `/gate` da fatia 5).** É o **`InscricaoNaLista`**, componente da
pasta da `MinhasInscricoesPage` ([contrato](../classes.md#frontend-páginas-serviços-e-chamadas)):
a página monta um por inscrição da lista ([UC-22](UC-22-listar-minhas-inscricoes.md)), e é ele
que mostra o formulário da mensagem e chama `inscricaoService.atualizarMensagem(id, dados)`, com
`dados` igual a `{ mensagem }`. O `InscricaoResponse` do 200 volta à página por `aoSalvar(nova)`,
e é a página que troca o item da lista.

**Gravação (rodada 1 do `/gate` da fatia 5; RS-23).** Duas corridas, sem endpoint nem método
público novo:

- **Cancelada no meio da edição.** Se outro pedido cancela a inscrição
  ([UC-24](UC-24-cancelar-inscricao.md)) entre a leitura e a gravação, o `UPDATE` não altera
  nenhuma linha. Por isso o service chama `flush()` logo depois de `save(inscricao)`, para a
  falha aparecer dentro dele, e converte a `OptimisticLockingFailureException` em
  `NaoEncontradoException`: 404, "Inscrição não encontrada.", como no
  [UC-20](UC-20-alterar-status-da-inscricao.md), e não 409 nem 500.
- **Mensagem e status ao mesmo tempo.** A `Inscricao` tem `@DynamicUpdate`
  ([`classes.md`](../classes.md#o-que-a-fatia-5-acrescentou)): o `UPDATE` grava só a coluna que
  mudou. A mensagem salva aqui não regrava o `status` lido antes de a organização aceitar ou
  recusar, e o status gravado no UC-20 não regrava a mensagem antiga.

```mermaid
sequenceDiagram
    actor U as Cidadão
    participant P as MinhasInscricoesPage
    participant I as InscricaoNaLista
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as InscricaoController
    participant S as InscricaoService
    participant RI as InscricaoRepository
    participant DB as MySQL
    P->>I: monta um componente por inscrição da lista (UC-22)
    U->>I: altera a mensagem de uma inscrição e salva
    I->>A: put("/api/inscricoes/{id}", dados)
    A->>SEG: PUT /api/inscricoes/{id}
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil ORGANIZACAO ou ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: atualizarMensagem(id, request, usuarioId)
        alt mensagem com mais de 500 caracteres (RS-16)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: atualizarMensagem(id, request, usuarioId)
            S->>RI: findById(id)
            RI->>DB: SELECT inscricao, com a oportunidade e a organização
            alt inscrição inexistente
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else inscrição de outra pessoa (RS-11)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else status ACEITA ou RECUSADA
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>I: erro 409
                I-->>U: "A mensagem só pode ser alterada enquanto a inscrição está pendente."
            else oportunidade indisponível
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>I: erro 409
                I-->>U: "Esta oportunidade não está mais disponível."
            else pode gravar
                Note over S: mensagem = TextoNormalizado.semInvisiveis(mensagem), ou nulo se ausente ou vazia depois de normalizada (RS-16)
                S->>RI: save(inscricao)
                S->>RI: flush()
                RI->>DB: UPDATE inscricao SET mensagem = ? WHERE id = ?
                alt a inscrição foi cancelada entre a leitura e a gravação (RS-23)
                    RI-->>S: OptimisticLockingFailureException, nenhuma linha alterada
                    S-->>C: NaoEncontradoException
                    C-->>A: 404
                else gravada
                    S-->>C: InscricaoResponse
                    C-->>A: 200 InscricaoResponse
                    A-->>I: inscrição atualizada
                    I->>P: aoSalvar(nova), com o InscricaoResponse do 200
                    P-->>U: a nova mensagem aparece na lista, com "Mensagem salva." junto da inscrição
                end
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | inscrição própria, `PENDENTE`, em oportunidade disponível; a organização passa a ver a nova mensagem, gravada sem caracteres invisíveis, ou nula quando só tinha espaços ou invisíveis | RF-21 / CA-1, RF-19 / CA-13, RS-16 |
| 400 `campos.mensagem` | mais de 500 caracteres; a mensagem anterior permanece | RF-21 / CA-3, RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `ORGANIZACAO` ou `ADMIN` | RS-10 |
| 403 | a inscrição é de outra pessoa; nada muda | RF-21 / CA-5, RF-06 / CA-5, RS-11 |
| 404 | identificador de inscrição que não existe; nenhuma inscrição muda | RF-21 / CA-6 |
| 404 | inscrição cancelada por outro pedido entre a leitura e a gravação (o `UPDATE` não altera linha); nada é gravado, e a resposta não é 409 nem 500 | RF-21 / CA-6, RS-23 |
| 409 | "A mensagem só pode ser alterada enquanto a inscrição está pendente." | RF-21 / CA-2 |
| 409 | "Esta oportunidade não está mais disponível." | RF-21 / CA-4 |

O status é conferido antes da disponibilidade: uma inscrição `ACEITA` em oportunidade
indisponível recebe a primeira mensagem. A disponibilidade vem de
`Oportunidade.estaDisponivel()`.

## Na tela

`InscricaoNaLista`, dentro da `MinhasInscricoesPage` (fatia 5; item 13 dos cenários).
Apresentação; fica aqui para os testes de página (`MinhasInscricoesPage.test.jsx`, que exercita o
componente). Nenhuma chamada nova: o componente entrega o `InscricaoResponse` do 200 à página por
`aoSalvar(nova)`, e a página troca o item, sem pedir a lista de novo, porque a ordem não muda.

| Regra | Como | Critério |
|---|---|---|
| Botão de editar | só na inscrição `PENDENTE` com `oportunidadeDisponivel` verdadeiro; `ACEITA`, `RECUSADA` e a de oportunidade indisponível não o mostram. Os dois 409 continuam valendo para quem chama a API sem a tela e para o status que mudou depois da carga | RF-21 / CA-7, CA-2, CA-4 |
| Campo | o mesmo de RF-19 / CA-13: contador "0 de 500 caracteres" e o erro de tamanho sem chamar a API | RF-19 / CA-13, RF-21 / CA-3 |
| Depois do 200 | `Toast` "Mensagem salva." junto da inscrição, e o foco de volta ao botão de editar dela | RF-21 / CA-7, RNF-10 / CA-15 |

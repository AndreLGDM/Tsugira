# UC-23 — Editar a mensagem da inscrição

| | |
|---|---|
| Ator | Cidadão |
| Requisitos | RF-21 (CA-1 a CA-7), RF-19 (CA-13), RF-06 (CA-5) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-16 |
| Endpoint | `PUT /api/inscricoes/{id}` |
| Perfil | `CIDADAO`, dono da inscrição |
| Página | `MinhasInscricoesPage` |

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
    U->>P: altera a mensagem de uma inscrição e salva
    P->>A: put("/api/inscricoes/{id}", dados)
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
                A-->>P: erro 409
                P-->>U: "A mensagem só pode ser alterada enquanto a inscrição está pendente."
            else oportunidade indisponível
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>P: erro 409
                P-->>U: "Esta oportunidade não está mais disponível."
            else sucesso
                Note over S: mensagem = TextoNormalizado.semInvisiveis(mensagem), ou nulo se ausente ou vazia depois de normalizada (RS-16)
                S->>RI: save(inscricao)
                RI->>DB: UPDATE inscricao SET mensagem = ?
                S-->>C: InscricaoResponse
                C-->>A: 200 InscricaoResponse
                A-->>P: inscrição atualizada
                P-->>U: a nova mensagem aparece na lista, com "Mensagem salva." junto da inscrição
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
| 409 | "A mensagem só pode ser alterada enquanto a inscrição está pendente." | RF-21 / CA-2 |
| 409 | "Esta oportunidade não está mais disponível." | RF-21 / CA-4 |

O status é conferido antes da disponibilidade: uma inscrição `ACEITA` em oportunidade
indisponível recebe a primeira mensagem. A disponibilidade vem de
`Oportunidade.estaDisponivel()`.

## Na tela

`MinhasInscricoesPage` (fatia 5; item 13 dos cenários). Apresentação; fica aqui para os testes de
página. Nenhuma chamada nova: a página troca o item pelo `InscricaoResponse` do 200, sem pedir a
lista de novo, porque a ordem não muda.

| Regra | Como | Critério |
|---|---|---|
| Botão de editar | só na inscrição `PENDENTE` com `oportunidadeDisponivel` verdadeiro; `ACEITA`, `RECUSADA` e a de oportunidade indisponível não o mostram. Os dois 409 continuam valendo para quem chama a API sem a tela e para o status que mudou depois da carga | RF-21 / CA-7, CA-2, CA-4 |
| Campo | o mesmo de RF-19 / CA-13: contador "0 de 500 caracteres" e o erro de tamanho sem chamar a API | RF-19 / CA-13, RF-21 / CA-3 |
| Depois do 200 | `Toast` "Mensagem salva." junto da inscrição, e o foco de volta ao botão de editar dela | RF-21 / CA-7, RNF-10 / CA-15 |

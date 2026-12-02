# UC-41 — Decidir denúncia

> **Desejável.** Faz parte do RF-31, construído depois da fatia 6, se houver tempo. Nada deste
> arquivo é implementado antes disso. Substitui o antigo "Descartar denúncia" (decisão do usuário
> em 2026-12-02, RF-31 / CA-9 a CA-11): a denúncia não é mais apagada; o `ADMIN` a decide uma única
> vez, e a decisão fica registrada.

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-31 (CA-9, CA-10, CA-11, CA-12), RF-18 (CA-1: o efeito de retirar do ar), RF-16 (CA-5), RF-06; RNF-09 (regra 6, só para retirar do ar), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-23, RS-44 |
| Endpoint | `PUT /api/denuncias/{id}/situacao` |
| Perfil | `ADMIN` |
| Página | `AdminDenunciasPage`, em `/admin/denuncias` |

Diante de uma denúncia `PENDENTE`, o `ADMIN` escolhe uma de duas decisões, enviadas no corpo
(`DecisaoDenunciaRequest.situacao`):

- **"Arquivar"** (`ARQUIVADA`): não há problema e a oportunidade continua no ar. Não é destrutivo e
  não pede confirmação (RF-31 / CA-9).
- **"Retirar do ar"** (`RETIRADA`): a oportunidade sai do ar. A tela confirma antes, e "Cancelar"
  não chama a API (RF-31 / CA-10, regra 6 do RNF-09). **Não há mecanismo novo**: o
  `DenunciaService` chama o mesmo caminho de remoção do [UC-18](UC-18-remover-oportunidade.md),
  `OportunidadeService.remover(id, usuarioId, instante)`, pelo caminho do `ADMIN` (RF-18 / CA-1):
  `removida` passa a verdadeiro, a oportunidade some da busca e de "Minhas oportunidades", o
  detalhe responde 404 e as inscrições passam a mostrar "Oportunidade indisponível". O próprio
  `remover` passa as **outras** denúncias pendentes da oportunidade para `RETIRADA`, com o mesmo
  `ADMIN` e o mesmo instante (RF-31 / CA-10); é a mesma regra que vale quando o `ADMIN` remove a
  oportunidade direto pelo detalhe.

**Decisão gravada só se a denúncia ainda estiver pendente** (RS-44, PL-10). O `findById` só
distingue a denúncia inexistente (404) e dá o id da oportunidade; a entidade lida não é alterada
nem salva. A decisão é gravada por `DenunciaRepository.decidirSePendente(id, situacao, decisor,
decididoEm)`, uma atualização condicional atômica (`WHERE id = ? AND situacao = PENDENTE`) que
devolve as linhas afetadas. **Zero linhas** é a denúncia já decidida, inclusive por uma decisão
que chegou ao mesmo tempo: 409 com "Esta denúncia já foi analisada.", e nada muda, nem a
oportunidade. A atualização vem **antes** de qualquer outro efeito: só com uma linha afetada a
decisão `RETIRADA` chama o `OportunidadeService.remover`. De duas decisões simultâneas na mesma
denúncia (duas abas do `ADMIN`, ou o pedido repetido), uma grava e a outra recebe 409.

A denúncia decidida guarda a situação, quem decidiu (`decisor`, o `ADMIN` da sessão, nunca um
valor do corpo, RS-12) e quando (`decididoEm`). **Um único instante** (RF-31 / CA-10): o
`DenunciaService` lê o relógio injetado uma única vez (`agora`) e passa esse mesmo valor a
`decidirSePendente` e a `OportunidadeService.remover(oportunidadeId, usuarioId, agora)`, que não lê
o relógio e o usa na remoção e no fechamento das outras pendentes. A denúncia decidida, as outras
pendentes e a retirada da oportunidade têm o mesmo instante. Não há justificativa:
o RF-31 não pede. Tudo acontece em uma transação: se a remoção da oportunidade falhar, a decisão
é desfeita e nenhuma denúncia muda. A resposta é 200 sem corpo; como a decisão pode mudar mais de
uma linha (as outras denúncias da oportunidade), a página pede a lista de novo
([UC-40](UC-40-listar-denuncias.md)).

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminDenunciasPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as DenunciaController
    participant S as DenunciaService
    participant SO as OportunidadeService
    participant RD as DenunciaRepository
    participant ROP as OportunidadeRepository
    participant RU as UsuarioRepository
    participant DB as MySQL
    alt escolhe "Retirar do ar" e, na janela, "Cancelar" (RF-31 / CA-10)
        U->>P: escolhe "Retirar do ar" em uma denúncia pendente
        P-->>U: janela "Retirar esta oportunidade do ar? Ela vai sair da busca e quem se inscreveu vai ver que ela está indisponível."
        U->>P: escolhe "Cancelar"
        P-->>U: fecha a janela, sem chamar a API e sem mudar nada
    else escolhe "Arquivar" (sem confirmação, CA-9), ou "Retirar do ar" e confirma na janela (CA-10)
        U->>P: decide uma denúncia pendente
        P->>A: put("/api/denuncias/{id}/situacao", dados)
        A->>SEG: PUT /api/denuncias/{id}/situacao
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else perfil CIDADAO ou ORGANIZACAO (RS-10)
            SEG-->>A: 403
        else perfil ADMIN
            SEG->>C: decidir(id, request, usuarioId)
            alt situacao ausente ou fora de ARQUIVADA e RETIRADA (RS-16)
                C-->>A: 400 com campos
            else DTO válido
                C->>S: decidir(id, request, usuarioId)
                S->>RD: findById(id)
                RD->>DB: SELECT denuncia WHERE id = ?
                alt denúncia inexistente
                    S-->>C: NaoEncontradoException
                    C-->>A: 404
                else denúncia existe
                    S->>RU: getReferenceById(usuarioId)
                    Note over S: agora = LocalDateTime.now(clock), lido uma única vez e usado em todas as gravações abaixo
                    S->>RD: decidirSePendente(id, situacao, decisor, agora)
                    RD->>DB: UPDATE denuncia SET situacao = ?, decisor_id = ?, decidido_em = ? WHERE id = ? AND situacao = PENDENTE
                    RD-->>S: linhas afetadas
                    alt 0 linhas: já decidida, inclusive por uma decisão simultânea (RF-31 / CA-11, RS-44)
                        S-->>C: ConflitoException("Esta denúncia já foi analisada.")
                        C-->>A: 409
                        A-->>P: erro 409
                        P-->>U: "Esta denúncia já foi analisada."
                    else 1 linha e ARQUIVADA (RF-31 / CA-9)
                        S-->>C: concluído
                        C-->>A: 200
                        A-->>P: decisão registrada
                        P-->>U: "Denúncia arquivada. A oportunidade continua no ar."
                        P->>A: get("/api/denuncias", parametros)
                    else 1 linha e RETIRADA (RF-31 / CA-10, efeito do RF-18 / CA-1)
                        S->>SO: remover(oportunidadeId, usuarioId, agora)
                        SO->>ROP: findByIdAndRemovidaFalse(oportunidadeId)
                        ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false
                        SO->>RU: findById(usuarioId)
                        RU->>DB: SELECT usuario WHERE id = ?
                        SO->>ROP: save(oportunidade)
                        ROP->>DB: UPDATE oportunidade SET removida = true
                        SO->>RD: decidirPendentesDaOportunidade(oportunidadeId, SituacaoDenuncia.RETIRADA, usuario, agora)
                        RD->>DB: UPDATE denuncia SET situacao = RETIRADA, decisor_id = ?, decidido_em = ? WHERE oportunidade_id = ? AND situacao = PENDENTE
                        S-->>C: concluído
                        C-->>A: 200
                        A-->>P: decisão registrada
                        P-->>U: "Oportunidade retirada do ar."
                        P->>A: get("/api/denuncias", parametros)
                    end
                end
            end
        end
    end
```

Depois do 200, a página pede a lista de novo pelo [UC-40](UC-40-listar-denuncias.md): a denúncia
decidida, e na retirada também as outras da mesma oportunidade, vão para depois das pendentes.

| Resposta | Quando | Critério |
|---|---|---|
| 200, sem corpo | `ARQUIVADA`: situação, `ADMIN` e instante gravados na denúncia pela atualização condicional; a oportunidade continua na busca e no detalhe | RF-31 / CA-9, RS-44 |
| 200, sem corpo | `RETIRADA`: a denúncia escolhida é gravada pela atualização condicional; depois, a oportunidade é removida como no RF-18, e as outras denúncias pendentes dela passam a `RETIRADA`, com o mesmo `ADMIN` e o mesmo instante da decidida, na mesma transação; o detalhe passa a responder 404 | RF-31 / CA-10, RF-18 / CA-1, RF-16 / CA-5, RS-44 |
| 400 `campos.situacao` | situação ausente, `PENDENTE` ou fora da lista; `id` que não é número recebe o 400 padrão | RF-31 / CA-11, RS-16 |
| 401 | sem sessão ou sessão inválida | RF-31 / CA-12, RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-31 / CA-12, RS-10 |
| 403 | sem o token CSRF | RS-08 |
| 404 | denúncia inexistente | RF-31 / CA-11 |
| 409 | denúncia já decidida, inclusive a segunda de duas decisões simultâneas (`decidirSePendente` devolveu 0): "Esta denúncia já foi analisada."; nada muda (situação, quem decidiu e data, e a oportunidade continua como estava; `remover` não é chamado) | RF-31 / CA-11, RS-44 |

Na tela (`AdminDenunciasPage`):

| Regra | Como | Critério |
|---|---|---|
| Ações | "Arquivar" e "Retirar do ar" só aparecem nas denúncias `PENDENTE`; denúncia decidida não as mostra | RF-31 / CA-11 |
| Confirmação | só "Retirar do ar" abre a janela (`Modal`), com "Retirar do ar" e "Cancelar"; "Cancelar" não faz requisição | RF-31 / CA-10, RNF-09 (regra 6) |
| Depois do 200 | a mensagem de sucesso (com o foco nela, RNF-10 / CA-4) e a lista pedida de novo, na mesma página | RF-31 / CA-9, CA-10 |

Quando a oportunidade de uma denúncia pendente estiver com `removida` verdadeiro, o
`OportunidadeService.remover` responde 404 e a transação desfaz a decisão já gravada por
`decidirSePendente`: nada muda. Isso não acontece no uso normal, porque toda remoção fecha as
denúncias pendentes (UC-18 e UC-08). A corrida entre duas decisões, que antes era aceita como a
do [ADR-019](../../decisoes/ADR-019-limite-de-vagas-sem-trava.md), não existe mais: a atualização
condicional só deixa uma delas gravar (RS-44, PL-10).

# UC-41 — Decidir denúncia

> **Desejável.** Faz parte do RF-31, construído depois da fatia 6, se houver tempo. Nada deste
> arquivo é implementado antes disso. Substitui o antigo "Descartar denúncia" (decisão do usuário
> em 2026-12-02, RF-31 / CA-9 a CA-11): a denúncia não é mais apagada; o `ADMIN` a decide uma única
> vez, e a decisão fica registrada.

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-31 (CA-9, CA-10, CA-11, CA-12, CA-14), RF-18 (CA-1: o efeito de retirar do ar), RF-16 (CA-5), RF-06; RNF-09 (regra 6, só para retirar do ar), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-23, RS-44, RS-45 |
| Endpoint | `PUT /api/denuncias/{id}/situacao` |
| Perfil | `ADMIN` |
| Página | `AdminDenunciasPage`, em `/admin/denuncias` |

Diante de uma denúncia `PENDENTE`, o `ADMIN` escolhe uma de duas decisões, enviadas no corpo
(`DecisaoDenunciaRequest.situacao`):

- **"Arquivar"** (`ARQUIVADA`): não há problema e nada muda na oportunidade. Não é destrutivo e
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
valor do corpo, RS-12) e quando (`decididoEm`). **Um único instante nas denúncias** (RF-31 /
CA-10; opção (a) do usuário, 2026-12-02): o `DenunciaService` lê o relógio injetado uma única vez
(`agora`) e passa esse mesmo valor a `decidirSePendente` e a
`OportunidadeService.remover(oportunidadeId, usuarioId, agora)`, que não lê o relógio e o usa só
no fechamento das outras pendentes. A denúncia decidida e as outras pendentes da oportunidade têm
o mesmo `decididoEm`. A oportunidade **não guarda data de remoção**: só `removida` passa a
verdadeiro. (Revisto na fatia 4, CO-4: a entidade continua sem esse campo, mas toda remoção
grava um registro em `decisao_oportunidade`, e é o `decididoEm` dele que guarda a data
([RS-50](../../03-seguranca.md#rs-50), [UC-18](UC-18-remover-oportunidade.md)). De onde vem o
motivo desse registro na retirada por denúncia está em aberto, no CO-8, e a sobrecarga
`remover(oportunidadeId, usuarioId, agora)` é revista quando o RF-31 for construído.) Não há justificativa: o RF-31 não pede. Tudo acontece em uma transação: se a remoção
da oportunidade falhar, a decisão é desfeita e nenhuma denúncia muda. A resposta é 200 sem corpo;
como a decisão pode mudar mais de uma linha (as outras denúncias da oportunidade), a página pede a
lista de novo ([UC-40](UC-40-listar-denuncias.md)).

**Oportunidade que já saiu do ar** (RF-31 / CA-14, [RS-45](../../03-seguranca.md#rs-45)). Quando
a organização remove a oportunidade (UC-18) ou exclui a conta (UC-08), as denúncias pendentes
continuam `PENDENTE`, e a lista mostra a observação
([UC-40](UC-40-listar-denuncias.md)). Nessas denúncias a única decisão é arquivar:

- **Arquivar** segue o caminho de sempre e responde 200; a oportunidade continua fora do ar, e a
  tela mostra "Denúncia arquivada. A oportunidade já tinha saído do ar.".
- **Retirar do ar** grava primeiro a decisão, como sempre; em seguida o
  `OportunidadeService.remover` não encontra a oportunidade com `removida` falso e lança
  `NaoEncontradoException`. O `DenunciaService` a troca por
  `ConflitoException("Esta oportunidade já saiu do ar. Arquive a denúncia.")`, e a transação é
  desfeita: a denúncia continua `PENDENTE`, sem decisor nem data. A resposta é **409, nunca 404**.
  A ordem mantém a regra do RS-44: denúncia já decidida responde "Esta denúncia já foi analisada."
  antes de qualquer consulta à oportunidade. Não há método novo: a troca da exceção fica dentro de
  `DenunciaService.decidir`. Conferir na documentação oficial da biblioteca, antes do código, que a exceção lançada pelo
  `remover` (que participa da mesma transação) marca a transação para desfazer e que, relançada
  como `ConflitoException`, chega ao tratador como 409.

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
        U->>P: escolhe "Retirar do ar" em uma denúncia pendente sem observação
        P-->>U: janela "Retirar do ar a oportunidade '<título>'? Ela vai sair da busca e quem se inscreveu vai ver que ela está indisponível.", com "Retirar do ar" e "Cancelar"
        U->>P: escolhe "Cancelar"
        P-->>U: fecha a janela, sem chamar a API e sem mudar nada
    else escolhe "Arquivar" (sem confirmação, CA-9, CA-14), ou "Retirar do ar" e confirma na janela (CA-10)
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
                    Note over S: agora = LocalDateTime.now(clock), lido uma única vez e usado nas gravações de denúncia abaixo
                    S->>RD: decidirSePendente(id, situacao, decisor, agora)
                    RD->>DB: UPDATE denuncia SET situacao = ?, decisor_id = ?, decidido_em = ? WHERE id = ? AND situacao = PENDENTE
                    RD-->>S: linhas afetadas
                    alt 0 linhas: já decidida, inclusive por uma decisão simultânea (RF-31 / CA-11, RS-44)
                        S-->>C: ConflitoException("Esta denúncia já foi analisada.")
                        C-->>A: 409
                        A-->>P: erro 409
                        P->>A: get("/api/denuncias", parametros)
                        alt a nova leitura da lista responde 200 (UC-40)
                            A-->>P: página de denúncias
                            P-->>U: "Esta denúncia já foi analisada. A lista foi atualizada." e a lista com a situação atual
                        else a nova leitura falha (RNF-10 / CA-8)
                            A-->>P: erro
                            P-->>U: "Esta denúncia já foi analisada." (sem a segunda frase) e "Não foi possível carregar. Verifique sua conexão e tente de novo.", com "Tentar de novo"
                        end
                    else 1 linha e ARQUIVADA (RF-31 / CA-9, CA-14)
                        S-->>C: concluído
                        C-->>A: 200
                        A-->>P: decisão registrada
                        P-->>U: "Denúncia arquivada. Nada mudou na oportunidade.", ou, na linha com oportunidadeRemovida, "Denúncia arquivada. A oportunidade já tinha saído do ar."
                        P->>A: get("/api/denuncias", parametros)
                    else 1 linha e RETIRADA (RF-31 / CA-10, CA-14, efeito do RF-18 / CA-1)
                        S->>SO: remover(oportunidadeId, usuarioId, agora)
                        SO->>ROP: findByIdAndRemovidaFalse(oportunidadeId)
                        ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false
                        alt a oportunidade já saiu do ar pela organização (RF-31 / CA-14, RS-45)
                            SO-->>S: NaoEncontradoException
                            S-->>C: ConflitoException("Esta oportunidade já saiu do ar. Arquive a denúncia.")
                            Note over S,DB: a transação é desfeita, inclusive a decisão gravada por decidirSePendente: a denúncia continua PENDENTE
                            C-->>A: 409
                            A-->>P: erro 409
                            P-->>U: "Esta oportunidade já saiu do ar. Arquive a denúncia."
                            P->>A: get("/api/denuncias", parametros)
                        else a oportunidade está no ar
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
    end
```

Depois do 200, a página pede a lista de novo pelo [UC-40](UC-40-listar-denuncias.md): a denúncia
decidida, e na retirada também as outras da mesma oportunidade, vão para depois das pendentes.

| Resposta | Quando | Critério |
|---|---|---|
| 200, sem corpo | `ARQUIVADA`: situação, `ADMIN` e instante gravados na denúncia pela atualização condicional; a oportunidade não muda: continua na busca e no detalhe, ou continua fora do ar se a organização já a tinha removido | RF-31 / CA-9, CA-14, RS-44, RS-45 |
| 200, sem corpo | `RETIRADA`: a denúncia escolhida é gravada pela atualização condicional; depois, a oportunidade é removida como no RF-18, e as outras denúncias pendentes dela passam a `RETIRADA`, com o mesmo `ADMIN` e o mesmo instante da decidida, na mesma transação; o detalhe passa a responder 404 | RF-31 / CA-10, RF-18 / CA-1, RF-16 / CA-5, RS-44 |
| 400 `campos.situacao` | situação ausente, `PENDENTE` ou fora da lista; `id` que não é número recebe o 400 padrão | RF-31 / CA-11, RS-16 |
| 401 | sem sessão ou sessão inválida | RF-31 / CA-12, RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-31 / CA-12, RS-10 |
| 403 | sem o token CSRF | RS-08 |
| 404 | denúncia inexistente | RF-31 / CA-11 |
| 409 | denúncia já decidida, inclusive a segunda de duas decisões simultâneas (`decidirSePendente` devolveu 0): "Esta denúncia já foi analisada."; nada muda (situação, quem decidiu e data, e a oportunidade continua como estava; `remover` não é chamado) | RF-31 / CA-11, RS-44 |
| 409 | `RETIRADA` em denúncia pendente cuja oportunidade a organização já removeu, pela remoção (RF-14) ou pela exclusão da conta (RF-27): "Esta oportunidade já saiu do ar. Arquive a denúncia."; a transação é desfeita e a denúncia continua `PENDENTE`, sem decisor nem data; nunca 404 | RF-31 / CA-14, RS-45 |

Na tela (`AdminDenunciasPage`):

| Regra | Como | Critério |
|---|---|---|
| Ações | "Arquivar" e "Retirar do ar" só aparecem nas denúncias `PENDENTE`; denúncia decidida não as mostra. A pendente com `oportunidadeRemovida` verdadeiro mostra só "Arquivar" | RF-31 / CA-11, CA-14 |
| Confirmação | só "Retirar do ar" abre a janela (`Modal`): "Retirar do ar a oportunidade 'Curso gratuito de informática básica'? Ela vai sair da busca e quem se inscreveu vai ver que ela está indisponível.", com o título vindo de `oportunidadeTitulo`, e os botões "Retirar do ar" e "Cancelar"; "Cancelar" não faz requisição | RF-31 / CA-10, RNF-09 (regra 6) |
| Depois do 200 | a mensagem de sucesso (com o foco nela, RNF-10 / CA-4): "Denúncia arquivada. Nada mudou na oportunidade." (todo arquivamento cuja oportunidade não foi removida, inclusive a de organização `REJEITADA`), "Denúncia arquivada. A oportunidade já tinha saído do ar." (linha com `oportunidadeRemovida`) ou "Oportunidade retirada do ar.", e a lista pedida de novo, na mesma página | RF-31 / CA-9, CA-10, CA-14 |
| Depois do 409 | a lista é pedida de novo. Denúncia já analisada: "Esta denúncia já foi analisada. A lista foi atualizada." só depois do 200 da nova leitura, com a lista na situação atual (o corpo da API continua "Esta denúncia já foi analisada."); se a nova leitura falhar, "Esta denúncia já foi analisada.", sem a segunda frase, e o erro de carregamento do RNF-10 / CA-8 ("Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo"). Oportunidade que já saiu do ar: "Esta oportunidade já saiu do ar. Arquive a denúncia." | RF-31 / CA-11, CA-14, RNF-10 / CA-8 |

A corrida entre duas decisões, que antes era aceita como a do
[ADR-019](../../decisoes/ADR-019-limite-de-vagas-sem-trava.md), não existe mais: a atualização
condicional só deixa uma delas gravar (RS-44, PL-10). A corrida entre a decisão de retirar e a
remoção pela organização também termina em 409: quem chega depois encontra a oportunidade já
removida, e a transação desfaz a decisão.

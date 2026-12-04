# UC-18 — Remover oportunidade

| | |
|---|---|
| Ator | Organização (dona) e Admin |
| Requisitos | RF-14 (CA-1 a CA-7), RF-18 (CA-1 a CA-6), RF-12 (CA-3), RF-10, RF-06 (CA-4); RF-31 (CA-7, CA-10: as denúncias pendentes, desejável) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-13, RS-14, RS-16, RS-20, RS-22, RS-23, RS-30, RS-32, RS-50; RS-45 (desejável) |
| Endpoint | `POST /api/oportunidades/{id}/remocao` (fatia 4; antes, `DELETE /api/oportunidades/{id}`, que deixou de existir) |
| Perfil | `ORGANIZACAO` dona do registro, em qualquer status; `ADMIN` |
| Página | `MinhasOportunidadesPage` (organização) e `OportunidadeDetalhePage` (`ADMIN`) |

CRUD 2, remover. O mesmo endpoint atende a organização que retira a própria oportunidade (RF-14)
e o `ADMIN` que remove a que foge às regras do edital (RF-18). A remoção é **lógica**: `removida`
passa a verdadeiro e as inscrições ficam, para cada pessoa inscrita ver "Oportunidade
indisponível" ([ADR-014](../../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)). É sempre
permitida à dona, mesmo com inscrições e mesmo sem estar aprovada (P-8, RS-13). O service lê o
perfil do usuário da sessão no banco: se não é `ADMIN`, confere o dono (RS-11, caso a).

**Fatia 4 ([RS-50](../../03-seguranca.md#rs-50); item 1 de
[`cenarios/fatia-4.md`](../../cenarios/fatia-4.md), decisão do usuário em 2026-12-03).** A remoção
é pedida por `POST`, com corpo JSON **opcional**, e toda remoção aceita grava um registro em
`decisao_oportunidade`, na mesma transação. O motivo é obrigatório **só para o `ADMIN`**, e quem
confere isso é o service, porque o perfil vem do banco: a dona remove sem corpo, e o motivo que
ela enviar é ignorado. `DELETE /api/oportunidades/{id}` não tem mais método: responde 405.

**Corridas (rodada 1 do `/gate` da fatia 4, achado de segurança; RS-50, RS-23).** A `Oportunidade`
tem `versao` (`@Version`, [`classes.md`](../classes.md#o-que-a-fatia-4-acrescentou)). O service
grava a oportunidade com `saveAndFlush` **antes** de inserir o registro: se outra gravação mudou a
oportunidade entre a leitura e a gravação (outra remoção no mesmo instante, ou uma edição da
dona), o `saveAndFlush` falha pela versão, o service responde 409 e **o registro não é
inserido**. De duas remoções simultâneas, uma responde 204 e deixa o único registro `REMOVIDA`; a
outra responde 409, e a nova tentativa dela, 404. A remoção que perde para uma edição responde 409
com a oportunidade ainda disponível: quem removia tenta de novo, e a remoção vale. O cliente não
envia nem recebe a versão; a rota e a assinatura não mudaram.

```mermaid
sequenceDiagram
    actor U as Organização ou Admin
    participant P as MinhasOportunidadesPage ou OportunidadeDetalhePage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant ROP as OportunidadeRepository
    participant RU as UsuarioRepository
    participant RDO as DecisaoOportunidadeRepository
    participant RD as DenunciaRepository
    participant DB as MySQL
    U->>P: escolhe remover uma oportunidade
    P-->>U: janela única de confirmação (a do ADMIN, com o campo "Motivo")
    alt escolhe Cancelar ou Esc
        P-->>U: fecha a janela, sem chamar a API (RF-14 / CA-4, RF-18 / CA-6)
    else ADMIN com motivo em branco ou fora de 10 a 500 (RS-17)
        P-->>U: mensagem junto ao campo "Motivo", sem chamar a API
    else confirma
        Note over P,A: a dona envia sem corpo, e o ADMIN, com dados = { motivo }
        P->>A: post("/api/oportunidades/{id}/remocao", dados)
        A->>SEG: POST /api/oportunidades/{id}/remocao
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else sem o token CSRF (RS-08)
            SEG-->>A: 403
        else perfil CIDADAO (RS-10)
            SEG-->>A: 403
        else corpo com motivo acima de 500 caracteres, de qualquer perfil (RS-16)
            SEG->>C: remover(id, request, usuarioId)
            C-->>A: 400 com campos.motivo
        else autorizado
            SEG->>C: remover(id, request, usuarioId)
            C->>S: remover(id, request, usuarioId)
            S->>ROP: findByIdAndRemovidaFalse(id)
            ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false
            alt não existe ou já foi removida
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else existe
                S->>RU: findById(usuarioId)
                RU->>DB: SELECT usuario WHERE id = ?
                alt quem pede não é ADMIN nem a organização dona (RS-11)
                    S-->>C: AcessoNegadoException
                    C-->>A: 403
                else ADMIN sem corpo, sem motivo, com motivo em branco ou fora de 10 a 500 (RS-50)
                    S-->>C: CampoInvalidoException("motivo", mensagem)
                    C-->>A: 400 com campos.motivo
                else pode remover
                    Note over S: agora = LocalDateTime.now(clock), lido uma única vez
                    S->>ROP: saveAndFlush(oportunidade)
                    ROP->>DB: UPDATE oportunidade SET removida = true, versao = versao + 1 WHERE id = ? AND versao = ?
                    alt outra gravação mudou a oportunidade entre a leitura e a gravação: outra remoção ou uma edição (RS-50, RS-23)
                        ROP-->>S: OptimisticLockingFailureException, e nada é gravado
                        Note over S,RDO: o registro não é inserido
                        S-->>C: ConflitoException
                        C-->>A: 409
                        A-->>P: erro 409
                        P-->>U: "Os dados da oportunidade mudaram. Confira de novo.", num Alert dentro da janela
                    else oportunidade gravada
                        Note over S,RDO: registro com o id da oportunidade, AcaoOportunidade.REMOVIDA,<br/>o id e o perfil lidos do banco, agora, a cópia do título<br/>e o motivo (só do ADMIN, nulo quando é a dona)
                        S->>RDO: save(registro)
                        RDO->>DB: INSERT decisao_oportunidade
                        alt a gravação do registro falha
                            Note over S,DB: a transação é desfeita: a oportunidade continua disponível
                            C-->>A: 500
                        else gravado
                            opt RF-31 construído (desejável, depois da fatia 6) e quem remove é o ADMIN (RF-31 / CA-10)
                                S->>RD: decidirPendentesDaOportunidade(id, SituacaoDenuncia.RETIRADA, usuario, agora)
                                RD->>DB: UPDATE denuncia SET situacao = RETIRADA, decisor_id = ?, decidido_em = ? WHERE oportunidade_id = ? AND situacao = PENDENTE
                            end
                            Note over S,RD: quem remove é a organização dona: nenhuma escrita em denúncia (RS-45, RF-31 / CA-7)
                            S-->>C: concluído
                            C-->>A: 204
                            A-->>P: removida
                            P-->>U: aviso do resultado (tabela "Na tela")
                        end
                    end
                end
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 204 | a dona remove a própria oportunidade, com ou sem inscrições, sem corpo, com corpo vazio (`{}`) ou com um `motivo`, que é ignorado; o registro fica com `autorPerfil` `ORGANIZACAO` e sem motivo | RF-14 / CA-1, CA-2, CA-6; RS-12, RS-50 |
| 204 | o `ADMIN` remove qualquer oportunidade com motivo de 10 a 500 caracteres; o registro fica com `autorPerfil` `ADMIN` e o motivo como veio | RF-18 / CA-1, CA-3, CA-5; RS-50 |
| 400 | `motivo` com mais de 500 caracteres no corpo, de qualquer perfil (Bean Validation, antes do service): "O motivo deve ter de 10 a 500 caracteres." em `campos.motivo` | RS-16, RS-50 |
| 400 | `ADMIN` sem corpo, com `motivo` ausente, nulo, vazio ou só com espaços: "Informe o motivo." em `campos.motivo`; com menos de 10 caracteres: "O motivo deve ter de 10 a 500 caracteres." | RF-18 / CA-3, RS-50 |
| 400 | corpo que não é JSON válido: formato padrão, sem `campos` | RS-23 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | sem o token CSRF | RS-08 |
| 403 | perfil `CIDADAO` | RF-18 / CA-2, RS-10 |
| 403 | organização que não é a dona; a oportunidade continua disponível | RF-14 / CA-3, RF-18 / CA-2, RF-06 / CA-4, RS-11 |
| 404 | oportunidade já removida ou identificador que não existe, também para o `ADMIN` com motivo válido | RF-14 / CA-5, RF-18 / CA-5 |
| 405 | `DELETE /api/oportunidades/{id}`, com sessão: "Método não permitido para este recurso."; nada muda | RS-50 |
| 409 | a gravação perdeu a corrida para outra gravação da mesma oportunidade (falha de versão): "Os dados da oportunidade mudaram. Confira de novo."; nada é gravado, e **nenhum registro é inserido**. De duas remoções simultâneas, fica um registro `REMOVIDA` só | RS-50, RS-23; RF-14 / CA-6, RF-18 / CA-5 |
| 500 | falha ao gravar o registro: a transação é desfeita e a oportunidade continua disponível | RF-14 / CA-6, RS-50 |

**Ordem das conferências no service:** a oportunidade (404), o dono (403), o motivo do `ADMIN`
(400) e só então as duas gravações, nesta ordem: a oportunidade, com `saveAndFlush` (409 se a
versão mudou), e depois o registro. Nenhuma resposta 400, 403, 404 ou 409 grava registro (RF-14 /
CA-6, RF-18 / CA-5).

**O registro (RS-50).** `OportunidadeService.remover(id, request, usuarioId)` monta um
`DecisaoOportunidade` com a oportunidade lida, `AcaoOportunidade.REMOVIDA`, `autorId` igual ao id
da sessão, `autorPerfil` igual ao perfil **lido do banco**, `decididoEm` do relógio injetado, a
cópia do `titulo` gravado e o `motivo`. Autor, perfil, data e título nunca vêm do corpo (RS-12).
O motivo do `ADMIN` não é aparado nem normalizado: o tamanho vale no valor bruto, como no motivo
da categoria (RF-18 / CA-3). O registro guarda o **número** do autor, sem chave estrangeira para
`usuario`: não impede a exclusão da conta de quem removeu nem é apagado por ela (RS-32). A data
da remoção existe só aqui, em `decididoEm` (CO-4): a `Oportunidade` continua sem campo de data de
remoção, só com `removida`. `request` chega nulo quando o pedido não tem corpo
(`@RequestBody(required = false)`): para a dona é o caso normal; para o `ADMIN`, é o 400 de
"Informe o motivo.".

**Quem lê o registro.** Nesta fatia não há tela nem endpoint do histórico. A única leitura é a
de "Minhas oportunidades" ([UC-16](UC-16-listar-minhas-oportunidades.md)): a organização dona vê
a oportunidade removida pelo `ADMIN` com a data e o motivo, sem a identidade de quem removeu
(RF-12 / CA-3, RS-22). A removida pela própria dona some da lista.

Depois da remoção, a oportunidade some da busca pública (UC-10), o detalhe responde 404 (UC-11),
as inscrições passam a vir com `oportunidadeDisponivel` falso (UC-22), e o título fica livre para
outra oportunidade da mesma organização (UC-15: `chave_ativa` passa a nula,
[`er.md`](../er.md)).

## Na tela

Textos e foco são apresentação (critérios em RF-14 / CA-1, CA-7 e RF-18 / CA-1, CA-3, CA-4, CA-6);
ficam aqui para os testes de página.

| Situação | O que a tela faz | Critério |
|---|---|---|
| a dona escolhe "Remover" no cartão (`MinhasOportunidadesPage`) | `Modal` com o título `Remover a oportunidade "<título>"?`, o texto "A oportunidade sai da busca e da sua lista em Minhas oportunidades. Quem se inscreveu verá 'Oportunidade indisponível'. Não é possível desfazer." (a primeira frase entrou no `/gate` da fatia 4), "Remover oportunidade" (`Button` com `variant="danger"`) e "Cancelar"; sem campo de motivo, e o foco inicial fica em "Cancelar" | RF-14 / CA-1 |
| o `ADMIN` escolhe "Remover oportunidade" no detalhe (`OportunidadeDetalhePage`) | `Modal` com o mesmo título, o texto "A oportunidade sai da busca, e a organização verá o motivo em Minhas oportunidades. Quem se inscreveu verá 'Oportunidade indisponível'. Não é possível desfazer.", o campo obrigatório "Motivo" (`FormField` `textarea`, com a dica "A organização vai ler este motivo. Diga qual regra a oportunidade não cumpre, em linguagem simples. Não escreva dados de outra pessoa, como o nome de quem reclamou." e o contador "0 de 500 caracteres (mínimo 10)"), o texto "Se a organização agiu de má-fé, rejeite-a em Organizações.", "Remover oportunidade" (`variant="danger"`) e "Cancelar"; o foco inicial fica em "Motivo" | RF-18 / CA-1, RS-30 |
| motivo inválido, na tela ou no 400 | a mensagem junto ao campo "Motivo"; a janela continua aberta, com o texto digitado | RF-18 / CA-3, RS-17 |
| 204 para a dona | a lista é recarregada (UC-16), na mesma página ou na anterior, se a atual ficou vazia; `Toast` `Oportunidade "<título>" removida.` no lugar do cartão; o foco vai para o cartão vizinho ou para o título da lista | RF-14 / CA-7 |
| 204 para o `ADMIN` | o conteúdo do detalhe dá lugar ao aviso fixo `Oportunidade "<título>" removida. Ela não aparece mais na busca.`, com o foco, e o link "Voltar para a busca", para a `BuscaPage` (`/oportunidades`), sem filtros; o título principal da tela passa a "Oportunidade removida", e o da aba, a "Oportunidade removida · Tsugira" (`/gate` da fatia 4) | RF-18 / CA-4, RNF-10 / CA-14 |
| 403 ou 404 | a mensagem da API num `Alert` dentro da janela, só com "Fechar"; ao fechar depois do 404, a tela recarrega | RF-14 / CA-3, CA-5 |
| 409 (a oportunidade mudou no mesmo instante) | a mensagem da API, "Os dados da oportunidade mudaram. Confira de novo.", num `Alert` dentro da janela, que continua com "Remover oportunidade" e "Cancelar" e com o motivo digitado: se o que mudou foi uma edição, tentar de novo remove; se foi outra remoção, a nova tentativa cai no 404 da linha acima. É o tratamento que a janela já dá à mensagem de erro que não é de campo, 403 nem 404 | RS-50 |
| falha de rede, 5xx ou 20 s sem resposta | `Alert` dentro da janela: não se sabe se a remoção foi gravada; a pessoa confere na lista antes de tentar de novo | RNF-10 / CA-16 |

Na `OportunidadeDetalhePage`, a ação "Remover oportunidade" só aparece para o `ADMIN` (RF-18 /
CA-2); a organização dona remove pela `MinhasOportunidadesPage`. O título da oportunidade e o
motivo aparecem sempre como texto (RS-20).

## Se o RF-31 for construído (desejável, depois da fatia 6)

A remoção **pelo `ADMIN`** também fecha as denúncias pendentes da oportunidade, na mesma
transação: é uma decisão dele (RF-31 / CA-10, [RS-45](../../03-seguranca.md#rs-45)). O instante
`agora`, que desde a fatia 4 o service já lê uma única vez para o registro, é o mesmo gravado
como `decididoEm` nas denúncias que passam a `RETIRADA`, com o `ADMIN` como `decisor`.
**Removida pela organização dona, nenhuma denúncia muda** (RS-45, RF-31 / CA-7): as pendentes
continuam `PENDENTE`, sem decisor nem data, e a lista do `ADMIN` as mostra com a observação
([UC-40](UC-40-listar-denuncias.md)); só o `ADMIN` as decide, e só arquivando
([UC-41](UC-41-decidir-denuncia.md), RF-31 / CA-14). Antes do RF-31, o bloco `opt` do diagrama
não existe no código.

A retirada pela denúncia (UC-41) usa a sobrecarga `remover(id, usuarioId, instante)`, chamada
pelo `DenunciaService` com o instante que ele leu. **Essa sobrecarga continua no contrato como
estava e não é construída na fatia 4.** Ela também terá de gravar o registro do RS-50, e de onde
vem o motivo desse registro (o comentário da denúncia, um campo novo na decisão ou um texto
fixo) está em aberto no CO-8 de [`03-seguranca.md`](../../03-seguranca.md): a assinatura dela é
revista, com aprovação do usuário, quando o RF-31 for construído.

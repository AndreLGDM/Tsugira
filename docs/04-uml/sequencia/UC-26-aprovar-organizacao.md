# UC-26 — Aprovar organização

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-08 (CA-2, CA-6, CA-7, CA-8, CA-13 a CA-16, CA-19 a CA-25, CA-27 a CA-30 e, na fatia 6, CA-34, CA-36 a CA-39), RF-10; RNF-09 (CA-2) e RNF-10 (CA-4, CA-6, CA-13, CA-15, CA-16), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-15, RS-16, RS-17, RS-20, RS-22, RS-23, RS-30, RS-33, RS-48, RS-52 |
| Endpoint | `POST /api/organizacoes/{id}/aprovacao`; ao abrir a janela, `GET /api/organizacoes/{id}/analise` ([UC-44](UC-44-consultar-analise-da-organizacao.md)); depois do 200, `GET /api/organizacoes` ([UC-25](UC-25-listar-organizacoes.md)) |
| Perfil | `ADMIN` |
| Página | `AdminOrganizacoesPage`, com a janela `JanelaDeAprovacao` |

Só o `ADMIN` leva uma organização a `APROVADA`, e **desde a fatia 6 só a partir de `PENDENTE`**
(RS-15; RF-08 / CA-34, decisão do usuário em 2026-12-04; antes, a partir de qualquer status):
aprovar uma `APROVADA` ou uma `REJEITADA` responde 409 com "Esta organização já foi analisada.",
sem gravar nada, e a `REJEITADA` só volta a `PENDENTE` quando a própria organização corrige os
dados ([UC-14](UC-14-editar-perfil-da-organizacao.md)). Também desde a fatia 6
([ADR-039](../../decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), corte mínimo; RS-52),
`ConferenciaAprovacao` tem o quinto valor, `CNPJ_CONFERIDO`, aceito só para organização com CNPJ
(400 sem ele) e que **não conta para o mínimo de uma conferência**: marcado sozinho, 400 com
"Marque pelo menos um item além do CNPJ." (SG-8 do RS-52). O registro da decisão guarda a **cópia
do CNPJ**; a aprovação com `CNPJ_CONFERIDO` responde 409 quando outra organização com responsável
já tem o selo sobre o mesmo CNPJ (RF-08 / CA-37 e CA-39; SG-9). **Desde a
fatia 2 (decisão do usuário em 2026-12-03), a aprovação tem corpo:** o `AprovacaoRequest`, com
`conferencias` (pelo menos um valor de `ConferenciaAprovacao`), `observacao` (de 10 a 500
caracteres, contados sem os espaços das pontas; o pedido com mais de 1000, contados como
chegaram, é recusado antes) e, desde os cenários da fatia 2, `versao`: o
número da versão da organização que o `ADMIN` viu na consulta de análise
([UC-44](UC-44-consultar-analise-da-organizacao.md)). Se a organização mudou depois dessa consulta
(o responsável editou o perfil, ou outra decisão foi gravada), a `versao` não confere e a API
responde 409, sem gravar nada: a aprovação só vale para os dados que o `ADMIN` viu (RF-08 / CA-23).
Na mesma transação, o service muda o status, apaga o motivo de uma rejeição anterior e
**acrescenta** um registro a `DecisaoOrganizacao`, com a decisão, as conferências, a observação
sem os espaços das pontas, a data e a hora do relógio injetado, o id do `ADMIN` da sessão e a
**cópia** de nome, descrição, cidade, UF e link da organização lida do banco (RF-08 / CA-24).
Autor, data, decisão, status e cópia nunca vêm do cliente: o `AprovacaoRequest` só declara
`conferencias`, `observacao` e `versao`, a `versao` só é comparada, nunca gravada, e o que vier a
mais no corpo é ignorado (RS-12). Registros anteriores nunca são alterados. A rota é um `POST`
porque cada chamada cria um registro do histórico
([ADR-018](../../decisoes/ADR-018-desenho-das-rotas.md)).

A resposta continua o `OrganizacaoResponse`: conferências, observação e autor só saem na leitura
do histórico ([UC-43](UC-43-consultar-historico-de-decisoes.md); RS-22, AU-1), e o e-mail do
responsável, só na consulta de análise (RS-48).

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminOrganizacoesPage
    participant J as JanelaDeAprovacao
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant UsuarioService
    participant RO as OrganizacaoRepository
    participant RD as DecisaoOrganizacaoRepository
    participant DB as MySQL
    U->>P: escolhe Aprovar em uma organização
    P->>J: monta a janela, com organizacao, aoAprovar e aoFechar
    J->>A: get("/api/organizacoes/{id}/analise")
    A-->>J: AnaliseOrganizacaoResponse, com os dados atuais e a versao (UC-44)
    J-->>U: janela "Aprovar a organização 'Coletivo Travessia'", com os dados a conferir, o grupo "O que você conferiu?", o campo "Observação" e os botões "Aprovar" e "Cancelar" (RF-08 / CA-19, CA-20)
    alt escolhe "Cancelar" ou aperta Esc
        J->>P: aoFechar(recarregar), com recarregar falso
        P-->>U: fecha a janela e descarta o que foi preenchido, sem chamar a API, e a organização continua com o status que tinha
    else envia sem caixa marcada, só com "CNPJ conferido", ou com a observação em branco ou fora de 10 a 500 caracteres (RS-17)
        J-->>U: a mensagem junto ao grupo e junto ao campo, com o foco no primeiro deles, sem chamar a API
    else envia com pelo menos uma caixa marcada além da do CNPJ e a observação de 10 a 500 caracteres
        J->>P: aoAprovar(dados)
        P->>A: post("/api/organizacoes/{id}/aprovacao", dados)
        A->>SEG: POST /api/organizacoes/{id}/aprovacao
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
            A-->>P: erro 401
            P-->>U: vai para o login com "Sua sessão terminou por inatividade. Entre de novo para continuar.", sem guardar as caixas nem a observação (RF-08 / CA-30)
        else perfil diferente de ADMIN (RS-10, RS-15)
            SEG-->>A: 403
        else autorizado
            SEG->>C: aprovar(id, request, usuarioId)
            alt requisição sem corpo, ou versao que não é número (RS-15, RS-16)
                C-->>A: 400 no formato padrão, sem campos
            else conferencias ausente, vazia, com valor fora da lista ou com item nulo, observacao ausente, em branco ou com mais de 1000 caracteres, ou versao ausente (RS-16)
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>J: a promessa de aoAprovar rejeita com o erro
                J-->>U: a mensagem junto ao campo indicado, com a janela aberta
            else DTO válido
                C->>S: aprovar(id, request, usuarioId)
                S->>RO: findByIdAndUsuarioIsNotNull(id)
                RO->>DB: SELECT organizacao WHERE id = ? AND usuario_id IS NOT NULL
                alt não existe, ou o responsável excluiu a conta
                    S-->>C: NaoEncontradoException
                    C-->>A: 404
                else existe
                    S->>UsuarioService: aparar(observacao)
                    UsuarioService-->>S: a observação sem os espaços e sem o U+00A0 das pontas
                    alt observação aparada com menos de 10 ou mais de 500 caracteres (RS-16)
                        S-->>C: CampoInvalidoException
                        C-->>A: 400 com campos.observacao
                        A-->>P: erro 400
                        P-->>J: a promessa de aoAprovar rejeita com o erro
                        J-->>U: "A observação deve ter de 10 a 500 caracteres." junto ao campo, com a janela aberta
                    else conferencias só com CNPJ_CONFERIDO (RS-52 / SG-8, RF-08 / CA-37)
                        S-->>C: CampoInvalidoException
                        C-->>A: 400 com campos.conferencias "Marque pelo menos um item além do CNPJ."
                        A-->>P: erro 400
                        P-->>J: a promessa de aoAprovar rejeita com o erro
                        J-->>U: a mensagem junto ao grupo, com a janela aberta
                    else CNPJ_CONFERIDO nas conferencias e organização sem CNPJ (RS-52, RF-08 / CA-37)
                        S-->>C: CampoInvalidoException
                        C-->>A: 400 com campos.conferencias "Esta organização não informou CNPJ."
                        A-->>P: erro 400
                        P-->>J: a promessa de aoAprovar rejeita com o erro
                        J-->>U: a mensagem junto ao grupo, com a janela aberta
                    else status diferente de PENDENTE (RS-15, RF-08 / CA-34)
                        S-->>C: ConflitoException
                        C-->>A: 409 "Esta organização já foi analisada."
                        A-->>P: erro 409
                        P->>A: get("/api/organizacoes", parametros)
                        A-->>P: a lista, com o mesmo filtro e a mesma página (UC-25)
                        P-->>U: fecha a janela e mostra "Esta organização já foi analisada. A lista foi atualizada." junto da organização, com o foco (RF-08 / CA-36)
                    else versao do pedido diferente da versão gravada (RS-15, RF-08 / CA-23)
                        S-->>C: ConflitoException
                        C-->>A: 409 "Os dados da organização mudaram. Confira de novo."
                        A-->>P: erro 409
                        P-->>J: a promessa de aoAprovar rejeita com o erro
                        J-->>U: a mensagem dentro da janela, junto dos botões, com o foco
                        J->>A: get("/api/organizacoes/{id}/analise")
                        A-->>J: AnaliseOrganizacaoResponse, com os dados atuais e a versao nova (UC-44)
                        J-->>U: a janela mostra os dados atuais, com as caixas desmarcadas e a observação preservada
                    else CNPJ_CONFERIDO nas conferencias e outra organização com responsável e com o selo sobre o mesmo CNPJ (RS-52 / SG-9, RF-08 / CA-39)
                        S->>RO: findByCnpjStartingWithAndIdNotOrderByIdAsc(raiz, id)
                        RO->>DB: SELECT organizacao WHERE cnpj LIKE ? AND id diferente de ? ORDER BY id
                        Note over S: fica só com as de CNPJ igual e com responsável (usuario não nulo)
                        S->>RD: buscarUltimasPorOrganizacao(organizacaoIds)
                        RD->>DB: SELECT a última decisao_organizacao de cada uma delas
                        S->>S: confereCnpj(cnpj) da última decisão de cada uma
                        S-->>C: ConflitoException
                        C-->>A: 409 "Este CNPJ já foi conferido para outra organização: Coletivo Travessia. Confira os dados antes de aprovar."
                        A-->>P: erro 409
                        P-->>J: a promessa de aoAprovar rejeita com o erro
                        J-->>U: a mensagem dentro da janela, junto dos botões, com o foco, e as caixas e a observação preservadas
                    else sucesso
                        S->>RO: saveAndFlush(organizacao)
                        RO->>DB: UPDATE organizacao SET status = APROVADA, motivo_rejeicao = NULL, versao = versao + 1 WHERE id = ? AND versao = ?
                        S->>RD: save(decisaoOrganizacao)
                        RD->>DB: INSERT decisao_organizacao com APROVADA, observação, data e hora, id do ADMIN e a cópia de nome, descrição, cidade, UF, link e CNPJ
                        RD->>DB: INSERT decisao_conferencia, uma linha por conferência marcada
                        alt outra gravação mudou a organização entre a leitura e a gravação (RS-15)
                            S-->>C: ConflitoException, no lugar da OptimisticLockingFailureException, e a transação inteira é desfeita
                            C-->>A: 409 "Esta organização já foi analisada."
                        else gravado
                            S-->>C: OrganizacaoResponse
                            C-->>A: 200 OrganizacaoResponse
                            A-->>P: organização aprovada
                            P->>A: get("/api/organizacoes", parametros)
                            A-->>P: a lista, com o mesmo filtro e a mesma página (UC-25)
                            P-->>U: fecha a janela, e um Toast mostra "Organização aprovada." junto da organização, sem receber o foco, que vai para "Ver histórico" (RF-08 / CA-28, RNF-10 / CA-15)
                        end
                    end
                end
            end
        end
    end
```

`dados` é `{ conferencias, observacao, versao }`: a lista com os códigos das caixas marcadas, a
observação sem os espaços das pontas (`trim()`) e a `versao` que veio na consulta de análise que
preencheu a janela. O `save(decisaoOrganizacao)` grava a linha de `decisao_organizacao` e, pela
coleção `conferencias` da entidade, as de `decisao_conferencia`, na mesma transação que muda o
status: ou tudo, ou nada (RS-15). A cópia é montada no service, a partir da entidade lida, nunca
do DTO de entrada.

Portão de qualidade da fatia 2. A janela é o componente
`JanelaDeAprovacao({ organizacao, aoAprovar, aoFechar })`, da pasta da `AdminOrganizacoesPage`
([contrato](../classes.md#frontend-páginas-serviços-e-chamadas)): é ele que faz a consulta de
análise, ao abrir e depois do 409, valida com `validarAprovacao` e mostra as mensagens. O envio
continua da página: `aoAprovar(dados)` chama `organizacaoService.aprovar(id, dados)` e devolve a
promessa do pedido, que rejeita com o erro do `apiClient`, e `aoFechar(recarregar)` fecha a
janela. No service, `UsuarioService.aparar(String texto)`, estático e de pacote, tira os espaços e
o U+00A0 das pontas da observação, em tempo linear: é o mesmo método que apara o nome em
`UsuarioService.criarUsuario` ([`classes.md`](../classes.md#services)). O `observacao` da mensagem
é `request.observacao()`.

Conferir a versão e gravar são uma coisa só. O service compara `request.versao()` com a versão da
entidade lida, e a `Organizacao` tem `@Version`: se outra gravação termina entre a leitura e
a gravação, o `UPDATE` não encontra a linha com a versão lida e o Spring lança a falha de trava
otimista (`OptimisticLockingFailureException`). **Desde a fatia 6**, as duas decisões (aprovar e
rejeitar) gravam com `saveAndFlush`, para a falha aparecer dentro do service, que a troca por
`ConflitoException("Esta organização já foi analisada.")`, como o `OportunidadeService` faz na
remoção desde a fatia 4: de duas decisões simultâneas sobre a mesma `PENDENTE`, uma grava e a
outra recebe esse 409, nunca 500 (RF-08 / CA-34, RS-23). O
`ApiExceptionHandler.tratarConflitoDeVersao` continua valendo para a edição do perfil. Como a
aprovação muda o status, o pedido repetido (clique em dobro, ou nova tentativa depois que o prazo
de 20 s do `apiClient` estourou com o primeiro pedido já gravado) recebe o 409 de "já foi
analisada" e não deixa um segundo registro.

Ordem das conferências do service, depois do 404: o tamanho da observação aparada (400), o
`CNPJ_CONFERIDO` sozinho (400), o `CNPJ_CONFERIDO` sem CNPJ (400), o status (409), a versão (409)
e, por último, o selo de outra organização sobre o mesmo CNPJ (409). O `CNPJ_CONFERIDO` sozinho é
conferido no service, e não por anotação no DTO, para sair com as outras regras de
`CNPJ_CONFERIDO`, depois do 404, sem validador novo. O status vem antes da versão porque a decisão de outro
`ADMIN` também muda a versão, e a mensagem certa para esse caso é a de "já foi analisada"
(RF-08 / CA-36). A conferência do selo lê as outras organizações de mesma raiz de CNPJ (as 8
primeiras posições) por `findByCnpjStartingWithAndIdNotOrderByIdAsc`, a mesma consulta do aviso do
[UC-44](UC-44-consultar-analise-da-organizacao.md), fica só com as de CNPJ igual **e com
responsável** (a de conta excluída não segura o número; SG-9 do RS-52; desde 2026-12-05 a
exclusão da conta apaga o CNPJ, e o filtro só pesa para linhas gravadas antes dessa regra), busca a última
decisão de cada uma por `buscarUltimasPorOrganizacao` e pergunta a
`DecisaoOrganizacao.confereCnpj(String cnpj)`, a regra única do selo
([UC-11](UC-11-ver-detalhe-da-oportunidade.md)). CNPJ igual ao de organização sem selo não impede
nada.

| Resposta | Quando | Critério |
|---|---|---|
| 200 | status `APROVADA` e um novo registro no histórico, com as conferências (valor repetido conta uma vez), a observação sem os espaços das pontas, o `ADMIN` da sessão, a data e a hora do servidor e a cópia de nome, descrição, cidade, UF e link; a organização passa a poder criar oportunidades. O corpo é o `OrganizacaoResponse`, sem conferências, observação, autor nem e-mail do responsável | RF-08 / CA-2, CA-8, CA-14 (limites de 10 e de 500), CA-15 (item repetido), CA-16, CA-24, RS-12, RS-13, RS-15, RS-22 |
| 400 `campos.conferencias` | `conferencias` ausente, `null` ou `[]`: "Marque pelo menos um item conferido." | RF-08 / CA-13, RS-15, RS-16 |
| 400 `campos.conferencias` | valor fora de `SITE_OU_REDE_SOCIAL`, `CONTATO`, `DESCRICAO_COMPATIVEL`, `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO` e, desde a fatia 6, `CNPJ_CONFERIDO`, mesmo junto de um válido (`["CONTATO", "DOCUMENTO_CONFERIDO"]`), ou item nulo (`[null]`): "Escolha uma das opções da lista." | RF-08 / CA-15, RS-15, RS-16 |
| 400 `campos.conferencias` | só `CNPJ_CONFERIDO` marcado (`["CNPJ_CONFERIDO"]`, também repetido): "Marque pelo menos um item além do CNPJ.", pelo service, depois do 404 e do tamanho da observação | RF-08 / CA-37, RS-52 (SG-8), RS-15 |
| 400 `campos.conferencias` | `CNPJ_CONFERIDO` marcado, junto de outro item, para organização sem CNPJ: "Esta organização não informou CNPJ.", pelo service, depois do anterior | RF-08 / CA-37, RS-52 |
| 400 `campos.observacao` | `observacao` ausente, vazia ou só de espaços: "Escreva uma observação sobre a aprovação." | RF-08 / CA-14, RS-15, RS-16 |
| 400 `campos.observacao` | `observacao` com mais de 1000 caracteres, contados como chegaram, com os espaços das pontas: "A observação deve ter de 10 a 500 caracteres.", pelo `@Size(max = 1000)` do `AprovacaoRequest`, sem chamar o service. A tela envia a observação aparada e já validada: só quem chama a API direto recebe esta resposta | RF-08 / CA-14, RS-15, RS-16 |
| 400 `campos.observacao` | sem os espaços das pontas, a observação tem menos de 10 ou mais de 500 caracteres (`"  Conferido  "`, 501 caracteres): "A observação deve ter de 10 a 500 caracteres.", pelo service | RF-08 / CA-14, RS-15, RS-16 |
| 400 `campos.versao` | `versao` ausente ou `null`: "Informe a versão dos dados conferidos." (a tela sempre a envia; a mensagem é para quem chama a API direto) | RF-08 / CA-23, RS-15, RS-16 |
| 400, sem `campos` | requisição sem corpo, como a aprovação era antes, corpo malformado ou `versao` que não é número (`"abc"`) | RF-08 / CA-23, RS-15, RS-16, RS-23 |
| 401 | sem sessão ou sessão inválida | RF-08 / CA-30, RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`; ou sem o token CSRF | RF-08 / CA-6, RS-10, RS-15, RS-08 |
| 404 | identificador de organização que não existe, com conferências, observação e versão válidas | RF-08 / CA-7 |
| 409 | a organização não está `PENDENTE` (já `APROVADA` ou `REJEITADA`), mesmo com dados válidos, ou a gravação perdeu a corrida para outra decisão: "Esta organização já foi analisada." | RF-08 / CA-34, CA-36, RS-15, RS-23 |
| 409 | a `versao` do pedido é diferente da gravada: "Os dados da organização mudaram. Confira de novo." | RF-08 / CA-23, RS-15, RS-23 |
| 409 | `CNPJ_CONFERIDO` marcado e outra organização já tem o selo sobre o mesmo CNPJ: "Este CNPJ já foi conferido para outra organização: Coletivo Travessia. Confira os dados antes de aprovar." (o nome é o da outra organização). Sem `CNPJ_CONFERIDO`, a mesma aprovação responde 200, sem selo | RF-08 / CA-39, RS-52 |

Em todo 400, 401, 403, 404 e 409 a organização continua com o status que tinha e nenhum registro é
acrescentado ao histórico. Os 400 de `conferencias`, o de observação em branco, o de observação
com mais de 1000 caracteres e o de `versao` ausente vêm do Bean Validation do `AprovacaoRequest` e
saem juntos, na mesma resposta, antes de o service ser chamado. O 400 do tamanho da observação, de
10 a 500, vem do service, que apara as pontas com `UsuarioService.aparar` antes de contar (um
`@Size` de 10 a 500 no DTO contaria os espaços), e por isso vem depois do 404. O `@Size(max = 1000)`
do DTO não é essa regra: é o teto do texto que o servidor aceita aparar, conferido antes do corte,
com a mesma mensagem; por ele, a observação com mais de 1000 caracteres responde 400 mesmo para a
organização que não existe, e mesmo que, aparada, coubesse em 500. O 409 vem por último, na ordem
geral do [índice](README.md#como-ler).

Desde a fatia 6, aprovar pela API uma organização que já está aprovada ou rejeitada responde 409
e não acrescenta registro (RF-08 / CA-34; antes, respondia 200). Na tela, só a `PENDENTE` tem o
botão "Aprovar" (RF-08 / CA-27).

Na tela (`AdminOrganizacoesPage` e `JanelaDeAprovacao`, fatia 2; RF-08 / CA-19). A janela é o
componente `JanelaDeAprovacao`, que renderiza o `Modal`; as chamadas são as três do diagrama: a
consulta de análise, feita pela janela, e a aprovação e a lista, feitas pela página:

| Regra | Como | Critério |
|---|---|---|
| Janela | `Modal` com o título "Aprovar a organização 'Coletivo Travessia'" (o nome da organização escolhida, como texto), aberta por "Aprovar"; dentro dela, os dados a conferir e um formulário com o grupo, o campo e os botões "Aprovar" (envio, com `carregando` até a resposta) e "Cancelar" | RF-08 / CA-19, RNF-09 / CA-2, RS-20 |
| Dados a conferir | acima do grupo, o que a consulta de análise devolveu: descrição completa, cidade e UF, link com o nome do servidor em destaque, e-mail do responsável como "não confirmado", aviso de nome repetido e última decisão. As regras de cada um estão na tabela "Na tela" do [UC-44](UC-44-consultar-analise-da-organizacao.md) | RF-08 / CA-20 a CA-22, CA-25, RS-21, RS-48 |
| "O que você conferiu?" | um `fieldset` com essa legenda, marcado como obrigatório como o rótulo do `FormField`, e quatro caixas de seleção, nesta ordem e desmarcadas: "Site ou rede social conferido", "Contato confirmado", "Descrição compatível com as categorias do Tsugira" e "Não se apresenta como órgão público", os textos e a ordem de `CONFERENCIA_APROVACAO`, de `textosDeLista.js`. A mensagem de erro do grupo fica numa região ligada ao `fieldset` por `aria-describedby` | RF-08 / CA-19, RNF-10 / CA-6 |
| CNPJ (fatia 6) | entre os dados a conferir, "CNPJ informado: 11.222.333/0001-81" (o `organizacao.cnpj` da consulta de análise, formatado por `formatarCnpj`, de `cnpj.js`) e, junto dele, o aviso de CNPJ repetido do [UC-44](UC-44-consultar-analise-da-organizacao.md); sem CNPJ, "Esta organização não informou CNPJ.". Só quando há CNPJ, o grupo ganha por último a quinta caixa, "CNPJ conferido na Receita: ativo e com nome compatível" (`CNPJ_CONFERIDO`, texto de `CONFERENCIA_APROVACAO`), desmarcada; ela **não** conta para "pelo menos um item": marcada sozinha, `validarAprovacao` dá "Marque pelo menos um item além do CNPJ." junto ao grupo, sem chamar a API (SG-8) | RF-08 / CA-37, CA-38, RS-52, RS-17 |
| 409 de organização já analisada (fatia 6) | a janela fecha, a página pede a lista de novo, com o mesmo filtro e a mesma página, e mostra "Esta organização já foi analisada. A lista foi atualizada." num `Alert` junto da linha ou do cartão da organização, ou logo abaixo do título da lista quando ela saiu do filtro, com o foco. A página reconhece esse 409 pelo `detail` da resposta; o de versão continua como na linha abaixo | RF-08 / CA-36 |
| 409 de CNPJ já conferido (fatia 6) | a mensagem da API num `Alert` dentro da janela, junto dos botões, com o foco; a janela continua aberta, com as caixas e a observação preservadas, sem refazer a consulta de análise | RF-08 / CA-39 |
| "Observação" | `FormField` com `type="textarea"`, `obrigatorio` e `autocomplete="off"`; a dica "De 10 a 500 caracteres. Fica no histórico da organização." e o contador "0 de 500 caracteres (mínimo 10)", que conta `observacao.trim().length` a cada letra, ligado ao campo por `aria-describedby` e sem `aria-live`; sem `maxLength`: o que passa de 500 vira o erro do campo | RF-08 / CA-19, CA-14 |
| Aviso sobre dados pessoais (aprovado pelo usuário em 2026-12-03, AU-3) | junto do campo "Observação", ligado a ele por `aria-describedby`: "Não escreva dados pessoais do responsável, como nome, e-mail, telefone ou documento: este registro continua guardado mesmo que a organização exclua a conta." O aviso orienta e não impede o envio. A dica, o aviso e o contador ficam na `dica` do `FormField`, que aceita mais de um elemento, sem prop nova | RS-30, RS-15 |
| Validação na tela | a mesma regra do servidor, ao sair do campo e no envio (RNF-10 / CA-13), por `validarAprovacao(conferencias, observacao)`, de `validarDecisao.js`, na pasta da página: "Marque pelo menos um item conferido." ao desmarcar a única caixa e sair do grupo; "Marque pelo menos um item além do CNPJ." com só a caixa do CNPJ marcada (fatia 6, SG-8); "Escreva uma observação sobre a aprovação." e "A observação deve ter de 10 a 500 caracteres." junto ao campo; com a mensagem na tela, cada mudança a recalcula. Enviar sem caixa marcada e com a observação vazia mostra as duas mensagens, leva o foco à primeira caixa do grupo e não chama a API. A `versao` não é campo da tela e não tem validação nela | RF-08 / CA-13, CA-14, CA-19, RS-17, RNF-10 / CA-4, CA-13 |
| 400 da API | a mensagem de `campos.conferencias` junto ao grupo e a de `campos.observacao` junto ao campo, com a janela aberta e o que foi preenchido | RF-08 / CA-19 |
| 409 de versão | "Os dados da organização mudaram. Confira de novo." num `Alert` dentro da janela, junto dos botões, com o foco; a janela continua aberta, refaz a consulta de análise e passa a mostrar os dados atuais e a guardar a `versao` nova; as caixas ficam desmarcadas, porque a conferência anterior foi feita sobre outros dados, e a observação digitada continua no campo. Aprovar de novo envia a `versao` nova | RF-08 / CA-23, RS-15 (CN-4) |
| "Cancelar" e `Esc` | fecham a janela sem requisição e descartam o que foi preenchido, sem a janela "Sair sem salvar?" (como no motivo da rejeição); o foco volta ao botão "Aprovar" da organização, pelo `Modal`; reaberta, a janela vem vazia e refaz a consulta de análise | RF-08 / CA-19 |
| Sucesso | a janela fecha, a página pede a lista de novo, com o mesmo filtro e a mesma página, e "Organização aprovada." aparece num `Toast` renderizado no lugar ([contrato](../classes.md#componentes-reutilizáveis)): logo abaixo da linha ou do cartão da organização, com o foco no botão "Ver histórico" dela; com o filtro "Pendente", em que ela sai da lista, o aviso aparece logo abaixo do título da lista, que recebe o foco. O foco nunca fica no `body` | RF-08 / CA-16, CA-28, RNF-10 / CA-15, CA-4 |
| Erro da ação | falha de rede, 5xx ou falta de resposta em 20 s: "Não foi possível aprovar a organização 'Coletivo Travessia'. Verifique sua conexão e tente de novo." num `Alert` dentro da janela, junto dos botões, com o foco; a janela continua aberta, com as caixas e a observação preservadas, e nada vai para um aviso atrás dela. Com o 404, a mensagem da API no mesmo lugar | RF-08 / CA-29, RNF-10 / CA-4, CA-16 |
| Sessão vencida no envio | com o 401, a ida ao login do trecho comum ([seção 3](README.md)), com "Sua sessão terminou por inatividade. Entre de novo para continuar.", mas **sem rascunho**: a página não chama `guardarRascunho`, porque as conferências seriam declaradas sobre dados que podem ter mudado. Depois de entrar, a tela volta à lista, pelo `state.destino` (com o filtro e a página do endereço), recarregada da API e sem janela aberta | RF-08 / CA-30, RF-06 / CA-7 |
| Bloqueio por organização | enquanto a resposta não chega, os botões daquela organização ficam desabilitados, com `aria-busy="true"`, e nenhuma ação em outra organização desfaz o bloqueio | RNF-09 / CA-2 |

A observação é texto escrito pelo `ADMIN` e exibido só ao `ADMIN`, no histórico, sempre como texto
(RS-20). Não vai para o log nem para URL (RS-33): viaja só no corpo.

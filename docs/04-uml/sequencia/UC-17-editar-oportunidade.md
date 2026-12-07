# UC-17 — Editar oportunidade

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-13 (CA-1 a CA-12; CA-14, o piso do início, na Fase 7), RF-11 (CA-7, CA-8, CA-10 a CA-14, CA-16, CA-18 e CA-19, nas regras que valem na edição), RF-12 (CA-5), RF-10 (CA-2, CA-4), RF-06 (CA-4); RNF-03 (CA-1, a data que o leitor de JSON não lê, no [trecho comum, seção 6](transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)); RF-03 (CA-17, CA-18) e RNF-10 (CA-7, CA-11, CA-13, CA-15, CA-16), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-13, RS-14, RS-16, RS-17, RS-20, RS-21, RS-23, RS-48, RS-50, RS-57 |
| Endpoint | `PUT /api/oportunidades/{id}`. O arquivo estático `/municipios/{UF}.json` não é endpoint da API |
| Perfil | `ORGANIZACAO`, dona do registro e com a organização `APROVADA` |
| Página | `OportunidadeFormPage`, com o `CampoDeCidade` |

**Cidade pela lista do IBGE (2026-12-06; decisões do usuário sobre
[`cenarios/cidade-ibge.md`](../../cenarios/cidade-ibge.md), item 1 e perguntas A e D;
[ADR-045](../../decisoes/ADR-045-lista-de-municipios-do-ibge.md); RS-16, RS-48, RS-57; RF-13 /
CA-8 revisto, CA-11 e CA-12).** Valem as regras da cidade do
[UC-15](UC-15-criar-oportunidade.md) (teto de 200 no DTO, cidade opcional só no `ONLINE`,
`MunicipioService.resolver`), com a ordem do IB-1: **a trava decide antes da regra do campo e da
lista**. A cidade passa a ser a última conferência antes da gravação, depois da contagem das
aceitas, das vagas e da trava; o percurso completo está no
[diagrama 2](#diagrama-2-conferência-da-cidade-na-edição).

- **Com inscrição `ACEITA`, a cidade nunca responde 400.** A trava compara `uf` pelo valor e
  `cidade` assim: oportunidade **com código**, pelo código que `MunicipioService.buscar(uf,
  cidade)` acha (o mesmo código não é alteração: "recife" para a "Recife" gravada. Outro código,
  cidade que não resolve na UF enviada ou cidade vazia são alteração); oportunidade **antiga, sem
  código**, pela chave do texto (`TextoNormalizado.chaveDeComparacao` da enviada e da gravada;
  qualquer outra é alteração, inclusive a que existe na lista: a correção fica travada);
  oportunidade **`ONLINE` sem cidade**, cidade enviada vazia não é alteração, e preenchida é. A
  alteração responde o 409 da trava, com a mesma mensagem. **Sem alteração, `cidade`, `uf` e
  `codigoIbge` não são atribuídos:** ficam como estavam, inclusive o texto antigo e o código nulo,
  e a oportunidade antiga continua sinalizada (decisão A).
- **Sem inscrição `ACEITA`.** Cidade vazia: `ONLINE` grava `cidade` e `codigoIbge` nulos, e
  `PRESENCIAL` ou `HIBRIDA` responde 400 com "Informe a cidade.". **Dado antigo sem mudança**
  (código nulo, `uf` igual e chave igual): `MunicipioService.buscar(uf, cidade)`; achou, corrige
  com o nome e o código da lista (IB-2); não achou, a edição é aceita e a cidade fica como estava,
  sem 400. Nos demais casos, `MunicipioService.resolver(uf, cidade)`: grava nome e código ou
  responde 400 com "Escolha uma cidade da lista.".
- **Resposta e marca.** O `OportunidadeResponse` não ganha `cidadeForaDaLista` (é o formato do
  item da busca pública: RS-56, RF-15 / CA-19). A marca da oportunidade chega à dona por
  "Minhas oportunidades" ([UC-16](UC-16-listar-minhas-oportunidades.md)) e, **na abertura da
  edição**, pelo `InscricoesOportunidadeResponse` do
  [UC-19](UC-19-listar-inscricoes-da-oportunidade.md), a chamada só da dona que esta tela já faz
  para ler `vagasPreenchidas`. O detalhe público, que preenche o formulário, não a traz.

| Resposta (cidade do IBGE) | Quando | Critério |
|---|---|---|
| 200 | sem `ACEITA`: "Recife" (`2611606`) trocada por "Olinda" grava "Olinda" e o código dela; dado antigo "Recif", `PE`, sem código, reenviado como estava, com as vagas mudadas: a cidade continua "Recif", sem código; o mesmo dado antigo com "Recife": grava "Recife" e `2611606`; `ONLINE` com a cidade apagada: `cidade` e `codigoIbge` nulos, com a UF mantida | RF-13 / CA-11, CA-12; RS-16, RS-57 |
| 200 | com `ACEITA`: "recife", "RECIFE" ou " Recife " com `PE` para a "Recife" gravada, e o dado antigo "Recife 2" reenviado como "Recife 2" ou "recife 2": as vagas ou a descrição mudam, e `cidade`, `uf` e `codigoIbge` ficam como estavam | RF-13 / CA-8, CA-11; RS-48 |
| 400 `campos.cidade` | sem `ACEITA`: `PRESENCIAL` ou `HIBRIDA` sem cidade, "Informe a cidade."; "Ceilândia", o dado antigo "Recif" com a UF `SP`, "Olinda 2" ou "Recife 2" numa oportunidade com código, "Escolha uma cidade da lista."; nada muda, nem `editadaEm` | RF-13 / CA-11, CA-12; RS-16, RS-57 |
| 409 | com `ACEITA`: "Olinda" com `PE`, "Recife" com `PB`, "Xyzópolis" com `PE` ou a cidade apagada, numa oportunidade com código; "Recife" para o dado antigo "Recif" (a correção); cidade preenchida numa `ONLINE` sem cidade. A mensagem é a da trava, e nada é gravado | RF-13 / CA-8, CA-11, CA-12; RS-48 |

| Na tela (cidade do IBGE) | Como | Critério |
|---|---|---|
| Estado e cidade | como no [UC-15](UC-15-criar-oportunidade.md): `select` de nomes e `CampoDeCidade`, que pede a lista da UF gravada ao abrir e a cada troca de estado; a cidade abre com o texto gravado, e nada é trocado sozinho (sair sem mexer não pergunta "Sair sem salvar?") | RF-13 / CA-11, RF-11 / CA-18 |
| Validação espelhada | a `OportunidadeFormPage` guarda o `naLista` do `CampoDeCidade` e o passa a `validarOportunidade`, nos valores, **só quando a cidade ou a UF mudaram** em relação ao que foi carregado: a UF pelo valor, e a cidade pela chave (`chaveDeComparacao`, de `src/normalizarTexto.js`, do texto da tela e do carregado). Com a mudança: cidade vazia fora de "Online", "Informe a cidade."; texto fora da lista carregada (`naLista` falso), "Escolha uma cidade da lista."; nos dois, a API não é chamada. Sem mudança (o dado antigo como veio, ou em outra grafia de mesma chave), a página passa `naLista` indefinido e envia: quem decide é o servidor, pelo caminho "dado antigo sem mudança" ou pela trava. Sem a lista (`naLista` indefinido), também envia | RF-13 / CA-11, RF-11 / CA-18; RS-17 |
| Aviso do dado antigo | com `cidadeForaDaLista` verdadeiro na resposta do UC-19: sem `ACEITA`, "Cidade fora da lista do IBGE. Escolha uma cidade da lista." junto do campo, desde a abertura (prop `aviso`); com `ACEITA`, o campo abre desativado, como os outros da trava, e junto do grupo aparece, além da mensagem da trava, "Cidade fora da lista do IBGE.". Se a chamada do UC-19 falha, nenhum aviso aparece, e quem decide é o servidor. É apresentação | RF-13 / CA-11 |

CRUD 2, atualizar. Valem as validações do [UC-15](UC-15-criar-oportunidade.md), mais três: a
oportunidade precisa existir e não estar removida; precisa ser da organização do usuário da
sessão, conferida no service com `Oportunidade.pertenceA` (RS-11, caso a); e as vagas não podem
ficar abaixo do número de inscrições `ACEITA`. A organização que deixou de estar aprovada não
edita, nem o que publicou antes (RS-13). A dona nunca muda: o corpo não tem esse campo (RS-12).
O formulário é preenchido com o detalhe público ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)) e
com as categorias ([UC-09](UC-09-listar-categorias.md)).

Planejamento das lacunas (2026-12-02; fatia 4). A edição recebe `local` e `inicio` com as mesmas
regras do UC-15, **menos uma**: o início no passado só é recusado na publicação. Na edição, o
início continua obrigatório, mas pode ser anterior ao instante do servidor, para a organização
conseguir corrigir outro campo de uma oportunidade que já começou (RF-13, P-15).

**Fatia 4 (decisões do usuário em 2026-12-03 sobre
[`cenarios/fatia-4.md`](../../cenarios/fatia-4.md); RF-13 / CA-7 a CA-10).** Valem na edição a
normalização dos textos, a regra da cidade, o teto de um ano do prazo e do início, o título
repetido (a própria oportunidade não conta) e a categoria removida no meio do envio, como no
[UC-15](UC-15-criar-oportunidade.md), com a gravação por `saveAndFlush`. Toda edição **aceita**
grava `editadaEm` com o relógio do servidor, mesmo com valores iguais aos gravados; `criadaEm`
nunca muda, e edição recusada não grava nada (RS-48). `removida`, `id`, dona, `criadaEm` e
`editadaEm` enviados no corpo são ignorados (RF-13 / CA-9, RS-12).

**Trava com inscrição aceita (RF-13 / CA-8; contrato na fatia 4, construída e comprovada na
fatia 5, com as inscrições).** Com pelo menos uma inscrição `ACEITA`, mudar o local, a cidade, a
UF, o início ou a modalidade responde 409 (a cidade e a UF entraram na rodada 1 do `/gate` da
fatia 5, adiante). Usa a mesma contagem das vagas, sem consulta nova.

**Fatia 5 (item 4 de [`cenarios/fatia-5.md`](../../cenarios/fatia-5.md), decisão do usuário em
2026-12-04).** A organização deixa de descobrir a trava só pelo 409: ao abrir a edição, a tela
chama também `inscricaoService.listarPorOportunidade({ oportunidadeId, size: 1 })`
([UC-19](UC-19-listar-inscricoes-da-oportunidade.md), endpoint 30) e lê `vagasPreenchidas`. A
chamada parte **em paralelo** com a do detalhe, no mesmo `Promise.all` em que vão as categorias
([UC-09](UC-09-listar-categorias.md)), e não depois dela: nenhuma espera a outra, e a tela só
abre o formulário com as respostas (rodada 1 do `/gate` da fatia 5; bloco `par` do diagrama). Com
`vagasPreenchidas` maior que zero, local, cidade, UF, início e modalidade abrem desativados, com a
explicação junto deles. Se essa chamada falha (rede, 5xx, 403 ou 404), os cinco campos ficam
editáveis, sem mensagem de erro, e a garantia é o 409 do `PUT`, que não muda de contrato: é ele
que vale também para quem chama a API sem a tela e para a inscrição aceita entre a abertura da
tela e o envio. O texto do 409 mudou (RF-13 / CA-8).

**Cidade e UF na trava (rodada 1 do `/gate` da fatia 5, item B15; decisão do orquestrador,
confirmada pelo usuário em 2026-12-04).** A trava passa a valer também para `cidade` e `uf`: sem isso, a
organização podia manter o local e trocar a cidade ou a UF, e quem tem inscrição aceita iria a
outro lugar. O 409 ganha o texto com os cinco campos, e na tela "Cidade" e "UF" abrem
desativados junto com "Local", "Início" e "Modalidade". Nenhum método, campo ou endpoint novo: é
a mesma conferência, com dois campos a mais.

**Decisão registrada (2026-12-04, no fechamento do contrato; RS-22, minimização).** O dado "há
inscrição aceita" **não** entra no `OportunidadeDetalheResponse`: o detalhe é público (ADR-016) e
passaria a dizer a qualquer visitante se alguém já foi aceito. A tela o lê do endpoint 30, que só
a organização dona e `APROVADA` acessa; nenhum campo, método ou endpoint novo por causa disso.

**Corrida com a remoção (rodada 1 do `/gate` da fatia 4, achado de segurança;
[RS-50](../../03-seguranca.md#rs-50), RS-14, RS-23).** A `Oportunidade` tem `versao` (`@Version`,
[`classes.md`](../classes.md#o-que-a-fatia-4-acrescentou)), como a `Organizacao`. Se outra gravação
muda a oportunidade entre a leitura e a gravação desta edição (a remoção pelo `ADMIN`, ou outra
edição da própria organização), o `saveAndFlush` falha pela versão, o service converte a falha em
409 e **nada é gravado**: a oportunidade removida continua removida e fora da busca, e `editadaEm`
não muda. Sem a versão, a edição gravava `removida` falso de volta. O cliente não envia nem recebe
a versão, como na edição do perfil ([UC-14](UC-14-editar-perfil-da-organizacao.md)): `versao` não
é campo do `OportunidadeRequest` nem das respostas, e a rota e a assinatura não mudaram.

**Piso do início na edição (Fase 7, 2026-12-06; F7-2 de
[`cenarios/fase-7.md`](../../cenarios/fase-7.md), decisão do usuário que ajusta a P-15; RF-13 /
CA-14, [RS-16](../../03-seguranca.md#rs-16), FV-2 e FV-3).** Na edição, o início continua podendo
estar no passado, mas não antes do **dia** de `criadaEm`, a data de publicação, que o servidor grava
e nunca muda (RS-48). A conferência fica na conferência privada do `OportunidadeService` que já
recebe o relógio (`conferir`), que passa a receber também a oportunidade gravada (nula na
publicação): quando `request.inicio()` é **diferente** de `oportunidade.getInicio()` e
`request.inicio().toLocalDate()` é anterior a `oportunidade.getCriadaEm().toLocalDate()`, lança
`CampoInvalidoException("inicio", "O início não pode ser antes da publicação da oportunidade, em
dd/mm/aaaa. Escolha uma data a partir desse dia.")`, com a data de `criadaEm` no formato da tela
(`DATA_DA_TELA`). Vem no lugar da recusa do início no passado, que só vale na publicação: depois do
prazo e antes do teto de um ano, e por isso antes da categoria, do título repetido, da contagem das
aceitas e da trava do RS-48. O `inicio` igual ao gravado não passa pelo piso (FV-3): a oportunidade
que já tinha início anterior à publicação, de antes desta fase, continua salvando vagas e prazo. A
comparação é por dia, sem a hora (com `criadaEm` em 2026-12-01 às 10:00, 2026-12-01 às 08:00 é
aceito e 2026-11-30 às 23:59 é recusado), e nada é somado nem subtraído do valor recebido. Assim,
`-999999999-01-01T00:00` e `0999-12-31T10:00` respondem 400 em `inicio`, nunca 500 na gravação
(o `DATETIME` do MySQL vai do ano 1000 ao 9999). Nenhum método público, campo ou rota novo.

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as OportunidadeFormPage
    participant CC as CampoDeCidade
    participant A as apiClient
    participant EST as Arquivos estáticos
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant ROP as OportunidadeRepository
    participant RC as CategoriaRepository
    participant RI as InscricaoRepository
    participant DB as MySQL
    U->>P: abre a edição de uma oportunidade própria
    par detalhe da oportunidade (UC-11)
        P->>A: get("/api/oportunidades/{id}")
        A-->>P: OportunidadeDetalheResponse (UC-11)
    and vagas preenchidas e marca da cidade (UC-19)
        P->>A: get("/api/inscricoes", parametros)
        A-->>P: InscricoesOportunidadeResponse, com vagasPreenchidas e cidadeForaDaLista (UC-19)
    end
    Note over P: as duas chamadas partem juntas (Promise.all). Se a das inscrições falha, os cinco campos da trava ficam editáveis, nenhum aviso de cidade aparece e vale o 409 do PUT
    P->>CC: uf gravada, e de novo a cada troca de estado
    CC->>A: get("/municipios/{UF}.json")
    A->>EST: GET /municipios/{UF}.json
    EST-->>A: 200 com a lista de codigo e nome, ou a falha de carregamento, como no UC-02
    A-->>CC: lista de municípios
    opt vagasPreenchidas maior que zero (RF-13 / CA-8)
        P-->>U: local, cidade, UF, início e modalidade desativados, com a explicação da trava junto deles
    end
    opt cidadeForaDaLista verdadeiro (RF-13 / CA-11)
        P-->>U: "Cidade fora da lista do IBGE. Escolha uma cidade da lista." junto do campo ou, com a trava, "Cidade fora da lista do IBGE." junto do grupo
    end
    U->>P: altera os dados e salva
    P->>P: completarLink(link), validarLink(link completado) e validarOportunidade(valores, hoje, modo)
    alt campo recusado na tela (RS-17, RS-21)
        P-->>U: a mensagem junto ao campo, sem chamar a API
    else aceito na tela
    P->>A: put("/api/oportunidades/{id}", dados), com o link completado
    A->>SEG: PUT /api/oportunidades/{id}
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else sem o token CSRF (RS-08)
        SEG-->>A: 403
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: atualizar(id, request, usuarioId)
        alt campo ausente, acima do teto do valor bruto, valor fora de uma lista ou link recusado pelo LinkValidoValidator (RS-16, RS-21)
            C-->>A: 400 com campos (em campos.link, a mensagem do LinkValidoValidator)
        else DTO válido
            C->>S: atualizar(id, request, usuarioId)
            S->>ROP: findByIdAndRemovidaFalse(id)
            ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false
            alt não existe ou foi removida
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else é de outra organização (RS-11)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else organização dona não está APROVADA (RS-13)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else título, descrição ou local fora das regras depois de normalizados (RS-16)
                Note over S: TextoNormalizado.normalizar em título e local,<br/>TextoNormalizado.semInvisiveis na descrição.<br/>A cidade saiu desta conferência e é normalizada na última, antes da gravação (diagrama 2)
                S-->>C: CampoInvalidoException(campo, mensagem)
                C-->>A: 400 com campos
            else prazo anterior a hoje ou posterior a hoje mais um ano (RF-13 / CA-3, RF-11 / CA-12)
                S-->>C: CampoInvalidoException("prazo", mensagem)
                C-->>A: 400 com campos
            else início diferente do gravado e com a data anterior ao dia de criadaEm (Fase 7, RF-13 / CA-14, RS-16, FV-2, FV-3)
                Note over S: igual ao gravado não passa pelo piso, e nada é somado ao valor recebido<br/>-999999999-01-01T00:00 e 0999-12-31T10:00 caem aqui, antes da gravação
                S-->>C: CampoInvalidoException("inicio", "O início não pode ser antes da publicação da oportunidade, em dd/mm/aaaa. Escolha uma data a partir desse dia.")
                C-->>A: 400 com campos.inicio, nada muda
                A-->>P: erro 400
                P-->>U: a mensagem junto do grupo "Início" (RNF-10 / CA-11), com o que foi preenchido mantido
            else início posterior ao fim do dia de hoje mais um ano (RF-11 / CA-12)
                S-->>C: CampoInvalidoException("inicio", mensagem)
                C-->>A: 400 com campos
            else categoria inexistente (RF-11 / CA-14)
                S->>RC: findById(categoriaId)
                RC->>DB: SELECT categoria WHERE id = ?
                S-->>C: CampoInvalidoException("categoriaId", "A categoria escolhida foi removida. Escolha outra.")
                C-->>A: 400 com campos
            else a organização tem outra oportunidade não removida com a mesma chave de título (RF-11 / CA-13)
                Note over S: chave = TextoNormalizado.chaveDeComparacao(título normalizado)
                S->>ROP: findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(organizacaoId, chave)
                ROP->>DB: SELECT oportunidade WHERE organizacao_id = ? AND chave_titulo = ? AND removida = false
                S-->>C: ConflitoException, com o título gravado
                C-->>A: 409
            else sem repetição, ou a encontrada é a própria
                S->>RI: countByOportunidadeIdAndStatus(id, StatusInscricao.ACEITA)
                RI->>DB: SELECT COUNT inscricao WHERE oportunidade_id = ? AND status = ACEITA
                alt vagas abaixo do número de inscrições ACEITA (RF-13 / CA-4)
                    S-->>C: ConflitoException
                    C-->>A: 409
                    A-->>P: erro 409
                    P-->>U: "O número de vagas não pode ser menor que o de inscrições aceitas."
                else há inscrição ACEITA e o local, a cidade, a UF, o início ou a modalidade mudou (RF-13 / CA-8, RS-48)
                    Note over S: cidade e UF comparadas pelo código do IBGE ou, no dado antigo, pela chave (diagrama 2)
                    S-->>C: ConflitoException
                    C-->>A: 409
                    A-->>P: erro 409
                    P-->>U: a mensagem da trava, junto do botão de salvar
                else sem inscrição ACEITA e cidade vazia fora do ONLINE, fora da regra do campo ou fora da lista da UF enviada (RS-16, RS-57, diagrama 2)
                    S-->>C: CampoInvalidoException("cidade", mensagem)
                    C-->>A: 400 com campos
                    A-->>P: erro 400
                    P-->>U: "Informe a cidade." ou "Escolha uma cidade da lista.", junto do campo "Cidade"
                else pode gravar
                    Note over S: cidade, uf e codigoIbge pela conferência da cidade (diagrama 2). Com inscrição ACEITA, os três não são atribuídos
                    Note over S: editadaEm = LocalDateTime.now(clock), criadaEm não muda, chaveTitulo = chave
                    S->>ROP: saveAndFlush(oportunidade)
                    ROP->>DB: UPDATE oportunidade SET dados, editada_em = agora, versao = versao + 1 WHERE id = ? AND versao = ?
                    alt outra gravação mudou a oportunidade entre a leitura e a gravação: a remoção pelo ADMIN ou outra edição (RS-50, RS-23)
                        ROP-->>S: OptimisticLockingFailureException, e nada é gravado
                        S-->>C: ConflitoException
                        C-->>A: 409
                        A-->>P: erro 409
                        P-->>U: "Os dados da oportunidade mudaram. Confira de novo.", junto do botão de salvar
                    else o banco recusa por uk_oportunidade_organizacao_chave_ativa (corrida, RS-23)
                        S-->>C: ConflitoException, com a mensagem genérica
                        C-->>A: 409
                    else o banco recusa por fk_oportunidade_categoria (categoria removida no mesmo instante, RS-23)
                        S-->>C: CampoInvalidoException("categoriaId", "A categoria escolhida foi removida. Escolha outra.")
                        C-->>A: 400 com campos
                    else gravada
                        Note over S: a resposta traz demonstracao, calculado pelo responsável da organização dona (RS-56, como no UC-10). O demonstracao enviado no corpo é ignorado (RS-12)
                        S-->>C: OportunidadeResponse
                        C-->>A: 200 OportunidadeResponse
                        A-->>P: oportunidade atualizada
                        P-->>U: volta a Minhas oportunidades, na mesma página, com "Alterações salvas."
                    end
                end
            end
        end
    end
    end
```

O `else` da conferência na tela abre antes do envio e fecha no `end` final: tudo o que está entre
os dois só acontece com os campos aceitos na tela. Os ramos da API continuam valendo para quem a
chama sem a tela.

### Diagrama 2: conferência da cidade na edição

O que o `OportunidadeService.atualizar` faz com `cidade` e `uf`, depois da contagem das aceitas e
do 409 das vagas e antes de `saveAndFlush(oportunidade)`. `buscar` nunca lança: é ele que serve à
trava e ao dado antigo, os dois caminhos que não respondem 400. Há no máximo uma leitura da lista
por pedido, só da UF enviada, e nenhuma quando a decisão sai da chave ou da cidade vazia (RS-57).

```mermaid
sequenceDiagram
    participant S as OportunidadeService
    participant SM as MunicipioService
    participant RM as MunicipioRepository
    participant DB as MySQL
    Note over S: cidade = TextoNormalizado.normalizar(request.cidade), ou vazia se ausente
    alt há inscrição ACEITA: a trava decide, sem 400 (RS-48, IB-1)
        alt uf enviada diferente da gravada
            Note over S: alteração, ConflitoException com a mensagem da trava
        else oportunidade com codigoIbge e cidade enviada vazia
            Note over S: alteração, ConflitoException
        else oportunidade com codigoIbge e cidade enviada preenchida
            S->>SM: buscar(uf, cidade)
            opt cidade dentro da regra do campo
                SM->>RM: findByUf(uf)
                RM->>DB: SELECT municipio WHERE uf = ?
            end
            alt Optional vazio, ou Municipio com outro código
                SM-->>S: Optional vazio ou outro Municipio
                Note over S: alteração, ConflitoException
            else o mesmo código gravado
                SM-->>S: Optional com o Municipio gravado
                Note over S: sem alteração, e cidade, uf e codigoIbge não são atribuídos
            end
        else oportunidade antiga, com cidade e sem codigoIbge
            Note over S: chave da cidade enviada igual à da gravada, sem alteração e nada da cidade é atribuído. Chave diferente, alteração e ConflitoException, mesmo que a enviada exista na lista
        else oportunidade ONLINE sem cidade gravada
            Note over S: cidade enviada vazia, sem alteração. Preenchida, alteração e ConflitoException
        end
    else sem inscrição ACEITA e cidade vazia (RS-16)
        Note over S: ONLINE grava cidade e codigoIbge nulos. PRESENCIAL ou HIBRIDA, CampoInvalidoException("cidade", "Informe a cidade.")
    else sem inscrição ACEITA, dado antigo sem mudança: codigoIbge nulo, cidade gravada, uf igual e chave igual (RS-16, IB-2)
        S->>SM: buscar(uf, cidade)
        opt cidade dentro da regra do campo
            SM->>RM: findByUf(uf)
            RM->>DB: SELECT municipio WHERE uf = ?
        end
        alt Optional vazio
            SM-->>S: Optional vazio
            Note over S: cidade, uf e codigoIbge ficam como estavam, e o texto do pedido não substitui o gravado
        else achou
            SM-->>S: Optional com o Municipio
            Note over S: cidade = nome do Municipio, codigoIbge = codigo do Municipio
        end
    else sem inscrição ACEITA, qualquer outro caso
        S->>SM: resolver(uf, cidade)
        opt cidade dentro da regra do campo
            SM->>RM: findByUf(uf)
            RM->>DB: SELECT municipio WHERE uf = ?
        end
        alt fora da regra do campo, ou nenhum município da UF enviada com a mesma chave (RS-16, RS-57)
            SM-->>S: CampoInvalidoException("cidade", "Escolha uma cidade da lista.")
        else achou
            SM-->>S: Municipio
            Note over S: cidade = nome do Municipio, uf = a enviada, codigoIbge = codigo do Municipio
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | oportunidade própria atualizada; a busca pública mostra os novos valores; `editadaEm` gravado, `criadaEm` igual; `removida`, `id`, dona e datas do corpo ignorados. A resposta traz `demonstracao`, calculado como no [UC-10](UC-10-buscar-oportunidades.md); o `demonstracao` do corpo é ignorado | RF-13 / CA-1, CA-7, CA-9; RS-12, RS-48, RS-56 |
| 400 `campos` | 0 vagas, prazo no passado ou outro campo inválido, com as respostas e mensagens do [UC-15](UC-15-criar-oportunidade.md) para título, descrição, cidade, local, categoria e teto do valor bruto; nada muda | RF-13 / CA-3, RF-11 / CA-10, CA-11, CA-14; RS-16, RS-23 |
| 400 `campos.link` | as duas mensagens do `LinkValidoValidator`, como no UC-15; nada muda | RF-13 (regra "Link"), RS-21 |
| 400 `campos.prazo` | anterior a hoje: "O prazo deve ser hoje ou uma data futura."; posterior a hoje mais um ano: "O prazo pode ser de até um ano a partir de hoje. Escolha uma data até dd/mm/aaaa." | RF-13 / CA-3, RF-11 / CA-12 |
| 400 `campos.inicio` | sem início: "Informe a data e o horário de início."; posterior ao fim do dia de hoje mais um ano: "O início pode ser em até um ano a partir de hoje. Escolha uma data até dd/mm/aaaa." Início no passado **é aceito** na edição, **desde a Fase 7, até o dia da publicação**: com `criadaEm` em 2026-12-01 às 10:00 e o relógio em 2026-12-10 às 09:00, o início 2026-11-30 às 09:00, `-999999999-01-01T00:00` ou `0999-12-31T10:00`, diferente do gravado, recebe "O início não pode ser antes da publicação da oportunidade, em 01/12/2026. Escolha uma data a partir desse dia.", nunca 500, e nada muda; 2026-12-01 às 08:00 e 2026-12-05 às 14:00 respondem 200; o início igual ao gravado, mesmo anterior à publicação, não é conferido pelo piso. O início que o leitor de JSON não lê (`2026-02-30T10:00`) recebe "Valor inválido." nesta chave, pelo `ApiExceptionHandler` ([trecho comum, seção 6](transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)) | RF-13 / CA-14, RF-11 / CA-8, CA-12; RNF-03 / CA-1; P-15; RS-16, RS-23 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | sem o token CSRF | RS-08 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RS-10 |
| 403 | a oportunidade é de outra organização; nada muda | RF-13 / CA-2, RF-06 / CA-4, RS-11 |
| 403 | a organização foi rejeitada depois de publicar | RF-13 / CA-6, RS-13 |
| 404 | oportunidade removida ou identificador que não existe | RF-13 / CA-5 |
| 409 | outra oportunidade não removida da organização tem a mesma chave de título: `Sua organização já tem a oportunidade "<título gravado>". Mude o título ou edite a que já existe.`; na corrida, a mensagem genérica do UC-15 | RF-11 / CA-13, RS-16, RS-23 |
| 409 | "O número de vagas não pode ser menor que o de inscrições aceitas." | RF-13 / CA-4 |
| 409 (fatia 5) | há inscrição `ACEITA` e o local, a cidade, a UF, o início ou a modalidade mudou: "Esta oportunidade já tem inscrições aceitas: local, cidade, UF, início e modalidade não podem mudar. Se remover a oportunidade para publicar outra, quem já tem inscrição aceita perde a vaga." (texto da rodada 1 do `/gate` da fatia 5, com a cidade, a UF e o final em forma neutra; antes, na fatia 5, "... local, início e modalidade não podem mudar. Se remover a oportunidade para publicar outra, quem já foi aceito perde a vaga."; e, na fatia 4, "... Para mudar local ou data, remova-a e publique outra."); nada muda, e `editadaEm` não é gravado | RF-13 / CA-8, RS-48 |
| 409 | a gravação perdeu a corrida para outra gravação da mesma oportunidade (falha de versão): "Os dados da oportunidade mudaram. Confira de novo."; nada é gravado, nem `editadaEm`; se a outra gravação foi a remoção, a oportunidade **continua removida**, e a nova tentativa responde 404 | RS-50, RS-14, RS-23; RF-13 / CA-5 |

**Ordem das conferências no service:** a oportunidade (404); a dona (403); o status da
organização (403); os textos normalizados (título, descrição e local; a cidade só é normalizada
aqui); o prazo; o início (desde a Fase 7, o piso do dia de `criadaEm`, só com o início diferente do
gravado, e depois o teto); a categoria; o título repetido; a contagem das aceitas, para as vagas e
para a trava; a cidade (diagrama 2; desde a cidade pela lista do IBGE, o 400 dela vem **depois**
dos dois 409, e só sem inscrição aceita); a gravação, em que o banco confere a versão.

**Título na edição.** Editar a própria oportunidade sem mudar a chave do título não é conflito:
quando `findByOrganizacaoIdAndChaveTituloAndRemovidaFalse` devolve a própria oportunidade, a
edição segue. Mudar só as maiúsculas, os acentos ou a pontuação do título é aceito e gravado.

**Trava (fatia 5).** A mudança é conferida entre o valor gravado e o valor enviado **depois da
normalização**: enviar o mesmo local com espaços a mais não é mudança (a cidade, desde a cidade
pela lista do IBGE, é comparada pelo código ou pela chave: diagrama 2). Com
`ONLINE`, o local enviado é descartado antes da comparação. Só conta inscrição `ACEITA`: com
`PENDENTE` ou `RECUSADA`, local, cidade, UF, início e modalidade mudam (200). Descrição, prazo,
link, título, categoria e público não são travados; as vagas seguem RF-13 / CA-4. A cidade e a
UF são travadas desde a rodada 1 do `/gate` da fatia 5; antes, não eram.

A contagem das aceitas é feita sem trava de concorrência
([ADR-019](../../decisoes/ADR-019-limite-de-vagas-sem-trava.md)); a corrida entre reduzir as vagas
e aceitar uma inscrição ao mesmo tempo é o risco aceito RR-14.

## Na tela

`OportunidadeFormPage`, na edição. Vale a tabela "Na tela" do
[UC-15](UC-15-criar-oportunidade.md), com estas diferenças (apresentação; ficam aqui para os
testes de página):

| Regra | Como | Critério |
|---|---|---|
| Início no passado | na edição, a tela não recusa o início que já passou; continua recusando o vazio e o que passa do teto. **Fase 7:** o piso do dia da publicação é conferido só pelo servidor, e o 400 de `campos.inicio` aparece junto do grupo "Início", como os demais erros do campo | RF-13, RF-13 / CA-14, RNF-10 / CA-11, P-15 |
| 409 | a mensagem que começa por "Sua organização já tem" aparece junto ao campo "Título"; as demais (vagas, trava e "Os dados da oportunidade mudaram. Confira de novo."), junto do botão de salvar, com o que foi preenchido mantido | RF-11 / CA-13, RF-13 / CA-4, CA-8; RS-50 |
| Trava com inscrição aceita (fatia 5) | na edição, em paralelo com o detalhe (as duas chamadas e a das categorias partem juntas, num `Promise.all`, sem que uma espere a outra), a página chama `inscricaoService.listarPorOportunidade({ oportunidadeId, size: 1 })` e usa só `vagasPreenchidas` (a inscrição que vem na página não é mostrada nem guardada). Com `vagasPreenchidas` maior que zero, "Local", "Cidade", "UF", "Início" e "Modalidade" abrem desativados, com o texto do 409 da trava junto deles, ligado aos cinco como descrição acessível; com zero, ou se a chamada falhar, ficam ativos, o texto não aparece e nenhum erro é mostrado. Na publicação, a chamada não é feita. O `PUT` leva os cinco com os valores carregados (campo desativado não sai do corpo), e por isso não é mudança. Os demais campos continuam editáveis | RF-13 / CA-8 |
| Envio sem confirmação | o `Alert` fixo é "Não sabemos se as alterações foram salvas. Confira em Minhas oportunidades antes de enviar de novo." | RF-11 / CA-16 |
| Depois do 200 | `navigate` para a página de "Minhas oportunidades" de onde a edição partiu (`state.origem`, posto pelo link "Editar"; sem ele, a página 1), com `state.mensagem` "Alterações salvas." e `state.oportunidadeId`; o `Toast` aparece junto do cartão, que recebe o foco ([UC-16](UC-16-listar-minhas-oportunidades.md)) | RF-13 / CA-10, RNF-10 / CA-15 |
| 404 ao carregar | "Oportunidade não encontrada.", com o link de volta a "Minhas oportunidades" | RF-13 / CA-5 |

# UC-14 — Editar o perfil da organização

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-07 (CA-2 a CA-9), RF-08 (CA-24); RF-03 (CA-11, CA-12, CA-14, CA-17, CA-18) e RNF-10 (CA-4, CA-15, CA-16), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-15, RS-16, RS-17, RS-20, RS-21, RS-23, RS-35, RS-48, RS-52, RS-57 |
| Endpoint | `PUT /api/organizacoes/minha`. O arquivo estático `/municipios/{UF}.json` não é endpoint da API |
| Perfil | `ORGANIZACAO`, em qualquer status |
| Página | `MinhaOrganizacaoPage`, com o `CampoDeCidade` |

**Cidade pela lista do IBGE (2026-12-06; decisões do usuário sobre
[`cenarios/cidade-ibge.md`](../../cenarios/cidade-ibge.md), item 10 e pergunta A;
[ADR-045](../../decisoes/ADR-045-lista-de-municipios-do-ibge.md); RS-16, RS-57; RF-07 / CA-8 e
CA-9).** A edição do perfil confere a cidade pelo mesmo ponto do cadastro
([UC-02](UC-02-cadastrar-organizacao.md)), pelo `PUT` de sempre: não há operação só para corrigir
a cidade, e a correção passa pela `versao`, pelo `editadoEm` e pela volta de `REJEITADA` a
`PENDENTE`, como qualquer edição. A conferência vem **depois do nome** (inclusive do 400 do RS-35)
e antes da gravação, e está no [diagrama 2](#diagrama-2-conferência-da-cidade). Dois caminhos:

- **Dado antigo sem mudança** (organização com `codigoIbge` nulo, `uf` enviada igual à gravada e
  chave da `cidade` enviada igual à chave da gravada, por `TextoNormalizado.chaveDeComparacao`): o
  service chama `MunicipioService.buscar(uf, cidade)`, que **não lança**. Achou o município: grava
  o nome e o código da lista (a correção do IB-2). Não achou: a edição é aceita, e `cidade`, `uf`
  e `codigoIbge` ficam **como estavam**; o texto do pedido não substitui o gravado, e a
  organização continua sinalizada. Este caminho nunca responde 400.
- **Qualquer outro caso** (organização que já tem código, ou cidade ou UF diferente da gravada):
  `MunicipioService.resolver(uf, cidade)`, que grava nome e código da lista ou responde 400 em
  `campos.cidade`.

A resposta, o `OrganizacaoResponse`, traz `cidadeForaDaLista`, calculada no servidor
(`Organizacao.cidadeForaDaLista()`: cidade preenchida e `codigoIbge` nulo); o código não sai em
resposta, e `codigoIbge` ou `cidadeForaDaLista` no corpo são ignorados (RS-12).

| Resposta (cidade do IBGE) | Quando | Critério |
|---|---|---|
| 200 | "Recife" (`2611606`) trocada por "Olinda": grava "Olinda" e `2609600`; o status não muda e `editadoEm` muda. Com "recife" enviado para a organização que já tem Recife, nada muda na cidade. `cidadeForaDaLista: false` | RF-07 / CA-8, RS-16, RS-57 |
| 200 | dado antigo "Recif", `PE`, sem código, reenviado como "Recif" ou "RECIF" com `PE`: a cidade continua "Recif", sem código, e `cidadeForaDaLista: true`. Com "São  Paulo" (dois espaços) e `SP` gravados, reenviar o mesmo texto grava "São Paulo" e o código | RF-07 / CA-8, RS-16 (IB-2) |
| 200 | dado antigo corrigido: "Recife" com `PE` grava "Recife" e `2611606`, e `cidadeForaDaLista` passa a `false`. Na `REJEITADA`, é uma correção como as outras e leva a `PENDENTE` | RF-07 / CA-8, CA-3 |
| 400 `campos.cidade` | ausente, ou vazia depois de normalizada: "Informe a cidade." | RF-07 / CA-4, RS-16 |
| 400 `campos.cidade` | valor bruto com mais de 200 caracteres (DTO), "Ceilândia" com `PE`, "Recife" com a UF trocada para `SP`, "Recife 2" numa organização com código, ou o dado antigo "Recif" enviado com `SP`: "Escolha uma cidade da lista."; nada muda, nem `editadoEm` | RF-07 / CA-8, RS-16, RS-57 |

| Na tela (cidade do IBGE) | Como | Critério |
|---|---|---|
| Estado e cidade | os mesmos campos do cadastro, pelo `CamposDaOrganizacao`, já com a UF e a cidade gravadas; o `CampoDeCidade` pede a lista da UF ao abrir e a cada troca de estado | RF-07 / CA-8, RF-03 / CA-17, CA-18 |
| Validação espelhada | a `MinhaOrganizacaoPage` guarda o `naLista` do `CampoDeCidade` e o passa a `validarOrganizacao`, nos valores, **só quando a cidade ou a UF mudaram** em relação ao que foi carregado: a UF pelo valor, e a cidade pela chave (`chaveDeComparacao`, de `src/normalizarTexto.js`, do texto da tela e do carregado). Com a mudança: cidade vazia, "Informe a cidade."; texto fora da lista carregada (`naLista` falso), "Escolha uma cidade da lista."; nos dois, a API não é chamada. Sem mudança (o dado antigo como veio, ou em outra grafia de mesma chave), a página passa `naLista` indefinido e envia: quem decide é o servidor, pelo caminho "dado antigo sem mudança". Sem a lista (`naLista` indefinido), também envia | RF-07 / CA-8, RF-03 / CA-18; RS-17 |
| Aviso do dado antigo | com `cidadeForaDaLista` verdadeiro na resposta do [UC-13](UC-13-consultar-perfil-da-organizacao.md), o `Alert` fixo de RF-07 / CA-9, abaixo dos avisos de situação, e, junto do campo (prop `aviso` do `CampoDeCidade`), "Cidade fora da lista do IBGE. Escolha uma cidade da lista."; o campo abre com o texto gravado, nada é trocado sozinho, e sair sem mexer não pergunta "Sair sem salvar?". Depois do 200 com `cidadeForaDaLista` falso, os dois somem. É apresentação | RF-07 / CA-9 |

**Fatia 6: CNPJ opcional
([ADR-039](../../decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), corte mínimo; RS-52;
RF-07 / CA-7).** O `OrganizacaoRequest` tem o campo opcional `cnpj`, com a mesma anotação
`@CnpjValido` e a mesma normalização do cadastro ([UC-02](UC-02-cadastrar-organizacao.md)); o
`OrganizacaoService.atualizarMinha` grava o valor normalizado, ou nulo quando o campo vem vazio ou
ausente (apagar o campo tira o CNPJ). O campo é editável em **qualquer status**, ao contrário do
nome: na `APROVADA`, trocar o CNPJ segue o ramo "mantém o status" do diagrama, grava `editadoEm` e
**tira o selo** das oportunidades na leitura seguinte, sem gravação a mais, porque a cópia da
última aprovação deixa de ser igual ao CNPJ gravado
([UC-11](UC-11-ver-detalhe-da-oportunidade.md)); na `REJEITADA`, é uma correção como as outras e
leva a `PENDENTE`. CNPJ repetido não é recusado nem revelado. A resposta, o `OrganizacaoResponse`,
traz o `cnpj` gravado. Nenhuma chamada nova no diagrama.

| Resposta (fatia 6) | Quando | Critério |
|---|---|---|
| 200 | `cnpj` trocado por `12.ABC.345/01DE-35`: grava `12ABC34501DE35`; sem `cnpj`, ou vazio: a organização fica sem CNPJ. Na `APROVADA`, o status continua `APROVADA` e `editadoEm` muda | RF-07 / CA-7, RF-08 / CA-24, RS-52 |
| 400 `campos.cnpj` | CNPJ inválido (`11.222.333/0001-82`): "CNPJ inválido. Confira os números e as letras ou deixe o campo em branco."; nada muda | RF-07 / CA-7, RS-16, RS-52 |

| Na tela (fatia 6) | Como | Critério |
|---|---|---|
| Campo | o "CNPJ (opcional)" do `CamposDaOrganizacao`, com a dica e a validação do cadastro (`validarCnpj`), preenchido com o `cnpj` da consulta ([UC-13](UC-13-consultar-perfil-da-organizacao.md)), formatado por `formatarCnpj` | RF-07 / CA-7, RF-03 / CA-14 |
| Aviso do selo | com a organização `APROVADA` e o valor do campo diferente do `cnpj` carregado, o aviso de RF-07 / CA-7 junto do campo: a troca tira o selo "CNPJ verificado" das oportunidades, e ele só volta numa nova análise. É apresentação: a tela compara o campo com o valor que já tem | RF-07 / CA-7, RF-16 / CA-14 |

O responsável corrige os dados da organização. O `OrganizacaoRequest` não tem `status`: se o
corpo o trouxer, é ignorado, e nenhum caminho daqui leva a `APROVADA` (RF-07 / CA-5, RS-12,
RS-15). O tratamento do nome depende do status lido do banco
([RS-35](../../03-seguranca.md#rs-35)): `PENDENTE` ou `REJEITADA` pode mudar o nome; `APROVADA`
que envia um nome diferente do gravado tem a requisição inteira recusada. A organização
`REJEITADA` que salva volta para `PENDENTE`, com o motivo apagado; a `APROVADA` continua aprovada,
sem nova análise (P-7).

Link completado na tela (fatia 2, decisão do usuário em 2026-12-03;
[ADR-034](../../decisoes/ADR-034-link-completado-na-tela.md), RS-21). O campo do link segue a
regra do [UC-02](UC-02-cadastrar-organizacao.md): ao sair dele e no envio, `completarLink` e
`validarLink`, de `src/link.js` ([contrato](../classes.md#regra-do-link-no-frontend)); o link
recusado na tela não chega à API. O servidor não completa nada e responde 400 em `campos.link`
com a mesma mensagem que a tela daria.

Cenários da fatia 2 (decisão do usuário em 2026-12-03; RS-48, RS-15). **Toda edição aceita grava
`editadoEm`**, com a data e a hora do relógio injetado, em qualquer status e mesmo que os valores
enviados sejam iguais aos gravados (CN-1); a edição recusada (400) não o grava. É com ele que a
lista do `ADMIN` avisa "Editada depois da aprovação em …" (RF-08 / CA-24,
[UC-25](UC-25-listar-organizacoes.md)). `editadoEm` e `versao` não são campos do
`OrganizacaoRequest`: enviados no corpo, são ignorados (RS-12). Como toda edição aceita grava a
linha, toda edição muda a `versao` da organização, e a aprovação feita com a versão antiga
responde 409 ([UC-26](UC-26-aprovar-organizacao.md)). A edição que perde a corrida para outra
gravação da mesma organização (uma decisão do `ADMIN` no mesmo instante) também responde 409, e
não 500. A edição não acrescenta registro ao histórico nem altera as cópias que as decisões
guardaram. A assinatura e a rota não mudaram.

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as MinhaOrganizacaoPage
    participant CC as CampoDeCidade
    participant A as apiClient
    participant EST as Arquivos estáticos
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant DB as MySQL
    U->>P: abre "Minha organização" (os dados vêm do UC-13)
    P->>CC: uf gravada, e de novo a cada troca de estado
    CC->>A: get("/municipios/{UF}.json")
    A->>EST: GET /municipios/{UF}.json
    EST-->>A: 200 com a lista de codigo e nome, ou a falha de carregamento, como no UC-02
    A-->>CC: lista de municípios
    opt cidadeForaDaLista verdadeiro na resposta do UC-13 (RF-07 / CA-9)
        P-->>U: aviso fixo de cidade fora da lista e, junto do campo, "Cidade fora da lista do IBGE. Escolha uma cidade da lista."
    end
    U->>P: altera os dados e salva
    P->>P: completarLink(link) e validarLink(link completado), como ao sair do campo do link (UC-02)
    alt link recusado na tela, depois de completado (RS-17, RS-21)
        P-->>U: "Endereços com http:// não são aceitos. Use um que comece com https://." (começa com http://) ou "Digite um endereço válido, como https://exemplo.org." (os demais), junto ao campo, sem chamar a API
    else link vazio ou aceito na tela
    P->>A: put("/api/organizacoes/minha", dados), com o link completado
    A->>SEG: PUT /api/organizacoes/minha
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: atualizarMinha(request, usuarioId)
        alt campos fora das regras ou link recusado pelo LinkValidoValidator (RS-16, RS-21)
            C-->>A: 400 com campos (em campos.link, a mensagem do LinkValidoValidator)
        else DTO válido
            C->>S: atualizarMinha(request, usuarioId)
            S->>RO: findByUsuarioId(usuarioId)
            RO->>DB: SELECT organizacao WHERE usuario_id = ?
            Note over S: fatia 4: nome = TextoNormalizado.normalizar(request.nome)
            alt nome vazio, fora de 2 a 120 caracteres ou sem letra, depois de normalizado (RS-16)
                S-->>C: CampoInvalidoException("nome", mensagem)
                C-->>A: 400 com campos
            else status APROVADA e a chave do nome enviado é diferente da chave do nome gravado (RS-35)
                Note over S: TextoNormalizado.chaveDeComparacao, calculada dos dois lados
                S-->>C: CampoInvalidoException("nome")
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>U: "O nome não pode ser alterado depois da aprovação."
            else cidade vazia, fora da regra do campo ou fora da lista da UF enviada (RS-16, RS-57, diagrama 2)
                S-->>C: CampoInvalidoException("cidade", mensagem)
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>U: "Informe a cidade." ou "Escolha uma cidade da lista.", junto do campo "Cidade"
            else status REJEITADA
                Note over S: cidade, uf e codigoIbge pela conferência da cidade (diagrama 2)
                S->>RO: save(organizacao)
                RO->>DB: UPDATE organizacao SET dados, editado_em = agora, status = PENDENTE, motivo_rejeicao = NULL, versao = versao + 1 WHERE id = ? AND versao = ?
                S-->>C: OrganizacaoResponse
                C-->>A: 200 OrganizacaoResponse
                A-->>P: organização
                P-->>U: aviso fixo "Dados enviados para nova análise." junto do botão, com o foco, o status "Pendente" e o botão de volta a "Salvar" (RF-07 / CA-3)
            else status PENDENTE, ou APROVADA com nome de mesma chave
                Note over S: APROVADA: o nome gravado não é trocado pelo enviado (RS-35, CO-5)
                Note over S: cidade, uf e codigoIbge pela conferência da cidade (diagrama 2)
                S->>RO: save(organizacao)
                RO->>DB: UPDATE organizacao SET dados, editado_em = agora, sem mudar o status, versao = versao + 1 WHERE id = ? AND versao = ?
                S-->>C: OrganizacaoResponse
                C-->>A: 200 OrganizacaoResponse
                A-->>P: organização
                P-->>U: Toast "Dados atualizados." junto do botão de salvar, sem receber o foco (RNF-10 / CA-15)
            else outra gravação mudou a organização entre a leitura e a gravação (RS-15)
                S-->>C: OptimisticLockingFailureException, e nada é gravado
                C-->>A: 409 "Os dados da organização mudaram. Confira de novo.", pelo ApiExceptionHandler
            end
        end
    end
    end
```

O `else` da conferência do link na tela abre antes do envio e fecha no `end` final: tudo o que
está entre os dois só acontece com o link vazio ou aceito na tela. O ramo da API "link recusado
pelo LinkValidoValidator" continua valendo para quem chama a API sem a tela.

### Diagrama 2: conferência da cidade

O que o `OrganizacaoService.atualizarMinha` faz com a `cidade`, depois de conferir o nome e antes
de `save(organizacao)`. O teto de 200 do valor bruto já foi conferido pelo DTO. `buscar` nunca
lança, e por isso serve ao caminho que não pode responder 400; `resolver` é o mesmo do cadastro.
Há no máximo uma leitura da lista por pedido, só da UF enviada (RS-57).

```mermaid
sequenceDiagram
    participant S as OrganizacaoService
    participant SM as MunicipioService
    participant RM as MunicipioRepository
    participant DB as MySQL
    Note over S: cidade = TextoNormalizado.normalizar(request.cidade)
    alt cidade vazia depois de normalizada (RS-16)
        Note over S: CampoInvalidoException("cidade", "Informe a cidade.")
    else dado antigo sem mudança: codigoIbge nulo, uf enviada igual à gravada e chave da cidade enviada igual à da gravada (RS-16, IB-2)
        S->>SM: buscar(uf, cidade)
        alt cidade fora da regra do campo
            SM-->>S: Optional vazio, sem consultar a lista
            Note over S: cidade, uf e codigoIbge ficam como estavam
        else dentro da regra
            SM->>RM: findByUf(uf)
            RM->>DB: SELECT municipio WHERE uf = ?
            alt nenhum município com a mesma chave
                SM-->>S: Optional vazio
                Note over S: cidade, uf e codigoIbge ficam como estavam, e o texto do pedido não substitui o gravado
            else achou
                SM-->>S: Optional com o Municipio
                Note over S: cidade = nome do Municipio, codigoIbge = codigo do Municipio
            end
        end
    else qualquer outro caso: organização com código, ou cidade ou UF diferente da gravada
        S->>SM: resolver(uf, cidade)
        alt cidade fora da regra do campo (RS-16)
            SM-->>S: CampoInvalidoException("cidade", "Escolha uma cidade da lista."), sem consultar a lista
        else dentro da regra
            SM->>RM: findByUf(uf)
            RM->>DB: SELECT municipio WHERE uf = ?
            alt nenhum município da UF enviada com a mesma chave (RS-57)
                SM-->>S: CampoInvalidoException("cidade", "Escolha uma cidade da lista.")
            else achou
                SM-->>S: Municipio
                Note over S: cidade = nome do Municipio, uf = a enviada, codigoIbge = codigo do Municipio
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | `APROVADA` com o mesmo nome: os demais campos mudam e o status continua `APROVADA` | RF-07 / CA-2, CA-6, RS-35 |
| 200 | `REJEITADA`: os dados mudam e o status volta para `PENDENTE` | RF-07 / CA-3, RS-15 |
| 200 | `PENDENTE`: os dados mudam, inclusive o nome; `status` no corpo não tem efeito | RF-07 / CA-5, RS-12 |
| 400 `campos` | nome vazio ou outro campo fora das regras; nada muda | RF-07 / CA-4, RS-16 |
| 400 `campos.link` | o link começa com `http://`: "Endereços com http:// não são aceitos. Use um que comece com https://."; qualquer outro que não é endereço completo com `https://`, inclusive o sem esquema (`exemplo.org`, que o servidor não completa) e o que tem `@` antes da primeira `/` depois de `https://` (LK-4): "Digite um endereço válido, como https://exemplo.org."; nada muda | RF-07 (regra "Link"), RS-21 |
| 400 `campos.nome` | `APROVADA` com outro nome: "O nome não pode ser alterado depois da aprovação."; nem o nome nem a descrição mudam | RF-07 / CA-6, RS-35 |
| 400 `campos.nome` (fatia 4) | nome vazio depois de normalizado, fora de 2 a 120 caracteres ou sem letra ("Escreva o nome com pelo menos uma letra."); o DTO confere antes a presença e o teto do valor bruto, 200 | RF-07 / CA-4, RS-16 |

**Fatia 4 (RS-16, RS-35, CO-5; item 6 de [`cenarios/fatia-4.md`](../../cenarios/fatia-4.md)).** O
nome é normalizado pelo service depois da validação do DTO, com `TextoNormalizado.normalizar`,
como no cadastro ([UC-02](UC-02-cadastrar-organizacao.md)). Na organização `APROVADA`, "o mesmo
nome" passa a ser **a mesma chave**: o service calcula `TextoNormalizado.chaveDeComparacao` do
nome enviado e do nome gravado, dos dois lados, sem coluna de chave. Com a chave igual ("Coletivo
Travessia" enviado como "COLETIVO  TRAVESSIA"), a edição é aceita, os demais campos mudam e **o
nome gravado fica exatamente como estava**: a trava não deixa a grafia mudar depois da aprovação.
Com a chave diferente, 400 em `campos.nome`, e nada muda. Em `PENDENTE` e `REJEITADA`, o nome
normalizado é gravado.
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN`; ou sem o token CSRF | RS-10, RS-08 |
| 409 | a gravação perdeu a corrida para outra gravação da mesma organização (falha de versão): "Os dados da organização mudaram. Confira de novo."; nada é gravado, nem `editadoEm` | RS-15, RS-23 |

Em todo 200, `editadoEm` passa a ser o instante do servidor, e a resposta o traz; em todo 400 e no
409, ele fica como estava (RS-48). `editadoEm` de 2020 e `versao` 999 acrescentados a um corpo
válido não têm efeito: a resposta é 200, e `editadoEm` é o do servidor (RS-12).

A página decide entre "Dados enviados para nova análise." e "Dados atualizados." comparando o
status que tinha antes de salvar com o da resposta. "Dados atualizados." aparece num `Toast`, o
aviso passageiro ([contrato](../classes.md#componentes-reutilizáveis)), renderizado no lugar,
junto do botão de salvar: anunciado por leitor de tela, sem receber o foco, fechado sozinho no
tempo calculado pelo texto ou por "Fechar aviso" (RNF-10 / CA-15). **"Dados enviados para nova
análise." deixou de ser passageiro** (cenários da fatia 2, decisão do usuário em 2026-12-03;
RF-07 / CA-3): é um aviso fixo junto do botão, que não fecha sozinho e recebe o foco, porque
orienta o próximo passo; fica até a pessoa sair da tela ou salvar de novo. Enquanto a organização
está `REJEITADA`, o botão de envio se chama "Salvar e pedir nova análise"; com `PENDENTE` ou
`APROVADA`, "Salvar". As mensagens de erro continuam junto ao campo ou no `Alert`, com o foco
(RNF-10 / CA-4); o 409 e a falta de resposta em 20 s (RNF-10 / CA-16) são erros da ação, no
`Alert`, com o que foi preenchido mantido.

O campo "Descrição" tem o contador "0 de 1000 caracteres (mínimo 20)" e o campo "Link", a dica de
RF-03 / CA-12, pelos mesmos `CamposDaOrganizacao` do cadastro
([UC-02](UC-02-cadastrar-organizacao.md)); são apresentação.

Na tela (`MinhaOrganizacaoPage`, fatia 2), o campo do link se comporta como na linha "Link
completado" da tabela "Na tela" do [UC-02](UC-02-cadastrar-organizacao.md): completa ao sair do
campo e no envio, mostra a mensagem junto ao campo sem chamar a API e deixa o texto recusado como
foi digitado (RS-21).

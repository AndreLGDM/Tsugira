# UC-10 — Buscar oportunidades

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-15 (CA-1 a CA-7 e CA-9 a CA-19; o CA-8, das sugestões de cidade, foi removido; CA-20, só na tela), RF-17 (CA-1 a CA-4); RNF-08 (CA-4: o selo de demonstração no cartão); RF-15 / CA-22 (o resumo da descrição no cartão); RNF-10 (CA-5, CA-6, CA-8, CA-9, CA-12), só na tela |
| Segurança | RS-09, RS-14, RS-16, RS-18, RS-20, RS-22, RS-23, RS-26, RS-33, RS-56, RS-57 |
| Endpoint | `GET /api/oportunidades?texto=&categoriaId=&publicoPrioritario=&page=&size=` |
| Perfil | público |
| Página | `BuscaPage` |

**Descrição no cartão (2026-12-08; [`cenarios/descricao-no-cartao.md`](../../cenarios/descricao-no-cartao.md);
RF-15 / CA-22).** Nenhuma chamada, parâmetro, consulta nem assinatura muda. Cada `OportunidadeResponse`
ganha `resumo`, o trecho da descrição feito por `Oportunidade.resumoDaDescricao()` (até 140
caracteres, cortado no fim de uma palavra e terminado em "…"; [regra](../classes.md#enumerações-e-entidades)),
sem consulta a mais. A descrição inteira continua só no detalhe (UC-11). Na tela, o cartão mostra o
resumo logo abaixo do título, em no máximo 2 linhas, e o leitor de tela ouve título, selos e resumo,
nessa ordem.

**Cidade pela lista do IBGE (2026-12-06; decisões B e D de
[`cenarios/cidade-ibge.md`](../../cenarios/cidade-ibge.md); RS-57; RF-15 / CA-6 e CA-19).**
Nenhuma chamada, consulta nem assinatura muda. O `OportunidadeResponse` continua com os mesmos
campos: **não** traz `cidadeForaDaLista` nem o código do IBGE (a marca é só da dona e do `ADMIN`),
e `cidade` pode vir nula na oportunidade `ONLINE` sem cidade. A oportunidade com cidade fora da
lista continua na busca, como as outras (decisão B). Na tela, o cartão da `ONLINE`, com ou sem
cidade gravada, não tem a linha "Local" nem a linha "Cidade" (nem cidade, nem UF), e "Online"
aparece uma vez só, na linha "Modalidade" (só apresentação; decisão da rodada 1 do `/gate` desta
etapa: antes, "Online" ficava no lugar do local, da cidade e da UF).

**Fase 6 (itens 9 a 11 de [`cenarios/fase-6.md`](../../cenarios/fase-6.md), decisão do usuário em
2026-12-06; RF-15 / CA-16 e CA-20).** Nenhuma chamada, parâmetro, consulta nem assinatura muda.
(1) O dicionário (`busca/sinonimos.txt`) ganha termos na linha de `BAIXA_RENDA` ("cad unico",
"bolsa-familia", "bpc", "beneficio de prestacao continuada", "auxilio", "auxilios", "vulneravel",
"vulneraveis", "vulnerabilidade" e "pouca renda"): é dado, lido pelo `SinonimosDaBusca` no formato
que já existe (a expressão com espaço casa inteira; "bolsa-familia" é uma palavra só, porque o
hífen fica dentro da palavra, passo 3). (2) **Dica do público geral, só na tela:** com o filtro
`publicoPrioritario` aplicado no endereço e diferente de `GERAL`, e pelo menos uma oportunidade no
resultado, a `BuscaPage` mostra "Veja também as oportunidades para o público geral.", um link para
o endereço da mesma busca **com `publicoPrioritario=GERAL`**, com o mesmo `texto` e o mesmo
`categoriaId` e sem `pagina` (revisto no `/gate` da Fase 6: antes, o link tirava
`publicoPrioritario`, e o destino mostrava todos os públicos, não só o geral, o que não batia com
o texto). Escolher o link é a leitura normal do endereço: a mesma `oportunidadeService.buscar`,
com o mesmo `get("/api/oportunidades", parametros)` e `publicoPrioritario` `GERAL` em
`parametros`. A dica depende
só do filtro do endereço: quando o público vem do texto pelo dicionário ("bolsa familia" sem
filtro), ela **não aparece**, porque a resposta não diz o que casou (RS-33) e isso exigiria um
campo novo na resposta (pendência registrada em RF-15 / CA-20, fora desta fase).

A busca mostra só oportunidades **disponíveis e abertas**: de organização `APROVADA`, não
removidas e com prazo igual ou posterior à data do servidor. Esse filtro é feito na consulta ao
banco, não na memória nem no frontend, e vale em todos os ramos dela (RS-14). Os três filtros
(`texto`, `categoriaId` e `publicoPrioritario`) são opcionais e se combinam por E. O resultado é
paginado e vem do prazo mais próximo para o mais distante. A resposta não traz dado de nenhum
usuário: da organização, só o nome, e o booleano `demonstracao`, calculado pelo servidor (RS-22,
RS-56). O atalho "Oportunidades para mulheres" da `HomePage` abre esta página com
`publicoPrioritario=MULHERES` (RF-17 / CA-2); o link "Buscar oportunidades" abre-a sem filtros
(RF-17 / CA-4; só navegação, sem chamada nova).

**Busca ampliada (aprovada pelo usuário em 2026-12-05 sobre
[`cenarios/busca-ampliada.md`](../../cenarios/busca-ampliada.md);
[ADR-044](../../decisoes/ADR-044-busca-ampliada.md)).** O campo "O que você procura?" passa a
procurar em tudo: título, descrição, cidade, nome da categoria, nome da organização, público
prioritário e os sinônimos do dicionário. O que mudou no contrato:

- **Saiu a cidade como filtro.** `OportunidadeController.buscar`, `OportunidadeService.buscar` e
  `OportunidadeRepository.buscarDisponiveisAbertas` perdem o parâmetro `cidade`; a cidade é
  procurada pelo texto. Enviado por quem chama a API direto, `cidade` é parâmetro desconhecido:
  ignorado, sem erro.
- **Saiu a operação `GET /api/oportunidades/cidades`**, com `sugerirCidades` no controller, no
  service e no repositório, `oportunidadeService.sugerirCidades(termo)` e o componente
  `CampoDeCidade` (o antigo diagrama 2 deste arquivo). O par sai da lista pública do
  [RS-09](../../03-seguranca.md#rs-09). O caminho passa a casar só com
  `GET /api/oportunidades/{id}`, que é público: `cidades` não é número, e a resposta é o 400 com
  `campos.id` do [UC-11](UC-11-ver-detalhe-da-oportunidade.md), sem consulta ao banco.
- **Entraram** a classe `SinonimosDaBusca`, o método `TextoNormalizado.palavras(texto)`, o record
  `TermoDaBusca` e o campo `demonstracao` de `OportunidadeResponse`
  ([`classes.md`](../classes.md#o-que-a-busca-ampliada-acrescentou)). Nenhuma tabela, coluna,
  índice nem migração.

**O texto, passo a passo** (os cinco passos do [RS-16](../../03-seguranca.md#rs-16); RS-18,
RS-33; RF-15 / CA-14, CA-16 e CA-17). A ordem é fixa, nenhum passo roda antes do anterior, e o
tamanho é conferido antes de qualquer outro processamento:

| # | Passo | Quem faz | Regra |
|---|---|---|---|
| 1 | Aparar as pontas | `OportunidadeService.buscar`, com `UsuarioService.aparar(texto)` | `texto` ausente: sem filtro de texto, e nenhum passo roda. Presente: as pontas são aparadas (espaços e U+00A0), numa passada, sem expressão regular |
| 2 | Conferir o tamanho | `OportunidadeService.buscar` | o aparado tem de ter de 2 a 80 caracteres; senão, `CampoInvalidoException` em `texto`, com "Digite pelo menos 2 letras ou apague o campo." (menos de 2) ou "Use no máximo 80 letras." (mais de 80), sem separar palavras, sem chamar o dicionário e sem consultar o banco. Vale para "a", " a ", só espaços, `texto=` vazio e um texto de vários KB |
| 2a | Trocar o apóstrofo tipográfico | `OportunidadeService.buscar` | no texto aceito, o apóstrofo tipográfico (`’`, U+2019) vira o comum (`'`, U+0027), a grafia com que a cidade é gravada ([UC-15](UC-15-criar-oportunidade.md); RF-11 / CA-11, CO-3). É um caractere por outro: o tamanho não muda, e por isso a troca vem depois da conferência. O texto trocado é o que vai a `SinonimosDaBusca.termos` |
| 3 | Separar em palavras | `TextoNormalizado.palavras(texto)`, chamado por `SinonimosDaBusca.termos` | uma passada, ponto de código a ponto de código, **sem expressão regular**. Separam os espaços (os do passo 1 da normalização do RS-16, que a classe já reconhece) e os nove sinais `,` `.` `;` `:` `!` `?` `"` `(` `)`. Todo outro caractere fica **dentro** da palavra, inclusive hífen, barra, apóstrofo, `%` e `_`. As palavras saem **como foram digitadas** (só o apóstrofo chega já trocado, pelo passo 2a), na ordem: é assim que vão ao `LIKE` (RS-18). Para comparar com as listas e com o dicionário, o `SinonimosDaBusca` usa a **chave** de cada palavra, `TextoNormalizado.chaveDeComparacao(palavra)`, que já existe: sem acento, em minúsculas, só letras e dígitos. É o único ponto em que a expressão `\p{M}` toca o texto |
| 4 | Descartar o que não é procurado | `SinonimosDaBusca.termos` | nesta ordem (RF-15 / CA-17), sempre por igualdade de chave: **(a)** palavras seguidas cujas chaves são as de uma expressão do dicionário viram **um** termo, a expressão mais longa primeiro, da esquerda para a direita; **(b)** sai a palavra da lista `LIGACAO` (ligação e intenção); texto com um termo só: ele fica, qualquer que seja; texto com dois ou mais, todos de ligação: nenhum termo; **(c)** sai a palavra igual a uma sigla de `Uf`, quando sobra termo que não é sigla |
| 5 | Teto de 5 | `SinonimosDaBusca.termos` | ficam os 5 primeiros termos que restaram; do 6º em diante, ignorados, sem erro |

Depois dos cinco passos, o que o dicionário acrescenta e o caso sem termo:

| O quê | Quem faz | Regra |
|---|---|---|
| Públicos e categorias do termo (RF-15 / CA-16) | `SinonimosDaBusca.termos` | a expressão leva os públicos e as categorias das linhas do dicionário em que ela está. A palavra com chave de 3 letras ou mais leva os das linhas que têm um sinônimo **de uma palavra só** que **começa** com a chave; com 1 ou 2 letras, só os de sinônimo **igual** a ela ("pe" não vira "periferia"). A linha de categoria vale para a categoria, entre as `categorias` recebidas, cujo nome tem `TextoNormalizado.chaveDeComparacao` igual à chave escrita na linha; linha sem categoria correspondente (renomeada ou removida) é ignorada, sem erro. O que sai daqui é valor do servidor: código de público e id de categoria, nunca o texto do cliente |
| Nenhum termo (RF-15 / CA-17) | `OportunidadeService.buscar` | lista de termos vazia (texto só com palavras de ligação, como "de para", ou só com sinais que separam, como `..`): a busca é feita **sem filtro de texto**, como se o parâmetro não viesse |

**A consulta** (RS-14, RS-18). `OportunidadeRepository.buscarDisponiveisAbertas(categoriaId,
publicoPrioritario, termos, hoje, pageable)` exige, além das três condições de disponível e
aberta e dos filtros `categoriaId` e `publicoPrioritario` (cada um ignorado quando nulo), que
**cada termo** (E entre termos) case com **pelo menos um** destes (OU):

- a palavra no **começo de uma palavra** de `titulo`, `descricao`, `cidade`, do nome da categoria
  ou do nome da organização (as cinco colunas de texto da lista fechada do RS-18). "Começo de
  palavra" são três `LIKE` por coluna, com o caractere de escape declarado em cada um: o campo
  começa com a palavra; contém um espaço seguido dela; ou contém uma quebra de linha seguida dela
  (RF-15 / CA-14). O `%`, o espaço e a quebra de linha dos padrões são fixos, do código. `%`, `_`
  e a barra invertida da palavra são escapados **num ponto só**, um método privado deste
  repositório por onde passa toda palavra. **Palavra com apóstrofo:** esse mesmo método monta os
  três padrões nas duas grafias, com `'` (U+0027) e com `’` (U+2019), seis por coluna, porque na
  oportunidade só a `cidade` troca o apóstrofo ao gravar, e os outros campos guardam a grafia
  digitada (RF-11 / CA-11, CO-3); sem assinatura nova. O escape usa o recurso do Spring Data
  (`EscapeCharacter`, o mesmo da função `escape` que a busca de usuários usa); a palavra vai
  sempre como parâmetro, nunca concatenada na consulta, e nenhum parâmetro é referido por
  posição. A comparação usa o agrupamento das colunas (`utf8mb4_0900_ai_ci`): sem diferenciar
  maiúsculas, minúsculas nem acentos;
- `publicoPrioritario` **na lista** de códigos do termo (`in`, sem `LIKE`);
- a categoria **na lista** de ids do termo (`in`).

Lista vazia de públicos ou de categorias não entra na consulta. A ordem (`prazo`, `id`) é fixada
dentro do método, e a paginação é a do `Pageable` recebido (RS-26). A consulta é montada pela API
de critérios do JPA, porque o número de termos varia de zero a 5
([`classes.md`](../classes.md#repositories), ADR-044). Sem índice novo: o teto de 80 caracteres e
de 5 termos limita o custo (item 18 dos cenários).

**O dicionário** (`backend/src/main/resources/busca/sinonimos.txt`; RS-33). Lido uma vez, quando
o backend inicia, pelo `SinonimosDaBusca`. Nunca é devolvido pela API nem escrito em log, e a
resposta não diz qual campo, rótulo ou sinônimo casou. Formato em
[`classes.md`](../classes.md#services).

**Demonstração** (RS-56, RNF-08). Cada `OportunidadeResponse` traz `demonstracao`, verdadeiro
quando o e-mail da conta responsável pela organização dona está em
`DemoInicializador.EMAILS_DA_DEMONSTRACAO`. É calculado no service a cada leitura, nunca lido da
requisição nem gravado, e não depende de `DEMO_ATIVA`. Não custa consulta: `Organizacao.usuario`
chega carregado com a organização.

**Filtros e página no endereço** (RF-15 / CA-10, RNF-10 / CA-12). O endereço da tela é a fonte do
estado da busca: `/oportunidades?texto=oficina&categoriaId=2&publicoPrioritario=MULHERES&pagina=2`,
com `pagina` contada a partir de 1 e ausente na primeira. A `BuscaPage` lê e escreve a consulta
com `useSearchParams` do React Router e monta `parametros` a partir dela, com `page` igual a
`pagina - 1`. Aplicar os filtros ou escolher "Limpar filtros" grava os filtros e **tira `pagina`**
(volta à página 1); trocar de página só muda `pagina` e mantém os filtros. Cada aplicação cria uma
entrada no histórico: abrir o detalhe e usar o botão voltar do navegador devolve a busca com os
mesmos filtros no formulário, a mesma página e os mesmos resultados, e o mesmo endereço aberto em
outra aba mostra a mesma busca. Valor inválido na consulta (`pagina=abc`, `pagina=0`, categoria
que não é número, público fora da lista, `texto` fora de 2 a 80 caracteres) é ignorado: vale a
página 1 ou o filtro vazio, sem erro na tela. `cidade` num endereço antigo também é ignorado: não
é mais filtro. Nenhum dado pessoal vai para o endereço (RS-33): o `texto` é o termo que a pessoa
procura nas oportunidades. A mesma regra da página no endereço vale para toda lista paginada
([`05-arquitetura.md`](../../05-arquitetura.md#rotas-do-frontend)).

**Os três filtros só valem ao tocar em "Buscar"** (item 7 dos cenários; revê o "aplica ao
escolher" da fatia 4). Digitar no campo de texto e escolher uma categoria ou um público, com o
mouse ou pelas setas, ficam no estado do formulário: não buscam, não mudam o endereço e não criam
entrada no histórico. Aplicam os três, juntos, o botão "Buscar" e a tecla `Enter` no campo de
texto. A chamada à API não muda, só o momento dela.

**Página além da última** (RNF-10 / CA-12). Se o endereço pede uma página que não existe mais
(`pagina=9` com 2 páginas), a primeira resposta vem sem itens e com `totalPaginas` igual a 2. Com
`pagina` maior que `totalPaginas` e `totalPaginas` de pelo menos 1, a `BuscaPage` troca `pagina`
no endereço pelo valor de `totalPaginas`, substituindo a entrada do histórico (sem criar outra). A
segunda requisição, com `page = totalPaginas - 1`, é a leitura normal do endereço depois dessa
troca: não há chamada explícita a mais, e o teste da `BuscaPage` fixa exatamente 2 chamadas a
`get("/api/oportunidades", parametros)` para `pagina=9` com 2 páginas. Com `totalPaginas` igual a
0, vale a mensagem de lista vazia, sem segunda requisição.

## 1. Buscar, com filtros e paginação

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as BuscaPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant SIN as SinonimosDaBusca
    participant RC as CategoriaRepository
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    Note over U,P: digitar em "O que você procura?" e escolher categoria ou público não buscam, não mudam o endereço nem o histórico: os três só valem ao tocar em "Buscar" ou com Enter no campo de texto
    U->>P: abre a busca (também pelo voltar do navegador ou por um endereço com consulta), toca em "Buscar", troca de página ou escolhe "Limpar filtros"
    alt ao aplicar, sem os espaços das pontas, o texto tem 1 caractere ou mais de 80
        P-->>U: junto ao campo, "Digite pelo menos 2 letras ou apague o campo." ou "Use no máximo 80 letras.", sem chamar a API e sem mudar o endereço, com o foco no campo
    else filtros aplicados
        Note over P: o endereço guarda texto, categoriaId, publicoPrioritario e pagina. Campo de texto vazio ao aplicar tira texto do endereço, aplicar ou "Limpar filtros" tira pagina (página 1), e trocar de página mantém os filtros
        P->>P: lê a consulta do endereço e monta parametros, com page = pagina - 1
        P->>A: get("/api/oportunidades", parametros)
        A->>SEG: GET /api/oportunidades
        SEG->>C: buscar(categoriaId, publicoPrioritario, texto, pageable)
        alt publicoPrioritario fora da lista ou categoriaId não numérico (RS-16, RS-23)
            C-->>A: 400 com campos
        else parâmetros aceitos pelo controller
            C->>S: buscar(categoriaId, publicoPrioritario, texto, pageable)
            Note over S: o texto, quando vem, tem as pontas aparadas com aparar(texto), e o tamanho é contado depois disso, antes de qualquer outro processamento
            alt texto presente e, depois de aparado, com menos de 2 caracteres (RS-16, RS-23)
                S-->>C: CampoInvalidoException
                C-->>A: 400 com campos.texto e "Digite pelo menos 2 letras ou apague o campo."
            else texto presente e, depois de aparado, com mais de 80 caracteres (RS-16, RS-23)
                S-->>C: CampoInvalidoException
                C-->>A: 400 com campos.texto e "Use no máximo 80 letras."
            else texto ausente ou, depois de aparado, de 2 a 80 caracteres
                opt texto presente
                    Note over S: o apóstrofo tipográfico (U+2019) do texto vira o comum (U+0027), depois da conferência do tamanho e antes do dicionário (RF-11 / CA-11, CO-3)
                    S->>RC: findAllByOrderByNomeAsc()
                    RC->>DB: SELECT categoria ORDER BY nome
                    S->>SIN: termos(texto, categorias)
                    Note over SIN: separa as palavras com TextoNormalizado.palavras(texto), reconhece as expressões do dicionário, ignora palavras de ligação e de intenção e a sigla de UF, fica com os 5 primeiros termos e junta a cada um os públicos e as categorias do dicionário. Nada disso consulta o banco nem vai para o log
                    SIN-->>S: lista de TermoDaBusca, de zero a 5
                end
                Note over S: sem texto ou sem nenhum termo, a lista de termos vai vazia, e a consulta não tem filtro de texto
                S->>ROP: buscarDisponiveisAbertas(categoriaId, publicoPrioritario, termos, hoje, pageable)
                ROP->>DB: SELECT oportunidade de organização APROVADA, não removida, com prazo a partir de hoje, com a categoria e o público dos filtros e, para cada termo, com a palavra no começo de uma palavra de titulo, descricao, cidade, nome da categoria ou nome da organização (LIKE com ESCAPE, nas duas grafias do apóstrofo quando a palavra tem um), ou com publico_prioritario IN os códigos do termo, ou com categoria_id IN os ids do termo, ORDER BY prazo, id
                ROP-->>S: página de Oportunidade
                Note over S: demonstracao de cada item é verdadeiro quando o e-mail do responsável pela organização dona está em DemoInicializador.EMAILS_DA_DEMONSTRACAO, sem consulta a mais (RS-56)
                Note over S: resumo de cada item vem de Oportunidade.resumoDaDescricao(), sem consulta a mais (RF-15 / CA-22)
                S-->>C: página de OportunidadeResponse, com demonstracao e resumo
                C-->>A: 200 página de OportunidadeResponse
                A-->>P: página de oportunidades
                alt pagina além da última: pagina maior que totalPaginas, e totalPaginas de pelo menos 1 (RNF-10 / CA-12)
                    P->>P: troca pagina no endereço por totalPaginas, substituindo a entrada do histórico
                    Note over P,DB: a troca do endereço leva à leitura normal da consulta (o passo "lê a consulta do endereço" acima), que faz a segunda requisição, com page = totalPaginas - 1, pelo mesmo percurso até o 200, sem chamada explícita a mais: pagina=9 com 2 páginas são exatamente 2 chamadas a get
                    P-->>U: os cartões da última página e "Página 2 de 2"
                else nenhum resultado, com algum filtro aplicado (RF-15 / CA-5)
                    P-->>U: a mensagem de lista vazia com filtro, sem botão
                else nenhum resultado, sem filtro aplicado (RF-15 / CA-5)
                    P-->>U: "Ainda não há oportunidades abertas. Volte mais tarde."
                else há resultados em uma só página
                    P-->>U: um cartão por oportunidade, com "Exemplo fictício" nos de demonstracao verdadeiro, sem paginação
                else há resultados em mais de uma página
                    P-->>U: os cartões da página, "Página 1 de 2" e os botões "Anterior" e "Próxima"
                    opt depois de "Próxima" ou "Anterior" (RNF-10 / CA-12)
                        P-->>U: o foco vai para o título da lista, com "Página N de M", e a tela rola até o início dela
                    end
                end
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | sempre que os filtros são válidos, inclusive com lista vazia. Cada item traz `demonstracao` | RF-15 / CA-1, CA-5; RS-56 |
| 200 | com `texto` de 2 a 80 caracteres depois de aparado: só as oportunidades disponíveis e abertas em que **cada termo** casa com o começo de uma palavra do título, da descrição, da cidade, do nome da categoria ou do nome da organização, ou com o público ou a categoria que o dicionário liga ao termo; sem diferenciar maiúsculas, minúsculas nem acentos; na ordem do prazo; combinado por E com `categoriaId` e `publicoPrioritario`. Texto sem nenhum termo (só palavras de ligação, ou só sinais que separam): o mesmo resultado da busca sem `texto`. `texto=%25%25` (`%%`) e `texto=__`: lista vazia, porque são palavras, procuradas como texto. `texto` ausente: sem esse filtro. A resposta não diz qual campo, palavra ou sinônimo casou | RF-15 / CA-2 a CA-4, CA-14, CA-16, CA-17; RS-14, RS-16, RS-18, RS-33 |
| 400 `campos` | filtro inválido: `publicoPrioritario=XYZ` (`campos.publicoPrioritario`), `categoriaId=abc` (`campos.categoriaId`), com "Valor inválido."; o corpo não tem nome de classe nem de tipo | RF-15 / CA-7, RS-16, RS-23 |
| 400 `campos.texto` e "Digite pelo menos 2 letras ou apague o campo." | `texto` presente e, **depois de aparado**, com menos de 2 caracteres: "a", " a ", só espaços e `texto=` vazio. Conferido no service (`CampoInvalidoException`), sem consultar o banco; a resposta não repete o texto recebido | RF-15 / CA-14, RS-16, RS-23 |
| 400 `campos.texto` e "Use no máximo 80 letras." | `texto` que, depois de aparado, tem mais de 80 caracteres, inclusive um texto de vários KB: recusado antes de separar palavras e sem consultar o banco. Com 80 caracteres, 200, também quando vêm com espaços nas pontas | RF-15 / CA-14, RS-16, RS-23 |

`size` acima de 50 é atendido com 50; sem parâmetros, a página tem 20 itens; o `sort` do cliente
é ignorado, e a ordem é sempre a do prazo, também com `texto` (RS-26). Aspas, comandos SQL, `%`,
`_` e barra invertida no texto nunca mudam a consulta (RS-18): ficam dentro da palavra (passo 3)
e chegam ao repositório como texto, pelo escape e como parâmetro. O apóstrofo também é texto:
`d’Oeste` (U+2019) acha a cidade gravada como `d'Oeste`, e as duas grafias vão como parâmetro
(passo 2a). **Ordem dos 400:** o controller confere `categoriaId` e `publicoPrioritario` antes de
chamar o service; com um deles inválido no mesmo pedido, a resposta traz só o campo dele, sem
`campos.texto`. Os dois 400 do texto usam a `CampoInvalidoException` e o
`ApiExceptionHandler.tratarCampoInvalido` que já existem: nenhum tratador novo. O `texto` não leva
`@Size` no controller, porque o tamanho é contado depois de aparar. O parâmetro presente e vazio
(`texto=`) chega ao controller como texto vazio, e não como nulo: é 400, e não busca sem filtro.

A conferir na documentação oficial (Context7) antes do código: o método `default` na interface do
repositório chamando `findAll(Specification, Pageable)`, de `JpaSpecificationExecutor`; o
`like` com caractere de escape da API de critérios, e que o Hibernate envia o padrão como
parâmetro; a classe `EscapeCharacter` do Spring Data JPA usada fora de uma `@Query` (se não
servir, a troca é feita à mão, no mesmo método privado, que continua sendo o ponto único); a
contagem das páginas que o Spring Data deriva de uma consulta com as junções de categoria e de
organização.

Na tela (`BuscaPage`). Textos, posição e foco são apresentação (decisão do usuário de
2026-12-02): estão aqui para a tela e o diagrama não se contradizerem, e os textos exatos são os
de RF-15, em [`02-requisitos.md`](../../02-requisitos.md).

| Regra | Como | Critério |
|---|---|---|
| Formulário | "O que você procura?", o primeiro campo, de texto comum, sem sugestões e sem `maxLength`, com a dica visível ligada por `aria-describedby` e o placeholder "Ex.: informática em Recife"; depois "Categoria" e "Público"; logo abaixo, lado a lado, "Buscar" e "Limpar filtros". Não há mais campo "Cidade". O que vem do endereço aparece como texto do campo, nunca como HTML (RS-20) | RF-15 / CA-9, CA-15; RS-20 |
| Aplicar | só por "Buscar" ou `Enter` no campo de texto, que aplicam texto, categoria e público juntos, sem os espaços das pontas do texto. Escolher categoria ou público, inclusive a cada passo das setas, não busca nem muda o endereço. Com o campo de texto apagado ou só com espaços, aplicar tira `texto` do endereço e busca sem ele | RF-15 / CA-11 |
| Validar o texto | ao sair do campo e ao aplicar, a mesma regra do servidor: uma mensagem só por vez, "Digite pelo menos 2 letras ou apague o campo." ou "Use no máximo 80 letras." (`erro` do `FormField`), mantida no envio. O foco só vai ao campo ao aplicar, nunca ao sair dele nem ao escolher numa lista. Com o texto inválido, a API não é chamada e o endereço não muda | RF-15 / CA-15, RS-17 |
| "Buscar" enquanto carrega | o `Button` com `carregando` e o texto "Buscando..."; o aviso de falha aparece logo acima da lista, onde fica o anúncio do resultado | RF-15 / CA-11, CA-12; RNF-10 / CA-8 |
| Limpar filtros | o botão só aparece com algum filtro aplicado; acionado, esvazia texto, categoria e público, tira os filtros e a página do endereço e busca de novo, sem parâmetros | RF-15 / CA-9, CA-10 |
| Cartão | título, nome da organização, categoria, público prioritário, modalidade, cidade e UF, local, início, prazo e vagas. Quando a modalidade é `ONLINE`, `local` vem nulo e, desde a etapa da cidade do IBGE, o cartão não tem as linhas "Local" e "Cidade": "Online" aparece uma vez só, na linha "Modalidade" (antes, no lugar do endereço). Público e modalidade aparecem com os textos de tela, e as datas, como "31/12/2026" e "05/01/2027 às 14:00" | RF-15 / CA-6, RF-11 / CA-7, RNF-10 / CA-5, CA-6 |
| Selo "Para mulheres" | quando o público é `MULHERES`; é texto, não só cor | RF-17 / CA-1, CA-3 |
| Selo de demonstração | com `demonstracao` verdadeiro no item, "Exemplo fictício": texto comum depois do título, fora do link, com estilo próprio (contorno neutro), sem região viva. Sem o campo ou com falso, nada aparece | RNF-08 / CA-4, RS-56 |
| Paginação | a página não envia `size`: vale o padrão de 20 da API. Com `totalPaginas` maior que 1, o `Pagination` mostra "Página 1 de 2", "Anterior" (desabilitado na primeira) e "Próxima" (desabilitado na última); trocar de página muda `pagina` no endereço, envia `page` e mantém os filtros. Depois de "Próxima" ou "Anterior", o foco vai para o título da lista de resultados, cujo texto anunciado inclui "Página N de M", e a tela rola até o início da lista. `pagina` além da última mostra a última página, com exatamente 2 chamadas à API. Com 20 itens ou menos, a paginação não aparece | RNF-10 / CA-12, RS-26 |
| Endereço da busca | "oficina" e "Buscar" levam à página 1 com `texto=oficina` no endereço; voltar do detalhe pelo navegador traz "oficina" de volta ao campo, com a mesma página e o mesmo resultado; o endereço em outra aba mostra a mesma busca | RF-15 / CA-10, RNF-10 / CA-12 |
| Carregando e erro | "Carregando...", anunciado por leitor de tela, enquanto a API não responde; com erro de rede ou 5xx, "Não foi possível carregar. Verifique sua conexão e tente de novo." e o botão "Tentar de novo" | RNF-10 / CA-8 |
| Anúncio do resultado | logo acima da lista, numa região `role="status"`: "2 oportunidades encontradas.", "1 oportunidade encontrada." (o total da busca, `totalElementos`, não o da página); com a lista vazia, a região anuncia a mensagem de lista vazia. Abaixo de 768 px, aplicar rola a página até essa linha, sem tirar o foco do controle | RF-15 / CA-12 |
| Dica do público geral (Fase 6; só apresentação) | com `publicoPrioritario` aplicado no endereço e diferente de `GERAL` (por exemplo, pelo atalho "Oportunidades para mulheres", RF-17 / CA-2) e pelo menos uma oportunidade no resultado: logo abaixo da linha do resultado, fora da região `role="status"`, a frase "Veja também as oportunidades para o público geral.", inteira como link para o endereço da mesma busca com `publicoPrioritario=GERAL` (mesmo `texto` e mesmo `categoriaId`, sem `pagina`; revisto no `/gate` da Fase 6: antes, sem `publicoPrioritario`). Escolher o link vale como "Buscar": o seletor de público passa a "Público geral", o endereço muda (o voltar do navegador traz a busca com o público de antes), a chamada é a de sempre, com `publicoPrioritario` `GERAL`, e a dica some. Não aparece com `GERAL` aplicado, sem público aplicado, com a lista vazia nem quando o público vem só do texto (`texto=bolsa familia` sem filtro): a tela não sabe que o texto casou com um público | RF-15 / CA-20, RF-17 / CA-2 |
| Só a última resposta | com vários pedidos em andamento, a tela mostra só a resposta do último pedido feito, e descarta as que chegam depois dele fora de ordem | RF-15 / CA-11 |
| Valor inválido no endereço | `publicoPrioritario` fora da lista, `categoriaId` que não é número, `pagina` inválida e `texto` com 1 caractere ou com mais de 80, contados sem os espaços das pontas, são ignorados ao ler o endereço: a busca é feita sem esse filtro, o campo ou o seletor fica vazio e nenhuma mensagem de erro aparece. `cidade`, de um endereço antigo, é ignorada | RF-15 / CA-13 |
| Lista vazia com filtro | a mensagem de RF-15 ("Nenhuma oportunidade encontrada." e as palavras de exemplo, que um teste confere contra os dados de demonstração), **sem botão**; com categoria ou público aplicado, também "Ou limpe os filtros acima." | RF-15 / CA-5 |
| Lista vazia sem filtro | sem nenhum filtro aplicado e sem oportunidade disponível e aberta: "Ainda não há oportunidades abertas. Volte mais tarde."; a região do anúncio do resultado anuncia essa mensagem | RF-15 / CA-5, CA-12 |

## O que saiu deste arquivo

O diagrama 2, "Sugestões de cidade", com `GET /api/oportunidades/cidades`, `sugerirCidades(termo)`
nas três camadas, `get("/api/oportunidades/cidades", parametros)` e o participante
`CampoDeCidade`, foi apagado na busca ampliada (item 21 dos cenários). Saíram com ele as regras
da fatia 4 que só valiam para o filtro `cidade` e para o `termo`: os 400 de `campos.cidade` e de
`campos.termo` e a aplicação da cidade pela escolha de uma sugestão. **A troca do apóstrofo
tipográfico não saiu:** deixou o filtro `cidade` e o `termo`, que não existem mais, e vale para o
`texto` (passo 2a de "O texto, passo a passo"), porque a cidade continua gravada com o apóstrofo
comum ([UC-15](UC-15-criar-oportunidade.md)) e agora é procurada por esse campo.

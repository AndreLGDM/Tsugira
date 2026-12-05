# UC-10 — Buscar oportunidades

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-15 (CA-1 a CA-15), RF-17 (CA-1 a CA-4); RNF-10 (CA-5, CA-6, CA-8, CA-9, CA-12), só na tela |
| Segurança | RS-09, RS-14, RS-16, RS-18, RS-20, RS-22, RS-23, RS-26 |
| Endpoint | `GET /api/oportunidades?cidade=&categoriaId=&publicoPrioritario=&texto=&page=&size=` (`texto`, desde a publicação de teste); `GET /api/oportunidades/cidades?termo=` (sugestões de cidade, fatia 4) |
| Perfil | público |
| Página | `BuscaPage`, com o componente `CampoDeCidade`, da pasta dela (o campo de cidade e as sugestões, diagrama 2) |

A busca mostra só oportunidades **disponíveis e abertas**: de organização `APROVADA`, não
removidas e com prazo igual ou posterior à data do servidor. Esse filtro é feito na consulta ao
banco, não na memória nem no frontend (RS-14). Os quatro filtros (`texto`, `cidade`,
`categoriaId` e `publicoPrioritario`) são opcionais e se combinam; a cidade compara o nome
inteiro, e o texto procura o trecho no título e na descrição, os dois sem diferenciar maiúsculas,
minúsculas nem acentos. A consulta é JPQL com parâmetros nomeados (RS-18). O resultado é paginado e vem do prazo mais próximo para o
mais distante. A resposta não traz dado de nenhum usuário: da organização, só o nome (RS-22). O
atalho "Oportunidades para mulheres" da `HomePage` abre esta página com
`publicoPrioritario=MULHERES` (RF-17 / CA-2); o link "Buscar oportunidades", que a `HomePage`
mostra antes dele desde o `/gate` da fatia 4, abre-a sem filtros (RF-17 / CA-4; só navegação, sem
chamada nova).

Planejamento das lacunas (2026-12-02; fatia 4). O cartão ganha o **local** (ou "Online") e o
**início** (RF-15 / CA-6). A tela mostra 20 itens por página, com "Anterior" e "Próxima"
(RNF-10 / CA-12). O campo de cidade ganha **sugestões**, que vêm de um endpoint novo (diagrama
2), e o botão "Limpar filtros" (RF-15 / CA-8 e CA-9).

**Filtros e página no endereço** (RF-15 / CA-10, RNF-10 / CA-12; fatia 4). O endereço da tela é a
fonte do estado da busca: `/oportunidades?texto=oficina&cidade=Recife&categoriaId=2&publicoPrioritario=MULHERES&pagina=2`
(`texto`, desde a publicação de teste; RF-15 / CA-15),
com `pagina` contada a partir de 1 e ausente na primeira. A `BuscaPage` lê e escreve a consulta com
`useSearchParams` do React Router (conferir na documentação oficial da biblioteca) e monta `parametros` a partir dela, com
`page` igual a `pagina - 1`; a API não muda. Mudar o texto, a cidade, a categoria ou o público, ou escolher
"Limpar filtros", grava o novo filtro e **tira `pagina`** (volta à página 1); trocar de página só
muda `pagina` e mantém os filtros. Cada mudança cria uma entrada no histórico: abrir o detalhe e
usar o botão voltar do navegador devolve a busca com os mesmos filtros no formulário, a mesma
página e os mesmos resultados, e o mesmo endereço aberto em outra aba mostra a mesma busca. Valor
inválido na consulta (`pagina=abc`, `pagina=0`, categoria que não é número) é ignorado: vale a
página 1 ou o filtro vazio, sem erro na tela. Nenhum dado pessoal vai para o endereço (RS-33): só
os filtros da oportunidade; o `texto` é o termo que a pessoa procura nas oportunidades, não é dado
pessoal e vai para o endereço como os outros filtros (RS-33, RF-15 / CA-15). A mesma regra da página no endereço (`?pagina=`) vale para toda lista
paginada ([`05-arquitetura.md`](../../05-arquitetura.md#rotas-do-frontend)).

**Cidade aplicada só pela pessoa** (RF-15 / CA-11; fatia 4). O texto do campo de cidade fica no
estado do formulário: digitar não faz a busca, não muda o endereço e não cria entrada no
histórico; só as sugestões do diagrama 2 aparecem. A cidade é aplicada pelo botão "Buscar", pela
tecla `Enter` no campo (com uma sugestão destacada, `Enter` escolhe a sugestão), ao escolher uma
sugestão e também ao escolher uma categoria ou um público: a categoria e o público, que são
listas, continuam aplicados assim que um valor é escolhido, e levam junto o texto atual do campo
de cidade. Só então o valor vai para o endereço, sem `pagina`, e a busca é feita. Ao aplicar, por
qualquer desses caminhos, a tela tira os espaços das pontas do texto e confere a mesma regra: com
uma única letra ("R"), mostra junto ao campo "A cidade precisa ter pelo menos 2 letras. Digite
mais letras ou apague o campo.", e a API não é chamada nem o endereço muda; com o campo vazio, a
cidade sai do endereço e a busca é feita sem ela. A mensagem some assim que a pessoa volta a
digitar no campo.

**Página além da última** (RNF-10 / CA-12; fatia 4). Se o endereço pede uma página que não existe
mais (`pagina=9` com 2 páginas), a primeira resposta vem sem itens e com `totalPaginas` igual a 2.
Com `pagina` maior que `totalPaginas` e `totalPaginas` de pelo menos 1, a `BuscaPage` troca
`pagina` no endereço pelo valor de `totalPaginas`, substituindo a entrada do histórico (sem criar
outra). A segunda requisição, com `page = totalPaginas - 1`, é a leitura normal do endereço depois
dessa troca, a mesma de qualquer mudança da consulta: não há chamada explícita a mais. A tela
mostra a última página ("Página 2 de 2"), e o teste da `BuscaPage` fixa exatamente 2 chamadas a
`get("/api/oportunidades", parametros)` para `pagina=9` com 2 páginas. Com `totalPaginas` igual a
0, vale a mensagem de lista vazia, sem segunda requisição. O `replace` do `setSearchParams`:
conferir na documentação oficial da biblioteca antes do código. A mesma regra vale para toda lista paginada.

**Fatia 4 (decisões do usuário em 2026-12-03 sobre
[`cenarios/fatia-4.md`](../../cenarios/fatia-4.md); RF-15 / CA-12 e CA-13, RS-16, RS-23).**

- **Apóstrofo.** A cidade é gravada com o apóstrofo comum (U+0027,
  [UC-15](UC-15-criar-oportunidade.md)). Por isso o `OportunidadeService` troca o tipográfico
  (U+2019) pelo comum no filtro `cidade` e no `termo` das sugestões antes de consultar: quem
  digita "Santa Bárbara d’Oeste" no celular encontra a cidade gravada (CO-3). É a única troca: o
  filtro não é normalizado nem tem os espaços aparados pelo servidor.
- **Parâmetro inválido responde 400 com `campos`.** `cidade` ou `termo` fora de 2 a 80
  caracteres, `publicoPrioritario` fora da lista e `categoriaId` que não é número respondem 400
  em `problem+json` com a lista `campos`, a chave igual ao nome do parâmetro e a mensagem fixa em
  português, sem nome de classe nem de tipo (RS-23): "A cidade deve ter de 2 a 80 caracteres.",
  "O termo deve ter de 2 a 80 caracteres." e, para o valor que não converte, "Valor inválido.".
  Antes, o valor que não convertia saía no formato padrão, sem `campos`.
- **Sugestões sem repetição.** `sugerirCidades` agrupa pelo agrupamento da coluna
  `oportunidade.cidade` (`GROUP BY`): "Recife" e "RECIFE" saem uma vez só, e o limite de 10 conta
  cidades, não linhas (RF-15 / CA-8).
- **Valor inválido no endereço da tela** é ignorado pela `BuscaPage`, que nem o envia
  (RF-15 / CA-13): o 400 acima é a resposta a quem chama a API direto.

**Filtro de texto, "O que você procura?"** (pedido do usuário em 2026-12-05, na publicação de
teste; RF-15 / CA-14, a API, e CA-15, a tela; RS-16, RS-18, RS-23, RS-26). Nenhum endpoint, DTO
nem classe novos: `OportunidadeController.buscar`, `OportunidadeService.buscar` e
`OportunidadeRepository.buscarDisponiveisAbertas` ganham o parâmetro `texto`.

- **Parâmetro `texto`, opcional.** Ausente, a busca é feita sem esse filtro. Presente, o
  `OportunidadeService` tira os espaços das pontas com `UsuarioService.aparar(texto)` (o corte das
  pontas do projeto: espaços e U+00A0, em tempo linear) e confere o tamanho **do texto aparado**:
  com menos de 2 ou mais de 80 caracteres, lança
  `CampoInvalidoException("texto", "O texto da busca deve ter de 2 a 80 caracteres.")`, antes de
  qualquer consulta, e o `ApiExceptionHandler.tratarCampoInvalido`, que já existe, responde 400
  com `campos.texto`. Entram na recusa "a", " a ", o texto só de espaços, o parâmetro presente e
  vazio (`texto=`) e o texto de 81 caracteres; 80 caracteres são aceitos, também quando vêm com
  espaços nas pontas.
- **O UC-10 não apara a `cidade`, mas apara o `texto`.** A `cidade` continua conferida no valor
  recebido, pelo `@Size` do parâmetro no controller, e só tem o apóstrofo trocado. O `texto`
  **não leva `@Size` no controller**: o `@Size` contaria o valor recebido, e o critério conta o
  texto aparado (" a " tem 3 caracteres recebidos e 1 aparado). Por isso a conferência do `texto`
  é uma só, no service, com uma mensagem só. O valor recebido não tem teto próprio: é limitado
  pelo tamanho máximo da linha de requisição do servidor, e o corte das pontas é linear (RS-16).
- **Ordem dos 400.** O controller confere `cidade`, `categoriaId` e `publicoPrioritario` antes de
  chamar o service: com um deles inválido no mesmo pedido, a resposta traz só o campo dele, sem
  `campos.texto`.
- **A consulta.** Com o texto aparado, `buscarDisponiveisAbertas` exige que `titulo` **ou**
  `descricao` contenha o trecho (`LIKE` com o trecho no meio), e `%`, `_` e o caractere de escape
  do trecho contam como texto, pela cláusula `ESCAPE`, como em
  `UsuarioRepository.listarComFiltros` ([UC-31](UC-31-listar-usuarios.md)) e em `sugerirCidades`
  (RS-18). A comparação usa o agrupamento das duas colunas, `utf8mb4_0900_ai_ci`, o padrão da
  tabela `oportunidade` desde a V1 (`titulo VARCHAR(120)` e `descricao VARCHAR(2000)`, sem
  agrupamento próprio): "INFORMATICA" encontra "informática". O texto só é aparado: não é
  normalizado, nem tem o apóstrofo trocado. A ordem (`prazo`, `id`) e a paginação não mudam
  (RS-26).
- **Sem índice novo e sem migração.** O `LIKE` com o trecho no meio não usa índice comum, e um
  índice de texto completo mudaria a regra de comparação (palavras inteiras, e não trecho). A
  consulta continua limitada pelas condições de disponibilidade e pelo prazo, e a resposta, pela
  página. É a exceção à regra "índice em toda coluna de filtro da busca pública".
- **Um só `%` ou `_`** tem 1 caractere e cai na regra do tamanho (400). O curinga como texto é
  conferido com 2 caracteres ou mais: `texto=%25%25` (`%%`) e `texto=__` respondem 200 com lista
  vazia, com os dados dos critérios.
- **Na tela**, o campo "O que você procura?" é o primeiro do formulário e é aplicado como a
  cidade: só por "Buscar", `Enter`, sugestão de cidade ou escolha de categoria ou de público. A
  tela confere a mesma regra antes de chamar a API e ignora o valor inválido do endereço: o 400 em
  `campos.texto` é a resposta a quem chama a API direto.

## 1. Buscar, com filtros e paginação

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as BuscaPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    Note over U,P: digitar no campo "O que você procura?" ou no de cidade não busca, não muda o endereço nem o histórico: só as sugestões de cidade do diagrama 2 (RF-15 / CA-11, CA-15)
    U->>P: abre a busca (também pelo voltar do navegador ou por um endereço com consulta), aplica o texto e a cidade ("Buscar", Enter ou sugestão de cidade), escolhe categoria ou público (que aplicam também o que está nos campos de texto e de cidade), troca de página ou escolhe "Limpar filtros"
    alt ao aplicar, sem os espaços das pontas, o campo "O que você procura?" tem 1 caractere ou mais de 80 (RF-15 / CA-15), ou o de cidade tem uma única letra (RF-15 / CA-11)
        P-->>U: junto a cada campo inválido, a mensagem dele, "O texto da busca deve ter de 2 a 80 caracteres." ou "A cidade precisa ter pelo menos 2 letras. Digite mais letras ou apague o campo.", sem chamar a API e sem mudar o endereço, e o foco vai para o primeiro campo inválido
        Note over U,P: a mensagem de um campo some quando a pessoa volta a digitar nele
    else filtros aplicados
        Note over P: o endereço guarda texto, cidade, categoriaId, publicoPrioritario e pagina (RF-15 / CA-10, CA-15), campo de texto ou de cidade vazio ao aplicar tira o filtro dele do endereço, mudar filtro ou "Limpar filtros" tira pagina (página 1), e trocar de página mantém os filtros
        P->>P: lê a consulta do endereço e monta parametros, com page = pagina - 1
        P->>A: get("/api/oportunidades", parametros)
        A->>SEG: GET /api/oportunidades
        SEG->>C: buscar(cidade, categoriaId, publicoPrioritario, texto, pageable)
        alt publicoPrioritario fora da lista, categoriaId não numérico ou cidade fora de 2 a 80 caracteres (RS-16, RS-23)
            C-->>A: 400 com campos
        else parâmetros aceitos pelo controller
            C->>S: buscar(cidade, categoriaId, publicoPrioritario, texto, pageable)
            Note over S: o texto, quando vem, tem as pontas aparadas com aparar(texto), e o tamanho é contado depois disso (RF-15 / CA-14)
            alt texto presente e, depois de aparado, com menos de 2 ou mais de 80 caracteres (RF-15 / CA-14, RS-16, RS-23)
                S-->>C: CampoInvalidoException
                C-->>A: 400 com campos.texto e "O texto da busca deve ter de 2 a 80 caracteres."
            else texto ausente ou, depois de aparado, de 2 a 80 caracteres
                Note over S: na cidade, troca U+2019 por U+0027 (CO-3), sem aparar
                S->>ROP: buscarDisponiveisAbertas(cidade, categoriaId, publicoPrioritario, texto, hoje, pageable)
                ROP->>DB: SELECT oportunidade de organização APROVADA, não removida, com prazo a partir de hoje e, com texto, com titulo ou descricao contendo o trecho (LIKE com ESCAPE), ORDER BY prazo, id
                S-->>C: página de OportunidadeResponse
                C-->>A: 200 página de OportunidadeResponse
                A-->>P: página de oportunidades
                alt pagina além da última: pagina maior que totalPaginas, e totalPaginas de pelo menos 1 (RNF-10 / CA-12)
                    P->>P: troca pagina no endereço por totalPaginas, substituindo a entrada do histórico
                    Note over P,DB: a troca do endereço leva à leitura normal da consulta (o passo "lê a consulta do endereço" acima), que faz a segunda requisição, com page = totalPaginas - 1, pelo mesmo percurso até o 200, sem chamada explícita a mais: pagina=9 com 2 páginas são exatamente 2 chamadas a get
                    P-->>U: os cartões da última página e "Página 2 de 2"
                else nenhum resultado, com algum filtro aplicado (RF-15 / CA-5)
                    P-->>U: "Nenhuma oportunidade encontrada. Tente mudar os filtros." e, logo abaixo, o único "Limpar filtros" da tela
                else nenhum resultado, sem filtro aplicado (RF-15 / CA-5)
                    P-->>U: "Ainda não há oportunidades abertas. Volte mais tarde.", sem "Limpar filtros"
                else há resultados em uma só página
                    P-->>U: um cartão por oportunidade, sem paginação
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
| 200 | sempre que os filtros são válidos, inclusive com lista vazia | RF-15 / CA-1 a CA-5 |
| 200 | com `texto` de 2 a 80 caracteres depois de aparado: só as oportunidades disponíveis e abertas cujo título **ou** descrição contém o trecho, sem diferenciar maiúsculas, minúsculas nem acentos, na ordem do prazo e combinado com os outros filtros. Com os dados de RF-15: `texto=oficina` traz O2 (O4, encerrada, não); `texto=INFORMATICA`, O3; `texto=certidao`, O1 (trecho só da descrição); `texto=gratuit`, O1 e O3, nessa ordem; `texto=%20oficina%20`, o mesmo de "oficina"; com cidade "Recife" e público `MULHERES`, `texto=oficina` traz só O2, e com cidade "São Paulo", lista vazia. `%`, `_`, aspas e o caractere de escape contam como texto: `texto=%25%25` e `texto=__` trazem lista vazia. `texto` ausente: sem esse filtro | RF-15 / CA-14, RS-16, RS-18 |
| 400 `campos` | filtro inválido: `cidade` com 1 ou com 81 caracteres (`campos.cidade`), `publicoPrioritario=XYZ` (`campos.publicoPrioritario`), `categoriaId=abc` (`campos.categoriaId`); o corpo não tem nome de classe nem de tipo | RF-15 / CA-7, RS-16, RS-23 |
| 400 `campos.texto` e "O texto da busca deve ter de 2 a 80 caracteres." | `texto` presente e, **depois de aparado**, com menos de 2 ou mais de 80 caracteres: "a", " a ", só espaços, `texto=` vazio e 81 caracteres; com 80 caracteres, 200. Conferido no service (`CampoInvalidoException`), sem consultar o banco; a resposta não repete o texto recebido | RF-15 / CA-14, RS-16, RS-23 |

`size` acima de 50 é atendido com 50; sem parâmetros, a página tem 20 itens; o `sort` do cliente
é ignorado, e a ordem é sempre a do prazo, também com `texto` (RS-26). Texto com
aspas ou comandos SQL no filtro de cidade ou no de texto é tratado como texto e devolve lista
vazia (RS-18). Os dois 400 usam o que o `ApiExceptionHandler` já faz para parâmetro inválido e
para `CampoInvalidoException`: nenhum tratador novo. A conferir no teste, antes do código: o
parâmetro presente e vazio (`texto=`) chega ao controller como texto vazio, e não como nulo (é o
que faz dele um 400, e não uma busca sem filtro); e a expressão `escape` do Spring Data com o
parâmetro nulo, na forma que `UsuarioRepository.listarComFiltros` já usa nesta branch.

Na tela (`BuscaPage`):

| Regra | Como | Critério |
|---|---|---|
| Cartão | título, nome da organização, categoria, público prioritário, modalidade, cidade e UF, local, início, prazo e vagas. Quando a modalidade é `ONLINE`, `local` vem nulo e o cartão mostra "Online" no lugar do endereço. Público e modalidade aparecem com os textos de tela, e as datas, como "31/12/2026" e "05/01/2027 às 14:00" | RF-15 / CA-6, RF-11 / CA-7, RNF-10 / CA-5, CA-6 |
| Selo | "Para mulheres" quando o público é `MULHERES`; é texto, não só cor | RF-17 / CA-1, CA-3 |
| Paginação | a página não envia `size`: vale o padrão de 20 da API. Com `totalPaginas` maior que 1, o `Pagination` mostra "Página 1 de 2", "Anterior" (desabilitado na primeira) e "Próxima" (desabilitado na última); trocar de página muda `pagina` no endereço, envia `page` e mantém os filtros. Depois de "Próxima" ou "Anterior", o foco vai para o título da lista de resultados, no topo dela, cujo texto anunciado inclui "Página N de M", e a tela rola até o início da lista (revisto pelo usuário em 2026-12-04, na fatia 5; antes, o foco ia para o texto "Página N de M", junto dos botões; o `Pagination` recebe a prop `titulo`, [`classes.md`](../classes.md#componentes-reutilizáveis)). `pagina` além da última mostra a última página: a troca de `pagina` no endereço (com `replace`) leva à segunda requisição pela leitura normal do endereço, sem chamada explícita a mais; `pagina=9` com 2 páginas faz exatamente 2 chamadas à API. Com 20 itens ou menos, a paginação não aparece | RNF-10 / CA-12, RS-26 |
| Endereço da busca | na página 2 da busca por "Recife", o endereço contém a cidade e `pagina=2`; escolher "Recife" estando na página 2 sem filtros volta a "Página 1 de 2"; o mesmo ao mudar categoria, público ou "Limpar filtros"; voltar do detalhe pelo navegador mostra "Recife" no campo, "Página 2 de 2" e os mesmos resultados; o endereço em outra aba mostra a mesma busca. Com o texto (publicação de teste): "oficina" e "Buscar" levam à página 1 com `texto=oficina` no endereço; voltar do detalhe de O2 pelo navegador traz "oficina" de volta ao campo, com o mesmo resultado, e o endereço em outra aba mostra a mesma busca | RF-15 / CA-10, CA-15, RNF-10 / CA-12 |
| Campo "O que você procura?" (publicação de teste) | o **primeiro** campo do formulário, antes de cidade, categoria e público, com esse rótulo visível; campo de texto comum, sem sugestões e sem `maxLength` (o que passa de 80 vira o erro do campo). O valor fica no estado do formulário, como o da cidade, e vai em `parametros.texto` só quando aplicado; o que vem do endereço aparece como texto do campo, nunca como HTML (RS-20) | RF-15 / CA-15, RS-20 |
| Aplicar o texto (publicação de teste) | digitar "oficina" letra a letra não busca, não muda o endereço e não cria entrada no histórico. Aplicam o texto o botão "Buscar", `Enter` no campo e a escolha de uma sugestão de cidade, de uma categoria ou de um público, que levam junto o texto atual, sem os espaços das pontas. Com 1 caractere ("a") ou com mais de 80, a tela mostra junto ao campo "O texto da busca deve ter de 2 a 80 caracteres." (`erro` do `FormField`), não chama a API, não muda o endereço e leva o foco ao campo; a mensagem some quando a pessoa volta a digitar nele. Com a cidade também inválida, cada campo mostra a sua mensagem, e o foco vai para o de texto, o primeiro. Com o campo apagado ou só com espaços, aplicar tira `texto` do endereço e busca sem ele | RF-15 / CA-15, CA-11 |
| Limpar filtros | o botão só aparece com algum filtro aplicado; acionado, esvazia texto, cidade, categoria e público, tira os filtros e a página do endereço e busca de novo, sem parâmetros. Com a lista vazia, o botão do formulário não aparece: fica só o de baixo da mensagem (linha "Lista vazia com filtro") | RF-15 / CA-9, CA-10, CA-5 |
| Campo de cidade | `autocomplete="off"`, para o preenchimento do navegador não cobrir a lista de sugestões | RNF-10 / CA-9, RF-15 / CA-8 |
| Aplicar a cidade | digitar "Recife" letra a letra não busca, não muda o endereço e não cria entrada no histórico; "Buscar", `Enter` ou a escolha de uma sugestão aplicam a cidade e buscam, e escolher uma categoria ou um público também aplica o texto atual do campo. Ao aplicar, a tela tira os espaços das pontas: "R" (ou " R ") mostra "A cidade precisa ter pelo menos 2 letras. Digite mais letras ou apague o campo." junto ao campo (`erro` do `FormField`), sem chamar a API e sem mudar o endereço, também quando a aplicação vem da categoria ou do público (a escolha continua marcada no seletor e é aplicada junto na próxima aplicação válida, e o foco vai para o campo de cidade); o campo vazio tira a cidade do endereço e busca sem ela; a mensagem some quando a pessoa volta a digitar no campo. "Manaus", sem sugestão, com "Buscar": a busca é feita e mostra a mensagem de lista vazia | RF-15 / CA-11 |
| Carregando e erro | "Carregando...", anunciado por leitor de tela, enquanto a API não responde; com erro de rede ou 5xx, "Não foi possível carregar. Verifique sua conexão e tente de novo." e o botão "Tentar de novo" | RNF-10 / CA-8 |
| Anúncio do resultado (fatia 4) | logo acima da lista, numa região `role="status"`: "2 oportunidades encontradas.", "1 oportunidade encontrada." (o total da busca, `totalElementos`, não o da página); com a lista vazia, a região anuncia a mensagem de lista vazia. Abaixo de 768 px, a aplicação por "Buscar", `Enter` ou sugestão rola a página até essa linha, sem tirar o foco do controle; a escolha de categoria ou de público não rola | RF-15 / CA-12 |
| Só a última resposta (fatia 4) | categoria e público são aplicados a cada valor escolhido, inclusive a cada passo das setas no seletor, sem mover o foco; com vários pedidos em andamento, a tela mostra só a resposta do último pedido feito, e descarta as que chegam depois dele fora de ordem | RF-15 / CA-11 |
| Valor inválido no endereço (fatia 4) | `cidade` com 1 ou com mais de 80 caracteres, `publicoPrioritario` fora da lista, `categoriaId` que não é número e `pagina` inválida são ignorados ao ler o endereço: a busca é feita sem esse filtro, o campo ou o seletor fica vazio e nenhuma mensagem de erro aparece; os filtros válidos são aplicados. O mesmo vale para `texto` com 1 caractere ou com mais de 80, contados sem os espaços das pontas (publicação de teste) | RF-15 / CA-13, CA-15 |
| Lista vazia com filtro (fatia 4; revisto em 2026-12-05) | "Nenhuma oportunidade encontrada. Tente mudar os filtros." e, logo abaixo da mensagem, **um só** "Limpar filtros": com a lista vazia, o botão do formulário não aparece, e a tela nunca mostra dois (antes, os dois apareciam). O texto aplicado conta como filtro. Só apresentação: nenhuma chamada muda | RF-15 / CA-5, CA-9 |
| Lista vazia sem filtro (`/gate` da fatia 4) | sem nenhum filtro aplicado e sem oportunidade disponível e aberta: "Ainda não há oportunidades abertas. Volte mais tarde.", sem "Tente mudar os filtros." e sem "Limpar filtros"; a região do anúncio do resultado anuncia essa mensagem | RF-15 / CA-5, CA-12 |
| Sugestões (fatia 4) | pelo componente `CampoDeCidade`: o campo de cidade e a lista seguem o padrão ARIA de caixa de combinação (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant` e a lista com `role="listbox"`), operável por setas, `Enter` e `Esc` | RF-15 / CA-8, RNF-02 |

## 2. Sugestões de cidade

Endpoint novo, **público**: `GET /api/oportunidades/cidades?termo=`. Devolve até 10 nomes de
cidade, em ordem alfabética, tirados só das oportunidades disponíveis e abertas (o mesmo filtro da
busca, RS-14) e que **começam** com o termo. A comparação usa o agrupamento da coluna
`oportunidade.cidade`, o mesmo do filtro da busca: "rec" encontra "Recife" e "sao" encontra "São
Paulo", e toda sugestão escolhida encontra resultado na busca. O termo tem de 2 a 80 caracteres,
como o filtro `cidade`: com um só caractere, a tela não chama a API e não mostra lista. A resposta
é uma lista de textos, sem dado de pessoa nem de organização.

Quem chama a API aqui é o **`CampoDeCidade`**, componente da pasta da `BuscaPage`
([contrato](../classes.md#frontend-páginas-serviços-e-chamadas)): ele renderiza o campo e a lista,
no padrão de caixa de combinação, e chama `oportunidadeService.sugerirCidades(termo)`. O texto do
campo fica na página, que o recebe por `aoMudar(texto)` e o devolve na prop `valor`; a sugestão
escolhida volta à página por `aoEscolher(cidade)`, e é a página que aplica a cidade e busca
(diagrama 1). Só a resposta do último pedido vale; se o pedido falha, o campo fica sem sugestões,
sem mensagem, e a busca continua valendo.

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as BuscaPage
    participant CC as CampoDeCidade
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    U->>CC: digita no campo de cidade
    CC->>P: aoMudar(texto)
    P-->>CC: valor, o texto do campo
    alt menos de 2 caracteres, sem os espaços das pontas, ou texto que acabou de vir de uma sugestão escolhida
        CC-->>U: nenhuma lista, sem chamar a API
    else 2 caracteres ou mais
        CC->>A: get("/api/oportunidades/cidades", parametros)
        A->>SEG: GET /api/oportunidades/cidades
        SEG->>C: sugerirCidades(termo)
        alt termo ausente ou fora de 2 a 80 caracteres (RS-16)
            C-->>A: 400 com campos
        else termo válido
            C->>S: sugerirCidades(termo)
            Note over S: no termo, troca U+2019 por U+0027 (CO-3)
            S->>ROP: sugerirCidades(termo, hoje, pageable)
            ROP->>DB: SELECT cidade de oportunidade disponível e aberta que começa com o termo, GROUP BY cidade, ORDER BY cidade, até 10
            S-->>C: lista de nomes de cidade
            C-->>A: 200 lista de nomes de cidade
            A-->>CC: sugestões
            CC-->>U: lista de sugestões junto ao campo
            opt a pessoa escolhe uma sugestão, com clique ou com as setas e Enter
                CC->>P: aoEscolher(cidade)
                P->>P: preenche o campo de cidade
                P->>A: get("/api/oportunidades", parametros)
                Note over P,A: segue o diagrama 1, com o filtro cidade e com o texto atual do campo "O que você procura?" (RF-15 / CA-15)
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | lista com zero a 10 nomes de cidade, em ordem alfabética, sem repetir a cidade que só difere em maiúsculas ou acentos | RF-15 / CA-8 |
| 400 `campos.termo` | termo ausente, com 1 caractere ou com mais de 80: "O termo deve ter de 2 a 80 caracteres." | RS-16, RS-23 |

Do grupo de cidades que o agrupamento iguala ("Recife" e "RECIFE"), a sugestão traz uma grafia, a
que o banco devolver; como toda cidade é gravada normalizada e com o apóstrofo comum
([UC-15](UC-15-criar-oportunidade.md)), as grafias de um grupo só diferem em maiúsculas e
acentos, e qualquer uma delas encontra todas na busca.

O termo é tratado como texto: `%` e `_` não funcionam como curinga, e aspas ou comandos SQL não
mudam a consulta, que é JPQL com parâmetros nomeados (RS-18). O limite de 10 é fixo no service
(`PageRequest.of(0, 10)`): o cliente não escolhe tamanho nem ordem (RS-26). As sugestões aparecem
como texto, nunca como HTML (RS-20). A lista de sugestões é operável por teclado e anunciada a
leitores de tela (RNF-02).

**Operação pública nova.** O par `GET /api/oportunidades/cidades` já está na lista fechada do
[RS-09](../../03-seguranca.md#rs-09) (acrescentado com os diagramas das lacunas, antes do código
da fatia 4, como o requisito exige), com as regras de resposta e os testes dele. Ele não se sobrepõe a nenhuma operação protegida
([ADR-018](../../decisoes/ADR-018-desenho-das-rotas.md)): o caminho só casa com o padrão de
`GET /api/oportunidades/{id}`, que também é público. Conferir na documentação oficial da biblioteca antes do código: a
cláusula `ESCAPE` do `LIKE` em JPQL e o limite de resultados em consulta com `GROUP BY` (antes da
fatia 4, `DISTINCT`).

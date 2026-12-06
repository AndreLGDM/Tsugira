# UC-11 — Ver detalhe da oportunidade

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-16 (CA-1 a CA-15 e CA-17), RF-17 (CA-1), RF-08 (CA-5), RF-13 (CA-7), RF-14 (CA-1), RF-04 (CA-8), RF-19 (CA-10), RF-18 (CA-1, CA-2, CA-4: a ação do `ADMIN`), RF-31 (CA-1 a CA-3, desejável); RNF-08 (CA-4: o aviso de oportunidade fictícia, busca ampliada); RNF-10 (CA-5, CA-6, CA-14), só na tela |
| Segurança | RS-09, RS-14, RS-20, RS-21, RS-22, RS-23, RS-48, RS-52, RS-56 |
| Endpoint | `GET /api/oportunidades/{id}` |
| Perfil | público |
| Página | `OportunidadeDetalhePage`, com o componente `InscricaoNoDetalhe`, da pasta dela (a área de inscrição do `CIDADAO`); também `OportunidadeFormPage`, para carregar a edição |

**Cidade pela lista do IBGE (2026-12-06; decisão D de
[`cenarios/cidade-ibge.md`](../../cenarios/cidade-ibge.md); RS-57; RF-16 / CA-17).** Nenhuma
chamada, consulta nem assinatura muda. O `OportunidadeDetalheResponse` continua com os mesmos
campos: **não** traz `cidadeForaDaLista` nem o código do IBGE, e `cidade` pode vir nula na
oportunidade `ONLINE` sem cidade. Na tela, o detalhe da `ONLINE`, com ou sem cidade gravada, não
tem a linha "Local" nem a linha "Cidade" (nem cidade, nem UF), e "Online" aparece uma vez só, na
linha "Modalidade" (só apresentação; decisão da rodada 1 do `/gate` desta etapa: antes, "Online"
ficava no lugar do local, da cidade e da UF). A `OportunidadeFormPage`, que usa esta resposta
para preencher a edição, lê a marca em outra chamada, só da dona ([UC-17](UC-17-editar-oportunidade.md),
[UC-19](UC-19-listar-inscricoes-da-oportunidade.md)).

**Busca ampliada: oportunidade de demonstração (decisão do usuário em 2026-12-05, itens 1 e 2 de
[`cenarios/busca-ampliada.md`](../../cenarios/busca-ampliada.md);
[ADR-044](../../decisoes/ADR-044-busca-ampliada.md); RS-56, RNF-08).** O
`OportunidadeDetalheResponse` ganha o booleano `demonstracao`, verdadeiro quando o e-mail da conta
responsável pela organização dona está em `DemoInicializador.EMAILS_DA_DEMONSTRACAO`, a lista
fixa dos e-mails da carga de demonstração ([UC-34](UC-34-carregar-dados-de-demonstracao.md)). É
calculado pelo `OportunidadeService.detalhar` a cada leitura, do mesmo jeito que na busca
([UC-10](UC-10-buscar-oportunidades.md)): nunca é lido da requisição nem gravado, não depende de
`DEMO_ATIVA` e vale também para o que a conta de demonstração publicar depois da carga. Não custa
consulta (`Organizacao.usuario` chega carregado com a organização), e a resposta continua sem
nenhum dado do responsável: o e-mail só é comparado no servidor (RS-22). A chamada, o método e a
consulta do detalhe não mudam. A inscrição em oportunidade de demonstração **não é bloqueada**
(pergunta A dos cenários): a tela avisa.

| Na tela (busca ampliada) | Como | Critério |
|---|---|---|
| Aviso de oportunidade fictícia | com `oportunidade.demonstracao` verdadeiro, "Oportunidade fictícia, criada para demonstração." aparece **duas vezes**: junto do local e junto da área de inscrição ("Inscrever-se", o texto de inscrição já feita ou "Inscrições encerradas"), para quem rola direto até o botão a 360 px. Com falso, nada aparece, e a inscrição não é bloqueada. É apresentação: nenhuma chamada nova | RNF-08 / CA-4, RS-56 |
| Onde estou e foco | "Buscar oportunidades", no cabeçalho, leva `aria-current="true"` no detalhe (não `page`), e o foco vai para o `h1` ao abrir pelo cartão. Só apresentação, sem diagrama | RNF-10, RNF-02 |

**Fatia 6: selo "CNPJ verificado"
([ADR-039](../../decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), corte mínimo; RS-52;
RF-16 / CA-14 e CA-15).** O `OportunidadeDetalheResponse` ganha um campo, `cnpjConferidoEm`
(`LocalDate`, nulo quando não há selo), e **nunca** o número do CNPJ. O selo é calculado pelo
servidor a cada leitura, nunca recebido de quem chama: o `OportunidadeService.detalhar`, quando a
organização tem CNPJ, busca a última decisão dela
(`DecisaoOrganizacaoRepository.buscarUltimasPorOrganizacao`, a consulta do
[UC-25](UC-25-listar-organizacoes.md)) e pergunta a `DecisaoOrganizacao.confereCnpj(String cnpj)`,
que só devolve verdadeiro quando a decisão é `APROVADA`, tem `CNPJ_CONFERIDO` entre as
conferências e a cópia do CNPJ dela é igual ao CNPJ passado, o gravado agora na organização. Com
verdadeiro, `cnpjConferidoEm` é a data de `decididoEm`; senão, nulo. Por isso não há selo na
aprovação sem `CNPJ_CONFERIDO`, na aprovação anterior à fatia 6 (sem cópia), na organização sem
CNPJ nem depois que a organização troca o CNPJ ([UC-14](UC-14-editar-perfil-da-organizacao.md)):
some na leitura seguinte, sem gravação nenhuma. A busca ([UC-10](UC-10-buscar-oportunidades.md)) e
o cartão não trazem o selo nem o número.

| Na tela (fatia 6) | Como | Critério |
|---|---|---|
| Selo | no `DadosDaOportunidade`, junto do nome da organização, só com `oportunidade.cnpjConferidoEm` preenchido: ícone decorativo (`aria-hidden="true"`), o texto "CNPJ verificado" e o complemento "conferido na Receita em 01/12/2026" (data por `formatarData`), em verde com contraste AA e legível sem cor. Sem o campo, nada aparece no lugar. É apresentação: nenhuma chamada nova | RF-16 / CA-14, RNF-02 |
| Número | nenhuma resposta desta rota nem da busca traz o CNPJ; o teste confere a ausência da chave `cnpj` no corpo | RF-16 / CA-15, RS-22, RS-52 |

O detalhe só existe para oportunidade **disponível**: a removida e a de organização não aprovada
respondem 404, igual a um identificador que não existe (RS-14). A oportunidade encerrada continua
visível, com "Inscrições encerradas" no lugar do botão. A resposta é igual para todos: não diz
quem está logado nem traz dado de usuário (RS-22,
[ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md)). Quando quem abre
a página é um `CIDADAO`, a tela faz uma segunda chamada, protegida, para saber se ele já está
inscrito (RF-16 / CA-3): é o [UC-22](UC-22-listar-minhas-inscricoes.md) com o filtro
`oportunidadeId`, feita pelo componente `InscricaoNoDetalhe` (adiante). Com o RF-31 construído
(desejável), a página faz também uma terceira, protegida, para
saber se ele já denunciou a oportunidade (RF-31 / CA-2): `GET /api/denuncias/minha`, desenhada no
[UC-39](UC-39-denunciar-oportunidade.md). O detalhe público não pode trazer esse dado, porque não
sabe quem está logado (ADR-016).

Planejamento das lacunas (2026-12-02). O `OportunidadeDetalheResponse` ganha `local` e `inicio`,
e a página os mostra (RF-16 / CA-1; fatia 4). O visitante que escolhe "Inscrever-se" volta a este
detalhe depois de entrar (RF-04 / CA-8). A chamada e as respostas são as mesmas de antes.

**Fatia 4 (decisões do usuário em 2026-12-03 sobre
[`cenarios/fatia-4.md`](../../cenarios/fatia-4.md); RF-16 / CA-7 a CA-10, RS-48).** O
`OportunidadeDetalheResponse` ganha `criadaEm` e `editadaEm`, as datas gravadas pelo servidor na
publicação e na última edição aceita ([UC-15](UC-15-criar-oportunidade.md),
[UC-17](UC-17-editar-oportunidade.md)); `editadaEm` é nulo na oportunidade nunca editada. São
dados públicos, e os únicos campos de controle que a resposta ganha: a chave do título, `removida`
e o registro de remoção nunca saem aqui (RS-22). O `id` que não é número responde 400 no formato
do RS-23, com `campos.id` e a mensagem fixa em português, sem nome de classe nem de tipo. A
chamada, o método e a consulta não mudam.

**Fatia 5 (decisões do usuário em 2026-12-04 sobre
[`cenarios/fatia-5.md`](../../cenarios/fatia-5.md), item 11; RF-16 / CA-11).** A conferência da
própria inscrição ([UC-22](UC-22-listar-minhas-inscricoes.md)) passa a ser feita para todo
`CIDADAO`, também na oportunidade encerrada: quem se inscreveu antes do fim do prazo vê
"Inscrições encerradas" e "Você já está inscrito nesta oportunidade." (RF-16 / CA-11). **A
resposta, o método e a consulta do detalhe não mudam:** o `OportunidadeDetalheResponse` não diz se
a oportunidade tem inscrição aceita, porque o detalhe é público e igual para todos (RS-22,
ADR-016). A tela de edição lê esse dado da lista de inscrições, que só a organização dona acessa
([UC-17](UC-17-editar-oportunidade.md), [UC-19](UC-19-listar-inscricoes-da-oportunidade.md)).

**Quem faz a conferência (rodada 1 do `/gate` da fatia 5).** Com o detalhe carregado e o perfil
`CIDADAO`, a `OportunidadeDetalhePage` renderiza o **`InscricaoNoDetalhe`**, componente da pasta
dela ([contrato](../classes.md#frontend-páginas-serviços-e-chamadas)), e é ele, e não a página,
que chama `inscricaoService.listarMinhas(parametros)`, com `parametros` igual a
`{ oportunidadeId }`, ao montar e em "Tentar de novo". É ele também que mostra a área de
inscrição: "Carregando...", "Inscrever-se", "Você já está inscrito nesta oportunidade." e o
formulário do [UC-21](UC-21-inscrever-se.md). "Inscrições encerradas" continua na página. O
componente não devolve nada à página.

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as OportunidadeDetalhePage
    participant I as InscricaoNoDetalhe
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant ROP as OportunidadeRepository
    participant RDG as DecisaoOrganizacaoRepository
    participant DB as MySQL
    U->>P: abre o detalhe de uma oportunidade
    P->>A: get("/api/oportunidades/{id}")
    A->>SEG: GET /api/oportunidades/{id}
    SEG->>C: detalhar(id)
    C->>S: detalhar(id)
    S->>ROP: findByIdAndRemovidaFalseAndOrganizacaoStatus(id, StatusOrganizacao.APROVADA)
    ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false AND status da organização = APROVADA
    alt não existe, foi removida ou a organização não está aprovada (RS-14)
        S-->>C: NaoEncontradoException
        C-->>A: 404
        A-->>P: erro 404
        P-->>U: "Oportunidade não encontrada."
    else disponível
        opt a organização tem CNPJ (fatia 6, RS-52, RF-16 / CA-14)
            S->>RDG: buscarUltimasPorOrganizacao(organizacaoIds)
            RDG->>DB: SELECT decisao_organizacao, a mais recente da organização, com as conferências
            S->>S: confereCnpj(cnpj) da última decisão, e cnpjConferidoEm é a data dela ou nulo
        end
        Note over S: demonstracao é verdadeiro quando o e-mail do responsável pela organização dona está em DemoInicializador.EMAILS_DA_DEMONSTRACAO, sem consulta a mais e sem ler nada da requisição (RS-56)
        S-->>C: OportunidadeDetalheResponse, com cnpjConferidoEm e demonstracao, sem o número do CNPJ e sem dado do responsável
        C-->>A: 200 OportunidadeDetalheResponse
        A-->>P: oportunidade, com o selo "CNPJ verificado" junto do nome da organização quando cnpjConferidoEm vem preenchido, e com "Oportunidade fictícia, criada para demonstração." junto do local e do botão quando demonstracao é verdadeiro
        opt quem está logado é CIDADAO, com a oportunidade aberta ou encerrada (fatia 5)
            P->>I: monta o componente, com oportunidade, usuario e focarBotao
            I-->>U: "Carregando..." na área do botão
            I->>A: get("/api/inscricoes/minhas", parametros)
            A-->>I: página com zero ou uma inscrição (UC-22)
        end
        opt quem está logado é CIDADAO e o RF-31 foi construído (desejável)
            P->>A: get("/api/denuncias/minha", parametros)
            A-->>P: MinhaDenunciaResponse, com denunciou verdadeiro ou falso (UC-39, diagrama 2)
        end
        P-->>U: dados completos, aviso contra golpe e a ação cabível
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | oportunidade disponível, aberta ou encerrada, com `criadaEm` e `editadaEm` e, desde a busca ampliada, com `demonstracao` | RF-16 / CA-1, CA-4, CA-10; RS-48, RS-56 |
| 400 | `id` que não é número: `campos.id` com "Valor inválido.". Desde a busca ampliada, é também a resposta de `GET /api/oportunidades/cidades`, operação que deixou de existir ([UC-10](UC-10-buscar-oportunidades.md)): o caminho só casa com esta rota, e `cidades` não é número | RS-09, RS-16, RS-23 |
| 404 | não existe, foi removida ou a organização deixou de estar aprovada | RF-16 / CA-5, RF-08 / CA-5, RF-14 / CA-1, RS-14 |

O que a página mostra a partir da resposta e da sessão, sem outra regra no backend:

| Situação | O que aparece | Critério |
|---|---|---|
| sempre | "As oportunidades do Tsugira são gratuitas: você não precisa pagar nada. Desconfie de quem pedir pagamento, senha ou foto de documento."; com a modalidade `PRESENCIAL` ou `HIBRIDA`, o aviso termina com "Antes de ir, confira o endereço e avise alguém de confiança."; com `ONLINE`, sem essa frase (fatia 4) | RF-16 / CA-6 |
| `editadaEm` não nulo (fatia 4) | "Atualizada em dd/mm/aaaa", pelo `formatarData.js`; na nunca editada, a linha não aparece | RF-16 / CA-10, RF-13 / CA-7 |
| sempre (fatia 4) | o link "Voltar para os resultados": aberto a partir da busca, volta a ela com os filtros e a página, como o botão voltar do navegador; aberto direto pelo endereço, e na tela "Oportunidade não encontrada.", leva à `BuscaPage` (`/oportunidades`), sem filtros | RF-16 / CA-8, RF-15 / CA-10 |
| `ORGANIZACAO` (inclusive a dona) ou `ADMIN` (fatia 4) | o botão "Inscrever-se" não aparece; o `CIDADAO` só passa a vê-lo na fatia 5 | RF-16 / CA-9 |
| `ADMIN`, depois do 204 da remoção (fatia 4) | o conteúdo dá lugar ao aviso fixo `Oportunidade "<título>" removida. Ela não aparece mais na busca.`, com o foco e o link "Voltar para a busca" ([UC-18](UC-18-remover-oportunidade.md)); o título principal passa a "Oportunidade removida"; recarregar mostra "Oportunidade não encontrada." | RF-18 / CA-4 |
| título da aba (`/gate` da fatia 4) | "Carregando · Tsugira" enquanto a API não responde; "<título da oportunidade> · Tsugira" com o detalhe carregado; "Oportunidade não encontrada · Tsugira" no 404; "Oportunidade removida · Tsugira" depois da remoção pelo `ADMIN` | RNF-10 / CA-14, RF-16 / CA-5, RF-18 / CA-4 |
| `aberta` falso | "Inscrições encerradas", sem botão | RF-16 / CA-4 |
| sempre (fatia 4) | o local e o início como "05/01/2027 às 14:00"; prazo em dd/mm/aaaa; público e modalidade com os textos de tela. Na `ONLINE` (`local` nulo), desde a etapa da cidade do IBGE, sem as linhas "Local" e "Cidade": "Online" aparece uma vez só, na linha "Modalidade" (antes, no lugar do local) | RF-16 / CA-1, RF-11 / CA-7, RNF-10 / CA-5, CA-6 |
| visitante, `aberta` verdadeiro | botão "Inscrever-se", que leva ao login com `state.destino` igual ao caminho deste detalhe; depois de entrar, a pessoa volta para cá ([UC-03](UC-03-entrar.md)) | RF-16 / CA-1, RF-04 / CA-8, RS-43 |
| depois de se inscrever (fatia 5) | "Próximo passo: a organização vai analisar sua inscrição. Acompanhe a resposta em Minhas inscrições.", com o link "Minhas inscrições" ([UC-21](UC-21-inscrever-se.md)) | RF-19 / CA-10 |
| `CIDADAO` (desejável) | botão "Denunciar oportunidade" ([UC-39](UC-39-denunciar-oportunidade.md)); o visitante que o escolhe vai ao login e volta para cá; `ORGANIZACAO` e `ADMIN` não veem o botão | RF-31 / CA-1, CA-3 |
| `CIDADAO` que já denunciou (desejável) | "Você já denunciou esta oportunidade." no lugar do botão "Denunciar oportunidade", pela segunda chamada, protegida (`denunciou` verdadeiro); com erro nessa chamada, o botão aparece, e uma segunda denúncia recebe o 409 | RF-31 / CA-2 |
| `CIDADAO` sem inscrição | botão "Inscrever-se", que abre o formulário do [UC-21](UC-21-inscrever-se.md) | RF-16 / CA-2 |
| `CIDADAO` já inscrito | "Você já está inscrito nesta oportunidade." | RF-16 / CA-3 |
| `CIDADAO`, enquanto a conferência da inscrição não responde (fatia 5) | a área do botão fica reservada com "Carregando...", sem "Inscrever-se" nem "Você já está inscrito nesta oportunidade."; se a conferência falhar (rede, 5xx ou 20 s), "Não foi possível conferir sua inscrição." com "Tentar de novo", que refaz **só** `inscricaoService.listarMinhas(parametros)`, sem pedir o detalhe de novo | RF-16 / CA-11 |
| `CIDADAO` inscrito em oportunidade encerrada (fatia 5) | "Inscrições encerradas" e também "Você já está inscrito nesta oportunidade.", com o link "Minhas inscrições" | RF-16 / CA-11, CA-4 |
| volta do login ou do cadastro (fatia 5) | o destino do detalhe segue pelo cadastro (`state.destino`, [UC-03](UC-03-entrar.md)), e a volta deixa o foco em "Inscrever-se"; só navegação e foco | RF-16 / CA-12 |
| aberto de "Minhas inscrições" (fatia 5) | o link de volta é "Voltar para Minhas inscrições" e leva à lista na mesma página: o link do título na `MinhasInscricoesPage` põe `state.minhasInscricoes` com o `search` da lista, como a busca já faz com `state.busca`; nos outros casos, vale "Voltar para os resultados" | RF-16 / CA-13, CA-8 |
| `ADMIN` | "Remover oportunidade" ([UC-18](UC-18-remover-oportunidade.md)); nenhum outro perfil vê a ação nesta página | RF-18 / CA-1, CA-2 |
| `publicoPrioritario` é `MULHERES` | selo "Para mulheres" | RF-17 / CA-1 |
| `link` começa com `https://` | link em nova aba, com `rel="noopener noreferrer"`; qualquer outro valor não vira link. **Fatia 4:** pelo componente `LinkExterno`, o mesmo do link da organização para o `ADMIN`: o nome do servidor em destaque, na forma ASCII (`nomeDoServidor`, de `src/link.js`), o endereço completo e o aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site."; sem link, nada disso aparece | RF-16 / CA-1, CA-7; RS-21 |

**Rota da busca em RF-16 / CA-8 e RF-18 / CA-4:** `/oportunidades`, sem filtros, a da `BuscaPage`
aprovada na Fase 4 ([`05-arquitetura.md`](../../05-arquitetura.md#rotas-do-frontend)); o detalhe
fica abaixo dela, em `/oportunidades/:id`.

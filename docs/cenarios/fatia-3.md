# Cenários antecipados — fatia 3 (categorias, CRUD 1)

> Skill `antecipar-cenarios`, rodada em 2026-12-03, antes do contrato da fatia 3. Técnicas:
> **PM** pré-mortem (`product-analyst`), **AB** casos de abuso (`security-architect`), **PE**
> percurso por personas (`ux-reviewer`, pelo requisito e pelos diagramas, porque a tela ainda não
> existe; a = pessoa idosa num telecentro, b = leitor de tela, c = celular com internet instável,
> d = ADMIN com pressa). Itens achados por mais de uma técnica aparecem uma vez só, com todas as
> origens. Nada desta lista é implementado sem a decisão do usuário. A coluna "Decisão" é
> preenchida depois da resposta dele.

## Impacto alto

| # | Origem | Tela ou ação | Risco | Recomendação | Decisão |
|---|---|---|---|---|---|
| 1 | PM, AB, PE | Editar (e criar ou remover) categoria | Renomear muda o rótulo de todas as oportunidades publicadas (RF-09 / CA-5), inclusive para um tema proibido, sem aviso às organizações e **sem registro** de quem, quando nem o nome anterior. Criar e remover também não deixam rastro. Fere o item 6 dos critérios; contradiz o RR-10, que aceitou "mexer em categoria" sem registro. | Histórico só de inserção `decisao_categoria` (ação criada, renomeada ou removida; autor; data e hora; nome anterior e nome novo; sem chave estrangeira para `categoria`), gravado na mesma transação; motivo obrigatório só ao renomear e ao remover. A janela de editar avisa que as oportunidades vinculadas passam a exibir o nome novo. Revê o RR-10, cria um RS novo, migração V3 e muda UC-28 a UC-30, `er.md` e `classes.md`. A tela de leitura do histórico fica para depois. || Fazer agora, com motivo obrigatório ao renomear e ao remover, no padrão do histórico só de inserção da fatia 2 (`decisao_organizacao` e `decisao_conferencia`). |
| 2 | PM, AB | Criar e editar: nome duplicado por espaço | "Inclusão digital ", " Inclusão digital" e "Inclusão  digital" passam pela chave única e pelo `existsByNomeIgnoreCase` (o agrupamento ignora maiúsculas e acentos, não espaços). O filtro público mostra duas opções iguais e as oportunidades se dividem. "   " passa no tamanho. | Aparar as pontas e reduzir espaços seguidos a um, no `CategoriaRequest`, como o `OrganizacaoRequest` já apara; `@NotBlank`; teste RS-16 com os três casos (409). || Fazer agora, junto com a parte dos invisíveis do item 13. |
| 3 | PE (a, b) | Forma de criar e editar | Formulário de criar fixo no topo e edição na linha mostram o aviso do RF-10 / CA-3 duas vezes (item 2); só no topo, a 360 px ele some para quem edita embaixo. | Uma janela (`Modal`) só, "Nova categoria" ou "Editar a categoria 'X'", com o aviso (`Alert`), o campo e o erro dentro dela; um formulário aberto por vez. Padrão já usado na aprovação da fatia 2. || Seguir a recomendação. |
| 4 | PE (b, c) | Remover, depois do 204 | A linha some, o `Modal` não acha o botão que o abriu e o foco cai no `body`; o aviso abaixo do título fica fora da tela a 360 px (item 1, RNF-10 / CA-4). | `Toast noLugar` "Categoria 'X' removida." no lugar da linha, e o foco no "Editar" do item seguinte (ou do anterior; ou em "Nova categoria" se a lista ficou vazia). Diverge do padrão da fatia 2 (aviso abaixo do título). || Seguir a recomendação. |
| 5 | PE (c), PM | Resposta perdida (prazo de 20 s ou queda depois de o servidor gravar) e clique duplo | A pessoa tenta de novo e recebe 409 ("Já existe") ou 404, achando que errou duas vezes. O segundo INSERT concorrente bate na chave única e vira 500 em vez de 409. | Depois de falha de rede, recarregar a lista e dizer dentro da janela "Não foi possível confirmar se a categoria foi criada. Confira na lista antes de tentar de novo." (idem para removida). No service, `saveAndFlush` e `DataIntegrityViolationException` virando `ConflitoException`, como o `UsuarioService`. `Button carregando`, prazo de 20 s e Esc e "Cancelar" bloqueados durante o envio. || Seguir a recomendação. |

## Impacto médio

| # | Origem | Tela ou ação | Risco | Recomendação | Decisão |
|---|---|---|---|---|---|
| 6 | PM, PE (a, d), AB | Remover categoria em uso (409) | Pelo ADR-014, até a oportunidade removida conta: categoria usada nunca sai. O texto do CA-7 não diz o que fazer (item 8) e "Remover" continua ativo. | Depois do 409 ou 404, a janela mostra o `Alert` com foco e só "Fechar". Texto: "Esta categoria tem ou já teve oportunidades vinculadas e não pode ser removida. Se o nome não serve mais, edite a categoria." Muda o texto literal do RF-09 / CA-7. Manter o ADR-014 (risco aceito: categoria usada é permanente). || Fazer agora, com o texto novo do CA-7. |
| 7 | PE (d) | Editar ou remover o que outro ADMIN já removeu (404) | O erro aparece, mas a linha velha continua na lista. | "A categoria 'X' não existe mais. Ela pode ter sido removida há pouco." dentro da janela; ao fechar, a lista é recarregada e o foco vai ao título. || Seguir a recomendação. |
| 8 | PE (a, c) | Editar e criar: posição na ordem alfabética | Depois de recarregar, o item vai para outra posição (muitas vezes abaixo da dobra) e parece que sumiu. | Foco no "Editar" da linha editada (ou criada) e o `Toast noLugar` junto dela: "Nome alterado para 'X'." / "Categoria 'X' criada.". || Seguir a recomendação. |
| 9 | PE (a, b), PM | Campo "Nome" | Erro ao só passar pelo campo vazio, ou o 409 do servidor apagado ao sair do campo (itens 1 e 3, RS-17). | `FormField` com limite de 3 a 60, dica com ponto, validação ao sair só se algo foi digitado, 400 e 409 abaixo do campo com `aria-describedby` e foco nele. || Seguir a recomendação. |
| 10 | PE (b), PM | Botões da lista e anúncio da carga | Seis "Editar" e seis "Remover" iguais para o leitor de tela (NBR 17225, WCAG 2.4.6). | Nome acessível com a categoria ("Editar Inclusão digital"), como RF-08 / CA-27; `role="status"` com "Carregando..." e depois "6 categorias.". || Seguir a recomendação. |
| 11 | PE | Menu "Administração" | O `Navbar` do ADMIN só tem "Organizações"; a tela só abre digitando o endereço. | Incluir "Categorias" no menu. || Seguir a recomendação. |
| 12 | PM | RF-09 / CA-1 e CA-6 ("aparece ou some do filtro") | A `BuscaPage` é da fatia 4; o critério ficaria sem evidência. | Provar com `GET /api/categorias` nesta fatia e anotar na rastreabilidade que a parte do filtro é conferida na fatia 4. || Seguir a recomendação. |

## Impacto baixo

| # | Origem | Tela ou ação | Risco | Recomendação | Decisão |
|---|---|---|---|---|---|
| 13 | AB | Nome invisível ou homógrafo | Nome só com U+00A0 ou U+200B passa no `@NotBlank`; U+202E inverte o rótulo; "о" cirílico cria um gêmeo. | `@Pattern` aceitando letras latinas com acento, números, espaço e pontuação simples, depois de normalizar em NFC; sem biblioteca nova. || Em parte: os invisíveis entram agora, com o item 2 (remover caracteres invisíveis, como os de largura zero, e exigir ao menos uma letra depois de aparar). As letras parecidas (cirílico) ficam para depois. |
| 14 | PE, PM | Lista vazia, "Nova categoria" e forma da lista | O requisito não fixa. | "Nova categoria" logo abaixo do título, largura total a 360 px; tabela (Nome, Ações) a partir de 768 px e cartões abaixo, como na `AdminOrganizacoesPage`; lista vazia: "Nenhuma categoria cadastrada. Use 'Nova categoria' para criar a primeira.". || Seguir a recomendação. |
| 15 | PM | `Oportunidade` mínima nesta fatia | O teste do CA-7 precisa de uma oportunidade com as colunas NOT NULL da V1. | No teste de repositório, inserir a linha por SQL; a entidade fica só com o necessário. || Seguir a recomendação. |
| 16 | AB | Edição perdida em duas abas | Sem `versao`, vale a última gravação. | Não fazer agora (um ADMIN, um campo); com o item 1, o nome sobrescrito fica no histórico. || Seguir a recomendação. |
| 17 | AB | Lista pública sem teto | Nada limita a quantidade de categorias. | Fase 6, se sobrar prazo: teto fixo no service (100). || Seguir a recomendação. |
| 18 | AB | Sondagem das rotas de escrita (403) | Tentativas não deixam sinal. | Depois: log do 403 com id, verbo e caminho, para o sistema inteiro. || Seguir a recomendação. |
| 19 | PM | Remover as seis categorias iniciais no lançamento | Formulário de publicar fica sem opção. | Depois: os dados de demonstração (RNF-08, Fase 7) põem oportunidades em cada categoria. || Seguir a recomendação. |

## Decisões do usuário (2026-12-03)

Aprovado com as decisões da coluna "Decisão": item 1 com motivo obrigatório ao renomear e ao
remover; item 6 com o texto novo do CA-7; item 13 só na parte dos invisíveis; os demais seguem a
recomendação (16 não se faz; 17 na Fase 6, se sobrar prazo; 18 e 19 depois).

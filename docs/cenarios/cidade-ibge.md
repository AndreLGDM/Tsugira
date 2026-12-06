# Cenários da cidade pela lista do IBGE

> Skill `antecipar-cenarios`, 2026-12-06. Pré-mortem (`product-analyst`), casos de abuso
> (`security-architect`) e percurso por personas (`ux-reviewer`, pelo código e pelos requisitos,
> sem navegador). Escopo de partida: `docs/ESTADO.md`, "Próximo passo exato", item 2.
> Nada desta lista é implementado sem a decisão do usuário.

Fatos do código que a lista usa: a cidade é texto livre em `Organizacao` e `Oportunidade`, a UF é
um `select` só com a sigla e vem **depois** da cidade nos dois formulários; a cidade é obrigatória
em todas as modalidades, inclusive `ONLINE`; a trava do RS-48 compara cidade e UF como texto exato
(`OportunidadeService`); a edição da própria organização (`PUT /api/organizacoes/minha`, UC-14,
`MinhaOrganizacaoPage`) usa os mesmos campos; a busca pública não tem mais filtro de cidade desde o
#38 (a cidade é uma das colunas da busca por texto); o histórico de decisões guarda uma cópia da
cidade; o combobox `CampoDeCidade`, removido em `bfaa50d`, já seguia o padrão ARIA.

| # | Técnica (e ator) | Tela ou ação | Risco: o que acontece | Impacto | Recomendação |
|---|---|---|---|---|---|
| 1 | Pré-mortem; abuso (golpista com inscrições aceitas); personas (d) | Editar oportunidade travada (RS-48) com cidade antiga fora da lista | A cidade está travada e o backend passa a exigir cidade da lista: a organização não salva mais nada, nem vagas nem prazo. Liberar a correção abriria a troca de cidade depois de aceitar pessoas. | Alto | Agora: a trava compara pelo código IBGE; a cidade só é conferida quando cidade ou UF mudam, e a antiga sem mudança continua aceita, só sinalizada. A correção continua bloqueada enquanto houver aceitas (mantém a trava de 2026-12-04). **Pergunta A.** |
| 2 | Pré-mortem; personas (a, c) | Digitar "recife", colar ou usar o preenchimento automático sem tocar na sugestão | O nome está certo, mas não foi "escolhido da lista": vem "Escolha uma cidade da lista." e a pessoa desiste. | Alto | Agora: o servidor acha a cidade pela chave de comparação (critério 14) dentro da UF e grava a grafia oficial; a tela escolhe sozinha ao sair do campo quando o texto casa com uma única cidade. Erro só quando nada casa, junto do campo e no campo `cidade` do 400. |
| 3 | Pré-mortem; abuso (operador) | Migração no banco publicado | Coluna `NOT NULL`, texto reescrito ou `editadoEm`/`versao` tocados: a API não sobe, some o que a organização digitou, toda organização aprovada aparece "editada depois da aprovação" e o ADMIN com a janela aberta recebe "Os dados mudaram.". | Alto | Agora: código anulável; a migração só preenche código (e grafia oficial) quando nome e UF casam com um único município; nunca toca `editadoEm`, `editadaEm`, `versao` nem `decisao_organizacao` (RS-15); sem `LOAD DATA` (RS-19); contagem de casados e sinalizados no PR. |
| 4 | Abuso (direto na API); pré-mortem | Gravar cidade nas três telas | Código de outra UF, código de Olinda com nome "Recife", homônimos entre UFs (Bom Jesus em 5 UFs): o cartão mostra uma cidade que não é a do código. | Alto | Agora: o pedido continua só com `cidade` e `uf`; o servidor resolve e grava código e nome da própria lista num ponto só de cada service, ignora código vindo do corpo (RS-12) e responde o mesmo 400 para inexistente e para outra UF. |
| 5 | Abuso (cadeia de suprimentos); pré-mortem | A lista do IBGE no repositório | Uma linha a mais torna válida uma cidade inventada; uma a menos impede uma cidade inteira de se cadastrar; cópias diferentes no backend e no frontend fazem a pessoa escolher da lista e receber o erro. Nenhum RS cobre. | Alto | Agora: RS-57 e ADR-045 com origem, data e SHA-256; teste de estrutura (27 UFs, total, código de 7 dígitos com o prefixo da UF, sem repetição de chave na UF) e teste de que a cópia do frontend é igual à do banco. |
| 6 | Pré-mortem (DF, distritos) | Combobox sem resultado | "Ceilândia", "Taguatinga", "Capão Redondo" não são municípios: nada aparece e a pessoa fica sem saída. | Alto | Agora: "Nenhuma cidade de PE com esse nome. Bairros e distritos não aparecem: escolha o município. No Distrito Federal, escolha Brasília." junto do campo; o bairro vai em "Local". |
| 7 | Personas (a, b); pré-mortem | Ordem dos campos | A cidade vem antes da UF: a lista não tem de onde sair. Desativar a cidade sem UF faz o leitor de tela pular o campo sem explicação. | Alto | Agora: UF antes da cidade nos dois formulários (eMAG; WCAG 1.3.2, 2.4.3); sem UF, a cidade continua focável e diz "Escolha primeiro o estado.". |
| 8 | Personas (b); abuso (XSS, biblioteca) | Combobox de cidade | Sem o padrão do APG o leitor não sabe das sugestões; no TalkBack o toque na opção tira o foco e a escolha se perde; Enter sem opção envia o formulário; biblioteca nova sem ADR, `innerHTML` para destacar trecho, `RegExp` com o que a pessoa digita. | Alto | Agora: reaproveitar o `CampoDeCidade` de `bfaa50d`, sem biblioteca: contagem em `role="status"`, Enter escolhe e nunca envia, Esc só fecha, escolha protegida no toque, opções como texto, filtro pela chave sem expressão regular (RS-20, RS-28). |
| 9 | Personas (c); abuso (anônimo em rajada) | Carregar a lista | Um arquivo de 5.570 municípios pesa no 3G; um `GET` público de cidades seria operação pública nova sem limite de taxa num servidor de 0,2 vCPU; lista vazia por falha parece "essa cidade não existe". | Alto | Agora: um arquivo estático por UF, servido pelo Netlify, pedido ao escolher a UF; nenhum endpoint novo (RS-09 fica em 11 pares); "Carregando as cidades de PE." e, na falha, aviso com "Tentar de novo" junto do campo (critério 10). |
| 10 | Pré-mortem; abuso | Minha organização (UC-14) | Se só o cadastro conferir, a edição continua em texto livre e a organização com dado antigo não tem onde corrigir. Uma operação só de "corrigir cidade" escaparia da `versao`, do `editadoEm` e da volta de REJEITADA a PENDENTE. | Alto | Agora: UC-14 entra no escopo, com a mesma conferência, pelo `PUT` que já existe; nenhuma operação nova de correção. Amplia o pedido, que citava só o cadastro. |
| 11 | Pré-mortem; personas (a, d); abuso (ADMIN) | Sinalização dos dados antigos | Sinal que ninguém vê não é corrigido; corrigir sozinho ao abrir dispara o "Sair sem salvar?"; o ADMIN aprova sem notar; a lista oficial pode parecer "cidade verificada". | Médio | Agora: marca calculada no servidor (código nulo), nunca lida do pedido; nada corrigido ao abrir; aviso junto do campo desde a abertura, `Alert` em "Minha organização" e no cartão das ativas em "Minhas oportunidades"; "Cidade fora da lista do IBGE." na lista e na janela do ADMIN, sem selo nem "verificada" e sem ação do ADMIN sobre a cidade (critério 6). |
| 12 | Abuso (golpista que não corrige) | Sinalizada na busca pública | A oportunidade continua publicada com cidade que ninguém conferiu, sem prazo. | Médio | Agora: segue na busca (a etapa não piora o que já é público); prazo para corrigir na Fase 6. **Pergunta B.** |
| 13 | Personas (a, d); abuso | Trocar a UF depois de escolher a cidade | Apagar a cidade em silêncio perde o que foi feito; mantê-la envia cidade e UF que não combinam. | Médio | Agora: se o mesmo nome existe na nova UF, continua; senão o texto fica com "Esta cidade não é de SP. Escolha uma cidade da lista." junto do campo (WCAG 3.2.2). |
| 14 | Pré-mortem; personas (a, c) | Filtro das sugestões | Casar só pelo começo e com acento exato não acha "sao bernardo", "artes", "santa barbara d’oeste" (apóstrofo curvo do iPhone); MG tem 853 cidades. | Médio | Agora: chave do critério 14, em qualquer palavra, o que começa com o texto primeiro; no máximo 8 visíveis com "Continue digitando para ver menos.". |
| 15 | Pré-mortem; personas (a) | Campo UF | Só a sigla confunde MS e MT, PA e PB; um combobox para 27 itens é mais frágil que o `select` nativo. | Médio | Agora: `select` nativo com "Estado (UF)" e opções "Mato Grosso do Sul (MS)"; combobox só na cidade. **Contraria a letra do pedido. Pergunta C.** |
| 16 | Pré-mortem; personas (a) | Oportunidade `ONLINE` | A organização não sabe que cidade pôr num curso pela internet e escolhe qualquer uma. | Médio | Manter obrigatória com a dica "Para oportunidades online, informe a cidade da organização."; torná-la opcional muda o RF-11 e o cartão. **Pergunta D.** |
| 17 | Personas (a, b) | Mensagens do campo | "Nenhuma cidade encontrada", o erro ao sair e o 400 dizem a mesma coisa ao mesmo tempo. | Médio | Agora: uma mensagem por vez, junto do campo, com ponto final (critérios 2 e 8). |
| 18 | Personas (c, 360 px) | Lista com o teclado virtual | A lista abre sob o teclado ou sobre os campos seguintes. | Médio | Agora: rolar o campo para o alto ao focar, lista de até 5 opções visíveis, alvos de 44 px; conferido no Playwright a 360 px. |
| 19 | Pré-mortem; abuso | Busca pública | Trocar a coluna `cidade` pelo código ou voltar um parâmetro de cidade quebraria a busca ou contrariaria o item 21 da busca ampliada. | Médio | Agora: o nome continua na coluna `cidade`; busca sem parâmetro novo. |
| 20 | Abuso (direto na API) | `cidade` com muitos KB | Normalizar antes do teto ou comparar aproximado com milhares de nomes gasta CPU. | Baixo | Agora: teto do valor bruto antes de normalizar, comparação exata, teste com vários KB respondendo 400 no campo. |
| 21 | Personas (c) | Rascunho depois da sessão expirada | O rascunho volta "preenchido", mas a cidade precisa ser escolhida de novo. | Baixo | Agora: coberto pelo item 2 (o servidor resolve pelo nome). |
| 22 | Pré-mortem | Carga de demonstração e testes | Cidades inventadas quebram testes e a carga ao iniciar. | Baixo | Agora: cidades reais (as da carga já existem: Recife, Olinda, Salvador, Fortaleza, Belém). |
| 23 | Pré-mortem | Bairro na busca | Quem procura por bairro ou região administrativa não acha. | Baixo | Depois: incluir o campo "Local" na busca por texto. |
| 24 | Personas (d) | Oportunidade nova | Cidade e UF da organização digitadas de novo em cada oportunidade. | Baixo | Depois: já preenchidas com as da organização. |

## Perguntas ao usuário

- **A (item 1):** oportunidade com cidade antiga e inscrição aceita continua travada (salva sem mudar a cidade, só sinalizada)?
- **B (item 12):** a oportunidade sinalizada segue na busca sem prazo nesta etapa?
- **C (item 15):** a UF fica como `select` com o nome do estado?
- **D (item 16):** a cidade continua obrigatória na oportunidade online?

## Decisões do usuário

Resposta de 2026-12-06: **aprovado**, com A, B e C como recomendado.

- Itens 1 a 15 e 17 a 22: fazer agora, como recomendado. Itens 23 e 24: depois.
- **A:** sim. Oportunidade com cidade antiga e inscrição aceita salva sem mudar a cidade e fica só sinalizada.
- **B:** sim. A sinalizada segue na busca nesta etapa; prazo para corrigir na Fase 6.
- **C:** sim. UF como `select` nativo com o nome do estado; combobox só na cidade.
- **D (muda a recomendação):** na oportunidade `ONLINE` a cidade fica **opcional**; o cartão e o
  detalhe mostram "Online" no lugar de cidade e UF, para a busca por cidade não dar a entender que
  a oportunidade online é restrita àquela cidade. Se aumentasse demais o PR, valeria a recomendação
  original com pendência na Fase 6; coube no PR (uma coluna anulável, uma regra no service e uma
  linha no `DadosDaOportunidade`).

### Decisões técnicas tomadas sozinho (seguem as decisões acima)

- **Fonte única:** a lista de municípios da API de localidades do IBGE, baixada **uma vez** por
  `scripts/gerar-municipios.mjs` (Node, sem dependência), que gera a migração com os `INSERT` e os
  27 arquivos `frontend/public/municipios/{UF}.json`. Origem, data e SHA-256 no ADR-045. A
  aplicação nunca chama o IBGE.
- **Banco:** tabela `municipio` (código IBGE de 7 dígitos como chave, UF, nome oficial);
  `codigo_ibge` anulável com chave estrangeira em `organizacao` e `oportunidade`; `oportunidade.cidade`
  passa a anulável (item D). A reconciliação preenche código e nome oficial só quando nome e UF
  casam com um único município; o checksum do Flyway acusa edição posterior da lista.
- **UF da oportunidade online sem cidade:** continua obrigatória (coluna e regra atuais); a tela mostra só "Online".
- **Marca `cidadeForaDaLista`:** calculada no servidor (cidade preenchida e código nulo).

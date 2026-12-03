# Cenários antecipados — fatia 2 (organizações e aprovação)

> Skill `antecipar-cenarios`, rodada em 2026-12-03, antes de abrir o PR da fatia 2. Técnicas:
> **PM** pré-mortem (`product-analyst`), **AB** casos de abuso (`security-architect`), **PE**
> percurso por personas (`ux-reviewer`; a = pessoa idosa num telecentro, b = leitor de tela,
> c = celular com internet instável, d = ADMIN com pressa). Itens achados por mais de uma técnica
> aparecem uma vez só, com todas as origens. Nada desta lista é implementado sem a decisão do
> usuário. A coluna "Decisão" é preenchida depois da resposta dele.

## Impacto alto

| # | Origem | Tela ou ação | Risco | Recomendação | Decisão |
|---|---|---|---|---|---|
| 1 | PM-3, AB-9, PE-1 (a, c) | Sair num computador compartilhado | A tela vai para a página inicial antes de a API responder, sem nenhum "Saindo...". Com a rede lenta, a pessoa acha que saiu e vai embora. Se a saída falhar, o aviso some quando ela navega, e o cookie continua valendo até 30 min, mesmo depois de fechar o navegador. Quem senta em seguida usa a conta, inclusive a do ADMIN. | Mostrar "Saindo..." no lugar de "Sair" até a resposta. Na falha, o aviso diz "Sua conta continua aberta neste computador. Tente de novo ou peça ajuda a quem cuida do espaço. A sessão se encerra sozinha em até 30 minutos." e **continua visível quando a pessoa navega**, até sair. Não sugerir "feche o navegador", que não encerra a sessão. **Muda o texto e a regra "navegar descarta o aviso" do RF-04 / CA-12**, decididos hoje. | |
| 2 | PM-2, AB-1 | Organização aprovada edita link e descrição (RF-07) | Ela troca o link por uma página de golpe e a descrição por "taxa de inscrição". O status continua `APROVADA`, o ADMIN não fica sabendo e **nada fica registrado**: nem a data, nem o que mudou. Também não dá para provar o que o ADMIN analisou. | **Agora**, na mesma migração: cada decisão guarda uma cópia de nome, descrição, cidade, UF e link daquele momento, e a organização ganha "editada em". A lista do ADMIN mostra "Editada depois da aprovação em dd/mm/aaaa". Não exige nova análise, então mantém a P-7. | |
| 3 | PM-6, AB-2 | Aprovar com a lista aberta há tempo | Enquanto a organização está pendente, ela pode trocar nome, descrição e link entre o ADMIN abrir a lista e clicar "Aprovar". Assim, um nome que ele não viu fica travado com o selo de verificada, e o histórico atribui a ele uma conferência que não fez. | **Agora:** a aprovação leva a versão que o ADMIN viu, e o servidor responde 409 "Os dados da organização mudaram. Confira de novo." quando a versão difere. **Muda o corpo da aprovação** definido hoje (`conferencias` e `observacao`), que passa a levar também a versão. | |
| 4 | PM-1, AB-6 | "Contato confirmado" na janela de aprovação | O ADMIN vê só nome, descrição, cidade, UF e link. Ele não tem contato nenhum para confirmar, e sem link não tem nada para conferir. Ou marca a caixa sem ter conferido, ou a organização fica pendente para sempre. | Mostrar na janela o **e-mail do responsável**, como "E-mail informado no cadastro (não confirmado)", só ao ADMIN. Quando faltar link, mostrar "Esta organização não informou link." junto da primeira caixa. A alternativa é tirar "Contato confirmado" da lista. **Mexe na minimização do RS-22/RS-30.** | |
| 5 | AB-3 | Nome da organização | O nome é texto livre: "Defensoria Pública de PE", "CRAS Recife - Cadastro Único" ou o nome de uma organização já aprovada. Nenhuma das três conferências trata do nome. | **Agora:** a janela de aprovação avisa quando já existe outra organização com o mesmo nome, ignorando maiúsculas e acentos, em qualquer status. **A decidir:** uma quarta conferência, "Nome não imita órgão público nem entidade conhecida", muda a lista de três itens decidida hoje. | |
| 6 | AB-4 | Link na lista do ADMIN | A conferência "Site ou rede social conferido" manda o ADMIN clicar. Um domínio parecido, um encurtador ou letras de outro alfabeto levam a uma página que imita o login do Tsugira e rouba a senha da única conta ADMIN. | **Agora**, só apresentação: mostrar o nome do servidor em destaque, na forma ASCII quando tiver letra de outro alfabeto, com o aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site.". **Depois:** segundo fator para o ADMIN. | |
| 7 | AB-5 | Organização excluída depois do golpe | Ela exclui a conta e some da lista. O histórico continua no banco, mas nenhuma tela chega até ele. Depois ela se cadastra de novo, com o histórico vazio. | **Agora**, no contrato: o histórico de organização sem responsável responde 200. **Fatia 6**, junto com a exclusão de conta: filtro "Conta excluída", só leitura, na lista do ADMIN. **Contraria o RF-27 / CA-6** ("deixa de aparecer na lista do ADMIN"). | |
| 8 | PE-2 (c) | Todo envio (cadastro, login, salvar, aprovar, sair) | Nenhuma chamada tem prazo. Com a conexão travada, o botão gira sem fim. Recarregar apaga os 13 campos do cadastro. | **Agora:** prazo único de 20 s no `apiClient`. Ao estourar, a tela mostra a mensagem de rede junto do formulário. Precisa de diagrama e matriz. | |
| 9 | PE-3 (c, d), AB-15 | Aprovar duas organizações seguidas com a rede lenta | Bug medido: aprovar a organização 1 e logo depois a 2 reabilita o botão da 1 enquanto o pedido dela ainda está pendente. Um segundo clique envia de novo, e o histórico fica com a decisão em dobro. | **Agora:** bloquear as ações de toda organização com pedido em andamento. É o que o RNF-09 / CA-2 já pede. | |
| 10 | PE-4 (b) | Toast | O `role="status"` nasce junto com o texto. Pela técnica W3C ARIA22, o NVDA e o JAWS podem não anunciar. Quem usa leitor de tela não sabe se salvou. | **Agora:** o contêiner `.avisos` vira uma região `role="status"` permanente, e só o texto entra nele (NBR 17225 / WCAG 4.1.3). | |
| 11 | PE-5 (c, d) | Falha de rede ou erro 500 dentro da janela de aprovação | O erro iria para o aviso no topo da página, atrás da janela, e o foco sairia dela. A observação se perderia. | **No CA-19:** o erro que não é de campo aparece dentro da janela, junto dos botões, e recebe o foco. A janela continua aberta, com as caixas e a observação preservadas (eMAG 6.6; WCAG 3.3.1 e 2.4.3). | |

## Impacto médio

| # | Origem | Tela ou ação | Risco | Recomendação | Decisão |
|---|---|---|---|---|---|
| 12 | PM-5, AB-7 | Organização rejeitada que corrige os dados e volta | Ela volta como `PENDENTE`, igual a uma nova. O ADMIN não sabe que é uma reanálise nem qual foi o motivo anterior. | Mostrar na linha ou no cartão, e na janela de aprovação: "Última decisão: Rejeitada em dd/mm/aaaa — motivo". Isso pede uma chamada nova da tela, então entra no diagrama. | |
| 13 | PM-10, AB-7 | Motivo da rejeição | O ADMIN escreve "Fora do escopo", e a organização não sabe o que corrigir. | Dica junto do campo: "A organização vai ler este motivo. Diga o que ela precisa corrigir, em linguagem simples.". | |
| 14 | PM-8, PE-9 (a) | Responsável depois do cadastro | Ele entra e vai para a página inicial, que não mostra a análise. Fica esperando um e-mail que não vem. | O cadastro leva ao login com `destino` "Minha organização". "Cadastro recebido" ganha "Acompanhe o resultado em Minha organização, depois de entrar.". Isso não contraria o RF-04 / CA-8. | |
| 15 | PM-7 | Link no cadastro | A associação só tem site `http://` ou só tem `@perfil` numa rede social, e desiste do campo ou do cadastro. | Dica: "Pode ser o site ou a página da organização numa rede social, como instagram.com/suaorganizacao. Se não tiver, deixe em branco.". | |
| 16 | PM-9, PE-12 (b) | Foco depois de aprovar ou rejeitar | O botão "Aprovar" some, e o foco cai no `body`. | Levar o foco ao "Rejeitar" ou ao "Ver histórico" da mesma organização. Se ela saiu do filtro, levar ao título da lista (WCAG 2.4.3). | |
| 17 | PE-7 (d) | Erro ao aprovar ou rejeitar no meio da lista | Medido: a página pula para o topo, o erro não diz qual organização falhou, e o botão fica 2.300 px abaixo. | Mostrar o erro dentro do cartão ou da linha, com o nome da organização, e levar o foco até ele (regra 12). | |
| 18 | PM-11, PE-8 (d) | Toast no topo | Com a página no topo, ele empurra a lista para baixo e, 5 s depois, ela volta. Quem aprova em sequência clica no lugar errado. Com a página rolada, ele cobre os botões da linha que está no alto por 5 s. Isso conflita com "não cobre botões". | Sobrepor sem deslocar nada, para não haver saltos. Nunca cobrir o menu. Aceitar que cubra o conteúdo por até 5 s, com "Fechar aviso". Para ações dentro de uma lista, o retorno pode ir no próprio cartão, perto da ação. **Ajusta a forma da posição decidida hoje.** | **Feito (2026-12-03):** o usuário achou feia a faixa aberta pelo Toast; o contêiner ficou sem altura e o aviso aparece por cima, sem empurrar a página (`f55138e`). Com a página rolada, ele ainda cobre o topo da janela por até 5 s. |
| 19 | PE-6 (a) | "Minha organização" rejeitada → "Salvar" | O Toast "Dados enviados para nova análise." aparece longe do botão e some. A situação nova fica fora da tela. | Um aviso fixo junto do botão, porque orienta o próximo passo, e o botão vira "Salvar e pedir nova análise" quando está `REJEITADA`. **Troca o Toast por um aviso fixo nesta frase.** | |
| 20 | PE-10 (b, d) | Botões da lista do ADMIN | O leitor de tela diz "Aprovar, botão" em todas as linhas. | Nome acessível com a organização ("Aprovar Coletivo Travessia"), mantendo o rótulo visível no começo (eMAG 3.5; WCAG 2.4.6 e 2.5.3). | |
| 21 | PE-11 (b) | Trocar o filtro | Só "Carregando..." é anunciado. O resultado e a lista vazia ficam mudos. | Anunciar "3 organizações com status Pendente." na mesma região viva (WCAG 4.1.3). | |
| 22 | PE-13 (a, b) | Contador da observação (CA-19) | Um contador ao vivo fala a cada letra, e "9 de 500" não avisa que falta 1 para o mínimo. | Ligar o contador ao campo por `aria-describedby`, sem `aria-live`, e mostrar também o mínimo ("mínimo 10"). | |
| 23 | PE-14 (a) | Descrição (20 a 1000) e motivo (10 a 500) | Só a observação terá contador, o que é inconsistente. | Usar o mesmo contador nos dois. Agora ou na Fase 6. | |
| 24 | PE-15 (d) | Voltar do histórico para a lista | O ADMIN volta para a página 1 e perde a posição. | Levar a página da lista para o endereço já nesta fatia. **Contraria o `shortcut:` que deixava isso para a fatia 4.** | |
| 25 | PE-19 (b) | Página do histórico | Sem estrutura, o leitor de tela lê tudo como um bloco. | `<ol>` com um título por decisão ("Aprovada em 01/12/2026 às 10:30, por Carla Mendes") e as conferências em lista (WCAG 1.3.1). | |

## Impacto baixo

| # | Origem | Tela ou ação | Risco | Recomendação | Decisão |
|---|---|---|---|---|---|
| 26 | PM-12, AB-13, PE-18 | Sessão vence com a janela de aprovação aberta | A observação ou o motivo se perde. Se fosse guardado, as caixas voltariam marcadas sobre dados que podem ter mudado. | Não guardar, e escrever isso no CA-19: depois do login, a lista é recarregada. | |
| 27 | PM-13 | "Aprovar" numa organização já aprovada | Cria um registro sem efeito, e o ADMIN acha que precisa aprovar de novo depois de cada edição. | Na tela, esconder "Aprovar" quando ela está `APROVADA` e "Rejeitar" quando está `REJEITADA`. A API continua aceitando. | |
| 28 | PE-16 (d) | Filtro padrão | O filtro "Todos" mistura as pendentes com as demais. Já era pergunta em aberto. | Abrir a lista com "Pendente". | |
| 29 | PE-17 (c) | Janela no celular com o teclado aberto | "Aprovar" e "Cancelar" ficam atrás do teclado. | Fase 6: conferir à mão a 360 px (NBR 17060). | |
| 30 | PE-20 (a) | Exemplo `exemplo.org` em cinza no campo do link | O exemplo parece um valor já preenchido. | Fase 6: levar o exemplo para a dica em texto. | |
| 31 | AB-10 | Cadastro de organização com o e-mail de outra pessoa | O 409 revela quem tem conta, e uma sondagem em massa enche a fila do ADMIN. | Manter os riscos aceitos RR-1 a RR-3. Agora, só um teste que fixe "idade antes do e-mail". Limite de taxa antes de publicar. | |
| 32 | AB-11 | Bloqueio da única conta ADMIN por senha errada | Errar a senha 5 vezes a cada 15 min mantém o ADMIN fora enquanto um golpe está no ar. | Aceito (RR-7). Conferir que o `.env.example` não sugere um e-mail previsível. Limite por IP antes de publicar. | |

## Pendentes do RS-15 (security-architect)

- **RR-22:** as conferências são declaração do ADMIN, não prova. O "só inserção" é garantido pela
  aplicação, não pelo banco, e a observação é texto livre. Aguarda o aceite.
- **AU-3:** junto da observação, o aviso "Não escreva dados pessoais do responsável, como nome,
  e-mail, telefone ou documento: este registro continua guardado mesmo que a organização exclua a
  conta.". Aguarda o aceite.

## Decisões do usuário (2026-12-03)

"Siga as recomendações", com estes detalhes:

- **Fazer agora:** itens 1 a 28 e 31 a 32, como recomendados, com os ajustes abaixo.
- **Item 4:** o ADMIN vê o e-mail do responsável marcado como "não confirmado", para escrever à
  organização antes de marcar "Contato confirmado".
- **Item 5:** quarta conferência, "Não se apresenta como órgão público", além do aviso de nome
  igual.
- **Item 7:** um ADR registra a exceção ao RF-27 / CA-6. O histórico de decisões continua
  acessível porque trata da organização, e os dados pessoais do responsável continuam
  anonimizados.
- **Item 18:** o Toast sobrepõe o conteúdo, mas não pode cobrir botões nem campos. Resultado de
  navegação aparece abaixo do cabeçalho, e a página abre espaço se ali ele cobrir um controle.
  Resultado de ação no meio de uma lista ou de um formulário aparece junto da ação.
- **Tempo do Toast:** 2 s mais 1 s a cada 6 palavras, entre 3 s e 6 s, com a barra no mesmo tempo
  ("Você saiu da sua conta." fica em 3 s). Continuam a pausa com o mouse ou o foco e o botão de
  fechar.
- **RR-22 e AU-3:** aprovados.
- **Itens 29 e 30:** ficam para a Fase 6.

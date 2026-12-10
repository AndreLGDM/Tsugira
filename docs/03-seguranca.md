# 03 — Segurança

Este documento diz o que o Tsugira protege, de quem, e quais regras de segurança o código precisa
cumprir. Ele vem **antes do código**: os requisitos `RS-xx` daqui são critérios de aceitação, e
nenhuma funcionalidade está pronta sem atender os que se aplicam a ela, cada um com teste. Parte
de [`01-visao.md`](01-visao.md) e de [`02-requisitos.md`](02-requisitos.md) e serve de entrada
para os diagramas (Fase 3), a arquitetura (Fase 4) e a construção (Fase 5).

**Situação:** escrito na Fase 2 (2026-12-01). As cinco perguntas que dependiam do usuário foram
decididas por ele no mesmo dia e estão registradas na
[seção 8](#8-perguntas-decididas-pelo-usuário); o documento já segue as respostas. Revisto na
Fase 3 (2026-12-01) com as respostas Q-1 a Q-9, registradas na mesma seção: mudaram RS-10, RS-12,
RS-22, RS-26, RS-31 e RS-32, e entrou o risco residual RR-14.

**Planejamento das lacunas (2026-12-02).** O usuário decidiu incluir a recuperação de senha por
e-mail ([RF-29](02-requisitos.md#rf-29), fatia 6) e a volta à tela de origem depois do login
(RF-04 / CA-8). Entraram o fluxo F11, os requisitos RS-36 a RS-43, o
[ADR-029](decisoes/ADR-029-envio-de-email-atras-de-interface.md), o
[ADR-030](decisoes/ADR-030-redefinicao-de-senha-encerra-sessoes.md) e os riscos RR-16 e RR-17. O
RR-9 foi reaberto. Mudaram RS-02, RS-03, RS-04, RS-05, RS-06, RS-07, RS-08, RS-09, RS-17, RS-27,
RS-29, RS-30, RS-31, RS-32 e RS-33, e os riscos RR-1, RR-2, RR-3, RR-5 e RR-7. Os pontos PL-1 a
PL-8, que a decisão não dizia, foram decididos pelo usuário no mesmo dia e estão no fim da
[seção 8](#planejamento-das-lacunas-2026-12-02).

**Diagramas das lacunas (2026-12-02).** O RS-09 ganhou a operação pública
`GET /api/oportunidades/cidades` (RF-15 / CA-8) e passa a ter 12 pares. Para as denúncias
([RF-31](02-requisitos.md#rf-31), desejável) entraram o fluxo F12, o RS-44 e o risco RR-18, e
mudaram RS-10, RS-12, RS-14, RS-16, RS-17, RS-20, RS-22, RS-23, RS-26, RS-30, RS-32 e RS-33, com a
decisão do usuário de anonimizar, e não apagar, as denúncias de quem exclui a conta (P-16). PL-9 e
PL-10 foram decididos pelo usuário no mesmo dia ([seção 8](#planejamento-das-lacunas-2026-12-02)):
sem limite de denúncias por conta, e a decisão da denúncia só é gravada se ela ainda estiver
`PENDENTE` (RS-44).

**Correções do portão de qualidade (2026-12-02).** Decidido pelo usuário (PL-11 e PL-12, na
[seção 8](#planejamento-das-lacunas-2026-12-02)): as denúncias pendentes de oportunidade removida
pela organização, ou de organização que excluiu a conta, continuam `PENDENTE` até o `ADMIN`
decidir, e entrou o RS-45; a página "Ajuda" mostra o e-mail `CONTATO_EMAIL`, que chega ao
frontend no build, e o RS-27 passou a dizer quais variáveis chegam lá. Mudaram RS-02 (nota da
mensagem de 72 caracteres), RS-29 (trava da PL-13, decisão técnica da coordenação), RS-32, RS-36 (texto do `@Async` e fila
de capacidade fixa), RS-43 (destino só pelo estado da navegação) e RS-44, os fluxos F10, F11 e
F12, os riscos RR-4 e RR-17 e a seção 7. Para o aviso do RF-31 / CA-2 entrou a consulta "já
denunciou" (`GET /api/denuncias/minha`, só `CIDADAO`): mudaram RS-10, RS-22 e o fluxo F12; a lista
pública do RS-09 continua com 12 pares.

**PR de senhas (2026-12-02).** Decidido pelo usuário: senha só com caracteres imprimíveis do ASCII,
sem espaço; maiúscula, minúscula, número e símbolo onde a senha é definida, e só o conjunto de caracteres no login;
BCrypt com custo 12; medidor de força, lista de regras e avisos imediatos onde a senha é definida
(cadastros, troca e redefinição); copiar e recortar impedidos nos campos de senha; e, para a fatia
6, aviso, não bloqueio, de senha vazada ou igual à anterior, também na redefinição. Mudaram RS-01,
RS-02, RS-03, RS-17, RS-29 e RS-32, os fluxos F1, F2, F8 e F11 e o risco RR-8; entraram o RS-46 e o RS-47
(planejado para a fatia 6) e os ADR-031, ADR-032 e ADR-033, e o ADR-013 foi revisto. Ao aprovar o
planejamento, no mesmo dia, o usuário trocou a composição "letra, número e símbolo" por "maiúscula,
minúscula, número e símbolo" (RS-02, RS-29, ADR-013). Os pontos que a decisão não dizia estão no
[fim da seção 8](#pr-de-senhas-2026-12-02).

**Teste do PR de senhas (2026-12-02).** Depois de testar o PR, o usuário decidiu, no mesmo PR: a
consulta de senha vazada sai do backend e entra já no cadastro de cidadão (RF-01 / CA-19), por uma
operação pública nova, `POST /api/auth/senha/vazamento`, e o RS-09 passa a ter **13 pares**; o
texto do aviso passa a "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher
outra."; colar fica bloqueado só nos campos de confirmação; a senha acima de 72 caracteres gera
aviso imediato na tela e bloqueia o envio; o medidor ganha o dicionário inglês, as palavras do
português sem acento e os dados pessoais do formulário. Mudaram RS-02, RS-08, RS-09, RS-33, RS-46
e RS-47, os fluxos F1 e F2, o risco RR-8 e os ADR-032 e ADR-033; entrou o risco RR-20. O RS-31 não mudou
por causa da consulta (motivo no RS-47); o texto do aviso mudou depois, por outra razão (PS-18). Os pontos que a decisão não dizia estão no
[fim da seção 8](#teste-do-pr-de-senhas-2026-12-02).

**Consulta na pausa (2026-12-02).** No mesmo PR, o usuário decidiu (PS-16) que a consulta de senha
vazada roda também enquanto a pessoa digita: 500 ms depois de ela parar, só com a senha dentro da
regra, e ao sair do campo se aquela senha ainda não foi consultada; nenhuma senha é consultada duas
vezes enquanto a tela está aberta (depois de falha, revisto na PS-17, abaixo), graças a um mapa só em memória no hook
compartilhado `useConsultaDeVazamento`; o aviso vira um balão abaixo do campo e, com ele, o motivo
do medidor some. Backend e rota não mudam. Mudaram RS-46 e RS-47, o fluxo F1, o risco RR-20 e o
ADR-033; entrou o risco RR-21. O RS-17 não muda: não trata do momento da consulta.

**Falha da consulta, RR-21 e aviso de privacidade (2026-12-02).** Ainda no mesmo PR, o usuário
aceitou o RR-21 ("RR-21 aceito.") e decidiu (PS-17) que falha de consulta não conta como
consultada: o hook guarda só os resultados que vieram da operação, e a senha cuja consulta falhou
pode ser consultada de novo na pausa seguinte ou ao sair do campo, no máximo uma nova tentativa
por senha, para não insistir com o serviço fora do ar. Decidiu também (PS-18) que o aviso de
privacidade do cadastro lista só nome, e-mail e data de nascimento, sem a senha e sem a consulta
de vazamento. Mudaram RS-31, RS-46 e RS-47, os riscos RR-20 e RR-21 e o ADR-033. Em seguida,
para a nova tentativa cobrir também a queda do serviço externo, o usuário decidiu (PS-19, "Cobrir
a queda") que, quando o serviço não responde, responde fora do formato, com status diferente de
200 ou estoura o tempo, a operação responde 503 com uma mensagem fixa, e não mais 200 com
`{"vazada": false}`; a tela trata o 503 como falha. Mudaram também o STRIDE do fluxo F1 e o RR-20.

**Link completado na tela (2026-12-03, fatia 2).** O usuário decidiu que, nos formulários, o
endereço digitado sem protocolo (`exemplo.org`, `www.exemplo.org`) é completado com `https://` ao
sair do campo e antes do envio, e que a recusa passa a ter duas mensagens, uma para `http://` e
outra para endereço inválido, no lugar da mensagem única de antes. A regra do servidor não mudou:
ele aceita só o endereço completo com `https://` e não completa nada. Mudaram o RS-21, os fluxos
F3 e F4 e o item 1 da PA-3; entrou o [ADR-034](decisoes/ADR-034-link-completado-na-tela.md). RS-16
e RS-17 não mudam. No mesmo dia, em resposta à LK-4, o usuário decidiu recusar o endereço com `@`
antes da primeira `/` (`https://www.gov.br@site-falso.example`), no servidor e na tela: mudaram
também o RS-21 e o fluxo F9. Os pontos que a decisão não dizia (LK-1 a LK-4) estão no
[fim da seção 8](#link-completado-na-tela-2026-12-03).

**Registro de auditoria da aprovação (2026-12-03, fatia 2).** O usuário decidiu que aprovar uma
organização passa a exigir registro para auditoria: pelo menos uma conferência marcada
(`SITE_OU_REDE_SOCIAL`, `CONTATO`, `DESCRICAO_COMPATIVEL`) e uma observação de 10 a 500
caracteres, guardadas no histórico de decisões com o autor e a data e a hora; e que o histórico,
que não tinha tela nem endpoint, passa a ser lido pelo `ADMIN` em
`GET /api/organizacoes/{id}/decisoes`. Mudaram o RS-15, o fluxo F3, o RS-10, o RS-16, o RS-17, o
RS-20, o RS-22, o RS-26, o RS-30, o RS-33 e a PA-5; entrou o RR-22. Não há RS novo, e a lista de
operações públicas do RS-09 continua com 13 pares. Os pontos que a decisão não dizia (AU-1 a
AU-5) estão na [seção 8](#registro-de-auditoria-da-aprovação-2026-12-03).

**Cenários antecipados da fatia 2 (2026-12-03).** O usuário decidiu os riscos de
[`cenarios/fatia-2.md`](cenarios/fatia-2.md) ("Siga as recomendações") e aprovou o RR-22 e a AU-3.
Para a segurança, muda o seguinte: cada decisão guarda uma cópia de nome, descrição, cidade, UF e
link daquele momento, e a organização ganha `editadoEm` (item 2); a aprovação leva a `versao` que
o `ADMIN` viu, e versão diferente responde 409 (item 3); o `ADMIN` vê o e-mail do responsável,
marcado como não confirmado, só na consulta que alimenta a janela de aprovação (item 4); a lista
de conferências ganha `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO`, e a janela avisa nome igual ao de
outra organização (item 5); o nome do servidor do link aparece em destaque, em ASCII (item 6); e o
histórico de decisões continua legível pelo `ADMIN` depois que a organização exclui a conta
(item 7, [ADR-036](decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md)). Entraram o
[RS-48](#rs-48), o ADR-036 e o risco RR-23 (aceito em 2026-12-04); mudaram RS-10, RS-12, RS-15,
RS-16, RS-20, RS-21, RS-22, RS-30, RS-31, RS-32, RS-33, RS-34 e RS-35, os fluxos F2 e F3, os
riscos RR-4, RR-10 e RR-22 e a seção 5.1. O RS-07 não muda: o aviso da saída que falha é critério
de RF-04 / CA-12 (item 1), e nenhum RS trata do prazo de 20 s do `apiClient` (item 8), que o RS-15
só cita. A lista de operações públicas do RS-09 continua com 13 pares. Os pontos que a decisão não
dizia (CN-1 a CN-9) estão na [seção 8](#cenários-antecipados-da-fatia-2-2026-12-03).

**Cenários antecipados da fatia 3 (2026-12-03).** O usuário decidiu os riscos de
[`cenarios/fatia-3.md`](cenarios/fatia-3.md), pela coluna "Decisão". Para a segurança, muda o
seguinte: criar, renomear e remover categoria gravam, na mesma transação, um registro só de
inserção, com a ação, o autor, a data e a hora, o nome anterior e o nome novo, e renomear e remover
exigem motivo (item 1); o nome da categoria é normalizado antes de validar, comparar e gravar, sem
espaço a mais nem caractere invisível, e precisa de ao menos uma letra (itens 2 e 13, este só na
parte dos invisíveis); e a corrida pela chave única do nome responde 409, nunca 500 (item 5).
No mesmo dia, ao ver o planejamento, o usuário corrigiu dois pontos: a remoção passa a ser
`POST /api/categorias/{id}/remocao`, com o motivo no corpo, e `DELETE /api/categorias/{id}` deixa
de existir; e o nome recebido tem teto de 200 caracteres, conferido antes de uma normalização que
roda em tempo linear. Entraram o [RS-49](#rs-49) e o risco RR-24, que aguarda o aceite; mudaram
RS-08, RS-10, RS-12, RS-16, RS-17, RS-22 e RS-23, o fluxo F7 e o risco RR-10, que deixou de
aceitar categoria sem registro de autor. A leitura do histórico de categorias fica para depois, e
a lista de operações públicas do RS-09 continua com 13 pares: a remoção troca de rota, mas
continua protegida. Não há ADR novo: nenhuma biblioteca entra e nenhuma decisão anterior ganha
exceção. Os pontos que a decisão não dizia (CT-1 a CT-7) estão na
[seção 8](#cenários-antecipados-da-fatia-3-2026-12-03).

**Cenários antecipados da fatia 4 (2026-12-03).** O usuário decidiu os riscos de
[`cenarios/fatia-4.md`](cenarios/fatia-4.md), pela coluna "Decisão": segue a recomendação em
todos os itens, com três decisões próprias (itens 1, 7 e 20). Para a segurança, muda o seguinte:
remover oportunidade grava, na mesma transação, um registro só de inserção, com a ação, o autor
e o perfil dele, a data e a hora, a cópia do título e o motivo, obrigatório para o `ADMIN`; a
remoção passa a ser `POST /api/oportunidades/{id}/remocao`, `DELETE /api/oportunidades/{id}`
deixa de existir, e a organização dona vê, em "Minhas oportunidades", a data e o motivo da
remoção feita pelo `ADMIN` (item 1); o título, o local e a cidade da oportunidade e o nome da
organização passam pela normalização da categoria, a descrição da oportunidade perde os
caracteres invisíveis, a cidade só aceita letras, espaço, hífen e apóstrofo, e o aviso de nome
repetido e a trava do nome comparam pela chave (item 6); a oportunidade guarda `criadaEm` e
`editadaEm`, do servidor, e, com inscrição aceita, local, início e modalidade deixam de mudar,
regra que entra no contrato agora e é construída na fatia 5 (item 7); o link do detalhe mostra o
nome do servidor em ASCII e o aviso de saída (item 8); prazo e início têm teto de 1 ano no
futuro (item 20); título de mesma chave entre as oportunidades disponíveis da mesma organização
responde 409 (item 21); parâmetro de consulta inválido responde 400 com `campos` (item 22); a
recusa da chave estrangeira da categoria vira 400 ao publicar e ao editar e 409 ao remover a
categoria, nunca 500 (item 26); e a descrição e o local ganham a dica sobre dados de pessoas
(item 23). Entraram o [RS-50](#rs-50) e o risco RR-25 (aceito em 2026-12-04); mudaram RS-08,
RS-10, RS-11, RS-12, RS-16, RS-17, RS-20, RS-21, RS-22, RS-23, RS-30, RS-32, RS-35 e RS-48, os
fluxos F3, F4, F7 e F9 e os riscos RR-3, RR-4, RR-10, RR-23 e RR-24, cujas duas partes pendentes
foram respondidas. Fica revista a opção (a) de 2026-12-02 ("a oportunidade não guarda data de
remoção"): a data passa a existir, no registro. A lista de operações públicas do RS-09 continua
com 13 pares: a remoção troca de rota, mas continua protegida. Não há ADR novo: nenhuma
biblioteca entra. Os pontos que a decisão não dizia (CO-1 a CO-9) estão na
[seção 8](#cenários-antecipados-da-fatia-4-2026-12-03), todos decididos: a CO-3, a CO-7 e a CO-9
foram fechadas pela coordenação no mesmo dia, pelo critério 14 e pela decisão de produto já
escrita em [`02-requisitos.md`](02-requisitos.md) (a chave de comparação mantém os números, a
cidade aceita os dois apóstrofos e o motivo do `ADMIN` ganha a dica contra dado pessoal de
terceiros). O aceite do RR-25, que continuava com o usuário, foi dado em 2026-12-04.

**Aceites e cenários antecipados da fatia 5 (2026-12-04).** O usuário aceitou o RR-23, com a
condição de o `ADMIN` escrever às organizações pelo `CONTATO_EMAIL`, a caixa da equipe, diferente
do e-mail de login (`ADMIN_EMAIL`), e aceitou o RR-25; a CN-7 fica atendida pelo aviso do
cadastro de organização decidido no PR #23, sem frase nova (RS-31). Decidiu também os riscos de
[`cenarios/fatia-5.md`](cenarios/fatia-5.md) ("aprovado como você propôs"). Para a segurança,
muda o seguinte: a `mensagem` da inscrição perde os caracteres invisíveis e as marcas de direção,
e a vazia é gravada como ausente (item 14, RS-16); com a oportunidade indisponível, "Minhas
inscrições" não devolve local, início nem modalidade (item 1, RS-22); a inscrição avisa a edição
da oportunidade feita depois dela (item 3, RS-48); e a lista de inscritos ganha o aviso fixo de
que nome, e-mail e mensagem são informados por quem se inscreve (item 22, RS-30). Sem código: o
RR-10 foi reafirmado (item 23), o RR-4 e o RR-14 ganharam anotações (itens 26 e 29), o RR-25
ganhou o contorno da trava (item 3) e as listas de inscritos devolvidas na reaprovação (item 27),
e entrou o risco RR-26 (item 25). Mudaram RS-16, RS-22, RS-30, RS-31 e RS-48 e os fluxos F5 e F6.
Não há RS nem ADR novo, e a lista de operações públicas do RS-09 continua com 13 pares. Os pontos
que a decisão não dizia (IN-1 a IN-5) estão na
[seção 8](#cenários-antecipados-da-fatia-5-2026-12-04); só a IN-5 é pergunta ao usuário, e não
bloqueia a fatia.

**Cenários antecipados da fatia 6 (2026-12-04).** O usuário decidiu os riscos de
[`cenarios/fatia-6.md`](cenarios/fatia-6.md) ("ok nas recomendações", com ajustes) e as cinco
perguntas de [`cenarios/cnpj.md`](cenarios/cnpj.md). Para a segurança, muda o seguinte: o backend
não inicia com `CONTATO_EMAIL` igual a `ADMIN_EMAIL`, comparados depois da normalização, nem, fora
do perfil `dev`, sem `CONTATO_EMAIL` (IN-5, item 12; RS-29); aprovar só vale para organização
`PENDENTE`, rejeitar vale para `PENDENTE` e `APROVADA`, e a `REJEITADA` não recebe decisão (item
1; RS-15); desativar e reativar usuário gravam um registro só de inserção, com motivo obrigatório
ao desativar (itens 2, 3 e 19; [RS-51](#rs-51), novo); a exclusão da conta de `ORGANIZACAO` remove
as oportunidades uma a uma, com a versão e com registro (item 7; RS-50); "Esqueci minha senha"
fica só com o limite por e-mail, sem limite por IP, e o limite de tentativas de uso do link, que
também era por IP, sai (item 9; RS-38,
[ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)); o trabalho assíncrono da
redefinição captura toda exceção e escreve no log só o id e o tipo do erro, e o descarte e o 429
escrevem uma linha sem e-mail nem IP (item 23; RS-33, RS-36, RS-42); e o CNPJ opcional da
organização entra com dígito verificador, selo calculado no servidor e número visível só para o
`ADMIN` e para a própria organização (item 15 e `cnpj.md`; [RS-52](#rs-52), novo;
[ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), com as regras finais). Sem
código: o RR-16 passa a cobrir a troca de senha e a exclusão da conta sem aviso à dona (item 24);
o RR-25 (g) foi fechado como aceito (item 26); o RR-10 perdeu a desativação de usuário; o RR-17
foi reescrito sem o limite por IP; e entraram o RR-27 (excluir a conta e cadastrar de novo, item
25) e o RR-28 (limites do CNPJ e do selo); o usuário aceitou o RR-27 (b) e o RR-28 em
2026-12-05, quando também decidiu apagar o CNPJ na exclusão da conta (RS-52). Mudaram RS-15, RS-29, RS-32,
RS-33, RS-36, RS-37, RS-38, RS-39, RS-42, RS-47 e RS-50, os fluxos F3, F7, F8 e F11 e os riscos
RR-4, RR-7, RR-10, RR-16, RR-17, RR-20, RR-23 e RR-25. Fica revista a PL-4, nos dois limites por
IP. A lista de operações públicas do RS-09 continua com 13 pares. Os pontos que a decisão não
dizia (SG-1 a SG-10) e os ajustes pedidos a `02-requisitos.md` estão na
[seção 8](#cenários-antecipados-da-fatia-6-2026-12-04).

**Publicação de teste (2026-12-05; Fase 8 adiantada,
[ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md)).** O usuário aprovou o plano e as
decisões 5 a 9 de [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md) e fez dois
pedidos novos: só a conta do `ADMIN_EMAIL` atual fica como `ADMIN` ativa, e a lista de usuários
ganha filtros, busca e paginação. Para a segurança, muda o seguinte: o bloqueio por senha errada
deixa uma linha fixa no log (item 17; RS-04); o banco da publicação usa um usuário sem privilégio
global, conferido com `SHOW GRANTS` (item 16; RS-19); os cabeçalhos `X-Forwarded-*` são ignorados
(item 14; RS-24); `FRONTEND_ORIGEM` só é aceita como origem `https`, sem caminho nem barra final
(item 2; RS-41); o SMTP tem prazo de 10 s (item 3; RS-42); a violação de chave única não leva o
e-mail ao log (item 18; RS-33); a demonstração fica ligada, com `DEMO_SENHA` diferente da senha
do `ADMIN`, e a caixa que envia e-mail é diferente do `ADMIN_EMAIL` (decisões 5, 7 e 8; RS-29); o
aviso de privacidade diz onde os dados ficam e quem envia o e-mail (decisão 6; RS-31); a imagem
da API e o `netlify.toml` ganham requisito próprio (itens 1, 13 e 15; RS-53, RS-54); e a
inicialização desativa, com registro, toda conta `ADMIN` que não seja a do `ADMIN_EMAIL` atual
(RS-55, [ADR-042](decisoes/ADR-042-admin-unico-ativo.md)). Entraram o fluxo F13, o
[RS-53](#rs-53), o [RS-54](#rs-54), o [RS-55](#rs-55), o ADR-042, o
[ADR-043](decisoes/ADR-043-publicacao-de-teste-decisoes-de-seguranca.md) e os riscos RR-29 a
RR-33; mudaram RS-04, RS-19, RS-24, RS-26, RS-29, RS-31, RS-33, RS-37 (só o texto), RS-41, RS-42
e RS-51, os fluxos F2 e F7 e a [implantação](#condições-para-uma-implantação-pública), na seção
6. A lista de operações públicas do RS-09 continua com 13 pares. O que depende de Spring Boot,
Netlify, Northflank ou Gmail e não está no código do projeto está marcado **a conferir**. Os
pontos que a decisão não dizia (PT-1 a PT-14) estão na
[seção 8](#publicação-de-teste-2026-12-05); PT-7, PT-8 e PT-9 foram decididos pela opção mais segura em 2026-12-05 e ficam registrados no PR para o usuário conferir.

**Texto na busca pública (2026-12-05; pedido do usuário).** `GET /api/oportunidades` (RF-15,
UC-10) ganha o parâmetro opcional `texto`, de 2 a 80 caracteres depois de aparado, procurado no
título e na descrição das oportunidades disponíveis e abertas, e a tela o leva para o endereço
(`?texto=`). Não há RS novo nem operação pública nova: a lista do RS-09 continua com 13 pares.
Mudaram o RS-16 (tamanho, 400 em `campos.texto` sem repetir o valor), o RS-18 (parâmetro com
escape de `%`, `_` e do caractere de escape; só `titulo` e `descricao`; na consulta que já filtra
disponível e aberta), o RS-33 (o texto procurado não é dado pessoal e pode ficar na URL, com o
limite dessa leitura registrado lá) e o fluxo F9. Dois pontos que o pedido não dizia: não há teto
separado no valor bruto (o tamanho é contado depois de aparar, como o pedido diz), e o `texto`
vazio depois de aparado fica com o critério de RF-15, em `02-requisitos.md` (RS-16).

**Contrato OpenAPI só no perfil `dev` (2026-12-05; decisão do usuário).** Na primeira subida no
Northflank, o log avisou que `/v3/api-docs` vem ligado por padrão. O usuário decidiu: o contrato
OpenAPI e a interface do Swagger ficam desligados fora do perfil `dev`
(`springdoc.api-docs.enabled=false` e `springdoc.swagger-ui.enabled=false` no
`application.properties`; o `application-dev.properties` liga os dois). `GET /v3/api-docs` sai da
lista pública do RS-09, que passa de 13 para **12 pares** no perfil padrão (16 no perfil `dev`,
como antes), e responde 401 fora do `dev`, como toda rota fora da lista. Mudaram o
[RS-09](#rs-09), o [ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md) (revisto), o
fluxo F13 (uma linha), o risco RR-12 e, na
[implantação](#condições-para-uma-implantação-pública), a condição 8 e o item 4 do roteiro. Não
há RS novo. As menções a "13 pares" nos parágrafos acima são o registro de cada data e não foram
reescritas. Consequência aceita pelo usuário: quem avalia não vê o contrato no site publicado; vê
no perfil `dev`, na própria máquina. O ponto que a decisão não dizia (PT-15) está na
[seção 8](#publicação-de-teste-2026-12-05).

**Busca ampliada e marca de demonstração (2026-12-05; decisões do usuário sobre
[`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)).** O usuário aprovou os itens 1 a 23
como recomendados e respondeu às perguntas A a D. Para a segurança, muda o seguinte: o `texto` da
busca pública passa a ser separado em palavras, no máximo 5, comparadas pelo começo de palavra com
uma lista fechada de seis campos (título, descrição, cidade, nome da categoria, nome da
organização e público, este por código), com o escape feito num ponto só (itens 8, 10, 15, 18 e
19; RS-18, RS-14); o tamanho de 2 a 80 é conferido antes de qualquer separação, e nenhuma
expressão regular roda sobre o texto além da classe fixa `\p{M}` (itens 5, 11 e 22; RS-16); o
dicionário de sinônimos não sai em resposta nem em log, não tem termo de saúde, religião, etnia
nem orientação sexual, e a resposta não diz qual sinônimo casou (item 20, pergunta C; RS-33);
saem o campo Cidade, o parâmetro `cidade` e a operação pública `GET /api/oportunidades/cidades`
(item 21; RS-09, RS-16); a faixa fixa de demonstração sai, e cada oportunidade fictícia passa a
sair marcada, pelo dado e não pela variável `DEMO_ATIVA`, com uma linha de site de teste no
rodapé e no cadastro (itens 1 a 4 e 23, pergunta A; RS-56). Entraram o [RS-56](#rs-56) e o risco
RR-34 (palavras enchidas na descrição, item 17); mudaram RS-09, RS-12, RS-14, RS-16, RS-18,
RS-22 e RS-33, os fluxos F9 e F13, os riscos RR-3, RR-30, RR-31 e RR-32, as condições 4 e 13 da
[implantação](#condições-para-uma-implantação-pública), a PT-12 e a decisão 6; RS-15, RS-20,
RS-26, RS-50 e RS-52 só perderam a menção às sugestões de cidade. O enunciado do RS-31 não muda
(pergunta D). **A lista de operações públicas do RS-09 passa de 12 para 11 pares** no perfil
padrão (15 no perfil `dev`): o item 21 dos cenários diz "de 13 para 12", número que não
desconta o contrato OpenAPI, fora da lista desde o mesmo dia (BA-1). Não há ADR novo de segurança
nem biblioteca nova. Os pontos que a decisão não dizia (BA-1 a BA-8) estão na
[seção 8](#busca-ampliada-2026-12-05). **Revisto no mesmo dia, na rodada 1 do `/gate`:** RS-16
(o apóstrofo tipográfico do `texto` vira o comum depois da conferência do tamanho), RS-18
(redação do item de revisão), RS-28 e RS-53 (pausa do Dependabot até a entrega e o que isso
deixa sem atualização nas imagens; RR-31 f, PT-14) e RS-56 (o campo `demonstracao` também nas
respostas de criar e de editar; BA-8).

**Cidade pela lista do IBGE (2026-12-06; decisões do usuário sobre
[`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md)).** O usuário aprovou os itens 1 a 22 (o 23
e o 24 ficam para depois) e respondeu às perguntas A a D. Para a segurança, muda o seguinte: a
cidade da organização e a da oportunidade deixam de ser texto livre e passam a ser um município
da lista do IBGE, versionada no repositório, gerada uma vez de uma fonte única e nunca consultada
em execução; o pedido continua só com `cidade` e `uf`, e o servidor resolve pela chave de
comparação dentro da UF, grava código e nome da própria lista e ignora código vindo do corpo
(itens 2, 4, 5, 9 e 20; RS-57, RS-16, RS-12); a edição do perfil da organização entra com a mesma
conferência (item 10); a trava com inscrição aceita compara pelo código, a cidade antiga sem
mudança é aceita e fica sinalizada, e o `ADMIN` vê "Cidade fora da lista do IBGE.", sem ação dele
(itens 1 e 11, pergunta A; RS-48); a sinalizada segue na busca, sem prazo nesta etapa (pergunta
B; RR-35); e na oportunidade `ONLINE` a cidade passa a opcional (pergunta D; RS-16). Entraram o
[RS-57](#rs-57), o [ADR-045](decisoes/ADR-045-lista-de-municipios-do-ibge.md) e o risco RR-35;
mudaram RS-16 e RS-48, os fluxos F3, F4 e F10 e o RR-25 (c), resolvido na parte da cidade da
organização. **Nenhuma operação nova: a lista do RS-09 continua com 11 pares**, e não há
biblioteca nem variável de ambiente nova; há migração nova. Os pontos que a decisão não dizia
(IB-1 a IB-9) estão na [seção 8](#cidade-pela-lista-do-ibge-2026-12-06).

**Acesso com sessão ativa e Ajuda por perfil (2026-12-06; decisões do usuário sobre
[`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md)).** O usuário aprovou os 14 itens como
recomendados: 1 a 12 e 14 entram agora, e o 13 vira risco residual, sem código. Para a segurança,
muda o seguinte: com sessão ativa, `/entrar`, `/cadastro`, `/cadastro/organizacao` e
`/esqueci-minha-senha` desviam para o destino de retorno ou para a página inicial, por um único
componente, que lê só `location.state.destino` e usa o mesmo `destinoSeguro` do login, e destino
que é tela de acesso vira `/` (itens 1, 3, 4 e 5; RS-43); na `/nova-senha` com sessão ativa, o
token sai do endereço no primeiro desenho, o aviso não leva nome nem e-mail da conta aberta, e o
"Sair" dali encerra a sessão sem sair da tela, com o token só em memória e o formulário só depois
do 204 (item 2; RS-41, RS-22, RS-30); a "Ajuda" por perfil é filtro de tela, com todos os textos
no pacote público (itens 10 a 12; RS-10). Entrou o risco RR-36 (o desvio confia no usuário em
memória; item 13); mudaram RS-10, RS-41 e RS-43 e os fluxos F2 e F11. **Nenhuma operação nova: a
lista do RS-09 continua com 11 pares**; não há RS, ADR, biblioteca, variável de ambiente nem
migração nova, e o backend não muda. Os pontos que a decisão não dizia (AS-1 a AS-6) estão na
[seção 8](#acesso-com-sessão-ativa-e-ajuda-por-perfil-2026-12-06).

**Fase 6: integração (2026-12-06; decisões do usuário sobre
[`cenarios/fase-6.md`](cenarios/fase-6.md)).** O usuário aprovou os itens 1 a 12 como
recomendados, inclusive o 3, que descarta um pedido dele. Para a segurança, muda o seguinte: na
lista do `ADMIN`, a data e o motivo da rejeição saem da linha da `REJEITADA` e ficam só no
histórico, e a `PENDENTE` em nova análise continua mostrando a rejeição anterior na linha e na
janela de aprovação (item 1; RS-15); a colagem de data só aceita formato inteiro e sem
ambiguidade, com ano de 4 algarismos e sem adivinhar a ordem (item 2; RS-34); o campo de usuário
oculto da `/nova-senha` foi descartado, porque toda origem para o e-mail piora a segurança (item
3; RS-41, RS-39, RS-09, RS-07); a equipe nunca troca e-mail nem data de nascimento à mão, nem
pelo banco: o caminho é excluir a conta e cadastrar de novo, e a "Ajuda" e as dicas não dizem
como o e-mail do `ADMIN` é definido (item 4; RS-32, RS-10); o resumo de erros no topo dos
formulários não existe em Entrar nem em "Esqueci minha senha", nunca repete o valor digitado e
não esconde a recusa do servidor (item 5; RS-17, com remissão em RS-03, RS-36 e RS-46); e os
termos de benefício do dicionário da busca ficam como risco aceito, com conferência no site
publicado na Fase 7 (item 11; RR-37). Entrou o risco RR-37; mudaram RS-03, RS-10, RS-15, RS-17,
RS-32, RS-34, RS-36, RS-41 e RS-46 e os fluxos F1, F2, F3, F8, F9 e F11. **Nenhuma operação
nova: a lista do RS-09 continua com 11 pares**; não há RS, ADR, biblioteca, variável de ambiente
nem migração nova, e no backend só muda o arquivo do dicionário de sinônimos. Os itens 6 a 10 e
12 não trazem regra de segurança. Os pontos que a decisão não dizia (FI-1 a FI-6) estão na
[seção 8](#fase-6-integração-2026-12-06).

**Fase 7: verificação (2026-12-06; decisões do usuário sobre
[`cenarios/fase-7.md`](cenarios/fase-7.md)).** O usuário aprovou os 26 itens como recomendados,
com dois ajustes (F7-3 e F7-4). Para a segurança, muda o seguinte: a idade é conferida comparando
a data recebida com a data de hoje menos 18 e menos 121 anos, sem somar anos à data recebida, que
estourava com ano extremo e dava 500 no cadastro público, e quem nasceu em 29/02 completa 18 anos
em 1º/03 (F7-1, F7-23; RS-34); na edição de oportunidade, o início novo não pode ser anterior ao
dia da publicação, e valor fora da faixa do banco nunca chega à gravação (F7-2; RS-16); o valor
que o leitor de JSON não converte para o tipo do campo responde 400 no campo, com "Valor
inválido." e nada da biblioteca, e número ou vetor em campo de data passa pelas mesmas regras
(F7-8; RS-23, RS-16); `page` acima do teto responde 400 em `campos.page` (F7-9; RS-26); a linha
de log do 500 ganha o método e o padrão da rota, e nada mais (F7-11; RS-33); um teste
parametrizado "nunca 500" manda entrada hostil a cada operação com corpo e a cada listagem
paginada (F7-10; RS-23); e, no site publicado, a credencial do `ADMIN` vai a quem avalia só pelo
formulário de entrega e a senha da conta é trocada depois da avaliação, nenhuma senha entra no
repositório nem na conversa com o assistente, a rodada adversarial roda só local, e lá só se faz
o percurso feliz com contas de teste (F7-4, F7-5, F7-6; RS-55, RS-29,
[ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md)). O HSTS e o redirecionamento de
`http`, conferidos antes da decisão, viraram evidência do RS-54. **Nenhum RS novo: continuam
57**; a rodada adversarial ficou no RS-23 (FV-1). Entrou o ADR-046; mudaram RS-16, RS-23, RS-26,
RS-29, RS-33, RS-34, RS-54 e RS-55, os fluxos F1, F4, F9 e F13 e o roteiro da publicação.
**Nenhuma operação nova: a lista do RS-09 continua com 11 pares**; não há biblioteca, variável de
ambiente nem migração nova. Os demais itens não trazem regra de segurança nova: o aviso fixo da
busca por termo de benefício (F7-3) é critério de `02-requisitos.md` e reduz o RR-37, e o F7-22
é risco aceito pelo usuário, sem mudança. Os pontos que a decisão não dizia (FV-1 a FV-11) estão
na [seção 8](#fase-7-verificação-2026-12-06).

## Como ler

- **Identificadores estáveis.** Um `RS-xx` publicado não é renumerado. Requisito retirado continua
  na lista, marcado como "removido". Requisito novo recebe o número seguinte.
- **Fluxos.** `F1` a `F13`, listados na [seção 2](#2-modelo-de-ameaças-stride-por-fluxo).
- **STRIDE.** Cada ameaça é classificada por uma letra: **S** falsificação de identidade
  (*spoofing*), **T** adulteração (*tampering*), **R** repúdio, **I** exposição de informação,
  **D** negação de serviço, **E** elevação de privilégio.
- **Dois termos que aparecem muito.** *XSS*: script de terceiro rodando dentro da página do
  Tsugira. *CSRF*: outro site disparando uma requisição ao Tsugira com a credencial que o navegador
  anexa sozinho.
- **Verificação.** Cada RS traz a camada do teste, o nome do teste e o critério. O nome entre
  aspas é o texto do `@DisplayName` (backend) ou do `it(...)` (frontend). Um mesmo teste pode
  comprovar um critério de aceitação e um RS: nesse caso leva os dois identificadores.
- **Camadas.** *Service*: JUnit 5 + Mockito, sem banco: toda regra de negócio tem teste aqui.
  *Controller*: MockMvc com a cadeia de segurança ativa, exercitando a aplicação inteira até o
  schema `tsugira_test` (decisão do usuário na Fase 4). *Unidade*: JUnit 5 sem Spring nem banco,
  para regra pura, como o validador de senha. *Repository*: MySQL real, schema `tsugira_test`. *Inicialização*: teste que sobe o contexto
  do Spring. *Componente*, *Página* e *Cliente HTTP*: Vitest + React Testing Library. *Lint*:
  `npm run lint`. *CI*: job `seguranca` de `.github/workflows/ci.yml`. *Revisão*: conferência do
  revisão de segurança no portão de qualidade, usada só onde não cabe teste. Desde a publicação
  de teste (2026-12-05): *Configuração*: teste que lê um arquivo de configuração do repositório
  como texto (`netlify.toml`, `Dockerfile`, `application.properties` de produção), sem
  biblioteca nova; *Roteiro*: conferência feita pelo usuário no painel ou no site publicado, com
  o resultado registrado no ADR-037 ou em `08-entrega.md`, usada só para o que o CI não alcança.
- **A conferir.** Marca um comportamento de Spring Boot, Netlify, Northflank ou Gmail que não
  está no código do projeto e ainda não foi lido na documentação oficial. O requisito vale como
  está escrito; o que a marca pede é conferir a explicação ou o meio antes do código.
- **Nomes de classe, rota e campo** não são definidos aqui: vêm da Fase 3 e da Fase 4.

## Resumo das decisões desta fase

| Assunto | Decisão | Registro |
|---|---|---|
| Autenticação | JWT de 30 minutos, sem renovação, só com `sub`, `iat` e `exp`; o usuário é conferido no banco a cada requisição | [ADR-008](decisoes/ADR-008-autenticacao-jwt.md); RS-05, RS-06 |
| Onde o token fica | cookie `HttpOnly`, sempre `Secure`, `SameSite=Strict`; proteção CSRF do Spring Security ligada; frontend e API no mesmo host | [ADR-009](decisoes/ADR-009-token-em-cookie-httponly.md); RS-07, RS-08, RS-24 |
| Limite de tentativas | 5 falhas em 15 minutos bloqueiam o e-mail por 15 minutos (429); estado em memória, com teto de 10 000 e-mails; a tentativa é reservada antes da conferência da senha | [ADR-010](decisoes/ADR-010-limite-de-tentativas-de-login.md); RS-04 |
| Registro das aprovações (revisto na fatia 2, 2026-12-03) | histórico: cada aprovação e cada rejeição vira um registro com data e autor, nunca alterado nem apagado (salvo a cópia do CNPJ, posta em nulo na exclusão da conta da organização; RS-52); a aprovação guarda também as conferências marcadas e a observação; só o `ADMIN` lê o histórico, e nenhum endpoint escreve nele. Dos cenários da fatia 2 (2026-12-03): cada registro guarda a cópia dos dados da organização naquele momento; a aprovação só vale para a `versao` que o `ADMIN` viu (409 se mudou); o histórico continua legível depois que a organização exclui a conta | RS-15; [ADR-036](decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md) |
| Análise da organização pelo `ADMIN` (fatia 2, 2026-12-03) | uma consulta só do `ADMIN`, de uma organização por vez, alimenta a janela de aprovação: dados atuais, `versao`, e-mail do responsável marcado como não confirmado e aviso de nome igual; o e-mail não sai em nenhuma outra resposta; toda edição do perfil fica datada (`editadoEm`), e a lista avisa a edição feita depois da aprovação; o nome do servidor do link aparece em destaque, em ASCII | RS-48, RS-21, RS-22, RS-30 |
| Registro das ações do `ADMIN` em categorias (fatia 3, 2026-12-03) | criar, renomear e remover categoria gravam, na mesma transação, um registro só de inserção: ação, autor (o `ADMIN` da sessão), data e hora do servidor, nome anterior e nome novo copiados; motivo obrigatório ao renomear e ao remover; a remoção passa a ser `POST /api/categorias/{id}/remocao`, com o motivo no corpo, e `DELETE /api/categorias/{id}` deixa de existir; nenhuma operação da API lê, altera ou apaga o histórico, e a tela de leitura fica para depois | RS-49, RS-08, RS-10, RS-12; RR-10 revisto; RR-24 |
| Nome da categoria (fatia 3, 2026-12-03) | teto de 200 caracteres no valor recebido, conferido antes de normalizar; depois, normalizado no servidor, em tempo linear, antes de validar, comparar e gravar: tabulação, quebra de linha e espaços Unicode viram espaço comum, caracteres invisíveis e marcas de direção saem, as pontas são aparadas e espaços seguidos viram um; depois, 3 a 60 caracteres e ao menos uma letra; a corrida pela chave única responde 409; letra parecida de outro alfabeto fica para depois | RS-16, RS-23; RR-24 |
| Registro da remoção de oportunidade (fatia 4, 2026-12-03) | remover oportunidade grava, na mesma transação, um registro só de inserção: ação, autor (o usuário da sessão) e perfil dele, data e hora do servidor, cópia do título e motivo; motivo obrigatório para o `ADMIN`, e a dona remove sem motivo; a remoção passa a ser `POST /api/oportunidades/{id}/remocao`, e `DELETE /api/oportunidades/{id}` deixa de existir; a organização dona vê, em "Minhas oportunidades", a data e o motivo da remoção feita pelo `ADMIN`; o registro não impede a exclusão da conta de quem removeu; a tela de leitura do histórico fica para depois | RS-50, RS-08, RS-10, RS-12, RS-22, RS-32; RR-10 revisto; RR-25 |
| Textos da oportunidade e nome da organização (fatia 4, 2026-12-03) | título, local e cidade da oportunidade e nome da organização: teto no valor bruto, depois a normalização da categoria, o tamanho do vocabulário e ao menos uma letra; cidade só com letras, espaço, hífen e apóstrofo (o comum ou o tipográfico, gravado como o comum); descrição da oportunidade sem caracteres invisíveis, com as quebras de linha; chave de comparação sem acentos, em minúsculas, só com letras e números (só a da categoria ignora os números); título de mesma chave entre as oportunidades disponíveis da mesma organização responde 409, também na corrida; o aviso de nome repetido e a trava do nome comparam pela chave dos dois nomes; prazo e início com teto de 1 ano no futuro; parâmetro de consulta inválido responde 400 com `campos`; a recusa da chave estrangeira da categoria responde 400 ou 409, nunca 500 | RS-16, RS-23, RS-35, RS-48; RR-3, RR-23 e RR-24 revistos; RR-25 |
| Edição de oportunidade publicada (fatia 4, 2026-12-03) | `criadaEm` e `editadaEm` gravados pelo servidor, com o relógio injetado, e devolvidos no detalhe; com inscrição aceita, local, cidade, UF, início e modalidade não mudam (regra no contrato na fatia 4, construída na fatia 5); o link do detalhe mostra o nome do servidor em ASCII e o aviso de saída; a descrição e o local levam a dica sobre dados de pessoas | RS-48, RS-12, RS-22, RS-21, RS-30; RR-25 |
| Inscrições (fatia 5, 2026-12-04) | `mensagem` com teto de 500 no valor bruto, sem caracteres invisíveis nem marcas de direção, e gravada como ausente quando fica vazia; com a oportunidade indisponível, "Minhas inscrições" não devolve local, início nem modalidade; a inscrição avisa a edição da oportunidade feita depois dela; a lista de inscritos avisa que nome, e-mail e mensagem são informados por quem se inscreve e que o e-mail não é confirmado; ficam como riscos aceitos o status de inscrição sem data, o contorno da trava, o e-mail visível das pendentes e recusadas e a nova inscrição depois da recusa | RS-16, RS-22, RS-48, RS-30; RR-4, RR-10, RR-14, RR-25, RR-26 |
| Decisão da organização pelo status (fatia 6, 2026-12-04) | aprovar só vale para `PENDENTE`; rejeitar, para `PENDENTE` e `APROVADA`; a `REJEITADA` não recebe decisão; fora disso, 409 sem registro; rejeitar uma `APROVADA` tira as oportunidades dela das respostas públicas na hora, sem removê-las, e só uma nova aprovação as devolve | RS-15, RS-14; RR-23 (d) revisto |
| Registro da desativação de usuário (fatia 6, 2026-12-04) | desativar e reativar gravam, na mesma transação, um registro só de inserção: conta alvo, ação, autor (o `ADMIN` da sessão), data e hora do servidor e motivo, obrigatório ao desativar (10 a 500 caracteres); sem registro quando a situação não muda; nenhuma operação da API lê o histórico | RS-51; RR-10 revisto |
| Exclusão da conta de organização (fatia 6, 2026-12-04) | as oportunidades disponíveis são removidas uma a uma, com a conferência da versão, cada uma com registro `REMOVIDA` de perfil `ORGANIZACAO`, na transação da exclusão; a remoção em lote deixa de existir; os dados das oportunidades removidas ficam no banco e nunca saem em resposta pública; trocar a senha e excluir a conta não enviam aviso por e-mail | RS-50, RS-32; RR-25 (g) fechado; RR-16, RR-27 |
| CNPJ da organização (fatia 6, 2026-12-04; só se entrar no corte de 06/12) | opcional; normalizado e validado pelo dígito verificador, inclusive no formato alfanumérico; repetido é aceito com a mesma resposta, e só o `ADMIN` é avisado; a conferência do CNPJ não aprova sozinha; selo calculado no servidor a cada resposta (última decisão `APROVADA`, com a conferência do CNPJ e a cópia igual ao número gravado), nunca gravado nem recebido; unicidade só entre conferidos; o número só aparece para o `ADMIN` e para a própria organização e é apagado da organização e do histórico na exclusão da conta (2026-12-05) | RS-52; [ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md); RR-28 |
| E-mail da equipe diferente do e-mail de login (fatia 6, 2026-12-04) | o backend não inicia com `CONTATO_EMAIL` igual a `ADMIN_EMAIL`, depois da normalização, nem, fora do perfil `dev`, sem `CONTATO_EMAIL`; a mensagem diz qual variável trocar, sem mostrar os e-mails | RS-29; RR-23 |
| Dependências do backend | OSV-Scanner no job `seguranca` do CI | [ADR-011](decisoes/ADR-011-verificacao-de-dependencias-do-backend.md); RS-28 |
| Conta `ADMIN` | criada na inicialização a partir do `.env`; nenhuma senha nem hash no repositório | [ADR-012](decisoes/ADR-012-criacao-da-conta-admin.md); RS-29 |
| Senha (revista no PR de senhas, 2026-12-02) | de 8 a 72 caracteres, só do `!` ao `~` do ASCII (letras sem acento, números e símbolos, sem espaço); maiúscula, minúscula, número e símbolo onde a senha é definida; no login e na "senha atual", só o conjunto de caracteres | [ADR-013](decisoes/ADR-013-politica-de-senha.md); RS-02, RS-03, RS-32 |
| Guarda da senha (2026-12-02) | BCrypt com custo 12; hash antigo de custo menor continua valendo, sem regravação no login | [ADR-031](decisoes/ADR-031-bcrypt-custo-12.md); RS-01 |
| Banco | usuário `tsugira_app`, de privilégio mínimo; nunca `root` | [ADR-002](decisoes/ADR-002-mysql-local-sem-docker.md); RS-19 |
| Idade mínima | 18 anos, validada no backend, com o relógio do servidor | RS-34 |
| Links externos (revisto na fatia 2, 2026-12-03) | só `https`; a tela completa com `https://` o endereço digitado sem protocolo; o servidor não completa nada e recusa o que não for `https://` completo, inclusive o endereço com `@` antes da primeira `/`, com uma mensagem para `http://` e outra para endereço inválido | [ADR-034](decisoes/ADR-034-link-completado-na-tela.md); RS-21 |
| Risco de P-7 | alto; por decisão do usuário, o nome da organização não muda depois da aprovação | [seção 5.1](#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada); RS-35 |
| Avisos contra golpe | um no detalhe da oportunidade e outro no formulário de inscrição, como critérios de RF-16 e RF-19 | RR-4; seção 8, PA-4 |
| Exclusão da conta | a confirmação por senha é adequada, com limite de tentativas e senha fora da URL | [seção 5.2](#52-confirmação-por-senha-na-exclusão-da-conta-rf-27); RS-32 |
| Recuperação de senha (2026-12-02) | link enviado ao e-mail, com resposta única para qualquer e-mail; token de 32 bytes aleatórios, guardado só como hash, de uso único e válido por 30 minutos; 3 pedidos por e-mail a cada 60 minutos. Revisto em 2026-12-04 (fatia 6): sem limite por IP, nem nos pedidos nem no uso do link | RS-36, RS-37, RS-38, RS-39; [ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md); RR-9 reaberto; RR-17 |
| Envio de e-mail (2026-12-02) | atrás de uma interface: no perfil `dev`, o link sai no console do backend; nos demais, SMTP com TLS, configurado no `.env`; sem SMTP, nada é enviado nem escrito | [ADR-029](decisoes/ADR-029-envio-de-email-atras-de-interface.md); RS-41, RS-42 |
| Sessões depois de trocar ou redefinir a senha (2026-12-02) | token emitido antes da senha nova recebe 401; na redefinição por e-mail caem todas as sessões, e na troca de "Meus dados" só continua a sessão que fez a troca, com um cookie novo | [ADR-030](decisoes/ADR-030-redefinicao-de-senha-encerra-sessoes.md); RS-40 |
| Volta à tela de origem (2026-12-02) | depois do login, só caminho interno do próprio site; qualquer outro destino vira a página inicial | RS-43 |
| Sugestões de cidade (2026-12-02; **retiradas em 2026-12-05**, na busca ampliada) | era operação pública; devolvia só uma lista de até 10 nomes de cidade de oportunidades disponíveis e abertas; termo de 2 a 80 caracteres. Saiu com o campo Cidade: a cidade é procurada pelo `texto` | RS-09 |
| Denúncias (2026-12-02, desejável) | denunciar não tira nada do ar: só a decisão do `ADMIN`, uma única vez e registrada; uma denúncia por pessoa em cada oportunidade; quem denunciou não aparece para ninguém; ao excluir a conta, a denúncia fica sem o vínculo e sem o comentário; sem limite de quantidade; a organização remover a oportunidade ou excluir a conta não tira a denúncia da fila do `ADMIN` | RS-44, RS-45, RS-22, RS-32; RR-18 |
| E-mail de contato da página "Ajuda" (2026-12-02) | `CONTATO_EMAIL` do `.env`, que não é segredo, chega ao frontend no build; só variáveis com o prefixo `CONTATO_` chegam lá, e o CI confere que o bundle não leva segredo | RS-27 |
| Campo de senha e medidor de força (2026-12-02; revisto no teste do PR de senhas) | copiar e recortar impedidos em todo campo de senha; colar impedido só nos campos de confirmação; medidor `zxcvbn-ts` com dicionários comum, inglês e português, mais o português sem acento e os dados pessoais do formulário, carregado só onde a senha é definida (cadastros, troca e redefinição) e calculado só no navegador | [ADR-032](decisoes/ADR-032-medidor-de-forca-da-senha.md); RS-46 |
| Senha vazada ou repetida (2026-12-02; revisto no teste do PR de senhas) | aviso, não bloqueio: Pwned Passwords por k-anonimato, consultado pelo backend numa operação pública que responde só se a senha é vazada; no cadastro de cidadão desde o PR de senhas, no de organização na fatia 2, na troca e na redefinição na fatia 6; a tela consulta 500 ms depois de a pessoa parar de digitar e ao sair do campo, só com a senha dentro da regra e uma vez por senha, com um mapa só em memória (PS-16), e uma única nova tentativa quando a consulta falha (PS-17); aviso de nova senha igual à anterior (na redefinição, conferida contra o hash só ao gravar); sem resposta do serviço, a operação responde 503 com mensagem fixa (PS-19) e a tela segue sem aviso; sem limite de uso próprio | [ADR-033](decisoes/ADR-033-aviso-de-senha-vazada.md); RS-47, RS-09; RR-8, RR-20, RR-21 |
| Publicação de teste (2026-12-05) | frontend no Netlify, com proxy de `/api/*`, e API e MySQL no Northflank; cabeçalhos `X-Forwarded-*` ignorados; `FRONTEND_ORIGEM` só como origem `https`, sem caminho nem barra final; imagem da API em dois estágios, sem `root`, sem `.env` e sem segredo de build; cabeçalhos de segurança e ordem das regras no `netlify.toml`; SMTP com prazo de 10 s; usuário do banco sem privilégio global; demonstração ligada, com aviso fixo (trocado na busca ampliada pela marca do RS-56) e `DEMO_SENHA` diferente da senha do `ADMIN`; caixa do Gmail só para envio, diferente do `ADMIN_EMAIL`; aviso de privacidade com o lugar dos dados; sem limite de taxa na borda, aceito com data | [ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md), [ADR-043](decisoes/ADR-043-publicacao-de-teste-decisoes-de-seguranca.md); RS-19, RS-24, RS-29, RS-31, RS-33, RS-41, RS-42, RS-53, RS-54; RR-29 a RR-32 |
| Uma só conta `ADMIN` ativa (2026-12-05) | em toda inicialização, só a conta do `ADMIN_EMAIL` atual fica como `ADMIN` ativa: as outras são desativadas, com registro de autor "sistema"; `ADMIN_EMAIL` vazio não muda nada; `ADMIN_EMAIL` de conta comum impede o início e nunca promove; a conta atual desativada é reativada, com registro; pela tela, reativar conta `ADMIN` que não é a atual responde 409 | [ADR-042](decisoes/ADR-042-admin-unico-ativo.md); RS-55, RS-51; RR-33 |
| Contrato OpenAPI fora da publicação (2026-12-05, depois da primeira subida) | o contrato (`/v3/api-docs`) e a interface do Swagger só existem no perfil `dev`; fora dele respondem 401, e a lista pública tem 12 pares (11 desde a busca ampliada); quem avalia vê o contrato no perfil `dev` local | [ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md) (revisto); RS-09; RR-12 |
| Lista de usuários do `ADMIN` (2026-12-05) | filtros por situação (padrão: ativas) e por perfil, busca por nome ou e-mail e paginação; o termo da busca viaja no corpo, nunca na URL, e não vai para o log; `%` e `_` são texto; a busca só olha campos que a resposta já mostra; o `ADMIN` não exclui conta de ninguém | RS-16, RS-18, RS-26, RS-33; [seção dos usuários](#usuários-registro-da-desativação-e-da-reativação) |
| Busca ampliada (2026-12-05) | o `texto` é aparado, conferido de 2 a 80 e só então separado em palavras, sem expressão regular além de `\p{M}`; palavras de ligação, de intenção e sigla de UF acompanhada são descartadas, e no máximo 5 chegam à consulta; cada palavra é comparada, pelo começo de palavra, só com título, descrição, cidade, nome da categoria e nome da organização, e o público entra por código, com `in`; escape num ponto só, só parâmetros, dentro do filtro de disponível e aberta; o dicionário de sinônimos não sai em resposta nem em log e não tem termo de saúde, religião, etnia nem orientação sexual; saem o parâmetro `cidade` e as sugestões de cidade, e a lista pública fica com 11 pares | RS-16, RS-18, RS-14, RS-33, RS-09; RR-3, RR-30, RR-34 |
| Marca de demonstração (2026-12-05; revê a decisão 6) | a faixa fixa sai; a busca, o detalhe e as respostas de criar e de editar (BA-8) trazem `demonstracao`, calculado no servidor pela organização dona (responsável na lista fixa de e-mails da carga), nunca lido da requisição nem de `DEMO_ATIVA`; selo "Exemplo fictício" no cartão e "Oportunidade fictícia, criada para demonstração." no detalhe, junto do local e junto de "Inscrever-se"; a inscrição não é bloqueada; linha de site de teste no rodapé e no cadastro, enquanto `DEMO_ATIVA=true` | RS-56, RS-12, RS-22; RR-32 |
| Cidade pela lista do IBGE (2026-12-06) | lista de municípios versionada no repositório, gerada uma vez por `scripts/gerar-municipios.mjs` e nunca consultada em execução; tabela `municipio` por migração Flyway e 27 arquivos estáticos por UF, iguais por teste; o pedido leva só `cidade` e `uf`, e o servidor resolve pela chave dentro da UF e grava código e nome da lista, com o mesmo 400 para a cidade que não existe e para a de outra UF; código e marca no corpo são ignorados; `cidadeForaDaLista` é calculada no servidor; a trava com inscrição aceita compara pelo código, e o dado antigo sem mudança é aceito e sinalizado; cidade opcional no `ONLINE`; nenhum endpoint novo | RS-57, RS-16, RS-48, RS-12, RS-09; ADR-045; RR-35 |
| Acesso com sessão ativa e Ajuda por perfil (2026-12-06) | com sessão ativa, as quatro telas de acesso desviam por um único componente, que lê só o estado da navegação e usa o `destinoSeguro` do login; destino que é tela de acesso vira `/`; na `/nova-senha`, o token sai do endereço no primeiro desenho, o aviso de conta aberta não leva nome nem e-mail, e o "Sair" dali fica na tela, com o token só em memória e o formulário só depois do 204; a "Ajuda" por perfil é filtro de tela, com todos os textos no pacote público; o desvio confia no usuário em memória, e a API continua aceitando login, cadastro e pedido de link com sessão ativa | RS-43, RS-41, RS-10; RR-36 |
| Fase 6: integração (2026-12-06) | na lista do `ADMIN`, data e motivo da rejeição só no histórico para a `REJEITADA`, e à vista, na linha e na janela de aprovação, para a `PENDENTE` em nova análise; colagem de data só em formato inteiro, com ano de 4 algarismos e sem adivinhar a ordem; a `/nova-senha` continua conhecendo só o token (campo de usuário oculto descartado); e-mail e data de nascimento nunca são trocados pela equipe, nem pelo banco: a pessoa exclui a conta e se cadastra de novo; resumo de erros no topo fora de Entrar e de "Esqueci minha senha", sem valor digitado e sem esconder a recusa do servidor; termos de benefício no dicionário da busca aceitos como risco | RS-15, RS-34, RS-41, RS-32, RS-10, RS-17; RR-37 |
| Fase 7: verificação (2026-12-06) | idade conferida comparando a data recebida com hoje menos 18 e menos 121 anos, sem somar anos à data recebida; quem nasceu em 29/02 completa 18 anos em 1º/03; na edição, início novo não anterior ao dia de `criadaEm`, e nada fora da faixa do banco chega à gravação; valor que o leitor de JSON não converte responde 400 em `campos.<caminho>` com "Valor inválido.", sem valor, tipo, classe nem mensagem da biblioteca, e JSON malformado continua no 400 genérico; `page` acima de 42 949 672 responde 400 em `campos.page`; a linha de log do 500 tem só método, padrão da rota e classe da exceção; teste parametrizado "nunca 500" por operação com corpo e por listagem paginada, só local; no site publicado, credencial do `ADMIN` só pelo formulário de entrega, senha da conta trocada depois da avaliação, nenhuma senha no repositório nem na conversa com o assistente, só o percurso feliz com contas `@example.com` e capturas só de telas públicas e de contas de teste; HSTS e `http` com 301 conferidos | RS-34, RS-16, RS-23, RS-26, RS-33, RS-29, RS-54, RS-55; [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) |

## 1. Ativos e atores

### Ativos

| # | Ativo | Por que precisa de proteção |
|---|---|---|
| A1 | **Dados pessoais**: nome, e-mail, data de nascimento e senha | São de pessoas em situação de vulnerabilidade. A senha costuma ser a mesma em outros serviços; o e-mail serve para golpe direcionado; estar cadastrado já diz algo sobre a pessoa |
| A2 | **Inscrições e suas mensagens** | Mostram quem procurou qual serviço (orientação jurídica, emprego, documentos) e podem conter relato pessoal |
| A3 | **Contas de organização e o status de verificação** | "Organização verificada" é a promessa central do produto: quem controla esse status controla em quem o público confia |
| A4 | **Conta `ADMIN`** | Aprova organizações, remove conteúdo e desativa usuários |
| A5 | **Sessão** (o token de acesso) | Quem a tem age como a pessoa |
| A6 | **Catálogo público**: oportunidades e categorias | Se for adulterado, leva pessoas vulneráveis a golpe ou a conteúdo que o edital proíbe |
| A7 | **Segredos e banco**: senha do MySQL, chave do token, credencial do SMTP, o próprio banco | Dão acesso a todos os outros ativos de uma vez |
| A8 | **Link de redefinição de senha** (o token que ele leva) | Quem o tem cria uma nova senha e fica com a conta, sem saber a antiga |
| A9 | **Denúncias** (RF-31, desejável): quem denunciou, o comentário e a decisão do `ADMIN` | Quem denuncia uma organização golpista fica exposto a retaliação se ela souber quem foi; a decisão tira oportunidade do ar |
| A10 | **Painéis da hospedagem e caixa de envio** (publicação de teste, 2026-12-05): as contas do Netlify e do Northflank, com as variáveis de ambiente, e a caixa do Gmail que envia os links | Quem entra no painel lê e troca todos os segredos e decide quem é `ADMIN` (RS-55); a caixa de envio guarda os links que enviou (RR-29) |

### Atores

| Ator | Quem é | O que pode tentar |
|---|---|---|
| Visitante | Qualquer pessoa sem login | Só o que é público; é também o ponto de partida do atacante |
| Cidadão (`CIDADAO`) | Pessoa cadastrada, com 18 anos ou mais | Ver ou alterar inscrição de outra pessoa; agir como organização ou `ADMIN` |
| Organização (`ORGANIZACAO`) | Responsável por uma organização `PENDENTE`, `APROVADA` ou `REJEITADA` | Publicar sem aprovação; mexer em oportunidade alheia; ler inscritos de outra organização |
| Admin (`ADMIN`) | Equipe da plataforma; conta criada na implantação | É confiável, mas a conta é o alvo mais valioso e as ações dela precisam deixar registro |
| Atacante externo | Qualquer pessoa na internet, com ou sem conta | Adivinhar senhas, forjar token, injetar SQL ou script, explorar biblioteca vulnerável, achar segredo no repositório; pedir a redefinição de senha em nome de outra pessoa e tentar obter, adivinhar ou desviar o link |
| **Organização falsa** | Golpista que se cadastra como organização para alcançar o público vulnerável | Passar pela análise com perfil plausível, publicar golpe (taxa, pedido de documentos, link falso), colher nomes e e-mails pelas inscrições, trocar de identidade depois de aprovada; descobrir quem a denunciou; criar contas de cidadão para denunciar em massa uma organização legítima |
| Plataformas de terceiros (publicação de teste, 2026-12-05) | Netlify, que entrega o frontend e repassa `/api/*`; Northflank, que roda a API e o MySQL nos Estados Unidos; Google, que envia o e-mail | Não atacam, mas veem o tráfego, guardam registros próprios e ficam fora do controle do projeto (RR-29, RR-31) |

### Fronteiras de confiança

Tudo o que vem do navegador é dado não confiável, inclusive o que o próprio frontend valida: a
regra vale no backend. O banco só é alcançado pela API. O servidor SMTP e a caixa de e-mail da
pessoa ficam fora do controle do projeto: por isso o e-mail de redefinição leva só o link (RS-41),
e o link vale pouco tempo e uma única vez (RS-37).

```mermaid
flowchart LR
    subgraph fora["Fora de controle (não confiável)"]
        P["Pessoa ou atacante"]
        N["Navegador com o frontend React"]
        X["Sites externos (links de oportunidades)"]
        M["Servidor SMTP e caixa de e-mail da pessoa"]
    end
    subgraph dentro["Sob controle do projeto"]
        A["API Spring Boot"]
        B[("MySQL")]
    end
    P --> N
    N -- "cookie HttpOnly + token CSRF" --> A
    A -- "usuário tsugira_app, consultas parametrizadas" --> B
    N -. "só https, em nova aba" .-> X
    A -- "TLS, só o link de redefinição" --> M
    M -. "a pessoa abre o link" .-> N
```

**Na publicação de teste (ADR-037, 2026-12-05)** entram dois intermediários entre o navegador e a
API. O navegador só fala com o host do Netlify, que entrega o frontend e repassa `/api/*` à API
no Northflank; a API e o MySQL rodam em máquinas de terceiro, fora do Brasil. O que chega à API
pelo proxy continua sendo dado não confiável, inclusive os cabeçalhos `X-Forwarded-*`, que ela
ignora (RS-24). Os painéis das duas plataformas e a caixa de envio do Gmail passam a guardar
segredos e ficam fora do repositório e dos testes: o que se exige deles está no
[roteiro da implantação](#condições-para-uma-implantação-pública), e o que sobra, nos RR-29 a
RR-31.

```mermaid
flowchart LR
    N["Navegador"] -- "HTTPS, só o host do Netlify" --> NL["Netlify: frontend e proxy de /api/*"]
    NL -- "HTTPS" --> A["API no Northflank"]
    A -- "rede interna, usuário sem privilégio global" --> B[("MySQL do Northflank")]
    A -- "TLS, prazo de 10 s" --> G["Gmail: caixa só de envio"]
```

## 2. Modelo de ameaças (STRIDE) por fluxo

| Fluxo | O que cobre | Requisitos |
|---|---|---|
| F1 | Cadastro de cidadão | RF-01, RF-02 |
| F2 | Login, sessão e saída | RF-04 |
| F3 | Cadastro e aprovação de organização | RF-03, RF-07, RF-08 |
| F4 | Publicar, editar e remover oportunidade | RF-11 a RF-14, RF-18 |
| F5 | Inscrever-se e cuidar das próprias inscrições | RF-19 a RF-22 |
| F6 | Listar as inscrições de uma oportunidade e alterar o status | RF-23, RF-24 |
| F7 | Administrar categorias e usuários | RF-09, RF-25 |
| F8 | Própria conta: dados, senha e exclusão | RF-05, RF-27 |
| F9 | Consulta pública: busca, detalhe, categorias e indicadores | RF-15 a RF-17, RF-26 |
| F10 | Base técnica: banco, segredos, dependências e CI | RNF-05 a RNF-07 |
| F11 | Redefinição de senha por e-mail: pedido, e-mail, link e nova senha | RF-29 |
| F12 | Denunciar oportunidade e decidir a denúncia (desejável) | RF-31 |
| F13 | Publicação de teste: hospedagem, proxy, imagem, e-mail e contas do ambiente | RNF-05 a RNF-08; ADR-037 |

F1 a F7 são os fluxos pedidos na especificação; F8 a F10 foram acrescentados porque guardam
riscos próprios; F11 entrou no planejamento das lacunas (2026-12-02), quando o usuário decidiu
incluir a recuperação de senha; F12, com os diagramas das lacunas, no mesmo dia; F13, com os
cenários da publicação de teste (2026-12-05). Em cada tabela, a mitigação é um `RS-xx` da [seção 3](#3-requisitos-de-segurança-rs-xx).
Onde o risco foi aceito, a tabela aponta o `RR-x` da [seção 6](#6-riscos-residuais-aceitos).
Impacto **alto** é dano direto a uma pessoa, tomada de conta ou exposição de dado pessoal;
**médio** é dano limitado ou reversível; **baixo** é incômodo.

### F1 — Cadastro de cidadão

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Alguém cria a conta com o e-mail de outra pessoa, porque o e-mail não é confirmado | Médio: a dona do e-mail não consegue se cadastrar; nenhum dado dela é exposto | Aceito: RR-1. Com a redefinição de senha (F11), a dona do e-mail assume a conta, e a sessão de quem a criou cai (RS-40) |
| E | O cadastro público envia `perfil: ADMIN` e ganha a administração | Alto: controle de aprovações e de usuários | RS-12, RS-29 |
| T | A validação da tela é contornada chamando a API direto: menor de 18, senha fraca, campo gigante | Alto: descumpre o edital e cria contas frágeis | RS-34, RS-02, RS-16 |
| R | A pessoa nega ter concordado com o uso dos dados | Médio: não há prova do consentimento | RS-31 |
| I | A resposta, o log ou um vazamento do banco expõe a senha | Alto: a mesma senha costuma servir em outros serviços | RS-01, RS-22, RS-33 |
| I | Com a senha à mostra, a pessoa a copia (para colar em "Confirmar senha", por exemplo) e ela fica na área de transferência e no histórico dela; no computador compartilhado, quem vem depois cola a senha | Alto: a senha fica com outra pessoa | RS-46 |
| I | O medidor de força envia a senha para fora, ou a biblioteca vem de outro site e é trocada por uma maliciosa | Alto | RS-46, RS-28; [ADR-032](decisoes/ADR-032-medidor-de-forca-da-senha.md) |
| S | A pessoa escolhe uma senha que já vazou em outro serviço e está nas listas de quem tenta adivinhar | Alto: tomada de conta | RS-47 (aviso), RS-04; o restante é aceito: RR-8 |
| I | A consulta de senha vazada entrega ao serviço externo a senha, o hash inteiro ou algo que ligue a senha a uma pessoa | Alto | RS-47 (sai só o prefixo de 5 caracteres do hash, com preenchimento, do servidor; o corpo da operação não leva e-mail, nome nem sessão) |
| I | A senha enviada à consulta, ou o prefixo do hash, aparece em log, inclusive na mensagem de erro do cliente HTTP, que traz o endereço consultado | Alto | RS-47, RS-33 |
| T | A resposta do serviço externo é falsa, chega fora do formato ou não chega | Baixo: no pior caso, um aviso errado ou nenhum aviso | RS-47 (aviso, não bloqueio; sem resposta, fora do formato, com status diferente de 200 ou tempo esgotado, a operação responde 503 com mensagem fixa, nunca um "não vazada" que a tela confundiria com resposta, PS-19; na tela, o 503 e as demais falhas não mostram aviso e permitem uma única nova tentativa por senha, PS-17; o endereço é fixo e o caminho é só o prefixo calculado pelo servidor) |
| I | O 503 da consulta revela algo além da queda: o motivo da falha, o status ou a mensagem do serviço externo, o endereço consultado ou o prefixo do hash | Baixo | RS-47 (a mesma mensagem fixa para toda falha do serviço, sem motivo, status, endereço nem prefixo; a exceção nova não leva mensagem nem a exceção de origem; o 503 só diz que o serviço externo está fora agora, o que qualquer um vê consultando o serviço, e nada da conta nem da senha), RS-23 |
| D | A operação pública de consulta é usada em massa, como intermediária do serviço externo, e cada chamada segura a requisição por 2 segundos para conectar e 2 entre leituras | Médio: servidor lento; o serviço pode recusar o IP do servidor, e o aviso some para todos | RS-47 (senha validada antes; tempo limite de 2 s), RS-16; o restante é aceito: RR-20 |
| D | Com a consulta na pausa (PS-16), o uso legítimo também cresce: cada pausa de 500 ms com uma senha nova dentro da regra é uma chamada, e quem digita devagar, comum neste público, faz várias por tela (até uma por tecla, a partir de quando a senha entra na regra), algumas ao mesmo tempo quando o serviço demora | Médio: soma-se ao item (b) do RR-20, e o serviço pode recusar o IP do servidor mais cedo. Quem abusa chama a API direto, sem a tela, e não ganha nada com a mudança | RS-47 (só senha dentro da regra; uma consulta por senha distinta, pelo mapa da tela, e no máximo uma nova tentativa depois de falha, PS-17; nada enquanto a pessoa digita sem pausa); o restante é aceito: RR-20 |
| I | Com a consulta na pausa, quem digita devagar manda à consulta várias senhas parecidas em poucos segundos, em geral começos da senha final, e o serviço externo recebe do mesmo IP os prefixos de todas: cada prefixo sozinho é comum a centenas de senhas, mas juntos eles estreitam muito a busca para quem opera o serviço, ou lê os registros dele, e percebe que vêm da mesma digitação | Baixo a médio: a senha pode ser descoberta, mas não fica ligada a ninguém, porque o serviço não recebe e-mail, nome, sessão nem o IP da pessoa | RS-47 (do servidor, só o prefixo, com preenchimento; corpo só com a senha; só senha dentro da regra, uma vez cada, ou duas se a primeira falhar, com o mesmo prefixo, PS-17); o restante é aceito pelo usuário: RR-21 |
| I | O mapa de resultados e a contagem de tentativas do hook guardam, além da senha do campo, as senhas que a pessoa digitou antes e trocou; num computador compartilhado, ficariam para a pessoa seguinte se fossem persistidos | Médio | RS-47 (mapa e contagem só na memória da tela montada, sem `localStorage`, `sessionStorage`, endereço, log nem `console`; some ao sair da tela), RS-46 |
| D | Senha com acento ou espaço: digitada em outro teclado ou aparelho, vira outros bytes, ou o espaço some ao colar, e a pessoa não entra mais | Médio: a conta fica presa até a redefinição | RS-02 (só caracteres do teclado ASCII, sem espaço) |
| I | O 409 de e-mail repetido revela quem tem conta | Baixo a médio | Aceito: RR-2 |
| D | Robô cria contas em massa ou envia corpos enormes | Médio: banco cheio, serviço lento | RS-16; o restante é aceito: RR-3 |
| T | (Fase 6; item 2.) A pessoa cola a data de nascimento e a tela adivinha o formato: completa o ano de 2 algarismos, lê o mês como dia ou aproveita só um pedaço, em silêncio (colar `2000-05-10` deixava "20" em "Dia"). A data gravada não é a da pessoa, não muda depois do cadastro, e a leitura errada pode dar 18 anos a quem não tem | Alto: descumpre o edital | RS-34 (colagem só em formato inteiro e sem ambiguidade; o resto não preenche nada e avisa; a API confere a idade da data que recebe) |
| D, I | (Fase 7; F7-1.) `dataNascimento` com ano extremo (`+999999999-12-31`) enviada direto à API, no cadastro de cidadão e no de organização (F3): a soma de 18 anos à data recebida estoura, e a operação pública responde 500 no lugar de 400; quem sonda descobre uma entrada que derruba a operação, e cada tentativa deixa uma linha de erro no log | Alto | RS-34 (a data recebida é comparada com hoje menos 18 e menos 121 anos; nada é somado a ela), RS-23 (teste "nunca 500" por operação) |
| T | (Fase 7; F7-23.) Quem nasceu em 29/02 era aceito em 28/02 do ano em que faz 18 anos, um dia antes do que a lei conta | Baixo: descumpre o edital por um dia | RS-34 (18 anos completos em 1º/03 nos anos não bissextos; Lei 810/1949, art. 3º) |
| I | (Fase 7; F7-8.) Data que o leitor de JSON não lê (`2026-02-30`, `31/12/2000`, `+1000000000-01-01`) cai no 400 genérico, sem o campo: a pessoa não sabe o que corrigir, e a correção fácil, repassar a mensagem da biblioteca, levaria à resposta o valor enviado, o tipo e o nome da classe | Médio | RS-23 (400 em `campos.<caminho>` com "Valor inválido.", sem nada da biblioteca), RS-16 (número e vetor em campo de data passam pelas mesmas regras) |

### F2 — Login, sessão e saída

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Adivinhação de senha por tentativa, inclusive com senhas vazadas de outros serviços | Alto: tomada de conta | RS-04, RS-02; RS-47 (aviso de senha vazada onde a senha é definida); o restante é aceito: RR-8 |
| I | Com a senha à mostra no login, a pessoa a copia, e ela fica na área de transferência do computador compartilhado | Alto | RS-46 |
| S, T | Token forjado ou adulterado: outro `sub`, `alg: none`, chave fraca | Alto: entra como qualquer pessoa, inclusive `ADMIN` | RS-05, RS-27 |
| S | Script injetado na página (XSS) copia o token | Alto | RS-07, RS-20 |
| S | Outro site dispara requisições com o cookie da vítima (CSRF) | Alto: ações em nome da vítima | RS-08, RS-07, RS-24 |
| S | Sessão esquecida aberta em aparelho compartilhado | Alto: quem usa o aparelho em seguida age pela pessoa | RS-05 (30 minutos), RS-07 (sair), RS-32 (senha nas ações críticas) |
| S | Num computador compartilhado, a saída falha (rede lenta ou fora do ar) e a pessoa vai embora achando que saiu: o cookie continua valendo, mesmo com o navegador fechado, e quem senta em seguida usa a conta, inclusive a do `ADMIN` | Alto | RF-04 / CA-12 (o aviso diz que a conta continua aberta, não some quando a pessoa navega e não manda fechar o navegador, que não encerra a sessão), RS-05 (a sessão acaba sozinha em até 30 minutos, sem renovação), RS-32 (senha nas ações críticas); o que fica: RR-23 |
| S | O endereço do login traz um destino externo (`https://site-falso.example`, `//site-falso.example`): logo depois de entrar, a pessoa é levada a um site que imita o Tsugira e pede a senha de novo | Alto: a senha é entregue ao golpista | RS-43 (a volta à tela de origem só aceita caminho interno) |
| S, D | (Acesso com sessão ativa.) O desvio das telas de acesso é um segundo ponto que navega para um destino: se ler o endereço ou pular a conferência, um link do próprio Tsugira leva a pessoa logada a um site falso, que pede a senha; destino que é a própria tela de acesso prende a pessoa num laço | Alto: a senha é entregue ao golpista | RS-43 (um componente só, que lê o estado da navegação, usa a mesma função do login e não repassa destino; tela de acesso como destino vira `/`) |
| S | (Acesso com sessão ativa.) O desvio decide pelo usuário que a tela tem em memória: com o cookie vencido, depois de sair em outra aba ou com outra conta aberta em outra aba, a tela trata como logada uma pessoa que já não está, ou que é outra | Baixo: a tela não decide acesso, e a primeira ação protegida é respondida pelo cookie | RS-06, RS-10 (quem decide é o servidor); aceito: RR-36 |
| I | A mensagem revela se o e-mail existe ou se a conta está desativada; o tempo de resposta revela se o e-mail existe | Médio | RS-03 |
| I | O tempo de resposta revela que uma conta está desativada, porque essa conferência acontece antes da de senha | Baixo: só expõe contas que o `ADMIN` desativou | Aceito: RR-13 |
| I | O token aparece em URL, corpo de resposta, log ou armazenamento do navegador | Alto | RS-07, RS-33 |
| I | Valores de uma conta (o rascunho guardado quando a sessão vence) aparecem para outra pessoa no mesmo aparelho compartilhado | Médio: dados digitados por uma pessoa ficam à vista da seguinte | RS-07 (rascunho só em memória, sem senha, preso à conta e descartado ao trocar de conta, sair ou esquecer) |
| D | Alguém erra a senha de propósito para travar a conta de outra pessoa; o contador cresce sem limite | Médio: espera de 15 minutos | RS-04 (bloqueio temporário; entradas vencidas descartadas; teto de entradas) |
| D, R | (Publicação de teste.) Com o site público, qualquer um trava as contas de e-mail conhecido (o `ADMIN`, as de demonstração) errando a senha cinco vezes, de novo a cada 15 minutos, e nada fica registrado: quem opera não sabe que aconteceu | Médio | RS-04 (cada bloqueio escreve uma linha fixa no log, sem o e-mail); impedir o bloqueio pediria limite na borda: RR-30 |
| E | Usuário desativado ou excluído continua agindo com um token que ainda não venceu | Alto: o `ADMIN` não consegue barrar um golpe na hora | RS-06 |
| R | A pessoa nega uma ação feita na conta dela | Baixo | Aceito: RR-10 |
| I | (Fase 6; item 5.) O resumo de erros no topo do formulário cria um segundo lugar para mensagens: no login e em "Esqueci minha senha", abre espaço para um texto que mude com o caso; em qualquer formulário, repete na tela do telecentro o e-mail, o nome ou a senha digitados, ou toma o lugar da recusa do servidor (bloqueio por tentativas, e-mail repetido), e a pessoa fica sem saber por que não passou | Médio | RS-17 (sem resumo nas duas telas de resposta única; só a contagem e o nome dos campos; a recusa do servidor continua à vista), RS-03, RS-36, RS-46 |

### F3 — Cadastro e aprovação de organização

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Organização falsa se cadastra com nome de entidade conhecida para aplicar golpe | Alto: fraude contra pessoas vulneráveis | RS-13, RS-14, RS-15 (análise humana antes de qualquer publicação; a conferência `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO`), RS-48 (aviso de nome igual ao de outra organização); o que fica: RR-23 |
| T | O nome da organização leva espaço a mais, espaço não separável, caractere de largura zero ou marca de direção: "Defensoria Pública de PE" com um caractere invisível escapa do aviso de nome repetido e aparece em todo cartão como organização verificada; ou o nome fica em branco, ou é exibido ao contrário | Alto | RS-16 (desde a fatia 4, nome normalizado antes de validar e gravar, com ao menos uma letra), RS-48 e RS-35 (comparação pela chave dos dois nomes); letra parecida de outro alfabeto: RR-23, RR-25 |
| S | Depois de aprovada, a organização troca o nome e passa a se apresentar como outra | Alto: o selo de verificada cobre o que ninguém verificou | RS-35 (o nome não muda depois da aprovação); análise na [seção 5.1](#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada) |
| T | Com a organização `PENDENTE`, o responsável troca nome, descrição ou link entre o `ADMIN` abrir a análise e escolher "Aprovar": o nome que ele não viu fica travado com o selo de verificada, e o histórico atribui a ele uma conferência que não fez | Alto | RS-15 (a aprovação leva a `versao` vista; versão diferente responde 409 e nada é gravado) |
| T, R | Organização já aprovada troca o link por uma página de golpe e a descrição por um pedido de taxa: o status continua `APROVADA`, o `ADMIN` não fica sabendo, e não dá para provar o que ele tinha analisado | Alto | RS-15 (cada decisão guarda a cópia dos dados daquele momento), RS-48 (`editadoEm` e o aviso "Editada depois da aprovação" na lista do `ADMIN`); a edição continua sem nova análise (P-7): o que fica é o RR-4 |
| S | O link que o `ADMIN` abre para conferir usa domínio parecido, encurtador ou letras de outro alfabeto e leva a uma página que imita o login do Tsugira, para roubar a senha da única conta `ADMIN` | Alto: tomada da conta que aprova | RS-21 (nome do servidor em destaque, em ASCII, com o aviso de que o Tsugira nunca pede a senha em outro site); o que fica: RR-23 |
| I | O e-mail do responsável, mostrado ao `ADMIN` para o contato, aparece para mais gente (na lista, no histórico, na resposta da aprovação, em página pública) ou é tomado como identidade confirmada | Médio | RS-48 (só na consulta de análise, só para o `ADMIN`, uma organização por vez, com o rótulo "não confirmado"), RS-22, RS-30, RS-33; o que fica: RR-1, RR-23 |
| R | Depois do golpe, a organização exclui a conta: some da lista do `ADMIN`, e o registro de quem a aprovou e do que foi conferido fica sem leitura; depois ela se cadastra de novo, como se fosse nova | Médio | RS-15 (o histórico de organização sem responsável responde 200 ao `ADMIN`; [ADR-036](decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md)), RS-48 (o aviso de nome igual conta as organizações sem responsável); o filtro "Conta excluída" da lista do `ADMIN`, que leva a esse histórico, chega na fatia 6 (RR-23); a volta como organização nova é aceita: RR-27 |
| T, R | (Fatia 6.) Uma decisão chega para a organização no status errado: aprovar de novo a `APROVADA` deixa registros em dobro; decidir a `REJEITADA` passa por cima da correção que ela ainda vai enviar; duas decisões simultâneas deixam dois registros | Médio | RS-15 (aprovar só `PENDENTE`; rejeitar `PENDENTE` ou `APROVADA`; fora disso, 409 sem registro; a gravação que perde a corrida falha pela versão) |
| S | (Fatia 6.) Organização falsa informa o nome e o CNPJ de uma entidade real, que são públicos, e recebe o selo "CNPJ verificado"; ou troca o número depois da conferência e o selo continua | Alto: o selo cobre o que ninguém verificou | RS-52 (a conferência do CNPJ não aprova sozinha; selo calculado a cada resposta, que some quando o número muda; unicidade entre conferidos), RS-15 (versão e cópia); o que fica: RR-28 |
| I | (Fatia 6.) O número do CNPJ, que no caso do MEI leva ao nome civil e ao endereço de uma pessoa, aparece em resposta pública, em log ou em URL, ou fica no banco depois da exclusão da conta; ou a recusa do CNPJ repetido revela quais números estão na base e deixa quem chegou primeiro barrar a entidade verdadeira | Médio | RS-52 (número só para o `ADMIN` e para a própria organização, e apagado da organização e do histórico na exclusão da conta, desde 2026-12-05; repetido é aceito, com a mesma resposta), RS-22, RS-33 |
| S | Script no nome, na descrição ou no link roda no navegador do `ADMIN` que analisa e usa a sessão dele para aprovar | Alto | RS-20, RS-21, RS-07, RS-08 |
| T | O link chega direto à API, sem passar pela tela: sem protocolo, com `http://`, `javascript:` ou `data:`. Ou a completação da tela, que põe `https://` no endereço digitado sem protocolo, é tratada como se fosse a validação | Alto: link que roda script ou leva a site sem `https` chega à fila de análise do `ADMIN` | RS-21 (o servidor não completa nada e recusa o que não for `https://` completo; a tela só completa texto sem `:`, que não tem esquema) |
| T | A organização envia `status: APROVADA` ao editar o perfil | Alto | RS-12, RS-15 |
| E | O cadastro de organização envia `status: APROVADA` ou outro `perfil` no corpo, e a conta já nasce aprovada ou com outro perfil | Alto: publica sem análise, ou vira `ADMIN` | RS-12 |
| E | Quem não é `ADMIN` chama aprovar ou rejeitar | Alto | RS-10 |
| R | O `ADMIN` nega ter aprovado uma organização que aplicou golpe, ou diz ter conferido o que não conferiu | Médio | RS-15 (cada aprovação guarda o autor, a data e a hora, as conferências marcadas, a observação e a cópia dos dados analisados, e o `ADMIN` lê o histórico); o que fica: RR-22 |
| T | A aprovação chega direto à API sem conferência nem observação, com conferência fora da lista, ou com outro autor e outra data no corpo: o registro de auditoria nasce vazio ou atribuído a outra pessoa | Médio: o registro deixa de dizer quem aprovou e o que foi conferido | RS-15, RS-16 (corpo inválido responde 400 e nada é gravado), RS-12 (autor e data são do servidor) |
| T | Um registro do histórico é alterado ou apagado depois de gravado, para esconder uma aprovação indevida | Alto: a auditoria perde o valor | RS-15 (só inserção, salvo a cópia do CNPJ posta em nulo na exclusão da conta, RS-52; nenhum endpoint escreve no histórico); o que fica: RR-22 |
| I | A organização ou um cidadão lê o histórico: a organização falsa descobre o que foi e o que não foi conferido e quem a analisou; ou a resposta do histórico traz o e-mail do `ADMIN` ou o do responsável | Médio | RS-10 (só o `ADMIN` lê), RS-15, RS-22 (do autor, só o nome; do responsável, nada; conferências e observação só na resposta do histórico) |
| I | A observação, texto livre, recebe dado pessoal do responsável (nome, telefone) e continua no histórico depois que a organização exclui a conta | Médio | RS-30 (aviso junto do campo), RS-33 (não vai para o log); o que fica: RR-22 |
| S | Marcação HTML na observação ou no motivo roda no navegador de quem lê o histórico | Baixo: quem escreve e quem lê é o `ADMIN` | RS-20 |
| I | A fila de análise fica acessível a quem não é `ADMIN`, ou dados do responsável aparecem em página pública | Médio | RS-10, RS-22 |
| D | Enxurrada de cadastros falsos entope a fila de análise | Médio | RS-26; o restante é aceito: RR-3 |
| T | (Cidade do IBGE; itens 4 e 10.) A cidade chega direto à API com o código de um município e o nome de outro, com cidade de outra UF (há "Bom Jesus" em cinco UFs) ou com nome inventado; ou só o cadastro confere, e a edição do perfil continua em texto livre: o cartão e a janela do `ADMIN` mostram uma cidade que não é a do código, ou que não existe | Alto | RS-57 e RS-16 (o pedido leva só `cidade` e `uf`; o servidor resolve pela chave dentro da UF e grava código e nome da lista; a mesma conferência no cadastro e na edição do perfil, pelo `PUT` que já existe), RS-12 (código no corpo é ignorado) |
| S | (Cidade do IBGE; item 11.) A cidade antiga, que ninguém conferiu, passa despercebida e o `ADMIN` aprova sem notar; ou a lista oficial é lida como "cidade verificada" | Médio | RS-48 ("Cidade fora da lista do IBGE." na lista e na janela do `ADMIN`, calculado no servidor; sem selo, sem "verificada" e sem ação do `ADMIN` sobre a cidade); o que fica: RR-35 |
| D | (Cidade do IBGE; itens 9 e 20.) `cidade` com muitos KB, ou comparação aproximada com milhares de nomes, gasta CPU num cadastro que é público; um `GET` público de cidades vira alvo de rajada | Médio | RS-57 e RS-16 (teto no valor bruto antes de normalizar; comparação exata, só dentro da UF; nenhuma operação nova: a lista do navegador é arquivo estático, fora da API), RS-09; o volume é aceito: RR-3 |
| T | (Cidade do IBGE; item 8.) O combobox de cidade destaca o trecho digitado com HTML, monta expressão regular com o que a pessoa digita ou traz biblioteca nova | Médio | RS-57 (sem biblioteca, opções como texto, filtro sem expressão regular), RS-20, RS-28 |
| S | (Fase 6; item 1.) Para arrumar a lista, a tela deixa de mostrar a rejeição anterior também na `PENDENTE` que voltou da rejeição: o `ADMIN` aprova, sem conferir, quem foi rejeitada por golpe e reenviou os dados | Alto | RS-15 (a data e o motivo saem só da linha da `REJEITADA`, que não recebe decisão; a `PENDENTE` em nova análise mostra "Rejeitada antes em… Motivo:" na linha e na janela de aprovação) |

### F4 — Publicar, editar e remover oportunidade

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | A organização publica em nome de outra, informando o id da outra como dona | Alto | RS-12 |
| T | A organização edita ou remove oportunidade alheia trocando o id na URL | Alto | RS-11 |
| E | Organização `PENDENTE` ou `REJEITADA` publica ou edita chamando a API | Alto: conteúdo sem verificação chega ao público | RS-13, RS-14 |
| T | Link malicioso (`javascript:`, `data:`, `http://`) ou texto com HTML e script, pelo formulário ou direto na API, onde a completação da tela não roda | Alto | RS-21 (quem valida é o servidor; a completação da tela é só ajuda), RS-20 |
| T | Organização já aprovada publica um golpe: taxa de inscrição, pedido de documentos | Alto | Remoção e rejeição com efeito imediato (RF-18, RF-08, RS-14); aviso contra golpe no detalhe da oportunidade (RF-16); a janela até o `ADMIN` agir é aceita: RR-4 |
| E | `CIDADAO` cria oportunidade; quem não é dona nem `ADMIN` remove | Alto | RS-10, RS-11 |
| R | A organização nega ter publicado | Baixo | RS-12 (a dona é sempre a organização da sessão); RS-48 (data de publicação e de edição gravadas pelo servidor) |
| I | Erro de validação ou de banco devolve detalhe interno | Baixo | RS-23 |
| D | Publicação em massa; textos gigantes; cópias da mesma oportunidade para ocupar a primeira página da busca, ou gêmeas criadas pelo reenvio depois de a rede cair | Médio | RS-16 (limites e teto no valor bruto; título de mesma chave entre as disponíveis da mesma organização responde 409); o restante é aceito: RR-3 |
| R | A dona remove a oportunidade de um golpe, ou o `ADMIN` remove uma oportunidade legítima, e nada diz quem removeu, quando nem por quê: o golpista apaga o rastro, e a organização vê a oportunidade sumir sem explicação | Alto | RS-50 (registro só de inserção, na mesma transação; motivo obrigatório para o `ADMIN`, mostrado à organização dona); o que fica: RR-25 |
| T | O registro da remoção nasce com outro autor, outro perfil, outra data ou outro título enviados no corpo; ou a remoção chega pela rota antiga, sem registro | Médio | RS-50, RS-12 (autor, perfil, data, ação e título são do servidor; `DELETE /api/oportunidades/{id}` responde 405) |
| I | O motivo da remoção, ou quem removeu, aparece para outra organização, para o público ou na resposta da operação | Médio | RS-50, RS-22, RS-11 (data e motivo só para a organização dona; do `ADMIN`, nada) |
| D | O registro da remoção impede a organização de excluir a própria conta, ou a exclusão da conta apaga os registros | Médio | RS-50, RS-32 |
| T | Isca e troca: a organização publica algo legítimo, recebe inscrições e depois troca o link, o local ou o início; não há data de edição, e quem já foi aceito vai ao endereço ou ao horário antigo | Alto | RS-48 (`criadaEm` e `editadaEm` do servidor, com a data da edição no detalhe; com inscrição aceita, local, início e modalidade não mudam, a partir da fatia 5); o que fica: RR-25 |
| T | Título, local ou cidade só com espaço não separável ou caractere de largura zero vira cartão em branco; marca de direção exibe o texto ao contrário; telefone ou "PIX" no campo cidade aparece no cartão da busca (e, até a busca ampliada, nas sugestões de quem digitava duas letras) | Médio | RS-16 (normalização, ao menos uma letra, cidade só com letras, espaço, hífen e apóstrofo); o que fica: RR-25 |
| T | Prazo ou início em 2099: a oportunidade fica aberta para sempre, recebendo dados de inscrição | Médio | RS-16 (teto de 1 ano no futuro, pelo relógio do servidor) |
| T | Campos de controle (`removida`, id, organização dona, `criadaEm`, `editadaEm`) enviados no corpo da edição | Alto | RS-12 |
| T | A categoria é removida enquanto a oportunidade é publicada ou editada: a chave estrangeira recusa a gravação | Baixo: erro 500 no lugar da resposta que orienta | RS-23 (400 no campo `categoriaId`) |
| I | A organização escreve na descrição ou no local o telefone ou o endereço de uma pessoa: o texto é público e continua no banco depois da remoção (ADR-014) | Médio | RS-30 (dica junto dos dois campos); o que fica: RR-25 |
| T | (Cidade do IBGE; item 1.) A exigência da lista impede a oportunidade com cidade antiga e inscrição aceita de salvar vagas e prazo; ou, liberada a correção, a organização a usa para trocar de cidade depois de aceitar pessoas | Alto | RS-48 (a trava compara pelo código do IBGE, e pela chave do texto no dado antigo; sem mudança, a cidade antiga é aceita e continua sinalizada; a correção, com inscrição aceita, responde o 409 da trava), RS-16; o que fica: RR-35, RR-25 (b) |
| T | (Cidade do IBGE; pergunta D.) Com a coluna da cidade anulável por causa do `ONLINE`, uma oportunidade presencial ou híbrida chega pela API sem cidade, ou a `ONLINE` leva uma cidade que não existe | Médio | RS-16 (a cidade é obrigatória fora do `ONLINE`, conferida no service; quando vem, passa pela lista em qualquer modalidade; a UF continua obrigatória) |
| T, D | (Fase 7; F7-2.) Na edição, o `inicio` no passado era aceito sem piso (P-15): `-999999999-01-01T00:00` passava pela validação e quebrava na gravação, com 500 (o `DATETIME` do MySQL vai do ano 1000 ao 9999); os anos 0001 a 0999 podiam ser gravados e aparecer na busca pública; e a organização podia levar o início para antes da própria publicação | Alto | RS-16 (o início novo não pode ser anterior ao dia de `criadaEm`; com o teto de 1 ano, só valor dentro da faixa chega ao banco), RS-23 |

### F5 — Inscrever-se e cuidar das próprias inscrições

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Inscrição criada em nome de outra pessoa, com o id dela no corpo | Alto | RS-12 |
| T | Editar ou cancelar a inscrição de outra pessoa trocando o id | Alto | RS-11 |
| I | Ler a inscrição e a mensagem de outra pessoa | Alto: dado pessoal | RS-11, RS-22 |
| I | A pessoa escreve dados sensíveis na mensagem, ou não sabe que nome e e-mail vão para a organização | Médio | Avisos do formulário de inscrição (RF-19): o de dados sensíveis (CA-7) e o de que a organização verá nome, e-mail e mensagem; RS-31 (aviso de privacidade); RS-33 |
| T | Script na mensagem roda no navegador da organização que lê as inscrições | Alto | RS-20 |
| T | Inscrição em oportunidade indisponível, chamando a API direto | Médio: dados entregues a organização não aprovada | RS-14 |
| I | A oportunidade sai do ar (removida por golpe, organização rejeitada) e "Minhas inscrições" continua entregando o local e o início: a pessoa aceita vai ao endereço (fatia 5) | Alto | RS-22 (local, início e modalidade nulos); texto de RF-20 / CA-3 |
| T | Caractere invisível ou marca de direção (U+202E) na mensagem, para esconder ou inverter o texto que a organização lê (fatia 5) | Médio | RS-16 |
| E | `ORGANIZACAO` ou `ADMIN` cria inscrição | Baixo | RS-10 |
| D | Inscrições em massa | Baixo | Uma por pessoa em cada oportunidade (RF-19 / CA-2); o restante é aceito: RR-3 |
| D | Recusada, a pessoa cancela e se inscreve de novo, sem limite de vezes (fatia 5) | Médio | Aceito: RR-26 |
| R | A pessoa nega ter se inscrito | Baixo | Aceito: RR-10 |

### F6 — Listar as inscrições de uma oportunidade e alterar o status

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Não se aplica como ameaça própria deste fluxo: nenhuma identidade é informada pelo cliente, a organização é sempre a da sessão. O roubo de sessão está em F2 | — | RS-11, RS-12 |
| I | A organização lê os inscritos de outra (nome, e-mail, mensagem) trocando o id | Alto | RS-11 |
| I | Organização rejeitada por golpe continua lendo nome e e-mail de quem se inscreveu | Alto | RS-13 |
| I | A resposta traz mais do que o permitido (data de nascimento, hash) ou a lista inteira de uma vez | Alto | RS-22, RS-26 |
| T | A organização altera o status de inscrição de oportunidade alheia | Alto | RS-11 |
| T | Status inválido, volta para `PENDENTE` ou aceite além das vagas | Médio | RS-16; RF-24 / CA-3 e CA-5; as corridas entre duas aceitações simultâneas e entre editar e aceitar são aceitas: RR-14 |
| T | A organização contorna a trava de local, cidade, UF e início: recusa os aceitos, edita e aceita de novo (fatia 5) | Alto | Aviso de edição depois da inscrição (RS-48); o contorno é aceito: RR-25 (b) |
| S | Conta criada com o e-mail de outra pessoa (RR-1) se inscreve com mensagem de falso suporte, pedindo a senha à organização (fatia 5) | Médio | Aviso fixo da lista de inscritos (RS-30); a mensagem aparece como texto (RS-20) |
| I | A organização publica, recebe inscrições e não aceita ninguém, para colher e-mails: os das pendentes e das recusadas também aparecem (fatia 5) | Médio | Aceito: RR-4; aviso de RF-19 / CA-9 |
| T | CSRF faz a organização logada aceitar ou recusar inscrições | Médio | RS-08 |
| E | `CIDADAO` ou `ADMIN` chama a alteração de status | Médio | RS-10 |
| D | Lista de inscrições enorme pedida de uma vez; alterações de status em massa | Baixo | RS-26; o restante é aceito: RR-3 |
| R | A organização nega ter aceitado e depois recusado uma inscrição: o status é sobrescrito, sem data | Médio | Aceito: RR-10, reafirmado em 2026-12-04 |

### F7 — Administrar categorias e usuários

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Conta `ADMIN` com senha padrão, conhecida ou gravada no repositório | Alto | RS-29, RS-27 |
| S | Sessão do `ADMIN` usada por XSS ou por CSRF | Alto | RS-07, RS-08, RS-20 |
| E | Quem não é `ADMIN` cria, edita ou remove categoria, ou desativa usuário | Alto | RS-10 |
| E | Usuário desativado continua usando o token que já tinha | Alto | RS-06 |
| T | Nome de categoria com HTML ou script aparece em toda página pública | Alto | RS-20, RS-16 |
| T | Nome de categoria com espaço a mais, espaço não separável, caractere de largura zero ou marca de direção: nasce uma gêmea de categoria existente, que aparece duas vezes no filtro público e divide as oportunidades; ou um nome em branco; ou um rótulo exibido ao contrário | Médio | RS-16 (nome normalizado antes de validar, comparar e gravar; ao menos uma letra); letra parecida de outro alfabeto: RR-24 |
| T | Dois pedidos com o mesmo nome chegam juntos (clique em dobro, ou nova tentativa depois de a resposta se perder): os dois passam pela consulta de nome repetido, e o segundo bate na chave única | Baixo: erro 500 no lugar da resposta que orienta | RS-16, RS-23 (409, nunca 500, e nenhum registro a mais no histórico) |
| T | O registro de uma mudança de categoria nasce com outro autor, outra data ou outro nome anterior enviados no corpo; ou renomear e remover chegam direto à API, sem motivo | Médio: o registro deixa de dizer quem fez e por quê | RS-49, RS-12 (autor, data, ação e nomes são do servidor), RS-16 (sem motivo válido responde 400 e nada muda) |
| T | Um registro do histórico de categorias é alterado ou apagado depois de gravado, ou some junto com a categoria removida | Médio | RS-49 (só inserção; sem chave estrangeira para a categoria; nenhuma operação da API lê, altera ou apaga o histórico); o que fica: RR-24 |
| I | O motivo ou o autor de uma mudança aparece na lista pública de categorias ou na resposta da operação | Baixo | RS-49, RS-22 (de cada categoria, só id e nome) |
| I | A lista de usuários expõe hash de senha ou data de nascimento, sai inteira de uma vez, ou é ordenada por coluna que a resposta não mostra (o hash), o que revela o valor aos poucos | Alto | RS-22, RS-26 |
| D | O `ADMIN` desativa ou exclui a própria conta e ninguém mais administra | Médio | RF-25 / CA-4; RS-10 e RF-27 / CA-7 |
| D | Nome ou motivo de categoria gigante, ou montado para fazer a expressão regular da normalização retroceder sem fim: o servidor não limita o tamanho de um corpo JSON | Médio: servidor ocupado por quem tem a sessão do `ADMIN` | RS-16 (teto de 200 caracteres no nome bruto, conferido antes de normalizar; motivo validado como veio, até 500; normalização em tempo linear); o tamanho do corpo em si é aceito: RR-3 |
| R | O `ADMIN` nega ter criado, renomeado ou removido uma categoria: renomear muda o rótulo de todas as oportunidades vinculadas, de todas as organizações, inclusive para um tema que o edital proíbe, e nada dizia quem mudou, quando nem qual era o nome anterior | Médio | RS-49 (registro só de inserção, na mesma transação: ação, autor, data e hora, nome anterior e nome novo, e motivo ao renomear e ao remover); o que fica: RR-24 |
| T | A remoção de categoria perde a corrida para uma oportunidade recém-vinculada: a chave estrangeira recusa a exclusão | Baixo: erro 500 no lugar da resposta que orienta | RS-23 (desde a fatia 4: 409 com a mensagem de RF-09 / CA-7, e nenhum registro a mais no histórico) |
| R | O `ADMIN` nega ter removido uma oportunidade | Médio | RS-50 (desde a fatia 4; fluxo F4) |
| R | O `ADMIN` nega ter desativado ou reativado alguém, ou ninguém sabe dizer por que a conta foi desativada | Médio | RS-51 (desde a fatia 6: registro só de inserção, na mesma transação, com a conta alvo, a ação, o autor, a data e a hora e o motivo, obrigatório ao desativar); o que fica: RR-10 |
| T | O registro da desativação nasce com outro autor ou outra data enviados no corpo; ou a desativação chega direto à API, sem motivo | Médio | RS-51, RS-12 (autor, data e ação são do servidor), RS-16 (sem motivo válido responde 400 e nada muda) |
| S | O `ADMIN` desativa a conta do responsável por uma organização e acha que tirou o golpe do ar: as oportunidades continuam publicadas | Alto | Decisão do usuário (item 3 dos cenários da fatia 6): a janela de desativar avisa e manda rejeitar a organização (RF-25); RS-15 (rejeitar a `APROVADA` tira tudo das respostas públicas na hora, RS-14); o que fica: RR-4 |
| E | (2026-12-05.) O `ADMIN_EMAIL` muda e a inicialização cria outra conta `ADMIN` sem tocar na antiga: ela continua ativa, com a senha antiga, sem ninguém ver. O `tsugira_dev` chegou a quatro contas `ADMIN` assim; na publicação, é a conta comprometida que se queria tirar | Alto | RS-55 (em toda inicialização, só a conta do `ADMIN_EMAIL` atual fica `ADMIN` ativa) |
| E | (2026-12-05.) O `ADMIN_EMAIL` passa a ser o e-mail de uma conta comum já cadastrada, e a inicialização a promove a `ADMIN`: como o e-mail não é confirmado (RR-1), quem se cadastrou antes com esse endereço viraria `ADMIN` com a própria senha | Alto: tomada da administração | RS-55 (nunca promove: o backend não inicia), RS-12 |
| D | (2026-12-05.) A inicialização desativa as contas `ADMIN` antigas antes de garantir a nova (falta a senha, o e-mail é de conta comum, a gravação falha) e o sistema fica sem `ADMIN` nenhum | Alto | RS-55 (a conta atual é confirmada antes de qualquer desativação, tudo numa transação; se algo falha, nada muda e o backend não inicia) |
| R | (2026-12-05.) Uma conta `ADMIN` aparece desativada ou reativada e ninguém sabe dizer por quê: não foi nenhum `ADMIN` pela tela | Médio | RS-55, RS-51 (registro só de inserção, com autor "sistema" e motivo fixo); quem trocou a variável no painel não fica no registro: RR-33 |
| I | (2026-12-05.) O termo da busca de usuários, que pode ser o nome ou o e-mail de alguém, viaja na URL e fica no log do proxy e da hospedagem, fora do Brasil; ou vai para o log do backend | Médio | RS-33 (o termo viaja no corpo e nunca vai para o log) |
| T, D | (2026-12-05.) Aspas, `%` ou `_` no termo da busca de usuários viram comando ou curinga; termo enorme; filtro com valor fora da lista devolve erro com nome de classe | Médio | RS-18, RS-16 (teto de 254 no valor bruto, `%` e `_` como texto, 400 com `campos`), RS-23, RS-26 |
| I | (2026-12-05.) A busca compara com campo que a resposta não mostra (hash, data de nascimento) e revela o valor aos poucos, como o `sort` do RS-26 | Alto | RS-16 (a busca só olha nome e e-mail), RS-22 |

### F8 — Própria conta: dados, senha e exclusão

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Quem pegou a sessão aberta troca a senha ou exclui a conta | Alto: perda definitiva da conta | RS-32 (senha atual), RS-08 |
| S | Adivinhar a senha pelos pedidos de "senha atual", fugindo do limite do login | Alto | RS-04 |
| S | A nova senha é igual à atual, que quem pegou a sessão ou a senha já conhece: a troca não tira ninguém | Médio | RS-47 (aviso, fatia 6); RS-40 derruba as outras sessões |
| T | Alterar `email`, `dataNascimento` ou `perfil` pela API | Alto: burla a idade mínima ou vira `ADMIN` | RS-12, RS-34 |
| T | Agir sobre a conta de outra pessoa informando o id dela | Alto | RS-11 |
| I | "Meus dados" devolve o hash; a senha de confirmação viaja na URL | Alto | RS-22, RS-33 |
| I | Sobram dados pessoais depois da exclusão | Alto: descumpre a LGPD | RS-32 |
| D | Exclusão pela metade deixa registros sem dono | Médio | RS-32 (uma transação) |
| E | Token antigo continua valendo depois da exclusão ou da troca de senha | Médio | RS-06; na troca de senha, RS-40 (as outras sessões caem); o que sobra é aceito: RR-5 |
| R | A pessoa nega ter excluído a conta | Baixo | Senha atual e confirmação na tela (RF-27) |
| R, T | (Fatia 6.) A organização exclui a conta para apagar o rastro: as oportunidades saem em lote, sem registro de quem as tirou nem de quando, e por cima da versão, de modo que uma edição simultânea devolve uma delas à busca, já sem dona | Alto | RS-50 (remoção uma a uma, com a conferência da versão e registro `REMOVIDA` de perfil `ORGANIZACAO`, na transação da exclusão); o que fica: RR-27 |
| S | (Fatia 6.) Quem tem a senha da pessoa troca a senha ou exclui a conta, e a dona não fica sabendo | Alto | RS-32 (senha atual), RS-04, RS-40; não há aviso por e-mail: aceito, RR-16 |
| R | (Fatia 6.) Quem foi rejeitado ou recusado exclui a conta e se cadastra de novo, sem passado | Médio | Aceito: RR-27; o aviso de nome igual e o histórico da organização antiga continuam com o `ADMIN` (RS-48, RS-15) |
| S, T | (Fase 6; item 4.) Alguém escreve à equipe dizendo que cadastrou o e-mail errado e pede a troca: é o golpista, e "o cadastrado" é o da vítima; ou pede para corrigir a data de nascimento e passa da idade mínima sem a conferência. Atender seria mexer no banco à mão, sem registro. Ou a "Ajuda" explica como o e-mail do `ADMIN` é definido e publica o procedimento | Alto: tomada de conta; descumpre o edital | RS-32 (a equipe nunca troca e-mail nem data de nascimento, nem pelo banco; o caminho é excluir a conta e cadastrar de novo, com RS-16 e RS-34 conferindo outra vez), RS-12, RS-10 (nenhum texto da "Ajuda" ou das dicas diz como o e-mail do `ADMIN` é definido); o que fica: RR-1, RR-9 |

### F9 — Consulta pública: busca, detalhe, categorias e indicadores

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| T | Injeção de SQL pelos filtros da busca | Alto: leitura ou destruição do banco | RS-18, RS-16 |
| I | Oportunidade de organização não aprovada ou removida aparece | Alto | RS-14 |
| I | Resposta pública traz dado de pessoa (responsável, inscritos) | Alto | RS-22 |
| S | Link de oportunidade leva a site falso, ou disfarça o destino com um nome conhecido antes do `@` (`https://www.gov.br@site-falso.example`); texto com script roda no navegador de todo visitante | Alto | RS-21 (recusa o `@` antes da primeira `/`; desde a fatia 4, nome do servidor em ASCII e aviso de saída junto do link do detalhe), RS-20; aviso contra golpe no detalhe da oportunidade (RF-16); o domínio parecido, o encurtador e o restante são aceitos: RR-4, RR-25 |
| S | Uma oportunidade presencial falsa, com endereço e hora, leva uma pessoa, em especial uma mulher em situação de vulnerabilidade, a um endereço particular | Alto: dano físico | Análise humana antes de qualquer publicação (RS-13, RS-15); no detalhe de oportunidade presencial ou híbrida, o aviso para conferir o endereço e avisar alguém de confiança (RF-16 / CA-6); remoção e rejeição com efeito imediato (RS-14, RS-50); o restante é aceito: RR-4 |
| I | Erro devolve rastro, nome de tabela ou SQL; `texto` fora do tamanho (até a busca ampliada, também `cidade`) ou público fora da lista chegam à API pelo endereço da busca, e o erro sai sem o campo ou com o texto da conversão | Baixo | RS-23, RS-16 (desde a fatia 4: 400 com `campos` para parâmetro de consulta inválido, sem nome de classe nem de tipo) |
| D | `size` enorme ou varredura do catálogo | Médio | RS-26; o restante é aceito: RR-3 |
| T | A página é exibida dentro de outro site para enganar o clique | Baixo | RS-25; RS-07 (`SameSite=Strict`: dentro de outro site não há sessão) |
| E | Visitante alcança uma operação protegida porque uma rota pública foi delimitada de forma larga demais | Alto | RS-09 (lista fechada de operações públicas), RS-10 |
| I | (Até 2026-12-05.) As sugestões de cidade revelam a cidade de oportunidade de organização não aprovada, ou trazem dado da organização ou de pessoa | Médio | Deixou de se aplicar: a operação foi retirada na busca ampliada (RS-09). Antes: RS-09 (só uma lista de nomes, tirada de oportunidade disponível e aberta), RS-14, RS-22 |
| D | (Até 2026-12-05.) Termo de uma letra ou com curinga (`%`, `_`) nas sugestões de cidade varre a lista inteira ou pesa na consulta | Baixo | Deixou de se aplicar, pelo mesmo motivo. Antes: RS-09 (termo de 2 a 80 caracteres, até 10 nomes), RS-16, RS-18 |
| E | (Busca ampliada.) Sem o campo Cidade, `GET /api/oportunidades/cidades` fica como operação pública sem tela, que ninguém mais olha | Baixo | RS-09 (a operação, o parâmetro, a consulta e os testes saem; a lista fica com 11 pares) |
| T, D, I | (2026-12-05; revisto na busca ampliada.) O `texto` da busca pública: aspas, `%` ou `_` viram comando ou curinga em alguma das palavras ou das colunas, porque o escape faltou numa delas ou ficou preso à posição de um parâmetro; texto de uma letra, texto de vários KB ou dezenas de palavras pesam na separação ou na consulta; a busca compara com um campo que a resposta não mostra; o erro repete o valor enviado | Médio | RS-18 (lista fechada de seis campos, começo de palavra, escape num ponto só para cada palavra e coluna, só parâmetros), RS-16 (2 a 80 caracteres conferidos antes de separar, sem expressão regular além de `\p{M}`, no máximo 5 palavras, 400 em `campos.texto` sem o valor), RS-23, RS-26; o texto no endereço da tela: RS-33; o volume é aceito: RR-3, RR-30 |
| I | (Busca ampliada; item 8.) A consulta reescrita ganha um ramo `or` fora do filtro de disponível e aberta, ou um parêntese errado, e a busca devolve oportunidade removida, encerrada ou de organização não aprovada a quem procura pela cidade, pela categoria, pelo público, por um sinônimo ou pelo nome da organização | Alto | RS-14 e RS-18 (todas as condições do texto dentro da consulta que já filtra; teste para cada jeito de casar) |
| I | (Busca ampliada; item 20.) O campo convida a pessoa a escrever o próprio grupo ("migrante", "baixa renda"): o termo fica no histórico do telecentro e no registro de acesso da hospedagem; o dicionário de sinônimos, devolvido pela API ou escrito em log, mostraria que palavra o sistema liga a que público, e a resposta, qual sinônimo a pessoa usou | Médio | RS-33 (dicionário sem termo de saúde, religião, etnia nem orientação sexual, nunca devolvido nem escrito em log; a resposta não diz o que casou; o texto não vai para o log); o que fica no endereço: RR-31 (b) |
| T | (Busca ampliada; item 14.) O `ADMIN` renomeia ou remove uma categoria, e o dicionário passa a apontar para um nome que não existe: o sinônimo some sem aviso, ou a busca quebra | Baixo | RS-16 (entrada órfã ignorada, sem erro; o nome da categoria continua procurado sempre), RS-33 (teste do dicionário contra as categorias da V2) |
| S, T | (Busca ampliada; item 17.) Uma organização aprovada enche a descrição de cidades, públicos e palavras procuradas para aparecer em toda busca | Médio | Aceito por decisão do usuário: RR-34 (a cidade e a UF aparecem sempre no cartão; RS-50 e RS-15 para remover e rejeitar) |
| S | (Busca ampliada.) Oportunidade fictícia da demonstração aparece na busca e no detalhe sem nada que a distinga de uma real | Alto | RS-56; o resto está no fluxo F13 |
| S | (Fase 6; item 11.) "BPC", "Bolsa Família", "auxílio" e "CadÚnico", as iscas dos golpes mais comuns contra este público, entram no dicionário como sinônimos do público de baixa renda: quem os procura recebe toda oportunidade marcada "Pessoas de baixa renda", tenha ou não relação com o benefício, e a organização falsa só precisa marcar esse público | Médio | Aceito por decisão do usuário: RR-37 (só organização aprovada aparece, RS-14 e RS-15; o `ADMIN` vê a edição feita depois da aprovação, RS-48; a oportunidade fictícia sai marcada, RS-56; conferência no site publicado na Fase 7) |
| D | (Fase 7; F7-9.) `page=2147483647` numa listagem paginada: o deslocamento não cabe no inteiro da consulta, e a busca pública responde 500 a quem não tem sessão (levantado sem executar: o teste confirma) | Médio | RS-26 (`page` acima do teto responde 400 em `campos.page`, antes da consulta), RS-23 (teste "nunca 500" por listagem) |
| R | Não se aplica: a consulta pública é anônima e só de leitura, não há ação que alguém possa negar | — | — |

### F10 — Base técnica: banco, segredos, dependências e CI

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| E | A aplicação conecta como `root`: uma falha nela vira controle do servidor de banco | Alto | RS-19 |
| I | Segredo commitado (senha do banco, chave do token) ou com valor padrão no código | Alto | RS-27 |
| I | O build do frontend lê o `.env` da raiz, onde estão os segredos, para levar o `CONTATO_EMAIL` à página "Ajuda", e leva junto `JWT_SECRET` ou `DB_PASSWORD` para o código que qualquer visitante baixa | Alto: a chave do token permite forjar a sessão de qualquer conta | RS-27 (só o prefixo `CONTATO_` chega ao frontend; o CI confere o bundle de produção) |
| T | Biblioteca com vulnerabilidade conhecida no backend ou no frontend | Alto | RS-28 |
| I | Dados pessoais em log ou em URL | Médio | RS-33 |
| S | Qualquer origem chama a API com as credenciais do navegador | Alto | RS-24, RS-08 |
| I | Tráfego sem HTTPS fora da máquina local | Alto | [Condições de implantação](#condições-para-uma-implantação-pública) |
| D | Banco parado ou credencial errada derruba a aplicação; ataque de volume contra a API | Médio | A falha de conexão é dita com clareza (ADR-002), sem expor a credencial (RS-23); o ataque de volume é aceito: RR-3 |
| T | (Cidade do IBGE; itens 3 e 5.) A lista de municípios no repositório ganha uma linha (cidade inventada passa a valer), perde uma (uma cidade inteira não se cadastra) ou diverge entre o banco e o navegador (a pessoa escolhe da lista e recebe o erro); o arquivo gerado da migração, de milhares de linhas, traz um comando a mais, que roda com o usuário do banco; a migração dos dados antigos reescreve o que a organização digitou ou marca toda organização como editada; ou a aplicação passa a depender do IBGE no ar | Alto | RS-57 (fonte única, gerada uma vez, com origem, data e SHA-256 no ADR-045; teste de estrutura, teste da forma do arquivo da migração e teste de igualdade com os arquivos do frontend; checksum do Flyway; reconciliação que só preenche o que casa; nenhuma chamada em execução), RS-19 (sem `LOAD DATA`); o que fica: RR-35 |
| R | Não se aplica ao sistema em execução: mudança de código, de configuração ou de CI só entra por PR, com autor identificado (regra de Git do projeto) | — | — |

### F11 — Redefinição de senha por e-mail

O caminho tem quatro passos: a pessoa **pede** o link informando o e-mail; o backend **envia** o
e-mail; a pessoa **abre o link**; e **cria a nova senha**. As ameaças estão na ordem dos passos.

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| I | A resposta, o status ou o tempo do pedido revela se o e-mail tem conta ou se a conta está desativada | Médio | RS-36 (resposta única; o trabalho que depende da conta fica fora da requisição). O cadastro ainda revela quem tem conta: RR-2 |
| D | Alguém dispara pedidos para o e-mail de outra pessoa: enche a caixa dela, invalida o link que ela acabou de receber ou tenta tirar o acesso dela | Médio | RS-38 (3 pedidos por e-mail a cada 60 minutos); RS-36 (o pedido não muda a senha); RS-37 (o link mais recente continua valendo); o restante é aceito: RR-17 |
| D | De um mesmo endereço saem pedidos para muitos e-mails: o Tsugira vira remetente de mensagens indesejadas e o provedor bloqueia o envio | Médio | Revisto em 2026-12-04 ([ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)): não há limite por IP. RS-38 (cada e-mail recebe no máximo 3 pedidos a cada 60 minutos), RS-36 (só conta ativa gera envio; fila de capacidade fixa); o restante é aceito: RR-17, RR-3 |
| D | (Fatia 6.) Num telecentro, na rede móvel ou atrás do proxy da publicação, muita gente chega com o mesmo IP: com limite por IP, dez pedidos de uma pessoa param "Esqueci minha senha", ou a criação da nova senha, para todas as outras | Alto (publicado) | RS-38 (nenhum limite por IP, nem nos pedidos nem no uso do link; ADR-040) |
| D | O contador de limite cresce sem fim com e-mails inventados | Médio | RS-38 (tabela fixa de 65 536 contadores com sal, sem crescer nem despejar; e-mail acima de 254 caracteres não entra). O IP não é contado nem lido: não há cabeçalho `X-Forwarded-For` para fingir |
| D | Pedidos em massa para muitos e-mails, cada um abaixo do limite do RS-38, enchem a fila do trabalho assíncrono: a memória cresce sem fim e o envio atrasa para todos | Médio | RS-36 (fila de capacidade fixa; o excedente é descartado, com a mesma resposta 202), RS-42 (o descarte deixa uma linha no log, sem e-mail); o restante é aceito: RR-3, RR-17 |
| I | (Fatia 6.) Um erro do trabalho assíncrono fora do envio (consulta ao banco, gravação do token, montagem da mensagem) escapa para o tratador padrão do `@Async`, que escreve a exceção no log, com o e-mail na mensagem; ou o descarte e o 429 acontecem sem deixar sinal para quem opera | Médio | RS-42 (o método assíncrono captura toda exceção e registra só o id da conta e o tipo do erro; descarte e 429 escrevem uma linha fixa, sem e-mail nem IP), RS-33 |
| S, T | O link é montado com o `Host` ou o `X-Forwarded-Host` do pedido: a vítima recebe um e-mail verdadeiro do Tsugira com link para o site do atacante, que fica com o token | Alto: tomada de conta | RS-41 (base do link fixa por configuração) |
| T | Quebra de linha ou vários endereços no e-mail informado injetam cabeçalho, cópia ou destinatário na mensagem | Médio | RS-41 (o destinatário é o e-mail gravado na conta; assunto e corpo fixos), RS-16 |
| I | A credencial do SMTP vaza (repositório, log, depuração), ou a mensagem segue sem cifra até o servidor de e-mail | Alto | RS-42 (TLS e autenticação obrigatórios), RS-27 |
| I | O e-mail leva nome, data de nascimento ou outro dado da conta e é lido por quem não devia | Médio | RS-41 (só o link e um texto fixo), RS-30 |
| I | O link do perfil `dev` é escrito no console de um ambiente público, ou a falta de SMTP faz o link cair no log: quem lê o log fica com qualquer conta | Alto | RS-42 (console só no perfil `dev`; sem SMTP, nada é escrito); [condições de implantação](#condições-para-uma-implantação-pública) |
| I | O token aparece em log do backend, em erro do envio, na resposta da API, no cabeçalho `Referer`, em log de servidor web ou no armazenamento do navegador | Alto | RS-41 (token no fragmento do endereço e no corpo do `POST`), RS-42, RS-33 |
| I | O link fica no histórico do navegador de um aparelho compartilhado | Médio | RS-41 (o token sai da barra de endereço ao abrir); RS-37 (deixa de valer no primeiro uso ou em 30 minutos) |
| I, S | (Acesso com sessão ativa.) O link é aberto num navegador com uma conta aberta, que pode ser de outra pessoa: se a tela esperar a sessão para limpar o endereço, o token fica na barra e no histórico; se o aviso disser de quem é a conta, expõe nome ou e-mail; se "Sair" levar à página inicial, o token se perde; se o formulário aparecer antes de a saída ser confirmada, a tela afirma uma saída que não houve | Alto (computador compartilhado) | RS-41 (o token sai do endereço no primeiro desenho, com qualquer estado da sessão; aviso sem nome nem e-mail; "Sair" fica na tela, com o token só em memória, e o formulário só aparece depois do 204), RS-22, RS-30 |
| S | Quem controla a caixa de e-mail da pessoa passa a controlar a conta, inclusive a do `ADMIN`; um e-mail falso imita o do Tsugira e pede a senha | Alto | Próprio de toda recuperação por e-mail; limitado por RS-37, RS-40 e RS-41 (o texto diz que a senha nunca é pedida por e-mail); aceito: RR-16; para o `ADMIN`, [seção 5.3](#53-avaliação-de-p-18-o-admin-usa-esqueci-minha-senha) |
| S | Adivinhar o token por tentativa | Alto: tomada de conta | RS-37 (256 bits aleatórios, válidos por 30 minutos e gastos no primeiro uso): a tentativa não tem chance prática, com limite ou sem. O limite de tentativas de uso por IP saiu em 2026-12-04 (ADR-040); RS-38 (o link que não vale custa um SHA-256 e uma consulta, sem BCrypt) |
| S | Usar de novo um link já usado, vencido ou trocado por um pedido mais recente; dois usos ao mesmo tempo do mesmo link | Alto | RS-37 (uso único, 30 minutos, consumo atômico) |
| I | Um vazamento do banco (cópia de segurança, injeção de SQL) entrega tokens ainda válidos | Alto | RS-37 (só o hash é guardado), RS-18, RS-19 |
| T | O verificador de links do provedor de e-mail abre o endereço antes da pessoa e gasta o token | Médio: a pessoa nunca consegue redefinir | RS-37 e RS-08 (nenhum `GET` consome o token) |
| S | Outro site faz o navegador da vítima enviar o pedido ou a redefinição (CSRF) | Baixo | RS-08 (as duas operações exigem o token CSRF); RS-39 (a redefinição não cria sessão) |
| T | A redefinição grava senha fraca ou acima de 72 bytes, fugindo da política do cadastro | Alto | RS-39 (aplica RS-02 e RS-01) |
| I | O aviso de senha igual à anterior vira teste da senha antiga: quem tem o link experimenta palpites e descobre uma senha que a pessoa pode usar em outros serviços | Médio | RS-47 (a comparação só acontece no envio que grava a senha e gasta o link: um palpite por link, e o palpite vira a senha) |
| E | Conta desativada pelo `ADMIN` volta a entrar depois de redefinir a senha | Alto: o `ADMIN` perde o meio de barrar um golpe | RS-36 (conta desativada não recebe link), RS-39 (conferido de novo no uso), RS-06 |
| E | Quem estava dentro da conta, porque sabia a senha antiga ou porque criou a conta com o e-mail de outra pessoa (RR-1), continua agindo depois que a dona redefine a senha | Alto | RS-40 (as sessões abertas caem); [ADR-030](decisoes/ADR-030-redefinicao-de-senha-encerra-sessoes.md) |
| D | Depois de errar a senha cinco vezes e redefinir, a pessoa continua bloqueada no login | Baixo | RS-39 (a redefinição zera o contador do RS-04) |
| R | A pessoa nega ter redefinido a senha | Baixo | A conta guarda o instante da última troca ou redefinição de senha (RS-40); o restante é aceito: RR-10 |
| I, S | (Fase 6; item 3.) Para o gerenciador de senhas gravar o par certo, a `/nova-senha` ganha um campo de usuário oculto com o e-mail da conta: a API passaria a trocar o token pelo e-mail, entregando o identificador da conta a quem achou o link; ou o e-mail viria no link, e o golpista montaria um link do próprio site com o e-mail da vítima; ou ficaria guardado no navegador do telecentro | Alto | Descartado: RS-41 (a página só conhece o token e não tem campo de usuário nem e-mail), RS-39, RS-09, RS-07 |

### F12 — Denunciar oportunidade e decidir a denúncia

Desejável ([RF-31](02-requisitos.md#rf-31)), construído depois da fatia 6 se houver tempo. O
cidadão denuncia uma oportunidade; o `ADMIN` lista as denúncias e decide cada uma: arquivar ou
retirar a oportunidade do ar. Nenhuma das quatro operações (denunciar, consultar se já denunciou,
listar e decidir) é pública.

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| I | A organização denunciada descobre quem a denunciou e pressiona a pessoa, ou usa o nome e o e-mail dela | Alto: dano direto a pessoa vulnerável | RS-22 (nenhuma resposta traz quem denunciou, nem ao `ADMIN`), RS-10 (cidadão e organização não listam denúncias), RS-33 |
| D, T | Denúncias falsas, de uma conta ou de muitas, tentam tirar do ar a oportunidade de uma organização legítima | Alto: um serviço verdadeiro some para o público | RS-44 (denunciar não muda a oportunidade; uma denúncia por pessoa em cada oportunidade, garantida no banco); o volume é aceito: RR-18 |
| E | Cidadão ou organização lista ou decide denúncias pela API | Alto: a organização arquivaria as denúncias contra si | RS-09, RS-10 |
| E, R | A organização denunciada remove a oportunidade (RF-14) ou exclui a conta (RF-27), e as denúncias pendentes saem da fila do `ADMIN` como se tivessem sido analisadas: o golpe some sem ninguém examiná-lo, e a organização, ainda aprovada, publica outro | Alto: a organização falsa escapa da moderação | RS-45 (as pendentes continuam `PENDENTE` e na lista do `ADMIN`, com a observação de que a organização removeu a oportunidade; só o `ADMIN` as decide) |
| T, E | Comentário com script roda na tela do `ADMIN` (XSS armazenado) e age com a sessão dele: aprova organização falsa, desativa contas | Alto: a conta mais valiosa | RS-20; o que sobra é o RR-6 |
| S, T | O corpo traz outro denunciante, outra situação inicial, outro decisor ou outra data | Médio | RS-12 |
| S | Outro site faz o navegador do cidadão denunciar, ou o do `ADMIN` decidir (CSRF) | Médio: retirar do ar uma oportunidade legítima | RS-08 |
| R | O `ADMIN` nega ter retirado uma oportunidade do ar, ou uma segunda decisão apaga o registro da primeira | Médio | RS-44 (decisão única, com o `ADMIN` da sessão e a data do servidor; denúncia decidida responde 409; nenhuma operação apaga a denúncia) |
| T | Duas decisões chegam ao mesmo tempo na mesma denúncia (duas abas do `ADMIN`, ou o pedido repetido): as duas leem `PENDENTE`, a segunda grava por cima da primeira, e a denúncia fica `ARQUIVADA` com a oportunidade já retirada do ar | Médio: o registro contradiz o que aconteceu | RS-44 (atualização condicional atômica: a decisão só é gravada se a denúncia ainda estiver `PENDENTE`; a outra recebe 409 e não tem efeito nenhum) |
| I | O comentário traz dado sensível da própria pessoa, que fica guardado, ou continua ligado a ela depois da exclusão da conta | Médio | RS-30 (aviso junto do campo), RS-33 (o comentário nunca vai para o log), RS-32 (a exclusão da conta tira o vínculo e apaga o comentário) |
| I | Denunciar uma oportunidade indisponível revela que ela existe | Baixo | RS-14 (404, como no detalhe) |
| I, E | A consulta "já denunciou" (`GET /api/denuncias/minha`) revela se outra pessoa denunciou, ou é usada pela organização para saber se há denúncia contra ela | Alto: retaliação contra quem denunciou | RS-22 (só `denunciou` verdadeiro ou falso, sobre a conta da sessão; o pedido não leva id de usuário), RS-10 (só `CIDADAO`; `ORGANIZACAO` e `ADMIN` recebem 403) |
| T, D | Motivo fora da lista, comentário gigante, lista pedida com `size` enorme ou ordenada por campo escondido | Baixo | RS-16, RS-26 |

### F13 — Publicação de teste: hospedagem, proxy, imagem, e-mail e contas do ambiente

Entrou em 2026-12-05, com os casos de abuso de
[`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md). Não há tela nova: o risco é
o que muda quando o sistema sai da máquina de quem avalia e vai para o Netlify e o Northflank
(ADR-037), com e-mail pelo Gmail. Os itens citados são os da lista de cenários.

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Cabeçalhos `X-Forwarded-Host` e `X-Forwarded-Proto` forjados mudam o servidor e o esquema que a API acredita ter, e um `POST` de outro site passa pelo CORS como se fosse da mesma origem (item 14) | Médio | RS-24 (cabeçalhos encaminhados ignorados; teste com o cabeçalho forjado) |
| S, I | `FRONTEND_ORIGEM` errada: com `http`, caminho ou barra final, o link de redefinição quebra e todo `POST` recebe 403; com o endereço de outro site, o link com o token vai para ele (item 2) | Alto | RS-41 (trava de formato na inicialização); o endereço bem formado de outro site não tem como ser conferido por código: envio de um link real antes de divulgar, no [roteiro](#condições-para-uma-implantação-pública) |
| T | O HTML é entregue pelo Netlify, e os cabeçalhos do Spring não chegam a ele: sem política de conteúdo, sem bloqueio de quadro, sem `nosniff` (item 13) | Médio | RS-54; o que sobra: RR-6 |
| D, I | Ordem das regras do `netlify.toml`: sem o retorno para `index.html`, recarregar uma página dá a 404 do Netlify; com `/*` antes de `/api/*`, a API responde HTML e a tela quebra sem mensagem (item 1) | Alto: o site inteiro para | RS-54 (`/api/*` primeiro; teste lendo o arquivo) |
| I | Uma resposta com dados da sessão (`GET /api/usuarios/eu`) é guardada em cache pelo proxy e entregue a outra pessoa | Alto | RS-25 (`Cache-Control: no-store` em toda resposta da API); se o proxy respeita o cabeçalho: a conferir, no roteiro |
| I, E | A imagem da API leva `.env`, `target/` ou o código-fonte, recebe segredo em `ARG` de build, ou roda como `root` (itens 10 e 15) | Médio | RS-53 |
| E, T | O usuário do addon MySQL tem privilégio global, a aplicação usa o usuário de administração do addon, ou o banco aceita conexão de fora (item 16) | Médio | RS-19; o que sobra: RR-11, RR-22 (b) |
| I | Segredos no painel: `JWT_SECRET` do `.env` local reaproveitado deixa forjar a sessão do `ADMIN`; credencial dentro do `DB_URL`; captura de tela das variáveis (item 10) | Alto | RS-27, RS-53 (segredo só em execução) e o roteiro (segredos novos, `DB_URL` sem credencial, nenhuma captura, segundo fator nas contas); o que sobra: RR-31 |
| S | Demonstração ligada num site público: cinco contas de e-mail fixo no código e uma senha só; quem a tem entra como organização aprovada, publica com o selo ou exclui a conta (item 5) | Alto | RS-29 (`DEMO_SENHA` forte, só para o avaliador, diferente da senha do `ADMIN`); o que sobra: RR-32 |
| S | Uma pessoa real chega ao site de teste e confia numa oportunidade fictícia com endereço que parece real (item 6), ou se inscreve nela, e nome, e-mail e mensagem vão para uma conta de senha compartilhada | Alto | **Revisto em 2026-12-05 (busca ampliada; itens 1 a 4 de [`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)).** Dizia: aviso fixo "Site de demonstração: as oportunidades são fictícias." enquanto `DEMO_ATIVA=true`. A faixa fixa saiu. Passam a valer, pelo [RS-56](#rs-56): o selo "Exemplo fictício" no cartão e o aviso "Oportunidade fictícia, criada para demonstração." no detalhe, junto do local e junto de "Inscrever-se", que seguem o dado; e uma linha de site de teste no rodapé e junto do aviso de privacidade do cadastro, enquanto `DEMO_ATIVA=true`. A inscrição não é bloqueada (pergunta A); o que sobra: RR-32 |
| S | (Busca ampliada; item 1.) `DEMO_ATIVA` é desligada com os dados fictícios ainda no banco, ou uma conta de demonstração publica depois da carga: a oportunidade fictícia fica no ar sem aviso nenhum | Alto | RS-56 (a marca é calculada a cada resposta pela organização dona, e não lê a variável nem a requisição); o que ainda depende da variável: RR-32 (e) |
| S | (Busca ampliada; item 4.) Sem a faixa do topo, cadastro, login e as telas sem cartão deixam de dizer que o site é de teste e temporário, e a pessoa digita dados reais | Alto | RS-56 (linha de site de teste no rodapé de toda tela e junto do aviso de privacidade dos dois cadastros) |
| I | Os dados ficam em servidores fora do Brasil e o e-mail sai pelo Google, sem a pessoa saber (item 6) | Médio | RS-31 (frase nova no aviso de privacidade) |
| I, S | A caixa do Gmail que envia guarda em "Enviados" cada link, com o token: quem lê a caixa toma a conta de quem acabou de pedir, inclusive a do `ADMIN`; se a caixa for a do `ADMIN_EMAIL`, a senha de app no painel abre também o link do próprio `ADMIN` (item 8) | Alto | RS-29 (caixa só de envio, com segundo fator; trava `SMTP_USER` e `EMAIL_REMETENTE` diferentes de `ADMIN_EMAIL`), RS-37 (30 minutos, uso único); o que sobra: RR-29 |
| D | O envio por SMTP não tem prazo: com a porta bloqueada pela hospedagem, as threads do trabalho assíncrono ficam presas, a fila enche e nenhum link sai, com a tela dizendo "enviamos" (item 3) | Alto | RS-42 (10 s para conectar, ler e escrever); RS-36 |
| D | Sem limite de taxa na borda, poucas requisições por segundo de cadastro ou login (BCrypt de custo 12 em 0,2 vCPU) param o site (item 9) | Alto | Aceito com data, por decisão do usuário: RR-30 |
| I | Os logs ficam na hospedagem. O banco devolve "Duplicate entry '<e-mail>'" na corrida de cadastro, e o registrador do Hibernate escreve a mensagem antes de a aplicação tratar o erro (item 18) | Médio | RS-33 (teste com a saída capturada); o que sobra: RR-31 |
| I | O contrato OpenAPI vem ligado por padrão e fica público no endereço da API: quem sonda o site recebe, sem sessão, o mapa de rotas, parâmetros e erros (aviso do log na primeira subida, 2026-12-05) | Baixo: o contrato não tem dados, e cada rota confere sessão, perfil e dono | RS-09 (contrato e interface do Swagger só no perfil `dev`; fora dele, 401), ADR-023; o que sobra: RR-12 |
| S | Uma prévia de PR no Netlify roda o frontend do PR com proxy para a API real: uma tela de login falsa num endereço do projeto (item 19) | Médio | Roteiro: só a `main` publica, e o endereço oficial fica no README; o que sobra: RR-31 |
| E | Trocar o `ADMIN_EMAIL` na publicação deixa a conta `ADMIN` antiga ativa | Alto | RS-55 (fluxo F7) |
| R | Quem trocou uma variável, pausou o serviço ou fez um deploy pelo painel | Baixo | Registro de atividade da própria plataforma (a conferir) e segundo fator nas contas; o que sobra: RR-31, RR-33 |
| D, I | (Fase 7; F7-6.) A verificação é feita contra o site publicado: sondagens bloqueiam contas por 15 minutos (RS-04) e enchem o log; contas e inscrições de teste ficam num banco que só o usuário lê; a senha do `ADMIN` ou da demonstração colada na conversa com o assistente fica no histórico dela; a captura das listas do `ADMIN` mostra nome e e-mail de quem se cadastrou | Alto | [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md), RS-29 e o [roteiro](#roteiro-o-que-só-o-usuário-confere) (rodada adversarial só local; no site, só o percurso feliz com contas `@example.com` criadas e excluídas pela tela e uma única requisição de data extrema; passos com senha secreta e de `ADMIN` feitos pelo usuário; capturas só de telas públicas e de contas de teste) |
| S, E | (Fase 7; F7-4, F7-5.) A credencial do `ADMIN` publicado, entregue a quem avalia, continua valendo depois da avaliação; ou a senha da demonstração é posta no repositório para facilitar, e qualquer visitante troca a senha, exclui a conta ou publica oportunidade proibida pelo edital | Alto | RS-55 (credencial só pelo formulário de entrega; senha da conta trocada depois da avaliação), RS-29 (`DEMO_SENHA` nunca no repositório, só pelo canal da entrega) e o roteiro (catálogo conferido até a avaliação); o que sobra: RR-32, RR-33 |
| I, R | (Fase 7; F7-11.) O 500 deixava no log só a classe da exceção: não dava para saber qual operação falhou nem separar sondagem de defeito; a correção fácil, escrever o endereço pedido, levaria ao log os valores do caminho e da consulta | Médio | RS-33 (método e padrão da rota do mapeamento, nunca o caminho recebido nem a consulta) |

## 3. Requisitos de segurança (RS-xx)

| ID | Requisito | Tema da especificação | Fluxos |
|---|---|---|---|
| [RS-01](#rs-01) | Senha guardada só como hash BCrypt de custo 12 | Autenticação | F1, F3, F8, F11 |
| [RS-02](#rs-02) | Política de senha | Autenticação | F1, F2, F3, F8, F10, F11 |
| [RS-03](#rs-03) | Erro de login genérico | Autenticação | F2 |
| [RS-04](#rs-04) | Limite de tentativas de senha | Abuso | F2, F8, F11, F13 |
| [RS-05](#rs-05) | Token curto, assinado e sem dados pessoais | Autenticação | F2 |
| [RS-06](#rs-06) | Usuário conferido no banco a cada requisição | Autenticação | F2 a F8, F11, F12 |
| [RS-07](#rs-07) | O token só existe em cookie `HttpOnly` | Sessão | F2 |
| [RS-08](#rs-08) | Proteção CSRF ligada | Sessão | F1 a F8, F11, F12 |
| [RS-09](#rs-09) | Tudo exige login, salvo a lista de operações públicas | Autorização | F1 a F9, F11, F12, F13 |
| [RS-10](#rs-10) | Perfil conferido em cada operação | Autorização | F3 a F8, F12 |
| [RS-11](#rs-11) | Dono do registro conferido no service | Autorização | F4, F5, F6, F8 |
| [RS-12](#rs-12) | Campos de controle nunca vêm do cliente | Autorização | F1, F3, F4, F5, F7, F8, F12 |
| [RS-13](#rs-13) | Só organização aprovada publica e acessa inscrições | Verificação | F4, F6 |
| [RS-14](#rs-14) | Organização não aprovada não aparece em resposta pública | Verificação | F4, F5, F9, F12 |
| [RS-15](#rs-15) | Só o `ADMIN` decide o status; toda decisão fica registrada | Verificação | F3 |
| [RS-16](#rs-16) | Toda entrada validada no backend, com limites | Validação | F1 a F9, F11, F12 |
| [RS-17](#rs-17) | Validação espelhada nos formulários | Validação | F1 a F8, F11, F12 |
| [RS-18](#rs-18) | Só consultas parametrizadas | Injeção | F9 e todas as consultas |
| [RS-19](#rs-19) | Banco com usuário de privilégio mínimo | Banco | F10, F13 |
| [RS-20](#rs-20) | Nenhum HTML vindo de dados | XSS | F3 a F7, F9, F12 |
| [RS-21](#rs-21) | Links externos só `https`, com `rel="noopener noreferrer"` | XSS | F3, F4, F9 |
| [RS-22](#rs-22) | Respostas só com o necessário | Exposição de dados | F1 a F9, F12 |
| [RS-23](#rs-23) | Erros sem detalhe interno | Exposição de dados | todos |
| [RS-24](#rs-24) | Frontend e API no mesmo host; CORS com uma origem explícita | CORS e cabeçalhos | F2, F10, F13 |
| [RS-25](#rs-25) | Cabeçalhos de segurança padrão mantidos | CORS e cabeçalhos | todos |
| [RS-26](#rs-26) | Paginação com tamanho máximo | Abuso | F3 a F7, F9, F12 |
| [RS-27](#rs-27) | Segredos só por variável de ambiente | Segredos | F10, F11 |
| [RS-28](#rs-28) | Dependências vigiadas e verificadas no CI | Dependências | F10 |
| [RS-29](#rs-29) | Conta `ADMIN` e contas de demonstração sem senha no repositório | Segredos | F7, F10, F13 |
| [RS-30](#rs-30) | Coleta mínima de dados pessoais | LGPD | F1, F3, F4, F5, F11, F12 |
| [RS-31](#rs-31) | Consentimento no cadastro | LGPD | F1, F3, F13 |
| [RS-32](#rs-32) | A pessoa corrige e exclui os próprios dados | LGPD | F8, F11, F12 |
| [RS-33](#rs-33) | Nenhum dado pessoal em log nem em URL | LGPD | todos |
| [RS-34](#rs-34) | Idade mínima de 18 anos validada no backend | Regra do edital | F1, F3, F8 |
| [RS-35](#rs-35) | O nome da organização não muda depois da aprovação | Verificação | F3 |
| [RS-36](#rs-36) | Pedido de redefinição de senha com resposta única | Autenticação | F11 |
| [RS-37](#rs-37) | Token de redefinição aleatório, guardado só como hash, de uso único e válido por 30 minutos | Autenticação | F11 |
| [RS-38](#rs-38) | Limite de pedidos de redefinição por e-mail; nenhum limite por IP | Abuso | F11 |
| [RS-39](#rs-39) | A nova senha da redefinição segue a política e só vale para conta ativa | Autenticação | F11 |
| [RS-40](#rs-40) | Trocar ou redefinir a senha encerra as outras sessões da conta | Sessão | F2, F8, F11 |
| [RS-41](#rs-41) | Link com base fixa e token só no fragmento; e-mail sem dados pessoais | Exposição de dados | F11, F13 |
| [RS-42](#rs-42) | Envio de e-mail: console só no perfil `dev`, SMTP com TLS, nada sensível em log | Segredos | F11, F13 |
| [RS-43](#rs-43) | A volta à tela de origem, depois do login ou pelo desvio das telas de acesso com sessão ativa, só aceita caminho interno | Sessão | F1, F2, F3, F11 |
| [RS-44](#rs-44) | Denúncia sem efeito até a decisão do `ADMIN`, uma por pessoa e decidida uma única vez | Verificação | F12 |
| [RS-45](#rs-45) | Denúncia pendente só sai da fila pela decisão do `ADMIN` | Verificação | F4, F8, F12 |
| [RS-46](#rs-46) | A senha digitada não sai do campo, salvo para a API: sem copiar nem recortar, sem colar na confirmação, medidor só no navegador | Autenticação | F1, F2, F3, F8, F11 |
| [RS-47](#rs-47) | Aviso de senha vazada ou igual à anterior, sem bloqueio, com a consulta pelo backend | Autenticação | F1, F2, F3, F8, F11 |
| [RS-48](#rs-48) | O `ADMIN` analisa com os dados à vista: e-mail não confirmado, nome repetido e edição datada; desde a fatia 4, também a oportunidade tem a edição datada | Verificação | F3, F4 |
| [RS-49](#rs-49) | Toda criação, renomeação e remoção de categoria fica registrada: autor, data, nomes e motivo | Verificação | F7 |
| [RS-50](#rs-50) | Toda remoção de oportunidade fica registrada: autor, perfil, data, título e motivo | Verificação | F4, F8 |
| [RS-51](#rs-51) | Toda desativação e toda reativação de usuário fica registrada: conta alvo, ação, autor, data e motivo | Verificação | F7 |
| [RS-52](#rs-52) | CNPJ opcional com dígito verificador; selo calculado no servidor; número só para o `ADMIN` e para a própria organização | Verificação | F3, F9 |
| [RS-53](#rs-53) | Imagem da API: dois estágios, versão fixa, sem `root`, sem `.env`, sem segredo de build | Segredos | F13 |
| [RS-54](#rs-54) | `netlify.toml`: cabeçalhos de segurança no HTML e `/api/*` antes do retorno para `index.html` | CORS e cabeçalhos | F13 |
| [RS-55](#rs-55) | Só a conta do `ADMIN_EMAIL` atual é `ADMIN` ativa | Autorização | F7, F13 |
| [RS-56](#rs-56) | Oportunidade de demonstração sai marcada como fictícia; a marca segue o dado, não a variável | Verificação | F9, F13 |
| [RS-57](#rs-57) | A cidade só vem da lista de municípios do IBGE versionada no repositório; o servidor resolve pela chave dentro da UF e grava código e nome da lista | Validação | F3, F4, F10 |

São 57 requisitos. A Fase 7 (2026-12-06) não acrescentou nenhum: a rodada adversarial ("nunca
500") é verificação do RS-23 (FV-1), e mudaram RS-16, RS-23, RS-26, RS-29, RS-33, RS-34, RS-54 e
RS-55. O RS-57 entrou com a cidade pela lista do IBGE (2026-12-06). O RS-56 entrou
com a busca ampliada (2026-12-05). O RS-53, o RS-54 e o RS-55
entraram com a publicação de teste (2026-12-05);
os dois primeiros só se aplicam à publicação. RS-36 a RS-43 entraram no planejamento das lacunas (2026-12-02); o RS-44, com
os diagramas das lacunas, no mesmo dia; o RS-45, nas correções do portão de qualidade, no mesmo
dia; o RS-46 e o RS-47, no PR de senhas, no mesmo dia; o RS-48, com os cenários antecipados da
fatia 2 (2026-12-03); o RS-49, com os da fatia 3, no mesmo dia; o RS-50, com os da fatia 4, no
mesmo dia; o RS-51 e o RS-52, com os da fatia 6 (2026-12-04). RS-44 e RS-45 só se aplicam se o
RF-31 (desejável) for construído, e o RS-52, se o CNPJ entrar na fatia 6 (corte de 06/12,
[ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md)). O RS-47 vale no cadastro de cidadão desde o PR de senhas e chega às
outras telas que definem senha com elas (fatias 2 e 6); os demais estão em vigor.

### Autenticação e sessão

#### RS-01

**Senha guardada só como hash BCrypt de custo 12.** A senha é gravada apenas como hash BCrypt,
gerado pelo codificador do Spring Security com custo 12 (decisão do usuário no PR de senhas,
2026-12-02; antes, 10). Hash de custo menor gravado antes continua valendo: ao conferir, o BCrypt
lê o custo do próprio hash. Não há regravação no login: o hash muda quando a pessoa troca ou
redefine a senha ([ADR-031](decisoes/ADR-031-bcrypt-custo-12.md)). O texto da senha nunca é
gravado, devolvido nem registrado em log.

**Protege:** RF-01, RF-03, RF-04, RF-05, RNF-05.

**Verificação:**

  - Service (`UsuarioServiceTest`) — "RS-01: cadastro grava a senha como hash BCrypt": o valor
    entregue ao repositório é diferente da senha, e o codificador confirma que ele corresponde à
    senha.
  - Controller (`UsuarioControllerTest`) — "RS-01: o cadastro grava hash BCrypt de custo 12": o
    hash no banco começa com `$2a$12$`, `$2b$12$` ou `$2y$12$`. É este teste que confere o
    codificador configurado na aplicação, porque o teste de service usa um codificador próprio.
  - Controller (`AuthControllerTest`) — "RS-01: senha guardada com custo 10 continua entrando": a
    conta gravada no teste com hash de custo 10 entra com 200, e o hash no banco não muda.
  - Service — "RS-01: troca de senha grava um novo hash BCrypt" (fatia 6).
  - A ausência da senha nas respostas é o RS-22; nos logs, o RS-33.

#### RS-02

**Política de senha.** Revista no PR de senhas (2026-12-02), por decisão do usuário; a razão e as
alternativas estão no [ADR-013](decisoes/ADR-013-politica-de-senha.md).

- **Caracteres.** Só os 94 caracteres imprimíveis do ASCII, sem o espaço: do `!` (U+0021) ao `~`
  (U+007E). São as letras sem acento (`A` a `Z`, `a` a `z`), os algarismos (`0` a `9`) e os 32
  símbolos da lista da OWASP, `` ! " # $ % & ' ( ) * + , - . / : ; < = > ? @ [ \ ] ^ _ ` { | } ~ ``.
- **Tamanho.** De 8 a 72 caracteres. Só com esses caracteres, cada um ocupa um byte, e 72
  caracteres são os 72 bytes que o BCrypt lê (ADR-022): conferido o conjunto, o limite é contado
  em caracteres, no backend e no formulário.
- **Composição.** Pelo menos uma letra maiúscula (`A` a `Z`), uma minúscula (`a` a `z`), um
  algarismo (`0` a `9`) e um símbolo (caractere de `!` a `~` que não é letra nem algarismo: um dos
  32 acima), contra a recomendação da OWASP e do NIST de não exigir composição (decisão do usuário,
  2026-12-02, ao aprovar o planejamento do PR de senhas; antes, letra, algarismo e símbolo). Letra
  acentuada não conta como maiúscula nem minúscula: já é recusada pelo conjunto. Não há troca
  periódica.
- **Onde vale a regra inteira.** No backend, em todo ponto que define senha: cadastro de cidadão e
  de organização, troca de senha, redefinição por e-mail (RS-39) e contas criadas pelo ambiente
  (RS-29). O formulário espelha a regra (RS-17).
- **No login e na "senha atual"** (troca de senha e exclusão da conta) vale só o conjunto de
  caracteres; tamanho mínimo e composição não são conferidos, e a senha antiga fora da composição
  (sem maiúscula, sem minúscula ou sem símbolo, como `abcdefg1`) continua entrando. Caractere fora do conjunto é tratado como senha errada (RS-03, RS-32): a conta
  antiga com senha acentuada ou com espaço não entra mais, nem com a senha certa. Hoje só contas
  de teste estão nesse caso; depois da fatia 6, a saída é a redefinição (RF-29).

Mensagens, no backend (campo `senha`, uma por vez, nesta ordem) e no formulário:

1. Caractere fora do conjunto:
   - algum outro caractere (abaixo), com ou sem espaço e acento: "Use só letras sem acento,
     números e símbolos do teclado.";
   - só espaço e acento: "A senha não pode ter espaços nem acentos.";
   - só espaço: "A senha não pode ter espaços.";
   - só acento: "A senha não pode ter acentos."

   *Espaço* é todo caractere com a propriedade Unicode `White_Space` (espaço comum, espaço não
   separável, tabulação). *Acento* é a letra fora do ASCII que, decomposta na forma NFD, começa por
   letra ASCII: `á`, `ã`, `ê`, `ü`, `ñ`, `ç` (o `ç` conta como acento). Os demais caracteres fora do
   conjunto (emoji, `º`, `ª`, `§`, `€`, letra de outro alfabeto) são o "outro caractere" e levam
   sempre à mensagem genérica (RF-01 / CA-16: `Tsugirá#2026€`).
2. Menos de 8 caracteres: "A senha deve ter pelo menos 8 caracteres."
3. Mais de 72 caracteres: "A senha pode ter até 72 caracteres." Trocou "A senha é longa demais.
   Use uma senha menor." (RF-01 / CA-7) e entra no PR de senhas, que vem antes do PR 4.
4. Sem maiúscula, sem minúscula, sem algarismo ou sem símbolo (uma só mensagem para qualquer
   falta): "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um
   símbolo." Trocou "A senha deve ter pelo menos uma letra e um número." (e a versão "uma letra, um
   número e um símbolo", do início do PR de senhas).

Na tela, o aviso de caractere fora do conjunto aparece ao digitar ou ao colar, sem apagar o
caractere. Onde a senha é definida (cadastro de cidadão e de organização, troca e redefinição;
decisão do usuário, PS-6), a lista de regras aparece desde o início, com cada item marcado em
tempo real, junto do aviso e do medidor (RS-46). A lista tem seis itens (decisão do usuário,
2026-12-02): "Pelo menos 8 caracteres", "Uma letra maiúscula", "Uma letra minúscula", "Um número",
"Um símbolo" e "Sem espaços ou acentos"; com o campo vazio, os seis aparecem pendentes. A lista não
cita o limite de 72 caracteres. Passado o limite, aparece na hora, ao digitar ou ao colar, o aviso
"A senha pode ter até 72 caracteres.", e o envio fica bloqueado, sem chamar a API (decisão do
usuário no teste do PR de senhas, 2026-12-02; antes, a mensagem só aparecia no envio). O campo
**não corta** o texto (nenhum limite de tamanho no próprio campo): cortar sem avisar, inclusive a
senha colada, gravaria uma senha diferente da que a pessoa pensa ter, e ela não entraria depois
com a senha que guardou. Com caractere fora do conjunto e mais de 72 caracteres ao mesmo tempo,
vale o aviso de caractere, na ordem das mensagens acima. O backend não muda: a senha de 73
caracteres que chega à API recebe o 400 do item 3. Os critérios da lista e dos avisos ficam em
RF-01, RF-03, RF-05 e RF-29. No login, o aviso de caractere e o de senha longa; na senha atual da
troca e na senha da exclusão da conta (RF-27), só o aviso de caractere. No login, a API não é
chamada enquanto um desses avisos estiver na tela, e a pessoa não gasta tentativa (RS-04); na senha
atual e na exclusão, a senha que chega à API segue o RS-32.

**Protege:** RF-01, RF-03, RF-04, RF-05, RF-29, RNF-05.

**Verificação:**

  - Unidade (`SenhaValidaValidatorTest`) — "RS-02: cada um dos 32 símbolos conta como símbolo",
    parametrizado com `Abcdef1` seguido de cada símbolo; "RS-02: espaço, acento e outro caractere
    recebem a mensagem certa", com os casos de caractere do item seguinte e uma tabulação.
  - Controller (`UsuarioControllerTest`) — "RS-02: cadastro responde 400 quando a senha não cumpre
    a política", parametrizado, com a mensagem de cada caso: `Abc#123` (7 caracteres); 73
    caracteres válidos; `abcdef1!` (sem maiúscula); `ABCDEF1!` (sem minúscula); `Abcdefg!` (sem
    número); `Abcdefg1` (sem símbolo); `12345678` (sem letra nem símbolo); `abcdefg1` (sem
    maiúscula nem símbolo, a senha antiga que o login aceita); `Abcd 123#` (espaço); `Abcd`, um espaço não separável e `123#`; `Ação123#` (acento);
    `Ação 123#` (espaço e acento); `Abcd123#º` (outro caractere). Em todos, a resposta indica o
    campo `senha`, com a mensagem, e nenhum usuário é criado.
  - Controller (`UsuarioControllerTest`) — "RS-02: cadastro aceita senha nos limites": `Abcdef1!`,
    `Abcdef1_` e `Abcdef1-` (8 caracteres) e 72 caracteres válidos, com maiúscula, minúscula,
    número e símbolo, respondem 201. As senhas dos critérios de aceitação (`Tsugira#2026a`,
    `Travessia#2027`) cumprem a regra.
  - Controller — "RS-02: troca de senha aplica a mesma política" (fatia 6). Na redefinição, o teste
    do RS-39; no `ADMIN`, o do RS-29; no login e na senha atual, os do RS-03 e do RS-32.
  - Página (`CadastroCidadaoPage.test.jsx`) — "RS-02: o formulário mostra a regra da senha", com os
    seis itens da lista pendentes desde o início e cada item marcado ao digitar (maiúscula e
    minúscula conferidas em separado, como em RF-01 / CA-15); "RS-02: o formulário bloqueia senha fora
    da política", com os casos e as mensagens do teste de controller, sem chamar a API; "RS-02:
    caractere fora do conjunto mostra o aviso ao digitar e ao colar, sem apagar o caractere", um
    caso por mensagem; "RS-02: cada um dos 32 símbolos conta como símbolo"; "RS-02: senha acima de
    72 caracteres mostra o aviso na hora e bloqueia o envio, digitada ou colada, sem cortar o
    texto": com 73 caracteres válidos, digitados e, em outro caso, colados, o aviso aparece antes
    do envio, o valor do campo continua com os 73, e enviar não chama a API; com 72, nenhum aviso.
  - Página (`LoginPage.test.jsx`) — "RS-02: no login, caractere fora do conjunto mostra o aviso e
    não chama a API"; "RS-02: no login, senha sem símbolo é enviada"; "RS-02: no login, senha acima
    de 72 caracteres mostra o aviso e não chama a API".
  - Página — os testes do cadastro de cidadão repetidos no cadastro de organização (fatia 2) e na
    nova senha da troca e da redefinição (fatia 6); "RS-02: senha atual com caractere fora do
    conjunto mostra o aviso", na troca e na exclusão da conta (fatia 6).

#### RS-46

**A senha digitada não sai do campo, salvo para a API.** Decisão do usuário (PR de senhas,
2026-12-02). É requisito de segurança, não só de interface: o público usa muito computador
compartilhado (telecentro, biblioteca, lan house), em que a área de transferência e o histórico
dela, que o sistema guarda e às vezes sincroniza entre aparelhos, ficam para a pessoa seguinte. O
ganho é pequeno, e o custo também.

- Em todo campo de senha (login, cadastro de cidadão e de organização, "Confirmar senha", senha
  atual, nova senha, redefinição e exclusão da conta), copiar e recortar são impedidos, com a senha
  oculta e com ela à mostra pelo botão "Mostrar senha", pelo teclado e pelo menu do navegador. A
  regra fica no componente de campo, em um só lugar.
- Colar é impedido **só nos campos de confirmação** ("Confirmar senha" dos cadastros e "Confirmar
  nova senha" da troca e da redefinição), pelo teclado e pelo menu do navegador, com o aviso de
  RNF-09 / CA-5 (decisão do usuário no teste do PR de senhas, 2026-12-02; antes, colar era
  permitido em todos): a confirmação existe para a pessoa digitar a senha de novo, e colar nela
  repetiria um erro de digitação. Nos demais campos de senha, inclusive no login, colar continua
  permitido: gerenciadores de senha e quem guarda a senha em outro lugar dependem disso, impedir
  colar empurra para senhas curtas e, no login, seria barreira de acessibilidade (WCAG 2.2,
  critério 3.3.8, autenticação acessível). O preenchimento automático do navegador não é colar e
  não é afetado.
- O medidor de força ([ADR-032](decisoes/ADR-032-medidor-de-forca-da-senha.md)) aparece onde a
  senha é definida: cadastro de cidadão e de organização, troca e redefinição (PS-6). Calcula no
  navegador, inclusive com o nome e o e-mail digitados no formulário, que não saem dele. A
  biblioteca e os dicionários vêm do próprio site, carregados só nessas telas, e nenhum pacote do
  medidor que faça requisição entra (como o `@zxcvbn-ts/matcher-pwned`).
- A senha sai do navegador só para a própria API, e só em dois casos: na consulta do RS-47, com a
  senha dentro da regra do RS-02, 500 ms depois de a pessoa parar de digitar ou ao sair do campo,
  uma vez por senha distinta, com uma única nova tentativa quando a consulta falha (PS-16, PS-17);
  e no envio do formulário. Enquanto a pessoa digita sem pausa
  de 500 ms, nada é enviado; o medidor e a lista não fazem requisição. O navegador não fala com o
  serviço de senhas vazadas nem calcula hash para ele.
- O medidor só informa: não aceita nem recusa senha. Quem decide é o RS-02, no backend.
- A senha só fica no estado do formulário e, para a consulta do RS-47, no mapa de resultados e na
  contagem de tentativas do hook, que vivem só na memória da tela montada: nada em `localStorage` nem
  `sessionStorage`, e o rascunho da sessão expirada não a leva (RS-07); nada em `console` (RS-33).
- O resumo de erros no topo dos formulários ([RS-17](#rs-17)) nunca repete o valor de campo
  nenhum, e o da senha menos ainda: leva só a contagem e o nome dos campos. (Alterado na Fase 6,
  item 5 de [`docs/cenarios/fase-6.md`](cenarios/fase-6.md).)

**Protege:** RF-01, RF-03, RF-04, RF-05, RF-27, RF-29, RNF-05.

**Verificação:**

  - Componente (`Input.test.jsx`) — "RS-46: impede copiar e recortar a senha, oculta ou à mostra":
    os eventos de copiar e de recortar no campo de senha são cancelados, antes e depois de "Mostrar
    senha".
  - Componente (`Input.test.jsx`) — "RS-46: permite colar no campo de senha": no campo de senha que
    não é de confirmação, o evento de colar não é cancelado.
  - Componente (`Input.test.jsx`) — "RS-46: o campo de confirmação impede colar e mostra o aviso":
    o evento de colar é cancelado, o valor continua o de antes, e o aviso de RNF-09 / CA-5 aparece.
  - Componente (`Input.test.jsx`) — "RS-46: campo que não é de senha continua deixando copiar".
  - Página (`CadastroCidadaoPage.test.jsx`) — "RS-46: no cadastro, colar funciona em Senha e não em
    Confirmar senha".
  - Página (`LoginPage.test.jsx`) — "RS-46: no login, colar a senha é permitido".
  - Página (`CadastroCidadaoPage.test.jsx`) — "RS-46: digitar a senha no cadastro só chama a
    consulta do RS-47, depois da pausa" (antes, "RS-46: digitar a senha no cadastro não faz
    requisição"): com o `apiClient`, o `fetch` e o relógio simulados, nenhuma chamada enquanto se
    digita com menos de 500 ms entre as teclas; depois da pausa, ou ao sair de "Senha", com a senha
    dentro da regra, só a consulta do RS-47, à própria API, e nenhuma chamada a outro endereço até o
    envio. O mesmo teste nas outras telas onde a senha é definida, quando forem construídas.
  - Página (Fase 6) — o teste do RS-17 que leva "RS-46" no nome.
  - Revisão — o medidor é importado só por `import()` dinâmico, nas telas onde a senha é definida;
    nenhum endereço externo no código dele; os quatro pacotes passam pelo `npm audit` (RS-28).

#### RS-47

**Aviso de senha vazada ou igual à anterior, sem bloqueio.** Decisão do usuário (PR de senhas,
2026-12-02), com o critério "Senha vazada/comum (HIBP por k-anonymity) e reuso da própria senha
geram AVISO, não bloqueio."; a redefinição entrou por decisão do usuário na PS-7. Depois de testar
o PR, no mesmo dia, o usuário trouxe a consulta de senha vazada para o cadastro de cidadão, feita
pelo backend (PS-9), depois a fez rodar também na pausa da digitação, com o aviso em balão
(PS-16), e por fim decidiu que a falha da consulta não conta como consultada (PS-17) e que a queda
do serviço externo responde 503 (PS-19). A razão está no
[ADR-033](decisoes/ADR-033-aviso-de-senha-vazada.md).

- **Onde.** Na senha nova do cadastro de cidadão (RF-01 / CA-19, desde o PR de senhas), do
  cadastro de organização (RF-03, fatia 2), da troca de senha (RF-05, fatia 6) e da redefinição
  por e-mail ("Criar nova senha", RF-29, fatia 6), todas pela mesma operação e pelo mesmo hook do
  frontend, `useConsultaDeVazamento(senha)`.
- **Quando** (decisão do usuário, PS-16). Só com a senha dentro da regra do RS-02 (os seis itens
  da lista e até 72 caracteres); fora da regra, nada é pedido. Dentro dela, a tela pede a consulta
  em dois momentos: 500 ms depois da última alteração do campo, e cada alteração recomeça a
  contagem; e ao sair do campo, sem esperar a contagem, se aquela senha ainda não foi consultada.
  Enquanto a pessoa digita com menos de 500 ms entre as teclas, nada é enviado, mesmo que a senha
  já esteja dentro da regra.
- **Uma consulta por senha distinta, e uma nova tentativa depois de falha** (decisão do usuário,
  PS-17: "falha de consulta não conta como consultada"). O hook guarda um mapa senha → resultado
  só com os resultados que vieram da operação (200 com o campo `vazada`), para não repetir
  consulta e para saber a que senha cada resposta pertence, e conta as tentativas de cada senha.
  - Senha com resultado no mapa não é consultada de novo enquanto a tela está aberta; voltar a
    ela mostra o resultado guardado, sem nova chamada.
  - Enquanto a consulta de uma senha espera resposta, a pausa e a saída do campo não enviam outra
    da mesma senha.
  - Falha da consulta (o pedido do `apiClient` rejeitado: o 503 do serviço externo fora do ar,
    abaixo, PS-19, e também falha de rede, 400, 403 e 500) não guarda resultado nem mostra aviso:
    a mesma senha pode ser consultada de novo na próxima pausa de 500 ms com ela no campo ou ao
    sair do campo. São no máximo duas tentativas por senha, a primeira e uma nova depois de
    falha, para não insistir com a API ou com o serviço fora do ar; depois da segunda falha,
    aquela senha não é mais consultada enquanto a tela está aberta e segue sem aviso.
- **O mapa só na memória da tela.** O mapa e a contagem de tentativas vivem dentro do componente
  que usa o hook e somem quando a tela é desmontada (sair da página, recarregar, fechar a aba):
  nunca em `localStorage`, `sessionStorage`, cookie, endereço, estado da navegação, contexto
  compartilhado nem variável de módulo, e nunca em log nem em `console` (RS-33, RS-46). Eles
  guardam só senhas que a própria pessoa digitou naquela tela; sem limite de tamanho, porque
  crescem no máximo uma entrada por pausa e morrem com a tela.
- **O aviso vale para a senha do campo.** Mudar a senha tira o aviso até haver resultado para a
  nova senha. A resposta que chega para uma senha que já não está no campo vai para o mapa e não
  muda a tela (se for falha, só conta a tentativa); a que chega com a tela já desmontada é
  ignorada.
- **A operação.** `POST /api/auth/senha/vazamento`, pública ([RS-09](#rs-09)). O corpo é
  `{"senha": "..."}` e o DTO de entrada tem só esse campo, sem e-mail nem nome; como em toda
  operação pública, o cookie de sessão é ignorado
  ([ADR-016](decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md)). Assim a senha não
  fica ligada a uma pessoa nem durante a consulta. A senha vai no corpo, nunca na URL
  (RS-33), pelo mesmo caminho do envio do cadastro, que já a transmite (PS-10): HTTPS fora de
  `localhost`, CSRF do RS-08 e CORS do RS-24, sem regra própria. A senha é validada com a regra
  inteira do RS-02 (`@SenhaValida`) **antes** de qualquer consulta: fora dela, a resposta é 400
  com o campo `senha` e a mensagem do RS-02, e o serviço externo não é chamado. Válida, a
  resposta é 200 com só `{"vazada": true}` ou `{"vazada": false}` quando o serviço responde no
  formato, e 503 quando não responde (abaixo, "Serviço fora do ar"; PS-19).
- **A consulta ao serviço.** O backend calcula o SHA-1 dos bytes da senha (só ASCII, RS-02), em
  hexadecimal maiúsculo, e envia ao serviço Pwned Passwords só os 5 primeiros caracteres
  (`GET https://api.pwnedpasswords.com/range/{5 caracteres}`), com o cabeçalho
  `Add-Padding: true`, por HTTPS com a verificação de certificado padrão, pelo cliente HTTP do
  próprio Spring (`RestClient`), sem biblioteca nova. O endereço não vem da requisição (nos testes,
  aponta para um servidor local), e o caminho leva só o prefixo calculado pelo servidor. Os 35
  caracteres restantes são comparados do lado do Tsugira com as linhas da resposta; linha com
  contagem 0 é preenchimento, não vazamento.
- **Texto do aviso.** Senha encontrada: "Esta senha já apareceu em vazamentos de dados.
  Recomendamos escolher outra." (texto do usuário no teste do PR de senhas, 2026-12-02; antes,
  "Esta senha aparece em vazamentos de dados conhecidos. Você pode usá-la, mas é mais seguro
  escolher outra."). O aviso aparece num balão abaixo do campo, ligado a ele por
  `aria-describedby` e numa região `aria-live="polite"`, como os demais avisos dos formulários,
  para quem usa leitor de tela ouvir o aviso sem sair do campo (WCAG 2.2, critério 4.1.3); com o
  balão na tela, o motivo do medidor ([ADR-032](decisoes/ADR-032-medidor-de-forca-da-senha.md))
  não aparece (PS-16).
- **Igual à atual, na troca.** Nova senha igual à senha atual informada mostra "A nova senha é
  igual à atual. Você pode mantê-la, mas é mais seguro escolher outra." Essa comparação não depende do serviço.
- **Igual à anterior, na redefinição** (PS-7). A nova senha é conferida contra o hash gravado, no
  backend, **só no envio que grava a senha** (PS-8): a senha é gravada, o link é gasto como sempre
  (RS-37), e a resposta de sucesso diz se a senha é igual à anterior. Como a redefinição não abre
  sessão (RS-39), o aviso "A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro
  escolher outra." aparece na tela de login seguinte (RF-29 / CA-12), levado pelo estado da
  navegação, nunca pelo endereço, como o destino do RS-43. Uma conferência antes de gravar, sem
  gastar o link, deixaria quem tem o link testar palpites contra a senha antiga, que pode servir
  em outros serviços, e nenhum limite conta o uso de um link válido (RS-38). Assim, cada link
  permite um único palpite, e o palpite vira a senha da conta.
- **Custo da conferência.** A comparação com o hash gravado é uma conferência BCrypt a mais na
  redefinição (perto de 400 ms com custo 12, ADR-031), feita uma vez por link, porque ele é de uso
  único. O RS-38 já limita os pedidos de link, e o volume que sobra é o RR-3.
- **Aviso, não bloqueio.** Com o aviso na tela, a pessoa pode seguir com a mesma senha, e a
  operação termina como terminaria sem ele. Nenhum 400 nasce do aviso; a regra do RS-02 continua
  a única que recusa.
- **Serviço fora do ar, 503** (decisão do usuário, PS-19, "Cobrir a queda"; antes, a operação
  respondia 200 com `{"vazada": false}`, que a tela não distinguia de uma resposta). Tempo limite
  de 2 segundos para conectar e para ler. Sem resposta nesse tempo, com erro de rede, status
  diferente de 200 ou corpo fora do formato (corpo vazio, que com
  `Add-Padding: true` nunca é resposta legítima, ou alguma linha que não seja 35 caracteres
  hexadecimais, dois-pontos e um número de 1 a 18 dígitos), `VazamentoSenhaService.consultarVazamento` lança
  `ConsultaDeVazamentoIndisponivelException`, sem mensagem e sem a exceção de origem anexada
  (a mensagem da exceção do cliente HTTP traz o endereço com o prefixo), e o `ApiExceptionHandler`
  a converte em 503, no formato de erro do RS-23, com a mensagem fixa "A consulta de senha vazada
  está indisponível agora.", a mesma para toda falha: sem o motivo, o status ou a mensagem do
  serviço, o prefixo nem o endereço. A tela trata o 503 como as demais falhas da operação (400,
  403, 500, falha de rede): sem aviso, sem mensagem de erro, sem guardar resultado e com no máximo
  uma nova tentativa por senha (PS-17). O cadastro, a troca e a redefinição não chamam o serviço:
  não esperam pela consulta nem falham por ela.
- **Nada em log.** A senha, o hash, o prefixo e a resposta do serviço não são guardados nem vão
  para log (RS-33). A falha da consulta pode ser registrada só com uma frase fixa e o status HTTP
  ou o nome simples da classe da exceção, nunca com a mensagem nem o rastro dela: a mensagem de erro do
  cliente HTTP do Spring traz o endereço consultado e, com ele, o prefixo. O registro do cliente
  HTTP do Spring fica no nível padrão, sem `DEBUG`, em todos os perfis. O registro da falha é o
  do service; o tratador do 503 não registra de novo nem escreve rastro. Os testes simulam o
  serviço: nenhum teste, nem o CI, chama o serviço real.
- **Sem limite de uso próprio** (decisão técnica deste documento, PS-11). A operação não revela
  nada das contas do Tsugira, e a resposta é a que o serviço dá a qualquer um, sem chave. Cada
  chamada custa uma validação, um SHA-1 e no máximo 2 segundos de espera, sem processamento: menos
  que o BCrypt de custo 12 de cada cadastro, que também é público e sem limite (RR-3). Um limite
  por IP cortaria em silêncio o aviso de quem divide o IP de um telecentro, e o Tsugira não tem
  contador por IP: o previsto para a fatia 6 saiu em 2026-12-04
  ([ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)). Com a consulta na pausa (PS-16), cada pessoa faz mais chamadas, uma
  por senha distinta dentro da regra em que parou 500 ms; o mapa impede repetir, salvo uma única
  nova tentativa depois de falha da operação (PS-17), e quem abusa chama
  a API direto, sem passar pela tela, então o abuso possível não muda: cresce só o volume legítimo.
  O que sobra é o [RR-20](#6-riscos-residuais-aceitos).
- **Privacidade: a consulta fica fora do aviso do RS-31.** A consulta não guarda nada; ao serviço
  externo vai, do servidor, só o prefixo de um hash que centenas de senhas compartilham, sem o IP
  da pessoa; a senha vai ao mesmo servidor que a recebe no envio. Nenhum dado novo é coletado nem
  compartilhado, e o aviso de privacidade não menciona a consulta (decisão do usuário, PS-18).
  Com a consulta na pausa, as senhas que a pessoa digita antes da final, dentro da regra, também
  vão à API, e os prefixos delas ao serviço; juntos, eles enfraquecem o k-anonimato daquela
  senha, sem ligá-la a ninguém ([RR-21](#6-riscos-residuais-aceitos), aceito pelo usuário). A
  nova tentativa depois de falha (PS-17) leva o mesmo prefixo da primeira e não enfraquece mais
  o k-anonimato. A comparação com a senha anterior, na redefinição, é sempre do backend, porque
  só ele tem o hash.

**Protege:** RF-01 (CA-19), RF-03, RF-05, RF-29, RNF-05.

**Verificação** (os testes da troca e da redefinição entram na fatia 6, e os do cadastro de
organização, na fatia 2):

  - Service (`VazamentoSenhaServiceTest`) — "RS-47: a consulta leva só os 5 primeiros caracteres
    do SHA-1, com preenchimento": com o serviço simulado, o pedido traz no caminho só o prefixo,
    calculado no próprio teste, e o cabeçalho `Add-Padding: true`; nem a senha nem o hash inteiro
    aparecem no caminho, nos cabeçalhos nem em corpo.
  - Service — "RS-47, RF-01 / CA-19: sufixo encontrado numa linha de contagem maior que 0 responde
    vazada", "RS-47, RF-01 / CA-19: sufixo ausente responde não vazada" e "RS-47: linha de contagem 0
    é preenchimento e não conta como vazada".
  - Service — "RS-47: sem resposta em 2 segundos, lança ConsultaDeVazamentoIndisponivelException em
    menos de 3 segundos", "RS-47: conexão recusada lança ConsultaDeVazamentoIndisponivelException",
    "RS-47: status diferente de 200 (503) lança ConsultaDeVazamentoIndisponivelException, mesmo com o
    sufixo no corpo" e "RS-47: alguma linha fora do formato lança
    ConsultaDeVazamentoIndisponivelException, mesmo com o sufixo no corpo", "RS-47: 200 com corpo vazio lança ConsultaDeVazamentoIndisponivelException", "RS-47: contagem de até 18 dígitos é válida; de 19 ou mais, a linha está fora do formato e lança ConsultaDeVazamentoIndisponivelException" (PS-19; substitui "RS-47: sem resposta em 2
    segundos, com erro ou com corpo fora do formato, responde não vazada"): com um servidor local
    que aceita a conexão e não responde, `ConsultaDeVazamentoIndisponivelException` é lançada em
    menos de 3 segundos; também com conexão recusada, com status 503 do serviço simulado e com uma
    linha fora do formato. Nos quatro casos, a exceção não tem mensagem nem causa anexada.
  - Service — "RS-33, RS-47: a falha da consulta não escreve no log a senha, o hash nem o prefixo",
    com a saída do log capturada, nos quatro casos acima: a saída não contém a senha, o hash, o
    prefixo nem o endereço consultado, e a linha da falha traz só a frase fixa e o status HTTP ou
    o nome simples da exceção.
  - Controller (`AuthControllerTest`) — "RS-47, RF-01 / CA-19: a consulta responde 200 só com o campo vazada":
    com o serviço simulado respondendo, o corpo é exatamente `{"vazada":true}` para a senha que
    ele traz e `{"vazada":false}` para a que ele não traz, sem outro campo.
  - Controller — "RS-02, RS-47: a consulta recusa senha fora da política com 400 e não chama o
    serviço": `abcdefg1` e 73 caracteres válidos respondem 400 com `campos.senha` e a mensagem do
    RS-02, e o serviço simulado não recebe pedido.
  - Controller — "RS-47: serviço fora do ar responde 503 com o detalhe fixo, sem dados" (com o serviço simulado em 500 e em 429, o status externo não aparece no corpo) (PS-19;
    substitui "RS-47: com o serviço de senhas vazadas fora do ar, a consulta responde 200 com
    vazada falso", que antes substituíra "RS-47: o cadastro responde 201 com o serviço de senhas
    vazadas fora do ar", porque o cadastro não chama o serviço): com o serviço simulado fora do ar,
    a resposta é 503, em `application/problem+json`, com a mensagem "A consulta de senha vazada
    está indisponível agora.", e o corpo não tem o campo `vazada` nem contém a senha, o prefixo,
    o endereço do serviço, o status dele, `trace`, `exception`, `java.` nem `org.`.
  - Controller — a consulta entra nos testes do RS-08 (sem token CSRF, 403), do RS-09 (pública) e do
    RS-33 (nada no log).
  - Página (`CadastroCidadaoPage.test.jsx`), com o relógio simulado do Vitest e o `apiClient`
    simulado; os testes comprovam o hook `useConsultaDeVazamento` pela tela, e substituem "RS-47:
    sair do campo Senha com a senha dentro da regra consulta a API; fora da regra, não consulta" e
    "RS-47: mudar a senha tira o aviso, e a resposta de uma senha anterior é descartada":
    - (a) "RS-47: 500 ms depois de parar de digitar, a senha dentro da regra é consultada; fora da
      regra, não": com `Tsugira#2026a`, nenhuma chamada aos 499 ms e uma aos 500 ms, com só a
      senha no corpo; com `abcdefg1` e com 73 caracteres, nenhuma chamada nem depois de 500 ms nem
      ao sair do campo.
    - (b) "RS-47: enquanto a pessoa digita sem pausa, nada é consultado": `Tsugira#2026abc`
      digitada tecla a tecla com 300 ms entre elas, passando por senhas já dentro da regra, não
      gera chamada; 500 ms depois da última tecla, uma chamada, só com a senha final.
    - (c) "RS-47: sair do campo consulta a senha ainda não consultada, sem esperar a pausa": sair
      do campo 200 ms depois da última tecla gera uma chamada na hora, e o fim da contagem não gera
      outra.
    - (d) "RS-47: a mesma senha não é consultada duas vezes enquanto a tela está aberta": depois da
      consulta de A na pausa, sair do campo não chama; com a consulta de A ainda sem resposta, sair
      do campo também não; trocar para B chama B; voltar para A, com pausa e saída do campo, não
      chama, e o aviso de A, se vazada, volta do mapa.
    - (e) "RS-47: depois de falha, a mesma senha é consultada de novo uma única vez" (PS-17;
      substitui "RS-47: depois de falha, a mesma senha não é consultada de novo"): com a primeira
      consulta de A, feita na pausa, respondida com 503 (PS-19), nenhum aviso aparece; sair do
      campo gera a segunda consulta de A, na hora; com a segunda também respondida com 503, nem
      nova pausa com A (apagar e redigitar o último caractere em menos de 500 ms e parar) nem nova
      saída do campo geram a terceira, e B chama. O mesmo com a segunda tentativa vinda da pausa,
      em vez da saída do campo, e com a primeira falhando por erro de rede em vez do 503. Com a
      primeira respondida com 503 e a segunda respondendo "vazada", o balão de A aparece, e nova
      pausa ou saída do campo com A não chamam.
    - (f) "RS-47: mudar a senha tira o aviso, e a resposta de uma senha anterior não muda a tela":
      com o aviso de A na tela, digitar tira o aviso; a resposta "vazada" de A, chegando depois de
      a senha virar B, não mostra aviso para B; desmontar a tela com uma consulta pendente e
      resolvê-la depois não gera erro nem atualização.
    - (g) "RS-47: com o aviso de senha vazada, o cadastro continua com a mesma senha" (RF-01 /
      CA-19): o aviso aparece com o texto exato, num balão ligado ao campo por `aria-describedby`
      e dentro de região `aria-live="polite"`, o motivo do medidor não aparece, e o envio com a
      mesma senha chama o cadastro como chamaria sem aviso.
    - (h) "RS-47: sem resposta ou com erro da consulta, nenhum aviso aparece e o cadastro segue":
      com o 503 de serviço fora do ar (PS-19), com 500 e com erro de rede, nenhum aviso nem
      mensagem de erro aparece junto ao campo, e o envio chama o cadastro normalmente.
    - (i) "RS-47: as senhas consultadas ficam só na memória da tela": depois de consultar duas
      senhas, `localStorage` e `sessionStorage` continuam vazios (com `Storage.prototype.setItem`
      espionado e não chamado), o endereço da página não contém nenhuma das duas e nenhum método
      de `console` é chamado; desmontar e montar a tela de novo e digitar uma das senhas gera nova
      consulta, o que prova que o mapa não sobrevive à tela.
  - Página — os testes (a), (c), (g) e (h) repetidos no cadastro de organização (fatia 2) e na nova
    senha da troca e de "Criar nova senha" (fatia 6); os demais comprovam o hook, que é o mesmo nas
    quatro telas.
  - Página — "RS-47: nova senha igual à atual mostra o aviso, e a troca continua" (RF-05).
  - Controller — "RS-47: na redefinição, nova senha igual à anterior é gravada, o link é gasto e a
    resposta traz o aviso" (RF-29); "RS-47: na redefinição, senha diferente da anterior não traz o
    aviso".
  - Service — "RS-47: na redefinição, a comparação com a senha anterior só acontece junto da
    gravação": nenhum caminho compara a senha com o hash gravado sem gravar a senha e gastar o link.
  - Página — "RS-47: depois da redefinição com senha igual à anterior, o login mostra o aviso"
    (RF-29 / CA-12), com o aviso vindo do estado da navegação; aberta com o aviso no endereço, a
    página de login não o mostra.
  - Revisão — nenhum log com a senha, o hash, o prefixo ou a resposta; o cliente HTTP do Spring
    sem `DEBUG`; nenhuma biblioteca nova; nenhum teste chama o serviço real; o frontend não tem o
    endereço do serviço nem calcula hash; o mapa do `useConsultaDeVazamento` é criado dentro do
    hook, a cada montagem, nunca em variável de módulo, contexto nem armazenamento do navegador, e
    as quatro telas usam esse hook, sem cópia da lógica.

#### RS-03

**Erro de login genérico.** E-mail que não existe, senha errada e conta desativada recebem a mesma
resposta: 401, com o mesmo corpo e a mensagem "E-mail ou senha incorretos. Confira os dados e
tente de novo." A resposta não diz se o e-mail tem conta nem se a conta foi desativada.

A mensagem trocou "E-mail ou senha inválidos." no planejamento das lacunas (RF-04 / CA-2,
construída no PR 4), para dizer à pessoa o que fazer. A regra não muda: o texto novo é um só para
os três casos, fala de "e-mail ou senha" sem apontar qual dos dois está errado e não sugere criar
conta nem recuperar senha conforme o caso. Uma mensagem que mudasse com o motivo da recusa
descumpriria este requisito.

- O login não valida o formato do e-mail nem aplica o tamanho mínimo e a composição da senha:
  e-mail vazio, malformado ou com acento, senha com mais de 72 bytes e senha com caractere fora do
  conjunto do RS-02 recebem o mesmo 401, nunca 400 nem 500 (RS-16). As duas últimas nunca chegam
  ao BCrypt e contam como falha no RS-04, como manda o
  [ADR-022](decisoes/ADR-022-senha-acima-de-72-bytes.md): a conta antiga com senha acentuada ou
  com espaço não entra mais, nem com a senha certa (ADR-013). A senha antiga fora da composição
  (sem maiúscula, sem minúscula ou sem símbolo) continua entrando. Na tela, o aviso de caractere aparece antes e a API não é chamada (RS-02).
- A conferência é feita pelo provedor de autenticação padrão do Spring Security; não se escreve
  comparação de senha própria. Quando o e-mail não existe, o provedor gasta o tempo de uma
  conferência de senha com o custo atual, e o tempo de resposta não denuncia a diferença, salvo
  para conta antiga com hash de custo menor (RR-19).
- Para conta desativada, o provedor recusa antes de conferir a senha: a mensagem e o status são os
  mesmos, mas a resposta sai mais rápida. Essa diferença de tempo é um risco aceito (RR-13).
- A tela de login não tem resumo de erros no topo ([RS-17](#rs-17)): a recusa é a mensagem única
  acima, e o erro de campo vazio fica junto do campo. (Alterado na Fase 6, item 5 de
  [`docs/cenarios/fase-6.md`](cenarios/fase-6.md).)

**Protege:** RF-04 (CA-2, CA-3, CA-4), RF-25 (CA-2).

**Verificação:**

  - Controller — "RS-03: login responde igual para e-mail inexistente, senha errada e conta
    desativada": os três casos têm status 401 e corpos iguais.
  - Controller — "RS-03: senha acima de 72 bytes no login responde 401", com o mesmo corpo. O caso
    usa uma conta cuja senha tem exatamente 72 bytes e tenta essa senha com um caractere a mais: o
    BCrypt do Spring compara só os 72 primeiros bytes, então a recusa vem antes da conferência
    ([ADR-022](decisoes/ADR-022-senha-acima-de-72-bytes.md)).
  - Controller (`AuthControllerTest`) — "RS-02, RS-03: no login, senha com caractere fora do
    conjunto responde o 401 genérico, mesmo sendo a senha certa": a conta é gravada no teste com o
    hash de `Ação2026#`, e o login com essa senha responde 401 com o corpo dos outros casos.
  - Controller (`AuthControllerTest`) — "RS-02, RS-03: no login, senha antiga sem símbolo continua
    entrando": a conta gravada no teste com o hash de `abcdefg1` (sem maiúscula e sem símbolo)
    entra com 200.
  - Service (`AuthServiceTest`) — "RS-03, RS-04: senha com caractere fora do conjunto conta como
    falha e não chega ao AuthenticationManager".
  - Página (Fase 6) — o teste do RS-17 que leva "RS-03" no nome.
  - Revisão — o login usa o provedor padrão. O tempo de resposta não é testado.

#### RS-04

**Limite de tentativas de senha.** A razão e as alternativas estão no
[ADR-010](decisoes/ADR-010-limite-de-tentativas-de-login.md).

- O contador é por e-mail normalizado (RS-16), exista a conta ou não.
- A janela começa na primeira falha e dura 15 minutos. A quinta falha dentro dela bloqueia aquele
  e-mail por 15 minutos, contados dessa quinta falha. Janela vencida sem bloqueio zera a contagem.
- Durante o bloqueio, toda tentativa recebe 429 com "Muitas tentativas. Aguarde 15 minutos e tente
  de novo.", inclusive com a senha certa, e a senha nem é conferida.
- Login com sucesso zera a contagem. A redefinição de senha concluída (RS-39) também: quem errou
  cinco vezes e criou uma senha nova pelo link entra sem esperar o bloqueio vencer.
- A conferência de "senha atual" (trocar senha, RF-05; excluir conta, RF-27) conta falhas no mesmo
  contador, pelo e-mail da conta. Bloqueada, responde 429.
- O estado fica na memória do backend, com teto de 10 000 e-mails: entradas vencidas são
  descartadas e, atingido o teto, sai a mais antiga não bloqueada; um bloqueio ativo só sai se
  todas as entradas estiverem bloqueadas.
- A tentativa é reservada antes de a senha ser conferida, numa operação atômica: com falhas mais
  tentativas em andamento chegando a 5, a próxima recebe 429. Requisições em paralelo não passam
  de cinco conferências ([ADR-027](decisoes/ADR-027-tentativa-reservada-antes-da-conferencia.md)).
- E-mail com mais de 254 caracteres não pode ser de conta nenhuma: recebe o 401 do RS-03 sem
  consulta ao banco e sem entrar no contador.
- O tempo vem do relógio injetado, para o teste poder fixá-lo.
- **O bloqueio deixa sinal no log, sem dado** (publicação de teste; item 17 de
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md), 2026-12-05). A falha que
  inicia um bloqueio escreve uma linha de texto fixo, no nível de aviso: sem o e-mail, sem id,
  sem IP e sem nenhum valor do pedido (RS-33). É uma linha por bloqueio iniciado, não por
  tentativa: os 429 recebidos durante o bloqueio não escrevem nada, para a insistência não
  encher o log. Vale também para o bloqueio iniciado pela conferência de "senha atual". A linha
  não leva o id da conta de propósito: o contador é por e-mail, exista a conta ou não, e
  procurar a conta só para o log abriria uma consulta ao banco antes da senha. Serve para quem
  opera ver que alguém está travando contas; não impede o bloqueio (RR-7, RR-30).

**Protege:** RF-04, RF-05, RF-27, RNF-05.

**Verificação:**

  - Service — "RS-04: bloqueia na quinta falha e libera depois de 15 minutos" (relógio fixo).
  - Service — "RS-04: login com sucesso zera a contagem"; "RS-04: bloqueia também e-mail sem
    conta"; "RS-04: variação de maiúsculas conta no mesmo e-mail"; "RS-04: descarta entradas
    vencidas"; "RS-04: atingido o teto, descarta a entrada mais antiga"; "RS-04: no teto, um bloqueio ativo não é expulso por e-mails novos"; "RS-04: requisições em paralelo não passam de 5 conferências de senha"; "RS-04: exceção inesperada na conferência libera a reserva e não conta falha"; "RS-04: conferência certa libera a reserva e não zera a contagem"; "RS-04: e-mail acima de
    254 caracteres não entra no contador".
  - Controller — "RS-04: sexta tentativa responde 429 mesmo com a senha certa".
  - Controller — "RS-04: cinco senhas atuais erradas bloqueiam a troca de senha e a exclusão da
    conta".
  - Página — "RS-04: a tela de login mostra a mensagem de bloqueio".
  - Service (publicação de teste), com a saída do log capturada — "RS-04, RS-33: o bloqueio
    escreve uma linha fixa no log, sem o e-mail": depois da quinta falha, a saída tem a frase
    fixa uma vez e não contém o e-mail usado; a sexta e a sétima tentativas, que recebem 429,
    não acrescentam linha; vencido o bloqueio, um novo bloqueio do mesmo e-mail escreve a
    segunda linha (relógio fixo).

#### RS-05

**Token curto, assinado e sem dados pessoais.** A razão está no
[ADR-008](decisoes/ADR-008-autenticacao-jwt.md).

- O token é um JWT assinado com HS256, emitido e validado pelo suporte a JWT do próprio Spring
  Security. A chave vem do ambiente e tem 32 bytes ou mais (RS-27).
- Vale 30 minutos a partir do login. Não há renovação nem "lembrar de mim": vencido, a pessoa
  entra de novo. Fora do login, só a troca de senha de "Meus dados" emite token, depois de
  conferir a senha atual (RS-40).
- Leva só `sub` (o id do usuário), `iat` e `exp`. Nada de nome, e-mail, data de nascimento ou
  perfil: o conteúdo de um JWT é legível por quem o tiver.
- Recebem 401: token com assinatura inválida, assinado com outra chave, com algoritmo diferente de
  HS256 (inclusive `none`), malformado ou vencido.

**Protege:** RF-04, RF-06, RNF-05.

**Verificação:**

  - Service — "RS-05: o token leva só sub, iat e exp e vale 30 minutos" (relógio fixo).
  - Controller — "RS-05: responde 401 para token adulterado, assinado com outra chave, com alg
    none, malformado ou vencido", com um caso para cada. O vencido deve estar vencido há mais de
    60 segundos, que é a tolerância de relógio padrão do validador.

#### RS-06

**Usuário conferido no banco a cada requisição.** Em toda requisição autenticada, o usuário
indicado no token é lido do banco. Se não existe mais ou está inativo, a resposta é 401. O perfil
usado na autorização é o que está no banco, não um valor guardado no token. Assim, desativar
(RF-25) e excluir (RF-27) valem na requisição seguinte, e não só no próximo login.

Na mesma leitura, o token emitido antes da última troca ou redefinição de senha da conta também
recebe 401 ([RS-40](#rs-40)).

**Protege:** RF-06, RF-25 (CA-2), RF-27 (CA-2), RF-29.

**Verificação:**

  - Controller — "RS-06: token válido de usuário desativado responde 401".
  - Controller — "RS-06: token válido de usuário excluído responde 401".
  - O corte pela troca e pela redefinição de senha é conferido pelos testes do RS-40.

#### RS-07

**O token só existe em cookie `HttpOnly`.** A razão e os riscos de XSS e de CSRF de cada opção
estão no [ADR-009](decisoes/ADR-009-token-em-cookie-httponly.md), aceito pelo usuário (PA-1).

- O login devolve o token apenas em um cookie com `HttpOnly`, `Secure`, `SameSite=Strict`,
  `Path=/api` e `Max-Age` igual à duração do token. O corpo da resposta não traz o token.
- O cookie é sempre `Secure`: não existe chave para desligar. Chrome e Firefox aceitam cookie
  `Secure` em `http://localhost`, e é assim que a execução local funciona.
- O backend só aceita o token vindo desse cookie: token em cabeçalho `Authorization` ou em URL não
  autentica.
- "Sair", a exclusão da conta, a redefinição de senha por e-mail e toda resposta 401 causada por
  sessão inválida devolvem a instrução de apagar o cookie (`Max-Age=0`).
- A troca de senha de "Meus dados" devolve um cookie novo, com os mesmos atributos do cookie do
  login (RS-40).
- O frontend nunca guarda nem lê o token: o código do Tsugira não usa `localStorage` nem
  `sessionStorage`, e só o `apiClient` fala com a API, enviando o cookie (`credentials`). Ao
  recarregar a página, a sessão é recuperada consultando os próprios dados (RF-05 / CA-1).
- Única exceção, da biblioteca: o `<ScrollRestoration />` do React Router, no `Layout` (cada tela
  abre no topo), grava no `pagehide` a chave `sessionStorage["react-router-scroll-positions"]`,
  só com `{chave aleatória da navegação: posição de rolagem em pixels}`. Nenhum token, rascunho,
  endereço nem dado pessoal vai para lá. Fora essa chave, nada do Tsugira
  vai a `localStorage` ou `sessionStorage`: sessão, rascunho e dado pessoal continuam proibidos.
- O rascunho guardado quando a sessão vence (RF-06 / CA-8; `SessaoProvider.guardarRascunho` e
  `retomarRascunho`) fica só em memória: nunca em `localStorage`, `sessionStorage`, cookie nem
  no estado do histórico. Não guarda nenhum campo de senha, fica preso ao id da conta e é
  descartado ao `sair()`, ao `esquecer()` e quando entra outra conta. O descarte por outra conta
  acontece **no próprio `entrar`**: se o id da conta que entra é diferente do dono do rascunho, o
  rascunho é apagado e `temRascunho` volta a falso ali mesmo, sem esperar a página de destino
  montar. Assim o rascunho some também quando a outra conta não tem perfil para a tela de destino
  e recebe o 403 do `ProtectedRoute`, e nenhuma página o entrega a quem não é o dono.

**Protege:** RF-04 (CA-1, CA-5), RF-06 (CA-8), RNF-05.

**Verificação:**

  - Controller — "RS-07: login devolve o token só em cookie HttpOnly, Secure e SameSite=Strict":
    confere os atributos do `Set-Cookie` e que o corpo não contém o token.
  - Controller — "RS-07: sair apaga o cookie"; "RS-07: 401 de sessão inválida apaga o cookie";
    "RS-07: token no cabeçalho Authorization não autentica".
  - Cliente HTTP — "RS-07: o apiClient envia as credenciais e não grava nada no armazenamento do
    navegador".
  - Página/Componente — "RS-07, RF-06 / CA-8: o rascunho fica só em memória: nada vai para localStorage, sessionStorage nem cookie": confere que
    nada vai ao armazenamento do navegador nem ao estado do histórico, que nenhum campo de senha
    é guardado e que o rascunho some ao `sair()` e ao `esquecer()`.
  - Componente — "RS-07, RF-06 / CA-8: entrar com outra conta descarta o rascunho no próprio entrar": com um
    rascunho da conta A, `entrar` com a conta B zera `temRascunho` logo depois do login, antes de
    qualquer página montar, e `retomarRascunho` passa a não devolver nada (o que cobre também a
    conta B sem perfil para a tela de destino, cuja página nunca monta). Entrar de novo com a conta A mantém o rascunho.
  - Lint — regras do núcleo do ESLint (`no-restricted-globals`, `no-restricted-properties`)
    proíbem `localStorage` e `sessionStorage`.

#### RS-08

**Proteção CSRF ligada.**

- A proteção CSRF do Spring Security fica ligada, no arranjo para aplicação de página única: o
  token CSRF vai em um cookie `XSRF-TOKEN`, legível pelo JavaScript, e volta no cabeçalho
  `X-XSRF-TOKEN`. Ela nunca é desabilitada, e nenhuma rota é dispensada.
- O token do arranjo de página única é carregado só quando alguém o lê. Por isso um filtro
  (`CsrfCookieFilter`, logo depois do filtro CSRF) o lê em toda requisição, e a primeira resposta,
  seja 200 ou 401, já traz o cookie. O token não é trocado no login nem ao sair
  ([ADR-021](decisoes/ADR-021-filtro-do-cookie-csrf.md)).
- Vale para todo `POST`, `PUT` e `DELETE`, inclusive cadastro, login, sair, as duas operações de
  redefinição de senha (RS-36, RS-39) e a consulta de senha vazada (RS-47), que não altera dados.
  Sem o cabeçalho, ou com valor errado, a resposta é 403 e nada muda. A remoção de categoria é um
  `POST` (`POST /api/categorias/{id}/remocao`, desde a fatia 3, porque leva o motivo no corpo;
  RS-49) e segue a mesma regra: o caso dela está no teste do RS-49. A remoção de oportunidade
  também é um `POST` (`POST /api/oportunidades/{id}/remocao`, desde a fatia 4; RS-50), com a
  mesma regra: o caso dela está no teste do RS-50.
- Nenhuma operação que altera dados atende a `GET`. Por isso o link de redefinição não é gasto
  quando alguém, ou o verificador de links do provedor de e-mail, só abre o endereço (RS-37).

**Protege:** RF-04, RF-06, RF-29, RNF-05.

**Verificação:**

  - Controller — "RS-08: POST, PUT e DELETE sem token CSRF respondem 403 e nada muda", com um caso
    por método, um para o login, um para cada operação de redefinição de senha (nenhum e-mail é
    enviado e a senha não muda) e um para a consulta de senha vazada (o serviço externo não recebe
    pedido).
  - Controller — "RS-08: a primeira resposta, 200 ou 401, traz o cookie XSRF-TOKEN".
  - Cliente HTTP — "RS-08: o apiClient envia X-XSRF-TOKEN em POST, PUT e DELETE".
  - Revisão — nenhum `csrf` desabilitado ou com rota ignorada; nenhum `GET` altera dados.

### Autorização

#### RS-09

**Tudo exige login, salvo a lista de operações públicas.** A lista é fechada: cadastro de cidadão,
cadastro de organização, entrar, sair, pedir a redefinição de senha, redefinir a senha com o token
do link (as duas de RF-29, acrescentadas no planejamento das lacunas; RS-36 a RS-42), consultar se
uma senha está vazada (`POST /api/auth/senha/vazamento`, RF-01 / CA-19, acrescentada no teste do
PR de senhas; RS-47), listar
categorias, buscar oportunidades, ver o
detalhe de uma oportunidade e ver os indicadores. São **11 pares** (verbo, caminho) no perfil
padrão, que é o da publicação (eram 12 até a busca ampliada, com as sugestões de cidade, abaixo).
**Só no perfil `dev`** entram mais quatro (15 pares): ler o contrato
OpenAPI (`GET /v3/api-docs`) e os três pares da interface do Swagger, `GET /swagger-ui.html`,
`GET /swagger-ui/**` e `GET /v3/api-docs/swagger-config`. Fora do perfil `dev`, o contrato e a
interface ficam desligados e essas rotas respondem 401, como toda rota fora da lista
([ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md)). Qualquer outra rota, inclusive uma
que não exista, responde 401 a quem não tem sessão, no formato de erro do RS-23. Operação pública
nova exige alterar este requisito antes.

**Contrato OpenAPI e Swagger (revisto em 2026-12-05).** Até aqui `GET /v3/api-docs` era público em
qualquer ambiente e a lista tinha 13 pares; a decisão do usuário, depois da primeira subida no
Northflank, tirou o contrato da publicação. O `application.properties` traz
`springdoc.api-docs.enabled=false` e `springdoc.swagger-ui.enabled=false`, e só o
`application-dev.properties` liga os dois. A configuração de segurança só acrescenta
`GET /v3/api-docs` à lista com `springdoc.api-docs.enabled=true`, e os três pares da interface com
`springdoc.swagger-ui.enabled=true`; **propriedade ausente vale como desligada**, para a falta de
uma linha no arquivo não abrir rota (PT-15). O contrato não tem dados de ninguém: o que sai da
publicação é o mapa de rotas, parâmetros e erros para quem sonda o site. As rotas continuam
descritas em [`05-arquitetura.md`](05-arquitetura.md#endpoints), e a proteção de cada uma não
depende de escondê-las (RS-10, RS-11; RR-12). O perfil `dev` nunca vale na publicação (RS-42,
RS-53).

**Sugestões de cidade: retiradas em 2026-12-05** (busca ampliada; item 21 de
[`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)). De 2026-12-02 até aqui,
`GET /api/oportunidades/cidades` (RF-15 / CA-8) era par público e devolvia até 10 nomes de cidade
para o filtro Cidade da busca. Com a cidade procurada pelo `texto` (RS-18), o campo Cidade saiu
da tela, e uma operação pública sem tela não fica: saem a operação, o parâmetro `termo`, a
consulta, os testes e o diagrama, e o par sai da configuração de segurança. A lista passa de 12
para **11 pares** (os cenários dizem "de 13 para 12", número que não desconta o contrato
OpenAPI, fora da lista desde o mesmo dia; BA-1). Não entra regra nova para o caminho antigo: `GET /api/oportunidades/cidades`
passa a cair no par do detalhe, `GET /api/oportunidades/{id}`, com um id que não é número, e
responde 400 como qualquer id inválido (RS-16), sem lista nenhuma (BA-3).

**Consulta de senha vazada.** O par é só `POST`, com o caminho exato; é `POST` porque a senha vai
no corpo, nunca na URL (RS-33), e não altera dado nenhum. Recebe só a senha, validada pelo RS-02
antes de qualquer consulta, e responde só se ela está vazada; não lê nem grava o banco e não
revela nada das contas do Tsugira. As regras estão no [RS-47](#rs-47). Não tem limite de uso
próprio (RR-20).

**Protege:** RF-01 (CA-19), RF-05 (CA-6), RF-06 (CA-1), RF-15, RF-19 (CA-6), RF-27 (CA-7),
RF-29, RNF-05.

**Verificação:**

  - Controller — "RS-09: responde 401 sem sessão", um caso para cada operação protegida.
  - Controller — "RS-09: rota desconhecida sob /api responde 401 sem sessão".
  - Controller — "RS-09: pedir e concluir a redefinição de senha não exigem sessão": sem cookie de
    sessão, nenhuma das duas responde 401; outro verbo no mesmo caminho responde 401.
  - Controller — "RS-09: a consulta de senha vazada não exige sessão": sem cookie de sessão, com o
    token CSRF e o serviço externo simulado, `POST /api/auth/senha/vazamento` responde 200; `GET`
    no mesmo caminho responde 401.
  - (Retirados na busca ampliada, com a operação: "RS-09: as sugestões de cidade não exigem
    sessão", "RS-09: as sugestões de cidade são uma lista de até 10 nomes", "RS-09: termo das
    sugestões fora de 2 a 80 caracteres responde 400", "RS-09: as sugestões só trazem cidade de
    oportunidade disponível e aberta" e "RS-09: o termo das sugestões é tratado como texto".)
  - Controller (busca ampliada) — "RS-09: as sugestões de cidade deixaram de existir": sem
    sessão, `GET /api/oportunidades/cidades?termo=re`, com "Recife" disponível e aberta, responde
    400 no formato de erro do RS-23, como id inválido do detalhe; o corpo não é uma lista e não
    contém "Recife". `POST` no mesmo caminho, com o token CSRF, continua 401.
  - Controller — "RS-09, ADR-023: fora do perfil dev, GET /v3/api-docs responde 401": sem sessão,
    no perfil padrão, a resposta é 401 no formato de erro do RS-23.
  - Controller — "RS-09: as demais rotas do springdoc respondem 401 no perfil padrão (ADR-023)",
    com `/v3/api-docs.yaml`, `/v3/api-docs/swagger-config` e `/swagger-ui/index.html`.
  - Controller — "ADR-023: no perfil dev, GET /v3/api-docs responde 200": sem sessão, com o
    contrato em JSON.
  - Controller — "RS-09: no perfil dev, a interface do Swagger é pública e envia o token CSRF":
    `/swagger-ui/index.html` e `/v3/api-docs/swagger-config` respondem 200, a configuração tem o
    CSRF ligado, e `/v3/api-docs.yaml` continua 401.
  - Configuração — "RS-09, ADR-023: o application.properties de produção desliga o contrato
    OpenAPI, o Swagger e o open-in-view": o teste lê
    `backend/src/main/resources/application.properties` como texto, porque os outros testes rodam
    com o arquivo de teste; "RS-09, ADR-023: o application.properties dos testes repete o
    contrato, o Swagger e o open-in-view desligados"; e "ADR-023: o application-dev.properties
    liga o contrato OpenAPI e o Swagger".
  - Roteiro (publicação de teste) — no endereço da API, `curl -I` em `/v3/api-docs` e em
    `/swagger-ui/index.html` responde 401.
  - Revisão — cada liberação de acesso na configuração de segurança corresponde a um item da
    lista; as duas propriedades do springdoc que ela lê valem `false` na falta da linha. Desde a
    busca ampliada: são 11 pares fixos, e `/api/oportunidades/cidades` não aparece na
    configuração, em controller nem em repositório.

#### RS-10

**Perfil conferido em cada operação.** Cada operação protegida só é executada pelo perfil que a
tabela de [RF-06](02-requisitos.md#rf-06) permite. Outro perfil recebe 403 e nada muda. A regra
vive no backend, em um único lugar da configuração de segurança. Esconder menu ou rota no
frontend (RF-06 / CA-6) é conforto para a pessoa, não controle de acesso.

A página "Ajuda" por perfil (RF-32; itens 10 a 12 de
[`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decisão do usuário em 2026-12-06) é o
mesmo caso: escolher os itens pelo perfil é filtro de tela, conforto e não controle. Os textos de
todos os perfis estão no pacote público, que qualquer visitante baixa: nenhum deles descreve
procedimento interno da equipe nem ensina a contornar uma regra (o item da trava de local e data
usa a redação do [RS-48](#rs-48), sem citar a recusa dos aceitos), e os links levam a telas que a
API protege como sempre. O desvio das telas de acesso com sessão ativa ([RS-43](#rs-43)) também
é conforto: a API não passa a recusar login, cadastro nem pedido de link de quem tem sessão
(RR-36).

"Procedimento interno" inclui o e-mail do `ADMIN`. (Alterado na Fase 6, item 4 de
[`docs/cenarios/fase-6.md`](cenarios/fase-6.md); decisão do usuário em 2026-12-06.) A "Ajuda" e
as dicas de "Meus dados" não dizem como ele é definido nem como se troca: a dica do `ADMIN` diz
só "O e-mail do administrador é definido na instalação e não pode ser trocado aqui.", sem link e
sem nome de variável, de arquivo nem de serviço de hospedagem. E nenhum texto promete que a
equipe troca e-mail ou data de nascimento ([RS-32](#rs-32)).

A regra não tem exceção. A exclusão da própria conta (`POST /api/usuarios/eu/exclusao`) só é
permitida a `CIDADAO` e `ORGANIZACAO`: o `ADMIN` que a tenta recebe 403 por esta mesma regra de
perfil, antes de a requisição chegar ao service (RF-27 / CA-7).

A consulta "já denunciou" (`GET /api/denuncias/minha`, RF-31 / CA-2) é da linha "Denunciar
oportunidade e consultar se já denunciou" da tabela de RF-06: só `CIDADAO`; `ORGANIZACAO` e `ADMIN`
recebem 403 e, sem sessão, a resposta é 401 (RS-09).

A leitura do histórico de decisões de uma organização (`GET /api/organizacoes/{id}/decisoes`,
RF-08; acrescentada na fatia 2 pela decisão do usuário em 2026-12-03) é só do `ADMIN`:
`CIDADAO` e `ORGANIZACAO` recebem 403, inclusive a organização dona do histórico, e, sem sessão, a
resposta é 401 (RS-09). A regra de perfil desse caminho entra na configuração de segurança junto
com a operação: um caminho novo sem regra própria ficaria aberto a qualquer conta com sessão. O
teste está no [RS-15](#rs-15).

A consulta de análise, que alimenta a janela de aprovação e é a única resposta com o e-mail do
responsável (RF-08; fatia 2, decisão do usuário em 2026-12-03; [RS-48](#rs-48)), também é só do
`ADMIN`: `CIDADAO` e `ORGANIZACAO` recebem 403, inclusive a organização consultada, e, sem sessão,
a resposta é 401. Vale o mesmo cuidado: a regra de perfil entra na configuração de segurança junto
com a operação. O teste está no RS-48.

A remoção de categoria mudou de rota na fatia 3 (decisão do usuário em 2026-12-03): passa a ser
`POST /api/categorias/{id}/remocao`, com o motivo no corpo ([RS-49](#rs-49)), e
`DELETE /api/categorias/{id}` deixa de existir. O caminho novo é só do `ADMIN`: `CIDADAO` e
`ORGANIZACAO` recebem 403 e, sem sessão, a resposta é 401 (RS-09). Vale o mesmo cuidado dos dois
caminhos acima, e aqui ele pesa mais: a regra de perfil que cobria `DELETE /api/categorias/{id}`
não cobre o caminho novo, e, sem regra própria, qualquer conta com sessão removeria categorias. A
operação entra na lista do teste parametrizado abaixo, e o teste da rota antiga está no RS-49.

A remoção de oportunidade mudou de rota na fatia 4 (decisão do usuário em 2026-12-03): passa a ser
`POST /api/oportunidades/{id}/remocao` ([RS-50](#rs-50)), e `DELETE /api/oportunidades/{id}`
deixa de existir. O caminho novo é de `ORGANIZACAO` e de `ADMIN`, os mesmos perfis que a tabela
de RF-06 já dava à remoção: `CIDADAO` recebe 403 e, sem sessão, a resposta é 401 (RS-09); entre
as organizações, só a dona remove (RS-11). Vale o mesmo cuidado dos caminhos acima: a regra de
perfil que cobria `DELETE /api/oportunidades/{id}` não cobre o caminho novo, e sai da
configuração junto com a operação antiga. A operação entra na lista do teste parametrizado
abaixo, e o teste da rota antiga está no RS-50.

**Protege:** RF-06 (CA-2, CA-3), RF-08 (CA-6), RF-09 (CA-9), RF-12 (CA-4), RF-18 (CA-2), RF-19
  (CA-6), RF-25 (CA-5), RF-27 (CA-7), RF-31 (CA-3, CA-12): só o `CIDADAO` denuncia, e só o `ADMIN`
  lista e decide denúncias.

**Verificação:**

  - Controller — "RS-10: responde 403 para perfil sem permissão", parametrizado: para cada
    operação protegida, um caso para cada perfil que a tabela de RF-06 marca como "não". O caso
    do `ADMIN` em `POST /api/usuarios/eu/exclusao` faz parte da lista, leva também "RF-27 / CA-7"
    no nome e confere que a conta continua existindo.
  - Controller (RF-31, desejável) — "RS-10: a consulta já denunciou é só do CIDADAO":
    `GET /api/denuncias/minha?oportunidadeId=` responde 403 para `ORGANIZACAO` e para `ADMIN`, e
    401 sem sessão; o `CIDADAO` recebe 200.
  - Revisão (acesso com sessão ativa e Ajuda por perfil) — nos textos da "Ajuda", de todos os
    perfis: nenhum procedimento interno da equipe, nenhum contorno de regra e nenhum dado de
    conta; a escolha dos itens por perfil e o desvio das telas de acesso não substituem a regra
    de perfil de nenhuma operação, e nenhuma regra do backend muda nesta etapa.
  - Página (Fase 6) — "RS-10, RS-32: a Ajuda e as dicas de Meus dados não dizem como o e-mail do
    ADMIN é definido": com a "Ajuda" aberta como visitante e em cada perfil, e "Meus dados"
    aberto como `ADMIN`, o texto da página não contém `ADMIN_EMAIL`, `ADMIN_SENHA`, `.env` nem
    "variável de ambiente"; a dica do e-mail do `ADMIN` é o texto fixo acima, sem link.

#### RS-11

**Dono do registro conferido no service.** Além do perfil, o service confere se o registro
pertence a quem está na sessão. O dono é sempre o usuário do RS-06, lido do banco; identificador
de dono vindo do cliente nunca é usado. Quem não é dono recebe 403 e nada muda.

| Caso | Regra | Critérios já escritos |
|---|---|---|
| a | A organização só lista, edita e remove as próprias oportunidades (o `ADMIN` só remove, RF-18). Desde a fatia 4, a lista própria traz também a oportunidade que o `ADMIN` removeu, com a data e o motivo (RS-50): só as da organização da sessão, nunca as de outra | RF-12 / CA-1, RF-13 / CA-2, RF-14 / CA-3 |
| b | A organização só lista as inscrições e só altera o status em oportunidades próprias | RF-23 / CA-2, RF-24 / CA-6 |
| c | O cidadão só lista, edita e cancela as próprias inscrições | RF-20 / CA-1, RF-21 / CA-5, RF-22 / CA-4 |
| d | A organização só vê e edita o próprio perfil: a operação não recebe id do cliente | RF-07 |
| e | Cada pessoa só vê, edita e exclui a própria conta: a operação não recebe id do cliente | RF-05, RF-27 |

**Protege:** RF-05, RF-06 (CA-4, CA-5), RF-07, RF-12 a RF-14, RF-20 a RF-24, RF-27.

**Verificação:**

  - Service — "RS-11: nega quando o registro é de outro dono", um teste para cada operação dos
    casos a, b e c, conferindo que nada é gravado.
  - Controller — "RS-11: responde 403 quando o registro é de outro dono", para as mesmas
    operações.
  - Repository — "RS-11: as listagens próprias só trazem registros do dono" (casos a, b e c).
  - Revisão — nos casos d e e, a rota não tem id de usuário nem de organização.

#### RS-12

**Campos de controle nunca vêm do cliente.** O servidor é quem define `perfil`, situação (ativo ou
inativo), `status` da organização, `editadoEm` e a versão dela (RS-48, RS-15), data e autor da
decisão e a cópia dos dados que ela guarda (RS-15), a ação, o autor, a data e os nomes copiados de
cada registro de categoria (RS-49), dono da oportunidade e, desde a fatia 4, `removida`,
`criadaEm` e `editadaEm` dela (RS-48) e, desde a busca ampliada (2026-12-05), a marca
`demonstracao` dela, que nem é gravada (RS-56), e o autor, o perfil, a data, a ação e o título
copiado de cada registro de remoção (RS-50), dono e
`status` inicial da inscrição, quem denunciou e a situação inicial da denúncia, quem decidiu a
denúncia e quando, identificadores e datas de criação. Nenhuma entidade é preenchida
direto do corpo da requisição. O cadastro público nunca cria `ADMIN`.

Os DTOs de entrada não têm esses campos, com uma única exceção
([ADR-015](decisoes/ADR-015-campo-perfil-recusado-no-cadastro.md)):

- **`perfil` no cadastro é recusado.** O campo `perfil` existe só nos DTOs de cadastro, anotado
  com `@Null`: existe para ser recusado, e o service nunca o lê. Qualquer valor responde 400 e
  nada é criado, em qualquer nível do corpo: no cadastro de cidadão e, no cadastro de
  organização, tanto no topo do corpo quanto dentro de `responsavel`.
- **Nos demais casos, o campo é ignorado.** Os outros DTOs não têm `perfil` nem nenhum outro
  campo de controle. Se o corpo trouxer um deles, o valor é ignorado e o do servidor prevalece.
  Não há regra global que recuse campo desconhecido.
- **`versao` na aprovação é comparada, nunca gravada.** O corpo da aprovação leva a `versao` que
  o `ADMIN` viu (RS-15). O servidor só a compara com a versão gravada: ela não define a versão
  nem nenhum outro campo. Na edição do perfil, `versao` e `editadoEm` no corpo são ignorados.

**Protege:** RF-01 (CA-4), RF-03 (CA-6), RF-05 (CA-5), RF-07 (CA-5), RF-09 (CA-10), RF-11 (CA-6),
  RF-13, RF-14, RF-18, RF-19, RF-31.

**Verificação:**

  - Controller — os testes de RF-01 / CA-4, RF-03 / CA-6, RF-05 / CA-5, RF-07 / CA-5 e RF-11 /
    CA-6 levam também "RS-12" no nome.
  - Controller — "RS-12: perfil no corpo do cadastro responde 400 e nada é criado", parametrizado
    em três casos: cadastro de cidadão (RF-01 / CA-4); cadastro de organização com `perfil` no
    topo do corpo; cadastro de organização com `perfil` dentro de `responsavel` (RF-03 / CA-6).
    Nos dois últimos, não são criados nem o usuário nem a organização.
  - Controller — "RS-12: perfil no corpo é ignorado fora do cadastro": a edição dos próprios dados
    com `perfil` no corpo responde 200 e o perfil do usuário continua o mesmo.
  - Controller — "RS-12: a inscrição pertence a quem está na sessão, mesmo com outro dono no
    corpo"; "RS-12: a inscrição nasce PENDENTE, mesmo com outro status no corpo".
  - Controller — "RS-12: o cadastro de organização nasce PENDENTE mesmo com status no corpo": a
    resposta é 201, a organização nasce `PENDENTE` e o usuário tem perfil `ORGANIZACAO`.
  - Controller — a edição do perfil com `editadoEm` e `versao` no corpo: o teste do RS-48 que
    leva "RS-12" no nome; a aprovação com autor, data, nome e link no corpo: o do RS-15.
  - Controller (fatia 3) — a renomeação de categoria com autor, data, ação e nome anterior no
    corpo: o teste do RS-49 que leva "RS-12" no nome.
  - Controller (fatia 4; item 27 dos cenários) — "RS-12: removida, id e organização no corpo da
    edição são ignorados": com `removida` verdadeiro, outro `id` e o id de outra organização
    como dona acrescentados ao corpo válido de `PUT /api/oportunidades/{id}`, a resposta é 200;
    a oportunidade continua disponível (o detalhe responde 200 e a busca a traz), com o mesmo id
    e a mesma organização dona, a outra organização não a recebe em "Minhas oportunidades", e
    nenhum registro de remoção é gravado (RS-50).
  - Controller (fatia 4) — `criadaEm` e `editadaEm` no corpo da oportunidade: o teste do RS-48
    que leva "RS-12" no nome; a remoção com autor, perfil, data, ação e título no corpo: o do
    RS-50.
  - Controller (busca ampliada) — `demonstracao` no corpo de criar e de editar oportunidade: o
    teste do RS-56 que leva "RS-12" no nome.
  - Controller (RF-31, desejável) — "RS-12: a denúncia pertence a quem está na sessão e nasce
    PENDENTE, mesmo com outro usuário e outra situação no corpo"; "RS-12: a decisão da denúncia
    grava o ADMIN da sessão e o relógio do servidor, mesmo com decisor e data no corpo".

### Verificação de organizações

#### RS-13

**Só organização aprovada publica e acessa inscrições.** A organização precisa estar `APROVADA`
para criar e editar oportunidade (RF-11, RF-13) e para listar as inscrições de uma oportunidade e
alterar o status delas (RF-23, RF-24). O status é lido do banco na hora da operação, nunca do
token. `PENDENTE` ou `REJEITADA` recebe 403. Continuam permitidos a ela ver e editar o próprio
perfil (RF-07) e listar e remover as próprias oportunidades (P-8).

A restrição sobre as inscrições existe para que uma organização rejeitada por golpe pare de ler
nome e e-mail de quem se inscreveu. O usuário a confirmou (PA-3, item 5), e RF-06, RF-23 e RF-24
passam a dizer o mesmo.

**Protege:** RF-08, RF-11 (CA-2), RF-13 (CA-6), RF-23, RF-24, RNF-04.

**Verificação:**

  - Service — "RS-13: nega criar e editar oportunidade quando a organização não está aprovada".
  - Service — "RS-13: nega listar inscrições e alterar status quando a organização não está
    aprovada".
  - Controller — "RS-13: responde 403 para organização pendente ou rejeitada" nas quatro
    operações.

#### RS-14

**Organização não aprovada não aparece em resposta pública.** Busca, detalhe, indicadores e
qualquer outra resposta pública só trazem oportunidade disponível:
de organização `APROVADA` e não removida. O filtro é feito na consulta ao banco, não na memória nem
no frontend. O detalhe de uma oportunidade indisponível responde 404, igual ao de uma que não
existe, e a inscrição nela também (RF-19 / CA-5), assim como a denúncia (RF-31, desejável). (Até
2026-12-05 a lista incluía as sugestões de cidade, retiradas na busca ampliada; RS-09.)

**Busca ampliada (2026-12-05; item 8 de
[`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)).** A consulta da busca foi reescrita
para comparar cada palavra com vários campos (RS-18), e é aí que o filtro se perde: um ramo `or`
novo, ou um parêntese no lugar errado, fica fora de "disponível e aberta". A regra não muda, mas
passa a ser provada para **cada jeito de o `texto` casar**: só pela cidade, só pelo nome da
categoria, só pelo público, só por um sinônimo do dicionário, só pelo nome da organização e com
duas palavras em campos diferentes. Em todos, oportunidade removida, encerrada ou de organização
`PENDENTE` ou `REJEITADA` não volta.

**Protege:** RF-08 (CA-5), RF-15 (CA-1), RF-16 (CA-5), RF-19 (CA-5), RF-26, RF-31.

**Verificação:**

  - Repository — "RS-14: a busca pública não traz oportunidade de organização pendente, rejeitada
    ou removida".
  - Repository — "RS-14: os indicadores não contam oportunidade indisponível".
  - Controller — "RS-14: detalhe e inscrição respondem 404 para oportunidade indisponível"; com o
    RF-31, a denúncia entra no mesmo teste.
  - (Retirado na busca ampliada, com a operação: o teste das sugestões de cidade, do RS-09, que
    levava "disponível e aberta" no nome.)
  - Controller (busca ampliada) — "RS-14, RS-18: a busca ampliada só traz oportunidade disponível
    e aberta, qualquer que seja o campo que casa", parametrizado pelo jeito de casar: só pela
    cidade; só pelo nome da categoria; só pelo público, pelo rótulo de tela; só por um sinônimo
    do dicionário; só pelo nome da organização; e com duas palavras que casam em campos
    diferentes. Em cada caso há cinco oportunidades que casam desse mesmo jeito (a de organização
    aprovada, aberta; a de organização pendente; a de rejeitada; a removida; e a encerrada), e a
    busca devolve só a primeira. É teste de Controller porque o rótulo e o sinônimo são
    resolvidos antes do repositório.
  - Repository (MySQL real) — o mesmo, direto na consulta, com as palavras e os códigos já
    resolvidos: o teste do RS-18 que leva "RS-14" no nome.

#### RS-15

**Só o `ADMIN` decide o status; toda decisão fica registrada.** Revisto na fatia 2 pela decisão
do usuário em 2026-12-03: a aprovação passa a guardar o que foi conferido, e o `ADMIN` passa a ler
o histórico, que antes não tinha tela nem endpoint
([AU-1 a AU-5](#registro-de-auditoria-da-aprovação-2026-12-03)). Revisto de novo no mesmo dia,
com as decisões dele sobre os cenários antecipados da fatia 2: cópia dos dados em cada decisão,
versão na aprovação, quarta conferência e histórico legível depois da exclusão da conta
([CN-1 a CN-9](#cenários-antecipados-da-fatia-2-2026-12-03)). O que o `ADMIN` vê antes de decidir
está no [RS-48](#rs-48). Revisto na fatia 6 (2026-12-04), com a decisão dele sobre o item 1 de
[`cenarios/fatia-6.md`](cenarios/fatia-6.md): cada decisão só vale no status certo. Revisto na
Fase 6 (2026-12-06), item 1 de [`cenarios/fase-6.md`](cenarios/fase-6.md): na lista, a rejeição
anterior fica à vista onde há decisão a tomar, e só no histórico onde não há.

- **Quem decide.** Só o `ADMIN` aprova e rejeita (RF-08). A única mudança de status fora dele é
  automática: a organização `REJEITADA` volta para `PENDENTE` quando o responsável corrige os
  dados (RF-07 / CA-3). Nenhum caminho que não passe pelo `ADMIN` leva a `APROVADA` nem acrescenta
  registro ao histórico.
- **Cada decisão só vale no status certo** (fatia 6; decisão do usuário em 2026-12-04). Antes, o
  `ADMIN` decidia a organização em qualquer status.

  | Status gravado | Aprovar | Rejeitar |
  |---|---|---|
  | `PENDENTE` | aceita | aceita |
  | `APROVADA` | 409 | aceita |
  | `REJEITADA` | 409 | 409 |

  O status conferido é o do banco, lido na operação, nunca o que a tela mostrava. O 409 vem no
  formato do RS-23, com a mensagem de RF-08 (na tela, junto da linha: "Esta organização já foi
  analisada. A lista foi atualizada.", item 13 dos cenários); a organização continua como estava
  e nenhum registro é acrescentado. A `REJEITADA` não recebe decisão: ela só volta a `PENDENTE`
  quando o responsável corrige os dados (item anterior), e é essa nova análise que o `ADMIN`
  decide. Aprovar de novo a `APROVADA`, que deixava registros em dobro (RR-23 d), responde 409
  com qualquer `versao`. Conferir o status e gravar são uma coisa só, pela versão da organização
  (item "A aprovação só vale para os dados que o `ADMIN` viu"): de duas decisões simultâneas
  sobre a mesma organização, a que grava depois falha pela versão e responde 409, sem registro,
  também quando é uma rejeição (SG-4).
- **Rejeitar a `APROVADA` tira tudo do ar na hora, sem apagar nada** (fatia 6; RF-08 / CA-5 e
  CA-9). A rejeição de organização aprovada pede o motivo e grava o registro com a cópia, como
  toda rejeição, e muda só o status: nenhuma oportunidade é marcada como removida, e nenhum
  registro `REMOVIDA` é gravado (RS-50). A partir dessa gravação, as oportunidades dela deixam
  de sair em toda resposta pública (busca, detalhe e indicadores) e de
  aceitar inscrição, porque a consulta filtra organização `APROVADA` (RS-14), e a organização
  deixa de ler as inscrições (RS-13). Elas só voltam se a organização corrigir os dados, voltar
  a `PENDENTE` e o `ADMIN` a aprovar de novo, com conferências, observação e versão. O que a
  reaprovação devolve sem o `ADMIN` rever está no RR-25 (h). É o único jeito de tirar um golpe
  do ar de uma vez: desativar a conta do responsável não tira as oportunidades
  ([RS-51](#rs-51)).
- **A rejeição anterior fica à vista do `ADMIN` na hora de decidir** (itens 13 e 14 dos cenários
  da fatia 6). (Alterado na Fase 6, item 1 de [`docs/cenarios/fase-6.md`](cenarios/fase-6.md);
  decisão do usuário em 2026-12-06.) A `PENDENTE` que já foi rejeitada mostra "Rejeitada antes
  em dd/mm/aaaa. Motivo: ...", na linha ou no cartão dela na lista do `ADMIN` **e** dentro da
  janela de aprovação: é a única organização rejeitada que ele pode aprovar, e é ali que a
  rejeição anterior precisa estar diante dele, sem depender de abrir o histórico. Essa frase não
  sai da tela para arrumar a lista: sem ela, o `ADMIN` aprovaria, sem conferir, quem foi
  rejeitada por golpe e reenviou os dados. A `REJEITADA` mostra na linha só o status: ela não
  recebe decisão (tabela acima), e a data, o motivo e a frase de que ela volta para análise
  ficam em "Ver histórico" (antes da Fase 6, a data e o motivo apareciam também na linha). A API
  não muda: a lista continua trazendo a última decisão (`ultimaDecisao`) só ao `ADMIN` (RS-22),
  e não mostrá-la na linha da `REJEITADA` é escolha de tela, não controle de acesso (RS-10). A
  data e o motivo vêm do registro do histórico, que só o `ADMIN` lê (item "Leitura só pelo
  `ADMIN`"), e o motivo aparece como texto (RS-20). A organização continua lendo o motivo da
  própria rejeição (RF-07 / CA-1).
- **Com o CNPJ (fatia 6; [RS-52](#rs-52)).** A lista `conferencias` aceita um quinto valor,
  `CNPJ_CONFERIDO`. Ele não conta para o mínimo de uma conferência, só é aceito quando a
  organização tem CNPJ gravado, e a aprovação que o traz guarda também a cópia do CNPJ.
- **A aprovação exige o registro do que foi conferido.** O corpo de
  `POST /api/organizacoes/{id}/aprovacao` traz `conferencias`, uma lista com pelo menos um valor
  entre `SITE_OU_REDE_SOCIAL`, `CONTATO`, `DESCRICAO_COMPATIVEL` e
  `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO` ("Não se apresenta como órgão público", acrescentada em
  2026-12-03, item 5 dos cenários); `observacao`, um texto de 10 a 500 caracteres, contados sem
  os espaços do começo e do fim, que não são gravados; e `versao`, o número da versão da
  organização que o `ADMIN` viu (item seguinte). Valor repetido na lista conta uma vez. Respondem
  400, no formato do RS-23 (RS-16): a requisição sem corpo; a lista ausente, vazia, com valor
  fora desses quatro ou com item nulo; a observação ausente, só de espaços ou fora de 10 a 500
  caracteres; a `versao` ausente, nula ou que não é número inteiro. Nesses casos a organização
  continua com o status que tinha e nenhum registro é acrescentado. Não existe aprovação sem esse
  corpo: a regra é do servidor, e a tela só a espelha (RS-17). A rejeição não muda: pede só o
  motivo.
- **A aprovação só vale para os dados que o `ADMIN` viu** (item 3 dos cenários). A `Organizacao`
  tem um número de versão (`@Version`, do JPA), que muda a cada gravação da linha: em toda edição
  aceita do perfil (RF-07), porque ela sempre grava `editadoEm` (RS-48), e em toda mudança de
  status. O `ADMIN` recebe a versão junto com os dados que analisa (RS-48) e a devolve em
  `versao`. Se ela for diferente da versão gravada, a API responde 409 com "Os dados da
  organização mudaram. Confira de novo.", no formato do RS-23; a organização continua com o
  status que tinha e nenhum registro é acrescentado. Conferir a versão e gravar são uma coisa só:
  uma edição que termina entre a leitura e a gravação da aprovação faz a gravação falhar pela
  versão, e a resposta é o mesmo 409, nunca 500. A mesma falha, quando quem perde a corrida é a
  edição do perfil, também responde 409, e não 500. A `versao` do corpo só é comparada, nunca
  gravada (RS-12). Consequência: o pedido de aprovação repetido (clique em dobro, ou nova
  tentativa depois que o prazo de 20 s do `apiClient` estourou com o primeiro pedido já gravado)
  recebe 409 quando o primeiro mudou o status, e não deixa um segundo registro. Na tela, o 409
  aparece dentro da janela, que recarrega os dados, com a versão nova, e desmarca as
  conferências: o que estava marcado valia para dados que mudaram (CN-4). A rejeição não leva
  versão (CN-3).
- **O que cada registro guarda.** Cada aprovação e cada rejeição acrescenta um registro ao
  histórico de decisões da organização (`decisao_organizacao`), com a decisão, a data e a hora e o
  id do `ADMIN` que decidiu; na aprovação, também as conferências marcadas (`decisao_conferencia`,
  uma linha por conferência) e a observação; na rejeição, o motivo. Cada registro guarda também
  uma **cópia de nome, descrição, cidade, UF e link** da organização, como estavam gravados no
  momento da decisão (item 2 dos cenários): é o que permite dizer, depois, o que o `ADMIN` tinha
  diante de si, mesmo que a organização edite o perfil. Na aprovação, a cópia é a dos dados da
  `versao` conferida. O registro, a cópia e as conferências dele são gravados na mesma transação
  que muda o status: ou tudo, ou nada.
- **Autor, data e cópia são do servidor.** O autor é o usuário da sessão (RS-06), a data e a hora
  vêm do relógio injetado, e a cópia é lida da linha da organização, na mesma transação. O corpo
  da aprovação só tem `conferencias`, `observacao` e `versao`: autor, data, decisão, status,
  nome, descrição, cidade, UF ou link enviados nele são ignorados (RS-12).
- **Só inserção.** A aplicação nunca altera nem apaga um registro do histórico, nem uma
  conferência dele, nem a cópia: editar o perfil depois (RF-07) muda a organização e deixa as
  cópias como estavam. Uma decisão posterior acrescenta outro registro e não toca nos anteriores,
  e a exclusão da conta da organização (RF-27) também não os apaga. Única exceção: a exclusão
  da conta apaga a cópia do CNPJ de todas as decisões (RS-52, decisão do usuário em 2026-12-05). Fora essa exceção, nenhuma operação escreve no
  histórico: ele só cresce pela aprovação e pela rejeição. `POST`, `PUT` e `DELETE` em
  `/api/organizacoes/{id}/decisoes` não têm operação: nem o `ADMIN` passa (405), e nada muda. As
  aprovações gravadas antes desta regra, sem conferências nem observação, continuam como estão:
  nenhuma migração as preenche. O mesmo vale para a cópia: registro gravado antes dela fica sem
  cópia, e nenhuma migração a preenche com os dados de hoje, que não são os que foram analisados
  (CN-2).
- **Leitura só pelo `ADMIN`.** `GET /api/organizacoes/{id}/decisoes` devolve o histórico da
  organização, do registro mais recente ao mais antigo; com a mesma data e hora, o gravado por
  último vem primeiro. A ordem é fixa no servidor, e a lista não é paginada (RS-26). `CIDADAO` e
  `ORGANIZACAO`, inclusive a dona do histórico, recebem 403, e o visitante, 401 (RS-09, RS-10);
  organização que não existe responde 404. É uma operação protegida: a lista de operações públicas
  do RS-09 não muda.
- **O histórico continua legível depois que a organização exclui a conta** (item 7 dos cenários;
  [ADR-036](decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md), exceção ao RF-27 /
  CA-6). Para a organização cujo responsável excluiu a conta, `GET
  /api/organizacoes/{id}/decisoes` responde 200 ao `ADMIN`, com os registros dela: o 404 fica só
  para o id que não existe. O histórico trata da organização, e é depois de um golpe que ele mais
  importa. Aprovar e rejeitar essa organização continuam respondendo 404
  ([ADR-014](decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)), e ela continua fora da
  lista do `ADMIN` até a fatia 6, que traz o filtro "Conta excluída", só para leitura.
- **O que a resposta do histórico traz.** De cada registro: a decisão, a data e a hora, o nome do
  `ADMIN` que decidiu, as conferências, a observação, o motivo e a cópia de nome, descrição,
  cidade, UF e link. Do autor, só o nome: nem e-mail, nem id, nem perfil, nem outro dado da conta
  (RS-22). Do responsável pela organização, nada: nem o nome, nem o e-mail que o `ADMIN` vê na
  análise (RS-48), com a conta existindo ou excluída. Conferências, observação e autor só saem
  nessa resposta: a da própria aprovação, o perfil que a organização vê de si mesma (RF-07) e a
  lista de organizações não os trazem. O motivo da rejeição continua aparecendo para a organização
  (RF-07 / CA-1).
- **A observação e a cópia são texto.** A observação é escrita pelo `ADMIN` e exibida só ao
  `ADMIN`, sempre como texto, como o motivo (RS-20). O servidor a guarda como veio, só sem os
  espaços das pontas. Não vai para o log nem para URL (RS-33). Junto do campo, a tela avisa para
  não escrever dado pessoal do responsável (RS-30). Nome, descrição e link da cópia também
  aparecem como texto, e o link copiado não vira link clicável: é o registro do que foi
  analisado, e a página para onde ele leva pode ter mudado (CN-5).

Guardar o histórico inteiro, e não só a última decisão, é o que a especificação pede ("toda
aprovação fica registrada com data e autor") e foi a opção escolhida pelo usuário na PA-5. As
conferências e a observação respondem ao que a data e o autor não respondiam: o que foi conferido
antes de dar o selo de verificada a quem vai falar com um público vulnerável. O registro é uma
declaração do `ADMIN`, não uma prova, e o "só inserção" é garantido pela aplicação, não pelo
banco: os dois limites estão no RR-22, aceito pelo usuário em 2026-12-03. A cópia mostra o que
estava gravado no Tsugira quando o `ADMIN` decidiu, não o que havia no site para onde o link
leva (RR-4).

**Protege:** RF-07 (CA-3, CA-5), RF-08, RF-27 (CA-6, com a exceção do ADR-036), RNF-05.

**Verificação:**

  - Service — "RS-15: aprovar registra data, autor, conferências e observação" (relógio fixo):
    com `conferencias` `[CONTATO, SITE_OU_REDE_SOCIAL]`, a observação de RF-08 / CA-2 e a `versao`
    gravada, o registro acrescentado tem a decisão `APROVADA`, a data do relógio, o id do `ADMIN`
    da sessão, as duas conferências e a observação. "RS-15: rejeitar registra data, autor e
    motivo" (relógio fixo): o registro não tem conferências nem observação.
  - Service — "RS-15: aprovar e rejeitar guardam a cópia de nome, descrição, cidade, UF e link"
    (cenários da fatia 2): o registro acrescentado por cada uma tem os cinco valores da
    organização lida do repositório, inclusive o link nulo de quem não informou link.
  - Service — "RS-15: aprovar com versão diferente da gravada é recusado e nada é gravado": com a
    organização na versão 3 e `versao` 2 no pedido, o service lança o conflito com "Os dados da
    organização mudaram. Confira de novo.", e nem a organização nem registro algum são gravados.
  - Service — "RS-15: aprovar, rejeitar e aprovar de novo deixam três registros no histórico":
    os dois primeiros continuam iguais depois da terceira decisão, também nas conferências e na
    observação (RF-08 / CA-8). Desde a fatia 6, entre a rejeição e a nova aprovação a
    organização volta a `PENDENTE`, pela correção dos dados (RF-07 / CA-3): a `REJEITADA` não
    recebe decisão.
  - Service (fatia 6) — "RS-15: aprovar só vale para PENDENTE, e rejeitar, para PENDENTE e
    APROVADA", parametrizado pelas seis combinações de status e decisão: as três aceitas gravam
    o status novo e um registro; as três recusadas (aprovar `APROVADA`, aprovar `REJEITADA` e
    rejeitar `REJEITADA`) lançam o conflito, e nem a organização nem registro algum são
    gravados. Nas aprovações recusadas, a `versao` do pedido é a gravada: a recusa vem do
    status.
  - Controller (fatia 6) — "RS-15: decisão em status que não a aceita responde 409 e não deixa
    registro", parametrizado pelos três casos recusados: a resposta é 409 em
    `application/problem+json`, e o status e o histórico continuam os de antes.
  - Controller (fatia 6) — "RS-15, RS-14: rejeitar a organização APROVADA tira as oportunidades
    das respostas públicas na hora, sem removê-las, e só a nova aprovação as devolve" (RF-08 /
    CA-5): com uma organização aprovada e uma oportunidade aberta, depois da rejeição a
    oportunidade não sai na busca (nem com a cidade dela no `texto`, desde a busca ampliada, que
    tirou as sugestões de cidade) nem nos indicadores, o detalhe e a
    inscrição respondem 404, e a lista de inscrições responde 403 à organização (RS-13); a
    linha da oportunidade continua com `removida` falso, e `decisao_oportunidade` não ganha
    registro; depois de a organização corrigir os dados, ela está `PENDENTE` e a oportunidade
    continua fora; depois da nova aprovação, a busca e o detalhe a trazem de volta.
  - Service — "RS-15: editar o perfil nunca resulta em APROVADA" nem acrescenta registro ao
    histórico.
  - Service — "RS-15: o histórico devolve a decisão, a data, o nome do autor, as conferências, a
    observação, o motivo e a cópia dos dados de cada registro" (renomeado nos cenários da fatia 2:
    ganhou a cópia): a resposta de uma aprovação e a de uma rejeição têm esses campos e, do
    autor, só o nome; um registro gravado sem cópia volta sem ela. "RS-15: histórico de
    organização que não existe responde 404". "RS-15: o histórico de organização sem responsável
    é devolvido": com a organização sem responsável e dois registros, a resposta traz os dois.
  - Repository — "RS-15: gravar a organização a partir de uma leitura antiga falha pela versão":
    com a mesma organização lida duas vezes, a segunda gravação, feita depois da primeira, falha,
    e a linha fica com os valores da primeira. Prova que a `Organizacao` tem `@Version` e que o
    banco recusa a gravação atrasada.
  - Controller — "RS-10, RF-08 / CA-6, RS-15: responde 403 para perfil sem permissão e nada muda" (RF-08 / CA-6).
  - Controller — "RS-15, RS-16: aprovação com conferências, observação ou versão inválidas
    responde 400 e nada é gravado" (renomeado: ganhou a versão), parametrizado: sem corpo (como a
    aprovação era antes); `conferencias` ausente, `null`, `[]`, `["TELEFONE"]`, `["CONTATO",
    "TELEFONE"]` e `[null]`; `observacao` ausente, `""`, com 12 espaços, com 9 caracteres
    (`Conferido`), com os mesmos 9 caracteres cercados de espaços e com 501 caracteres; `versao`
    ausente, `null` e `"abc"`. Em todos, a resposta é 400 no formato do RS-23, a organização
    continua `PENDENTE` e o histórico continua sem registro.
  - Controller — "RS-15: cada conferência da lista, sozinha, aprova", parametrizado nos quatro
    valores, inclusive `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO`: a resposta é 200 e o registro tem
    exatamente essa conferência.
  - Controller — "RS-15: aprovação com a versão que o ADMIN não viu responde 409 e nada é
    gravado": o `ADMIN` abre a consulta de análise de uma organização `PENDENTE` e guarda a
    `versao`; o responsável edita o nome e o link (RF-07); a aprovação com a `versao` guardada
    responde 409 em `application/problem+json`, com "Os dados da organização mudaram. Confira de
    novo."; a organização continua `PENDENTE`, com o nome novo, e o histórico continua sem
    registro. Com a `versao` de uma nova consulta, a aprovação responde 200.
  - Controller — "RS-15: o pedido de aprovação repetido responde 409 e deixa um só registro":
    duas aprovações seguidas de uma organização `PENDENTE`, com o mesmo corpo e a mesma `versao`:
    a primeira responde 200 e a segunda, 409; o histórico tem exatamente um registro.
  - Controller — "RS-15, RS-23: a falha de versão na gravação responde 409, não 500": com a
    gravação da organização forçada a falhar pela versão (no teste, um dublê do repositório que
    lança a falha de trava otimista; a classe da exceção é confirmada no Context7 antes), a
    aprovação e a edição do perfil respondem 409 em `application/problem+json`, com a mesma
    mensagem, sem nome de classe nem de tabela, e nenhum registro é acrescentado. Desde a fatia
    6, o mesmo teste cobre a rejeição: com a gravação falhando pela versão, ela responde 409,
    sem registro.
  - Controller — "RS-15: a cópia da decisão não muda quando a organização edita o perfil": depois
    de aprovar e de o responsável trocar a descrição e o link, o registro do histórico traz a
    descrição e o link antigos, e a consulta de análise traz os novos.
  - Controller — "RS-15: conferência repetida conta uma vez e a observação é gravada sem os
    espaços das pontas": com `["CONTATO", "CONTATO", "SITE_OU_REDE_SOCIAL"]` e uma observação de
    500 caracteres cercada de espaços, a resposta é 200 e o registro tem exatamente duas
    conferências e a observação com 500 caracteres, sem os espaços.
  - Controller — "RS-15, RS-12: a aprovação grava o ADMIN da sessão e o relógio do servidor, mesmo
    com autor e data no corpo": com o id de outro usuário como autor, uma data de 2020, `decisao`
    e `status` `REJEITADA` e, desde os cenários da fatia 2, outro `nome` e outro `link`
    acrescentados ao corpo válido, a resposta é 200, a organização fica `APROVADA`, com o nome e
    o link que tinha, e o registro tem o `ADMIN` da sessão, a data do servidor e a cópia com o
    nome e o link gravados, não os do corpo.
  - Controller — "RS-15, RS-10: o histórico responde 403 a quem não é ADMIN e 401 sem sessão":
    `GET /api/organizacoes/{id}/decisoes` responde 403 para `CIDADAO`, para a `ORGANIZACAO` dona do
    histórico e para outra `ORGANIZACAO`, e 401 sem sessão; nenhum desses corpos contém a
    observação gravada.
  - Controller — "RS-15: o ADMIN lê o histórico do mais recente ao mais antigo": depois de
    aprovar, rejeitar e aprovar de novo (desde a fatia 6, com a correção dos dados pela
    organização entre a rejeição e a nova aprovação), a resposta é 200 com os três registros na ordem inversa
    da gravação, cada um com a decisão, a data e a hora, o nome do `ADMIN` e a cópia dos dados da
    organização, os de aprovação com as conferências e a observação e o de rejeição com o motivo;
    com `page=1`, `size=1` e um `sort` crescente pela data acrescentados à consulta, o corpo é o
    mesmo (RS-26); com um id que não existe, a resposta é 404.
  - Controller — "RS-15, RS-32: o ADMIN lê o histórico de organização sem responsável": com uma
    organização aprovada que ficou sem responsável (na fatia 2, gravada assim pelo próprio teste;
    na fatia 6, pela exclusão da conta, RF-27 / CA-6), `GET /api/organizacoes/{id}/decisoes`
    responde 200 ao `ADMIN`, com o registro da aprovação e a cópia; o corpo não contém o nome nem
    o e-mail que o responsável tinha; aprovar e rejeitar essa organização respondem 404; e um
    `CIDADAO` e outra `ORGANIZACAO` continuam recebendo 403.
  - Controller — "RS-15: o histórico não tem operação de escrita": com a sessão do `ADMIN` e o
    token CSRF, `POST`, `PUT` e `DELETE` em `/api/organizacoes/{id}/decisoes` respondem 405, e o
    histórico tem os mesmos registros de antes.
  - Controller — os dois testes do RS-22 sobre o histórico e o do RS-33, que passa a fazer uma
    aprovação.
  - Componente — o teste do RS-20 para o histórico de decisões, o do RS-17 para o formulário de
    aprovação e o do RS-30 para o aviso junto da observação.
  - Componente — "RS-15: a janela de aprovação envia a versão que recebeu com os dados": a
    requisição de aprovação leva a `versao` da consulta de análise que preencheu a janela, e não
    outra. "RS-15: depois do 409 de versão, a janela mostra a mensagem, recarrega os dados e
    desmarca as conferências": a janela continua aberta, com "Os dados da organização mudaram.
    Confira de novo." dentro dela, os dados e a `versao` da nova consulta e nenhuma caixa
    marcada; a observação digitada continua no campo.
  - Página (Fase 6) — "RS-15: a PENDENTE que já foi rejeitada mostra a rejeição anterior na
    linha e na janela de aprovação, e a REJEITADA mostra só o status": com as duas organizações
    de RF-08 / CA-25 na lista, a `PENDENTE` tem "Rejeitada antes em 25/11/2026. Motivo: ..." na
    linha e na janela de aprovação; a linha da `REJEITADA` não tem a data nem o motivo, que
    aparecem depois de abrir "Ver histórico". Pode ser o mesmo teste de RF-08 / CA-25, com os
    dois identificadores no nome.
  - Revisão — o repositório do histórico só grava registro novo e lê, e o único registro lido que é alterado é pelo
    `UsuarioService.excluirConta`, que põe a cópia do CNPJ em nulo (RS-52); nenhum service chama exclusão; nenhuma migração faz `UPDATE` ou `DELETE` em
    `decisao_organizacao` nem em `decisao_conferencia`, nem preenche a cópia de registro antigo;
    o caminho do histórico tem regra de perfil na configuração de segurança; a cópia é montada
    no service, a partir da entidade lida, e não do DTO de entrada.

#### RS-35

**O nome da organização não muda depois da aprovação.** Acrescentado pela decisão do usuário na
PA-2; fica aqui pelo tema, embora o número seja o seguinte ao último. A análise do risco está na
[seção 5.1](#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada).

- Com a organização `APROVADA`, a edição do perfil (RF-07) não altera o `nome`. Se o corpo trouxer
  um nome diferente do gravado, a requisição inteira é recusada com 400 e "O nome não pode ser
  alterado depois da aprovação." no campo `nome`, e nada é gravado (RF-07 / CA-6). O mesmo nome
  não é alteração. A regra fica no service, que compara com o nome lido do banco. Descrição,
  cidade, UF e link continuam editáveis sem nova análise (P-7); desde 2026-12-03, a edição fica
  datada e aparece para o `ADMIN` ([RS-48](#rs-48)), e a cópia guardada na aprovação mostra o
  que foi analisado (RS-15).
- Com a organização `PENDENTE` ou `REJEITADA`, o nome é editável: ela ainda vai passar pela
  análise, e a edição da rejeitada a devolve para `PENDENTE` (RF-07 / CA-3).
- Na tela, o campo do nome aparece bloqueado quando a organização está aprovada, com a explicação
  "O nome não pode ser alterado depois da aprovação." junto dele.
- **"Diferente do gravado" é ter outra chave** (fatia 4; decisão do usuário em 2026-12-03, item 6
  de [`cenarios/fatia-4.md`](cenarios/fatia-4.md)). Desde a fatia 4 o nome recebido é
  normalizado ([RS-16](#rs-16)), e um nome gravado antes disso pode ter espaço a mais ou
  caractere invisível: comparar o texto exato recusaria, para sempre, a edição de quem não mudou
  nada. A comparação passa a ser pela chave de comparação do RS-16 (letras e números, sem
  acentos nem maiúsculas), calculada **dos dois lados** na hora de comparar: a do nome recebido e
  a do nome lido do banco. Chave diferente responde o 400 de sempre, e nada é gravado; como os
  números fazem parte da chave, trocar "Núcleo 1" por "Núcleo 2" é chave diferente. Com a mesma
  chave, a edição é aceita **e o nome gravado continua exatamente como estava** (RF-07 / CA-6):
  com a organização `APROVADA`, a edição nunca grava o `nome`, nem para trocar maiúsculas,
  acentos, espaços ou pontuação (CO-5). A trava não ficou mais fraca: o nome que o público vê
  continua sendo, letra por letra, o que o `ADMIN` analisou.

**Protege:** RF-07, RF-08, RF-16.

**Verificação:**

  - Service — "RS-35: organização aprovada não altera o nome": uma edição com outro nome é
    recusada, e nome, descrição e status gravados continuam os mesmos.
  - Service (fatia 4) — "RS-35: nome de mesma chave em organização aprovada é aceito e o nome
    gravado não muda", parametrizado: com "Coletivo Travessia" gravado e outra descrição no
    pedido, os nomes "  coletivo   TRAVESSIA ", "Coletivo-Travessia", "Coletivo Travessía" e
    "Coletivo Travessia" com U+200B no meio são aceitos, a descrição muda e o nome gravado
    continua "Coletivo Travessia"; com o nome gravado "Coletivo  Travessia" (dois espaços, como
    os de antes da fatia 4) e o pedido com "Coletivo Travessia", a edição é aceita e o nome
    gravado continua com os dois espaços. "Coletivo Travessias" e "Coletivo Travessia 2" (outra
    chave: o número conta) são recusados.
  - Service — "RS-35: organização aprovada edita a descrição enviando o mesmo nome".
  - Service — "RS-35: organização pendente ou rejeitada altera o nome".
  - Controller — "RS-35: outro nome em organização aprovada responde 400 com a mensagem no
    campo nome".
  - Componente — "RS-35: o campo do nome aparece bloqueado, com a explicação, para organização
    aprovada".

#### RS-48

**O `ADMIN` analisa com os dados à vista: e-mail não confirmado, nome repetido e edição datada.**
Acrescentado em 2026-12-03, com as decisões do usuário sobre os cenários antecipados da fatia 2
(itens 2, 4 e 5 de [`cenarios/fatia-2.md`](cenarios/fatia-2.md)); fica aqui pelo tema, embora o
número seja o seguinte ao último. O RS-15 cuida do registro da decisão; este cuida do que o
`ADMIN` enxerga antes de decidir e depois que a organização edita. Nada aqui recusa cadastro,
edição ou aprovação: são avisos para quem decide. Estendido na fatia 4 (2026-12-03, itens 6 e 7
de [`cenarios/fatia-4.md`](cenarios/fatia-4.md)): o aviso de nome repetido compara pela chave, a
oportunidade também fica datada, e entra a única recusa deste requisito, a trava de local,
início e modalidade com inscrição aceita. Estendido na cidade pela lista do IBGE (2026-12-06,
itens 1 e 11 e pergunta A de [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md)): a trava
passa a comparar cidade e UF pelo código do IBGE, e o `ADMIN` ganha o aviso de cidade fora da
lista (os dois últimos itens, abaixo).

- **Consulta de análise.** A janela de aprovação é alimentada por uma operação protegida, só do
  `ADMIN`, que devolve **uma** organização por vez (rota e nomes vêm da Fase 3): os dados atuais
  (nome, descrição, cidade, UF, link, status, data de cadastro e `editadoEm`), a `versao`
  (RS-15), o e-mail do responsável e o aviso de nome repetido. `CIDADAO` e `ORGANIZACAO`,
  inclusive a própria organização, recebem 403, e o visitante, 401 (RS-09, RS-10); organização
  que não existe, ou cujo responsável excluiu a conta, responde 404, como a aprovação. A janela
  mostra os dados dessa resposta e envia a `versao` que veio nela. É uma leitura (`GET`): não
  altera nada (RS-08).
- **E-mail do responsável: só aqui, só para o `ADMIN`, e "não confirmado"** (item 4). A consulta
  de análise traz o e-mail do responsável, e a janela o mostra com o rótulo "E-mail informado no
  cadastro (não confirmado)", para o `ADMIN` escrever à organização antes de marcar "Contato
  confirmado". O rótulo faz parte da regra: o e-mail não é confirmado no cadastro (RR-1) e não
  prova quem é a pessoa. Do responsável, só o e-mail: nem nome, nem data de nascimento, nem id.
  Ele aparece como texto, não como link `mailto:` (CN-8). **Não sai em nenhuma outra resposta:**
  nem na lista de organizações, nem na resposta da aprovação ou da rejeição, nem no histórico de
  decisões, nem para a organização, nem em resposta pública; não é copiado para outra tabela e
  não vai para o log nem para URL (RS-22, RS-30, RS-33). O Tsugira não envia e-mail por causa
  disso: quem escreve é o `ADMIN`, de fora do sistema (RS-30).
- **Aviso de nome repetido** (item 5). A consulta de análise diz se existe **outra** organização
  com o mesmo nome, sem diferenciar maiúsculas de minúsculas nem letra com acento de letra sem
  acento ("DEFENSORIA PUBLICA DE PE" é o mesmo nome que "Defensoria Pública de PE"), em qualquer
  status, **inclusive as que ficaram sem responsável** porque a conta foi excluída: é o caso de
  quem aplica o golpe, exclui a conta e se cadastra de novo (CN-6). A própria organização não
  conta. Com o aviso, a janela mostra o texto junto do nome, antes das conferências (o texto
  fica em RF-08). O aviso só existe para o `ADMIN`: o cadastro e a edição não dizem a ninguém que
  um nome já está em uso, e nome repetido não é recusado, porque duas associações de moradores
  podem ter o mesmo nome. A comparação é feita na consulta ao banco, com parâmetro (RS-18), pelo
  agrupamento padrão da coluna, que no MySQL 8 já ignora maiúsculas e acentos, como em
  `categoria.nome` ([er.md](04-uml/er.md)). Revisto na fatia 4: a comparação passa a ser pela
  chave (item seguinte).
- **Desde a fatia 4, "o mesmo nome" é a mesma chave** (decisão do usuário em 2026-12-03, item 6
  de [`cenarios/fatia-4.md`](cenarios/fatia-4.md); RF-08 / CA-21). Dois nomes são o mesmo quando
  têm a mesma chave de comparação do [RS-16](#rs-16): depois de normalizados, sem acentos, sem
  maiúsculas e só com letras e números ("Núcleo 1" e "Núcleo 2" são nomes diferentes). Passam a
  dar o aviso "Defensoria  Pública de PE" (dois espaços), "DEFENSORIA-PUBLICA
  DE P.E." e "Defensoria Pública de PE" com um U+200B no meio, que antes escapavam. A chave é
  calculada **dos dois lados**: a do nome da organização consultada e a de cada nome gravado,
  inclusive os gravados antes da fatia 4, que podem ter espaço a mais ou caractere invisível.
  Como a chave do nome gravado é obtida (coluna calculada a cada gravação do nome, com as
  linhas antigas preenchidas pela mesma função da aplicação, ou cálculo na hora da consulta) é
  definido na Fase 3; uma aproximação em SQL para as linhas antigas não atende. O que este
  requisito exige é o resultado, conferido pelo teste de service abaixo (a comparação saiu do banco na fatia 4, ADR-038). O valor comparado
  continua indo à consulta como parâmetro (RS-18), e a chave nunca vem do pedido nem sai em
  resposta (RS-12, RS-22). O resto do item anterior não muda: é só aviso, só para o `ADMIN`, em
  qualquer status, contando as organizações sem responsável e sem contar a própria.
- **Edição datada** (item 2). A `Organizacao` guarda `editadoEm`: a data e a hora, pelo relógio
  injetado, da última edição aceita do perfil (RF-07). Nasce nulo no cadastro e é gravado em
  **toda** edição aceita, em qualquer status, mesmo que os valores enviados sejam iguais aos
  gravados (CN-1); edição recusada (400) não o grava, e aprovar e rejeitar não o alteram. É
  campo de controle: `editadoEm` e `versao` enviados no corpo da edição são ignorados (RS-12).
  `editadoEm` aparece para o `ADMIN`, na lista e na consulta de análise, e pode aparecer no
  perfil que a organização vê de si mesma; nunca em resposta pública (RS-22).
- **Aviso de edição depois da aprovação.** Na lista do `ADMIN`, a organização `APROVADA` cujo
  `editadoEm` é posterior à data da aprovação mais recente aparece com "Editada depois da
  aprovação em dd/mm/aaaa". O aviso não muda o status nem pede nova análise (P-7): diz ao
  `ADMIN` onde olhar, e a cópia guardada na aprovação (RS-15) mostra como os dados estavam. As
  duas datas vêm do servidor; de onde a tela tira a da aprovação é definido na Fase 3.
- **Link com o destino à vista** (item 6). Na lista e na janela, o link da organização segue o
  [RS-21](#rs-21): o nome do servidor em destaque, em ASCII, e o aviso de que o link sai do
  Tsugira.
- **Oportunidade datada** (fatia 4; decisão do usuário em 2026-12-03, item 7 de
  [`cenarios/fatia-4.md`](cenarios/fatia-4.md)). A mesma regra da edição datada passa a valer
  para a oportunidade, contra a isca e troca: publicar algo legítimo, receber inscrições e depois
  trocar o link, o local ou o início. A `Oportunidade` guarda `criadaEm`, a data e a hora da
  publicação, e `editadaEm`, a data e a hora da última edição aceita (RF-13), as duas pelo
  relógio injetado. `editadaEm` nasce nulo e é gravado em **toda** edição aceita, mesmo com
  valores iguais aos gravados, pelo motivo da CN-1; edição recusada (400, 403, 404, 409) não o
  grava, e remover não o altera. `criadaEm` nunca muda. São campos de controle: `criadaEm` e
  `editadaEm` enviados no corpo são ignorados (RS-12). Ao contrário do `editadoEm` da
  organização, **são públicos**: o detalhe os devolve (RS-22), e a tela mostra "Atualizada em
  dd/mm/aaaa" (o critério de tela fica em RF-16), para quem lê saber que o texto mudou depois de
  publicado. A data diz quando mudou, não o que mudou: a cópia do conteúdo a cada edição ficou
  para depois (RR-25).
- **Com inscrição aceita, local, cidade, UF, início e modalidade não mudam** (mesma decisão; **a regra entra
  no contrato na fatia 4 e é construída, com os testes, na fatia 5**, quando a inscrição passa a
  existir). Se a oportunidade tem ao menos uma inscrição `ACEITA` e a edição traz `local`,
  `cidade`, `uf`, `inicio` ou `modalidade` diferente do gravado, a requisição inteira responde 409 com "Esta
  oportunidade já tem inscrições aceitas: local, cidade, UF, início e modalidade não podem mudar.
  Se remover a oportunidade para publicar outra, quem já tem inscrição aceita perde a vaga." (cidade
  e UF entraram no gate da fatia 5) (texto revisto em RF-13 / CA-8,
  cenários da fatia 5),
  no formato do RS-23, e nada é gravado, nem `editadaEm`. O status segue o da redução de vagas
  abaixo das aceitas (RF-13 / CA-4; CO-6). O mesmo valor não é alteração (o `local` é comparado
  depois de normalizado, RS-16), e os demais campos continuam editáveis. Inscrição `PENDENTE`
  ou `RECUSADA` não trava. A regra fica no service, que conta as aceitas no banco na hora da
  operação; a tela só a espelha. O Tsugira não envia notificação (RS-30): quem já foi aceito só
  fica sabendo de uma mudança pelo aviso do item seguinte. **Revisto em 2026-12-06:** como
  `cidade` e `uf` são comparadas com o gravado está no item "Trava de cidade e UF pelo código do
  IBGE", abaixo; o 409, a mensagem e os demais campos da trava não mudam.
- **Aviso de edição depois da inscrição** (fatia 5; decisão do usuário em 2026-12-04, item 3 de
  [`cenarios/fatia-5.md`](cenarios/fatia-5.md)). A trava é contornável por quem ela trava: a
  organização recusa os aceitos, edita o local ou o início e aceita de novo (RF-24 deixa trocar
  um status pelo outro). O contorno é aceito como risco (RR-25 b). Para a pessoa perceber, a
  resposta de "Minhas inscrições" traz a data da última edição da oportunidade
  (`oportunidadeEditadaEm`: o `editadaEm` gravado pelo servidor, já público no detalhe), e,
  quando ela é posterior à data da inscrição, a inscrição mostra "A organização atualizou esta
  oportunidade em dd/mm/aaaa, depois da sua inscrição. Confira o início e o local." O campo
  entra no diagrama do UC-22 antes do código, e o critério de tela fica em RF-20. Como toda
  edição aceita grava `editadaEm`, o aviso diz que houve edição, não o que mudou. Com a
  oportunidade indisponível ele não aparece: vale o texto de RF-20 / CA-3 (RS-22; IN-3).
- **Trava de cidade e UF pelo código do IBGE** (cidade pela lista do IBGE; decisão do usuário em
  2026-12-06, pergunta A e item 1 de [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md)). Na
  trava com inscrição aceita, "`cidade` ou `uf` diferente do gravado" deixa de ser comparação de
  texto exato. O service decide assim, **antes** da regra do campo e da conferência na lista
  ([RS-16](#rs-16); IB-1):
  - **oportunidade com código gravado:** a `cidade` e a `uf` do pedido são resolvidas na lista
    ([RS-57](#rs-57)). O mesmo código não é alteração: com "Recife" e PE gravados, `recife`,
    `RECIFE` e ` Recife `, com PE, são a cidade gravada. Outro código, ou cidade que não resolve
    na UF enviada ("Olinda" com PE, "Recife" com PB, "Xyzópolis" com PE), é alteração;
  - **oportunidade antiga, sem código** (cidade gravada antes desta etapa, que a migração não
    casou): não é alteração quando a `uf` é a gravada e a chave de comparação (RS-16) da
    `cidade` enviada é igual à da cidade gravada. Qualquer outra é alteração, inclusive a que
    resolve na lista;
  - **oportunidade `ONLINE` sem cidade** (RS-16): cidade ausente ou vazia, com a `uf` gravada,
    não é alteração; cidade preenchida é.

  A alteração responde o 409 da trava, com a mesma mensagem, e nada é gravado, nem `editadaEm`;
  a regra do campo e o 400 da lista não chegam a rodar. Sem alteração, **nada da cidade é
  gravado**: cidade, UF e código ficam como estavam, inclusive o texto antigo e o código nulo,
  e o texto do pedido não substitui o gravado. Assim a oportunidade antiga com inscrição aceita
  continua salvando vagas, prazo e descrição, e continua sinalizada (`cidadeForaDaLista`,
  RS-57): é a decisão A. **A correção da cidade antiga é uma alteração como outra:** com
  inscrição aceita, responde 409, e fica possível quando não houver mais aceitas (o contorno do
  RR-25 b vale aqui também). Sem isso, a organização trocaria de cidade depois de aceitar
  pessoas, dizendo que corrigia. O que a tela diz à organização nesse caso é critério de RF-13.
- **Aviso de cidade fora da lista, para o `ADMIN`** (mesma data; item 11 e pergunta B). A lista
  de organizações do `ADMIN` e a consulta de análise trazem `cidadeForaDaLista` da organização,
  calculada no servidor a cada resposta (cidade preenchida e código nulo; RS-57), nunca lida do
  pedido. Com ela verdadeira, a lista e a janela de aprovação mostram **"Cidade fora da lista do
  IBGE."** junto da cidade, como texto (RS-20). É aviso, como os demais deste requisito: não
  muda o status, não impede aprovar nem rejeitar e não é uma conferência da aprovação. **O
  `ADMIN` não age sobre a cidade:** nenhuma operação dele recebe nem altera cidade, UF ou
  código de organização ou de oportunidade (na aprovação, `cidade` e `uf` no corpo já são
  ignorados: RS-15, RS-12); quem corrige é a organização, pela edição do perfil (RF-07). Com a
  marca falsa, nada aparece: nem selo, nem "verificada", nem "cidade conferida". A lista diz
  que o município existe, não que a organização está lá. A cópia guardada em cada decisão
  (RS-15) continua com a cidade como estava gravada naquele momento, em texto, e a migração não
  a reescreve (RS-57).

Os limites destes avisos (o nome só "igual", o endereço do `ADMIN` exposto a quem ele escreve)
estão no RR-23; os da oportunidade datada e da trava com inscrição aceita, no RR-25; os da
cidade antiga e da lista de municípios, no RR-35.

**Protege:** RF-07, RF-08, RF-13, RF-16, RF-20, RNF-04, RNF-05.

**Verificação:**

  - Service — "RS-48: editar o perfil grava editadoEm com o relógio do servidor" (relógio fixo),
    com a organização `PENDENTE`, `APROVADA` e `REJEITADA`, e também quando os valores enviados
    são iguais aos gravados. "RS-48: a organização nasce sem editadoEm". "RS-48: edição recusada
    não grava editadoEm": outro nome em organização aprovada (RS-35) deixa `editadoEm` como
    estava. "RS-48: aprovar e rejeitar não alteram editadoEm".
  - Service — "RS-48: a consulta de análise devolve os dados, a versão, o e-mail do responsável
    e o aviso de nome repetido": do responsável, só o e-mail; o aviso é verdadeiro quando o
    repositório encontra outra organização com o mesmo nome, e falso quando não encontra.
    "RS-48: consulta de análise de organização que não existe ou sem responsável responde 404".
  - Repository (até a fatia 3; na fatia 4 virou "RS-48: a leitura das outras organizações conta a
    sem responsável e não conta a própria, em qualquer status e em ordem de id (RF-08 / CA-21)") —
    "RS-48: a busca de nome repetido ignora maiúsculas e acentos, conta organização
    sem responsável e não conta a própria" (MySQL real, porque quem compara é o agrupamento da
    coluna): com "Defensoria Pública de PE" `REJEITADA` e "Coletivo Travessia" sem responsável,
    a busca por "DEFENSORIA PUBLICA DE PE" e a por "coletivo travessia", feitas por uma terceira
    organização, encontram; a busca da própria "Defensoria Pública de PE" pelo seu nome não
    encontra; e "Defensoria Pública PE", que é outro texto, não encontra.
  - Service (fatia 4, `OrganizacaoServiceTest`) — "RS-48: a busca de nome repetido compara pela
    chave, dos dois lados": com "Defensoria Pública de PE" gravada, a busca feita por outra organização
    com "Defensoria  Pública de PE" (dois espaços), "DEFENSORIA-PUBLICA DE P.E." e o nome com
    U+200B no meio encontra; com uma organização gravada como "Coletivo  Travessia" seguido de
    U+200B (como as de antes da fatia 4), a busca por "Coletivo Travessia" encontra; a busca por
    "Defensoria Pública PE", sem o "de", e a busca por "Defensoria Pública de PE 2" (o número
    faz parte da chave) não encontram; e a própria organização continua sem contar. O teste
    anterior continua valendo.
  - Service (fatia 4) — "RS-48: publicar grava criadaEm e editar grava editadaEm com o relógio do
    servidor" (relógio fixo): a oportunidade nasce com `criadaEm` do relógio e sem `editadaEm`; a
    edição aceita grava `editadaEm`, também com valores iguais aos gravados, e não muda
    `criadaEm`. "RS-48: edição recusada e remoção não gravam editadaEm".
  - Controller (fatia 4) — "RS-48, RS-12: criadaEm e editadaEm no corpo da oportunidade são
    ignorados": com as duas datas de 2020 acrescentadas a uma publicação e a uma edição válidas,
    as respostas são 201 e 200, e o detalhe traz os instantes do servidor.
  - Controller (fatia 4) — as datas da oportunidade no detalhe: o teste do RS-22 que leva "RS-48"
    no nome.
  - Service e Controller (**fatia 5**) — "RS-48: com inscrição aceita, mudar local, início ou
    modalidade responde 409 e nada é gravado", parametrizado pelos cinco campos (local, cidade, UF, início e modalidade), com a mensagem
    exata e sem gravar `editadaEm`; "RS-48: com inscrição aceita, os demais campos continuam
    editáveis, e enviar o mesmo local, cidade, UF, início e modalidade não é alteração"; "RS-48: inscrição
    pendente ou recusada não trava a edição".
  - Service (fatia 5) — "RS-48: Minhas inscrições traz a data da última edição da oportunidade":
    com a oportunidade editada depois da inscrição (relógio fixo), `oportunidadeEditadaEm` é o
    instante da edição; com a oportunidade nunca editada, é nulo.
  - Componente (fatia 5) — "RS-48: a inscrição avisa a edição da oportunidade feita depois
    dela": inscrição de 2026-12-01 e edição de 2026-12-02 mostram o aviso, com o texto exato e
    "02/12/2026"; a oportunidade nunca editada, a editada antes da inscrição e a indisponível
    não mostram.
  - Controller — "RS-48, RS-10: a consulta de análise responde 403 a quem não é ADMIN e 401 sem
    sessão": 403 para `CIDADAO`, para a `ORGANIZACAO` consultada e para outra `ORGANIZACAO`, e
    401 sem sessão; nenhum desses corpos contém o e-mail do responsável. A operação entra também
    na lista do teste parametrizado do RS-10.
  - Controller — "RS-48, RS-22: o e-mail do responsável só aparece na consulta de análise": o
    teste está no RS-22.
  - Controller — "RS-48, RS-12: editadoEm e versao no corpo da edição do perfil são ignorados":
    com `editadoEm` de 2020 e `versao` 999 acrescentados a uma edição válida, a resposta é 200,
    `editadoEm` é o instante do servidor, e a aprovação seguinte, com a `versao` da consulta de
    análise, responde 200.
  - Controller — "RS-48: a lista do ADMIN traz editadoEm, e as respostas públicas não": depois de
    aprovar e de o responsável editar a descrição, o item da organização em `GET
    /api/organizacoes` tem `editadoEm`; a busca pública e o detalhe de uma oportunidade dela não
    têm `editadoEm`, `versao` nem o e-mail do responsável, em nenhum nível.
  - Componente — "RS-48: a janela de aprovação mostra o e-mail do responsável como não
    confirmado, em texto": o rótulo "E-mail informado no cadastro (não confirmado)" e o e-mail
    aparecem, e não há elemento `a` com `mailto:`.
  - Componente — "RS-48: a janela de aprovação mostra o aviso de nome repetido": com o aviso na
    resposta, o texto aparece junto do nome; sem ele, não aparece.
  - Componente — "RS-48: a lista do ADMIN avisa a edição feita depois da aprovação": organização
    `APROVADA` em 2026-12-01 e editada em 2026-12-02 mostra "Editada depois da aprovação em
    02/12/2026"; a nunca editada, a editada antes da aprovação e a `PENDENTE` editada não mostram.
  - Service (cidade do IBGE) — "RS-48: com inscrição aceita, a mesma cidade em outra grafia não
    é alteração, e outra cidade responde 409": com "Recife", PE e o código gravados e uma
    inscrição `ACEITA`, a edição com `recife`, com `RECIFE` e com ` Recife `, todas com PE, e
    outro número de vagas é aceita, e a cidade, a UF e o código gravados não mudam; com "Olinda"
    e PE, com "Recife" e PB e com "Xyzópolis" e PE, lança o conflito, com a mensagem exata da
    trava, e nada é gravado, nem `editadaEm`.
  - Service (cidade do IBGE; pergunta A) — "RS-48: oportunidade antiga com inscrição aceita
    salva sem mudar a cidade e continua sinalizada": com "Recife 2", PE e o código nulo gravados
    e uma inscrição `ACEITA`, a edição que envia "Recife 2" e PE (e também `recife 2`, de mesma
    chave) e muda as vagas é aceita; o texto gravado continua "Recife 2", o código continua
    nulo e `cidadeForaDaLista` continua verdadeiro. A edição que envia "Recife" e PE, a
    correção, lança o conflito da trava, e nada é gravado.
  - Service (cidade do IBGE) — "RS-48: inscrição pendente ou recusada não trava a correção da
    cidade antiga": a mesma oportunidade, só com inscrições `PENDENTE` e `RECUSADA`, aceita
    "Recife" e PE e grava "Recife" com o código.
  - Controller (cidade do IBGE) — "RS-48, RS-57: a lista do ADMIN e a consulta de análise trazem
    cidadeForaDaLista, calculada no servidor": com uma organização gravada pelo repositório com
    "Recife 2", PE e o código nulo e outra cadastrada pela API com "Recife" e PE, o item da
    primeira em `GET /api/organizacoes` e a consulta de análise dela trazem `cidadeForaDaLista`
    verdadeiro, e os da segunda, falso; a aprovação da primeira, com as conferências e a
    `versao`, responde 200 (o aviso não impede a decisão).
  - Componente (cidade do IBGE) — "RS-48: a lista e a janela do ADMIN avisam a cidade fora da
    lista do IBGE": com `cidadeForaDaLista` verdadeiro, "Cidade fora da lista do IBGE." aparece
    junto da cidade, na lista e na janela; com falso e com o campo ausente, não aparece; em
    nenhum dos casos há "verificada" junto da cidade, nem campo ou botão que altere a cidade.
  - Revisão — o e-mail do responsável só existe no DTO de saída da consulta de análise; a lista,
    a aprovação, a rejeição e o histórico usam DTOs sem ele; o caminho da consulta de análise tem
    regra de perfil na configuração de segurança. Na cidade pela lista do IBGE: a trava é
    decidida antes da regra do campo e da conferência na lista; no caminho sem alteração, nenhum
    campo de cidade é atribuído; nenhum DTO de entrada de operação do `ADMIN` tem cidade, UF nem
    código.

### Entrada de dados e banco

#### RS-16

**Toda entrada validada no backend, com limites.**

- Todo DTO de entrada tem Bean Validation e é recebido com `@Valid`. Parâmetros de busca e de
  paginação também são validados.
- Todo texto tem tamanho máximo; números, datas e listas de valores têm faixa. Valem os limites do
  [vocabulário](02-requisitos.md#vocabulário-do-domínio), incluídos os que esta fase definiu e a
  PA-3 levou para lá: `email` com até 254 caracteres, só ASCII; `cidade` de 2 a 80 caracteres, no
  cadastro da organização e na oportunidade (o filtro `cidade` da busca e o `termo` das sugestões
  de cidade saíram na busca ampliada, 2026-12-05; desde 2026-12-06, a cidade é um município da
  lista do IBGE, pelo bloco "Cidade pela lista do IBGE", abaixo); `link` com até 255
  caracteres; `senha` conforme o RS-02; na denúncia (RF-31), `motivo` da lista do vocabulário,
  `comentario` com até 500 caracteres e, na decisão, `situacao` só `ARQUIVADA` ou `RETIRADA`; na
  aprovação de organização (RF-08, fatia 2), `conferencias` com pelo menos um valor da lista
  "Conferência da aprovação" do vocabulário (quatro valores desde 2026-12-03), `observacao` de 10
  a 500 caracteres, contados sem os espaços das pontas, e `versao` obrigatória, número inteiro
  (RS-15). Versão bem formada, mas diferente da gravada, não é entrada inválida: responde 409.
- O e-mail é sempre **normalizado** antes de ser gravado e comparado: sem espaços nas pontas e em
  minúsculas. Normalizar não remove acentos nem troca caracteres.
- O e-mail só é **validado** (formato, até 254 caracteres, só ASCII) onde ele é definido: no
  cadastro, já que não muda depois (RF-05). O DTO de login **não** valida o formato do e-mail:
  qualquer e-mail que não leve a uma conta recebe o 401 genérico do RS-03, nunca 400.
- A busca por e-mail é exata: variação de maiúsculas encontra a mesma conta, e variação com acento
  não encontra conta nenhuma.
- A coluna `usuario.email` usa o agrupamento `utf8mb4_bin`, que compara byte a byte, e só aceita
  minúsculas (`chk_usuario_email_minusculo`, [er.md](04-uml/er.md)). O padrão do MySQL 8 ignoraria
  acentos, e o `utf8mb4_0900_as_ci` ignoraria largura e formas de compatibilidade do Unicode
  (`ｍaria@` encontraria `maria@`), o que daria contadores novos do RS-04 contra a mesma conta.
- Entrada inválida responde 400, no formato de erro do RS-23 com a lista `campos`, e nada é
  gravado. Vale também para parâmetro de consulta inválido, como `texto` fora de 2 a 80
  caracteres, e, desde a Fase 7 (2026-12-06, F7-8), para o valor do corpo que o leitor de JSON
  não converte para o tipo do campo (a regra está no RS-23).

**Nome da categoria (fatia 3; decisão do usuário em 2026-12-03, itens 2, 5 e 13 de
[`cenarios/fatia-3.md`](cenarios/fatia-3.md)).** O nome é normalizado antes de ser validado e
gravado, e o nome repetido é conferido por uma chave tirada dele (item "Chave de unicidade"). Sem
a normalização, "Inclusão digital " e "Inclusão digital" seriam gravados como nomes diferentes. Ao criar e ao renomear, o servidor aplica ao nome recebido, nesta ordem:

| Passo | O que faz | Caracteres |
|---|---|---|
| 1 | troca por espaço comum (U+0020) | tabulação e quebras de linha (U+0009 a U+000D e U+0085) e os espaços do Unicode: U+00A0, U+1680, U+2000 a U+200A, U+2028, U+2029, U+202F, U+205F e U+3000 |
| 2 | remove | os demais caracteres de controle e todos os de formato (categorias Unicode `Cc` e `Cf`), entre eles U+00AD, U+061C, U+200B a U+200F, U+202A a U+202E, U+2060 a U+2064, U+2066 a U+2069 e U+FEFF; e os que não são dessas categorias, mas também não têm desenho: U+034F, U+115F, U+1160, U+17B4, U+17B5, U+180B a U+180D, U+180F, U+2800, U+3164, U+FFA0, U+FE00 a U+FE0F e U+E0100 a U+E01EF |
| 3 | apara as pontas e reduz espaços seguidos a um | U+0020 |

- **Teto no valor bruto, antes de normalizar** (correção do usuário em 2026-12-03). O `nome`
  recebido tem no máximo 200 caracteres, conferidos pelo Bean Validation do DTO (`@Size(max =
  200)`) **antes** de qualquer passo da tabela: com 201 ou mais, a resposta é 400 no campo
  `nome`, com a mensagem de tamanho, e a normalização não roda sobre esse valor. O servidor não
  limita o tamanho de um corpo JSON (o limite do Tomcat só vale para formulário), e a
  normalização percorre o texto inteiro: sem o teto, um nome de milhões de caracteres ocuparia o
  servidor. O teto é maior que 60 porque o valor bruto pode trazer espaços e caracteres que a
  normalização tira. Consequência para quem implementa: a normalização **não** fica no
  construtor do DTO, que roda antes da validação (é o que o `OrganizacaoRequest` faz ao aparar);
  roda depois dela, como a observação da aprovação, cujo tamanho final é conferido no service.
- **Normalização em tempo linear** (mesma correção). Cada passo é uma troca feita com uma classe
  de caracteres simples, com no máximo um quantificador sobre a própria classe. Nenhuma expressão
  regular da normalização, nem a da conferência da letra, tem quantificador dentro de grupo
  quantificado, nem alternativas que casem o mesmo texto. Um laço de índices, como o do
  `UsuarioService.aparar`, também atende. O tempo cresce na proporção do tamanho do texto, que o
  teto limita a 200: não existe entrada que faça a expressão retroceder sem fim (ReDoS).
- **O que vale depois de normalizar.** O resultado é o que se valida e se grava (dele sai a chave que se compara), e é
  o nome que as respostas devolvem: de 3 a 60 caracteres e **ao menos uma letra** (categoria
  Unicode `L`, de qualquer alfabeto, com ou sem acento). Nome vazio depois de normalizado, fora
  do tamanho ou sem letra responde 400 no campo `nome`, e nada é gravado (os textos estão em
  RF-09 / CA-15). U+115F, U+1160, U+3164 e U+FFA0 estão no passo 2 porque o Unicode os classifica
  como letras: sem removê-los, um nome em branco passaria na regra da letra.
- **Um lugar só.** A normalização fica no servidor, numa única função, usada pela criação e pela
  renomeação. Não troca letras, não tira acentos e não muda maiúsculas. A tela espelha só os
  espaços, o tamanho e a letra (RS-17) e envia o nome como foi digitado.
- **Chave de unicidade (decisão do usuário em 2026-12-03, depois de testar a fatia; RF-09 /
  CA-19).** O nome repetido é conferido por uma chave calculada no servidor, numa única função
  (`CategoriaService.chaveDe`), sobre o nome já normalizado: decomposição NFD, retirada das marcas
  (`\p{M}`), minúsculas (`Locale.ROOT`) e **só as letras** (`\p{L}`), sem dígitos, espaços,
  pontuação nem símbolos. "Inclusão digital", "InclusaoDigital", "inclusao-digital", "INCLUSÃO
  DIGITAL!", "Inclusão.Digital", "Inclusão digital 2" e "Inclusão Digital 2026" têm a chave
  "inclusaodigital". Compara chaves inteiras, não trecho contido: com "Educação" (chave
  "educacao"), "Educação financeira" (chave "educacaofinanceira") é aceita. A chave fica em
  `categoria.chave` (`VARCHAR(180)`, porque a decomposição pode alongar letras como as do hangul),
  com o índice único `uk_categoria_chave`; nunca vem do pedido (RS-12) nem sai em resposta
  (RS-22). A consulta anterior à gravação (`findByChave`) responde 409 com `Já existe a categoria
  "<nome gravado>".`, exibido como texto (RS-20). As duas expressões de `chaveDe` são classes de
  caracteres simples, sobre um nome de até 60 caracteres.
- **O que não cobre.** A lista do passo 2 é fechada (CT-4), e letra parecida de outro alfabeto,
  como o "о" cirílico no lugar do "o" latino, não é tratada: o usuário deixou para depois. Até
  a fatia 3, a regra valia só para o nome da categoria; desde a fatia 4, vale também para os
  campos do bloco "Textos da oportunidade e nome da organização", abaixo. Os limites estão no
  RR-24 e no RR-25.
- **A chave única decide a corrida pelo nome.** Dois pedidos com o mesmo nome que chegam juntos
  passam os dois pela consulta da chave (`findByChave`), e o banco recusa o segundo
  (`uk_categoria_chave`; a `uk_categoria_nome` continua como segunda barreira). Essa recusa
  responde 409 com "Já existe uma categoria com este nome.", sem o nome, porque depois da recusa
  do banco a transação não pode mais ler a categoria existente; nunca 500, ao criar e ao renomear; a categoria fica como estava e nenhum registro é
  acrescentado ao histórico (RS-23, RS-49; RF-09 / CA-16). Para isso a gravação é enviada ao
  banco dentro da operação (`saveAndFlush`), como o `UsuarioService` já faz com o e-mail: a
  falha que só aparecesse no fim da transação escaparia da conversão.
- **Motivo.** Ao renomear e ao remover, o `motivo` é validado **como veio**, sem aparar nem
  normalizar: obrigatório, de 10 a 500 caracteres, com as regras do motivo da rejeição de
  organização (`@Size(max = 500)` no valor bruto). O teto de 500 já vale para o texto recebido,
  e nenhuma expressão regular roda sobre ele (RS-49).

**Textos da oportunidade e nome da organização (fatia 4; decisão do usuário em 2026-12-03, itens
6, 20, 21 e 22 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md)).** Só o nome da categoria era
normalizado. Um título feito de U+00A0 ou U+200B virava cartão em branco, U+202E exibia o texto
ao contrário, e "Defensoria Pública de PE" com um espaço invisível escapava do aviso de nome
repetido. A normalização da categoria (os três passos da tabela acima, pela mesma função) passa a
valer para mais quatro campos, e a descrição da oportunidade ganha uma regra própria:

| Campo | Onde é definido | Teto no valor bruto | O que o servidor aplica | O que vale depois |
|---|---|---|---|---|
| `titulo` da oportunidade | RF-11, RF-13 | 200 | passos 1, 2 e 3 | 5 a 120 caracteres e ao menos uma letra |
| `local` da oportunidade | RF-11, RF-13 | 400 | passos 1, 2 e 3 | 5 a 200 caracteres e ao menos uma letra, quando a modalidade pede o local (RF-11 / CA-7) |
| `cidade` da oportunidade | RF-11, RF-13 | 200 | passos 1, 2 e 3; depois, o apóstrofo tipográfico vira o comum | 2 a 80 caracteres, ao menos uma letra e só letras, espaço, hífen e apóstrofo |
| `nome` da organização | RF-03, RF-07 | 200 | passos 1, 2 e 3 | 2 a 120 caracteres e ao menos uma letra |
| `descricao` da oportunidade | RF-11, RF-13 | 2000 | só o passo 2 | 20 a 2000 caracteres |

- **A mesma ordem da categoria.** O teto do valor bruto é conferido pelo Bean Validation do DTO
  **antes** de qualquer passo: acima dele, a resposta é 400 no campo, e a normalização não roda
  sobre esse valor. Depois vem a normalização, e o tamanho e a letra são conferidos sobre o
  resultado, que é o que se grava e o que as respostas devolvem. Vazio depois de normalizado,
  fora do tamanho ou sem letra responde 400 no campo, e nada é gravado. Os números dos tetos são
  decisão técnica (CO-3): 200, o da categoria, onde o máximo do campo é menor que isso; o dobro
  do máximo no `local`; e o próprio máximo na `descricao`, de que nada é aparado. Consequência
  para quem implementa: no nome da organização, o aparo sai do construtor do
  `OrganizacaoRequest`, que roda antes da validação, e a normalização passa a rodar depois dela,
  como na categoria.
- **Uma função só.** É a função de normalização da categoria, sem cópia: laço por pontos de
  código, sem expressão regular, em tempo linear sobre um texto que o teto limita. Não troca
  letras, não tira acentos e não muda maiúsculas. A tela espelha os espaços, o tamanho, a letra
  e a regra da cidade (RS-17) e envia o texto como foi digitado.
- **Cidade.** Depois de normalizada, a cidade da oportunidade só tem letras (categoria Unicode
  `L`, com ou sem acento), espaço, hífen (U+002D) e apóstrofo, o comum (U+0027) ou o tipográfico
  (U+2019), que o teclado do celular põe sozinho (regra "Cidade" do vocabulário; RF-11 / CA-11).
  "Embu-Guaçu", "Santa Bárbara d'Oeste" e "Santa Bárbara d’Oeste" passam; "Recife 2", "Rec.",
  "81 99999-0000" e "PIX: Recife" respondem 400 no campo `cidade`, com a mensagem de RF-11 /
  CA-11, ao publicar e ao editar, e nada é gravado. **O U+2019 aceito é trocado por U+0027 antes
  de gravar** (CO-3): fica uma grafia só no banco, "Santa Bárbara d'Oeste", e é ela que as
  respostas devolvem. É a única troca de caractere além dos espaços, e só neste campo: título,
  local e nome da organização guardam o apóstrofo como veio. A troca nasceu por causa das
  sugestões de cidade, que o banco agrupava pelo agrupamento da coluna, que ignora acento e
  maiúscula mas não iguala os dois apóstrofos; a chave de comparação já os trata como iguais,
  porque descarta os dois. **Revisto na busca ampliada (2026-12-05):** as sugestões e o filtro
  `cidade` saíram (RS-09), e com eles a troca feita no valor do filtro; a troca no valor gravado
  continua, para ficar uma grafia só no banco, que é a que o `texto` da busca compara (RS-18).
  O `texto` que a pessoa digita recebe a mesma troca, sem ser gravado: depois da conferência do
  tamanho e antes da separação em palavras (passo 3 do item "Texto da busca pública", abaixo;
  RF-15). A cidade do cadastro da organização fica fora desta fatia, como pendência registrada
  no PR (RR-25). **Revisto em 2026-12-06:** a pendência foi atendida, e a cidade passa a ser
  conferida na lista de municípios, na organização e na oportunidade (bloco "Cidade pela lista
  do IBGE", abaixo). A regra deste item continua, como passo anterior à lista.
- **Descrição da oportunidade.** Só o passo 2: saem os caracteres de controle e de formato e os
  sem desenho da lista, entre eles as marcas de direção. **Tabulação, quebras de linha e espaços
  ficam como vieram**: os caracteres do passo 1 não são trocados, e o passo 3 não roda, para os
  parágrafos continuarem. O mínimo de 20 é conferido **depois** da retirada, para vinte
  caracteres invisíveis não valerem como descrição. A descrição da organização não entra nesta
  decisão (RR-25).
- **Chave de comparação** (regra "Chave de comparação" do vocabulário; CO-7). Onde um destes
  textos é comparado com outro, a comparação usa uma chave tirada do texto já normalizado: sem
  acentos, em minúsculas e **só com letras e números** (categorias Unicode `L` e `Nd`), sem
  espaços, pontuação nem símbolos. "Coletivo Travessia", "COLETIVO TRAVÉSSIA" e
  "Coletivo-Travessia" têm a mesma chave; "Turma 1" e "Turma 2", não. É a chave do item "Chave
  de unicidade", acima, com uma diferença só: **mantém os dígitos**. Só a chave da categoria os
  ignora (RF-09 / CA-19, decisão anterior do usuário), e não há terceira variante. Os passos
  comuns (decomposição, retirada das marcas, minúsculas) não são copiados; como as duas chaves
  dividem o código, e onde ele mora, é da Fase 3. A chave de comparação entra em três
  comparações novas: o título repetido (item seguinte), o aviso de nome repetido
  ([RS-48](#rs-48)) e a trava do nome ([RS-35](#rs-35)), estas duas com a chave calculada dos
  dois lados. Nunca vem do pedido (RS-12) nem sai em resposta (RS-22).
- **Título de mesma chave na mesma organização responde 409** (item 21; RF-11 / CA-13). Ao
  publicar e ao editar, se a organização da sessão já tem **outra** oportunidade disponível,
  aberta ou encerrada, cujo título tem a mesma chave de comparação, a resposta é 409, no formato
  do RS-23, com a mensagem de RF-11 / CA-13, que cita o título já gravado, exibido como texto
  (RS-20), e nada é gravado. Como o número faz parte da chave, "Curso gratuito de informática
  básica — turma 2" convive com "Curso gratuito de informática básica". Na edição, a própria
  oportunidade não conta. A removida não conta. A de outra organização nunca conta nem é citada:
  a consulta é sempre pela organização da sessão (RS-11, RS-12). É a resposta ao reenvio depois
  de a rede cair com o primeiro pedido já gravado (item 3 dos cenários) e às cópias feitas para
  ocupar a busca. **O banco decide a corrida:** dois pedidos da mesma organização com o mesmo
  título, chegando juntos (clique em dobro, duas abas), passam os dois pela consulta, e uma
  restrição única do banco recusa o segundo; essa recusa responde 409 com a mensagem genérica de
  RF-11 / CA-13, sem o título, e nunca 500 (RS-23): termina com um 201, um 409 e uma
  oportunidade só. Como a restrição vale só entre as não removidas da mesma organização, a forma
  dela é do `er.md`; a gravação é enviada ao banco dentro da operação, como no nome da
  categoria. Não há teto de oportunidades por organização: ficou para depois (RR-3).
- **Teto de 1 ano para prazo e início** (item 20; regra "Prazo e início" do vocabulário; RF-11 /
  CA-12). No service, com o relógio injetado, no fuso de Brasília, como no RS-34: o `prazo` vai
  até a data de hoje mais 1 ano, e o `inicio`, até o fim desse mesmo dia. Com o relógio em
  2026-12-01 às 10:00, o prazo 2027-12-01 e o início 2027-12-01 às 23:59 são aceitos, e o prazo
  2027-12-02 e o início 2027-12-02 às 00:00 respondem 400 no campo (`prazo` ou `inicio`), com
  as mensagens de RF-11 / CA-12, e nada é gravado. Vale ao publicar e ao editar. Não muda a
  P-15: a recusa de início no passado continua valendo só na publicação (RF-11 / CA-8). (A
  P-15 foi ajustada na Fase 7 pelo piso da edição, no item seguinte.)
- **Piso do início na edição** (Fase 7, 2026-12-06, F7-2; decisão do usuário, que ajusta a
  P-15). Na edição, o início no passado continua aceito, para a organização poder corrigir a
  data, mas deixa de não ter fundo: o `inicio` enviado não pode ser anterior ao dia de
  `criadaEm`, a data da publicação, que o servidor grava e nunca muda (RS-48). A comparação é
  por dia, como a do teto (FV-2): com `criadaEm` em 2026-12-01 às 10:00, o início 2026-12-01 às
  00:00 é aceito, e o 2026-11-30 às 23:59 responde 400 no campo `inicio`, com a mensagem do
  critério do piso em RF-11, e nada é gravado. A conferência fica no service, junto da do teto
  e antes da trava com inscrição aceita (RS-48).
  - **O `inicio` igual ao gravado não passa pelo piso** (FV-3). É dado que já está no banco,
    não mudança. Sem isso, a oportunidade que já tem início anterior à publicação (possível até
    aqui, pela P-15) e inscrição aceita não salvaria mais vagas nem prazo: o piso recusaria o
    valor de sempre, e a trava recusaria qualquer outro. É o caso da cidade antiga, que o
    usuário já decidiu assim (RS-57, pergunta A). Qualquer `inicio` diferente do gravado passa
    pelo piso.
  - **Nada fora da faixa do banco chega à gravação.** O `DATETIME` do MySQL vai do ano 1000 ao
    9999. Antes, `-999999999-01-01T00:00` passava pela edição e quebrava na gravação, com 500,
    e os anos 0001 a 0999 podiam ser gravados e aparecer na busca pública. Com o piso e o teto,
    todo `inicio` novo fica entre o dia de `criadaEm` e hoje mais 1 ano, na edição, e entre
    agora e hoje mais 1 ano, na publicação; o `prazo`, entre hoje e hoje mais 1 ano, nas duas.
    `-999999999-01-01T00:00`, `0001-01-01T00:00`, `0999-12-31T23:59` e `+999999999-12-31T23:59`
    respondem 400 no campo `inicio`, nunca 500. Nenhuma dessas conferências soma nem subtrai
    sobre o valor recebido: os limites saem do relógio e de `criadaEm` (como no RS-34).
- **Formatos alternativos em campo de data** (Fase 7, 2026-12-06, F7-8 e F7-10). O leitor de
  JSON aceita, em campo de data, além do texto ISO (`"2008-12-02"`), um número e um vetor
  (`[2008,12,2]`), e aceita ano fora do calendário comum (`"+999999999-12-31"`); levantado nos
  casos de abuso da Fase 7. O Tsugira não proíbe esses formatos, o que pediria configuração
  própria do leitor: a regra é que **a data lida, venha no formato que vier, passa pelas mesmas
  conferências** da data em texto (idade, no RS-34; piso e teto de `prazo` e de `inicio`,
  acima), que não dependem do formato. O que o leitor não consegue ler (`"2026-02-30"`,
  `"31/12/2000"`, `"+1000000000-01-01"`) responde 400 no campo, pela regra do corpo ilegível do
  RS-23. Em nenhum dos casos a resposta é 500, e nenhum formato dá a um menor de 18 anos uma
  conta. A tela só envia o texto ISO.
- **Parâmetro de consulta inválido responde 400 com `campos`** (item 22). O tratador global
  devolve a lista `campos`, com o nome do parâmetro, também quando o erro é de parâmetro de
  consulta ou de caminho: valor fora da regra (`texto` com 1 ou com 81 caracteres; até a busca
  ampliada, também `cidade`, que deixou de ser parâmetro) e valor que
  não converte para o tipo esperado (`publicoPrioritario=XYZ`, `categoriaId=abc`). A mensagem é
  fixa, em português, sem o texto da exceção, que traz nome de classe e de tipo (RS-23). A tela
  da busca ignora o valor inválido que vem do endereço, como já faz com `pagina=abc`; quem
  decide é a API. Desde a Fase 7 (F7-9), `page` acima do teto entra na mesma regra, com
  `campos.page` (RS-26).

**Mensagem da inscrição (fatia 5; decisão do usuário em 2026-12-04, item 14 de
[`cenarios/fatia-5.md`](cenarios/fatia-5.md)).** A `mensagem` (RF-19, RF-21) é texto livre lido
pela organização e só tinha o máximo de 500: U+202E exibia o texto ao contrário, e U+200B fazia
uma mensagem em branco. Ela passa a seguir a regra da descrição da oportunidade, pela mesma
função, na inscrição e na edição:

- **Teto de 500 no valor bruto**, conferido pelo Bean Validation do DTO antes de qualquer passo:
  com 501 ou mais, a resposta é 400 no campo `mensagem`, com a mensagem de RF-19 / CA-3, e nada
  é gravado nem alterado. É o próprio máximo, porque nada é aparado (IN-1).
- **Só o passo 2** da tabela: saem os caracteres de controle e de formato e os sem desenho da
  lista, entre eles as marcas de direção. Tabulação, quebras de linha e espaços ficam como
  vieram. O resultado é o que se grava e o que as respostas devolvem, à pessoa e à organização.
- **Vazia vira ausente.** Se, depois do passo 2, não sobra nenhum caractere além dos do passo 1
  (espaços, tabulações e quebras de linha), a mensagem é gravada como nula, igual à da inscrição
  sem mensagem. A resposta é 201 na inscrição e 200 na edição, nunca 400: a mensagem é opcional
  (RF-19 / CA-3; IN-1).
- A tela envia o texto como foi digitado ou colado, sem cortar; o contador de caracteres é
  critério de tela (RF-19).

**Texto da busca pública (2026-12-05; pedido do usuário; revisto no mesmo dia com a busca
ampliada, itens 5, 11, 14, 18, 21 e 22 de
[`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)).** `GET /api/oportunidades` aceita o
parâmetro opcional `texto` (RF-15, UC-10), procurado nos campos da lista fechada do RS-18. O
servidor o trata **nesta ordem**, e nenhum passo roda antes do anterior:

1. **Aparar as pontas.** Uma passada só pelo texto, sem expressão regular; os espaços das pontas
   não contam para o tamanho. Não há teto separado no valor bruto: ao contrário do corpo JSON, o
   valor de um parâmetro de consulta chega limitado pelo tamanho máximo da linha da requisição
   do servidor (a conferir o número na versão em uso).
2. **Conferir o tamanho, de 2 a 80 caracteres, antes de qualquer outra coisa.** Com 1 caractere,
   a resposta é 400 com `campos.texto` e a mensagem "Digite pelo menos 2 letras ou apague o
   campo."; com 81 ou mais, 400 com `campos.texto` e "Use no máximo 80 letras.", como no item
   "Parâmetro de consulta inválido", acima. Nenhuma separação, nenhuma consulta ao dicionário e
   nenhuma consulta ao banco é feita. As duas mensagens são fixas e **não repetem o valor
   enviado**, nem no campo nem em outra parte do corpo (RS-23). Com 2 e com 80, a busca é feita.
   É este passo que limita o custo dos seguintes: um texto de vários KB para aqui (item 22).
3. **Separar em palavras.** Só depois do passo 2, numa passada só, caractere a caractere, sem
   expressão regular: espaço e pontuação separam (o que conta como pontuação é critério de
   RF-15). Com 80 caracteres, saem no máximo 40 palavras. **Depois da conferência do tamanho e
   antes de separar** (acrescentado em 2026-12-05, na rodada 1 do `/gate`), o apóstrofo
   tipográfico (U+2019) do texto é trocado pelo comum (U+0027): a cidade é gravada só com o
   comum (item "Cidade", acima), e sem a troca o `d’Oeste` que o teclado do celular escreve não
   achava "Santa Bárbara d'Oeste". É a troca de um caractere por outro, sem expressão regular:
   o tamanho não muda, e o texto recusado no passo 2 nunca passa por ela. Título, descrição e
   nomes guardam o apóstrofo como veio; achar também o que foi gravado com o tipográfico é da
   consulta (RS-18).
4. **Descartar o que não é procurado** (itens 5 e 11). Palavras de ligação e de intenção ("de",
   "quero", "preciso", "procuro", "gratuito"...) e a sigla de UF, esta só quando há outra
   palavra. As listas são fixas, do servidor, e comparadas por igualdade; quais palavras elas
   têm é critério de RF-15. A única palavra do texto nunca é descartada.
5. **No máximo 5 palavras chegam à consulta** (item 18). Da 6ª em diante, depois do descarte, a
   palavra é ignorada **sem erro**: a resposta é 200, com o resultado das 5 primeiras. É o teto
   que limita a consulta: 5 palavras contra os campos do RS-18 (RR-3).

O que vale em todos os passos:

- **Nenhuma expressão regular sobre o texto do cliente, além de `\p{M}`.** Para comparar com as
  listas do passo 4 e com o dicionário, a palavra passa a minúsculas e perde os acentos. A única
  expressão regular que toca o texto é a classe fixa `\p{M}`, que tira as marcas de acento
  depois da decomposição, sobre um texto que já passou pelo passo 2. Nenhuma outra roda sobre
  ele, e nenhuma expressão regular é montada com ele, no servidor ou no banco (RS-18).
- **Dicionário de sinônimos.** Fica no backend, num arquivo próprio do repositório, com teste
  (RS-33). A palavra é comparada com ele pelo começo, só quando tem 3 letras ou mais (item 11:
  com 2, "pe" viraria "periferia"). O que ele devolve é valor do servidor, nunca o texto do
  cliente: um código de público ou uma categoria que existe. A entrada que aponta para
  categoria renomeada ou removida é ignorada, sem erro, e o nome da categoria continua
  procurado sempre (item 14). O dicionário não muda o que a consulta pode comparar (RS-18).
- **Vazio depois de aparado, ou só com palavras descartadas.** As duas situações contam como
  texto vazio. Tratar o vazio como ausente ou responder 400 é critério de RF-15, em
  `02-requisitos.md`: para a segurança, as duas respostas servem.
- **O parâmetro `cidade` saiu** (item 21). `GET /api/oportunidades` não o lê mais: enviado, é
  ignorado, como qualquer parâmetro que a operação não conhece, não responde 400 e não chega à
  consulta (BA-4). A cidade é procurada pelo `texto`. Ficam `categoriaId` e
  `publicoPrioritario`, combinados com o texto por E.
- **Na tela.** O valor inválido que vem do endereço (`?texto=a`) é ignorado, e `?cidade=` de um
  endereço antigo também; o que o campo confere antes de buscar, e quando mostra as duas
  mensagens do passo 2, é critério de RF-15 (RS-17). O texto vindo do endereço é exibido como
  texto, nunca como HTML (RS-20). O que fica no endereço está no RS-33.

**Cidade pela lista do IBGE (2026-12-06; decisões do usuário sobre os itens 1, 2, 4, 10, 16 e 20
e as perguntas A e D de [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md)).** A regra
"Cidade" muda antes do código: a cidade deixa de ser texto livre e passa a ser um município da
lista do [RS-57](#rs-57). Vale para a `cidade` da organização, no cadastro (RF-03) e na edição do
perfil (RF-07, UC-14), e para a da oportunidade, ao publicar e ao editar (RF-11, RF-13). O pedido
continua só com `cidade` e `uf`. O servidor trata a `cidade` **nesta ordem**, e nenhum passo roda
antes do anterior:

1. **Teto de 200 no valor bruto**, pelo Bean Validation do DTO: acima dele, a resposta é 400 no
   campo `cidade`, e o valor não é normalizado nem levado à lista.
2. **Normalização**, pela função de sempre: passos 1, 2 e 3 da tabela, e o apóstrofo tipográfico
   vira o comum.
3. **Trava e dado antigo, só na edição.** Com inscrição aceita, quem decide é a trava do
   [RS-48](#rs-48): 409 ou cidade intocada, e os passos 4 e 5 não rodam. Sem ela, vale o item
   "Dado antigo sem mudança", abaixo.
4. **Regra do campo**, a do item "Cidade", acima: 2 a 80 caracteres, ao menos uma letra e só
   letras, espaço, hífen e apóstrofo. Fora dela, 400 no campo `cidade`, sem consultar a lista.
5. **Conferência na lista.** A chave de comparação do texto normalizado é procurada, por
   igualdade, entre os municípios da `uf` enviada (RS-57). Achou: são gravados o código e o
   **nome da lista**, não o texto digitado. Não achou: 400 no campo `cidade`, e nada é gravado.

O que vale em todos os passos:

- **A cidade da organização entra na regra** (item 10; RR-25 c). Até aqui só a cidade da
  oportunidade era normalizada e conferida; a da organização aceitava número e símbolo. Ela
  passa pelos mesmos cinco passos, pela mesma função, no cadastro e na edição do perfil, que
  continua sendo o `PUT` de sempre: não existe operação só para corrigir a cidade, que escaparia
  da `versao`, do `editadoEm` e da volta de `REJEITADA` a `PENDENTE` (RS-15, RS-48). Como no
  nome (fatia 4), a normalização roda depois do teto, e não no construtor do DTO.
- **O que se grava vem da lista** (itens 2 e 4). `cidade` e código saem sempre da mesma linha
  da tabela `municipio`: `recife`, `RECIFE` e `Santa Barbara d’Oeste` são gravadas como "Recife"
  e "Santa Bárbara d'Oeste". Acaba a cidade com uma grafia por organização, e a letra parecida
  de outro alfabeto (RR-24) deixa de passar neste campo: a chave dela não está na lista. Um
  ponto só faz a conferência, usado pelo service da organização e pelo da oportunidade.
- **Mesmo 400 para a cidade que não existe e para a de outra UF** (item 4). "Xyzópolis" com PE
  e "Salvador" com PE respondem o mesmo corpo: mesmo status, mesmo campo `cidade`, mesma
  mensagem (o texto é critério de RF-03 e RF-11). O servidor procura só dentro da UF enviada:
  não procura nas outras, não diz de que UF a cidade é e não sugere uma parecida. A mensagem é
  fixa e não repete o valor enviado (RS-23).
- **Dado antigo sem mudança** (pergunta A; item 1; IB-1 e IB-2). Organização ou oportunidade
  gravada antes desta etapa, cuja cidade a migração não casou, tem a cidade em texto e o código
  nulo (RS-57). Na edição de um registro assim, quando a `uf` enviada é a gravada e a chave da
  `cidade` enviada é igual à chave da cidade gravada, a `cidade` não passa pelo passo 4 e
  **nunca responde 400**: a lista é consultada pela chave, e, se o município existe, a cidade é
  corrigida ali (código e nome da lista); se não existe, a edição é aceita, cidade, UF e código
  ficam **como estavam**, o texto do pedido não substitui o gravado, e o registro continua
  sinalizado. A organização não perde a edição de vagas, prazo ou descrição por causa de uma
  cidade antiga. Cidade ou UF diferente da gravada segue os passos 4 e 5: resolve ou responde
  400. O atalho só existe na edição e só com o código nulo; no cadastro, na publicação e em
  registro que já tem código, a cidade resolve ou responde 400.
- **Na oportunidade `ONLINE`, a cidade é opcional** (pergunta D; IB-6). Com a modalidade
  `ONLINE`, `cidade` ausente, nula ou vazia depois de normalizada é gravada como nula, com o
  código nulo, sem erro, como a mensagem vazia da inscrição; preenchida, passa pelos passos 4 e
  5, como em qualquer modalidade. Em `PRESENCIAL` e `HIBRIDA` a cidade continua obrigatória:
  sem ela, 400 no campo `cidade`, e nada é gravado. A regra fica no service, que conhece a
  modalidade, como a do local (RF-11 / CA-7): a coluna anulável não é a regra. A `uf` continua
  obrigatória em todas as modalidades, e a cidade da organização também.
- **Custo com teto** (item 20). O teto de 200 vem antes de tudo; a normalização e a chave são
  as funções que já existem, em tempo linear; a comparação é de igualdade, só com os municípios
  de uma UF. Não há comparação aproximada, `LIKE`, expressão regular nem sugestão (RS-57).
- **Na tela.** A lista do navegador e a escolha no combobox são conforto (RS-17): quem decide é
  a API. Textos, ordem dos campos e mensagens são critério de RF-03, RF-07, RF-11 e RF-13.

**Protege:** RF-01 (CA-3), RF-03 (CA-2), RF-07 (CA-4), RF-08 (CA-3), RF-09 (CA-3, CA-11, CA-14 a
  CA-16), RF-11 (CA-3, CA-4), RF-13 (CA-3), RF-15 (CA-7), RF-19 (CA-3), RF-21 (CA-3), RF-24
  (CA-5), RF-31 (CA-2, CA-11); na fatia 4, também RF-03 (CA-13), RF-07 (CA-6), RF-08 (CA-21),
  RF-11 (CA-10 a CA-13), RF-13 e RF-15 (CA-13). (O RF-15 / CA-8, das sugestões de cidade, saiu
  desta lista na busca ampliada.) Na cidade pela lista do IBGE, também os critérios da cidade
  de RF-03, RF-07, RF-11 e RF-13, a escrever em `02-requisitos.md`.

**Verificação:**

  - Controller — "RS-16: responde 400 e nada é gravado", para cada DTO, com um valor abaixo do
    mínimo e um acima do máximo de cada campo.
  - Repository — "RS-16: o e-mail só encontra a conta na forma gravada (acento e largura cheia não
    encontram)"; "RS-16: o banco recusa e-mail com maiúscula".
  - Controller — "RS-04: variante Unicode do e-mail não encontra a conta nem abre contador contra
    ela".
  - Controller — "RS-16: e-mail em maiúsculas é a mesma conta": o segundo cadastro responde 409 e
    o login responde 200.
  - Controller — "RS-16: e-mail com acento não encontra a conta": login com `mária@exemplo.com` e
    a senha de `maria@exemplo.com` responde 401, com o corpo do RS-03, e não 400.
  - Controller — "RS-16: o login não valida o formato do e-mail": e-mail vazio e e-mail sem `@`
    respondem o mesmo 401.
  - Controller — "RS-16: o cadastro recusa e-mail com acento": `mária@exemplo.com` responde 400.
  - Controller — "RS-16: filtro inválido responde 400".
  - Controller — a aprovação de organização: o teste do RS-15 que leva "RS-16" no nome.
  - Unidade (fatia 3) — "RS-16: a normalização do nome da categoria troca espaços, remove
    caracteres invisíveis, apara e reduz", parametrizado, com pelo menos um caractere de cada
    linha da tabela: "Inclusão digital" com tabulação, quebra de linha, U+00A0, U+2003 ou U+3000
    entre as palavras vira "Inclusão digital"; com U+0000, U+00AD, U+061C, U+200B, U+200D, U+200E,
    U+202E, U+2060, U+2066, U+FEFF, U+3164, U+2800 ou U+FE0F no começo, no meio de uma palavra e
    no fim, também; "  Educação" + U+200B + "   financeira " vira "Educação financeira" (o
    invisível sai antes de os espaços serem reduzidos); "ÁGUA e Luz" não muda; e o "о" cirílico
    continua no texto.
  - Unidade (fatia 3) — "RS-16: a normalização do nome da categoria termina em tempo curto com 200
    caracteres hostis": cada entrada de 200 caracteres é normalizada, e tem a letra conferida, em
    menos de 1 segundo: 200 espaços; 199 espaços e uma letra no fim; espaço e U+200B alternados;
    200 U+200B; 200 U+00A0; tabulação e U+202E alternados; e 100 pares de "a" e espaço. Uma
    expressão com retrocesso catastrófico não termina nesse prazo.
  - Controller (fatia 3) — "RS-16: nome de categoria acima de 200 caracteres no valor bruto
    responde 400 sem ser normalizado": "Ana" seguido de 198 espaços (201 caracteres) responde 400
    com o campo `nome`, ao criar e ao renomear, embora normalizado fosse "Ana", e nem categoria
    nem registro são gravados; com 197 espaços (200 caracteres), criar responde 201 e grava "Ana".
  - Controller (fatia 3) — "RS-16: nome de categoria com espaço a mais ou caractere invisível é o
    mesmo nome" (RF-09 / CA-14), parametrizado: com "Inclusão digital" gravada, criar "Inclusão
    digital " (espaço no fim), " Inclusão digital", "Inclusão  digital", o nome com U+00A0 entre
    as palavras, com U+200B depois de "Inclusão", com U+202E no começo e com U+3164 no fim
    responde 409 com `Já existe a categoria "Inclusão digital".`; renomear outra categoria para cada
    um deles, com motivo válido, também. A lista continua com uma só "Inclusão digital", e o
    histórico não ganha registro.
  - Controller (fatia 3) — "RS-16: o nome da categoria é gravado e devolvido normalizado": criar
    "  Educação" + U+200B + "   financeira " responde 201, com "Educação financeira" na resposta,
    em `GET /api/categorias` e no nome novo do registro `CRIADA` (RS-49).
  - Controller (fatia 3) — "RS-16: nome de categoria vazio, fora do tamanho ou sem letra depois de
    normalizado responde 400 e nada é gravado" (RF-09 / CA-15), parametrizado, ao criar e ao
    renomear: `"   "`, só U+200B, três U+3164, "Ab", " Ab ", "A" + U+200B + "b", 61 caracteres,
    "123" e "---". A resposta é 400 com o campo `nome`, e nem categoria nem registro são
    gravados. "Ana" e um nome de 60 caracteres são aceitos.
  - Repository (fatia 3) — "RS-16: o banco recusa nome de categoria repetido, com outra caixa, sem
    acento ou com o acento em forma decomposta" (MySQL real, porque quem compara é o agrupamento
    da coluna): com "Inclusão digital" gravada, gravar "INCLUSÃO DIGITAL", "Inclusao digital" e
    "Inclusão digital" escrito com "a" seguido de U+0303 falha pela chave única. É a segunda
    barreira; a da corrida é `uk_categoria_chave`, e o que dispensa converter o nome para a forma composta (CT-4).
  - Service (fatia 3) — "RS-23, RS-16: a corrida pelo nome da categoria vira conflito, não erro
    interno" (RF-09 / CA-16): com `findByChave` vazio e a
    gravação falhando pela chave única (no teste, o repositório simulado lança a violação de
    integridade), criar e renomear lançam o conflito com "Já existe uma categoria com este
    nome.", e nenhum registro é gravado no histórico.
  - Controller e Service (fatia 3) — os testes do RF-09 / CA-19: "InclusaoDigital",
    "inclusao-digital", "INCLUSÃO DIGITAL!", "Inclusão.Digital", "Inclusão digital 2" e "Inclusão
    Digital 2026" respondem 409 com `Já existe a categoria "Inclusão digital".`; com "Educação"
    gravada, "Educação financeira" é aceita; as seis categorias iniciais têm a chave do nome.
  - Revisão (fatia 3) — a normalização e a conferência da letra são um laço por pontos de código,
    sem expressão regular; as duas expressões de `chaveDe` são classes de caracteres simples, sem
    quantificador aninhado nem alternativas sobrepostas; uma função só para normalizar e uma só
    para a chave; a
    normalização roda depois da validação do teto de 200, e não no construtor do DTO; há uma
    função só, usada por criar e por renomear; o `motivo` não passa por expressão regular.
  - Unidade (fatia 4) — "RS-16: a descrição da oportunidade perde os caracteres invisíveis e
    mantém as quebras de linha": "Linha 1", duas quebras de linha e "Linha 2", com U+200B,
    U+202E e U+FEFF espalhados, volta sem os três e com as duas quebras; a tabulação e o U+00A0
    ficam onde estavam. "RS-16: a retirada dos invisíveis termina em tempo curto com 2000
    caracteres hostis": 2000 U+200B, e U+200B alternado com quebra de linha, em menos de 1
    segundo.
  - Controller (fatia 4) — "RS-16: título, local, cidade e nome da organização são gravados e
    devolvidos normalizados", parametrizado por campo: "  Curso" + U+200B + "   de informática "
    é devolvido como "Curso de informática" na resposta da publicação, na da edição, no detalhe e
    na busca; o mesmo padrão vale para o local e para a cidade, e para o nome no cadastro de
    organização e na edição do perfil de organização `PENDENTE`.
  - Controller (fatia 4) — "RS-16: título, local, cidade e nome da organização vazios, fora do
    tamanho ou sem letra depois de normalizados respondem 400 e nada é gravado", parametrizado
    por campo: só U+00A0, só U+200B, três U+3164, U+202E sozinho, "12345", "-----", um caractere
    a menos que o mínimo e um a mais que o máximo depois de normalizado. A resposta traz o campo
    em `campos`, e nem oportunidade nem organização são gravadas.
  - Controller (fatia 4) — "RS-16: texto acima do teto no valor bruto responde 400 sem ser
    normalizado": o título "Curso" seguido de 196 espaços (201 caracteres) responde 400 no campo
    `titulo`, embora normalizado fosse "Curso"; com 195 espaços (200 caracteres), a publicação é
    aceita e grava "Curso". Um caso para o local (401), um para a cidade (201), um para o nome da
    organização (201) e um para a descrição (2001).
  - Controller (fatia 4) — "RS-16: a cidade da oportunidade só aceita letras, espaço, hífen e
    apóstrofo" (RF-11 / CA-11), parametrizado, ao publicar e ao editar: "Embu-Guaçu", "Santa
    Bárbara d'Oeste" e "Santa Bárbara d’Oeste" são aceitas; "Recife 2", "Rec.", "81 99999-0000"
    e "PIX: Recife" respondem 400 com o campo `cidade` e a mensagem de RF-11 / CA-11, e nada é
    gravado.
  - Controller (fatia 4) — "RS-16: o apóstrofo tipográfico da cidade é gravado como apóstrofo
    comum": publicar com "Santa Bárbara d’Oeste" (U+2019) responde 201, e a resposta e o detalhe
    trazem "Santa Bárbara d'Oeste" (U+0027); a busca com `texto=Santa Bárbara` encontra essa e
    outra publicada com U+0027, e a busca com `texto=Santa Bárbara d’Oeste` (U+2019) também
    encontra as duas. O título com U+2019 é devolvido com U+2019. (Revisto na busca ampliada:
    saíram do teste as sugestões de cidade e a busca com `cidade=`; na rodada 1 do `/gate`,
    entrou a busca com U+2019.)
  - Unidade (fatia 4) — "RS-16: a chave de comparação mantém os dígitos, e a da categoria não":
    "Coletivo Travessia", "COLETIVO TRAVÉSSIA", "Coletivo-Travessia" e o nome com U+200B têm a
    mesma chave de comparação; "Turma 1" e "Turma 2" têm chaves de comparação diferentes e a
    mesma chave de categoria; "d'Oeste" e "d’Oeste" têm a mesma chave de comparação.
  - Controller (fatia 4) — "RS-16: descrição só de caracteres invisíveis responde 400, e as
    quebras de linha são devolvidas": 20 U+200B respondem 400 com o campo `descricao`; uma
    descrição válida com duas quebras de linha e um U+202E volta, no detalhe, com as quebras e
    sem o U+202E.
  - Service (fatia 4) — "RS-16: título de mesma chave entre as disponíveis da mesma organização
    responde conflito e nada é gravado", parametrizado, ao publicar e ao editar: com "Curso
    gratuito de informática básica" disponível, "CURSO GRATUITO DE INFORMATICA BASICA", "Curso
    gratuito  de informática básica." e o título com U+200B no meio lançam o conflito, com o
    título gravado na mensagem, esteja a oportunidade gravada aberta ou encerrada. "RS-16: a
    própria oportunidade, a removida, a de outra organização e o título com outro número não
    contam": editar a oportunidade mantendo o título é aceito; com a anterior removida, publicar
    o mesmo título é aceito; "Curso gratuito de informática básica — turma 2" é aceito; e o
    repositório é consultado só com a organização da sessão.
  - Controller (fatia 4) — "RS-16: publicar de novo o mesmo título responde 409 com o título
    gravado" (RF-11 / CA-13): a resposta é 409 em `application/problem+json`, com a mensagem de
    RF-11 / CA-13, a organização continua com uma só oportunidade em "Minhas oportunidades", e
    outra organização aprovada que publica o mesmo título recebe 201.
  - Service (fatia 4) — "RS-23, RS-16: a corrida pelo título vira conflito, não erro interno":
    com a consulta do título sem resultado e a gravação falhando pela restrição única (no teste,
    o repositório simulado lança a violação de integridade), publicar e editar lançam o conflito
    com a mensagem genérica de RF-11 / CA-13, e nada é gravado.
  - Repository (fatia 4) — "RS-16: o banco recusa a segunda oportunidade não removida com título
    de mesma chave na mesma organização" (MySQL real): com "Curso gratuito de informática
    básica" gravada pela organização A, gravar "CURSO GRATUITO DE INFORMATICA BASICA" por A
    falha pela restrição única; gravar o mesmo título pela organização B, gravar "… — turma 2"
    por A e gravar o mesmo título por A depois de a primeira ser removida são aceitos.
  - Service (fatia 4) — "RS-16: prazo ou início a mais de 1 ano no futuro responde 400 no campo"
    (RF-11 / CA-12; relógio fixo em 2026-12-01 às 10:00), ao publicar e ao editar: o prazo
    2027-12-01 é aceito e o 2027-12-02 é recusado no campo `prazo`; o início 2027-12-01 às 23:59
    é aceito e o 2027-12-02 às 00:00 é recusado no campo `inicio`; nada é gravado nos casos
    recusados.
  - Service (Fase 7; F7-2) — "RS-16: na edição, início anterior ao dia da publicação responde
    400 no campo" (relógio fixo; oportunidade com `criadaEm` em 2026-12-01 às 10:00 e início
    gravado em 2026-12-10 às 14:00): editar com o início 2026-12-01 às 00:00 é aceito; com
    2026-11-30 às 23:59, lança o erro de validação do campo `inicio`, e nada é gravado. "RS-16:
    o início igual ao gravado não passa pelo piso" (FV-3): com o início gravado em 2026-11-20
    às 10:00, anterior à publicação, a edição que envia o mesmo início e muda as vagas é
    aceita, e a que envia 2026-11-21 às 10:00 é recusada no campo `inicio`.
  - Controller (Fase 7; F7-2) — "RS-16, RS-23: início fora da faixa do banco responde 400 em
    inicio, nunca 500", parametrizado, em `POST /api/oportunidades` e em
    `PUT /api/oportunidades/{id}`: `-999999999-01-01T00:00`, `0001-01-01T00:00`,
    `0999-12-31T23:59` e `+999999999-12-31T23:59` respondem 400 em `application/problem+json`,
    com `campos.inicio`; nada é criado, e a oportunidade editada continua com o início que
    tinha.
  - Controller (Fase 7; F7-8, F7-10) — "RS-16, RS-34: data em vetor passa pelas mesmas regras
    da data em texto": com o relógio em 2026-12-01, `POST /api/usuarios` com `dataNascimento`
    igual a `[2008,12,2]` nunca cria conta (a resposta é 400), como com `"2008-12-02"`. Os
    demais formatos (número, vetor fora do calendário) estão no teste "nunca 500" do RS-23.
  - Revisão (Fase 7) — o piso usa `criadaEm` lido do banco, nunca valor do pedido (RS-12); a
    exceção do piso compara o `inicio` enviado com o gravado, por igualdade; nenhuma
    conferência de data soma ou subtrai sobre o valor recebido.
  - Controller (fatia 4) — "RS-16, RS-23: parâmetro de consulta inválido responde 400 com
    campos": `GET /api/oportunidades` com `publicoPrioritario=XYZ` e com `categoriaId=abc`
    responde 400 em `application/problem+json`, com `campos.publicoPrioritario` e
    `campos.categoriaId`, e o corpo não contém `java.`, `org.`, `Exception` nem nome de tipo. O
    teste "RS-16: filtro inválido responde 400" passa a exigir a lista `campos`. (Revisto na
    busca ampliada: saíram os casos `cidade=R` e `cidade` de 81 letras, com `campos.cidade`; o
    parâmetro deixou de existir, e o tamanho do `texto` tem teste próprio, abaixo.)
  - Revisão (fatia 4) — uma função só de normalização, usada pela categoria e pelos campos
    novos, sem cópia; duas chaves e só duas, a da categoria (só letras) e a de comparação
    (letras e dígitos), sem os passos comuns copiados; a troca do U+2019 só na cidade, no valor
    gravado (e, até a busca ampliada, no valor do filtro, que saiu); a normalização roda depois do teto do valor bruto, e não no
    construtor do DTO; nenhuma expressão regular roda sobre valor bruto; a consulta do título
    repetido filtra pela organização da sessão; o teto de 1 ano usa o relógio injetado.
  - Service (fatia 5) — "RS-16: a mensagem da inscrição perde os caracteres invisíveis e mantém
    as quebras de linha", ao inscrever-se e ao editar: "Tenho interesse.", U+202E, uma quebra de
    linha, "Posso de manhã." e U+200B são gravados e devolvidos sem o U+202E e o U+200B e com a
    quebra.
  - Service (fatia 5) — "RS-16: mensagem vazia ou só de espaços e caracteres invisíveis é gravada
    como ausente", parametrizado, ao inscrever-se e ao editar: `""`, `"   "`, só U+200B, U+202E
    sozinho e U+00A0 com uma quebra de linha gravam a mensagem nula, sem erro.
  - Controller (fatia 5) — "RS-16: mensagem acima de 500 caracteres no valor bruto responde 400
    sem ser normalizada": 500 letras e um U+200B (501 caracteres) respondem 400 com o campo
    `mensagem`, na inscrição (nada é criado) e na edição (a mensagem anterior permanece), embora
    sem o invisível coubessem; 499 letras e um U+200B (500) respondem 201, e "Minhas inscrições"
    e a lista de inscritos da organização devolvem as 499 letras.
  - Revisão (fatia 5) — a mensagem usa a função do passo 2 da descrição, sem cópia, na inscrição
    e na edição, depois do teto do valor bruto e não no construtor do DTO.
  - Controller (2026-12-05; revisto na busca ampliada, com as mensagens) — "RS-16, RS-23: texto
    da busca fora de 2 a 80 caracteres responde 400 em campos.texto, sem repetir o valor":
    `GET /api/oportunidades` com `texto=~` e com `texto= ~ ` (1 caractere depois de aparado)
    responde 400 com `campos.texto` igual a "Digite pelo menos 2 letras ou apague o campo."; com
    `texto` de 81 letras `q`, 400 com `campos.texto` igual a "Use no máximo 80 letras."; sempre
    em `application/problem+json`, e o corpo não contém `~`, a sequência de 81 letras, `java.`,
    `org.`, `Exception` nem nome de tipo.
  - Controller (2026-12-05) — "RS-16: o texto da busca é contado depois de aparado": com 2
    letras, com 80 letras e com 80 letras entre dois espaços (82 no valor bruto), a resposta é
    200.
  - Controller (busca ampliada; item 22) — "RS-16, RS-23: texto de vários KB responde 400 sem
    repetir o valor": com `texto` de 4 000 caracteres, feito de palavras de 3 letras separadas
    por espaço e por vírgula (BA-6), a resposta é 400 com `campos.texto` igual a "Use no máximo
    80 letras.", e o corpo tem menos de 1 000 caracteres e não contém nenhuma das palavras
    enviadas.
  - Service (busca ampliada) — "RS-16: texto fora de 2 a 80 não é separado nem consultado": com
    o texto de 4 000 caracteres e com o de 1, a recusa acontece sem nenhuma chamada ao
    dicionário nem ao repositório (dublês).
  - Service (busca ampliada; rodada 1 do `/gate`) — "RS-16: o apóstrofo tipográfico do texto
    chega ao dicionário e à consulta como o comum, a grafia gravada da cidade": com `Santa
    Bárbara d’Oeste` (U+2019), o dicionário (dublê) recebe `Santa Bárbara d'Oeste` (U+0027), e
    as palavras que saem para a consulta são `Santa`, `Bárbara` e `d'Oeste`.
  - Repository (MySQL real; rodada 1 do `/gate`) — "RS-16: palavra com apóstrofo comum casa com
    o texto gravado com o comum ou com o tipográfico": `d'arte` acha o título gravado como
    "Oficina d’Arte para iniciantes" (U+2019), e `d'oeste`, a cidade gravada como "Santa
    Bárbara d'Oeste" (U+0027).
  - Service (busca ampliada; item 18) — "RS-16: só as cinco primeiras palavras do texto chegam à
    consulta": com sete palavras que não são descartadas, o repositório (dublê) recebe as cinco
    primeiras, na ordem, e nenhuma outra, sem erro.
  - Controller (busca ampliada) — "RS-16: a sexta palavra do texto é ignorada sem erro": com uma
    oportunidade disponível e aberta que casa com cinco palavras, o `texto` com essas cinco e
    uma sexta que não casa com nada responde 200 e a traz.
  - Service (busca ampliada; itens 5 e 11) — "RS-16: palavra de ligação, palavra de intenção e
    sigla de UF acompanhada não chegam à consulta": `quero curso de costura Recife PE` leva ao
    repositório (dublê) só `curso`, `costura` e `recife`; `PE` sozinho leva `pe`, porque a única
    palavra nunca é descartada; e um texto só com palavras de ligação conta como vazio, sem
    palavra nenhuma na consulta.
  - Service (busca ampliada; item 14) — "RS-16: entrada do dicionário que aponta para categoria
    que não existe é ignorada, sem erro": com um sinônimo ligado a uma categoria que foi
    renomeada, a busca por ele não lança erro e segue só com a comparação de texto.
  - Controller (busca ampliada; item 21) — "RS-16: o parâmetro cidade da busca é ignorado":
    `GET /api/oportunidades` com `cidade=R`, com `cidade` de 81 letras e com `cidade=Recife`
    responde 200 com a mesma lista de quando o parâmetro não é enviado: não há 400, e
    oportunidade de outra cidade continua na lista.
  - Revisão (busca ampliada) — a ordem dos cinco passos; a conferência do tamanho vem antes da
    troca do apóstrofo, da separação, do `\p{M}` e do dicionário; a troca do apóstrofo é de um
    caractere por outro, sem expressão regular; nenhuma expressão regular além de `\p{M}` toca o
    texto, e nenhuma é montada com ele; as listas de descarte são comparadas por igualdade, e o
    dicionário, pelo começo do texto, sem padrão.
  - Controller (cidade do IBGE) — a resolução pela lista, o mesmo 400 para a cidade que não
    existe e para a de outra UF e a cidade de vários KB: os testes do RS-57 que levam "RS-16" no
    nome.
  - Controller (cidade do IBGE; RR-25 c) — "RS-16: a cidade da organização segue a regra da
    cidade da oportunidade", parametrizado, no cadastro de organização e em
    `PUT /api/organizacoes/minha`: "Recife 2", "Rec.", "81 99999-0000" e "PIX: Recife", com PE,
    respondem 400 com o campo `cidade`, e nada é gravado; "Recife" seguido de 195 espaços (201
    caracteres) responde 400 sem ser normalizada, e com 194 espaços (200) é aceita e gravada
    como "Recife".
  - Service (cidade do IBGE; pergunta D) — "RS-16: na oportunidade ONLINE a cidade é opcional, e
    nas outras modalidades é obrigatória", parametrizado, ao publicar e ao editar: `ONLINE` com
    `cidade` ausente, nula, `""`, só espaços e só U+200B grava a cidade e o código nulos, sem
    erro; `ONLINE` com `recife` e PE grava "Recife" e o código; `ONLINE` com "Xyzópolis" e PE
    responde 400 no campo `cidade`; `PRESENCIAL` e `HIBRIDA` sem cidade respondem 400 no campo
    `cidade`, e nada é gravado.
  - Controller (cidade do IBGE; pergunta D) — "RS-16: a UF continua obrigatória na oportunidade
    ONLINE sem cidade": `POST /api/oportunidades` com `ONLINE`, sem `cidade` e sem `uf`,
    responde 400 com o campo `uf`; com `uf`, 201, e a resposta e o detalhe trazem a cidade nula.
  - Service (cidade do IBGE; pergunta A) — "RS-16: dado antigo sem mudança é aceito e continua
    sinalizado", na edição do perfil e na da oportunidade sem inscrição aceita: com "Recife 2",
    PE e o código nulo gravados, a edição que envia "Recife 2" e PE (e também `recife 2`, de
    mesma chave) e muda a descrição é aceita; cidade, UF e código ficam como estavam, o texto
    gravado continua "Recife 2", e `cidadeForaDaLista` continua verdadeiro.
  - Service (cidade do IBGE; IB-2) — "RS-16: dado antigo é corrigido quando a cidade enviada
    resolve, e recusado quando muda e não resolve": com "Recife 2", PE e o código nulo, "Recife"
    e PE gravam "Recife" e o código; "Olinda 2" e PE e "Recife 2" e PB respondem 400 no campo
    `cidade`, e nada é gravado; com "São  Paulo" (dois espaços), SP e o código nulo, enviar o
    mesmo texto grava "São Paulo" e o código. Com "Recife", PE e o código já gravados, "Recife
    2" e PE respondem 400: o atalho não vale para registro com código.
  - Revisão (cidade do IBGE) — a ordem dos cinco passos; uma função só confere a cidade,
    chamada num ponto do service da organização e num do da oportunidade; a normalização da
    cidade da organização roda depois do teto, e não no construtor do DTO; a cidade obrigatória
    por modalidade está no service; o atalho do dado antigo só existe na edição, só com o
    código nulo, e nunca grava texto do pedido. Os casos de cidade dos testes da fatia 4 passam
    a usar cidade real da UF enviada e modalidade que não seja `ONLINE` (item 22).

#### RS-17

**Validação espelhada nos formulários.** Cada formulário aplica as mesmas regras do DTO antes de
enviar e mostra a mensagem junto ao campo (RNF-02). É uma ajuda para a pessoa: quem decide é o
backend, e os testes de API chamam a API direto. Formulários: cadastro de cidadão, cadastro de
organização, login (só os campos obrigatórios, o conjunto de caracteres e o máximo de 72 da senha do RS-02: o
formato do e-mail e a composição da senha não são conferidos, RS-16), meus dados, troca de senha
(na senha atual, só o que o login confere), exclusão da conta (idem), perfil da organização, rejeição de organização,
aprovação de organização (pelo menos uma conferência marcada e observação de 10 a 500 caracteres
sem os espaços das pontas; RF-08, fatia 2; RS-15),
categoria (nome obrigatório, de 3 a 60 caracteres contados depois de aparar as pontas e de reduzir
espaços seguidos, e com ao menos uma letra; nas janelas de renomear e de remover, motivo
obrigatório, de 10 a 500 caracteres; RF-09, fatia 3; RS-16, RS-49; o teto de 200 no valor bruto e
a retirada de caracteres invisíveis são só do servidor, e a recusa dele aparece junto ao campo),
oportunidade (desde a fatia 4: título, local e cidade contados depois de aparar as pontas e de
reduzir espaços seguidos, com ao menos uma letra; cidade só com letras, espaço, hífen e
apóstrofo, o comum ou o tipográfico, com a mensagem de RF-11 / CA-11 ao sair do campo e no envio;
prazo e início até 1 ano no futuro, pelo relógio do navegador, que só ajuda; os tetos no valor
bruto, a retirada de caracteres invisíveis e a troca do apóstrofo tipográfico pelo comum são só
do servidor; RS-16), a janela em que
o `ADMIN` remove oportunidade (motivo obrigatório, de 10 a 500 caracteres; RS-50) e inscrição. Do
planejamento das lacunas: "Esqueci minha senha" (só o
e-mail obrigatório, como no login; RF-29 / CA-1) e a nova senha da redefinição (política do RS-02
e "Confirmar nova senha", que é conferência só da tela; RF-29 / CA-6). Com o RF-31 (desejável):
a denúncia (motivo obrigatório e comentário até 500 caracteres; RF-31 / CA-2).

**Resumo de erros no topo do formulário.** (Alterado na Fase 6, item 5 de
[`docs/cenarios/fase-6.md`](cenarios/fase-6.md); decisão do usuário em 2026-12-06. O critério de
tela é de RNF-10.) No envio com dois ou mais erros de campo, o formulário mostra, no aviso do
próprio formulário, quantos campos corrigir ("Corrija 3 campos para continuar.") e um link para
cada campo. A mensagem junto ao campo continua sendo a regra; o resumo tem três limites, que são
de segurança:

- **Não existe em Entrar nem em "Esqueci minha senha".** São as telas de resposta única
  ([RS-03](#rs-03), [RS-36](#rs-36)): nelas o resumo não é montado, com qualquer número de
  erros. O erro de campo vazio fica junto do campo, e a recusa do servidor continua sendo a
  mensagem que cada tela já mostra (RS-03, RS-04, RS-36). Um segundo lugar para mensagens,
  nessas telas, é onde acabaria aparecendo um texto que muda com o caso.
- **Nunca repete o que foi digitado.** O resumo leva só a contagem e o nome de cada campo,
  tirado da lista fixa de campos da tela. Não leva o valor de campo nenhum (e-mail, nome, data,
  senha: [RS-46](#rs-46), RS-30), porque a tela fica à vista de quem está ao lado no
  telecentro, nem a mensagem do erro, que fica só junto do campo. Dos erros que vêm no `campos`
  da API (RS-23), o resumo usa só a chave, para achar o campo da tela: nem a chave nem o texto
  recebido viram nome ou destino de link (RS-20), e chave sem campo correspondente na tela não
  entra no resumo (FI-2).
- **Não esconde a recusa do servidor.** A mensagem geral da API (401, 403, 409, 429, 500 e o
  400 sem `campos`; RS-23) continua aparecendo no aviso do formulário: o resumo não a
  substitui. Com `campos`, cada mensagem do servidor continua junto do seu campo, e o resumo só
  conta e aponta; se nenhuma chave corresponder a campo da tela, vale a mensagem geral da
  resposta. Uma recusa do servidor nunca fica sem mensagem na tela.

**Protege:** RF-02 (CA-6), RNF-02, RNF-03.

**Verificação:**

  - Componente — "RS-17: mostra o erro no campo e não chama a API", um teste por formulário. Na
    fatia 3, um para o nome da categoria (janelas de criar e de renomear) e um para o motivo
    (janelas de renomear e de remover). Na fatia 4, um para o formulário de oportunidade, com a
    cidade "Recife 2" e, em outro caso, o prazo a mais de 1 ano, e um para o motivo na janela de
    remoção do `ADMIN`.
  - Página (Fase 6) — "RS-17, RS-03: Entrar não mostra resumo de erros": com e-mail e senha
    vazios, o envio mostra os dois erros junto dos campos, nenhum resumo, e a API não é
    chamada; depois de um 401, a única mensagem é a do RS-03.
  - Página (Fase 6) — "RS-17, RS-36: Esqueci minha senha não mostra resumo de erros": com o
    e-mail vazio, o erro aparece junto do campo, sem resumo, e a API não é chamada.
  - Página (Fase 6; cadastro de cidadão) — "RS-17, RS-46: o resumo de erros leva só a contagem
    e o nome dos campos": com nome, e-mail e senha preenchidos com valores inválidos, o resumo
    mostra a contagem e um link por campo, e o texto dele não contém nenhum dos valores
    digitados nem as mensagens dos campos.
  - Página (Fase 6; cadastro de cidadão) — "RS-17, RS-23: o resumo não esconde a recusa do
    servidor": com o `apiClient` simulado devolvendo um 409 sem `campos`, a mensagem da API
    aparece no aviso do formulário; devolvendo um 400 com `campos` em dois campos da tela e
    numa chave que não é campo dela, com marcação HTML no texto, cada mensagem aparece junto do
    seu campo, o resumo lista os dois pelo nome da tela, e a terceira chave não vira link nem
    nome no resumo.

#### RS-18

**Só consultas parametrizadas.** O acesso ao banco usa métodos derivados do Spring Data, consultas
JPQL com parâmetros nomeados ou a API de critérios. Nenhuma consulta JPQL ou SQL é montada
juntando texto com valor vindo de fora, e não há consulta nativa montada a partir de entrada.

**Texto da busca pública (2026-12-05; pedido do usuário; reescrito no mesmo dia com a busca
ampliada, itens 8, 10, 15, 18 e 19 de
[`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)).** As palavras do `texto` de
`GET /api/oportunidades`, no máximo 5 (RS-16), são texto, não padrão. Até aqui o texto inteiro
era comparado, como trecho, só com `titulo` e `descricao`; a regra passa a ser esta:

- **Lista fechada do que é comparado.** Cada palavra é comparada só com seis campos: `titulo`,
  `descricao` e `cidade` da oportunidade, o nome da categoria dela, o **nome da organização**
  dona (decisão do usuário no item 15) e o público prioritário. São os que o cartão da busca e
  o detalhe já mostram. **Nunca** com: local, UF, modalidade e link da oportunidade; descrição,
  cidade, UF, link e CNPJ do cadastro da organização; nome e e-mail do responsável; inscrição e
  mensagem dela; registro de remoção. A busca não pode virar um jeito de deduzir o que a
  resposta não mostra (como o `sort` do RS-26). Campo novo na comparação exige alterar este
  requisito antes.
- **Começo de palavra** (item 10). A palavra casa com o começo de uma palavra do campo, não com
  um trecho no meio: `rio` acha "Rio Branco" e "Curso no Rio", e não acha "horário" nem
  "voluntário". O padrão do `LIKE` é montado pela consulta: o `%` e o separador que marcam o
  começo de palavra são fixos, do código, e o valor do cliente entra só como parâmetro, já com
  o escape. Não se usa `REGEXP` nem outra comparação por expressão regular com valor vindo de
  fora (BA-7).
- **Público por código, com `in`.** O público não é comparado como texto com a coluna. A palavra
  que o rótulo de tela ou o dicionário reconhece (RS-16) vira, no servidor, uma lista de códigos
  do público prioritário, e a consulta compara o campo com `in` sobre essa lista. O sinônimo de
  categoria segue a mesma regra: o dicionário devolve a categoria, e não um texto a mais para o
  `LIKE`. O nome da categoria continua comparado sempre, pelo começo de palavra.
- **Escape num ponto só.** `%`, `_` e o caractere de escape são escapados em **um único ponto**
  do código, por onde passa toda palavra antes de entrar na consulta, e a consulta declara o
  caractere de escape em cada `LIKE`. Vale para cada uma das até 5 palavras e para cada uma das
  5 colunas de texto: nenhuma combinação fica de fora. Se a consulta comparar a palavra também
  na grafia com o apóstrofo tipográfico, para achar título, descrição e nomes gravados com ele
  (RS-16, passo 3), o segundo padrão nasce no servidor, por troca fixa de um caractere, sai
  deste mesmo ponto, com o mesmo escape, e entra como parâmetro; a lista de campos e o teto de
  5 palavras não mudam. O escape deixa de ser ligado à posição
  do parâmetro na assinatura do método, como era (`[3]`): acrescentar ou tirar um parâmetro
  deslocava o escape para outro valor, sem erro nenhum (item 19). O recurso de escape do Spring
  Data, que a busca de usuários já usa, continua preferido a função própria (a conferir no
  Context7, antes do código: como referir o parâmetro por nome nesse recurso); a forma é do
  diagrama.
- **Só parâmetros.** Com 1 ou com 5 palavras, a consulta é a mesma consulta fixa, com parâmetros
  nomeados, ou predicados da API de critérios: nunca um texto JPQL ou SQL montado conforme o
  número de palavras. Os códigos de público e as categorias do dicionário também entram como
  parâmetro. Com a API de critérios, que é a forma em uso, cada termo vira um grupo de
  condições: **nenhum valor do cliente entra no texto da consulta, e a estrutura dela muda só
  com o número de termos, até 5** (e com a presença de filtro e de código de público ou de
  categoria em cada termo; nunca com o conteúdo de um valor).
- **Dentro do filtro de disponível e aberta** (item 8). Todas as condições do texto ficam na
  consulta que já filtra organização `APROVADA`, oportunidade não removida e prazo de hoje em
  diante (RS-14), combinadas com esse filtro por E, com os parênteses que isso pede: nenhum
  ramo `or` do texto fica fora dele, e não há consulta à parte. Entre as palavras vale E
  (pergunta B: sem volta a OU); entre os campos de uma palavra, OU.
- **Maiúsculas e acentos.** A comparação sem diferenciá-los é a do agrupamento das colunas, como
  já era. Sobre a palavra que vai ao `LIKE` só rodam o aparo, a separação e o escape; a forma
  sem acento do RS-16 serve só para comparar com as listas e com o dicionário.

**Protege:** RF-15, RNF-05, RNF-06.

**Verificação:**

  - Revisão — busca no diff por texto concatenado dentro de consultas.
  - (Reescritos na busca ampliada, antes do código: "RS-18: filtro com aspas e comandos SQL é
    tratado como texto", que usava o filtro `cidade`, e os quatro testes do `texto` de
    2026-12-05, que supunham trecho e só título e descrição. Os casos passaram para os testes
    abaixo. Os de Repository chamam o repositório direto, com as palavras já separadas: a
    separação do RS-16 tiraria a pontuação antes, e o repositório não pode contar com isso.)
  - Repository (MySQL real) — "RS-18: cada palavra da busca pública trata aspas, %, _ e barra
    invertida como texto, em qualquer posição": com "Curso gratuito de informática básica"
    disponível e aberta, as palavras `%%`, `_urso`, `curs_`, `cu%so`, `' OR '1'='1`,
    `'; DROP TABLE oportunidade; --`, `"` e a barra invertida, cada uma em cada uma das cinco
    posições (com `curso`, que casa, nas outras), devolvem lista vazia, e a busca seguinte por
    `curso` continua achando a oportunidade.
  - Repository (MySQL real) — "RS-18: %, _, aspas e barra invertida da palavra são procurados
    como texto em cada coluna", parametrizado pelas cinco colunas de texto (título, descrição,
    cidade, nome da categoria e nome da organização): `100%` acha o campo com "100% gratuito" e
    não o que tem "1000 vagas"; `ficha_de` acha o que tem "ficha_de_inscricao" e não o que tem
    "ficha de inscrição"; `d'o` acha o que tem "d'Oeste"; e a barra invertida acha o que tem
    uma palavra começada por ela.
  - Repository (MySQL real; item 10) — "RS-18: a palavra casa pelo começo de palavra, não pelo
    meio": `rio` acha a oportunidade de cidade "Rio Branco" e a de título "Curso no Rio", e não
    acha a que só tem "horário" e "voluntário"; um caso para cada uma das cinco colunas.
  - Repository (MySQL real) — "RS-18: a busca pública só compara os seis campos da lista": com
    uma oportunidade disponível e aberta cujos seis campos não têm essas palavras, a palavra
    igual ao local, à UF, a um trecho do link, à descrição e à cidade do cadastro da organização
    (diferente da cidade da oportunidade), ao nome e ao e-mail do responsável e à mensagem de
    uma inscrição devolve lista vazia; uma palavra do título, uma da descrição, uma da cidade,
    uma do nome da categoria e uma do nome da organização a encontram, e o código do público
    dela, na lista do `in`, também.
  - Repository (MySQL real) — "RS-18: o público entra na consulta por código, não por texto":
    com a lista de códigos só com `MULHERES`, voltam só as oportunidades desse público; a
    palavra `mulheres`, sem código, não acha a oportunidade que é para mulheres só pelo público
    e não tem a palavra nos cinco campos de texto.
  - Repository (MySQL real; item 8) — "RS-18, RS-14: a busca pública só encontra oportunidade
    disponível e aberta, por qualquer campo que case", parametrizado pelas cinco colunas de
    texto, pelo código do público e por duas palavras em campos diferentes: das cinco
    oportunidades que casam (a de organização aprovada, aberta; a de organização pendente; a de
    rejeitada; a removida; e a encerrada), volta só a primeira. O teste de Controller, com
    rótulo e sinônimo, está no RS-14.
  - Revisão — um ponto só de escape, por onde passam todas as palavras; nenhum `LIKE` sem o
    caractere de escape declarado; na consulta da busca, nenhum parâmetro referido por posição;
    nenhum `REGEXP`; os campos comparados são os seis do requisito; todas as condições do texto
    estão dentro do filtro de disponível e aberta; nenhum valor do cliente no texto da consulta;
    a estrutura muda só com o número de termos, até 5 (e com a presença de filtro e de código
    em cada termo, nunca com o conteúdo de um valor).

#### RS-19

**Banco com usuário de privilégio mínimo.** A aplicação e os testes conectam ao MySQL com o
usuário `tsugira_app`, que só tem permissão nos schemas `tsugira_dev` e `tsugira_test`, sem privilégio
global e sem poder conceder permissões. Nunca conectam como `root`. A senha de `root` nunca é
pedida, usada nem gravada: quem executa `db/criar-banco.sql` é o usuário do projeto. As
credenciais da aplicação ficam só no `.env` (`DB_URL`, `DB_TEST_URL`, `DB_USER`, `DB_PASSWORD`),
sem valor padrão no código.

O `db/criar-banco.sql` atual já cumpre a regra (conferido em 2026-12-01): cria `tsugira_app` só para
`localhost`, com senha gerada pelo MySQL, e concede permissão apenas nos dois schemas.

**Na publicação de teste** (ADR-037; item 16 de
[`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md), 2026-12-05). O banco é o
addon MySQL do Northflank. O nome do usuário pode não ser `tsugira_app`; a regra é a mesma:

- A aplicação conecta com o usuário comum do addon, ligado a `DB_USER` e `DB_PASSWORD` pelo
  grupo de segredos, e **nunca** com o usuário de administração do addon (`ADMIN_USERNAME`). Os
  nomes das variáveis do addon estão no ADR-037 (a conferir no painel).
- Antes do primeiro deploy, o usuário do projeto roda `SHOW GRANTS FOR CURRENT_USER()` com essa
  credencial, e a saída, que não tem senha, é copiada para o ADR-037. Se ela mostrar privilégio
  global (qualquer privilégio `ON *.*` além de `USAGE`) ou `WITH GRANT OPTION`, cria-se um
  usuário `tsugira_app` só com permissão no schema da aplicação, e é ele que vai em `DB_USER`.
  A credencial de administração do addon é digitada pelo usuário, uma vez; nunca é gravada,
  colada em conversa nem posta em variável da aplicação. Quais privilégios o usuário comum do
  addon traz: a conferir, e é isso que o `SHOW GRANTS` responde.
- O addon fica sem acesso externo: só a rede interna do projeto o alcança (nome da opção e o
  padrão dela: a conferir no painel).
- `DB_URL` não leva usuário nem senha: a credencial fica só em `DB_USER` e `DB_PASSWORD`
  (RS-27).

Nada disso é alcançado pelo CI, que usa um MySQL descartável: a verificação é por roteiro, com o
resultado registrado. O que o usuário do banco continua podendo (criar e alterar tabelas,
`UPDATE` e `DELETE` nos históricos) está no RR-11 e no RR-22 (b).

**Protege:** RNF-05, RNF-06 ([ADR-002](decisoes/ADR-002-mysql-local-sem-docker.md)).

**Verificação:**

  - Repository — "RS-19: os testes conectam como tsugira_app": `SELECT CURRENT_USER()` começa com
    `tsugira_app@`; "RS-19: os testes conectam ao schema tsugira_test": `SELECT DATABASE()` é
    `tsugira_test`. Só a configuração de teste liga a limpeza do Flyway ([05-arquitetura.md](05-arquitetura.md)).
  - Revisão — `db/criar-banco.sql` (só os dois schemas, sem `GRANT OPTION`), `.env.example` sem
    valor real, configuração de conexão sem valor padrão, e busca por `root` em código,
    configuração e CI.
  - Roteiro (publicação de teste) — "RS-19: o usuário do banco da publicação não tem privilégio
    global": a saída de `SHOW GRANTS FOR CURRENT_USER()`, rodado com a credencial de `DB_USER`,
    está no ADR-043 (conferida em 2026-12-05), sem `ON *.*` além de `USAGE` e sem `GRANT OPTION`; o addon aparece sem
    acesso externo no painel; `DB_USER` não é o `ADMIN_USERNAME`.
  - Revisão (publicação de teste) — nenhum arquivo do repositório cita o `ADMIN_USERNAME` como
    valor de conexão; o roteiro de `08-entrega.md` traz os três passos acima e o `DB_URL` sem
    credencial.

### Saída de dados e navegador

#### RS-20

**Nenhum HTML vindo de dados.**

- O frontend não usa `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`,
  `document.write` nem `eval`. Todo texto escrito por usuário (nomes, descrições, títulos,
  mensagens, motivo de rejeição, observação da aprovação, categorias, o texto da busca que vem
  do endereço, comentário de denúncia e, desde a fatia 4, o motivo da remoção de oportunidade, que a
  organização dona lê, RS-50) é exibido como texto pelo React. O comentário de denúncia aparece na
  tela do `ADMIN`, a conta mais valiosa (RF-31), e o histórico de decisões também (RS-15).
- O backend guarda o texto como veio, sem tentar "limpar" HTML: a proteção é na exibição.
- O frontend não carrega script de terceiros em tempo de execução (CDN, medidor de acessos).

**Protege:** RF-08, RF-09, RF-15, RF-16, RF-20, RF-23, RF-31, RNF-05.

**Verificação:**

  - Lint — regras do núcleo do ESLint (`no-restricted-syntax` para o atributo,
    `no-restricted-properties`, `no-eval`) fazem o `npm run lint` falhar.
  - Componente — "RS-20: texto com marcação HTML aparece como texto": com
    `<img src=x onerror=alert(1)>` no título, na descrição, na mensagem e no nome da categoria, o
    texto aparece literal e nenhum elemento `img` é criado. Um teste para o cartão, um para o
    detalhe, um para a lista de inscrições e um para a lista de organizações do `ADMIN`; na
    fatia 2, um para o histórico de decisões do `ADMIN` (RS-15), com o valor na observação, no
    motivo, no nome de quem decidiu e, desde os cenários da fatia 2, no nome e na descrição da
    cópia, cujo link aparece como texto, sem elemento `a`; na fatia 4, um para "Minhas
    oportunidades", com o valor no motivo da remoção feita pelo `ADMIN` (RS-50); com o
    RF-31, um para a lista de denúncias do `ADMIN`, com o valor no comentário, no título e no nome
    da organização.
  - Revisão — `index.html` sem `<script>` apontando para outro site.

#### RS-21

**Links externos só `https`, com `rel="noopener noreferrer"`.**

- **No servidor, a validação.** O `link` da `Organizacao` e o da `Oportunidade`, quando
  informados, são um endereço completo que começa com `https://`, tem nome de servidor e até 255
  caracteres, e não traz `@` antes da primeira `/` que vem depois de `https://` (se não houver
  essa `/`, em ponto nenhum; LK-4). O servidor **não completa nem corrige nada**: aceita o valor
  como veio ou responde 400, e nada é gravado. Cada valor recusado recebe uma só mensagem, no campo do link. O começo é
  comparado como está escrito, em minúsculas: `HTTPS://exemplo.org` e `HTTP://exemplo.org` recebem
  a mensagem de endereço inválido (LK-2).
  - Começa com `http://`: "Endereços com http:// não são aceitos. Use um que comece com
    https://.", mesmo que o valor tenha outro defeito (LK-3).
  - Qualquer outro: "Digite um endereço válido, como https://exemplo.org.". Entram aqui
    `javascript:`, `data:`, o endereço sem esquema (`exemplo.org`, `www.exemplo.org`,
    `//exemplo.org`), `https://` sem nome de servidor, `https://javascript:alert(1)` (depois do
    nome só cabe uma porta, e `alert(1)` não é porta), o endereço com `@` antes da primeira `/`
    (`https://www.gov.br@site-falso.example`), o endereço com espaço e o endereço com mais de 255
    caracteres.
- **Na tela, uma ajuda, nunca a validação.** Nos formulários com link (cadastro de organização,
  perfil da organização e oportunidade), ao sair do campo e, se a pessoa enviar sem sair dele,
  antes do envio, o campo põe `https://` na frente do texto quando ele **não contém `:`**, não tem
  espaço e, no trecho antes da primeira `/` (o nome de servidor), tem ponto e não tem `@`:
  `exemplo.org` vira `https://exemplo.org`, e o campo mostra o valor completado. Todo esquema leva
  `:`; por isso só é completado o texto que não tem esquema nenhum (LK-1). A completação não faz
  mais nada: não troca `http://` por `https://`, não apaga nem corrige caracteres e não toca em
  texto com `:` (`javascript:alert(1)` e `data:text/html,x` ficam como foram digitados) nem em
  texto com `@` antes da primeira `/` (`maria@exemplo.org`, um e-mail no campo errado, fica como
  foi digitado e recebe a mensagem de endereço inválido; LK-4). Em seguida, o formulário
  confere o valor pela regra do servidor (RS-17): se não cumprir, mostra junto ao campo a mensagem
  que a API daria para aquele valor e não chama a API. A regra é uma só para os três formulários.
- **Na exibição, nada muda.** O frontend só transforma o valor em link se ele começar com
  `https://`; caso contrário, não exibe link. O link abre em nova aba (RF-16 / CA-1), com
  `target="_blank"` e `rel="noopener noreferrer"`.
- **Na análise do `ADMIN`, o destino à vista** (2026-12-03, item 6 dos cenários da fatia 2; só
  apresentação). Onde o `ADMIN` vê o link de uma organização (lista, cartão e janela de
  aprovação), a tela mostra em destaque o **nome do servidor** para onde o link leva, na forma
  ASCII: um nome com letra de outro alfabeto aparece como o navegador o resolve
  (`https://bücher.example/inscricao` mostra `xn--bcher-kva.example`), e não como foi escrito,
  porque letras de alfabetos diferentes podem ser idênticas na tela. Junto do link fica o aviso
  "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site.". O nome vem do `URL`
  do próprio navegador, sem biblioteca nova. Valor que não é link pelo item anterior não ganha
  link nem destaque. **Nada muda no servidor:** o que é aceito e o que é recusado continuam
  sendo o que este requisito já dizia.
- **No detalhe da oportunidade, o destino à vista para todos** (2026-12-03, item 8 dos cenários
  da fatia 4; só apresentação). O link da oportunidade, no detalhe público (RF-16), passa a usar
  a mesma peça do item anterior, levada a um componente comum: o nome do servidor em destaque,
  na forma ASCII, e o aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro
  site." junto do link. Aqui quem lê é o público, e o risco é a página que imita o gov.br ou o
  login do Tsugira num domínio parecido. O link continua abrindo em nova aba, com
  `rel="noopener noreferrer"`; valor que não começa com `https://` continua sem link, sem
  destaque e sem aviso; e nada muda no servidor.

A especificação da Fase 2 exige só `https`, e o usuário confirmou (PA-3, item 1). Em 2026-12-03,
na fatia 2, ele decidiu que a tela completa o `https://` e que a recusa tem duas mensagens
([ADR-034](decisoes/ADR-034-link-completado-na-tela.md)); a regra "Link" do vocabulário, RF-03 /
CA-3 e RF-11 / CA-5 dizem o mesmo.

A completação não enfraquece a regra, por três motivos. Ela roda no navegador, e quem ataca chama
a API direto, onde a regra é a de sempre. Ela só age em texto sem `:`, e sem `:` não existe
esquema: nenhum `javascript:` ou `data:` ganha `https://` na frente. E o que ela produz começa com
`https://` e passa pela mesma conferência; na exibição, um valor que começa com `https://` é
sempre navegação para um site, nunca execução de script. Custo aceito: o endereço com porta ou com
`:` no caminho, digitado sem protocolo (`exemplo.org:8443`), não é completado; a pessoa vê a
mensagem de endereço inválido e digita o endereço completo.

O `@` antes da primeira `/` é recusado, no servidor e na tela, por decisão do usuário em
2026-12-03 (LK-4): o que vem antes dele é um nome de usuário, não o site. O endereço
`https://www.gov.br@site-falso.example` parece levar a `www.gov.br` e leva a `site-falso.example`,
um disfarce pronto para a organização falsa. Depois da primeira `/`, o `@` continua aceito
(`https://exemplo.org/contato?email=a@b`).

O destaque do nome do servidor existe porque a conferência "Site ou rede social conferido" manda
o `ADMIN` abrir o link de quem ainda não foi verificado: uma página que imita o login do Tsugira,
num domínio parecido, roubaria a senha da única conta que aprova organizações. O nome em ASCII
denuncia a letra de outro alfabeto; não denuncia o domínio parecido feito só de letras comuns nem
o encurtador (RR-23). O mesmo limite vale para o destaque no detalhe da oportunidade (RR-25).

**Protege:** RF-03 (CA-3), RF-07, RF-08, RF-11 (CA-5), RF-13, RF-16 (CA-1).

**Verificação:**

  - Controller — "RS-21: responde 400 com a mensagem de endereço inválido", com um caso para cada
    valor: `exemplo.org`, `www.exemplo.org`, `//exemplo.org`, `javascript:alert(1)`,
    `data:text/html,x`, `https://`, `https://javascript:alert(1)`,
    `https://www.gov.br@site-falso.example`, `https://meu site.org`, `HTTPS://exemplo.org` e um
    endereço `https://` de 256 caracteres. O campo do link traz só
    "Digite um endereço válido, como https://exemplo.org.", e nada é gravado. Os dois primeiros
    valores provam que o servidor não completa. Vale para organização e para oportunidade.
  - Controller — "RS-21: responde 400 com a mensagem de http": `http://exemplo.org` recebe só
    "Endereços com http:// não são aceitos. Use um que comece com https://.", e nada é gravado.
    Vale para organização e para oportunidade.
  - Componente — "RS-21: o campo de link completa com https:// o endereço sem protocolo": com
    `exemplo.org` e com `www.exemplo.org`, ao sair do campo o valor passa a `https://exemplo.org`
    e a `https://www.exemplo.org`, sem mensagem de erro; enviando sem sair do campo, a API recebe
    o valor completado. Cada formulário com link repete o caso de `exemplo.org`.
  - Componente — "RS-21: o campo de link não completa nem envia endereço recusado", com um caso
    para cada valor: `http://exemplo.org` mostra a mensagem de `http://`; `javascript:alert(1)`,
    `data:text/html,x`, `meu site.org` (com espaço), `exemplo.org:8443`, `maria@exemplo.org` e
    `https://www.gov.br@site-falso.example` mostram a de endereço inválido. Em todos, o campo
    continua exatamente com o texto digitado, sem nada acrescentado, e a API não é chamada.
  - Componente — "RS-21: o link externo abre em nova aba com rel noopener noreferrer".
  - Componente — "RS-21: valor que não começa com https não vira link".
  - Componente — "RS-21: o link da organização mostra ao ADMIN o nome do servidor em ASCII e o
    aviso de saída" (cenários da fatia 2), na lista e na janela de aprovação: com
    `https://exemplo.org/sobre`, o destaque traz `exemplo.org`; com
    `https://bücher.example/inscricao`, traz `xn--bcher-kva.example`, e `bücher` não aparece no
    destaque; nos dois, o aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em
    outro site." aparece junto do link; com `javascript:alert(1)`, não há link nem destaque.
  - Componente — "RS-21: o link da oportunidade mostra no detalhe o nome do servidor em ASCII e
    o aviso de saída" (cenários da fatia 4): com `https://exemplo.org/curso`, o destaque traz
    `exemplo.org`; com `https://bücher.example/inscricao`, traz `xn--bcher-kva.example`, e
    `bücher` não aparece no destaque; nos dois, o aviso "Este link sai do Tsugira. O Tsugira
    nunca pede sua senha em outro site." aparece junto do link, que continua com
    `target="_blank"` e `rel="noopener noreferrer"`; com `javascript:alert(1)`, não há link,
    destaque nem aviso.

#### RS-22

**Respostas só com o necessário.**

- A resposta é sempre um DTO de saída, separado da entidade. Entidade JPA nunca é devolvida.
- Nenhuma resposta traz senha, hash de senha nem token.
- Cada público recebe só o que os requisitos permitem:
  - a organização vê de cada pessoa inscrita nome, e-mail, mensagem, data e status (RF-23);
  - a pessoa inscrita recebe o início, o local e a modalidade da oportunidade só enquanto ela
    está disponível (de organização `APROVADA` e não removida, RS-14). Com a oportunidade
    indisponível, `oportunidadeInicio`, `oportunidadeLocal` e `oportunidadeModalidade` voltam
    nulos em `GET /api/inscricoes/minhas`, com qualquer status da inscrição, e
    `oportunidadeDisponivel` volta falso (fatia 5; decisão do usuário em 2026-12-04, item 1 de
    [`cenarios/fatia-5.md`](cenarios/fatia-5.md)). Oportunidade removida por golpe, ou de
    organização rejeitada, não continua entregando o endereço e a hora a quem foi aceito: a tela
    mostra o texto de RF-20 / CA-3, e o título fica sem link. A disponibilidade é lida do banco
    na hora da consulta, no servidor; o título e o nome da organização continuam na resposta,
    para a pessoa reconhecer a inscrição e poder cancelá-la (IN-2);
  - o `ADMIN` vê dos usuários nome, e-mail, perfil e situação, sem data de nascimento (RF-25), e
    das organizações só os dados da organização (RF-08 / CA-1), com uma exceção, decidida pelo
    usuário em 2026-12-03: o e-mail do responsável, e só ele, na consulta de análise que alimenta
    a janela de aprovação, com o rótulo "não confirmado" (RS-48). A lista de organizações, a
    resposta da aprovação, a da rejeição e o histórico de decisões não o trazem, e a organização
    e o público nunca o recebem;
  - o histórico de decisões de uma organização (`GET /api/organizacoes/{id}/decisoes`, RF-08) só
    volta para o `ADMIN` (RS-10) e traz, de quem decidiu, só o nome: nem e-mail, nem id, nem
    perfil. Não traz dado do responsável pela organização, com a conta existindo ou excluída
    ([ADR-036](decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md)); a cópia de nome,
    descrição, cidade, UF e link que cada registro guarda é dado da organização (RS-15).
    Conferências, observação e autor da aprovação só saem nessa resposta: a da própria aprovação,
    o perfil que a organização vê de si mesma e a lista de organizações não os trazem (RS-15);
  - a data de nascimento só volta para a própria pessoa, em "Meus dados" (`GET` e `PUT
    /api/usuarios/eu`; RF-05 / CA-1). As respostas de login e de cadastro, de cidadão e de organização, não a trazem
    (RF-03 / CA-1);
  - respostas públicas (busca, detalhe, categorias, indicadores; até 2026-12-05, também as
    sugestões de cidade, retiradas na busca ampliada) não trazem
    dado de nenhum `Usuario`: da organização, só nome e descrição (RF-16), sem `editadoEm` nem
    `versao` (RS-48). Desde a fatia 4, o detalhe traz
    `criadaEm` e `editadaEm` da oportunidade (RS-48): são datas da oportunidade, não da
    organização nem de pessoa, e o `editadoEm` da organização continua fora;
  - desde a busca ampliada (2026-12-05), cada item da busca pública, o detalhe e as respostas
    de criar e de editar da própria organização (que têm o formato do item da busca; BA-8)
    trazem `demonstracao`, verdadeiro ou falso ([RS-56](#rs-56)). É um fato sobre a oportunidade,
    calculado no servidor a partir do responsável da organização dona, e só o verdadeiro ou
    falso sai: nem e-mail, nome ou id do responsável, nem a lista de e-mails da carga de
    demonstração. A resposta da busca também não diz qual campo nem qual sinônimo casou
    (RS-33);
  - a data e o motivo da remoção de uma oportunidade pelo `ADMIN` só voltam para a organização
    dona, em "Minhas oportunidades" (fatia 4; RS-50). Do `ADMIN` que removeu, nada: nem nome, nem
    e-mail, nem id. Outra organização, o cidadão e as respostas públicas não recebem a data nem o
    motivo, e a resposta da própria remoção é 204, sem corpo. Da remoção feita pela dona,
    nenhuma resposta traz registro;
  - quem denunciou não aparece para ninguém (RF-31): a lista de denúncias do `ADMIN` não traz nome,
    e-mail nem id de quem denunciou (RF-31 / CA-7); denunciar responde 201 sem corpo; a consulta
    "já denunciou" (`GET /api/denuncias/minha`, RF-31 / CA-2) devolve ao cidadão só `denunciou`,
    verdadeiro ou falso, sobre a conta da sessão (o pedido não leva id de usuário; oportunidade
    inexistente responde `false`, sem revelar se existe); e nenhuma outra operação mostra
    denúncias ao cidadão nem à organização (RS-10).

**Protege:** RF-01 (CA-1), RF-05 (CA-1), RF-16, RF-20 (CA-3, CA-5), RF-23 (CA-1), RF-25 (CA-1),
  RF-31 (CA-1, CA-2, CA-7), RNF-04.

**Verificação:**

  - Controller — "RS-22: a resposta não contém senha nem hash", para cadastro, login, meus dados e
    lista de usuários.
  - Controller — "RS-22: as inscrições da oportunidade não trazem data de nascimento"; "RS-22: a
    lista de usuários não traz data de nascimento".
  - Controller — "RS-22: as respostas de login e de cadastro não trazem data de nascimento": o
    corpo da resposta do login, do cadastro de cidadão e do cadastro de organização não tem o
    campo da data de nascimento, em nenhum nível.
  - Controller — "RS-22: busca, detalhe e indicadores não trazem dados de usuário".
  - Controller — "RS-22: o histórico de decisões traz do autor só o nome" (fatia 2): o corpo de
    `GET /api/organizacoes/{id}/decisoes` não contém o e-mail do `ADMIN` nem o nome ou o e-mail do
    responsável pela organização, e o registro não tem campo de id, perfil ou situação do autor,
    em nenhum nível.
  - Controller — "RS-22: conferências, observação e autor da aprovação só aparecem no histórico"
    (fatia 2): depois de uma aprovação com uma observação reconhecível, feita por um `ADMIN` de
    nome reconhecível, o corpo da resposta da própria aprovação, o de `GET /api/organizacoes/minha`
    na sessão da organização e o de `GET /api/organizacoes` na sessão do `ADMIN` não contêm a
    observação, o campo `conferencias` nem o nome do `ADMIN`.
  - Controller — "RS-22, RS-48: o e-mail do responsável só aparece na consulta de análise"
    (cenários da fatia 2): com um responsável de nome e e-mail reconhecíveis, o corpo da consulta
    de análise, na sessão do `ADMIN`, contém o e-mail e não contém o nome nem a data de
    nascimento dele; os corpos de `GET /api/organizacoes` (lista do `ADMIN`), da aprovação, da
    rejeição e de `GET /api/organizacoes/{id}/decisoes` não contêm o e-mail nem o nome.
  - Controller (RF-31, desejável) — "RS-22: a lista de denúncias não traz quem denunciou": o corpo
    não contém o nome, o e-mail nem o id do usuário que denunciou, em nenhum nível; e denunciar
    responde 201 com o corpo vazio.
  - Controller (RF-31, desejável) — "RS-22: a consulta já denunciou responde só sobre a própria
    conta": com João tendo denunciado O2 e Maria não, a sessão de Maria recebe
    `{ "denunciou": false }` e a de João `{ "denunciou": true }`, inclusive com `usuarioId` de
    João acrescentado à consulta; o corpo tem só o campo `denunciou`.
  - Controller (fatia 3) — as respostas de categoria, que não trazem autor, motivo nem registro
    do histórico: o teste do RS-49 que leva "RS-22" no nome.
  - Controller (fatia 4) — "RS-22, RS-48: o detalhe traz as datas da oportunidade e nada da
    edição da organização": depois de publicar e de editar, com o relógio em instantes
    diferentes, o corpo de `GET /api/oportunidades/{id}`, sem sessão, tem `criadaEm` e
    `editadaEm` com os instantes do servidor, e não tem `editadoEm` nem `versao` da organização,
    nem id, nome ou e-mail do responsável, em nenhum nível.
  - Controller (fatia 4) — a data e o motivo da remoção, que só a organização dona recebe: o
    teste do RS-50 que leva "RS-22" no nome.
  - Service (fatia 5) — "RS-22: inscrição em oportunidade indisponível volta sem local, início
    nem modalidade", parametrizado pela causa (oportunidade removida, organização `PENDENTE`,
    organização `REJEITADA`) e pelo status da inscrição: os três campos são nulos e
    `oportunidadeDisponivel` é falso; com a oportunidade disponível, os três vêm preenchidos.
  - Controller (fatia 5) — "RS-22: Minhas inscrições não entrega o local nem o início de
    oportunidade indisponível": com a inscrição `ACEITA` de Maria numa oportunidade de local
    reconhecível, o corpo de `GET /api/inscricoes/minhas` contém o local; depois de o `ADMIN`
    remover a oportunidade e, em outro caso, de rejeitar a organização, o corpo não contém o
    texto do local, os três campos são nulos e o título continua.
  - Controller (busca ampliada) — `demonstracao` na busca e no detalhe, sem nada do
    responsável: o teste do RS-56 que leva "RS-22" no nome.
  - Revisão — nenhum controller devolve entidade.

#### RS-23

**Erros sem detalhe interno.**

- Todo erro sai em um único formato, `application/problem+json`, com mensagem em português. Isso
  inclui os erros da cadeia de segurança (401, 403), rota inexistente, método não aceito e corpo
  malformado.
- Nenhuma resposta traz rastro de erro, nome de classe, de tabela ou de coluna, nem trecho de SQL.
- Erro inesperado responde 500 com "Ocorreu um erro inesperado. Tente de novo mais tarde."
- Violação de unicidade no banco (e-mail repetido, inscrição repetida, denúncia repetida e, desde
  a fatia 3, nome de categoria repetido, ao criar e ao renomear) responde 409, não 500. Desde a
  fatia 4, também o título de mesma chave na mesma organização, ao publicar e ao editar, com a
  mensagem genérica de RF-11 / CA-13 (a regra está no RS-16).
- Recusa da chave estrangeira da categoria, na corrida entre remover uma categoria e publicar
  nela, também não é 500 (fatia 4; decisão do usuário em 2026-12-03, item 26 de
  [`cenarios/fatia-4.md`](cenarios/fatia-4.md)). Ao publicar e ao editar oportunidade, a
  gravação recusada porque a categoria deixou de existir responde 400 com o campo `categoriaId`
  e a mensagem de RF-11 / CA-14, e nada é gravado. Ao remover a categoria, a exclusão recusada
  porque uma oportunidade acabou de ser ligada a ela responde 409 com a mensagem de categoria em
  uso (RF-09 / CA-7 e CA-20); a categoria continua existindo, e nenhum registro é acrescentado
  ao histórico (RS-49). Na gravação da oportunidade, a recusa da restrição do título e a da
  chave estrangeira da categoria são distinguidas pelo nome da restrição. Para a conversão acontecer dentro da operação, a gravação
  e a exclusão são enviadas ao banco nela, como no nome da categoria (RS-16). Violação de
  integridade que a operação não reconhece continua sendo o 500 genérico, sem detalhe.
- Parâmetro de consulta ou de caminho inválido responde 400 com a lista `campos`, sem o texto da
  exceção de conversão (fatia 4, item 22 dos cenários; a regra está no RS-16).
- **Corpo ilegível no tipo do campo responde 400 no campo** (Fase 7, 2026-12-06, F7-8). Até
  aqui, o valor que o leitor de JSON não convertia para o tipo do campo (`"2026-02-30"`,
  `"31/12/2000"` ou `"+1000000000-01-01"` numa data, por exemplo) caía no 400 genérico de corpo
  malformado: "A requisição está inválida.", sem `campos`, e a tela mostraria o erro longe do
  campo. Passa a valer: quando a leitura do corpo falha (`HttpMessageNotReadableException`) e a
  causa é uma `tools.jackson.databind.exc.MismatchedInputException` (o que inclui a
  `InvalidFormatException`) **com caminho**, a resposta é 400 no formato de `campos`, com uma
  chave só, o caminho do campo, e a mensagem fixa "Valor inválido.", a mesma do parâmetro de
  consulta que não converte (RS-16).
  - **O caminho** são os nomes de propriedade (`getPropertyName()`) dos elementos de
    `JacksonException.getPath()`, na ordem, unidos por ponto: `dataNascimento`,
    `responsavel.dataNascimento`, `inicio`. Elemento sem nome de propriedade (a posição numa
    lista) fica de fora: o erro num item de `conferencias` sai na chave `conferencias` (FV-4).
    API conferida no jar do Jackson 3.1.8 e no Context7 em 2026-12-06.
  - **Nada da biblioteca na resposta.** Nunca o valor enviado, o tipo esperado, o nome de
    classe nem a mensagem do Jackson, que traz os três.
  - **Sem caminho, o 400 genérico de sempre** (FV-5). JSON malformado (chave sem fechar, corpo
    vazio, corpo que não é um objeto), causa de outro tipo ou caminho que fica vazio continuam
    respondendo 400 com "A requisição está inválida.", sem `campos`. Nunca 500.
  - **A chave só traz nome de campo declarado no DTO.** Campo desconhecido no corpo continua
    ignorado (RS-12) e não entra em caminho nenhum; nenhum DTO de entrada tem campo do tipo
    mapa nem coletor de campo desconhecido, que poriam texto do cliente na chave. A tela usa a
    chave só para achar o campo dela (RS-17, FI-2).
  - Nada é gravado: a leitura falha antes de o controller ser chamado. Vale para toda operação
    com corpo.
- **Nenhuma entrada gera 500: a rodada adversarial** (Fase 7, 2026-12-06, F7-10). Nenhum teste
  mandava entrada hostil de verdade a cada operação, e foi assim que as datas extremas passaram
  (F7-1, F7-2). Passa a existir um teste parametrizado por operação com corpo e por listagem
  paginada, que fixa a regra: **entrada hostil recebe a resposta da regra que a recusa, sempre
  4xx, e nunca 5xx.** Não é requisito novo (FV-1): é a verificação deste requisito aplicada a
  todas as operações.
  - **Em cada operação com corpo,** com a sessão do perfil permitido, o token CSRF (RS-08) e um
    corpo válido, uma troca por vez:
    1. cada campo de data com as datas extremas: `+999999999-12-31`, `-999999999-01-01` e
       `0999-12-31` (com `T00:00` depois da data, no `inicio`);
    2. cada campo de data com o que o leitor não lê: `+1000000000-01-01`, `2026-02-30` e
       `31/12/2000`;
    3. cada campo de data com número (`0`, `99999999999999` e `-99999999999999`) e com vetor
       (`[2008,12,2]`, `[999999999,12,31]`, `[2026,2,30]` e `[]`);
    4. cada campo de texto obrigatório só com U+00A0 (um e dez seguidos).
  - **Em cada listagem paginada,** com a sessão do perfil permitido: `page=2147483647`,
    `page=42949673`, `page=-1`, `page=99999999999`, `page=abc`, `size=2147483647` e `size=0`.
  - **O que o teste exige.** Em todos os casos, o status nunca é 5xx; a resposta de erro sai em
    `application/problem+json`, e o corpo não contém o valor enviado, `java.`, `org.`,
    `tools.jackson`, `Exception` nem `SQL`. Nos itens 1 e 2, o status é 400 e `campos` traz o
    caminho do campo trocado. No item 3, a resposta é 400 ou a de sucesso, conforme a data lida
    cumpra ou não as regras do RS-16 e do RS-34. No item 4, a resposta é 4xx, e nada é criado
    nem alterado: campo obrigatório feito só de espaços do Unicode conta como vazio (FV-10); no
    pedido de redefinição, a resposta única do RS-36 também atende, porque não diz nada nem cria
    nada. Em `page=2147483647` e `page=42949673`, 400 com `campos.page` (RS-26).
  - **Operações com corpo que entram** (23, tiradas dos controllers em 2026-12-06; o RF-31 não
    foi construído, e as operações de denúncia entram se ele for):
    `POST /api/usuarios`, `POST /api/organizacoes`, `POST /api/auth/login`,
    `POST /api/auth/senha/vazamento`, `POST /api/auth/senha/pedido` e
    `POST /api/auth/senha/redefinicao` (as seis públicas); `PUT /api/usuarios/eu`,
    `PUT /api/usuarios/eu/senha`, `POST /api/usuarios/eu/exclusao`, `POST /api/usuarios/busca`
    e `PUT /api/usuarios/{id}/situacao`; `PUT /api/organizacoes/minha`,
    `POST /api/organizacoes/{id}/aprovacao` e `POST /api/organizacoes/{id}/rejeicao`;
    `POST /api/categorias`, `PUT /api/categorias/{id}` e `POST /api/categorias/{id}/remocao`;
    `POST /api/oportunidades`, `PUT /api/oportunidades/{id}` e
    `POST /api/oportunidades/{id}/remocao`; `POST /api/inscricoes`, `PUT /api/inscricoes/{id}`
    e `PUT /api/inscricoes/{id}/status`.
  - **Campos de data** (itens 1 a 3): `dataNascimento` em `POST /api/usuarios`;
    `responsavel.dataNascimento` em `POST /api/organizacoes`; `inicio` e `prazo` em
    `POST /api/oportunidades` e em `PUT /api/oportunidades/{id}`. Nas outras operações só cabe
    o item 4.
  - **Listagens paginadas que entram** (6, as do RS-26): `GET /api/oportunidades` (pública),
    `GET /api/organizacoes/minha/oportunidades`, `GET /api/inscricoes/minhas`,
    `GET /api/inscricoes?oportunidadeId=`, `GET /api/organizacoes` e `POST /api/usuarios/busca`.
  - **Operação nova com corpo ou paginada entra na lista do teste no mesmo commit** (Revisão).
  - **Só local e no CI,** contra o `tsugira_test`: a rodada adversarial nunca roda contra o
    site publicado ([ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md)).

**Protege:** RNF-03, RNF-05, RF-09 (CA-7, CA-20), RF-11 (CA-13, CA-14), RF-13, RF-15 (CA-7,
  CA-13).

**Verificação:**

  - Controller — "RS-23: erro inesperado responde 500 sem detalhe interno": o corpo não contém
    `trace`, `exception`, `java.`, `org.` nem `SQL`.
  - Controller — "RS-23: corpo malformado responde 400 no formato padrão"; "RS-23: 401 e 403 saem
    no formato padrão".
  - Service — "RS-23: violação de unicidade vira conflito, não erro interno".
  - Service (fatia 3) — "RS-23, RS-16: a corrida pelo nome da categoria vira conflito, não erro
    interno": o critério está no RS-16.
  - Service (fatia 4) — "RS-23: categoria removida durante a publicação vira 400 em categoriaId,
    não erro interno": com a categoria encontrada na consulta e a gravação falhando pela chave
    estrangeira (no teste, o repositório simulado lança a violação de integridade), publicar e
    editar lançam o erro de validação do campo `categoriaId`, e nada é gravado.
  - Service (fatia 4) — "RS-23, RS-49: a remoção de categoria que perde a corrida vira conflito,
    não erro interno": com nenhuma oportunidade encontrada na consulta e a exclusão falhando
    pela chave estrangeira, remover lança o conflito com a mensagem de RF-09 / CA-7, e nenhum
    registro é gravado no histórico.
  - Controller (fatia 4) — "RS-23: a recusa da chave estrangeira da categoria sai no formato
    padrão, sem detalhe interno": com o service lançando cada um dos dois erros, as respostas
    são 400 com `campos.categoriaId` e 409, em `application/problem+json`, e os corpos não
    contêm `SQL`, `constraint`, `fk_` nem nome de tabela.
  - Controller (fatia 4) — o parâmetro de consulta inválido: o teste do RS-16 que leva "RS-23"
    no nome.
  - Service (fatia 4) — a corrida pelo título da oportunidade: o teste do RS-16 que leva "RS-23"
    no nome.
  - Controller (Fase 7; F7-8) — "RS-23: valor ilegível no tipo do campo responde 400 no campo":
    `POST /api/usuarios` com `dataNascimento` igual a `"2026-02-30"` responde 400 em
    `application/problem+json`, com `campos.dataNascimento` igual a "Valor inválido.";
    `POST /api/organizacoes` com `responsavel.dataNascimento` igual a `"31/12/2000"`, com a chave
    `responsavel.dataNascimento`; `PUT /api/oportunidades/{id}` com `inicio` igual a
    `"+1000000000-01-01T00:00"`, com a chave `inicio`. Em todos, `campos` tem uma chave só, o
    corpo não contém o valor enviado, `LocalDate`, `tools.jackson`, `java.` nem `Exception`, nada
    é criado e a oportunidade continua como estava. "RS-23: o erro num item de lista sai na chave
    da lista" (FV-4): a aprovação de organização com um item de `conferencias` que não é um dos
    valores aceitos responde 400 com a chave `conferencias`, sem posição.
  - Controller (Fase 7; FV-5) — "RS-23: JSON malformado continua no 400 genérico, sem campos":
    `POST /api/usuarios` com chave sem fechar, com corpo vazio e com o corpo `[]` responde 400
    com "A requisição está inválida.", sem `campos`.
  - Controller (Fase 7; F7-10) — "RS-23: nenhuma entrada hostil gera 500", parametrizado pelas 23
    operações com corpo e pelas 6 listagens paginadas da lista acima, com os casos e o critério
    do item "Nenhuma entrada gera 500". Cada caso leva no nome do parâmetro a operação, o campo e
    o valor trocado, para a falha dizer onde está.
  - Revisão (Fase 7) — a lista de operações do teste "nunca 500" confere com os mapeamentos dos
    controllers; operação nova com corpo ou paginada entra nela no mesmo commit; nenhum DTO de
    entrada tem campo do tipo mapa nem coletor de campo desconhecido; o tratador nunca usa a
    mensagem da exceção do Jackson.

#### RS-24

**Frontend e API no mesmo host; CORS com uma origem explícita.**

- O frontend e a API são servidos no mesmo host. No desenvolvimento, o frontend chama a API por
  caminho relativo (`/api`) e o proxy do Vite encaminha para o backend; na implantação, os dois
  ficam na mesma origem. Não é preferência: o cookie de sessão `SameSite=Strict` (RS-07) não
  acompanha chamadas entre sites, e o cookie `XSRF-TOKEN` (RS-08) só é lido pelo JavaScript de uma
  página do mesmo host. Em `localhost`, portas diferentes continuam sendo o mesmo host, e
  funcionam.
- A API só aceita chamadas de navegador vindas da origem do frontend, lida de variável de ambiente
  e sem valor padrão. Nunca `*`, nunca um padrão que aceite várias origens, nunca a origem do
  pedido devolvida sem conferir. Só essa origem pode enviar credenciais. Métodos aceitos: `GET`,
  `POST`, `PUT` e `DELETE`.
- **Na publicação de teste (ADR-037, 2026-12-05).** O navegador só vê o host do Netlify, que
  entrega o frontend e repassa `/api/*` à API no Northflank (RS-54): para o navegador, frontend
  e API continuam no mesmo host, e os dois cookies valem nele. Para o backend é diferente: toda
  escrita do navegador chega com o cabeçalho `Origin` igual a `FRONTEND_ORIGEM` e com o nome de
  outro servidor, o do Northflank. Ela é tratada como chamada entre origens e só passa porque a
  origem é a configurada; por isso um `FRONTEND_ORIGEM` errado faz todo `POST` responder 403
  (RS-41).
- **Cabeçalhos encaminhados são ignorados** (item 14 de
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md)). A configuração fixa
  `server.forward-headers-strategy=none`, em vez de deixar o padrão. Sem valor, o Spring Boot
  escolhe a estratégia sozinho quando detecta uma plataforma de nuvem (a conferir: quais
  plataformas ele detecta e se o Northflank é uma delas), e `X-Forwarded-Host` e
  `X-Forwarded-Proto` passariam a dizer à aplicação qual é o servidor e o esquema dela: é com
  esses dois valores que o CORS decide se uma chamada é da mesma origem. Com `none`, nenhum
  `X-Forwarded-*` nem `Forwarded` muda nada, e nenhum filtro de cabeçalhos encaminhados é
  registrado: um `POST` de outra origem responde 403 mesmo com `X-Forwarded-Host` forjado para
  parecer a própria. O link de redefinição já não dependia desses cabeçalhos (RS-41).
- **Cookies sem depender do esquema (revisto em 2026-12-05, pedido do usuário).** Sem os
  cabeçalhos, o backend não sabe que a pessoa chegou por HTTPS; por isso nenhum cookie tira o
  `Secure` do pedido. O cookie de sessão já era sempre `Secure`, `HttpOnly`, `SameSite=Strict` e
  `Path=/api` (RS-07); o `XSRF-TOKEN` passou a sair sempre `Secure` e `SameSite=Strict`, sem
  `HttpOnly` (o frontend precisa lê-lo), pelo `setCookieCustomizer` do `CookieCsrfTokenRepository`.
  Até essa data ele saía sem `Secure` atrás do proxy, o que o primeiro deploy confirmou.
  Verificação: "RS-08, RS-24: o cookie XSRF-TOKEN sai sempre Secure, sem depender de HTTPS no
  pedido nem de cabeçalhos encaminhados..." (Controller) e "RS-08, RS-24: num pedido HTTP real, sem
  HTTPS e com X-Forwarded-Proto http, o cookie XSRF-TOKEN sai Secure e SameSite=Strict, sem
  HttpOnly" (Inicialização; o MockMvc não escreve o `SameSite`).

**Protege:** RNF-05.

**Verificação:**

  - Controller — "RS-24: a consulta prévia da origem configurada é aceita com credenciais".
  - Controller — "RS-24: a consulta prévia de outra origem é recusada": a resposta não traz
    `Access-Control-Allow-Origin`.
  - Cliente HTTP — "RS-24: o apiClient chama a API por caminho relativo".
  - Revisão — o proxy do Vite aponta para o backend; nenhum endereço absoluto da API no frontend.
  - Controller (publicação de teste) — "RS-24: POST de outra origem é recusado mesmo com
    X-Forwarded-Host forjado": com sessão válida e token CSRF, um `POST` de escrita com
    `Origin: https://site-falso.example`, `X-Forwarded-Host: site-falso.example`,
    `X-Forwarded-Proto: https` e `Forwarded: host=site-falso.example;proto=https` responde 403 e
    nada é gravado; o mesmo `POST`, com a origem configurada e os mesmos cabeçalhos forjados, é
    aceito.
  - Inicialização (publicação de teste) — "RS-24: a estratégia de cabeçalhos encaminhados é none
    e nenhum filtro de cabeçalhos encaminhados existe": a propriedade lida do ambiente é `none`
    e o contexto não tem o filtro (nome da classe: a conferir). O `application.properties` dos
    testes substitui o principal: a propriedade é repetida nele.
  - Configuração (publicação de teste) — "RS-24: o application.properties de produção fixa
    server.forward-headers-strategy=none": o teste lê `backend/src/main/resources/application.properties`
    como texto, porque os outros testes rodam com o arquivo de teste.
  - Roteiro (publicação de teste) — no site publicado, um `POST` enviado direto ao host da API,
    com `Origin` e `X-Forwarded-Host` de outro site, responde 403.

#### RS-25

**Cabeçalhos de segurança padrão mantidos.** Os cabeçalhos que o Spring Security envia por padrão
não são desligados nem afrouxados. Toda resposta da API traz `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY` e `Cache-Control` com `no-store`.

**Protege:** RNF-05.

**Verificação:**

  - Controller — "RS-25: as respostas trazem os cabeçalhos de segurança padrão", em uma resposta
    pública e em uma protegida.
  - Revisão — nenhum cabeçalho desabilitado na configuração de segurança.

### Abuso

O limite de tentativas de senha é o [RS-04](#rs-04).

#### RS-26

**Paginação com tamanho máximo.** Toda listagem que cresce com o uso é paginada: busca pública,
minhas oportunidades, minhas inscrições, inscrições de uma oportunidade, organizações, usuários e,
com o RF-31, denúncias. O tamanho de página padrão é 20 e o máximo é 50; um pedido acima disso é
atendido com 50. Categorias e indicadores são listas pequenas, mantidas pelo `ADMIN`, e não são
paginadas. (As sugestões de cidade, que tinham limite fixo de 10, saíram na busca ampliada,
2026-12-05; RS-09.) A busca pública continua paginada com o `texto` de várias palavras: o padrão
de 20, o máximo de 50 e a ordem fixa não mudam. O histórico de decisões de uma organização (RS-15, fatia 2)
também não é paginado: cada registro nasce de uma decisão do `ADMIN`, e só ele lê a lista; a
ordem é fixa no servidor, e `page`, `size` e `sort` enviados são ignorados (o teste está no
RS-15).

**Lista de usuários com filtros e busca (2026-12-05).** A lista de usuários do `ADMIN` continua
paginada quando ganha os filtros de situação e de perfil e a busca por nome ou e-mail: o padrão
de 20, o máximo de 50 e a ordem fixa valem com qualquer combinação deles, e o `sort` continua
ignorado. As regras dos filtros e do termo estão na
[seção dos usuários](#usuários-registro-da-desativação-e-da-reativação).

**A ordenação é fixa no servidor.** O parâmetro `sort` enviado pelo cliente é ignorado em toda
listagem paginada e nunca chega à consulta. Sem isso, quem lista poderia ordenar por coluna que a
resposta não mostra, como o hash da senha ou a data de nascimento, e deduzir o valor pela ordem
dos itens. A ordem de cada listagem é a definida em [`04-uml/classes.md`](04-uml/classes.md).

**Página acima do teto responde 400** (Fase 7, 2026-12-06, F7-9). O número da página (`page`,
que começa em 0) tem teto: **42 949 672**, o maior com que a página de 50 itens, o máximo, ainda
começa numa posição que cabe no inteiro de 32 bits da posição inicial da consulta JPA
(42 949 672 × 50 = 2 147 483 600). Acima dele, em toda listagem paginada (as seis da lista do
teste "nunca 500" do RS-23), a resposta é 400 no formato do RS-23, com `campos.page` e a
mensagem fixa "Valor inválido.", a do parâmetro que não converte (RS-16), e a consulta não é
feita. O teto é o mesmo com qualquer `size` e é conferido num ponto só, antes de qualquer
listagem (FV-6). Antes, `page=2147483647` levava a posição para fora do inteiro, e a busca
pública, sem sessão, respondia 500 (levantado sem executar; o teste confirma).

- Página dentro do teto e além do fim da lista continua respondendo 200, com a lista vazia.
- O que a paginação do Spring Data já faz com `page` negativo, não numérico ou grande demais
  para um inteiro (`page=-1`, `page=abc`, `page=99999999999`) não muda: o teste "nunca 500" do
  RS-23 só exige que nada disso dê 5xx.
- A tela não pede página acima do teto em nenhuma navegação; quem decide é a API (RS-17).

**Protege:** RF-08, RF-12, RF-15, RF-20, RF-23, RF-25, RF-31 (CA-8), RNF-04, RNF-05.

**Verificação:**

  - Controller — "RS-26: tamanho de página acima do máximo é limitado a 50": com `size=1000`, a
    resposta traz no máximo 50 itens e informa tamanho 50. Um teste por listagem.
  - Controller — "RS-26: sem parâmetros, a página tem 20 itens".
  - Controller — "RS-26: sort do cliente é ignorado": com `sort` apontando para um campo que a
    resposta não mostra (na lista de usuários, o do hash da senha) e, em outro caso, para um campo
    que não existe, a resposta é 200 e traz os itens na mesma ordem de quando o parâmetro não é
    enviado. Um teste por listagem paginada.
  - Controller (2026-12-05) — "RS-26: a lista de usuários com filtro e busca limita o tamanho a
    50 e ignora o sort do cliente": com situação, perfil e termo preenchidos e 60 contas que
    casam, `size=1000` devolve 50 itens; sem `size`, 20; e `sort` pelo hash da senha não muda a
    ordem nem dá 500.
  - Controller (Fase 7; F7-9) — "RS-26: página acima do teto responde 400 em campos.page, antes
    da consulta", parametrizado pelas seis listagens paginadas, com a sessão do perfil
    permitido: `page=42949672` responde 200, com a lista vazia; `page=42949673` e
    `page=2147483647` respondem 400 em `application/problem+json`, com `campos.page` igual a
    "Valor inválido.", com `size=20` e com `size=50`, e o corpo não contém o valor enviado.
    Na busca pública, sem sessão.
  - Revisão (Fase 7; FV-6) — a conferência do teto fica num ponto só, antes de o controller
    chamar o service, e vale para toda listagem paginada; nenhum controller nem service a
    repete, e nenhuma listagem a contorna.

### Segredos e dependências

#### RS-27

**Segredos só por variável de ambiente.**

- Senha do banco, chave do token (`JWT_SECRET`), senhas de `ADMIN` e de demonstração e a
  credencial do SMTP (usuário e senha do envio de e-mail, RS-42) vêm de
  variável de ambiente, lida do `.env` local; a lista completa está no `.env.example` e em
  [05-arquitetura.md](05-arquitetura.md). `DEMO_ATIVA` liga os dados de demonstração e não é
  segredo. Nenhum valor real e nenhum valor padrão aparece em código,
  arquivo de configuração, teste ou workflow.
- O `.env` está no `.gitignore` (já está) e nunca é commitado. O `.env.example` é commitado, só
  com os nomes e exemplos evidentes.
- Sem a chave do token, ou com uma chave de menos de 32 bytes, o backend não inicia e diz o
  motivo sem mostrar o valor.
- **O que chega ao frontend (decisão do usuário na PL-12).** Toda variável que o build do Vite
  expõe vai parar no código que qualquer visitante baixa. O frontend lê o `.env` da raiz
  (`envDir`), o mesmo dos segredos, e por isso o prefixo é a única barreira: `envPrefix` tem só
  `CONTATO_`, nunca texto vazio nem prefixo de segredo (`DB_`, `JWT_`, `SMTP_`, `ADMIN_`, `DEMO_`),
  e nenhuma variável com segredo começa com `CONTATO_`. O `VITE_` padrão deixa de ser exposto.
  Hoje só `CONTATO_EMAIL` chega lá: o e-mail de contato da equipe na página "Ajuda" (RF-32), que
  não é segredo e deve ser uma caixa da equipe, não o e-mail pessoal de alguém. Por ser valor do
  build, não dado de usuário, o link `mailto:` dele não passa pela regra de links do RS-21; aparece
  sem HTML (RS-20). Nenhum `define` do `vite.config.js` leva valor do ambiente ao código. Conferir
  na documentação oficial da biblioteca antes do código: `envDir`, `envPrefix` e quais variáveis do processo o Vite também
  expõe.
- O CI varre o histórico inteiro em busca de segredos (gitleaks, já ativo).

A senha `senha-descartavel-so-do-ci` do workflow não é segredo: vale só no MySQL descartável do
job de testes.

**Protege:** RF-32, RNF-05, RNF-07.

**Verificação:**

  - CI — job `seguranca`, passo de varredura de segredos.
  - Inicialização — "RS-27: o backend não inicia sem a chave do token ou com chave curta".
  - Inicialização (/gate da publicação de teste) — "RS-27, RS-42: com SMTP_HOST e sem a credencial
    do SMTP, o backend não inicia e não mostra o valor" (`EmailSenderInicializacaoTest`; sem as duas,
    sem `SMTP_PASSWORD` e sem `SMTP_USER`).
  - CI — "RS-27: o bundle de produção não contém segredo do `.env`" (PR 4): o CI cria na raiz um
    `.env` descartável com valores-sentinela evidentes para `JWT_SECRET`, `DB_PASSWORD`,
    `SMTP_PASSWORD`, `ADMIN_SENHA`, `DEMO_SENHA` e `CONTATO_EMAIL`, roda `npm run build` e procura
    em `frontend/dist`: nenhum nome nem valor-sentinela dos segredos aparece, e o valor de
    `CONTATO_EMAIL` aparece (prova de que a busca olha o lugar certo).
  - Revisão — nenhuma propriedade de segredo com valor padrão; `.env.example` sem valor real, com
    `CONTATO_EMAIL` marcada como pública; `vite.config.js` com `envPrefix` só `CONTATO_` e sem
    `define` com valor do ambiente.

#### RS-28

**Dependências vigiadas e verificadas no CI.** A escolha da ferramenta está no
[ADR-011](decisoes/ADR-011-verificacao-de-dependencias-do-backend.md).

- O Dependabot cobre `github-actions` (já ativo), `maven` em `/backend` e `npm` em `/frontend`,
  estes dois a partir do PR que criar cada projeto, e, desde a publicação de teste, `docker` em
  `/backend` (RS-53). **Pausa até a entrega** (decisão do usuário, 2026-12-05, registrada em
  `ESTADO.md`): até 2026-12-14, `open-pull-requests-limit: 0` nos quatro ecossistemas suspende
  os PRs de atualização de versão. **Alertas e PRs de segurança** (decisão do usuário,
  2026-12-06): os alertas do Dependabot estão ligados no repositório e os PRs automáticos de
  segurança, desligados; a cada alerta, a correção é aplicada à mão num PR próprio (como no
  #36), com o `/gate`. O job `seguranca`, abaixo, não muda. As imagens não têm
  PR de segurança: RS-53 e RR-31 (f).
- O job `seguranca` reprova o PR quando há vulnerabilidade conhecida: no frontend,
  `npm audit --audit-level=high` (já ativo); no backend, OSV-Scanner sobre `backend/pom.xml`,
  incluindo as dependências transitivas (as que o Spring Boot traz, não só as declaradas). A
  consulta envia ao OSV.dev só nomes e versões de bibliotecas públicas.
- Exceção só com registro no arquivo de configuração do OSV-Scanner, com o identificador da
  vulnerabilidade, o motivo e a data de validade, aprovado no PR.
- Dependência nova só entra com necessidade demonstrada; biblioteca fora da stack exige ADR.

**Protege:** RNF-05, RNF-07.

**Verificação:**

  - CI — job `seguranca`, passos de dependências do frontend e do backend.
  - Revisão — `.github/dependabot.yml` com os três ecossistemas depois da Fase 5.

#### RS-29

**Conta `ADMIN` e contas de demonstração sem senha no repositório.** A razão está no
[ADR-012](decisoes/ADR-012-criacao-da-conta-admin.md).

- Não existe cadastro público de `ADMIN` (RS-12).
- Na inicialização, o backend cria a conta `ADMIN` com o e-mail e a senha vindos do ambiente, só
  se ainda não existir usuário com esse e-mail. Conta que já existe não é alterada.
- A senha do `ADMIN` cumpre o RS-02 e é gravada conforme o RS-01. Se não cumprir, o backend não
  inicia e diz o motivo sem mostrar a senha. Sem as variáveis, nenhum `ADMIN` é criado. Desde o PR
  de senhas, cumprir o RS-02 inclui maiúscula, minúscula, número e símbolo e só caracteres do
  conjunto: `ADMIN_SENHA` ou `DEMO_SENHA` sem maiúscula, sem minúscula, sem número ou sem símbolo,
  ou com acento ou espaço, impede o início.
- Os dados de demonstração (RNF-08) só são carregados quando ativados de propósito
  (`DEMO_ATIVA=true`), nunca por padrão. As contas deles usam uma senha vinda do ambiente.
- Nenhuma senha e nenhum hash de senha de qualquer conta vai para o repositório: nem em migração,
  nem em arquivo de dados, nem no README, que lista só os e-mails fictícios.
- **Requisito de implantação (decisão do usuário na PL-3).** Onde o envio de e-mail está
  configurado (RS-42), `ADMIN_EMAIL` é uma caixa real, controlada pela equipe e com segundo fator
  no provedor: é para ela que vai o link de redefinição de senha da conta `ADMIN`
  ([seção 5.3](#53-avaliação-de-p-18-o-admin-usa-esqueci-minha-senha)). Endereço fictício só
  serve onde não há SMTP: no perfil `dev` ou sem configuração de envio. A caixa real do
  `ADMIN_EMAIL` não tem como ser conferida pelo código e continua por revisão.
- **Demonstração onde há SMTP (ADR-041, revê a PL-13 em 2026-12-05).** As contas de demonstração
  usam o domínio reservado `example.com` (RFC 2606), e o envio para ele é descartado (RS-42): o
  link de uma conta de demonstração nunca sai do backend, e ninguém toma a conta pela caixa de um
  domínio com dono. Por isso a demonstração e o SMTP convivem; a trava antiga, que impedia o
  backend de iniciar com `DEMO_ATIVA=true` e `SMTP_HOST` fora do perfil `dev`, saiu.
- **Trava do e-mail da equipe (IN-5; decisão do usuário em 2026-12-04, com o item 12 de
  [`cenarios/fatia-6.md`](cenarios/fatia-6.md)).** É a verificação da condição do aceite do RR-23:
  o `ADMIN` escreve às organizações pelo `CONTATO_EMAIL`, que não pode ser o e-mail de login. O
  backend passa a ler `CONTATO_EMAIL`, que até a fatia 5 só ia ao build do frontend (RS-27), e, ao
  iniciar:
  - com `CONTATO_EMAIL` e `ADMIN_EMAIL` iguais **depois da normalização do RS-16** (aparar os
    espaços e passar a minúsculas), não inicia, em qualquer perfil: `Equipe@x` e ` equipe@x` são
    o mesmo endereço, e a comparação literal os deixaria passar;
  - fora do perfil `dev`, sem `CONTATO_EMAIL` (ausente, vazia ou só de espaços), não inicia: sem
    o valor, a comparação de cima não conferiria nada. No perfil `dev` a falta é aceita, e a
    comparação só acontece quando as duas variáveis existem (SG-3);
  - a mensagem do erro, que vai para o log, diz qual variável trocar ou preencher
    (`CONTATO_EMAIL`) e não mostra nenhum dos dois e-mails, como a falta de `JWT_SECRET` não
    mostra a chave (RS-27, RS-33).

  Dois limites. A trava compara o que o backend recebe: o `CONTATO_EMAIL` da página "Ajuda" é
  gravado no build do frontend, que na publicação fica em outro painel
  ([ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md)), e os dois valores têm de ser
  o mesmo, por roteiro e revisão. E ela pega o endereço igual, não dois endereços da mesma caixa
  (um apelido, ou o `+texto` que alguns provedores aceitam): isso continua regra de operação
  (RR-23).
- **Dados de demonstração já carregados (fatia 6; item 8 dos cenários).** Se qualquer e-mail das
  contas de demonstração já existe no banco, o carregamento não cria, não altera e não apaga
  nada, e o backend inicia. Conta que já existe nunca tem a senha nem outro dado trocado pelo
  carregamento, como a conta `ADMIN`, e dado já existente nunca impede o início: antes, excluída
  a conta de demonstração que servia de marca, o início seguinte tentava recarregar e parava nos
  e-mails que tinham ficado.
- **Uma só conta `ADMIN` ativa** (2026-12-05). O que a inicialização faz com as outras contas
  `ADMIN` quando o `ADMIN_EMAIL` muda, e os casos em que ela deixa de iniciar, estão no
  [RS-55](#rs-55). A regra "conta que já existe não é alterada" continua valendo para o nome, o
  e-mail, a senha e o perfil; a situação (ativa ou desativada) passa a seguir o RS-55.
- **Publicação de teste: contas do ambiente** (decisões 5, 7 e 8 do usuário em 2026-12-05, sobre
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md);
  [ADR-043](decisoes/ADR-043-publicacao-de-teste-decisoes-de-seguranca.md)).
  - **`ADMIN` para quem avalia.** `ADMIN_EMAIL` é uma caixa real,
    com segundo fator no provedor; `ADMIN_SENHA` é exclusiva do site
    publicado: não é a do `.env` local nem a de outro serviço. A credencial chega a quem avalia
    só pelo formulário de entrega: nunca pelo repositório, pelo README, por `08-entrega.md`, por
    PR, issue ou captura de tela. Criada a conta, a variável `ADMIN_SENHA` é apagada do painel:
    ela só é lida na criação (trocá-la depois não muda a senha), e fora do painel ela não vaza
    por ele.
  - **Demonstração ligada.** A publicação de teste roda com `DEMO_ATIVA=true`, o contrário do
    que a seção 6 pedia até 2026-12-05. `DEMO_SENHA` cumpre o RS-02, é gerada para a publicação
    e vai só a quem avalia, pelo mesmo canal; o roteiro traz, por escrito, como restaurar a
    demonstração depois de alguém trocar uma senha ou excluir uma conta (o carregamento não se
    refaz sozinho: item anterior). O que sobra está no RR-32.
  - **Trava: `DEMO_SENHA` diferente da senha do `ADMIN`.** Com `DEMO_ATIVA=true`, em qualquer
    perfil, o backend não inicia se `DEMO_SENHA` for igual a `ADMIN_SENHA` (comparação exata,
    quando `ADMIN_SENHA` está preenchida) ou se conferir com a senha gravada da conta do
    `ADMIN_EMAIL` (conferência do BCrypt, quando a conta existe). A segunda comparação existe
    porque a variável `ADMIN_SENHA` é apagada do painel depois da primeira subida, e é numa
    restauração da demonstração, já sem ela, que a senha repetida passaria (PT-3). A mensagem
    diz para trocar `DEMO_SENHA` e não mostra senha nenhuma. Com `DEMO_ATIVA=false`, nada é
    comparado.
  - **Caixa só de envio.** A conta do Gmail que envia os links serve só para isso: não é a do
    `ADMIN_EMAIL` nem a do `CONTATO_EMAIL`, tem segundo fator, e o backend usa uma senha de app
    (`SMTP_PASSWORD`), nunca a senha da conta (a conferir: o Gmail só dá senha de app a conta
    com segundo fator). `EMAIL_REMETENTE` é `Tsugira <endereço do SMTP_USER>`, para a mensagem
    chegar com o nome do projeto.
  - **Trava: caixa de envio diferente do `ADMIN_EMAIL`.** Com `SMTP_HOST` preenchido, em
    qualquer perfil, o backend não inicia se `SMTP_USER`, ou o endereço de `EMAIL_REMETENTE`,
    for igual a `ADMIN_EMAIL` depois da normalização do RS-16. De `EMAIL_REMETENTE` compara-se o
    que está entre `<` e `>`; sem eles, o valor inteiro. A mensagem diz qual variável trocar
    (`SMTP_USER` ou `EMAIL_REMETENTE`) e não mostra e-mail nenhum. Sem `SMTP_HOST` ou sem
    `ADMIN_EMAIL`, nada é comparado. Razão: a caixa de envio guarda os links enviados (RR-29), e
    a senha de app dela fica no painel; se fosse a caixa do `ADMIN_EMAIL`, quem lesse o painel
    leria também o link de redefinição da conta `ADMIN`, e toda mensagem mostraria a cada
    pessoa o e-mail de login do `ADMIN` (RR-23 a). A trava pega o endereço igual, não dois
    endereços da mesma caixa, como a do `CONTATO_EMAIL`; e não compara com o `CONTATO_EMAIL`,
    que fica por roteiro (PT-13).
- **Verificação no site publicado** (Fase 7, 2026-12-06; decisões do usuário sobre F7-4, F7-5 e
  F7-6 de [`cenarios/fase-7.md`](cenarios/fase-7.md);
  [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md)).
  - **`DEMO_SENHA` publicada nunca no repositório.** Nem no README, em `08-entrega.md`, em PR,
    issue ou captura, nem "para facilitar": com ela, qualquer visitante troca a senha ou exclui
    uma conta de demonstração (o próximo avaliador não entra) e publica oportunidade proibida
    pelo edital, que fica no ar até o `ADMIN` remover. Se quem avalia precisar dela, vai só pelo
    canal da entrega, como a do `ADMIN`, e o usuário confere o catálogo publicado até a
    avaliação (roteiro).
  - **Nenhuma senha na conversa com o assistente.** A senha do `ADMIN`, a da demonstração e as do
    painel nunca são coladas na conversa, nem para conferir: o histórico dela fica fora do
    controle do projeto. Os logins com senha secreta e os passos de `ADMIN` no site publicado
    são feitos pelo usuário.
  - A credencial do `ADMIN` publicado e a troca da senha depois da avaliação estão no
    [RS-55](#rs-55).

**Protege:** RF-01 (CA-4), RNF-05, RNF-08.

**Verificação:**

  - Inicialização — "RS-29: cria o ADMIN a partir do ambiente, com a senha em BCrypt"; "RS-29: não
    recria nem altera um ADMIN que já existe"; "RS-29: recusa senha de ADMIN fora da política"
    (entre os casos, uma sem maiúscula, uma sem minúscula, uma sem símbolo e uma com acento);
    "RS-29: sem as variáveis, nenhum ADMIN é criado".
  - Inicialização — "RS-29: os dados de demonstração não são carregados por padrão".
  - Inicialização (ADR-041, revê a PL-13) — "RS-29: com DEMO_ATIVA=true e SMTP configurado, fora
    do perfil dev, o backend inicia e carrega a demonstração"; "RS-29: com DEMO_ATIVA=true e sem
    SMTP, o backend inicia"; "RS-29: as contas de demonstração usam o domínio reservado
    example.com" (todas as contas gravadas, fora a do ADMIN, terminam em `@example.com`).
  - Inicialização (IN-5; fatia 6) — "RS-29: com CONTATO_EMAIL igual a ADMIN_EMAIL, o backend não
    inicia", parametrizado: valores idênticos, diferentes só em maiúsculas e iguais salvo
    espaços nas pontas, no perfil padrão e no `dev`. Em todos, a mensagem da falha e a saída do
    log capturada citam `CONTATO_EMAIL` e não contêm nenhum dos dois e-mails. "RS-29: fora do
    perfil dev, sem CONTATO_EMAIL, o backend não inicia" (vazia e só de espaços; ausente cai no
    mesmo valor vazio de `${CONTATO_EMAIL:}` e não é testada porque o CI define a variável), com a
    mensagem citando a variável; "RS-29: no perfil dev, sem CONTATO_EMAIL, o backend inicia";
    "RS-29: com CONTATO_EMAIL diferente de ADMIN_EMAIL, o backend inicia".
  - Inicialização (fatia 6) — "RS-29: com um e-mail de demonstração já cadastrado, o
    carregamento não altera nada e o backend inicia": com `DEMO_ATIVA=true` e uma conta já
    gravada com um dos e-mails de demonstração e outra senha, o contexto sobe, o hash dessa
    conta é o de antes e nenhuma conta de demonstração nova é criada.
  - CI e revisão — gitleaks; busca por `$2a$`, `$2b$` e `$2y$` fora da pasta de testes.
  - Revisão — o `.env.example` e as instruções de execução dizem que, com SMTP configurado,
    `ADMIN_EMAIL` tem de ser uma caixa real. (Até 2026-12-05 esta linha pedia também os dados de
    demonstração desligados com SMTP: deixou de valer com o ADR-041.)
  - Inicialização (publicação de teste) — "RS-29: com DEMO_ATIVA=true e DEMO_SENHA igual a
    ADMIN_SENHA, o backend não inicia": a falha cita `DEMO_SENHA`; nem a mensagem nem a saída do
    log capturada contêm a senha; nenhuma conta de demonstração é criada. "RS-29: com
    DEMO_ATIVA=true e DEMO_SENHA igual à senha gravada do ADMIN, sem ADMIN_SENHA, o backend não
    inicia": a conta `ADMIN` já existe, a variável `ADMIN_SENHA` está vazia e `DEMO_SENHA` é a
    senha dela. "RS-29: com DEMO_ATIVA=false, senhas iguais não impedem o início"; "RS-29: com
    DEMO_SENHA diferente da senha do ADMIN, o backend inicia e carrega a demonstração".
  - Inicialização (publicação de teste) — "RS-29: com SMTP configurado e a caixa de envio igual
    ao ADMIN_EMAIL, o backend não inicia", parametrizado: `SMTP_USER` idêntico, diferente só em
    maiúsculas e com espaços nas pontas; `EMAIL_REMETENTE` só com o endereço e no formato
    `Tsugira <endereço>`. Em todos, a falha cita a variável a trocar, e nem a mensagem nem a
    saída capturada contêm o e-mail. "RS-29: com a caixa de envio diferente do ADMIN_EMAIL, o
    backend inicia"; "RS-29: sem SMTP_HOST, SMTP_USER igual a ADMIN_EMAIL não impede o início".
  - Revisão e roteiro (publicação de teste) — nenhuma senha de `ADMIN` nem de demonstração em
    README, `08-entrega.md`, PR ou captura; `08-entrega.md` traz a restauração da demonstração e
    o passo de apagar `ADMIN_SENHA` do painel; `ADMIN_EMAIL`, `CONTATO_EMAIL` e a caixa de envio
    são três endereços diferentes.
  - CI e revisão (fatia 6) — o `.env.example` e o workflow do CI trazem `CONTATO_EMAIL` também
    para o backend, com valor diferente do de `ADMIN_EMAIL`; o roteiro de publicação manda usar
    o mesmo `CONTATO_EMAIL` no painel do frontend e no do backend.
  - CI, revisão e roteiro (Fase 7) — gitleaks e o `/gate` sem senha de `ADMIN` nem de
    demonstração em arquivo, PR ou captura; `08-entrega.md` diz que a credencial vai pelo
    formulário de entrega, sem trazê-la; nenhum passo do roteiro pede que uma senha seja
    colada na conversa com o assistente.

### LGPD e regra do edital

#### RS-30

**Coleta mínima de dados pessoais.** Os únicos dados pessoais são `nome`, `email`, `senha` (como
hash) e `dataNascimento`, que existe só para a conferência da idade (RS-34). Não há campo, coluna
nem DTO para raça, gênero, deficiência, orientação sexual, renda, documentos, endereço ou
telefone, e não há envio de arquivos. Campo pessoal novo exige alterar este requisito antes.

A redefinição de senha (RF-29) não cria dado pessoal novo: dá um segundo uso ao e-mail, que passa
a receber o link que a própria pessoa pede e, para isso, é entregue ao servidor SMTP configurado
(RS-41, RS-42). É o único e-mail que o sistema envia: não há notificação, boletim nem aviso de
inscrição. Outro envio exige alterar este requisito antes.

A denúncia (RF-31, desejável) não cria campo pessoal: o motivo é da lista, e o comentário é texto
livre opcional, como a mensagem da inscrição, com o mesmo aviso sobre dados sensíveis junto do
campo (RF-19 / CA-7). Quando a pessoa exclui a conta, o comentário é apagado (RS-32).

A observação da aprovação (RF-08, fatia 2) também não cria campo pessoal: é texto livre do
`ADMIN` sobre a organização, guardado no histórico de decisões (RS-15). Esse histórico continua
existindo depois que a organização exclui a conta, e nenhum registro dele é apagado; por isso a
observação não deve levar dado pessoal do responsável. Junto do campo, a tela avisa: "Não escreva
dados pessoais do responsável, como nome, e-mail, telefone ou documento: este registro continua
guardado mesmo que a organização exclua a conta." (texto aprovado pelo usuário em 2026-12-03; o
critério de tela fica em RF-08; AU-3). O aviso orienta, não impede: o que fica é o RR-22, aceito
no mesmo dia.

Mostrar ao `ADMIN` o e-mail do responsável pela organização (fatia 2, decisão do usuário em
2026-12-03; [RS-48](#rs-48)) também não cria dado novo: dá mais um uso ao e-mail do cadastro, o
de a equipe escrever à organização antes de aprovar. A exposição é a menor que atende a esse uso:
só o e-mail, só para o `ADMIN`, só na consulta de análise de uma organização por vez, com o
rótulo "não confirmado". Ele não é copiado para o histórico de decisões nem para outra tabela, e
sai do banco com a conta (RS-32). O `ADMIN` já vê o e-mail de todo usuário na lista de usuários
(RF-25); o que muda é vê-lo junto da organização em análise. O Tsugira continua sem enviar outro
e-mail além do link de redefinição: quem escreve é o `ADMIN`, de fora do sistema, pela caixa da
equipe (`CONTATO_EMAIL`; condição do aceite do RR-23). O aviso de privacidade do cadastro de
organização diz esse uso (RS-31; CN-7 atendida).

A descrição e o local da oportunidade (RF-11, fatia 4) também não criam campo pessoal, mas são
texto livre **público**, lido por qualquer visitante, e uma organização pequena pode escrever
neles o telefone ou o endereço residencial de uma pessoa. Junto dos dois campos, a tela mostra a
dica "Este texto aparece para todas as pessoas. Não escreva telefone nem endereço de uma
pessoa." (decisão do usuário em 2026-12-03, item 23 de
[`cenarios/fatia-4.md`](cenarios/fatia-4.md); o critério de tela é RF-11 / CA-15). **Limite
anotado:** a dica orienta, não impede, e não há filtro de conteúdo. Pela remoção lógica
([ADR-014](decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)), o texto continua no banco
depois que a oportunidade é removida e depois que a organização exclui a conta, embora deixe de
aparecer em resposta pública (RS-14); o título copiado no registro da remoção (RS-50) fica do
mesmo jeito. Apagar esses textos na exclusão da conta é pergunta para a fatia 6 (RF-11 / CA-15).

O motivo que o `ADMIN` escreve ao remover uma oportunidade (RF-18) é mostrado à organização dona
e fica num histórico que não se apaga (RS-50): não deve levar dado pessoal de terceiros, como o
nome de quem reclamou. Junto do campo "Motivo", na janela de remoção do `ADMIN`, a tela mostra
uma dica contra dado pessoal de terceiros, ligada ao campo como a da observação da aprovação
(decisão da coordenação em 2026-12-03, pelo padrão aprovado na AU-3; CO-9). Texto proposto por
este documento: "Não escreva dados de outra pessoa, como o nome de quem reclamou." O critério de
tela é de RF-18 / CA-1, que hoje traz só a dica "A organização vai ler este motivo. Diga qual
regra a oportunidade não cumpre, em linguagem simples."; a frase nova entra junto dela, e, se o
texto mudar lá, vale o de lá. A dica orienta, não impede. Os três limites estão no RR-25.

A lista de inscritos (RF-23, fatia 5) mostra à organização nome, e-mail e mensagem que ninguém
conferiu: o e-mail não é confirmado no cadastro (RR-1), e uma conta criada com o e-mail de outra
pessoa pode se inscrever com uma mensagem de falso suporte, pedindo a senha. A tela mostra, de
forma fixa (não some nem depende de ação), o aviso "Nome, e-mail e mensagem são informados por
quem se inscreve. O Tsugira não confirma o e-mail e nunca pede sua senha." (decisão do usuário em
2026-12-04, item 22 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md); o critério de tela fica em
RF-23; IN-4). O aviso orienta, não impede: a mensagem continua aparecendo, como texto (RS-20) e
sem os caracteres invisíveis (RS-16).

**Protege:** RNF-04, RF-01, RF-03, RF-08, RF-11, RF-19 (CA-7), RF-23, RF-29, RF-31 (CA-1).

**Verificação:**

  - Componente — "RS-30: o cadastro só pede nome, e-mail, senha, data de nascimento e o aceite"
    (o de organização acrescenta só os dados da organização).
  - Revisão — diagrama ER, migrações e DTOs sem os campos proibidos; busca por `cpf`, `rg`,
    `telefone`, `endereco`, `raca`, `genero`, `renda`, `deficiencia` e `orientacao` em nomes de
    campo.
  - Revisão — a interface de envio de e-mail é chamada em um único ponto, o da redefinição de
    senha.
  - Componente (RF-31, desejável) — "RS-30: o formulário de denúncia mostra o aviso sobre dados
    sensíveis junto do comentário" (RF-31 / CA-1).
  - Componente (fatia 2) — "RS-30: o formulário de aprovação mostra o aviso sobre dados pessoais
    junto da observação": o aviso aparece e está ligado ao campo por `aria-describedby`.
  - Revisão (cenários da fatia 2) — nenhuma coluna de `organizacao`, de `decisao_organizacao` nem
    de outra tabela guarda o e-mail do responsável: ele só existe em `usuario.email`. O teste do
    alcance do e-mail está no RS-22.
  - Componente (fatia 4) — "RS-30: o formulário de oportunidade mostra a dica sobre dados de
    pessoas junto da descrição e do local": a dica, com o texto exato, aparece nos dois campos e
    está ligada a cada um por `aria-describedby`.
  - Componente (fatia 4) — "RS-30: a janela em que o ADMIN remove oportunidade mostra a dica
    contra dado pessoal de terceiros junto do motivo": a dica, com o texto de RF-18 / CA-1,
    aparece junto do campo "Motivo" e está ligada a ele por `aria-describedby`; a janela de
    remoção da dona, que não tem campo de motivo, não a mostra.
  - Revisão (fatia 4) — `decisao_oportunidade` não tem coluna para nome, e-mail nem outro dado
    do autor além do número do id e do perfil (RS-50).
  - Componente (fatia 5) — "RS-30: a lista de inscritos avisa que nome, e-mail e mensagem são
    informados por quem se inscreve": com ao menos uma inscrição na lista, o aviso aparece, com
    o texto exato, sem nenhuma ação da organização.

#### RS-31

**Consentimento no cadastro.**

- O cadastro de cidadão e o de organização só são aceitos com o aceite explícito do aviso de
  privacidade. Sem ele, a API responde 400 com "Para criar a conta, marque que você leu o aviso de
  privacidade." e nada é criado.
- Na tela, a caixa de aceite começa desmarcada e fica junto do aviso, com o rótulo "Li o aviso de
  privacidade e concordo com o uso dos meus dados."
- O aviso diz, em linguagem simples, quatro coisas: quais dados são guardados e para quê; que a
  organização vê nome, e-mail e mensagem de quem se inscreve; o que não é pedido; e como corrigir
  e excluir. Texto proposto: "Para criar sua conta, guardamos seu nome, seu e-mail e sua data de
  nascimento (só para confirmar que você tem 18 anos ou mais). Quando você se inscreve em uma
  oportunidade, a organização responsável vê seu nome, seu e-mail e a mensagem que você escrever.
  Não pedimos documentos, endereço, telefone nem renda. Você pode corrigir seus dados e excluir
  sua conta quando quiser, em 'Meus dados'." (Decisão do usuário em 2026-12-02, PS-18; antes, a
  primeira frase terminava em "sua data de nascimento (...) e sua senha, que fica protegida.")
- No cadastro de organização, o aviso fala dos dados da organização e da pessoa responsável, para
  análise e publicação, e não da inscrição em oportunidade (decisão do usuário em 2026-12-03, PR
  #23): "Para criar a conta da organização, guardamos o nome, o e-mail e a data de nascimento da
  pessoa responsável (a data só para confirmar que ela tem 18 anos ou mais) e o nome, a descrição,
  a cidade, a UF e o link da organização. A equipe do Tsugira usa esses dados para analisar o
  cadastro e pode escrever para o e-mail da pessoa responsável para confirmar o contato. Depois da
  aprovação, o nome e a descrição da organização aparecem para o público junto das oportunidades
  que ela publicar. Os dados da pessoa responsável não são publicados. Não pedimos documentos,
  endereço, telefone nem renda. Você pode corrigir os dados da organização em 'Minha organização'
  e os seus em 'Meus dados'."
- O aviso não menciona a senha nem a consulta de senha vazada (PS-18). A senha fica só como resumo
  BCrypt (RS-01), credencial para entrar, e a consulta do RS-47 não guarda nem compartilha dado
  pessoal. O RS-30 continua listando a senha entre os dados coletados.
- A partir da fatia 6, quando o "Esqueci minha senha" passa a existir, o aviso diz também para
  que o e-mail é usado (decisão do usuário na PL-7), com a frase "Usamos seu e-mail para você
  entrar e, se você pedir, para enviar o link de criar uma nova senha." logo depois da primeira.
  Antes da fatia 6 a frase não aparece: até lá o sistema não envia e-mail nenhum.
- **No cadastro de organização, a frase do e-mail fala da pessoa responsável** (publicação de
  teste; achado do `ux-reviewer` no `/gate` de 2026-12-05, texto de tela registrado no PR). O
  aviso da organização dizia que a equipe pode escrever para o e-mail, mas não que ele serve
  para entrar e para receber o link de nova senha, que a frase dos Estados Unidos, abaixo, cita.
  Ele ganha, logo depois de "...para confirmar o contato.", a frase, com este texto exato:
  "Usamos o e-mail da pessoa responsável para ela entrar e, se ela pedir, para enviar o link de
  criar uma nova senha." É a frase da PL-7 em terceira pessoa, como o resto desse aviso; a do
  cadastro de cidadão não muda.
- **Onde os dados ficam e quem envia o e-mail** (publicação de teste; decisão 6 do usuário em
  2026-12-05, item 6 de [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md)).
  Publicado, o Tsugira guarda os dados em servidores nos Estados Unidos (Northflank, região US
  Central, ADR-037) e envia o link de nova senha pelo Gmail: a pessoa precisa saber disso antes
  de aceitar (LGPD, art. 9º e art. 33). Os dois avisos, o do cadastro de cidadão e o do de
  organização, ganham, logo depois da frase do e-mail (no de organização, a da pessoa
  responsável, acima), a frase, com este texto exato: "No site
  publicado na internet, seus dados ficam guardados em servidores nos Estados Unidos, e o e-mail
  com o link de nova senha é enviado pelo Gmail, do Google." A frase fala do site publicado, e
  por isso é verdadeira também na máquina de quem avalia, sem depender de variável nem de
  operação nova. Se a região da hospedagem ou o serviço de e-mail mudarem, a frase muda antes
  (a conferir no painel, ao criar o projeto: a região é mesmo nos Estados Unidos). O aviso
  informa; não é parecer jurídico sobre a transferência (RR-31). Com o RS-48, o
  e-mail do responsável ganhou um uso que o aviso precisava dizer: a equipe pode escrever para
  ele durante a análise. O usuário aprovou a CN-7 "com a frase proposta"; o aviso do cadastro de
  organização que ele decidiu no PR #23, citado acima, já diz esse uso na segunda frase, e a
  CN-7 fica atendida por esse texto. A frase proposta em 2026-12-03 não é acrescentada: diria a
  mesma coisa duas vezes. O aviso do cadastro de cidadão não muda.
- A conta guarda a data e a hora em que foi criada. Como não existe conta sem aceite, essa é a
  data do consentimento.

O formulário de inscrição repete, na hora em que isso acontece, que a organização verá nome,
e-mail e mensagem. Esse aviso, decidido na PA-4 (item b), é critério de aceitação de RF-19
(RF-19, novo CA do aviso) e é verificado pelo teste desse critério; ele completa este requisito.

**Protege:** RNF-04, RF-01, RF-03.

**Verificação:**

  - Controller — "RS-31: cadastro sem o aceite responde 400 e nada é criado", para cidadão e para
    organização.
  - Service — "RS-31: o cadastro grava a data de criação da conta" (relógio fixo).
  - Componente — "RS-31: a caixa de aceite começa desmarcada e o aviso de privacidade aparece";
    "RS-31: sem o aceite, o formulário não chama a API".
  - Componente — "RS-31: o aviso de privacidade lista só nome, e-mail e data de nascimento, sem a
    senha nem a consulta de vazamento" (PS-18): o aviso tem o texto proposto acima, exato, e não
    contém "sua senha", "protegida" nem "vazamento". No cadastro de cidadão desde o PR de senhas;
    no de organização, na fatia 2. Na fatia 6, o texto esperado ganha a frase do e-mail, e o
    teste continua exigindo a ausência das três expressões.
  - Componente — "RS-31: o aviso de privacidade diz para que o e-mail é usado" (fatia 6), no
    cadastro de cidadão e no de organização. No de organização, desde a publicação de teste, o
    teste espera a frase da pessoa responsável, exata, logo depois de "...para confirmar o
    contato.".
  - Componente (fatia 2; CN-7 fechada em 2026-12-04) — o uso do e-mail pela equipe não pede
    teste novo: o teste do texto exato (PS-18) espera, no cadastro de organização, o aviso do
    PR #23 inteiro, com a frase que diz que a equipe pode escrever para o e-mail da pessoa
    responsável; no de cidadão, continua o mesmo.
  - Componente (publicação de teste) — "RS-31: o aviso de privacidade diz onde os dados ficam e
    quem envia o e-mail", no cadastro de cidadão e no de organização: o aviso contém a frase
    nova, exata, logo depois da frase do e-mail (no de organização, a da pessoa responsável). O
    teste do texto exato (PS-18) passa a esperar o aviso com elas e continua exigindo a ausência
    das três expressões.

#### RS-32

**A pessoa corrige e exclui os próprios dados.**

- A pessoa vê e corrige os próprios dados (RF-05) e exclui a própria conta (RF-27).
- Trocar a senha e excluir a conta exigem a senha atual, conferida no backend. As falhas contam no
  limite do RS-04, e a senha viaja no corpo da requisição (RS-33). Senha atual com mais de 72
  bytes ou com caractere fora do conjunto do RS-02 recebe a resposta da senha atual errada (400,
  "Senha atual incorreta.", no campo `senhaAtual`), na troca e na exclusão, e nunca chega ao
  BCrypt (ADR-022) nem vira erro interno. **Conta como falha no limite do RS-04**, o mesmo contador
  do login, pelo e-mail da conta: com o e-mail bloqueado, a resposta é 429. Tamanho mínimo e
  composição não são conferidos na senha atual.
- A exclusão acontece em uma única transação. Ao fim, não resta no banco nenhuma linha com o nome,
  o e-mail, o hash ou a data de nascimento da pessoa, nem inscrições dela, nem o registro de um
  pedido de redefinição de senha ainda pendente (RS-37); o e-mail fica livre
  para um novo cadastro. Se algo falhar, nada é apagado.
- **Denúncias da pessoa (RF-31, desejável): anonimizadas, não apagadas** (decisão do usuário em
  2026-12-02, P-16, RF-31 / CA-13). Na mesma transação da exclusão, cada denúncia que ela fez,
  pendente ou decidida, perde o vínculo com ela (a chave de quem denunciou passa a nulo) e tem o
  comentário apagado, porque ele pode conter dado pessoal. Ficam a oportunidade, o motivo, a
  situação, quem decidiu e as datas: a denúncia pendente continua na fila do `ADMIN`, e a decisão
  continua registrada (RS-44). A conta nova criada com o mesmo e-mail não herda vínculo nenhum.
- **Denúncias contra a organização que exclui a conta (RF-31, desejável): não mudam** (decisão do
  usuário na PL-11). A exclusão da conta de uma `ORGANIZACAO` não arquiva nem altera as denúncias
  das oportunidades dela: as pendentes continuam na fila do `ADMIN` (RS-45). Elas não guardam dado
  pessoal do responsável.
- **Histórico de decisões da organização que exclui a conta: fica, e o `ADMIN` continua lendo**
  (decisão do usuário em 2026-12-03;
  [ADR-036](decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md), exceção ao RF-27 /
  CA-6). A exclusão não apaga registro do histórico e só altera nele a cópia do CNPJ, que passa
  a nulo (RS-15, RS-52), e `GET
  /api/organizacoes/{id}/decisoes` continua respondendo 200 para essa organização. O que fica são
  dados da organização (a linha dela, sem responsável,
  [ADR-014](decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md), e a cópia de nome,
  descrição, cidade, UF e link de cada decisão) e o que o `ADMIN` escreveu (observação e motivo).
  Do responsável não fica nada: nome, e-mail, hash e data de nascimento saem com a conta, e o
  e-mail que o `ADMIN` via na análise (RS-48) nunca foi copiado para essas tabelas. Dois limites:
  a organização que leva no nome o nome do responsável, e a observação com dado pessoal escrito
  contra o aviso do RS-30 (RR-22, RR-23).
- **Registros de remoção de oportunidade de quem exclui a conta: ficam, e não impedem a
  exclusão** (fatia 4; [RS-50](#rs-50)). A organização que removeu oportunidades próprias é
  autora de registros em `decisao_oportunidade`. A exclusão da conta não é barrada por eles, não
  os apaga e não os altera. Cada registro guarda o número do id da conta e o perfil, sem nome,
  e-mail nem outro dado da pessoa; depois da exclusão, esse número não leva a linha nenhuma. O
  título copiado é dado da organização, como os que o ADR-014 já deixa no banco.
- **Oportunidades da organização que exclui a conta: removidas uma a uma, com registro** (fatia
  6; [RS-50](#rs-50)). Na transação da exclusão, cada oportunidade disponível da organização é
  removida com a conferência da versão e ganha um registro `REMOVIDA` de perfil `ORGANIZACAO`; a
  remoção em lote, sem registro, deixa de existir. A falha de versão em uma delas desfaz a
  exclusão inteira e responde 409. O título, a descrição, o local e os demais dados dessas
  oportunidades ficam no banco, pela remoção lógica (ADR-014), e nunca saem em resposta pública
  (RS-14): decisão do usuário em 2026-12-04, que fechou o RR-25 (g).
- **Registros de desativação da conta que é excluída: ficam, e não impedem a exclusão** (fatia
  6; [RS-51](#rs-51)). Guardam o número do id da conta, sem nome nem e-mail; o motivo é texto do
  `ADMIN` (RR-10).
- **CNPJ da organização que exclui a conta: apagado** (decisão do usuário em 2026-12-05;
  [RS-52](#rs-52)). Na transação da exclusão, `organizacao.cnpj` e a cópia do CNPJ de todas as
  decisões dela passam a nulo, para toda organização; o histórico mantém `CNPJ_CONFERIDO` e a
  data da decisão.
- **Sem aviso por e-mail.** Trocar a senha e excluir a conta não enviam mensagem à dona da
  conta: aceito no RR-16, com o aviso para depois da entrega (decisão do usuário em 2026-12-04).
- A exclusão encerra a sessão: o cookie é apagado (RS-07) e o token antigo passa a receber 401
  (RS-06).
- A troca de senha encerra as outras sessões da conta e mantém a que fez a troca, com um cookie
  novo (RS-40).
- O `ADMIN` não exclui a própria conta: recebe 403 pela regra de perfil do RS-10 (RF-27 / CA-7).
- **E-mail e data de nascimento errados: ninguém troca, nem a equipe.** (Alterado na Fase 6,
  item 4 de [`docs/cenarios/fase-6.md`](cenarios/fase-6.md); decisão do usuário em 2026-12-06.)
  O e-mail e a data de nascimento não mudam depois do cadastro (RF-05 / CA-5): nenhuma operação
  da API os altera (RS-12, RS-34), e **a equipe também não os troca à mão**, para nenhum perfil:
  nem por comando no banco, nem por script, nem por migração. Trocar o e-mail a pedido
  entregaria a conta a quem pede: o e-mail não é confirmado (RR-1), a equipe não tem como saber
  quem escreve, e "cadastrei o e-mail errado" é também a frase de quem quer a conta de outra
  pessoa. Trocar a data de nascimento pularia a conferência da idade (RS-34). E a mudança feita
  direto no banco não deixa registro de quem a fez nem por quê. O caminho é um só: a pessoa
  exclui a própria conta, com a senha atual, e se cadastra de novo com o dado certo; no
  cadastro novo, o e-mail é validado (RS-16) e a idade é conferida outra vez (RS-34). Para a
  organização, a conta nova passa por nova análise (RS-15), e excluir a conta tira as
  oportunidades do ar (RS-50): o texto da "Ajuda" avisa. Quem não consegue entrar cria outra
  conta, e a antiga fica como está (RR-1, RR-9; FI-3). A "Ajuda" e as dicas de "Meus dados"
  dizem isso, sem prometer a troca nem mandar escrever à equipe por causa desses dois dados;
  para o `ADMIN`, a dica diz só que o e-mail do administrador é definido na instalação
  ([RS-10](#rs-10)). O pedido de exclusão de conta desativada, atendido fora do sistema (RR-9),
  não muda: esta regra trata de trocar, não de apagar (FI-4).

**Protege:** RF-05, RF-27, RF-31 (CA-13), RNF-04.

**Verificação:**

  - Service — "RS-32: a exclusão exige a senha atual" (RF-27 / CA-4); "RS-32: a troca de senha
    exige a senha atual" (RF-05 / CA-4); "RS-32: senha atual acima de 72 bytes é tratada como
    incorreta" (conta com senha de 72 bytes, tentativa com um caractere a mais; ADR-022), com o
    mesmo corpo do ramo da senha errada ("Senha atual incorreta."); "RS-32: senha atual com
    caractere fora do conjunto é tratada como incorreta" (`UsuarioServiceTest`, fatia 6), na troca
    e na exclusão, com o mesmo corpo, contando falha e sem chamar o codificador.
  - Controller — "RS-04, RS-32: cinco senhas atuais com caractere fora do conjunto bloqueiam a troca
    e a exclusão" (fatia 6): a sexta tentativa responde 429, mesmo com a senha certa.
  - Repository — "RS-32: depois da exclusão não resta dado pessoal do usuário": a linha do usuário
    e as inscrições dele não existem mais, e um novo cadastro com o mesmo e-mail é aceito. O
    registro de redefinição pendente é conferido pelo teste do RS-37.
  - Repository (RF-31, desejável) — "RS-32: depois da exclusão nenhuma denúncia guarda o id nem o
    comentário da pessoa": com uma denúncia pendente e uma decidida da pessoa, ambas com
    comentário, nenhuma linha de `denuncia` tem o id dela nem comentário; as duas continuam com
    oportunidade, motivo, situação, decisor e datas iguais aos de antes; e, quando duas pessoas que
    denunciaram a mesma oportunidade excluem a conta, as duas denúncias continuam existindo (a
    unicidade do RS-44 aceita a chave nula).
  - Na exclusão da conta da organização, o teste é o do RS-45.
  - Controller — o histórico de decisões de organização sem responsável: o teste do RS-15 que
    leva "RS-32" no nome. Na fatia 2, o próprio teste grava a organização sem responsável; na
    fatia 6, o teste de RF-27 / CA-6 exclui a conta pela API e confere o mesmo: o histórico
    responde 200 ao `ADMIN`, e o corpo não contém o nome nem o e-mail do responsável excluído.
  - Repository (fatia 4) — a exclusão da conta de quem removeu oportunidade: o teste do RS-50
    que leva "RS-32" no nome.
  - Fatia 6 — a exclusão da conta de organização com oportunidades: os testes do RS-50 que levam
    "RS-32" no nome; a exclusão da conta que tem registro de desativação: o teste do RS-51 que
    leva "RS-32" no nome; o CNPJ apagado na exclusão: o teste do RS-52 que leva "RS-32" no nome.
  - Controller — "RS-32: a exclusão apaga o cookie de sessão"; os testes de RF-27 / CA-1, CA-2 e
    CA-7.
  - Página (Fase 6) — "RS-32: a Ajuda não promete troca de e-mail nem de data de nascimento":
    no caso de e-mail ou data de nascimento errados, para `CIDADAO` e para `ORGANIZACAO`, o
    texto diz que o dado não pode ser trocado e manda excluir a conta em "Meus dados" e
    cadastrar de novo; o caso não tem link `mailto:` nem "Escreva para a equipe"; para
    `ORGANIZACAO`, avisa que excluir a conta tira as oportunidades do ar. A dica do `ADMIN` é
    conferida pelo teste do RS-10 que leva "RS-32" no nome.
  - Controller — que a API não troca esses dados já é provado pelo teste de RF-05 / CA-5, que
    leva "RS-12" no nome, e por "RS-34: a data de nascimento não muda depois do cadastro".
  - Revisão (Fase 6) — nenhuma migração nem script do repositório altera o e-mail ou a data de
    nascimento de conta que existe; nenhum documento de operação descreve troca manual desses
    dados; os textos da "Ajuda" e das dicas não a prometem.

#### RS-33

**Nenhum dado pessoal em log nem em URL.**

- Nunca vão para o log: nome, e-mail, data de nascimento, senha, token, cookie, mensagem de
  inscrição, comentário de denúncia, observação da aprovação e corpo de requisição. No log, a
  pessoa é identificada só pelo id. Desde a fatia 6, a lista inclui o motivo da desativação de
  usuário (RS-51), o CNPJ da organização, que no caso do MEI leva a uma pessoa (RS-52), e o
  endereço IP de quem faz a requisição (RS-38).
- **Trabalho assíncrono (fatia 6; item 23 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md)).** A
  exceção que escapa de um método `@Async` não passa pelo tratador global do RS-23: vai para o
  tratador padrão do Spring para métodos assíncronos, que a escreve no log, e a mensagem de uma
  exceção pode trazer o e-mail (a do servidor SMTP repete o destinatário). Por isso todo método
  assíncrono captura toda exceção dentro dele e registra só o id da conta, quando já o tem, e o
  nome simples da classe do erro: nunca a mensagem, a causa nem o rastro. As regras e os testes
  estão no RS-42. Conferido no Context7 em 2026-12-04: para método `@Async` sem retorno, o
  tratador padrão escreve a exceção inteira, com mensagem e rastro.
- O registro de parâmetros de SQL fica desligado.
- **A violação de chave única não leva o valor ao log** (publicação de teste; item 18 de
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md), 2026-12-05). Quando dois
  cadastros com o mesmo e-mail chegam juntos, o segundo bate na chave única, e a mensagem do
  MySQL repete o valor: "Duplicate entry '<e-mail>' for key ...". A aplicação já responde 409 a
  esse caso, mas o registrador de erros de SQL do Hibernate escreve a mensagem do banco antes de
  a exceção chegar a ela (a conferir: o nome do registrador e o nível, na versão em uso). A
  regra: a corrida de cadastro, de cidadão e de organização, não deixa o e-mail no log. Se o
  teste confirmar a linha, esse registrador, e só ele, é silenciado na configuração de log, no
  arquivo principal e no dos testes; o erro continua chegando à aplicação como exceção. Na
  publicação o log fica na hospedagem (RR-31), e por isso o caso deixou de ser tolerável. Custo
  aceito (`/gate` de 2026-12-05): o registrador silenciado, `org.hibernate.orm.jdbc.error`, cala
  todo erro de SQL do Hibernate, não só o de chave duplicada, e o diagnóstico de um erro de banco
  em produção fica só com o nome da classe da exceção, que o tratador global escreve no erro
  inesperado (RS-23), e, desde a Fase 7, com o método e o padrão da rota (item seguinte).
- **A linha do erro inesperado** (Fase 7, 2026-12-06, F7-11). Até aqui, o 500 deixava no log só
  a classe da exceção: não dava para saber qual operação falhou nem separar sondagem de defeito.
  Passa a valer: para cada 500, o tratador global escreve **uma linha só, com o método HTTP, o
  padrão da rota do mapeamento que atendeu a requisição, como declarado no controller
  (`PUT /api/oportunidades/{id}`), e o nome da classe da exceção. Nada mais.**
  - **Nunca o endereço recebido.** Nem o caminho com os valores (`/api/oportunidades/123`), nem a
    consulta (`?texto=...`), nem cabeçalho, corpo, mensagem da exceção, causa ou rastro. O
    padrão é texto do código; o caminho e a consulta são do cliente e podem levar dado pessoal
    (o `texto` da busca, RR-31 b) ou uma quebra de linha forjada para falsificar linhas do log.
  - **Sem mapeamento, sem método nem padrão** (FV-7). Quando o erro acontece antes de uma rota
    ser escolhida (num filtro, por exemplo), a linha leva o texto fixo `sem rota` e a classe da
    exceção. O método só é escrito junto do padrão: aí ele é um dos métodos aceitos pelo
    mapeamento, e não texto livre do cliente.
  - O padrão escolhido vem do atributo da requisição
    `HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE` (conferido no `spring-webmvc` 7.1.0 em
    2026-12-07).
- **O termo da busca de usuários é dado pessoal** (2026-12-05). O `ADMIN` procura por nome ou
  por e-mail: o termo viaja só no corpo da requisição, nunca na consulta nem no caminho, e não
  vai para o log, nem inteiro nem em parte, nem quando é recusado. A tela não o põe no endereço
  da página nem no armazenamento do navegador (RS-07). As regras estão na
  [seção dos usuários](#usuários-registro-da-desativação-e-da-reativação).
- **O `texto` da busca pública não é dado pessoal** (2026-12-05; pedido do usuário; revisto no
  mesmo dia com a busca ampliada, item 20 de
  [`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)). É um termo procurado em
  oportunidades públicas: no título, na descrição, na cidade, na categoria, no público e no nome
  da organização, direto ou por um sinônimo do dicionário (RS-18). Não é um dado que o Tsugira
  guarda sobre alguém, ao contrário do termo da busca de usuários: por isso pode viajar na
  consulta de `GET /api/oportunidades` e ficar no endereço da tela (`?texto=`). O limite dessa
  leitura ficou maior com a busca ampliada: o campo convida a pessoa a escrever o próprio grupo
  ("migrante", "baixa renda"), e o que ela escrever fica no histórico do navegador, que num
  telecentro é de todos, e no registro de acesso da hospedagem, junto do IP (RR-31 b), como já
  ficam a categoria e o público escolhidos. Por isso:
  - a aplicação não escreve o texto no log: nem inteiro, nem as palavras, nem o que o dicionário
    devolveu (teste e revisão das chamadas de log, abaixo), e o 400 não o repete (RS-16);
  - **o dicionário de sinônimos não sai do backend.** Nenhuma operação o devolve, inteiro ou em
    parte, e ele não é escrito em log. O arquivo é público no repositório, e por isso o item
    seguinte vale também para quem o lê lá;
  - **o dicionário não tem termo de saúde, religião, etnia nem orientação sexual.** São dados
    sensíveis (LGPD, art. 5º, II), saúde e religião estão fora do edital, e uma entrada dessas
    convidaria a pessoa a digitar isso num campo que vai para o endereço. "carente" e "pobre"
    também ficam de fora, por decisão do usuário (pergunta C);
  - **a resposta não diz qual sinônimo nem qual campo casou.** A lista volta com os mesmos
    campos de qualquer busca, e a tela mostra só os nomes oficiais de categoria e de público:
    quem olha a tela, ou a resposta, não fica sabendo que a palavra digitada foi lida como um
    público.
- Senha, e-mail e os demais dados pessoais nunca viajam em URL, nem no caminho nem na consulta: só
  no corpo. Vale para o login, a troca de senha, a confirmação da exclusão da conta, as duas
  operações de redefinição de senha e a consulta de senha vazada. Nessa consulta, o que o servidor
  envia ao serviço externo, no caminho, é só o prefixo de 5 caracteres do hash, que não é a senha
  nem a identifica (RS-47).
- O token de redefinição de senha é tratado como senha: nunca vai para o log e nunca é enviado a
  um servidor dentro de uma URL. No link do e-mail ele fica no fragmento, que o navegador não
  transmite, e chega à API só no corpo de um `POST` (RS-41).
- **Exceção única, só no perfil `dev`:** o link de redefinição é escrito no console do backend,
  porque é assim que quem avalia o projeto o recebe sem servidor de e-mail
  ([ADR-029](decisoes/ADR-029-envio-de-email-atras-de-interface.md)). Fora desse perfil a exceção
  não existe, e mesmo nele o e-mail e o nome da pessoa não são escritos (RS-42).
- O frontend não usa `console`.

**Protege:** RNF-04, RNF-05.

**Verificação:**

  - Controller, com a saída do log capturada — "RS-33: cadastro, login e inscrição não escrevem
    dados pessoais no log": depois de um cadastro aceito, um recusado, um login certo, um errado e
    uma inscrição com mensagem, a saída não contém o e-mail, o nome, a senha, a data de nascimento
    nem a mensagem usados no teste. O mesmo teste faz uma consulta de senha vazada com o serviço
    externo simulado fora do ar, e a saída não contém essa senha, o hash nem o prefixo dela (RS-47).
    Com o RF-31, o mesmo teste envia uma denúncia com comentário, e o comentário também não
    aparece. Na fatia 2, o mesmo teste faz uma aprovação de organização (RS-15), e a observação
    também não aparece; antes dela, abre a consulta de análise (RS-48), e o e-mail do responsável
    também não aparece. Na fatia 6, o mesmo teste desativa um usuário com motivo (RS-51) e, se o
    CNPJ entrar, cadastra uma organização com CNPJ e tenta outra com CNPJ inválido (RS-52): nem
    o motivo nem os números aparecem.
  - Fatia 6 — o trabalho assíncrono: os testes do RS-42 "qualquer falha do trabalho assíncrono
    registra só o id da conta e o tipo do erro" e "o descarte por fila cheia e o 429 escrevem
    uma linha sem e-mail nem IP".
  - Lint — regra `no-console` do ESLint.
  - Revisão — chamadas de log no diff; lista de endpoints da Fase 4 sem dado pessoal em URL.
  - Controller (publicação de teste), com a saída do log capturada — "RS-33: o cadastro que
    perde a corrida pela chave única do e-mail não escreve o e-mail no log": com a consulta de
    e-mail repetido forçada a responder "não existe" (dublê) para um e-mail já gravado,
    `POST /api/usuarios` responde 409 e a saída não contém o e-mail; o mesmo para o e-mail do
    responsável em `POST /api/organizacoes`.
  - Controller (2026-12-05), com a saída do log capturada — "RS-33: a busca de usuários não
    escreve o termo no log": depois de uma busca aceita com um e-mail inteiro como termo e de
    uma recusada (termo de 255 caracteres), a saída não contém nenhum dos dois termos, e o corpo
    do 400 não repete o valor.
  - Roteiro (publicação de teste) — depois da primeira subida e de um cadastro, um login errado
    e um pedido de nova senha feitos no site, o log da hospedagem não tem nenhum e-mail.
  - Controller (busca ampliada), com a saída do log capturada — "RS-33: a busca pública não
    escreve o texto no log nem diz qual sinônimo casou": depois de uma busca aceita com um
    sinônimo do dicionário que não é o nome oficial do público, e de uma recusada (81 letras), a
    saída não contém nenhum dos dois textos; o corpo da busca aceita traz a oportunidade desse
    público, não contém a palavra digitada, e cada item tem os mesmos campos de uma busca sem
    `texto`.
  - Unidade (busca ampliada; item 14 e pergunta C) — "RS-33: o dicionário de sinônimos só leva a
    público ou a categoria que existe e não tem as palavras recusadas": cada entrada aponta para
    um código do público prioritário ou para a chave de comparação de uma categoria da V2;
    nenhuma entrada é "carente" nem "pobre".
  - Revisão (busca ampliada) — nenhuma entrada do dicionário de saúde, religião, etnia ou
    orientação sexual, conferida a cada mudança do arquivo; nenhuma operação devolve o
    dicionário; nenhuma chamada de log recebe o texto, as palavras nem o resultado do
    dicionário.
  - Controller (Fase 7; F7-11), com a saída do log capturada — "RS-33: a linha do 500 tem só o
    método, o padrão da rota e a classe da exceção": com um erro inesperado forçado por um dublê
    do service de oportunidades, cuja mensagem contém um e-mail, o pedido
    `PUT /api/oportunidades/987654?texto=consulta-de-teste` responde o 500 do RS-23, e a saída
    tem uma linha com `PUT`, `/api/oportunidades/{id}` e o nome da classe da exceção, e não
    contém `987654`, `consulta-de-teste`, o e-mail, a mensagem da exceção nem linha de rastro.
  - Unidade (Fase 7; FV-7), com a saída do log capturada — "RS-33: sem rota escolhida, a linha
    do 500 diz sem rota": o tratador, chamado com uma requisição sem o padrão da rota e com
    caminho e consulta preenchidos, escreve `sem rota` e a classe, sem o método, o caminho nem
    a consulta.
  - Revisão (Fase 7) — a linha do 500 não lê o endereço da requisição (caminho, consulta ou URL
    completa) em nenhum ponto.

#### RS-34

**Idade mínima de 18 anos validada no backend.** É o item 2 do checklist do edital.

- A data de nascimento é obrigatória em todo cadastro, de cidadão e de organização (RF-02).
- A idade é calculada no backend, com o relógio do servidor (injetado, no fuso de Brasília), e não
  com a data do aparelho. Quem completa 18 anos no dia do cadastro é aceito; quem completa no dia
  seguinte recebe 400 com "É preciso ter 18 anos ou mais para se cadastrar." Data ausente ou
  futura recebe 400. **Idade máxima de 120 anos completos** (RF-02 / CA-7, novo na Fase 6, pedido
  do usuário em 2026-12-06): quem completaria 121 anos até hoje recebe 400 com
  "A data indica mais de 120 anos. Confira o ano de nascimento." Assim uma data absurda enviada direto à API (como
  1202-08-20, que a tela não monta mais pela colagem) também é recusada. Em todos os casos de recusa, nada é criado; no cadastro de organização, nem o
  usuário nem a organização.
- **Como a idade é conferida: a data recebida só é comparada** (Fase 7, 2026-12-06, F7-1;
  RF-02 / CA-8). Os dois limites saem do relógio: `hoje.minusYears(18)` e
  `hoje.minusYears(121)`. A idade é aceita quando a data recebida é igual ou anterior ao
  primeiro (18 anos completos) e posterior ao segundo (menos de 121 anos completos). Nada é
  somado nem subtraído da data recebida. Antes, somar 18 anos a `+999999999-12-31` estourava o
  tipo de data, e o cadastro público respondia 500, também no site publicado. Com os limites
  tirados de hoje, a data futura cai na regra dos 18 anos, com a mensagem dela (RF-02 / CA-4 e
  CA-8), e a data muito antiga, na dos 120 anos:
  - `+999999999-12-31` responde 400 no campo, com "É preciso ter 18 anos ou mais para se
    cadastrar."; `-999999999-01-01` e `0999-12-31` respondem 400 no campo, com "A data indica
    mais de 120 anos. Confira o ano de nascimento." O campo é `dataNascimento` no cadastro de
    cidadão e `responsavel.dataNascimento` no de organização. Nunca 500, nada é criado e o
    e-mail não é consultado (item seguinte; RR-2).
  - Toda data aceita fica entre hoje menos 121 anos e hoje menos 18 anos: nenhuma data fora da
    faixa do `DATE` do MySQL (ano 1000 a 9999) chega à gravação.
  - A data em número ou em vetor passa pelas mesmas comparações (RS-16); a que o leitor de JSON
    nem lê, como `+1000000000-01-01`, responde 400 pela regra do corpo ilegível (RS-23).
- **Quem nasceu em 29 de fevereiro** (Fase 7, F7-23; decisão do usuário; RF-02 / CA-9). Completa
  18 anos em 1º de março nos anos não bissextos: pela
  [Lei nº 810/1949](https://www.planalto.gov.br/ccivil_03/leis/1930-1949/l810-49.htm), art. 3º,
  quando no ano do vencimento não há o dia correspondente ao do início do prazo, ele termina no
  primeiro dia seguinte. A comparação do item anterior já dá esse resultado, sem regra própria:
  com o relógio em 2026-02-28, `hoje.minusYears(18)` é 2008-02-28, e 2008-02-29 vem depois
  (recusa); em 2026-03-01, é 2008-03-01 (aceita). A soma de anos à data recebida dava o
  contrário, porque leva 29/02 a 28/02, e aceitava a pessoa um dia antes. Pela mesma regra,
  quem nasceu em 29/02 completa 121 anos em 1º de março (FV-8): nascida em 1908-02-29, é aceita
  em 2029-02-28 e recusada em 2029-03-01. A tela segue a mesma regra (RS-17).
- **A tela compara datas como números e confere os 120 anos** (Fase 7, F7-12; RF-02 / CA-10).
  É espelho (RS-17): antes, a tela comparava datas como texto e aceitava os anos 9982 a 9999
  como de maior de idade, e não conferia os 120 anos. Quem decide continua sendo a API.
- A idade é conferida **antes** de o e-mail ser consultado: o cadastro de organização com
  responsável menor de 18 anos e e-mail já cadastrado recebe o 400 da idade, não o 409 do e-mail
  (item 31 dos cenários da fatia 2, 2026-12-03). O diagrama do UC-02 já desenha essa ordem; o
  teste a fixa, para que a recusa por idade nunca diga se o e-mail tem conta (RR-2).
- A data de nascimento não muda depois do cadastro (RF-05 / CA-5).
- A validação da tela é só um espelho (RS-17): os testes desta regra chamam a API direto.
- **A colagem da data só aceita formato inteiro e sem ambiguidade.** (Alterado na Fase 6, item 2
  de [`docs/cenarios/fase-6.md`](cenarios/fase-6.md); decisão do usuário em 2026-12-06.) A API
  confere a idade da data que recebe: não tem como saber que a tela leu errado o que a pessoa
  colou, e a data não muda depois do cadastro. Por isso, no campo de data de nascimento (e no
  de data da oportunidade, que segue a mesma regra), o texto colado só preenche os campos quando
  **o texto inteiro** fecha com um dos formatos de RF-01 / CA-13, conferidos por expressão
  regular fixa, ancorada no começo e no fim. O ano tem sempre 4 algarismos, e o dia vem antes
  do mês, salvo no formato que começa pelo ano (`aaaa-mm-dd`). A tela nunca completa ano de 2
  algarismos (`10/05/00`), nunca lê o mês antes do dia e nunca usa `Date.parse`,
  `new Date(texto)` nem outra leitura que adivinhe o formato: uma data adivinhada pode dar 18
  anos a quem não tem. Texto colado com separador ou letra que não fecha uma data inteira não
  preenche campo nenhum, nem um pedaço dele (antes, colar `2000-05-10` deixava "20" em "Dia"),
  e a tela avisa junto do grupo: "Não entendemos a data colada. Digite o dia, o mês e o ano." A
  data colada e aceita passa pelas mesmas validações da digitada, e quem decide continua sendo
  a API (RS-16, RS-17).

**Protege:** RF-02, RF-03, RF-05 (CA-5); checklist do edital, item 2.

**Verificação:**

  - Service — "RS-34: aceita quem completa 18 anos hoje e recusa quem completa amanhã": com o
    relógio em 2026-12-01, 2008-12-01 é aceito e 2008-12-02 é recusado.
  - Service — "RS-34: recusa data de nascimento ausente ou futura".
  - Controller — "RS-34: o cadastro de cidadão e o de organização respondem 400 para menor de 18 e
    nada é criado" (RF-02 / CA-1 a CA-5).
  - Service — "RS-34: no cadastro de organização, a idade é conferida antes do e-mail" (cenários
    da fatia 2): com o relógio em 2026-12-01, o responsável nascido em 2008-12-02 e o e-mail de
    uma conta que existe, o erro é o de `responsavel.dataNascimento`, e a consulta de e-mail
    (`existsByEmail`) não é chamada.
  - Controller — "RS-34: cadastro de organização de menor de 18 com e-mail já cadastrado responde
    400, não 409": com os mesmos dados, a resposta é 400, `campos` traz só
    `responsavel.dataNascimento`, e nem usuário nem organização são criados.
  - Controller — "RS-34: a data de nascimento não muda depois do cadastro".
  - Componente (Fase 6) — "RS-34: colar data com ano de 2 algarismos ou que não fecha uma data
    inteira não preenche nada", parametrizado: `02/12/08`, `08-12-02`, `12/2008` e
    `2 dez 2008`. Em todos, "Dia", "Mês" e "Ano" continuam vazios, e "Não entendemos a data
    colada. Digite o dia, o mês e o ano." aparece junto do grupo. "RS-34: colar 2008-12-02 e
    02/12/2008 dão a mesma data": nos dois, dia "02", mês "12" e ano "2008".
  - Service (Fase 7; F7-1) — "RS-34: data de nascimento extrema é recusada sem conta de anos
    sobre ela", parametrizado, no cadastro de cidadão e no de organização, com o relógio em
    2026-12-01 e o e-mail de uma conta que existe: `+999999999-12-31` lança o erro de validação
    do campo da data com a mensagem dos 18 anos; `-999999999-01-01` e `0999-12-31`, com a dos
    120 anos. Nenhuma outra exceção, a consulta de e-mail (`existsByEmail`) não é chamada e nada
    é gravado.
  - Controller (Fase 7; F7-1) — "RS-34: data de nascimento extrema responde 400, nunca 500, e
    nada é criado" (RF-02 / CA-8): `POST /api/usuarios` e `POST /api/organizacoes` com as três
    datas e um e-mail já cadastrado respondem 400 em `application/problem+json`, com `campos`
    só com o campo da data (`dataNascimento` ou `responsavel.dataNascimento`), e nem usuário
    nem organização são criados.
  - Service (Fase 7; F7-23) — "RS-34: quem nasceu em 29/02 completa 18 anos em 1º/03" (RF-02 /
    CA-9), parametrizado: nascimento 2008-02-29, recusado com o relógio em 2026-02-28 e aceito
    em 2026-03-01; nascimento 2012-02-29, recusado em 2030-02-28 e aceito em 2030-03-01. "RS-34:
    quem nasceu em 29/02 completa 121 anos em 1º/03" (FV-8): nascimento 1908-02-29, aceito em
    2029-02-28 e recusado em 2029-03-01 com a mensagem dos 120 anos.
  - Controller (Fase 7; F7-23) — "RS-34: pela API, quem nasceu em 29/02 é recusado em 28/02 e
    aceito em 1º/03" (RF-02 / CA-9), com o relógio fixo: nascimento 2008-02-29 responde 400 no
    campo em 2026-02-28, e nada é criado, e 201 em 2026-03-01.
  - Componente (Fase 7; F7-12, F7-23) — os casos de RF-02 / CA-9 e CA-10 no grupo da data: a
    tela recusa o ano 9999 e os 121 anos completos, com a mesma frase da API, e recusa em
    2026-02-28 quem nasceu em 2008-02-29, sem chamar a API. O teste do frontend que afirmava o
    aceite em 28/02 muda junto.
  - Revisão (Fase 7) — a data de nascimento recebida só aparece em comparação
    (`isAfter`, `isBefore`, `compareTo`), nunca como base de `plusYears`, `minusYears`, `until`
    nem outra conta; os dois limites saem do relógio injetado.

### Redefinição de senha por e-mail

Requisitos do planejamento das lacunas (2026-12-02), para o fluxo F11
([RF-29](02-requisitos.md#rf-29), fatia 6). O caminho tem duas operações públicas (RS-09): o
**pedido**, que recebe um e-mail, e a **redefinição**, que recebe o token do link e a nova senha.
As mensagens de tela são as de RF-29; a razão do envio por interface está no
[ADR-029](decisoes/ADR-029-envio-de-email-atras-de-interface.md).

#### RS-36

**Pedido de redefinição de senha com resposta única.** O pedido recebe um e-mail e responde
sempre do mesmo jeito: 202, com o mesmo corpo, exista ou não uma conta com aquele e-mail, esteja
ela ativa ou desativada. A tela mostra a mesma mensagem em todos os casos (RF-29 / CA-2 e CA-3).

- **Quem recebe o link.** Só conta que existe e está ativa, de qualquer perfil: `CIDADAO`,
  `ORGANIZACAO` ou `ADMIN` (P-18; avaliação na
  [seção 5.3](#53-avaliação-de-p-18-o-admin-usa-esqueci-minha-senha)). Conta desativada não
  recebe: a redefinição não pode servir para desfazer a desativação (RF-25).
- **O mesmo tempo, por construção.** Dentro da requisição, o backend só normaliza o e-mail
  (RS-16), confere o limite por e-mail (RS-38) e entrega o trabalho à execução assíncrona do Spring
  (`@Async`). Tudo o que depende de a conta existir (a consulta ao banco, a criação do token, a
  gravação e o envio) roda em outra thread. O `@Async` só garante que a requisição não espera esse
  trabalho: ele pode começar antes ou depois de a resposta sair. O tempo é o mesmo porque nada na
  resposta depende do resultado, e um erro no envio não a muda.
- **Fila de capacidade fixa.** O executor desse trabalho tem um número fixo de threads e uma fila
  de capacidade fixa, nunca ilimitada (no Spring Boot, a fila padrão é ilimitada, e com threads
  virtuais não há fila nenhuma). Com a fila cheia, o pedido novo é descartado: a resposta
  continua 202, com o mesmo corpo. Desde a fatia 6 (item 23 dos cenários), o descarte deixa
  sinal para quem opera: uma linha de texto fixo no log, sem o e-mail, sem IP e sem nada do
  pedido (RS-42, RS-33). Assim, pedidos em massa para muitos e-mails, cada um abaixo do limite
  do RS-38, que não tem contador por IP
  ([ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)), não fazem a memória
  crescer sem fim nem chegam todos ao provedor de e-mail (F11, RR-3, RR-17). O descarte fica no
  próprio executor, sem fila própria (SG-2): o bean do executor (`AsyncConfig`, fora do contrato
  de classes) tem uma **política de rejeição própria**, que escreve essa linha e descarta a
  tarefa sem lançar exceção; a requisição não fica sabendo e responde o 202 de sempre. Não é o
  descarte silencioso, que apagaria o sinal, nem a política padrão, que lançaria
  `TaskRejectedException` na thread da requisição (correção do `/gate` da fatia 6, alinhada ao
  código). Os números são 2 threads (núcleo e máximo iguais) e fila de 100 (PL-13), fixados no
  bean do executor e em `05-arquitetura.md`; o Spring Boot não tem propriedade para a política de
  rejeição, e por isso ela fica no bean.
- **O pedido não muda a conta.** A senha atual continua valendo até a redefinição ser concluída:
  quem dispara pedidos para o e-mail de outra pessoa não tira o acesso dela.
- O pedido não confere o formato do e-mail, como o login (RS-16): e-mail vazio responde 400, e
  qualquer outro texto recebe a resposta única. E-mail com mais de 254 caracteres não pode ser de
  conta nenhuma: recebe a resposta única sem agendar nada.
- A resposta nunca traz o link nem o token, em nenhum perfil (RS-42).
- **A resposta não repete o e-mail.** O corpo do 202 é fixo. Depois dele, a tela leva o foco à
  mensagem, que repete o e-mail **digitado**, para a pessoa conferir (fatia 6, item 17 dos
  cenários): o texto vem do campo, não da API, aparece como texto (RS-20) e é o mesmo para
  e-mail com conta e sem conta.
- **Sem resumo de erros no topo.** "Esqueci minha senha" não monta o resumo do
  [RS-17](#rs-17): a tela tem uma mensagem só para todo e-mail, e o erro de campo vazio fica
  junto do campo. (Alterado na Fase 6, item 5 de
  [`docs/cenarios/fase-6.md`](cenarios/fase-6.md).)

**Protege:** RF-29 (CA-2, CA-3), RF-25 (CA-2), RNF-04, RNF-05.

**Verificação:**

  - Controller — "RS-36: o pedido responde igual para e-mail com conta, sem conta e de conta
    desativada" (RF-29 / CA-2 e CA-3): os três têm status 202 e corpos iguais.
  - Controller — "RS-36: só conta ativa recebe o link": o remetente simulado é chamado para a
    conta ativa de cada perfil (`CIDADAO`, `ORGANIZACAO` e `ADMIN`) e não é chamado para e-mail sem
    conta nem para conta desativada.
  - Service — "RS-36: o pedido só confere o limite e agenda" (renomeado em 2026-12-04: ficou um
    limite só, RS-38): a operação executada dentro da requisição não consulta usuário, não grava
    token e não chama o remetente.
  - Controller — "RS-36: o pedido responde antes de o envio terminar e igual quando o envio
    falha": com o remetente simulado parado, a resposta já chegou; com ele lançando erro, status e
    corpo são os mesmos.
  - Inicialização — "RS-36: o executor do trabalho assíncrono tem fila de capacidade fixa e
    descarta o excedente": a capacidade da fila é a configurada (não a ilimitada), e o pedido que
    o executor recusa é descartado, sem erro para a requisição.
  - Controller — "RS-36: com a fila cheia, o pedido responde 202 com o mesmo corpo": com um
    executor real (2 threads e fila de 100, fixos no `AsyncConfig`) cheio e o remetente simulado
    parado, o pedido seguinte (de e-mail diferente) responde 202 com o mesmo corpo dos anteriores, o remetente não recebe
    o descartado e o log capturado não tem o e-mail; desde a fatia 6, tem a linha fixa do
    descarte (teste do RS-42).
  - Página (fatia 6) — "RS-36: depois do 202, a mensagem repete o e-mail digitado, como texto":
    com o `apiClient` simulado devolvendo o corpo fixo, a mensagem mostra o e-mail digitado no
    campo, inclusive um com marcação HTML, que aparece como texto.
  - Página (Fase 6) — o teste do RS-17 que leva "RS-36" no nome.
  - Controller — "RS-36: o pedido não muda a senha": depois do pedido, o login com a senha atual
    responde 200.
  - Controller — "RS-36: a resposta do pedido não traz o link nem o token".
  - Service — "RS-36: maiúsculas e espaços no e-mail encontram a mesma conta"; "RS-36: e-mail
    acima de 254 caracteres não agenda envio".

#### RS-37

**Token de redefinição aleatório, guardado só como hash, de uso único e válido por 30 minutos.**

- **Aleatório.** 32 bytes de `SecureRandom` (256 bits), escritos em Base64 para URL, sem
  preenchimento: 43 caracteres. Tudo da plataforma Java, sem biblioteca nova.
- **Só o hash é guardado.** O banco guarda o SHA-256 do token, nunca o token: quem lê o banco não
  consegue montar um link. O SHA-256 simples basta porque o token é aleatório e longo, diferente
  de uma senha escolhida por pessoa; o BCrypt impediria a busca pelo hash. O registro tem só a
  conta, o hash e o vencimento: nenhum dado pessoal.
- **30 minutos.** O link vale enquanto o relógio injetado marcar menos de 30 minutos desde o
  pedido.
- **Um por conta.** Cada conta tem no máximo um token: um novo pedido substitui o anterior, que
  deixa de valer.
- **Uso único.** A redefinição consome o token e grava a nova senha na mesma transação. O consumo
  é uma remoção condicionada ao hash e ao vencimento: de dois usos ao mesmo tempo, só um encontra
  o registro. Se a gravação da senha falhar, o token não é gasto.
- **Uma só resposta para link que não vale.** Token de 43 caracteres desconhecido ou alterado,
  vencido, já usado, substituído por outro pedido, ou de conta excluída ou desativada depois do
  pedido: 400, com o mesmo corpo e a mensagem "Este link não vale mais. Peça um novo." (RF-29 /
  CA-5), e nada muda. A resposta não diz qual foi o motivo. Token ausente ou com tamanho diferente
  de 43 caracteres é recusado já no DTO (RS-39), com o mesmo corpo, sem consulta ao banco. Não
  há contador de tentativas de uso: o que havia, por IP, saiu em 2026-12-04 (RS-38, ADR-040).
- **Nenhum `GET` confere nem consome o token** (RS-08). Não existe operação de "validar o link": a
  página de nova senha abre sem chamar a API, e o token só é conferido quando a nova senha é
  enviada.
- A exclusão da conta apaga o registro pendente na mesma transação (RS-32).
- A desativação da conta também o apaga, na mesma transação: o link pedido antes da desativação
  não volta a valer se a conta for reativada dentro dos 30 minutos. Vale para a desativação
  feita pelo `ADMIN` (RS-51) e para a automática da inicialização (RS-55). (Texto acrescentado
  em 2026-12-05: o código e os testes "RS-37: desativar apaga o pedido de redefinição pendente
  da conta, na mesma transação" e "RS-37, RF-25 / CA-2: desativar apaga o pedido de redefinição
  pendente; reativada em 30 minutos, o link antigo não vale" são da fatia 6.)

O registro fica no banco, e não na memória como o contador do RS-04, para que o consumo do token e
a gravação da senha sejam uma transação só. Um token assinado (um JWT) dispensaria a tabela, mas
não seria de uso único sem guardar estado, e quem obtivesse a chave de assinatura emitiria links
para qualquer conta.

**Protege:** RF-29 (CA-4, CA-5), RF-27, RNF-05.

**Verificação:**

  - Service — "RS-37: o token tem 32 bytes aleatórios e só o hash SHA-256 é gravado": o valor
    entregue ao repositório é o SHA-256 do token que vai no link, e não o token; o token tem 43
    caracteres do alfabeto Base64 para URL; dois pedidos geram tokens diferentes.
  - Service — "RS-37: o registro vence 30 minutos depois do pedido" (relógio fixo); "RS-37: um
    novo pedido substitui o registro anterior da conta".
  - Repository — "RS-37: o consumo do token é atômico e respeita o vencimento": a remoção
    condicionada devolve 1 na primeira vez e 0 na segunda; um segundo antes do vencimento devolve
    1, e no instante do vencimento devolve 0.
  - Controller — "RS-37: o link só serve uma vez": o segundo uso responde 400 e a senha continua a
    do primeiro.
  - Controller — "RS-37: link alterado, vencido, usado e substituído recebem a mesma resposta"
    (RF-29 / CA-5): status 400 e corpos iguais, com o relógio fixo no caso do vencido.
  - Controller — "RS-37: token de outro tamanho recebe a resposta do link que não vale": token
    ausente e tokens de 42 e de 44 caracteres respondem 400 com o mesmo corpo do link que não
    vale (renomeado em 2026-12-04: o contador de tentativas de uso saiu, RS-38).
  - Repository — "RS-37: a exclusão da conta apaga o pedido de redefinição pendente" (também
    RS-32).
  - Revisão — nenhuma rota `GET` recebe o token.
  - Nos testes, o token é lido do link entregue ao remetente simulado: o banco só tem o hash.

#### RS-38

**Limite de pedidos de redefinição por e-mail; nenhum limite por IP.** Revisto em 2026-12-04, na
abertura da fatia 6 e antes de qualquer código dela, pela decisão do usuário sobre o item 9 de
[`cenarios/fatia-6.md`](cenarios/fatia-6.md)
([ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)). O planejamento de
2026-12-02 (PL-4) tinha três contadores: pedidos por e-mail, pedidos por IP e tentativas de uso
do link por IP. Os dois por IP saem: num telecentro, na rede móvel e atrás do proxy da publicação
([ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md)), muita gente chega com o mesmo
IP, e dez pedidos de uma pessoa parariam "Esqueci minha senha", ou a criação da nova senha, para
todas as outras. Fica um contador, de janela fixa:

| Contador | Chave | Limite | Janela |
|---|---|---|---|
| Pedidos por e-mail | e-mail normalizado (RS-16), exista a conta ou não | 3 pedidos | 60 minutos |

- **Janela fixa.** A janela começa no primeiro pedido para aquele e-mail. O quarto pedido dentro
  dela responde 429 com a mensagem de RF-29 / CA-7, e nada é agendado, até a janela vencer.
- **A mesma resposta com conta e sem conta.** O contador não consulta o banco: o 429 chega igual
  para e-mail com conta, sem conta e de conta desativada, como o 202 (RS-36). O limite é
  conferido antes de qualquer consulta ao banco.
- **Nenhum limite por IP.** O backend não conta pedidos nem tentativas por endereço IP e não lê,
  para limite nenhum, o endereço da conexão, `X-Forwarded-For` nem cabeçalho parecido. O IP não
  é guardado na memória nem no banco e não vai para o log (RS-33).
- **O uso do link não tem contador** (SG-1). A redefinição com token de 43 caracteres que não
  vale responde sempre o 400 do RS-37, quantas vezes for, e um link válido nunca é recusado por
  causa das tentativas de outra pessoa: a tela de nova senha deixa de ter 429. Adivinhar o token
  não depende de limite: são 256 bits aleatórios, válidos por 30 minutos e gastos no primeiro
  uso (RS-37).
- **O link que não vale custa pouco.** A redefinição só calcula o BCrypt da nova senha, e só
  compara a nova senha com o hash anterior (RS-47), depois de o token ser encontrado dentro do
  prazo. O token que não vale custa a validação do corpo (RS-39), um SHA-256 e uma consulta pela
  chave: menos que uma tentativa de login. Sem essa ordem, a operação pública serviria para
  ocupar o processador com BCrypt de custo 12 (ADR-031), que era o que o contador por IP
  segurava.
- **O que segura o volume sem o limite por IP.** Cada e-mail gera no máximo 3 envios por hora;
  só conta ativa gera envio; a requisição não faz trabalho que dependa da conta; e a fila do
  trabalho assíncrono tem capacidade fixa e descarta o excedente (RS-36). O que sobra, uma
  origem só pedindo links para muitos e-mails, está no RR-17.
- O pedido recusado com 429 escreve uma linha no log, sem o e-mail nem o IP (RS-42).
- **Estado.** Fica na memória do backend, com o relógio injetado, numa **tabela fixa de 65 536
  contadores**, cada um com o início da janela e o número de pedidos. O contador de um e-mail é
  escolhido pelo SHA-256 do e-mail normalizado com um **sal secreto** (32 bytes de `SecureRandom`,
  sorteados a cada início do backend, nunca gravados nem escritos em log). **Não há despejo**:
  inundar o backend com e-mails novos não apaga o contador de ninguém, e a memória não cresce
  (RR-7). Dois e-mails no mesmo contador somam juntos: a colisão só deixa o limite **mais
  rígido** para os dois, nunca mais frouxo, e o sal impede escolher um e-mail que caia no
  contador de outra pessoa. O 429 vem **só** do limite do contador; janela vencida recomeça no
  pedido seguinte. Reiniciar o backend zera os contadores, que não são compartilhados entre
  instâncias (atalho registrado no código: passar ao banco se o backend rodar em mais de uma).
  Limite conhecido: com volume muito alto de e-mails diferentes, as colisões recusam também
  e-mails legítimos por até 1 hora (cerca de 2,5% com 40 mil pedidos por hora, cerca de 58% com
  200 mil). É indisponibilidade por volume, coberta pelo limite de taxa na borda (RR-3), e nunca
  contorno do limite de alguém.
  Substitui o teto de 10 000 entradas com descarte, em que uma inundação de e-mails novos tirava
  a janela da vítima e devolvia a ela a cota (correção do `/gate` da fatia 6;
  [ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)).
- E-mail com mais de 254 caracteres não entra no contador e não agenda nada (RS-36): recebe a
  resposta única.

**Protege:** RF-29 (CA-7), RNF-05.

**Verificação:**

  - Service — "RS-38: o quarto pedido para o mesmo e-mail em 60 minutos é recusado e o limite
    acaba com a janela" (relógio fixo); "RS-38: o limite por e-mail vale igual para e-mail sem
    conta, e um e-mail não conta no outro"; "RS-38: variação de maiúsculas e espaços nas pontas
    contam no mesmo e-mail"; "RS-38, RS-36: e-mail com mais de 254 caracteres não entra no
    contador"; "RS-38: dois pedidos para a vítima, uma inundação de e-mails diferentes e mais
    pedidos dela não passam de 3 na hora" (no lugar de "descarta entradas vencidas e respeita o
    teto", que saiu com o teto); "RS-33, RS-38: o 429 não escreve o e-mail no log". Saíram, com os
    contadores por IP, "o décimo primeiro pedido do mesmo IP é recusado" e "dez tentativas com link
    que não vale bloqueiam o IP".
  - Controller — "RS-38: pedido acima do limite responde 429 e nenhum link é enviado" (RF-29 /
    CA-7), com um caso para e-mail com conta e outro para e-mail sem conta, de corpos iguais.
  - Controller — "RS-38: não há limite por IP nos pedidos": onze pedidos seguidos da mesma
    origem, para onze e-mails diferentes, respondem 202 com o mesmo corpo, com o cabeçalho
    `X-Forwarded-For` igual em todos ou diferente em cada um. Substitui "o cabeçalho
    X-Forwarded-For não muda o IP contado".
  - Controller — "RS-38: tentativas com link que não vale não bloqueiam o link válido": onze
    redefinições seguidas da mesma origem, com tokens de 43 caracteres desconhecidos, respondem
    400 com o corpo do link que não vale; em seguida, o link válido responde 200 e a senha muda.
    Substitui "IP no limite de tentativas recebe 429 mesmo com link válido".
  - Service — "RS-38: link que não vale não chega ao BCrypt": com token desconhecido e com token
    vencido, o codificador de senha não é chamado, nem para calcular nem para comparar.
  - Página — "RS-38: a tela de esqueci minha senha mostra a mensagem do 429" (só ela: a tela de
    nova senha deixou de receber 429).
  - Revisão — nenhuma leitura do endereço remoto da requisição nem de cabeçalho encaminhado, em
    nenhum limite; nenhum mapa, coluna ou chamada de log com IP.

#### RS-39

**A nova senha da redefinição segue a política e só vale para conta ativa.**

- A redefinição recebe só o token e a nova senha, no corpo (RS-33). Não recebe e-mail nem
  identificador: quem diz qual é a conta é o token. "Confirmar nova senha" é conferência da tela
  (P-17). O token tem exatamente 43 caracteres, o tamanho que o RS-37 gera (RS-16): outro tamanho
  recebe a resposta do link que não vale (RS-37).
- A nova senha cumpre o RS-02, com as mesmas mensagens, e é gravada como hash BCrypt (RS-01).
  Senha fora da política responde 400 no campo `senha`, a senha não muda e o link **continua
  valendo**: a pessoa corrige e envia de novo (RF-29 / CA-6).
- A conta é conferida de novo na hora do uso: se foi desativada ou excluída depois do pedido, o
  link não vale (RS-37).
- A redefinição só troca o hash da senha e grava o instante do RS-40. Não reativa conta e não
  muda perfil, e-mail, nome nem outro campo.
- Concluída, zera o contador de tentativas de login daquele e-mail (RS-04).
- Não abre sessão: a resposta é 200, sem cookie de sessão novo, e a pessoa entra com a senha nova
  (RF-29 / CA-4; a P-10 já decidia que não há login automático). Assim, um link montado por outra
  pessoa não deixa ninguém dentro de uma conta que não é a sua.

**Protege:** RF-29 (CA-4, CA-6), RF-25 (CA-2), RNF-05.

**Verificação:**

  - Controller — "RS-39: a redefinição recusa senha fora da política e o link continua valendo"
    (RF-29 / CA-6), com os casos do RS-02; em seguida, o mesmo link com senha válida responde 200.
  - Service — "RS-39: a redefinição grava a nova senha como hash BCrypt" (também RS-01).
  - Controller — "RS-39: depois da redefinição, a senha nova entra e a antiga responde 401"
    (RF-29 / CA-4).
  - Service — "RS-39: conta desativada depois do pedido não redefine a senha"; "RS-39: a
    redefinição não muda perfil, situação, e-mail nem nome".
  - Controller — "RS-39: a redefinição libera o login bloqueado por tentativas": cinco falhas, 429
    no login, redefinição, e o login com a senha nova responde 200.
  - Controller — "RS-39: a redefinição não abre sessão": a resposta não traz cookie de sessão com
    token, e uma operação protegida em seguida responde 401.

#### RS-40

**Trocar ou redefinir a senha encerra as outras sessões da conta.** A razão e as alternativas
estão no [ADR-030](decisoes/ADR-030-redefinicao-de-senha-encerra-sessoes.md). Vale para a
redefinição por e-mail (RF-29; decisão do usuário na PL-1) e para a troca de senha de "Meus
dados" (RF-05; decisão do usuário na PL-2).

- **O corte.** Ao gravar a senha nova, a conta guarda o instante em que isso aconteceu, pelo
  relógio injetado, truncado para o segundo.
- **A conferência.** Na leitura do usuário que o RS-06 já faz a cada requisição, o token cujo
  `iat` é anterior ao corte recebe 401, como toda sessão inválida, e o cookie é apagado (RS-07).
  Vale o token com `iat` igual ou posterior ao corte. Não há consulta nova ao banco nem lista de
  tokens revogados.
- **Por que "igual ou posterior", com o corte truncado.** O `iat` é contado em segundos inteiros.
  O token emitido logo depois da troca quase sempre nasce no mesmo segundo do corte: exigir `iat`
  maior que o corte recusaria a própria sessão nova, e arredondar o corte para cima recusaria o
  login feito em seguida. O preço é que um token emitido no mesmo segundo, antes da troca,
  continua valendo; isso exigiria um login com a senha antiga naquele exato segundo, e está no
  RR-5.
- A comparação é entre instantes, não entre horas locais: o `iat` é contado em UTC, e o relógio da
  aplicação está no fuso de Brasília.
- **Redefinição por e-mail: caem todas.** A resposta apaga o cookie de sessão do navegador que a
  fez (RS-07) e não abre sessão (RS-39): a pessoa entra com a senha nova.
- **Troca em "Meus dados": caem as outras, e a sessão que fez a troca continua.** Depois de gravar
  a senha e o corte, a resposta da troca devolve um cookie de sessão novo, com um token emitido
  naquele instante, igual ao do login (RS-05, RS-07). É a única emissão de token fora do login, e
  só acontece depois de a senha atual ser conferida (RS-32, RS-04). Não é a renovação automática
  que o ADR-008 e a P-11 recusaram: a pessoa acabou de provar a senha, como em um login, e o token
  novo vale 30 minutos a partir dali. Com a senha atual errada, nada é emitido e nada muda.
- O cadastro não grava o corte: conta nova não tem sessão a encerrar.

É o que fecha o caso de quem criou a conta com o e-mail de outra pessoa (RR-1): quando a dona do
e-mail redefine a senha, a senha de quem criou deixa de valer e a sessão dele cai na hora.

**Protege:** RF-29 (CA-4), RF-05 (CA-3), RF-06, RNF-05.

**Verificação:**

  - Controller — "RS-40: token emitido antes da redefinição responde 401 e apaga o cookie"
    (relógio ajustável: login, redefinição um segundo depois, e o cookie antigo é recusado).
  - Controller — "RS-40: login feito depois da redefinição continua valendo", inclusive no mesmo
    segundo do corte. Os dois testes juntos pegam também um erro de fuso: com o instante gravado
    três horas para um lado ou para o outro, um deles falha.
  - Controller — "RS-40: a resposta da redefinição apaga o cookie de sessão".
  - Controller — "RS-40: a troca de senha encerra as outras sessões e mantém a que fez a troca"
    (relógio ajustável): com dois logins da mesma conta e a troca feita por um deles pelo menos um
    segundo depois, a resposta traz um cookie de sessão novo, com os atributos do RS-07; o cookie
    novo é aceito em seguida, no mesmo segundo do corte; e os dois tokens antigos recebem 401.
  - Controller — "RS-40: troca de senha com a senha atual errada não emite cookie nem encerra
    sessões".
  - Service — "RS-40: a troca e a redefinição gravam o instante truncado para o segundo" (relógio
    fixo com fração de segundo).
  - Página — "RS-40: concluída a redefinição, a tela esquece a sessão e vai para o login"
    (RF-29 / CA-4); "RS-40: depois de trocar a senha, a pessoa continua na sessão".

#### RS-41

**Link com base fixa e token só no fragmento; e-mail sem dados pessoais.**

- **Base fixa.** O link é a origem configurada do frontend (`FRONTEND_ORIGEM`, a mesma do CORS,
  RS-24), mais o caminho fixo da página de nova senha, mais `#token=` e o token. Nada do pedido
  entra no link: nem `Host`, nem `X-Forwarded-Host`, nem `Origin`, nem `Referer`, nem parâmetro.
- **Formato da origem** (publicação de teste; item 2 de
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md), 2026-12-05).
  `FRONTEND_ORIGEM` é a base do link e a única origem do CORS: escrita errada, quebra os dois.
  Ao iniciar, o backend confere o valor:
  - em qualquer perfil, é só uma origem: esquema, nome do servidor e, se houver, porta. Sem
    caminho, sem barra no fim, sem `?`, sem `#`, sem `usuário@` e sem espaço no meio;
  - fora do perfil `dev`, o esquema é `https`. `http` só é aceito com servidor local
    (`localhost`, `127.0.0.1` ou `[::1]`), que é como os testes, o CI e a máquina de quem avalia
    sobem o perfil padrão (PT-2); na publicação, um valor local só quebraria o site (todo `POST`
    responde 403 e o link aponta para a máquina de quem o abre), sem entregar nada a ninguém;
  - no perfil `dev`, continua valendo a trava do RS-42: só servidor local.

  Fora da regra, o backend não inicia, e a mensagem cita `FRONTEND_ORIGEM` e o que se espera,
  sem mostrar o valor. **Limite:** a trava confere o formato, não o dono do endereço: um erro
  de digitação que dê no site de outra pessoa passa, e o link com o token iria para lá. Por
  isso o roteiro manda pedir um link de verdade e abri-lo antes de divulgar o site.
- **Token no fragmento.** O que vem depois do `#` não é enviado pelo navegador a servidor nenhum
  e não entra no cabeçalho `Referer`: o token não aparece em log de servidor web nem vaza para
  outro site.
- **Na página.** O frontend lê o token do fragmento, tira-o da barra de endereço na mesma hora
  (trocando a entrada do histórico, sem criar outra) e o mantém só na memória da página: nada em
  `localStorage` nem `sessionStorage` (RS-07), nada em `console` (RS-33). O endereço que o
  histórico do navegador ainda guardar deixa de valer no primeiro uso ou em 30 minutos (RS-37).
- **Na página, com sessão ativa** (item 2 de
  [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decisão do usuário em 2026-12-06).
  O link pode ser aberto num navegador em que há uma conta aberta, que pode ser de outra pessoa
  (telecentro). Valem quatro regras:
  - **O endereço é limpo antes de tudo.** O token sai da barra de endereço e do histórico no
    primeiro desenho da página, do mesmo modo (a entrada é trocada), qualquer que seja o estado
    da sessão: ainda sendo carregada, ativa ou ausente. A limpeza não espera a resposta da
    consulta da sessão, e nenhuma tela de espera ou de desvio fica na frente dela. `/nova-senha`
    não passa pelo desvio das telas de acesso ([RS-43](#rs-43)), que levaria a pessoa embora e
    perderia o token. Como o usuário só entra na memória da tela depois da resposta do servidor,
    o endereço já está limpo quando alguma navegação guarda o caminho atual como destino (sessão
    vencida, RS-43): o token nunca vai para o estado do histórico.
  - **O aviso não diz de quem é a conta.** Com sessão ativa e token no link, a página não mostra
    o formulário: mostra "Há uma conta aberta neste navegador. Para criar a nova senha, saia
    dessa conta.", com "Sair" como única ação. O aviso não leva nome, e-mail nem perfil da conta
    aberta (RS-22, RS-30): quem abriu o link pode não ser a dona dela, e "você já está
    conectado" seria falso.
  - **"Sair" fica na tela.** O "Sair" desse aviso encerra a sessão pela operação de saída de
    sempre e, só nesta tela, não leva à página inicial (exceção a RF-04 / CA-5, decidida pelo
    usuário). O token continua onde estava, na memória da página, que continua aberta: não volta
    ao endereço e não vai para o estado da navegação nem para `localStorage` ou `sessionStorage`
    (RS-07). O formulário só aparece depois de a API confirmar a saída (204); então a tela
    esquece o usuário e o rascunho, como em toda saída (RS-07).
  - **Saída que falha não vira formulário.** Sem o 204 (falha de rede, erro da API, sem
    resposta), o formulário não aparece, a pessoa continua logada na tela, o token continua em
    memória para a nova tentativa, e a tela diz, junto do botão, que a conta continua aberta:
    sem nome nem e-mail, e sem mandar fechar o navegador, que não encerra a sessão (RF-04 /
    CA-12).

  O aviso pode aparecer sem necessidade: se o cookie já venceu e a tela ainda tem o usuário em
  memória, ela pede uma saída que já aconteceu. "Sair" é operação pública (RS-09, ADR-016) e
  responde 204 também sem sessão válida, de modo que o formulário aparece em um toque (RR-36).
- **A página não sabe de quem é a conta: sem campo de usuário.** (Alterado na Fase 6, item 3 de
  [`docs/cenarios/fase-6.md`](cenarios/fase-6.md); decisão do usuário em 2026-12-06.) Foi pedido
  um campo de usuário oculto, com o e-mail da conta, para o gerenciador de senhas gravar o par
  certo (WCAG 2.2, critério 3.3.8). **Descartado:** a página só conhece o token, e toda origem
  para o e-mail piora a segurança.
  - **A API devolver o e-mail em troca do token** entrega o identificador da conta a quem achou
    o link (histórico do telecentro, mensagem encaminhada) e pede uma operação pública nova, ou
    um campo novo nas respostas da redefinição, que hoje não levam dado nenhum da conta (RS-39,
    RS-09, RS-22).
  - **O e-mail dentro do link** contraria o item "Base fixa", que só deixa entrar a origem, o
    caminho e o token, e põe dado pessoal num endereço que fica no histórico do navegador
    (RS-33). E a página não tem como conferir o que vem no endereço: um golpista montaria um
    link do próprio Tsugira com o e-mail da vítima, e o gerenciador gravaria o par que ele
    escolheu.
  - **Guardar o e-mail digitado em "Esqueci minha senha"** em `sessionStorage` ou `localStorage`
    é proibido pelo RS-07 e não resolveria: o link costuma ser aberto em outra aba, outro
    navegador ou outro aparelho, e o e-mail digitado nem sempre é o de uma conta (RS-36).
  - **O campo vazio** não ajuda o gerenciador.

  Fica como está: os dois campos têm `autocomplete="new-password"`, e colar é permitido em "Nova
  senha" (RS-46), o que já atende o critério 3.3.8; o gerenciador grava o par na tela de login,
  onde a pessoa digita o e-mail, porque a redefinição não abre sessão (RS-39).
- **Para a API.** O token vai só no corpo do `POST` da redefinição (RS-33).
- **O e-mail.** Texto puro, com assunto e corpo fixos, para um único destinatário, sem cópia. O
  destinatário é o e-mail gravado na conta (validado no cadastro, RS-16), nunca o texto digitado
  no pedido. A mensagem não leva nome, data de nascimento, perfil nem nada mais sobre a conta.
  Leva o link, a validade, o aviso de que só o link mais recente funciona, a instrução para
  ignorar a mensagem se a pessoa não pediu, e o aviso contra golpe.

Texto proposto para o e-mail (o texto final é aprovado pelo usuário no PR da fatia 6). Assunto:
"Tsugira: crie uma nova senha". Corpo: "Recebemos um pedido para criar uma nova senha no Tsugira.
Abra o link abaixo para criar a sua. Ele vale por 30 minutos e funciona uma única vez. [link] Se
você pediu mais de uma vez, só o link mais recente funciona. Se você não fez esse pedido, ignore
esta mensagem: sua senha continua a mesma. O Tsugira nunca pede sua senha por e-mail."

**Protege:** RF-29, RNF-04, RNF-05.

**Verificação:**

  - Service — "RS-41: o link começa com a origem configurada e leva o token no fragmento": o link
    é a origem, o caminho fixo e `#token=` com 43 caracteres, e não tem `?`.
  - Controller — "RS-41: os cabeçalhos Host e X-Forwarded-Host não mudam o link": com
    `site-falso.example` nos dois, o link entregue ao remetente simulado começa com a origem
    configurada.
  - Service — "RS-41: o e-mail leva só o texto fixo e o link": a mensagem montada é texto puro,
    tem um único destinatário, que é o e-mail gravado na conta, e não contém o nome nem a data de
    nascimento da pessoa.
  - Página — "RS-41: a página de nova senha tira o token da barra de endereço e o envia só no
    corpo": depois de abrir com `#token=`, o endereço não tem mais o fragmento; ao enviar, o
    `apiClient` recebe o token no corpo, e o caminho chamado não o contém.
  - Página (acesso com sessão ativa) — "RS-41: com sessão ativa ou ainda carregando, a página de
    nova senha tira o token do endereço no primeiro desenho", parametrizado pelo estado da
    sessão: a consulta da sessão ainda sem resposta (a promessa não resolve) e a sessão ativa.
    Nos dois, logo depois de abrir com `#token=`, o endereço não tem o fragmento, a entrada do
    histórico foi trocada (o total de entradas não cresce) e o estado da navegação não contém o
    token.
  - Página (acesso com sessão ativa) — "RS-41, RS-22: com sessão ativa, a página de nova senha
    mostra o aviso de conta aberta, sem nome nem e-mail, e não mostra o formulário": com a conta
    de Maria Souza aberta, a tela tem o aviso e o botão "Sair", não tem os campos de senha, e o
    texto da página não contém o nome nem o e-mail dela.
  - Página (acesso com sessão ativa) — "RS-41: Sair na página de nova senha mantém o token só em
    memória e mostra o formulário só depois do 204": com a saída ainda sem resposta, os campos
    de senha não existem; com o 204, aparecem, o caminho continua `/nova-senha`, sem fragmento,
    o estado da navegação, `localStorage` e `sessionStorage` não contêm o token, e a sessão em
    memória fica vazia; ao enviar a nova senha, o `apiClient` recebe no corpo o mesmo token do
    link.
  - Página (acesso com sessão ativa) — "RS-41: quando a saída falha na página de nova senha, a
    conta continua aberta e a tela diz isso", parametrizado: falha de rede e resposta 500. Os
    campos de senha não aparecem, a sessão em memória continua, o aviso de que a conta continua
    aberta aparece junto do botão, sem o nome nem o e-mail da conta, e um novo "Sair" que recebe
    204 mostra o formulário com o mesmo token.
  - Página (Fase 6) — "RS-41: a página de nova senha não tem campo de usuário e ignora e-mail
    vindo no endereço": aberta com `?email=vitima@example.com` antes do `#token=`, a página tem
    só os dois campos de senha, nenhum campo com `autocomplete="username"` nem de tipo e-mail,
    visível ou oculto, e nem o texto nem o valor de campo algum contém esse e-mail; ao enviar,
    o corpo leva só o token e a senha.
  - Revisão — nenhuma rota recebe o token em URL; nenhuma leitura de `Host` ou de cabeçalho
    encaminhado para montar endereço. Desde o acesso com sessão ativa: a limpeza do endereço em
    `/nova-senha` não depende do estado da sessão, e a rota não está entre as do desvio (RS-43).
    Desde a Fase 6: nenhuma operação recebe o token e devolve dado da conta.
  - Inicialização (publicação de teste) — "RS-41: fora do perfil dev, FRONTEND_ORIGEM sem https,
    com caminho ou com barra final impede o início", parametrizado:
    `http://tsugira.exemplo.org`, `https://tsugira.exemplo.org/`,
    `https://tsugira.exemplo.org/app`, `https://tsugira.exemplo.org?x=1`,
    `https://tsugira.exemplo.org#x`, `https://alguem@tsugira.exemplo.org`,
    `tsugira.exemplo.org` e `ftp://tsugira.exemplo.org`. Em todos, a falha cita
    `FRONTEND_ORIGEM`, e nem a mensagem nem a saída capturada contêm o valor. "RS-41:
    FRONTEND_ORIGEM https sem caminho e a origem local em http são aceitas":
    `https://tsugira.exemplo.org`, `https://tsugira.exemplo.org:8443`, `http://localhost:5173`
    e `http://127.0.0.1:5173` iniciam. "RS-41: no perfil dev, a origem local com barra final
    impede o início": `http://localhost:5173/`.
  - Roteiro (publicação de teste) — antes de divulgar o endereço, um pedido de nova senha feito
    no site publicado chega à caixa, e o link abre a página de nova senha do próprio site.

#### RS-42

**Envio de e-mail: console só no perfil `dev`, SMTP com TLS, nada sensível em log.** A razão e as
alternativas estão no [ADR-029](decisoes/ADR-029-envio-de-email-atras-de-interface.md).

- **Uma interface, duas implementações.** O service de redefinição só conhece a interface de
  envio. O perfil do Spring escolhe a implementação: no `dev`, a do console; em qualquer outro, a
  de SMTP.
- **Console, só no perfil `dev`.** Escreve o link no console do backend e não envia nada. Escreve
  só o link e, no máximo, o id da conta: nunca o e-mail nem o nome. É a única exceção ao RS-33. Ao
  iniciar nesse perfil, o backend avisa no console que os links de redefinição serão escritos ali
  e que o perfil não serve para ambiente público.
- **Perfil `dev` só na máquina local** (ADR-041, 2026-12-05). Com o perfil `dev` ativo e
  `FRONTEND_ORIGEM` cujo host não é `localhost`, `127.0.0.1` nem `[::1]` (ou que não é um endereço
  válido), o backend não inicia e diz qual variável conferir, sem mostrar o valor: um `dev` ligado
  por engano na publicação escreveria no log os links de quem pede uma nova senha.
- **SMTP, nos demais perfis.** Servidor, porta, usuário, senha e remetente vêm do ambiente
  (RS-27). A conexão exige TLS (STARTTLS obrigatório ou TLS desde o início) e autenticação, e o
  certificado do servidor é validado: nunca se configura confiança em qualquer certificado. Sem
  TLS, a mensagem não é enviada.
- **Prazo de 10 segundos** (publicação de teste; item 3 de
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md), 2026-12-05). A conexão
  com o servidor SMTP, a leitura e a escrita têm, cada uma, prazo de 10 segundos, fixado junto
  das propriedades de TLS (`mail.smtp.connectiontimeout`, `mail.smtp.timeout` e
  `mail.smtp.writetimeout`, em milissegundos; a conferir na documentação do Jakarta Mail: os
  três nomes e que, sem eles, não há prazo). Sem prazo, uma porta de saída bloqueada pela
  hospedagem prenderia as threads do trabalho assíncrono: a fila encheria, e todo pedido
  seguinte seria descartado (RS-36), com a tela dizendo que o link foi enviado. Estourado o
  prazo, vale a regra da falha no envio: só o id da conta e o tipo do erro vão para o log. Se a
  hospedagem deixa sair pela porta 587: a conferir no primeiro deploy, pelo envio de um link
  real (RS-41).
- **Sem SMTP configurado, fora do `dev`,** nada é enviado e nada é escrito. O backend inicia,
  avisa uma vez, sem mostrar valores, que a redefinição de senha não envia e-mails, e o pedido
  responde como sempre (RS-36). A falta de SMTP nunca faz o link cair no console.
- **Domínio reservado, descartado** (ADR-041, 2026-12-05). Com SMTP configurado, o link para
  destinatário em `example.com` (o domínio das contas de demonstração, RS-29) não é enviado:
  nenhuma conexão com o servidor é aberta, e uma linha de texto fixo vai para o log, com o id da
  conta e sem o e-mail. A comparação é feita no domínio depois de `@`, sem diferença entre
  maiúsculas e minúsculas.
- **Log.** Fora da exceção do console, nunca vão para o log: o token, o hash dele, o link, o
  e-mail do destinatário, o corpo da mensagem e a credencial do SMTP. Falha no envio registra só o
  id da conta e o tipo do erro, nunca a mensagem do erro: o servidor SMTP costuma repetir nela o
  endereço do destinatário. A depuração do protocolo de e-mail (`mail.debug`) nunca é ligada: ela
  escreve a conversa com o servidor, com o destinatário e o corpo da mensagem.
- **O trabalho assíncrono não deixa exceção escapar** (fatia 6; decisão do usuário em
  2026-12-04, item 23 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md)). A regra do item anterior
  só cobria a falha no envio. O método `@Async` do pedido (RS-36) passa a envolver tudo o que
  faz (a consulta da conta, a criação e a gravação do token, a montagem e o envio da mensagem)
  em uma captura de toda exceção. Em qualquer falha, ele registra uma frase fixa, o id da conta,
  se ela já tinha sido encontrada, e o nome simples da classe da exceção: nunca a mensagem dela,
  a causa nem o rastro. Sem a captura, a exceção iria para o tratador padrão do Spring para
  métodos assíncronos (RS-33), fora do alcance desta regra.
- **Descarte e 429 deixam sinal, sem dado** (fatia 6; mesmo item). O pedido descartado pela
  fila cheia (RS-36) e o pedido recusado pelo limite (RS-38) escrevem, cada um, uma linha de
  texto fixo no log, sem o e-mail, sem IP e sem nenhum valor do pedido: serve para quem opera
  ver que o envio está saturado ou que alguém insiste. Como nada do pedido entra na linha, o
  cliente não escreve no log. É uma linha por evento: o volume, numa enxurrada, está no RR-17.
- **Resposta.** Nenhuma resposta HTTP traz o link nem o token, em nenhum perfil.
- **Testes e CI** não enviam e-mail de verdade: usam um remetente simulado.
- **Biblioteca.** `spring-boot-starter-mail`, do próprio Spring Boot. Nenhum SDK de serviço de
  e-mail.

**Protege:** RF-29, RNF-04, RNF-05, RNF-07.

**Verificação:**

  - Inicialização — "RS-42: no perfil padrão, o envio é por SMTP e o remetente do console não
    existe"; "RS-42: no perfil dev, o envio é pelo console".
  - Service — "RS-42: o remetente do console escreve o link e não escreve o e-mail" (saída
    capturada).
  - Controller, com a saída do log capturada — "RS-42: pedir e concluir a redefinição não escrevem
    token, link nem e-mail no log" (perfil padrão).
  - Service — "RS-42: falha no envio registra só o id da conta": com o envio simulado lançando um
    erro cuja mensagem traz o e-mail do destinatário, a saída do log não contém o e-mail nem o
    link.
  - Service (fatia 6), com a saída do log capturada — "RS-42: qualquer falha do trabalho
    assíncrono registra só o id da conta e o tipo do erro", parametrizado pelo ponto da falha: a
    consulta da conta (sem id: só a frase e o tipo), a gravação do token e o envio. Em cada
    caso, a exceção simulada traz o e-mail na mensagem e na causa; a saída tem o nome simples da
    classe e, quando há, o id da conta, e não contém o e-mail, o link, o token, a mensagem da
    exceção nem linha de rastro; e nenhuma exceção sai do método.
  - Controller (fatia 6), com a saída do log capturada — "RS-42: o descarte por fila cheia e o
    429 escrevem uma linha sem e-mail nem IP": com o executor de teste do RS-36 cheio, o pedido
    descartado deixa a linha fixa do descarte; o quarto pedido para o mesmo e-mail deixa a linha
    fixa do limite; nenhuma das duas contém o e-mail usado, e a saída inteira não contém o
    endereço de origem da requisição simulada.
  - Inicialização — "RS-42: a configuração de SMTP exige TLS e autenticação"; "RS-42: sem
    configuração de SMTP, o backend inicia e não envia".
  - Inicialização (publicação de teste) — "RS-42: a configuração de SMTP tem prazo de 10
    segundos para conectar, ler e escrever": o remetente configurado tem as três propriedades
    de prazo com o valor 10000.
  - Inicialização (ADR-041) — "RS-42: no perfil dev, com FRONTEND_ORIGEM fora do localhost, o
    backend não inicia": com `https://tsugira.exemplo.org` e com um valor que não é endereço, a
    falha cita `FRONTEND_ORIGEM` e não contém o valor; com `http://127.0.0.1:5173`, inicia.
  - Service (ADR-041), com a saída do log capturada — "RS-42: o link para o domínio reservado
    example.com é descartado sem tentar enviar": `MARINA.demo@Example.com` não chega ao
    `JavaMailSender`, e o log tem o id da conta e não tem o e-mail.
  - Inicialização (/gate da publicação de teste) — "RS-27, RS-42: com SMTP_HOST e sem a credencial
    do SMTP, o backend não inicia e não mostra o valor" (`EmailSenderInicializacaoTest`; sem as duas,
    sem `SMTP_PASSWORD` e sem `SMTP_USER`).
  - CI — job `seguranca`, passo de varredura de segredos (RS-27).
  - Revisão — nenhuma propriedade de depuração de e-mail; `.env.example` só com os nomes; nenhuma
    resposta com o link.

### Navegação depois do login

#### RS-43

**A volta à tela de origem, depois do login ou pelo desvio das telas de acesso com sessão ativa,
só aceita caminho interno.** Depois de entrar, a pessoa
volta à tela em que estava: a que tentou abrir sem sessão (RF-04 / CA-8) ou a que usava quando a
sessão venceu, depois de "Sua sessão terminou por inatividade. Entre de novo para continuar." (RF-06 / CA-7). Se o destino
viesse do endereço do login, que qualquer pessoa escreve, um link do próprio Tsugira levaria a
pessoa, logo depois de digitar a senha, a um site falso.

- O destino chega à página de login **só pelo estado da navegação** do roteador, posto pelo
  próprio frontend ([UC-03](04-uml/sequencia/UC-03-entrar.md)), **nunca por parâmetro do
  endereço**: a página de login não lê a consulta nem o fragmento do endereço para escolher o
  destino, e um link externo não consegue escolhê-lo.
- Mesmo vindo do estado da navegação, o destino só é usado se for **caminho interno**: começa
  com uma única `/` (não com `//`); não tem `\`; não tem caractere de controle (tabulação, quebra
  de linha). O que passa nessas três recusas é, por construção, caminho absoluto da mesma origem,
  e por isso não há passo de resolução contra a origem da página.
- Qualquer outra coisa é descartada, sem mensagem de erro, e o destino passa a ser a página
  inicial (`/`): endereço absoluto (`https://exemplo.org`), endereço sem esquema
  (`//exemplo.org`), barra invertida (`/\exemplo.org`), esquema (`javascript:`, `data:`) e texto
  vazio.
- **Tela de acesso não é destino** (acesso com sessão ativa, item 3). Destino cujo caminho, sem
  a consulta, o fragmento e a barra final, e sem diferenciar maiúsculas, é `/entrar`, `/cadastro`, `/cadastro/organizacao`,
  `/esqueci-minha-senha` ou `/nova-senha` também vira `/`: voltar a uma tela de acesso depois de
  entrar não serve a ninguém, com sessão ativa viraria laço, e `/nova-senha` como destino nunca
  tem o token (RS-41).
- A regra vive em uma só função (`destinoSeguro`), chamada antes de navegar pelos dois únicos
  pontos do frontend que navegam para um destino de retorno: a página de login, depois de
  entrar, e o componente de desvio das telas de acesso (abaixo). Não existe segunda
  implementação da conferência, e nenhum dos dois navega com o valor sem passar por ela. (Até
  2026-12-06 o texto dizia "aplicada em um só lugar": o login era o único ponto.)
- A navegação é feita pelo roteador do frontend, com o caminho já conferido. O valor nunca é
  atribuído a `window.location` nem usado como `href`.
- O destino fica no frontend: não é enviado à API, e a API nunca responde com redirecionamento
  para endereço vindo do pedido.
- Chegando ao destino, valem as regras de sempre: se o perfil que entrou não pode ver aquela tela,
  aparece a mensagem de RF-06 / CA-6.

**Desvio das telas de acesso com sessão ativa** (itens 1, 3, 4 e 5 de
[`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decisão do usuário em 2026-12-06).
Com sessão ativa, `/entrar`, `/cadastro`, `/cadastro/organizacao` e `/esqueci-minha-senha` não
mostram formulário: levam ao destino de retorno ou, sem ele, à página inicial, inclusive quando
a pessoa chega pelo botão voltar. É o segundo ponto que navega para um destino, e um segundo
ponto feito de outro jeito reabriria o risco que este requisito fecha.

- **Um componente só**, o mesmo nas quatro rotas. `/nova-senha` não passa por ele
  ([RS-41](#rs-41)).
- **Mesma fonte.** Lê o destino só de `location.state.destino`. Não lê a consulta nem o
  fragmento do endereço: `/entrar?destino=...`, aberto com sessão ativa, leva à página inicial.
- **Mesma função.** O valor passa por `destinoSeguro` antes de navegar, como no login.
- **Mesmo meio, sem repassar destino.** Navega pelo roteador, trocando a entrada do histórico
  (o voltar não devolve à tela de acesso; item 4). O estado dessa navegação leva só o pedido de
  foco no título, como no login: nunca `destino` nem mensagem de outra tela. Por isso não há
  laço, nem com um caminho que a lista acima não reconheça (maiúsculas, `%65ntrar`): ele cai de
  novo na tela de acesso, que desvia outra vez, agora sem destino, para `/`.
- **Quando não age.** Enquanto a sessão não é conhecida, a tela mostra "Carregando..." e o
  desvio espera (item 5). Com `state.sessaoExpirada`, não desvia: nesse instante o usuário ainda
  está em memória, mas a sessão acabou, e desviar apagaria "Sua sessão terminou por inatividade.
  Entre de novo para continuar." e a volta à tela de origem (RF-06 / CA-7; item 1). No instante
  em que o login acabou de dar certo, o desvio e a página de login leem o mesmo estado e usam a
  mesma função: quem navegar primeiro chega ao mesmo lugar.
- **É conforto, não controle** ([RS-10](#rs-10)). O desvio decide pelo usuário que a tela tem em
  memória, e a API continua aceitando login, cadastro e pedido de link com sessão ativa: RR-36.

**Protege:** RF-04 (CA-8), RF-06 (CA-7), RF-16 (CA-1), RNF-05, e os critérios do acesso com
sessão ativa, numerados em `02-requisitos.md`.

**Verificação:**

  - Página — "RS-43: depois do login, destino que não é caminho interno leva à página inicial"
    (RF-04 / CA-8), parametrizado, com o valor no estado da navegação: `https://exemplo.org`,
    `//exemplo.org`, `/\exemplo.org`, `\\exemplo.org`, `javascript:alert(1)`, `data:text/html,x`,
    uma `/` seguida de tabulação e de `/exemplo.org`, e texto vazio.
  - Página — "RS-43: depois do login, caminho interno é respeitado, com consulta e fragmento".
  - Página — "RS-43: destino no endereço do login é ignorado": aberta como
    `/entrar?destino=/minhas-inscricoes`, sem estado da navegação, a página leva à página inicial
    depois do login.
  - Página — "RS-43: sessão expirada volta à tela de origem depois do login" (RF-06 / CA-7).
  - Componente (a função `destinoSeguro`, sem tela; acesso com sessão ativa) — "RS-43: destino
    que é tela de acesso vira a página inicial", parametrizado: `/entrar`, `/cadastro`,
    `/cadastro/organizacao`, `/esqueci-minha-senha`, `/nova-senha`, `/entrar?x=1`,
    `/nova-senha#token=abc` e `/cadastro/` devolvem `/`. "RS-43: caminho que só começa como
    tela de acesso é devolvido igual": `/entrar-depois` e `/cadastro/organizacao/7`.
  - Componente (o desvio) — "RS-43: com sessão ativa, o desvio das telas de acesso só leva a
    caminho interno", parametrizado pelas quatro rotas e pelo valor de `location.state.destino`:
    `//exemplo.com`, `https://exemplo.com`, `/\exemplo.com` e destino ausente levam a `/`;
    `/entrar` e `/nova-senha` levam a `/`; `/minhas-inscricoes?pagina=2#topo` é respeitado, com
    consulta e fragmento.
  - Componente (o desvio) — "RS-43: o desvio ignora destino no endereço": abertas com sessão
    ativa e sem estado da navegação, `/entrar?destino=/minhas-inscricoes`,
    `/cadastro?destino=//exemplo.com` e `/entrar#destino=/minhas-inscricoes` levam a `/`.
  - Componente (o desvio) — "RS-43: o desvio troca a entrada do histórico e não repassa destino
    nem mensagem": na tela de chegada, o estado da navegação não tem `destino` nem `mensagem`,
    o total de entradas do histórico não cresce, e dois "Voltar" seguidos não mostram a tela de
    acesso (item 4).
  - Página — "RS-43, RF-06 / CA-7: com state.sessaoExpirada, o desvio não age e o login mostra o
    aviso de sessão terminada", com o usuário ainda em memória; "RS-43, RF-04 / CA-8: com o
    desvio montado, quem entra pelo detalhe volta ao detalhe" (item 1).
  - Revisão — nenhum `window.location` nem `href` recebendo valor vindo de URL; a página de login
    não usa a consulta do endereço para o destino; nenhum redirecionamento no backend com destino
    vindo do pedido. Desde o acesso com sessão ativa: só a página de login e o componente de
    desvio navegam para um destino de retorno, os dois por `destinoSeguro`; o desvio não lê a
    consulta nem o fragmento; `/nova-senha` não está entre as rotas dele.

### Denúncias (desejável)

As quatro operações do [RF-31](02-requisitos.md#rf-31) (UC-39, com a consulta "já denunciou",
UC-40 e UC-41) usam os requisitos
gerais: perfil (RS-10), campos do servidor (RS-12), oportunidade indisponível (RS-14), validação
(RS-16, RS-17), texto como texto (RS-20), quem denunciou fora das respostas (RS-22), 409 na
unicidade (RS-23), paginação (RS-26), comentário (RS-30, RS-33) e anonimização na exclusão
(RS-32). O RS-44 e o RS-45 cobrem o que só a denúncia tem: ela pode tirar do ar um serviço do
público, e a organização denunciada tem interesse em que ela suma da fila.

#### RS-44

**Denúncia sem efeito até a decisão do `ADMIN`, uma por pessoa e decidida uma única vez.** Só se
aplica se o RF-31 for construído. É o par do RS-15 para a moderação das oportunidades.

- **Denunciar não muda nada.** Gravar uma denúncia não altera a oportunidade nem a organização:
  com qualquer número de denúncias pendentes, a oportunidade continua na busca e no detalhe. Não há
  retirada automática por contagem. A oportunidade só sai do ar pela decisão `RETIRADA` do `ADMIN`
  (RF-31 / CA-10) ou pelas remoções de RF-14 e RF-18.
- **Uma denúncia por pessoa em cada oportunidade, para sempre.** Garantido pela restrição
  `uk_denuncia_usuario_oportunidade` ([er.md](04-uml/er.md)), não só pela consulta do service: a
  segunda denúncia responde 409 com "Você já denunciou esta oportunidade." e nada é criado, também
  quando a primeira já foi decidida e quando as duas chegam juntas (o banco recusa uma, e o RS-23 a
  converte em 409). A denúncia anonimizada pela exclusão da conta (RS-32) não pertence a ninguém e
  não impede a conta nova de denunciar (RF-31 / CA-13).
- **Decisão única.** A denúncia só sai de `PENDENTE` para `ARQUIVADA` ou `RETIRADA`. `PENDENTE` ou
  outro valor no corpo responde 400 (RS-16). Denúncia já decidida responde 409 com "Esta denúncia
  já foi analisada." e nada muda: situação, quem decidiu, data e oportunidade continuam como
  estavam (RF-31 / CA-11). Quem decidiu é o `ADMIN` da sessão, e a data vem do relógio injetado
  (RS-12).
- **Decisão gravada só se ainda pendente (PL-10).** A decisão é gravada por uma atualização
  condicional atômica, `DenunciaRepository.decidirSePendente(id, situacao, decisor, decididoEm)`
  (`@Modifying`, com parâmetros nomeados, RS-18:
  `UPDATE ... WHERE id = :id AND situacao = PENDENTE`), que devolve as linhas afetadas. Zero linhas responde 409 com "Esta denúncia já foi
  analisada." e nada muda. Não vale ler, conferir `PENDENTE` e salvar a entidade lida: a segunda
  decisão simultânea gravaria por cima. A atualização vem antes de qualquer outro efeito: só com
  uma linha afetada a decisão `RETIRADA` remove a oportunidade, na mesma transação. Assim, de duas
  decisões simultâneas na mesma denúncia, uma é gravada e a outra recebe 409.
- **O registro fica.** Nenhuma operação devolve a denúncia a `PENDENTE`, apaga a decisão ou apaga a
  denúncia: a exclusão da conta de quem denunciou só tira o vínculo e o comentário (RS-32), e as
  operações da organização denunciada não tocam a denúncia (RS-45).
- Sem limite de quantidade de denúncias por conta (PL-9): denunciar não tem efeito sem o `ADMIN`,
  e cada conta denuncia cada oportunidade uma vez. O volume é o risco aceito RR-18.

**Protege:** RF-31 (CA-2, CA-9 a CA-11, CA-13), RNF-05.

**Verificação:**

  - Service — "RS-44: denunciar não altera a oportunidade": depois de gravar a denúncia, a
    oportunidade não é salva nem removida.
  - Controller — "RS-44: com denúncias pendentes, a oportunidade continua na busca e no detalhe":
    com três denúncias de pessoas diferentes, a busca traz a oportunidade e o detalhe responde 200.
  - Repository — "RS-44: o banco recusa a segunda denúncia da mesma pessoa na mesma oportunidade",
    e aceita a mesma pessoa em outra oportunidade e outra pessoa na mesma.
  - Controller — "RS-44: a segunda denúncia responde 409 e nada é criado" (também RF-31 / CA-2),
    com a primeira pendente e, em outro caso, já arquivada.
  - Service — "RS-44: denúncia decidida não é decidida de novo": com `decidirSePendente`
    devolvendo 0, as decisões `ARQUIVADA` e `RETIRADA` respondem conflito, e a remoção da
    oportunidade não é chamada (também RF-31 / CA-11).
  - Repository — "RS-44: a atualização condicional só grava denúncia pendente": na primeira
    chamada devolve 1; na segunda, com outra situação, devolve 0, e situação, decisor e data
    continuam os da primeira.
  - Service e Repository, contra `tsugira_test` — "RS-44: duas decisões simultâneas na mesma
    denúncia: uma é gravada e a outra recebe 409": duas threads liberadas juntas por um
    `CountDownLatch` decidem a mesma denúncia pendente (`ARQUIVADA` e `RETIRADA`), com os dados
    confirmados antes, sem a transação do teste em volta. Uma termina sem erro (o 200) e a outra
    lança o conflito que o tratador converte em 409 "Esta denúncia já foi analisada."; no banco, a
    situação, o decisor e a data são os da vencedora, e a oportunidade está removida se, e só se,
    a vencedora foi `RETIRADA`.
  - Controller — "RS-44: denúncia já analisada responde 409 com a mensagem": com o service
    lançando o conflito, a resposta é 409 em `application/problem+json` com "Esta denúncia já foi
    analisada.".
  - Controller — "RS-44: decidir com situação PENDENTE responde 400 e nada muda".
  - Service — "RS-44: a decisão grava o ADMIN da sessão e a data do relógio" (relógio fixo).

#### RS-45

**Denúncia pendente só sai da fila pela decisão do `ADMIN`** (decisão do usuário na PL-11). Só
se aplica se o RF-31 for construído. A organização denunciada é a parte interessada: se remover a
oportunidade ou excluir a conta bastasse para fechar as denúncias, o golpe sumiria sem ninguém
examiná-lo, e a organização, ainda aprovada, publicaria outro.

- Remover a oportunidade pela organização dona (RF-14) e excluir a conta da organização (RF-27)
  **não mudam nenhuma denúncia**: as pendentes continuam `PENDENTE`, sem decisor e sem data de
  decisão, e as decididas continuam como estavam. Nenhuma operação da organização grava em
  denúncia.
- A lista do `ADMIN` (RF-31 / CA-7) continua mostrando essas denúncias entre as pendentes, na
  ordem de sempre (a mais antiga primeiro), com o título da oportunidade, o nome da organização e
  a observação de que a organização removeu a oportunidade. A consulta da lista não filtra
  oportunidade removida nem exige que a organização ainda tenha usuário.
- Só o `ADMIN` decide essas denúncias, com as regras do RS-44 (decisão única, gravada só se ainda
  pendente, com o `ADMIN` da sessão e a data do relógio). Com a oportunidade já removida, a única
  decisão é **arquivar** (RF-31 / CA-14): responde 200 e a oportunidade continua fora do ar.
  Retirar do ar responde 409 com "Esta oportunidade já saiu do ar. Arquive a denúncia." e nada
  muda: a denúncia continua `PENDENTE`, sem decisor nem data de decisão. Nenhum dos dois casos
  responde 404. Com as denúncias à vista, o `ADMIN` pode também rejeitar a organização (RF-08), o que tira do ar
  todas as oportunidades dela (RS-14).
- A remoção pelo `ADMIN` (RF-18) continua fechando as pendentes como `RETIRADA`, com ele como
  decisor (RF-31 / CA-10): é uma decisão do `ADMIN`.

**Protege:** RF-31 (CA-7, CA-10, CA-14), RF-14, RF-27, RNF-05.

**Verificação:**

  - Service — "RS-45: a organização remover a oportunidade não muda as denúncias": com a
    organização dona na sessão, `OportunidadeService.remover` não chama nenhum método de escrita
    do `DenunciaRepository`.
  - Service — "RS-45: excluir a conta da organização não muda as denúncias": para `ORGANIZACAO`,
    `UsuarioService.excluirConta` não chama nenhum método de escrita do `DenunciaRepository` (para
    `CIDADAO`, vale a anonimização do RS-32).
  - Repository — "RS-45: a lista do ADMIN traz a denúncia pendente de oportunidade removida": com
    uma denúncia pendente de oportunidade com `removida` verdadeiro e outra de organização sem
    usuário, a consulta paginada da lista traz as duas entre as pendentes, na ordem da data, com
    o título e o nome da organização.
  - Controller — "RS-45: depois de a organização remover a oportunidade ou excluir a conta, a
    denúncia continua pendente e o ADMIN só a arquiva" (também RF-31 / CA-14), parametrizado
    pelos dois casos: a lista do `ADMIN` traz a denúncia como pendente, com a observação; retirar
    do ar responde 409 em `application/problem+json` com "Esta oportunidade já saiu do ar. Arquive
    a denúncia.", e a denúncia continua `PENDENTE`, sem decisor nem data; depois, arquivar
    responde 200 e grava o `ADMIN` e a data, com a oportunidade ainda removida. Nenhuma resposta
    é 404.

### Categorias: registro das ações do `ADMIN`

As operações de categoria ([RF-09](02-requisitos.md#rf-09); UC-28, UC-29 e UC-30) usam os
requisitos gerais: sessão e CSRF (RS-06, RS-08), perfil (RS-10), campos do servidor (RS-12), nome
normalizado e validado (RS-16, RS-17), texto como texto (RS-20), resposta só com id e nome
(RS-22) e 409 na unicidade (RS-23). O RS-49 cobre o que faltava: dizer quem mudou uma categoria,
quando e por quê.

#### RS-49

**Toda criação, renomeação e remoção de categoria fica registrada: autor, data, nomes e motivo.**
Acrescentado em 2026-12-03, com a decisão do usuário sobre o item 1 de
[`cenarios/fatia-3.md`](cenarios/fatia-3.md). É o par do [RS-15](#rs-15) para as categorias, no
mesmo padrão de histórico só de inserção (`decisao_organizacao` e `decisao_conferencia`). Renomear
uma categoria muda, de uma vez, o rótulo de todas as oportunidades publicadas nela, de todas as
organizações, e o tema pode passar a ser um que o edital proíbe; antes desta regra, nada dizia
quem mudou, quando nem qual era o nome anterior, e o RR-10 aceitava isso. O critério do usuário é
que toda ação do `ADMIN` que afeta terceiros fique registrada (item 6 da skill
`criterios-do-andre`).

- **As três operações.** Criar é `POST /api/categorias`; renomear, `PUT /api/categorias/{id}`;
  remover, **`POST /api/categorias/{id}/remocao`**, com `{ "motivo": ... }` no corpo JSON, que
  responde 204 (correção do usuário em 2026-12-03, CT-1). `DELETE /api/categorias/{id}` deixa de
  existir: não há caminho que remova categoria sem motivo e sem registro. As três são só do
  `ADMIN` (RS-10), pedem sessão (RS-06, RS-09) e o token CSRF (RS-08).
- **O que é registrado.** Cada criação, cada renomeação e cada remoção aceita acrescenta um
  registro ao histórico de categorias (`decisao_categoria`), com o id da categoria, o id do
  `ADMIN` que agiu, a data e a hora e:

  | Ação | Nome anterior | Nome novo | Motivo |
  |---|---|---|---|
  | `CRIADA` | não tem | o nome gravado | não tem |
  | `RENOMEADA` | o nome que estava gravado | o nome gravado | obrigatório |
  | `REMOVIDA` | o nome que estava gravado | não tem | obrigatório |

  Toda renomeação aceita grava um registro, inclusive a que muda só maiúsculas e minúsculas; o
  nome normalizado idêntico ao gravado responde 200 sem gravar nada e sem registro (RF-09 / CA-18,
  CT-2). As seis categorias dos dados iniciais (RF-10 / CA-1) não têm registro: vieram de uma
  migração, não de uma ação do `ADMIN` (CT-3).
- **Mesma transação.** O registro é gravado na mesma transação que cria, renomeia ou apaga a
  categoria: ou os dois, ou nenhum. Se o registro não puder ser gravado, a categoria fica como
  estava e a resposta é o 500 do RS-23 (RF-09 / CA-12).
- **Autor, data, ação e nomes são do servidor.** O autor é o usuário da sessão (RS-06), nunca um
  valor do corpo; a data e a hora vêm do relógio injetado; a ação é a da operação chamada; o nome
  anterior é lido da linha da categoria, na mesma transação; e o nome novo é o nome normalizado
  que foi gravado (RS-16). O corpo só tem `nome` (criar e renomear) e `motivo` (renomear e
  remover): autor, data, ação, nome anterior ou id enviados nele são ignorados (RS-12).
- **Os nomes são cópias, e o registro não depende da categoria.** O registro guarda o texto dos
  nomes e o número do id da categoria, **sem chave estrangeira** para `categoria`: remover apaga
  a linha da categoria ([ADR-014](decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)), e os
  registros dela, inclusive o `REMOVIDA`, continuam guardados e iguais. Renomear de novo não toca
  nos registros anteriores. O autor fica pelo id da conta: a conta `ADMIN` não se exclui (RS-10,
  RF-27 / CA-7).
- **Motivo obrigatório ao renomear e ao remover.** `motivo` é um texto de 10 a 500 caracteres, com
  as mesmas regras do motivo da rejeição de organização (RF-08 / CA-3). É validado **como veio**,
  no valor bruto, sem aparar nem normalizar: `@Size(max = 500)` já limita o texto recebido, e
  nenhuma expressão regular roda sobre ele (RS-16). Ausente, vazio, só de espaços ou fora do
  tamanho, responde 400 no campo `motivo`, no formato do RS-23; a requisição sem corpo responde
  400 no mesmo formato. Em todos esses casos a categoria continua como estava e nenhum registro
  é acrescentado (RF-09 / CA-11). A regra é do
  servidor, e a tela só a espelha (RS-17). Criar não pede motivo: `motivo` no corpo da criação é
  ignorado, e o registro `CRIADA` nasce sem ele.
- **O motivo viaja no corpo, nunca na URL.** Por isso a remoção é um `POST` com corpo JSON. Na
  consulta da URL, o motivo ficaria no histórico do navegador e no registro de acesso de todo
  servidor no caminho (o cuidado do RS-33); como corpo de um `DELETE`, dependeria de algo que o
  HTTP não define, e um intermediário, como o proxy da publicação
  ([ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md)), pode descartá-lo. O motivo
  também não vai para o log.
- **Tentativa recusada não deixa registro.** 400 (nome ou motivo inválido), 401, 403, 404
  (categoria que não existe), 409 de nome repetido, inclusive o da corrida (RS-16), e 409 de
  categoria em uso (RF-09 / CA-7) não mudam a categoria nem acrescentam registro.
- **Só inserção.** A aplicação nunca altera nem apaga um registro do histórico de categorias.
  Nenhuma operação da API lê, altera ou apaga esse histórico: ele só cresce pelas três operações
  acima. Nenhuma migração faz `UPDATE` ou `DELETE` nele.
- **Leitura: ainda não existe.** A tela e a operação de leitura ficam para depois (decisão do
  usuário). Até lá, o histórico só é lido no banco. Quando a leitura entrar, entra primeiro neste
  requisito: só o `ADMIN`, com regra de perfil própria na configuração de segurança (RS-10), do
  autor só o nome (RS-22) e o motivo exibido como texto (RS-20), como no RS-15.
- **Nada disso sai nas respostas de hoje.** A resposta de criar, a de renomear e a lista pública
  (`GET /api/categorias`) trazem, de cada categoria, só o id e o nome: nem autor, nem motivo, nem
  registro (RS-22). A remoção responde 204, sem corpo.

O registro é uma declaração do `ADMIN`, como a observação da aprovação: o sistema não confere se o
motivo explica alguma coisa. O "só inserção" é garantido pela aplicação, não pelo banco. Esses
dois limites, o de o histórico ainda não ter leitura e o de duas ações simultâneas na mesma
categoria estão no RR-24.

**Protege:** RF-09 (CA-5 a CA-7, CA-10 a CA-13, CA-16, CA-17), RF-06, RF-10, RNF-05.

**Verificação:**

  - Service — "RS-49: criar registra a ação CRIADA, com autor, data e nome novo" (relógio fixo):
    o registro acrescentado tem a ação `CRIADA`, o id da categoria gravada, o id do `ADMIN`
    recebido da sessão, a data do relógio e o nome novo igual ao gravado, sem nome anterior nem
    motivo.
  - Service — "RS-49: renomear registra a ação RENOMEADA, com autor, data, nome anterior, nome
    novo e motivo" (relógio fixo): o nome anterior é o da categoria lida do repositório, não um
    valor do pedido. "RS-49: renomear mudando só maiúsculas registra; o nome idêntico não grava nem registra"
    (RF-09 / CA-18).
  - Service — "RS-49: remover registra a ação REMOVIDA, com autor, data, nome anterior e motivo"
    (relógio fixo): o registro não tem nome novo.
  - Service — "RS-49: tentativa recusada não deixa registro", parametrizado: nome repetido ao
    criar e ao renomear, categoria inexistente ao renomear e ao remover, e categoria em uso ao
    remover. O repositório do histórico não é chamado, e a categoria não é gravada nem apagada.
  - Repository — "RS-49: os registros continuam guardados depois que a categoria é apagada"
    (MySQL real): com uma categoria e os registros `CRIADA` e `RENOMEADA` dela gravados, apagar a
    categoria e gravar o `REMOVIDA` não falha, e os três continuam lá, com o id da categoria, os
    nomes e o motivo iguais. Prova que `decisao_categoria` não tem chave estrangeira nem cascata
    para `categoria`.
  - Controller — "RS-49: criar, renomear e remover deixam três registros, e os anteriores não
    mudam" (RF-09 / CA-10): pela API, com a sessão do `ADMIN`, criar "Educação financeira",
    renomear para "Finanças pessoais" e remover, cada passo com o relógio em um instante
    diferente. A tabela do histórico, lida direto pelo teste porque não há operação de leitura,
    tem os três registros, na ordem, com a ação, o id do `ADMIN` da sessão, o instante do servidor,
    os nomes e o motivo da tabela acima; depois da remoção, os dois primeiros estão iguais ao
    que eram.
  - Controller — "RS-49, RS-16: renomear ou remover sem motivo válido responde 400 e nada muda"
    (RF-09 / CA-11), parametrizado, em `PUT /api/categorias/{id}` e em
    `POST /api/categorias/{id}/remocao`: `motivo` ausente, `null`, `""`, só espaços, com 9
    caracteres, com 501 caracteres e com 10 letras seguidas de 491 espaços (501 no valor bruto);
    e a remoção sem corpo. A resposta é 400 no formato do RS-23, com o campo `motivo` (na
    requisição sem corpo, o 400 de corpo malformado); a categoria continua com o mesmo nome, e o
    histórico, com os mesmos registros. Com 10 e com 500 caracteres, a operação é aceita.
  - Controller — "RS-49, RS-12: o registro grava o ADMIN da sessão e o relógio do servidor, mesmo
    com autor, data, ação e nome anterior no corpo": com o id de outro usuário como autor, uma
    data de 2020, a ação `CRIADA` e outro nome anterior acrescentados ao corpo válido de uma
    renomeação, a resposta é 200 e o registro tem o `ADMIN` da sessão, a data do servidor, a
    ação `RENOMEADA` e o nome anterior que estava gravado. Com `motivo` acrescentado ao corpo da
    criação, a resposta é 201 e o registro `CRIADA` fica sem motivo.
  - Controller — "RS-49: se o registro não é gravado, a categoria não muda" (RF-09 / CA-12): com a
    gravação do histórico forçada a falhar (no teste, um dublê do repositório do histórico que
    lança erro), criar, renomear e remover respondem 500 em `application/problem+json`, sem nome
    de classe nem de tabela (RS-23), e a tabela `categoria` fica como estava: sem a categoria
    nova, com o nome antigo e com a linha que seria apagada.
  - Controller — "RS-49, RS-10, RS-08: quem não é ADMIN, ou não envia o token CSRF, não muda
    categoria nem deixa registro": com corpo válido, as três operações respondem 403 para
    `CIDADAO` e para `ORGANIZACAO`, 401 sem sessão e 403 para o `ADMIN` sem o token CSRF; a
    categoria e o histórico continuam como estavam. `POST /api/categorias/{id}/remocao` entra
    também na lista do teste parametrizado do RS-10.
  - Controller — "RS-49: não existe remoção sem motivo: DELETE em /api/categorias/{id} responde
    405 e nada muda": com a sessão do `ADMIN` e o token CSRF, a rota antiga responde 405 em
    `application/problem+json`, a categoria continua existindo e o histórico não ganha registro.
  - Controller — "RS-49, RS-22: as respostas de categoria não trazem autor, motivo nem histórico":
    depois de uma renomeação com um motivo reconhecível, feita por um `ADMIN` de nome
    reconhecível, o corpo da resposta da renomeação e o de `GET /api/categorias`, sem sessão,
    não contêm o motivo, o nome nem o e-mail do `ADMIN`, e cada categoria tem só `id` e `nome`;
    a remoção responde 204 com o corpo vazio.
  - Componente — o teste do RS-17 para o motivo, nas janelas de renomear e de remover.
  - Revisão — o repositório do histórico de categorias só grava registro novo: nenhum service
    altera registro lido nem chama exclusão; nenhum controller tem rota para o histórico; nenhuma
    migração faz `UPDATE` ou `DELETE` em `decisao_categoria`, e a tabela não tem chave
    estrangeira para `categoria`; o nome anterior vem da entidade lida, não do DTO, e o autor,
    da sessão; o caminho da remoção tem regra de perfil própria na configuração de segurança; o
    motivo não aparece no caminho nem na consulta de nenhuma URL, nem em chamada de log (RS-33).

### Oportunidades: registro da remoção

As operações de oportunidade ([RF-11](02-requisitos.md#rf-11) a RF-14 e RF-18; UC-15 a UC-18)
usam os requisitos gerais: sessão e CSRF (RS-06, RS-08), perfil (RS-10), dono (RS-11), campos do
servidor (RS-12), organização aprovada (RS-13, RS-14), textos normalizados e validados (RS-16,
RS-17), texto como texto e link (RS-20, RS-21), respostas e erros (RS-22, RS-23) e as datas da
oportunidade (RS-48). O RS-50 cobre o que faltava: dizer quem removeu uma oportunidade, quando e
por quê.

#### RS-50

**Toda remoção de oportunidade fica registrada: autor, perfil, data, título e motivo.**
Acrescentado em 2026-12-03, com a decisão do usuário sobre o item 1 de
[`cenarios/fatia-4.md`](cenarios/fatia-4.md). É o par do [RS-49](#rs-49) para as oportunidades,
no mesmo padrão de histórico só de inserção. Antes desta regra, remover só marcava `removida`
([ADR-014](decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)): nada dizia quem removeu,
quando nem por quê, a organização via a oportunidade sumir sem explicação, e quem aplicou um
golpe apagava o rastro removendo a própria oportunidade. O RR-10 aceitava isso e mandava rever
antes de construir o RF-18. O critério do usuário é o mesmo do RS-49: toda ação do `ADMIN` que
afeta terceiros fica registrada (item 6 da skill `criterios-do-andre`).

- **A operação.** Remover é **`POST /api/oportunidades/{id}/remocao`**, que responde 204, sem
  corpo, para a organização dona (RF-14) e para o `ADMIN` (RF-18). `DELETE
  /api/oportunidades/{id}` deixa de existir: não há caminho que remova oportunidade sem
  registro. A operação pede sessão (RS-06, RS-09), o token CSRF (RS-08) e o perfil `ORGANIZACAO`
  ou `ADMIN` (RS-10); entre as organizações, só a dona remove (RS-11), em qualquer status
  (RS-13, P-8).
- **O que é registrado.** Cada remoção aceita acrescenta um registro ao histórico de
  oportunidades (`decisao_oportunidade`), com o id da oportunidade, a ação, o id e o perfil de
  quem removeu, a data e a hora, a cópia do título e o motivo:

  | Quem remove | Ação | Perfil | Título | Motivo |
  |---|---|---|---|---|
  | a organização dona (RF-14) | `REMOVIDA` | `ORGANIZACAO` | o título que estava gravado | não tem |
  | o `ADMIN` (RF-18) | `REMOVIDA` | `ADMIN` | o título que estava gravado | obrigatório |
  | a exclusão da conta da organização dona (RF-27; fatia 6) | `REMOVIDA` | `ORGANIZACAO` | o título que estava gravado | não tem |

  A ação tem hoje um só valor. Publicar e editar não acrescentam registro: ficam com as datas do
  RS-48, e a cópia do conteúdo a cada edição ficou para depois (item 7 dos cenários). Ação nova
  entra primeiro neste requisito (CO-1). Uma oportunidade só é removida uma vez; por isso tem,
  no máximo, um registro `REMOVIDA`. Em pedidos simultâneos, quem garante isso é a versão da
  oportunidade (`@Version`, do JPA; coluna `versao`, na migração `V3_1`), que entrou na rodada 1
  do `/gate` (2026-12-04; [ADR-038](decisoes/ADR-038-chaves-de-comparacao-e-registro-de-remocao.md),
  item 5): editar e remover gravam a oportunidade com `saveAndFlush`, a remoção só insere o
  registro depois de essa gravação ser aceita, e a gravação que perde a corrida responde 409
  com "Os dados da oportunidade mudaram. Confira de novo.", sem gravar nada. De duas remoções
  simultâneas fica um registro só, e a edição que leu a oportunidade antes da remoção não a
  desfaz. A versão não vem do corpo nem sai em resposta (RS-12, RS-22).
- **Mesma transação.** O registro é gravado na mesma transação que marca `removida` e que, com o
  RF-31, fecha as denúncias pendentes quando quem remove é o `ADMIN` (RS-45): ou tudo, ou nada.
  Se o registro não puder ser gravado, a oportunidade continua disponível e a resposta é o 500
  do RS-23.
- **A exclusão da conta da organização remove pelo mesmo caminho** (fatia 6; decisão do usuário
  em 2026-12-04, item 7 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md)). Até a fatia 5, o
  desenho da exclusão da conta (RF-27, UC-08) marcava todas as oportunidades da organização de
  uma vez, com uma atualização em lote (`marcarRemovidasPorOrganizacaoId`): sem registro
  `REMOVIDA`, o que contradizia este requisito, e sem passar pela versão, de modo que uma edição
  que tivesse lido a oportunidade antes a gravava de volta como disponível, já sem dona. Passa a
  valer:
  - cada oportunidade ainda não removida da organização é removida **uma a uma**, como na
    remoção pela dona: lida como entidade, marcada `removida`, gravada com `saveAndFlush`, que
    confere a versão, e só então registrada, com a ação `REMOVIDA`, o perfil `ORGANIZACAO`, o id
    da conta que está sendo excluída como autor, a cópia do título e sem motivo. A data e a hora
    são as do relógio injetado, lidas uma vez para a exclusão inteira;
  - tudo acontece **na transação da exclusão** (RS-32), depois de a senha atual ser conferida:
    ou saem a conta, as oportunidades e os registros, ou nada. Se a gravação de uma oportunidade
    falhar pela versão (uma edição em outra aba, ou a remoção pelo `ADMIN` no mesmo instante), a
    exclusão inteira é desfeita e responde 409, no formato do RS-23, nunca 500, com a mensagem
    do conflito de versão deste requisito, salvo texto próprio em RF-27: a conta, a organização,
    as oportunidades e as inscrições continuam como estavam, nenhum registro é acrescentado e o
    cookie de sessão não é apagado; a pessoa tenta de novo (SG-7). Se um registro não puder ser
    gravado, vale o 500 do item anterior, e nada é excluído;
  - a oportunidade já removida, pela dona ou pelo `ADMIN`, não é tocada e não ganha segundo
    registro;
  - a atualização em lote deixa de existir: nenhum método marca `removida` em mais de uma linha
    por vez, nem fora da entidade com versão;
  - as denúncias pendentes dessas oportunidades continuam pendentes (RS-45): quem remove aqui é
    a organização, não o `ADMIN`.

  Depois da exclusão, o número do autor não leva a linha nenhuma, e o perfil copiado continua
  dizendo que quem tirou as oportunidades foi a própria organização (item "O autor não prende a
  conta"). Os registros passam a dar a data da saída de uma organização que tinha oportunidade
  disponível, o que antes não ficava em lugar nenhum. A transação cresce com o número de
  oportunidades, que não tem teto (RR-25 d), e a corrida entre publicar e excluir a conta fica
  como risco aceito (RR-27 b).
- **Autor, perfil, data, ação e título são do servidor.** O autor é o usuário da sessão (RS-06),
  e o perfil é o dele, lido do banco, nunca valores do corpo; a data e a hora vêm do relógio
  injetado, lido uma vez por operação; a ação é a da operação chamada; e o título é lido da
  linha da oportunidade, na mesma transação. O corpo só tem `motivo`: autor, perfil, data, ação,
  título, `removida` ou id enviados nele são ignorados (RS-12).
- **Motivo obrigatório para o `ADMIN`; a dona remove sem motivo.** Para o `ADMIN`, o `motivo`
  segue as regras do RS-49: texto de 10 a 500 caracteres, validado como veio, no valor bruto,
  sem aparar nem normalizar. Ausente, `null`, vazio, só de espaços ou fora do tamanho, e também
  a requisição sem corpo, respondem 400 com o campo `motivo`, no formato do RS-23; a
  oportunidade continua disponível, e nenhum registro é acrescentado. Para a organização dona, o
  corpo é opcional: sem corpo, com `{}` ou com `motivo`, a remoção é aceita, e o registro nasce
  **sem motivo**; o que ela enviar em `motivo` é ignorado. O teto de 500 do valor bruto vale
  para todo corpo recebido, de qualquer perfil (RS-16). A obrigatoriedade depende do perfil; por
  isso é conferida no service, e a tela só a espelha (RS-17; CO-1).
- **O motivo viaja no corpo, nunca na URL**, pelas razões do RS-49, e não vai para o log
  (RS-33).
- **O autor não prende a conta.** O registro guarda o número do id da conta que removeu e o
  perfil dela naquele momento, copiados. A coluna do autor **não tem chave estrangeira** para
  `usuario`, como o id da categoria no RS-49: a organização que removeu oportunidades continua
  podendo excluir a conta (RS-32), a exclusão não apaga nem altera registro, e o "só inserção"
  não ganha exceção. Depois da exclusão, o número não leva a linha nenhuma, e o perfil copiado
  continua dizendo que quem removeu foi a organização dona; a conta `ADMIN` não se exclui
  (RS-10, RF-27 / CA-7). O registro não guarda nome, e-mail nem outro dado de quem removeu
  (CO-2).
- **A data da remoção passa a existir, no registro.** Em 2026-12-02 o usuário tinha escolhido
  que a oportunidade não guardasse data de remoção (a "opção (a)" registrada em
  [`04-uml/er.md`](04-uml/er.md), em `classes.md`, no UC-18 e no UC-41). A decisão de 2026-12-03
  a revê: a data e a hora da remoção ficam no registro `REMOVIDA`, e é dele que sai a data
  mostrada à organização. Este requisito não pede coluna de data na `oportunidade`: uma segunda
  cópia do mesmo fato poderia divergir do registro (CO-4).
- **A organização dona vê a data e o motivo da remoção feita pelo `ADMIN`** (decisão do usuário
  em 2026-12-03). "Minhas oportunidades" (RF-12) passa a trazer também a oportunidade própria
  que o `ADMIN` removeu, com a data e o motivo do registro `REMOVIDA` dela, e a tela mostra
  "Removida pelo administrador em dd/mm/aaaa. Motivo: <motivo>.", sem ações (o critério de tela
  é RF-12 / CA-3). O motivo é exibido como texto (RS-20). **A identidade do `ADMIN` nunca vai à
  organização:** dele, a resposta não traz nada, nem nome, nem e-mail, nem id (RS-22), e o
  aviso diz só "pelo administrador". A oportunidade que a própria dona removeu continua fora
  da lista (RF-12 / CA-3). Só a dona recebe a data e o motivo: outra organização não vê a
  oportunidade nem o motivo (RS-11), e para o público ela continua indisponível, com 404 no
  detalhe e fora da busca (RS-14). Editar ou remover de novo uma
  oportunidade removida responde 404 (RF-13 / CA-5, RF-14 / CA-5), sem registro.
- **O motivo não leva dado pessoal de terceiros** (decisão da coordenação em 2026-12-03; CO-9).
  A organização lê o motivo, e o registro não se apaga. Na janela de remoção do `ADMIN`, o
  campo "Motivo" tem, junto da dica de RF-18 / CA-1, a dica contra dado pessoal de terceiros,
  como a observação da aprovação; o texto e o teste estão no [RS-30](#rs-30). A dica orienta,
  não impede: o servidor não examina o conteúdo do motivo (RR-25).
- **Tentativa recusada não deixa registro.** 400 (motivo inválido do `ADMIN`), 401, 403 (perfil
  sem permissão, organização que não é a dona ou token CSRF ausente) e 404 (oportunidade que
  não existe ou já removida) não mudam a oportunidade nem acrescentam registro.
- **Só inserção.** A aplicação nunca altera nem apaga um registro do histórico de oportunidades,
  e nenhuma migração faz `UPDATE` ou `DELETE` nele. Editar o perfil da organização, excluir a
  conta de quem removeu e qualquer outra operação deixam os registros como estavam.
- **Leitura: só a da dona, acima.** Nenhuma operação lista o histórico: a tela de leitura do
  `ADMIN` fica para depois (decisão do usuário). A única leitura pela API é a data e o motivo
  que a dona recebe em "Minhas oportunidades". Quando a leitura do `ADMIN` entrar, entra
  primeiro neste requisito: só o `ADMIN`, com regra de perfil própria na configuração de
  segurança (RS-10) e, do autor, só o nome (RS-22), como no RS-15.
- **Com o RF-31 (desejável).** A retirada pela denúncia (RF-31 / CA-10) remove a oportunidade
  pelo mesmo caminho do `ADMIN` e, por isso, também precisa gravar o registro `REMOVIDA`; de
  onde vem o motivo dela é decidido quando o RF-31 for planejado (CO-8).

O registro é uma declaração, como a observação da aprovação: o sistema não confere se o motivo
explica alguma coisa. O motivo do `ADMIN` é também a prova de moderação do conteúdo fora do
edital (item 24 dos cenários): não há filtro por palavras, que recusaria "Rua da Igreja", e é a
remoção com motivo que mostra que a regra foi aplicada. O "só inserção" é garantido pela
aplicação, não pelo banco. Esses limites, o de o histórico não ter tela de leitura e o de a
organização ler o motivo estão no RR-25.

**Protege:** RF-06, RF-12 (CA-3), RF-14, RF-18, RF-27, RNF-05.

**Verificação:** os nomes abaixo são os do código (`@DisplayName` e `it(`), conferidos na rodada
1 do `/gate` (2026-12-04); por classe de teste, estão na seção
[Fatia 4: oportunidades](06-rastreabilidade.md#fatia-4-oportunidades) da matriz.

  - Service — "RS-50: o ADMIN remover registra a ação REMOVIDA, com autor, perfil ADMIN, data,
    título e motivo" (relógio fixo): o registro acrescentado tem o id da oportunidade, a ação
    `REMOVIDA`, o id do `ADMIN` recebido da sessão, o perfil `ADMIN`, a data do relógio, o título
    da oportunidade lida do repositório e o motivo do pedido; a oportunidade é gravada com
    `removida` verdadeiro, com `saveAndFlush`, antes do registro.
  - Service — "RS-50: a dona remover registra a ação REMOVIDA, com autor, perfil ORGANIZACAO,
    data e título, sem motivo" (relógio fixo), parametrizado: sem corpo, com corpo vazio e com
    motivo, o registro nasce sem motivo. A organização `PENDENTE` e a `REJEITADA` também
    removem: é o teste "RS-13, P-8: a dona remove em qualquer status", no service e no
    controller.
  - Service — "RS-50: o ADMIN sem motivo válido não remove nem registra (RF-18 / CA-3)",
    parametrizado: sem corpo, motivo `null`, `""`, só de espaços, só com 10 U+00A0, com 9
    caracteres, curto com espaços nas pontas e com 501 caracteres. O service lança o erro de
    validação do campo `motivo`; nem a oportunidade nem o registro são gravados.
  - Service — "RS-50: tentativa recusada não deixa registro (RF-14 / CA-3, CA-5, CA-6; RF-18 /
    CA-5)", parametrizado: oportunidade inexistente ou já removida, para a dona e para o
    `ADMIN`; organização que não é a dona (RS-11); `CIDADAO`; e `ADMIN` sem motivo. O
    repositório do histórico não é chamado, e a oportunidade não é gravada.
  - Service — "RS-50, RS-23: a falha ao gravar o registro não é tratada, para a transação
    desfazer a remoção": com o repositório do histórico lançando erro, o service deixa o erro
    passar.
  - Service — "RS-50: a removida pelo ADMIN vem com a data e o motivo do registro; as não
    removidas, sem (RF-12 / CA-3)": na lista própria, a oportunidade removida pelo `ADMIN` sai
    com a data e o motivo do registro `REMOVIDA` dela, e a disponível, sem os dois; o histórico
    é lido uma vez para a página inteira.
  - Repository (`DecisaoOportunidadeRepositoryTest`, MySQL real) — "RS-50: o registro gravado
    guarda a oportunidade, a ação, o autor, o perfil, a data, o título e o motivo"; "RS-50,
    RF-12 / CA-3: a leitura dos registros traz só os do perfil pedido e das oportunidades
    pedidas"; e "RS-50, RS-32: excluir a conta de quem removeu não é impedido pelo histórico, e
    os registros continuam iguais": com um registro `REMOVIDA` de autoria do usuário de uma
    organização, apagar a linha desse usuário não falha, e o registro continua lá, com a ação,
    o número do id do autor, o perfil, a data e o título iguais. Prova que
    `decisao_oportunidade` não tem chave estrangeira nem cascata para `usuario`.
  - Repository (`OportunidadeRepositoryTest`, MySQL real) — "RS-50: a lista da organização traz
    as removidas pelo ADMIN e deixa fora as removidas por ela mesma (RF-12 / CA-3)": com uma
    oportunidade disponível, uma removida pelo `ADMIN`, uma removida pela dona e uma removida
    sem registro, todas da organização A, e uma da organização B, a consulta da lista de A traz
    a disponível e a removida pelo `ADMIN`, e mais nenhuma. A data e o motivo são juntados no
    service (teste acima).
  - Service (`OportunidadeServiceTest`) e Repository (`OportunidadeRepositoryTest`, MySQL real)
    — "RS-50: edição que leu antes da remoção recebe 409 e a oportunidade continua removida"
    (trava otimista, rodada 1 do `/gate`): no service, a falha de versão do `saveAndFlush` da
    edição vira o conflito com "Os dados da oportunidade mudaram. Confira de novo.", e o
    repositório do histórico não é chamado; no repositório, de duas cópias lidas da mesma
    oportunidade, a remoção grava primeiro, o `saveAndFlush` da cópia antiga falha pela versão,
    e a linha continua com `removida` verdadeiro, as vagas de antes e `versao` 1. Prova que a
    `Oportunidade` tem `@Version` e que a coluna `versao` existe (migração `V3_1`).
  - Service (`OportunidadeServiceTest`) — "RS-50: duas remoções simultâneas deixam um registro
    só" (trava otimista), parametrizado por `ADMIN` e `ORGANIZACAO`: a remoção cujo
    `saveAndFlush` falha pela versão lança o conflito com a mesma mensagem e não chama a
    gravação do registro.
  - Controller — "RS-50: remover pela dona e pelo ADMIN deixa um registro cada, com o autor da
    sessão e o relógio do servidor" (RF-14, RF-18): pela API, a dona remove uma oportunidade e o
    `ADMIN` remove outra, cada passo com o relógio em um instante diferente; as duas respostas
    são 204, com o corpo vazio. A tabela do histórico, lida direto pelo teste porque não há
    operação que a liste, tem os dois registros, com a ação, o id e o perfil de quem estava na
    sessão, o instante do servidor, o título e, só no do `ADMIN`, o motivo; as duas
    oportunidades respondem 404 no detalhe e saem da busca. O caminho do `ADMIN` tem também
    "RS-50: o ADMIN remove com motivo, responde 204 e fica o registro com perfil ADMIN e o
    motivo como veio (RF-18 / CA-1, CA-3)".
  - Controller — "RS-50: o ADMIN sem motivo válido recebe 400 em campos.motivo, e nada é
    removido nem registrado (RF-18 / CA-3)", parametrizado, em
    `POST /api/oportunidades/{id}/remocao`: sem corpo, corpo vazio, `motivo` `null`, `""`, só
    espaços, só com 10 U+00A0, com 9 caracteres, com 501 caracteres e com 10 letras seguidas de
    491 espaços (501 no valor bruto). A resposta é 400 no formato do RS-23, com o campo
    `motivo`; a oportunidade continua disponível, e o histórico, sem registro. O teto do valor
    bruto para todo corpo, de qualquer perfil, é do "RS-16, RS-50: motivo com mais de 500
    caracteres responde 400 também para a dona, e nada muda"; e os limites aceitos, do "RS-50:
    o motivo do ADMIN com 10 e com 500 caracteres é aceito (RF-18 / CA-3)", parametrizado pelos
    dois tamanhos.
  - Controller — "RS-50: a dona remove com 204 e fica o registro com perfil ORGANIZACAO, sem
    motivo; a oportunidade some da busca e do detalhe (RF-14 / CA-1, CA-6)", parametrizado: sem
    corpo, com corpo vazio e com motivo, que é ignorado. Os três pedidos respondem 204, e cada
    registro fica sem motivo.
  - Controller — "RS-50, RS-12: o registro grava o usuário da sessão, o perfil dele e o relógio
    do servidor, mesmo com autor, perfil, data, ação e título no corpo": com o id de outro
    usuário como autor, o perfil `ORGANIZACAO`, uma data de 2020, outra ação e outro título
    acrescentados ao corpo válido de uma remoção feita pelo `ADMIN`, a resposta é 204 e o
    registro tem o `ADMIN` da sessão, o perfil `ADMIN`, a data do servidor, a ação `REMOVIDA` e
    o título que estava gravado.
  - Controller (`OportunidadeControllerFalhaNoRegistroTest`) — "RS-50: se o registro não é
    gravado, a oportunidade não é removida (RF-14 / CA-6, RS-23)", pela dona, e "RS-50: se o
    registro não é gravado, a oportunidade não é removida, também pelo ADMIN (RF-18 / CA-5,
    RS-23)": com a gravação do histórico forçada a falhar (no teste, um dublê do repositório do
    histórico que lança erro), as duas remoções respondem 500 em `application/problem+json`,
    sem nome de classe nem de tabela (RS-23), e a oportunidade continua disponível: o detalhe
    responde 200.
  - Controller — quem não pode remover, ou não envia o token CSRF, não remove nem deixa
    registro, em três testes: "RS-10, RS-08, RS-09: perfil errado, sem sessão ou sem token CSRF
    não publica, não edita nem remove (RF-06 / CA-1, CA-2; RF-18 / CA-2)", parametrizado pelas
    três rotas de escrita, em que a remoção, com corpo válido, responde 403 para `CIDADAO`, 401
    sem sessão e com sessão inválida e 403 para a dona e para o `ADMIN` sem o token CSRF;
    "RS-11, RS-50: organização que não é a dona recebe 403, a oportunidade continua disponível
    e nada é registrado (RF-14 / CA-3)"; e "RS-50: remover oportunidade já removida ou
    inexistente responde 404, também para o ADMIN com motivo válido, e não deixa registro
    (RF-14 / CA-5, RF-18 / CA-5)". Em todos, a oportunidade continua como estava, e o
    histórico, sem registro novo.
    `POST /api/oportunidades/{id}/remocao` entra também na lista do teste parametrizado do RS-10.
  - Controller — "RS-50: DELETE em /api/oportunidades/{id} responde 405 e nada muda", com a
    sessão da dona, e "RS-50: não existe remoção sem registro: DELETE em /api/oportunidades/{id}
    responde 405 também com a sessão do ADMIN, e nada muda": com o token CSRF, a rota antiga
    responde 405 em `application/problem+json`, a oportunidade continua disponível e o
    histórico não ganha registro.
  - Controller — "RS-50, RS-22: a data e o motivo da remoção pelo ADMIN só aparecem para a
    organização dona": depois de o `ADMIN`, de nome e e-mail reconhecíveis, remover uma
    oportunidade da organização A com um motivo reconhecível, o corpo de "Minhas oportunidades"
    na sessão de A traz a oportunidade com a data do servidor e o motivo, e não contém o nome,
    o e-mail nem o id do `ADMIN`; o corpo de "Minhas oportunidades" na sessão da organização B e
    o da busca pública, sem sessão, não contêm o motivo nem a oportunidade; o detalhe responde
    404; e uma oportunidade que a própria A removeu não aparece na lista dela (RF-12 / CA-3).
    A lista própria tem também "RS-11, RS-50: a lista própria traz só as da organização da
    sessão, inclui a removida pelo ADMIN com data e motivo e deixa fora a removida pela dona
    (RF-12 / CA-1, CA-3, CA-5)".
  - Página — "RS-50: a oportunidade removida pelo ADMIN aparece em Minhas oportunidades com a
    data e o motivo, sem ações": com a remoção de 2026-12-01 e o motivo "Oferece atendimento de
    saúde, o que o edital não permite", a tela mostra "Removida pelo administrador em
    01/12/2026. Motivo: Oferece atendimento de saúde, o que o edital não permite.", e o cartão
    não tem "Editar" nem "Remover". O motivo com marcação HTML aparece como texto: é o teste do
    RS-20. A chamada da remoção: `RF-14 / CA-1, RS-50: "Remover oportunidade" chama remover(id)
    sem corpo` e "RF-18 / CA-1, RS-50: com motivo válido, envia remover(id, { motivo })".
  - Componente — o teste do RS-17 para o motivo, na janela de remoção do `ADMIN`, e o teste do
    RS-30 para a dica contra dado pessoal de terceiros junto desse campo.
  - Service (fatia 6) — "RS-50, RS-32: excluir a conta de ORGANIZACAO remove as oportunidades
    uma a uma e registra cada remoção" (relógio fixo): com duas oportunidades disponíveis e uma
    já removida, cada disponível é gravada com `removida` verdadeiro, por `saveAndFlush`, antes
    do registro dela; os dois registros têm a ação `REMOVIDA`, o perfil `ORGANIZACAO`, o id da
    conta da sessão, o mesmo instante do relógio, o título de cada uma e nenhum motivo; a já
    removida não é gravada nem registrada.
  - Service (fatia 6) — "RS-50: a falha de versão em uma oportunidade interrompe a exclusão da
    conta": com o `saveAndFlush` da segunda oportunidade falhando pela versão, o service lança o
    conflito, o usuário não é apagado e o registro da segunda não é gravado.
  - Controller (fatia 6) — "RS-50, RS-32: a exclusão da conta de ORGANIZACAO deixa um registro
    REMOVIDA por oportunidade disponível, e nenhuma delas continua no ar" (RF-27 / CA-6): com
    duas oportunidades disponíveis e uma que o `ADMIN` já tinha removido, a exclusão responde
    204; a tabela do histórico, lida direto pelo teste, ganha dois registros, com o perfil
    `ORGANIZACAO`, o id da conta excluída, o instante do servidor, o título e sem motivo, e o
    registro do `ADMIN` continua igual; as duas oportunidades ficam com `removida` verdadeiro e
    a versão seguinte, saem da busca e respondem 404 no detalhe.
  - Controller (fatia 6; na classe de falha no registro) — "RS-50, RS-23: se uma oportunidade
    não puder ser removida, a conta não é excluída": com a gravação de uma oportunidade forçada
    a falhar pela versão (dublê do repositório), a exclusão responde 409 em
    `application/problem+json`, sem nome de classe nem de tabela; com a gravação do histórico
    forçada a falhar, responde 500 no mesmo formato. Nos dois casos, o login da conta continua
    respondendo 200, a resposta não apaga o cookie de sessão, todas as oportunidades continuam
    disponíveis e o histórico não ganha registro.
  - Revisão — o repositório do histórico de oportunidades só grava registro novo: nenhum service
    altera registro lido nem chama exclusão; nenhum controller tem rota que liste o histórico;
    nenhuma migração faz `UPDATE` ou `DELETE` em `decisao_oportunidade`, e a coluna do autor não
    tem chave estrangeira para `usuario`; o autor e o perfil vêm da sessão, e o título, da
    entidade lida, não do DTO; o caminho da remoção tem regra de perfil própria na configuração
    de segurança, e a regra de `DELETE /api/oportunidades/{id}` saiu; o DTO de saída de "Minhas
    oportunidades" não tem campo para o autor; o motivo não aparece no caminho nem na consulta
    de nenhuma URL, nem em chamada de log (RS-33). Desde a fatia 6: nenhum repositório tem
    método que marque `removida` em lote (o `marcarRemovidasPorOrganizacaoId` saiu), e a
    exclusão da conta remove pelo mesmo método do service que a remoção pela dona usa.

### Usuários: registro da desativação e da reativação

Listar, desativar e reativar usuários ([RF-25](02-requisitos.md#rf-25); UC-31 e UC-32) usam os
requisitos gerais: sessão e CSRF (RS-06, RS-08), perfil (RS-10), campos do servidor (RS-12),
entrada validada (RS-16, RS-17), lista só com nome, e-mail, perfil e situação, paginada (RS-22,
RS-26), e a conta desativada barrada na requisição seguinte (RS-06). O RS-51 cobre o que faltava:
dizer quem desativou ou reativou uma conta, quando e por quê. Desde 2026-12-05, o
[RS-55](#rs-55) diz o que a inicialização faz com as contas `ADMIN`.

**Lista de usuários com filtros, busca e paginação** (2026-12-05; pedido do usuário, pendência
do PR #27). A lista do `ADMIN` (UC-31) ganha filtro por situação, filtro por perfil e busca por
nome ou e-mail. Não há RS novo: valem os gerais, aplicados assim.

- **Quem e o quê.** Só o `ADMIN` (RS-10), com sessão (RS-06, RS-09). A resposta continua com
  nome, e-mail, perfil e situação de cada conta (RS-22): os filtros não acrescentam campo, e o
  motivo e o autor de uma desativação continuam fora (RS-51).
- **Situação e perfil (RS-16).** `situacao` aceita `ATIVAS`, `DESATIVADAS` ou `TODAS`; ausente,
  vale `ATIVAS` (decisão do usuário). `perfil` aceita `CIDADAO`, `ORGANIZACAO` ou `ADMIN`;
  ausente, vale todos. Valor fora da lista responde 400 com `campos`, com mensagem fixa, sem
  nome de classe nem de tipo (RS-23). Com o padrão `ATIVAS`, as contas `ADMIN` antigas que o
  RS-55 desativou só aparecem quando o `ADMIN` pede `DESATIVADAS` ou `TODAS`.
- **Termo da busca (RS-16).** `busca` é opcional. O valor recebido tem teto de 254 caracteres,
  o tamanho máximo de um e-mail, conferido antes de qualquer tratamento; depois as pontas são
  aparadas. Vazio depois de aparado, é como ausente; com 1 caractere, responde 400 em
  `campos.busca`; de 2 a 254, procura (PT-10). A busca só compara com o nome e com o e-mail,
  que a resposta já mostra: nunca com a senha, a data de nascimento nem outro campo, para não
  virar um jeito de deduzir o que a resposta esconde (como o `sort` do RS-26).
- **O termo é texto, não padrão (RS-18).** Ele entra na consulta como parâmetro nomeado, e `%`,
  `_` e o caractere de escape são escapados antes: procurar `%` acha só quem tem `%` no nome ou
  no e-mail. Nenhuma consulta é montada juntando o termo ao texto do SQL ou do JPQL.
- **O termo não viaja em URL nem vai para o log (RS-33).** O nome ou o e-mail de alguém, na
  consulta de um `GET`, ficaria no registro de acesso do Netlify e do Northflank, fora do
  Brasil e fora do controle do projeto (RR-31). Por isso o termo vai no corpo de um `POST`,
  como a senha da consulta de vazamento (RS-09) e o motivo das remoções (RS-49, RS-50).
  Recomendação ao contrato, que decide a rota e os nomes: uma operação só,
  `POST /api/usuarios/busca`, com `situacao`, `perfil` e `busca` no corpo e `page` e `size` na
  consulta, no lugar de `GET /api/usuarios`, para a lista não ter dois caminhos. Por ser
  `POST`, pede o token CSRF (RS-08), e o caminho novo entra na configuração de segurança com
  regra de perfil própria: `POST /api/usuarios` é o cadastro público (RS-09), e a busca não
  pode herdar a regra dele. A operação só lê. Se o usuário preferir manter o termo na consulta
  de um `GET`, é exceção ao RS-33 e pede aceite de risco (PT-9).
- **Na tela (RS-17, RS-33).** Situação, perfil e página podem ficar no endereço da página; o
  termo fica só na memória da tela: não vai para o endereço (que o navegador guarda no
  histórico e envia ao Netlify ao recarregar) nem para `localStorage` ou `sessionStorage`
  (RS-07). O campo tem o mesmo limite de 254 e o mínimo de 2, com a mensagem junto dele.
- **Paginação (RS-26).** Padrão de 20, máximo de 50, ordem fixa no servidor e `sort` ignorado,
  com qualquer combinação de filtros.
- **O `ADMIN` não exclui conta de ninguém.** Nenhuma operação apaga a conta de outra pessoa: a
  exclusão é só da própria (RS-32), e o que o `ADMIN` faz é desativar, com registro (RS-51).
  Os filtros não mudam isso.

**Verificação da lista:**

  - Controller — "RS-10, RS-09, RS-08: a busca de usuários é só do ADMIN, com sessão e token
    CSRF": `CIDADAO` e `ORGANIZACAO` recebem 403; sem sessão, 401; sem o token CSRF, 403; o
    `ADMIN` recebe 200.
  - Controller — "RS-16: sem filtro, a lista de usuários traz só as contas ativas": com contas
    ativas e desativadas gravadas, o pedido sem `situacao` não traz nenhuma desativada;
    `DESATIVADAS` traz só elas, e `TODAS`, as duas. "RS-16: o filtro de perfil traz só o perfil
    pedido".
  - Controller — "RS-16, RS-23: situação ou perfil fora da lista responde 400 com campos, sem
    nome de classe": `situacao=XYZ` e `perfil=ROOT` respondem 400 com `campos.situacao` e
    `campos.perfil`, e o corpo não contém nome de enumeração, de classe nem de pacote.
  - Controller — "RS-16: termo de busca com 1 caractere ou acima de 254 responde 400 em
    campos.busca; vazio ou só de espaços é como ausente": 1 caractere, 255 caracteres e 2
    letras seguidas de 253 espaços (255 no valor bruto) respondem 400; `""` e `"   "` respondem
    200 com a lista sem busca; 2 e 254 caracteres são aceitos.
  - Controller — "RS-22: a lista filtrada traz só nome, e-mail, perfil e situação": o corpo não
    tem senha, hash, data de nascimento, motivo nem autor de desativação.
  - Repository (MySQL real) — "RS-18: a busca de usuários trata aspas, % e _ como texto": com
    `maria@exemplo.com` gravada, os termos `%`, `_aria`, `mari_`, `ma%` e `' OR '1'='1`
    devolvem lista vazia, e a busca seguinte por `mari` continua achando a conta; uma conta
    com `%` no nome é achada pelo termo `%`.
  - Repository — "RS-16: a busca de usuários só compara nome e e-mail": um termo igual a um
    trecho do hash da senha de uma conta, e outro igual à data de nascimento dela, devolvem
    lista vazia.
  - Os testes do RS-26 e do RS-33 para a lista estão nesses requisitos.
  - Página — "RS-33: a busca de usuários não põe o termo no endereço nem na URL da chamada":
    depois de buscar, o endereço da página não contém o termo, o `apiClient` foi chamado com o
    termo no corpo e com um caminho que não o contém, e nada foi gravado em `localStorage` nem
    em `sessionStorage`. "RS-17: o campo de busca recusa 1 caractere e mais de 254 sem chamar a
    API".
  - Revisão — a consulta da busca usa parâmetro nomeado e escapa `%`, `_` e o caractere de
    escape; a operação tem regra de perfil própria na configuração de segurança; nenhuma
    chamada de log recebe o termo nem o corpo do pedido; nenhuma rota exclui conta alheia.

#### RS-51

**Toda desativação e toda reativação de usuário fica registrada: conta alvo, ação, autor, data e
motivo.** Acrescentado em 2026-12-04, com a decisão do usuário sobre os itens 2, 3 e 19 de
[`cenarios/fatia-6.md`](cenarios/fatia-6.md). É o par do [RS-49](#rs-49) e do [RS-50](#rs-50)
para os usuários, no mesmo padrão de histórico só de inserção. Desativar tira de uma pessoa o
acesso à conta, às inscrições e, se for o responsável, à organização; antes desta regra, nada
dizia quem desativou, quando nem por quê, e o RR-10 aceitava isso e mandava rever antes de
construir o RF-25. O critério do usuário é o mesmo: toda ação do `ADMIN` que afeta terceiros fica
registrada (item 6 da skill `criterios-do-andre`).

- **A operação.** Desativar e reativar são a operação de RF-25 (no contrato da Fase 4,
  `PUT /api/usuarios/{id}/situacao`; a rota e os nomes dos campos são do contrato). Ela é só do
  `ADMIN` (RS-10) e pede sessão (RS-06, RS-09) e o token CSRF (RS-08). Nenhum outro caminho muda
  a situação de uma conta: nem a redefinição de senha (RS-39), nem a edição dos próprios dados
  (RS-12).
- **O que é registrado.** Cada desativação e cada reativação aceita acrescenta um registro ao
  histórico de usuários (tabela nova da migração V4; `decisao_usuario` é o nome sugerido), com o
  id da conta alvo, a ação, o id do `ADMIN` que agiu, a data e a hora e o motivo:

  | Ação | Motivo |
  |---|---|
  | `DESATIVAR` | obrigatório |
  | `REATIVAR` | não tem |

- **Autor "sistema"** (2026-12-05; [RS-55](#rs-55), PT-6). O registro pode nascer sem autor: a
  coluna do autor fica nula quando quem agiu foi a inicialização, ao desativar uma conta `ADMIN`
  antiga ou reativar a atual. A migração V4 criou a coluna como obrigatória; uma migração nova
  só tira essa obrigação, sem `UPDATE` nem `DELETE` na tabela. Nesses registros o motivo é um
  texto fixo do servidor, também na reativação: `ADMIN_EMAIL alterado` e `ADMIN_EMAIL atual`.
  Pela API nada muda: o autor é sempre o `ADMIN` da sessão, nunca nulo, e a reativação continua
  sem motivo. Autor nulo quer dizer "sistema", e só a inicialização o grava.
- **Só quando a situação muda.** Desativar a conta que já está desativada e reativar a que já
  está ativa não mudam nada e não acrescentam registro; a resposta é a de RF-25. Assim o pedido
  repetido (clique em dobro, nova tentativa depois de a resposta se perder) não deixa um segundo
  registro.
- **Mesma transação.** O registro é gravado na mesma transação que muda a situação: ou os dois,
  ou nenhum. Se o registro não puder ser gravado, a conta fica como estava e a resposta é o 500
  do RS-23.
- **Autor, data, ação e alvo são do servidor.** O autor é o usuário da sessão (RS-06), nunca um
  valor do corpo; a data e a hora vêm do relógio injetado; a ação é a que de fato mudou a
  situação; e o alvo é o id do caminho, conferido no banco (404 se não existe). Do corpo, só a
  situação pedida e o `motivo` são lidos: autor, data, ação ou outro id enviados nele são
  ignorados (RS-12).
- **Motivo obrigatório ao desativar.** O `motivo` segue as regras do motivo do `ADMIN` no RS-49
  e no RS-50: texto de 10 a 500 caracteres, validado no valor recebido, com teto de 500 no valor
  bruto (RS-16). Ausente, `null`, vazio, só de espaços ou fora do tamanho, responde 400 com o
  campo `motivo`, no formato do RS-23; a conta continua ativa, e nenhum registro é acrescentado.
  Como a obrigatoriedade depende da ação, é conferida no service, e a tela só a espelha (RS-17).
  Reativar não pede motivo: o item 2 dos cenários o exige "ao desativar"; o `motivo` enviado na
  reativação é ignorado, e o registro `REATIVAR` nasce sem ele (SG-5).
- **O motivo viaja no corpo, nunca na URL**, e não vai para o log (RS-33).
- **O alvo e o autor não prendem a conta.** O registro guarda os números dos dois ids, **sem
  chave estrangeira** para `usuario`, como o autor no RS-50: a conta que foi desativada e depois
  reativada continua podendo se excluir (RS-32), e a exclusão não apaga nem altera registro
  (SG-6). Depois dela, o número do alvo não leva a linha nenhuma. O registro não guarda nome,
  e-mail nem outro dado da conta alvo; o que ele tem de pessoal é o que o `ADMIN` escrever no
  motivo (RR-10).
- **Tentativa recusada não deixa registro.** 400 (motivo inválido), 401, 403 (perfil sem
  permissão ou token CSRF ausente), 404 (conta que não existe) e 409 (o `ADMIN` tentando
  desativar a própria conta, RF-25 / CA-4) não mudam a situação nem acrescentam registro. O 409
  da própria conta continua no servidor, mesmo com a tela trocando o botão por "Esta é a sua
  conta." (item 19 dos cenários).
- **Vale na hora, e a pessoa não lê o motivo.** A conta desativada recebe 401 na requisição
  seguinte (RS-06), e o link de redefinição dela deixa de valer (RS-37, RS-39). O login dela
  responde o 401 genérico (RS-03): nem o motivo nem o fato de estar desativada saem em resposta
  alguma para ela.
- **Desativar não tira oportunidade do ar** (decisão do usuário, item 3 dos cenários). A conta
  do responsável desativada deixa a organização sem quem entre, mas as oportunidades continuam
  publicadas e aceitando inscrição. A janela de desativar avisa, quando o perfil é
  `ORGANIZACAO`: "As oportunidades desta organização continuam publicadas. Para tirá-las do ar,
  rejeite a organização." (RF-25). Quem tira do ar é a rejeição (RS-15).
- **Só inserção.** A aplicação nunca altera nem apaga um registro do histórico de usuários, e
  nenhuma migração faz `UPDATE` ou `DELETE` nele.
- **Leitura: ainda não existe.** Nenhuma operação da API lê o histórico, e a lista de usuários
  (RF-25 / CA-1) não traz motivo nem autor. Até a leitura existir, ele só é lido no banco.
  Quando ela entrar, entra primeiro neste requisito: só o `ADMIN`, com regra de perfil própria
  na configuração de segurança (RS-10), do autor só o nome (RS-22) e o motivo exibido como texto
  (RS-20), como no RS-15. O registro sem autor (RS-55) aparece como "Sistema".

O registro é uma declaração, como a observação da aprovação: o sistema não confere se o motivo
explica alguma coisa. O "só inserção" é garantido pela aplicação, não pelo banco. Esses limites,
o de o histórico não ter tela de leitura, o do motivo como texto livre sobre uma pessoa e o de
duas desativações simultâneas estão no RR-10.

**Protege:** RF-06, RF-25, RF-27, RNF-05.

**Verificação:**

  - Service — "RS-51: desativar registra a conta alvo, a ação DESATIVAR, o ADMIN da sessão, a
    data e o motivo" (relógio fixo): o registro acrescentado tem o id do alvo, a ação, o id do
    `ADMIN` recebido da sessão, a data do relógio e o motivo do pedido, e a conta é gravada como
    inativa. "RS-51: reativar registra a ação REATIVAR, sem motivo" (relógio fixo): com `motivo`
    no pedido, o registro nasce sem ele.
  - Service — "RS-51: desativar sem motivo válido não desativa nem registra", parametrizado
    pelos casos do motivo do `ADMIN` no RS-50: sem corpo, motivo `null`, `""`, só de espaços, só
    com 10 U+00A0, com 9 caracteres, curto com espaços nas pontas e com 501 caracteres. O service
    lança o erro de validação do campo `motivo`; nem a conta nem o registro são gravados.
  - Service — "RS-51: quando a situação não muda, nada é gravado nem registrado": desativar a
    conta inativa e reativar a ativa não chamam a gravação da conta nem o repositório do
    histórico.
  - Service — "RS-51: tentativa recusada não deixa registro (RF-25 / CA-4, CA-6)": conta
    inexistente e a própria conta do `ADMIN`; o repositório do histórico não é chamado.
  - Service — "RS-51, RS-23: a falha ao gravar o registro não é tratada, para a transação
    desfazer a mudança": com o repositório do histórico lançando erro, o service deixa o erro
    passar.
  - Repository (MySQL real) — "RS-51: o registro gravado guarda a conta alvo, a ação, o autor, a
    data e o motivo"; e "RS-51, RS-32: excluir a conta que tem registro de desativação não é
    impedido pelo histórico, e os registros continuam iguais": com um registro `DESATIVAR` e um
    `REATIVAR` de uma conta, apagar a linha dela não falha, e os dois registros continuam lá,
    com os mesmos valores. Prova que a tabela não tem chave estrangeira nem cascata para
    `usuario`.
  - Controller — "RS-51: desativar e reativar deixam um registro cada, com o ADMIN da sessão e o
    relógio do servidor" (RF-25 / CA-2, CA-3): pela API, o `ADMIN` desativa uma conta com motivo
    e depois a reativa, cada passo com o relógio em um instante diferente. A tabela do
    histórico, lida direto pelo teste porque não há operação que a liste, tem os dois registros,
    com o id do alvo, a ação, o id do `ADMIN` da sessão, o instante do servidor e, só no
    primeiro, o motivo. Entre os dois passos, o login da conta e o token que ela já tinha
    respondem 401; depois da reativação, o login responde 200.
  - Controller — "RS-51: desativar sem motivo válido responde 400 em campos.motivo, e a conta
    continua ativa", parametrizado pelos mesmos casos, mais o de 10 letras seguidas de 491
    espaços (501 no valor bruto); e "RS-51: o motivo com 10 e com 500 caracteres é aceito".
  - Controller — "RS-51: repetir o pedido não deixa segundo registro": duas desativações
    seguidas da mesma conta deixam um registro `DESATIVAR`, e duas reativações seguidas, um
    `REATIVAR`.
  - Controller — "RS-51, RS-12: o registro grava o ADMIN da sessão e o relógio do servidor,
    mesmo com autor, data e ação no corpo": com o id de outro usuário como autor, uma data de
    2020 e a ação `REATIVAR` acrescentados ao corpo válido de uma desativação, o registro tem o
    `ADMIN` da sessão, a data do servidor e a ação `DESATIVAR`.
  - Controller (dublê do repositório do histórico) — "RS-51, RS-23: se o registro não é gravado,
    a situação não muda": a resposta é 500 em `application/problem+json`, sem nome de classe nem
    de tabela, e o login da conta continua respondendo 200.
  - Controller — "RS-51, RS-10, RS-08: quem não é ADMIN, quem não tem sessão e quem não envia o
    token CSRF não desativa nem deixa registro" (RF-25 / CA-5): 403, 401 e 403; "RS-51:
    desativar a própria conta responde 409 e não deixa registro" (RF-25 / CA-4); e a conta
    inexistente responde 404 (RF-25 / CA-6). Em todos, o histórico fica sem registro novo.
  - Controller — "RS-51, RS-22: a lista de usuários não traz o motivo nem o autor da
    desativação": depois de uma desativação com um motivo reconhecível, o corpo de
    `POST /api/usuarios/busca` não o contém; e, na sessão da conta reativada,
    `GET /api/usuarios/eu` também não.
  - Controller, com a saída do log capturada — o teste do RS-33, que na fatia 6 faz uma
    desativação com motivo.
  - Componente — o teste do RS-17 para o motivo, na janela de desativar.
  - Revisão — o repositório do histórico de usuários só grava registro novo: nenhum service
    altera registro lido nem chama exclusão; nenhum controller tem rota que liste o histórico;
    nenhuma migração faz `UPDATE` ou `DELETE` na tabela, e as colunas do alvo e do autor não têm
    chave estrangeira para `usuario`; o autor vem da sessão, não do DTO; o motivo não aparece no
    caminho nem na consulta de nenhuma URL, nem em chamada de log (RS-33).

#### RS-55

**Só a conta do `ADMIN_EMAIL` atual é `ADMIN` ativa.** Acrescentado em 2026-12-05, por pedido do
usuário, obrigatório antes de publicar. A razão e as alternativas estão no
[ADR-042](decisoes/ADR-042-admin-unico-ativo.md).

Até aqui a inicialização criava a conta do `ADMIN_EMAIL`, se ela não existisse (RS-29), e não
tocava nas outras. Trocar o `ADMIN_EMAIL` deixava a conta antiga como `ADMIN` ativa, com a senha
antiga, sem ninguém ver: o `tsugira_dev` chegou a quatro contas `ADMIN` assim, uma delas criada
por um teste no navegador do `/gate`. Na publicação, trocar o `ADMIN_EMAIL` é o que se faz quando
a conta `ADMIN` foi comprometida, e a conta comprometida continuaria valendo.

- **Quando roda.** Em toda inicialização, no passo que cria a conta `ADMIN` (UC-33), depois da
  conferência do `CONTATO_EMAIL` (RS-29) e antes da carga da demonstração. Não há outro momento:
  nenhuma operação da API cria `ADMIN` nem muda perfil (RS-12).
- **Os casos,** pelo `ADMIN_EMAIL` depois da normalização do RS-16:

  | `ADMIN_EMAIL` | Conta com esse e-mail | O que acontece |
  |---|---|---|
  | vazio (ausente, vazio ou só de espaços) | não importa | nada muda: nenhuma conta é criada, desativada nem reativada, com `ADMIN_SENHA` preenchida ou não (decisão do usuário, caso a) |
  | preenchido | não existe, e `ADMIN_SENHA` cumpre o RS-02 | a conta é criada (RS-29) e passa a ser a atual |
  | preenchido | não existe, e `ADMIN_SENHA` está fora do RS-02 | o backend não inicia (RS-29, como já era), e nada muda |
  | preenchido | não existe, e `ADMIN_SENHA` está vazia | o backend não inicia (PT-7) |
  | preenchido | existe, com perfil `CIDADAO` ou `ORGANIZACAO` | o backend não inicia; a conta nunca é promovida (caso b) |
  | preenchido | existe, é `ADMIN` e está ativa | é a atual, e não é alterada |
  | preenchido | existe, é `ADMIN` e está desativada | é reativada, com registro (caso c) |

- **Depois de confirmada a conta atual,** e só então, toda outra conta com perfil `ADMIN` e
  ativa é desativada.
- **Ordem e transação.** As conferências que impedem o início vêm antes de qualquer gravação.
  Criar ou reativar a atual, desativar as outras e gravar os registros acontecem numa transação
  só: se algo falha, nada muda e o backend não inicia. Assim a inicialização nunca deixa o
  sistema sem `ADMIN` por ter desativado as antigas antes de garantir a nova.
- **Nunca promove.** O perfil de uma conta não muda (RS-12). O e-mail não é confirmado no
  cadastro (RR-1): promover a conta que já usa o endereço daria a administração a quem se
  cadastrou com ele antes, com a própria senha. A mensagem da falha cita `ADMIN_EMAIL` e não
  mostra o e-mail.
- **Registro (RS-51).** Cada desativação e cada reativação feita aqui acrescenta um registro ao
  histórico de usuários, na mesma transação: a conta alvo, a ação, a data e a hora do relógio
  injetado, o autor nulo, que quer dizer "sistema", e o motivo fixo `ADMIN_EMAIL alterado` (ao
  desativar) ou `ADMIN_EMAIL atual` (ao reativar). Nenhum valor vem de fora.
- **Mesmos efeitos da desativação feita pelo `ADMIN`.** A conta desativada recebe 401 na
  requisição seguinte, inclusive com um token emitido antes da reinicialização (RS-06); o login
  dela responde o 401 genérico (RS-03); o pedido de redefinição pendente é apagado (RS-37), e
  um pedido novo não gera link (RS-36). Nenhum e-mail de aviso é enviado, como na desativação
  pelo `ADMIN`.
- **Pela tela, a conta antiga não volta** (PT-8; decidido em 2026-12-05 pela opção mais segura,
  registrado no PR). A reativação de RF-25 (UC-32) recusa a conta de perfil `ADMIN` cujo e-mail
  não é o `ADMIN_EMAIL` atual, comparado depois da normalização do RS-16: responde 409, com a
  mensagem de [RF-25 / CA-18](02-requisitos.md#rf-25), que não mostra e-mail nenhum; a conta
  continua desativada e o histórico não ganha registro. A conferência é do service e vale igual
  para a chamada direta à API. Com o `ADMIN_EMAIL` vazio, toda reativação de conta `ADMIN`
  recebe o mesmo 409. Reativar conta de `CIDADAO` ou de `ORGANIZACAO` não muda, e reativar a
  conta `ADMIN` que já está ativa continua sem efeito e sem erro (RS-51). Para a conta antiga
  voltar, só trocando o `ADMIN_EMAIL` e reiniciando.
- **O que a regra não faz.** Não exclui conta, não muda nome, e-mail, senha nem perfil: a conta
  antiga continua `ADMIN`, desativada. A conta reativada volta com a senha que tinha:
  `ADMIN_SENHA` só é lida na criação (RS-29), e quem não sabe mais a senha usa "Esqueci minha
  senha" (seção 5.3).
- **Sem mudança, sem registro.** Subir de novo com o mesmo `ADMIN_EMAIL` não grava nada.
- **Log (RS-33).** Uma linha de texto fixo para as desativações, com os ids das contas
  desativadas, e outra para a reativação, com o id da conta reativada; nunca o e-mail, nem o
  novo nem os antigos.
- **Procedimento do `/gate`.** O teste no navegador que sobe o backend contra o `tsugira_dev`
  com outro `ADMIN_EMAIL` passa a desativar a conta `ADMIN` real do `.env`, com registro, e a
  criar ou reativar a do teste. A subida normal seguinte, com o `.env`, desfaz: reativa a conta
  real (caso c) e desativa a do teste. É o comportamento esperado, só local; cada ida e volta
  deixa registros no histórico e a conta do teste fica no banco, desativada. Na publicação o
  `ADMIN_EMAIL` nunca é trocado para testar: lá, trocar é tirar o acesso da conta anterior.
- **Testes automáticos nunca tocam o `tsugira_dev`.** Os testes conectam por `DB_TEST_URL`, e a
  configuração deles recusa limpar qualquer schema que não seja o `tsugira_test` (RS-19). A
  conta `gate.admin@exemplo.com` do `tsugira_dev` não veio de teste automático, e sim do
  procedimento acima.
- **Credencial do `ADMIN` publicado** (Fase 7, 2026-12-06; decisão do usuário sobre F7-4 de
  [`cenarios/fase-7.md`](cenarios/fase-7.md), que mantém a decisão 7 da publicação de teste;
  [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md)). Não há `ADMIN` compartilhado:
  a credencial vai a quem avalia **só pelo formulário de entrega**, para ele operar o CRUD de
  categorias pela interface (RS-29); capturas ou vídeo do `ADMIN` operando os três CRUDs, em
  `08-entrega.md`, são o plano B.
  - **Depois da avaliação, o usuário troca a senha da conta** (FV-9), entrando ele mesmo no site,
    pela troca de senha de "Meus dados", com a senha atual (RS-32). Não pela variável:
    `ADMIN_SENHA` só é lida na criação e já foi apagada do painel (RS-29), e trocá-la não muda
    nada. Nem só trocando o `ADMIN_EMAIL`: isso criaria outra conta e desativaria esta (casos
    acima). **Revisto em 2026-12-10 (decisão do usuário):** depois da troca da senha, o e-mail
    também será trocado, pelo passo 5 de [`09-publicacao.md`](09-publicacao.md#5-apagar-admin_senha). A troca encerra as sessões abertas com a senha antiga, inclusive as de quem avaliou
    (RS-40). A senha nova cumpre o RS-02, é exclusiva do site e diferente da `DEMO_SENHA`: a
    trava do RS-29 que compara as duas só roda na subida, e por isso essa diferença fica por
    roteiro.
  - Até a troca, a credencial entregue continua valendo para quem a recebeu.

O que a regra não impede (quem tem o painel trocar a variável, a conta antiga que fica no banco,
a senha antiga que volta com a conta reativada na inicialização) está no RR-33.

**Protege:** RF-01 (CA-4), RF-06, RF-25, RNF-05.

**Verificação:**

  - Inicialização (contra o `tsugira_test`) — "RS-55: ao trocar o ADMIN_EMAIL, a conta nova é
    criada e a antiga é desativada, com registro do sistema" (relógio fixo): depois de subir com
    o e-mail A e de subir de novo com o e-mail B, A está desativada, ainda com perfil `ADMIN` e
    com o mesmo nome e o mesmo hash; B está ativa; e o histórico tem um registro `DESATIVAR` de
    A, com autor nulo, o motivo `ADMIN_EMAIL alterado` e a data do relógio.
  - Inicialização — "RS-55: todas as outras contas ADMIN ativas são desativadas, cada uma com o
    seu registro": com três contas `ADMIN` ativas além da atual, as três ficam desativadas e o
    histórico ganha três registros; uma quarta, que já estava desativada, não ganha registro.
  - Inicialização — "RS-55: a conta do ADMIN_EMAIL atual que estava desativada é reativada, com
    registro do sistema": a conta volta ativa, com o mesmo hash, e o histórico tem um registro
    `REATIVAR` com autor nulo e o motivo `ADMIN_EMAIL atual`.
  - Inicialização — "RS-55: com ADMIN_EMAIL vazio, nada muda", parametrizado (vazio e só de
    espaços, com `ADMIN_SENHA` vazia e preenchida): duas contas `ADMIN` ativas continuam
    ativas, uma desativada continua desativada, e o histórico não ganha registro.
  - Inicialização, com a saída do log capturada — "RS-55: ADMIN_EMAIL de conta que não é ADMIN
    impede o início e não promove", para `CIDADAO` e para `ORGANIZACAO`: a falha cita
    `ADMIN_EMAIL`; nem a mensagem nem a saída contêm o e-mail; a conta continua com o perfil
    que tinha; as contas `ADMIN` que estavam ativas continuam ativas; nenhum registro.
  - Inicialização — "RS-55: ADMIN_EMAIL sem conta e sem ADMIN_SENHA impede o início e não
    desativa ninguém" (PT-7): a falha cita `ADMIN_SENHA`, e a conta `ADMIN` antiga continua
    ativa.
  - Inicialização — "RS-55: subir de novo sem mudança não grava registro": a segunda subida com
    as mesmas variáveis deixa o histórico com a mesma quantidade de registros.
  - Inicialização (dublê do repositório do histórico) — "RS-55: se o registro não é gravado,
    nada muda e o backend não inicia": com a gravação do histórico falhando, a conta nova não
    existe e a antiga continua ativa.
  - Inicialização — "RS-55, RS-37: a desativação automática apaga o pedido de redefinição
    pendente da conta antiga"; "RS-55, RS-03: depois da troca, o login da conta antiga responde
    401 e o da nova, 200", com a senha certa de cada uma.
  - Inicialização, com a saída do log capturada — "RS-55, RS-33: a troca do ADMIN_EMAIL não
    escreve nenhum e-mail no log": a saída tem a linha fixa com o id da conta desativada e não
    contém o e-mail antigo nem o novo.
  - Inicialização, com a saída do log capturada — "RS-55, RS-33: a reativação da conta do
    ADMIN_EMAIL atual escreve uma linha de log com o id da conta, sem e-mail": com a conta `ADMIN`
    do `ADMIN_EMAIL` atual desativada, depois de subir há uma linha do `AdminInicializador` com o id
    dela e nenhum e-mail.
  - Service e Controller — "RS-55: reativar pela tela uma conta ADMIN que não é a do ADMIN_EMAIL
    atual responde 409 e não grava nada" (PT-8, UC-32): a conta continua desativada e o histórico
    fica sem registro novo.
  - Repository (MySQL real) — "RS-55, RS-51: o histórico aceita registro sem autor": um registro
    com autor nulo é gravado e lido de volta; prova a migração que tira a obrigação da coluna.
  - Inicialização — "RS-55, RS-19: o contexto que cria e desativa contas ADMIN nos testes
    conecta ao tsugira_test": no mesmo contexto usado pelos testes acima, `SELECT DATABASE()`
    devolve `tsugira_test`. Soma-se ao teste "RS-19: os testes conectam ao schema
    tsugira_test".
  - Os testes do RS-51 não mudam: pela API, o autor continua sendo o `ADMIN` da sessão.
  - Revisão — as conferências que impedem o início vêm antes de qualquer gravação; nenhum outro
    ponto do código cria conta `ADMIN`, muda perfil ou grava registro sem autor; nenhum arquivo
    de `backend/src/test` lê `DB_URL`; a migração nova só muda a obrigação da coluna do autor.
  - Roteiro (Fase 7; FV-9) — depois da avaliação, o usuário troca a senha do `ADMIN` publicado
    por "Meus dados" e registra em `08-entrega.md` só a data da troca; uma sessão aberta antes
    dela, com a senha antiga, recebe 401 na requisição seguinte (RS-40).

### CNPJ da organização e selo de conferência

O CNPJ entra no cadastro (RF-03), no perfil (RF-07) e na aprovação da organização (RF-08), e o
selo, no detalhe da oportunidade (RF-16). Valem os requisitos gerais: campos do servidor (RS-12),
decisão registrada, com versão e cópia (RS-15), entrada validada e espelhada (RS-16, RS-17),
texto como texto (RS-20), respostas só com o necessário (RS-22), nada em log nem em URL (RS-33) e
o que o `ADMIN` vê na análise (RS-48). O RS-52 junta o que é próprio do CNPJ.

#### RS-52

**CNPJ opcional, validado pelo dígito verificador; selo calculado no servidor; número só para o
`ADMIN` e para a própria organização.** Acrescentado em 2026-12-04, com as respostas do usuário
às cinco perguntas de [`cenarios/cnpj.md`](cenarios/cnpj.md) e ao item 15 de
[`cenarios/fatia-6.md`](cenarios/fatia-6.md); as regras finais estão no
[ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md). Reverte a P-4, pela qual a
organização não informava CNPJ. **Só se aplica se o CNPJ entrar na fatia 6**: é o último item
antes dos indicadores e sai da fatia se em 06/12 ainda faltar.

- **Opcional.** O CNPJ é um campo do cadastro e do perfil da organização. Ausente, `null`, vazio
  ou só de espaços, quer dizer "sem CNPJ": é gravado como nulo, e nunca responde 400 por faltar.
  Coletivos e grupos sem CNPJ continuam se cadastrando e sendo aprovados.
- **Normalizado antes de validar, gravar e comparar.** O valor recebido tem teto de 30
  caracteres no valor bruto, conferido antes de qualquer outra coisa (RS-16; SG-10). Depois, saem os espaços, os pontos, a barra e o hífen, e as letras passam
  a maiúsculas. O que sobra tem de ter exatamente 14 posições: as 12 primeiras com dígito ou
  letra de `A` a `Z`, e as 2 últimas com dígito. É esse texto de 14 posições, sem pontuação, que
  é gravado e comparado.
- **Dígito verificador, também no formato alfanumérico.** Desde julho de 2026 a Receita emite
  CNPJ com letras nas 12 primeiras posições. O cálculo é um só para os dois formatos: módulo 11,
  com pesos de 2 a 9 da direita para a esquerda, e cada posição valendo o código ASCII do
  caractere menos 48 (os dígitos valem de 0 a 9; `A` vale 17); resto 0 ou 1 dá dígito 0, e os
  demais, 11 menos o resto. Os 14 dígitos iguais são recusados à parte: `00000000000000` passa
  na conta. O CNPJ fora do formato ou com dígito errado responde 400 com o campo `cnpj`, no
  formato do RS-23, e nada é gravado. Um CPF digitado no campo (11 dígitos) cai na mesma recusa
  e não é guardado (RS-30). A regra é do servidor, e a tela só a espelha (RS-17). **Conferir na
  fonte oficial da Receita, antes do código**, a regra do alfanumérico e os dois exemplos
  válidos usados nos testes: `11.222.333/0001-81` e `12.ABC.345/01DE-35` (os dígitos deste
  documento foram refeitos à mão).
- **Repetido é aceito, com a mesma resposta.** O cadastro e a edição nunca respondem diferente
  porque o CNPJ já está em outra organização: nem 409, nem aviso. Uma recusa revelaria quais
  números estão na base e deixaria quem chegou primeiro, com o CNPJ de outra entidade, barrar a
  verdadeira. Quem é avisado é o `ADMIN`, na análise.
- **Quem vê o número.** Só a própria organização, no perfil dela (RF-07), e o `ADMIN`, na
  consulta de análise (RS-48) e na cópia guardada no histórico (RS-15). Nenhuma resposta pública
  o traz (busca, detalhe, indicadores), nem as respostas de inscrição, nem a de outra
  organização. Ele não vai para o log nem para URL (RS-33): o CNPJ de MEI e de empresário
  individual leva, pela consulta pública da Receita, ao nome civil e ao endereço de uma pessoa.
  Junto do campo, o cadastro diz quem vê o número (RS-31; texto proposto, o final é de RF-03:
  "Opcional. Coletivos e grupos sem CNPJ também podem se cadastrar. O número só aparece para a equipe do Tsugira e para a sua organização.").
- **Na análise do `ADMIN`.** A consulta de análise (RS-48) traz o CNPJ gravado e avisa quando
  outra organização tem o mesmo número ou a mesma raiz (as 8 primeiras posições, a mesma
  empresa; RF-08 / CA-38), em qualquer status, contando as organizações sem responsável, como no
  aviso de nome igual. Desde 2026-12-05 a exclusão apaga o número (item "CNPJ apagado na
  exclusão da conta"): o sinal de quem excluiu a conta e voltou fica com o aviso de nome igual
  (RR-27), e a contagem continua só para linha gravada antes dessa regra.
- **A conferência é do `ADMIN`, na aprovação.** A lista `conferencias` (RS-15) ganha um quinto
  valor, `CNPJ_CONFERIDO` ("CNPJ conferido na Receita: ativo e com nome compatível", RF-08 /
  CA-37). O servidor só o aceita quando a organização tem CNPJ gravado (sem CNPJ, 400 com "Esta
  organização não informou CNPJ." no campo `conferencias`), e ele **não conta para o mínimo de
  uma conferência**: sozinho, não aprova (SG-8). Nos dois casos a resposta é 400, no formato do
  RS-23; a organização continua `PENDENTE`, e nenhum registro é acrescentado. O número
  conferido é o que o `ADMIN` viu: trocar o CNPJ muda a `versao` da organização, e a aprovação
  com a versão antiga responde 409 (RS-15).
- **A aprovação guarda a cópia do CNPJ.** O registro da aprovação que traz a conferência guarda
  o CNPJ como estava gravado naquele momento, lido da linha da organização, na mesma transação,
  e nunca do corpo (RS-12).
- **Unicidade só entre conferidos.** A aprovação com a conferência do CNPJ responde 409, no
  formato do RS-23, sem mudar o status e sem registro, quando outra organização já tem o selo
  com o mesmo número. Organização sem responsável não conta: ela não tem mais oportunidade no
  ar, e contá-la deixaria quem excluiu a conta segurar o número (SG-9). Sem a conferência, a
  mesma aprovação é aceita, sem selo.
- **O selo é calculado, nunca gravado nem recebido.** Não existe coluna nem campo de entrada
  para o selo. A cada resposta que o mostra (no corte mínimo, só o detalhe da oportunidade), o
  servidor o calcula: a organização tem selo quando está `APROVADA`, a decisão **mais recente**
  do histórico dela é uma aprovação com a conferência do CNPJ, e a cópia do CNPJ dessa decisão é
  igual ao CNPJ gravado agora. Disso decorre:
  - trocar ou apagar o CNPJ tira o selo na hora, sem ninguém agir; voltar ao número conferido o
    devolve, porque foi esse o número conferido;
  - a rejeição tira o selo, e a nova aprovação só o devolve com nova conferência;
  - as aprovações gravadas antes da V4 não dão selo, e nenhuma migração preenche conferência nem
    cópia em registro antigo: só aprovações novas dão selo;
  - `cnpjVerificado`, data, conferência ou cópia enviados no corpo do cadastro ou do perfil são
    ignorados (RS-12).

  A resposta pública leva só o fato e a data da decisão ("CNPJ verificado", "conferido na
  Receita em dd/mm/aaaa"), nunca o número. A tela mostra o selo com ícone e texto, fora dos
  textos que a organização escreve.
- **MEI.** Recebe o selo como qualquer organização com CNPJ válido e conferido (decisão do
  usuário). É por causa dele que o número nunca é público.
- **CNPJ apagado na exclusão da conta** (decisão do usuário em 2026-12-05; UC-08, RS-32). Na
  mesma transação da exclusão da conta de **qualquer** organização (não só MEI, para não depender
  de identificar MEI), `organizacao.cnpj` passa a nulo, e a cópia `decisao_organizacao.cnpj` de
  **todas** as decisões dela também. É a única alteração permitida num registro do histórico
  (exceção ao "só inserção" do RS-15): ficam a decisão, o autor, a data, a observação e as
  conferências, inclusive `CNPJ_CONFERIDO`, e o histórico continua dizendo que houve conferência
  e quando, sem o número. Se algo falhar, nada é apagado (RS-32). Enquanto a conta existe, a
  cópia fica, porque o selo depende dela (some quando o número muda; ADR-039); depois da
  exclusão, sem número, a organização fica sem selo. O RR-28 (f) passou a dizer isso.
- **Consulta automática.** A consulta pela BrasilAPI fica para depois, com ADR próprio, e não
  concede o selo: até lá, o servidor não chama serviço externo nenhum por causa do CNPJ.

A conferência é uma declaração do `ADMIN`, como as outras (RR-22), e o CNPJ é um dado público: o
selo diz que o número existe e combina com o nome, não que quem cadastrou representa a entidade.
Esse limite e os demais estão no RR-28, aceito pelo usuário em 2026-12-05.

**Protege:** RF-03, RF-07, RF-08, RF-16, RF-27, RNF-04, RNF-05.

**Verificação:**

  - Unidade — "RS-52: o dígito verificador aceita o CNPJ numérico e o alfanumérico e recusa o
    errado", parametrizado: aceita `11222333000181` e `12ABC34501DE35`; recusa cada um deles com
    um dígito verificador trocado, `00000000000000`, 13 e 15 posições, letra numa das duas
    últimas posições e caractere fora de dígito e de `A` a `Z` (uma letra acentuada). "RS-52: a
    normalização tira a pontuação e passa a maiúsculas": `11.222.333/0001-81` e
    ` 12.abc.345/01de-35 ` viram os dois textos de 14 posições; vazio e só de espaços viram "sem
    CNPJ".
  - Controller — "RS-52, RS-16: CNPJ inválido responde 400 em campos.cnpj, no cadastro e no
    perfil, e nada é gravado", parametrizado pelos casos recusados acima, mais um CPF de 11
    dígitos e um valor de 31 caracteres (acima do teto bruto de 30); com 30 caracteres, o
    formatado cercado de espaços é aceito; "RS-52: cadastro e perfil sem CNPJ são aceitos";
    "RS-52: o CNPJ é gravado sem pontuação e em maiúsculas".
  - Controller — "RS-52: CNPJ já usado por outra organização é aceito, com a mesma resposta": o
    cadastro e a edição do perfil com o CNPJ de outra organização, inclusive o de uma que tem o
    selo, respondem 201 e 200, com corpo de mesmo formato que o de um CNPJ novo.
  - Controller — "RS-52, RS-22: o número do CNPJ só aparece para a própria organização e para o
    ADMIN": com um CNPJ reconhecível e o selo dado, o número (com e sem pontuação) aparece no
    perfil da própria organização e na consulta de análise do `ADMIN`, e não aparece no corpo da
    busca pública, do detalhe da oportunidade, dos indicadores, de
    "Minhas inscrições" de um cidadão inscrito nem em resposta alguma na sessão de outra
    organização; o detalhe traz só o fato e a data.
  - Service — "RS-52: o selo exige a última decisão APROVADA, com a conferência do CNPJ e a
    cópia igual ao CNPJ gravado", parametrizado: aprovação com a conferência e cópia igual, com
    selo; aprovação sem a conferência, sem selo; cópia diferente do CNPJ gravado, sem selo; CNPJ
    apagado, sem selo; última decisão `REJEITADA`, sem selo; aprovação antiga, sem conferência
    nem cópia, sem selo; organização sem CNPJ, sem selo.
  - Controller — "RS-52: trocar o CNPJ depois da aprovação tira o selo na hora, e voltar ao
    número conferido o devolve": pela API, o detalhe da oportunidade mostra o selo depois da
    aprovação com a conferência, deixa de mostrar depois de a organização trocar o CNPJ por
    outro válido, e volta a mostrar quando ela regrava o número conferido.
  - Controller — "RS-52, RS-15: a conferência do CNPJ sem CNPJ gravado responde 400, e sozinha
    não aprova": nos dois casos a organização continua `PENDENTE` e o histórico, sem registro;
    com a conferência do CNPJ e mais uma das outras quatro, a aprovação responde 200.
  - Controller — "RS-52, RS-12: a aprovação guarda a cópia do CNPJ gravado, e o selo não vem do
    corpo": com outro `cnpj` acrescentado ao corpo da aprovação, a cópia do registro é a do CNPJ
    gravado; com `cnpjVerificado` verdadeiro, data e conferência acrescentados ao corpo do
    cadastro e ao da edição do perfil, a organização continua sem selo.
  - Controller — "RS-52: aprovar com a conferência um CNPJ que outra organização com selo já tem
    responde 409, e nada é gravado"; sem a conferência, a mesma aprovação responde 200, e o
    detalhe das oportunidades dela não mostra selo. "RS-52: organização de conta excluída não
    segura o CNPJ conferido" (SG-9): com a dona do selo sem responsável, a aprovação com
    `CNPJ_CONFERIDO` do mesmo número responde 200.
  - Controller — "RS-52, RS-15: trocar o CNPJ entre a análise e a aprovação responde 409 pela
    versão": o `ADMIN` abre a consulta de análise, a organização troca o CNPJ, e a aprovação com
    a `versao` guardada responde 409, sem registro.
  - Controller — "RS-52, RS-48: a consulta de análise traz o CNPJ e avisa quando outra
    organização tem o mesmo número ou a mesma raiz, inclusive a de conta excluída" (RF-08 /
    CA-38); `CIDADAO` e `ORGANIZACAO`
    continuam recebendo 403 nessa consulta (teste do RS-48).
  - Service — "RS-52, RS-32: a exclusão da conta apaga o CNPJ da organização e a cópia de todas
    as decisões" (`UsuarioServiceTest`, 2026-12-05): excluir a conta de uma organização com CNPJ
    e com duas decisões que guardam a cópia deixa nulos o CNPJ da organização e as duas cópias, e
    o histórico mantém a conferência `CNPJ_CONFERIDO` e a data de cada decisão.
  - Controller, contra o `tsugira_test` — "RS-52, RS-32: no banco, a exclusão da conta deixa o
    CNPJ nulo na organização e no histórico, que mantém a conferência" (`UsuarioControllerTest`,
    2026-12-05): depois de `POST /api/usuarios/eu/exclusao`, `organizacao.cnpj` e
    `decisao_organizacao.cnpj` ficam nulos, e a linha `CNPJ_CONFERIDO` de `decisao_conferencia` e
    o `decidido_em` continuam.
  - Controller, com a saída do log capturada — o teste do RS-33, que na fatia 6 cadastra uma
    organização com CNPJ e tenta outra com CNPJ inválido.
  - Componente — o teste do RS-17 para o campo do CNPJ, no cadastro e no perfil; "RS-52, RS-31:
    o cadastro de organização diz quem vê o CNPJ"; e "RS-52: o detalhe só mostra o selo quando a
    API diz que há, com ícone e texto, e nunca mostra o número".
  - Revisão — nenhuma coluna nem campo de entidade guarda o selo; os DTOs de saída públicos não
    têm campo para o número; a cópia é montada no service, a partir da entidade lida; nenhuma
    migração preenche conferência nem cópia em decisão antiga; o CNPJ não aparece em URL nem em
    chamada de log; nenhuma chamada a serviço externo por causa do CNPJ; a única escrita em
    `decisao_organizacao` fora da aprovação e da rejeição é apagar a cópia do CNPJ na exclusão
    da conta, pelo id da organização da sessão.

### Publicação: imagem da API e entrega do frontend

Os dois requisitos abaixo só existem por causa da publicação de teste
([ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md)): a API passa a rodar numa
imagem construída a partir do repositório, e o HTML passa a ser entregue pelo Netlify, que
também repassa `/api/*`. O resto da publicação usa os requisitos gerais: banco (RS-19), origem e
cabeçalhos encaminhados (RS-24), cabeçalhos da API (RS-25), segredos (RS-27), contas do ambiente
(RS-29), aviso de privacidade (RS-31), log (RS-33), link (RS-41), e-mail (RS-42), conta `ADMIN`
única (RS-55) e, desde a busca ampliada, marca de oportunidade fictícia (RS-56). O que nenhum
deles cobre está nos RR-29 a RR-33 e no
[roteiro da implantação](#condições-para-uma-implantação-pública).

#### RS-53

**Imagem da API: dois estágios, versão fixa, sem `root`, sem `.env`, sem segredo de build.**
Acrescentado em 2026-12-05 (itens 10 e 15 de
[`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md)).

- **Dois estágios.** Um estágio compila; o outro, que é o que roda, parte de uma imagem só com o
  JRE 21 e recebe só o `.jar`. A imagem final não tem Maven, JDK de compilação, código-fonte,
  `target/`, `.git` nem arquivo de teste.
- **Versão fixa.** As duas imagens de base têm a versão completa na etiqueta, nunca `latest`
  nem só o número principal.
- **Atualização das imagens: o que o Dependabot faz e o que não faz** (revisto em 2026-12-05,
  na rodada 1 do `/gate` da busca ampliada; dizia só "o Dependabot passa a vigiar também as
  imagens do `Dockerfile`", o que prometia mais do que a configuração entrega). O ecossistema
  `docker`, em `/backend`, está em `.github/dependabot.yml` (RS-28), com estes limites:
  - **Não existe PR de segurança para imagem.** O Dependabot abre PR de segurança a partir do
    banco de alertas do GitHub, que não cobre imagens: para o `Dockerfile` ele só propõe versão
    nova, sem saber se a atual tem falha conhecida.
  - **Imagem `maven`: nenhuma atualização automática.** A etiqueta embute o JDK
    (`3.9.11-eclipse-temurin-21`), e até uma versão secundária trocaria o JDK (ADR-003): ela
    tem `ignore` total, que vale para qualquer PR, também depois da pausa. É a imagem do
    estágio que compila, não vai para a imagem que roda, e é atualizada à mão.
  - **Imagem `eclipse-temurin`, a que roda: só correções da linha 21** (ADR-003). As versões
    principal e secundária são ignoradas.
  - **Pausa até a entrega** (decisão do usuário, 2026-12-05, registrada em `ESTADO.md`). Até
    2026-12-14, `open-pull-requests-limit: 0` nos quatro ecossistemas suspende os PRs de
    atualização de versão. Os PRs automáticos de segurança estão desligados (RS-28: os
    alertas ficam ligados e a correção entra à mão num PR próprio); as imagens, que só teriam PR de versão, ficam **sem nenhuma atualização
    automática** durante a pausa. A atualização é à mão: em 2026-12-05, o JRE foi à 21.0.13.1.
    Depois de 2026-12-14, as quatro linhas saem e voltam os PRs de correção do
    `eclipse-temurin`. É risco aceito até a entrega (RR-31 f; PT-14).
- **Sem `root`.** A imagem define um usuário sem privilégio, e o processo da API roda com ele.
- **Sem `.env` nem segredo.** O contexto de build é a pasta `backend/` (ADR-037), e o `.env` da
  raiz fica fora dele; mesmo assim, o `.dockerignore` exclui `.env*`, `target/` e `.git`. O
  `Dockerfile` não tem `ARG` nem `ENV` com segredo: `JWT_SECRET`, `DB_PASSWORD`,
  `SMTP_PASSWORD`, `ADMIN_SENHA` e `DEMO_SENHA` só existem na execução, postos pela plataforma
  (RS-27). O que vai em `ARG` ou `ENV` fica gravado nas camadas e no histórico da imagem.
- **Sem perfil `dev`.** A imagem não ativa perfil nenhum: roda no perfil padrão. O perfil `dev`
  escreve os links de redefinição no log (RS-42).
- **O CI constrói, não publica.** Um passo do CI constrói a imagem sem enviá-la a registro
  nenhum e reprova o PR se ela descumprir os itens acima. Quem constrói a imagem que roda é o
  Northflank, a partir do mesmo `Dockerfile`: o CI confere a receita, não a imagem publicada.

O que fica de fora: os pacotes do sistema da imagem de base não são varridos por ferramenta
própria; isso pediria biblioteca nova e ADR. E, até 2026-12-14, nenhuma atualização automática
chega às imagens (RR-31 f).

**Protege:** RNF-05, RNF-07.

**Verificação:**

  - CI — "RS-53: a imagem da API não roda como root e não leva .env, código-fonte nem segredo":
    depois do build sem envio, o passo falha se o usuário configurado na imagem for vazio,
    `root` ou `0`; se a lista de arquivos da imagem tiver `.env`, `pom.xml`, `src/`, `target/`
    ou `.git`; ou se o histórico das camadas contiver o nome de alguma das cinco variáveis de
    segredo.
  - Configuração — "RS-53: o Dockerfile tem dois estágios, versão fixa nas imagens de base e
    usuário sem privilégio": lido como texto, o arquivo tem dois `FROM`, nenhum com `latest` nem
    sem etiqueta; a última instrução `USER` não é `root` nem `0`; nenhum `ARG` ou `ENV` leva
    nome de segredo; e nenhuma linha ativa o perfil `dev`. "RS-53: o .dockerignore exclui .env,
    target e .git".
  - Revisão — o passo do CI não envia a imagem; `.github/dependabot.yml` tem o ecossistema
    `docker` em `/backend`, com `ignore` total da imagem `maven` e, do `eclipse-temurin`, das
    versões principal e secundária; `open-pull-requests-limit: 0` só é aceito até 2026-12-14
    (depois dessa data, a linha em qualquer ecossistema reprova); enquanto a pausa durar, a
    etiqueta do `eclipse-temurin` no `Dockerfile` é conferida à mão, contra a última correção
    da linha 21, em todo PR que tocar o `Dockerfile` e no PR da entrega.

#### RS-54

**`netlify.toml`: cabeçalhos de segurança no HTML e `/api/*` antes do retorno para
`index.html`.** Acrescentado em 2026-12-05 (itens 1 e 13 de
[`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md)).

- **Por que cabeçalhos aqui.** Os cabeçalhos do RS-25 saem do Spring, nas respostas da API. O
  HTML, o JavaScript e o CSS saem do Netlify e não passam pelo Spring: sem regra própria, a
  página não teria política de conteúdo nem bloqueio de quadro (RR-6).
- **Cabeçalhos em todo caminho** (`/*`):
  - `Content-Security-Policy` com, no mínimo: `default-src 'self'`; `script-src 'self'`;
    `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`;
    `frame-ancestors 'none'`. Nenhuma diretiva tem `*`, esquema solto (`http:`, `https:`) nem
    servidor de outro site, e `script-src` não tem `'unsafe-inline'` nem `'unsafe-eval'`: o
    frontend não carrega script de fora (RS-21), fala só com a própria origem (RS-24) e não
    usa `eval` (RS-20). Imagens, fontes e estilos saem da própria origem; `data:` em `img-src`
    e `'unsafe-inline'` em `style-src` só entram se o teste no navegador mostrar que a tela
    precisa, com o motivo no PR;
  - `X-Frame-Options: DENY`, para o navegador que não lê `frame-ancestors`;
  - `X-Content-Type-Options: nosniff`;
  - `Referrer-Policy: no-referrer`: o site externo aberto por um link de oportunidade não
    recebe o endereço da página de origem.
- **Ordem das regras.** A regra que repassa `/api/*` à API vem primeiro; a que devolve
  `index.html` para os outros caminhos (`/*`, com status 200) vem depois. Invertidas, toda
  chamada à API receberia o HTML. Sem a segunda, recarregar uma página ou abrir o link do
  e-mail daria a página de erro do Netlify (a conferir: o Netlify aplica as regras de cima
  para baixo e usa a primeira que casa).
- **Destino do proxy.** Só `/api/*` é repassado, para o endereço `https` da API, com o caminho
  preservado e status 200. Nenhuma outra regra repassa nem redireciona para outro servidor. O
  endereço da API fica no arquivo e não é segredo.
- **A conferir no primeiro deploy,** porque depende do Netlify e não do arquivo: os cabeçalhos
  acima saem também na resposta de um caminho que cai no `index.html` (`/oportunidades/12`); as
  respostas repassadas da API chegam com os cabeçalhos do Spring, com o `Set-Cookie` inteiro e
  com `Cache-Control: no-store` respeitado, sem cache no caminho (RS-25); e o site responde só
  por HTTPS.
- **HTTPS conferido em 2026-12-06** (antes da decisão da Fase 7; `cenarios/fase-7.md`).
  `curl -I https://tsugira.netlify.app` traz
  `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, e
  `http://tsugira.netlify.app` responde 301 para `https://`. O cabeçalho vem do próprio
  Netlify, não do `netlify.toml`, que não o declara. Fica descartado o risco de a primeira
  visita trafegar sem HTTPS.

A política de conteúdo reduz o RR-6, não o encerra: um XSS que passe por ela ainda age dentro da
sessão aberta. A defesa principal continua sendo não gerar HTML a partir de dados (RS-20).

**Protege:** RNF-05.

**Verificação:**

  - Configuração — "RS-54: o netlify.toml envia os cabeçalhos de segurança em todo caminho":
    lido como texto, o arquivo tem, para `/*`, os quatro cabeçalhos; a política de conteúdo tem
    as sete diretivas mínimas, e nenhuma diretiva tem `*`, `http:`, `https:` solto,
    `'unsafe-eval'` nem, em `script-src`, `'unsafe-inline'`.
  - Configuração — "RS-54: a regra de /api/* vem antes do retorno para index.html e é a única
    que repassa": a posição de `/api/*` no arquivo é menor que a de `/*`; o destino dela começa
    com `https://` e preserva o caminho; a regra de `/*` aponta para `/index.html` com status
    200; não há outra regra com destino fora do site.
  - Roteiro — no site publicado, os cabeçalhos aparecem na página inicial e em
    `/oportunidades/12`; `GET /api/categorias` devolve JSON com os cabeçalhos do RS-25; o
    login devolve o cookie de sessão com `HttpOnly`, `Secure`, `SameSite=Strict` e `Path=/api`;
    e o navegador não acusa violação da política ao percorrer as telas (teste no navegador do
    `/gate`, contra o build de produção).
  - Roteiro (conferido em 2026-12-06) — a evidência do HSTS e do 301 de `http`, acima. Na Fase 7
    (F7-10), os `curl` do item 4 do roteiro são refeitos depois do último deploy, com o HSTS e o
    301 entre eles.

### Demonstração: marca de oportunidade fictícia

Entrou em 2026-12-05, com a busca ampliada (itens 1 a 4 e 23 e pergunta A de
[`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)). Revê a decisão 6 da publicação de
teste: a faixa fixa "Site de demonstração: as oportunidades são fictícias." sai, porque empurrava
o conteúdo, e o aviso passa a ficar junto do que é fictício. O que nenhuma destas regras cobre
está no RR-32.

#### RS-56

**Oportunidade de demonstração sai marcada como fictícia; a marca segue o dado, não a variável.**

- **O campo.** Cada item de `GET /api/oportunidades`, a resposta de
  `GET /api/oportunidades/{id}` e as respostas de criar e de editar a oportunidade da própria
  organização (`POST /api/oportunidades` e `PUT /api/oportunidades/{id}`, que têm o formato do
  item da busca) trazem `demonstracao`, verdadeiro ou falso, sempre presente. Em nenhuma delas
  o valor é lido da requisição (revisto em 2026-12-05, na rodada 1 do `/gate`: dizia só a
  busca e o detalhe; BA-8).
- **Como é calculado.** No servidor, a cada resposta: verdadeiro quando o responsável da
  organização dona da oportunidade é uma das contas da lista fixa de e-mails da carga de
  demonstração (RS-29); falso em qualquer outro caso, inclusive o da organização sem
  responsável. A lista é a mesma constante que a carga usa: uma só, sem cópia. O valor não é
  gravado em coluna nem lido de requisição: parâmetro de consulta, cabeçalho e o campo
  `demonstracao` no corpo de criar ou de editar oportunidade são ignorados (RS-12).
- **Segue o dado, não a variável** (item 1). O cálculo não lê `DEMO_ATIVA`. Desligar a variável
  com os dados no banco não tira a marca das oportunidades fictícias, que têm endereços que
  parecem reais; e a oportunidade que uma conta de demonstração publicar depois da carga nasce
  marcada, porque a marca é da organização dona, não de cada oportunidade. O e-mail da conta
  não muda depois do cadastro (RF-05): quem entra com a senha compartilhada (RR-32) não tira a
  marca.
- **Erra para o lado do aviso.** Os endereços da lista são públicos no repositório, e o e-mail
  não é confirmado (RR-1): quem se cadastrar com um deles, num banco sem a carga, terá as
  próprias oportunidades marcadas como fictícias. Nenhum outro e-mail liga a marca, nem outro
  endereço em `example.com`.
- **Nada do responsável sai** (RS-22). A resposta leva só o verdadeiro ou falso: nem e-mail, nem
  nome, nem id do responsável, nem a lista.
- **Na tela, com os textos aprovados pelo usuário** (itens 2, 3 e 23):
  - no cartão da busca, o selo **"Exemplo fictício"**, como texto comum depois do título, fora
    do link e sem região viva, com estilo próprio, que não se confunda com a marca de público;
  - no detalhe, a frase **"Oportunidade fictícia, criada para demonstração."** em dois lugares:
    junto do local e junto de "Inscrever-se". A 360 px a pessoa chega ao botão sem ver o local,
    e é ali que ela entrega nome, e-mail e mensagem a uma conta de senha compartilhada;
  - a inscrição **não é bloqueada** (pergunta A): quem avalia percorre o fluxo inteiro;
  - com `demonstracao` falso ou ausente, nem selo nem frase. Os dois textos são fixos, do
    frontend, exibidos como texto (RS-20).
- **Linha de site de teste** (item 4). Sem a faixa, cadastro, login e as telas sem cartão não
  diriam mais que o site é de teste e temporário, e a pessoa digitaria dados reais. Enquanto o
  campo `demonstracao` de `GET /api/indicadores` é verdadeiro (ele repete `DEMO_ATIVA`; PT-12),
  o rodapé de toda tela e os dois cadastros, junto do aviso de privacidade, mostram uma linha
  dizendo que o site é de teste, sem empurrar o conteúdo; o texto dela é critério de RNF-08. No
  cadastro, a linha fica **junto do aviso de privacidade, não dentro dele**: o texto do aviso e
  o enunciado do RS-31 não mudam (pergunta D; BA-2). É a única parte deste requisito que
  depende da variável (RR-32 e).

**Protege:** RNF-08, RF-15, RF-16, RF-19.

**Verificação:**

  - Service — "RS-56: demonstracao é verdadeiro só quando o responsável da organização dona está
    na lista da carga", parametrizado: com o e-mail de uma conta da lista, verdadeiro; com outro
    e-mail, com outro endereço em `example.com` que não está na lista e com a organização sem
    responsável, falso.
  - Controller — "RS-56: a busca e o detalhe marcam a oportunidade de demonstração com
    DEMO_ATIVA desligada": no contexto de teste, sem a variável, com uma organização aprovada
    cujo responsável tem um e-mail da lista e outra de responsável comum, cada uma com uma
    oportunidade aberta, `GET /api/oportunidades` e `GET /api/oportunidades/{id}` trazem
    `demonstracao` verdadeiro para a primeira e falso para a segunda, e `GET /api/indicadores`
    traz `demonstracao` falso.
  - Controller — "RS-56: a oportunidade publicada depois pela conta de demonstração também sai
    marcada": na sessão da organização de demonstração, `POST /api/oportunidades` responde 201,
    com `demonstracao` verdadeiro no corpo, e a oportunidade nova aparece na busca e no detalhe
    com `demonstracao` verdadeiro.
  - Controller — "RS-12, RS-56: demonstracao no corpo de criar e de editar oportunidade é
    ignorado": a organização comum envia `demonstracao` verdadeiro em `POST /api/oportunidades`
    e em `PUT /api/oportunidades/{id}`, a resposta é 201 e 200, com `demonstracao` falso no
    corpo das duas, e a busca a traz com falso; a organização de demonstração envia falso, o
    201 traz verdadeiro, e a busca a traz com verdadeiro.
    `GET /api/oportunidades?demonstracao=false` não muda o valor de nenhum item.
  - Controller — "RS-22, RS-56: a marca de demonstração não traz nada do responsável": os corpos
    da busca e do detalhe de uma oportunidade de demonstração não contêm o e-mail, o nome nem o
    id do responsável, nem `example.com`, em nenhum nível.
  - Página da busca (`BuscaPage.test.jsx`, onde o cartão é testado) — "RNF-08 / CA-4, RS-56: com
    demonstracao verdadeiro, o cartão mostra "Exemplo fictício" logo depois do título, fora do
    link…" e "…o selo é texto comum, sem role="status"…": com verdadeiro, o texto "Exemplo fictício" aparece no cartão e não está
    dentro do link do título; com falso e com o campo ausente, não aparece.
  - Página (`OportunidadeDetalhePage.test.jsx`) — "RNF-08 / CA-4, RS-56: com demonstracao
    verdadeiro, o visitante vê a frase duas vezes, junto do local e junto de "Inscrever-se"…": com `demonstracao` verdadeiro, "Oportunidade fictícia, criada para
    demonstração." aparece duas vezes, uma junto do local e outra junto de "Inscrever-se", e
    "Inscrever-se" continua disponível; com falso, não aparece.
  - Página (`App.test.jsx`, bloco da linha de site de teste, RNF-08 / CA-5) e componente
    (`Footer.test.jsx`, "RNF-08 / CA-5, RS-56: com demonstracao, o rodapé mostra a linha de site
    de teste…"): na página inicial, na
    busca e em "Entrar", a linha aparece no rodapé; nos cadastros de cidadão e de organização,
    também junto do aviso de privacidade, e o texto do aviso continua o do RS-31, exato; com
    `demonstracao` falso, nenhuma linha. Em nenhum caso há a faixa "Site de demonstração: as
    oportunidades são fictícias.".
  - Revisão — a lista de e-mails é uma constante só, usada pela carga e pela marca; o cálculo
    não lê `DEMO_ATIVA`, parâmetro, cabeçalho nem corpo; a marca não é coluna nem campo de DTO
    de entrada; os textos da tela são os aprovados.

### Cidade: lista de municípios do IBGE

Entrou em 2026-12-06, com as decisões do usuário sobre
[`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md) (itens 1 a 22 e perguntas A a D). A cidade
da organização e a da oportunidade deixam de ser texto livre e passam a ser um município da
lista oficial, com o código gravado. A ordem dos passos do campo `cidade`, o dado antigo e a
cidade opcional no `ONLINE` estão no bloco "Cidade pela lista do IBGE" do [RS-16](#rs-16); a
trava com inscrição aceita e o aviso ao `ADMIN`, no [RS-48](#rs-48); onde a lista mora e por
quê, no [ADR-045](decisoes/ADR-045-lista-de-municipios-do-ibge.md). O RS-57 cuida da lista em
si, de quem pode dizer qual é a cidade e da marca do dado antigo. O que nenhuma destas regras
cobre está no RR-35.

#### RS-57

**A cidade só vem da lista de municípios do IBGE versionada no repositório; o servidor resolve
pela chave dentro da UF e grava código e nome da lista.**

- **Fonte única, baixada uma vez** (item 5). A lista vem da API de localidades do IBGE, baixada
  **uma vez**, na máquina de quem desenvolve, por `scripts/gerar-municipios.mjs` (Node, sem
  dependência: RS-28). Da mesma leitura o script gera as duas cópias: a migração Flyway que
  cria e preenche a tabela `municipio` (código de 7 dígitos, UF e nome oficial) e os 27
  arquivos `frontend/public/municipios/{UF}.json`. Nenhuma das duas é escrita à mão. O ADR-045
  guarda o endereço de origem, a data do download, o SHA-256 do arquivo baixado e o total de
  municípios.
- **Nunca em execução.** Backend, navegador, testes e CI não chamam o IBGE nem outro serviço
  para saber de cidade; só o script, quando alguém o roda. O cadastro não passa a depender de
  terceiro, e nenhum texto digitado sai do Tsugira (RS-33). No site publicado, a política de
  conteúdo do RS-54 (`connect-src 'self'`) já impediria a chamada pelo navegador.
- **O script trata a resposta do IBGE como dado de fora.** O endereço é fixo no script, com
  `https://`, sem parâmetro vindo de fora. Antes de escrever qualquer arquivo, ele confere cada
  linha: 27 UFs, código de 7 dígitos com o prefixo da UF e nome dentro da regra da cidade do
  RS-16 (letras, espaço, hífen e apóstrofo). Uma linha fora disso interrompe o script, sem
  gerar nada. Na migração, cada município é uma linha de valores de forma fixa, com o
  apóstrofo do nome dobrado (`d''Oeste`): nenhum outro texto da resposta entra no arquivo. O
  script não altera nomes; se um nome oficial não estiver na forma que o RS-16 grava, quem
  acusa é o teste de estrutura, e a decisão volta ao usuário.
- **Tabela por migração, sem `LOAD DATA`** (item 3). São `INSERT` comuns, com os privilégios
  que o `tsugira_app` já tem: nada de `LOAD DATA`, `local_infile` nem privilégio `FILE`, e
  `db/criar-banco.sql` não muda (RS-19). O arquivo da lista só cria a tabela e insere.
- **O checksum acusa edição posterior.** Onde a migração já foi aplicada (desenvolvimento e
  publicação), mudar o arquivo impede a aplicação de iniciar, pela validação do Flyway na
  subida, ligada por padrão; nenhum arquivo de propriedades do projeto a desliga. Mudar a
  lista é migração nova, com os arquivos do frontend gerados de novo no mesmo commit e o
  ADR-045 atualizado. No `tsugira_test` o schema é recriado antes da suíte: ali quem acusa é o
  teste de estrutura.
- **Estrutura conferida por teste.** Na tabela preenchida: 27 UFs, as da enumeração do
  projeto; o total registrado no ADR-045; todo código com 7 dígitos, começando pelo código do
  IBGE da UF da linha; **nenhuma chave de comparação repetida dentro da UF**, com a chave
  calculada pela função da aplicação (RS-16); e **todo nome da lista, enviado com a UF dele,
  resolve para o próprio código**, o que prova de uma vez que o nome oficial passa na regra do
  campo, que normalizar não o altera e que quem escolhe da lista não recebe o erro. Como a
  chave do município é obtida (coluna preenchida pela migração ou cálculo na aplicação) é da
  Fase 3; se for coluna gerada pelo script, este teste a compara, linha a linha, com a da
  função da aplicação: uma segunda função de chave não vale como fonte.
- **As duas cópias são iguais, por teste.** Cada `{UF}.json` é uma lista de objetos
  `{ "codigo", "nome" }` dos municípios daquela UF, ordenada pelo nome; o código vai no arquivo
  só para a conferência, e o pedido continua sem ele (IB-3). Um teste compara os 27 arquivos com a
  tabela: para cada UF, os mesmos códigos e nomes, caractere a caractere, sem sobra de um lado nem
  do outro, e nenhum arquivo além dos 27.
- **O pedido leva só `cidade` e `uf`; quem resolve é o servidor** (itens 2 e 4). No cadastro
  de organização (RF-03), na edição do perfil (RF-07; `PUT /api/organizacoes/minha`), ao
  publicar e ao editar oportunidade (RF-11, RF-13), o servidor calcula a chave de comparação da
  cidade normalizada e procura, **só entre os municípios da UF enviada**, o de mesma chave.
  Achou: grava o código e o nome **daquela linha da lista**. O texto digitado nunca é gravado.
  A ordem completa dos passos está no RS-16.
- **Código e marca no corpo são ignorados** (RS-12). `codigoIbge`, `codigo_ibge`, `municipio`
  ou `cidadeForaDaLista` enviados no corpo não são lidos: o código de Olinda com `cidade`
  "Recife" grava Recife. Nenhum DTO de entrada tem esses campos, e não há recusa de campo
  desconhecido.
- **Mesmo 400 para a cidade que não existe e para a de outra UF.** As duas respondem o mesmo
  corpo, no campo `cidade`, e nada é gravado (RS-16). O homônimo é decidido pela UF: "Bom
  Jesus", que existe em cinco UFs, grava o código da UF enviada.
- **Custo com teto** (item 20). O teto do valor bruto vem antes de normalizar (RS-16). A
  comparação é de igualdade entre chaves, com o valor como parâmetro (RS-18), no máximo uma
  leitura da lista por pedido, restrita a uma UF. Não há `LIKE`, `REGEXP`, distância entre
  textos nem "você quis dizer": comparação aproximada com milhares de nomes é o que o item 20
  recusa.
- **Marca `cidadeForaDaLista`** (item 11). Verdadeira quando o registro tem cidade preenchida
  e código nulo; falsa nos demais casos, inclusive o da oportunidade `ONLINE` sem cidade.
  Calculada no servidor a cada resposta, sem coluna própria e **nunca lida do pedido**. Sai em
  `OrganizacaoResponse` (para a dona, no perfil e nas respostas de cadastrar e de editar a
  organização; para o `ADMIN`, na lista de organizações e na consulta de análise, RS-48), em
  `MinhaOportunidadeResponse` ("Minhas oportunidades") e em `InscricoesOportunidadeResponse`
  (UC-19, só a dona: é por ela que a tela de edição sabe da marca ao abrir). **Não sai** nas
  respostas de criar e de editar oportunidade: o `OportunidadeResponse` é o formato do item da
  busca pública, e a marca não sai na busca nem no detalhe públicos (IB-4; RS-56). O código do IBGE não sai em
  resposta: nenhuma tela precisa dele (RS-22; IB-5). Nada é corrigido ao abrir: leitura não
  grava (RS-08). Só registro antigo fica marcado; depois desta etapa, nenhuma gravação nova
  deixa cidade sem código.
- **A migração dos dados antigos só preenche o que casa** (item 3). `organizacao` e
  `oportunidade` ganham `codigo_ibge`, anulável, com chave estrangeira para `municipio`, e
  `oportunidade.cidade` passa a anulável (pergunta D). Nas linhas que já existem, a
  reconciliação preenche o código, e troca a cidade pela grafia oficial, **só** quando a UF é a
  mesma e o nome gravado é igual ao de um município dela, pela igualdade do próprio banco (o
  agrupamento da coluna ignora maiúsculas e acentos, não espaço, hífen nem pontuação). O que
  não casa fica como está, com o código nulo: o que a organização digitou é preservado e fica
  sinalizado. A comparação do banco é mais estreita que a chave, e a sobra é resolvida pela
  aplicação na gravação seguinte (RS-16; IB-2): erra para o lado do aviso. A reconciliação
  **não toca** `editadoEm`, `editadaEm`, `versao` (das duas tabelas) nem linha ou coluna de
  `decisao_organizacao`: nenhuma organização aparece "Editada depois da aprovação", o `ADMIN`
  com a janela aberta não recebe "Os dados mudaram." por causa dela, e a cópia de cada decisão
  (RS-15) continua como foi gravada. Consequência para quem implementa (IB-9): a reconciliação
  fica num arquivo próprio, só com `UPDATE`, que pode ser rodado de novo sem efeito (só mexe em
  linha de código nulo), separado do que cria tabela e colunas, para o teste rodar o mesmo SQL
  sobre linhas preparadas. O PR traz a contagem de linhas casadas e sinalizadas de cada tabela.
- **Nenhum endpoint novo** (item 9). A lista do navegador é arquivo estático, servido pelo
  Netlify (e pelo Vite, em desenvolvimento), fora de `/api`: a lista de operações públicas do
  [RS-09](#rs-09) continua com 11 pares (15 no perfil `dev`), e a API, com as 37 operações do
  ADR-044. O arquivo é pedido por caminho relativo, na mesma origem (RS-24), ao escolher a UF,
  com a sigla tirada da lista fechada de 27, nunca de texto livre. O cookie de sessão tem
  `Path=/api` e não acompanha o pedido (RS-07). Só nomes de município estão ali: nada de
  organização nem de pessoa.
- **Arquivo que falha não vira lista vazia.** No Netlify, um caminho que não existe cai no
  retorno para o `index.html` (RS-54) e pode chegar com status 200. O frontend só aceita como
  lista uma resposta que seja uma lista não vazia de objetos `{ codigo, nome }` (IB-3); erro de rede, outro status ou conteúdo de
  outro formato é falha de carregamento, com o aviso e o "Tentar de novo" (item 9), e nunca
  "essa cidade não existe".
- **Combobox sem biblioteca, opções como texto** (item 8). O campo de cidade é componente do
  projeto, sem dependência nova (RS-28). As opções e o texto digitado aparecem como texto:
  nada de `dangerouslySetInnerHTML` nem `innerHTML` para destacar o trecho (RS-20). O filtro
  compara textos, sem `RegExp` montada com o que a pessoa digita e sem comparação aproximada.
  A escolha na tela é conforto: quem decide é a API (RS-17).

**Protege:** RF-03, RF-07, RF-08, RF-11, RF-12, RF-13.

**Verificação:**

  - Repository (MySQL real, depois do Flyway) — "RS-57: a tabela de municípios tem as 27 UFs, o
    total do ADR-045 e códigos de 7 dígitos com o prefixo da UF": as UFs distintas são as 27 da
    enumeração; a contagem é o total registrado no ADR-045, escrito no teste como número fixo;
    todo código tem 7 dígitos e começa pelo código do IBGE da UF da linha, tirado de uma tabela
    fixa do próprio teste, e não da lista (RO 11, AC 12, AM 13, RR 14, PA 15, AP 16, TO 17, MA
    21, PI 22, CE 23, RN 24, PB 25, PE 26, AL 27, SE 28, BA 29, MG 31, ES 32, RJ 33, SP 35, PR
    41, SC 42, RS 43, MS 50, MT 51, GO 52, DF 53; a conferir na página de UFs do IBGE ao
    escrever o teste); "Brasília" existe no DF, e "Recife", em PE.
  - Repository (MySQL real; a função de conferência é chamada direto, com o repositório real) —
    "RS-57: nenhuma chave de comparação se repete dentro da UF, e todo nome da lista resolve
    para o próprio código": para cada UF, as chaves, calculadas pela função da aplicação, são
    todas diferentes; para cada linha, a conferência da cidade com o nome e a UF dela devolve o
    código dela, e o nome é igual ao seu próprio valor normalizado (sem U+2019 e sem espaço em
    dobro).
  - Repository (MySQL real; lê os arquivos do frontend como texto, como a camada Configuração) —
    "RS-57: os 27 arquivos de municípios do frontend são iguais à tabela": existem exatamente
    os 27 arquivos `frontend/public/municipios/{UF}.json`; cada um é uma lista de objetos
    `{ codigo, nome }`; para cada UF, os códigos e nomes do arquivo e os da tabela são os mesmos,
    sem sobra de nenhum lado.
  - Configuração — "RS-57: a migração da lista só cria a tabela e insere linhas de forma fixa":
    lido como texto, o arquivo não tem `LOAD DATA`, `UPDATE`, `DELETE`, `DROP`, `ALTER` nem
    `GRANT`; depois do `CREATE TABLE`, toda linha de valores tem a forma fixa (código de 7
    dígitos, UF de duas letras maiúsculas e nome só com letras, espaço, hífen e apóstrofo
    dobrado), e nenhuma outra instrução existe no arquivo. "RS-57: a reconciliação só tem UPDATE
    em organizacao e oportunidade": o arquivo não cita as colunas de `editadoEm`, `editadaEm` e
    `versao` nem a tabela `decisao_organizacao`.
  - Repository (MySQL real) — "RS-57: a reconciliação preenche código e grafia só do que casa, e
    não toca editadoEm, editadaEm, versao nem o histórico de decisões": com linhas preparadas de
    código nulo (organização "recife" com PE, "São  Paulo" com dois espaços e SP, "Recife 2"
    com PE e "Salvador" com PE; oportunidade "RECIFE" com PE e "Bom Jesus" com PI), cada uma com
    data de edição e `versao` conhecidas, e uma decisão com a cópia "recife", o arquivo da
    reconciliação é rodado como está no repositório: "recife" e "RECIFE" viram "Recife" com o
    código; "Bom Jesus" ganha o código que começa por 22; "São  Paulo", "Recife 2" e "Salvador"
    com PE ficam com o texto igual e o código nulo; `editadoEm`, `editadaEm` e `versao` de todas
    as linhas são os de antes; a cópia da decisão continua "recife"; rodado de novo, nada muda.
  - Controller — "RS-57, RS-16: a cidade é resolvida pela chave dentro da UF e gravada com o
    nome e o código da lista", parametrizado pelas quatro operações (cadastro de organização,
    `PUT /api/organizacoes/minha`, `POST /api/oportunidades` e `PUT /api/oportunidades/{id}`):
    `recife`, `RECIFE` e `  Recife ` com PE são devolvidas como "Recife"; `Santa Barbara
    d’Oeste` (sem acento e com U+2019) com SP, como "Santa Bárbara d'Oeste"; a linha gravada,
    lida pelo repositório, tem o código do município, e `cidadeForaDaLista` é falso.
  - Controller — "RS-57, RS-16: cidade que não existe e cidade de outra UF respondem o mesmo 400
    no campo cidade", nas quatro operações: "Xyzópolis" com PE e "Salvador" com PE respondem
    400 em `application/problem+json`, com `campos.cidade`, e os dois corpos são iguais, sem o
    valor enviado e sem nome de outra UF; nada é gravado. "Bom Jesus" com PI grava um código que
    começa por 22, e com RS, um que começa por 43.
  - Controller — "RS-12, RS-57: código do município e cidadeForaDaLista no corpo são
    ignorados", nas quatro operações: com `cidade` "Recife", `uf` PE e, a mais, `codigoIbge` e
    `codigo_ibge` com o código de Olinda, `municipio` com "Olinda" e `cidadeForaDaLista`
    verdadeiro, a resposta é a de sucesso, a linha gravada tem o código de Recife, e a marca
    sai falsa.
  - Controller — "RS-57, RS-16: cidade de vários KB responde 400 no campo, sem repetir o valor":
    com `cidade` de 4 000 caracteres (BA-6), feita de nomes de cidade separados por espaço, a
    resposta é 400 com `campos.cidade`, o corpo tem menos de 1 000 caracteres e não contém
    nenhum dos nomes enviados; nada é gravado.
  - Service — "RS-57: cidade fora da regra do campo não chega à consulta de municípios": com
    "Recife 2" e com 81 letras, a recusa acontece sem nenhuma chamada ao repositório de
    municípios (dublê); com `recife` e PE, ele é chamado uma vez, com PE.
  - Service — "RS-57: cidadeForaDaLista é verdadeiro só com cidade preenchida e código nulo",
    parametrizado, para organização e para oportunidade: "Recife" com código, falso; "Recife 2"
    sem código, verdadeiro; oportunidade `ONLINE` sem cidade e sem código, falso.
  - Controller — "RS-57: a marca sai nas respostas da própria organização, calculada no
    servidor": com uma organização e uma oportunidade gravadas pelo repositório com "Recife 2",
    PE e o código nulo, a leitura do próprio perfil e "Minhas oportunidades" trazem
    `cidadeForaDaLista` verdadeiro; depois de a organização editar o perfil com "Recife" e PE, a
    marca do perfil sai falsa; em nenhuma dessas respostas há o código do IBGE. As respostas do
    `ADMIN` estão no teste do RS-48 que leva "RS-57" no nome.
  - Controller — a lista de operações públicas: o teste do RS-09 que confere os 11 pares, sem
    mudança; ele falha se uma operação de municípios for aberta.
  - Componente — "RS-57, RS-20: o campo de cidade trata como texto o que a pessoa digita": com a
    lista de PE carregada, digitar `.*`, `(a+)+$`, `[` e `\` não lança erro e não mostra
    nenhuma opção; digitar `rec` mostra "Recife". "RS-57, RS-20: as opções são texto": com um
    arquivo de teste que traz `<img src=x onerror=alert(1)>` como nome, a opção mostra esse
    texto, e nenhum elemento `img` é criado.
  - Componente — "RS-57: arquivo de municípios que falha não vira lista vazia": ao escolher PE,
    o pedido vai para `/municipios/PE.json`; com erro de rede, com status 404 e com 200
    trazendo HTML, o campo mostra a falha de carregamento com "Tentar de novo", e não a
    mensagem de cidade não encontrada.
  - Revisão — nenhuma dependência nova no `pom.xml` nem no `package.json`; `ibge.gov.br` só
    aparece em `scripts/gerar-municipios.mjs` e no ADR-045; o script usa endereço fixo com
    `https://`, só módulos do Node, e interrompe sem gerar arquivo quando uma linha foge da
    forma; a consulta de municípios é método derivado ou tem parâmetros nomeados, sem `LIKE`
    nem `REGEXP` (RS-18); nenhum DTO de entrada tem código ou marca; nenhuma propriedade desliga
    a validação do Flyway; no componente, nenhum `RegExp`, `dangerouslySetInnerHTML` nem
    `innerHTML`; o ADR-045 tem endereço, data, SHA-256 e total preenchidos, e o total é o
    número do teste de estrutura; o PR traz a contagem de linhas casadas e sinalizadas.
  - Roteiro — depois da publicação, a contagem de organizações e de oportunidades com código
    nulo no banco publicado, registrada em `08-entrega.md`.

## 4. Rastreabilidade

Em [`06-rastreabilidade.md`](06-rastreabilidade.md), escrito nas Fases 3 e 4, cada `RS-xx` tem
uma linha própria, ligada aos casos de uso, aos diagramas de sequência e aos endpoints. A coluna
de testes dessa linha é preenchida na Fase 5 com os testes que levam o identificador no nome.
Um RS sem teste nessa coluna está **não atendido**, salvo os que a tabela abaixo marca como
verificados só por CI ou revisão.

Cobertura dos temas mínimos de segurança definidos no início do planejamento:

| Tema | Requisitos |
|---|---|
| Autenticação | RS-01, RS-02, RS-03, RS-05, RS-06; na redefinição de senha: RS-36, RS-37, RS-39; senha no navegador e senhas vazadas: RS-46, RS-47; ADR-013, ADR-031 a ADR-033 |
| Sessão | RS-07, RS-08, RS-40, RS-43; ADR-009, ADR-030 |
| Autorização | RS-09, RS-10, RS-11, RS-12; conta `ADMIN` única: RS-55, ADR-042 |
| Verificação | RS-13, RS-14, RS-15, RS-35, RS-48; na denúncia: RS-44, RS-45; no registro das ações do `ADMIN` em categorias: RS-49; no registro da remoção de oportunidade: RS-50; no registro da desativação de usuário: RS-51; no CNPJ e no selo de conferência: RS-52; na marca de oportunidade fictícia da demonstração: RS-56; ADR-036, ADR-039 |
| Validação | RS-16, RS-17; na lista de municípios e na conferência da cidade: RS-57; ADR-045 |
| Injeção | RS-18 |
| Banco | RS-19 |
| XSS | RS-20, RS-21; ADR-034 |
| Exposição de dados | RS-22, RS-23, RS-41 |
| CORS e cabeçalhos | RS-24, RS-25; no HTML entregue pelo Netlify: RS-54; ADR-043 |
| Abuso | RS-04, RS-26, RS-38; ADR-010, ADR-040 |
| Segredos | RS-27, RS-29, RS-42; na imagem da API: RS-53; ADR-029, ADR-043 |
| Dependências | RS-28 |
| LGPD | RS-30, RS-31, RS-32, RS-33 |
| Regra do edital | RS-34 |

Onde cada requisito é comprovado:

| Requisito | Camadas de verificação |
|---|---|
| RS-01 | Service, Controller |
| RS-02 | Unidade, Controller, Página |
| RS-03 | Controller, Service, Revisão; na Fase 6, também Página |
| RS-04 | Service, Controller, Página |
| RS-05 | Service, Controller |
| RS-06 | Controller |
| RS-07 | Controller, Cliente HTTP, Página/Componente, Lint |
| RS-08 | Controller, Cliente HTTP, Revisão |
| RS-09 | Controller, Configuração, Roteiro, Revisão (o Repository saiu com as sugestões de cidade, na busca ampliada) |
| RS-10 | Controller, Revisão; na Fase 6, também Página |
| RS-11 | Service, Controller, Repository, Revisão |
| RS-12 | Controller |
| RS-13 | Service, Controller |
| RS-14 | Repository, Controller |
| RS-15 | Service, Repository, Controller, Componente, Revisão; na Fase 6, também Página |
| RS-16 | Controller, Repository; na fatia 3, também Unidade, Service e Revisão |
| RS-17 | Componente; na Fase 6, também Página |
| RS-18 | Repository, Revisão |
| RS-19 | Repository, Revisão |
| RS-20 | Lint, Componente, Revisão |
| RS-21 | Controller, Componente |
| RS-22 | Controller, Revisão; na fatia 5, também Service |
| RS-23 | Controller, Service; na Fase 7, também Revisão |
| RS-24 | Controller, Cliente HTTP, Revisão |
| RS-25 | Controller, Revisão |
| RS-26 | Controller; na Fase 7, também Revisão |
| RS-27 | CI, Inicialização, Revisão |
| RS-28 | CI, Revisão (sem teste de código) |
| RS-29 | Inicialização, CI, Revisão; na Fase 7, também Roteiro |
| RS-30 | Componente, Revisão |
| RS-31 | Controller, Service, Componente |
| RS-32 | Service, Repository, Controller; na Fase 6, também Página e Revisão |
| RS-33 | Controller, Lint, Revisão; na busca ampliada, também Unidade |
| RS-34 | Service, Controller; na Fase 6, também Componente; na Fase 7, também Revisão |
| RS-35 | Service, Controller, Componente |
| RS-36 | Controller, Service, Inicialização, Página |
| RS-37 | Service, Repository, Controller, Revisão |
| RS-38 | Service, Controller, Página, Revisão |
| RS-39 | Controller, Service |
| RS-40 | Controller, Service, Página |
| RS-41 | Service, Controller, Página, Revisão |
| RS-42 | Inicialização, Service, Controller, CI, Revisão |
| RS-43 | Página, Componente, Revisão |
| RS-44 | Service, Controller, Repository |
| RS-45 | Service, Repository, Controller |
| RS-46 | Componente, Página, Revisão |
| RS-47 | Service, Controller, Página, Revisão |
| RS-48 | Service, Repository, Controller, Componente, Revisão |
| RS-49 | Service, Repository, Controller, Componente, Revisão |
| RS-50 | Service, Repository, Controller, Página, Componente, Revisão |
| RS-51 | Service, Repository, Controller, Componente, Revisão |
| RS-52 | Unidade, Service, Controller, Componente, Revisão |
| RS-53 | CI, Configuração, Revisão |
| RS-54 | Configuração, Roteiro |
| RS-55 | Inicialização, Repository, Revisão; na Fase 7, também Roteiro |
| RS-56 | Service, Controller, Componente, Página, Revisão |
| RS-57 | Repository, Configuração, Service, Controller, Componente, Revisão, Roteiro |

Na Fase 6 (2026-12-06) ganham testes novos, todos no frontend: RS-15 (Página, camada nova para
ele: a rejeição anterior na `PENDENTE`, na linha e na janela, e a `REJEITADA` só com o status),
RS-17 (Página, camada nova para ele: sem resumo em Entrar e em "Esqueci minha senha", resumo só
com a contagem e o nome dos campos, e a recusa do servidor à vista; os testes levam também
RS-03, RS-36, RS-46 e RS-23 no nome), RS-34 (Componente, camada nova para ele: a colagem de
data), RS-41 (Página: a nova senha sem campo de usuário nem e-mail), RS-32 e RS-10 (Página e
Revisão: a "Ajuda" e as dicas de "Meus dados"). Nenhum RS é novo. No backend só muda o arquivo
do dicionário de sinônimos: o teste de unidade do RS-33 continua valendo para as entradas
novas, e o teste dos 11 pares do RS-09 continua provando que nenhuma operação foi aberta. O
RR-37 não tem teste: é risco aceito, conferido no Roteiro da Fase 7.

Na Fase 7 (2026-12-06) ganham testes novos, quase todos no backend: RS-16 (Service e
Controller: o piso do início na edição e a data em vetor; Revisão), RS-23 (Controller: o valor
ilegível no campo, o JSON malformado e o teste parametrizado "nunca 500"; Revisão, camada nova
para ele: a lista de operações do teste), RS-26 (Controller: a página acima do teto; Revisão,
camada nova para ele), RS-33 (Controller e Unidade, com o log capturado: a linha do 500), RS-34
(Service, Controller e Componente: datas extremas e 29/02; Revisão, camada nova para ele),
RS-29 e RS-55 (Roteiro: senhas fora do repositório e da conversa com o assistente, e a troca
da senha do `ADMIN` depois da avaliação) e RS-54 (Roteiro: HSTS e 301, já conferidos). Nenhum RS
é novo, e o teste dos 11 pares do RS-09 continua provando que nenhuma operação foi aberta.

No acesso com sessão ativa e na Ajuda por perfil (2026-12-06) ganham testes novos, todos no
frontend: RS-43 (Componente, camada nova para ele: a função `destinoSeguro` com as telas de
acesso, e o desvio com destino externo, destino no endereço, troca da entrada do histórico e
estado sem destino; Página: `state.sessaoExpirada` e a volta ao detalhe com o desvio montado;
Revisão) e RS-41 (Página: o endereço limpo com a sessão ativa ou carregando, o aviso sem nome
nem e-mail, o "Sair" que mantém o token em memória e a saída que falha; Revisão). O RS-10 ganha
só um item de Revisão, para os textos da "Ajuda". Nenhum RS é novo, o backend não muda, e o
teste dos 11 pares do RS-09 continua provando que nenhuma operação foi aberta. O RR-36 não tem
teste: é risco aceito, sem código.

Na cidade pela lista do IBGE (2026-12-06) ganham testes novos: RS-16 (Controller, Service e
Revisão: a cidade da organização na regra, a cidade opcional no `ONLINE`, o dado antigo sem
mudança e a correção dele), RS-48 (Service, Controller, Componente e Revisão: a trava pelo
código, a oportunidade antiga com inscrição aceita e o aviso ao `ADMIN`) e RS-12 (Controller:
código e marca no corpo, no teste do RS-57). O RS-57 é novo. O teste dos 11 pares do RS-09 não
muda, e é ele que prova que nenhuma operação foi aberta. Os casos de cidade dos testes da fatia
4 passam a usar cidade real da UF enviada.

Na busca ampliada (2026-12-05) ganham testes novos ou reescritos: RS-09 (Controller: a operação
de sugestões retirada; saem os cinco testes dela), RS-12 (Controller: `demonstracao` no corpo),
RS-14 (Controller: disponível e aberta para cada jeito de casar), RS-16 (Controller, Service e
Revisão: mensagens, texto de vários KB, cinco palavras, descartes, entrada órfã do dicionário e
`cidade` ignorada), RS-18 (Repository e Revisão: todos os testes do `texto` reescritos), RS-22
(Controller: a marca sem nada do responsável) e RS-33 (Controller, Unidade e Revisão: log,
resposta e dicionário). O RS-56 é novo. O RS-31 não ganha teste: o texto do aviso não muda, e a
linha de site de teste é conferida no RS-56.

Na publicação de teste (2026-12-05) ganham testes novos: RS-04 (Service: a linha do bloqueio),
RS-19 (Roteiro e Revisão: o banco da publicação), RS-24 (Controller, Inicialização,
Configuração e Roteiro: cabeçalhos encaminhados), RS-26 (Controller: a lista de usuários com
filtro e busca), RS-29 (Inicialização: as duas travas novas), RS-31 (Componente: a frase nova),
RS-33 (Controller: a corrida de cadastro e o termo da busca; Roteiro), RS-41 (Inicialização: o
formato da origem; Roteiro), RS-42 (Inicialização: o prazo do SMTP) e, pela lista de usuários,
RS-10, RS-16, RS-17, RS-18 e RS-22 (Controller, Repository e Página, na
[seção dos usuários](#usuários-registro-da-desativação-e-da-reativação)). RS-53, RS-54 e RS-55
são novos. As camadas Configuração e Roteiro entraram nesta etapa ("Como ler").

Na fatia 4 (2026-12-03) ganharam testes novos, nas camadas que já tinham: RS-12 (Controller),
RS-16 (Unidade, Service, Controller, Revisão), RS-17 e RS-21 (Componente), RS-20 (Componente),
RS-22 (Controller), RS-23 (Service, Controller), RS-30 (Componente, Revisão), RS-32
(Repository), RS-35 (Service) e RS-48 (Repository, Service, Controller). Os testes do RS-48 para
a trava com inscrição aceita são da fatia 5.

Na fatia 5 (2026-12-04) ganham testes novos: RS-16 (Service, Controller, Revisão), RS-22
(Service, camada nova para ele, e Controller), RS-30 (Componente) e RS-48 (Service, Controller e
Componente, contando os da trava). O RS-31 não ganha teste: a CN-7 é coberta pelo teste do texto
exato do aviso, que já existe.

Na fatia 6 (2026-12-04) ganham testes novos: RS-15 (Service e Controller: decisão por status e
rejeição da `APROVADA`), RS-29 (Inicialização: IN-5 e demonstração já carregada), RS-32 (Service
e Controller: senha atual fora do conjunto), RS-33 (o teste de log ganha a desativação e o CNPJ),
RS-36 (Página: e-mail digitado repetido), RS-37 (renomeados), RS-38 (Controller e Service: sem
limite por IP e link que não vale fora do BCrypt), RS-42 (Service e Controller: captura no
`@Async`, linhas do descarte e do 429), RS-50 (Service e Controller: exclusão da conta de
organização), RS-51 (todos, novo) e RS-52 (todos, novo, só se o CNPJ entrar).

## 5. Avaliações pedidas pela Fase 1

### 5.1 Risco de P-7: editar o perfil de organização já aprovada

**O que foi decidido.** Uma organização `APROVADA` edita o próprio perfil sem nova análise; o
`ADMIN` pode rejeitá-la a qualquer momento (P-7, RF-07 / CA-2).

**A ameaça.** É o ator "organização falsa": cadastra-se com um perfil plausível, é aprovada e só
então troca o nome para o de uma entidade conhecida ou de um programa público. A partir daí,
todo cartão e todo detalhe de oportunidade mostra esse nome como o de uma organização verificada.

**O que já protege.** Rejeitar tira do ar na hora todas as oportunidades (RF-08 / CA-5, RS-14) e
corta o acesso aos inscritos (RS-13); desativar o usuário vale na requisição seguinte (RS-06); o
`ADMIN` remove uma oportunidade isolada (RF-18); nenhum texto vira HTML (RS-20) e todo link é
`https` (RS-21).

**O que não protege.** Nada avisa o `ADMIN` da troca, e a moderação é posterior (P-2). Entre a
edição e a reação dele, o selo de verificada cobre um nome que ninguém verificou. Descrição,
cidade e UF pesam menos: uma organização aprovada já pode escrever o que quiser na descrição de
cada oportunidade (RR-4). O link do perfil não aparece em página pública (RF-16). O que a edição
livre acrescenta de risco é a **identidade**, e a identidade é o nome.

**Avaliação.** Probabilidade média, impacto alto: não era um risco para aceitar sem controle.

**Decisão do usuário (PA-2, 2026-12-01).** Depois de aprovada, o `nome` da organização não muda
([RS-35](#rs-35)); os demais campos continuam editáveis sem nova análise, como P-7 decidiu.
Enquanto a organização está `PENDENTE` ou `REJEITADA`, o nome continua editável, porque ainda vai
passar pela análise. Custa pouco: uma regra (outro nome responde 400 com mensagem clara), um critério
de aceitação em RF-07 e um campo bloqueado na tela, com a explicação. O preço é que uma organização que mude de nome de verdade precisa de um novo
cadastro.

**O que sobra.** A identidade que o público vê passa a ser sempre a que o `ADMIN` analisou. Resta
o conteúdo que uma organização já aprovada publica, que continua sendo moderado depois (RR-4).

**Revisto em 2026-12-03 (cenários antecipados da fatia 2, item 2).** "Nada avisa o `ADMIN` da
troca" deixou de valer por inteiro. A edição do perfil fica datada, e a lista do `ADMIN` mostra
"Editada depois da aprovação em dd/mm/aaaa" ([RS-48](#rs-48)); cada decisão guarda a cópia de
nome, descrição, cidade, UF e link daquele momento, que diz o que ele tinha analisado
([RS-15](#rs-15)); e a aprovação só vale para a versão dos dados que ele viu, o que fecha a troca
feita com a análise aberta. A edição continua sem nova análise (P-7), e o aviso depende de o
`ADMIN` olhar a lista: o que fica é o RR-4.

### 5.2 Confirmação por senha na exclusão da conta (RF-27)

**O que foi decidido.** A exclusão pede a senha atual e uma confirmação na tela; senha errada
responde 400 com "Senha atual incorreta." (RF-27 / CA-4).

**Avaliação.** A exigência é adequada e fica (RS-32). Ela é a única barreira entre uma sessão
aberta e a perda definitiva da conta, nos três cenários que importam: aparelho compartilhado com a
sessão esquecida, script injetado na página e requisição forjada por outro site. Três cuidados que
o requisito não diz viram regra aqui:

1. **Limite de tentativas.** Sem ele, quem tem a sessão testaria senhas à vontade pelo pedido de
   exclusão ou pelo de troca de senha, fugindo do limite do login. As falhas contam no mesmo
   contador (RS-04).
2. **Senha no corpo, nunca na URL.** URL fica em histórico e em log (RS-33). A Fase 4 define a
   rota de modo que a senha vá no corpo.
3. **A sessão termina junto.** A resposta apaga o cookie, e o token antigo deixa de valer porque o
   usuário não existe mais (RS-06, RS-07).

O mesmo vale para a troca de senha (RF-05). O 400 com "Senha atual incorreta." pode ficar: quem o
recebe já está dentro da conta, e a mensagem não revela nada de novo.

### 5.3 Avaliação de P-18: o ADMIN usa "Esqueci minha senha"

Avaliação pedida pelo planejamento das lacunas (2026-12-02).

**O que foi adotado.** A P-18 de `02-requisitos.md`: a conta `ADMIN` recebe o link de redefinição
como qualquer conta ativa (RS-36). Confirmada pelo usuário em 2026-12-02 (PL-3).

**A ameaça.** A conta `ADMIN` (ativo A4) aprova organizações e desativa usuários. Com a
redefinição, quem lê a caixa de `ADMIN_EMAIL` cria uma senha nova e fica com a conta: a caixa de
e-mail passa a valer tanto quanto a senha.

**O que já protege.** O link vale 30 minutos e uma única vez (RS-37); o pedido não muda a senha
(RS-36); a redefinição derruba as sessões abertas, e o `ADMIN` verdadeiro percebe na requisição
seguinte que saiu (RS-40); no perfil `dev`, o link só aparece no console, que já é de quem opera
o servidor (RS-42).

**O que não protege.** Nada avisa o `ADMIN` além do próprio e-mail. E há um caso concreto: se
`ADMIN_EMAIL` for um endereço fictício em um domínio que existe, com SMTP configurado o link vai
para quem administra esse domínio. `exemplo.com` é um domínio comum, que alguém pode registrar; os
reservados para exemplo são `example.com`, `example.org` e os terminados em `.invalid`. O mesmo
vale para as contas de demonstração.

**Avaliação.** Probabilidade baixa na entrega, que roda em `localhost` com o link no console;
impacto alto em um ambiente público. A alternativa mais fechada é deixar o `ADMIN` fora da
redefinição. O custo dela: esquecida a senha, não há caminho dentro do sistema, porque o RS-29 não
altera uma conta que já existe, e a senha teria de ser reposta direto no banco, o que é pior do
que um fluxo testado.

**Decisão do usuário (PL-3, 2026-12-02).** A P-18 fica, com duas condições, que viraram requisito
de implantação no [RS-29](#rs-29) e entram nas
[condições de implantação](#condições-para-uma-implantação-pública): com SMTP configurado,
`ADMIN_EMAIL` é uma caixa real, controlada pela equipe e com segundo fator no provedor; e os dados
de demonstração ficam desligados. O risco que sobra é o RR-16.

## 6. Riscos residuais aceitos

Riscos conhecidos que esta entrega não elimina. Cada um está aqui para ser uma escolha, não um
esquecimento.

| # | Risco que fica | Por que é aceito | Quando rever |
|---|---|---|---|
| RR-1 | O e-mail não é confirmado: dá para criar conta com o e-mail de outra pessoa. Quem digita o próprio e-mail errado no cadastro não recupera a senha, e o dono do endereço digitado pode assumir a conta pela redefinição | Revisto em 2026-12-02: o envio de e-mail entrou só para a redefinição de senha (RF-29), e confirmar o e-mail no cadastro continua fora da entrega. A conta não dá acesso a nada da dona do e-mail, e a redefinição passa a devolver a conta a ela: a senha de quem a criou deixa de valer e a sessão dele cai (RS-40). Contra o e-mail digitado errado, a partir da fatia 6 a tela de sucesso do cadastro mostra o e-mail e pede para conferir (acréscimo do usuário à PL-8; o critério fica em RF-01) | Se a confirmação do e-mail no cadastro entrar (o envio já existe: ADR-029) |
| RR-2 | O cadastro responde 409 para e-mail já usado (RF-01 / CA-2) e assim revela quem tem conta | Revisto em 2026-12-02: trocar o 409 por uma resposta única exigiria confirmar o e-mail no cadastro, que continua fora (RR-1). O login não revela (RS-03) e o pedido de redefinição também não (RS-36): a resposta única deles não esconde, sozinha, quem tem conta, mas não abre outro caminho | Junto com RR-1 |
| RR-3 | Não há limite de taxa geral nem CAPTCHA: cadastros, publicações e inscrições podem ser feitos em massa. **Revisto em parte em 2026-12-03 (cenários da fatia 4, item 21):** a mesma organização não publica duas oportunidades disponíveis com título de mesma chave (409, RS-16), o que barra a cópia exata e o reenvio; trocar uma letra do título escapa, e não há teto de oportunidades por organização, que ficou para depois por decisão do usuário (o número é regra de negócio). **Revisto em 2026-12-05 (busca ampliada, item 18):** a busca pública, anônima, passa a comparar até 5 palavras com 5 colunas por `LIKE` pelo começo de palavra, sem índice que sirva a isso, mais o público por código: cada busca custa mais do que a de um trecho em duas colunas, e uma rajada delas pesa num servidor de 0,2 vCPU (RR-30 f) | **Sobre a busca (2026-12-05):** o custo de cada chamada tem teto, com teste: 80 caracteres conferidos antes de qualquer separação, no máximo 5 palavras na consulta, público por código com `in`, nenhuma expressão regular com valor de fora (RS-16, RS-18), e página de até 50 (RS-26); o catálogo da publicação de teste é pequeno. O limite existe onde o dano é maior (RS-04, e RS-38 nos pedidos de redefinição de senha); organizações passam por análise; o `ADMIN` desativa contas e, desde a fatia 4, remove oportunidade com registro (RS-50); CAPTCHA traria serviço externo e barreira de acessibilidade | Antes de uma implantação pública; o teto por organização, quando o usuário definir o número. Para a busca, antes de uso real: limite de taxa na borda ou índice FULLTEXT no lugar do `LIKE`, com ADR (a troca muda a consulta do RS-18, que é revisto antes) |
| RR-4 | Uma organização já aprovada pode publicar um golpe, ou um link `https` para site falso, que fica no ar até o `ADMIN` agir. **Revisto em 2026-12-03 (cenários da fatia 2):** ela também troca a descrição e o link do próprio perfil sem nova análise. A edição fica datada e aparece para o `ADMIN` (RS-48), e a cópia guardada na aprovação mostra o que foi analisado (RS-15); mas o aviso não tira nada do ar, depende de o `ADMIN` olhar a lista, e o conteúdo da página para onde um link leva pode mudar sem o link mudar. **Revisto em 2026-12-03 (cenários da fatia 4, itens 7, 9 e 10):** a edição da oportunidade fica datada e a data aparece no detalhe (RS-48), a remoção fica registrada, com o motivo do `ADMIN` (RS-50), e o aviso do detalhe ganha, nas oportunidades presenciais e híbridas, a frase sobre conferir o endereço (RF-16 / CA-6); o que continua sem controle está no RR-25. **Anotado em 2026-12-04 (cenários da fatia 5, item 26):** a organização aprovada vê o nome e o e-mail de toda pessoa inscrita, também das `PENDENTE` e das `RECUSADA` (RF-23 / CA-1): publicar uma oportunidade atraente e não aceitar ninguém colhe e-mails, e nada limita isso **Revisto em 2026-12-08 (cenários da descrição no cartão, item 2, decisão do usuário):** o cartão da busca pública e o de "Minhas oportunidades" passam a mostrar o resumo da descrição (até 140 caracteres, `Oportunidade.resumoDaDescricao()`), onde não há o aviso contra golpe do detalhe; um telefone, um PIX ou uma "taxa" escritos no começo da descrição aparecem já na lista. O aceite continua valendo: o trecho é curto, sai escapado (RS-20) e limpo de caracteres de controle e de direção (RS-16), e o detalhe, aonde o título leva, mantém o aviso (RF-16) | A moderação posterior foi decisão da Fase 1 (P-2); rejeitar, remover e desativar valem na hora (RS-06, RS-13, RS-14); desativar a conta do responsável impede o login, mas não tira as oportunidades do ar: para isso o `ADMIN` rejeita a organização, também a já aprovada (RS-15), e a janela de desativar avisa (decisão do usuário em 2026-12-04, item 3 dos cenários da fatia 6; RS-51); o nome verificado não muda (RS-35); os avisos de RF-16 e RF-19 alertam a pessoa contra pedido de pagamento, senha ou documento (PA-4). Se o RF-31 (desejável) for construído, a denúncia (F12, RS-44) avisa o `ADMIN` mais cedo, e a organização não a tira da fila removendo a oportunidade nem excluindo a conta (RS-45), mas não muda o risco: a oportunidade fica no ar até a decisão. Sobre os e-mails (decisão do usuário em 2026-12-04, item 26): mostrar todos é o que o RF-23 pede, para a organização responder a cada pessoa; o formulário avisa, antes do envio, que ela verá nome, e-mail e mensagem (RF-19 / CA-9); cancelar tira a pessoa da lista (ADR-005), e rejeitar a organização corta a leitura na hora (RS-13) | Se houver moderação prévia |
| RR-5 | **Revisto em 2026-12-02.** Dizia: "O token não é revogado antes de vencer: trocar a senha não derruba uma sessão já aberta". Trocar e redefinir a senha passaram a encerrar as outras sessões (RS-40, ADR-030). O que fica: (a) o token não é revogado um a um: "Sair" apaga o cookie do navegador, mas um token que já tenha sido copiado vale até vencer; (b) um token emitido no mesmo segundo da troca ou da redefinição, antes dela, não é derrubado, porque o `iat` é contado em segundos inteiros | (a) Dura 30 minutos e fica em cookie `HttpOnly`, que um script não copia; quem desconfia troca a senha, e as outras sessões caem; desativar e excluir valem na hora (RS-06). (b) Exigiria um login com a senha antiga naquele exato segundo; arredondar o corte para cima recusaria o login seguinte e a sessão nova da troca | Se a duração do token aumentar |
| RR-6 | Um XSS, se existir, ainda age dentro da sessão aberta: o cookie `HttpOnly` só impede copiar o token. Não há política de conteúdo (CSP) no HTML do frontend | A defesa principal é não gerar HTML a partir de dados (RS-20, RS-21); a CSP depende de onde o frontend será servido | Na implantação |
| RR-7 | O contador de tentativas fica em memória: zera ao reiniciar e não serve para mais de uma instância. Por causa do teto de 10 000 e-mails, quem enviar 10 000 falhas com e-mails diferentes expulsa a contagem ainda não bloqueada de uma vítima e ganha novas tentativas; um bloqueio ativo só sai se as 10 000 entradas estiverem bloqueadas. O contador de pedidos de redefinição de senha (RS-38) também fica em memória, com o mesmo teto (eram três no planejamento; os dois por IP saíram em 2026-12-04, ADR-040) | O sistema roda em uma instância, e reiniciar não está ao alcance do atacante; a enxurrada custa 10 000 requisições para cada cinco tentativas e é fácil de notar; sem o teto, a memória cresceria sem limite (ADR-010) | Ao passar de uma instância, ou quando houver limite de taxa na borda |
| RR-8 | **Revisto em 2026-12-02.** Dizia: "A política de senha não consulta lista de senhas comuns: `senha123` passa". Com maiúscula, minúscula, número e símbolo obrigatórios, `senha123` não passa, mas `Senha123!` passa. Senha vazada gera aviso, não bloqueio (RS-47; no cadastro de cidadão desde o PR de senhas, nas demais telas que definem senha nas fatias 2 e 6): quem insiste, ou se cadastra com o serviço fora do ar, grava uma senha vazada | Decisão do usuário ([ADR-033](decisoes/ADR-033-aviso-de-senha-vazada.md)): bloquear travaria quem tem pouca familiaridade digital; o medidor de força mostra a senha fraca enquanto a pessoa digita (ADR-032); o limite de tentativas cobre a adivinhação pelo login (RS-04) | Antes de uma implantação pública |
| RR-9 | **Reaberto em 2026-12-02.** Dizia: "Não há recuperação de senha, e uma conta desativada não consegue se excluir sozinha". A primeira parte deixou de valer: a recuperação por e-mail entra na fatia 6 (RF-29, F11, RS-36 a RS-42). O que fica: (a) uma conta desativada continua sem conseguir se excluir sozinha, e também não redefine a senha (RS-36, RS-39); (b) quem perdeu o acesso à caixa de e-mail do cadastro, ou digitou o e-mail errado ao se cadastrar (RR-1), não recupera a conta | (a) A redefinição não pode desfazer a desativação; o pedido de exclusão de conta desativada continua atendido fora do sistema. (b) O e-mail não muda depois do cadastro (RF-05), e outro caminho (pergunta secreta, redefinição pelo `ADMIN`, troca de e-mail sem confirmação) abriria uma via de tomada de conta. Os riscos que a recuperação traz estão em RR-16 e RR-17 | Junto com RR-1 |
| RR-10 | A trilha de auditoria cobre as decisões de aprovar e rejeitar organização, que ficam em histórico (RS-15); desde a fatia 3, criar, renomear e remover categoria (RS-49); e, desde a fatia 4, remover oportunidade (RS-50); e, desde a fatia 6, desativar e reativar usuário (RS-51). **Revisto em 2026-12-04 (cenários da fatia 6, itens 2 e 7):** dizia "desativar e reativar usuário não têm registro de autor". A desativação saiu deste risco por decisão do usuário: fica registrada, com a conta alvo, o autor, a data e o motivo, obrigatório ao desativar (RS-51); e a exclusão da conta de organização deixou de remover oportunidades sem registro (RS-50). O que fica da desativação: o registro é "só inserção" pela aplicação, não pelo banco, e o motivo é uma declaração do `ADMIN` (como no RR-22 a e b); nenhuma tela nem operação lê o histórico; o motivo é texto livre sobre uma pessoa e continua guardado depois que ela exclui a conta, ligado a um número de id que já não leva a ninguém; reativar não pede motivo; e duas desativações que chegam ao mesmo tempo podem deixar dois registros iguais, porque a conta não tem versão (como a categoria, RR-24 d). **Revisto em 2026-12-03 (cenários da fatia 2):** da edição do perfil da organização fica a data da última (`editadoEm`, RS-48) e, pela cópia de cada decisão (RS-15), como os dados estavam quando o `ADMIN` decidiu; as edições feitas entre uma decisão e outra não ficam guardadas uma a uma, nem o que mudou em cada. **Revisto em 2026-12-03 (cenários da fatia 3):** dizia "desativar, reativar, remover oportunidade e mexer em categoria não têm registro de autor". As categorias saíram deste risco por decisão do usuário (item 1 de [`cenarios/fatia-3.md`](cenarios/fatia-3.md)). Motivo: renomear uma categoria muda o rótulo de todas as oportunidades vinculadas, de todas as organizações, e o critério dele é que toda ação do `ADMIN` que afeta terceiros fique registrada, com quem, quando e o motivo, num histórico só de inserção (item 6 da skill `criterios-do-andre`). O que fica das categorias está no RR-24. **Revisto em 2026-12-03 (cenários da fatia 4, item 1):** dizia "desativar, reativar e remover oportunidade não têm registro de autor". A remoção de oportunidade saiu deste risco por decisão do usuário: fica registrada, pela dona e pelo `ADMIN`, com motivo obrigatório para ele, e a organização dona lê a data e o motivo (RS-50). Com isso foi revista a opção (a) de 2026-12-02, de a oportunidade não guardar data de remoção: a data fica no registro. Da oportunidade, o que continua sem registro: publicar e editar guardam só as datas (`criadaEm` e `editadaEm`, RS-48), sem cópia do conteúdo a cada edição, que ficou para depois (RR-25). **Reafirmado em 2026-12-04 (cenários da fatia 5, item 23):** aceitar e recusar inscrição sobrescrevem o status, sem data nem registro: a troca de `ACEITA` para `RECUSADA`, que o RF-24 permite, não deixa rastro, e a pessoa não tem como mostrar que tinha sido aceita. A coluna `status_alterado_em` (migração V4) foi proposta e não entra, por decisão do usuário (prazo de 07/12) | Há uma única conta `ADMIN`, e cada registro pertence a uma conta autenticada; a edição do perfil é sempre da própria organização (RS-11), e o que importa para o golpe, a diferença entre o que foi aprovado e o que está no ar, aparece comparando a cópia com os dados atuais. Desativar e reativar usuário ganharam registro na fatia 6 (RS-51): o registro em dobro não muda a situação nem esconde nada, e a tela bloqueia o pedido em andamento (RNF-09 / CA-2); o motivo não sai em resposta nenhuma (RS-22) nem vai para o log (RS-33). O status da inscrição só é alterado pela organização dona, com a sessão dela (RS-10, RS-11), e a pessoa vê o status atual em "Minhas inscrições"; a inscrição guarda a data em que foi feita | Se houver mais de um `ADMIN`, ou se a análise passar a exigir o histórico completo das edições. Depois da entrega: a data da última alteração de status da inscrição (item 23 dos cenários da fatia 5). A desativação de usuário (RF-25), que estava nesta condição, foi atendida na fatia 6 (RS-51); a tela de leitura do histórico dela fica para depois, junto com as do RR-24 (c) e do RR-25 (a). A remoção de oportunidade pelo `ADMIN` (RF-18), que estava nesta condição, foi atendida na fatia 4 (RS-50) |
| RR-11 | O usuário `tsugira_app` também cria e altera tabelas, porque o Flyway roda com ele; o banco não é cifrado em disco | Um usuário só simplifica a instalação local (ADR-002); ele não alcança outros bancos nem administra o servidor (RS-19) | Na implantação |
| RR-12 | 403 e 404 diferentes, com ids em sequência, revelam que um registro existe. **Revisto em 2026-12-05.** Dizia também "o contrato OpenAPI é público": deixou de valer na publicação, porque o contrato e a interface do Swagger só existem no perfil `dev` (RS-09, ADR-023). O que fica: as rotas, os parâmetros e os erros continuam descritos em `05-arquitetura.md` e no código do repositório, e quem sobe o perfil `dev` na própria máquina lê o contrato | Os códigos são os de RF-06 e nenhum conteúdo é revelado; o contrato não tem dados, e nenhuma proteção depende de esconder as rotas: cada uma confere sessão, perfil e dono (RS-09 a RS-11) | — |
| RR-13 | O tempo de resposta do login pode revelar que um e-mail é de conta desativada: o provedor padrão recusa a conta desativada antes de conferir a senha, e a resposta sai mais rápida | Só expõe contas que o `ADMIN` desativou; mensagem e status são iguais (RS-03); igualar o tempo exigiria trocar a conferência padrão por código próprio | Se o login deixar de usar o provedor padrão |
| RR-14 | O limite de vagas é conferido por contagem, sem trava de concorrência: duas aceitações enviadas ao mesmo tempo pela mesma organização podem passar do limite de `vagas` (RF-24). **Anotado em 2026-12-04 (cenários da fatia 5, item 29 a):** a mesma falta de trava vale para a corrida entre editar e aceitar: a edição de local, início ou modalidade confere que não há inscrição aceita (RS-48) e é gravada no mesmo instante em que a organização aceita alguém, e a pessoa fica aceita com o local já trocado | Não expõe dado de ninguém nem dá acesso novo: só a organização dona aceita inscrições na própria oportunidade, e a corrida exige duas requisições simultâneas da mesma conta; a trava pediria consulta com trava e teste de concorrência, fora do escopo do projeto ([ADR-019](decisoes/ADR-019-limite-de-vagas-sem-trava.md)). A corrida entre editar e aceitar também é da mesma conta e termina como o contorno aceito no RR-25 (b); como a edição é posterior à inscrição, a pessoa vê o aviso de edição (RS-48). A corrida entre cancelar e aceitar não é risco: aceitar a inscrição já cancelada responde 404, com teste de service (item 29 b) | Se uma organização passar a ter mais de um usuário |
| RR-15 | O token CSRF não é ligado à sessão nem trocado ao entrar e ao sair: num computador compartilhado, o mesmo token passa de uma pessoa para a seguinte (RS-08) | O token não é segredo de sessão: o que barra o pedido forjado é o cabeçalho próprio, que outro site só envia com permissão do CORS de origem única (RS-24), somado ao cookie de sessão `SameSite=Strict` (RS-07); quem consegue gravar cookie no navegador grava o `XSRF-TOKEN` a qualquer momento ([ADR-021](decisoes/ADR-021-filtro-do-cookie-csrf.md)) | Se o CORS for ampliado ou o frontend dividir domínio com outros subdomínios |
| RR-16 | Com a redefinição de senha, a caixa de e-mail vira uma segunda chave da conta, inclusive da conta `ADMIN` (seção 5.3): quem a controla (senha do e-mail vazada, e-mail aberto em aparelho compartilhado, o próprio provedor) cria uma senha nova. A mensagem não é cifrada de ponta a ponta, o link pode ficar no histórico do navegador até ser usado ou vencer, não há aviso de "sua senha foi alterada", e nada impede um e-mail falso que imite o do Tsugira. **Estendido em 2026-12-04 (cenários da fatia 6, item 24) à troca de senha e à exclusão da conta:** quem tem a senha da pessoa (vazada, vista por cima do ombro, repetida de outro serviço) entra, troca a senha em "Meus dados" ou exclui a conta, e a dona não recebe aviso nenhum: descobre quando o login falha. A exclusão não tem volta e leva junto as inscrições, inclusive as aceitas, ou a organização e as oportunidades dela | É o que toda recuperação por e-mail supõe. O link vale 30 minutos e uma única vez (RS-37), não diz nada sobre a conta e avisa que a senha nunca é pedida por e-mail (RS-41), e a redefinição derruba as sessões abertas (RS-40). Um aviso de senha alterada pela redefinição iria para a mesma caixa. Na troca e na exclusão o aviso serviria, porque quem tem a senha não tem a caixa, e ficou para depois da entrega por decisão do usuário (2026-12-04): as duas operações pedem a senha atual, com o limite de tentativas (RS-32, RS-04); a troca derruba as outras sessões (RS-40); a dona recupera a conta de senha trocada pela redefinição por e-mail (RS-39), mas não a excluída; e hoje o Tsugira só envia e-mail quando a pessoa pede o link, que é o que a página "Como funciona" promete | Se houver segundo fator, ou confirmação do e-mail no cadastro. Depois da entrega: e-mail de aviso de senha alterada e de conta excluída, enviado ao endereço da conta; com ele muda a frase de "Como funciona" que diz quando o Tsugira envia e-mail |
| RR-17 | **Revisto em 2026-12-04 (cenários da fatia 6, itens 9 e 23; [ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)).** Dizia que o limite por IP era contornado por quem troca de IP e dividido por quem está atrás do mesmo IP, e que atrás de um proxy todos os pedidos chegam do mesmo IP. Por decisão do usuário, não há mais limite por IP, nem nos pedidos nem no uso do link. O limite que fica (RS-38) não impede tudo: (a) até 3 e-mails por hora podem ser disparados para a caixa de quem tem conta, e quem os dispara faz o pedido seguinte da própria dona receber 429 naquela hora; (b) uma origem só pede links para quantos e-mails quiser: quem conhece muitos e-mails com conta (o cadastro os revela, RR-2) faz o Tsugira enviar até 3 mensagens por hora a cada um e pode gastar a cota diária do provedor de e-mail, e então ninguém recebe link até a cota voltar; (c) com a fila do trabalho assíncrono cheia, pedidos legítimos também são descartados até ela esvaziar, com a mesma resposta 202 (RS-36); (d) o descarte e o 429 escrevem uma linha de log por evento (RS-42): uma enxurrada enche o log; (e) as tentativas de uso com link que não vale não têm limite: cada uma custa um SHA-256 e uma consulta ao banco | O dano é incômodo e indisponibilidade passageira da recuperação de senha, não acesso: o pedido não muda a senha nem revela se a conta existe (RS-36); o link mais recente continua valendo, e a dona usa o que chegou à caixa dela (RS-37); o token não é adivinhável, com limite ou sem (RS-37), e o link que não vale não chega ao BCrypt (RS-38). O limite por IP puniria justamente o público do Tsugira, que divide o IP de telecentros e da rede móvel, e atrás do proxy da publicação deixaria uma pessoa parar a recuperação de senha de todos (ADR-040). A linha de log é fixa, sem dado do pedido. CAPTCHA foi recusado no RR-3 | Antes de uma implantação pública, junto com RR-3: limite de taxa na borda. Ou se o log mostrar descartes, ou recusas do provedor de e-mail, em sequência |
| RR-18 | Denúncias (RF-31, desejável; decidido pelo usuário em PL-9): não há limite de quantidade de denúncias por conta: contas criadas para isso podem encher a fila do `ADMIN` com denúncias falsas, uma por oportunidade. A corrida entre duas decisões, que era a parte (b), deixou de ser risco: o RS-44 grava a decisão só se a denúncia ainda estiver `PENDENTE` (PL-10) | Denunciar não tem efeito sem o `ADMIN` (RS-44); cada conta denuncia cada oportunidade uma vez; o `ADMIN` desativa contas; a fila atende primeiro a denúncia mais antiga, e uma enxurrada nova não passa à frente das que já estavam; um limite pediria mais um contador, como os do RS-38, para uma função desejável; o volume de cadastros já é o RR-3 | Antes de uma implantação pública, junto com RR-3 |
| RR-19 | Com o BCrypt em custo 12 sem regravar hashes antigos (ADR-031, PS-1), a conta com hash de custo 10 responde ao login em cerca de 100 ms, e o e-mail inexistente e a conta de custo 12 em cerca de 400 ms: pelo tempo, dá para saber que um e-mail tem conta antiga | O cadastro já revela qualquer e-mail cadastrado com 409 (RR-2), o que expõe mais do que isso; nenhum hash novo é gravado com custo 10, então o grupo só encolhe; hoje são só contas de teste e o `ADMIN` do banco de desenvolvimento; regravar no login exigiria escrita no banco durante a autenticação e método novo (achado aceito no portão de qualidade do PR de senhas) | Se houver contas reais com hash de custo 10 em produção: desenhar a regravação no login |
| RR-20 | A consulta de senha vazada (RS-47) é pública e não tem limite de uso próprio: (a) chamadas em massa seguram, cada uma, a requisição por 2 segundos para conectar e 2 entre leituras (o tempo de leitura não limita o total, e o cliente segue redirecionamento de https para https; os dois só pesam se o serviço externo for comprometido ou ficar lento, e entram junto com o limite de uso antes de uma implantação pública) quando o serviço externo demora, e deixam o servidor lento; (b) o volume pode levar o serviço externo a recusar o IP do servidor, e o aviso some para todos, sem erro na tela. **Revisto em 2026-12-02 (PS-16):** com a consulta na pausa da digitação, o volume legítimo já é maior: uma chamada por senha distinta dentro da regra em que a pessoa parou 500 ms, várias por tela para quem digita devagar. **Revisto em 2026-12-02 (PS-17, PS-19):** com o serviço fora do ar, a operação responde 503 e a tela tenta de novo uma vez cada senha: enquanto dura a queda, até duas chamadas por senha, cada uma podendo segurar a requisição pelo tempo limite; (c) qualquer um pode usar o Tsugira como intermediário para consultar senhas no serviço sem mostrar o próprio IP | Decisão técnica deste documento (PS-11), mantida na PS-16. A operação não lê o banco nem revela nada das contas; a resposta é a que o serviço dá a qualquer um, sem chave; cada chamada custa menos que o cadastro público, que tem BCrypt de custo 12 e também não tem limite (RR-3); a falha só tira um aviso, nunca impede o cadastro; um limite por IP cortaria em silêncio o aviso de quem divide o IP de um telecentro, e o Tsugira não tem contador por IP (o previsto para a fatia 6 saiu em 2026-12-04, ADR-040). O volume a mais é limitado pela própria tela: só senha dentro da regra, nada enquanto a pessoa digita sem pausa e uma consulta por senha distinta, pelo mapa do RS-47, com no máximo uma nova tentativa depois de falha da operação, inclusive o 503 de serviço fora do ar (PS-17, PS-19), que não insiste com o serviço fora do ar; quem abusa já chamava a API direto, sem a tela | Antes de uma implantação pública, junto com RR-3 (limite de taxa na borda); ou se o log mostrar o serviço recusando as consultas do servidor (status 429 ou 403 seguidos) |
| RR-21 | **Entrou em 2026-12-02 (PS-16); aceito pelo usuário no mesmo dia ("RR-21 aceito.").** Com a consulta na pausa da digitação, quem digita devagar manda à consulta, em poucos segundos, várias senhas parecidas dentro da regra, em geral começos da senha final, e o serviço externo recebe do mesmo IP do servidor os prefixos de todas. Cada prefixo sozinho é comum a centenas de senhas; juntos, para quem opera o serviço ou lê os registros dele e percebe que vêm da mesma digitação, eles estreitam muito a busca pela senha final, e o k-anonimato daquela senha fica mais fraco | Decisão do usuário (PS-16), para o aviso aparecer sem a pessoa precisar sair do campo; risco aceito por ele em 2026-12-02. O serviço não recebe e-mail, nome, sessão nem o IP da pessoa (RS-47): uma senha descoberta assim não fica ligada a ninguém, e ligá-la a uma conta exigiria também o banco do Tsugira. Só senha dentro da regra é enviada, uma vez cada, ou duas se a primeira falhar (PS-17), e a segunda leva o mesmo prefixo, sem informação nova; quem digita rápido manda só a senha final; sair do campo e voltar a editar já produzia o mesmo efeito, em menor grau | Se a consulta passar a levar qualquer dado da pessoa, se o serviço externo mudar de operador ou passar a exigir chave ligada ao Tsugira, ou antes de uma implantação pública: avaliar voltar a consultar só ao sair do campo ou limitar as consultas por tela |
| RR-22 | **Entrou em 2026-12-03, com o registro de auditoria da aprovação (AU-2, AU-3); aceito pelo usuário no mesmo dia, nas decisões dos cenários da fatia 2 ("RR-22 e AU-3: aprovados").** O registro da aprovação (RS-15) tem três limites: (a) as conferências e a observação são uma declaração do `ADMIN`: o sistema não comprova que o site foi aberto nem que o contato foi feito; (b) o histórico é "só inserção" pela aplicação, não pelo banco: o `tsugira_app` tem `UPDATE` e `DELETE` em todas as tabelas (RR-11), e quem tiver a credencial do banco altera ou apaga um registro sem deixar marca; (c) a observação é texto livre: o aviso do RS-30 pede para não escrever dado pessoal do responsável, mas nada impede, e o texto continua no histórico depois que a organização exclui a conta | (a) É o que uma análise humana permite registrar: o registro liga a decisão a uma conta autenticada, com data e hora, e passa a dizer o que ela declarou ter conferido. (b) Há uma única conta `ADMIN`, e o banco roda na máquina de quem avalia; tirar `UPDATE` e `DELETE` de uma tabela pediria um segundo usuário de banco, ou gatilhos, que o `tsugira_app` não tem privilégio para criar (ADR-002). (c) Só o `ADMIN` lê o histórico (RS-10, RS-22), e a observação não vai para o log nem para outra resposta (RS-33, RS-15) | Antes de uma implantação pública, ou se houver mais de um `ADMIN`: usuário de banco sem `UPDATE` nem `DELETE` nas tabelas do histórico, e uma forma de tirar da observação um dado pessoal escrito por engano |
| RR-23 | **Entrou em 2026-12-03, com as decisões dos cenários antecipados da fatia 2; aceito pelo usuário em 2026-12-04 (CN-9 fechada), com uma condição: o `ADMIN` escreve às organizações a partir do `CONTATO_EMAIL`, a caixa da equipe, que é diferente do e-mail de login (`ADMIN_EMAIL`).** Limites do que foi decidido: (a) o `ADMIN` passa a ver o e-mail do responsável na análise (RS-48) e, ao escrever para ele, mostra o próprio endereço a quem pode ser uma organização falsa; se for o `ADMIN_EMAIL`, ela fica sabendo o e-mail de login da única conta `ADMIN` e pode travá-la errando a senha (RR-7) ou mirar nela um e-mail falso (RR-16); (b) **revisto em 2026-12-03 (cenários da fatia 4, item 6):** dizia que o aviso de nome repetido só pegava o nome igual, salvo maiúsculas e acentos; ele passa a comparar pela chave, que também ignora espaços, pontuação e caracteres invisíveis (RS-48, RS-16). Continua sem pegar a abreviação, a palavra trocada ou tirada ("Defensoria Publica - PE", sem o "de", passa sem aviso) e a letra parecida de outro alfabeto, e a conferência "Não se apresenta como órgão público" é declaração do `ADMIN`, como as outras (RR-22); (c) o nome do servidor em ASCII denuncia letra de outro alfabeto, mas não o domínio parecido feito só de letras comuns nem o encurtador, e o aviso não impede o `ADMIN` de digitar a senha em outro site; não há segundo fator; (d) a rejeição não leva versão: a cópia dela é a dos dados do momento da gravação, que podem ser diferentes dos que o `ADMIN` viu (CN-3); e aprovar de novo uma organização que já está `APROVADA` não muda o status, de modo que a versão pode continuar a mesma e o pedido repetido deixar dois registros iguais (**fechado em 2026-12-04, na fatia 6:** aprovar só vale para `PENDENTE`, e a `APROVADA` responde 409, sem registro, RS-15); (e) o histórico de organização que excluiu a conta responde 200, mas nenhuma tela leva a ele antes da fatia 6; e os dados da organização ficam guardados: se ela leva no nome o nome do responsável, o nome fica (ADR-036); (f) a saída que falha num computador compartilhado deixa a sessão aberta por até 30 minutos se a pessoa for embora sem ler o aviso (RF-04 / CA-12) | (a) Decisão do usuário, para "Contato confirmado" ter o que confirmar; o `ADMIN` já vê o e-mail de todo usuário (RF-25). **Condição do aceite (2026-12-04):** o `ADMIN` escreve pela caixa da equipe, o `CONTATO_EMAIL`, variável que já existe e já é pública na página "Ajuda" (RS-27), nunca pelo e-mail de login (`ADMIN_EMAIL`), e os dois endereços são diferentes; nenhuma variável nova. É regra de operação: o e-mail é escrito fora do sistema (RS-30), e, até a fatia 5, nenhum teste a conferia (IN-5); desde a fatia 6, a trava de inicialização do RS-29 confere que os dois endereços são diferentes, não que o `ADMIN` usa o certo. (b) e (c) São avisos para uma análise humana, não filtros: comparar nomes "parecidos" ou manter lista de domínios confiáveis daria falso alarme ou falsa segurança. (d) A rejeição não dá selo a ninguém, e a organização a desfaz corrigindo os dados (RF-07 / CA-3); o registro em dobro não muda status nem esconde nada, e a tela não oferece "Aprovar" a quem já está aprovada e bloqueia o pedido em andamento (RNF-09 / CA-2). (e) Dados da organização não são dados da pessoa (ADR-014), e é depois do golpe que o registro mais importa. (f) O token dura 30 minutos e não é renovado (RS-05), e as ações críticas pedem a senha (RS-32) | Na fatia 6: o filtro "Conta excluída" na lista do `ADMIN`. Antes de uma implantação pública: segundo fator para o `ADMIN`, limite de tentativas e de cadastros por IP (RR-3, RR-7) e `ADMIN_EMAIL` que não seja previsível nem o endereço usado para escrever às organizações. Na fatia 6 (IN-5, decidida pelo usuário em 2026-12-04): a conferência, na inicialização, de que `CONTATO_EMAIL` e `ADMIN_EMAIL` são diferentes, especificada no RS-29; ela não pega dois endereços da mesma caixa nem um `CONTATO_EMAIL` diferente no build do frontend, que continuam regra de operação |
| RR-24 | **Entrou em 2026-12-03, com as decisões dos cenários antecipados da fatia 3. Respondido pelo usuário no mesmo dia, com os cenários da fatia 4 (CT-7): nada dele aguarda resposta.** As partes (a), (c) e (e) e a primeira metade de (d) vêm de decisões dele (itens 1, 13, 16, 17 e 18 dos cenários da fatia 3). As duas que faltava ele ver foram decididas, e não só aceitas: a segunda metade da (b), pelo item 6 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md), e o fim da (d), pelo item 26, como está marcado em cada uma. Limites do que foi decidido para as categorias: (a) letra parecida de outro alfabeto não é tratada: "Inclusãо digital", com "о" cirílico, passa pela normalização, pela consulta de nome repetido e pela chave única, e o filtro público mostra duas opções iguais, com as oportunidades divididas entre elas; (b) a lista de caracteres invisíveis do RS-16 é fechada: um caractere fora dela que a fonte desenhe em branco passa; **a segunda metade foi fechada em 2026-12-03 (item 6 dos cenários da fatia 4):** dizia que a normalização valia só para o nome da categoria, e que nome de organização, título e descrição de oportunidade aceitavam caractere invisível e marca de direção; desde a fatia 4, o nome da organização e o título, o local e a cidade da oportunidade passam pela mesma normalização, e a descrição da oportunidade perde os caracteres invisíveis e as marcas de direção (RS-16); o que sobra disso está no RR-25 (c); (c) o histórico de categorias (RS-49) ainda não tem tela nem operação de leitura: só é lido no banco, por quem tem a credencial dele, e registro que ninguém lê audita pouco; o "só inserção" é garantido pela aplicação, não pelo banco, como no RR-22 (b); o motivo é uma declaração do `ADMIN`, que o sistema não confere (dez letras quaisquer passam), e a criação não pede motivo; (d) a categoria não tem versão: com duas abas, vale a última renomeação (item 16), e duas ações na mesma categoria que chegam ao mesmo tempo podem deixar dois registros com o mesmo nome anterior (isto é só da categoria: a oportunidade ganhou versão na rodada 1 do `/gate` da fatia 4, em 2026-12-04, e de duas remoções simultâneas dela fica um registro só, [RS-50](#rs-50)); **o fim desta parte foi fechado em 2026-12-03 (item 26 dos cenários da fatia 4):** dizia que a remoção que perde a corrida para uma oportunidade recém-vinculada era recusada pela chave estrangeira e respondia 500; passa a responder 409, com a mensagem de RF-09 / CA-7, e a publicação que perde a corrida para a remoção, 400 no campo `categoriaId` (RS-23); (e) não há teto para a quantidade de categorias (item 17), e as tentativas recusadas com 403 não deixam sinal (item 18) | (a) Decisão do usuário (item 13). Só o `ADMIN` cria e renomeia categoria (RS-10), e a gêmea criada assim fica registrada com autor, data e hora (RS-49); ele a renomeia ou remove. (b) A lista cobre os controles, os caracteres de formato e os que o Unicode marca como sem desenho, que é o que vem ao colar texto de outra página ou de um editor. O que a organização escreve passa pela análise humana (RS-15) e aparece sempre como texto (RS-20): a marca de direção muda a ordem na tela, não o que está gravado nem para onde um link leva (RS-21). (c) Decisão do usuário: a tela fica para depois. O registro existe desde a primeira ação, e a leitura que vier mostra tudo desde o começo; há uma única conta `ADMIN`, e o banco roda na máquina de quem avalia (RR-22). (d) Um `ADMIN` e um campo (decisão do usuário, item 16); cada registro tem data e hora, e a ordem deles reconstrói o que houve. O 500 da corrida deixou de existir na fatia 4 (RS-23). (e) Só o `ADMIN` cria categoria (decisões do usuário, itens 17 e 18) | (a) Se houver mais de um `ADMIN`, ou antes de uma implantação pública: restringir o nome ao alfabeto latino ou comparar pela forma sem letras confundíveis. (b) A normalização dos outros textos foi decidida na fatia 4 (item 6); a lista fechada de invisíveis, antes de uma implantação pública. (c) Quando a tela de leitura do histórico de categorias for construída; antes de uma implantação pública, junto com o RR-22. (d) A conversão em 409 da recusa da chave estrangeira foi feita na fatia 4 (item 26); com mais de um `ADMIN`: versão na categoria. (e) Na Fase 6, se sobrar prazo (teto); depois da entrega (sinal do 403) |
| RR-25 | **Entrou em 2026-12-03, com as decisões dos cenários antecipados da fatia 4; aceito pelo usuário em 2026-12-04 (CO-9), com os dois acréscimos dos cenários da fatia 5 (itens 3 e 27 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md)), marcados em (b) e (h).** As partes vêm de decisões dele (itens 1, 7, 10, 20, 21, 23 e 24 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md)) ou do que elas deixam. Limites: (a) o registro da remoção (RS-50) é "só inserção" pela aplicação, não pelo banco, e o motivo é uma declaração do `ADMIN`, que o sistema não confere (como no RR-22 b e no RR-24 c); a dona remove sem motivo; nenhuma tela nem operação lista os registros: fora a data e o motivo que a dona vê, eles só são lidos no banco; a organização lê o motivo e fica sabendo o que chamou a atenção do `ADMIN`; e o motivo é texto livre mostrado a ela: se o `ADMIN` escrever ali o nome de quem reclamou, a organização vê e o registro guarda, porque a dica junto do campo (RS-30, RS-50) orienta, não impede, e o servidor não examina o conteúdo; (b) a edição da oportunidade guarda a data, não o que mudou (RS-48): quem publica algo legítimo, troca o texto e depois remove deixa as datas e o texto final, não o que esteve no ar; a trava de local, início e modalidade com inscrição aceita só existe a partir da fatia 5, não cobre link, descrição, título, cidade, prazo nem vagas, e quem já foi aceito não recebe notificação de mudança nenhuma; **acrescentado em 2026-12-04 (item 3 dos cenários da fatia 5):** a trava é contornável por quem ela trava: a organização recusa os aceitos, edita o local ou o início e aceita de novo (RF-24 deixa trocar um status pelo outro), e a pessoa continua "Aceita", agora com outro endereço. O contorno é aceito; o que o atenua é o aviso na inscrição, "A organização atualizou esta oportunidade em dd/mm/aaaa, depois da sua inscrição. Confira o início e o local." (RS-48), que a pessoa só lê se abrir "Minhas inscrições" e que diz que houve edição, não o que mudou; (c) a normalização herda a lista fechada de caracteres invisíveis e não trata letra parecida de outro alfabeto (RR-24 a e b): um título ou um nome de organização com "о" cirílico tem outra chave e escapa do 409 e do aviso de nome repetido; a descrição e a cidade do cadastro da organização ficam fora desta fatia (a cidade, como pendência registrada no PR): a cidade da organização continua aceitando número e símbolo, sem a normalização e sem a troca do apóstrofo. **Resolvido em 2026-12-06, na parte da cidade da organização (cidade pela lista do IBGE):** ela passa pela mesma normalização e pela mesma regra da cidade da oportunidade e só é gravada da lista de municípios, com o código, no cadastro e na edição do perfil ([RS-16](#rs-16), [RS-57](#rs-57)); o que foi gravado antes e não casou com a lista fica sinalizado (RR-35). O resto deste item continua; a descrição da oportunidade mantém espaços de qualquer tipo; e, com a organização `APROVADA`, o nome gravado antes da fatia 4 fica como está, mesmo com espaço a mais (RS-35); (d) o 409 de título repetido vale só entre as oportunidades disponíveis (abertas ou encerradas) da mesma organização e só para a mesma chave de comparação, que mantém os números (CO-7): uma letra ou um número trocado escapa ("Curso de informática 1", "2" e "3" são três oportunidades), de modo que ele barra o reenvio e a cópia idêntica, não quem quer ocupar a busca; não há teto de oportunidades por organização; e a oportunidade encerrada que não foi removida segura o título: para repeti-lo, a organização remove a antiga ou muda o título (o ano ou o número da turma bastam); (e) no detalhe, o nome do servidor em ASCII denuncia a letra de outro alfabeto, mas não o domínio parecido feito de letras comuns nem o encurtador, e a página para onde o link leva pode mudar sem o link mudar (RR-4, RR-23 c); (f) dentro do teto de 1 ano, a oportunidade com prazo distante continua aberta, recebendo inscrições, e o início já passado não é recusado na edição (P-15); (g) a dica dos campos "Descrição" e "Local" orienta, não impede: telefone ou endereço de uma pessoa escrito ali fica público e, pela remoção lógica, continua no banco depois da remoção e da exclusão da conta (ADR-014, RS-30). **Fechado como aceito em 2026-12-04 (cenários da fatia 6, item 26):** a exclusão da conta não apaga a descrição nem o local das oportunidades; eles ficam no banco, com o título, e nunca saem em resposta pública (RS-14); (h) depois de o `ADMIN` remover um golpe, a organização, ainda aprovada, publica de novo; reaprovar uma organização rejeitada devolve à busca tudo o que ela tinha, sem o `ADMIN` rever, e, **acrescentado em 2026-12-04 (item 27 dos cenários da fatia 5)**, devolve também as listas de inscritos: ela volta a ler nome, e-mail e mensagem de quem se inscreveu antes da rejeição, leitura que a rejeição tinha cortado (RS-13); não há lista de publicações para o `ADMIN`; e nenhum filtro confere se o conteúdo está dentro do edital | (a) Decisão do usuário (item 1): o registro existe desde a primeira remoção e liga o ato a uma conta autenticada e a um instante do servidor, e a tela de leitura fica para depois; a organização já lê o motivo da rejeição (RF-07 / CA-1), e saber por que a oportunidade saiu é o que permite a quem agiu de boa-fé corrigir. (b) Decisão do usuário (item 7): a cópia a cada edição ficou para depois; a linha da oportunidade removida continua no banco, com o texto final (ADR-014); a trava cobre o que leva a pessoa aceita ao lugar ou à hora errada. O contorno é decisão do usuário em 2026-12-04 (item 3 dos cenários da fatia 5): impedir a troca de status tiraria da organização a correção de um engano (RF-24), e o aviso manda a pessoa conferir o início e o local. (c) Como no RR-24: o que a organização escreve passa pela análise humana e aparece sempre como texto (RS-20); a trava do nome não grava nada, para não ficar mais fraca. (d) Decisão do usuário (item 21): o número do teto é regra de negócio; a tela trava o botão durante o envio, o 409 cobre o reenvio depois de a rede cair, e o banco decide os dois pedidos simultâneos (RS-16). Manter os números na chave é decisão da coordenação (CO-7), pelo critério 14 e pela regra "Chave de comparação" de `02-requisitos.md`: turmas numeradas e edições por ano são uso legítimo, e recusá-las empurraria a organização a inventar títulos. (e) É aviso para a pessoa decidir, não filtro, como no RR-23 (c). (f) Decisão do usuário (item 20) e P-15. (g) Decisão do usuário (item 23); o texto de oportunidade removida não sai em resposta pública (RS-14). Em 2026-12-04 (item 26 dos cenários da fatia 6) ele decidiu manter esses dados depois da exclusão da conta: são da organização, não da pessoa (ADR-014), e é depois do golpe que mais importam como prova (ADR-036). (h) Decisão do usuário (itens 10 e 24): moderação humana posterior (P-2); a janela de remoção lembra o `ADMIN` de rejeitar a organização que agiu de má-fé, e a rejeição tira tudo do ar na hora (RS-14); a reaprovação é uma decisão do `ADMIN`, com conferências e registro (RS-15), e é o status `APROVADA` que dá a leitura dos inscritos (RS-13; decisão do usuário em 2026-12-04, item 27 dos cenários da fatia 5) | (a) Quando a tela de leitura do histórico for construída; antes de uma implantação pública, junto com o RR-22. (b) Na fatia 5, ao construir a trava e o aviso de edição; depois da entrega, a cópia a cada edição e uma resposta ao contorno da trava. (c) Junto com o RR-24 (a); a cidade do cadastro da organização, quando a pendência do PR da fatia 4 for atendida (atendida em 2026-12-06, pelo RS-57). (d) Quando o usuário definir o teto por organização. (e) Junto com o RR-23. (g) Decidido na fatia 6 (2026-12-04): ficam. Antes de uma implantação pública: uma forma de tirar da descrição ou do local um dado pessoal de terceiro escrito por engano, como no RR-22. (h) Na Fase 6: a contagem de oportunidades que voltam à busca na janela de aprovação, com a de inscrições (item 24 dos cenários da fatia 5), e a decisão entre o RF-31 e uma lista de publicações recentes |
| RR-26 | **Entrou em 2026-12-04, por decisão do usuário nos cenários antecipados da fatia 5 (item 25 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md): "Risco residual novo, sem código").** Cancelar remove a inscrição (RF-22, ADR-005): a pessoa `RECUSADA` cancela e se inscreve de novo, e a inscrição volta a `PENDENTE`, sem limite de vezes e sem a organização ver que já a tinha recusado. Uma conta insistente ocupa a lista de uma organização pequena e, a cada volta, pode mandar outra mensagem | Barrar exigiria guardar a inscrição cancelada, ou uma marca dela, o contrário do [ADR-005](decisoes/ADR-005-cancelar-inscricao-remove-registro.md), que apaga o registro para a organização não ficar com os dados de quem desistiu. Há no máximo uma inscrição por pessoa em cada oportunidade (RF-19 / CA-2); a mensagem tem 500 caracteres, aparece como texto e sem caracteres invisíveis (RS-20, RS-16); a organização recusa de novo; e o `ADMIN` desativa a conta que insiste (RF-25, fatia 6). Quem foi recusado por engano também volta a se inscrever, que é o uso legítimo | Na fatia 6, ao construir a desativação de usuário (RF-25); antes de uma implantação pública, junto com o RR-3 |
| RR-27 | **Entrou em 2026-12-04, por decisão do usuário nos cenários antecipados da fatia 6 (item 25 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md): "Risco residual novo"); a parte (b), aceita pelo usuário em 2026-12-05.** (a) A organização rejeitada, ou que teve uma oportunidade removida por golpe, exclui a conta e se cadastra de novo, com outro nome e com o mesmo e-mail (que a exclusão deixa livre, RS-32) ou outro: volta à fila de análise como nova, e nada no sistema liga a conta nova à antiga. O mesmo vale para a cidadã: quem exclui a conta volta com o mesmo e-mail, sem as inscrições nem as recusas de antes (RR-26). (b) A corrida entre publicar e excluir a conta: uma oportunidade publicada em outra aba enquanto a exclusão está em andamento, gravada depois de a exclusão ler as oportunidades da organização, não é removida por ela (RS-50) e fica no ar, de uma organização sem responsável, até o `ADMIN` agir | (a) Guardar o e-mail, ou outro dado da pessoa, para reconhecer quem volta contraria a exclusão sem sobra de dado pessoal (RS-32, RF-27 / CA-6). O que fica é da organização: o histórico de decisões, legível pelo `ADMIN` (ADR-036); o aviso de nome igual na análise, que conta as organizações sem responsável (RS-48); o aviso de CNPJ igual ou da mesma raiz, se a organização nova informar o número de uma que ainda tem conta (a exclusão apaga o número desde 2026-12-05, RS-52); e o filtro "Conta excluída" da lista do `ADMIN`, com a data da saída, que os registros `REMOVIDA` da exclusão passam a dar (RS-50). Toda organização nova passa pela análise humana antes de publicar (RS-13). (b) Exige duas requisições simultâneas da mesma conta, com a senha atual conferida na exclusão; a oportunidade que fica aparece na busca, e a organização dela no filtro "Conta excluída" da lista do `ADMIN`, que a remove com registro (RS-50; aprovar e rejeitar organização sem responsável respondem 404, RS-15); travar a organização na publicação pediria trava pessimista e teste de concorrência, fora do escopo, como no RR-14 | Se houver confirmação do e-mail no cadastro (RR-1); (b) se uma organização passar a ter mais de um usuário |
| RR-28 | **Entrou em 2026-12-04, com as regras finais do CNPJ ([ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), [RS-52](#rs-52)); aceito pelo usuário em 2026-12-05, com a decisão de apagar o CNPJ na exclusão da conta. Só vale se o CNPJ entrar na fatia 6.** Limites do selo "CNPJ verificado": (a) o CNPJ e o nome da entidade são públicos: uma organização falsa informa os de uma entidade real, e a conferência na Receita diz que o número existe, está ativo e combina com o nome, não que quem cadastrou representa a entidade; (b) a conferência é uma declaração do `ADMIN`, como as outras (RR-22 a); (c) a situação na Receita pode mudar depois da conferência (baixada, inapta), e o selo continua até a próxima decisão; (d) o dígito verificador confere o formato, não a existência: um número válido inventado é aceito no cadastro, só sem selo; (e) o CNPJ repetido é aceito sem aviso a quem cadastra: quem chega primeiro com o número de outra entidade não é barrado, e o aviso ao `ADMIN` só serve se ele o ler; (f) o CNPJ de MEI leva, pela consulta pública da Receita, ao nome civil e ao endereço de uma pessoa, e fica na linha da organização e na cópia de cada decisão enquanto a conta existe, lido só pelo `ADMIN` e pela própria organização. **Revisto em 2026-12-05 (decisão do usuário):** na exclusão da conta de qualquer organização, MEI ou não, o número sai da organização e da cópia de todas as decisões, na mesma transação; o histórico mantém `CNPJ_CONFERIDO` e a data, e a organização fica sem selo (RS-52) | (a) e (b) É o que uma análise humana permite: o selo diz "conferido na Receita em dd/mm/aaaa", não "organização oficial"; `CNPJ_CONFERIDO` sozinho não aprova (SG-8), e a página "Como funciona" diz que a análise não garante a oportunidade. (c) A data da conferência aparece junto do selo. (d) Só a conferência dá o selo. (e) Decisão do usuário (item 2 de `cnpj.md`): recusar revelaria quais números estão na base e deixaria quem chegou primeiro barrar a entidade verdadeira; a unicidade vale entre os conferidos (RS-52). (f) Decisão do usuário (MEI com selo; número nunca público): o número não sai em resposta pública, log nem URL (RS-52, RS-33); enquanto a conta existe, a cópia é o que sustenta o selo (some quando o número muda, ADR-039); na exclusão, sai de toda organização, para não depender de identificar MEI (decisão do usuário em 2026-12-05) | Quando a consulta pela BrasilAPI entrar, com ADR próprio (situação conferida de novo, sem conceder selo). (f) Decidido em 2026-12-05: o número sai da organização e do histórico na exclusão da conta, para toda organização |
| RR-29 | **Entrou em 2026-12-05, com a publicação de teste (decisão 8 do usuário sobre [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md)); aceito pelo usuário em 2026-12-05, com uma variação: a caixa de envio é a mesma do `CONTATO_EMAIL` (`tsugira.contato@gmail.com`), com segundo fator e senha de app, e "Enviados" é esvaziado depois dos testes e ao encerrar o site. Separar a conta de envio no futuro é opcional: basta trocar `SMTP_USER`, `SMTP_PASSWORD` e `EMAIL_REMETENTE` no painel.** O e-mail sai por uma caixa do Gmail: (a) o Gmail guarda em "Enviados" uma cópia de cada mensagem enviada por SMTP (a conferir), com o link e o token: quem lê a caixa nos 30 minutos seguintes a um pedido cria a senha daquela conta, inclusive a do `ADMIN`; (b) vencido o link, ficam na caixa os endereços de quem pediu nova senha, por tempo indeterminado, num serviço fora do Brasil; (c) a senha de app fica no painel da hospedagem: quem a lê envia e-mail em nome do Tsugira e, se a caixa aceitar leitura por outro protocolo (a conferir), lê os enviados; (d) a mensagem sai de um endereço do Gmail, sem domínio próprio: é fácil de imitar, e SPF e DKIM são os do Gmail, não os do projeto; (e) a caixa tem cota diária de envio (a conferir o número): uma enxurrada de pedidos a esgota, e ninguém recebe link até ela voltar (RR-17 b) | Caixa dedicada só ao envio, com segundo fator e senha de app, que ninguém abre no dia a dia; diferente do `ADMIN_EMAIL` por trava e do `CONTATO_EMAIL` por roteiro (RS-29); o link vale 30 minutos, uma única vez, e só o mais recente (RS-37); redefinir derruba as sessões, e a dona percebe (RS-40); a mensagem não leva dado da conta (RS-41); o roteiro manda esvaziar "Enviados" depois dos testes e ao encerrar a publicação. Um serviço de e-mail transacional pediria conta, domínio e ADR, fora do prazo | Antes de uso real: serviço de envio que não guarde o corpo da mensagem, com domínio próprio, SPF e DKIM. Ao encerrar a publicação de teste: apagar os enviados e revogar a senha de app |
| RR-30 | **Entrou em 2026-12-05; aceito pelo usuário no mesmo dia (decisão 9), com data: vale para a publicação de teste, até a entrega de 2026-12-14, e é revisto nela.** Não há limite de taxa na borda, e a API roda com 0,2 vCPU: (a) cadastro, login e "senha atual" fazem um BCrypt de custo 12 por chamada, e poucas chamadas por segundo, de qualquer origem, deixam o site sem responder; (b) os limites que existem são por e-mail (RS-04, RS-38) e não seguram quem varia o e-mail; (c) a API também responde direto no endereço do Northflank, sem passar pelo Netlify: um limite posto só no Netlify seria contornado; (d) qualquer um bloqueia por 15 minutos, quantas vezes quiser, as contas de e-mail conhecido, entre elas a do `ADMIN` e as de demonstração (RR-7); (e) passam a valer na internet os volumes já aceitos em RR-3, RR-17, RR-18 e RR-20; (f) **acrescentado em 2026-12-05 (busca ampliada, item 18):** a busca pública, sem sessão, compara até 5 palavras com 5 colunas por `LIKE`, sem índice, e uma rajada de buscas de 80 caracteres ocupa o mesmo 0,2 vCPU e o banco | Decisão do usuário: é um site de teste, com dados fictícios, por poucos dias, para avaliação. O dano é indisponibilidade, não acesso nem exposição de dado. Para (f), os tetos do `texto` têm teste (80 caracteres antes de tudo, 5 palavras, público por código com `in`; RS-16, RS-18), e o catálogo de teste é pequeno. A resposta está no roteiro: pausar o serviço no painel (a conferir: como se pausa) e religar depois. O bloqueio de conta deixa uma linha no log (RS-04). Um contador próprio por IP foi descartado no ADR-040: atrás do proxy, todos chegam com o mesmo IP; se o plano gratuito oferece limite de taxa: a conferir | Na entrega (2026-12-14): tirar o site do ar, ou pôr limite de taxa na borda e fechar o acesso direto à API. Antes de uso real: obrigatório; para a busca (f), limite de taxa ou índice FULLTEXT, com ADR |
| RR-31 | **Entrou em 2026-12-05, com a publicação de teste; aceito pelo usuário em 2026-12-05, com segundo fator nas contas (Netlify e Northflank entram pelo GitHub, que tem segundo fator).** A publicação depende de plataformas de terceiros, fora do Brasil: (a) o Netlify termina o HTTPS e vê todo o tráfego em claro, inclusive senhas e o cookie de sessão, antes de repassá-lo; o Northflank guarda o banco, que a aplicação não cifra (RR-11), e o log; (b) as duas plataformas guardam registros próprios de acesso (endereço IP, caminho, hora), que a aplicação não escreve e não controla; é por isso que nenhum dado pessoal viaja em URL (RS-33); (c) o log da aplicação fica na hospedagem, pelo tempo que ela decidir (a conferir): ele só tem ids e linhas fixas, mas uma mensagem de biblioteca que o projeto não previu pode levar um valor, como levava o "Duplicate entry"; (d) quem entra no painel de uma das plataformas, ou na conta do GitHub que publica, lê e troca todos os segredos, decide quem é `ADMIN` (RS-55) e publica outro código; (e) prévias de PR, se ligadas, servem um frontend não revisado com proxy para a API real; (f) a imagem de base da API não é varrida por ferramenta própria (RS-53); **revisto em 2026-12-05, com a pausa do Dependabot decidida pelo usuário até a entrega (`ESTADO.md`):** o Dependabot não abre PR de segurança para imagem (o banco de alertas do GitHub não cobre o ecossistema `docker`), e os PRs de versão, os únicos que ela teria, estão suspensos até 2026-12-14 (`open-pull-requests-limit: 0`): nesse período nenhuma atualização automática chega às imagens, e uma falha conhecida no JRE ou no sistema da imagem que roda só é corrigida se alguém trocar a etiqueta à mão; a imagem `maven`, do estágio de build, tem `ignore` total e não recebe PR nenhum, nem depois da pausa; (g) o aviso de privacidade diz onde os dados ficam (RS-31), mas o projeto não avaliou a base legal da transferência para fora do país | (a) e (b) É o que uma hospedagem gratuita permite; os dados da publicação de teste são fictícios, e a marca de oportunidade fictícia, a linha de site de teste e o aviso de privacidade dizem isso a quem chegar (RS-56, RS-31, RR-32; até a busca ampliada, o aviso fixo). (c) O teste de log capturado cobre cadastro, login, inscrição, redefinição, desativação e busca (RS-33), e o roteiro confere o log depois da primeira subida. (d) Segundo fator nas contas do GitHub, do Netlify, do Northflank e do Google; nenhuma captura de tela das variáveis; segredos gerados para a publicação (RS-27). (e) Roteiro: só a `main` publica (a conferir no painel), e o endereço oficial fica no README. (f) Versão fixa na etiqueta e atualização à mão (em 2026-12-05, o JRE foi à 21.0.13.1); a imagem `maven` só compila e não vai para a imagem que roda; depois de 2026-12-14 voltam os PRs de correção do `eclipse-temurin`, só da linha 21 (RS-53, ADR-003); o OSV-Scanner e os PRs de segurança do Dependabot continuam cobrindo as bibliotecas (RS-28); os dados da publicação são fictícios, e o site dura até a entrega. **A parte da pausa é risco aceito até a entrega (2026-12-14) e revisto nela** | Depois da entrega (2026-12-14): tirar as quatro linhas `open-pull-requests-limit: 0` de `.github/dependabot.yml` (f). Antes de uso real: hospedagem no Brasil ou base legal avaliada, registro de atividade dos painéis conferido, varredura da imagem (com ADR) e retenção de log definida. Ao encerrar a publicação de teste: apagar o banco e os segredos do painel |
| RR-32 | **Entrou em 2026-12-05 (decisões 5 e 6 do usuário); aceito pelo usuário em 2026-12-05; o site sai do ar na entrega (2026-12-14). Revisto no mesmo dia com as decisões da busca ampliada (itens 1 a 4 e pergunta A de [`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)): mudaram (d) e (e), entrou (g), e a mitigação trocou a faixa fixa pela marca do [RS-56](#rs-56).** A demonstração fica ligada num site público, o contrário do que esta seção pedia: (a) as cinco contas têm e-mail fixo no código, público no repositório, e uma senha só; quem a tiver entra como organização aprovada, publica com o selo de verificada, lê os inscritos, troca a senha ou exclui a conta; (b) a senha é dividida com quem avalia: não dá para saber quem fez o quê com uma conta de demonstração; (c) o carregamento não se refaz sozinho (RS-29): depois de uma conta excluída ou de uma senha trocada, a demonstração fica quebrada até a restauração, que é manual, e as contas de demonstração não recuperam a senha por e-mail (ADR-041); (d) uma pessoa real pode se cadastrar e se inscrever numa oportunidade fictícia, com endereço que parece real: a inscrição não é bloqueada (pergunta A), e o nome, o e-mail e a mensagem dela ficam visíveis para uma conta de senha compartilhada; o selo e o aviso informam, não impedem; (e) **revisto na busca ampliada:** dizia "o aviso fixo depende de `DEMO_ATIVA=true`: desligar a variável tira o aviso e deixa os dados fictícios no banco". A faixa fixa saiu, e o selo e o aviso de cada oportunidade fictícia seguem o dado, com a variável ligada ou não (RS-56). O que ainda depende da variável é a linha de site de teste do rodapé e do cadastro: desligada com os dados no banco, as telas sem cartão (cadastro, login) deixam de dizer que o site é de teste; e a linha vem de uma consulta aos indicadores, cuja falha é silenciosa; (f) qualquer um bloqueia as contas de demonstração errando a senha (RR-30 d); (g) **acrescentado na busca ampliada:** a marca só sai na busca e no detalhe públicos e nas respostas de criar e de editar da própria organização (BA-8): "Minhas inscrições" e "Minhas oportunidades" não a mostram; e a oportunidade que sobra de uma organização de demonstração sem responsável, na corrida do RR-27 (b), fica no ar sem marca | Decisão do usuário: quem avalia precisa de um usuário de cada perfil sem cadastrar nada (RNF-08). `DEMO_SENHA` é forte, gerada para a publicação, vai só pelo formulário de entrega e é diferente da senha do `ADMIN`, por trava (RS-29); cada oportunidade fictícia sai marcada, pelo dado e não pela variável: selo "Exemplo fictício" no cartão e "Oportunidade fictícia, criada para demonstração." no detalhe, junto do local e junto de "Inscrever-se" (RS-56; até a busca ampliada, era o aviso fixo "Site de demonstração: as oportunidades são fictícias."); uma linha de site de teste aparece no rodapé e junto do aviso de privacidade do cadastro enquanto a demonstração está ligada (RS-56), e o aviso de privacidade diz onde os dados ficam (RS-31); não bloquear a inscrição é decisão do usuário (pergunta A): quem avalia percorre o fluxo inteiro, e o aviso fica junto do botão; a pessoa cancela a inscrição, que é apagada (ADR-005), e exclui a conta quando quiser (RS-32); o `ADMIN` rejeita a organização ou remove a oportunidade na hora (RS-14, RS-50); a restauração está escrita no roteiro; o site dura até a entrega | Na entrega (2026-12-14): tirar o site do ar, ou desligar a demonstração e apagar os dados dela (com os dados apagados, a marca deixa de ter o que marcar; só desligar a variável não basta: e). Antes de uso real: demonstração desligada e dados dela apagados, sem exceção |
| RR-33 | **Entrou em 2026-12-05, com o [RS-55](#rs-55); aceito pelo usuário em 2026-12-05.** Limites da conta `ADMIN` única: (a) **revisto em 2026-12-05 (PT-8):** dizia que o `ADMIN` atual podia reativar pela tela uma conta `ADMIN` antiga (RF-25), que ficava ativa até a próxima subida; essa reativação passou a responder 409, sem gravar nada (RS-55). O que fica: a desativação das contas antigas roda só na inicialização, e trocar o `ADMIN_EMAIL` no painel só tira o acesso da conta anterior quando o backend reinicia; (b) a conta reativada pela inicialização volta com a senha que tinha: se foi desativada por estar comprometida e o `ADMIN_EMAIL` voltar a apontar para ela, a senha comprometida volta a valer; (c) o registro diz "sistema" e o motivo, não quem trocou a variável no painel (RR-31 d); (d) quem controla as variáveis controla quem é `ADMIN`: já podia criar uma conta nova, e agora também tira o acesso da atual; (e) a conta `ADMIN` antiga fica no banco, desativada: o `ADMIN` não exclui a própria conta (RS-10), e o e-mail dela não serve para outro cadastro; (f) se alguém se cadastrar como cidadão com o endereço que a equipe pretende usar como próximo `ADMIN_EMAIL` (o e-mail não é confirmado, RR-1), a troca não sobe até a equipe escolher outro endereço; (g) no `tsugira_dev`, cada teste no navegador do `/gate` com outro `ADMIN_EMAIL` desativa e depois reativa a conta real, e o histórico cresce | (a) A recusa é conferida no service, a cada pedido, e vale também para a chamada direta à API (RS-55); quem troca o `ADMIN_EMAIL` reinicia o serviço em seguida (a conferir: se a hospedagem reinicia sozinha ao salvar a variável), e essa subida desativa a conta anterior, com registro. (b) Decisão do usuário (caso c): voltar o `ADMIN_EMAIL` é um ato de quem configura, e a senha se troca por "Esqueci minha senha" (seção 5.3). (c) e (d) O painel já era a chave de tudo (RR-31 d): segundo fator nas contas. (e) A conta `ADMIN` não guarda dado pessoal além do e-mail: o nome é fixo, "Administração", e não há data de nascimento (ADR-017). (f) Não promover é o que impede a tomada da administração (RS-55); a dona da caixa recupera a conta pela redefinição de senha e a exclui. (g) Só local, e os registros dizem o que houve | Se houver mais de um `ADMIN`: a regra inteira muda, inclusive o 409 da reativação (a). (e) Antes de uso real: uma forma de excluir conta `ADMIN` antiga |
| RR-34 | **Entrou em 2026-12-05, por decisão do usuário nos cenários da busca ampliada (item 17 de [`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md): "registrar como risco residual").** Com a busca procurando cada palavra também na descrição (RS-18), uma organização aprovada enche a descrição de nomes de cidade, de públicos e de palavras procuradas e põe a oportunidade em quase toda busca, na frente de quem procura outra coisa ou outro lugar. A edição guarda a data, não o que mudou (RR-25 b); a ordem dos resultados é fixa e não distingue o campo que casou (RS-26); e a resposta não diz por que a oportunidade veio (RS-33) | Só organização aprovada publica (RS-13), depois de análise humana (RS-15). A cidade e a UF da oportunidade aparecem sempre no cartão: a pessoa vê que a oportunidade é de outro lugar antes de abri-la, e encher a descrição não muda esses campos. A descrição tem teto de 2 000 caracteres (RS-16). O `ADMIN` remove a oportunidade com registro (RS-50) e rejeita a organização, o que tira tudo do ar na hora (RS-15, RS-14). O dano é perda de tempo e de confiança na busca, não exposição de dado | Depois da entrega: ordenar pelo campo que casou (título, cidade, categoria e público antes da descrição), o que muda a ordem fixa do RS-26, revisto antes. Se o RF-31 (desejável) for construído, a denúncia avisa o `ADMIN` mais cedo. Antes de uso real, junto com o RR-3 |
| RR-35 | **Entrou em 2026-12-06, com as decisões do usuário sobre a cidade pela lista do IBGE (perguntas A e B e itens 5, 11 e 12 de [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md)).** (a) A cidade antiga que a migração não casou continua gravada como texto livre e **segue na busca pública, sem prazo para correção** (pergunta B): a organização de má-fé simplesmente não corrige, e quem busca não vê aviso nenhum; (b) a oportunidade antiga com inscrição aceita não pode ter a cidade corrigida enquanto houver aceitas (pergunta A), e a trava continua contornável por quem ela trava (RR-25 b); (c) a lista diz que o município existe, não que a organização ou a oportunidade está nele: escolher "Recife" não é conferido por ninguém, e o `ADMIN` não age sobre a cidade; (d) a lista é uma cópia datada: município criado ou renomeado depois do download não entra até alguém gerar a lista de novo, e até lá aquela cidade não se cadastra; bairro, distrito e região administrativa não são municípios (no Distrito Federal, só Brasília); (e) o teste de estrutura pega linha a mais, a menos ou fora da forma, mas não a troca de um nome por outro com o total igual: essa só aparece na revisão do PR e na comparação com um novo download (o SHA-256 do ADR-045 diz qual arquivo foi baixado, não que ele estava certo), e o checksum do Flyway só protege o banco onde a migração já foi aplicada; (f) entre a publicação do frontend e a do backend, se a lista mudar, os arquivos do navegador e a tabela ficam diferentes por alguns minutos, e a pessoa pode escolher uma cidade que o servidor ainda recusa | (a) Decisão do usuário (pergunta B): a etapa não piora o que já é público; a organização vê o aviso toda vez que abre o perfil ou a oportunidade, o `ADMIN` vê "Cidade fora da lista do IBGE." (RS-48) e pode rejeitar a organização ou remover a oportunidade, com efeito imediato (RS-15, RS-50, RS-14); e, desde esta etapa, nenhuma gravação nova deixa cidade sem código (RS-57). (b) Decisão do usuário (pergunta A): liberar a correção abriria a troca de cidade depois de aceitar pessoas; os demais campos continuam editáveis. (c) A organização passa por análise humana (RS-15), o detalhe mantém o aviso contra golpe (RF-16), e a tela não mostra selo nem "verificada". (d) A fonte é oficial e muda raramente; o bairro vai no campo "Local". (e) O arquivo gerado tem a forma conferida por teste, as duas cópias são iguais por teste, e a origem fica registrada. (f) Só acontece numa atualização da lista; quem decide é o servidor, e o erro aparece junto do campo | (a) Na Fase 6: o prazo para corrigir e o que acontece com a sinalizada depois dele (decisão B). (b) Junto com o RR-25 (b). (c) Junto com o RR-23. (d) e (e) Antes de uso real: rotina para gerar a lista de novo e comparar com a anterior. (f) Se a lista passar a mudar com frequência |
| RR-36 | **Entrou em 2026-12-06, por decisão do usuário nos cenários do acesso com sessão ativa (item 13 de [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md): "o 13 vira risco residual em `docs/03-seguranca.md`, sem código"); a parte (d) foi anotada por este documento e aceita na construção (limite da regra aprovada no item 1, sem dano; registrado no PR) (AS-5).** O desvio das telas de acesso ([RS-43](#rs-43)) e o aviso da `/nova-senha` ([RS-41](#rs-41)) decidem pelo usuário que a tela tem em memória, sem perguntar ao servidor: (a) com o cookie vencido (30 minutos, RS-05) ou depois de sair em outra aba, esta aba ainda acha que há sessão: `/entrar` leva à página inicial em vez de mostrar o login, e a `/nova-senha` mostra o aviso de conta aberta quando ela já não está; (b) com duas abas e contas diferentes, o cookie é um só por navegador e vale a conta que entrou por último: a aba antiga continua mostrando o nome e o menu da outra conta e desvia como se fosse ela, e as respostas da API que chegam a essa aba são as da conta do cookie. Isso já era assim antes desta etapa; o desvio só passa a depender do mesmo estado; (c) a API continua aceitando login, cadastro e pedido de link com sessão ativa: as três são operações públicas, que ignoram o cookie (RS-09, ADR-016), e quem chama a API direto, ou usa outra aba, entra em outra conta por cima da atual, cria conta ou pede link como qualquer visitante; (d) a entrada do histórico de `/entrar` criada quando uma sessão venceu guarda `state.sessaoExpirada`: quem volta a ela pelo botão voltar, ou recarrega essa aba, já com sessão ativa, vê o formulário de login com "Sua sessão terminou por inatividade. Entre de novo para continuar.", porque o desvio não age com essa marca (item 1) | (a) Decisão do usuário (item 13): conferir a sessão no servidor a cada abertura dessas telas seria uma chamada nova. A tela nunca decide acesso (RS-10): a primeira ação protegida responde 401, apaga o cookie (RS-07) e leva ao login com o aviso de sessão terminada e a volta à tela de origem (RF-06 / CA-7, RS-43); o menu continua oferecendo "Sair", que responde 204 também sem sessão válida; na `/nova-senha`, o aviso a mais custa um toque em "Sair" (RS-41); e recarregar a página refaz a consulta da sessão (RF-05 / CA-1). (b) Quem decide é o cookie: cada resposta é a da conta que entrou por último neste navegador, com o usuário, o perfil e o dono conferidos no servidor (RS-06, RS-10, RS-11); nenhuma das duas contas ganha o que não tinha, e recarregar a aba mostra a conta certa. (c) Não há ganho de privilégio: entrar em outra conta pede a senha dela, com o limite de tentativas (RS-03, RS-04); o cadastro e o pedido de link não usam nada da sessão atual e respondem como a um visitante (no pedido de link, RS-36 e RS-38); outro site não consegue disparar essas operações no navegador da vítima, porque as três exigem o token CSRF (RS-08); e recusá-las a quem tem sessão obrigaria as operações públicas a ler o cookie, contra o ADR-016, sem proteger nada. (d) É o comportamento de antes desta etapa, só nesse caso: a tela mostra um formulário, não um dado; entrar por ele troca a conta em memória e descarta o rascunho de outra conta (RS-07) | (a), (b) e (d) Antes de uso real em computador compartilhado, junto com o RR-23 (a saída que falha): avisar as outras abas da saída e da troca de conta, ou conferir a sessão ao abrir essas telas (mecanismo novo, com ADR). (d) Também se o desenho do desvio passar a distinguir a ida forçada da sessão vencida da volta pelo histórico. (c) Se alguma operação pública passar a depender de quem está logado |
| RR-37 | **Entrou em 2026-12-06, por decisão do usuário nos cenários da Fase 6 (item 11 de [`cenarios/fase-6.md`](cenarios/fase-6.md): "registrar o risco residual em `03-seguranca.md`").** O dicionário de sinônimos da busca passa a ligar "BPC", "Bolsa Família", "auxílio", "CadÚnico" e as variações deles ao público "Pessoas de baixa renda": (a) esses nomes são a isca dos golpes mais comuns contra este público, e quem os procura recebe **toda** oportunidade marcada com esse público, tenha ou não relação com o benefício. O público é escolhido pela organização ao publicar, ninguém o confere, e a resposta não diz por que a oportunidade veio (RS-33): a organização falsa só precisa marcar esse público para aparecer diante de quem procura o benefício, e a pessoa pode ler o resultado como "o Tsugira tem o Bolsa Família"; (b) quem digita um desses termos deixa no endereço da busca, no histórico do navegador e no registro de acesso da hospedagem uma palavra que sugere baixa renda e, no caso do BPC, idade ou deficiência (RR-31 b; FI-5) | (a) Decisão do usuário (item 11): são as palavras que este público usa para procurar ajuda, e sem elas a busca responde que nada foi encontrado a quem mais precisa. Só organização aprovada aparece, e sair de `APROVADA` tira tudo das respostas públicas na hora (RS-14); a aprovação é análise humana, com conferências e registro, e a `PENDENTE` que já foi rejeitada mostra a rejeição anterior a quem decide (RS-15); o `ADMIN` vê a edição feita depois da aprovação (RS-48) e remove a oportunidade com registro (RS-50); a oportunidade fictícia da demonstração sai marcada (RS-56); o detalhe mantém o aviso contra golpe (RF-16); e a tela mostra só o nome oficial do público, nunca o termo digitado como rótulo (RS-33): o Tsugira não concede, não cadastra nem consulta benefício. (b) Os termos não são de saúde, religião, etnia nem orientação sexual (RS-33); o texto já ficava no endereço com qualquer palavra, e a aplicação não o escreve em log (RS-33) | (a) Na Fase 7: buscar esses termos no site publicado e conferir cada resultado (Roteiro). Antes de uso real, junto com o RR-34: ordenar pelo campo que casou; se o RF-31 (desejável) for construído, a denúncia avisa o `ADMIN` mais cedo. (b) Junto com o RR-31 (b) |

### Condições para uma implantação pública

**Reescrito em 2026-12-05.** Até aqui esta seção dizia que publicar o sistema na internet estava
fora do escopo e listava o mínimo para isso. A publicação de teste (Fase 8 adiantada,
[ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md)) muda a situação: o sistema vai a
um endereço público, por poucos dias, para a avaliação, com dados fictícios. A tabela diz, para
cada condição, o que a publicação de teste atende, por qual requisito, e o que fica como risco
aceito. **Uso real, por pessoas reais, continua exigindo tudo o que está marcado "não atende".**
As decisões de segurança da publicação estão no
[ADR-043](decisoes/ADR-043-publicacao-de-teste-decisoes-de-seguranca.md).

#### O que a publicação de teste atende

| # | Condição | Na publicação de teste | Onde |
|---|---|---|---|
| 1 | HTTPS em tudo: o cookie do RS-07 é sempre `Secure` e não trafega sem HTTPS | **Atende**, a conferir no primeiro deploy: Netlify e Northflank entregam HTTPS; `FRONTEND_ORIGEM` só com `https`; o proxy repassa para um endereço `https`. O cookie `XSRF-TOKEN` sai sempre `Secure` e `SameSite=Strict` (revisto em 2026-12-05) | RS-07, RS-24, RS-41, RS-54 |
| 2 | Frontend e API no mesmo host: em hosts diferentes, o cookie de sessão não é enviado e o token CSRF não é lido | **Atende**: o navegador só vê o host do Netlify, que repassa `/api/*`; os cabeçalhos `X-Forwarded-*` são ignorados. A API também responde direto no endereço do Northflank | RS-24, RS-54; RR-30 (c) |
| 3 | Chave do token, senha do banco e senhas das contas novas, geradas para o ambiente | **Atende, por roteiro**: nenhum valor do `.env` local é reaproveitado; os segredos só existem na execução, nunca no build; `DB_URL` sem credencial; nenhuma captura de tela das variáveis; segundo fator nas contas do GitHub, do Netlify, do Northflank e do Google | RS-27, RS-29, RS-53; RR-31 (d) |
| 4 | Dados de demonstração desligados | **Não atende, por decisão do usuário** (decisões 5 e 6; a 6, revista na busca ampliada): ficam ligados, com cada oportunidade fictícia marcada (selo "Exemplo fictício" no cartão e aviso no detalhe, junto do local e junto de "Inscrever-se", no lugar do aviso fixo), a linha de site de teste no rodapé e no cadastro, `DEMO_SENHA` só para quem avalia e diferente da senha do `ADMIN`, e restauração escrita | RS-29, RS-56; RR-32 |
| 5 | MySQL acessível só pela aplicação | **Atende, por roteiro** (a conferir no painel): addon sem acesso externo, usuário comum sem privilégio global, nunca o de administração | RS-19; RR-11 |
| 6 | Política de conteúdo e proibição de quadro no servidor que entrega o frontend | **Atende**: cabeçalhos no `netlify.toml`, com teste lendo o arquivo | RS-54; o que sobra do RR-6 |
| 7 | Limite de taxa na borda | **Não atende**: aceito pelo usuário com data, até a entrega; a resposta a um abuso é pausar o serviço | RR-30 (RR-3, RR-17, RR-20) |
| 8 | Nunca o perfil `dev`: nele os links de redefinição vão para o console, e o contrato OpenAPI e a interface do Swagger ficam públicos | **Atende**: a imagem não ativa perfil, e o perfil `dev` com origem que não é local impede o início; fora dele, desde 2026-12-05, `/v3/api-docs` e a interface respondem 401 | RS-42, RS-53, RS-09; ADR-023 |
| 9 | E-mail: credencial própria do ambiente, `FRONTEND_ORIGEM` com `https`, SPF e DKIM no domínio do remetente | **Atende em parte**: senha de app de uma caixa do Gmail usada só para enviar, com prazo de 10 s e trava de formato da origem. SPF e DKIM são os do Gmail, não de domínio próprio (a conferir), e a caixa guarda os enviados | RS-29, RS-41, RS-42; RR-29 |
| 10 | `ADMIN_EMAIL` como caixa real, da equipe, com segundo fator | **Atende, por roteiro**: caixa real, diferente do `CONTATO_EMAIL` e da caixa de envio | RS-29 |
| 11 | Conta `ADMIN` com segundo fator no Tsugira, `ADMIN_EMAIL` que não seja previsível e limite de taxa também no login | **Não atende**: o Tsugira não tem segundo fator, e não há limite na borda. O que há: uma só conta `ADMIN` ativa, senha exclusiva do site, linha no log a cada bloqueio | RS-55, RS-29, RS-04; RR-23, RR-30 (d) |
| 12 | Atrás de um proxy, nenhum limite por IP dentro da aplicação; se voltar, o IP vem só do proxy de confiança | **Atende**: não há limite por IP ([ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)), e nenhum cabeçalho encaminhado é lido | RS-24, RS-38 |
| 13 | (Nova.) A pessoa sabe que o site é de demonstração e onde os dados ficam | **Atende** (revisto na busca ampliada, sem a faixa fixa): selo e aviso em cada oportunidade fictícia, na busca, no detalhe e junto de "Inscrever-se", que seguem o dado; linha de site de teste no rodapé de toda tela e junto do aviso de privacidade dos dois cadastros, enquanto `DEMO_ATIVA=true`; e a frase do aviso de privacidade sobre o lugar dos dados | RS-56, RS-31; RR-32 (d, e, g) |
| 14 | (Nova.) Nenhum dado pessoal no log da hospedagem nem em URL | **Atende**, com teste de log capturado e conferência depois da primeira subida | RS-33; RR-31 (c) |
| 15 | (Nova.) Trocar o `ADMIN_EMAIL` tira o acesso da conta anterior | **Atende** | RS-55; RR-33 |
| 16 | (Nova.) Só o código revisado é publicado | **Atende, por roteiro** (a conferir no painel): só a `main` publica, prévias de PR desligadas, endereço oficial no README | RR-31 (e) |

O teste de vida da hospedagem usa `GET /api/categorias`, que já é público: nenhuma rota nova e
nenhuma biblioteca de monitoramento entram por causa dele, e a lista do RS-09 não ganha par (são
11 no perfil padrão desde a busca ampliada, de 2026-12-05: sem o contrato OpenAPI e sem as
sugestões de cidade).

#### Roteiro: o que só o usuário confere

O que depende de painel ou do site já no ar não tem teste no CI. Quem faz é o usuário, e o
resultado vai para o ADR-037 ou para `08-entrega.md`. Nenhuma senha, chave nem captura de tela
de variável entra nesses arquivos.

1. Antes de criar: segundo fator nas contas do GitHub, do Netlify, do Northflank e do Google;
   segredos novos, gerados para a publicação; três endereços diferentes para `ADMIN_EMAIL`,
   `CONTATO_EMAIL` e a caixa de envio (RS-29).
2. Banco: `SHOW GRANTS FOR CURRENT_USER()` com a credencial da aplicação, saída no ADR-043;
   addon sem acesso externo (RS-19).
3. Primeira subida: o log não tem e-mail nenhum (RS-33); a variável `ADMIN_SENHA` é apagada do
   painel (RS-29).
4. Cabeçalhos e cookie, com `curl -I`: os do RS-54 na página inicial e num caminho interno; os
   do RS-25 em `/api/categorias`; o cookie de sessão com `HttpOnly`, `Secure`,
   `SameSite=Strict` e `Path=/api`; `/v3/api-docs` e `/swagger-ui/index.html` respondendo 401 no
   endereço da API (RS-09). Conferido em 2026-12-06: HSTS com `max-age=31536000;
   includeSubDomains; preload` e `http://` com 301 para `https://` (RS-54). Na Fase 7, estes
   `curl` são refeitos depois do último deploy (F7-10).
5. Proxy e cache (a conferir): duas sessões diferentes recebem, cada uma, os próprios dados em
   `GET /api/usuarios/eu`, e a resposta chega com `Cache-Control: no-store`.
6. Origem forjada: um `POST` direto ao endereço da API, com `Origin` e `X-Forwarded-Host` de
   outro site, responde 403 (RS-24).
7. E-mail: um pedido de nova senha feito no site chega à caixa, e o link abre a página de nova
   senha do próprio site (RS-41, RS-42); depois dos testes, "Enviados" é esvaziado (RR-29).
8. Publicação: só a `main` publica; nenhuma prévia de PR com proxy para a API (RR-31 e).
9. Abuso: como pausar o serviço e como religá-lo (RR-30). Demonstração: como restaurá-la
   (RR-32).
10. Ao encerrar: tirar o site do ar, apagar o banco e os segredos do painel, revogar a senha de
    app e esvaziar "Enviados".
11. **Verificação da Fase 7 no site publicado** (2026-12-06; F7-5 e F7-6;
    [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md)).
    - A rodada adversarial do RS-23 ("nunca 500") roda só local e no CI, contra o
      `tsugira_test`; nunca contra o site.
    - No site, só o percurso feliz, com contas `@example.com` criadas pela própria tela e
      excluídas por ela no fim (o link de redefinição dessas contas nunca sai do backend, RS-42,
      e as inscrições delas saem com a exclusão, RS-32); e, depois do deploy da Fase 7, uma
      única requisição de data extrema (FV-11).
    - Logins com senha secreta (`ADMIN`, demonstração) e todo passo de `ADMIN` são feitos pelo
      usuário, que digita a senha só no site; nenhuma senha é colada na conversa com o
      assistente (RS-29).
    - Capturas só de telas públicas e das contas de teste; nunca das listas do `ADMIN`
      (organizações, usuários) nem das inscrições, que mostram nome e e-mail de quem se
      cadastrou.
    - Até a avaliação, o usuário confere o catálogo publicado: nenhuma oportunidade proibida
      pelo edital (esporte, saúde, religião) nem alterada por quem tem a `DEMO_SENHA` (RS-29,
      RR-32); e a busca por "BPC", "Bolsa Família", "auxílio" e "CadÚnico", com o aviso fixo do
      F7-3 (RR-37).
12. **Depois da avaliação, antes do item 10:** o usuário troca a senha do `ADMIN` publicado por
    "Meus dados", com uma senha nova exclusiva do site e diferente da `DEMO_SENHA`, e registra
    em `08-entrega.md` só a data (RS-55, FV-9); se alguém trocou uma senha ou excluiu uma conta
    da demonstração, ela é restaurada (item 9).

#### O que a publicação muda nos riscos anteriores

- **RR-3, RR-17, RR-18, RR-20** pediam limite de taxa na borda "antes de uma implantação
  pública". A publicação de teste vai ao ar sem ele, por decisão do usuário, com data: RR-30.
- **RR-6** dizia que não havia política de conteúdo no HTML. Desde o RS-54 há, na publicação. O
  que fica: um XSS que passe pela política ainda age dentro da sessão aberta.
- **RR-7**: o bloqueio de conta por senha errada passa a deixar uma linha no log (RS-04).
  Continua em memória, zerando a cada reinício, e a hospedagem reinicia a cada deploy.
- **RR-11**: na publicação, o usuário do banco é o do addon, conferido com `SHOW GRANTS` em
  2026-12-05 (`ALL PRIVILEGES` só em `tsugira`.*, sem privilégio global; ADR-043, RS-19). Ele continua criando e alterando tabelas, e o banco continua sem cifra da aplicação.
- **RR-12** dizia que o contrato OpenAPI era público. Desde 2026-12-05, depois da primeira
  subida, ele só existe no perfil `dev`, que nunca vale na publicação (RS-09, ADR-023).
- **RR-15**: deixou de valer a parte do cookie `XSRF-TOKEN` sem `Secure` atrás do proxy: desde
  2026-12-05 ele sai sempre `Secure` e `SameSite=Strict` (RS-24). O resto do RR-15 não muda.
- **RR-22 (b), RR-24 (c), RR-25 (a)** pediam, antes de uma implantação pública, um usuário de
  banco sem `UPDATE` nem `DELETE` nos históricos. Não entra na publicação de teste: os dados
  são fictícios, e há uma só conta `ADMIN` (RS-55).
- **RR-23** pedia segundo fator para o `ADMIN` e `ADMIN_EMAIL` que não fosse previsível. O
  segundo fator não entra; o endereço é dedicado ao projeto, e a credencial só vai a quem
  avalia (RS-29).

## 7. O que estes requisitos pedem às próximas fases

**Fase 3 (UML).**

- `Usuario` guarda a data de criação da conta (RS-31). Cada decisão de aprovar ou rejeitar vira um
  registro do histórico de decisões, com data, autor e motivo (RS-15). A Fase 3 define o destino
  desse histórico quando a organização exclui a conta (RF-27); ele não guarda dado pessoal do
  responsável. Revisto na fatia 2 (2026-12-03): o registro da aprovação guarda também as
  conferências, em tabela filha, e a observação; o histórico ganha a operação de leitura do
  `ADMIN`, que entra nos diagramas antes do código; e a observação, por ser texto livre, só não
  guarda dado pessoal do responsável se o aviso do RS-30 for seguido (RR-22). O destino do
  histórico na exclusão da conta foi decidido pelo usuário em 2026-12-03: fica, e o `ADMIN`
  continua lendo ([ADR-036](decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md)).
- A edição do perfil da organização trata o `nome` conforme o status: editável enquanto `PENDENTE`
  ou `REJEITADA`; depois de `APROVADA`, outro nome responde 400 e o campo aparece bloqueado na
  tela, com a explicação (RS-35).
- Os DTOs de cadastro têm o campo de aceite (RS-31) e os limites novos do RS-16.
- Os diagramas de sequência mostram: o login gravando o cookie e a recuperação da sessão ao
  recarregar a página (RS-07); a obtenção do token CSRF antes do primeiro `POST` (RS-08); os
  caminhos 401, 403 e 429; a conferência do usuário a cada requisição (RS-06).
- O contador de tentativas (RS-04) e a criação do `ADMIN` na inicialização (RS-29) são código de
  produção: precisam de diagrama como qualquer outro método.
- Decidir o que acontece quando uma operação pública chega com um cookie de sessão inválido: ou a
  operação pública ignora o cookie, ou a resposta 401 apaga o cookie e o `apiClient` repete a
  chamada uma vez. A navegação pública não pode travar por causa de uma sessão vencida.
- A data de nascimento da conta `ADMIN`, que não passa pelo cadastro público: vem do ambiente ou
  fica vazia. A regra de idade do RS-34 vale para todo cadastro.

**Fase 4 (arquitetura).**

- Variáveis de ambiente do `.env.example`, fixadas na Fase 4 (lista completa em
  [05-arquitetura.md](05-arquitetura.md)).

| Variável | Para quê | Requisito |
|---|---|---|
| `DB_URL`, `DB_TEST_URL`, `DB_USER`, `DB_PASSWORD` | conexão com o MySQL (já definidas no ADR-002) | RS-19 |
| `JWT_SECRET` | chave de assinatura do token, com 32 bytes ou mais | RS-05, RS-27 |
| `FRONTEND_ORIGEM` | única origem aceita pelo CORS | RS-24 |
| `ADMIN_EMAIL`, `ADMIN_SENHA` | conta `ADMIN` criada na inicialização | RS-29 |
| `DEMO_ATIVA`, `DEMO_SENHA` | liga os dados de demonstração (padrão: desligado) e a senha das contas deles | RS-29 |
| `CONTATO_EMAIL` (PR 4) | e-mail de contato da equipe na página "Ajuda"; não é segredo e chega ao frontend no build, pelo prefixo `CONTATO_`. Desde a fatia 6, lida também pelo backend, só para a trava de inicialização: diferente de `ADMIN_EMAIL` e, fora do perfil `dev`, obrigatória | RS-27, RS-29 |

- A coluna do e-mail é comparada de forma exata, sem ignorar acento (RS-16): resolvido com
  `utf8mb4_bin` e `chk_usuario_email_minusculo` em `er.md`.
- A rota de exclusão da conta leva a senha no corpo (RS-33). O código 429 entra nas convenções da
  API (RS-04).
- O job `seguranca` do `ci.yml` ganha o passo do OSV-Scanner, e o `dependabot.yml` ganha `maven` e
  `npm` (RS-28). As imagens do gitleaks e do OSV-Scanner são fixadas em uma versão, em vez de
  `latest`.
- O comando do OSV-Scanner precisa resolver as dependências transitivas do Maven: a maior parte
  das bibliotecas vem pelo Spring Boot, não pelo que o `pom.xml` declara. A Fase 4 fixa o comando,
  e a primeira fatia valida que a varredura alcança dependências transitivas (RS-28, ADR-011).
- Frontend e API no mesmo host (RS-24): o frontend chama a API por caminho relativo, e o proxy de
  desenvolvimento do Vite encaminha para o backend. Servir os dois em hosts diferentes não é uma
  opção: o cookie de sessão não seria enviado e o token CSRF não seria lido.
- Validar na primeira fatia que o login funciona em `http://localhost` no Chrome e no Firefox, com
  o cookie `Secure` (RS-07). Outros navegadores não foram conferidos.
- A interface do Swagger, ligada só no perfil `dev`, envia o token CSRF
  (`springdoc.swagger-ui.csrf.enabled=true`, ADR-023). Desde 2026-12-05, o contrato OpenAPI também
  só existe no perfil `dev` (RS-09).
- Os dados de demonstração não podem ser SQL puro com hash fixo: o hash é calculado ao carregar,
  com a senha do ambiente (RS-29).

**Planejamento e diagramas das lacunas (2026-12-02): o que falta.** Os diagramas de F11 e F12, o
modelo, a cadeia de segurança, a lista pública do RS-09 (13 pares, com as sugestões de cidade e a consulta de senha vazada), a
dependência `spring-boot-starter-mail`, as variáveis de SMTP e as migrações já estão nos
diagramas, em `05-arquitetura.md` e em `06-rastreabilidade.md`, e o `01-visao.md` já traz a
recuperação de senha no escopo. Fica para a construção:

- Conferir na documentação oficial da biblioteca antes de usar: a execução assíncrona do Spring e a fila do executor
  (RS-36), as propriedades de TLS do envio de e-mail (RS-42) e a navegação do React Router que
  troca a entrada do histórico (RS-41).
- Validar à mão na fatia 6: o link aberto a partir de um cliente de e-mail de verdade (alguns
  reescrevem os links, e o fragmento precisa chegar inteiro); o perfil `dev` escrevendo o link no
  console.

**Correções do portão de qualidade (2026-12-02): o que esta revisão pede a outros documentos.**

- `02-requisitos.md` (editado em paralelo pela análise de requisitos): RF-31 / CA-7 passa a dizer que
  a denúncia pendente de oportunidade removida pela organização, ou de organização que excluiu a
  conta, continua `PENDENTE`, entre as pendentes, com a observação, e o CA-14 diz que o `ADMIN`
  só a arquiva (RS-45); a página "Ajuda" com `CONTATO_EMAIL` é o RF-32 (RS-27). Já feito pela
  análise de requisitos.
- Diagramas: UC-08 deixa de arquivar as pendentes da organização
  (`arquivarPendentesDaOrganizacao` sai do UC-08, do `DenunciaRepository` e de `classes.md`);
  UC-18 só fecha as pendentes quando quem remove é o `ADMIN`; `er.md` (exclusão de `ORGANIZACAO` e
  remoção com denúncia pendente) e `Denuncia.decisor` em `classes.md` (nulo só enquanto
  `PENDENTE`); UC-40 com a observação e sem filtrar oportunidade removida; UC-41, com a
  oportunidade já removida: arquivar responde 200, e retirar responde 409 "Esta oportunidade já
  saiu do ar. Arquive a denúncia." sem gravar nada, nunca 404 (RF-31 / CA-14); UC-36 troca
  "depois de a resposta ser liberada" por "fora da requisição" e mostra a fila de capacidade fixa
  (RS-36).
- `05-arquitetura.md`: `CONTATO_EMAIL` na lista de variáveis, com `envDir` e `envPrefix` do
  `vite.config.js` (conferir na documentação oficial da biblioteca antes do código), e o passo do CI que confere o bundle
  (RS-27); o executor com 2 threads, fila de 100 e política de descarte (RS-36), fixado pela
  modelagem UML; a trava da PL-13 (RS-29).
- `06-rastreabilidade.md`: a linha do RS-45.

**PR de senhas (2026-12-02): o que pede a outros documentos.** Este documento não os edita.

- `02-requisitos.md` (editado em paralelo pela análise de requisitos): a regra "Senha" do
  vocabulário e os critérios de RF-01, RF-03, RF-04 e RF-05 com o conjunto de caracteres, o
  símbolo e as mensagens do RS-02, inclusive a regra de espaço, acento e outro caractere; o aviso do
  RS-47 na fatia 6.
- Diagramas: `classes.md` (`@SenhaValida` com a regra e as mensagens novas; `PasswordEncoder` com
  custo 12); UC-01 (lista de regras, aviso de caractere, medidor carregado sob demanda, copiar e
  recortar impedidos); UC-03 (o caractere fora do conjunto no mesmo ramo da senha acima de 72
  bytes, e o aviso na tela antes do envio); UC-07 e UC-08 (o mesmo na senha atual, com o aviso
  imediato). Os diagramas da troca e da redefinição (fatia 6) ganham o medidor, a lista e o aviso
  de caractere; o da redefinição, também a comparação com o hash só ao gravar e o aviso levado ao
  login (RS-47). Onde roda a consulta ao serviço do RS-47 foi decidido depois, no teste do PR
  (backend, PS-9; bloco seguinte).
- `05-arquitetura.md`: os pacotes do medidor na lista de dependências do frontend (quatro, desde o
  teste do PR), com versão fixada, e os ADR-031 a ADR-033 na lista de decisões.
- `06-rastreabilidade.md`: as linhas de RS-01, RS-02, RS-03, RS-29, RS-32, RS-46 e RS-47, com os
  testes desta revisão.
- `.env.example`: o comentário de `ADMIN_SENHA` e de `DEMO_SENHA` com a regra nova (maiúscula,
  minúscula, número e símbolo, sem acento nem espaço).
- **Composição revista na aprovação (2026-12-02):** a troca de "letra, número e símbolo" por
  "maiúscula, minúscula, número e símbolo" alcança o que já foi escrito com a regra anterior. Em
  `02-requisitos.md`, a análise de requisitos já alinhou o vocabulário e RF-01 / CA-7, CA-9 e
  CA-15. Faltam: `classes.md` (`@SenhaValida` e o `AdminInicializador`); UC-01 (as senhas aceitas
  `abcdef1!`, `abcdef1_` e `abcdef1-` passam a `Abcdef1!`, `Abcdef1_` e `Abcdef1-`, e a mensagem
  de composição); UC-03 ("senha antiga sem símbolo" vale para toda senha fora da composição);
  UC-37 (a mensagem de composição); `05-arquitetura.md` (o que o PR de senhas muda no endpoint 3,
  no `SenhaValidaValidator` e no `AdminInicializador`); `06-rastreabilidade.md` (RF-29 / CA-6 com a
  mensagem nova e os casos novos do RS-02 e do RS-29). Os nomes dos testes não mudam.
- Conferir na documentação oficial antes do código: o carregamento sob demanda do Vite, os pacotes
  do zxcvbn-ts e o tempo limite do cliente HTTP do Spring (RS-47).

**Teste do PR de senhas (2026-12-02): o que pede a outros documentos.** Este documento não os
edita.

- `02-requisitos.md` (editado em paralelo pela análise de requisitos): RF-01 / CA-9, CA-12, CA-18
  e CA-19, RF-04 / CA-9 e RNF-09 / CA-5 já seguem estas decisões. Falta alinhar a "Senha atual" de
  RF-05 / CA-9, que diz "como o login" e mostra só o aviso de caractere, ao login, que agora
  mostra também o de senha longa (PS-15, decidido).
- Diagramas: UC-01 ganha a consulta ao sair de "Senha" (tela → `apiClient` →
  `POST /api/auth/senha/vazamento` → `AuthController.consultarVazamento` →
  `VazamentoSenhaService` → serviço externo), com os ramos de senha fora da regra (400, sem
  consulta), de falha do serviço (`vazada: false`; revisto na PS-19: 503) e de resposta descartada por senha já mudada;
  o colar bloqueado em "Confirmar senha" e o aviso imediato de senha longa. `classes.md`: o método
  no `AuthController`, o `VazamentoSenhaService`, os DTOs `VazamentoSenhaRequest` (só `senha`,
  com `@SenhaValida`) e `VazamentoSenhaResponse(boolean vazada)`, e a contagem de operações
  públicas de 12 para 13 pares. UC-02 (fatia 2), UC-07 e UC-37 (fatia 6) repetem a chamada da
  tela. Os nomes de classe e de método são a proposta já registrada em `06-rastreabilidade.md`; o
  diagrama pode trocá-los, e este documento acompanha.
- `05-arquitetura.md`: o endpoint novo na lista, público; o `RestClient` com 2 segundos para
  conectar e para ler, sem dependência nova; os quatro pacotes do medidor, com versão fixada.
- `06-rastreabilidade.md`: as linhas de RS-02, RS-08, RS-09, RS-33, RS-46 e RS-47, com os testes
  desta revisão; a pendência sobre onde roda a consulta do RS-47 sai, decidida (PS-9).

**Consulta na pausa (2026-12-02, PS-16): o que pede a outros documentos.** Este documento não os
edita.

- `02-requisitos.md`: RF-01 / CA-19 com os dois momentos da consulta, a regra de uma consulta por
  senha e o balão; o critério do motivo do medidor (CA-20) dizendo que ele some com o balão; o
  mesmo para RF-03 (fatia 2), RF-05 e RF-29 (fatia 6).
- Diagramas: UC-01 com o hook `useConsultaDeVazamento` entre a tela e o `apiClient`, a contagem
  de 500 ms, a saída do campo, os ramos "senha já no mapa" (sem chamada) e "resposta de senha
  antiga" (vai para o mapa, sem mudar a tela); UC-02, UC-07 e UC-37 usam o mesmo hook.
  `classes.md` (ou o mapa de componentes do frontend): o hook novo e quem o usa.
- `05-arquitetura.md`: o hook na estrutura do frontend, sem dependência nova (temporizador e mapa
  da própria plataforma).
- `06-rastreabilidade.md`: o RR-21 e os testes renomeados e novos do RS-46 e do RS-47: "RS-46:
  digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa" e os testes (a) a (i)
  do RS-47.

**Falha da consulta e aviso de privacidade (2026-12-02, PS-17 e PS-18): o que pede a outros
documentos.** Este documento não os edita.

- `02-requisitos.md`: RF-01 / CA-19 com a nova tentativa depois de falha e RF-01 / CA-6 com o
  texto novo do aviso (já atualizados pelo usuário); o mesmo para RF-03 (fatia 2), RF-05 e RF-29
  (fatia 6), onde repetirem a regra ou o aviso.
- Diagramas: UC-01 com o hook guardando no mapa só os resultados vindos da operação, a contagem
  de tentativas por senha e os ramos "consulta pendente da mesma senha" (sem chamada), "falha com
  menos de duas tentativas" (sem resultado, nova chamada permitida na pausa ou na saída do campo)
  e "segunda falha" (sem chamada); os ramos que hoje dizem que a falha fica no mapa como "não
  vazada" saem. UC-02, UC-07 e UC-37 acompanham, pelo mesmo hook.
- `06-rastreabilidade.md`: o teste (e) do RS-47 renomeado ("RS-47: depois de falha, a mesma
  senha é consultada de novo uma única vez"), o teste novo do RS-31 ("RS-31: o aviso de
  privacidade lista só nome, e-mail e data de nascimento, sem a senha nem a consulta de
  vazamento") e o RR-21 como aceito pelo usuário.

**Serviço fora do ar responde 503 (2026-12-02, PS-19): o que pede a outros documentos.** Este
documento não os edita.

- `02-requisitos.md`: onde RF-01 / CA-19 (e, nas fatias 2 e 6, RF-03, RF-05 e RF-29) disser
  que, com o serviço fora do ar, a operação responde "não vazada", passa a dizer 503 com a
  mensagem fixa, tratado pela tela como falha (sem aviso, uma nova tentativa).
- Diagramas: UC-01 com `VazamentoSenhaService.consultarVazamento` lançando
  `ConsultaDeVazamentoIndisponivelException` nos quatro casos de falha, o `ApiExceptionHandler`
  convertendo em 503 e o hook tratando o 503 como falha (sem resultado no mapa, contando a
  tentativa); o ramo "falha do serviço → `vazada: false`" sai. `classes.md`: a exceção nova e o
  método novo do `ApiExceptionHandler`, que existem no diagrama antes do código. UC-02, UC-07 e
  UC-37 acompanham.
- `05-arquitetura.md` e o contrato OpenAPI: a operação passa a ter a resposta 503, em
  `application/problem+json`, ao lado das respostas que já tem.
- `06-rastreabilidade.md`: os testes renomeados do RS-47 ("RS-47: tempo esgotado, conexão
  recusada, status diferente de 200 ou linha fora do formato lançam a exceção de consulta
  indisponível" e "RS-47: serviço fora do ar responde 503 com o detalhe fixo, sem dados") e o
  caso do 503 nos testes de página (e) e (h).

**Link completado na tela (2026-12-03, fatia 2): o que pede a outros documentos.** Este documento
não os edita.

- `02-requisitos.md`: a regra "Link" do vocabulário, RF-03 / CA-3 e RF-11 / CA-5 já seguem a
  decisão. Falta dizer, na regra "Link", que "sem protocolo" é o texto sem `:` (LK-1), para
  `exemplo.org:8443` não ser lido como endereço a completar, e incluir a recusa do `@` antes da
  primeira `/` (LK-4), na regra e nos critérios RF-03 / CA-3 e RF-11 / CA-5.
- Diagramas: a mensagem antiga, única, sai de `classes.md` (campo `link`), do UC-02 (400 em
  `campos.organizacao.link`) e do UC-15 (400 em `campos.link`), que passam a trazer as duas
  mensagens e o valor que leva a cada uma; o ramo "link que não é https" de UC-02, UC-14, UC-15 e
  UC-17 acompanha. Os mesmos quatro ganham o passo da tela: completar ao sair do campo e antes do
  envio, e recusar sem chamar a API. Se a completação virar função ou componente compartilhado,
  ele entra no diagrama antes do código.
- `05-arquitetura.md`: o ADR-034 na lista de decisões. Nenhuma dependência nova: o Java e o
  navegador já sabem ler um endereço.
- `06-rastreabilidade.md`: a linha do RS-21 com os dois testes de Controller e os dois de
  Componente novos; o teste "RS-21: responde 400 para link que não é https" deixa de existir com
  esse nome.
- `.claude/skills/security-baseline/SKILL.md`: na linha "XSS", a completação da tela (só texto
  sem `:` e sem `@`), a recusa do `@` antes da primeira `/` e as duas mensagens; o ADR-034 entre
  os ADRs da fonte de verdade.

**Cenários antecipados da fatia 2 (2026-12-03): o que pede a outros documentos.** Este documento
não os edita.

- `02-requisitos.md`: em RF-08, a quarta conferência (vocabulário e CA-19), o campo `versao` no
  corpo da aprovação e o critério do 409, a consulta de análise com o e-mail "não confirmado", o
  aviso de nome repetido, com o texto, o aviso "Editada depois da aprovação em dd/mm/aaaa", o
  destaque do nome do servidor e a cópia dos dados no histórico (CA-17); em RF-07, toda edição
  aceita grava `editadoEm`; em RF-27 / CA-6, a exceção do ADR-036; em RF-04 / CA-12, o texto novo
  e o aviso que não some ao navegar; na tabela de RF-06, a linha da consulta de análise, só
  `ADMIN`; em RF-03, a frase do aviso de privacidade (CN-7, fechada em 2026-12-04: o texto do
  PR #23 já a atende, e nada muda lá).
- Diagramas, antes do código: `Organizacao` com a versão (`@Version`) e `editadoEm`;
  `DecisaoOrganizacao` com a cópia; `ConferenciaAprovacao` com o quarto valor; `AprovacaoRequest`
  com `versao`; a consulta de análise como operação nova, com caso de uso e DTO de saída
  próprios (o único com o e-mail do responsável) e a consulta de nome repetido no repositório;
  UC-26 com o 409 pelos dois caminhos (versão comparada e falha na gravação) e a janela que
  recarrega e desmarca as conferências; UC-14 gravando `editadoEm`; UC-43 com a cópia na
  resposta (o 200 para organização sem responsável já está lá, pelo `existsById`); UC-25 com
  `editadoEm` e o aviso; UC-34 aprovando com a `versao` lida. Em `er.md`: as colunas novas de
  `organizacao` e de `decisao_organizacao` e o valor novo de `decisao_conferencia.conferencia`,
  na mesma migração, que não preenche a cópia de registro antigo.
- `05-arquitetura.md` e o contrato OpenAPI: o ADR-036 na lista de decisões; a resposta 409 da
  aprovação; a operação nova. Nenhuma dependência nova: `@Version` é do JPA, e o nome do servidor
  em ASCII vem do `URL` do navegador.
- `06-rastreabilidade.md`: a linha nova do RS-48 e os testes novos e renomeados de RS-15, RS-21,
  RS-22, RS-32 e RS-34.
- `.claude/skills/security-baseline/SKILL.md`, depois de aprovados estes requisitos: na linha
  "Verificação", as quatro conferências, a `versao` com o 409, a cópia em cada decisão e o RS-48;
  na linha "Exposição de dados", o e-mail do responsável só na consulta de análise; na linha
  "XSS", o nome do servidor em ASCII na análise do `ADMIN`; o ADR-036 entre os ADRs da fonte de
  verdade; e, na primeira linha, "RS-01 a RS-35", que já estava desatualizado.

**Cenários antecipados da fatia 3 (2026-12-03): o que pede a outros documentos.** Este documento
não os edita.

- `02-requisitos.md`: RF-09 já traz os critérios (CA-7 e CA-10 a CA-17, escritos em paralelo).
  Falta conferir com este documento: a remoção como `POST /api/categorias/{id}/remocao`, também
  na tabela de RF-06; o teto de 200 caracteres no nome bruto e a mensagem dele (RS-16); a lista
  completa de caracteres do RS-16, de que a de CA-14 é um resumo (faltam U+200E, U+200F, U+061C e
  os preenchimentos do hangul); a renomeação para o mesmo nome (CA-18, CT-2); e, no
  vocabulário, a linha de `Categoria` com a normalização e a letra.
- Diagramas, antes do código: a entidade do registro e a lista de ações (`CRIADA`, `RENOMEADA`,
  `REMOVIDA`); o repositório dela, só com gravação; UC-28, UC-29 e UC-30 com o id do usuário da
  sessão chegando ao service, o registro gravado na mesma transação, a gravação com
  `saveAndFlush` e a conversão da recusa da chave única em 409; UC-30 com a rota nova, o corpo
  com `motivo` e o 400; o DTO de renomear e o de remover com `motivo`; o `nome` com o teto de 200
  no DTO e a função de normalização, uma só, chamada depois da validação; a chamada do frontend
  (`post` no lugar de `delete`). Em `er.md`: a tabela `decisao_categoria`, sem chave estrangeira
  para `categoria`, na regra "só recebem `INSERT`", e a linha "Remover categoria" de "O que é
  apagado", dizendo que os registros ficam. O número da migração é da etapa de banco:
  `05-arquitetura.md` já reserva a V3 para a fatia 4.
- `05-arquitetura.md`: na tabela de endpoints, o 20 passa a `POST /api/categorias/{id}/remocao`,
  com RS-06, RS-08, RS-09, RS-10, RS-12, RS-16 e RS-49, e o 18 e o 19 ganham RS-12, RS-23 e
  RS-49; na fatia 3, a lista de RS passa a RS-06, RS-08 a RS-10, RS-12, RS-16, RS-17, RS-20,
  RS-22, RS-23, RS-26 e RS-49, e a linha "Banco" ganha a migração. Nenhuma dependência nova: a
  normalização usa as classes de caracteres do próprio Java, confirmadas na documentação antes
  do código.
- `06-rastreabilidade.md`: a linha nova do RS-49; os testes novos do RS-10, do RS-12, do RS-16,
  do RS-17, do RS-22 e do RS-23; as linhas de RF-09 / CA-10 a CA-17.
- `.claude/skills/security-baseline/SKILL.md`, depois de aprovados estes requisitos: na linha
  "Verificação", o registro das ações de categoria e o RS-49; na linha "Validação", o teto no
  valor bruto antes de normalizar, a normalização em tempo linear e as regras do nome da
  categoria; na linha "CSRF", a remoção de categoria como `POST`.

**Cenários antecipados da fatia 4 (2026-12-03): o que pede a outros documentos.** Este documento
não os edita. Conferido no mesmo dia: `02-requisitos.md` já traz o que o primeiro item pede
(regras "Cidade", "Texto normalizado", "Chave de comparação" e "Prazo e início"; RF-03 / CA-13,
RF-07 / CA-6, RF-08 / CA-21, RF-09 / CA-20, RF-11 / CA-10 a CA-17, RF-12 / CA-3, RF-13 / CA-7 a
CA-10, RF-14 / CA-6, RF-15 / CA-13, RF-16 / CA-10 e RF-18 / CA-1 a CA-5), e este documento foi
alinhado a ele. **Falta lá uma coisa só:** em RF-18 / CA-1, a dica contra dado pessoal de
terceiros junto do campo "Motivo" (RS-30, CO-9). Aos diagramas, além da lista abaixo: as duas
chaves (a da categoria, só letras, e a de comparação, com letras e números) sem os passos comuns
copiados; a troca do U+2019 por U+0027 na cidade, antes de gravar e no valor do filtro e do
termo das sugestões; e, em `er.md`, a restrição única que resolve a corrida do título entre as
oportunidades não removidas da mesma organização (RF-11 / CA-13).

- `02-requisitos.md`: em RF-14 e RF-18, a rota `POST /api/oportunidades/{id}/remocao`, o motivo
  obrigatório do `ADMIN` (10 a 500 caracteres) e o 400; a mesma rota na tabela de RF-06; RF-12 /
  CA-3, que hoje diz que a oportunidade removida não aparece, com a exceção da removida pelo
  `ADMIN` e o texto "Removida pelo administrador em dd/mm/aaaa. Motivo: <motivo>."; em RF-11 e
  RF-13, a normalização, a regra da cidade, o teto de 1 ano, o 409 de título repetido, com o
  texto que cita o título, e o 400 de `categoriaId` na corrida; em RF-13, o 409 da trava com
  inscrição aceita (fatia 5); em RF-16, "Atualizada em dd/mm/aaaa" e o destaque do link; em
  RF-03 e RF-07, o nome normalizado, e em RF-07 / CA-6, a comparação pela chave, com o nome
  gravado sem mudar; em RF-08, o aviso de nome repetido pela chave; RF-09 / CA-7 valendo também
  na corrida; em RF-15, o 400 com `campos`; e o vocabulário (`Oportunidade`, `Organizacao`) com
  as regras novas.
- Diagramas, antes do código: a entidade do registro (`decisao_oportunidade`), a lista de ações,
  hoje só `REMOVIDA`, e o repositório dela, só com gravação; UC-18 com a rota nova, o corpo
  opcional, o id e o perfil do usuário da sessão chegando ao service, o registro na mesma
  transação e o 400 do `ADMIN` sem motivo; UC-16 com a oportunidade removida pelo `ADMIN`, a
  data e o motivo, e o DTO de saída sem campo para o autor; UC-15 e UC-17 com a normalização
  depois da validação, a consulta do título de mesma chave pela organização da sessão, o teto
  de 1 ano, `criadaEm` e `editadaEm`, a gravação enviada ao banco dentro da operação e a
  conversão da recusa da chave estrangeira; UC-17 com a trava de local, início e modalidade
  (contrato agora, código na fatia 5); UC-30 com a exclusão enviada ao banco dentro da operação
  e o 409; UC-02 e UC-14 com o nome normalizado depois da validação (o aparo sai do construtor
  do `OrganizacaoRequest`) e, no UC-14, a comparação pela chave sem gravar o nome; a consulta de
  análise com a chave dos dois lados; UC-11 com as datas na resposta; o tratador global com o
  caso de parâmetro inválido; a chamada do frontend (`post` no lugar de `delete`); e a função
  de normalização e a de chave, se o diagrama as tirar do `CategoriaService`. Em `er.md`,
  `classes.md`, UC-18 e UC-41, a frase "a oportunidade não guarda data de remoção (opção (a))"
  passa a dizer que a data fica no registro. Em `er.md`: `decisao_oportunidade` na regra "só
  recebem `INSERT`", com o autor sem chave estrangeira para `usuario`; as colunas `criada_em` e
  `editada_em`; e, se houver coluna de chave, as linhas antigas preenchidas pela mesma função da
  aplicação, não por SQL aproximado. Atenção aos nomes: `editadaEm` é da oportunidade e é
  público; `editadoEm` é da organização e não é.
- `05-arquitetura.md` e o contrato OpenAPI: o endpoint 25 passa a
  `POST /api/oportunidades/{id}/remocao`, com RS-06, RS-08 a RS-12, RS-16, RS-22 e RS-50; os
  endpoints 23 e 24 ganham RS-23 e RS-48, e as respostas 409; o 22 ganha RS-48; o 21 e o 35,
  RS-23; a lista de RS da fatia 4 ganha RS-17, RS-20, RS-23, RS-30, RS-32, RS-35, RS-48 e RS-50;
  a migração V3 com a tabela e as colunas novas. Nenhuma dependência nova.
- `06-rastreabilidade.md`: a linha nova do RS-50 e os testes novos de RS-10, RS-12, RS-16,
  RS-17, RS-20, RS-21, RS-22, RS-23, RS-30, RS-32, RS-35 e RS-48; os do RS-48 marcados "fatia 5"
  ficam pendentes até lá; a frase da opção (a).
- `.claude/skills/security-baseline/SKILL.md`, depois de aprovados estes requisitos: "RS-01 a
  RS-50" na primeira linha; na linha "Verificação", o registro da remoção de oportunidade
  (RS-50), a comparação pela chave no RS-35 e no RS-48, as datas da oportunidade e a trava com
  inscrição aceita; na linha "Validação", os campos normalizados, a regra da cidade, o teto de 1
  ano e o 409 de título repetido; na linha "XSS", o destaque do link no detalhe; na linha
  "Exposição de dados", as datas no detalhe, a data e o motivo da remoção só para a dona,
  `campos` em parâmetro inválido e a conversão da recusa da chave estrangeira; na linha "CSRF",
  a remoção de oportunidade como `POST`; na linha "LGPD", a dica da descrição e do local.

**Aceites e cenários antecipados da fatia 5 (2026-12-04): o que pede a outros documentos.** Este
documento não os edita.

- `02-requisitos.md`: em RF-19 e RF-21 e no vocabulário (`Inscricao`), a mensagem sem caracteres
  invisíveis e a vazia gravada como ausente (RS-16); em RF-20 / CA-3, o texto novo e a resposta
  sem local, início nem modalidade (RS-22); em RF-20, o aviso de edição depois da inscrição, e
  que ele não aparece com a oportunidade indisponível (RS-48); em RF-23, o aviso fixo da lista
  de inscritos (RS-30).
- Diagramas, antes do código: UC-21 e UC-23 com o teto no DTO e a retirada dos invisíveis depois
  da validação, pela função da descrição, e a mensagem vazia gravada como nula; UC-22 e
  `InscricaoResponse` com `oportunidadeEditadaEm` e os três campos nulos quando a oportunidade
  está indisponível.
- `06-rastreabilidade.md`: os testes novos de RS-16, RS-22, RS-30 e RS-48; as menções ao aceite
  do RR-23 (CN-9) e à CN-7, que deixaram de estar em aberto. `ESTADO.md`: a linha "RR-23, CN-7 e
  RR-25: aguardam aceite".
- `.claude/skills/security-baseline/SKILL.md`: na linha "Validação", a mensagem da inscrição; na
  linha "Exposição de dados", os três campos nulos com a oportunidade indisponível; na linha
  "Verificação", o aviso de edição depois da inscrição; na linha "LGPD", o aviso da lista de
  inscritos. Nenhuma dependência, migração nem variável nova.

**Publicação de teste (2026-12-05): o que pede a outros documentos e à construção.** Este
documento não os edita.

- `02-requisitos.md`: em RNF-08, o aviso fixo "Site de demonstração: as oportunidades são
  fictícias." enquanto `DEMO_ATIVA=true` (decisão 6; trocado na busca ampliada pela marca do
  RS-56, no último bloco desta seção); em RF-01 e RF-03, a frase nova do aviso
  de privacidade (RS-31); em RF-25, os filtros de situação e de perfil, a busca e os limites do
  termo (RS-16), com o padrão `ATIVAS`; em RF-01 / CA-4 ou no UC-33, os casos do RS-55.
- **O sinal de demonstração para a tela** não abre operação pública nova nem variável com
  prefixo de segredo: o RS-09 continua com 13 pares, e só o prefixo `CONTATO_` chega ao build
  do frontend (RS-27). `DEMO_ATIVA` não é segredo: pode ir como um campo de verdadeiro ou falso
  numa resposta pública que já existe. A forma é do contrato; se ele precisar de operação
  pública nova, o RS-09 muda antes (PT-12).
- Diagramas, antes do código (regra 3): UC-33 com a ordem do RS-55 (conferências, conta atual,
  desativação das outras, registros, uma transação) e com as travas novas do RS-29 e do RS-41;
  UC-31 com os filtros, a busca e a rota que o contrato escolher (RS-33); `er.md` e a migração
  nova, que só tira a obrigação da coluna do autor em `decisao_usuario` (RS-51, RS-55).
- `05-arquitetura.md` e `.env.example`: `server.forward-headers-strategy=none` nos dois
  `application.properties` (RS-24); os três prazos do SMTP (RS-42); o `Dockerfile`, o
  `.dockerignore` e o passo do CI (RS-53); o `netlify.toml` (RS-54); o Dependabot para a imagem
  (RS-28, RS-53); as regras novas de `FRONTEND_ORIGEM`, `DEMO_SENHA`, `SMTP_USER` e
  `EMAIL_REMETENTE`. Nenhuma biblioteca nova e nenhuma variável nova.
- `06-rastreabilidade.md`: as linhas novas de RS-53, RS-54 e RS-55 e os testes novos listados
  na [seção 4](#4-rastreabilidade).
- `08-entrega.md` e README: o [roteiro](#condições-para-uma-implantação-pública), o endereço
  oficial e o procedimento do `/gate` com outro `ADMIN_EMAIL` (RS-55), sem senha nenhuma.
- Conferir na documentação oficial, antes do código, tudo o que está marcado "a conferir": no
  Spring Boot, o padrão da estratégia de cabeçalhos encaminhados e o que `none` desliga, e o
  atributo `Secure` do cookie `XSRF-TOKEN`; no Hibernate, o registrador que escreve o erro de
  SQL; no Jakarta Mail, as três propriedades de prazo; no Netlify, a ordem das regras, em quais
  respostas os cabeçalhos do arquivo são aplicados, o cache das respostas repassadas e as
  prévias de PR; no Northflank, os privilégios do usuário do addon, o acesso externo, a
  retenção do log, a saída pela porta 587 e como pausar o serviço; no Gmail, a senha de app, a
  cópia em "Enviados" e a cota de envio.
- `.claude/skills/security-baseline/SKILL.md`, depois de aprovados estes requisitos: "RS-01 a
  RS-55" na primeira linha, com os ADR-042 e ADR-043; na linha "Login", a linha fixa do
  bloqueio; na linha "Banco", o usuário do addon e o `SHOW GRANTS`; na linha "CORS e
  cabeçalhos", `forward-headers-strategy=none` e o `netlify.toml` (RS-54); na linha "Abuso", a
  lista de usuários com filtros; na linha "Segredos", as travas de `DEMO_SENHA` e da caixa de
  envio, a conta `ADMIN` única (RS-55) e a imagem (RS-53); na linha "LGPD", a frase nova do
  aviso, o termo de busca fora da URL e a chave única fora do log; na linha "Exposição de
  dados", o formato de `FRONTEND_ORIGEM`.

**Contrato OpenAPI só no perfil `dev` (2026-12-05): o que pede a outros documentos e à
construção.**

- Código: `springdoc.api-docs.enabled=false`, `springdoc.swagger-ui.enabled=false` e
  `spring.jpa.open-in-view=false` nos dois `application.properties` (principal e de teste);
  `springdoc.api-docs.enabled=true` no `application-dev.properties`; no `SecurityConfig`,
  `GET /v3/api-docs` sai da lista fixa e só entra com a propriedade ligada, com `false` na falta
  dela ([RS-09](#rs-09), PT-15). `spring.jpa.open-in-view=false` não é requisito de segurança: o
  Spring Boot avisa na subida quando a propriedade fica no padrão, e ela passa a estar escrita.
- Testes, antes do código: os do RS-09 em `SecurityConfigTest` e em `ArquivosDeImplantacaoTest`.
  O teste que lê o contrato para conferir que nenhuma operação mostra `usuarioId` como parâmetro
  (RS-11) passa a rodar no perfil `dev`, onde o contrato existe.
- `04-uml/classes.md`, `05-arquitetura.md` e `06-rastreabilidade.md`: os 12 pares no perfil
  padrão, a tabela de rotas, a tabela de propriedades, a seção "Contrato OpenAPI" e a linha do
  RS-09.
- O trecho comum (`04-uml/sequencia/transversal-cadeia-de-seguranca.md`, na lista de pares
  públicos) e `04-uml/sequencia/README.md`: o contrato deixa de ser par público fora do `dev`.
  `09-publicacao.md`: a conferência de `/v3/api-docs` com 401, junto da do Swagger.
- `.claude/skills/security-baseline/SKILL.md`: nenhuma linha muda (a skill cita a lista do RS-09
  sem contar os pares).
- Nenhuma biblioteca, variável de ambiente nem migração nova.

**Busca ampliada e marca de demonstração (2026-12-05): o que pede a outros documentos e à
construção.** Este documento não os edita.

- `02-requisitos.md`: em RF-15, as duas mensagens do `texto`, as listas de palavras de ligação e
  de intenção, o que conta como pontuação e como começo de palavra, o texto vazio ou só com
  palavras descartadas, e a saída do campo Cidade e das sugestões (CA-8); em RNF-08, a saída da
  faixa fixa, o selo, a frase do detalhe nos dois lugares e o texto da linha de site de teste
  (RS-56); em RF-16 e RF-19, a frase junto do local e junto de "Inscrever-se".
- Diagramas, antes do código (regra 3): UC-10 com os cinco passos do RS-16, o ponto único de
  escape e a consulta do RS-18, dentro do filtro de disponível e aberta; a saída da operação de
  sugestões de cidade e do parâmetro `cidade`; `demonstracao` nas respostas da busca, do
  detalhe e de criar e editar, calculado pela organização dona (RS-56; BA-8); a lista de pares
  públicos com **11** (15 no
  perfil `dev`), e não 12 (BA-1), em `04-uml/classes.md`, no trecho comum da cadeia de segurança
  e no `README.md` das sequências.
- `05-arquitetura.md` e `06-rastreabilidade.md`: a tabela de rotas sem
  `GET /api/oportunidades/cidades`; os 11 pares; a linha nova do RS-56 e os testes novos e
  reescritos da [seção 4](#4-rastreabilidade); o campo `demonstracao` dos indicadores passa a
  alimentar a linha de site de teste, não mais a faixa.
- Código que sai: a operação, a consulta e os testes das sugestões de cidade; o par na
  configuração de segurança; o parâmetro `cidade` da busca e a troca do apóstrofo no valor do
  filtro; a faixa fixa do topo.
- A conferir no Context7, antes do código: como o recurso de escape do Spring Data refere o
  parâmetro por nome (RS-18).
- Nenhuma biblioteca, variável de ambiente, migração nem operação pública nova: a marca não é
  coluna. Índice FULLTEXT ou limite de taxa para a busca só entram com ADR (RR-3, RR-30).
- `.claude/skills/security-baseline/SKILL.md`, depois de aprovados estes requisitos: "RS-01 a
  RS-56" na primeira linha; na linha "Validação", os cinco passos do `texto` e o teto de 5
  palavras; na linha "Injeção", a lista fechada de seis campos, o escape num ponto só, o
  público por código e a proibição de `REGEXP` com valor de fora; na linha "Exposição de
  dados", `demonstracao` sem nada do responsável; na linha "LGPD", o dicionário fora de
  resposta e de log; e uma linha nova, "Demonstração", para o RS-56.

**Cidade pela lista do IBGE (2026-12-06): o que pede a outros documentos e à construção.** Este
documento não os edita.

- `02-requisitos.md`: no vocabulário, a regra "Cidade" (município da lista do IBGE, com a regra
  do campo como passo anterior); em RF-03, RF-07, RF-11 e RF-13, a mensagem do 400 da cidade que
  não está na lista da UF (uma só, para a que não existe e para a de outra UF, sem repetir o
  valor), a UF antes da cidade, como `select` com o nome do estado, e as mensagens do combobox;
  em RF-11, RF-13, RF-15 e RF-16, a cidade opcional no `ONLINE` e "Online" no lugar de cidade e
  UF; em RF-07, RF-12 e RF-13, o aviso do dado antigo para a organização e o que a tela diz
  quando a correção está travada por inscrição aceita (o texto do 409 de RF-13 / CA-8 não
  muda); em RF-08, "Cidade fora da lista do IBGE." na lista e na janela.
- Diagramas, antes do código (regra 3): o ponto único de conferência da cidade nos casos de uso
  de cadastro de organização, UC-14, publicar e editar oportunidade, com a ordem dos cinco
  passos do RS-16 e a trava do RS-48 antes da lista; `cidadeForaDaLista` nas respostas da
  organização e do `ADMIN`, e a decisão sobre as respostas públicas (IB-4); em `er.md`, a
  tabela `municipio`, `codigo_ibge` anulável com chave estrangeira em `organizacao` e
  `oportunidade`, `oportunidade.cidade` anulável e como a chave do município é obtida; o
  formato dos arquivos `{UF}.json` (IB-3). Nenhuma operação nova: 37 operações e 11 pares
  públicos.
- `05-arquitetura.md` e `06-rastreabilidade.md`: a linha nova do RS-57 e os testes novos da
  [seção 4](#4-rastreabilidade); o script `scripts/gerar-municipios.mjs` e os arquivos gerados.
- Banco: a migração da lista, gerada pelo script; a das colunas; e a da reconciliação, em
  arquivo próprio, só com `UPDATE`, que pode ser rodado de novo sem efeito (IB-9).
  `db/criar-banco.sql` não muda.
- Quem roda o script preenche, no ADR-045, endereço, data, SHA-256 e total, e põe o total no
  teste de estrutura.
- Código que muda: se a cidade ainda é aparada no construtor do `OrganizacaoRequest`, o aparo
  sai de lá, como saiu o do nome; a cidade obrigatória da oportunidade sai do DTO e vai para o
  service, por modalidade; a comparação de cidade e UF da trava, no `OportunidadeService`,
  deixa de ser de texto exato. Os dados de demonstração e os dos testes usam cidades reais
  (item 22).
- A conferir no Context7, antes do código: o utilitário do Spring para rodar um arquivo SQL do
  classpath num teste (IB-9) e a validação de checksum do Flyway na subida.
- Nenhuma biblioteca, variável de ambiente nem operação pública nova. Há migração nova.
- `.claude/skills/security-baseline/SKILL.md`, depois de aprovados estes requisitos: "RS-01 a
  RS-57" na primeira linha e o ADR-045 na lista de ADRs; na linha "Validação", a cidade pela
  lista (o pedido só com `cidade` e `uf`, o servidor resolve e grava código e nome da lista, o
  mesmo 400, código e marca ignorados, cidade opcional no `ONLINE`) e, no frontend, o combobox
  sem biblioteca, com opções como texto e sem `RegExp`; na linha "Verificação", a trava pelo
  código e o aviso "Cidade fora da lista do IBGE.".

**Acesso com sessão ativa e Ajuda por perfil (2026-12-06): o que pede a outros documentos e à
construção.** Este documento não os edita.

- `02-requisitos.md`: os critérios do desvio (as quatro rotas, o destino de retorno, o botão
  voltar, "Carregando..." e a exceção de `state.sessaoExpirada`); em RF-29, o aviso de conta
  aberta sem nome nem e-mail, o "Sair" que fica na tela (exceção a RF-04 / CA-5), o formulário
  só depois do 204 e o texto da saída que falha, sem mandar fechar o navegador (RF-04 / CA-12);
  em RF-32, os itens por perfil, sem procedimento interno e com a redação do RS-48 na trava; e
  o que o "Sair" do menu faz na `/nova-senha` (AS-6).
- Diagramas, antes do código (regra 3): o componente de desvio como único ponto novo que chama
  `destinoSeguro`, com a lista das telas de acesso dentro da função; na nova senha, a limpeza
  do endereço antes de qualquer espera pela sessão e o "Sair" que não navega, com os efeitos da
  saída comum (usuário e rascunho esquecidos, RS-07). Nenhuma operação nova: o total de
  operações e os 11 pares públicos não mudam.
- `06-rastreabilidade.md`: os testes novos de RS-41 e RS-43 da [seção 4](#4-rastreabilidade).
- Nenhuma biblioteca, variável de ambiente, migração nem mudança no backend.
- `.claude/skills/security-baseline/SKILL.md`, depois de aprovados estes requisitos: na linha
  "Autorização", a "Ajuda" por perfil e o desvio como conforto; na lista de quem revisa, junto
  de "redirecionamento com destino vindo da URL", os dois pontos que navegam para um destino,
  os dois por `destinoSeguro`, e o token da `/nova-senha` fora do endereço com qualquer estado
  da sessão.

**Fase 6: integração (2026-12-06): o que pede a outros documentos e à construção.** Este
documento não os edita.

- `02-requisitos.md`: em RF-08 / CA-25 e CA-27, a linha da `REJEITADA` só com o status e a
  `PENDENTE` em nova análise com a rejeição anterior na linha e na janela de aprovação; em
  RF-01 / CA-13 e no campo de data da oportunidade, os formatos de colagem aceitos e a mensagem
  da colagem recusada; em RF-05 e RF-32, o caso de e-mail e data de nascimento errados sem
  promessa de troca pela equipe, e a dica do `ADMIN` sem link nem nome de variável, de arquivo
  ou de serviço; em RNF-10, o critério do resumo de erros, com os três limites do RS-17.
- Diagramas: nenhum método, campo nem endpoint novo; o componente do resumo entra só na lista
  de componentes de `classes.md`. O total de operações e os 11 pares públicos não mudam.
- `06-rastreabilidade.md`: os testes novos de RS-15, RS-17 (que levam também RS-03, RS-36,
  RS-46 e RS-23 no nome), RS-34, RS-41, RS-32 e RS-10 da [seção 4](#4-rastreabilidade).
- Fase 7 (Roteiro): no site publicado, buscar "BPC", "Bolsa Família", "auxílio" e "CadÚnico" e
  conferir cada resultado (RR-37).
- Nenhuma biblioteca, variável de ambiente nem migração; no backend, só o arquivo do dicionário
  de sinônimos e os testes dele.
- `.claude/skills/security-baseline/SKILL.md`, depois de aprovados estes requisitos: na linha
  "Validação", o resumo de erros (RS-17) e a colagem de data (RS-34); na linha "LGPD", e-mail e
  data de nascimento nunca trocados à mão; na lista de quem revisa, campo de usuário ou e-mail
  na `/nova-senha` e texto de tela com nome de variável de ambiente.

**Fase 7: verificação (2026-12-06): o que pede a outros documentos e à construção.** Este
documento não os edita.

- `02-requisitos.md`: RF-02 / CA-8 a CA-10 (datas extremas, 29/02, 120 anos e comparação
  numérica na tela); em RF-11, o critério do piso do início na edição, que ajusta a P-15; o 400
  no campo para o valor ilegível (RNF-03); e o aviso fixo da busca por termo de benefício
  (F7-3).
- Diagramas, antes do código (regra 3): no tratamento transversal de erros, o valor ilegível
  com caminho (400 em `campos`), o sem caminho (400 genérico), o teto de `page` antes do service
  e a linha do 500 com método e padrão da rota; na edição de oportunidade, o piso junto do teto
  e antes da trava; nos dois cadastros, a idade comparada com os limites tirados do relógio,
  antes da consulta de e-mail. Nenhuma operação nova: o total de operações e os 11 pares
  públicos não mudam.
- `06-rastreabilidade.md`: os testes novos de RS-16, RS-23, RS-26, RS-33 e RS-34 e os roteiros
  de RS-29, RS-54 e RS-55 da [seção 4](#4-rastreabilidade).
- `08-entrega.md`: as capturas ou o vídeo do `ADMIN` operando os três CRUDs (plano B do F7-4),
  a frase de que a credencial vai pelo formulário de entrega, sem trazê-la, e a data da troca
  da senha do `ADMIN` depois da avaliação.
- Nenhuma biblioteca, variável de ambiente nem migração.
- `.claude/skills/security-baseline/SKILL.md`: passa a resumir os 57 requisitos, e não só RS-01 a
  RS-35 (F7-10), com as mudanças desta fase em RS-16, RS-23, RS-26, RS-29, RS-33, RS-34, RS-54 e
  RS-55. Feito junto desta revisão.

## 8. Perguntas decididas pelo usuário

Perguntas que dependiam de escolha do usuário. Todas foram decididas em 2026-12-01, e o documento
já está escrito conforme as respostas. O registro fica para mostrar o que foi perguntado, o que
foi recomendado e o que foi escolhido. Os pontos PL-1 a PL-8, do planejamento das lacunas, foram
decididos em 2026-12-02 e estão no [fim da seção](#planejamento-das-lacunas-2026-12-02), com
PL-9 e PL-10, das denúncias (RF-31, desejável), decididos no mesmo dia, e PL-11 a PL-13, das
correções do portão de qualidade. Os pontos PS-1 a PS-8, do PR de senhas, e PS-9 a PS-19, do
teste desse PR, também estão no fim da seção. A PS-15 foi decidida (aviso de senha longa também na "Senha atual" e na exclusão), a PS-16 foi decidida pelo usuário (consulta de senha vazada também na pausa da digitação), assim como a PS-17 (falha da consulta não conta como consultada, com uma nova tentativa por senha), a PS-18 (aviso de privacidade sem a senha) e a PS-19 (serviço fora do ar responde 503), e a pergunta sobre o RR-21 foi respondida ("RR-21 aceito."); nada fica em aberto neste
PR. Do link completado na tela (fatia 2, 2026-12-03), os pontos LK-1 a LK-4 estão no
[fim da seção](#link-completado-na-tela-2026-12-03); a LK-4 foi decidida pelo usuário no mesmo
dia, e nada fica em aberto. Dos cenários antecipados da fatia 2 (2026-12-03), os pontos CN-1 a
CN-9 estão no [fim da seção](#cenários-antecipados-da-fatia-2-2026-12-03): a CN-7 foi fechada em
2026-12-04, atendida pelo aviso do PR #23 (RS-31), e o RR-23 (CN-9) foi aceito no mesmo dia, com
a condição de escrever às organizações pelo `CONTATO_EMAIL`; **ficam em aberto**, à espera do
usuário, a CN-4, a CN-5 e a pergunta da CN-3.
Dos cenários antecipados da fatia 3 (2026-12-03), os pontos CT-1 a CT-7 estão no
[fim da seção](#cenários-antecipados-da-fatia-3-2026-12-03): a CT-1 e a CT-6 foram decididas pelo
usuário no mesmo dia, e o RR-24 (CT-7), com a pergunta sobre os outros textos, foi respondido
por ele, também no mesmo dia, com os cenários da fatia 4. Dos cenários antecipados da fatia 4
(2026-12-03), os pontos CO-1 a CO-9 estão no
[fim da seção](#cenários-antecipados-da-fatia-4-2026-12-03), todos decididos: a CO-7 (a chave de
comparação mantém os números, e "disponível" é o de RF-11 / CA-13), a CO-3 (os dois apóstrofos
na cidade) e a dica do motivo da CO-9 foram fechadas pela coordenação no mesmo dia, e o RR-25
(CO-9) foi aceito pelo usuário em 2026-12-04. Dos aceites e dos cenários antecipados da fatia 5
(2026-12-04), os pontos IN-1 a IN-5 estão no
[fim da seção](#cenários-antecipados-da-fatia-5-2026-12-04): **fica em aberto** só a pergunta
da IN-5, que não bloqueia a fatia.

**PA-1 — Onde o token fica no navegador.**
Recomendação: cookie `HttpOnly`, como está no ADR-009, no RS-07 e no RS-08. É a opção que mais
protege: um script injetado não consegue copiar o token. O custo é ter mais peças: cookie,
proteção CSRF, token CSRF em todo teste de escrita, e frontend e API no mesmo host (RS-24).
Alternativa: `sessionStorage` com cabeçalho `Authorization`, mais simples e sem CSRF, mas em que
qualquer XSS copia o token e o usa de outra máquina por até 30 minutos.

**Decidida pelo usuário em 2026-12-01:** cookie `HttpOnly` com proteção CSRF e proxy do Vite, como
no ADR-009.

**PA-2 — Nome da organização depois da aprovação (risco de P-7).**
Análise na [seção 5.1](#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada). Opções:
(a) o nome não muda depois de aprovada, a recomendada; (b) mudar o nome devolve a organização
para `PENDENTE`, e as oportunidades saem do ar até a nova análise; (c) manter P-7 como está e
aceitar o risco.

**Decidida pelo usuário em 2026-12-01:** opção (a), o nome não muda depois de aprovado. Virou o
[RS-35](#rs-35), e o critério correspondente entra em RF-07.

**PA-3 — Ajustes em `02-requisitos.md` pedidos por estes requisitos.**
Este documento não edita aquele. Cinco pontos precisavam ficar iguais nos dois antes da Fase 3:

1. Regra "Link" do vocabulário e mensagem de RF-03 / CA-3: só `https://`, com uma mensagem única
   de recusa (RS-21). Revisto pelo usuário em 2026-12-03: a regra continua, e a mensagem única deu
   lugar às duas do RS-21 ([link completado na tela](#link-completado-na-tela-2026-12-03)).
2. RF-01 e RF-03: o aceite do aviso de privacidade, com o critério de 400 sem o aceite (RS-31).
3. Vocabulário e RF-01: a regra completa de senha (RS-02) e os limites novos de e-mail, cidade e
   link (RS-16).
4. RF-04 e a lista de códigos HTTP: o bloqueio por tentativas, com 429 (RS-04).
5. RF-06, RF-23 e RF-24: listar inscrições e alterar status exigem organização `APROVADA` (RS-13).

**Decidida pelo usuário em 2026-12-01:** os cinco ajustes foram aceitos, e a análise de requisitos os
aplica em `02-requisitos.md`. RS-02, RS-04, RS-13, RS-16, RS-21 e RS-31 valem como estão escritos
aqui.

**PA-4 — Dois avisos contra golpe na tela.**
Recomendação: incluir. Texto proposto: (a) no detalhe da oportunidade, "As oportunidades do Tsugira
são gratuitas. Desconfie de quem pedir pagamento, senha ou foto de documento."; (b) no formulário
de inscrição, "A organização verá seu nome, seu e-mail e esta mensagem."

**Decidida pelo usuário em 2026-12-01:** incluir os dois avisos, como critérios de aceitação de
RF-16 e de RF-19. Eles não viram um RS: são texto de tela, verificado pelos testes desses dois
requisitos. Neste documento, reduzem o RR-4, aparecem como mitigação em F4, F5 e F9, e o de RF-19
completa o aviso de privacidade do RS-31.

**PA-5 — Registro das decisões de aprovar e rejeitar.**
A especificação pede que toda aprovação fique registrada com data e autor. Opções: (a) histórico
de decisões, em que cada aprovação e cada rejeição acrescenta um registro que nunca é
sobrescrito, a recomendada: custa uma tabela e uma gravação por decisão, sem tela nem endpoint;
(b) guardar na organização só a última decisão, o que descumpriria a especificação e viraria
risco aceito.

**Decidida pelo usuário em 2026-12-01:** opção (a), histórico de decisões. O RS-15 fica como está,
e o RR-10 deixou de ter parte condicionada.

**Revista pelo usuário em 2026-12-03 (fatia 2):** continua a opção (a), mas o histórico deixa de
ser "sem tela nem endpoint": o `ADMIN` passa a lê-lo, e a aprovação passa a guardar as
conferências e a observação. Ver
[Registro de auditoria da aprovação](#registro-de-auditoria-da-aprovação-2026-12-03). No mesmo
dia, com os [cenários antecipados da fatia 2](#cenários-antecipados-da-fatia-2-2026-12-03), cada
registro passou a guardar a cópia dos dados da organização, e o histórico continua legível
depois que ela exclui a conta (ADR-036).

### Respostas da Fase 3 (Q-1 a Q-9)

Perguntas que saíram dos diagramas e da revisão de segurança na Fase 3. Todas foram
respondidas pelo usuário em 2026-12-01, e o documento já segue as respostas.

| # | Pergunta | Resposta do usuário | Onde ficou |
|---|---|---|---|
| Q-1 | Aprovar ou ajustar os ADR-014 a ADR-019 | Aprovados os seis | `decisoes/`. O ADR-016 e o ADR-017 respondem aos dois pontos que a seção 7 deixava para a Fase 3: cookie de sessão inválido em operação pública e data de nascimento do `ADMIN` |
| Q-2 | `ADMIN` que tenta excluir a própria conta: 409 no service, com exceção no RS-10, ou 403 pela regra de perfil | 403: `POST /api/usuarios/eu/exclusao` só aceita `CIDADAO` e `ORGANIZACAO` | RS-10, sem exceção; RS-32; RF-27 / CA-7 |
| Q-3 | Exceção do ADR-015 no RS-12; no cadastro de organização, recusar também o `perfil` do topo do corpo ou só ignorá-lo | 400 em qualquer nível do corpo; fora do cadastro o campo é ignorado, sem regra global | RS-12; RF-01 / CA-4 e RF-03 / CA-6 |
| Q-4 | A data de nascimento voltava também no login e no cadastro: mudar o texto do RS-22 ou tirar o campo dessas respostas | Tirar o campo: só "Meus dados" (`GET /api/usuarios/eu`) traz a data | RS-22 |
| Q-5 | Registrar o `sort` do cliente ignorado e a corrida no limite de vagas do ADR-019 | Registrar os dois | RS-26; RR-14 |
| Q-6 | O aviso "A organização verá seu nome, seu e-mail e esta mensagem." (PA-4, item b) vira critério de aceitação de RF-19? | Sim | RF-19, novo CA do aviso; RS-31 |
| Q-7 | Quatro respostas 404 sem critério escrito, definidas por analogia: UC-19 e UC-20 (oportunidade removida), UC-23 (inscrição inexistente) e UC-32 (usuário inexistente) | Aceitas | Diagramas de sequência. Nenhum RS muda: a diferença entre 403 e 404 já é o RR-12 |
| Q-8 | RF-18 / CA-2: no detalhe, "Remover oportunidade" aparece só para o `ADMIN`; a organização dona remove em "Minhas oportunidades" | Confirmado | Só a tela muda. Na API, RS-10 e RS-11 continuam valendo para os dois perfis |
| Q-9 | Cabeçalho `Location` só em `POST /api/oportunidades`, porque os outros recursos não têm leitura por identificador | Confirmado | `04-uml/classes.md` (parágrafo sobre `Location`). Nenhum RS muda |

### Planejamento das lacunas (2026-12-02)

**Decidido pelo usuário em 2026-12-02** (P-9 a P-11 de `02-requisitos.md`):

- Recuperação de senha com fluxo completo, na fatia 6. O envio de e-mail fica atrás de uma
  interface: no perfil `dev`, o link de redefinição é escrito no console do backend; nos outros
  perfis, usa o SMTP configurado no `.env`. Token de uso único com validade curta, mesma resposta
  para e-mail existente ou não, e limite de tentativas. O RR-9 foi reaberto. Virou o fluxo F11, os
  RS-36 a RS-42 e o ADR-029.
- Sem renovação de sessão: no 401, "Sua sessão terminou por inatividade. Entre de novo para continuar." e, depois de entrar, a
  volta à tela de origem. Virou o RS-43.
- Mensagens novas do login e da senha longa, construídas no PR 4: o RS-03 e o RS-02 trazem o texto
  novo, sem mudança de regra.

**PL-1 a PL-8: decididos pelo usuário em 2026-12-02.** A primeira decisão não dizia estes pontos.
O documento propôs a opção mais protetora, como manda a regra da fase, e o usuário respondeu no
mesmo dia.

| # | Ponto | Alternativa recusada | Decisão do usuário | Onde ficou |
|---|---|---|---|---|
| PL-1 | Sessões abertas depois da redefinição por e-mail | Aceitar até 30 minutos, como no RR-5 | Caem todas na hora, e a redefinição não abre sessão | RS-40, RS-39; ADR-030 |
| PL-2 | A troca de senha de "Meus dados" (RF-05) derruba as outras sessões? | Manter o RR-5; ou encerrar também a sessão que fez a troca | Sim: caem as outras, e a sessão que fez a troca continua, com um cookie de sessão novo | RS-40, RS-05, RS-07, RS-32; ADR-030; RR-5 revisto |
| PL-3 | O `ADMIN` usa "Esqueci minha senha"? (P-18) | Deixar o `ADMIN` fora da redefinição | Sim, com `ADMIN_EMAIL` real e dados de demonstração desligados onde há SMTP | RS-36; RS-29 (requisito de implantação); seção 5.3 |
| PL-4 | Números | Outros valores | Link válido por 30 minutos; 3 pedidos por e-mail e 10 por IP a cada 60 minutos; 10 tentativas de uso por IP a cada 15 minutos. **Revista em 2026-12-04 (fatia 6):** os dois limites por IP saíram; ficam os 30 minutos e os 3 pedidos por e-mail a cada 60 minutos | RS-37, RS-38; [ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md) |
| PL-5 | Sem SMTP configurado, fora do perfil `dev` | Não iniciar, como sem `JWT_SECRET` | O backend inicia, avisa e não envia | RS-42 |
| PL-6 | "Validar o link" antes de digitar a senha | Uma consulta a mais, que confere o token sem gastá-lo | Não existe: a pessoa descobre que o link venceu ao enviar a nova senha | RS-37 |
| PL-7 | O aviso de privacidade do cadastro diz para que o e-mail é usado? | Manter o texto | Sim, com a frase "Usamos seu e-mail para você entrar e, se você pedir, para enviar o link de criar uma nova senha.", que aparece na fatia 6 | RS-31 |
| PL-8 | RR-1 e RR-2 pediam revisão "quando houver envio de e-mail" | Confirmar o e-mail no cadastro | Continuam aceitos. Acréscimo do usuário: a partir da fatia 6, a tela de sucesso do cadastro mostra o e-mail com "Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha." | RR-1, RR-2; o critério fica em RF-01 |

Ajustes pedidos a `02-requisitos.md`, que este documento não edita: o texto de RF-29 / CA-7
("Aguarde alguns minutos"), porque a janela confirmada na PL-4 é de 60 minutos; um critério para
o 429 da tela de nova senha, que hoje só existe no RS-38; e, em RF-05, o critério de que a troca
de senha mantém a sessão atual e encerra as outras (PL-2).

**Diagramas das lacunas (2026-12-02).** Decidido pelo usuário: as denúncias de quem exclui a conta
são anonimizadas (sem o vínculo e sem o comentário), não apagadas (P-16, RF-31 / CA-13; RS-32,
RS-44). Pontos que o RF-31 não dizia, **decididos pelo usuário em 2026-12-02**:

| # | Ponto | Alternativa recusada | Decisão do usuário | Onde ficou |
|---|---|---|---|---|
| PL-9 | Limite de quantidade de denúncias por conta | Contador em memória por conta (como os do RS-38), com 429 | Sem limite: denunciar não tem efeito sem o `ADMIN`, e cada conta denuncia cada oportunidade uma vez | RS-44; RR-18 |
| PL-10 | Duas decisões simultâneas na mesma denúncia | Aceitar a corrida, como o UC-41 desenhava | A decisão só é gravada se a denúncia ainda estiver `PENDENTE`, por atualização condicional atômica (`DenunciaRepository.decidirSePendente`, conferindo as linhas afetadas); a outra recebe 409 "Esta denúncia já foi analisada.". Muda o UC-41 e o `DenunciaRepository` | RS-44; F12; RR-18 deixa de ter a parte (b) |

**Correções do portão de qualidade (2026-12-02).** PL-11 e PL-12 foram decididas pelo usuário no portão de qualidade; a
PL-13 foi decidida pela coordenação como decisão técnica, reportada ao usuário. As três estão
decididas.

| # | Ponto | Alternativa recusada | Decisão | Onde ficou |
|---|---|---|---|---|
| PL-11 | Denúncias pendentes quando a organização remove a oportunidade (RF-14) ou exclui a conta (RF-27) | Arquivar as pendentes, sem `ADMIN` e com a data da remoção, como os diagramas desenhavam | Do usuário: continuam `PENDENTE` para o `ADMIN`, com a observação de que a organização removeu a oportunidade; só o `ADMIN` as decide, e com a oportunidade já removida só arquiva (retirar responde 409, RF-31 / CA-14) | RS-45; RS-32; RS-44; F12; RR-4 |
| PL-12 | E-mail de contato da página "Ajuda" (PR 4) | Um `.env` próprio do frontend, que o isolaria fisicamente dos segredos | Do usuário: `CONTATO_EMAIL` no `.env` da raiz, levado ao frontend pelo Vite (`envDir` na raiz, `envPrefix` só `CONTATO_`); o CI confere que o bundle não leva segredo | RS-27; F10 |
| PL-13 | Dados de demonstração onde há SMTP | Só revisão do `.env.example` e das instruções | Decisão técnica da coordenação: fora do perfil `dev`, `DEMO_ATIVA=true` com `SMTP_HOST` preenchido impede o backend de iniciar. Na mesma rodada, o executor do RS-36 ficou com 2 threads e fila de 100, fixados em `05-arquitetura.md`. **Revista em 2026-12-05 ([ADR-041](decisoes/ADR-041-demonstracao-com-smtp-em-dominio-reservado.md)):** a trava sai; as contas de demonstração usam `example.com` e o envio para esse domínio é descartado | RS-29; RS-36; RS-42 |

### PR de senhas (2026-12-02)

**Decidido pelo usuário em 2026-12-02:** BCrypt com custo 12, e as senhas antigas continuam
valendo (RS-01, ADR-031); só caracteres imprimíveis do ASCII, sem espaço (letras sem acento,
números e os símbolos da lista da OWASP, com `_` e `-`), conferidos no front e no back no
cadastro, no login e na troca; letra, número e símbolo no cadastro e na troca, contra a
recomendação da OWASP e do NIST (revisto no mesmo dia, abaixo); no login, a composição não é exigida; senhas antigas com acento
ou espaço deixam de entrar (RS-02, RS-03, ADR-013); medidor de força com `zxcvbn-ts` e dicionário
em português, carregado só no cadastro (ADR-032); copiar e recortar impedidos nos campos de senha,
também com a senha à mostra, e colar permitido (RS-46); para a fatia 6, aviso, não bloqueio, de
senha vazada (Pwned Passwords por k-anonimato) e de senha igual à anterior, sem aviso quando o
serviço não responde, com o diagrama decidindo se a consulta sai do backend ou do navegador
(RS-47, ADR-033). No mesmo dia, o usuário respondeu PS-6 e PS-7 (tabela abaixo) e decidiu que a
senha atual da troca (RF-05) e a senha da exclusão da conta (RF-27) mostram o aviso imediato de
caractere, como o login, sem a lista; a senha que chega à API segue o RS-32 (RS-02). Os textos dos
avisos do RS-47 foram ajustados com o usuário (PS-5).

**Decidido pelo usuário em 2026-12-02, ao aprovar o planejamento do PR de senhas:** a composição
passa a ser pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo, só com os
caracteres de `!` a `~` (antes: letra, número e símbolo), ainda contra a recomendação da OWASP e
do NIST; a mensagem passa a "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um
número e um símbolo.", e a lista da tela, a seis itens; login, senha atual e exclusão continuam
conferindo só os caracteres, e `abcdefg1` continua entrando; `ADMIN_SENHA` e `DEMO_SENHA` seguem a
regra nova (RS-02, RS-03, RS-29, ADR-013). Na mesma aprovação, a PS-8 foi aprovada, e a escolha
entre backend e navegador para a consulta do RS-47 ficou para a fatia 6.

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| PS-1 | Regravar no login, com custo 12, o hash de custo menor | Não: só contas de teste têm custo 10, e regravar seria escrita no banco durante a autenticação | Decisão técnica deste documento | RS-01; ADR-031 |
| PS-2 | Senha com caractere fora do conjunto no login ou na "senha atual", vinda à API | Tratada como a senha acima de 72 bytes (ADR-022): o 401 genérico no login, ou o 400 "Senha atual incorreta." na troca e na exclusão, contando falha no RS-04 e sem chegar ao BCrypt. No login, o aviso aparece antes e nada é enviado, então a pessoa não gasta tentativa | Decisão técnica deste documento; a análise de requisitos alinhou RF-04 / CA-9, RF-05 / CA-9 e RF-27 / CA-8 | RS-03, RS-32 |
| PS-3 | Mensagens do backend para caractere fora do conjunto, e a ordem das conferências | As mesmas quatro mensagens da tela, com a regra de espaço, acento e outro caractere; ordem: caracteres, mínimo, máximo, composição | Decisão técnica deste documento | RS-02 |
| PS-4 | Copiar e recortar impedidos: segurança ou só interface | Segurança: a senha não fica na área de transferência de computador compartilhado | Decisão técnica deste documento | RS-46 |
| PS-5 | Tempo limite e textos do aviso de senha vazada ou repetida | 2 segundos; "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.", "A nova senha é igual à atual. Você pode mantê-la, mas é mais seguro escolher outra." e, na redefinição, "A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra." | Tempo: decisão técnica deste documento. Textos: ajustados com o usuário; o de senha vazada, trocado por ele no teste do PR de senhas (antes, "Esta senha aparece em vazamentos de dados conhecidos. Você pode usá-la, mas é mais seguro escolher outra.") | RS-47 |
| PS-6 | Medidor de força também na troca (RF-05) e na redefinição (RF-29) | Sim: medidor, lista e avisos imediatos onde a senha é definida (cadastro de cidadão e de organização, troca e redefinição), com o mesmo carregamento sob demanda | Decidido pelo usuário em 2026-12-02 | RS-02, RS-46; ADR-032 |
| PS-7 | Aviso do RS-47 também na redefinição por e-mail (RF-29), inclusive o de senha igual à anterior, conferida contra o hash gravado | Sim | Decidido pelo usuário em 2026-12-02 | RS-47; ADR-033 |
| PS-8 | Quando conferir, na redefinição, a nova senha contra o hash gravado | Só no envio que grava a senha e gasta o link, com o aviso mostrado no login seguinte (RF-29 / CA-12): conferir antes de gravar deixaria quem tem o link testar palpites contra a senha antiga. Custa uma conferência BCrypt a mais por link | Decisão técnica deste documento; aprovada pelo usuário em 2026-12-02 | RS-47; F11 |

### Teste do PR de senhas (2026-12-02)

**Decidido pelo usuário em 2026-12-02, depois de testar o PR de senhas, no mesmo PR:** a consulta
de senha vazada entra já no cadastro de cidadão, pelo backend, chamada quando a pessoa sai do
campo "Senha" com a senha dentro da regra, e falha conta como "não vazada" (RS-47, RS-09,
ADR-033; revisto pelo usuário na PS-17, na tela, e na PS-19, no backend, que passa a responder 503); o texto do aviso passa a "Esta senha já apareceu em vazamentos de dados. Recomendamos
escolher outra." (PS-5); colar fica bloqueado só em "Confirmar senha" (RS-46); a senha acima de 72
caracteres gera aviso imediato e bloqueia o envio, sem cortar o texto (RS-02); o medidor ganha o
dicionário inglês, as palavras do português sem acento e os dados pessoais do formulário, com a
escala 0 a 2 fraca, 3 média e 4 forte (ADR-032).

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| PS-9 | Onde roda a consulta de senha vazada e em que telas entra agora | Backend, por uma operação pública nova (`POST /api/auth/senha/vazamento`), no cadastro de cidadão desde este PR; cadastro de organização na fatia 2, troca e redefinição na fatia 6, pela mesma operação | Decidido pelo usuário, com a recomendação deste documento | RS-47, RS-09; ADR-033 |
| PS-10 | O corpo da consulta leva a senha ou um hash calculado no navegador | A senha, como no envio do cadastro, que já a transmite pelo mesmo caminho; o servidor calcula o hash. Um hash vindo do navegador não protege mais: quem lê o corpo do cadastro já lê a senha | Recomendado pela coordenação; decisão técnica deste documento | RS-47 |
| PS-11 | Limite de uso da consulta, para ela não virar intermediária aberta do serviço externo | Nenhum limite próprio; risco aceito, com gatilho | Decisão técnica deste documento | RS-47; RR-20 |
| PS-12 | O bloqueio de colar alcança "Confirmar nova senha" | Sim: é o mesmo campo de confirmação, na troca e na redefinição | Decisão técnica deste documento, alinhada com RNF-09 / CA-5 | RS-46 |
| PS-13 | Aviso imediato de senha longa no login | Sim, com o de caractere: a API não é chamada, e a pessoa não gasta tentativa (RS-04) com uma senha que nunca confere | Da análise de requisitos (RF-04 / CA-9) | RS-02 |
| PS-14 | Como obter as palavras do português sem acento | Derivadas no navegador, do próprio dicionário pt-br, quando ele carrega: sem pacote nem arquivo novo, e sempre na versão do pacote | Decisão técnica deste documento | ADR-032 |
| PS-15 | Aviso de senha longa na "Senha atual" da troca e na senha da exclusão da conta | Decidido: mostrar também o de senha longa, como no login (RF-05 / CA-9, RF-27 / CA-8) | Decidida pela regra de autonomia em 2026-12-02 (segue o padrão aprovado do login); construída na fatia 6 | RS-02 |
| PS-16 | Quando a tela consulta a senha vazada e como mostra o aviso | Também enquanto a pessoa digita: 500 ms depois de ela parar, só com a senha dentro da regra (seis itens e até 72 caracteres); ao sair do campo, se aquela senha ainda não foi consultada; nenhuma senha consultada duas vezes enquanto a tela está aberta, nem depois de falha (a parte da falha foi revista pelo usuário na PS-17). Hook compartilhado `useConsultaDeVazamento(senha)` com um mapa senha → resultado só em memória, enquanto a tela está montada, que também descarta resposta de senha antiga; nada em `localStorage`, `sessionStorage`, endereço, log nem `console`. Aviso num balão abaixo do campo, ligado por `aria-describedby`; com ele, o motivo do medidor some. Cadastro de cidadão neste PR; cadastro de organização (fatia 2), troca e "Criar nova senha" (fatia 6) pelo mesmo hook. Backend e rota não mudam. Consequências: mais chamadas por pessoa (RR-20) e prefixos de senhas parecidas no serviço externo (RR-21, novo). Detalhes técnicos decididos por este documento, pela regra de autonomia: a senha entra no mapa quando a consulta sai (revisto na PS-17: o mapa guarda só resultados, e a consulta pendente é contada à parte); resposta antiga vai para o mapa sem mudar a tela; mapa sem limite de tamanho; balão também em região `aria-live="polite"`, como os demais avisos (WCAG 2.2, 4.1.3) | Decidido pelo usuário em 2026-12-02 | RS-46, RS-47; RR-20, RR-21; ADR-033 |
| PS-17 | O que acontece com a senha cuja consulta falhou | Decisão do usuário: "falha de consulta não conta como consultada. Guarde só os resultados que vieram do serviço; se a consulta falhar, ela pode ser tentada de novo na próxima pausa ou ao sair do campo, no máximo uma nova tentativa por senha, para não insistir com o serviço fora do ar." Desenho, pela regra de autonomia: o hook guarda no mapa só os resultados vindos da operação (200 com `vazada`), conta as tentativas por senha (no máximo duas: a primeira e uma nova depois de falha) e não envia outra enquanto uma da mesma senha espera resposta; falha é o pedido rejeitado (rede, 400, 403, 500), sem aviso. Nesta decisão o backend não mudava: com o serviço externo fora do ar, respondia 200 com `{"vazada": false}`, que a tela guardaria como resultado, sem nova tentativa (revisto pelo usuário na PS-19: o backend responde 503, e a nova tentativa cobre também a queda). A nova tentativa leva o mesmo prefixo ao serviço e não piora o RR-21 | Decidido pelo usuário em 2026-12-02 | RS-46, RS-47; RR-20, RR-21; ADR-033 |
| PS-18 | O que o aviso de privacidade do cadastro diz sobre a senha e a consulta de vazamento | Decisão do usuário: "remova a menção à senha ('e sua senha, que fica protegida'). O aviso lista só os dados que de fato guardamos: nome, e-mail e data de nascimento. Não mencione a consulta de vazamento." Vale no cadastro de cidadão (neste PR) e no de organização (fatia 2). O RS-30 não muda: a senha continua entre os dados coletados, guardada só como resumo BCrypt (RS-01) | Decidido pelo usuário em 2026-12-02 | RS-31; RF-01 / CA-6 |
| PS-19 | Como a operação responde quando o serviço de senhas vazadas cai, para a nova tentativa da PS-17 cobrir a queda | Decisão do usuário: "Cobrir a queda". Sem resposta, fora do formato, com status diferente de 200 ou tempo esgotado, a operação responde 503, no formato de erro do RS-23, com a mensagem fixa "A consulta de senha vazada está indisponível agora." (sem motivo, status do serviço, prefixo nem endereço), e não mais 200 com `{"vazada": false}`. Desenho: `VazamentoSenhaService.consultarVazamento` lança `ConsultaDeVazamentoIndisponivelException`, sem mensagem com dados, em qualquer falha, e o `ApiExceptionHandler` a converte em 503; o log segue igual (frase fixa e o status ou o nome simples da exceção). A tela trata o 503 como falha: sem aviso, sem guardar resultado, no máximo uma nova tentativa (PS-17). Detalhe técnico decidido por este documento, pela regra de autonomia (RS-33): a exceção nova também não leva a exceção de origem como causa, porque a mensagem desta traz o endereço com o prefixo, e o tratador do 503 não registra de novo nem escreve rastro | Decidido pelo usuário em 2026-12-02 | RS-47, RS-23, RS-33; RR-20; ADR-033 |

**Decidido pelo usuário em 2026-12-02, na terceira rodada de teste do PR de senhas:** "RR-21
aceito." O risco de o serviço externo receber, do mesmo IP, os prefixos de senhas parecidas
digitadas em sequência fica aceito como está no [RR-21](#6-riscos-residuais-aceitos), com os
gatilhos para rever registrados lá.

### Link completado na tela (2026-12-03)

**Decidido pelo usuário em 2026-12-03, na fatia 2:** na tela, o endereço digitado sem protocolo
(`www.exemplo.org` ou `exemplo.org`) é completado com `https://` ao sair do campo e antes do
envio. A recusa fica só para `http://` ("Endereços com http:// não são aceitos. Use um que comece
com https://.") e para endereço inválido ("Digite um endereço válido, como https://exemplo.org.").
O servidor continua estrito e não completa nada; a completação é ajuda de uso, nunca a validação,
e só age em texto sem esquema; `https://javascript:alert(1)` é recusado no servidor. A exibição
não muda. Vale igual para o link da organização e o da oportunidade (RS-21,
[ADR-034](decisoes/ADR-034-link-completado-na-tela.md)).

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| LK-1 | Como a tela sabe que o texto "não tem esquema" | Não contém `:`. Todo esquema leva `:`, então a conferência não depende de lista de esquemas nem de como cada navegador lê o endereço. Custo: `exemplo.org:8443` e o endereço com `:` no caminho não são completados; a pessoa digita o endereço completo | Decisão técnica deste documento: proteção antes de conveniência | RS-21; ADR-034 |
| LK-2 | `HTTPS://` e `HTTP://` em maiúsculas | O começo é comparado como está escrito: os dois recebem a mensagem de endereço inválido. A exibição só reconhece `https://` em minúsculas, e um valor aceito que não virasse link seria um erro silencioso | Decisão técnica deste documento | RS-21 |
| LK-3 | Valor com mais de um defeito, como `http://` com espaço ou com mais de 255 caracteres | Uma só mensagem por valor: a de `http://` sempre que o valor começa com `http://`; a de endereço inválido nos demais, inclusive acima de 255 caracteres | Da análise de requisitos (regra "Link" do vocabulário) | RS-21 |
| LK-4 | Endereço com usuário antes do nome de servidor, como `https://www.gov.br@site-falso.example`: é `https` e tem nome de servidor, então a regra de hoje aceita, e o link parece levar a `www.gov.br` quando leva a `site-falso.example`. A completação também transforma um e-mail digitado no campo errado (`maria@exemplo.org`) em `https://maria@exemplo.org` | Recusar, no servidor e na tela, o endereço com `@` antes da primeira `/` que vem depois de `https://`, com "Digite um endereço válido, como https://exemplo.org."; a tela não completa o texto com `@` antes da primeira `/`: `maria@exemplo.org` fica como digitado e recebe a mesma mensagem. Detalhe técnico deste documento: sem `/` depois do nome, o `@` é recusado em qualquer ponto do endereço; depois da primeira `/`, continua aceito | Decidido pelo usuário em 2026-12-03, com a recomendação deste documento | RS-21; F9; ADR-034 |

### Registro de auditoria da aprovação (2026-12-03)

**Decidido pelo usuário em 2026-12-03, na fatia 2:** aprovar uma organização passa a exigir
registro para auditoria. O `ADMIN` marca pelo menos uma conferência ("Site ou rede social
conferido", `SITE_OU_REDE_SOCIAL`; "Contato confirmado", `CONTATO`; "Descrição compatível com as
categorias do Tsugira", `DESCRICAO_COMPATIVEL`) e escreve uma observação obrigatória de 10 a 500
caracteres, sem os espaços das pontas. Conferências, observação, autor e data e hora ficam no
histórico de decisões (`decisao_organizacao`, só inserções; as conferências na tabela filha
`decisao_conferencia`). O histórico, que não tinha tela nem endpoint, passa a ser lido pelo
`ADMIN` em `GET /api/organizacoes/{id}/decisoes`: só leitura, do mais recente ao mais antigo, com
o nome do autor. A rejeição não muda. As regras estão no [RS-15](#rs-15). No mesmo dia, com os
[cenários antecipados da fatia 2](#cenários-antecipados-da-fatia-2-2026-12-03), entraram a quarta
conferência ("Não se apresenta como órgão público", `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO`), a
`versao` no corpo da aprovação e a cópia dos dados em cada registro, e o usuário aprovou o RR-22
e a AU-3.

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| AU-1 | Quem mais vê conferências, observação e autor | Ninguém além do `ADMIN`, e só na resposta do histórico: a organização dona recebe 403 no histórico, e nem a resposta da aprovação, nem o perfil que ela vê de si mesma, nem a lista de organizações os trazem. Do autor, só o nome, sem e-mail nem id. Uma organização falsa que lesse a observação saberia o que deixou de ser conferido. **Revisto em 2026-12-03 (item 4 dos cenários):** o `ADMIN` passa a ver o e-mail do responsável, mas na consulta de análise, não aqui: o histórico continua sem nenhum dado do responsável (RS-48, CN-6) | Decisão técnica deste documento: proteção antes de conveniência | RS-15, RS-10, RS-22, RS-48; F3 |
| AU-2 | O que garante o "só inserções" | A aplicação: nenhuma operação altera nem apaga registro, nenhum endpoint escreve no histórico (`POST`, `PUT` e `DELETE` no caminho respondem 405 até ao `ADMIN`) e a exclusão da conta da organização não o apaga. O banco não garante: o `tsugira_app` tem `UPDATE` e `DELETE` | Decisão técnica deste documento; o limite é o RR-22, aceito pelo usuário em 2026-12-03 | RS-15; RR-22 |
| AU-3 | A observação é texto livre, e o histórico fica depois que a organização exclui a conta: se o `ADMIN` escrever o nome ou o telefone do responsável, sobra um dado pessoal que o RS-32 diz não sobrar | Aviso junto do campo, pedindo para não escrever dado pessoal do responsável (texto no RS-30; o critério de tela fica em RF-08). Apagar a observação na exclusão da conta contrariaria o "só inserções" | Proposta deste documento, **aprovada pelo usuário em 2026-12-03**, com o texto do RS-30 | RS-30; RR-22 |
| AU-4 | Aprovações gravadas antes desta regra, sem conferências nem observação | Continuam como estão, e o histórico as mostra sem conferências e sem observação. Nenhuma migração preenche valores: seria registrar uma conferência que ninguém declarou | Decisão técnica deste documento | RS-15 |
| AU-5 | Paginação e ordem do histórico | Não é paginado: cada registro nasce de uma decisão do `ADMIN`, e só ele lê a lista, como nas categorias. A ordem é fixa no servidor, `page`, `size` e `sort` são ignorados, e, com a mesma data e hora, o gravado por último vem primeiro | Decisão técnica deste documento | RS-26, RS-15 |

### Cenários antecipados da fatia 2 (2026-12-03)

**Decidido pelo usuário em 2026-12-03:** "Siga as recomendações" de
[`cenarios/fatia-2.md`](cenarios/fatia-2.md), com os itens 1 a 28, 31 e 32 feitos agora, os
detalhes dos itens 4, 5, 7 e 18, e o RR-22 e a AU-3 aprovados. Para a segurança: cópia dos dados
em cada decisão e `editadoEm` (item 2), `versao` na aprovação com 409 (item 3), e-mail do
responsável "não confirmado" para o `ADMIN` (item 4), quarta conferência e aviso de nome igual
(item 5), nome do servidor do link em destaque (item 6) e histórico legível depois da exclusão da
conta (item 7). As regras estão no [RS-15](#rs-15), no [RS-48](#rs-48), no RS-21, no RS-22, no
RS-30, no RS-32 e no RS-34, e no
[ADR-036](decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md). O item 1 (aviso da saída
que falha) é critério de RF-04 / CA-12 e não mudou o RS-07; o item 8 (prazo de 20 s no
`apiClient`) não tem RS próprio.

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| CN-1 | Uma edição com os mesmos valores grava `editadoEm`? | Sim: toda edição aceita grava. Comparar campo a campo para decidir seria mais uma regra, e um erro nela esconderia uma edição; o custo é um aviso a mais para o `ADMIN`. Com isso, toda edição aceita muda a versão da organização | Decisão técnica deste documento: proteção antes de conveniência | RS-48, RS-15 |
| CN-2 | Registros do histórico gravados antes da cópia | Ficam sem cópia, e o histórico os mostra assim. Preencher com os dados de hoje seria registrar como analisado o que ninguém analisou, o mesmo motivo da AU-4 | Decisão técnica deste documento | RS-15 |
| CN-3 | A rejeição também leva a versão? | Não: a decisão do usuário fala da aprovação, e o corpo da rejeição é critério já aprovado (RF-08 / CA-3, CA-4). A rejeição não dá selo a ninguém, e a organização a desfaz corrigindo os dados. A cópia da rejeição é a dos dados do momento da gravação | Decisão técnica deste documento. **Pergunta ao usuário:** estender a versão à rejeição custa pouco (mesmo mecanismo) e fecharia o item (d) do RR-23 | RS-15; RR-23 |
| CN-4 | O que a janela faz depois do 409 de versão | Mostra a mensagem dentro da janela, recarrega os dados, com a versão nova, e desmarca as conferências; a observação digitada fica no campo, para o `ADMIN` rever. Manter as caixas marcadas seria declarar conferido o que mudou, o mesmo motivo do item 26 dos cenários | Decisão técnica deste documento, **a confirmar com o usuário**: muda o que a tela faz, e difere do erro de rede, que preserva as caixas (item 11) | RS-15 |
| CN-5 | O link da cópia, no histórico, é clicável? | Não: aparece como texto. É o registro do que foi analisado, e a página para onde ele leva pode ter mudado; o link atual da organização, com o destino em destaque, está na lista e na janela | Decisão técnica deste documento, **a confirmar com o usuário** | RS-15, RS-20 |
| CN-6 | De onde sai o e-mail do responsável, e o aviso de nome repetido conta organização sem responsável? | De uma consulta de análise, só do `ADMIN`, de uma organização por vez, e não da lista paginada: na lista, o e-mail de até 50 responsáveis sairia a cada abertura da tela, sem ninguém estar aprovando nada. O aviso conta as organizações sem responsável: é o caso de quem exclui a conta depois do golpe e volta | Decisão técnica deste documento: é o menor alcance que atende ao item 4. Pede uma operação nova, que entra no diagrama antes do código | RS-48, RS-22, RS-30 |
| CN-7 | O aviso de privacidade diz o uso novo do e-mail? | Proposta: no cadastro de organização, a frase "A equipe do Tsugira pode escrever para o seu e-mail para confirmar os dados da organização antes de aprovar o cadastro." | **Fechada em 2026-12-04.** O usuário a aprovou "com a frase proposta". O aviso do cadastro de organização que ele decidiu no PR #23 já diz que a equipe pode escrever para o e-mail da pessoa responsável: a CN-7 fica atendida por esse texto, e a frase proposta não é acrescentada, para não dizer a mesma coisa duas vezes (registro da coordenação) | RS-31 |
| CN-8 | O e-mail do responsável vira link `mailto:`? | Não: aparece como texto, para copiar. O RS-21 só admite link `https`, e um `mailto:` montado com dado do cadastro pode levar assunto, cópia e texto escolhidos por quem se cadastrou | Decisão técnica deste documento | RS-48, RS-21 |
| CN-9 | Os limites que as decisões deixam | Reunidos no RR-23: o endereço do `ADMIN` exposto a quem ele escreve, o nome só "igual", o domínio parecido, a rejeição sem versão, o histórico sem tela até a fatia 6 e a saída que falha | **Aceito pelo usuário em 2026-12-04**, com a condição de o `ADMIN` escrever às organizações pelo `CONTATO_EMAIL` (caixa da equipe), diferente do `ADMIN_EMAIL` (e-mail de login) | RR-23 |

### Cenários antecipados da fatia 3 (2026-12-03)

**Decidido pelo usuário em 2026-12-03:** as decisões da coluna "Decisão" de
[`cenarios/fatia-3.md`](cenarios/fatia-3.md): o item 1 com motivo obrigatório ao renomear e ao
remover, no padrão do histórico só de inserção da fatia 2; o item 6 com o texto novo de RF-09 /
CA-7; o item 13 só na parte dos caracteres invisíveis, junto com o item 2; os demais seguem a
recomendação (o 16 não se faz; o 17 na Fase 6, se sobrar prazo; o 18 e o 19 depois). Para a
segurança: registro de toda criação, renomeação e remoção de categoria (item 1), nome normalizado
(itens 2 e 13) e 409 na corrida pela chave única (item 5). No mesmo dia, ao ver o planejamento, o
usuário corrigiu dois pontos: a remoção passa a ser `POST /api/categorias/{id}/remocao`, com o
motivo no corpo (CT-1), e o nome tem teto de 200 caracteres no valor bruto, antes de uma
normalização que roda em tempo linear (CT-6). As regras estão no [RS-49](#rs-49), no
[RS-16](#rs-16), no RS-08, no RS-10, no RS-12, no RS-17, no RS-22 e no RS-23; o RR-10 foi revisto
e entrou o RR-24. Os itens de tela (3, 4, 6 a 11 e 14) são critérios de RF-09 e não têm RS
próprio.

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| CT-1 | Como remover levando o motivo: a rota era `DELETE /api/categorias/{id}`, sem corpo | `POST /api/categorias/{id}/remocao`, com `{ "motivo": ... }` no corpo JSON, respondendo 204; `DELETE /api/categorias/{id}` deixa de existir. Não é corpo em `DELETE`: o HTTP não define significado para ele, e o proxy da publicação (ADR-037) pode descartá-lo. Não é consulta na URL: o motivo iria para o registro de acesso dos servidores e para o histórico do navegador. É o desenho da exclusão da conta (`POST /api/usuarios/eu/exclusao`). O caminho novo precisa de regra de perfil própria | **Decidido pelo usuário em 2026-12-03**, em correção ao planejamento da fatia | RS-49, RS-08, RS-10 |
| CT-2 | Renomear para o mesmo nome grava registro? | Mudar só a grafia, com a mesma chave, grava `RENOMEADA`; o nome normalizado idêntico ao gravado responde 200 sem gravar nada e sem registro, porque nada mudou | Decisão do orquestrador da fatia 3, seguindo o UC-29 (`findByChave` devolve a própria categoria, reconhecida pelo id) e o RF-09 / CA-18 | RS-49 |
| CT-3 | O que a criação guarda, e as seis categorias iniciais | `CRIADA` guarda só o nome novo, sem motivo: o usuário pediu motivo ao renomear e ao remover, e `motivo` no corpo da criação é ignorado. As categorias iniciais vêm de migração e ficam sem registro: inventar um seria atribuir a ação a quem não a fez, o mesmo motivo da AU-4 | Decisão técnica deste documento | RS-49 |
| CT-4 | Quais caracteres são "invisíveis" e quais são "espaço" | A tabela do RS-16. Viram espaço a tabulação, as quebras de linha e os espaços do Unicode. Saem os caracteres de controle e de formato (categorias `Cc` e `Cf`, que incluem as marcas de direção U+200E, U+200F e U+061C, fora da lista inicial) e uma lista fechada dos que o Unicode marca como sem desenho; os preenchimentos do hangul entram nela porque são "letras" em branco e passariam na regra da letra. O nome não é convertido para a forma composta (NFC): o agrupamento da coluna já compara como iguais a letra acentuada composta e a decomposta, e o teste de repositório do RS-16 confere isso. Sem biblioteca nova | Decisão técnica deste documento | RS-16; RR-24 |
| CT-5 | O que conta como "letra" | Qualquer letra do Unicode (categoria `L`), de qualquer alfabeto. Restringir ao alfabeto latino seria a parte do item 13 que o usuário deixou para depois | Decisão técnica deste documento, a partir da decisão do usuário no item 13 | RS-16; RR-24 |
| CT-6 | Tamanho do valor bruto e custo da normalização | O `nome` recebido tem teto de 200 caracteres (`@Size(max = 200)`), conferido antes de normalizar; o `motivo` é validado como veio, com o próprio teto de 500, ao renomear e ao remover. A normalização é um laço por pontos de código, sem expressão regular, e as duas expressões da chave são classes de caracteres simples, com um teste de 200 caracteres hostis dentro de 1 segundo. Motivo: o Tomcat não limita o corpo JSON (o limite dele só vale para formulário), e normalizar com expressão regular um texto sem teto é o risco que a revisão de segurança reprovou na fatia 2. Por isso a normalização não fica no construtor do DTO, que roda antes da validação | **Decidido pelo usuário em 2026-12-03**, em correção ao planejamento da fatia | RS-16, RS-49 |
| CT-7 | Os limites que as decisões deixam | Reunidos no RR-24: letra parecida de outro alfabeto; lista fechada de invisíveis, só no nome da categoria; histórico sem leitura; categoria sem versão; sem teto de quantidade e sem sinal do 403 | **Respondido pelo usuário em 2026-12-03, com os cenários da fatia 4.** A pergunta junto era: o nome da organização, o título e a descrição da oportunidade passam pela mesma normalização, na fatia 4? Resposta (item 6): o nome da organização, o título, o local e a cidade passam pela mesma normalização, e a descrição da oportunidade só perde os caracteres invisíveis. A corrida da remoção de categoria, que também faltava ele ver, foi fechada pelo item 26 (409). As demais partes do RR-24 já vinham de decisões dele | RR-24; RS-16, RS-23; [cenários da fatia 4](#cenários-antecipados-da-fatia-4-2026-12-03) |

### Cenários antecipados da fatia 4 (2026-12-03)

**Decidido pelo usuário em 2026-12-03:** as decisões da coluna "Decisão" de
[`cenarios/fatia-4.md`](cenarios/fatia-4.md). Ele segue a recomendação em todos os itens, com
três decisões próprias: no item 1, a organização vê, em "Minhas oportunidades", a data e o motivo
da remoção feita pelo `ADMIN`; no item 7, a troca de local, início e modalidade fica bloqueada
com inscrição aceita (contrato agora, implementação na fatia 5); no item 20, o teto de prazo e
início é de 1 ano no futuro. Ficam para depois, como na recomendação: a parte da Fase 6 do item
10, o teto por organização do item 21, o item 25 e as vagas restantes do item 30. Para a
segurança: registro de toda remoção de oportunidade, com a rota nova (item 1, [RS-50](#rs-50));
normalização de título, local, cidade e nome da organização, descrição sem invisíveis e
comparação pela chave (item 6, [RS-16](#rs-16), RS-35, RS-48); oportunidade datada e trava com
inscrição aceita (item 7, RS-48); destaque do link no detalhe (item 8, RS-21); teto de 1 ano
(item 20, RS-16); 409 de título repetido (item 21, RS-16); `campos` em parâmetro inválido (item
22, RS-16, RS-23); dica sobre dados de pessoas (item 23, RS-30); conversão da recusa da chave
estrangeira (item 26, RS-23); e o teste dos campos de controle na edição (item 27, RS-12). O
RR-10 foi revisto, o RR-24 foi respondido e entrou o RR-25. Os itens 9, 10 e 24 mudam só texto
de tela e entram aqui como mitigação nos fluxos F4 e F9 e como limite no RR-25. Os itens de tela
(2 a 5, 11 a 19, 25 e 28 a 30) são critérios de RF e de RNF e não têm RS próprio.

Pontos que a decisão não dizia. A CO-3 (apóstrofo), a CO-7 e a dica da CO-9 foram fechadas pela
coordenação no mesmo dia, pelo critério 14 e pela decisão de produto escrita em
[`02-requisitos.md`](02-requisitos.md), e deixaram de ser perguntas ao usuário; com ele ficava
só o aceite do RR-25, dado em 2026-12-04:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| CO-1 | Quais ações o registro guarda, e as regras do motivo | Hoje, só `REMOVIDA`: a decisão pede o registro da remoção, e publicar e editar ficam com as datas do item 7; a coluna da ação existe para o histórico receber ações novas sem mudar de forma. O motivo do `ADMIN` segue as regras do RS-49 (10 a 500 caracteres, no valor bruto). Para a dona, o corpo é opcional e o `motivo` enviado é ignorado, como o `motivo` no corpo da criação de categoria (CT-3); o `ADMIN` sem corpo recebe 400 no campo `motivo` | Decisão técnica deste documento, pelo padrão aprovado na fatia 3 | RS-50 |
| CO-2 | Como o autor "não impede a exclusão da conta" | O registro guarda o número do id da conta e o perfil, copiados, sem chave estrangeira para `usuario`, como o id da categoria no RS-49. Recusada: chave estrangeira anulável, zerada na exclusão da conta, como na denúncia (RS-32), porque seria um `UPDATE` num histórico só de inserção. O número que sobra não leva a linha nenhuma | Decisão técnica deste documento | RS-50, RS-32 |
| CO-3 | Tetos no valor bruto e caracteres da cidade | 200 caracteres para título, cidade e nome da organização (o teto da categoria), 400 para o local (o dobro do máximo) e 2000 para a descrição (o próprio máximo, porque nada é aparado). Na cidade, hífen é U+002D, e o apóstrofo pode ser o comum (U+0027) ou o tipográfico (U+2019), que o teclado do celular põe sozinho: recusá-lo faria a pessoa errar sem saber por quê. Para não haver duas grafias da mesma cidade, o U+2019 é trocado por U+0027 antes de gravar, e o filtro da busca e o termo das sugestões recebem a mesma troca antes de comparar; o banco agrupa as sugestões pelo agrupamento da coluna, sem acento e sem maiúscula, e a chave de comparação já trata os dois como iguais. (Antes, neste documento: o U+2019 era recusado) | Tetos: decisão técnica deste documento. Apóstrofo: decisão da coordenação em 2026-12-03, já escrita na regra "Cidade" e em RF-11 / CA-11 de `02-requisitos.md` | RS-16 |
| CO-4 | Onde fica a data da remoção, que a opção (a) de 2026-12-02 dizia não existir | No registro `REMOVIDA`, e só nele: a `oportunidade` continua só com `removida`. Uma coluna de data na oportunidade seria uma segunda cópia do mesmo fato | Decisão técnica deste documento; a revisão da opção (a) vem da decisão do usuário no item 1 | RS-50; RR-10 |
| CO-5 | Com a organização `APROVADA`, um nome de mesma chave grava a grafia nova? | Não: a edição é aceita e o nome gravado continua exatamente como estava. Gravar deixaria trocar maiúsculas, acentos e pontuação de um nome já analisado ("gov br" por "gov.br"). Trocar um número já é outra chave e recebe o 400 da trava (CO-7) | Decisão técnica deste documento: proteção antes de conveniência | RS-35 |
| CO-6 | Status da trava com inscrição aceita, e quando `editadaEm` é gravado | 409, como a redução de vagas abaixo das aceitas (RF-13 / CA-4); o mesmo valor não é alteração. Toda edição aceita grava `editadaEm`, mesmo com valores iguais, pelo motivo da CN-1 | Decisão técnica deste documento; a trava é construída na fatia 5 | RS-48 |
| CO-7 | O que é "título de mesma chave" entre as "disponíveis" | A chave do título e a do nome da organização **mantêm os números**: sem acentos, em minúsculas, só com letras e números, sem espaços, pontuação nem símbolos. Só a chave da categoria ignora os números (RF-09 / CA-19, decisão anterior do usuário). "Turma 1" e "Turma 2" convivem, e "Mutirão 2027" é publicado com o "Mutirão 2026" ainda na lista. "Disponível" é o de RF-11 / CA-13: não removida, aberta ou encerrada. (Antes, neste documento: a chave só com as letras, com a pergunta ao usuário) | Decisão da coordenação em 2026-12-03, pelo critério 14 da skill `criterios-do-andre` e pela decisão de produto escrita na regra "Chave de comparação" de `02-requisitos.md`; deixou de ser pergunta ao usuário | RS-16, RS-35, RS-48; RR-25 (d) |
| CO-8 | A retirada pela denúncia (RF-31, desejável) e o registro | Ela remove a oportunidade pelo caminho do `ADMIN` e precisa gravar o registro `REMOVIDA`; de onde vem o motivo (o da denúncia, um texto fixo ou um campo novo) fica para o planejamento do RF-31 | Em aberto até o RF-31 ser planejado; não bloqueia a fatia 4 | RS-50, RS-44 |
| CO-9 | Os limites que as decisões deixam | Reunidos no RR-25: registro sem tela de leitura e motivo lido pela organização; edição sem cópia do conteúdo; lista fechada de invisíveis e letra parecida; 409 só para o título de mesma chave; domínio parecido; texto público que fica no banco; moderação posterior | **RR-25 aceito pelo usuário em 2026-12-04**, já com os acréscimos dos cenários da fatia 5 em (b) e (h). A pergunta que vinha junto foi decidida pela coordenação em 2026-12-03: o campo do motivo, na janela de remoção do `ADMIN`, ganha a dica contra dado pessoal de terceiros, como a observação da aprovação (o texto entra em RF-18 / CA-1) | RR-25; RS-30, RS-50 |

### Cenários antecipados da fatia 5 (2026-12-04)

**Decidido pelo usuário em 2026-12-04:** "aprovado como você propôs", pela coluna "Decisão" de
[`cenarios/fatia-5.md`](cenarios/fatia-5.md). No mesmo dia ele aceitou o RR-23, com a condição
de o `ADMIN` escrever às organizações pelo `CONTATO_EMAIL` (CN-9), aceitou o RR-25 (CO-9) e
aprovou a CN-7. Para a segurança: local, início e modalidade nulos com a oportunidade
indisponível (item 1, [RS-22](#rs-22)); aviso de edição depois da inscrição, com o contorno da
trava aceito (item 3, [RS-48](#rs-48), RR-25 b); `mensagem` sem caracteres invisíveis, e a vazia
como ausente (item 14, [RS-16](#rs-16)); e aviso fixo na lista de inscritos (item 22,
[RS-30](#rs-30)). Sem código: o RR-10 reafirmado, sem a migração V4 (item 23), o RR-26 (item
25) e as anotações no RR-4 (item 26), no RR-25 h (item 27) e no RR-14 (item 29 a). O aviso
contra golpe no próximo passo da inscrição aceita (item 2) é critério de RF-20 / CA-5, como os
avisos da PA-4; o 404 do item 29 (b) tem teste de service e segue o RS-23; o item 24 fica para a
Fase 6. Os demais itens são textos e critérios de tela de RF e de RNF, sem RS próprio.

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| IN-1 | O teto do valor bruto da mensagem, e o que é mensagem "vazia" | Teto de 500 no valor recebido, o próprio máximo, como na descrição: nada é aparado. "Vazia" é a que, depois da retirada dos invisíveis, não tem nenhum caractere além dos do passo 1 (espaços, inclusive os do Unicode, tabulações e quebras de linha): é gravada como nula, na inscrição e na edição, com 201 ou 200, e não 400, porque a mensagem é opcional. Uma mensagem só de U+00A0 chegaria em branco à organização | Decisão técnica deste documento, a partir do item 14 | RS-16 |
| IN-2 | Com a oportunidade indisponível, o que mais sai da resposta | Só o local, o início e a modalidade, como diz o item 1, com qualquer status da inscrição. O título e o nome da organização ficam, para a pessoa reconhecer a inscrição e poder cancelá-la (RF-22); a mensagem é dela | Decisão técnica deste documento | RS-22 |
| IN-3 | Quando o aviso de edição aparece | Quando o `editadaEm` da oportunidade é posterior à data da inscrição. Não aparece com a oportunidade indisponível: "Confira o início e o local" contradiria o "Não vá ao local" de RF-20 / CA-3 | Decisão técnica deste documento; o critério de tela fica em RF-20 | RS-48 |
| IN-4 | Em qual requisito fica o aviso da lista de inscritos | No RS-30, com as outras dicas de tela sobre texto livre e dado pessoal: ele diz de onde vêm os dados e que o e-mail não é confirmado (RR-1). É aviso, não filtro | Decisão técnica deste documento | RS-30; RR-1 |
| IN-5 | A condição do aceite do RR-23 tem verificação? | Hoje, não: o e-mail à organização é escrito fora do sistema (RS-30), e nada confere que `CONTATO_EMAIL` e `ADMIN_EMAIL` são diferentes; o `.env.example` traz os dois com exemplos diferentes | **Decidida pelo usuário em 2026-12-04: sim.** A aplicação recusa iniciar quando `CONTATO_EMAIL` é igual a `ADMIN_EMAIL`, com mensagem de erro clara no log, sem mostrar os e-mails; conferência a mais no RS-29, com teste de inicialização. Construída como primeiro item da fatia 6. Detalhada nos cenários da fatia 6 (item 12): a comparação é feita depois da normalização do RS-16, e, fora do perfil `dev`, a falta de `CONTATO_EMAIL` também impede o início | RS-29; RR-23 |

### Cenários antecipados da fatia 6 (2026-12-04)

**Decidido pelo usuário em 2026-12-04:** "ok nas recomendações", com ajustes, pela coluna
"Decisão" de [`cenarios/fatia-6.md`](cenarios/fatia-6.md), e as cinco perguntas de
[`cenarios/cnpj.md`](cenarios/cnpj.md). Para a segurança: IN-5 com a normalização e a falta de
`CONTATO_EMAIL` fora do `dev` (item 12, [RS-29](#rs-29)); decisão da organização só no status
certo (item 1, [RS-15](#rs-15)); registro da desativação (itens 2, 3 e 19, [RS-51](#rs-51));
exclusão da conta de organização uma a uma, com versão e registro (item 7, [RS-50](#rs-50));
"Esqueci minha senha" sem limite por IP (item 9, [RS-38](#rs-38),
[ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)); trabalho assíncrono
sem exceção solta e com sinal no descarte e no 429 (item 23, [RS-42](#rs-42)); e o CNPJ (item
15 e `cnpj.md`, [RS-52](#rs-52), [ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md)).
Sem código: RR-16 estendido (item 24), RR-25 (g) fechado (item 26), RR-27 (item 25) e RR-28.

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| SG-1 | Sem o limite por IP, o uso do link fica com algum contador? | Não: nenhum contador entra no lugar (nem por token, nem global). O 400 do link que não vale é sempre o mesmo, e o link que não vale não chega ao BCrypt | Decisão técnica deste documento, pedida pelo usuário no item 9 | RS-37, RS-38; ADR-040 |
| SG-2 | Como o pedido é descartado com a fila cheia, e onde a linha do log é escrita | Pela política padrão do executor do Spring: com a fila cheia, a chamada ao método `@Async` lança `TaskRejectedException` na thread da requisição; quem chama a captura, escreve a linha fixa e responde o 202 de sempre. Nenhum executor próprio com descarte silencioso e nenhuma propriedade nova: o Spring Boot não tem propriedade para a política de rejeição (conferido no Context7 em 2026-12-04) | Decisão técnica deste documento | RS-36, RS-42 |
| SG-3 | No perfil `dev`, sem `CONTATO_EMAIL` | O backend inicia; a comparação com `ADMIN_EMAIL` só acontece quando as duas existem. Quem avalia na própria máquina não precisa preencher a variável | Decisão técnica deste documento | RS-29 |
| SG-4 | Duas decisões simultâneas sobre a mesma organização, inclusive a rejeição, que não traz `versao` | A gravação usa a versão da organização lida na própria operação: a que grava depois falha pela versão e responde 409, sem registro | Decisão técnica deste documento | RS-15 |
| SG-5 | Reativar pede motivo? | Não: o item 2 pede motivo "ao desativar". O `motivo` enviado na reativação é ignorado, e o registro `REATIVAR` nasce sem ele | Decisão técnica deste documento | RS-51; RR-10 |
| SG-6 | O registro de desativação impede a exclusão da conta? | Não: alvo e autor sem chave estrangeira, como no RS-50; a exclusão não apaga nem altera o registro | Decisão técnica deste documento | RS-51, RS-32 |
| SG-7 | Falha de versão em uma oportunidade durante a exclusão da conta | A exclusão inteira é desfeita e responde 409, nunca 500; a conta, as oportunidades e as inscrições ficam como estavam, e o cookie não é apagado | Decisão técnica deste documento | RS-50, RS-32 |
| SG-8 | A conferência do CNPJ conta para o mínimo de uma conferência? | Não: `CNPJ_CONFERIDO` sozinho responde 400 no campo `conferencias`. Ele confere um número público, não a organização; aprovar só com ele daria o selo a quem ninguém conferiu | Decisão técnica deste documento; **ajuste pedido a `02-requisitos.md`**: RF-08 / CA-37 ganha o caso, com a mensagem do 400 | RS-52, RS-15 |
| SG-9 | Organização sem responsável conta na unicidade do CNPJ conferido? | Não: ela não tem mais oportunidade no ar (RS-50), e contá-la deixaria a organização falsa que excluiu a conta segurar o CNPJ da verdadeira. Ela continua contando no aviso ao `ADMIN` (CA-38) | Decisão técnica deste documento | RS-52; RR-27 |
| SG-10 | Teto do valor bruto do CNPJ | 30 caracteres no valor recebido, conferidos antes de normalizar (o número formatado tem 18; a folga cobre espaços); acima, 400 no campo `cnpj` | Decisão técnica deste documento; **ajuste pedido a `02-requisitos.md`**: a regra "CNPJ" do vocabulário ganha o teto | RS-52 (no padrão de teto bruto do RS-16) |

### Publicação de teste (2026-12-05)

**Decidido pelo usuário em 2026-12-05**, sobre
[`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md): o plano está aprovado, os
itens marcados "Agora" entram nesta etapa e os de "Fase 6" ficam para ela. Para a segurança:

- **Decisão 5.** Demonstração ligada, com `DEMO_SENHA` forte, só para quem avalia; trava
  `DEMO_SENHA` diferente de `ADMIN_SENHA`; restauração escrita ([RS-29](#rs-29), RR-32).
- **Decisão 6.** Aviso fixo "Site de demonstração: as oportunidades são fictícias." enquanto
  `DEMO_ATIVA=true`, e uma frase no aviso de privacidade sobre o lugar dos dados e o envio do
  e-mail ([RS-31](#rs-31)). **Revista pelo usuário no mesmo dia, com a
  [busca ampliada](#busca-ampliada-2026-12-05):** a faixa fixa sai, porque empurrava o conteúdo.
  No lugar dela valem o selo "Exemplo fictício" no cartão, o aviso "Oportunidade fictícia,
  criada para demonstração." no detalhe, junto do local e junto de "Inscrever-se", que seguem o
  dado e não a variável, e uma linha de site de teste no rodapé e junto do aviso de privacidade
  do cadastro, enquanto `DEMO_ATIVA=true` ([RS-56](#rs-56)). A frase do aviso de privacidade
  continua como está (RS-31).
- **Decisão 7.** Conta `ADMIN` para quem avalia, com `ADMIN_EMAIL` dedicado ao projeto e
  `ADMIN_SENHA` exclusiva do site; a credencial só pelo formulário de entrega (RS-29).
- **Decisão 8.** Gmail só para envio, com segundo fator; `EMAIL_REMETENTE` no formato
  `Tsugira <SMTP_USER>`; trava `SMTP_USER` e `EMAIL_REMETENTE` diferentes de `ADMIN_EMAIL`
  (RS-29, RR-29).
- **Decisão 9.** A falta de limite de taxa fica como risco residual com data, e "pausar o
  serviço" entra no roteiro (RR-30).
- **Pedido novo, obrigatório antes de publicar.** Só a conta do `ADMIN_EMAIL` atual é `ADMIN`
  ativa, com os casos de borda (a) a (e) ([RS-55](#rs-55),
  [ADR-042](decisoes/ADR-042-admin-unico-ativo.md)).
- **Pedido novo.** Lista de usuários com filtros por situação (padrão: ativas) e por perfil,
  busca por nome ou e-mail e paginação; o `ADMIN` não exclui contas
  ([seção dos usuários](#usuários-registro-da-desativação-e-da-reativação)).

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| PT-1 | Estratégia de cabeçalhos encaminhados: `none` ou `native` (que daria `Secure` ao cookie `XSRF-TOKEN`) | `none`: a API não confia em cabeçalho de fora; o `XSRF-TOKEN` sem `Secure` é aceito | Decidido com o item 14 dos cenários | RS-24; RR-15; ADR-043 |
| PT-2 | A trava de `FRONTEND_ORIGEM` "fora do `dev`: `https`" pararia os testes, o CI e a máquina de quem avalia, que sobem o perfil padrão com `http://localhost` | `http` continua aceito com servidor local, em qualquer perfil; o formato (sem caminho, sem barra final) vale em todos os perfis | Decisão técnica deste documento | RS-41 |
| PT-3 | A variável `ADMIN_SENHA` é apagada do painel depois da primeira subida: a trava `DEMO_SENHA` diferente de `ADMIN_SENHA` não teria com o que comparar numa restauração da demonstração | A trava compara também com a senha gravada da conta do `ADMIN_EMAIL`, pelo BCrypt; vale em qualquer perfil, só com `DEMO_ATIVA=true` | Decisão técnica deste documento. Consequência: um `.env` local com as duas senhas iguais e a demonstração ligada deixa de subir | RS-29 |
| PT-4 | `EMAIL_REMETENTE` vem com nome de exibição | Compara-se o endereço entre `<` e `>`; sem eles, o valor inteiro | Decisão técnica deste documento | RS-29 |
| PT-5 | A linha de log do bloqueio: a cada 429 ou só quando o bloqueio começa; com ou sem id da conta | Uma linha por bloqueio iniciado, sem id: o contador é por e-mail, e buscar a conta abriria uma consulta antes da senha | Decisão técnica deste documento | RS-04 |
| PT-6 | Autor "sistema" no histórico de usuários, cuja coluna do autor é obrigatória desde a V4 | Autor nulo, com uma migração que só tira a obrigação. Descartados: o id 0, o id da conta `ADMIN` nova (ela não agiu) e uma conta "sistema" na tabela de usuários | Recomendação do pedido, confirmada: o código e o RS-51 só supõem autor na operação da API, que não muda | RS-51, RS-55; ADR-042 |
| PT-7 | `ADMIN_EMAIL` preenchido, sem conta, e `ADMIN_SENHA` vazia. Hoje o backend sobe sem criar `ADMIN`, e nenhum teste cobre o caso | O backend não inicia, e a mensagem manda definir `ADMIN_SENHA`. Subir em silêncio deixaria a conta antiga ativa com quem configurou achando que trocou; desativar as outras deixaria o sistema sem `ADMIN` | **Decidido em 2026-12-05 pela recomendação** (registrado no PR): o backend não inicia. A alternativa descartada era "nada muda, com uma linha de aviso no log" | RS-55 |
| PT-8 | O `ADMIN` atual reativa pela tela uma conta `ADMIN` antiga, e ela fica ativa até a próxima subida | Não é barrado: fica como risco (RR-33 a). Barrar seria um 409 novo em RF-25 | **Decidido em 2026-12-05 pela opção mais segura, e não pela recomendação ao lado** (registrado no PR): a reativação de conta `ADMIN` que não é a do `ADMIN_EMAIL` atual responde 409, sem gravar nada (UC-32; RF-25 / CA-18); o RR-33 (a) foi revisto | RS-55; RR-33 |
| PT-9 | A busca por nome ou e-mail num `GET` põe dado pessoal na URL, o que o RS-33 proíbe e o revisor de segurança reprova | O termo viaja no corpo de um `POST`; recomendação ao contrato: `POST /api/usuarios/busca` no lugar de `GET /api/usuarios` | **Decidido em 2026-12-05 pela recomendação** (registrado no PR): `POST /api/usuarios/busca`; a paginação segue o padrão das outras listas e o termo não vai ao endereço da tela. Se o usuário preferir o `GET` com o termo na consulta, o RS-33 ganha a exceção por escrito e o RR-31 (b) passa a incluir nomes e e-mails nos registros de acesso das plataformas | RS-33, RS-26; seção dos usuários |
| PT-10 | Limites do termo de busca e padrão dos filtros | Termo de 2 a 254 caracteres, com teto de 254 no valor bruto (o máximo de um e-mail); vazio é como ausente; `situacao` ausente vale `ATIVAS`; `perfil` ausente vale todos | Decisão técnica deste documento, pelo padrão do `termo` das cidades (RS-09); **ajuste pedido a `02-requisitos.md`** (RF-25) | RS-16; seção dos usuários |
| PT-11 | Texto da frase nova do aviso de privacidade | "No site publicado na internet, seus dados ficam guardados em servidores nos Estados Unidos, e o e-mail com o link de nova senha é enviado pelo Gmail, do Google.", nos dois cadastros, depois da frase do e-mail | Texto de tela decidido aqui, para constar no PR | RS-31 |
| PT-12 | Como a tela sabe que a demonstração está ligada | Sem operação pública nova e sem variável de prefixo novo: um campo numa resposta pública que já existe; a forma é do contrato | Decisão técnica deste documento; se o contrato precisar de operação nova, o RS-09 muda antes. O contrato escolheu o campo `demonstracao` de `GET /api/indicadores`, que repete `DEMO_ATIVA`. **Revisto na busca ampliada (2026-12-05):** esse campo deixa de alimentar a faixa fixa e passa a alimentar só a linha de site de teste do rodapé e do cadastro. Saber se **uma oportunidade** é fictícia é outra pergunta, com outra resposta: o `demonstracao` de cada item da busca e do detalhe, calculado pela organização dona, sem ler a variável (RS-56). Os dois campos têm o mesmo nome e fontes diferentes | Seção 7; RS-09, RS-27, RS-56 |
| PT-13 | A caixa de envio também não pode ser o `CONTATO_EMAIL` ("Gmail só para envio") | Fica por roteiro e revisão; a trava compara só com o `ADMIN_EMAIL`, que é o que a decisão 8 aprovou | Decisão técnica deste documento. Estender a trava ao `CONTATO_EMAIL` custa uma comparação, se o usuário quiser | RS-29; RR-29 |
| PT-14 | Versão fixa na imagem de base envelhece | O Dependabot passa a vigiar o `Dockerfile` (ecossistema `docker`, em `/backend`). **Revisto em 2026-12-05 (rodada 1 do `/gate` da busca ampliada):** ele só propõe versão nova para imagem, nunca abre PR de segurança; a imagem `maven` tem `ignore` total, porque a etiqueta embute o JDK, e a `eclipse-temurin` só recebe correções da linha 21 (ADR-003); até 2026-12-14, `open-pull-requests-limit: 0` suspende os PRs de versão nos quatro ecossistemas, e as imagens ficam sem atualização automática: a troca da etiqueta é à mão (em 2026-12-05, o JRE foi à 21.0.13.1) | Decisão técnica deste documento; é configuração, não biblioteca. **A pausa é decisão do usuário (2026-12-05), registrada em `ESTADO.md` e em `.github/dependabot.yml`**; o que ela deixa sem cobertura é risco aceito até a entrega e revisto nela | RS-53, RS-28; RR-31 (f) |

Os riscos RR-29, RR-31, RR-32 e RR-33 aguardam o aceite do usuário; o RR-30 foi aceito na
decisão 9.

**Contrato OpenAPI fora da publicação (decidido pelo usuário em 2026-12-05, depois da primeira
subida).** O log da subida avisou que `/v3/api-docs` vem ligado por padrão. Decisão: o contrato e
a interface do Swagger ficam desligados fora do perfil `dev`; fora dele, `GET /v3/api-docs`
responde 401, como toda rota fora da lista; quem avalia vê o contrato no perfil `dev`, na própria
máquina ([RS-09](#rs-09), [ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md), RR-12).
O ponto que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| PT-15 | Com qual propriedade a configuração de segurança decide se `GET /v3/api-docs` é público, e o que vale na falta dela | A do próprio contrato, `springdoc.api-docs.enabled`; os três pares da interface continuam com `springdoc.swagger-ui.enabled`. Na falta da propriedade, a rota não é pública: o springdoc liga o contrato por padrão, e a lista pública faz o contrário | Decisão técnica deste documento, pela opção mais fechada | RS-09 |

### Busca ampliada (2026-12-05)

**Decidido pelo usuário em 2026-12-05**, sobre
[`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md): os itens 1 a 23 entram agora, como
recomendados, inclusive os que revêem decisões anteriores (1, 3, 4, 7, 9, 13 e 15); o item 24
fica para a Fase 6. Para a segurança:

- **Itens 1 a 4 e 23; pergunta A.** A faixa fixa sai. Cada oportunidade fictícia sai marcada
  pela organização dona, e não por `DEMO_ATIVA`: selo "Exemplo fictício" no cartão e
  "Oportunidade fictícia, criada para demonstração." no detalhe, junto do local e junto de
  "Inscrever-se"; uma linha de site de teste no rodapé e no cadastro; a inscrição em
  oportunidade fictícia **não** é bloqueada ([RS-56](#rs-56), RR-32).
- **Itens 5, 11, 18 e 22; pergunta B.** O `texto` é aparado, conferido de 2 a 80 e só então
  separado; palavras de ligação e de intenção e a sigla de UF acompanhada são descartadas; no
  máximo 5 palavras chegam à consulta; entre as palavras vale E, sem volta a OU quando o
  resultado é vazio ([RS-16](#rs-16), RS-18).
- **Itens 8, 10, 15 e 19.** Lista fechada de seis campos, com o nome da organização; começo de
  palavra; escape num ponto só; tudo dentro do filtro de disponível e aberta
  ([RS-18](#rs-18), [RS-14](#rs-14)).
- **Item 14.** Entrada do dicionário sem categoria correspondente é ignorada (RS-16, RS-33).
- **Item 17.** O enchimento de palavras na descrição fica como risco residual (RR-34).
- **Item 20; pergunta C.** O dicionário não sai em resposta nem em log, não tem termo de saúde,
  religião, etnia nem orientação sexual, e "carente" e "pobre" ficam de fora
  ([RS-33](#rs-33)).
- **Item 21.** Saem `GET /api/oportunidades/cidades` e o parâmetro `cidade`
  ([RS-09](#rs-09), RS-16).
- **Pergunta D.** O enunciado do RS-31 não muda; mudam a ameaça da faixa (F13), o RR-32, a
  PT-12 e a decisão 6, e entra o RS-56.
- **Pedido novo, em PR próprio, logo depois deste.** Cidade pela lista oficial do IBGE, com o
  código gravado e a conferência no backend. Não está neste documento: quando entrar, a regra
  "Cidade" do RS-16 muda antes do código. (Entrou em 2026-12-06: bloco "Cidade pela lista do
  IBGE" do [RS-16](#rs-16), [RS-57](#rs-57) e a
  [subseção seguinte](#cidade-pela-lista-do-ibge-2026-12-06).)

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| BA-1 | O item 21 diz "RS-09 de 13 para 12 pares" | A lista já tinha 12 pares desde a saída do contrato OpenAPI, no mesmo dia; sem as sugestões de cidade são **11** no perfil padrão e 15 no perfil `dev` | Correção de contagem, conferida na configuração de segurança (12 pares fixos, um deles o das cidades). **A conferir nos outros documentos da fatia**, que podem ter repetido "12" | RS-09; seção 7 |
| BA-2 | Onde fica a linha de site de teste no cadastro, se o texto do aviso de privacidade é conferido palavra por palavra (RS-31, PS-18) | Junto do aviso, fora dele: o texto do aviso e o enunciado do RS-31 não mudam. O texto da linha é critério de RNF-08 | Decisão técnica deste documento, pela pergunta D | RS-56 |
| BA-3 | O que `GET /api/oportunidades/cidades` responde depois de retirada | Não ganha regra própria: cai no par do detalhe, com um id que não é número, e responde 400, sem lista | Decisão técnica deste documento; a conferir no teste do RS-09 | RS-09 |
| BA-4 | `cidade` enviado à busca depois de o parâmetro sair (endereço antigo guardado, chamada direta) | Ignorado, como todo parâmetro que a operação não conhece: não responde 400 e não filtra | Decisão técnica deste documento: não há recusa global de campo desconhecido (RS-12) | RS-16 |
| BA-5 | Ordem entre descartar palavras e contar as 5 | Descarta primeiro; as 5 seguintes chegam à consulta. Quais palavras são descartadas é critério de RF-15 | Decisão técnica deste documento, pelo texto do `ESTADO.md` ("cada palavra, sem as de ligação, até 5"); para a segurança, o que importa é o teto do que chega à consulta | RS-16 |
| BA-6 | Quanto é "vários KB" no teste do texto enorme | 4 000 caracteres: muito acima do teto de 80 e abaixo do limite da linha da requisição do servidor (a conferir o número) | Decisão técnica deste documento | RS-16 |
| BA-7 | Achar o começo de palavra com expressão regular no banco | Não: só `LIKE`, com o padrão montado pela consulta; nenhuma expressão regular recebe valor de fora, no servidor ou no banco | Decisão técnica deste documento, pelo item 22 | RS-18, RS-16 |
| BA-8 | Quais respostas levam `demonstracao` | A busca e o detalhe públicos, como aprovado, e as respostas de criar e de editar da própria organização (`POST /api/oportunidades` e `PUT /api/oportunidades/{id}`), que têm o formato do item da busca; em nenhuma o valor é lido de requisição. "Minhas inscrições" e "Minhas oportunidades" não | **Revisto em 2026-12-05 (rodada 1 do `/gate`):** dizia "só a busca e o detalhe públicos", mas as respostas de criar e de editar já saíam com o campo, e os testes do RS-56 conferem o 201 e o 200. Quem as recebe é a dona, e o valor é o mesmo que a busca mostra a qualquer pessoa: nada novo é exposto (RS-22). O que sobra está no RR-32 (g); estender às duas listas é decisão do usuário | RS-56, RS-22 |

O risco RR-34 entrou por decisão do usuário (item 17). As partes novas do RR-3, do RR-30 (f) e
do RR-32 (d, e, g) seguem as decisões dos itens 1 a 4 e 18 e da pergunta A.

### Cidade pela lista do IBGE (2026-12-06)

**Decidido pelo usuário em 2026-12-06**, sobre
[`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md): os itens 1 a 22 entram agora, como
recomendados; o 23 e o 24 ficam para depois. Para a segurança:

- **Pergunta A (item 1): sim.** A oportunidade com cidade antiga e inscrição aceita salva sem
  mudar a cidade e fica só sinalizada; a correção continua travada enquanto houver aceitas
  ([RS-48](#rs-48), RS-16; RR-35 b).
- **Pergunta B (item 12): sim.** A sinalizada segue na busca nesta etapa, sem aviso público; o
  prazo para corrigir fica para a Fase 6 (RR-35 a).
- **Pergunta C (item 15): sim.** A UF é `select` nativo com o nome do estado, e o combobox fica
  só na cidade. Para a segurança nada muda: o valor enviado continua a sigla, validada no
  servidor.
- **Pergunta D (item 16): mudou a recomendação.** Na oportunidade `ONLINE` a cidade é opcional,
  e o cartão e o detalhe mostram "Online" no lugar de cidade e UF ([RS-16](#rs-16)).
- **Itens 2, 4, 5, 9 e 20.** O pedido só com `cidade` e `uf`; o servidor resolve pela chave
  dentro da UF e grava código e nome da lista; lista versionada, de fonte única, com teste de
  estrutura e de igualdade entre as cópias; arquivo estático por UF, sem endpoint; teto antes
  de normalizar e comparação exata ([RS-57](#rs-57), ADR-045).
- **Itens 3, 10 e 11.** Migração que só preenche o que casa e não toca datas, versão nem
  histórico; edição do perfil com a mesma conferência, pelo `PUT` que já existe; marca
  calculada no servidor e aviso ao `ADMIN`, sem ação dele (RS-57, RS-16, RS-48).
- **Item 8.** Combobox sem biblioteca, opções como texto, filtro sem expressão regular (RS-57,
  RS-20, RS-28).

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| IB-1 | Ordem, na edição, entre a trava (409), a regra do campo (400) e a lista (400) | Teto e normalização primeiro. Com inscrição aceita, a trava decide antes: cidade alterada responde 409, e a igual não grava nada da cidade. Sem aceita, o dado antigo sem mudança nunca responde 400. Nos demais casos, a regra do campo e depois a lista | Decisão técnica deste documento, pela pergunta A: de outro modo a oportunidade travada com cidade antiga receberia 400 e não salvaria nada (item 1) | RS-16, RS-48 |
| IB-2 | Dado antigo sem mudança cuja chave existe na lista (a migração compara pelo banco, mais estreito que a chave) | Sem inscrição aceita, é corrigido na gravação, com código e nome da lista. Com aceita, nada é gravado e o registro continua sinalizado | Decisão técnica deste documento: sem a correção, quem escolhesse na lista a cidade de mesma chave continuaria sinalizado para sempre; com aceita, vale a letra da decisão A | RS-16, RS-48 |
| IB-3 | O que vai nos arquivos `{UF}.json` | Objetos `{ "codigo", "nome" }`, ordenados pelo nome; o pedido continua sem o código (RS-12) | Decisão do orquestrador ao gerar a lista (2026-12-06): o código é dado público, e com ele o teste de igualdade compara código e nome, o que pega um código trocado. MG, o maior, tem 35 KB | RS-57 |
| IB-4 | Quais respostas levam `cidadeForaDaLista` | `OrganizacaoResponse` (a dona, no perfil e nas respostas de cadastrar e de editar a organização; o `ADMIN`, na lista e na consulta de análise), `MinhaOportunidadeResponse` e `InscricoesOportunidadeResponse` (UC-19, só a dona). Não sai nas respostas de criar e de editar oportunidade (`OportunidadeResponse` é o item da busca pública) nem na busca e no detalhe públicos: a tela pública não mostra aviso nem selo | Decisão técnica deste documento; a tela pública sem aviso é a decisão B | RS-57, RS-48, RS-22 |
| IB-5 | O código do IBGE sai em resposta? | Não: nenhuma tela precisa dele | Decisão técnica deste documento (RS-22). O código é dado público; a razão é não crescer o contrato | RS-57 |
| IB-6 | Cidade vazia na oportunidade `ONLINE` | Ausente, nula ou vazia depois de normalizada vira nula, sem erro, como a mensagem da inscrição (IN-1). A UF continua obrigatória, pela decisão técnica registrada nos cenários | Decisão técnica deste documento, pela pergunta D | RS-16 |
| IB-7 | A regra dos caracteres da cidade (RF-11 / CA-11) continua, agora que há a lista? | Continua, como passo anterior à lista, e passa a valer para a organização, mas responde a mesma mensagem da lista, "Escolha uma cidade da lista." (RF-11 / CA-11 revisto): uma mensagem por vez (item 17). A regra só limita o que chega à consulta | Decisão técnica deste documento, alinhada com `02-requisitos.md` | RS-16 |
| IB-8 | Qual é o total de municípios do teste de estrutura | O que o script registrar no ADR-045 no dia do download (os cenários falam em 5.570) | Decisão técnica deste documento: o número não é escrito de memória | RS-57; ADR-045 |
| IB-9 | Como testar a reconciliação, se o Flyway recria o schema de teste antes da suíte | A reconciliação fica num arquivo próprio, só com `UPDATE`, que pode ser rodado de novo sem efeito; o teste roda esse mesmo arquivo sobre linhas preparadas, no MySQL real | Decisão técnica deste documento: conferir só o texto do arquivo não prova que o que a organização digitou foi preservado. **A conferir no Context7** o utilitário de script; outro meio de rodar o SQL real da migração sobre linhas preparadas também serve | RS-57 |

O risco RR-35 reúne o que as decisões A e B deixam e os limites da lista. O RR-25 (c) foi
resolvido na parte da cidade da organização; o resto dele continua.

### Acesso com sessão ativa e Ajuda por perfil (2026-12-06)

**Decidido pelo usuário em 2026-12-06**, sobre
[`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md): todos os itens como recomendados; 1 a
12 e 14 entram agora, e o 13 vira risco residual, sem código. Para a segurança:

- **Itens 1, 3, 4 e 5.** Um único componente de desvio para as quatro telas de acesso, lendo só
  `location.state.destino` pelo `destinoSeguro`, com troca da entrada do histórico, sem agir
  enquanto a sessão carrega nem com `state.sessaoExpirada` ([RS-43](#rs-43)).
- **Item 2.** Na `/nova-senha` com sessão ativa: token fora do endereço no primeiro desenho,
  aviso neutro sem nome nem e-mail, "Sair" que fica na tela com o mesmo token e formulário só
  depois do sucesso. Contraria RF-04 / CA-5 só nessa tela ([RS-41](#rs-41), RS-22, RS-30).
- **Itens 10, 11 e 12.** A "Ajuda" escolhe os itens pelo perfil; o texto da trava segue a
  redação do RS-48, sem citar a recusa; o `ADMIN` vê só "Quero trocar minha senha" e o e-mail
  da equipe ([RS-10](#rs-10)).
- **Item 13.** Conferir a sessão no servidor a cada abertura dessas telas não entra: RR-36.
- **Itens 6 a 9 e 14.** Sem regra de segurança nova: links para as telas de acesso só para
  visitante, dica neutra e erro em vermelho, grupos da "Ajuda" e o botão "Buscar
  oportunidades". No item 8, continua em vermelho o que barra o envio, como o aviso de
  caractere fora da regra da senha (RS-02).

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| AS-1 | Onde fica a regra "tela de acesso não é destino" | Dentro de `destinoSeguro`, para os dois pontos que navegam (login e desvio), comparando o caminho sem a consulta, o fragmento e a barra final, e sem diferenciar maiúsculas (o React Router também não diferencia) | Decisão técnica deste documento: uma função só mantém a regra em um lugar; aplicada só no desvio, o login ainda levaria a `/entrar` e dependeria de um segundo salto | RS-43 |
| AS-2 | O que impede o laço se a lista não reconhecer o caminho (maiúsculas, `%65ntrar`) | O desvio nunca repassa `destino` no estado da navegação: a segunda passagem termina em `/` | Decisão técnica deste documento: a garantia é de estrutura e não depende de a lista prever toda grafia que o roteador aceita | RS-43 |
| AS-3 | Como a `/nova-senha` espera a sessão sem deixar o token no endereço | A limpeza do endereço acontece no primeiro desenho e não depende da sessão; a rota fica fora do desvio | Decisão técnica deste documento, pelo item 2: uma tela de espera posta na frente da página deixaria o token na barra enquanto a sessão carrega | RS-41 |
| AS-4 | O que o "Sair" da `/nova-senha` faz além de não navegar | Os mesmos efeitos da saída comum: cookie apagado pelo servidor, usuário e rascunho esquecidos. Na falha, nada muda, e a tela diz que a conta continua aberta, sem nome nem e-mail e sem mandar fechar o navegador | Decisão técnica deste documento, por RS-07 e RF-04 / CA-12: um caminho de saída próprio não pode deixar rascunho de outra conta | RS-41, RS-07 |
| AS-5 | A entrada antiga de `/entrar` com `state.sessaoExpirada`, revisitada com sessão ativa (voltar ou recarregar) | Fica como está: o desvio não age, e o formulário de login aparece com o aviso de sessão terminada | **Decidido na construção (2026-12-06), registrado no PR.** É limite da regra aprovada no item 1, sem dano (RR-36 d); distinguir a ida forçada da volta pelo histórico é desenho do componente, e este documento não o impõe | RR-36 |
| AS-6 | O "Sair" do menu do topo, na `/nova-senha` com sessão ativa | Para a segurança, as duas saídas servem: se o do menu levar à página inicial, o token em memória se perde, e a pessoa reabre o link do e-mail, que continua valendo até o primeiro uso ou por 30 minutos (RS-37), sem novo pedido | **Aguarda `02-requisitos.md`**: se o "Sair" do menu se comporta, nessa tela, como o do aviso, é critério de tela | RS-41, RS-37 |

O risco RR-36 reúne o que o item 13 deixa, o que a API continua aceitando com sessão ativa e o
limite da marca `state.sessaoExpirada`.

### Fase 6: integração (2026-12-06)

**Decidido pelo usuário em 2026-12-06**, sobre [`cenarios/fase-6.md`](cenarios/fase-6.md): itens
1 a 12 como recomendados, inclusive o 3, que descarta um pedido dele (F6-6), e o 4, que muda o
texto de "Cadastrei o e-mail errado". Para a segurança:

- **Item 1.** Na lista do `ADMIN`, a data e o motivo da rejeição saem da linha da `REJEITADA` e
  ficam só no histórico; a `PENDENTE` em nova análise continua com "Rejeitada antes em… Motivo:"
  na linha e na janela de aprovação. A API não muda ([RS-15](#rs-15), RS-22).
- **Item 2.** A colagem de data só aceita formato inteiro e sem ambiguidade, com ano de 4
  algarismos e sem adivinhar a ordem ([RS-34](#rs-34)).
- **Item 3.** O campo de usuário oculto da `/nova-senha` foi descartado: a página continua
  conhecendo só o token ([RS-41](#rs-41), RS-39, RS-09, RS-07).
- **Item 4.** A equipe nunca troca e-mail nem data de nascimento à mão, nem pelo banco: a pessoa
  exclui a conta e se cadastra de novo. A "Ajuda" e as dicas não dizem como o e-mail do `ADMIN` é
  definido ([RS-32](#rs-32), [RS-10](#rs-10)).
- **Item 5.** O resumo de erros no topo não existe em Entrar nem em "Esqueci minha senha", nunca
  repete o valor digitado e não esconde a recusa do servidor ([RS-17](#rs-17), com remissão em
  RS-03, RS-36 e RS-46).
- **Item 11.** Os termos de benefício entram no dicionário da busca, e o que isso deixa é risco
  aceito: RR-37, com conferência no site publicado na Fase 7.
- **Itens 6 a 10 e 12.** Sem regra de segurança nova. No item 9, o dicionário continua sem
  "pobre" nem "carente" (RS-33); no 12, a organização continua lendo o motivo da própria
  rejeição (RF-07 / CA-1).

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| FI-1 | Onde fica a regra do resumo de erros | No RS-17, sem RS novo; RS-03, RS-36 e RS-46 só remetem a ele | Decisão técnica deste documento: o resumo é o modo de mostrar a validação espelhada, e as três regras são limites dele; um RS novo repetiria o RS-17 | RS-17 |
| FI-2 | O que o resumo faz com o `campos` da API | Usa só a chave, para achar o campo da tela; o nome no link vem da lista fixa da tela; chave sem campo correspondente não entra no resumo, e, se nenhuma corresponder, vale a mensagem geral da resposta | Decisão técnica deste documento, por RS-20 e RS-23: texto vindo da resposta não vira rótulo nem destino de link, e recusa do servidor nunca fica sem mensagem | RS-17 |
| FI-3 | Quem cadastrou o e-mail errado e não consegue entrar | Cria outra conta; a antiga fica como está, sem ação da equipe | Decidido pelo usuário (item 4). O que este documento anota: a conta antiga guarda nome e data de nascimento sob um e-mail que pode ser de outra pessoa, que a assume pela redefinição de senha. Já era assim (RR-1, RR-9 b) | RS-32; RR-1, RR-9 |
| FI-4 | O pedido de exclusão de conta desativada, atendido fora do sistema (RR-9 a) | Não muda: a regra nova proíbe **trocar** e-mail e data de nascimento à mão, não trata de apagar a conta a pedido da titular | Decisão técnica deste documento: apagar é direito da LGPD e não cria via de tomada de conta | RS-32; RR-9 |
| FI-5 | Os termos de benefício diante da regra do dicionário (RS-33) | Entram: não são termo de saúde, religião, etnia nem orientação sexual. Fica anotado um limite: "BPC" no endereço da busca sugere baixa renda e, por tabela, idade ou deficiência | Decidido pelo usuário (item 11). O limite é anotado por este documento, no RR-37 (b), **para o usuário conferir** | RS-33; RR-37 |
| FI-6 | Os critérios citados no item 1 dos cenários | O item cita "RF-11 / CA-25 e CA-27"; os critérios da lista do `ADMIN` são os de RF-08, e é a eles que o RS-15 remete | Correção de referência, sem mudança de regra | RS-15 |

### Fase 7: verificação (2026-12-06)

**Decidido pelo usuário em 2026-12-06**, sobre [`cenarios/fase-7.md`](cenarios/fase-7.md): os 26
itens como recomendados, com dois ajustes (F7-3, no texto do aviso, e F7-4, na credencial do
`ADMIN`). Para a segurança:

- **F7-1 e F7-23.** A idade é conferida comparando a data recebida com hoje menos 18 e menos 121
  anos, sem conta sobre ela; datas extremas respondem 400 no campo, antes da consulta de e-mail;
  quem nasceu em 29/02 completa 18 anos em 1º/03 (Lei 810/1949, art. 3º) ([RS-34](#rs-34)).
- **F7-2.** Na edição, o início novo não pode ser anterior ao dia de `criadaEm`; ajusta a P-15
  ([RS-16](#rs-16)).
- **F7-8.** O valor que o leitor de JSON não converte para o tipo do campo responde 400 em
  `campos.<caminho>`, com "Valor inválido." e nada da biblioteca ([RS-23](#rs-23), RS-16).
- **F7-9.** `page` acima do teto responde 400 em `campos.page`, antes da consulta
  ([RS-26](#rs-26)).
- **F7-10.** Teste parametrizado "nunca 500" por operação com corpo e por listagem paginada, só
  local e no CI; a skill `security-baseline` passa a resumir os 57 RS ([RS-23](#rs-23)).
- **F7-11.** A linha do 500 ganha o método e o padrão da rota, e nada mais ([RS-33](#rs-33)).
- **F7-4, F7-5 e F7-6.** Credencial do `ADMIN` só pelo formulário de entrega, com a senha trocada
  depois da avaliação; `DEMO_SENHA` nunca no repositório; nenhuma senha na conversa com o
  assistente; rodada adversarial só local; no site, só o percurso feliz com contas de teste
  ([RS-55](#rs-55), [RS-29](#rs-29),
  [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md),
  [roteiro](#roteiro-o-que-só-o-usuário-confere), itens 11 e 12).
- **F7-3.** O aviso fixo da busca por termo de benefício é critério de `02-requisitos.md` e reduz
  o RR-37; sem regra de segurança nova.
- **F7-12.** É espelho do RS-34 na tela (RS-17): 120 anos, comparação numérica e 29/02.
- **F7-18.** A auditoria só gera relatório; remoção em arquivo citado por um RS passa pelo
  `security-reviewer`, em commit separado, e controle de segurança (nulo conferido depois do
  `@NotNull`, o `@Null` do ADR-015) não é tratado como redundância.
- **F7-22.** Risco aceito pelo usuário, sem mudança: a tela confere datas com o relógio do
  navegador, e quem decide continua sendo o servidor (RS-17, RS-34).
- **Demais itens** (F7-7, F7-13 a F7-17, F7-19 a F7-21, F7-24 a F7-26). Sem regra de segurança
  nova. O HSTS e o 301 de `http`, conferidos antes da decisão, viraram evidência do
  [RS-54](#rs-54).

Pontos que a decisão não dizia:

| # | Ponto | Decisão | Situação | Onde ficou |
|---|---|---|---|---|
| FV-1 | Onde fica a rodada adversarial ("nunca 500") | No RS-23, como verificação, sem RS novo; a lista de operações e de listagens do teste fica no próprio RS-23 | Decisão técnica deste documento: "entrada do cliente nunca recebe 500" já é o que o RS-23 pede; um RS novo repetiria o RS-23 | RS-23 |
| FV-2 | Como o piso do início se compara com `criadaEm`, que tem hora | Por dia, no fuso de Brasília: vale o início a partir de 00:00 do dia da publicação | Decisão técnica deste documento: o teto já compara por dia, e a organização corrige a data no mesmo dia em que publicou sem esbarrar na hora | RS-16 |
| FV-3 | O início gravado antes da publicação (possível até aqui, pela P-15), numa edição que não o muda | Não passa pelo piso; qualquer outro valor passa | Decisão técnica deste documento: com o piso e a trava do RS-48 juntos, a oportunidade com inscrição aceita ficaria sem edição possível; segue a decisão do usuário sobre a cidade antiga (RS-57, pergunta A) | RS-16, RS-48 |
| FV-4 | O caminho do erro dentro de uma lista (um item de `conferencias`) | Só os nomes de propriedade, unidos por ponto; a posição na lista fica de fora, e o erro sai na chave da lista | Decisão técnica deste documento: a tela marca o campo, não o item (RS-17, FI-2), e a chave fica só com nomes declarados no DTO | RS-23 |
| FV-5 | O que responde a leitura que falha sem caminho (JSON malformado, corpo vazio, corpo que não é objeto) | O 400 genérico de sempre, sem `campos`; nunca 500 | Decisão técnica deste documento: sem caminho não há campo a marcar, e inventar uma chave poria na resposta texto que não é do DTO | RS-23 |
| FV-6 | O teto de `page`: valor, relação com `size`, mensagem e lugar | 42 949 672 com qualquer `size`; 400 em `campos.page` com "Valor inválido."; conferido num ponto só, antes do service, nas seis listagens paginadas | Decisão técnica deste documento: é o maior valor seguro com a página de 50, o máximo; um teto por `size` daria mais números para testar sem servir a ninguém, porque nenhuma lista chega perto; a mensagem é a do parâmetro que não converte | RS-26 |
| FV-7 | A linha do 500 quando o erro acontece antes de a rota ser escolhida (num filtro) | Sem método nem padrão: o texto fixo `sem rota` e a classe da exceção | Decisão técnica deste documento: o método e o padrão só são escritos quando vêm do mapeamento; sem ele, o único texto disponível seria o do cliente | RS-33 |
| FV-8 | Os 121 anos de quem nasceu em 29/02 | Completos em 1º/03 nos anos não bissextos, pela mesma regra dos 18 anos | Decisão técnica deste documento, pela decisão do F7-23: a comparação com hoje menos 121 anos dá esse resultado sem regra própria, e dois dias de corte diferentes para a mesma data seriam incoerentes | RS-34 |
| FV-9 | Como o usuário troca a senha do `ADMIN` publicado depois da avaliação | Ele mesmo, pela troca de senha de "Meus dados", com a senha atual; nunca pela variável nem só trocando o `ADMIN_EMAIL` (revisto em 2026-12-10: o e-mail também será trocado, depois da senha); a senha nova cumpre o RS-02, é exclusiva do site e diferente da `DEMO_SENHA` | Decisão técnica deste documento, pela decisão do F7-4 ("troca a `ADMIN_SENHA`"): a variável só é lida na criação da conta e já foi apagada do painel (RS-29), e trocar o `ADMIN_EMAIL` criaria outra conta (RS-55); pela tela, as sessões de quem avaliou caem (RS-40); a trava do RS-29 contra a `DEMO_SENHA` só roda na subida, e por isso a diferença fica por roteiro | RS-55, RS-29, RS-32, RS-40 |
| FV-10 | O que o teste "nunca 500" exige do campo de texto obrigatório só com U+00A0 | 4xx, e nada criado nem alterado: campo obrigatório feito só de espaços do Unicode conta como vazio; no pedido de redefinição, a resposta única do RS-36 também atende | Decisão técnica deste documento, pelo RS-16: o U+00A0 já é espaço na normalização da fatia 3; se o teste mostrar um campo que ainda o aceita como valor, a correção usa a mesma troca e o mesmo aparo, sem regra nova de conteúdo | RS-23, RS-16 |
| FV-11 | Qual é a única requisição de data extrema no site publicado | Depois do deploy da Fase 7, um `POST /api/usuarios` com o token CSRF (RS-08), `dataNascimento` igual a `+999999999-12-31` e um e-mail `@example.com` sem conta: 400 em `campos.dataNascimento`, nunca 500. Uma só, sem repetir | Decisão técnica deste documento: comprova a correção onde o 500 apareceu (F7-1), no caso mais grave, sem sondar o site (ADR-046) | RS-34, RS-23 |

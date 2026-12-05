# Diagramas de atividades

> **Situação:** aprovado na Fase 3 (PR #13); sem mudança na Fase 4. Só muda junto com o código,
> no mesmo PR. No **PR de planejamento das lacunas** (2026-12-02, só documentos) o diagrama 1
> ganhou a confirmação de senha e o login depois do cadastro, o diagrama 3 ganhou o local e o
> início da oportunidade, e entrou o diagrama 6, da redefinição de senha. No **PR de senhas**
> (2026-12-02, documentos), o diagrama 1 passou a citar a regra revista da senha e o diagrama 6
> ganhou a comparação com a senha anterior, depois de o link ser gasto, e o aviso no login (RS-47).
> Na **fatia 2** (2026-12-03, decisão do usuário), o diagrama 2 ganhou a conferência e a
> observação da aprovação, com o caminho do 400 (RF-08 / CA-13 a CA-16, RS-15). Nos **cenários
> antecipados da fatia 2** (2026-12-03, decisões do usuário), o diagrama 2 ganhou a consulta de
> análise ao abrir a aprovação, a conferência da versão, com o caminho do 409, a cópia dos dados em
> cada decisão e a data da edição (RF-08 / CA-20 a CA-25, RS-15, RS-48), e o diagrama 1, o texto
> novo de "Cadastro recebido" (RF-03 / CA-1).

Os fluxos de negócio principais, com as decisões e os caminhos de erro. Cada losango é uma
decisão; cada caixa que termina em um código HTTP é um caminho de erro em que **nada é gravado**.
Os nomes de rotas e de campos são os de [`classes.md`](classes.md); o passo a passo entre as
classes está nos arquivos de [`sequencia/`](sequencia/README.md).

## 1. Cadastro com validação de idade

Vale para o cadastro de cidadão (UC-01, RF-01) e para o de organização (UC-02, RF-03). A idade
mínima de 18 anos é decidida no backend, com o relógio do servidor
([RS-34](../03-seguranca.md#rs-34)); a validação da tela é só uma ajuda. O campo `perfil` no corpo
faz o cadastro ser recusado ([ADR-015](../decisoes/ADR-015-campo-perfil-recusado-no-cadastro.md)),
e o perfil gravado é sempre definido pelo servidor. No cadastro de organização, usuário e
organização são gravados na mesma transação: se um falha, nenhum é criado (RF-02 / CA-5).
"Confirmar senha" é conferido só na tela e não vai para a API (RF-01 / CA-12, P-17). Depois do
201 não há login automático: a tela abre o login com o e-mail preenchido (RF-01 / CA-11,
RF-03 / CA-9). Desde o PR 4, o nome é aparado (sem os espaços das pontas, inclusive o não
separável, U+00A0) antes de conferido e de gravado, na tela e no `UsuarioService.criarUsuario`
(RF-01 / CA-21, decisão (b) do usuário).

```mermaid
flowchart TD
    inicio(["Visitante abre o cadastro de cidadão ou de organização"])
    preenche["Preenche os dados, confirma a senha e marca o aceite do aviso de privacidade"]
    tela{"Formulário válido na tela, com a senha na regra, as duas senhas iguais, 18 anos ou mais e aceite marcado?"}
    erroTela["Mostra a mensagem junto ao campo e não chama a API"]
    envia["POST /api/usuarios ou POST /api/organizacoes"]
    dto{"Corpo válido? Limites, regra da senha (caracteres, 8 a 72, letra maiúscula, letra minúscula, número e símbolo), aceite e ausência do campo perfil"}
    e400dto["400 com os campos inválidos"]
    nome{"Nome sem os espaços das pontas tem 2 caracteres ou mais? (PR 4)"}
    e400nome["400 em nome: O nome deve ter de 2 a 120 caracteres."]
    idade{"Completou 18 anos até a data do servidor?"}
    e400idade["400 em dataNascimento: É preciso ter 18 anos ou mais para se cadastrar."]
    email{"E-mail normalizado já tem conta?"}
    e409["409: Este e-mail já está cadastrado."]
    grava["Grava o Usuario: senha em BCrypt, perfil e criadoEm definidos pelo servidor"]
    tipo{"É cadastro de organização?"}
    gravaOrg["Grava a Organizacao com status PENDENTE, na mesma transação"]
    ok["201"]
    fimCidadao(["Abre o login, sem sessão, com o e-mail preenchido: Conta criada. Entre para continuar."])
    fimOrg(["Abre o login, sem sessão, com o e-mail preenchido: Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar. Depois do login, abre Minha organização"])

    inicio --> preenche --> tela
    tela -- "não" --> erroTela --> preenche
    tela -- "sim" --> envia --> dto
    dto -- "não" --> e400dto
    dto -- "sim" --> nome
    nome -- "não" --> e400nome
    nome -- "sim" --> idade
    idade -- "não, ou data futura" --> e400idade
    idade -- "sim" --> email
    email -- "sim" --> e409
    email -- "não" --> grava --> tipo
    tipo -- "não" --> ok
    tipo -- "sim" --> gravaOrg --> ok
    ok --> fimCidadao
    ok --> fimOrg
```

## 2. Aprovação de organização

Do cadastro até a organização poder publicar (UC-02, UC-25, UC-26, UC-27 e UC-14; RF-03, RF-07 e
RF-08). Só o `ADMIN` leva uma organização a `APROVADA`, e cada decisão acrescenta um registro ao
histórico ([RS-15](../03-seguranca.md#rs-15)). Desde a fatia 2 (decisão do usuário em 2026-12-03),
a aprovação exige pelo menos um item conferido e uma observação de 10 a 500 caracteres, que ficam
no registro (RF-08 / CA-13 a CA-16); o `ADMIN` lê o histórico em
[UC-43](sequencia/UC-43-consultar-historico-de-decisoes.md), que só consulta e por isso não está
no diagrama. **Desde a fatia 6** (RF-08 / CA-34, decisão do usuário em 2026-12-04), o `ADMIN`
aprova só a organização `PENDENTE` e rejeita a `PENDENTE` ou a `APROVADA`; fora disso a API
responde 409 com "Esta organização já foi analisada.", e a `REJEITADA` não tem ação. Rejeitar uma
organização já aprovada tira as oportunidades dela do ar na hora
(RF-08 / CA-5, CA-35). A organização rejeitada só volta para `PENDENTE` quando corrige os dados; a
aprovada edita os dados sem nova análise, mas não muda o nome ([RS-35](../03-seguranca.md#rs-35)).
Ainda na fatia 6, a aprovação aceita a conferência `CNPJ_CONFERIDO` só para organização com CNPJ,
não a conta para o mínimo de um item conferido (sozinha, 400 com "Marque pelo menos um item além
do CNPJ.") e é recusada com 409 quando outra organização com responsável já tem o selo sobre o
mesmo CNPJ (RF-08 / CA-37, CA-39; RS-52, SG-8 e SG-9); os três ramos estão no
[UC-26](sequencia/UC-26-aprovar-organizacao.md) e não neste diagrama.

Cenários da fatia 2 (decisões do usuário em 2026-12-03). Ao abrir a aprovação, a tela consulta os
dados de análise ([UC-44](sequencia/UC-44-consultar-analise-da-organizacao.md)) e envia, com as
conferências, a versão que recebeu: se a organização mudou depois da consulta, a aprovação
responde 409 e nada é gravado, e a tela consulta de novo, desmarca as conferências e mantém a
observação (RF-08 / CA-23). A rejeição não leva versão. Toda decisão guarda a cópia de nome,
descrição, cidade, UF e link, e toda edição aceita do perfil grava a data e a hora em `editadoEm`
(RF-08 / CA-16, CA-24; [RS-48](../03-seguranca.md#rs-48)). O 409 da gravação que perde a corrida
para outra (em aprovar, rejeitar ou editar) não está no diagrama: na edição, é tratado pelo
`ApiExceptionHandler.tratarConflitoDeVersao` (em
[`classes.md`](classes.md#segurança-inicialização-e-erros)); desde a fatia 6, em aprovar e
rejeitar, o `OrganizacaoService` grava com `saveAndFlush` e troca a falha por
`ConflitoException("Esta organização já foi analisada.")` (UC-26, UC-27).

```mermaid
flowchart TD
    cadastro(["Organização cadastrada"])
    pendente["Status PENDENTE: não cria oportunidade nem vê inscrições"]
    lista["ADMIN lista as organizações, com o filtro de status"]
    perfilAdmin{"Quem pede é ADMIN?"}
    e403["403"]
    existe{"A organização existe e tem responsável?"}
    e404["404"]
    decisao{"Aprovar ou rejeitar?"}
    motivo{"Motivo informado, de 10 a 500 caracteres?"}
    e400["400: Informe o motivo da rejeição."]
    conferido{"Pelo menos um item conferido, todos da lista, e observação de 10 a 500 caracteres?"}
    e400aprova["400 em conferencias, em observacao ou em versao"]
    analise["Consulta de análise: dados, versão, e-mail do responsável, aviso de nome repetido e última decisão"]
    statusAprova{"Está PENDENTE?"}
    statusRejeita{"Está PENDENTE ou APROVADA?"}
    e409status["409: Esta organização já foi analisada."]
    versao{"A versão enviada é a gravada?"}
    e409["409: Os dados da organização mudaram. Confira de novo."]
    aprova["Status APROVADA e motivo apagado"]
    rejeita["Status REJEITADA e motivo gravado"]
    historico["Acrescenta DecisaoOrganizacao: decisão, data e hora e id do ADMIN, a cópia de nome, descrição, cidade, UF e link, com as conferências e a observação na aprovação, ou o motivo na rejeição"]
    aprovada(["APROVADA: publica e gerencia inscrições"])
    rejeitada(["REJEITADA: oportunidades fora do ar, sem acesso aos inscritos"])
    edita["Responsável edita o perfil da organização"]
    nome{"Está APROVADA e o nome enviado é diferente do gravado?"}
    e400nome["400 em nome: O nome não pode ser alterado depois da aprovação."]
    estava{"Estava REJEITADA?"}
    mantem["Grava os dados e editadoEm e mantém o status"]
    volta["Grava os dados e editadoEm, apaga o motivo e volta para PENDENTE"]

    cadastro --> pendente --> lista --> perfilAdmin
    perfilAdmin -- "não" --> e403
    perfilAdmin -- "sim" --> existe
    existe -- "não" --> e404
    existe -- "sim" --> decisao
    decisao -- "aprovar" --> analise --> conferido
    conferido -- "não" --> e400aprova
    conferido -- "sim" --> statusAprova
    statusAprova -- "não" --> e409status --> lista
    statusAprova -- "sim" --> versao
    versao -- "não" --> e409 --> analise
    versao -- "sim" --> aprova --> historico
    decisao -- "rejeitar" --> motivo
    motivo -- "não" --> e400
    motivo -- "sim" --> statusRejeita
    statusRejeita -- "não" --> e409status
    statusRejeita -- "sim" --> rejeita --> historico
    historico -- "aprovada" --> aprovada
    historico -- "rejeitada" --> rejeitada
    aprovada -- "ADMIN rejeita" --> lista
    aprovada --> edita
    rejeitada --> edita
    pendente --> edita
    edita --> nome
    nome -- "sim" --> e400nome
    nome -- "não" --> estava
    estava -- "não" --> mantem
    estava -- "sim" --> volta --> pendente
```

## 3. Publicação de oportunidade

Criar uma oportunidade (UC-15, RF-11). A dona é sempre a organização do usuário da sessão: um
identificador de dona enviado no corpo é ignorado ([RS-12](../03-seguranca.md#rs-12)). O status da
organização é lido do banco na hora ([RS-13](../03-seguranca.md#rs-13)). A oportunidade criada fica
disponível de imediato; a moderação é posterior (P-2): o `ADMIN` remove a que foge às regras do
edital (UC-18, RF-18), e o formulário avisa quem publica (RF-10 / CA-2). Editar (UC-17) passa
pelas mesmas decisões e ainda confere o dono e as vagas já aceitas. Desde o planejamento das
lacunas (fatia 4), a oportunidade tem local e início: o local é obrigatório fora da modalidade
`ONLINE` (RF-11 / CA-7), e o início não pode estar no passado **na publicação**; na edição, a
pergunta do início no passado não existe (RF-11 / CA-8, RF-13, P-15).

```mermaid
flowchart TD
    inicio(["Organização abre o formulário de oportunidade"])
    aviso["A tela mostra o aviso do edital: só oportunidades gratuitas, para 18 anos ou mais, sem saúde, esporte ou religião"]
    envia["POST /api/oportunidades"]
    sessao{"Tem sessão válida?"}
    e401["401 e a tela leva ao login"]
    perfil{"Perfil ORGANIZACAO?"}
    e403perfil["403"]
    dto{"Corpo válido? Tamanhos, vagas de 1 a 9999, início informado, público, modalidade e UF da lista, link https"}
    e400dto["400 com os campos inválidos"]
    aprovada{"Organização APROVADA no banco?"}
    e403org["403: Sua organização ainda não foi aprovada para publicar."]
    prazo{"Prazo é hoje ou uma data futura?"}
    e400prazo["400 em prazo: O prazo deve ser hoje ou uma data futura."]
    modalidade{"A modalidade é ONLINE?"}
    semLocal["Descarta o local enviado: fica nulo"]
    local{"Local informado, com 5 a 200 caracteres?"}
    e400local["400 em local: Informe o endereço onde a oportunidade acontece."]
    comeco{"O início é igual ou posterior ao instante do servidor?"}
    e400inicio["400 em inicio: Essa data já passou. Escolha uma data e um horário a partir de agora."]
    categoria{"A categoria existe?"}
    e400cat["400 em categoriaId"]
    grava["Grava a Oportunidade da organização da sessão, com removida falso"]
    ok(["201: aparece em Minhas oportunidades e na busca pública"])
    foge{"Depois de publicada, foge às regras do edital?"}
    remove["ADMIN remove: removida passa a verdadeiro"]
    fica(["Continua disponível"])
    indisponivel(["Some da busca, o detalhe responde 404 e as inscrições mostram Oportunidade indisponível"])

    inicio --> aviso --> envia --> sessao
    sessao -- "não" --> e401
    sessao -- "sim" --> perfil
    perfil -- "não" --> e403perfil
    perfil -- "sim" --> dto
    dto -- "não" --> e400dto
    dto -- "sim" --> aprovada
    aprovada -- "não" --> e403org
    aprovada -- "sim" --> prazo
    prazo -- "não" --> e400prazo
    prazo -- "sim" --> modalidade
    modalidade -- "sim" --> semLocal --> comeco
    modalidade -- "não" --> local
    local -- "não" --> e400local
    local -- "sim" --> comeco
    comeco -- "não" --> e400inicio
    comeco -- "sim" --> categoria
    categoria -- "não" --> e400cat
    categoria -- "sim" --> grava --> ok --> foge
    foge -- "não" --> fica
    foge -- "sim" --> remove --> indisponivel
```

## 4. Ciclo de vida da inscrição

Da inscrição ao desfecho (UC-21, UC-23, UC-24, UC-20 e UC-08; RF-19 a RF-24 e RF-27). A inscrição
nasce `PENDENTE`; a organização dona, se estiver aprovada, define `ACEITA` ou `RECUSADA` e pode
trocar uma pela outra, mas nunca voltar para `PENDENTE`. O número de aceitas não passa das vagas
(P-5). Cancelar apaga a inscrição
([ADR-005](../decisoes/ADR-005-cancelar-inscricao-remove-registro.md)): a vaga é liberada e a
pessoa pode se inscrever de novo. Quando a oportunidade fica indisponível, a inscrição continua
visível para a pessoa, sem edição da mensagem (P-6).

```mermaid
flowchart TD
    inicio(["Cidadão escolhe Inscrever-se no detalhe da oportunidade"])
    disponivel{"A oportunidade existe e está disponível?"}
    e404["404: Oportunidade não encontrada."]
    aberta{"O prazo ainda não passou?"}
    e409prazo["409: As inscrições desta oportunidade estão encerradas."]
    repetida{"A pessoa já tem inscrição nesta oportunidade?"}
    e409rep["409: Você já está inscrito nesta oportunidade."]
    mensagem{"Mensagem com até 500 caracteres?"}
    e400["400: A mensagem pode ter no máximo 500 caracteres."]
    pendente["Inscrição PENDENTE, do usuário da sessão"]
    acao{"O que acontece em seguida?"}
    editavel{"Está PENDENTE e a oportunidade está disponível?"}
    e409edita["409: mensagem só muda enquanto pendente e com a oportunidade disponível"]
    novaMensagem["Grava a nova mensagem"]
    dona{"Quem decide é a organização dona, e ela está APROVADA?"}
    e403["403"]
    valor{"Novo status é ACEITA ou RECUSADA?"}
    e400status["400"]
    vagas{"Vai para ACEITA e todas as vagas já estão aceitas?"}
    e409vagas["409: Todas as vagas desta oportunidade já foram preenchidas."]
    aceita["ACEITA"]
    recusada["RECUSADA"]
    cancela["Cidadão cancela, ou exclui a própria conta"]
    apagada(["Inscrição apagada: a vaga é liberada e a pessoa pode se inscrever de novo"])
    some["A oportunidade é removida ou a organização deixa de estar aprovada"]
    indisponivel(["A inscrição continua na lista da pessoa, com Oportunidade indisponível"])

    inicio --> mensagem
    mensagem -- "não" --> e400
    mensagem -- "sim" --> disponivel
    disponivel -- "não" --> e404
    disponivel -- "sim" --> aberta
    aberta -- "não" --> e409prazo
    aberta -- "sim" --> repetida
    repetida -- "sim" --> e409rep
    repetida -- "não" --> pendente --> acao
    acao -- "cidadão edita a mensagem" --> editavel
    editavel -- "não" --> e409edita
    editavel -- "sim" --> novaMensagem --> acao
    acao -- "organização altera o status" --> dona
    dona -- "não" --> e403
    dona -- "sim" --> valor
    valor -- "não" --> e400status
    valor -- "sim" --> vagas
    vagas -- "sim" --> e409vagas
    vagas -- "não, vai para ACEITA" --> aceita
    vagas -- "não, vai para RECUSADA" --> recusada
    aceita -- "a organização corrige" --> dona
    recusada -- "a organização corrige" --> dona
    acao -- "cidadão desiste" --> cancela
    aceita --> cancela
    recusada --> cancela
    cancela --> apagada
    acao -- "a oportunidade sai do ar" --> some --> indisponivel
    indisponivel --> cancela
```

## 5. Limite de tentativas de senha

O contador do [RS-04](../03-seguranca.md#rs-04), usado no login (UC-03) e na conferência da senha
atual (UC-07 e UC-08). É código de produção de `TentativaLoginService` e fica na memória do
backend ([ADR-010](../decisoes/ADR-010-limite-de-tentativas-de-login.md)). O contador é por
e-mail normalizado, exista a conta ou não, e o tempo vem do relógio injetado. O bloqueio é
conferido **antes** da senha: bloqueado, nem a senha certa entra. Na mesma operação sincronizada
a tentativa é **reservada**, e as tentativas em andamento contam junto com as falhas: requisições
em paralelo não passam, juntas, de 5 conferências de senha
([ADR-027](../decisoes/ADR-027-tentativa-reservada-antes-da-conferencia.md)). No teto de 10 000
e-mails, um bloqueio ativo só é descartado se todas as entradas estiverem bloqueadas.

```mermaid
flowchart TD
    inicio(["Chega uma tentativa com e-mail e senha"])
    longo{"E-mail com mais de 254 caracteres?"}
    e401longo["401 genérico, sem consultar o banco e sem entrar no contador"]
    bloqueado{"O e-mail está bloqueado agora, ou as falhas da janela mais as tentativas em andamento já somam 5?"}
    e429["429: Muitas tentativas. Aguarde 15 minutos e tente de novo."]
    reserva["Reserva a tentativa, na mesma operação sincronizada da pergunta anterior"]
    confere{"A senha confere e a conta está ativa?"}
    inesperado["Erro inesperado na conferência: libera a reserva, sem contar falha"]
    e500(["500, e o e-mail não fica travado"])
    libera["Libera a reserva"]
    sucesso["No login, apaga as falhas e o bloqueio do e-mail"]
    ok(["Segue a operação"])
    janela{"Existe janela de 15 minutos aberta para o e-mail?"}
    teto{"Já há 10 000 e-mails guardados?"}
    descarta["Descarta as entradas vencidas e, se ainda faltar lugar, a mais antiga não bloqueada. Bloqueio ativo só sai, o mais antigo, se todas estiverem bloqueadas"]
    abre["A reserva vira falha: abre a janela agora, com 1 falha"]
    soma["A reserva vira falha: soma 1 falha na janela"]
    quinta{"Chegou a 5 falhas na janela?"}
    bloqueia["Bloqueia o e-mail por 15 minutos, contados desta falha"]
    erro(["401 no login, ou 400 Senha atual incorreta."])

    inicio --> longo
    longo -- "sim" --> e401longo
    longo -- "não" --> bloqueado
    bloqueado -- "sim" --> e429
    bloqueado -- "não" --> reserva --> confere
    confere -- "erro inesperado" --> inesperado --> e500
    confere -- "sim" --> libera --> sucesso --> ok
    confere -- "não" --> janela
    janela -- "não, ou a anterior venceu" --> teto
    teto -- "sim" --> descarta --> abre
    teto -- "não" --> abre
    abre --> erro
    janela -- "sim" --> soma --> quinta
    quinta -- "sim" --> bloqueia --> erro
    quinta -- "não" --> erro
```

A pergunta do teto passou para **antes** de a janela nova ser aberta: é a ordem em que o
`TentativaLoginService` abre lugar, e é o que garante que a falha nova seja contada mesmo quando
todas as outras entradas estão bloqueadas. Só a falha confirmada ocupa lugar no teto; a reserva,
não.

## 6. Redefinição de senha

Do "Esqueci minha senha" até a pessoa entrar com a senha nova (UC-36 e UC-37; RF-29,
[RS-36](../03-seguranca.md#rs-36) a [RS-42](../03-seguranca.md#rs-42)). O pedido responde sempre
202, com o mesmo corpo, exista a conta ou não; tudo o que depende de a conta existir roda
**depois** da resposta (parte tracejada do diagrama). O token viaja no fragmento do link, sai da
barra de endereço ao abrir a página e só vai para a API no corpo do `POST`; nenhum `GET` o confere
nem o gasta. O banco guarda só o hash, um pedido por conta, com validade de 30 minutos. O consumo
do token e a gravação da senha acontecem na mesma transação. A redefinição grava o corte de
sessões, zera o contador de tentativas de login e **não abre sessão**
([ADR-030](../decisoes/ADR-030-redefinicao-de-senha-encerra-sessoes.md)). O envio do e-mail fica
atrás de uma interface ([ADR-029](../decisoes/ADR-029-envio-de-email-atras-de-interface.md)).

```mermaid
flowchart TD
    inicio(["Pessoa escolhe Esqueci minha senha na tela de login"])
    informa["Informa o e-mail e escolhe Enviar link"]
    vazio{"E-mail preenchido?"}
    erroTela["Informe o e-mail., sem chamar a API"]
    pedido["POST /api/auth/senha/pedido"]
    dtoPedido{"E-mail presente no corpo?"}
    e400pedido["400 em email"]
    limitePedido{"Quarto pedido do e-mail normalizado em 60 minutos? Sem limite por IP, ADR-040"}
    e429pedido["429: Muitos pedidos. Aguarde até 1 hora e tente de novo."]
    agenda["Agenda o envio para depois da resposta, sem consultar o banco"]
    r202(["202, sem corpo: Se este e-mail estiver cadastrado, você vai receber um link para criar uma nova senha. Confira também a caixa de spam."])
    conta{"Depois da resposta: existe conta ativa com este e-mail?"}
    nada(["Nada é gravado nem enviado"])
    gera["Gera o token de 32 bytes e grava só o hash, com vencimento em 30 minutos. O pedido anterior da conta é substituído"]
    envio["Envia o link ao e-mail gravado na conta: FRONTEND_ORIGEM, /nova-senha e o token no fragmento"]
    abre["A pessoa abre o link: a página lê o token, tira-o da barra de endereço e não chama a API"]
    temToken{"O endereço trouxe um token?"}
    semToken(["Este link não vale mais. Peça um novo., com o link Esqueci minha senha"])
    nova["Informa a nova senha e a confirmação"]
    tela{"Senha dentro da política e igual à confirmação?"}
    erroSenhaTela["Mensagem junto ao campo, sem chamar a API"]
    redefine["POST /api/auth/senha/redefinicao, com o token e a senha no corpo"]
    dtoSenha{"Senha dentro da política?"}
    e400senha["400 em senha, e o link continua valendo"]
    acha{"O hash do token tem registro, e a conta está ativa?"}
    consome{"A remoção do registro, condicionada ao hash e ao vencimento, apagou uma linha?"}
    e400token["400 em token: Este link não vale mais. Peça um novo. Mesmo corpo em todos os casos"]
    compara["Compara a nova senha com o hash gravado, só agora, com o link já gasto"]
    grava["Na mesma transação: grava a senha em BCrypt de custo 12 e o corte de sessões em senhaAlteradaEm, igual ou não à anterior"]
    zera["Zera o contador de tentativas de login do e-mail"]
    r200["200 com senhaIgualAnterior, o cookie de sessão apagado e nenhuma sessão aberta"]
    igual{"senhaIgualAnterior?"}
    fimAviso(["Abre o login com Senha alterada. Entre com a nova senha. e o aviso: A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra."])
    fim(["Abre o login: Senha alterada. Entre com a nova senha."])
    sessoes(["As sessões antigas da conta recebem 401 na próxima chamada"])

    inicio --> informa --> vazio
    vazio -- "não" --> erroTela --> informa
    vazio -- "sim" --> pedido --> dtoPedido
    dtoPedido -- "não" --> e400pedido
    dtoPedido -- "sim" --> limitePedido
    limitePedido -- "sim" --> e429pedido
    limitePedido -- "não" --> agenda --> r202
    agenda -.-> conta
    conta -- "não, ou conta desativada" --> nada
    conta -- "sim" --> gera --> envio -.-> abre
    abre --> temToken
    temToken -- "não" --> semToken
    temToken -- "sim" --> nova --> tela
    tela -- "não" --> erroSenhaTela --> nova
    tela -- "sim" --> redefine --> dtoSenha
    dtoSenha -- "não" --> e400senha --> nova
    dtoSenha -- "sim" --> acha
    acha -- "não: desconhecido, alterado, já usado, substituído ou de conta desativada" --> e400token
    acha -- "sim" --> consome
    consome -- "não: vencido, ou gasto por outro uso ao mesmo tempo" --> e400token
    e400token --> semToken
    consome -- "sim" --> compara --> grava --> zera --> r200 --> igual
    igual -- "sim" --> fimAviso
    igual -- "não" --> fim
    grava --> sessoes
```

A parte tracejada é o que `LinkRedefinicaoService.enviar` faz fora da requisição: a pessoa já
recebeu o 202 quando a conta é consultada, e por isso nem a resposta nem o tempo dela dizem se o
e-mail tem conta (RS-36). Se a gravação da senha falhar, a transação desfaz a remoção do registro
e o link continua valendo (RS-37). A comparação com a senha anterior só acontece depois de o link
ser gasto e sempre termina gravando a senha: cada link permite um único palpite, e o palpite vira a
senha da conta (RS-47, PS-8). A troca de senha em "Meus dados" (UC-07) grava o mesmo corte,
mas devolve um cookie de sessão novo: quem trocou continua logado, e as outras sessões caem
(RS-40).

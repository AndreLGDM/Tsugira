# Diagramas de atividades

> **Situação:** aprovado na Fase 3 (PR #13); sem mudança na Fase 4. Só muda junto com o código,
> no mesmo PR.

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

```mermaid
flowchart TD
    inicio(["Visitante abre o cadastro de cidadão ou de organização"])
    preenche["Preenche os dados e marca o aceite do aviso de privacidade"]
    tela{"Formulário válido na tela, com 18 anos ou mais e aceite marcado?"}
    erroTela["Mostra a mensagem junto ao campo e não chama a API"]
    envia["POST /api/usuarios ou POST /api/organizacoes"]
    dto{"Corpo válido? Limites, política de senha, aceite e ausência do campo perfil"}
    e400dto["400 com os campos inválidos"]
    idade{"Completou 18 anos até a data do servidor?"}
    e400idade["400 em dataNascimento: É preciso ter 18 anos ou mais para se cadastrar."]
    email{"E-mail normalizado já tem conta?"}
    e409["409: Este e-mail já está cadastrado."]
    grava["Grava o Usuario: senha em BCrypt, perfil e criadoEm definidos pelo servidor"]
    tipo{"É cadastro de organização?"}
    gravaOrg["Grava a Organizacao com status PENDENTE, na mesma transação"]
    ok["201"]
    fimCidadao(["Conta criada. Entre para continuar."])
    fimOrg(["Cadastro recebido. Sua organização será analisada antes de poder publicar."])

    inicio --> preenche --> tela
    tela -- "não" --> erroTela --> preenche
    tela -- "sim" --> envia --> dto
    dto -- "não" --> e400dto
    dto -- "sim" --> idade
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
histórico ([RS-15](../03-seguranca.md#rs-15)). O `ADMIN` pode decidir de novo a qualquer momento,
inclusive rejeitar uma organização já aprovada: as oportunidades dela saem do ar na hora
(RF-08 / CA-5). A organização rejeitada que corrige os dados volta para `PENDENTE`; a aprovada
edita os dados sem nova análise, mas não muda o nome ([RS-35](../03-seguranca.md#rs-35)).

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
    aprova["Status APROVADA e motivo apagado"]
    rejeita["Status REJEITADA e motivo gravado"]
    historico["Acrescenta DecisaoOrganizacao: decisão, data e hora, id do ADMIN e motivo"]
    aprovada(["APROVADA: publica e gerencia inscrições"])
    rejeitada(["REJEITADA: oportunidades fora do ar, sem acesso aos inscritos"])
    edita["Responsável edita o perfil da organização"]
    nome{"Está APROVADA e o nome enviado é diferente do gravado?"}
    e400nome["400 em nome: O nome não pode ser alterado depois da aprovação."]
    estava{"Estava REJEITADA?"}
    mantem["Grava os dados e mantém o status"]
    volta["Grava os dados, apaga o motivo e volta para PENDENTE"]

    cadastro --> pendente --> lista --> perfilAdmin
    perfilAdmin -- "não" --> e403
    perfilAdmin -- "sim" --> existe
    existe -- "não" --> e404
    existe -- "sim" --> decisao
    decisao -- "aprovar" --> aprova --> historico
    decisao -- "rejeitar" --> motivo
    motivo -- "não" --> e400
    motivo -- "sim" --> rejeita --> historico
    historico -- "aprovada" --> aprovada
    historico -- "rejeitada" --> rejeitada
    aprovada -- "ADMIN decide de novo" --> lista
    rejeitada -- "ADMIN decide de novo" --> lista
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
pelas mesmas decisões e ainda confere o dono e as vagas já aceitas.

```mermaid
flowchart TD
    inicio(["Organização abre o formulário de oportunidade"])
    aviso["A tela mostra o aviso do edital: só oportunidades gratuitas, para 18 anos ou mais, sem saúde, esporte ou religião"]
    envia["POST /api/oportunidades"]
    sessao{"Tem sessão válida?"}
    e401["401 e a tela leva ao login"]
    perfil{"Perfil ORGANIZACAO?"}
    e403perfil["403"]
    dto{"Corpo válido? Tamanhos, vagas de 1 a 9999, público, modalidade e UF da lista, link https"}
    e400dto["400 com os campos inválidos"]
    aprovada{"Organização APROVADA no banco?"}
    e403org["403: Sua organização ainda não foi aprovada para publicar."]
    prazo{"Prazo é hoje ou uma data futura?"}
    e400prazo["400 em prazo: O prazo deve ser hoje ou uma data futura."]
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
    prazo -- "sim" --> categoria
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

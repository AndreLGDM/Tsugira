# UC-08 — Excluir a própria conta

| | |
|---|---|
| Ator | Cidadão, Organização |
| Requisitos | RF-27 (CA-1 a CA-12), RF-05 (CA-11), RF-06; RF-31 (CA-7 e CA-13, P-16: as denúncias, desejável); RNF-09 (CA-1, CA-5) e RNF-10 (CA-15, CA-16), só na tela |
| Segurança | RS-02, RS-04, RS-06, RS-07, RS-08, RS-09, RS-10, RS-11, RS-17, RS-32, RS-33, RS-37, RS-46, RS-50, RS-52; RS-45 (desejável); risco residual RR-27 |
| Endpoint | `POST /api/usuarios/eu/exclusao` |
| Perfil | `CIDADAO` e `ORGANIZACAO`; o `ADMIN` recebe 403 da configuração de segurança |
| Página | `MeusDadosPage` |

A exclusão é definitiva e pede a senha atual, enviada no corpo; por isso a rota é um `POST` em
sub-recurso, e não um `DELETE` com corpo
([ADR-018](../../decisoes/ADR-018-desenho-das-rotas.md), RS-33). A tela confirma antes em uma
janela; "Cancelar" não chama a API (RF-27 / CA-5). Tudo acontece em **uma transação**: se algo
falhar, nada é apagado (RS-32). O que é apagado e o que é só marcado segue o
[ADR-014](../../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md). A resposta apaga o
cookie, e o token antigo passa a receber 401 porque o usuário não existe mais (RS-06, RS-07).

Planejamento das lacunas (2026-12-02; fatia 6). A exclusão apaga também, na mesma transação, o
pedido de redefinição de senha pendente da conta, se houver: um link já enviado deixa de valer
([RS-37](../../03-seguranca.md#rs-37), RS-32). Se o RF-31 (desejável) for construído, a exclusão
da conta de `CIDADAO` **anonimiza** as denúncias da pessoa, pendentes ou decididas, sem apagá-las:
`DenunciaRepository.anonimizarDoUsuario(usuarioId)`, logo depois das inscrições, põe
`usuario_id` e `comentario` em nulo, e motivo, situação, quem decidiu e as datas ficam (decisão do
usuário em 2026-12-02, P-16, RF-31 / CA-13, RS-32). A pendente continua na fila do `ADMIN`, e a
conta nova criada com o mesmo e-mail não herda vínculo nenhum. A chamada está no bloco `opt` do
diagrama e só existe no código com o RF-31. A exclusão da conta de `ORGANIZACAO` **não muda
nenhuma denúncia** ([RS-45](../../03-seguranca.md#rs-45), RF-31 / CA-7): as oportunidades dela
são marcadas `removida`, e as denúncias pendentes delas continuam `PENDENTE`, sem decisor nem
data, na lista do `ADMIN`, com a observação de conta excluída
([UC-40](UC-40-listar-denuncias.md)); só o `ADMIN` as decide, e só arquivando
([UC-41](UC-41-decidir-denuncia.md), RF-31 / CA-14).

PR de senhas (2026-12-02; a exclusão continua da fatia 6). O campo da senha atual só confere a
senha existente: não tem lista de regras nem medidor, e mostra só o aviso imediato, como o
login (`aviso={avisoDaSenha(senhaAtual)}`, RF-27 / CA-8): o de caractere e, desde o teste do PR de
senhas, o de senha acima de 72 caracteres, sem cortar o texto. Enviando com o aviso na tela, ele
vira erro do campo, a janela de confirmação não abre e a API não é chamada. Pela API, a senha atual
com caractere fora do conjunto, como a de mais de 72 caracteres, é dada como incorreta sem chamar
`PasswordEncoder.matches`: a conferência devolve falso quando
`SenhaValidaValidator.conferivel(senhaAtual)` é falso (RS-32). O `Input` impede copiar e recortar
(RS-46).

**Fatia 6 (itens 4 a 7, 21, 25 e 26 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md),
decisão do usuário em 2026-12-04).** Duas mudanças. **Na tela**, o campo "Senha atual" passa para
**dentro** da janela de confirmação, que abre primeiro, com o texto do perfil e o foco no campo;
o 400 e o 429 aparecem junto do campo, sem fechar a janela (RF-27 / CA-1, CA-9, CA-10, CA-12).
**No servidor**, a exclusão da conta de `ORGANIZACAO` deixa de marcar as oportunidades em lote:
`OportunidadeRepository.marcarRemovidasPorOrganizacaoId` **saiu do contrato**, porque passava por
cima do `@Version` e não deixava o registro do [RS-50](../../03-seguranca.md#rs-50). No lugar, o
`UsuarioService` chama `OportunidadeService.removerDaOrganizacao(Long organizacaoId, Long
usuarioId)`, que lê as oportunidades não removidas da organização
(`findByOrganizacaoIdAndRemovidaFalse`) e remove **uma a uma**, como a remoção pela dona
([UC-18](UC-18-remover-oportunidade.md)): grava `removida` com `saveAndFlush`, que confere a
versão, e acrescenta a `DecisaoOportunidade` `REMOVIDA`, com o id do responsável, o perfil
`ORGANIZACAO`, a data e a hora do servidor e a cópia do título, sem motivo. O método participa da
transação da exclusão: se uma edição simultânea vence a corrida pela versão, a falha vira 409 e
**nada** da exclusão é gravado (RF-27 / CA-11). Excluir a conta e cadastrar de novo é o risco
residual RR-27: o que sobra dele para o `ADMIN` são o aviso de nome repetido e o de CNPJ repetido
([UC-44](UC-44-consultar-analise-da-organizacao.md)), que contam a organização sem responsável.

**Rodada 1 do `/gate` da fatia 6.** No mesmo ponto em que o responsável vira nulo, antes do
`save(organizacao)`, o `UsuarioService` grava `Organizacao.contaExcluidaEm` com
`LocalDateTime.now(clock)`, o relógio do servidor (RS-34), na transação da exclusão: se ela é
desfeita (409), a data também não fica. A coluna é `organizacao.conta_excluida_em`, da migração
`V4_1`; nada mais a grava nem a altera depois. É a data que a lista do `ADMIN` mostra no filtro
"Conta excluída" ([UC-25](UC-25-listar-organizacoes.md), RF-08 / CA-33, RF-27 / CA-6).

**CNPJ apagado na exclusão (decisão do usuário em 2026-12-05;
[RS-52](../../03-seguranca.md#rs-52)).** Na mesma transação, a exclusão da conta de `ORGANIZACAO`
apaga o CNPJ da organização e de todo o histórico dela. Depois de remover as oportunidades, o
`UsuarioService` lê as decisões da organização com
`DecisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(organizacaoId)`, a
mesma consulta do [UC-43](UC-43-consultar-historico-de-decisoes.md), e põe `cnpj` em nulo em cada
uma; as decisões lidas são entidades gerenciadas, e a transação grava a mudança sem `save` e sem
método novo de repositório. Na organização, `cnpj` fica nulo junto do responsável e de
`contaExcluidaEm`, antes do `save(organizacao)` que já existia. O histórico mantém a linha
`CNPJ_CONFERIDO` de `decisao_conferencia` e a data de cada decisão, sem o número. Se a transação
é desfeita (409), o CNPJ continua nas duas tabelas. Consequência para o RR-27: sem o número, a
organização de conta excluída deixa de entrar no aviso de CNPJ repetido do
[UC-44](UC-44-consultar-analise-da-organizacao.md); para o `ADMIN`, sobra o aviso de nome
repetido.

```mermaid
sequenceDiagram
    actor U as Cidadão ou Organização
    participant P as MeusDadosPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant T as TentativaLoginService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant RI as InscricaoRepository
    participant RO as OrganizacaoRepository
    participant OS as OportunidadeService
    participant ROP as OportunidadeRepository
    participant RDO as DecisaoOportunidadeRepository
    participant RDG as DecisaoOrganizacaoRepository
    participant RR as RedefinicaoSenhaRepository
    participant RD as DenunciaRepository
    participant DB as MySQL
    participant TK as TokenService
    U->>P: escolhe Excluir minha conta, na seção "Excluir conta"
    opt perfil ORGANIZACAO (RF-27 / CA-9)
        P->>A: get("/api/organizacoes/minha")
        A-->>P: OrganizacaoResponse, de onde a janela tira o nome da organização (UC-13)
    end
    P-->>U: janela "Excluir a conta e todos os seus dados?", com o texto do perfil, o campo "Senha atual" com o foco, "Excluir minha conta" (destrutivo) e "Cancelar" (RF-27 / CA-1, CA-9)
    Note over P: a cada alteração no campo, avisoDaSenha(senhaAtual) vai para a prop aviso do FormField (PR de senhas)
    alt escolhe "Cancelar" ou aperta Esc (RF-27 / CA-5)
        P-->>U: fecha a janela e descarta a senha digitada, sem chamar a API
    else envia com a senha atual vazia, com caractere fora do conjunto ou com mais de 72 caracteres (RS-02, RS-17, RF-27 / CA-8)
        P-->>U: a mensagem como erro do campo, dentro da janela, sem chamar a API
    else envia com a senha atual sem aviso
        P->>A: post("/api/usuarios/eu/exclusao", dados)
        A->>SEG: POST /api/usuarios/eu/exclusao
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else perfil ADMIN (RS-10)
            SEG-->>A: 403
        else perfil CIDADAO ou ORGANIZACAO
            SEG->>C: excluirConta(request, usuarioId)
            alt senha atual ausente (RS-16)
                C-->>A: 400 com campos
            else DTO válido
                C->>S: excluirConta(request, usuarioId)
                S->>RU: findById(usuarioId)
                RU->>DB: SELECT usuario WHERE id = ?
                alt e-mail bloqueado, ou 5 entre falhas e tentativas em andamento (RS-04)
                    S->>T: tentar(usuario.email, conferencia)
                    T-->>S: MuitasTentativasException, sem executar a conferência
                    S-->>C: MuitasTentativasException
                    C-->>A: 429
                else senha atual com caractere fora do conjunto ou com mais de 72 caracteres (RS-02, RS-32, ADR-022)
                    S->>T: tentar(usuario.email, conferencia)
                    T->>S: conferencia.getAsBoolean(), com a tentativa reservada
                    S->>S: SenhaValidaValidator.conferivel(senhaAtual) devolve falso
                    S-->>T: falso, sem chamar o PasswordEncoder
                    T-->>S: falso, e a reserva virou falha
                    S-->>C: CampoInvalidoException("senhaAtual")
                    C-->>A: 400 com campos
                else senha atual errada (RS-32)
                    S->>T: tentar(usuario.email, conferencia)
                    T->>S: conferencia.getAsBoolean(), com a tentativa reservada
                    S->>PE: matches(senhaAtual, usuario.senha)
                    PE-->>S: falso
                    S-->>T: falso
                    T-->>S: falso, e a reserva virou falha
                    S-->>C: CampoInvalidoException("senhaAtual")
                    C-->>A: 400 com campos
                else sucesso, perfil CIDADAO
                    S->>T: tentar(usuario.email, conferencia)
                    T->>S: conferencia.getAsBoolean(), com a tentativa reservada
                    S->>PE: matches(senhaAtual, usuario.senha)
                    PE-->>S: verdadeiro
                    S-->>T: verdadeiro
                    T-->>S: verdadeiro, e a reserva foi liberada
                    S->>RI: deleteByUsuarioId(usuarioId)
                    RI->>DB: DELETE inscricao WHERE usuario_id = ?
                    opt RF-31 construído (desejável, P-16, RF-31 / CA-13)
                        S->>RD: anonimizarDoUsuario(usuarioId)
                        RD->>DB: UPDATE denuncia SET usuario_id = NULL, comentario = NULL WHERE usuario_id = ?
                    end
                    S->>RR: deleteByUsuarioId(usuarioId)
                    RR->>DB: DELETE redefinicao_senha WHERE usuario_id = ?
                    S->>RU: delete(usuario)
                    RU->>DB: DELETE usuario WHERE id = ?
                    S-->>C: concluído
                    C->>TK: cookieDeEncerramento()
                    C-->>A: 204 e Set-Cookie tsugira_sessao com Max-Age=0
                    A-->>P: conta excluída
                    P-->>U: página inicial, sem o menu, com "Sua conta foi excluída."
                else sucesso, perfil ORGANIZACAO
                    S->>T: tentar(usuario.email, conferencia)
                    T->>S: conferencia.getAsBoolean(), com a tentativa reservada
                    S->>PE: matches(senhaAtual, usuario.senha)
                    PE-->>S: verdadeiro
                    S-->>T: verdadeiro
                    T-->>S: verdadeiro, e a reserva foi liberada
                    S->>RO: findByUsuarioId(usuarioId)
                    RO->>DB: SELECT organizacao WHERE usuario_id = ?
                    S->>OS: removerDaOrganizacao(organizacaoId, usuarioId)
                    OS->>ROP: findByOrganizacaoIdAndRemovidaFalse(organizacaoId)
                    ROP->>DB: SELECT oportunidade WHERE organizacao_id = ? AND removida = false
                    loop cada oportunidade não removida da organização (RS-50, RF-27 / CA-11)
                        OS->>ROP: saveAndFlush(oportunidade)
                        ROP->>DB: UPDATE oportunidade SET removida = true, versao = versao + 1 WHERE id = ? AND versao = ?
                        OS->>RDO: save(decisaoOportunidade)
                        RDO->>DB: INSERT decisao_oportunidade com REMOVIDA, o id do responsável, o perfil ORGANIZACAO, data e hora e a cópia do título, sem motivo
                    end
                    alt outra gravação mudou uma das oportunidades entre a leitura e a gravação (RS-50)
                        OS-->>S: ConflitoException, e a transação inteira é desfeita
                        S-->>C: ConflitoException
                        C-->>A: 409 "Os dados da oportunidade mudaram. Confira de novo."
                        A-->>P: erro 409
                        P-->>U: "Uma oportunidade da organização mudou durante a exclusão. Nada foi excluído. Tente de novo.", dentro da janela, e a conta continua existindo
                    else todas removidas
                        OS-->>S: concluído
                        Note over S,RD: nenhuma escrita em denúncia: as pendentes continuam PENDENTE (RS-45, RF-31 / CA-7)
                        S->>RDG: findByOrganizacaoIdOrderByDecididoEmDescIdDesc(organizacaoId)
                        RDG->>DB: SELECT decisao_organizacao WHERE organizacao_id = ? ORDER BY decidido_em DESC, id DESC
                        loop cada decisão da organização (RS-52)
                            S->>S: decisao.setCnpj(null), gravado pela transação, sem save
                            RDG->>DB: UPDATE decisao_organizacao SET cnpj = NULL WHERE id = ?
                        end
                        Note over S: cnpj nulo, usuario nulo e contaExcluidaEm com LocalDateTime.now(clock) (RF-27 / CA-6, RS-34, RS-52)
                        S->>RO: save(organizacao)
                        RO->>DB: UPDATE organizacao SET cnpj = NULL, usuario_id = NULL, conta_excluida_em = ?
                        S->>RR: deleteByUsuarioId(usuarioId)
                        RR->>DB: DELETE redefinicao_senha WHERE usuario_id = ?
                        S->>RU: delete(usuario)
                        RU->>DB: DELETE usuario WHERE id = ?
                        S-->>C: concluído
                        C->>TK: cookieDeEncerramento()
                        C-->>A: 204 e Set-Cookie tsugira_sessao com Max-Age=0
                        A-->>P: conta excluída
                        P-->>U: página inicial, sem o menu, com o Toast "Sua conta foi excluída."
                    end
                end
            end
        end
    end
```

Desde a fatia 6, a janela abre antes da senha: a conferência da tela e a chamada acontecem dentro
dela, e nenhuma das respostas de erro a fecha.

| Resposta | Quando | Critério |
|---|---|---|
| 204 | conta de `CIDADAO` excluída: as inscrições, o pedido de redefinição de senha pendente e a linha do usuário são apagados; o e-mail fica livre e as vagas aceitas são liberadas. Com o RF-31, as denúncias da pessoa continuam, sem vínculo com ela e sem comentário | RF-27 / CA-1 a CA-3, RS-32, RS-37; RF-31 / CA-13 |
| 204 | conta de `ORGANIZACAO` excluída: cada oportunidade não removida passa a `removida`, pela versão, e ganha um registro `REMOVIDA` com o perfil `ORGANIZACAO` (as que já estavam removidas não ganham outro); organização sem responsável e com `conta_excluida_em` igual à data e à hora do servidor (rodada 1 do `/gate`), pedido de redefinição pendente e linha do usuário apagados; `cnpj` nulo na organização e em todas as decisões dela, que mantêm a linha `CNPJ_CONFERIDO` e a data (decisão de 2026-12-05); quem estava inscrito vê "Oportunidade indisponível". Com o RF-31, nenhuma denúncia muda: as pendentes continuam `PENDENTE` | RF-27 / CA-6, CA-11, RS-32, RS-37, RS-50, RS-52; RF-31 / CA-7, RS-45 |
| 409 | conta de `ORGANIZACAO`: outra gravação mudou uma das oportunidades entre a leitura e a gravação (uma edição, ou a remoção pelo `ADMIN`): "Os dados da oportunidade mudaram. Confira de novo."; a transação inteira é desfeita, nenhuma oportunidade fica removida por esta chamada, `conta_excluida_em` continua nula, o CNPJ continua na organização e nas decisões, e a conta continua existindo | RF-27 / CA-11, RS-50, RS-23, RS-52 |
| 400 `campos.senhaAtual` | "Senha atual incorreta.", também para senha atual com caractere fora do conjunto ou com mais de 72 caracteres; a conta e as inscrições continuam, e a falha entra no contador | RF-27 / CA-4, CA-8, RS-04, RS-32 |
| 401 | sem sessão ou sessão inválida | RF-27 / CA-7, RS-09 |
| 403 | perfil `ADMIN`: a rota só aceita `CIDADAO` e `ORGANIZACAO`; nada muda, e a conta continua entrando | RF-27 / CA-7, RF-06, RS-10 |
| 403 | sem o token CSRF | RS-08 |
| 429 | cinco senhas atuais erradas em 15 minutos bloquearam o e-mail, ou ele já soma 5 entre falhas e tentativas em andamento | RS-04 |

A senha atual só é conferida dentro de `TentativaLoginService.tentar`, o mesmo método do login
(UC-03) e da troca de senha (UC-07): ele reserva a tentativa antes da conferência e desfaz a
reserva em todo caminho
([ADR-027](../../decisoes/ADR-027-tentativa-reservada-antes-da-conferencia.md)). No diagrama,
`conferencia` é a função que o `UsuarioService` entrega a `tentar`.

A senha atual é conferida por `PasswordEncoder.matches` contra o hash gravado; com mais de 72
caracteres ou com caractere fora do conjunto do RS-02, é dada como incorreta sem chamar o
codificador, pela mesma `SenhaValidaValidator.conferivel` do login (RS-32), porque o `matches` do
BCrypt a cortaria em 72 bytes em vez de recusá-la
([ADR-022](../../decisoes/ADR-022-senha-acima-de-72-bytes.md)).

Na tela (`MeusDadosPage`, fatia 6), o que o PR de senhas acrescenta, sem mudar a chamada:

| Regra | Como | Critério |
|---|---|---|
| Senha atual da exclusão | `FormField` com `type="password"` e `autocomplete="current-password"`, sem `RegrasDaSenha`; `aviso={avisoDaSenha(senhaAtual)}`: com `Tsugirá#2026a`, "A senha não pode ter acentos." na hora, sem apagar o caractere; com 73 caracteres, "A senha pode ter até 72 caracteres." na hora, sem cortar (com 72, nada); enviando com um dos avisos, a mesma mensagem como erro do campo, a janela não abre e a API não é chamada. Tamanho mínimo e composição não são conferidos na tela | RF-27 / CA-8, RS-02, RS-17 |
| Copiar e recortar | o `Input` do campo cancela copiar e recortar; colar continua permitido | RNF-09 / CA-5, RS-46 |
| Seção e janela (fatia 6) | a exclusão fica separada, no fim da página, com o título "Excluir conta" e o botão "Excluir minha conta", que abre a janela (`Modal`): título "Excluir a conta e todos os seus dados?"; para a cidadã, o texto de RF-27 / CA-1 (as inscrições são canceladas, inclusive as aceitas); para a organização, "Seus dados, a organização "Coletivo Travessia" e todas as oportunidades dela saem do Tsugira. Quem se inscreveu vai ver a oportunidade como indisponível. Esta ação não pode ser desfeita."; o campo "Senha atual" da linha acima, com o foco ao abrir; "Excluir minha conta", destrutivo, e "Cancelar". O nome da organização vem de `organizacaoService.buscarMinha()` ([UC-13](UC-13-consultar-perfil-da-organizacao.md)), chamada que a página faz só para o perfil `ORGANIZACAO`, ao abrir a janela; se ela falhar, o texto sai sem o nome ("Seus dados, a sua organização e todas as oportunidades dela saem do Tsugira. ...") e a exclusão continua possível | RF-27 / CA-1, CA-9, RF-05 / CA-11, RNF-09 (regra 6) |
| Erros dentro da janela (fatia 6) | com o 400, "Senha atual incorreta." junto do campo, que recebe o foco; com o 429, "Muitas tentativas. Aguarde 15 minutos e tente de novo." no mesmo lugar; com o 409, a mensagem do diagrama junto do botão. A janela continua aberta nos três | RF-27 / CA-10, CA-11, RS-04 |
| Exclusão sem confirmação (fatia 6) | falha de rede ou 20 s sem resposta (`semConfirmacao(erro)`, de `mensagens.js`): no lugar da falha de rede comum, o aviso fixo "Não sabemos se a sua conta foi excluída. Abra Meus dados de novo: se a página pedir para entrar, a exclusão deu certo; se os seus dados aparecerem, tente excluir de novo." junto do botão, com o foco; o campo "Senha atual" fica vazio e a janela continua aberta | RF-27 / CA-12, RNF-10 / CA-16 |
| Sucesso (fatia 6) | com o 204, a página encerra a sessão da tela (`SessaoProvider`) e vai para a página inicial, onde "Sua conta foi excluída." aparece num `Toast`, no mesmo lugar e pelo mesmo tempo de "Você saiu da sua conta." | RF-27 / CA-1, RNF-10 / CA-15 |

O `ADMIN` é barrado com **403** pela configuração de segurança, antes de o controller ser
chamado, como qualquer outro "não" da tabela de RF-06 (decisão do usuário na Fase 3). O
`UsuarioService.excluirConta` não tem regra de perfil própria: só é alcançado por `CIDADAO` e
`ORGANIZACAO`. A `MeusDadosPage` não mostra "Excluir minha conta" ao `ADMIN`.

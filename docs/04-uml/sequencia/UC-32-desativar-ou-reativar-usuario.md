# UC-32 — Desativar ou reativar usuário

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-25 (CA-2 a CA-10, CA-18), RF-04 (CA-4); RNF-09 (regra 6) e RNF-10 (CA-16), só na tela |
| Segurança | RS-03, RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-20, RS-22, RS-30, RS-33, RS-51, RS-55 |
| Endpoint | `PUT /api/usuarios/{id}/situacao` |
| Perfil | `ADMIN` |
| Página | `AdminUsuariosPage`, com a janela `JanelaDeDesativacao` |

O `ADMIN` define a situação de um usuário com o corpo `ativo` verdadeiro ou falso. Desativar não
apaga nada: impede o login, que passa a responder o 401 genérico (RS-03), e derruba a sessão
aberta na requisição seguinte, porque o usuário é lido do banco a cada requisição (RS-06).
Reativar desfaz. O `ADMIN` não desativa a própria conta: o service compara o `id` da rota com o
`usuarioId` da sessão.

**Fatia 6 (itens 2, 3 e 19 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do
usuário em 2026-12-04; RS-51).** Desativar passa a exigir um **motivo** de 10 a 500 caracteres,
no campo `motivo` do `SituacaoUsuarioRequest`, e toda mudança de situação **acrescenta** um
registro a `DecisaoUsuario` (tabela `decisao_usuario`, migração V4), na mesma transação que grava
`usuario.ativo`: o usuário alvo, a ação (`AcaoUsuario`: `DESATIVAR` ou `REATIVAR`), o `ADMIN` da
sessão, a data e a hora do relógio injetado e o motivo (nulo na reativação). Autor e data nunca
vêm do corpo (RS-12). Quando a situação pedida já é a gravada, nada muda e **nenhum registro** é
acrescentado. O histórico só recebe inserção e, nesta fatia, **não tem rota nem tela de
consulta**: só a gravação (RF-25 / CA-8). "Reativar" não pede confirmação nem motivo; o `motivo`
enviado com `ativo` verdadeiro não é lido.

**Publicação de teste (2026-12-05; RS-55, PT-8 de [`03-seguranca.md`](../../03-seguranca.md),
decidido pela recomendação mais segura e registrado no PR para o usuário conferir).** Só a conta
do `ADMIN_EMAIL` atual pode ser `ADMIN` ativa
([UC-33](UC-33-criar-admin-na-inicializacao.md)). Por isso o `ADMIN` não reativa pela tela uma
conta `ADMIN` antiga: o pedido responde **409**, sem gravar nada. Para a comparação, o
`UsuarioService` passa a receber o valor de `ADMIN_EMAIL` do ambiente; a assinatura de
`alterarSituacao` não muda. O registro que o sistema grava na inicialização tem autor nulo; o
desta operação continua com o `ADMIN` da sessão.

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminUsuariosPage
    participant J as JanelaDeDesativacao
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant RU as UsuarioRepository
    participant RD as DecisaoUsuarioRepository
    participant RR as RedefinicaoSenhaRepository
    participant DB as MySQL
    U->>P: escolhe Desativar ou Reativar em um usuário
    opt escolheu Desativar (RF-25 / CA-7)
        P->>J: monta a janela, com usuario, aoDesativar e aoFechar
        J-->>U: janela "Desativar a conta de "Maria Souza"?", com e-mail, perfil, o campo "Motivo" com o foco, "Desativar conta" (destrutivo) e "Cancelar"
    end
    alt escolhe "Cancelar" ou aperta Esc na janela
        J->>P: aoFechar()
        P-->>U: fecha a janela, sem chamar a API, e o usuário continua ativo
    else envia a janela com o motivo em branco ou fora de 10 a 500 caracteres (RS-17)
        J-->>U: a mensagem junto ao campo "Motivo", sem chamar a API
    else envia a janela com o motivo válido, ou escolheu Reativar (sem janela)
        P->>A: put("/api/usuarios/{id}/situacao", dados)
        A->>SEG: PUT /api/usuarios/{id}/situacao
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else perfil diferente de ADMIN (RS-10)
            SEG-->>A: 403
        else autorizado
            SEG->>C: alterarSituacao(id, request, usuarioId)
            alt campo ativo ausente, ou motivo com mais de 500 caracteres (RS-16)
                C-->>A: 400 com campos
            else DTO válido
                C->>S: alterarSituacao(id, request, usuarioId)
                S->>RU: findById(id)
                RU->>DB: SELECT usuario WHERE id = ?
                alt usuário inexistente
                    S-->>C: NaoEncontradoException
                    C-->>A: 404
                else ativo falso e motivo ausente, em branco ou com menos de 10 caracteres (RS-16, RS-51)
                    S-->>C: CampoInvalidoException
                    C-->>A: 400 com campos.motivo
                    A-->>P: erro 400
                    P-->>J: a promessa de aoDesativar rejeita com o erro
                    J-->>U: a mensagem junto ao campo "Motivo", com a janela aberta
                else desativar a própria conta
                    S-->>C: ConflitoException
                    C-->>A: 409
                    A-->>P: erro 409
                    P-->>U: "Você não pode desativar a própria conta."
                else a situação pedida já é a gravada (RS-51)
                    S-->>C: UsuarioResumoResponse, sem gravar nada
                    C-->>A: 200 UsuarioResumoResponse
                else reativar conta ADMIN desativada que não é a do ADMIN_EMAIL atual (RS-55)
                    S-->>C: ConflitoException
                    C-->>A: 409
                    A-->>P: erro 409
                    P-->>U: "Só a conta do ADMIN_EMAIL atual pode ser ADMIN ativa. Para reativar esta conta, troque o ADMIN_EMAIL e reinicie o sistema." junto do item, que continua "Inativo"
                else sucesso
                    S->>RU: save(usuario)
                    RU->>DB: UPDATE usuario SET ativo = ?
                    S->>RD: save(decisaoUsuario)
                    RD->>DB: INSERT decisao_usuario com o id do alvo, DESATIVAR ou REATIVAR, o id do ADMIN, data e hora e o motivo
                    Note over S: ao desativar, apaga o pedido de redefinição pendente (RS-37)
                    S->>RR: deleteByUsuarioId(id)
                    RR->>DB: DELETE redefinicao_senha WHERE usuario_id = ?
                    S-->>C: UsuarioResumoResponse
                    C-->>A: 200 UsuarioResumoResponse
                    A-->>P: usuário atualizado
                    P-->>U: fecha a janela, a situação passa a Ativo ou Inativo e "Conta de 'Maria Souza' desativada." aparece junto do item (RF-25 / CA-9)
                end
            end
        end
    end
```

`dados` é `{ ativo: false, motivo }` ao desativar, com o motivo como foi digitado (a contagem é no
valor bruto, dos dois lados, como na remoção pelo `ADMIN`), e
`{ ativo: true }` ao reativar. As duas gravações estão na mesma transação
(`@Transactional` em `alterarSituacao`): se o `INSERT` do registro falha, o `UPDATE` do usuário é
desfeito (RF-25 / CA-8). O `motivo` é conferido no service, e não só no DTO, porque só é
obrigatório quando `ativo` é falso; as mensagens e a contagem são as do motivo da remoção pelo
`ADMIN` ([UC-18](UC-18-remover-oportunidade.md), RF-18 / CA-3). O `@Size(max = 500)` do DTO vale
para os dois valores de `ativo`.

| Resposta | Quando | Critério |
|---|---|---|
| 200 | usuário desativado: o login dele com a senha certa passa a responder 401, e o histórico ganha um registro `DESATIVAR`, com o alvo, o `ADMIN` da sessão, a data e a hora do servidor e o motivo | RF-25 / CA-2, CA-8, RF-04 / CA-4, RS-03, RS-06, RS-51 |
| 200 | usuário reativado: o login volta a responder 200, e o histórico ganha um registro `REATIVAR`, sem motivo | RF-25 / CA-3, CA-8, RS-51 |
| 200 | desativar quem já está inativo, ou reativar quem já está ativo: nada muda e o histórico não ganha registro | RF-25 / CA-8, RS-51 |
| 400 `campos.ativo` | corpo sem `ativo` | RS-16 |
| 400 `campos.motivo` | com `ativo` falso: motivo ausente, vazio ou só de espaços, "Informe o motivo."; com menos de 10 caracteres ("Mudança"), "O motivo deve ter de 10 a 500 caracteres.", pelo service, depois do 404. Com mais de 500 caracteres, a mesma mensagem, pelo `@Size(max = 500)` do DTO, antes do service. O usuário continua ativo e o histórico não ganha registro | RF-25 / CA-8, RS-16, RS-51 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`; ou sem o token CSRF | RF-25 / CA-5, RS-10, RS-08 |
| 404 | identificador de usuário que não existe; nenhum usuário muda | RF-25 / CA-6 |
| 409 | "Você não pode desativar a própria conta.", mesmo com motivo válido; nenhum registro | RF-25 / CA-4, CA-10 |
| 409 (publicação de teste) | "Só a conta do ADMIN_EMAIL atual pode ser ADMIN ativa. Para reativar esta conta, troque o ADMIN_EMAIL e reinicie o sistema.": `ativo` verdadeiro para uma conta de perfil `ADMIN` que está desativada e cujo e-mail não é o `ADMIN_EMAIL` do ambiente (comparado depois de `Usuario.normalizarEmail`). A conta continua desativada e o histórico não ganha registro. A resposta não mostra e-mail nenhum. Com `ADMIN_EMAIL` vazio, nenhuma conta é "a atual", e toda reativação de conta `ADMIN` responde este 409. A conta `ADMIN` que já está ativa cai na linha de cima ("nada muda", 200) | RF-25 / CA-18; RS-55 (PT-8), RS-51 |

Desativar um usuário de perfil `ORGANIZACAO` não tira as oportunidades dele do ar: para isso o
`ADMIN` rejeita a organização ([UC-27](UC-27-rejeitar-organizacao.md)). O motivo é texto do
`ADMIN`, guardado só no histórico: não sai em nenhuma resposta, não vai para o log nem para a URL
(RS-22, RS-33). O registro guarda o número do id do alvo, sem chave estrangeira, e nunca o nome
nem o e-mail dele: continua existindo, igual, depois que a pessoa exclui a conta
([`er.md`](../er.md#chaves-unicidade-e-índices)).

Na tela (`AdminUsuariosPage`, fatia 6). A janela é o componente
`JanelaDeDesativacao({ usuario, aoDesativar, aoFechar })`, da pasta da página, que renderiza o
`Modal`; o envio é da página: `aoDesativar(motivo)` chama
`usuarioService.alterarSituacao(id, dados)` e devolve a promessa do pedido.

| Regra | Como | Critério |
|---|---|---|
| Janela | título `Desativar a conta de "Maria Souza"?`; as linhas "E-mail: maria@exemplo.com" e "Perfil: Cidadão" (texto de `PERFIL`, de `textosDeLista.js`); "Ela não vai conseguir entrar até ser reativada."; para o perfil `ORGANIZACAO`, também "As oportunidades desta organização continuam publicadas. Para tirá-las do ar, rejeite a organização."; o campo obrigatório "Motivo", com a dica "Fica registrado no histórico da conta. De 10 a 500 caracteres." e o contador da rejeição ([UC-27](UC-27-rejeitar-organizacao.md)); "Desativar conta", destrutivo, e "Cancelar". Ao abrir, o foco está no campo "Motivo" | RF-25 / CA-7, RNF-09 (regra 6), RS-20 |
| Validação na tela | a mesma regra do servidor, por `validarMotivo(motivo)`, de `src/validacao.js` (a regra do motivo da remoção pelo `ADMIN`, RF-18 / CA-3, que sai de dentro do `JanelaDeRemocao.jsx` para ser usada pelas duas janelas; o `validarMotivo` de `validarDecisao.js`, da rejeição, tem outra mensagem e não é este), com "Informe o motivo." e "O motivo deve ter de 10 a 500 caracteres." junto ao campo, sem chamar a API | RF-25 / CA-7, CA-8, RS-17 |
| Resultado junto do item | a janela fecha, o item passa a "Inativo" e "Conta de 'Maria Souza' desativada." aparece logo abaixo dele, numa região `role="status"`; o foco volta ao botão do item, que passa a "Reativar". Ao reativar, "Conta de 'Maria Souza' reativada." no mesmo lugar, e o botão volta a "Desativar". A página troca o item pela resposta, sem pedir a lista de novo | RF-25 / CA-9 |
| Erro do envio | falha de rede, 5xx ou 20 s sem resposta: "Não foi possível desativar a conta de 'Maria Souza'. Verifique sua conexão e tente de novo." num `Alert` dentro da janela, junto dos botões, com o foco; a janela continua aberta, com o motivo preservado. Na reativação, sem janela, a mensagem aparece junto do item | RF-25 / CA-9, RNF-10 / CA-16 |
| A própria conta | no item do `ADMIN` da sessão (`usuario.id` igual ao da `SessaoProvider`), "Esta é a sua conta." no lugar do botão "Desativar"; o 409 continua na API | RF-25 / CA-10, CA-4 |
| Conta `ADMIN` antiga (publicação de teste) | o botão "Reativar" continua no item, porque a tela não conhece o `ADMIN_EMAIL`; o 409 da API aparece junto do item, com a mensagem dela, e o item continua "Inativo" | RS-55, RF-25 / CA-18, CA-9 |

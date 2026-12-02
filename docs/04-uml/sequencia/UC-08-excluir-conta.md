# UC-08 — Excluir a própria conta

| | |
|---|---|
| Ator | Cidadão, Organização |
| Requisitos | RF-27 (CA-1 a CA-8), RF-06; RF-31 (CA-7 e CA-13, P-16: as denúncias, desejável); RNF-09 (CA-1, CA-5), só na tela |
| Segurança | RS-02, RS-04, RS-06, RS-07, RS-08, RS-09, RS-10, RS-11, RS-17, RS-32, RS-33, RS-37, RS-46; RS-45 (desejável) |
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
    participant ROP as OportunidadeRepository
    participant RR as RedefinicaoSenhaRepository
    participant RD as DenunciaRepository
    participant DB as MySQL
    participant TK as TokenService
    U->>P: escolhe Excluir minha conta e informa a senha atual
    Note over P: a cada alteração no campo, avisoDaSenha(senhaAtual) vai para a prop aviso do FormField (PR de senhas)
    alt senha atual com caractere fora do conjunto (RS-02, RS-17, RF-27 / CA-8)
        P-->>U: o aviso de caractere como erro do campo, sem abrir a janela e sem chamar a API
    else senha atual só com caracteres aceitos
    P-->>U: janela "Excluir a conta e todos os seus dados? Esta ação não pode ser desfeita."
    alt escolhe Cancelar
        P-->>U: fecha a janela, sem chamar a API
    else confirma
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
                    S->>ROP: marcarRemovidasPorOrganizacaoId(organizacaoId)
                    ROP->>DB: UPDATE oportunidade SET removida = true WHERE organizacao_id = ?
                    Note over S,RD: nenhuma escrita em denúncia: as pendentes continuam PENDENTE (RS-45, RF-31 / CA-7)
                    S->>RO: save(organizacao)
                    RO->>DB: UPDATE organizacao SET usuario_id = NULL
                    S->>RR: deleteByUsuarioId(usuarioId)
                    RR->>DB: DELETE redefinicao_senha WHERE usuario_id = ?
                    S->>RU: delete(usuario)
                    RU->>DB: DELETE usuario WHERE id = ?
                    S-->>C: concluído
                    C->>TK: cookieDeEncerramento()
                    C-->>A: 204 e Set-Cookie tsugira_sessao com Max-Age=0
                    A-->>P: conta excluída
                    P-->>U: página inicial, sem o menu, com "Sua conta foi excluída."
                end
            end
        end
    end
    end
```

O `else` da conferência na tela abre antes da janela de confirmação e fecha no `end` final: a
janela e a chamada só acontecem com a senha atual sem caractere fora do conjunto.

| Resposta | Quando | Critério |
|---|---|---|
| 204 | conta de `CIDADAO` excluída: as inscrições, o pedido de redefinição de senha pendente e a linha do usuário são apagados; o e-mail fica livre e as vagas aceitas são liberadas. Com o RF-31, as denúncias da pessoa continuam, sem vínculo com ela e sem comentário | RF-27 / CA-1 a CA-3, RS-32, RS-37; RF-31 / CA-13 |
| 204 | conta de `ORGANIZACAO` excluída: oportunidades marcadas `removida`, organização sem responsável, pedido de redefinição pendente e linha do usuário apagados; quem estava inscrito vê "Oportunidade indisponível". Com o RF-31, nenhuma denúncia muda: as pendentes continuam `PENDENTE` | RF-27 / CA-6, RS-32, RS-37; RF-31 / CA-7, RS-45 |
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

O `ADMIN` é barrado com **403** pela configuração de segurança, antes de o controller ser
chamado, como qualquer outro "não" da tabela de RF-06 (decisão do usuário na Fase 3). O
`UsuarioService.excluirConta` não tem regra de perfil própria: só é alcançado por `CIDADAO` e
`ORGANIZACAO`. A `MeusDadosPage` não mostra "Excluir minha conta" ao `ADMIN`.

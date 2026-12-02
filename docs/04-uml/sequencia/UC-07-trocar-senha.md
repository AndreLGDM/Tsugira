# UC-07 — Trocar a senha

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-05 (CA-3, CA-4, CA-7, CA-8), RF-06 (CA-8, o exemplo de "Meus dados"); RNF-09 (CA-1, CA-2) e RNF-10 (CA-4, CA-7, CA-9), só na tela |
| Segurança | RS-01, RS-02, RS-04, RS-05, RS-06, RS-07, RS-08, RS-09, RS-11, RS-32, RS-33, RS-40 |
| Endpoint | `PUT /api/usuarios/eu/senha` |
| Perfil | qualquer perfil autenticado |
| Página | `MeusDadosPage` |

A troca exige a senha atual, conferida no backend, e as duas senhas viajam no corpo (RS-32,
RS-33). A nova senha segue a mesma política do cadastro (RS-02) e é gravada como um novo hash
BCrypt (RS-01). As falhas na senha atual contam no **mesmo contador** do login, pelo e-mail da
conta: com o e-mail bloqueado, a resposta é 429 (RS-04). Senha atual com mais de 72 bytes é
tratada como incorreta, nunca como erro interno.

Planejamento das lacunas (2026-12-02; fatia 6). **Trocar a senha encerra as outras sessões da
conta e mantém a que fez a troca** ([RS-40](../../03-seguranca.md#rs-40), PL-2,
[ADR-030](../../decisoes/ADR-030-redefinicao-de-senha-encerra-sessoes.md)). Ao gravar a senha
nova, o service grava também o corte em `Usuario.senhaAlteradaEm`, pelo relógio injetado e
truncado para o segundo. Em seguida o controller emite um cookie de sessão novo, com
`TokenService.emitirCookie`, o mesmo do login: é a única emissão de token fora do login, e só
acontece depois de a senha atual ser conferida. O token novo tem `iat` igual ou posterior ao
corte e por isso continua valendo; os tokens antigos, das outras sessões, passam a receber 401 no
[trecho comum](transversal-cadeia-de-seguranca.md). Com a senha atual errada, nada é emitido e
nada muda. "Confirmar nova senha" é conferência só da tela: o `SenhaRequest` não muda (RF-05 /
CA-7, P-17). A resposta de sucesso passou de 204 para **200**, sem corpo, como pede RF-05 / CA-8.

```mermaid
sequenceDiagram
    actor U as Pessoa autenticada
    participant P as MeusDadosPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant T as TentativaLoginService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant DB as MySQL
    participant TK as TokenService
    U->>P: informa a senha atual, a nova senha e a confirmação e salva
    Note over P: nova senha fora da política, ou confirmação vazia ou diferente (RS-17, P-17)<br/>a tela mostra a mensagem junto ao campo e não chama a API
    P->>A: put("/api/usuarios/eu/senha", dados)
    A->>SEG: PUT /api/usuarios/eu/senha
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else sessão válida
        SEG->>C: alterarSenha(request, usuarioId)
        alt nova senha fora da política ou senha atual ausente (RS-02, RS-16)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: alterarSenha(request, usuarioId)
            S->>RU: findById(usuarioId)
            RU->>DB: SELECT usuario WHERE id = ?
            S->>T: tentar(usuario.email, conferencia)
            alt e-mail bloqueado, ou 5 entre falhas e tentativas em andamento (RS-04)
                T-->>S: MuitasTentativasException, sem executar a conferência
                S-->>C: MuitasTentativasException
                C-->>A: 429
            else senha atual com mais de 72 bytes em UTF-8 (RS-32, ADR-022)
                T->>S: conferencia.getAsBoolean(), com a tentativa reservada
                S-->>T: falso, sem chamar o PasswordEncoder
                T-->>S: falso, e a reserva virou falha
                S-->>C: CampoInvalidoException("senhaAtual")
                C-->>A: 400 com campos
            else senha atual errada (RS-32)
                T->>S: conferencia.getAsBoolean(), com a tentativa reservada
                S->>PE: matches(senhaAtual, usuario.senha)
                PE-->>S: falso
                S-->>T: falso
                T-->>S: falso, e a reserva virou falha
                S-->>C: CampoInvalidoException("senhaAtual")
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>U: "Senha atual incorreta."
            else sucesso
                T->>S: conferencia.getAsBoolean(), com a tentativa reservada
                S->>PE: matches(senhaAtual, usuario.senha)
                PE-->>S: verdadeiro
                S-->>T: verdadeiro
                T-->>S: verdadeiro, e a reserva foi liberada sem zerar a contagem
                S->>PE: encode(novaSenha)
                PE-->>S: novo hash BCrypt
                S->>RU: save(usuario)
                RU->>DB: UPDATE usuario SET senha = novo hash BCrypt, senha_alterada_em = agora
                S-->>C: concluído
                C->>TK: emitirCookie(usuarioId)
                TK-->>C: cookie tsugira_sessao com um JWT novo de 30 minutos
                C-->>A: 200, sem corpo, e Set-Cookie tsugira_sessao
                A-->>P: senha trocada
                P-->>U: "Senha alterada.", e a pessoa continua na sessão
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200, sem corpo, com um cookie de sessão novo | senha trocada: entrar com a nova responde 200 e com a antiga, 401; o corte de sessões é gravado, o cookie novo tem os atributos do RS-07 e é aceito em seguida, e os tokens antigos da conta recebem 401 | RF-05 / CA-3, CA-8, RS-01, RS-05, RS-07, RS-40 |
| 400 `campos.novaSenha` | nova senha fora da política, com a mensagem do RS-02 | RS-02 |
| 400 `campos.senhaAtual` | "Senha atual incorreta."; a senha não muda, a falha entra no contador, nenhum cookie é emitido e nenhuma sessão é encerrada | RF-05 / CA-4, RS-04, RS-32, RS-40 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | sem o token CSRF | RS-08 |
| 429 | cinco senhas atuais erradas em 15 minutos bloquearam o e-mail, ou ele já soma 5 entre falhas e tentativas em andamento | RS-04 |

A senha atual só é conferida dentro de `TentativaLoginService.tentar`, o mesmo método do login
(UC-03): ele reserva a tentativa antes da conferência e desfaz a reserva em todo caminho, também
em erro inesperado ([ADR-027](../../decisoes/ADR-027-tentativa-reservada-antes-da-conferencia.md)).
No diagrama, `conferencia` é a função que o `UsuarioService` entrega a `tentar`.
Acertar a senha atual não zera o contador: só o login com sucesso zera (RS-04). Senha atual com
mais de 72 bytes é dada como incorreta sem chamar `PasswordEncoder.matches` (RS-32): o `matches`
do BCrypt cortaria a senha em 72 bytes em vez de recusá-la
([ADR-022](../../decisoes/ADR-022-senha-acima-de-72-bytes.md)).

Na tela (`MeusDadosPage`, fatia 6):

| Regra | Como | Critério |
|---|---|---|
| Campos | "Senha atual" (`autocomplete="current-password"`), "Nova senha" e "Confirmar nova senha" (`autocomplete="new-password"`), os três `Input` com `type="password"` | RF-05 / CA-7, RNF-09 / CA-1, RNF-10 / CA-9 |
| Dica da nova senha | "Nova senha" mostra a mesma `dica` do cadastro, "Mínimo de 8 caracteres, com letras e números.", lida da mesma constante do frontend que o cadastro e a `NovaSenhaPage` usam: se a regra "Senha" mudar, muda igual nas três telas | RF-05 / CA-7, RF-01 / CA-9 |
| Confirmar nova senha | com valores diferentes, "As senhas não são iguais.", com a conferência do UC-01 (ao sair do campo ou no mesmo tamanho da nova senha, anúncio `aria-live="polite"`); ao enviar, a API não é chamada e a senha não muda. O valor não entra em `dados` | RF-05 / CA-7, RF-01 / CA-12 |
| Sucesso | "Senha alterada.", com o foco na mensagem; o usuário em memória no `SessaoProvider` não muda, e as próximas chamadas já levam o cookie novo | RF-05 / CA-8, RS-40, RNF-10 / CA-4 |
| Outra sessão da mesma conta | no outro navegador, a próxima chamada protegida responde 401 e a tela mostra "Sua sessão expirou. Entre de novo." ([trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)) | RF-05 / CA-8, RF-06 / CA-7 |
| Sessão vencida com o formulário preenchido | o 401 da troca (ou da edição do nome, UC-06) não abre "Sair sem salvar?"; a página guarda o rascunho com `guardarRascunho`, **sem nenhum campo de senha**; depois de entrar de novo com a mesma conta, "Meus dados" volta com o nome preenchido, as senhas vazias, nada enviado e "Mantivemos o que você tinha preenchido. Confira e envie de novo." ([trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)) | RF-06 / CA-8, RS-07 |

O cookie novo é emitido pelo controller, e não pelo service, como no login
([UC-03](UC-03-entrar.md)): o `UsuarioService.alterarSenha` continua devolvendo `void`. Resta um
risco aceito, o RR-5: um token emitido no mesmo segundo do corte, antes da troca, continua
valendo, porque o `iat` é contado em segundos inteiros.

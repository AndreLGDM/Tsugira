# UC-07 — Trocar a senha

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-05 (CA-3, CA-4, CA-7 a CA-10; CA-11 e CA-13, só na tela), RF-06 (CA-8, o exemplo de "Meus dados"); RNF-09 (CA-1, CA-2, CA-5) e RNF-10 (CA-4, CA-7, CA-9, CA-10, CA-15, CA-16), só na tela |
| Segurança | RS-01, RS-02, RS-04, RS-05, RS-06, RS-07, RS-08, RS-09, RS-11, RS-17, RS-32, RS-33, RS-40, RS-46, RS-47 |
| Endpoint | `PUT /api/usuarios/eu/senha`; `POST /api/auth/senha/vazamento` (a consulta de senha vazada do [UC-01](UC-01-cadastrar-cidadao.md), diagrama 3) |
| Perfil | qualquer perfil autenticado |
| Página | `MeusDadosPage` |

**Fatia 6 (itens 6 e 20 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do usuário
em 2026-12-04; só apresentação, sem chamada nova).** Depois da troca aceita, "Senha alterada."
aparece num `Toast` junto do botão da troca, e "Senha atual", "Nova senha" e "Confirmar nova
senha" ficam vazios; erro de envio junto do mesmo botão, erro de campo junto do campo (RF-05 /
CA-11). Quando o envio falha por rede ou por 20 s sem resposta (`semConfirmacao(erro)`, de
`mensagens.js`), no lugar da falha de rede comum aparece junto do botão o aviso fixo "Não sabemos
se a senha foi alterada. Na próxima vez que entrar, tente primeiro a nova senha. Se não der certo,
use a anterior.", com o foco; o botão volta a ficar disponível e os três campos ficam vazios
(RF-05 / CA-13).

A troca exige a senha atual, conferida no backend, e as duas senhas viajam no corpo (RS-32,
RS-33). A nova senha segue a mesma política do cadastro (RS-02) e é gravada como um novo hash
BCrypt (RS-01). As falhas na senha atual contam no **mesmo contador** do login, pelo e-mail da
conta: com o e-mail bloqueado, a resposta é 429 (RS-04). Senha atual com mais de 72 caracteres ou
com caractere fora do conjunto do RS-02 é tratada como incorreta, nunca como erro interno.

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

PR de senhas (2026-12-02; a troca continua da fatia 6). A nova senha segue a regra revista do
RS-02 (o `@SenhaValida` de `SenhaRequest.novaSenha`) e é gravada com BCrypt de custo 12. A senha
atual, como no login, só tem o conjunto de caracteres conferido: a conferência devolve falso, sem
chamar `PasswordEncoder.matches`, quando `SenhaValidaValidator.conferivel(senhaAtual)` é falso
(RS-32), e a resposta é a da senha atual errada (RF-05 / CA-9). Na tela, "Nova senha" tem as quatro
peças do [UC-01](UC-01-cadastrar-cidadao.md) (diagrama 2): `RegrasDaSenha`, o aviso imediato e a
validação por `validarSenha`; "Senha atual" tem só o aviso imediato, como o login; os três campos
impedem copiar e recortar pelo `Input` (RS-46). A nova senha igual à senha atual informada mostra
um aviso calculado na própria tela, sem bloquear a troca (RS-47,
[ADR-033](../../decisoes/ADR-033-aviso-de-senha-vazada.md)).

Teste do PR de senhas (2026-12-02, decisões do usuário; a troca continua da fatia 6). "Nova senha"
não tem dica em texto (RF-05 / CA-7); os dois campos de senha usam `avisoDaSenha`, com o aviso
imediato de senha longa (RF-05 / CA-9); o `RegrasDaSenha` recebe `dadosPessoais(nome, email)` com o
nome e o e-mail da conta que a tela já tem pelo `SessaoProvider`, e mostra o motivo da força;
"Confirmar nova senha" bloqueia colar (`confirmacao`) e mostra "As senhas são iguais." com
`sucesso`. A consulta de senha vazada é a do UC-01 (diagrama 3, PS-9), pelo mesmo hook,
`useConsultaDeVazamento(novaSenha)` (PS-16): só com a nova senha dentro da regra, 500 ms depois da
última alteração de "Nova senha" ou, na hora, ao sair dela (`consultarAoSair` no `onBlur`), uma
resposta por senha enquanto a tela está aberta e uma única nova tentativa depois de falha (PS-17),
`authService.consultarVazamento({ senha: novaSenha })`, com
as mesmas respostas, os mesmos mapas e o mesmo balão logo abaixo de "Nova senha" (`balao` do
`FormField`, com `AVISO_DE_SENHA_VAZADA`, e `vazada` do `RegrasDaSenha`, que oculta o motivo); a
troca não espera por ela (RF-05 / CA-10). "Senha atual" não é consultada.

```mermaid
sequenceDiagram
    actor U as Pessoa autenticada
    participant P as MeusDadosPage
    participant H as useConsultaDeVazamento
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant T as TentativaLoginService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant DB as MySQL
    participant TK as TokenService
    loop a cada alteração em "Senha atual" ou "Nova senha" (PR de senhas)
        U->>P: digita, cola ou apaga
        P->>P: avisoDaSenha(senhaAtual) e avisoDaSenha(novaSenha)
        Note over P: "Nova senha" sem o aviso de avisoDaSenha e igual a "Senha atual": aviso "A nova senha é igual à atual. Você pode mantê-la, mas é mais seguro escolher outra." (RS-47)<br/>"Nova senha" também atualiza o RegrasDaSenha, com dadosPessoais(nome, email) da conta, e nada é enviado enquanto se digita sem pausa de 500 ms (RS-46)
        P->>H: useConsultaDeVazamento(novaSenha), que recomeça a contagem de 500 ms e devolve vazada de resultados para a nova senha
    end
    opt 500 ms sem alterar "Nova senha", ou sair dela (consultarAoSair), com validarSenha(novaSenha) sem mensagem e a senha sem resultado, fora de pendentes e com menos de 2 tentativas (RS-47)
        H->>A: post("/api/auth/senha/vazamento", dados), com só a nova senha em dados
        Note over H,A: resultados, tentativas e pendentes, as respostas, a falha com uma única nova tentativa, a resposta de senha antiga, a tela desmontada e o balão são os do UC-01, diagrama 3
    end
    U->>P: informa a senha atual, a nova senha e a confirmação e salva
    Note over P: senha atual em branco, com caractere fora do conjunto ou com mais de 72 caracteres (avisoDaSenha), nova senha fora da regra (validarSenha),<br/>ou confirmação vazia ou diferente (conferirConfirmacao) (RS-02, RS-17, P-17)<br/>a tela mostra a mensagem junto ao campo e não chama a API<br/>o aviso de senha igual à atual e o balão de senha vazada não impedem o envio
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
            else senha atual com caractere fora do conjunto ou com mais de 72 caracteres (RS-02, RS-32, ADR-022)
                T->>S: conferencia.getAsBoolean(), com a tentativa reservada
                S->>S: SenhaValidaValidator.conferivel(senhaAtual) devolve falso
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
                PE-->>S: novo hash BCrypt de custo 12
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
| 200, sem corpo, com um cookie de sessão novo | nova senha igual à atual (`Tsugira#2026a`): a troca não é bloqueada, e entrar com ela continua respondendo 200 | RF-05 / CA-10, RS-47 |
| 400 `campos.novaSenha` | nova senha fora da regra, com a mensagem e a ordem do RS-02 (`Travessia2027`, sem símbolo, e `travessia#2027`, sem maiúscula: "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."; `Travessiá#2027`: "A senha não pode ter acentos."; 73 caracteres: "A senha pode ter até 72 caracteres."); a senha não muda | RF-05 / CA-9, RS-02 |
| 400 `campos.senhaAtual` | "Senha atual incorreta.", também para senha atual com caractere fora do conjunto ou com mais de 72 caracteres; a senha não muda, a falha entra no contador, nenhum cookie é emitido e nenhuma sessão é encerrada | RF-05 / CA-4, CA-9, RS-04, RS-32, RS-40 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | sem o token CSRF | RS-08 |
| 429 | cinco senhas atuais erradas em 15 minutos bloquearam o e-mail, ou ele já soma 5 entre falhas e tentativas em andamento | RS-04 |

A senha atual só é conferida dentro de `TentativaLoginService.tentar`, o mesmo método do login
(UC-03): ele reserva a tentativa antes da conferência e desfaz a reserva em todo caminho, também
em erro inesperado ([ADR-027](../../decisoes/ADR-027-tentativa-reservada-antes-da-conferencia.md)).
No diagrama, `conferencia` é a função que o `UsuarioService` entrega a `tentar`.
Acertar a senha atual não zera o contador: só o login com sucesso zera (RS-04). Senha atual com
mais de 72 caracteres ou com caractere fora do conjunto do RS-02 é dada como incorreta sem chamar
`PasswordEncoder.matches`, pela mesma `SenhaValidaValidator.conferivel` do login (RS-32): o
`matches` do BCrypt cortaria a senha em 72 bytes em vez de recusá-la
([ADR-022](../../decisoes/ADR-022-senha-acima-de-72-bytes.md)).

Na tela (`MeusDadosPage`, fatia 6):

| Regra | Como | Critério |
|---|---|---|
| Campos | "Senha atual" (`autocomplete="current-password"`), "Nova senha" e "Confirmar nova senha" (`autocomplete="new-password"`), os três `Input` com `type="password"` | RF-05 / CA-7, RNF-09 / CA-1, RNF-10 / CA-9 |
| Sem dica na nova senha | "Nova senha" não recebe `dica`: a lista de regras do `RegrasDaSenha`, a mesma do cadastro e da `NovaSenhaPage`, faz esse papel; se a regra "Senha" mudar, muda igual nas três telas (revisto no teste do PR de senhas) | RF-05 / CA-7, RF-01 / CA-9 |
| Confirmar nova senha | com `Travessia#2027` e `Travessia#2028`, "As senhas ainda não são iguais.", com a conferência do UC-01 (`avisoDaConfirmacao`, ao sair do campo ou no mesmo tamanho da nova senha, anúncio `aria-live="polite"`); iguais, "As senhas são iguais." com `sucesso`; ao enviar, `conferirConfirmacao` vira erro do campo, a API não é chamada e a senha não muda. O valor não entra em `dados` | RF-05 / CA-7, RF-01 / CA-12 |
| Nova senha | o conjunto completo do cadastro: o `RegrasDaSenha` (lista desde o início, barra, texto de força e motivo, com o `import()` dos pacotes só quando "Meus dados" abre o formulário de troca), com `dadosPessoais(nome, email)` da conta em memória no `SessaoProvider` (com "Maria Souza" e `maria@exemplo.com`, o medidor recebe `Maria Souza`, `Maria`, `Souza`, `maria@exemplo.com` e `maria`), `aviso={avisoDaSenha(novaSenha)}` sem apagar nem cortar, e, ao enviar, `validarSenha(novaSenha)`: com `Travessia2027`, "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." junto ao campo, sem chamar a API | RF-05 / CA-9, RF-01 / CA-9, CA-15, CA-16, CA-18, CA-20, RS-02, RS-46 |
| Senha atual | sem lista e sem medidor; só `aviso={avisoDaSenha(senhaAtual)}`: com `Tsugirá#2026a`, "A senha não pode ter acentos." na hora; com 73 caracteres, "A senha pode ter até 72 caracteres." na hora, sem cortar (com 72, nada); ao enviar com um dos avisos, a mesma mensagem como erro do campo, sem chamar a API. Tamanho mínimo e composição não são conferidos na tela | RF-05 / CA-9, RS-02, RS-17 |
| Senha igual à atual | sem o aviso de `avisoDaSenha` em "Nova senha" e com ela igual a "Senha atual", a tela mostra "A nova senha é igual à atual. Você pode mantê-la, mas é mais seguro escolher outra." pela prop `aviso` do `FormField` "Nova senha"; o envio não é impedido e a troca segue (200). A comparação é da tela e não chama a API | RF-05 / CA-10, RS-47, ADR-033 |
| Copiar, recortar e colar | os três campos de senha cancelam copiar e recortar pelo `Input`; colar continua permitido em "Senha atual" e "Nova senha" e é bloqueado em "Confirmar nova senha" (`confirmacao`), com "Digite a senha de novo para confirmar." | RNF-09 / CA-5, RS-46 |
| Senha vazada | como no UC-01 (diagrama 3 e as linhas "Senha vazada" da tabela "Na tela"): `useConsultaDeVazamento(novaSenha)` chama `authService.consultarVazamento({ senha: novaSenha })` só com `validarSenha(novaSenha)` sem mensagem, 500 ms depois da última alteração de "Nova senha" ou ao sair dela (`onBlur={consultarAoSair}`), uma resposta por senha enquanto a tela está aberta; com `vazada` verdadeiro, o balão "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra." logo abaixo de "Nova senha" e acima da lista (`balao={AVISO_DE_SENHA_VAZADA}`), sem o motivo do medidor (`vazada` do `RegrasDaSenha`), sem bloquear a troca (200); erro da consulta, inclusive o 503 do serviço fora do ar (400, 403, 500, 503, falha de rede), nenhum balão, a troca segue (200) e a mesma senha pode ser consultada uma única vez mais, na próxima pausa ou saída do campo (PS-17). No teste, `Senha123@x` digitada em "Nova senha" e parada: 1 consulta depois de 500 ms e o balão; saindo do campo em seguida, continua 1. "Senha atual" não é consultada. Com o aviso de senha igual à atual (linha acima) e o balão ao mesmo tempo, o aviso fica acima do balão, como todo `aviso` do `FormField` | RF-05 / CA-10, RF-01 / CA-19, CA-20, RS-46, RS-47 |
| Sucesso | "Senha alterada.", com o foco na mensagem; o usuário em memória no `SessaoProvider` não muda, e as próximas chamadas já levam o cookie novo | RF-05 / CA-8, RS-40, RNF-10 / CA-4 |
| Outra sessão da mesma conta | no outro navegador, a próxima chamada protegida responde 401 e a tela mostra "Sua sessão terminou por inatividade. Entre de novo para continuar." ([trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)) | RF-05 / CA-8, RF-06 / CA-7 |
| Sessão vencida com o formulário preenchido | o 401 da troca (ou da edição do nome, UC-06) não abre "Sair sem salvar?"; a página guarda o rascunho com `guardarRascunho`, **sem nenhum campo de senha**; depois de entrar de novo com a mesma conta, "Meus dados" volta com o nome preenchido, as senhas vazias, nada enviado e "Mantivemos o que você tinha preenchido. Confira e envie de novo." ([trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)) | RF-06 / CA-8, RS-07 |

O cookie novo é emitido pelo controller, e não pelo service, como no login
([UC-03](UC-03-entrar.md)): o `UsuarioService.alterarSenha` continua devolvendo `void`. Resta um
risco aceito, o RR-5: um token emitido no mesmo segundo do corte, antes da troca, continua
valendo, porque o `iat` é contado em segundos inteiros.

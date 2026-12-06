# UC-37 — Redefinir a senha pelo link

| | |
|---|---|
| Ator | Visitante: pessoa que recebeu o link do [UC-36](UC-36-pedir-redefinicao-de-senha.md) |
| Requisitos | RF-29 (CA-4 a CA-6, CA-10 a CA-14, CA-16 e CA-17; o CA-8 foi removido na fatia 6); RF-04 (CA-5: a exceção do "Sair" que fica na tela); RNF-09 (CA-1, CA-2, CA-5) e RNF-10 (CA-7, CA-9, CA-10, CA-15, CA-16), só na tela |
| Segurança | RS-01, RS-02, RS-04, RS-07, RS-08, RS-09, RS-16, RS-17, RS-22, RS-30, RS-33, RS-37, RS-38, RS-39, RS-40, RS-41, RS-46, RS-47 |
| Endpoint | `POST /api/auth/senha/redefinicao`; `POST /api/auth/senha/vazamento` (a consulta de senha vazada do [UC-01](UC-01-cadastrar-cidadao.md), diagrama 3); com sessão ativa, o "Sair" do aviso chama `POST /api/auth/logout`, a operação do [UC-04](UC-04-sair.md) (etapa acesso-e-ajuda) |
| Perfil | público |
| Página | `NovaSenhaPage`, em `/nova-senha` |
| Fatia | 6 |

O link leva o token **no fragmento** do endereço, que o navegador não envia a servidor nenhum
(RS-41). A página lê o token, tira-o da barra de endereço na mesma hora (troca a entrada do
histórico, sem criar outra) e o guarda só na memória. **Abrir a página não chama a API**: não
existe operação de "validar o link", e nenhum `GET` confere nem gasta o token (RS-37, PL-6). O
token só é conferido quando a nova senha é enviada, no corpo do `POST`. A API recebe só o token e
a senha: "Confirmar nova senha" é conferência da tela (P-17). O consumo do token e a gravação da
senha acontecem na **mesma transação**, e o consumo é uma remoção condicionada ao hash e ao
vencimento: de dois usos ao mesmo tempo, só um encontra o registro (RS-37). A redefinição grava o
corte de sessões em `Usuario.senhaAlteradaEm` e **não abre sessão**: a resposta apaga o cookie, e
a pessoa entra com a senha nova (RS-39, RS-40,
[ADR-030](../../decisoes/ADR-030-redefinicao-de-senha-encerra-sessoes.md)).

PR de senhas (2026-12-02; a redefinição continua da fatia 6). A nova senha segue a regra revista do
RS-02 (o `@SenhaValida` de `RedefinicaoSenhaRequest.senha`) e é gravada com BCrypt de custo 12. Na
tela, "Nova senha" tem as quatro peças do [UC-01](UC-01-cadastrar-cidadao.md) (diagrama 2):
`RegrasDaSenha`, o aviso imediato e a validação por `validarSenha`; os dois campos impedem copiar
e recortar pelo `Input` (RS-46). **Senha igual à anterior** (RS-47, PS-8,
[ADR-033](../../decisoes/ADR-033-aviso-de-senha-vazada.md)): a nova senha é comparada com o hash
gravado **só depois** de o link ser gasto (`consumir` devolveu 1), na mesma transação que grava a
senha nova. Não há caminho que compare sem gravar e sem gastar o link: cada link permite um único
palpite, e o palpite vira a senha da conta. A senha é gravada do mesmo jeito, e a resposta de
sucesso passa de 200 sem corpo a 200 com o `RedefinicaoSenhaResponse`, cujo único campo,
`senhaIgualAnterior`, diz se a senha é igual à anterior (RF-29 / CA-12). Como a redefinição não abre
sessão, o aviso aparece no login seguinte, levado em `state.aviso`, nunca no endereço.

Teste do PR de senhas (2026-12-02, decisões do usuário; a redefinição continua da fatia 6). "Nova
senha" não tem dica em texto (RF-29 / CA-10), usa `avisoDaSenha`, com o aviso imediato de senha
longa, e o `RegrasDaSenha` mostra o motivo da força; como a tela não tem nome nem e-mail, ele não
recebe `dadosPessoais` (RF-29 / CA-11). "Confirmar nova senha" bloqueia colar (`confirmacao`) e
mostra "As senhas são iguais." com `sucesso`. A consulta de senha vazada é a do UC-01 (diagrama 3,
PS-9), pelo mesmo hook, `useConsultaDeVazamento(senha)` (PS-16): só com a senha dentro da regra,
500 ms depois da última alteração de "Nova senha" ou, na hora, ao sair dela (`consultarAoSair` no
`onBlur`), uma resposta por senha enquanto a tela está aberta e uma única nova tentativa depois de
falha (PS-17), `authService.consultarVazamento({ senha })`, com as mesmas respostas, os mesmos mapas e o mesmo balão logo abaixo de "Nova senha" (`balao` do
`FormField`, com `AVISO_DE_SENHA_VAZADA`, e `vazada` do `RegrasDaSenha`, que oculta o motivo),
**nesta página, antes do envio**; não gasta o link nem depende dele, e a redefinição não espera
por ela (RF-29 / CA-12).

**Fatia 6 (itens 6, 9 e 18 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do
usuário em 2026-12-04; ADR-040).** O limite por IP de tentativas com link que não vale **saiu**
(RF-29 / CA-8 removido): telecentros dividem o mesmo IP, e o token de 32 bytes aleatórios torna
inviável adivinhá-lo. Com isso a redefinição não lê mais o IP nem responde 429:
`AuthController.redefinirSenha` e `RedefinicaoSenhaService.redefinirSenha` perdem o parâmetro
(`HttpServletRequest httpRequest` e `String ip`), e `LimiteRedefinicaoService.conferirTentativa`
e `registrarTentativaInvalida` **saíram do contrato**, com as constantes
`MAXIMO_DE_TENTATIVAS_INVALIDAS` e `JANELA_DE_TENTATIVAS`. Na tela, o 400 do link que não vale
troca os campos por um aviso fixo (RF-29 / CA-13), e a falha de rede ou de prazo no envio mostra
o aviso próprio de resultado desconhecido (RF-29 / CA-14).

**Com sessão ativa (etapa acesso-e-ajuda, 2026-12-06; itens 2 e 5 de
[`cenarios/acesso-e-ajuda.md`](../../cenarios/acesso-e-ajuda.md), decisão do usuário; RF-29 / CA-16
e CA-17, [RS-41](../../03-seguranca.md#rs-41)).** O link pode ser aberto num navegador em que há
uma conta aberta, que pode ser de outra pessoa. A página passa a ler `usuario`, `carregando` e
`esquecer` de `useSessao()`, do `SessaoProvider` (os três já existiam). **Nenhum endpoint nem
método novo.** (1) O token sai do endereço **no primeiro desenho**, qualquer que seja o estado da
sessão (carregando, ativa ou ausente): a limpeza não espera a consulta da sessão, e a rota
`/nova-senha` **não** fica dentro da `RotaDeVisitante`
([trecho comum, seção 5](transversal-cadeia-de-seguranca.md#5-telas-de-acesso-com-sessão-ativa)),
que levaria a pessoa embora e perderia o token. (2) Enquanto a sessão não é conhecida, a tela
mostra só "Carregando...". (3) Com usuário na sessão, com ou sem token, a tela mostra só o aviso
informativo "Há uma conta aberta neste navegador. Para criar a nova senha, saia dessa conta." e o
botão "Sair", sem os campos, sem "Salvar nova senha", sem "Voltar para entrar" e sem nome, e-mail
nem perfil da conta (RS-22, RS-30); abrir a tela continua sem chamar a API. (4) O "Sair" do aviso
chama `authService.sair()`, o `POST /api/auth/logout` do [UC-04](UC-04-sair.md), **direto**, e não
o `sair()` do `SessaoProvider`, que navega para a página inicial: com o 204, a página chama
`esquecer()` (usuário e rascunho esquecidos, sem navegar e sem chamar a API; RS-07) e **fica** em
`/nova-senha`, com o mesmo token na memória dela; é a exceção a RF-04 / CA-5, só nesta tela e só
neste botão. (5) Sem o 204, nada muda: a conta continua aberta, o formulário não aparece e o aviso
de erro fica junto do botão. O "Sair" do menu, nesta tela, continua o do UC-04 (vai à página
inicial; quem saiu por ele reabre o link do e-mail, que vale até o primeiro uso ou 30 minutos).

```mermaid
sequenceDiagram
    actor U as Visitante
    participant P as NovaSenhaPage
    participant SP as SessaoProvider
    participant H as useConsultaDeVazamento
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as AuthController
    participant S as RedefinicaoSenhaService
    participant T as TentativaLoginService
    participant PE as PasswordEncoder
    participant RR as RedefinicaoSenhaRepository
    participant RU as UsuarioRepository
    participant DB as MySQL
    participant TK as TokenService
    U->>P: abre o link recebido por e-mail
    P->>P: lê o token do fragmento, guarda só na memória e tira o fragmento da barra de endereço, no primeiro desenho, com a sessão carregando, ativa ou ausente (RS-41)
    Note over P: abrir a página não chama a API (RS-37)
    P->>SP: useSessao()
    SP-->>P: usuario, carregando e esquecer
    opt carregando verdadeiro: a sessão ainda não é conhecida (RF-29 / CA-16)
        P-->>U: só "Carregando...", com o endereço já sem o token
    end
    opt há usuario na sessão, com ou sem token (RF-29 / CA-16, CA-17, RS-41)
        P-->>U: título "Criar nova senha", o aviso "Há uma conta aberta neste navegador. Para criar a nova senha, saia dessa conta." e o botão "Sair", sem os campos, sem "Voltar para entrar" e sem nome, e-mail nem perfil da conta (RS-22, RS-30)
        U->>P: aciona "Sair"
        Note over P: o botão mostra "Saindo...", com disabled e aria-busy="true", e o formulário não aparece
        P->>A: post("/api/auth/logout"), pelo authService.sair(), a chamada do UC-04
        alt 204 (RF-29 / CA-17)
            A-->>P: saída confirmada
            P->>SP: esquecer()
            SP->>SP: esquece o usuário e descarta o rascunho, sem navegar e sem chamar a API (RS-07)
            P-->>U: continua em "/nova-senha", com o mesmo token na memória, o menu de visitante, o aviso passageiro "Você saiu da sua conta." e o foco no título "Criar nova senha"
        else falha de rede, 20 s sem resposta, 403 ou 5xx (RF-29 / CA-17, RS-41)
            A-->>P: erro
            P-->>U: "Saindo..." volta a "Sair" e, junto do botão, com o foco, "Não foi possível sair. A conta continua aberta neste navegador. Tente sair de novo.", sem o formulário e com o menu do perfil
            Note over P: nada muda na sessão nem no token, e acionar "Sair" de novo repete este bloco
        end
    end
    Note over P: o que segue só acontece sem usuario na sessão: desde a abertura, ou depois do 204 do "Sair"
    alt endereço sem token no fragmento (RF-29 / CA-10)
        P-->>U: "Abra de novo o link que enviamos para o seu e-mail ou peça um novo." e o link "Esqueci minha senha", sem os campos e sem chamar a API
    else token lido
        Note over P: enquanto digita, "Nova senha" tem avisoDaSenha e o RegrasDaSenha, sem dadosPessoais, como no UC-01 (diagrama 2), sem requisição enquanto não há pausa de 500 ms (RS-46)
        P->>H: useConsultaDeVazamento(senha), a cada alteração de "Nova senha", que recomeça a contagem de 500 ms e devolve vazada de resultados
        opt 500 ms sem alterar "Nova senha", ou sair dela (consultarAoSair), com validarSenha(senha) sem mensagem e a senha sem resultado, fora de pendentes e com menos de 2 tentativas (RS-47)
            H->>A: post("/api/auth/senha/vazamento", dados), com só a senha em dados
            Note over H,A: resultados, tentativas e pendentes, as respostas, a falha com uma única nova tentativa, a resposta de senha antiga, a tela desmontada e o balão são os do UC-01, diagrama 3<br/>o token do link não vai nesta chamada
        end
        U->>P: informa a nova senha e a confirmação e envia
        alt senha fora da regra (validarSenha), ou confirmação vazia ou diferente (conferirConfirmacao) (RS-02, RS-17, P-17)
            P-->>U: mensagem junto ao campo, sem chamar a API e sem gastar o link
        else formulário válido na tela
            Note over P: o balão de senha vazada, se estiver na tela, não impede o envio (RF-29 / CA-12)
            P->>A: post("/api/auth/senha/redefinicao", dados)
            A->>SEG: POST /api/auth/senha/redefinicao
            alt sem o token CSRF (RS-08)
                SEG-->>A: 403
            else com o token CSRF
                SEG->>C: redefinirSenha(request)
                alt nova senha fora da política (RS-02, RS-39)
                    C-->>A: 400 com campos.senha, e o link continua valendo
                else token ausente ou com tamanho diferente de 43 caracteres (RS-16, RS-37)
                    C-->>A: 400 com campos.token
                else DTO válido
                    C->>S: redefinirSenha(request)
                    alt token desconhecido, alterado, já usado ou substituído (RS-37)
                        S->>RR: findByTokenHash(tokenHash)
                        RR->>DB: SELECT redefinicao_senha WHERE token_hash = ?
                        S-->>C: CampoInvalidoException("token")
                        C-->>A: 400 com campos.token
                        A-->>P: erro 400
                        P-->>U: os campos dão lugar ao aviso "Este link não vale mais. Peça um novo.", com o link "Esqueci minha senha" e o foco (RF-29 / CA-13)
                    else conta desativada depois do pedido (RS-39)
                        S->>RR: findByTokenHash(tokenHash)
                        RR->>DB: SELECT redefinicao_senha WHERE token_hash = ?
                        S-->>C: CampoInvalidoException("token")
                        C-->>A: 400 com campos.token
                    else link vencido, ou gasto por outro uso ao mesmo tempo (RS-37)
                        S->>RR: findByTokenHash(tokenHash)
                        RR->>DB: SELECT redefinicao_senha WHERE token_hash = ?
                        S->>RR: consumir(tokenHash, agora)
                        RR->>DB: DELETE redefinicao_senha WHERE token_hash = ? AND vence_em posterior a agora
                        RR-->>S: 0
                        S-->>C: CampoInvalidoException("token")
                        C-->>A: 400 com campos.token
                    else sucesso
                        S->>RR: findByTokenHash(tokenHash)
                        RR->>DB: SELECT redefinicao_senha WHERE token_hash = ?
                        S->>RR: consumir(tokenHash, agora)
                        RR->>DB: DELETE redefinicao_senha WHERE token_hash = ? AND vence_em posterior a agora
                        RR-->>S: 1
                        S->>PE: matches(senha, usuario.senha)
                        PE-->>S: senhaIgualAnterior, verdadeiro ou falso (só depois de o link ser gasto, RS-47)
                        S->>PE: encode(senha)
                        PE-->>S: novo hash BCrypt de custo 12
                        S->>RU: save(usuario)
                        RU->>DB: UPDATE usuario SET senha = novo hash BCrypt, senha_alterada_em = agora
                        S->>T: registrarSucesso(usuario.email)
                        S-->>C: RedefinicaoSenhaResponse(senhaIgualAnterior)
                        C->>TK: cookieDeEncerramento()
                        TK-->>C: cookie tsugira_sessao vazio, com Max-Age=0
                        C-->>A: 200 RedefinicaoSenhaResponse e Set-Cookie tsugira_sessao com Max-Age=0
                        A-->>P: senha redefinida, com senhaIgualAnterior
                        alt senhaIgualAnterior verdadeiro (RF-29 / CA-12)
                            P-->>U: esquece a sessão e abre o login com "Senha alterada. Entre com a nova senha." e o aviso "A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra."
                        else senhaIgualAnterior falso
                            P-->>U: esquece a sessão e abre o login com "Senha alterada. Entre com a nova senha."
                        end
                    end
                end
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 `RedefinicaoSenhaResponse`, com o cookie de sessão apagado | link válido e senha dentro da regra: o token é gasto, a senha é gravada em BCrypt de custo 12, o corte de sessões é gravado e o contador de tentativas de login do e-mail é zerado; **nenhuma sessão é aberta**. `senhaIgualAnterior` é falso | RF-29 / CA-4, RS-01, RS-37, RS-39, RS-40 |
| 200 `RedefinicaoSenhaResponse` com `senhaIgualAnterior` verdadeiro | a nova senha é a mesma da conta (`Tsugira#2026a`): a senha é gravada do mesmo jeito, o link é gasto, e entrar com ela responde 200 | RF-29 / CA-12, RS-47 |
| 400 `campos.senha` | nova senha fora da regra, com a mensagem e a ordem do RS-02 (`abcdefgh`, `Travessia2027` e `travessia#2027`, sem maiúscula: "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."; `Travessiá#2027`: "A senha não pode ter acentos."; 73 caracteres: "A senha pode ter até 72 caracteres."); a senha não muda e **o link continua valendo** | RF-29 / CA-6, CA-11, RS-02, RS-39 |
| 400 `campos.token` | "Este link não vale mais. Peça um novo.": token desconhecido ou alterado, vencido, já usado, substituído por um pedido mais novo, ou de conta desativada ou excluída depois do pedido; também o token ausente ou com tamanho diferente de 43 caracteres, recusado no DTO. **Mesmo status e mesmo corpo** em todos os casos; a resposta não diz o motivo, e nada muda. Desde a fatia 6, nenhuma quantidade de tentativas com link que não vale leva a 429: a décima primeira do mesmo IP continua 400, e um link válido enviado depois delas funciona | RF-29 / CA-5, RS-16, RS-37, RS-38, RS-39, ADR-040 |
| 403 | sem o token CSRF; a senha não muda | RS-08 |

O que o `RedefinicaoSenhaService.redefinirSenha` garante:

| Regra | Como | Requisito |
|---|---|---|
| Só o hash é comparado | a busca e o consumo usam `RedefinicaoSenha.hashDe(token)`; o token nunca é gravado nem vai para o log | RS-37, RS-42 |
| Conta conferida de novo | a conta do registro precisa estar ativa na hora do uso; a excluída não tem mais registro, porque o [UC-08](UC-08-excluir-conta.md) o apaga | RS-37, RS-39 |
| Uso único e atômico | `consumir` devolve 1 só para quem removeu o registro; com 0, o link não vale. Se a gravação da senha falhar, a transação desfaz a remoção e o token não é gasto | RS-37 |
| Só a senha muda | o service troca o hash da senha e grava `senhaAlteradaEm` (relógio injetado, truncado para o segundo); não reativa conta nem muda perfil, e-mail ou nome | RS-39, RS-40 |
| Login liberado | `TentativaLoginService.registrarSucesso(email)` zera o contador do RS-04: quem errou cinco vezes entra com a senha nova sem esperar | RS-04, RS-39 |
| Sessões encerradas | todo token com `iat` anterior a `senhaAlteradaEm` passa a receber 401 no [trecho comum](transversal-cadeia-de-seguranca.md); a resposta apaga o cookie do navegador que fez a redefinição | RS-07, RS-40 |
| Igual à anterior só junto da gravação | `PasswordEncoder.matches(senha, usuario.senha)` só é chamado depois de `consumir` devolver 1 e antes do `encode`, na mesma transação; nenhum outro caminho do service compara a senha enviada com o hash gravado. A senha enviada já passou pelo `@SenhaValida` (no máximo 72 caracteres de `!` a `~`), e o `matches` não a corta. Custa uma conferência BCrypt a mais por link | RS-47, PS-8, RF-29 / CA-12 |

A ordem dos ramos segue a regra geral: o 400 do DTO vem antes do service, como no
[UC-07](UC-07-trocar-senha.md): a validação do DTO não olha o token e não revela nada sobre o
link. O token tem exatamente 43 caracteres (32 bytes em Base64 para URL sem preenchimento, como no
[UC-36](UC-36-pedir-redefinicao-de-senha.md)): o DTO recusa qualquer outro tamanho
(`@Size(min = 43, max = 43)`) com o mesmo corpo do link que não vale. Desde a fatia 6 não há
contador de tentativas inválidas (ADR-040).

Na tela (`NovaSenhaPage`):

| Regra | Como | Critério |
|---|---|---|
| Token fora da barra de endereço | ao abrir, a página lê o fragmento e navega para o mesmo caminho sem ele, trocando a entrada do histórico; o token fica só em memória, nunca em `localStorage`, `sessionStorage` nem `console` | RF-29 / CA-4, RS-41, RS-07, RS-33 |
| Token só no corpo | o `apiClient` recebe o token no corpo; o caminho chamado não o contém | RS-41, RS-33 |
| Ao abrir com token | título "Criar nova senha", "Nova senha" sem `dica` (a lista de regras do `RegrasDaSenha`, a mesma do cadastro e da troca de senha, faz esse papel; revisto no teste do PR de senhas), "Confirmar nova senha", o botão "Salvar nova senha" e o link "Voltar para entrar"; sem "Cancelar" e sem a janela "Sair sem salvar?". "Voltar para entrar" leva a `/entrar` sem chamar a API e sem gastar o link | RF-29 / CA-10, RF-05 / CA-7, RNF-10 / CA-7, CA-10 |
| Campos | "Nova senha" e "Confirmar nova senha", os dois `Input` com `type="password"` e `autocomplete="new-password"`, "Confirmar nova senha" com `confirmacao`; com valores diferentes, "As senhas ainda não são iguais." com a conferência do UC-01 (`avisoDaConfirmacao`, ao sair do campo ou no mesmo tamanho, anúncio `aria-live="polite"`), iguais, "As senhas são iguais." com `sucesso`, e, ao enviar, `conferirConfirmacao` como erro do campo, sem chamar a API | RF-29 / CA-6, RF-01 / CA-12, RNF-09 / CA-1, RNF-10 / CA-9 |
| Nova senha | o conjunto completo do cadastro: o `RegrasDaSenha` sem `dadosPessoais` (lista desde o início, barra, texto de força e motivo, com o `import()` dos pacotes só quando esta página abre com token), `aviso={avisoDaSenha(senha)}` sem apagar nem cortar (com 73 caracteres, "A senha pode ter até 72 caracteres." na hora), e, ao enviar, `validarSenha(senha)`: com `Travessia2027` nos dois campos, "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." junto a "Nova senha", sem chamar a API | RF-29 / CA-11, RF-01 / CA-9, CA-15, CA-16, CA-18, CA-20, RS-02, RS-46 |
| Copiar, recortar e colar | os dois campos cancelam copiar e recortar pelo `Input`; colar continua permitido em "Nova senha" e é bloqueado em "Confirmar nova senha" (`confirmacao`), com "Digite a senha de novo para confirmar." | RNF-09 / CA-5, RS-46 |
| Sucesso | a página chama `esquecer()` do `SessaoProvider` e navega para `/entrar` com `state.mensagem` "Senha alterada. Entre com a nova senha." e, com `senhaIgualAnterior` verdadeiro na resposta, `state.aviso` "A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra." ([UC-03](UC-03-entrar.md)); nada vai para o endereço | RF-29 / CA-4, CA-12, RS-40, RS-47, RS-33 |
| Senha vazada | como no UC-01 (diagrama 3 e as linhas "Senha vazada" da tabela "Na tela"), sem o token: `useConsultaDeVazamento(senha)` chama `authService.consultarVazamento({ senha })` só com `validarSenha(senha)` sem mensagem, 500 ms depois da última alteração de "Nova senha" ou ao sair dela (`onBlur={consultarAoSair}`), uma resposta por senha enquanto a tela está aberta; com `vazada` verdadeiro, o balão "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra." logo abaixo de "Nova senha" e acima da lista (`balao={AVISO_DE_SENHA_VAZADA}`), sem o motivo do medidor (`vazada` do `RegrasDaSenha`), sem bloquear a redefinição (200); erro da consulta, inclusive o 503 do serviço fora do ar (400, 403, 500, 503, falha de rede), nenhum balão, a redefinição segue (200) e a mesma senha pode ser consultada uma única vez mais, na próxima pausa ou saída do campo (PS-17). No teste, `Senha123@x` digitada em "Nova senha" e parada: 1 consulta depois de 500 ms e o balão; apagando o `x` e digitando-o de novo em menos de 500 ms, continua 1 e o balão volta | RF-29 / CA-12, RF-01 / CA-19, CA-20, RS-46, RS-47 |
| Link que não vale (revisto na fatia 6) | resposta 400 com `campos.token`: os campos "Nova senha" e "Confirmar nova senha" e o botão "Salvar nova senha" dão lugar a um `Alert` fixo com "Este link não vale mais. Peça um novo." e o link "Esqueci minha senha", que leva a `/esqueci-minha-senha`; o aviso recebe o foco, e "Voltar para entrar" continua. O 400 de `campos.senha` não troca os campos: a mensagem fica junto de "Nova senha" e o link continua valendo | RF-29 / CA-5, CA-13 |
| Redefinição sem confirmação (fatia 6) | falha de rede ou 20 s sem resposta (`semConfirmacao(erro)`, de `mensagens.js`): no lugar da falha de rede comum, o aviso fixo "Não sabemos se a senha foi alterada. Tente entrar com a nova senha. Se não der certo, peça um novo link." junto do botão "Salvar nova senha", com "entrar" como link para `/entrar` e "peça um novo link" como link para `/esqueci-minha-senha`; o aviso recebe o foco e os campos de senha ficam vazios | RF-29 / CA-14, RNF-10 / CA-16 |
| Aberta sem token | endereço sem fragmento (digitado à mão): "Abra de novo o link que enviamos para o seu e-mail ou peça um novo.", com o link "Esqueci minha senha", sem os campos; a API não é chamada | RF-29 / CA-10 |
| Sessão ainda desconhecida (etapa acesso-e-ajuda) | com `carregando` de `useSessao()` verdadeiro, só "Carregando...", como nas telas de acesso (RF-04 / CA-14); o token já saiu do endereço no primeiro desenho, e o voltar do navegador não o traz de volta; o estado da navegação não contém o token | RF-29 / CA-16, RS-41 |
| Conta aberta no navegador (etapa acesso-e-ajuda) | com `usuario` de `useSessao()`, com ou sem token: o título "Criar nova senha", um `Alert` informativo (não de erro) com o texto exato "Há uma conta aberta neste navegador. Para criar a nova senha, saia dessa conta." e o botão "Sair", única ação da tela: sem os campos de senha, sem "Salvar nova senha" e sem "Voltar para entrar". O aviso não mostra nome, e-mail nem perfil da conta aberta, e a tela não chama a API ao abrir | RF-29 / CA-16, RS-41, RS-22, RS-30 |
| "Sair" do aviso (etapa acesso-e-ajuda; exceção a RF-04 / CA-5) | "Sair" é o `Button` com `carregando` e o texto "Saindo..." até a resposta; chama `authService.sair()` (`POST /api/auth/logout`, [UC-04](UC-04-sair.md)), e não o `sair()` do `SessaoProvider`. Com o 204: a página chama `esquecer()` do `SessaoProvider` e **não navega**; o token continua só na memória da página (nunca no endereço, no estado da navegação, em `localStorage` nem em `sessionStorage`); o menu volta ao de visitante; "Você saiu da sua conta." aparece num `Toast` (RNF-10 / CA-15); o aviso e o botão dão lugar ao formulário (ou, sem token, à mensagem da linha "Aberta sem token"), e o foco vai para o título "Criar nova senha". A redefinição segue como nas linhas acima, com o mesmo token do link | RF-29 / CA-17, RF-04 / CA-5, RS-41, RS-07 |
| Saída que falha (etapa acesso-e-ajuda) | sem o 204 (falha de rede, 20 s sem resposta, 403 ou 5xx): "Saindo..." volta a "Sair", a página **não** chama `esquecer()`, a conta continua aberta, com o menu do perfil, o formulário não aparece e, junto do botão, um `Alert` de erro fixo, que recebe o foco, mostra "Não foi possível sair. A conta continua aberta neste navegador. Tente sair de novo.", sem nome nem e-mail e sem mandar fechar o navegador; o aviso do `Navbar` de RF-04 / CA-12 não aparece (uma mensagem só). Um novo "Sair" que recebe 204 segue a linha acima, com o mesmo token | RF-29 / CA-17, RS-41, RNF-10 / CA-16 |
| "Sair" do menu nesta tela | sem mudança: é o do [UC-04](UC-04-sair.md), que leva à página inicial (RF-04 / CA-5) e, na falha, mostra o aviso de RF-04 / CA-12; o token em memória se perde, e a pessoa reabre o link do e-mail, que vale até o primeiro uso ou 30 minutos (RS-37) | RF-29 / CA-17, RF-04 / CA-5, CA-12 |

Conferir na documentação oficial da biblioteca antes do código: a navegação do React Router que troca a entrada do
histórico (`replace`), usada para tirar o fragmento da barra de endereço (RS-41).

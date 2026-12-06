# UC-03 — Entrar

| | |
|---|---|
| Ator | Visitante (com conta de qualquer perfil) |
| Requisitos | RF-04 (CA-1 a CA-4, CA-6 a CA-11, CA-13, CA-14), RF-06 (CA-7 a CA-9), RF-01 (CA-11, CA-14), RF-03 (CA-7, CA-9, CA-10), RF-29 (CA-1, CA-9, CA-12); RNF-09 (CA-1 a CA-3, CA-5) e RNF-10 (CA-4, CA-9), só na tela |
| Segurança | RS-02, RS-03, RS-04, RS-05, RS-07, RS-08, RS-16, RS-17, RS-22, RS-33, RS-43, RS-46, RS-47 |
| Endpoint | `POST /api/auth/login`; no `entrar`, desde o PR 4, também `GET /api/usuarios/eu` ([UC-05](UC-05-consultar-proprios-dados.md)) e, se ele falhar, `POST /api/auth/logout` ([UC-04](UC-04-sair.md)) |
| Perfil | público (o `GET /api/usuarios/eu`, com a sessão que o login acabou de abrir) |
| Página | `LoginPage`, pelo `entrar` do `SessaoProvider`; desde a etapa acesso-e-ajuda, a rota `/entrar` fica dentro da `RotaDeVisitante` |

A pessoa entra com e-mail e senha, enviados no corpo, nunca na URL (RS-33). O `LoginRequest` não
tem validação: e-mail vazio, malformado ou com acento recebe o mesmo 401 de senha errada (RS-03,
RS-16). O bloqueio do [RS-04](../../03-seguranca.md#rs-04) é conferido **antes** da senha, e na
mesma operação sincronizada a tentativa é reservada: a senha só é conferida dentro de
`TentativaLoginService.tentar`, e requisições em paralelo para o mesmo e-mail não passam, juntas,
de 5 conferências ([ADR-027](../../decisoes/ADR-027-tentativa-reservada-antes-da-conferencia.md)).
No diagrama, `conferencia` é a função que o `AuthService` entrega a `tentar`. A
conferência é do provedor padrão do Spring Security (`AuthenticationManager`), que chama
`UsuarioDetailsService`; não existe comparação de senha própria. No sucesso, o controller grava o
token no cookie `tsugira_sessao` (`HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api`,
`Max-Age=1800`); o corpo é um `UsuarioResumoResponse` (`id`, `nome`, `email`, `perfil` e `ativo`),
sem token, sem senha e sem a data de nascimento, que só volta em "Meus dados"
(RF-04 / CA-1, RS-07, RS-22).

PR 4, decisão (a) do usuário (achado da auditoria, revista pelo usuário em 2026-12-02): **a API do
login não muda**. Quem guarda o usuário da sessão é o `entrar` do `SessaoProvider`, que, depois do
200 do login, chama `usuarioService.buscarEu()` (`GET /api/usuarios/eu`, o mesmo do
[UC-05](UC-05-consultar-proprios-dados.md)) e guarda o `UsuarioResponse` dessa resposta, e não o
corpo do login: assim o usuário em memória tem o mesmo formato depois do login e depois de
recarregar a página. Se o `buscarEu` falhar depois do 200 (falha de rede, 5xx, ou 401 porque o
cookie não foi gravado), a entrada é tratada como falha, **sem sessão parcial**: o `entrar` não
guarda usuário, chama `authService.sair()` para apagar o cookie que o login gravou (a falha desse
pedido é ignorada, só aqui: o `sair()` do [UC-04](UC-04-sair.md) não a ignora desde o RF-04 /
CA-12), e rejeita com a mesma mensagem de falha de rede do
`apiClient`, "Não foi possível conectar. Verifique sua internet e tente de novo.", que a
`LoginPage` mostra como o erro do login, com o foco nela. Como ainda não há usuário em memória, o
401 desse `buscarEu` não leva ao login de sessão expirada (a função de `aoReceber401` não faz nada); o
rascunho guardado, se houver, fica para a próxima tentativa. RF-04 / CA-1 e RS-22 continuam como
estão.

Planejamento das lacunas (2026-12-02). Depois de entrar, a pessoa **volta à tela de origem**: a
que tentou abrir sem sessão (RF-04 / CA-8) ou a que usava quando a sessão venceu (RF-06 / CA-7).
O destino chega à `LoginPage` só pelo estado da navegação (`state.destino`), posto pelo próprio
frontend; a página não lê a consulta nem o fragmento do endereço para escolher o destino, e
`/entrar?destino=/minhas-inscricoes`, aberto sem estado, leva à página inicial. Mesmo vindo do
estado, o destino passa por `destinoSeguro` antes de navegar: só caminho interno é aceito, e
qualquer outra coisa vira `/` ([RS-43](../../03-seguranca.md#rs-43)). O destino não é
enviado à API. A mensagem do 401 passou a "E-mail ou senha incorretos. Confira os dados e tente
de novo." (RF-04 / CA-2, PR 4), a mesma para os três casos do RS-03. A chamada e os status da API
são os mesmos de antes.

PR de senhas (2026-12-02). No login vale **só o conjunto de caracteres** da regra "Senha" (RS-02):
tamanho mínimo e composição não são conferidos, e a senha antiga sem maiúscula ou sem símbolo
continua entrando (RF-04 / CA-10). Na tela, a cada alteração em "Senha", a `LoginPage` passa
o aviso de caractere ao `FormField` (desde o teste do usuário, por `avisoDaSenha`, abaixo), com as mesmas mensagens do cadastro
([UC-01](UC-01-cadastrar-cidadao.md), diagrama 2); a página não tem a lista de regras nem o
medidor, e não baixa os pacotes dele. Enviando com o aviso na tela, a API não é chamada e nenhuma
tentativa é contada. Pela API, a senha com caractere fora do conjunto, como a de mais de 72
caracteres, recebe o 401 genérico, conta como falha e nunca chega ao `AuthenticationManager`: a
conferência devolve falso quando `SenhaValidaValidator.conferivel(senha)` é falso (RF-04 / CA-9,
RS-03). Copiar e recortar ficam impedidos pelo `Input` (RS-46).

Teste do PR de senhas (2026-12-02, decisão do usuário; PS-13). A senha acima de 72 caracteres
também ganha aviso imediato no login, com o de caractere: a página passa a usar
`aviso={avisoDaSenha(senha)}`, que devolve a mensagem de caractere ou, só com caracteres aceitos e
mais de 72, "A senha pode ter até 72 caracteres.", sem cortar o texto. Com qualquer um dos dois
avisos, o envio não chama a API e a pessoa não gasta tentativa com uma senha que nunca confere
(RF-04 / CA-9, RS-04). Os avisos aparecem com ícone e cor de alerta, pelo `FormField`. Colar em
"Senha" continua permitido: o campo do login não é de confirmação (RS-46). A chamada e as
respostas da API não mudam.

Fatia 2 (2026-12-03, decisões do usuário), só na tela. (1) Quem chega ao login porque abriu uma
tela protegida sem sessão vê "Entre para ver esta página." (RF-06 / CA-9): o `ProtectedRoute`
passa a pôr `state.telaProtegida` verdadeiro junto de `state.destino`, e a `LoginPage` mostra a
mensagem só com essa chave. O login aberto pelo menu, por um link, pelo endereço ou pelos botões
do detalhe ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)) não a tem, e a ida por sessão expirada
mostra só a mensagem dela. (2) Quando o envio do login termina em erro, qualquer um (401, 429,
falha de rede ou 5xx), a mensagem do cadastro ("Conta criada. Entre para continuar." ou "Cadastro
recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha
organização, depois de entrar.") e "Entre para ver esta
página." somem, e fica só o erro do login; não voltam enquanto a pessoa está nesta tela. "E-mail"
continua preenchido e o e-mail conferido continua na tela (RF-04 / CA-11, RF-06 / CA-9). A recusa
feita só na tela (campo em branco ou aviso da senha), que não chama a API, não as tirava até a
Fase 6 (parágrafo "Fase 6", abaixo). A chamada e as respostas da API não mudam.

Cenários da fatia 2 (decisão do usuário em 2026-12-03; RF-03 / CA-1 e CA-9), só na tela. O
cadastro de organização ([UC-02](UC-02-cadastrar-organizacao.md)) passou a abrir o login também
com `state.destino` igual a `/minha-organizacao`: depois de entrar, o responsável vai para "Minha
organização", pelo mesmo caminho da volta à tela de origem (`destinoSeguro(destino)`, RS-43), sem
regra nova na `LoginPage`. Esse `state` não leva `state.telaProtegida`, e por isso a tela mostra
só a mensagem do cadastro, não "Entre para ver esta página.". O cadastro de cidadão continua sem
destino e leva à página inicial. O prazo de 20 s do `apiClient` (RNF-10 / CA-16) vale aqui como
falha de rede: a mesma mensagem e o botão liberado.

Acesso com sessão ativa (etapa acesso-e-ajuda, 2026-12-06; itens 1, 3, 4 e 5 de
[`cenarios/acesso-e-ajuda.md`](../../cenarios/acesso-e-ajuda.md), decisão do usuário; RF-04 /
CA-13 e CA-14, [RS-43](../../03-seguranca.md#rs-43)), só na tela, sem chamada nova. A rota
`/entrar` passa a ficar dentro da `RotaDeVisitante`, o mesmo componente das rotas `/cadastro`,
`/cadastro/organizacao` e `/esqueci-minha-senha`
([trecho comum, seção 5](transversal-cadeia-de-seguranca.md#5-telas-de-acesso-com-sessão-ativa)).
Com usuário na sessão, o formulário de login não aparece: o componente navega, trocando a entrada
do histórico, para `destinoSeguro(state.destino)`, com o estado só com `focarTitulo`, sem repassar
destino nem mensagem. Ele **não age** em dois casos: enquanto a sessão não é conhecida
(`carregando`), em que mostra só "Carregando..."; e com `state.sessaoExpirada` verdadeiro, porque
na ida forçada ao login o usuário ainda está em memória por um instante, e desviar apagaria "Sua
sessão terminou por inatividade. Entre de novo para continuar.". Quando o login acaba de dar
certo, o `entrar` guarda o usuário antes de a `LoginPage` navegar: a `RotaDeVisitante` e a
`LoginPage` leem o mesmo `state.destino` e usam a mesma `destinoSeguro`, com o mesmo estado de
chegada, então quem navegar primeiro chega ao mesmo lugar (quem entrou pelo detalhe volta ao
detalhe). `destinoSeguro` passa a devolver `/` também para destino que é tela de acesso. É
conforto, não controle: a API continua aceitando o login com sessão ativa (RS-10, RR-36).

Fase 6 (itens 6 e 7 de [`cenarios/fase-6.md`](../../cenarios/fase-6.md), decisão do usuário em
2026-12-06; RF-04 / CA-11, RF-06 / CA-6, CA-7 e CA-9), só na tela, sem chamada nova. (1) **Toda
recusa tira o aviso de chegada:** a recusa feita só na tela (campo em branco ou aviso da senha,
sem chamar a API) passa a tirar `state.mensagem` do cadastro e "Entre para ver esta página.", como
o erro do envio já tirava; e o aviso de sessão expirada ("Sua sessão terminou por inatividade…"),
que antes ficava junto dos erros, passa a sair em toda recusa, da tela ou do servidor (RF-06 /
CA-7). O aviso que saiu não volta enquanto a tela está aberta, e o e-mail conferido continua. (2) **Foco na chegada desviada:** o `ProtectedRoute` passa a pôr também
`state.focarTitulo` verdadeiro no estado com que leva o visitante ao login, e o `Layout`, que já
trata essa chave, põe o foco no título principal da tela de login, com "Entre para ver esta
página." logo depois dele na leitura (antes, o foco ficava no `body`). Só esse desvio muda: a
chegada depois do cadastro continua com o foco em "Senha" (RF-01 / CA-11), e a chegada por sessão
expirada continua como está (a função de `aoReceber401` não põe `state.focarTitulo`). A tela "Sem
permissão" do `ProtectedRoute` ganha o título principal "Sem permissão", que recebe o foco, e,
logo abaixo dele, "Esta página é de outro tipo de conta." seguido do link "Ir para a página
inicial", que leva a `/` (texto revisto no `/gate` da Fase 6: antes, "Você não tem permissão para
acessar esta página.", que repetia o título e não dizia o que fazer)
([`../classes.md`](../classes.md#o-que-a-fase-6-integração-acrescentou)).

```mermaid
sequenceDiagram
    actor U as Visitante
    participant RV as RotaDeVisitante
    participant P as LoginPage
    participant SP as SessaoProvider
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as AuthController
    participant S as AuthService
    participant T as TentativaLoginService
    participant AM as AuthenticationManager
    participant D as UsuarioDetailsService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant DB as MySQL
    participant TK as TokenService
    U->>RV: abre "/entrar", pelo endereço, por um link ou pelo voltar do navegador
    alt sessão ainda desconhecida, com carregando do SessaoProvider verdadeiro (RF-04 / CA-14)
        RV-->>U: só "Carregando...", sem nenhum campo
    else há usuário na sessão e state.sessaoExpirada não é verdadeiro (RF-04 / CA-13, RS-43)
        RV->>RV: destinoSeguro(state.destino)
        RV-->>U: Navigate para o caminho devolvido, com replace e o estado só com focarTitulo: a tela de destino ou a página inicial, sem o formulário e sem chamar a API
    else sem usuário na sessão, ou com state.sessaoExpirada verdadeiro (RF-04 / CA-14, RF-06 / CA-7)
        RV->>P: desenha a LoginPage
    end
    Note over RV,P: o que segue só acontece no último ramo, com a LoginPage na tela
    Note over P: ao abrir, lê useLocation().state: com state.email (só os cadastros o põem), mostra state.mensagem,<br/>o e-mail cadastrado e a frase do RF-01 / CA-14 com o link "veja o que fazer na Ajuda" para "/ajuda" com o fragmento "email-ou-data-errados" (Fase 6), preenche "E-mail" e põe o foco em "Senha" com focus({ preventScroll: true }) (PR 4)<br/>ou "Sua sessão terminou por inatividade. Entre de novo para continuar." quando state.sessaoExpirada é verdadeiro (posto só pela ida forçada ao login, trecho comum, seção 3)<br/>(com temRascunho do SessaoProvider, "Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou.")
    Note over P: fatia 2: com state.telaProtegida verdadeiro (posto só pelo ProtectedRoute) e sem state.sessaoExpirada, mostra "Entre para ver esta página." (RF-06 / CA-9)<br/>Fase 6: o mesmo estado do ProtectedRoute traz state.focarTitulo, e o foco vai ao título principal da tela de login
    loop a cada caractere digitado, colado ou apagado em "Senha" (PR de senhas)
        U->>P: digita, cola ou apaga
        P->>P: avisoDaSenha(senha)
        P-->>U: o aviso de caractere, ou "A senha pode ter até 72 caracteres." com mais de 72, junto ao campo, com ícone e cor de alerta e aria-live="polite", ou nenhum, e o valor não muda nem é cortado
    end
    U->>P: informa e-mail e senha e envia
    alt e-mail ou senha em branco, ou senha com caractere fora do conjunto ou com mais de 72 caracteres (RS-17, RF-04 / CA-9)
        P-->>U: "Informe o e-mail.", "Informe a senha." ou o aviso de avisoDaSenha como erro do campo, sem chamar a API e sem contar tentativa, e, desde a Fase 6, os avisos de chegada (state.mensagem do cadastro, "Entre para ver esta página." e o de sessão expirada) deixam de aparecer (RF-04 / CA-11, RF-06 / CA-7)
    else campos preenchidos, senha só com caracteres aceitos e até 72 caracteres
    Note over P: botão "Entrar" com carregando, disabled e aria-busy="true" (RNF-09 / CA-2)
    P->>SP: entrar(credenciais)
    SP->>A: post("/api/auth/login", credenciais)
    opt segundo acionamento antes da resposta (RNF-09 / CA-2)
        U->>P: aciona "Entrar" de novo
        P-->>U: botão desabilitado, nenhuma chamada nova
    end
    A->>SEG: POST /api/auth/login
    alt sem o token CSRF (RS-08)
        SEG-->>A: 403
    else com o token CSRF
        SEG->>C: login(request)
        C->>S: login(request)
        alt e-mail com mais de 254 caracteres (RS-04)
            S-->>C: AuthenticationException, sem contador e sem banco
            C-->>A: 401
        else e-mail bloqueado, ou 5 entre falhas e tentativas em andamento (RS-04)
            S->>T: tentar(email, conferencia)
            T-->>S: MuitasTentativasException, sem executar a conferência
            S-->>C: MuitasTentativasException
            C-->>A: 429
            A-->>SP: erro 429
            SP-->>P: rejeita com o erro 429
            P-->>U: "Muitas tentativas. Aguarde 15 minutos e tente de novo." e o link "Esqueci minha senha"
        else senha com caractere fora do conjunto ou com mais de 72 caracteres (RS-02, RS-03, ADR-022)
            S->>T: tentar(email, conferencia)
            T->>S: conferencia.getAsBoolean(), com a tentativa reservada
            S->>S: SenhaValidaValidator.conferivel(senha) devolve falso
            S-->>T: falso, sem chamar o AuthenticationManager
            T-->>S: falso, e a reserva virou falha
            S-->>C: AuthenticationException
            C-->>A: 401
        else e-mail sem conta, senha errada ou conta desativada (RS-03)
            S->>T: tentar(email, conferencia)
            T->>S: conferencia.getAsBoolean(), com a tentativa reservada
            S->>AM: authenticate(UsernamePasswordAuthenticationToken)
            AM->>D: loadUserByUsername(email)
            D->>RU: findByEmail(email)
            RU->>DB: SELECT usuario WHERE email = ?
            AM->>PE: matches(senha, hash)
            PE-->>AM: falso
            AM-->>S: AuthenticationException
            S-->>T: falso
            T-->>S: falso, e a reserva virou falha
            S-->>C: AuthenticationException
            C-->>A: 401
            A->>SP: chama a função registrada com aoReceber401, que não faz nada sem usuário em memória
            A-->>SP: erro 401
            SP-->>P: rejeita com o erro 401
            P-->>U: "E-mail ou senha incorretos. Confira os dados e tente de novo.", com o foco na mensagem (RNF-10 / CA-4), e state.mensagem do cadastro e "Entre para ver esta página." deixam de aparecer, com "E-mail" preenchido e o e-mail conferido mantidos (RF-04 / CA-11, RF-06 / CA-9, fatia 2)
        else erro inesperado na conferência (RS-04)
            S->>T: tentar(email, conferencia)
            T->>S: conferencia.getAsBoolean(), com a tentativa reservada
            S-->>T: exceção que não é AuthenticationException
            T-->>S: a mesma exceção, com a reserva liberada e sem contar falha
            S-->>C: a mesma exceção
            C-->>A: 500
        else sucesso
            S->>T: tentar(email, conferencia)
            T->>S: conferencia.getAsBoolean(), com a tentativa reservada
            S->>AM: authenticate(UsernamePasswordAuthenticationToken)
            AM->>D: loadUserByUsername(email)
            D->>RU: findByEmail(email)
            RU->>DB: SELECT usuario WHERE email = ?
            AM->>PE: matches(senha, hash)
            PE-->>AM: verdadeiro
            AM-->>S: autenticado
            S-->>T: verdadeiro
            T-->>S: verdadeiro, e a reserva foi liberada
            S->>T: registrarSucesso(email)
            S->>RU: findByEmail(email)
            RU->>DB: SELECT usuario WHERE email = ?
            S-->>C: UsuarioResumoResponse
            C->>TK: emitirCookie(usuarioId)
            TK-->>C: cookie tsugira_sessao com o JWT de 30 minutos
            C-->>A: 200 UsuarioResumoResponse e Set-Cookie tsugira_sessao
            A-->>SP: UsuarioResumoResponse, que o entrar não guarda (PR 4)
            SP->>A: get("/api/usuarios/eu"), pelo usuarioService.buscarEu() (PR 4, decisão (a))
            A->>SEG: GET /api/usuarios/eu, com o cookie novo
            Note over SEG,DB: o percurso até o MySQL é o do diagrama 1 do UC-05: UsuarioController.buscarEu, UsuarioService.buscarEu, findById
            alt falha de rede, 5xx, ou 401 porque o cookie não foi gravado (PR 4, sem sessão parcial)
                SEG-->>A: o erro, ou nada
                A-->>SP: erro, e no 401 a função de aoReceber401 não faz nada, porque ainda não há usuário em memória
                SP->>A: post("/api/auth/logout"), pelo authService.sair(), a chamada do UC-04, aqui com a falha ignorada
                Note over SP: não guarda usuário, não navega e o rascunho, se houver, fica
                SP-->>P: rejeita com "Não foi possível conectar. Verifique sua internet e tente de novo."
                P-->>U: a mensagem, como erro do login, com o foco nela (RNF-10 / CA-4), e o menu de visitante
            else 200 UsuarioResponse
                SEG-->>A: 200 UsuarioResponse
                A-->>SP: UsuarioResponse
                SP->>SP: guarda o UsuarioResponse como usuário da sessão e, se o id difere do dono do rascunho, descarta o rascunho
                SP-->>P: entrar concluído
                P->>P: navigate(destinoSeguro(destino), { replace: true, state: { focarTitulo: true }, flushSync: true })
                Note over RV,P: com o usuário já guardado pelo entrar, a RotaDeVisitante pode desviar antes: ela lê o mesmo state.destino e usa a mesma destinoSeguro, e o destino é o mesmo (RF-04 / CA-14, RS-43)
                alt destino é caminho interno e não é tela de acesso (RS-43)
                    P-->>U: menu do perfil e a tela de origem, com o foco no título dela (RNF-10 / CA-4)
                else sem destino, destino que não é caminho interno ou destino que é tela de acesso (RS-43)
                    P-->>U: menu do perfil e a página inicial, com o foco no título dela (RNF-10 / CA-4)
                end
            end
        end
    end
    Note over P: a resposta chegou, de sucesso ou de erro, e carregando volta a falso
    Note over P: fatia 2: em qualquer erro do envio (401, 429, falha de rede ou 5xx), state.mensagem do cadastro e "Entre para ver esta página." deixam de aparecer e não voltam nesta tela, e "E-mail" e o e-mail conferido continuam (RF-04 / CA-11, RF-06 / CA-9)<br/>Fase 6: o mesmo vale para a recusa feita só na tela, no primeiro ramo deste alt, e, nos dois casos, também para o aviso de sessão expirada (RF-06 / CA-7)
    end
```

O `else` da conferência na tela abre antes do envio e fecha no `end` final: tudo o que está entre
os dois só acontece com os campos preenchidos e a senha sem caractere fora do conjunto e com até
72 caracteres. O ramo da API "senha com caractere fora do conjunto ou com mais de 72 caracteres"
continua valendo para quem chama a API sem a tela.

| Resposta | Quando | Critério |
|---|---|---|
| 200 | credenciais corretas de conta ativa; o cookie é gravado e o contador do e-mail é zerado; a resposta não contém a senha nem a data de nascimento. Na tela, desde o PR 4, o `entrar` chama em seguida `GET /api/usuarios/eu` e guarda essa resposta; se ela falhar, nenhuma sessão fica na tela, o cookie é apagado por `POST /api/auth/logout` e a `LoginPage` mostra "Não foi possível conectar. Verifique sua internet e tente de novo." | RF-04 / CA-1, RS-05, RS-07, RS-22; decisão (a) |
| 200 | conta antiga com senha sem maiúscula nem símbolo (`abcdefg1`): no login, tamanho e composição não são conferidos | RF-04 / CA-10, RS-02, RS-03 |
| 200 | conta antiga com hash BCrypt de custo 10: o `matches` do provedor lê o custo do próprio hash, e o hash gravado não muda (sem regravação no login) | RS-01, ADR-031 |
| 401 | e-mail sem conta, senha errada, conta desativada, e-mail vazio ou malformado, senha acima de 72 caracteres, senha com caractere fora do conjunto do RS-02 (mesmo sendo a senha certa, como `Ação2026#` ou `Tsugirá#2026` de conta antiga): mesmo status, mesmo corpo, "E-mail ou senha incorretos. Confira os dados e tente de novo."; os dois últimos casos não chegam ao BCrypt e contam como falha | RF-04 / CA-2 a CA-4, CA-9, CA-10, RS-02, RS-03, RS-16 |
| 401 | e-mail com mais de 254 caracteres: não consulta o banco nem entra no contador | RS-04 |
| 403 | sem o token CSRF | RS-08 |
| 429 | quinta falha em 15 minutos bloqueou o e-mail, ou o e-mail já soma 5 entre falhas e tentativas em andamento; vale mesmo com a senha certa, que nem é conferida | RF-04 / CA-6, RS-04 |
| 500 | erro inesperado na conferência: a reserva é liberada e nenhuma falha é contada | RS-04 |

Na tela, sem mudar a chamada (RNF-09; componentes em
[`../classes.md`](../classes.md#componentes-reutilizáveis)):

| Regra | Na `LoginPage` | Critério |
|---|---|---|
| Senha com mostrar e ocultar | o campo "Senha" é o `Input` com `type="password"`, que traz o botão "Mostrar senha"; acioná-lo não envia o formulário nem chama a API | RNF-09 / CA-1 |
| Envio sem clique duplo | "Entrar" é o `Button` com `carregando` do envio até a resposta: um segundo acionamento não faz outra chamada. Quando a resposta chega, de sucesso ou de erro (401, 429), o botão volta a ficar disponível | RNF-09 / CA-2 |
| Campos obrigatórios | "E-mail" e "Senha" são `FormField` com `obrigatorio`. Com o e-mail em branco, "Informe o e-mail." fica ligada ao campo como descrição acessível e a API não é chamada; com a senha em branco, "Informe a senha.". A tela não confere o formato do e-mail (RS-16) | RNF-09 / CA-3, RS-17 |

O que o planejamento das lacunas acrescenta à tela, sem mudar a chamada:

| Regra | Na `LoginPage` | Critério | Onde |
|---|---|---|---|
| Destino depois do cadastro de organização (cenários da fatia 2) | o cadastro de organização abre o login com `state.destino` igual a `/minha-organizacao`; depois do 200, a regra da linha abaixo leva o responsável a "Minha organização". Sem `state.telaProtegida`, a tela não mostra "Entre para ver esta página." | RF-03 / CA-9, RS-43 | fatia 2 |
| Volta à tela de origem | depois do 200, a página lê `state.destino`, passa por `destinoSeguro(destino)` e navega pelo roteador para o caminho devolvido, com `navigate(destinoSeguro(destino), { replace: true, state: { focarTitulo: true }, flushSync: true })`. Quem entra direto pela tela de login vai para `/`. O valor nunca é atribuído a `window.location` nem usado como `href` | RF-04 / CA-8, RS-43 | PR 4 |
| Foco depois de entrar | `state.focarTitulo` faz o `Layout` da rota raiz pôr o foco no `h1` do `main` da tela de destino ([`../classes.md`](../classes.md#o-que-o-pr-4-base-de-usabilidade-acrescentou)); tela sem `h1` (o marcador "Esta área será liberada em breve.") não recebe foco | RNF-10 / CA-4 | PR 4 |
| Destino no endereço | ignorado: a página não lê `useSearchParams` nem o fragmento para o destino; aberta como `/entrar?destino=/minhas-inscricoes`, sem estado da navegação, leva a `/` depois do login | RS-43 | PR 4 |
| Rascunho mantido | se a pessoa chegou aqui pela sessão vencida com um formulário preenchido, entrar com a **mesma** conta devolve a tela de origem com o que foi preenchido (sem as senhas); outra conta tem o rascunho descartado no próprio `entrar`, mesmo sem perfil para a tela de origem ([trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)) | RF-06 / CA-8, RS-07 | PR 4 |
| `destinoSeguro(destino)` | devolve o próprio destino só se ele for **caminho interno**: é texto, começa com uma única `/` (não `//`) e não tem `\` nem caractere de controle; não usa `new URL` nem confere a origem. Para `https://exemplo.org`, `//exemplo.org`, `/\exemplo.org`, `\\exemplo.org`, `javascript:alert(1)`, `data:text/html,x`, uma `/` seguida de tabulação e de `/exemplo.org`, texto vazio ou valor ausente, devolve `/`, sem mensagem de erro. Consulta e fragmento do caminho interno são mantidos. É o único lugar da regra | RS-43 | PR 4 |
| Quem informa o destino | o `ProtectedRoute`, ao levar o visitante ao login (desde a fatia 2, com `state.telaProtegida` no mesmo estado e, desde a Fase 6, também com `state.focarTitulo`); o `SessaoProvider`, quando a sessão vence ([trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)); e os botões "Inscrever-se" e "Denunciar oportunidade" do detalhe ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)). Todos passam o caminho atual em `state.destino` | RF-04 / CA-8, RF-16 / CA-1, RF-31 / CA-3 | PR 4; o detalhe, na fatia 4 |
| Sessão expirada | com `state.sessaoExpirada` verdadeiro em `useLocation()`, posto só pela função de `aoReceber401` do `SessaoProvider` ao levar ao login, a tela mostra "Sua sessão terminou por inatividade. Entre de novo para continuar." ou, com `temRascunho` verdadeiro (algo preenchido guardado, RF-06 / CA-8), "Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou."; o 401 do próprio login e o de quem nunca entrou não mostram essa mensagem. Depois do portão de qualidade, o `SessaoProvider` não guarda mais `sessaoExpirada`: o login aberto por outro caminho (menu, link ou endereço digitado) não mostra a mensagem, mesmo depois de uma sessão vencida. **Fase 6:** qualquer recusa do login, da tela ou do servidor, tira esse aviso, como os outros avisos de chegada, e ele não volta enquanto a tela está aberta (antes, ficava junto dos erros) | RF-06 / CA-7, RF-04 / CA-11 | PR 4; a saída do aviso, na Fase 6 |
| Erro do login | o 401 mostra "E-mail ou senha incorretos. Confira os dados e tente de novo.", e o foco vai para a mensagem, porque o erro não é de um campo | RF-04 / CA-2, RNF-10 / CA-4 | PR 4 |
| Depois do cadastro | `state.mensagem` ("Conta criada. Entre para continuar." ou a do cadastro de organização) aparece no topo, `state.email` preenche "E-mail", e "Senha" fica vazia e com o foco, posto com `focus({ preventScroll: true })` para a mensagem continuar visível em 360 px | RF-01 / CA-11, RF-03 / CA-9 | PR 4; a organização, na fatia 2 |
| E-mail conferido | com `state.email` (só os cadastros o põem), junto de `state.mensagem`: o e-mail de `state.email` como texto e a frase exata do RF-01 / CA-14 ("Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se estiver errado, veja o que fazer na Ajuda."), com "veja o que fazer na Ajuda" como `Link` para `/ajuda#email-ou-data-errados`, o caso "Cadastrei o e-mail ou a data de nascimento errados", que abre com o foco no título dele ([UC-42](UC-42-consultar-ajuda.md); Fase 6: antes, "Se estiver errado, fale com a equipe pela página Ajuda.", com "Ajuda" como `Link` para `/ajuda`); sem `state.email`, nada disso aparece. O e-mail vem só do estado da navegação, nunca do endereço (RS-33) | RF-01 / CA-14; RF-03 / CA-10 | PR 4 (passou da fatia 6); o cadastro de organização, que também põe `state.email`, ganha o mesmo texto quando existir (RF-03 / CA-10, fatia 2) |
| Mensagens somem no erro do envio | quando o `entrar` rejeita, com qualquer erro do envio (401, 429, falha de rede ou 5xx), a página deixa de mostrar `state.mensagem` ("Conta criada. Entre para continuar." ou "Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.") e "Entre para ver esta página." (linha abaixo) e mostra só o erro do login (no 401, "E-mail ou senha incorretos. Confira os dados e tente de novo."); as duas não voltam enquanto a pessoa está nesta tela. "E-mail" continua preenchido, e o e-mail conferido (linha acima) continua, porque ajuda a notar um e-mail digitado errado no cadastro: ele depende de `state.email`, não da mensagem. **Fase 6:** a recusa feita só na tela (campo em branco ou aviso da senha, sem chamar a API) também as tira, do mesmo jeito: com "Conta criada. Entre para continuar." na tela, enviar com "Senha" vazia mostra o erro junto do campo e tira a mensagem; com "Entre para ver esta página.", enviar com "E-mail" vazio ou com `Tsugirá#2026a` em "Senha" a tira (antes, a recusa só na tela não as tirava) | RF-04 / CA-11, RF-06 / CA-9 | fatia 2 (decisão do usuário em 2026-12-03; os demais erros e a segunda mensagem, detalhados no mesmo dia); a recusa só na tela, na Fase 6 |
| Veio de uma tela protegida | com `state.telaProtegida` verdadeiro, posto só pelo `ProtectedRoute` junto de `state.destino`, a tela mostra a mensagem exata "Entre para ver esta página."; aberta pelo menu "Entrar", por um link, pelo endereço ou pelos botões do detalhe ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)), não mostra; com `state.sessaoExpirada`, mostra só a mensagem de sessão expirada. Some quando o envio do login termina em erro ou é recusado na tela (linha acima). A chave vem só do estado da navegação, nunca do endereço. **Fase 6:** nessa chegada, o estado traz também `state.focarTitulo`, posto pelo `ProtectedRoute`, e o `Layout` põe o foco no título principal (`h1`) da tela de login, com a mensagem logo depois dele na leitura; depois do cadastro, o foco continua em "Senha", e, por sessão expirada, não vai ao `h1` | RF-06 / CA-9, RNF-10 / CA-4 | fatia 2 (decisão do usuário em 2026-12-03); o foco, na Fase 6 |
| Bloqueio por tentativas | junto de "Muitas tentativas. Aguarde 15 minutos e tente de novo." (429), o link "Esqueci minha senha" | RF-04 / CA-6, RF-29 / CA-1 | fatia 6 |
| Depois da redefinição | `state.mensagem` "Senha alterada. Entre com a nova senha." ([UC-37](UC-37-redefinir-senha.md)); com `state.aviso` (senha igual à anterior), também "A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra.". Os dois vêm só do estado da navegação: aberta com o aviso no endereço, a página não o mostra | RF-29 / CA-4, CA-12, RS-47 | fatia 6 |
| Links | "Ainda não tem conta? Criar conta" leva a `/cadastro`; "Cadastrar uma organização", a `/cadastro/organizacao`; "Esqueci minha senha", a `/esqueci-minha-senha`. Nenhum pede login | RF-04 / CA-7, RF-03 / CA-7, RF-29 / CA-1 | PR 4; fatia 2; fatia 6 |
| "Esqueci minha senha" com o e-mail | o link leva o que está digitado em "E-mail" em `state.email` (nunca no endereço); campo vazio não leva nada ([UC-36](UC-36-pedir-redefinicao-de-senha.md)) | RF-29 / CA-9, RS-33 | fatia 6 |
| Atributos dos campos | "E-mail" com `type="email"`, `autocomplete="email"` e `inputmode="email"`; "Senha" com `autocomplete="current-password"` | RNF-10 / CA-9 | PR 4 |
| Aberta com sessão ativa | a `RotaDeVisitante`, que envolve a rota, não desenha a `LoginPage`: navega com `replace` para `destinoSeguro(state.destino)`, com o estado só com `focarTitulo` (sem `destino`, `mensagem` nem `email`). No teste: `/entrar` sem destino vai para `/`; com o destino `/minhas-inscricoes`, para "Minhas inscrições", com o foco no título; com `//exemplo.com`, `https://exemplo.org`, `/cadastro` ou `/nova-senha`, para `/`, sem laço; `/entrar?destino=/minhas-inscricoes`, sem estado, para `/`; com "Conta criada. Entre para continuar." e o destino no estado, a tela de destino abre sem essa mensagem; chegando pelo voltar do navegador, o formulário não aparece e o voltar seguinte mostra a tela anterior à de acesso. Vale para os três perfis. Não chama a API | RF-04 / CA-13, RS-43 | acesso-e-ajuda |
| Sessão ainda desconhecida | enquanto `carregando` do `SessaoProvider` é verdadeiro, a `RotaDeVisitante` mostra só "Carregando...", anunciado por leitor de tela, com a aba "Carregando · Tsugira" e sem nenhum campo; quando a consulta responde sem sessão, a `LoginPage` aparece; com sessão, vale a linha acima | RF-04 / CA-14, RNF-10 / CA-14 | acesso-e-ajuda |
| Sessão que acaba de mudar | com `state.sessaoExpirada` verdadeiro, a `RotaDeVisitante` desenha a `LoginPage` mesmo com usuário ainda em memória, e a mensagem de sessão expirada aparece; depois do 200 do login, a `RotaDeVisitante` e a `LoginPage` chegam ao mesmo `destinoSeguro(state.destino)`: quem entrou pelo "Inscrever-se" do detalhe volta ao detalhe | RF-04 / CA-14, RF-06 / CA-7, RF-04 / CA-8 | acesso-e-ajuda |
| Tela de acesso não é destino | `destinoSeguro(destino)` devolve `/` também quando o caminho do destino, sem a consulta, o fragmento e a barra final, e sem diferenciar maiúsculas, é `/entrar`, `/cadastro`, `/cadastro/organizacao`, `/esqueci-minha-senha` ou `/nova-senha` (`/entrar?x=1`, `/nova-senha#token=abc` e `/cadastro/` viram `/`; `/entrar-depois` e `/cadastro/organizacao/7` são devolvidos iguais). Vale no login e na `RotaDeVisitante`, os dois únicos pontos que navegam para um destino recebido | RF-04 / CA-8, RS-43 | acesso-e-ajuda |

O que o PR de senhas acrescenta à tela, sem mudar a chamada:

| Regra | Na `LoginPage` | Critério | Onde |
|---|---|---|---|
| Aviso imediato | a cada alteração em "Senha", `aviso={avisoDaSenha(senha)}`, de `src/regraDaSenha.js`: com `Tsugirá#2026a`, "A senha não pode ter acentos." na hora, sem apagar o caractere; com 73 caracteres aceitos, digitados ou colados, "A senha pode ter até 72 caracteres." na hora, sem cortar o texto (com 72, nenhum aviso); em região `aria-live="polite"`, com ícone e cor de alerta; as quatro mensagens de caractere e a regra de escolha são as do cadastro. Aviso de senha longa e ícone revistos no teste do PR de senhas | RF-04 / CA-9, RS-02 | PR de senhas |
| Envio com o aviso | a senha em branco continua com "Informe a senha."; com um dos avisos na tela, a mesma mensagem vira erro do campo, a API não é chamada e nenhuma tentativa é contada. A tela não confere tamanho mínimo nem composição: `abcdefg1` é enviada | RF-04 / CA-9, CA-10, RS-17, RS-04 | PR de senhas |
| Sem lista e sem medidor | a `LoginPage` não usa o `RegrasDaSenha`: não mostra a lista de regras nem o medidor, e abrir o login não baixa os pacotes do medidor | RF-04 / CA-9, RF-01 / CA-18 | PR de senhas |
| Copiar e recortar | o `Input` de "Senha" cancela copiar e recortar, oculta ou à mostra; colar continua permitido | RNF-09 / CA-5, RS-46 | PR de senhas |

Quem chama `PasswordEncoder.matches` é o provedor padrão, por trás do `AuthenticationManager`,
nunca o `AuthService`. Para e-mail sem conta, o provedor ainda gasta uma conferência de senha,
para o tempo de resposta não denunciar a diferença (RS-03); para conta desativada, ele recusa
antes de conferir a senha (risco aceito RR-13).

A senha com mais de 72 caracteres ou com caractere fora do conjunto do RS-02 é barrada pelo
`AuthService` **antes** do `AuthenticationManager`, pela `SenhaValidaValidator.conferivel(senha)`,
a mesma regra de caracteres do cadastro, em um só lugar. Para a senha longa isso é obrigatório: o
`matches` do BCrypt não recusa senha longa, ele a corta em 72 bytes e compara, e aceitaria a senha
certa de 72 bytes seguida de qualquer texto
([ADR-022](../../decisoes/ADR-022-senha-acima-de-72-bytes.md)). Só com os caracteres de `!` a `~`,
cada caractere é um byte, e 72 caracteres são os 72 bytes do BCrypt. A recusa não consulta o banco:
sai igual para e-mail com conta e sem conta, e por isso não revela se o e-mail existe. Toda
recusa de credencial sai do `AuthService` como `BadCredentialsException`, subclasse de
`AuthenticationException`: no e-mail acima de 254 caracteres, antes de `tentar`; nos demais casos,
depois que `tentar` devolve falso, inclusive quando o `AuthenticationManager` lançou a
`AuthenticationException`, que a `conferencia` transforma em falso. O
`ApiExceptionHandler.tratarCredenciaisInvalidas` responde sempre o mesmo corpo.

A reserva é sempre desfeita por `TentativaLoginService.tentar`, em um só lugar: vira falha quando
a conferência devolve falso, e é liberada quando devolve verdadeiro ou lança uma exceção
inesperada. Para uma requisição por vez nada muda: os mesmos 401 e 429, com a mesma contagem.

O e-mail é normalizado por `Usuario.normalizarEmail` antes de qualquer passo: variação de
maiúsculas é a mesma conta e conta no mesmo contador; variação com acento não encontra conta
(RS-16). O menu exibido vem do `perfil` da resposta: "Minhas inscrições" (`CIDADAO`), "Minhas
oportunidades" (`ORGANIZACAO`) ou "Administração" (`ADMIN`). As regras da janela e do bloqueio
estão no diagrama 5 de [`../atividades.md`](../atividades.md#5-limite-de-tentativas-de-senha).

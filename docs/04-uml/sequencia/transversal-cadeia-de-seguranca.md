# Trecho comum — a cadeia de segurança em toda requisição

| | |
|---|---|
| Vale para | todos os casos de uso com endpoint |
| Requisitos | RF-04, RF-05 (CA-8), RF-06; RNF-10 (CA-19: a resposta que não vem da API, seção 4); RF-01 (CA-23), RF-03 (CA-19) e RF-29 (CA-15), pelo desvio das telas de acesso da seção 5; RNF-03 (CA-1 e CA-2: o corpo ilegível e a página absurda, seção 6, Fase 7) |
| Segurança | RS-05, RS-06, RS-07, RS-08, RS-09, RS-10, RS-23, RS-24, RS-25, RS-26, RS-33, RS-40, RS-43 |
| Classes | `SecurityConfig`, `CsrfCookieFilter`, `CookieTokenResolver`, `UsuarioJwtConverter`, `TokenService`, `UsuarioRepository`; `PaginaInterceptor` e `ApiExceptionHandler` (seção 6, Fase 7); no frontend, `apiClient`, `SessaoProvider`, `ProtectedRoute`, `LoginPage`, `destinoSeguro`, `AvisoDeSaida` e `Layout` (PR 4) e `RotaDeVisitante` (etapa acesso-e-ajuda) |

Este arquivo não é um caso de uso: é o que o participante `SecurityFilterChain` dos outros
diagramas faz antes de o controller ser chamado. Fica separado para não ser redesenhado em cada
caso de uso com endpoint.

Planejamento das lacunas (2026-12-02). O diagrama 1 ganhou o ramo do **corte de sessões** do
[RS-40](../../03-seguranca.md#rs-40) (fatia 6), e a lista de operações públicas, três pares. A
seção 3 é nova: o que o frontend faz quando qualquer chamada recebe 401 com a pessoa logada
(RF-06 / CA-7, PR 4) e como ela volta à tela de origem depois de entrar (RF-04 / CA-8, RS-43).
A forma de obter cada passo com o Spring Security foi confirmada na Fase 4 e está em
[`../classes.md`](../classes.md#mecanismos-do-spring-confirmados-na-fase-4).

Publicação de teste (2026-12-05). A seção 4 é nova: o que o `apiClient` faz quando a resposta não
vem da API, e sim do proxy da hospedagem (itens 1 e 12 de
[`cenarios/publicacao-de-teste.md`](../../cenarios/publicacao-de-teste.md)). Só frontend, sem
endpoint nem método de backend novo.

Acesso com sessão ativa (2026-12-06). A seção 5 é nova: o que as telas de acesso fazem quando são
abertas por quem já tem sessão (itens 1, 3, 4 e 5 de
[`cenarios/acesso-e-ajuda.md`](../../cenarios/acesso-e-ajuda.md)). Só frontend, sem endpoint, sem
chamada à API e sem método de backend novo.

Fase 7 (2026-12-06). A seção 6 é nova: o que vale para toda operação depois da cadeia de
segurança, no `DispatcherServlet` e no `ApiExceptionHandler` (itens F7-8, F7-9 e F7-11 de
[`cenarios/fase-7.md`](../../cenarios/fase-7.md)). Entra uma classe, o `PaginaInterceptor`; o
`ApiExceptionHandler` ganha uma sobrescrita e muda a assinatura de `tratarErroInesperado`.

## 1. Da requisição ao controller

Toda requisição passa primeiro pela proteção CSRF, depois pelo `CsrfCookieFilter`, que garante o
cookie `XSRF-TOKEN` na resposta (diagrama 2), depois pela leitura da sessão e por último pela
regra de perfil da rota. Quem lê a sessão é um `BearerTokenAuthenticationFilter` que o
`SecurityConfig` registra à mão, com o `CookieTokenResolver` e um `JwtAuthenticationProvider` (o
`JwtDecoder` e o `UsuarioJwtConverter`). O configurer `oauth2ResourceServer()` não é usado: ele
dispensaria da proteção CSRF toda requisição em que o resolvedor acha um token, e aqui o token é
o cookie de sessão. Por isso `POST`, `PUT` e `DELETE` exigem o token CSRF com ou sem sessão
(RS-08, [ADR-026](../../decisoes/ADR-026-filtro-jwt-registrado-a-mao.md)). O token de sessão só é
lido do cookie `tsugira_sessao`, nunca do cabeçalho
`Authorization` (RS-07). A cada requisição autenticada o usuário é lido do banco: se não existe
mais ou está inativo, a resposta é 401, e o perfil usado na autorização é o do banco, não um
valor do token (RS-06). Na mesma leitura, sem consulta a mais, o `UsuarioJwtConverter` compara o
`iat` do token com `Usuario.senhaAlteradaEm`: token emitido **antes** da última troca ou
redefinição de senha recebe 401, com o cookie apagado; `iat` igual ou posterior vale, e conta que
nunca trocou a senha não tem corte (RS-40). Em operação pública o cookie é ignorado, para que uma sessão vencida
nunca trave a navegação pública
([ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md)).

```mermaid
sequenceDiagram
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant CF as CsrfCookieFilter
    participant TR as CookieTokenResolver
    participant JC as UsuarioJwtConverter
    participant RU as UsuarioRepository
    participant DB as MySQL
    participant C as Controller
    A->>SEG: requisição a /api, com os cookies e, em POST, PUT e DELETE, o cabeçalho X-XSRF-TOKEN
    Note over SEG,CF: a proteção CSRF vem antes da leitura da sessão e não dispensa<br/>a requisição que traz o cookie tsugira_sessao (RS-08, ADR-026)
    alt POST, PUT ou DELETE sem X-XSRF-TOKEN ou com valor errado, com ou sem sessão (RS-08)
        SEG-->>A: 403
    else GET, ou escrita com o token CSRF conferido
        SEG->>CF: doFilterInternal(request, response, filterChain)
        CF-->>SEG: Set-Cookie XSRF-TOKEN na resposta, se a requisição chegou sem o cookie
        Note over SEG,JC: leitura da sessão pelo BearerTokenAuthenticationFilter registrado à mão no SecurityConfig,<br/>com o CookieTokenResolver e um JwtAuthenticationProvider (JwtDecoder e UsuarioJwtConverter)
        alt operação pública, pelo par verbo e padrão de caminho (RS-09)
            SEG->>TR: resolve(request)
            TR-->>SEG: nulo, o cookie de sessão é ignorado
            SEG->>C: método do controller, sem usuarioId
        else operação protegida sem cookie de sessão (RS-09)
            SEG->>TR: resolve(request)
            TR-->>SEG: nulo
            SEG-->>A: 401
        else token adulterado, de outra chave, com outro algoritmo, malformado ou vencido (RS-05)
            SEG->>TR: resolve(request)
            TR-->>SEG: valor do cookie tsugira_sessao
            SEG-->>A: 401 e Set-Cookie tsugira_sessao com Max-Age=0
        else usuário do token não existe mais ou está inativo (RS-06)
            SEG->>TR: resolve(request)
            TR-->>SEG: valor do cookie tsugira_sessao
            SEG->>JC: convert(jwt)
            JC->>RU: findById(id)
            RU->>DB: SELECT usuario WHERE id = ?
            DB-->>RU: nenhuma linha, ou ativo falso
            JC-->>SEG: falha de autenticação
            SEG-->>A: 401 e Set-Cookie tsugira_sessao com Max-Age=0
        else token emitido antes da última troca ou redefinição de senha (RS-40)
            SEG->>TR: resolve(request)
            TR-->>SEG: valor do cookie tsugira_sessao
            SEG->>JC: convert(jwt)
            JC->>RU: findById(id)
            RU->>DB: SELECT usuario WHERE id = ?
            DB-->>RU: usuário ativo, com senha_alterada_em posterior ao iat do token
            JC-->>SEG: falha de autenticação
            SEG-->>A: 401 e Set-Cookie tsugira_sessao com Max-Age=0
        else perfil lido do banco não é o que a rota exige (RS-10)
            SEG->>TR: resolve(request)
            TR-->>SEG: valor do cookie tsugira_sessao
            SEG->>JC: convert(jwt)
            JC->>RU: findById(id)
            RU->>DB: SELECT usuario WHERE id = ?
            JC-->>SEG: autenticação com o id e o perfil do banco
            SEG-->>A: 403
        else autorizado
            SEG->>TR: resolve(request)
            TR-->>SEG: valor do cookie tsugira_sessao
            SEG->>JC: convert(jwt)
            JC->>RU: findById(id)
            RU->>DB: SELECT usuario WHERE id = ?
            JC-->>SEG: autenticação com o id e o perfil do banco
            SEG->>C: método do controller, com usuarioId
        end
    end
```

"Operação pública" é sempre um **par (verbo, padrão de caminho)** da lista fechada do RS-09,
declarada uma vez no `SecurityConfig` e usada, a mesma, pelo `permitAll` e pelo
`CookieTokenResolver`. Comparar só pelo caminho é proibido: `GET /api/oportunidades` é pública,
mas `POST /api/oportunidades` exige a sessão de uma `ORGANIZACAO`; o mesmo vale para
`/api/oportunidades/{id}`, `/api/usuarios`, `/api/organizacoes` e `/api/categorias`. O padrão é o
caminho exato: `POST /api/usuarios` é pública, e `POST /api/usuarios/busca` (publicação de teste,
UC-31) é só do `ADMIN`, com regra própria. A tabela de
pares está na [seção Controllers de `classes.md`](../classes.md#controllers); só no perfil `dev`
entram também `GET /v3/api-docs`, o contrato OpenAPI, e os três pares da interface do Swagger;
fora dele, essas rotas respondem 401 ([ADR-023](../../decisoes/ADR-023-openapi-so-o-documento-e-publico.md),
revisto em 2026-12-05; até então o contrato era o nono par, em qualquer ambiente). O planejamento
das lacunas acrescenta três pares, e a lista passa a ter **12**: `POST /api/auth/senha/pedido` e
`POST /api/auth/senha/redefinicao` (fatia 6; o RS-09 já os lista) e
`GET /api/oportunidades/cidades` (fatia 4), acrescentado ao RS-09 com os diagramas das lacunas.
**Busca ampliada (2026-12-05):** esse último par **saiu**, com a operação
([UC-10](UC-10-buscar-oportunidades.md)); a lista fica com **11 pares** no perfil padrão (15 no
`dev`), e o caminho `/api/oportunidades/cidades` continua público só porque casa com
`GET /api/oportunidades/{id}`, onde responde 400.
Como são públicas, as duas operações da redefinição ignoram o cookie de sessão: uma sessão
vencida ou cortada não impede ninguém de pedir nem de usar o link.

| Resposta | Quando | Requisito |
|---|---|---|
| 403 | escrita sem o token CSRF, com ou sem sessão, inclusive em cadastro, login e sair | RS-08 |
| 401 | operação protegida sem sessão; rota desconhecida sem sessão, sob `/api` ou fora dele | RS-09 |
| 401, com o cookie apagado | token inválido ou vencido; usuário excluído ou desativado | RS-05, RS-06, RS-07 |
| 401, com o cookie apagado | token com `iat` anterior a `Usuario.senhaAlteradaEm`: a senha foi trocada ou redefinida depois de o token ser emitido | RS-40, RF-05 / CA-8 |
| 403 | perfil sem permissão para a rota (tabela de RF-06) | RS-10 |

Todas saem em `application/problem+json`, sem detalhe interno (RS-23), com
`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` e `Cache-Control: no-store` (RS-25).
CORS aceita só a origem do frontend lida do ambiente, com credenciais (RS-24).

O `CsrfCookieFilter` roda **antes** da leitura da sessão: é por isso que mesmo a resposta 401
leva o cookie `XSRF-TOKEN`. No 403 de CSRF ele não chega a rodar, e o contrato não depende disso:
a aplicação sempre faz um `GET` antes da primeira escrita (diagrama 2).

A leitura da sessão **não** dispensa a proteção CSRF. Com o configurer `oauth2ResourceServer()`
do Spring Security, toda requisição em que o `CookieTokenResolver` devolve um token, isto é, toda
escrita autenticada, passaria sem o cabeçalho `X-XSRF-TOKEN`. Por isso o `SecurityConfig` registra
o `BearerTokenAuthenticationFilter` à mão, e ele entra na cadeia depois do `CsrfFilter` e do
`CsrfCookieFilter` ([ADR-026](../../decisoes/ADR-026-filtro-jwt-registrado-a-mao.md)). O teste
que protege esse ponto é o do RS-08 em `SecurityConfigTest`: um `PUT` com o cookie de sessão
válido e sem o cabeçalho responde 403 e nada muda.

O corte de sessões (RS-40) compara **instantes**: o `iat` do token está em UTC, e
`senhaAlteradaEm` é um `LocalDateTime` do relógio injetado (`America/Sao_Paulo`), convertido para
instante com o fuso desse relógio. O corte é gravado truncado para o segundo, e a comparação é
"anterior": o token emitido pela própria troca de senha ([UC-07](UC-07-trocar-senha.md)), que tem
`iat` igual ou posterior ao corte, continua valendo. A redefinição pelo link
([UC-37](UC-37-redefinir-senha.md)) grava o mesmo corte e não emite token.

## 2. Obtenção do token CSRF antes da primeira escrita

A proteção CSRF fica ligada, no arranjo de página única do Spring Security 7 (`csrf().spa()`): o
servidor entrega o token no cookie `XSRF-TOKEN`, legível pelo JavaScript, e o `apiClient` o
devolve no cabeçalho `X-XSRF-TOKEN` em todo `POST`, `PUT` e `DELETE` (RS-08). Sozinho, esse
arranjo só grava o cookie quando alguma coisa lê o token, e um `GET` não lê. Por isso existe o
`CsrfCookieFilter` ([ADR-021](../../decisoes/ADR-021-filtro-do-cookie-csrf.md)): logo depois do
`CsrfFilter`, ele lê o token em toda requisição, e o Spring grava o cookie na resposta sempre que
a requisição chegou sem ele.

A aplicação sempre começa recuperando a sessão com `GET /api/usuarios/eu` (UC-05): como o filtro
roda antes da leitura da sessão, essa primeira resposta, seja 200 ou 401, já traz o cookie. Assim
o token existe antes de qualquer formulário poder ser enviado, sem um endpoint só para isso, que
seria uma operação pública fora da lista do RS-09. Não existe rota dispensada da proteção.

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as SessaoProvider
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant CF as CsrfCookieFilter
    U->>P: abre ou recarrega qualquer página
    P->>A: get("/api/usuarios/eu")
    A->>SEG: GET /api/usuarios/eu, ainda sem o cookie XSRF-TOKEN
    SEG->>CF: doFilterInternal(request, response, filterChain)
    CF->>CF: CsrfToken.getToken() gera o token e grava o cookie na resposta
    CF-->>SEG: segue para a leitura da sessão do diagrama 1
    SEG-->>A: 200 ou 401, com Set-Cookie XSRF-TOKEN
    Note over P,A: mais tarde, ao enviar qualquer formulário
    P->>A: post, put ou delete
    A->>A: lê o cookie XSRF-TOKEN
    A->>SEG: a requisição, com o cabeçalho X-XSRF-TOKEN
    alt cabeçalho ausente ou diferente do cookie
        SEG-->>A: 403
    else cabeçalho confere
        SEG->>CF: doFilterInternal(request, response, filterChain)
        CF-->>SEG: o cookie já veio na requisição e não é regravado
        SEG-->>A: segue para a leitura da sessão do diagrama 1
    end
```

O cookie `XSRF-TOKEN` é de sessão do navegador e não tem `HttpOnly`, de propósito: o `apiClient`
precisa lê-lo. Ele só é gravado de novo quando uma requisição chega sem ele. O token **não é
trocado ao entrar nem ao sair**: login e logout são controllers próprios (UC-03, UC-04), fora
dos filtros do Spring Security que fariam essa troca, e o token não é ligado à sessão.

Isso é coerente com o [RS-08](../../03-seguranca.md#rs-08), que exige a proteção sempre ligada, o
par cookie e cabeçalho, nenhuma rota dispensada e 403 sem o cabeçalho, e não pede a troca do
token. A defesa contra pedido forjado não depende só dele: o cookie de sessão é
`SameSite=Strict` (RS-07) e o CORS aceita uma única origem (RS-24).

A premissa da Fase 3, de que o cookie viria na primeira resposta sem ajuda, foi conferida na
Fase 4 e não se confirmou: é o item 5 dos
[mecanismos confirmados](../classes.md#mecanismos-do-spring-confirmados-na-fase-4). O teste que a
protege daqui em diante é o do RS-08 em `SecurityConfigTest`: a primeira resposta a
`GET /api/usuarios/eu`, sem sessão, é 401 e traz `Set-Cookie XSRF-TOKEN`.

## 3. Sessão expirada no frontend

O que acontece na tela quando uma chamada qualquer recebe 401 **com a pessoa logada**: o token
venceu (30 minutos, RS-05), a conta foi desativada ou excluída (RS-06) ou a senha foi trocada em
outro lugar (RS-40). O `apiClient` avisa a função que o `SessaoProvider` registrou com
`aoReceber401`; o provedor leva ao login, com o caminho atual em `state.destino` e
`state.sessaoExpirada` verdadeiro, e só depois que a navegação termina (`await navigate(...)`)
esquece o usuário: se o esquecesse antes, o `ProtectedRoute` da tela atual redirecionaria ao login
com o próprio estado, sem `state.sessaoExpirada`. A `LoginPage` mostra "Sua sessão terminou por inatividade.
Entre de novo para continuar." (ou, com rascunho guardado, a variante do parágrafo seguinte) **só** quando lê
`state.sessaoExpirada` verdadeiro em `useLocation()`. Depois do portão de qualidade do PR 4, o
`SessaoProvider` não guarda mais um `sessaoExpirada` próprio: guardado no provedor, ele ficava
ligado e a mensagem reaparecia quando a pessoa voltava ao login por outro caminho (menu, link ou
endereço digitado). A `LoginPage`, então,
depois de a pessoa entrar ([UC-03](UC-03-entrar.md)), volta à tela de origem, com o destino
conferido por `destinoSeguro` ([RS-43](../../03-seguranca.md#rs-43)). Sem usuário em memória, a
função não faz nada: o 401 do próprio login, o 401 da recuperação da sessão
([UC-05](UC-05-consultar-proprios-dados.md)) e o de quem nunca entrou não mostram a mensagem
(RF-06 / CA-7). O visitante que abre uma tela protegida é levado ao login pelo `ProtectedRoute`,
sem chamar a API, com o mesmo `state.destino` e sem a mensagem de sessão expirada (RF-04 / CA-8).
Desde a fatia 2 (decisão do usuário em 2026-12-03), o `ProtectedRoute` põe também
`state.telaProtegida` verdadeiro, e a `LoginPage` mostra "Entre para ver esta página."
(RF-06 / CA-9); a ida por sessão expirada não leva essa chave e mostra só a mensagem dela. Desde
a Fase 6 (item 7 de [`cenarios/fase-6.md`](../../cenarios/fase-6.md)), o mesmo estado do
`ProtectedRoute` leva `state.focarTitulo` verdadeiro, e o `Layout` põe o foco no título principal
da tela de login; a ida por sessão expirada não leva essa chave. Com perfil sem permissão, o
`ProtectedRoute` mostra o título principal "Sem permissão", que recebe o foco, e, logo abaixo,
"Esta página é de outro tipo de conta." seguido do link "Ir para a página inicial", que leva a `/`
(RF-06 / CA-6; texto revisto no `/gate` da Fase 6: antes, "Você não tem permissão para acessar
esta página.").

**O que estava preenchido não se perde** (RF-06 / CA-8; PR 4, e cada formulário que exige login o
segue na sua fatia). Quando o 401 chega no envio de um formulário de RNF-10 / CA-7 (por exemplo,
"Meus dados"), a página, ao receber o erro, entrega os valores ao `SessaoProvider` com
`guardarRascunho(caminho, valores)` **sem nenhum campo de senha** ("Senha atual", "Nova senha",
"Confirmar nova senha" e afins nunca entram). O provedor guarda o rascunho **só em memória** (uma
referência do React, nunca `localStorage` nem `sessionStorage`, [RS-07](../../03-seguranca.md#rs-07)),
junto com o id do usuário que estava logado; recarregar ou fechar a aba o perde. A ida ao login é
**forçada**: a janela "Sair sem salvar?" de RNF-10 / CA-7 não a bloqueia. Quando `entrar`
conclui com sucesso e o id da conta que entrou é **diferente** do dono do rascunho, o próprio
`entrar` descarta o rascunho e zera `temRascunho`, antes da navegação: a outra conta pode não ter
perfil para a tela de origem, e aí o `ProtectedRoute` mostra "sem permissão" e a página que
chamaria `retomarRascunho` nunca monta ([RS-07](../../03-seguranca.md#rs-07)). Com a **mesma**
conta, a página de origem chama `retomarRascunho(caminho)` ao montar, recebe os valores uma única
vez, preenche o formulário, não envia nada sozinha e mostra "Mantivemos o que você tinha
preenchido. Confira e envie de novo."; nenhum valor da outra conta aparece em tela alguma.
`sair()` e `esquecer()` também descartam o rascunho. Só um
rascunho existe por vez: guardar outro substitui o anterior. Com rascunho guardado, a mensagem do
login é "Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou."; sem rascunho, "Sua
sessão terminou por inatividade. Entre de novo para continuar." (RF-06 / CA-7). A `LoginPage` escolhe pelo `temRascunho` do
`SessaoProvider`, que é estado do React: como o rascunho chega depois da navegação ao login (a
página só recebe o erro depois do `aoReceber401`), a mensagem se atualiza quando ele chega.

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant PG as Página qualquer
    participant PR as ProtectedRoute
    participant SP as SessaoProvider
    participant L as LoginPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    SP->>A: aoReceber401(funcao), uma vez, ao montar (PR 4)
    alt sessão vencida ou cortada, com a pessoa logada (RF-06 / CA-7)
        U->>PG: usa uma tela, com a sessão já vencida
        PG->>A: qualquer chamada protegida
        A->>SEG: a requisição, com o cookie tsugira_sessao
        SEG-->>A: 401 e Set-Cookie tsugira_sessao com Max-Age=0
        A->>SP: chama a função registrada com aoReceber401
        SP->>SP: há usuário em memória, então guarda o id dele para o rascunho
        SP->>L: await navigate("/entrar", { flushSync: true, state: { destino, sessaoExpirada: true } }) (sem flushSync, o roteador desenha a navegação numa transição, depois do setUsuario(null)), com destino igual a pathname, search e hash atuais, que o AvisoDeSaida deixa passar (RF-06 / CA-8)
        SP->>SP: só depois da navegação, setUsuario(null), para o Navigate do ProtectedRoute não levar ao login com outro state
        A-->>PG: erro 401
        Note over L: lê state.sessaoExpirada verdadeiro em useLocation(): só assim mostra a mensagem de sessão expirada
        alt a chamada era o envio de um formulário com campo alterado (RF-06 / CA-8)
            PG->>SP: guardarRascunho(caminho, valores), sem campo de senha
            SP->>SP: temRascunho passa a verdadeiro
            L-->>U: "Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou." e o menu de visitante
        else nenhum formulário alterado
            L-->>U: "Sua sessão terminou por inatividade. Entre de novo para continuar." e o menu de visitante
        end
    else visitante abre uma tela protegida (RF-04 / CA-8, RF-06 / CA-9)
        U->>PR: abre "/minhas-inscricoes" sem sessão
        PR->>L: Navigate para "/entrar" com replace, state.destino igual a "/minhas-inscricoes" (pathname, search e hash), desde a fatia 2, state.telaProtegida verdadeiro e, desde a Fase 6, state.focarTitulo verdadeiro
        L-->>U: tela de login com "Entre para ver esta página." (fatia 2), sem mensagem de sessão expirada (o estado não tem sessaoExpirada) e, desde a Fase 6, com o foco no título principal dela
    else 401 sem usuário em memória
        PG->>A: login com senha errada, ou a recuperação da sessão
        A->>SEG: a requisição
        SEG-->>A: 401
        A->>SP: chama a função registrada com aoReceber401
        Note over SP: sem usuário em memória, não faz nada
        A-->>PG: erro 401
    end
    U->>L: informa e-mail e senha e envia
    L->>SP: entrar(credenciais)
    Note over SP,A: segue o UC-03
    opt há rascunho e o id da conta que entrou é diferente do dono dele (RF-06 / CA-8, RS-07)
        SP->>SP: descarta o rascunho, e temRascunho volta a falso
    end
    SP-->>L: entrar concluído, com o UsuarioResponse de buscarEu guardado (PR 4, e a falha do buscarEu está no UC-03)
    L->>L: navigate(destinoSeguro(destino), { replace: true, state: { focarTitulo: true }, flushSync: true })
    Note over L,PG: o Layout de App.jsx tem ScrollRestoration (PR 4): a tela nova abre no topo, e o foco vai ao h1 por state.focarTitulo
    alt destino é caminho interno (RS-43)
        L->>PG: navega para a tela de origem, pelo roteador
        PG->>SP: retomarRascunho(caminho)
        alt há rascunho deste caminho e quem entrou é a mesma conta (RF-06 / CA-8)
            SP-->>PG: os valores, uma única vez, e o rascunho é apagado
            PG-->>U: o formulário preenchido, campos de senha vazios, nada enviado e "Mantivemos o que você tinha preenchido. Confira e envie de novo."
        else sem rascunho deste caminho (o de outra conta já foi descartado por entrar)
            SP-->>PG: nada
            PG-->>U: a tela de origem, sem nenhum valor anterior
        end
    else sem destino, ou destino que não é caminho interno (RS-43)
        L-->>U: a página inicial
    end
```

| Situação | O que a tela faz | Critério |
|---|---|---|
| 401 em qualquer chamada, com usuário em memória | o `SessaoProvider` esquece o usuário, o menu volta a ser o de visitante, e a `LoginPage` abre com "Sua sessão terminou por inatividade. Entre de novo para continuar."; com rascunho guardado (`temRascunho`), "Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou." | RF-06 / CA-7, CA-8, RF-05 / CA-8 |
| depois de entrar de novo | a pessoa volta à tela em que estava, com caminho, consulta e fragmento | RF-06 / CA-7, RF-04 / CA-8 |
| 401 do próprio login | só "E-mail ou senha incorretos. Confira os dados e tente de novo."; sem a mensagem de sessão expirada | RF-06 / CA-7, RF-04 / CA-2 |
| 401 da recuperação da sessão, ao abrir a aplicação | menu de visitante, sem mensagem e sem ir ao login | RF-06 / CA-7, RF-04 / CA-6 |
| visitante abre tela protegida | login com "Entre para ver esta página." (fatia 2, pelo `state.telaProtegida` do `ProtectedRoute`; antes, sem mensagem) e, desde a Fase 6, com o foco no título principal da tela de login (pelo `state.focarTitulo` do mesmo estado; antes, o foco ficava no `body`); depois de entrar, a tela pedida | RF-04 / CA-8, RF-06 / CA-9 |
| destino que não é caminho interno (`https://exemplo.org`, `//exemplo.org`, `javascript:alert(1)`) | ignorado: a pessoa vai para `/`, sem mensagem de erro, e a página nunca sai da própria origem | RF-04 / CA-8, RS-43 |
| quem saiu por "Sair" ou redefiniu a senha | `sair()` e `esquecer()` não navegam com `state.sessaoExpirada`: a mensagem não aparece; e descartam o rascunho | RF-06 / CA-7, RF-04 / CA-5 |
| volta ao login por outro caminho depois de uma sessão vencida (menu, link ou endereço digitado) | sem `state.sessaoExpirada` na navegação, a `LoginPage` não mostra a mensagem de sessão expirada (achado do portão de qualidade do PR 4) | RF-06 / CA-7 |
| destino no endereço (`/entrar?destino=/minhas-inscricoes`, aberto sem estado) | ignorado: a `LoginPage` não lê consulta nem fragmento para o destino; depois do login, `/` | RS-43 |
| 401 no envio de um formulário alterado ("Meus dados" com o nome mudado e a senha atual digitada) | a ida ao login não abre "Sair sem salvar?"; depois de entrar com a mesma conta, "Meus dados" volta com o nome alterado, as senhas vazias, nada enviado e "Mantivemos o que você tinha preenchido. Confira e envie de novo." | RF-06 / CA-8, RNF-10 / CA-7 |
| entrar com outra conta depois da sessão vencida | o `entrar` descarta o rascunho e `temRascunho` volta a falso; nenhum valor da conta anterior aparece, também quando a outra conta não tem perfil para a tela de origem (o `ProtectedRoute` mostra "sem permissão" e a página não monta) | RF-06 / CA-8, RS-07 |
| recarregar ou fechar a aba antes de entrar de novo | o rascunho se perde: nunca vai para `localStorage` nem `sessionStorage`; campo de senha nunca é guardado | RF-06 / CA-8, RS-07 |

O destino só existe no **estado da navegação** do React Router (`state.destino`): não vai para o
endereço, não é enviado à API e não é gravado em `localStorage` nem em `sessionStorage` (RS-07,
RS-33). A navegação é sempre do roteador, com `navigate`; o valor nunca é atribuído a
`window.location` nem usado como `href` (RS-43). `destinoSeguro` é o único lugar da regra do
caminho interno, e só dois pontos navegam para um destino recebido, os dois por ela: a `LoginPage`
e, desde a etapa acesso-e-ajuda, a `RotaDeVisitante` ([seção 5](#5-telas-de-acesso-com-sessão-ativa);
até então, a `LoginPage` era a única). Não há endpoint
novo neste trecho: por isso o diagrama não tem controller, service, repository nem `MySQL`. Os
contratos de `aoReceber401`, `state.sessaoExpirada`, `state.telaProtegida`, `esquecer`,
`guardarRascunho`, `retomarRascunho`, `temRascunho` e `destinoSeguro` estão em
[`../classes.md`](../classes.md#sessão-expirada-e-volta-à-tela-de-origem); `esquecer()` só tem
quem o chame na fatia 6 (a `NovaSenhaPage`) e nasce com ela. No PR 4 nenhum formulário que exige
login existe: `guardarRascunho`, `retomarRascunho` e `temRascunho` nascem testados no
`SessaoProvider.test.jsx` e na `LoginPage.test.jsx`, e cada formulário protegido os usa na sua
fatia. A janela "Sair sem salvar?" é do componente `AvisoDeSaida`, que usa o bloqueio de navegação
do React Router (`useBlocker`) e deixa passar a navegação feita pelo `SessaoProvider` no 401, que
leva `state.sessaoExpirada` verdadeiro. O `useBlocker` só
funciona com roteador de dados: com o `<BrowserRouter>` atual de `frontend/src/App.jsx` ele lança
"must be used within a data router" (conferido na documentação oficial da biblioteca). Por isso o PR 4 migra o `App` de
`<BrowserRouter>` para `createBrowserRouter` + `RouterProvider`, do mesmo pacote `react-router` (o `RouterProvider` de `react-router/dom`, que liga o `flushSync` do `react-dom`).
O `SessaoProvider` (que chama `navigate` no 401), a `Navbar` e o `Footer` ficam dentro do
`RouterProvider`, no elemento de layout da rota raiz, o componente `Layout` de `App.jsx`: o
`SessaoProvider` envolve a `Navbar`, o `<Outlet />` das rotas filhas e o `Footer`, e o `Layout`
também renderiza o `<ScrollRestoration />` do React Router (achado da revisão de experiência do
PR 4): cada tela nova abre no topo, e voltar e avançar no navegador devolvem a posição de antes;
ele só funciona com roteador de dados, o que o PR 4 já adota. Só os testes que montam componente com `useBlocker`
(os das páginas de formulário) passam a usar `createMemoryRouter` + `RouterProvider`; o `App` cria
o roteador dentro do componente (`useState(() => createBrowserRouter(rotas))`), para ler o
endereço ao montar e não na importação, e o `App.test.jsx` continua como está;
os demais continuam com `MemoryRouter` (conferir na documentação oficial da biblioteca antes do código). `useSearchParams`
funciona nos dois modos. Nenhuma biblioteca nova.

## 4. Resposta que não vem da API

Na publicação ([ADR-037](../../decisoes/ADR-037-publicacao-netlify-e-northflank.md)), entre o
`apiClient` e a API fica o proxy do Netlify, que repassa `/api/*` para o Northflank
([implantação](../../05-arquitetura.md#implantação-publicação-de-teste)). Quando a API está
subindo, parada ou fora de alcance, quem responde é o proxy, com 502, 503 ou 504 e um corpo que
não é `application/problem+json`. E, se a regra do proxy falhar, um caminho de `/api` pode receber
200 com o `index.html` da página única. Nos dois casos o `apiClient` rejeita com um `ErroApi`,
como em todo erro: nenhuma tela recebe `SyntaxError` nem o corpo bruto (RS-23). A resposta que
vem da própria API continua como era, inclusive o 503 da consulta de senha vazada, que chega em
`application/problem+json` com o `detail` dele ([UC-01](UC-01-cadastrar-cidadao.md), diagrama 3).

```mermaid
sequenceDiagram
    participant PG as Página qualquer
    participant A as apiClient
    participant PX as Proxy da hospedagem
    participant API as API
    PG->>A: get, post, put ou delete
    A->>PX: a requisição a /api
    alt a API responde, com qualquer status
        PX->>API: repassa a requisição
        API-->>PX: JSON, corpo vazio ou application/problem+json
        PX-->>A: a mesma resposta
        A-->>PG: resolve ou rejeita como nos demais diagramas
    else 502, 503 ou 504 sem application/problem+json
        PX-->>A: 502, 503 ou 504, com corpo que não é da API
        A-->>PG: rejeita com ErroApi, com o status da resposta e "O serviço não respondeu. Aguarde um minuto e tente de novo."
    else 2xx com corpo que não é JSON
        PX-->>A: 200 com HTML, por exemplo o index.html
        A-->>PG: rejeita com ErroApi, com o status da resposta e "Ocorreu um erro inesperado. Tente de novo mais tarde."
    end
```

| Resposta recebida | O que o `apiClient` faz | Origem |
|---|---|---|
| 502, 503 ou 504 cujo cabeçalho `Content-Type` **não** contém `application/problem+json` (ou sem o cabeçalho) | rejeita com `ErroApi`: `status` igual ao da resposta, mensagem "O serviço não respondeu. Aguarde um minuto e tente de novo." e sem `campos`; o corpo não é lido como mensagem | RNF-10 / CA-19 (item 12 dos cenários); RS-23 |
| 502, 503 ou 504 em `application/problem+json` | como antes: `status`, o `detail` como mensagem e `campos` | RNF-10 / CA-19; RS-23 |
| 2xx com corpo que não é vazio nem JSON | rejeita com `ErroApi`: `status` igual ao da resposta, mensagem "Ocorreu um erro inesperado. Tente de novo mais tarde." (a que o `apiClient` já usa quando o erro não traz `detail`) e sem `campos` | RNF-10 / CA-19 (item 1 dos cenários); RS-23 |
| 2xx com corpo vazio | como antes: resolve com `undefined` | RNF-10 / CA-19; UC-07, UC-36, UC-39 |
| qualquer outro erro sem `detail` | como antes: "Ocorreu um erro inesperado. Tente de novo mais tarde." | RS-23 |

Nenhuma assinatura do `apiClient` muda, e quem chama não precisa distinguir os casos novos: as
telas que já tratam `status` 0 e 5xx como "sem confirmação" (`semConfirmacao`, de
`src/mensagens.js`) continuam tratando o 502, o 503 e o 504 assim, e as que mostram a mensagem do
erro passam a mostrar o texto novo. O 401 não muda: `aoReceber401` continua sendo chamado só com
status 401. O texto novo é uma constante do próprio `apiClient.js`, ao lado da do erro
inesperado. Os testes ficam em `frontend/src/services/apiClient.test.js`.

## 5. Telas de acesso com sessão ativa

Etapa acesso-e-ajuda (2026-12-06; itens 1, 3, 4 e 5 de
[`cenarios/acesso-e-ajuda.md`](../../cenarios/acesso-e-ajuda.md), decisão do usuário; RF-04 / CA-13
e CA-14, RF-01 / CA-23, RF-03 / CA-19, RF-29 / CA-15; [RS-43](../../03-seguranca.md#rs-43)). Quem
já entrou não vê o formulário de login, de cadastro nem o de pedir o link: as rotas `/entrar`,
`/cadastro`, `/cadastro/organizacao` e `/esqueci-minha-senha` ficam dentro de **um único
componente**, a `RotaDeVisitante`, que segue o molde do `ProtectedRoute` com a regra invertida.
Ela lê `usuario` e `carregando` de `useSessao()` e o estado da navegação de `useLocation().state`,
e **não chama a API**. É o segundo ponto do frontend que navega para um destino recebido, e por
isso usa a mesma fonte (só `state.destino`, nunca a consulta nem o fragmento do endereço), a mesma
função (`destinoSeguro`) e o mesmo meio (o roteador) da `LoginPage`. A rota `/nova-senha` **não**
passa por ela: tem regra própria, no [UC-37](UC-37-redefinir-senha.md), porque o desvio perderia o
token do link ([RS-41](../../03-seguranca.md#rs-41)).

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant RV as RotaDeVisitante
    participant SP as SessaoProvider
    participant PA as Tela de acesso
    participant PG as Tela de destino
    U->>RV: chega a "/entrar", "/cadastro", "/cadastro/organizacao" ou "/esqueci-minha-senha", pelo endereço, por um link ou pelo voltar do navegador
    RV->>SP: useSessao()
    SP-->>RV: usuario e carregando
    Note over RV: lê useLocation().state, e nunca a consulta nem o fragmento do endereço (RS-43)
    alt carregando verdadeiro: a sessão ainda não é conhecida (RF-04 / CA-14)
        RV-->>U: só "Carregando...", com a aba "Carregando · Tsugira", sem nenhum campo
        Note over RV: quando a consulta da sessão responde, o componente é desenhado de novo e segue um dos ramos abaixo
    else há usuario e state.sessaoExpirada não é verdadeiro (RF-04 / CA-13, RS-43)
        RV->>RV: destinoSeguro(state.destino)
        RV->>PG: Navigate para o caminho devolvido, com replace e o estado só com focarTitulo verdadeiro, sem destino nem mensagem
        PG-->>U: a tela de destino ou, sem destino seguro, a página inicial, com o foco no título (RNF-10 / CA-4), sem o formulário da tela de acesso
    else há usuario e state.sessaoExpirada é verdadeiro (RF-04 / CA-14, RF-06 / CA-7)
        RV->>PA: desenha a tela, que aqui é a LoginPage da ida forçada ao login (seção 3)
        PA-->>U: "Sua sessão terminou por inatividade. Entre de novo para continuar."
    else sem usuario
        RV->>PA: desenha a tela
        PA-->>U: o formulário da tela de acesso
    end
```

| Situação | O que a tela faz | Critério |
|---|---|---|
| sessão ativa, de qualquer perfil, e chegada pelo endereço, por um link ou pelo voltar do navegador | o formulário não aparece em nenhum momento; `Navigate` com `replace` para `destinoSeguro(state.destino)`: o destino de retorno, com consulta e fragmento, ou `/` quando não há destino. A entrada do histórico é trocada, não acrescentada: com o histórico `/ajuda`, `/cadastro` e `/oportunidades` (a atual), o primeiro "Voltar" mostra a página inicial, sem que o cadastro apareça, e o segundo, `/ajuda` | RF-04 / CA-13, RF-01 / CA-23, RF-03 / CA-19, RF-29 / CA-15 |
| destino que não é caminho interno (`//exemplo.com`, `https://exemplo.org`, `/\exemplo.com`) ou que é tela de acesso (`/entrar`, `/cadastro`, `/nova-senha`) | `destinoSeguro` devolve `/`: a pessoa vai para a página inicial, sem mensagem e sem laço | RF-04 / CA-8, CA-13, RS-43 |
| destino escrito no endereço (`/entrar?destino=/minhas-inscricoes`, `/entrar#destino=/minhas-inscricoes`), sem estado da navegação | ignorado: leva a `/` | RS-43 |
| estado da navegação de chegada | só `focarTitulo` verdadeiro, para o `Layout` pôr o foco no `h1` do destino; nunca `destino`, `mensagem`, `email` nem `aviso`: "Conta criada. Entre para continuar." guardada para o login não aparece no destino. Como o destino não é repassado, um caminho que a lista de telas de acesso não reconheça (maiúsculas, `%65ntrar`) cai de novo numa tela de acesso, que desvia outra vez, agora sem destino, para `/` | RF-04 / CA-13, RNF-10 / CA-4, RS-43 |
| sessão ainda desconhecida (`carregando`) | só "Carregando...", anunciado por leitor de tela, com a aba "Carregando · Tsugira" e sem nenhum campo; quando a consulta responde sem sessão, a tela aparece; com sessão, vale a primeira linha | RF-04 / CA-14, RNF-10 / CA-14 |
| ida forçada ao login por sessão vencida (seção 3), com o usuário ainda em memória | com `state.sessaoExpirada` verdadeiro, não desvia: a `LoginPage` aparece com a mensagem de sessão expirada, e a volta à tela de origem depois de entrar continua | RF-04 / CA-14, RF-06 / CA-7 |
| o login acabou de dar certo, e o `entrar` guardou o usuário antes de a `LoginPage` navegar | a `RotaDeVisitante` e a `LoginPage` leem o mesmo `state.destino` e usam a mesma `destinoSeguro`, com o mesmo estado de chegada: quem navegar primeiro chega ao mesmo lugar ([UC-03](UC-03-entrar.md)) | RF-04 / CA-14, RF-04 / CA-8, RS-43 |

O desvio é **conforto, não controle** ([RS-10](../../03-seguranca.md#rs-10)): decide pelo usuário
que a tela tem em memória, e a API continua aceitando login, cadastro e pedido de link de quem tem
sessão. Com o cookie vencido, ou depois de sair em outra aba, a tela pode desviar quem já não tem
sessão; a primeira ação protegida responde 401 e leva ao login, pela seção 3. Esse limite, e o de
`state.sessaoExpirada` numa entrada antiga do histórico revisitada com sessão ativa, são o risco
aceito RR-36. Não há endpoint neste trecho: por isso o diagrama não tem `apiClient`, controller,
service, repository nem `MySQL`. Os contratos da `RotaDeVisitante` e de `destinoSeguro` estão em
[`../classes.md`](../classes.md#sessão-expirada-e-volta-à-tela-de-origem); o ramo do desvio
aparece no começo dos diagramas de [UC-01](UC-01-cadastrar-cidadao.md),
[UC-02](UC-02-cadastrar-organizacao.md), [UC-03](UC-03-entrar.md) e
[UC-36](UC-36-pedir-redefinicao-de-senha.md).

## 6. Erros de toda operação: corpo ilegível, página absurda e erro inesperado

Fase 7 (2026-12-06; F7-8, F7-9 e F7-11 de [`cenarios/fase-7.md`](../../cenarios/fase-7.md),
decisões do usuário; RNF-03 / CA-1 e CA-2; [RS-23](../../03-seguranca.md#rs-23),
[RS-26](../../03-seguranca.md#rs-26), [RS-33](../../03-seguranca.md#rs-33), FV-4 e FV-5). O que
acontece com a requisição que já passou pelo diagrama 1 (CSRF, sessão e perfil) e é recusada antes
do controller ou escapa dele. Vale para toda operação; os casos de uso não o redesenham.

**Página absurda (RNF-03 / CA-2, RS-26).** O deslocamento da consulta paginada é `page × size`, e o
Spring Data JPA o entrega à consulta como `int`: com `size` no máximo de 50, a maior página cujo
deslocamento cabe em `Integer.MAX_VALUE` (2 147 483 647) é **42 949 672** (× 50 = 2 147 483 600).
Hoje, `page=2147483647` presumivelmente falha ao montar a consulta (a conversão do deslocamento para
`int`, por `Math.toIntExact` ou pela recusa de deslocamento acima de `Integer.MAX_VALUE` do próprio
Spring Data JPA) e cai em `tratarErroInesperado`: 500, também na busca pública sem sessão. O 500 é
presumido, não executado: o primeiro teste (vermelho) o confirma antes da correção. O teto de
`size` já é aplicado num ponto só, a propriedade `spring.data.web.pageable.max-page-size=50`, lida
pelo resolvedor de `Pageable` do Spring Data, mas o resolvedor não tem teto para `page` (ele aceita
até `Integer.MAX_VALUE`). Por isso o teto de `page` também fica num ponto só, sem repetir código
nos seis métodos de listagem dos quatro controllers: a classe nova `PaginaInterceptor`, do pacote
`config`, um `HandlerInterceptor` que se registra sozinho (implementa também `WebMvcConfigurer`, com
`addInterceptors(registry)`, e é um `@Component`). O `preHandle(request, response, handler)` roda no
`DispatcherServlet`, **depois** da cadeia de segurança (401 e 403 continuam vindo antes) e **antes**
da leitura do corpo, da conversão dos parâmetros e do controller: nenhuma consulta é feita. Só age
quando o `handler` é um `HandlerMethod` com um parâmetro do tipo `Pageable` (as seis listagens
paginadas: `GET /api/oportunidades`, `GET /api/organizacoes/minha/oportunidades`,
`GET /api/inscricoes/minhas`, `GET /api/inscricoes?oportunidadeId=`, `GET /api/organizacoes` e
`POST /api/usuarios/busca`; a operação nova paginada entra sozinha) e o parâmetro `page` da consulta
é lido como `int` (`Integer.parseInt`) e é maior que 42 949 672. Aí lança
`CampoInvalidoException("page", "Valor inválido.")`, que o `tratarCampoInvalido` que já existe
transforma em 400 com `campos.page`. `page=1000` continua 200 com a lista vazia (página além do fim
não é erro), e o que não é lido como `int` (`page=-1` é lido, mas não passa do teto; `page=abc` e
`page=99999999999`, grande demais para um inteiro, não são lidos) segue para o resolvedor do Spring
Data, sem mudança: o RS-26 manda não mexer nesse comportamento, e o teste "nunca 500" do RS-23
exige só que nada disso dê 5xx. O
histórico de decisões (`GET /api/organizacoes/{id}/decisoes`), que não é paginado e ignora `page`
(RS-26), não é afetado: o método dele não recebe `Pageable`.

**Corpo ilegível (RNF-03 / CA-1, RS-23, FV-4, FV-5).** Quando o Jackson não converte um valor do
corpo para o tipo do campo (`"2026-02-30"`, `"31/12/2000"` ou `"+1000000000-01-01"` numa data,
`"trinta"` em `vagas`), o Spring lança `HttpMessageNotReadableException` antes do controller. O
`ApiExceptionHandler` passa a sobrescrever `handleHttpMessageNotReadable(ex, headers, status,
request)`, de `ResponseEntityExceptionHandler`: se a causa (`ex.getCause()`) é uma
`tools.jackson.databind.exc.MismatchedInputException` (o que inclui a `InvalidFormatException`), o
caminho é o `getPropertyName()` de cada elemento de `JacksonException.getPath()`, na ordem, sem os
nulos (a posição numa lista não tem nome: o erro num item de `conferencias` sai na chave
`conferencias`), unidos por "."; com o caminho não vazio, a resposta é o mesmo 400 dos erros de
campo ("Dados inválidos", "Um ou mais campos estão inválidos.") com uma chave só em `campos`, o
caminho, e a mensagem fixa "Valor inválido.", sem o valor enviado, o tipo, o nome de classe nem a
mensagem do Jackson. Sem caminho (JSON malformado, corpo vazio, corpo que não é objeto), com causa
de outro tipo ou com o caminho vazio, chama a implementação herdada, que segue para o
`handleExceptionInternal` de sempre: 400 "A requisição está inválida.", sem `campos`. Nada é gravado,
porque o controller não chega a ser chamado. A API do Jackson 3.1.8 consta como conferida no jar e
no Context7 em 2026-12-06 no [RS-23](../../03-seguranca.md#rs-23); este contrato não a conferiu de
novo.

**Erro inesperado (RS-23, RS-33).** `tratarErroInesperado` passa a receber a requisição:
`tratarErroInesperado(Exception ex, HttpServletRequest request)`. A linha de log continua uma só,
agora com o método HTTP (`request.getMethod()`), o **padrão** da rota do mapeamento, lido do
atributo `HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE` da requisição
(`/api/oportunidades/{id}`, nunca `/api/oportunidades/42`), e o nome da classe da exceção. Sem o
atributo (a exceção veio antes de a rota ser escolhida, FV-7), a linha leva o texto fixo `sem rota`
e a classe, **sem o método**: o método só é escrito junto do padrão, quando é um dos aceitos pelo
mapeamento. Nunca o caminho recebido (`getRequestURI()`), a consulta (`getQueryString()`),
parâmetro, cabeçalho, corpo, a mensagem, a causa nem o rastro da exceção. A resposta não muda: 500
"Ocorreu um erro inesperado. Tente de novo mais tarde." O atributo consta como conferido no
`spring-webmvc` 7.1.0 em 2026-12-07 no [RS-33](../../03-seguranca.md#rs-33).

```mermaid
sequenceDiagram
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant DS as DispatcherServlet
    participant PI as PaginaInterceptor
    participant C as Controller
    participant H as ApiExceptionHandler
    A->>SEG: requisição a /api
    Note over SEG: CSRF, sessão e perfil conferidos (diagrama 1): o 401 e o 403 vêm antes de tudo abaixo
    SEG->>DS: requisição aceita pela cadeia
    DS->>PI: preHandle(request, response, handler)
    alt handler com parâmetro Pageable e page lido como int acima de 42949672 (RNF-03 / CA-2, RS-26)
        PI-->>DS: CampoInvalidoException("page", "Valor inválido.")
        DS->>H: tratarCampoInvalido(ex)
        H-->>A: 400 "Dados inválidos" com campos.page igual a "Valor inválido.", sem chegar ao controller nem ao banco
    else demais casos, inclusive page=1000, page=-1, page=abc e page=99999999999
        PI-->>DS: true
        Note over DS: o Jackson lê o corpo e o Spring converte os parâmetros, antes do método do controller
        alt valor do corpo que o Jackson não lê no tipo do campo, com caminho (RNF-03 / CA-1, RS-23, FV-4)
            DS->>H: handleHttpMessageNotReadable(ex, headers, status, request), com a causa MismatchedInputException
            H->>H: caminho com os getPropertyName() de getPath(), sem os nulos, unidos por ponto
            H-->>A: 400 "Dados inválidos", "Um ou mais campos estão inválidos." e campos com a chave do caminho e "Valor inválido.", sem o valor nem o tipo
        else JSON malformado, corpo vazio, causa de outro tipo ou caminho vazio (FV-5)
            DS->>H: handleHttpMessageNotReadable(ex, headers, status, request)
            H->>H: chama a implementação herdada, que segue para handleExceptionInternal
            H-->>A: 400 "A requisição está inválida.", sem campos
        else corpo e parâmetros lidos
            DS->>C: o método do controller
            opt exceção que nenhum outro tratador reconhece (RS-23, RS-33)
                C-->>DS: Exception
                DS->>H: tratarErroInesperado(ex, request)
                H->>H: uma linha de log com request.getMethod(), o padrão de HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE e o nome da classe da exceção, ou, sem o padrão, "sem rota" e a classe (FV-7)
                H-->>A: 500 "Ocorreu um erro inesperado. Tente de novo mais tarde."
            end
        end
    end
```

| Requisição | Resposta | Requisito |
|---|---|---|
| `GET /api/oportunidades?page=2147483647`, sem sessão; as outras cinco listagens com a sessão do perfil que tem acesso; também `page=42949673`, com `size=20` e com `size=50` | 400 com `campos.page` igual a "Valor inválido.", sem o valor enviado no corpo, nunca 500; o controller e o banco não são chamados | RNF-03 / CA-2, RS-26 |
| a mesma listagem com `page=42949672` ou `page=1000` | 200, com a lista vazia quando a página passa do fim | RNF-03 / CA-2, RS-26 |
| `page=-1`, `page=abc` ou `page=99999999999` | como hoje, pelo resolvedor do Spring Data; nunca 5xx | RS-26, RS-23 (nunca 500) |
| `POST /api/usuarios` com `"dataNascimento": "2026-02-30"`, `"31/12/2000"` ou `"+1000000000-01-01"` | 400, `campos.dataNascimento` igual a "Valor inválido.", nada criado | RNF-03 / CA-1, RS-23 |
| `POST /api/organizacoes` com a mesma data em `responsavel.dataNascimento` | 400, `campos` com a chave `responsavel.dataNascimento` | RNF-03 / CA-1, RS-23 |
| `POST /api/oportunidades` com `"inicio": "2026-02-30T10:00"`, ou com `"vagas": "trinta"` | 400, `campos.inicio` ou `campos.vagas` | RNF-03 / CA-1, RS-23 |
| `POST /api/organizacoes/{id}/aprovacao` com um item de `conferencias` que não é um dos valores aceitos | 400, chave `conferencias` (a posição na lista fica de fora) | RS-23, FV-4 |
| JSON malformado (chave sem fechar), corpo vazio ou que não é objeto | 400 "A requisição está inválida.", sem `campos` | RS-23, FV-5 |
| exceção sem tratador próprio (no teste, um service simulado que lança `IllegalStateException` com um e-mail na mensagem, numa rota com `{id}` e consulta) | 500 com o texto fixo; o log tem uma linha com o método, o padrão da rota (`/api/oportunidades/{id}`) e a classe, sem o id, a consulta, o e-mail, a mensagem nem o rastro | RS-23, RS-33 |
| o tratador chamado com uma requisição sem o padrão da rota, com caminho e consulta preenchidos | a linha leva `sem rota` e a classe, sem o método, o caminho nem a consulta | RS-33, FV-7 |

Nenhum endpoint, operação pública nem chamada do frontend muda: a tela já mostra o erro de
`campos` junto do campo pela chave, e o `campos.page` não tem campo na tela (a página vem do
endereço, e a tela pede `pagina - 1`). Os contratos estão em
[`../classes.md`](../classes.md#segurança-inicialização-e-erros) e no
[resumo da Fase 7](../classes.md#o-que-a-fase-7-verificação-acrescentou).

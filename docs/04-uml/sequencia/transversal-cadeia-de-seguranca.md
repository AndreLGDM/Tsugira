# Trecho comum — a cadeia de segurança em toda requisição

| | |
|---|---|
| Vale para | todos os casos de uso com endpoint |
| Requisitos | RF-04, RF-06 |
| Segurança | RS-05, RS-06, RS-07, RS-08, RS-09, RS-10, RS-23, RS-24, RS-25 |
| Classes | `SecurityConfig`, `CsrfCookieFilter`, `CookieTokenResolver`, `UsuarioJwtConverter`, `TokenService`, `UsuarioRepository` |

Este arquivo não é um caso de uso: é o que o participante `SecurityFilterChain` dos outros
diagramas faz antes de o controller ser chamado. Fica separado para não ser redesenhado 32 vezes.
A forma de obter cada passo com o Spring Security foi confirmada na Fase 4 e está em
[`../classes.md`](../classes.md#mecanismos-do-spring-confirmados-na-fase-4).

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
valor do token (RS-06). Em operação pública o cookie é ignorado, para que uma sessão vencida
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
`/api/oportunidades/{id}`, `/api/usuarios`, `/api/organizacoes` e `/api/categorias`. A tabela de
pares está na [seção Controllers de `classes.md`](../classes.md#controllers); o nono par é
`GET /v3/api-docs`, o contrato OpenAPI; só no perfil `dev` entram os três pares da interface do
Swagger ([ADR-023](../../decisoes/ADR-023-openapi-so-o-documento-e-publico.md)).

| Resposta | Quando | Requisito |
|---|---|---|
| 403 | escrita sem o token CSRF, com ou sem sessão, inclusive em cadastro, login e sair | RS-08 |
| 401 | operação protegida sem sessão; rota desconhecida sem sessão, sob `/api` ou fora dele | RS-09 |
| 401, com o cookie apagado | token inválido ou vencido; usuário excluído ou desativado | RS-05, RS-06, RS-07 |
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

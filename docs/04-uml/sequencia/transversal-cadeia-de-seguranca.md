# Trecho comum — a cadeia de segurança em toda requisição

| | |
|---|---|
| Vale para | todos os casos de uso com endpoint |
| Requisitos | RF-04, RF-06 |
| Segurança | RS-05, RS-06, RS-07, RS-08, RS-09, RS-10, RS-23, RS-24, RS-25 |
| Classes | `SecurityConfig`, `CookieTokenResolver`, `UsuarioJwtConverter`, `TokenService`, `UsuarioRepository` |

Este arquivo não é um caso de uso: é o que o participante `SecurityFilterChain` dos outros
diagramas faz antes de o controller ser chamado. Fica separado para não ser redesenhado 32 vezes.
A forma de obter cada passo com o Spring Security está marcada "a confirmar no Context7 na
Fase 4" em [`../classes.md`](../classes.md#mecanismos-do-spring-a-confirmar-no-context7-na-fase-4).

## 1. Da requisição ao controller

Toda requisição passa primeiro pela proteção CSRF, depois pela leitura da sessão e por último
pela regra de perfil da rota. O token só é lido do cookie `ponte_sessao`, nunca do cabeçalho
`Authorization` (RS-07). A cada requisição autenticada o usuário é lido do banco: se não existe
mais ou está inativo, a resposta é 401, e o perfil usado na autorização é o do banco, não um
valor do token (RS-06). Em operação pública o cookie é ignorado, para que uma sessão vencida
nunca trave a navegação pública
([ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md)).

```mermaid
sequenceDiagram
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant TR as CookieTokenResolver
    participant JC as UsuarioJwtConverter
    participant RU as UsuarioRepository
    participant DB as MySQL
    participant C as Controller
    A->>SEG: requisição a /api, com os cookies e, em POST, PUT e DELETE, o cabeçalho X-XSRF-TOKEN
    alt POST, PUT ou DELETE sem X-XSRF-TOKEN ou com valor errado (RS-08)
        SEG-->>A: 403
    else operação pública, pelo par verbo e padrão de caminho (RS-09)
        SEG->>TR: resolve(request)
        TR-->>SEG: nulo, o cookie de sessão é ignorado
        SEG->>C: método do controller, sem usuarioId
    else operação protegida sem cookie de sessão (RS-09)
        SEG->>TR: resolve(request)
        TR-->>SEG: nulo
        SEG-->>A: 401
    else token adulterado, de outra chave, com outro algoritmo, malformado ou vencido (RS-05)
        SEG->>TR: resolve(request)
        TR-->>SEG: valor do cookie ponte_sessao
        SEG-->>A: 401 e Set-Cookie ponte_sessao com Max-Age=0
    else usuário do token não existe mais ou está inativo (RS-06)
        SEG->>TR: resolve(request)
        TR-->>SEG: valor do cookie ponte_sessao
        SEG->>JC: convert(jwt)
        JC->>RU: findById(id)
        RU->>DB: SELECT usuario WHERE id = ?
        DB-->>RU: nenhuma linha, ou ativo falso
        JC-->>SEG: falha de autenticação
        SEG-->>A: 401 e Set-Cookie ponte_sessao com Max-Age=0
    else perfil lido do banco não é o que a rota exige (RS-10)
        SEG->>TR: resolve(request)
        TR-->>SEG: valor do cookie ponte_sessao
        SEG->>JC: convert(jwt)
        JC->>RU: findById(id)
        RU->>DB: SELECT usuario WHERE id = ?
        JC-->>SEG: autenticação com o id e o perfil do banco
        SEG-->>A: 403
    else autorizado
        SEG->>TR: resolve(request)
        TR-->>SEG: valor do cookie ponte_sessao
        SEG->>JC: convert(jwt)
        JC->>RU: findById(id)
        RU->>DB: SELECT usuario WHERE id = ?
        JC-->>SEG: autenticação com o id e o perfil do banco
        SEG->>C: método do controller, com usuarioId
    end
```

"Operação pública" é sempre um **par (verbo, padrão de caminho)** da lista fechada do RS-09,
declarada uma vez no `SecurityConfig` e usada, a mesma, pelo `permitAll` e pelo
`CookieTokenResolver`. Comparar só pelo caminho é proibido: `GET /api/oportunidades` é pública,
mas `POST /api/oportunidades` exige a sessão de uma `ORGANIZACAO`; o mesmo vale para
`/api/oportunidades/{id}`, `/api/usuarios`, `/api/organizacoes` e `/api/categorias`. A tabela de
pares está na [seção Controllers de `classes.md`](../classes.md#controllers).

| Resposta | Quando | Requisito |
|---|---|---|
| 403 | escrita sem o token CSRF, inclusive em cadastro, login e sair | RS-08 |
| 401 | operação protegida sem sessão; rota desconhecida sob `/api` sem sessão | RS-09 |
| 401, com o cookie apagado | token inválido ou vencido; usuário excluído ou desativado | RS-05, RS-06, RS-07 |
| 403 | perfil sem permissão para a rota (tabela de RF-06) | RS-10 |

Todas saem em `application/problem+json`, sem detalhe interno (RS-23), com
`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` e `Cache-Control: no-store` (RS-25).
CORS aceita só a origem do frontend lida do ambiente, com credenciais (RS-24).

## 2. Obtenção do token CSRF antes da primeira escrita

A proteção CSRF fica ligada, no arranjo de página única: o servidor entrega o token no cookie
`XSRF-TOKEN`, legível pelo JavaScript, e o `apiClient` o devolve no cabeçalho `X-XSRF-TOKEN` em
todo `POST`, `PUT` e `DELETE` (RS-08). A aplicação sempre começa recuperando a sessão com
`GET /api/usuarios/eu` (UC-05): essa primeira resposta, seja 200 ou 401, já traz o cookie. Assim
o token existe antes de qualquer formulário poder ser enviado, sem um endpoint só para isso, que
seria uma operação pública fora da lista do RS-09. Não existe rota dispensada da proteção.

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as SessaoProvider
    participant A as apiClient
    participant SEG as SecurityFilterChain
    U->>P: abre ou recarrega qualquer página
    P->>A: get("/api/usuarios/eu")
    A->>SEG: GET /api/usuarios/eu
    SEG-->>A: 200 ou 401, com Set-Cookie XSRF-TOKEN
    Note over P,A: mais tarde, ao enviar qualquer formulário
    P->>A: post, put ou delete
    A->>A: lê o cookie XSRF-TOKEN
    A->>SEG: a requisição, com o cabeçalho X-XSRF-TOKEN
    alt cabeçalho ausente ou diferente do cookie
        SEG-->>A: 403
    else cabeçalho confere
        SEG-->>A: segue para a leitura da sessão do diagrama 1
    end
```

A validação desse comportamento (o cookie `XSRF-TOKEN` presente já na primeira resposta, mesmo em
401) é o item 5 da lista de mecanismos a confirmar na Fase 4.

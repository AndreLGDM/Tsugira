# UC-05 — Consultar os próprios dados (e recuperar a sessão)

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-05 (CA-1, CA-6), RF-04 (CA-1, CA-5) |
| Segurança | RS-06, RS-07, RS-09, RS-11, RS-22 |
| Endpoint | `GET /api/usuarios/eu` |
| Perfil | qualquer perfil autenticado |
| Página | `SessaoProvider` (recuperação da sessão e, desde o PR 4, o `entrar`, [UC-03](UC-03-entrar.md)) e `MeusDadosPage` |

A mesma chamada serve a dois momentos. A rota não recebe id: o usuário é sempre o da sessão
(RS-11, caso e). A resposta é o `UsuarioResponse`: nome, e-mail, data de nascimento e perfil,
sem senha (RS-22). **A data de nascimento só volta em "Meus dados"**, para a própria pessoa:
aqui e na edição dos dados (UC-06), que devolve o mesmo DTO. Cadastro (UC-01, UC-02) e login
(UC-03) respondem sem ela. Desde o PR 4 (decisão (a) do usuário), a mesma chamada serve a um
terceiro momento: o `entrar` do `SessaoProvider` a faz logo depois do 200 do login e guarda o
`UsuarioResponse` dela, para o usuário em memória ter o mesmo formato depois do login e depois de
recarregar a página ([UC-03](UC-03-entrar.md), com o caso de falha).

## 1. Recuperar a sessão ao abrir ou recarregar a página

O frontend nunca lê o token e não guarda nada no navegador (RS-07): para saber quem está logado,
o `SessaoProvider` pergunta ao servidor toda vez que a aplicação é carregada. Aqui o 401 **não**
leva ao login: significa só que a pessoa é visitante. É também esta primeira resposta, 200 ou
401, que entrega o cookie `XSRF-TOKEN`, gravado pelo `CsrfCookieFilter` antes da leitura da
sessão (ver o [trecho comum](transversal-cadeia-de-seguranca.md)).

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as SessaoProvider
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: abre ou recarrega qualquer página
    P->>A: get("/api/usuarios/eu")
    A->>SEG: GET /api/usuarios/eu
    alt sem sessão, token inválido ou vencido, usuário inativo ou excluído (RS-06, RS-09)
        SEG-->>A: 401, com o cookie de sessão apagado se havia um
        A->>P: chama a função registrada com aoReceber401 (PR 4)
        Note over P: sem usuário em memória, não faz nada: sem "Sua sessão terminou por inatividade." e sem ir ao login (RF-06 / CA-7)
        A-->>P: erro 401
        P-->>U: navegação como visitante, sem o menu do perfil
    else sessão válida
        SEG->>C: buscarEu(usuarioId)
        C->>S: buscarEu(usuarioId)
        S->>RU: findById(usuarioId)
        RU->>DB: SELECT usuario WHERE id = ?
        S-->>C: UsuarioResponse
        C-->>A: 200 UsuarioResponse
        A-->>P: usuário
        P-->>U: menu do perfil
    end
```

## 2. Abrir "Meus dados"

A página mostra os dados com `email` e `dataNascimento` somente leitura (RF-05 / CA-5).

```mermaid
sequenceDiagram
    actor U as Pessoa autenticada
    participant P as MeusDadosPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: abre Meus dados
    P->>A: get("/api/usuarios/eu")
    A->>SEG: GET /api/usuarios/eu
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
        A-->>P: erro 401
        P-->>U: tela de login
    else sessão válida
        SEG->>C: buscarEu(usuarioId)
        C->>S: buscarEu(usuarioId)
        S->>RU: findById(usuarioId)
        RU->>DB: SELECT usuario WHERE id = ?
        S-->>C: UsuarioResponse
        C-->>A: 200 UsuarioResponse
        A-->>P: usuário
        P-->>U: nome, e-mail, data de nascimento e perfil
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | sessão válida: `id`, `nome`, `email`, `dataNascimento` e `perfil`; fora de `/api/usuarios/eu`, nenhuma rota devolve `dataNascimento` | RF-05 / CA-1, RS-22 |
| 401 | visitante, token inválido ou vencido, usuário desativado ou excluído | RF-05 / CA-6, RS-06, RS-09 |

Para a conta `ADMIN`, `dataNascimento` vem nula
([ADR-017](../../decisoes/ADR-017-admin-sem-data-de-nascimento.md)).

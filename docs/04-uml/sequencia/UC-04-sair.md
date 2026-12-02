# UC-04 — Sair

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-04 (CA-5) |
| Segurança | RS-07, RS-08, RS-09 |
| Endpoint | `POST /api/auth/logout` |
| Perfil | público |
| Página | `Navbar`, pelo `sair` do `SessaoProvider` |

"Sair" pede ao servidor que apague o cookie de sessão, porque o JavaScript não alcança um cookie
`HttpOnly` (RS-07). A operação é pública (RS-09) e não consulta o banco: funciona mesmo com a
sessão já vencida. O token não é revogado no servidor; ele só deixa de existir no navegador
(risco RR-5, limitado aos 30 minutos do token). Depois da resposta, o `SessaoProvider` esquece o
usuário, e a tela volta à página inicial sem o menu do perfil.

```mermaid
sequenceDiagram
    actor U as Pessoa autenticada
    participant N as Navbar
    participant P as SessaoProvider
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as AuthController
    participant TK as TokenService
    U->>N: escolhe Sair
    N->>P: sair()
    P->>A: post("/api/auth/logout")
    A->>SEG: POST /api/auth/logout
    alt sem o token CSRF (RS-08)
        SEG-->>A: 403
    else com o token CSRF
        SEG->>C: logout()
        C->>TK: cookieDeEncerramento()
        TK-->>C: cookie tsugira_sessao vazio, com Max-Age=0
        C-->>A: 204 e Set-Cookie tsugira_sessao com Max-Age=0
        A-->>P: sessão encerrada
        P-->>U: página inicial, sem o menu do perfil
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 204 | sempre que o token CSRF confere, com ou sem sessão; o cookie é apagado | RF-04 / CA-5, RS-07 |
| 403 | sem o token CSRF | RS-08 |

Depois de sair, abrir "Minhas inscrições" leva à tela de login: a rota é protegida pelo
`ProtectedRoute`, e a chamada à API, se feita, responde 401 (RF-04 / CA-5, RF-06 / CA-1).

# UC-04 — Sair

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-04 (CA-5); RNF-10 (CA-4, CA-15), só na tela |
| Segurança | RS-07, RS-08, RS-09 |
| Endpoint | `POST /api/auth/logout` |
| Perfil | público |
| Página | `Navbar`, pelo `sair` do `SessaoProvider`; a mensagem, na `HomePage` |

"Sair" pede ao servidor que apague o cookie de sessão, porque o JavaScript não alcança um cookie
`HttpOnly` (RS-07). A operação é pública (RS-09) e não consulta o banco: funciona mesmo com a
sessão já vencida. O token não é revogado no servidor; ele só deixa de existir no navegador
(risco RR-5, limitado aos 30 minutos do token). Depois da resposta, o `SessaoProvider` esquece o
usuário, e a tela volta à página inicial sem o menu do perfil, com a mensagem "Você saiu da sua
conta." (RF-04 / CA-5; a mensagem é do PR 4). "Sair" não é ação destrutiva e não pede confirmação
(regra 6 do RNF-09).

PR 4: o `Navbar` navega para `/` com `state.mensagem` **antes** de chamar `sair()`, como já faz
hoje sem a mensagem, para a rota protegida em que a pessoa estava não levar ao login quando o
usuário é esquecido. A `HomePage` lê `state.mensagem` de `useLocation()` e a mostra na tela.
`sair()` descarta o rascunho e não navega para o login.

Fatia 2 (decisão do usuário em 2026-12-03; RF-04 / CA-5 e RNF-10 / CA-4 revistos, RNF-10 / CA-15):
a mensagem aparece num `Toast`, o aviso passageiro
([contrato](../classes.md#componentes-reutilizáveis)), e não mais num `Alert` com o foco. Ele é
anunciado por leitor de tela (`aria-live="polite"`), não tira o foco do lugar e fecha sozinho em 5
segundos ou pelo botão "Fechar aviso". A chamada e as respostas não mudam.

```mermaid
sequenceDiagram
    actor U as Pessoa autenticada
    participant N as Navbar
    participant H as HomePage
    participant P as SessaoProvider
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as AuthController
    participant TK as TokenService
    U->>N: escolhe Sair
    N->>H: navigate("/", { state: { mensagem: "Você saiu da sua conta." } })
    H-->>U: Toast "Você saiu da sua conta.", anunciado por leitor de tela, sem tirar o foco do lugar (RNF-10 / CA-15)
    N->>P: sair()
    P->>A: post("/api/auth/logout")
    A->>SEG: POST /api/auth/logout
    alt sem o token CSRF (RS-08)
        SEG-->>A: 403
        A-->>P: erro 403
    else com o token CSRF
        SEG->>C: logout()
        C->>TK: cookieDeEncerramento()
        TK-->>C: cookie tsugira_sessao vazio, com Max-Age=0
        C-->>A: 204 e Set-Cookie tsugira_sessao com Max-Age=0
        A-->>P: sessão encerrada
    end
    P->>P: esquece o usuário e descarta o rascunho, mesmo com erro (como hoje), sem ir ao login
    P-->>U: menu de visitante na página inicial
```

| Resposta | Quando | Critério |
|---|---|---|
| 204 | sempre que o token CSRF confere, com ou sem sessão; o cookie é apagado | RF-04 / CA-5, RS-07 |
| 403 | sem o token CSRF | RS-08 |

Depois de sair, abrir "Minhas inscrições" leva à tela de login: a rota é protegida pelo
`ProtectedRoute`, e a chamada à API, se feita, responde 401 (RF-04 / CA-5, RF-06 / CA-1).

A mensagem "Você saiu da sua conta." viaja no estado da navegação: o `Navbar` navega para `/` com
`state.mensagem`, e a `HomePage` a mostra num `Toast`, anunciado por leitor de tela e sem o foco
(RNF-10 / CA-15; a exceção do aviso passageiro em RNF-10 / CA-4). Fechado o aviso, sozinho aos 5
segundos ou por "Fechar aviso", a `HomePage` não o mostra de novo naquela navegação; sair outra
vez o mostra de novo. Quem saiu por vontade própria não vê "Sua sessão expirou. Entre de
novo.": a mensagem vem só de `state.sessaoExpirada`, que apenas a ida forçada ao login põe, e
`sair()` não navega para o login (RF-06 / CA-7).

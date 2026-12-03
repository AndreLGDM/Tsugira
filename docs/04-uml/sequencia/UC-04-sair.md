# UC-04 — Sair

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-04 (CA-5); RNF-10 (CA-4, CA-7, CA-15), só na tela |
| Segurança | RS-07, RS-08, RS-09 |
| Endpoint | `POST /api/auth/logout` |
| Perfil | público |
| Página | `Navbar`, pelo `sair` do `SessaoProvider`; a mensagem, na `HomePage`; a janela "Sair sem salvar?", no `AvisoDeSaida` do formulário aberto |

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
anunciado por leitor de tela (`aria-live="polite"`), não recebe o foco e fecha sozinho em 5
segundos ou pelo botão "Fechar aviso". Como a tela muda, a navegação leva `state.focarTitulo`, e o
`Layout` põe o foco no título da página inicial (RNF-10 / CA-4). A chamada e as respostas não
mudam.

Fatia 2, portão de qualidade (RF-04 / CA-5, RNF-10 / CA-7): "Sair" é uma navegação do menu e, com
um formulário alterado na tela, passa pelo `AvisoDeSaida` como as outras. Por isso o `Navbar` não
chama mais `sair()` logo depois do `navigate`: a navegação leva `state.saida`, e o `Navbar` só
chama `sair()` quando a localização com `state.saida` igual à marca única do pedido aparece em `useLocation()`. "Continuar
preenchendo" (`reset()`) deixa a localização como está: `sair()` não é chamado, a API não é
chamada, a sessão continua e os valores ficam. "Sair sem salvar" (`proceed()`) deixa a navegação
seguir, e daí em diante o percurso é o de quem sai sem formulário alterado. O pedido de saída vale
só para a mudança de localização seguinte: se ela não traz `state.saida` (a saída foi barrada e a
pessoa foi a outra tela), o pedido é descartado, e, sem pedido, voltar no histórico a uma entrada
antiga com `state.saida` não encerra a sessão. Nenhum método público, endpoint ou resposta mudou.

```mermaid
sequenceDiagram
    actor U as Pessoa autenticada
    participant N as Navbar
    participant AV as AvisoDeSaida
    participant H as HomePage
    participant P as SessaoProvider
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as AuthController
    participant TK as TokenService
    U->>N: escolhe Sair
    N->>N: navigate("/", { state: { mensagem: "Você saiu da sua conta.", focarTitulo: true, saida: marca } })
    alt formulário com campo alterado na tela e "Continuar preenchendo" (RNF-10 / CA-7)
        AV-->>U: janela "Sair sem salvar? O que você preencheu será perdido.", com a navegação barrada
        U->>AV: escolhe "Continuar preenchendo"
        AV->>AV: reset()
        Note over N,A: a localização não muda: o Navbar não chama sair(), a API não é chamada, a sessão continua e os valores ficam
    else sem formulário alterado, ou com ele e "Sair sem salvar"
        opt formulário com campo alterado na tela (RNF-10 / CA-7)
            AV-->>U: janela "Sair sem salvar? O que você preencheu será perdido.", com a navegação barrada
            U->>AV: escolhe "Sair sem salvar"
            AV->>AV: proceed()
        end
        N->>H: a localização "/" aparece com state.mensagem, state.focarTitulo e state.saida
        Note over H: logada, a HomePage ainda não mostra state.mensagem
        N->>P: sair(), só agora, com a localização de state.saida em useLocation()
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
        H-->>U: Toast "Você saiu da sua conta.", agora que não há usuário na sessão,, anunciado por leitor de tela, sem receber o foco, que o Layout põe no título da página inicial (RNF-10 / CA-15, CA-4)
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 204 | sempre que o token CSRF confere, com ou sem sessão; o cookie é apagado | RF-04 / CA-5, RS-07 |
| 403 | sem o token CSRF | RS-08 |

Com "Continuar preenchendo" no aviso de saída, nenhuma chamada é feita e não há resposta: a pessoa
continua logada, no formulário, com o que preencheu (RNF-10 / CA-7).

Depois de sair, abrir "Minhas inscrições" leva à tela de login: a rota é protegida pelo
`ProtectedRoute`, e a chamada à API, se feita, responde 401 (RF-04 / CA-5, RF-06 / CA-1).

A mensagem "Você saiu da sua conta." viaja no estado da navegação: o `Navbar` navega para `/` com
`state.mensagem`, e a `HomePage` a mostra num `Toast`, anunciado por leitor de tela e sem receber o
foco, que o `Layout` leva ao título da página inicial por `state.focarTitulo` (RNF-10 / CA-15 e a
troca de tela de RNF-10 / CA-4). Fechado o aviso, sozinho aos 5
segundos ou por "Fechar aviso", a `HomePage` não o mostra de novo naquela navegação; sair outra
vez o mostra de novo. Com alguém logado (ou a sessão ainda carregando), a `HomePage` não mostra `state.mensagem`: o aviso só aparece depois que o `sair()` esquece o usuário, e voltar no histórico a uma entrada antiga de saída, logada, não o reabre (RNF-10 / CA-15). Quem saiu por vontade própria não vê "Sua sessão expirou. Entre de
novo.": a mensagem vem só de `state.sessaoExpirada`, que apenas a ida forçada ao login põe, e
`sair()` não navega para o login (RF-06 / CA-7).

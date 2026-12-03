# UC-04 — Sair

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-04 (CA-5, CA-12); RNF-10 (CA-4, CA-7, CA-15) e RNF-09 (CA-2), só na tela |
| Segurança | RS-07, RS-08, RS-09 |
| Endpoint | `POST /api/auth/logout` |
| Perfil | público |
| Página | `Navbar`, pelo `sair` do `SessaoProvider`; a mensagem, na `HomePage`; a janela "Sair sem salvar?", no `AvisoDeSaida` do formulário aberto; o aviso de erro da saída que falhou, no `Navbar` |

"Sair" pede ao servidor que apague o cookie de sessão, porque o JavaScript não alcança um cookie
`HttpOnly` (RS-07). A operação é pública (RS-09) e não consulta o banco: funciona mesmo com a
sessão já vencida. O token não é revogado no servidor; ele só deixa de existir no navegador
(risco RR-5, limitado aos 30 minutos do token). Depois da resposta de sucesso (204), o
`SessaoProvider` esquece o usuário, e a tela volta à página inicial sem o menu do perfil, com a
mensagem "Você saiu da sua conta." (RF-04 / CA-5; a mensagem é do PR 4). "Sair" não é ação
destrutiva e não pede confirmação (regra 6 do RNF-09).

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

Fatia 2, falha ao sair (decisão do usuário em 2026-12-03; RF-04 / CA-12): o `sair()` do
`SessaoProvider` não ignora mais a falha do pedido. Ele espera `authService.sair()` e só depois do
204 esquece o usuário e descarta o rascunho; se o pedido falhar (sem resposta, 5xx ou o 403 do
CSRF), a promessa rejeita e nada muda na sessão. Antes, a tela esquecia o usuário mesmo com erro,
com o cookie ainda no navegador: a pessoa lia "Você saiu da sua conta." com a sessão aberta. Com a
rejeição, o `Navbar` mostra o `Alert` de erro "Não foi possível sair agora. Verifique sua conexão e
tente de novo.", com o foco nele (RNF-10 / CA-4), e o botão "Tentar de novo"; o menu do perfil
continua, e a `HomePage` não mostra "Você saiu da sua conta.", porque ainda há usuário na sessão.
O que acontece a partir do `Alert` está no diagrama 2. A assinatura de `sair()`, o endpoint e as
respostas do servidor não mudaram, e nenhuma chamada nova à API entrou.

## Diagrama 1 — Sair

Do clique em "Sair" até a resposta do servidor. A navegação para `/` vem antes do pedido, e o
usuário só é esquecido depois do 204. Se o pedido falha, a sessão fica como estava e a tela mostra
o aviso de erro.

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
        alt o pedido falha, sem resposta, com 5xx ou com 403 sem o token CSRF (RF-04 / CA-12, RS-08)
            SEG-->>A: 403 ou 5xx, ou nenhuma resposta (falha de rede)
            A-->>P: erro
            P-->>N: sair() rejeita, sem esquecer o usuário nem descartar o rascunho
            N-->>U: Alert de erro "Não foi possível sair agora. Verifique sua conexão e tente de novo.", com o foco (RNF-10 / CA-4), e o botão "Tentar de novo", com o menu do perfil ainda na tela
            Note over H: com usuário na sessão, a HomePage continua sem mostrar "Você saiu da sua conta."
            Note over U,N: daqui em diante, o diagrama 2
        else 204, com o token CSRF
            SEG->>C: logout()
            C->>TK: cookieDeEncerramento()
            TK-->>C: cookie tsugira_sessao vazio, com Max-Age=0
            C-->>A: 204 e Set-Cookie tsugira_sessao com Max-Age=0
            A-->>P: sessão encerrada
            P->>P: só agora, depois do 204, esquece o usuário e descarta o rascunho, sem ir ao login
            P-->>N: sair() resolve
            P-->>U: menu de visitante na página inicial
            H-->>U: Toast "Você saiu da sua conta.", agora que não há usuário na sessão, anunciado por leitor de tela, sem receber o foco, que o Layout põe no título da página inicial (RNF-10 / CA-15, CA-4)
        end
    end
```

## Diagrama 2 — A saída falhou: "Tentar de novo"

Com o `Alert` de erro na tela, a pessoa continua logada, na página inicial, para onde o `Navbar`
navegou antes do primeiro pedido. "Tentar de novo" chama `sair()` outra vez, sem navegar antes;
enquanto o pedido pende, o botão fica em `carregando` (`disabled` e `aria-busy="true"`, RNF-09 /
CA-2). Se o pedido falha de novo, o `Alert` continua e recebe o foco; se dá certo, o
`SessaoProvider` esquece o usuário, e o `Navbar` tira o `Alert` e navega para `/` com `replace`,
levando `state.mensagem` e `state.focarTitulo`, para o `Layout` pôr o foco no título e a `HomePage`
mostrar o `Toast`. Se a pessoa vai a outra tela, a mudança de localização tira o `Alert`, e ela
continua logada (RF-04 / CA-12).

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
    Note over U,N: o Alert "Não foi possível sair agora. Verifique sua conexão e tente de novo." está na tela, com o menu do perfil (diagrama 1)
    alt a pessoa vai a outra tela (por exemplo, "Minhas inscrições")
        U->>N: escolhe um link do menu
        N->>N: a localização muda e o Alert sai, sem chamar sair()
        Note over N,A: a API não é chamada, a sessão continua e "Sair" pode ser escolhido de novo (diagrama 1)
    else a pessoa escolhe "Tentar de novo"
        U->>N: escolhe "Tentar de novo"
        N->>P: sair(), com o botão "Tentar de novo" em carregando (disabled e aria-busy="true") até a resposta
        P->>A: post("/api/auth/logout")
        A->>SEG: POST /api/auth/logout
        alt o pedido falha de novo, sem resposta, com 5xx ou com 403 sem o token CSRF
            SEG-->>A: 403 ou 5xx, ou nenhuma resposta (falha de rede)
            A-->>P: erro
            P-->>N: sair() rejeita, sem esquecer o usuário nem descartar o rascunho
            N-->>U: o mesmo Alert, de novo com o foco, e "Tentar de novo" liberado, com o menu do perfil ainda na tela
        else 204, com o token CSRF
            SEG->>C: logout()
            C->>TK: cookieDeEncerramento()
            TK-->>C: cookie tsugira_sessao vazio, com Max-Age=0
            C-->>A: 204 e Set-Cookie tsugira_sessao com Max-Age=0
            A-->>P: sessão encerrada
            P->>P: esquece o usuário e descarta o rascunho
            P-->>N: sair() resolve
            N->>N: tira o Alert e navigate("/", { replace: true, state: { mensagem: "Você saiu da sua conta.", focarTitulo: true } })
            N-->>U: menu de visitante na página inicial
            H-->>U: Toast "Você saiu da sua conta.", sem receber o foco, que o Layout põe no título da página inicial (RNF-10 / CA-15, CA-4)
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 204 | sempre que o token CSRF confere, com ou sem sessão; o cookie é apagado | RF-04 / CA-5, RS-07 |
| 403 | sem o token CSRF | RS-08 |

O servidor não ganhou resposta nova. O que a tela faz com cada resultado do pedido:

| O que o `sair()` recebe | Sessão na tela | Na tela | Critério |
|---|---|---|---|
| 204 | o usuário é esquecido e o rascunho é descartado, só depois da resposta | página inicial com o menu de visitante e o `Toast` "Você saiu da sua conta." | RF-04 / CA-5 |
| nenhuma resposta (falha de rede), 5xx ou 403 | nada muda: o usuário, o rascunho e `temRascunho` ficam como estavam, e `sair()` rejeita | `Alert` de erro "Não foi possível sair agora. Verifique sua conexão e tente de novo.", com o foco, e o botão "Tentar de novo"; o menu do perfil continua, e "Você saiu da sua conta." não aparece | RF-04 / CA-12, RNF-10 / CA-4 |
| "Tentar de novo", com o pedido pendente | a mesma | o botão com `disabled` e `aria-busy="true"` (`carregando` do `Button`), e o `Alert` na tela | RF-04 / CA-12, RNF-09 / CA-2 |
| "Tentar de novo" com falha | a mesma | o `Alert` continua, de novo com o foco, e o botão volta a ficar liberado | RF-04 / CA-12 |
| "Tentar de novo" com 204 | o usuário é esquecido e o rascunho é descartado | o `Alert` sai, o menu do perfil some, o foco vai ao título da página inicial e o `Toast` "Você saiu da sua conta." aparece | RF-04 / CA-12, CA-5; RNF-10 / CA-4, CA-15 |
| outra tela aberta com o `Alert` na tela | a mesma: a pessoa continua logada | o `Alert` sai na mudança de localização, sem chamar a API; "Sair" pode ser escolhido de novo | RF-04 / CA-12 |
| falha que chega depois de a pessoa abrir outra tela | a mesma: a pessoa continua logada | o `Alert` não aparece: o resultado de um pedido cuja localização já mudou é ignorado para o aviso | RF-04 / CA-12 |

O `Alert` de erro não fecha sozinho (RNF-10 / CA-15): só sai com a nova tentativa que dá certo ou
com a mudança de localização. O `SessaoProvider` não distingue o 403 do CSRF das outras falhas: os
três casos rejeitam o `sair()` e mostram o mesmo aviso.

Com "Continuar preenchendo" no aviso de saída, nenhuma chamada é feita e não há resposta: a pessoa
continua logada, no formulário, com o que preencheu (RNF-10 / CA-7).

Depois de sair, abrir "Minhas inscrições" leva à tela de login: a rota é protegida pelo
`ProtectedRoute`, e a chamada à API, se feita, responde 401 (RF-04 / CA-5, RF-06 / CA-1).

A mensagem "Você saiu da sua conta." viaja no estado da navegação: o `Navbar` navega para `/` com
`state.mensagem`, e a `HomePage` a mostra num `Toast`, anunciado por leitor de tela e sem receber o
foco, que o `Layout` leva ao título da página inicial por `state.focarTitulo` (RNF-10 / CA-15 e a
troca de tela de RNF-10 / CA-4). Fechado o aviso, sozinho aos 5
segundos ou por "Fechar aviso", a `HomePage` não o mostra de novo naquela navegação; sair outra
vez o mostra de novo. Com alguém logado (ou a sessão ainda carregando), a `HomePage` não mostra `state.mensagem`: o aviso só aparece depois que o `sair()` esquece o usuário, o que não acontece quando a saída falha (RF-04 / CA-12), e voltar no histórico a uma entrada antiga de saída, logada, não o reabre (RNF-10 / CA-15). Quem saiu por vontade própria não vê "Sua sessão expirou. Entre de
novo.": a mensagem vem só de `state.sessaoExpirada`, que apenas a ida forçada ao login põe, e
`sair()` não navega para o login (RF-06 / CA-7).

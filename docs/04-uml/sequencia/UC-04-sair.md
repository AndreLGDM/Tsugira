# UC-04 — Sair

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-04 (CA-5, CA-12); RNF-10 (CA-4, CA-7, CA-15, CA-16) e RNF-09 (CA-2), só na tela |
| Segurança | RS-07, RS-08, RS-09 |
| Endpoint | `POST /api/auth/logout` |
| Perfil | público |
| Página | `Navbar`, pelo `sair` do `SessaoProvider`; a mensagem, na `HomePage`; a janela "Sair sem salvar?" e o aviso de erro da saída que falhou, no `Navbar` |

"Sair" pede ao servidor que apague o cookie de sessão, porque o JavaScript não alcança um cookie
`HttpOnly` (RS-07). A operação é pública (RS-09) e não consulta o banco: funciona mesmo com a
sessão já vencida. O token não é revogado no servidor; ele só deixa de existir no navegador
(risco RR-5, limitado aos 30 minutos do token). "Sair" não é ação destrutiva e não pede
confirmação (regra 6 do RNF-09), salvo quando há um formulário alterado na tela (RNF-10 / CA-7).

**Cenários da fatia 2 (decisão do usuário em 2026-12-03; RF-04 / CA-5 e CA-12 revistos).** A
ordem mudou: **primeiro o pedido, depois a navegação**. Enquanto a API não responde, o item "Sair"
mostra "Saindo...", fica desabilitado e com `aria-busy="true"`, e a tela não muda; só depois do
204 a tela vai para a página inicial, sem o menu do perfil, com "Você saiu da sua conta.". Assim a
pessoa não vai embora achando que saiu enquanto o pedido ainda pende. Antes (PR 4 e portão de
qualidade da fatia 2), o `Navbar` navegava para `/` antes de chamar `sair()`, e a navegação levava
a marca `state.saida`; essa marca e o efeito que a esperava saíram. O que mudou:

- **`SessaoProvider.sair()`**, com a mesma assinatura, espera `authService.sair()`; depois do 204,
  navega para `/` com `navigate("/", { flushSync: true, state: { mensagem: "Você saiu da sua
  conta.", focarTitulo: true, saiu: true } })` e **só então** esquece o usuário e descarta o
  rascunho. Navegar antes de esquecer é o que impede a rota protegida em que a pessoa estava de
  mandá-la ao login; é o mesmo arranjo da ida forçada ao login da sessão expirada. Se o pedido
  falha, a promessa rejeita e nada muda: nem a sessão, nem a tela.
- **Formulário alterado (RNF-10 / CA-7).** Como a navegação agora vem depois do pedido, a pergunta
  "Sair sem salvar?" não pode mais ser feita pelo bloqueio de navegação do `AvisoDeSaida`: ela
  chegaria com a sessão já encerrada. O `AvisoDeSaida` passa a avisar o `SessaoProvider` se há
  formulário alterado na tela (`marcarFormularioAlterado(alterado)`), o `Navbar` lê
  `formularioAlterado` e, se for verdadeiro, abre a janela **antes** de chamar `sair()`. A
  navegação que o `sair()` faz depois do 204 leva `state.saiu`, e o `AvisoDeSaida` não a barra: a
  sessão já acabou, e não há mais como salvar.
- **A saída que falha (RF-04 / CA-12).** O aviso de erro mudou de texto, é fixo e **continua
  visível quando a pessoa navega para outra tela**: fica no `Navbar`, que está em todas as telas,
  e não depende mais da localização em que a falha aconteceu. Só sai quando a saída dá certo ou
  quando a sessão vence e a tela vai para o login.
- **Prazo de 20 s (RNF-10 / CA-16).** O `apiClient` cancela o pedido sem resposta em 20 segundos
  e o trata como falha de rede: é mais um caso da saída que falha.

A chamada, o endpoint e as respostas do servidor não mudaram.

## Diagrama 1 — Sair

Do clique em "Sair" até a resposta do servidor. O pedido vem antes da navegação, e o usuário só é
esquecido depois do 204 e da navegação. Se o pedido falha, a sessão e a tela ficam como estavam e
o `Navbar` mostra o aviso de erro.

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
    opt formularioAlterado do SessaoProvider é verdadeiro (RNF-10 / CA-7)
        N-->>U: janela "Sair sem salvar? O que você preencheu será perdido.", com "Sair sem salvar" e "Continuar preenchendo"
    end
    alt escolhe "Continuar preenchendo" na janela
        N-->>U: fecha a janela, sem chamar sair() nem a API, e a sessão e os valores do formulário ficam como estavam
    else sem formulário alterado, ou "Sair sem salvar"
        N->>P: sair()
        N-->>U: o item "Sair" mostra "Saindo...", desabilitado e com aria-busy="true", e a tela não muda (RF-04 / CA-5)
        P->>A: post("/api/auth/logout")
        A->>SEG: POST /api/auth/logout
        alt o pedido falha, sem resposta em 20 s, por rede, com 5xx ou com 403 sem o token CSRF (RF-04 / CA-12, RS-08)
            SEG-->>A: 403 ou 5xx, ou nenhuma resposta
            A-->>P: erro
            P-->>N: sair() rejeita, sem navegar, sem esquecer o usuário e sem descartar o rascunho
            N-->>U: "Saindo..." volta a "Sair", e o aviso fixo de erro "Sua conta continua aberta neste computador. Tente de novo ou peça ajuda a quem cuida do espaço. A sessão se encerra sozinha em até 30 minutos." aparece com o foco e o botão "Tentar de novo", com o menu do perfil ainda na tela
            Note over U,N: daqui em diante, o diagrama 2
        else 204, com o token CSRF
            SEG->>C: logout()
            C->>TK: cookieDeEncerramento()
            TK-->>C: cookie tsugira_sessao vazio, com Max-Age=0
            C-->>A: 204 e Set-Cookie tsugira_sessao com Max-Age=0
            A-->>P: sessão encerrada
            P->>P: navigate("/", { flushSync: true, state: { mensagem: "Você saiu da sua conta.", focarTitulo: true, saiu: true } })
            P->>P: só agora esquece o usuário e descarta o rascunho
            P-->>N: sair() resolve
            N-->>U: menu de visitante na página inicial
            H-->>U: Toast "Você saiu da sua conta.", abaixo do cabeçalho, anunciado por leitor de tela, sem receber o foco, que o Layout põe no título da página inicial (RNF-10 / CA-15, CA-4)
        end
    end
```

## Diagrama 2 — A saída falhou: "Tentar de novo"

Com o aviso de erro na tela, a pessoa continua logada, na tela em que estava. O aviso é do
`Navbar` e acompanha a pessoa: abrir "Minhas inscrições" ou qualquer outra tela não o tira.
"Tentar de novo" segue o mesmo caminho de "Sair", inclusive a janela "Sair sem salvar?" se houver
um formulário alterado na tela naquele momento; enquanto o pedido pende, o botão fica em
`carregando` (`disabled` e `aria-busy="true"`, RNF-09 / CA-2) e o item do menu mostra
"Saindo...". Se o pedido falha de novo, o aviso continua e recebe o foco; se dá certo, a tela
segue como no diagrama 1.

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
    Note over U,N: o aviso "Sua conta continua aberta neste computador..." está na tela, com "Tentar de novo" e o menu do perfil (diagrama 1)
    alt a pessoa vai a outra tela (por exemplo, "Minhas inscrições")
        U->>N: escolhe um link do menu
        N-->>U: a nova tela abre com o aviso ainda visível e "Tentar de novo", sem chamar sair() nem a API (RF-04 / CA-12)
    else a sessão vence (uma chamada qualquer responde 401)
        P->>P: ida forçada ao login, e o usuário é esquecido (RF-06 / CA-7)
        N-->>U: sem usuário na sessão, o aviso sai, e o login mostra "Sua sessão terminou por inatividade. Entre de novo para continuar."
    else a pessoa escolhe "Tentar de novo", ou "Sair" no menu
        U->>N: escolhe "Tentar de novo"
        N->>P: sair(), com o botão "Tentar de novo" em carregando (disabled e aria-busy="true") até a resposta
        P->>A: post("/api/auth/logout")
        A->>SEG: POST /api/auth/logout
        alt o pedido falha de novo, sem resposta em 20 s, por rede, com 5xx ou com 403 sem o token CSRF
            SEG-->>A: 403 ou 5xx, ou nenhuma resposta
            A-->>P: erro
            P-->>N: sair() rejeita, sem navegar, sem esquecer o usuário e sem descartar o rascunho
            N-->>U: o mesmo aviso, de novo com o foco, e "Tentar de novo" liberado, com o menu do perfil ainda na tela
        else 204, com o token CSRF
            SEG->>C: logout()
            C->>TK: cookieDeEncerramento()
            TK-->>C: cookie tsugira_sessao vazio, com Max-Age=0
            C-->>A: 204 e Set-Cookie tsugira_sessao com Max-Age=0
            A-->>P: sessão encerrada
            P->>P: navigate("/", { flushSync: true, state: { mensagem: "Você saiu da sua conta.", focarTitulo: true, saiu: true } })
            P->>P: esquece o usuário e descarta o rascunho
            P-->>N: sair() resolve
            N-->>U: o aviso de erro sai, e o menu passa a ser o de visitante, na página inicial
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
| pedido pendente | a mesma | "Sair" mostra "Saindo...", com `disabled` e `aria-busy="true"` (`carregando` do `Button`); a tela não muda e nenhuma navegação é feita | RF-04 / CA-5, RNF-09 / CA-2 |
| 204 | a navegação para `/` e, só depois, o usuário esquecido e o rascunho descartado | página inicial com o menu de visitante, o foco no título e o `Toast` "Você saiu da sua conta." | RF-04 / CA-5, RNF-10 / CA-4, CA-15 |
| nenhuma resposta (falha de rede ou 20 s sem resposta), 5xx ou 403 | nada muda: o usuário, o rascunho e `temRascunho` ficam como estavam, e `sair()` rejeita sem navegar | "Saindo..." volta a "Sair"; aviso fixo de erro, com o foco, "Sua conta continua aberta neste computador. Tente de novo ou peça ajuda a quem cuida do espaço. A sessão se encerra sozinha em até 30 minutos.", e o botão "Tentar de novo"; o menu do perfil continua, e "Você saiu da sua conta." não aparece. O aviso não sugere fechar o navegador, que não encerra a sessão | RF-04 / CA-12, RNF-10 / CA-4, CA-16 |
| "Tentar de novo", com o pedido pendente | a mesma | o botão com `disabled` e `aria-busy="true"` (`carregando` do `Button`), e o aviso na tela | RF-04 / CA-12, RNF-09 / CA-2 |
| "Tentar de novo" com falha | a mesma | o aviso continua, de novo com o foco, e o botão volta a ficar liberado | RF-04 / CA-12 |
| "Tentar de novo" com 204 | como no 204 de "Sair" | o aviso sai, o menu do perfil some, o foco vai ao título da página inicial e o `Toast` "Você saiu da sua conta." aparece | RF-04 / CA-12, CA-5; RNF-10 / CA-4, CA-15 |
| outra tela aberta com o aviso na tela | a mesma: a pessoa continua logada | o aviso **continua visível** na nova tela, com "Tentar de novo", sem chamar a API | RF-04 / CA-12 |
| a sessão vence com o aviso na tela | o usuário é esquecido pela ida forçada ao login | o aviso sai, porque não há mais usuário na sessão, e a tela vai para o login de RF-06 / CA-7 | RF-04 / CA-12 |

O aviso de erro não fecha sozinho (RNF-10 / CA-15): só sai com a saída que dá certo ou com a
sessão vencida. O `SessaoProvider` não distingue o 403 do CSRF das outras falhas: todos os casos
rejeitam o `sair()` e mostram o mesmo aviso.

Formulário alterado na tela (RNF-10 / CA-7):

| Situação | O que acontece | Critério |
|---|---|---|
| "Sair" com `formularioAlterado` verdadeiro | o `Navbar` abre a janela "Sair sem salvar? O que você preencheu será perdido.", com "Sair sem salvar" e "Continuar preenchendo", **antes** de chamar `sair()` | RNF-10 / CA-7 |
| "Continuar preenchendo" | a janela fecha; `sair()` não é chamado, a API não é chamada, a sessão continua e os valores ficam | RNF-10 / CA-7 |
| "Sair sem salvar" | o `Navbar` chama `sair()` e o percurso é o de quem sai sem formulário alterado: "Saindo...", com o formulário ainda na tela, e a página inicial depois do 204 | RNF-10 / CA-7, RF-04 / CA-5 |
| a navegação do `sair()` depois do 204 | leva `state.saiu`, e o `AvisoDeSaida` não a barra, como não barra `state.sessaoExpirada`: a sessão já acabou | RNF-10 / CA-7 |
| a saída falha com o formulário alterado | nada se perde: a pessoa continua na tela, logada, com o que preencheu | RF-04 / CA-12 |

Depois de sair, abrir "Minhas inscrições" leva à tela de login: a rota é protegida pelo
`ProtectedRoute`, e a chamada à API, se feita, responde 401 (RF-04 / CA-5, RF-06 / CA-1).

A mensagem "Você saiu da sua conta." viaja no estado da navegação: o `sair()` navega para `/` com
`state.mensagem`, e a `HomePage` a mostra num `Toast`, no contêiner abaixo do cabeçalho, anunciado
por leitor de tela e sem receber o foco, que o `Layout` leva ao título da página inicial por
`state.focarTitulo` (RNF-10 / CA-15 e a troca de tela de RNF-10 / CA-4). Fechado o aviso, sozinho
no tempo calculado pelo texto (3 s para esta mensagem) ou por "Fechar aviso", a `HomePage` não o
mostra de novo naquela navegação; sair outra vez o mostra de novo. Com alguém logado (ou a sessão
ainda carregando), a `HomePage` não mostra `state.mensagem`: voltar no histórico a uma entrada
antiga de saída, logada, não reabre o aviso nem encerra a sessão, porque nenhuma localização
dispara `sair()` (RNF-10 / CA-15). Quem saiu por vontade própria não vê "Sua sessão terminou por inatividade. Entre
de novo para continuar.": a mensagem vem só de `state.sessaoExpirada`, que apenas a ida forçada ao login põe
(RF-06 / CA-7).

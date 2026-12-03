# UC-42 — Consultar ajuda

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-32 (CA-1 a CA-3) |
| Links de entrada | o "Ajuda" do `Footer` (PR 4); e, nas telas de outros casos de uso, o link "Ajuda" do login depois do cadastro ([UC-03](UC-03-entrar.md), PR 4), de "Minha organização" ([UC-13](UC-13-consultar-perfil-da-organizacao.md), fatia 2) e da mensagem depois do pedido de redefinição ([UC-36](UC-36-pedir-redefinicao-de-senha.md), fatia 6) |
| Segurança | RS-27 (só o prefixo `CONTATO_` chega ao frontend; o CI confere o bundle), RS-20 (texto sem HTML); a rota é pública e não há endpoint |
| Endpoint | nenhum (só frontend) |
| Perfil | público |
| Página | `AjudaPage`, em `/ajuda`; o link "Ajuda" fica no `Footer` |
| Onde | PR 4; o caso "Não recebo o e-mail para criar uma nova senha", na fatia 6 |

A página diz como falar com a equipe do Tsugira e em que casos escrever. É **estática**, como
"Sobre o nome" ([UC-35](UC-35-consultar-sobre-o-nome.md)) e "Como funciona"
([UC-38](UC-38-consultar-como-funciona.md)): o texto está no próprio componente, não há
formulário nem envio de e-mail pelo sistema, e a página não usa serviço nem `apiClient`. O único
valor de fora é o e-mail da equipe, que o Vite põe no código **no build**, a partir da variável
`CONTATO_EMAIL` do `.env` da raiz, e que a página lê em `import.meta.env.CONTATO_EMAIL`. O
`vite.config.js` aponta `envDir` para a raiz do repositório e tem `envPrefix` só `CONTATO_`
([RS-27](../../03-seguranca.md#rs-27), PL-12): nenhuma outra variável do `.env`, onde estão os
segredos, chega ao código do navegador. Conferir na documentação oficial da biblioteca antes do código: `envDir`,
`envPrefix`, `import.meta.env` e quais variáveis do processo o Vite também expõe.

**Três casos no PR 4, o quarto na fatia 6** (ajuste do analista no PR 4): a página nasce com
"Minha conta foi desativada", "Cadastrei o e-mail errado" e "Minha organização foi rejeitada e eu
discordo"; "Não recebo o e-mail para criar uma nova senha" entra na fatia 6, junto com o RF-29,
porque fala de um e-mail que o sistema ainda não envia. Os casos são uma lista fixa no próprio
componente, sem prop nem serviço.

Construído sem `CONTATO_EMAIL` (ausente ou vazia), a página mostra o texto de reserva, sem link
`mailto:` e sem mensagem de erro (RF-32 / CA-2). O `mailto:` é montado com o valor do build, que
não é dado de usuário: por isso não passa pela regra de links do RS-21; aparece como texto, sem
HTML (RS-20). A recuperação da sessão pelo `SessaoProvider` ([UC-05](UC-05-consultar-proprios-dados.md))
não muda e não afeta o conteúdo.

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant APP as App
    participant F as Footer
    participant P as AjudaPage
    U->>F: escolhe "Ajuda" no rodapé
    F->>APP: navega para "/ajuda"
    APP->>P: rota "/ajuda", fora do ProtectedRoute
    Note over P: não chama serviço nem apiClient e lê import.meta.env.CONTATO_EMAIL, fixado no build (RS-27)
    alt build com CONTATO_EMAIL preenchida (RF-32 / CA-1)
        P-->>U: título "Ajuda", a abertura, "E-mail da equipe:" com o link mailto do e-mail e os casos (três no PR 4, quatro desde a fatia 6)
    else build sem CONTATO_EMAIL, ausente ou vazia (RF-32 / CA-2)
        P-->>U: título, abertura, os casos e o texto de reserva no lugar do e-mail, sem link mailto e sem erro
    end
```

| Onde | O que mostra | Critério |
|---|---|---|
| `Footer`, com ou sem sessão | link "Ajuda" para `/ajuda` | RF-32 / CA-1 |
| `AjudaPage`, sem pedir login | título "Ajuda" (`h1`), a abertura e os casos, com os textos exatos da tabela do [RF-32](../../02-requisitos.md#rf-32): no PR 4, "Minha conta foi desativada", "Cadastrei o e-mail errado" e "Minha organização foi rejeitada e eu discordo", e nenhum texto de "Não recebo o e-mail para criar uma nova senha"; na fatia 6, também esse; nenhum campo de formulário, nenhum botão de envio, nenhuma requisição à API | RF-32 / CA-1 |
| Com `CONTATO_EMAIL=equipe@tsugira.exemplo` no build | "E-mail da equipe:" seguido do link "equipe@tsugira.exemplo" com `href="mailto:equipe@tsugira.exemplo"` | RF-32 / CA-1, RS-27 |
| Sem `CONTATO_EMAIL` no build | "O e-mail da equipe ainda não está disponível. Enquanto isso, procure a organização ou o local onde você conheceu o Tsugira.", sem link `mailto:` | RF-32 / CA-2 |
| Com sessão de qualquer perfil | o mesmo conteúdo | RF-32 / CA-1 |
| Texto da página | não trata de saúde, esporte nem religião, não se dirige a menores de 18 anos e não pede senha nem documento | RF-32 / CA-3, RF-10 |
| Links de outras telas | a `LoginPage` (e-mail conferido, RF-01 / CA-14, PR 4, e RF-03 / CA-10, fatia 2), a `MinhaOrganizacaoPage` (organização rejeitada, RF-11 / CA-9, fatia 2) e a `EsqueciSenhaPage` (depois do 202, "Se o e-mail não chegar, veja a página Ajuda.", RF-29 / CA-2, fatia 6) levam a `/ajuda` | RF-01 / CA-14, RF-03 / CA-10, RF-11 / CA-9, RF-29 / CA-2 |

Não há fluxo 400, 401, 403, 404 nem 409: o caso de uso não tem endpoint, e a rota fica fora do
`ProtectedRoute`. O teste de página monta a `AjudaPage` com e sem o valor de
`import.meta.env.CONTATO_EMAIL` (no Vitest, o valor é substituído no teste; conferir na documentação oficial da biblioteca
como). A prova de que o build não leva segredo é o passo do CI do RS-27, descrito em
[`05-arquitetura.md`](../../05-arquitetura.md#configuração).

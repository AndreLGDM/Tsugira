# UC-42 — Consultar ajuda

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-32 (CA-1 a CA-6); RF-05 (CA-12), RF-01 (CA-14) e RF-03 (CA-10): a chegada pelo link "veja o que fazer na Ajuda", só na tela |
| Links de entrada | o "Ajuda" do `Footer` (PR 4); e, nas telas de outros casos de uso, o link do login depois do cadastro ([UC-03](UC-03-entrar.md), PR 4), o "Ajuda" de "Minha organização" ([UC-13](UC-13-consultar-perfil-da-organizacao.md), fatia 2) e o da mensagem depois do pedido de redefinição ([UC-36](UC-36-pedir-redefinicao-de-senha.md), fatia 6); desde a Fase 6, o link do login passou a "veja o que fazer na Ajuda", e ele e o link de mesmo texto das dicas de "E-mail" e de "Data de nascimento" de "Meus dados" ([UC-06](UC-06-editar-proprios-dados.md)) abrem `/ajuda#email-ou-data-errados` |
| Segurança | RS-27 (só o prefixo `CONTATO_` chega ao frontend; o CI confere o bundle), RS-20 (texto sem HTML), RS-10 (escolher os casos pelo perfil é filtro de tela, não controle de acesso: os textos de todos os perfis estão no pacote público, e os links levam a telas que a API protege como sempre); a rota é pública e não há endpoint |
| Endpoint | nenhum (só frontend) |
| Perfil | público |
| Página | `AjudaPage`, em `/ajuda`; o link "Ajuda" fica no `Footer` |
| Onde | PR 4; o caso "Não recebo o e-mail para criar uma nova senha", na fatia 6; os casos por perfil, na etapa acesso-e-ajuda; o caso "Cadastrei o e-mail ou a data de nascimento errados" e a chegada pelo fragmento, na Fase 6 |

A página diz como falar com a equipe do Tsugira, em que casos escrever e, para quem entrou, o que
a pessoa resolve sozinha no site. O texto está no próprio componente, não há formulário nem envio
de e-mail pelo sistema, e a página **não usa serviço nem `apiClient`**. São dois os valores de
fora. O primeiro é o e-mail da equipe, que o Vite põe no código **no build**, a partir da variável
`CONTATO_EMAIL` do `.env` da raiz, e que a página lê em `import.meta.env.CONTATO_EMAIL`. O
`vite.config.js` aponta `envDir` para a raiz do repositório e tem `envPrefix` só `CONTATO_`
([RS-27](../../03-seguranca.md#rs-27), PL-12): nenhuma outra variável do `.env`, onde estão os
segredos, chega ao código do navegador. Conferir na documentação oficial da biblioteca antes do código: `envDir`,
`envPrefix`, `import.meta.env` e quais variáveis do processo o Vite também expõe. O segundo, desde
a etapa acesso-e-ajuda, é a sessão que o site já conhece (parágrafo "Por perfil", abaixo).

**Três casos no PR 4, o quarto na fatia 6** (ajuste do analista no PR 4): a página nasceu com
"Minha conta foi desativada", "Cadastrei o e-mail errado" e "Minha organização foi rejeitada e eu
discordo"; "Não recebo o e-mail para criar uma nova senha" entrou na fatia 6, junto com o RF-29,
porque fala de um e-mail que o sistema ainda não enviava.

**Por perfil (etapa acesso-e-ajuda, 2026-12-06; pedido 3 e itens 5 e 9 a 12 de
[`cenarios/acesso-e-ajuda.md`](../../cenarios/acesso-e-ajuda.md), decisões do usuário).** A página
deixa de ser estática: lê `usuario` e `carregando` de `useSessao()`, do `SessaoProvider`, e mostra
os casos da coluna "Quem vê" da tabela do [RF-32](../../02-requisitos.md#rf-32), em dois grupos,
nesta ordem: "Você resolve aqui" (só para quem entrou) e "Escreva para a equipe", com o contato
logo abaixo do título do grupo. **Nenhuma chamada nova:** o perfil vem da consulta de sessão que o
`SessaoProvider` já faz ao abrir o site ([UC-05](UC-05-consultar-proprios-dados.md)); a página não
chama a API. Enquanto essa consulta não responde, a página mostra o título, o contato e
"Carregando..." no lugar dos grupos, sem nenhum caso de visitante (RF-32 / CA-6). Os casos
continuam uma lista fixa no próprio componente, sem prop nem serviço. Escolher os casos pelo
perfil é conforto, não controle ([RS-10](../../03-seguranca.md#rs-10)).

**Fase 6 (item 4 de [`cenarios/fase-6.md`](../../cenarios/fase-6.md), decisão do usuário em
2026-12-06; RF-32 / CA-1 e CA-4, RF-05 / CA-12, RF-01 / CA-14, RF-03 / CA-10; só apresentação,
sem chamada nova).** O caso
"Cadastrei o e-mail errado", do grupo "Escreva para a equipe", **saiu**: a equipe não troca e-mail
nem data de nascimento à mão. No lugar dele entra "Cadastrei o e-mail ou a data de nascimento
errados", no grupo "Você resolve aqui", para o visitante (com os links "Entrar", para `/entrar`, e
"Criar conta", para `/cadastro`; o "Entrar" entrou no `/gate` da Fase 6), o `CIDADAO` e a
`ORGANIZACAO` (os dois com o link "Excluir conta", para
`/meus-dados#excluir-conta`); o `ADMIN` não o vê. Com isso o visitante passa a ver os dois grupos,
e o `CIDADAO` fica com "Escreva para a equipe" só com o contato, sem a abertura e sem casos, como
o `ADMIN`. O título desse caso tem o `id` `email-ou-data-errados` e `tabindex="-1"`: aberta como
`/ajuda#email-ou-data-errados` (o link "veja o que fazer na Ajuda" das dicas de "E-mail" e de
"Data de nascimento" de "Meus dados", [UC-06](UC-06-editar-proprios-dados.md), e o do e-mail
conferido do login depois do cadastro, [UC-03](UC-03-entrar.md)), a página lê `useLocation().hash` e põe o foco
nesse título, o que o traz à vista; se a sessão ainda está sendo consultada, o foco vai ao título
quando o caso aparece. Com outro fragmento, sem fragmento ou sem o caso na tela (o `ADMIN`), o
foco não se move. É a mesma leitura do fragmento que a `MeusDadosPage` já faz com `#trocar-senha`
e `#excluir-conta`.

Construído sem `CONTATO_EMAIL` (ausente ou vazia), a página mostra o texto de reserva no lugar do
e-mail, sem link `mailto:` e sem mensagem de erro (RF-32 / CA-2). O `mailto:` é montado com o
valor do build, que não é dado de usuário: por isso não passa pela regra de links do RS-21;
aparece como texto, sem HTML (RS-20).

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant APP as App
    participant F as Footer
    participant P as AjudaPage
    participant SP as SessaoProvider
    participant MD as MeusDadosPage
    U->>F: escolhe "Ajuda" no rodapé
    F->>APP: navega para "/ajuda"
    APP->>P: rota "/ajuda", fora do ProtectedRoute e da RotaDeVisitante
    Note over P: não chama serviço nem apiClient e lê import.meta.env.CONTATO_EMAIL, fixado no build (RS-27)
    P->>SP: useSessao()
    SP-->>P: usuario e carregando, da consulta de sessão que o site já faz ao abrir (UC-05)
    alt build com CONTATO_EMAIL preenchida (RF-32 / CA-1)
        P-->>U: título "Ajuda" e "E-mail da equipe:" com o link mailto do e-mail
    else build sem CONTATO_EMAIL, ausente ou vazia (RF-32 / CA-2)
        P-->>U: título "Ajuda" e o texto de reserva no lugar do e-mail, sem link mailto e sem erro
    end
    alt carregando verdadeiro: a sessão ainda não é conhecida (RF-32 / CA-6)
        P-->>U: "Carregando..." no lugar dos grupos e dos casos, sem nenhum caso de visitante
        Note over P: quando a consulta responde, os grupos do perfil aparecem, sem mover o foco, a não ser para o caso do fragmento (nota abaixo)
    else sem usuario: visitante (RF-32 / CA-1, CA-4)
        P-->>U: "Você resolve aqui" só com "Cadastrei o e-mail ou a data de nascimento errados" e "Escreva para a equipe" com o contato, a abertura e três casos
    else usuario.perfil CIDADAO (RF-32 / CA-4)
        P-->>U: "Você resolve aqui" com quatro casos e "Escreva para a equipe" só com o contato
    else usuario.perfil ORGANIZACAO (RF-32 / CA-4)
        P-->>U: "Você resolve aqui" com quatro casos e "Escreva para a equipe" com o contato, a abertura e um caso
    else usuario.perfil ADMIN (RF-32 / CA-4)
        P-->>U: "Você resolve aqui" só com "Quero trocar minha senha" e "Escreva para a equipe" só com o contato
    end
    Note over P: Fase 6: aberta com o fragmento "email-ou-data-errados" (link das dicas de "Meus dados", UC-06, e do e-mail conferido do login, UC-03), lê useLocation().hash e põe o foco no título desse caso quando ele está na tela (RF-05 / CA-12, RF-01 / CA-14)
    opt escolhe o link de um caso (RF-32 / CA-5)
        U->>P: escolhe o link
        alt "Trocar senha" ou "Excluir conta"
            P->>MD: navega para "/meus-dados" com o fragmento "trocar-senha" ou "excluir-conta", sem state.focarTitulo
            Note over MD: a página carrega os dados como no UC-05 e lê useLocation().hash
            MD-->>U: "Meus dados" com a seção à vista e o foco no título dela
        else "Minhas inscrições", "Minhas oportunidades" ou "Minha organização"
            P->>APP: navega para o caminho do link, com state.focarTitulo verdadeiro
            APP-->>U: a tela, com o foco no título (RNF-10 / CA-4), ou, sem sessão, o login com "Entre para ver esta página." (ProtectedRoute)
        else "Esqueci minha senha", "Entrar" ou "Criar conta", que só o visitante vê
            P->>APP: navega para "/esqueci-minha-senha", para "/entrar" ou para "/cadastro"
            APP-->>U: a tela de pedir o link (UC-36), a de login (UC-03) ou a de cadastro (UC-01)
        end
    end
```

Casos e links de cada perfil (os textos exatos são os da tabela do
[RF-32](../../02-requisitos.md#rf-32); a ordem é a da tabela):

| Quem abre | "Você resolve aqui" | "Escreva para a equipe" | Critério |
|---|---|---|---|
| sessão ainda desconhecida (`carregando`) | não aparece | não aparece: no lugar dos dois grupos, "Carregando...", anunciado por leitor de tela; o título "Ajuda" e o contato (ou o texto de reserva) já aparecem | RF-32 / CA-6, CA-2 |
| visitante | desde a Fase 6, só "Cadastrei o e-mail ou a data de nascimento errados" (links "Entrar" e "Criar conta"); antes, não aparecia | o contato, a abertura e "Minha conta foi desativada", "Minha organização foi rejeitada e eu discordo" (com o link "Minha organização") e "Não recebo o e-mail para criar uma nova senha" (com o link "Esqueci minha senha") | RF-32 / CA-1, CA-4 |
| `CIDADAO` | "Quero trocar minha senha" (link "Trocar senha"), "Quero cancelar uma inscrição" (link "Minhas inscrições"), "Quero excluir minha conta" (link "Excluir conta") e, desde a Fase 6, "Cadastrei o e-mail ou a data de nascimento errados" (link "Excluir conta") | desde a Fase 6, só o contato, sem a abertura e sem casos | RF-32 / CA-4 |
| `ORGANIZACAO` | "Quero trocar minha senha" (link "Trocar senha"), "Não consigo mudar o local ou a data de uma oportunidade" (link "Minhas oportunidades"), "Quero excluir a conta da organização" (link "Excluir conta") e, desde a Fase 6, "Cadastrei o e-mail ou a data de nascimento errados" (link "Excluir conta") | o contato, a abertura e "Minha organização foi rejeitada e eu discordo" (com o link "Minha organização") | RF-32 / CA-4, RS-48 |
| `ADMIN` | só "Quero trocar minha senha" (link "Trocar senha") | só o contato, sem a abertura e sem casos | RF-32 / CA-4 |

Nenhum perfil logado vê "Minha conta foi desativada", "Não recebo o e-mail para criar uma nova
senha" nem os links "Esqueci minha senha", "Entrar" e "Criar conta": com sessão, esses links levariam à
página inicial, pela `RotaDeVisitante` ([UC-36](UC-36-pedir-redefinicao-de-senha.md); RF-04 /
CA-13). O texto da trava de local e data segue a redação do
[RS-48](../../03-seguranca.md#rs-48) e não cita a recusa das inscrições aceitas. "Cadastrei o
e-mail errado", que mandava escrever para a equipe, não aparece mais para ninguém (Fase 6).

| Link do caso | Destino | O que acontece | Critério |
|---|---|---|---|
| "Trocar senha" | `/meus-dados#trocar-senha` | a `MeusDadosPage`, depois de carregar os dados ([UC-05](UC-05-consultar-proprios-dados.md)), lê `useLocation().hash` e põe o foco no título da seção cujo `id` é `trocar-senha`, o que a traz à vista; o link não leva `state.focarTitulo`, para o foco não ir ao título da página | RF-32 / CA-5 |
| "Excluir conta" | `/meus-dados#excluir-conta` | o mesmo, com o título da seção de `id` `excluir-conta` (da `SecaoDeExclusao`, que o `ADMIN` não tem; a ele o link não aparece) | RF-32 / CA-5 |
| "Minhas inscrições", "Minhas oportunidades" | `/minhas-inscricoes`, `/minhas-oportunidades` | navegação com `state.focarTitulo`, que o `Layout` já trata: o foco vai ao título da tela | RF-32 / CA-5, RNF-10 / CA-4 |
| "Minha organização" | `/minha-organizacao` | para a `ORGANIZACAO`, a tela, com o foco no título; para o visitante, o `ProtectedRoute` leva ao login com "Entre para ver esta página." e, depois de entrar como `ORGANIZACAO`, a pessoa volta a "Minha organização" ([UC-03](UC-03-entrar.md)) | RF-32 / CA-5, RF-06 / CA-9, RF-04 / CA-8 |
| "Esqueci minha senha" (só visitante) | `/esqueci-minha-senha` | a tela do [UC-36](UC-36-pedir-redefinicao-de-senha.md), sem pedir login | RF-32 / CA-1, RF-29 / CA-1 |
| "Entrar" (só visitante; `/gate` da Fase 6) | `/entrar` | a tela do [UC-03](UC-03-entrar.md) | RF-32 / CA-4 |
| "Criar conta" (só visitante; Fase 6) | `/cadastro` | a tela do [UC-01](UC-01-cadastrar-cidadao.md), sem pedir login | RF-32 / CA-4 |

| Chegada com fragmento (Fase 6) | O que acontece | Critério |
|---|---|---|
| `/ajuda#email-ou-data-errados`, pelo link "veja o que fazer na Ajuda": das dicas de "E-mail" e de "Data de nascimento" de "Meus dados" ([UC-06](UC-06-editar-proprios-dados.md)), para `CIDADAO` e `ORGANIZACAO`, e do e-mail conferido do login depois do cadastro ([UC-03](UC-03-entrar.md)), para o visitante | a `AjudaPage` lê `useLocation().hash` e põe o foco, uma vez por chegada, no título do caso "Cadastrei o e-mail ou a data de nascimento errados", que tem o `id` `email-ou-data-errados` e `tabindex="-1"`, o que o traz à vista; com a sessão ainda desconhecida, o foco vai ao título quando o caso aparece. O link não leva `state.focarTitulo`, para o foco não ir ao título da página | RF-05 / CA-12, RF-01 / CA-14, RF-03 / CA-10, RF-32 / CA-6 |
| o mesmo endereço aberto pelo `ADMIN`, que não tem o caso, ou outro fragmento | o foco não se move, e nenhuma mensagem de erro aparece | RF-05 / CA-12 |

| Onde | O que mostra | Critério |
|---|---|---|
| `Footer`, com ou sem sessão | link "Ajuda" para `/ajuda` | RF-32 / CA-1 |
| `AjudaPage`, sem pedir login | título "Ajuda" (`h1`) e os grupos e casos do perfil, com os textos exatos da tabela do [RF-32](../../02-requisitos.md#rf-32); nenhum campo de formulário, nenhum botão de envio, nenhuma requisição própria à API | RF-32 / CA-1, CA-4 |
| Com `CONTATO_EMAIL=equipe@tsugira.exemplo` no build | "E-mail da equipe:" seguido do link "equipe@tsugira.exemplo" com `href="mailto:equipe@tsugira.exemplo"`, logo abaixo do título "Escreva para a equipe" (enquanto a sessão carrega, abaixo do título da página) | RF-32 / CA-1, CA-4, CA-6, RS-27 |
| Sem `CONTATO_EMAIL` no build | "O e-mail da equipe ainda não está disponível. Enquanto isso, procure a organização ou o local onde você conheceu o Tsugira.", sem link `mailto:`, no mesmo lugar | RF-32 / CA-2 |
| Texto da página | não trata de saúde, esporte nem religião, não se dirige a menores de 18 anos e não pede senha nem documento; vale para os casos de todos os perfis | RF-32 / CA-3, RF-10 |
| Links de outras telas | a `LoginPage` (e-mail conferido, RF-01 / CA-14, PR 4, e RF-03 / CA-10, fatia 2), a `MinhaOrganizacaoPage` (organização rejeitada, RF-11 / CA-9, fatia 2) e a `EsqueciSenhaPage` (depois do 202, "Se o e-mail não chegar, veja a página Ajuda.", RF-29 / CA-2, fatia 6) levam a `/ajuda`; desde a Fase 6, o link da `LoginPage` e as dicas de "E-mail" e de "Data de nascimento" da `MeusDadosPage` levam a `/ajuda#email-ou-data-errados` (para o `ADMIN`, as dicas não têm link) | RF-01 / CA-14, RF-03 / CA-10, RF-11 / CA-9, RF-29 / CA-2, RF-05 / CA-12 |

Não há fluxo 400, 401, 403, 404 nem 409: o caso de uso não tem endpoint, e a rota fica fora do
`ProtectedRoute`. O teste de página monta a `AjudaPage` com e sem o valor de
`import.meta.env.CONTATO_EMAIL` (no Vitest, o valor é substituído no teste; conferir na documentação oficial da biblioteca
como) e, desde a etapa acesso-e-ajuda, com cada estado da sessão (carregando, visitante e os três
perfis). A prova de que o build não leva segredo é o passo do CI do RS-27, descrito em
[`05-arquitetura.md`](../../05-arquitetura.md#configuração).

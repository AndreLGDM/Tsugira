# UC-35 — Consultar Sobre o nome

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-28 (CA-1 a CA-5); RNF-02 (o revelar ao rolar não esconde conteúdo); RNF-10 (CA-14, o título da aba, fatia 2; o da página inicial só "Tsugira", publicação de teste) |
| Segurança | nenhum RS próprio: a rota é pública, não há endpoint, o texto é fixo no componente e o caminho não leva dado |
| Endpoint | nenhum (só frontend) |
| Perfil | público |
| Página | `SobreONomePage`, em `/sobre-o-nome`; a identidade aparece em `App`, `Navbar`, `HomePage` e `Footer`, com os componentes `Marca` e `FraseDestaque` |

A página conta de onde vem o nome Tsugira
([ADR-028](../../decisoes/ADR-028-nome-tsugira.md)) e **não cita ODS** (RF-28 / CA-3): a ligação
do nome com as ODS fica em [`01-visao.md`](../../01-visao.md) e no ADR-028. A marca **TSUGIRA** é
o componente `Marca`, com os trechos "TSUGI" e "RA" separados pelo fio dourado (RF-28 / CA-1), e
a frase de destaque é o `FraseDestaque`
([componentes](../classes.md#componentes-reutilizáveis)); eles não são participantes do diagrama
porque são parte da tela de quem os usa. A página é **estática**: o texto está no próprio
componente, e a página não usa serviço nem `apiClient`. Por isso o diagrama só tem participantes
do frontend, sem controller, service, repository nem `MySQL`. A única chamada de rede ao abrir a
aplicação é a recuperação da sessão pelo `SessaoProvider`
([UC-05](UC-05-consultar-proprios-dados.md)), que já existe e não muda: se ela falha, por 401 ou
porque a API está fora do ar, a pessoa navega como visitante, sem mensagem de erro. Abrir
`/sobre-o-nome` direto pelo endereço segue o mesmo caminho, sem passar pela `HomePage`. O último
bloco do diagrama é o [revelar ao rolar](#revelar-ao-rolar), que acontece só no navegador: o texto
inteiro já está no documento antes dele.

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant APP as App
    participant SP as SessaoProvider
    participant A as apiClient
    participant N as Navbar
    participant H as HomePage
    participant F as Footer
    participant P as SobreONomePage
    U->>APP: abre a página inicial "/"
    APP->>SP: carrega a aplicação
    SP->>A: get("/api/usuarios/eu")
    alt API fora do ar
        A-->>SP: falha de rede
        SP-->>N: sem usuário, sem mensagem de erro
    else sem sessão
        A-->>SP: erro 401
        SP-->>N: sem usuário
    else sessão de CIDADAO, ORGANIZACAO ou ADMIN
        A-->>SP: usuário
        SP-->>N: usuário
    end
    N-->>U: marca "TSUGIRA" (Marca), "A reconstrução de uma sociedade mais justa." e o link "Sobre o nome"
    APP->>H: rota "/"
    H-->>U: título da aba "Tsugira", marca "TSUGIRA" (Marca) e a frase de destaque (FraseDestaque)
    F-->>U: link "Sobre o nome"
    U->>F: escolhe "Sobre o nome"
    F->>APP: navega para "/sobre-o-nome"
    APP->>P: rota "/sobre-o-nome", fora do ProtectedRoute
    Note over P: não chama serviço nem apiClient
    P-->>U: título da aba "Sobre o nome · Tsugira", título "Sobre o nome", FraseDestaque, seções "Tsugi", "Ra" e "Reconstruir sem esconder" e o fechamento com a Marca e o slogan
    alt navegador sem IntersectionObserver
        Note over P: não põe data-pronto, e nada é escondido
    else navegador com IntersectionObserver
        Note over P: observa cada elemento com data-revelar e põe data-pronto na raiz
        U->>P: rola a página
        Note over P: quem entra na tela recebe data-visivel="true" e sai da observação
        P-->>U: a seção se encaixa, só com movimento permitido
    end
```

| Onde | O que mostra | Critério |
|---|---|---|
| Título da aba da página inicial, definido pela `HomePage` desde a fatia 2 (antes, pelo `App`). **Publicação de teste (decisão do usuário em 2026-12-05):** sem slogan nem travessão; o `frontend/index.html` tem `<title>Tsugira</title>`, que vale até o React carregar, e o React 19 põe o `<title>` da tela antes dele (na fatia 2, o `<title>` estático tinha saído) | "Tsugira" (antes, "Tsugira — A reconstrução de uma sociedade mais justa.") | RF-28 / CA-1, RNF-10 / CA-14 |
| Título da aba em `/sobre-o-nome`, definido pela `SobreONomePage` (fatia 2) | "Sobre o nome · Tsugira" | RNF-10 / CA-14 |
| `Navbar`, com ou sem sessão | a marca "TSUGIRA" (`Marca`, dentro do link para `/`), com "TSUGI" e "RA" separados pelo fio dourado, "A reconstrução de uma sociedade mais justa." e o link "Sobre o nome" para `/sobre-o-nome` | RF-28 / CA-1, CA-4, CA-5 |
| `HomePage`, dentro do `main` do `App` | a marca "TSUGIRA" (`Marca`, com os mesmos trechos) e "Não podemos construir uma sociedade justa ignorando as rupturas que existem nela." (`FraseDestaque`) | RF-28 / CA-2 |
| `Footer`, com ou sem sessão | link "Sobre o nome" para `/sobre-o-nome` | RF-28 / CA-3, CA-4 |
| `SobreONomePage`, sem pedir login | título "Sobre o nome" (`h1`); a mesma frase de destaque (`FraseDestaque`); os títulos de seção (`h2`) "Tsugi", "Ra" e "Reconstruir sem esconder", cada um com o texto exato da tabela do [RF-28](../../02-requisitos.md#rf-28); o fechamento, com a marca "TSUGIRA" (`Marca`, com os mesmos trechos) e, abaixo, "A reconstrução de uma sociedade mais justa."; nenhum texto da página contém "ODS" | RF-28 / CA-3, CA-4 |
| `SobreONomePage`, com a API fora do ar | o mesmo conteúdo, completo, sem mensagem de erro | RF-28 / CA-5 |
| `SobreONomePage`, sem `IntersectionObserver` ou com `prefers-reduced-motion: reduce` | o mesmo conteúdo, completo, sem nada escondido e sem animação | RF-28 / CA-5; RNF-02 |

### Revelar ao rolar

As três seções e o fechamento da `SobreONomePage` levam o atributo `data-revelar`. Um
`useLayoutEffect` cria um `IntersectionObserver` nativo, sem biblioteca e sem chamada de API, com
as opções `threshold: 0` e `rootMargin: '0px 0px -15% 0px'`; observa cada elemento com
`data-revelar` e põe `data-pronto="true"` na raiz da página. O elemento que entra na tela recebe
`data-visivel="true"` e sai da observação (`unobserve`); ao desmontar a página, o efeito chama
`disconnect`.

Os atributos só marcam o estado: quem esconde e revela é o CSS da página, pela regra de
[movimento reduzido](../../05-arquitetura.md#frontend). O estado escondido só existe dentro de
`@media (prefers-reduced-motion: no-preference)` e sob `data-pronto`, para o que ainda não tem
`data-visivel`. Por isso nada fica escondido em navegador sem `IntersectionObserver` (o efeito sai
sem pôr `data-pronto`) nem com `prefers-reduced-motion: reduce` (os atributos são postos do mesmo
jeito, mas a consulta não vale): nos dois casos o conteúdo aparece completo (RF-28 / CA-5,
RNF-02). O texto está sempre no documento: o revelar muda só a aparência.

O leitor de tela ouve só "Tsugira" onde a tela mostra "TSUGIRA": o `Marca` tem `role="img"` e
`aria-label="Tsugira"`, e o fio dourado entre os trechos "TSUGI" e "RA" é decorativo, com
`aria-hidden="true"` e sem texto próprio (RF-28 / CA-1). A composição é a mesma no `Navbar`, na
`HomePage` e no fechamento da `SobreONomePage`, porque os três usam o mesmo componente. No título
da aba e no meio de um texto, o nome continua "Tsugira".

Não há fluxo 400, 401, 403, 404 nem 409: o caso de uso não tem endpoint, e a rota fica fora do
`ProtectedRoute`, então nenhum perfil é exigido. Libra entra só como a balança, símbolo da
justiça, sem astrologia nem religião (RF-10).

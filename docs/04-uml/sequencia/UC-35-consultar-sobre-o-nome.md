# UC-35 — Consultar Sobre o nome

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-28 (CA-1 a CA-5) |
| Segurança | nenhum RS próprio: a rota é pública, não há endpoint, o texto é fixo no componente e o caminho não leva dado |
| Endpoint | nenhum (só frontend) |
| Perfil | público |
| Página | `SobreONomePage`, em `/sobre-o-nome`; a identidade aparece em `App`, `Navbar`, `HomePage` e `Footer` |

A página conta de onde vem o nome Tsugira
([ADR-028](../../decisoes/ADR-028-nome-tsugira.md)). É **estática**: o texto está no próprio
componente, e a página não usa serviço nem `apiClient`. Por isso o diagrama só tem participantes
do frontend, sem controller, service, repository nem `MySQL`. A única chamada de rede ao abrir a
aplicação é a recuperação da sessão pelo `SessaoProvider`
([UC-05](UC-05-consultar-proprios-dados.md)), que já existe e não muda: se ela falha, por 401 ou
porque a API está fora do ar, a pessoa navega como visitante, sem mensagem de erro. Abrir
`/sobre-o-nome` direto pelo endereço segue o mesmo caminho, sem passar pela `HomePage`.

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
    APP-->>U: título da aba "Tsugira — A reconstrução de uma sociedade mais justa."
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
    N-->>U: "Tsugira", "A reconstrução de uma sociedade mais justa." e o link "Sobre o nome"
    APP->>H: rota "/"
    H-->>U: "Não podemos construir uma sociedade justa ignorando as rupturas que existem nela."
    F-->>U: link "Sobre o nome"
    U->>F: escolhe "Sobre o nome"
    F->>APP: navega para "/sobre-o-nome"
    APP->>P: rota "/sobre-o-nome", fora do ProtectedRoute
    Note over P: não chama serviço nem apiClient
    P-->>U: título "Sobre o nome", a frase de destaque e os textos sobre Kintsugi, Libra, ODS 5 e ODS 10
```

| Onde | O que mostra | Critério |
|---|---|---|
| Título da aba, definido pelo `App` (o `<title>` de `frontend/index.html` leva o mesmo texto) | "Tsugira — A reconstrução de uma sociedade mais justa." | RF-28 / CA-1 |
| `Navbar`, com ou sem sessão | "Tsugira", "A reconstrução de uma sociedade mais justa." e o link "Sobre o nome" para `/sobre-o-nome` | RF-28 / CA-1, CA-4, CA-5 |
| `HomePage`, dentro do `main` do `App` | "Não podemos construir uma sociedade justa ignorando as rupturas que existem nela." | RF-28 / CA-2 |
| `Footer`, com ou sem sessão | link "Sobre o nome" para `/sobre-o-nome` | RF-28 / CA-3, CA-4 |
| `SobreONomePage`, sem pedir login | título "Sobre o nome", a mesma frase de destaque e textos que citam "Kintsugi", "Libra", "ODS 5" e "ODS 10" | RF-28 / CA-3, CA-4 |
| `SobreONomePage`, com a API fora do ar | o mesmo conteúdo, completo, sem mensagem de erro | RF-28 / CA-5 |

Não há fluxo 400, 401, 403, 404 nem 409: o caso de uso não tem endpoint, e a rota fica fora do
`ProtectedRoute`, então nenhum perfil é exigido. Libra entra só como a balança, símbolo da
justiça, sem astrologia nem religião (RF-10).

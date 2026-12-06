# UC-38 — Consultar Como funciona

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-30 (CA-1 a CA-3, CA-5 e CA-6; o CA-4, o link no conteúdo da página inicial, foi removido em 2026-12-05; o CA-6, o link de cadastro só para o visitante, entrou na etapa acesso-e-ajuda) |
| Segurança | nenhum RS próprio: a rota é pública, não há endpoint, o texto é fixo no componente e o caminho não leva dado |
| Endpoint | nenhum (só frontend) |
| Perfil | público |
| Página | `ComoFuncionaPage`, em `/como-funciona`; o link "Como funciona" fica só no `Footer` |
| Fatia | 6 |

**Ajustes de interface (escopo pedido pelo usuário e item 7 de
[`cenarios/ajustes-de-interface.md`](../../cenarios/ajustes-de-interface.md), em 2026-12-05; só
apresentação, sem chamada).** O link "Como funciona" saiu do conteúdo principal da
`HomePage` (RF-30 / CA-4 removido) e fica só no `Footer`; o resto do caso de uso não muda.

**Fatia 6 (item 16 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do usuário em
2026-12-04; RF-30 / CA-5; só texto, sem chamada).** A seção "Cuidados" traz "O Tsugira só envia
e-mail quando você pede um link de nova senha e nunca pede senha, pagamento ou foto de documento."
e "A análise da equipe não garante a oportunidade; avise a equipe pela página Ajuda.". Cada seção
tem exatamente um link para o próximo passo: "Buscar oportunidades", para `/oportunidades`;
"Cadastrar uma organização", para o cadastro de organização; e "Ajuda", para `/ajuda`, dentro da
última frase de "Cuidados".

A página explica em poucos passos como buscar, se inscrever e publicar. É **estática**, como a
"Sobre o nome" ([UC-35](UC-35-consultar-sobre-o-nome.md)): o texto está no próprio componente, e
a página não usa serviço nem `apiClient`. Por isso o diagrama só tem participantes do frontend,
sem controller, service, repository nem `MySQL`. A única chamada de rede ao abrir a aplicação é a
recuperação da sessão pelo `SessaoProvider` ([UC-05](UC-05-consultar-proprios-dados.md)), que não
muda: se ela falha, por 401 ou porque a API está fora do ar, o conteúdo aparece do mesmo jeito.

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant APP as App
    participant SP as SessaoProvider
    participant A as apiClient
    participant F as Footer
    participant P as ComoFuncionaPage
    U->>APP: abre qualquer página
    APP->>SP: carrega a aplicação
    SP->>A: get("/api/usuarios/eu")
    alt API fora do ar
        A-->>SP: falha de rede, sem mensagem de erro
    else sem sessão
        A-->>SP: erro 401
    else sessão de CIDADAO, ORGANIZACAO ou ADMIN
        A-->>SP: usuário
    end
    F-->>U: link "Como funciona", só no rodapé (RF-30 / CA-1)
    U->>F: escolhe "Como funciona"
    F->>APP: navega para "/como-funciona"
    APP->>P: rota "/como-funciona", fora do ProtectedRoute
    Note over P: não chama serviço nem apiClient
    P-->>U: título "Como funciona" e as três seções, com os seus passos
```

| Onde | O que mostra | Critério |
|---|---|---|
| `Footer`, com ou sem sessão | link "Como funciona" para `/como-funciona` | RF-30 / CA-1 |
| `HomePage`, no `main` | nenhum link "Como funciona" (desde 2026-12-05; antes, o link repetia o do rodapé) | RF-30 / CA-4, removido |
| `ComoFuncionaPage`, sem pedir login | título "Como funciona" (`h1`) e as seções (`h2`) "Para quem procura uma oportunidade", "Para organizações" e "Cuidados", cada uma com os passos da tabela do [RF-30](../../02-requisitos.md#rf-30) | RF-30 / CA-1 |
| `ComoFuncionaPage`, com a API fora do ar ou com sessão de qualquer perfil | o mesmo conteúdo, completo, sem mensagem de erro, salvo o link "Cadastrar uma organização" (linha abaixo) | RF-30 / CA-2 |
| Seção "Para organizações", conforme a sessão (etapa acesso-e-ajuda, 2026-12-06; só apresentação, sem chamada e sem mudança no diagrama) | a página lê `usuario` e `carregando` de `useSessao()`: para o visitante, o link "Cadastrar uma organização"; para quem entrou (`CIDADAO`, `ORGANIZACAO` ou `ADMIN`), no lugar dele, a frase "Para cadastrar uma organização, saia da sua conta e crie outra com outro e-mail.", sem link; enquanto a sessão não é conhecida, nem o link nem a frase. Com sessão, o link levaria à página inicial, pela `RotaDeVisitante` ([UC-02](UC-02-cadastrar-organizacao.md)) | RF-30 / CA-5, CA-6 |
| Texto da página | não trata de saúde, esporte nem religião nem se dirige a menores de 18 anos | RF-30 / CA-3, RF-10 |

O texto final de cada passo é aprovado pelo usuário no PR da fatia 6; os títulos e os passos da
tabela do RF-30 são o que os testes conferem. Não há fluxo 400, 401, 403, 404 nem 409: o caso de
uso não tem endpoint, e a rota fica fora do `ProtectedRoute`.

# UC-43 — Consultar o histórico de decisões da organização

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-08 (CA-17, CA-18, CA-24, CA-33; CA-25 e CA-32, só na tela), RF-27 (CA-6, a exceção do ADR-036); RNF-10 (CA-5, CA-6, CA-8, CA-14, CA-16), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-15, RS-20, RS-22, RS-26, RS-32, RS-33 |
| Endpoint | `GET /api/organizacoes/{id}/decisoes` |
| Perfil | `ADMIN` |
| Página | `HistoricoOrganizacaoPage` |

O `ADMIN` lê o histórico de aprovações e rejeições de uma organização, do registro mais recente ao
mais antigo; com a mesma data e hora, o gravado por último vem primeiro (fatia 2, decisão do
usuário em 2026-12-03; RS-15, AU-1 a AU-5). É só leitura: nenhuma operação altera nem apaga
registro, e o caminho não tem `POST`, `PUT` nem `DELETE`. A lista não é paginada, e a ordem é
fixa no servidor: `page`, `size` e `sort` enviados são ignorados (RS-26). De quem decidiu, a
resposta traz só o nome (RS-22). `CIDADAO` e `ORGANIZACAO`, inclusive a organização dona do
histórico, recebem 403 (RS-10).

Cenários da fatia 2 (decisão do usuário em 2026-12-03). Cada registro traz também a **cópia** de
nome, descrição, cidade, UF e link da organização no momento da decisão (RF-08 / CA-24): é o que
mostra o que o `ADMIN` tinha diante de si, mesmo que o perfil tenha sido editado depois. O
registro gravado antes da cópia volta sem ela (CN-2). E o histórico continua legível depois que o
responsável exclui a conta: a resposta é 200 também para a organização sem responsável, sem nome
nem e-mail dele (RF-08 / CA-33;
[ADR-036](../../decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md), exceção ao RF-27 /
CA-6). A chamada e os métodos não mudaram: o 404 já era só do id que não existe.

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as HistoricoOrganizacaoPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant RD as DecisaoOrganizacaoRepository
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: escolhe Ver histórico em uma organização da lista
    P->>A: get("/api/organizacoes/{id}/decisoes")
    A->>SEG: GET /api/organizacoes/{id}/decisoes
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN, inclusive a organização dona do histórico (RS-10, RS-15)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listarDecisoes(id)
        C->>S: listarDecisoes(id)
        S->>RO: existsById(id)
        RO->>DB: SELECT organizacao WHERE id = ?
        alt a organização não existe
            S-->>C: NaoEncontradoException
            C-->>A: 404
            A-->>P: erro 404
            P-->>U: "Organização não encontrada." e o link "Voltar para Organizações"
        else a organização existe
            S->>RD: findByOrganizacaoIdOrderByDecididoEmDescIdDesc(id)
            RD->>DB: SELECT decisao_organizacao WHERE organizacao_id = ? ORDER BY decidido_em DESC, id DESC
            RD->>DB: SELECT decisao_conferencia das decisões lidas
            S->>RU: findAllById(autorIds)
            RU->>DB: SELECT usuario WHERE id IN (?)
            S-->>C: lista de DecisaoResponse
            C-->>A: 200 lista de DecisaoResponse
            A-->>P: decisões
            P-->>U: de cada decisão, Aprovada ou Rejeitada, a data e a hora, o nome de quem decidiu, as conferências e a observação, ou o motivo, e os dados analisados, como texto
        end
    end
```

`autorIds` são os `autorId` das decisões lidas, sem repetição; `findAllById` é o método herdado de
`JpaRepository`, e o service só usa o `nome` de cada `Usuario` devolvido. Sem decisões, a lista
vem vazia e `findAllById` não consulta o banco. As conferências são lidas da tabela filha dentro
da mesma transação de leitura do service.

| Resposta | Quando | Critério |
|---|---|---|
| 200 | lista de `DecisaoResponse`, da decisão mais recente à mais antiga: `decisao`, `decididoEm`, `autorNome`, `conferencias`, `observacao`, `motivo` e a cópia `nome`, `descricao`, `cidade`, `uf` e `link`. A aprovação traz as conferências e a observação; a rejeição, o motivo; a aprovação gravada antes da regra das conferências vem com `conferencias` vazia e `observacao` nula (AU-4), e o registro gravado antes da cópia, com os cinco campos da cópia nulos (CN-2). Organização sem decisões: lista vazia, também com 200 | RF-08 / CA-17, CA-24, RS-15, RS-22, RS-26 |
| 200 | organização cujo responsável excluiu a conta: os mesmos registros, sem nome nem e-mail do responsável | RF-08 / CA-33, RF-27 / CA-6, RS-15, RS-32, ADR-036 |
| 400, sem `campos` | `id` que não é número | RS-23 |
| 401 | sem sessão ou sessão inválida; o corpo não traz nenhuma decisão | RF-08 / CA-18, RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`, inclusive o responsável pela própria organização; o corpo não traz nenhuma decisão | RF-08 / CA-18, RS-10, RS-15 |
| 404 | identificador de organização que não existe | RF-08 / CA-17, RS-15 |
| 405 | `POST`, `PUT` ou `DELETE` em `/api/organizacoes/{id}/decisoes`, com a sessão do `ADMIN` e o token CSRF: o caminho não tem operação de escrita, e os registros ficam como estavam. Sem o token CSRF, 403 (RS-08); sem sessão, 401; com outro perfil, 403 | RF-08 / CA-18, RS-15 (AU-2) |

A resposta não tem id, e-mail, perfil nem situação de quem decidiu, nem dado do responsável pela
organização (RS-22). O 404 vale para o identificador que não existe na tabela `organizacao`: a
organização cujo responsável excluiu a conta continua existindo
([ADR-014](../../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)) e o histórico dela
continua legível pelo `ADMIN`, porque o registro de auditoria não é apagado na exclusão da conta
(RS-15, RS-32, ADR-036). Ela não aparece na lista ([UC-25](UC-25-listar-organizacoes.md)); até a
fatia 6, que traz o filtro "Conta excluída", o histórico dela só é alcançado pelo endereço. A
cópia é dado da organização, não do responsável: o e-mail que o `ADMIN` vê na análise
([UC-44](UC-44-consultar-analise-da-organizacao.md)) nunca é copiado para o histórico (RS-30).

Na tela (`HistoricoOrganizacaoPage`, rota `/admin/organizacoes/:id/historico`, atrás do
`ProtectedRoute` com o perfil `ADMIN`; fatia 2). A página lê o `id` do endereço e faz a chamada
ao montar:

| Regra | Como | Critério |
|---|---|---|
| Entrada | a ação "Ver histórico" de cada organização da lista ([UC-25](UC-25-listar-organizacoes.md)), no cartão e na linha da tabela: um `Link` para `/admin/organizacoes/{id}/historico`, que leva o nome da organização em `state.nome` e, desde a Fase 6, o `status` dela em `state.status` | RF-08 / CA-17, CA-25 |
| Título e nome da organização | título "Histórico de decisões" e título da aba "Histórico de decisões · Tsugira". Com `state.nome` no estado da navegação, a página mostra o nome da organização abaixo do título, como texto; aberta pelo endereço ou em outra aba, sem `state.nome`, mostra só o título. Não há chamada nem endpoint para buscar o nome | RNF-10 / CA-14, RS-20 |
| Organização rejeitada (Fase 6, item 1 de [`cenarios/fase-6.md`](../../cenarios/fase-6.md); só apresentação) | com `state.status` igual a `REJEITADA` no estado da navegação (posto só pelo "Ver histórico" da lista), a página mostra, logo abaixo do nome da organização, "Ela volta para análise se a organização corrigir os dados.", a frase que saiu da lista ([UC-25](UC-25-listar-organizacoes.md)). Com outro status, ou aberta pelo endereço ou em outra aba (sem `state.status`), a frase não aparece, e a rejeição continua na lista de decisões, com a data e o motivo. O valor só escolhe se a frase aparece: nunca é mostrado, não vai à API e não muda a chamada | RF-08 / CA-25 |
| Cada decisão | uma lista ordenada (`<ol>`), na ordem da resposta, um item por decisão. Cada item tem um título no formato "Aprovada em 01/12/2026 às 10:30, por Carla Mendes" ou "Rejeitada em 25/11/2026 às 14:15, por Bruno Lima" (`STATUS_ORGANIZACAO`, `formatarData` e `autorNome`), as conferências numa lista (`<ul>`) com os textos de `CONFERENCIA_APROVACAO`, na ordem desse objeto, e a observação; na rejeição, o motivo. Tudo exibido como texto, nunca como HTML | RF-08 / CA-17, RNF-10 / CA-5, CA-6, RS-20 |
| Dados analisados | em cada decisão que tem a cópia (`nome` não nulo), o bloco "Dados analisados": nome, descrição, cidade e UF e link, como estavam gravados na decisão. Tudo como texto, e **o link não é clicável**: é o registro do que foi analisado, e a página para onde ele leva pode ter mudado; sem link na cópia, "Sem link". No registro sem cópia, o bloco não aparece | RF-08 / CA-24, RS-15 (CN-2, CN-5), RS-20 |
| Só leitura | a tela não tem ação de editar nem de remover registro; tem o link "Voltar para Organizações", para `/admin/organizacoes`. Voltar pelo botão do navegador reabre a lista com o filtro e a página em que estava, que ficam no endereço dela ([UC-25](UC-25-listar-organizacoes.md)) | RF-08 / CA-18, CA-32 |
| Carregando, vazio e erro | "Carregando..."; lista vazia, "Nenhuma decisão registrada ainda."; erro de rede, 5xx ou falta de resposta em 20 s, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo", que refaz a chamada | RF-08 / CA-17, RNF-10 / CA-8, CA-16 |
| Organização que não existe | com o 404 (ou o 400 do `id` que não é número), um `Alert` de erro com "Organização não encontrada." e o link "Voltar para Organizações", sem "Tentar de novo" | RF-08 / CA-17 |

O nome da organização, o status dela e o caminho da tela não são dado pessoal (RS-33). `state.nome`
e `state.status` ficam só no estado da navegação: não vão para o endereço nem para o armazenamento
do navegador.

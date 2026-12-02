# UC-22 — Listar as próprias inscrições

| | |
|---|---|
| Ator | Cidadão |
| Requisitos | RF-20 (CA-1 a CA-6), RF-16 (CA-3), RF-14 (CA-2), RF-18 (CA-1); RNF-10 (CA-5, CA-6, CA-8, CA-12), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-11, RS-22, RS-26 |
| Endpoint | `GET /api/inscricoes/minhas?oportunidadeId=&page=&size=` |
| Perfil | `CIDADAO` |
| Página | `MinhasInscricoesPage`; `OportunidadeDetalhePage`, com o filtro `oportunidadeId` |

CRUD 3, listar pelo cidadão. A consulta filtra sempre pelo usuário da sessão: a rota não recebe
id de pessoa (RS-11, caso c). Cada item traz o título da oportunidade, o nome da organização, a
data, o status, a mensagem e `oportunidadeDisponivel`, que é falso quando a oportunidade foi
removida ou a organização deixou de estar aprovada. O parâmetro opcional `oportunidadeId` reduz
a lista à inscrição da pessoa naquela oportunidade: é como a `OportunidadeDetalhePage` descobre
se mostra "Você já está inscrito nesta oportunidade." (RF-16 / CA-3), sem que o detalhe público
precise saber quem está logado
([ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md)).

```mermaid
sequenceDiagram
    actor U as Cidadão
    participant P as MinhasInscricoesPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as InscricaoController
    participant S as InscricaoService
    participant RI as InscricaoRepository
    participant DB as MySQL
    U->>P: abre Minhas inscrições
    P->>A: get("/api/inscricoes/minhas", parametros)
    A->>SEG: GET /api/inscricoes/minhas
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil ORGANIZACAO ou ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listarMinhas(oportunidadeId, usuarioId, pageable)
        C->>S: listarMinhas(oportunidadeId, usuarioId, pageable)
        alt sem o filtro oportunidadeId
            S->>RI: findByUsuarioId(usuarioId, pageable)
            RI->>DB: SELECT inscricao WHERE usuario_id = ?
        else com o filtro oportunidadeId
            S->>RI: findByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId, pageable)
            RI->>DB: SELECT inscricao WHERE usuario_id = ? AND oportunidade_id = ?
        end
        S-->>C: página de InscricaoResponse
        C-->>A: 200 página de InscricaoResponse
        A-->>P: página de inscrições
        alt lista vazia
            P-->>U: "Você ainda não se inscreveu em nenhuma oportunidade." e um atalho para a busca
        else há inscrições
            P-->>U: título, organização, data, status e mensagem de cada inscrição
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | só as inscrições do usuário da sessão | RF-20 / CA-1, CA-2, CA-4, RS-11 |
| 200 | com `oportunidadeId`: zero ou uma inscrição | RF-16 / CA-3 |
| 400 | `oportunidadeId` não numérico | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `ORGANIZACAO` ou `ADMIN` | RS-10 |

Com `oportunidadeDisponivel` falso, a página mostra "Oportunidade indisponível" e esconde a ação
de editar a mensagem; cancelar continua possível (RF-20 / CA-3, RF-14 / CA-2, RF-18 / CA-1). O
status aparece por extenso: "Pendente", "Aceita" ou "Recusada" (RF-20 / CA-4). `size` acima de
50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26).

Planejamento das lacunas (2026-12-02; fatia 5). O `InscricaoResponse` ganha `oportunidadeInicio`,
`oportunidadeLocal` e `oportunidadeModalidade`, lidos da oportunidade da inscrição; a chamada, a
consulta e os status não mudam. Com eles, a inscrição `ACEITA` em oportunidade disponível mostra
"Próximo passo: a organização pode entrar em contato pelo seu e-mail para combinar os detalhes.
Início em 10/01/2027 às 09:00, em Rua da Aurora, 100 — Boa Vista."; quando a modalidade é `ONLINE`,
o fim da frase é "Início em 10/01/2027 às 09:00, online." (RF-20 / CA-5). A data da inscrição
aparece em dd/mm/aaaa (RNF-10 / CA-5), e a lista segue os estados e a paginação do RNF-10 / CA-8 e
CA-12, com a página no endereço (`/minhas-inscricoes?pagina=2`, regra comum do
[UC-10](UC-10-buscar-oportunidades.md)).

Correções do portão de qualidade (2026-12-02; fatia 5). A inscrição `RECUSADA` mostra o status "Recusada" e
"Próximo passo: esta inscrição não foi aceita. Veja outras oportunidades na busca.", com o link
"Buscar oportunidades", que abre `/oportunidades` sem filtros (RF-20 / CA-6). Só tela: a resposta
já traz o `status`.

# UC-22 — Listar as próprias inscrições

| | |
|---|---|
| Ator | Cidadão |
| Requisitos | RF-20 (CA-1 a CA-9), RF-16 (CA-3, CA-11), RF-14 (CA-2), RF-18 (CA-1); RNF-10 (CA-5, CA-6, CA-8, CA-12), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-11, RS-14, RS-22, RS-26 |
| Endpoint | `GET /api/inscricoes/minhas?oportunidadeId=&page=&size=` |
| Perfil | `CIDADAO` |
| Página | `MinhasInscricoesPage`; `OportunidadeDetalhePage`, pelo componente `InscricaoNoDetalhe`, com o filtro `oportunidadeId` |

CRUD 3, listar pelo cidadão. A consulta filtra sempre pelo usuário da sessão: a rota não recebe
id de pessoa (RS-11, caso c). Cada item traz o título da oportunidade, o nome da organização, a
data, o status, a mensagem e `oportunidadeDisponivel`, que é falso quando a oportunidade foi
removida ou a organização deixou de estar aprovada. O parâmetro opcional `oportunidadeId` reduz
a lista à inscrição da pessoa naquela oportunidade: é como a `OportunidadeDetalhePage` descobre,
pelo componente `InscricaoNoDetalhe` ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)),
se mostra "Você já está inscrito nesta oportunidade." (RF-16 / CA-3), sem que o detalhe público
precise saber quem está logado
([ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md)).

**Fatia 5 (decisões do usuário em 2026-12-04 sobre
[`cenarios/fatia-5.md`](../../cenarios/fatia-5.md), itens 1, 3 e 18; RF-20 / CA-3, CA-7, CA-9).**
Três mudanças no contrato, sem mudar a rota, as assinaturas nem as consultas:

- **Oportunidade indisponível (item 1).** Com `oportunidadeDisponivel` falso, o
  `InscricaoResponse` vem com `oportunidadeInicio`, `oportunidadeLocal`, `oportunidadeModalidade`
  e `oportunidadeEditadaEm` **nulos**: a API deixa de entregar onde e quando ir a quem estava
  inscrito numa oportunidade removida ou de organização que deixou de estar aprovada (RS-14). O
  título e o nome da organização continuam vindo (RF-20 / CA-1). Vale em qualquer status.
- **Oportunidade editada depois da inscrição (item 3).** O `InscricaoResponse` ganha
  `oportunidadeEditadaEm`, lido de `Oportunidade.editadaEm` (nulo na nunca editada). A data da
  inscrição já vinha em `criadoEm`: a tela compara as duas e avisa quando a edição é posterior.
- **Ordem (item 18).** O service fixa `criadoEm` decrescente, com o `id` decrescente como
  desempate: a inscrição mais recente primeiro. A mudança de status pela organização não muda a
  ordem.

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
    U->>P: abre Minhas inscrições ou troca de página
    P->>A: get("/api/inscricoes/minhas", parametros)
    A->>SEG: GET /api/inscricoes/minhas
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil ORGANIZACAO ou ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listarMinhas(oportunidadeId, usuarioId, pageable)
        C->>S: listarMinhas(oportunidadeId, usuarioId, pageable)
        Note over S: descarta o sort do cliente e fixa a ordem criadoEm decrescente, id decrescente (RS-26)
        alt sem o filtro oportunidadeId
            S->>RI: findByUsuarioId(usuarioId, pageable)
            RI->>DB: SELECT inscricao WHERE usuario_id = ? ORDER BY criado_em DESC, id DESC
        else com o filtro oportunidadeId
            S->>RI: findByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId, pageable)
            RI->>DB: SELECT inscricao WHERE usuario_id = ? AND oportunidade_id = ?
        end
        Note over S: InscricaoResponse.de(inscricao), com início, local, modalidade e editadaEm nulos se a oportunidade está indisponível
        S-->>C: página de InscricaoResponse
        C-->>A: 200 página de InscricaoResponse
        A-->>P: página de inscrições
        alt lista vazia
            P-->>U: "Você ainda não se inscreveu em nenhuma oportunidade." e um atalho para a busca
        else há inscrições
            P-->>U: título, organização, data, status e mensagem de cada inscrição, da mais recente para a mais antiga
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | só as inscrições do usuário da sessão, da mais recente para a mais antiga | RF-20 / CA-1, CA-2, CA-4, CA-9; RS-11 |
| 200 | inscrição em oportunidade indisponível: `oportunidadeDisponivel` falso e `oportunidadeInicio`, `oportunidadeLocal`, `oportunidadeModalidade` e `oportunidadeEditadaEm` nulos | RF-20 / CA-3, RF-14 / CA-2, RF-18 / CA-1; RS-14 |
| 200 | inscrição em oportunidade disponível: os três dados da oportunidade e `oportunidadeEditadaEm` (nulo se nunca editada) | RF-20 / CA-5, CA-7 |
| 200 | com `oportunidadeId`: zero ou uma inscrição | RF-16 / CA-3, CA-11 |
| 400 | `oportunidadeId` não numérico | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `ORGANIZACAO` ou `ADMIN` | RS-10 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26): a ordem é sempre
`criadoEm` decrescente, com o `id` decrescente como desempate, também entre as páginas
(RF-20 / CA-9). A disponibilidade vem de `Oportunidade.estaDisponivel()`, e os quatro campos
nulos são regra do `InscricaoResponse.de(inscricao)`: valem em toda resposta que usa o DTO
(também no 201 do [UC-21](UC-21-inscrever-se.md) e no 200 do
[UC-23](UC-23-editar-mensagem-da-inscricao.md), em que a oportunidade está disponível).

O `InscricaoResponse` tem `oportunidadeInicio`, `oportunidadeLocal` e `oportunidadeModalidade`
desde o planejamento das lacunas (2026-12-02), para o próximo passo da inscrição aceita (RF-20 /
CA-5).

## Na tela

`MinhasInscricoesPage` (fatia 5), que mostra cada inscrição pelo componente `InscricaoNaLista`,
da pasta dela ([contrato](../classes.md#frontend-páginas-serviços-e-chamadas)); quem chama
`inscricaoService.listarMinhas(parametros)` continua sendo a página. Textos, janelas e foco são
apresentação; ficam aqui para os testes de página. Os textos são os de RF-20, revistos pelos
cenários.

| Regra | Como | Critério |
|---|---|---|
| Paginação | `parametros` leva só `page` (o `size` fica no padrão da API, 20). O `Pagination` compartilhado e a página no endereço (`/minhas-inscricoes?pagina=2`, regra comum do [UC-10](UC-10-buscar-oportunidades.md)); depois de "Próxima" ou "Anterior", o foco vai para o título da lista, com "Página N de M", e a tela rola até o início dela ([`classes.md`](../classes.md#componentes-reutilizáveis)) | RNF-10 / CA-12, RS-26 |
| Carregando, vazia e erro | "Carregando..."; "Você ainda não se inscreveu em nenhuma oportunidade.", com o atalho para a busca; erro de rede ou 5xx, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo" | RF-20 / CA-2, RNF-10 / CA-8 |
| Cada inscrição | o título como link para o detalhe ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)), com `state.minhasInscricoes`; o nome da organização; a data em dd/mm/aaaa; o status por extenso ("Pendente", "Aceita", "Recusada"); a mensagem, como texto (RS-20) | RF-20 / CA-1, CA-4; RF-16 / CA-13; RNF-10 / CA-5, CA-6 |
| Topo da lista | com pelo menos uma inscrição, o aviso fixo "A participação é gratuita. Desconfie de quem pedir pagamento, senha ou foto de documento." | RF-20 / CA-5 |
| Oportunidade indisponível | `oportunidadeDisponivel` falso: o título **sem link**, sem local, início nem modalidade, o aviso "Esta oportunidade saiu do Tsugira. Não vá ao local nem envie dinheiro ou documentos a quem falar em nome dela.", com o link "Buscar oportunidades" (`/oportunidades`, sem filtros), sem próximo passo e sem a ação de editar a mensagem; cancelar continua possível. Em qualquer status | RF-20 / CA-3, RF-14 / CA-2, RF-18 / CA-1 |
| Aceita, em oportunidade disponível | "Próximo passo: a organização vai responder para <e-mail>. Confira também a caixa de spam. Início em 10/01/2027 às 09:00, em Rua da Aurora, 100 — Boa Vista. A participação é gratuita. Desconfie de quem pedir pagamento, senha ou foto de documento."; com `oportunidadeModalidade` `ONLINE`, o trecho do início é "Início em 10/01/2027 às 09:00, online.". O e-mail é o da sessão (`SessaoProvider`), não vem nesta resposta | RF-20 / CA-5 |
| Recusada | "Próximo passo: esta inscrição não foi aceita. Veja outras oportunidades na busca. Se cancelar esta inscrição, a organização deixa de ver seu nome, seu e-mail e sua mensagem.", com o link "Buscar oportunidades" | RF-20 / CA-6 |
| Editada depois da inscrição | em oportunidade disponível, com `oportunidadeEditadaEm` posterior a `criadoEm`: "A organização atualizou esta oportunidade em 03/12/2026, depois da sua inscrição. Confira o início e o local."; com `oportunidadeEditadaEm` nulo ou anterior, o texto não aparece. A tela compara os dois textos da API como texto (no formato ISO, a ordem alfabética é a cronológica), sem `Date` nem fuso, como o `formatarData.js` | RF-20 / CA-7 |
| Pendente depois do início | `PENDENTE`, em oportunidade disponível, com `oportunidadeInicio` anterior ao momento atual: "A organização não respondeu e a oportunidade já começou. Veja outras oportunidades na busca.", com o link "Buscar oportunidades" | RF-20 / CA-8 |
| Editar a mensagem e cancelar | [UC-23](UC-23-editar-mensagem-da-inscricao.md) e [UC-24](UC-24-cancelar-inscricao.md) | RF-21, RF-22 |

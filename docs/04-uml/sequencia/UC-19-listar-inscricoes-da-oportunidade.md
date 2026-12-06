# UC-19 — Listar as inscrições de uma oportunidade

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-23 (CA-1 a CA-8), RF-13 (CA-8: a tela de edição lê `vagasPreenchidas`; CA-11: e `cidadeForaDaLista`); RNF-10 (CA-5, CA-6, CA-8, CA-12), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-11, RS-13, RS-20, RS-22, RS-26, RS-57 |
| Endpoint | `GET /api/inscricoes?oportunidadeId=&page=&size=` |
| Perfil | `ORGANIZACAO`, dona da oportunidade e com a organização `APROVADA` |
| Página | `InscricoesOportunidadePage`; também `OportunidadeFormPage`, na edição, só para ler `vagasPreenchidas` ([UC-17](UC-17-editar-oportunidade.md)) |

CRUD 3, listar pela organização. A organização vê de cada pessoa inscrita **só** nome, e-mail,
mensagem, data e status: o `InscritoResponse` não tem data de nascimento nem senha (RS-22,
RNF-04). O service confere que a oportunidade é da organização do usuário da sessão (RS-11,
caso b) e que a organização está `APROVADA` no banco: a rejeitada deixa de ler os inscritos, até
os das oportunidades que publicou antes (RS-13). No 403, a resposta não traz nome nem e-mail de
ninguém.

**Fatia 5 (decisões do usuário em 2026-12-04 sobre
[`cenarios/fatia-5.md`](../../cenarios/fatia-5.md), itens 16 e 18; RF-23 / CA-6, CA-7).** A
resposta deixa de ser a página sozinha e passa a ser o `InscricoesOportunidadeResponse`: `vagas`
(o total da oportunidade), `vagasPreenchidas` (as inscrições `ACEITA`, pela contagem que a trava
das vagas já usa, sem consulta nova) e `inscricoes`, a mesma página de `InscritoResponse` de
antes, no formato `PaginaResponse`. Com os dois números a tela escreve "2 de 30 vagas
preenchidas". A ordem é fixada pelo service: `criadoEm` crescente, com o `id` crescente como
desempate, ou seja, a ordem de chegada; aceitar ou recusar não muda a ordem, porque `criadoEm`
não muda. A `OportunidadeFormPage` usa a mesma chamada na edição, com
`{ oportunidadeId, size: 1 }`, só para saber se `vagasPreenchidas` é maior que zero e desativar
local, cidade, UF, início e modalidade ([UC-17](UC-17-editar-oportunidade.md), RF-13 / CA-8): por isso o
dado não precisa sair no detalhe público (RS-22).

**Cidade pela lista do IBGE (2026-12-06; RS-57, RF-13 / CA-11; decisão do contrato).** O
`InscricoesOportunidadeResponse` ganha `cidadeForaDaLista`, de `Oportunidade.cidadeForaDaLista()`
(cidade preenchida e `codigoIbge` nulo), pela mesma razão de `vagasPreenchidas`: a tela de edição
precisa da marca **ao abrir**, o formulário é preenchido pelo detalhe público, que não pode
trazê-la (RF-15 / CA-19), e esta é a leitura, só da dona, que a edição já faz. A fábrica continua
`de(oportunidade, vagasPreenchidas, inscricoes)`, que já recebe a oportunidade: nenhuma consulta,
chamada nem assinatura nova. A `InscricoesOportunidadePage` não usa o campo.

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as InscricoesOportunidadePage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as InscricaoController
    participant S as InscricaoService
    participant ROP as OportunidadeRepository
    participant RI as InscricaoRepository
    participant DB as MySQL
    U->>P: abre as inscrições de uma oportunidade ou troca de página
    P->>A: get("/api/inscricoes", parametros)
    A->>SEG: GET /api/inscricoes?oportunidadeId=
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listarPorOportunidade(oportunidadeId, usuarioId, pageable)
        alt oportunidadeId ausente ou não numérico (RS-16)
            C-->>A: 400
        else parâmetro válido
            C->>S: listarPorOportunidade(oportunidadeId, usuarioId, pageable)
            S->>ROP: findByIdAndRemovidaFalse(oportunidadeId)
            ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false
            alt não existe ou foi removida
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else é de outra organização (RS-11)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else organização dona não está APROVADA (RS-13)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else sucesso
                Note over S: descarta o sort do cliente e fixa a ordem criadoEm crescente, id crescente (RS-26)
                S->>RI: findByOportunidadeId(oportunidadeId, pageable)
                RI->>DB: SELECT inscricao WHERE oportunidade_id = ? ORDER BY criado_em ASC, id ASC
                S->>RI: countByOportunidadeIdAndStatus(oportunidadeId, StatusInscricao.ACEITA)
                RI->>DB: SELECT COUNT inscricao WHERE oportunidade_id = ? AND status = ACEITA
                S-->>C: InscricoesOportunidadeResponse
                C-->>A: 200 InscricoesOportunidadeResponse
                A-->>P: vagas, vagasPreenchidas e a página de inscrições
                alt lista vazia
                    P-->>U: "Ainda não há inscrições nesta oportunidade."
                else há inscrições
                    P-->>U: "N de M vagas preenchidas" e nome, e-mail, mensagem, data e status de cada pessoa
                end
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | oportunidade própria de organização aprovada: `vagas`, `vagasPreenchidas` e, de cada pessoa, só nome, e-mail, mensagem, data e status, da inscrição mais antiga para a mais recente | RF-23 / CA-1, CA-3, CA-6, CA-7; RS-22 |
| 200 (cidade do IBGE) | a resposta traz também `cidadeForaDaLista`: `true` na oportunidade de dado antigo, com cidade e sem código, e `false` nas demais, inclusive na `ONLINE` sem cidade; o código não sai | RF-13 / CA-11, RS-22, RS-57 |
| 400 | `oportunidadeId` ausente ou inválido | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RS-10 |
| 403 | a oportunidade é de outra organização | RF-23 / CA-2, RS-11 |
| 403 | a organização dona está `PENDENTE` ou `REJEITADA` | RF-23 / CA-4, RS-13 |
| 404 | oportunidade removida, pela organização ou pelo `ADMIN`, ou inexistente | RF-23 / CA-5 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26): a ordem é sempre
`criadoEm` crescente, com o `id` crescente como desempate, também entre as páginas (RF-23 /
CA-7). `vagasPreenchidas` conta **todas** as inscrições `ACEITA` da oportunidade, não só as da
página, e vem também com a lista vazia (zero). A mensagem de cada inscrição é exibida como texto,
nunca como HTML (RS-20). Para a organização, a oportunidade removida deixa de existir: o 404 não
traz nome nem e-mail de ninguém (RF-23 / CA-5). O 403 e o 404 também não trazem `vagas` nem
`vagasPreenchidas`.

## Na tela

`InscricoesOportunidadePage` (fatia 5). Textos, janelas e foco são apresentação; ficam aqui para
os testes de página.

| Regra | Como | Critério |
|---|---|---|
| Paginação | `parametros` leva `oportunidadeId` (o `:id` da rota) e `page`; o `size` fica no padrão da API, 20. O `Pagination` compartilhado e a página no endereço (`/minhas-oportunidades/:id/inscricoes?pagina=2`, regra comum do [UC-10](UC-10-buscar-oportunidades.md)); depois de "Próxima" ou "Anterior", o foco vai para o título da lista, com "Página N de M", e a tela rola até o início dela ([`classes.md`](../classes.md#componentes-reutilizáveis)) | RNF-10 / CA-12, RS-26 |
| Topo da lista | "2 de 30 vagas preenchidas", com `vagasPreenchidas` e `vagas` da resposta, e o aviso fixo "Nome, e-mail e mensagem são informados por quem se inscreve. O Tsugira não confirma o e-mail e nunca pede sua senha." | RF-23 / CA-6 |
| Depois de aceitar ou recusar | a página pede a lista de novo, na mesma página ([UC-20](UC-20-alterar-status-da-inscricao.md)): o texto das vagas e o status vêm da resposta nova, sem recarregar a tela, e a ordem não muda | RF-23 / CA-6, CA-7 |
| Carregando, vazia e erro | "Carregando..."; "Ainda não há inscrições nesta oportunidade."; erro de rede ou 5xx, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo" | RF-23 / CA-3, RNF-10 / CA-8 |
| Data e status | a data da inscrição em dd/mm/aaaa (`formatarData.js`) e o status com o texto de `STATUS_INSCRICAO` | RNF-10 / CA-5, CA-6 |
| Acesso | o link para esta tela fica no cartão de "Minhas oportunidades" e não aparece com a organização fora de `APROVADA` (a `MinhasOportunidadesPage` já lê o status, [UC-16](UC-16-listar-minhas-oportunidades.md)); pelo endereço, vale o 403 da API | RF-23 / CA-8, RS-13 |

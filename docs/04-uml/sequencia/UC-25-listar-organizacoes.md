# UC-25 — Listar organizações

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-08 (CA-1, CA-6, CA-24, CA-25, CA-33, CA-40; CA-10 a CA-12, CA-22, CA-27, CA-31, CA-32, CA-36, e a entrada de CA-17 e de CA-19, só na tela), RF-27 (CA-6); RNF-09 (CA-2) e RNF-10 (CA-5, CA-6, CA-8, CA-12, CA-16), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-16, RS-20, RS-21, RS-22, RS-26, RS-48, RS-52, RS-57 |
| Endpoint | `GET /api/organizacoes?status=&contaExcluida=&page=&size=` |
| Perfil | `ADMIN` |
| Página | `AdminOrganizacoesPage` |

**Cidade pela lista do IBGE (2026-12-06; RS-48, RS-57; RF-08 / CA-40).** Cada
`OrganizacaoResponse` da página traz `cidadeForaDaLista`, calculada no servidor por
`Organizacao.cidadeForaDaLista()` (cidade preenchida e `codigoIbge` nulo), nunca lida do pedido;
o código do IBGE não sai na resposta. Com a marca verdadeira, a linha (ou o cartão) mostra "Cidade
fora da lista do IBGE." junto da cidade e da UF, como texto (RS-20). É aviso: não muda o status,
não impede aprovar nem rejeitar, e nenhuma operação do `ADMIN` recebe ou altera cidade, UF ou
código. Com a marca falsa, nada aparece: nem selo, nem "verificada". Nenhuma chamada, consulta nem
assinatura muda.

O `ADMIN` vê a fila de análise, com filtro opcional de status. A resposta traz só os dados da
organização (nome, descrição, cidade, UF, link, status e data de cadastro), nenhum do
responsável (RS-22): o e-mail dele só sai na consulta de análise
([UC-44](UC-44-consultar-analise-da-organizacao.md)). A organização cujo responsável excluiu a
conta não tem mais usuário e não aparece (RF-27 / CA-6,
[ADR-014](../../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)). **Fatia 6:** o filtro
"Conta excluída", só para leitura, é o parâmetro `contaExcluida=true`, com o qual a lista traz
**só** as organizações sem responsável, em qualquer status (o `status` do pedido é ignorado), para
o `ADMIN` chegar ao histórico delas pela tela (RF-08 / CA-33,
[ADR-036](../../decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md)); sem o parâmetro,
ou com `false`, a lista é a de sempre. Também desde a fatia 6, cada item traz o `cnpj` da
organização, nulo quando ela não informou (RS-52: esta rota é só do `ADMIN`), e a tela muda as
ações: só a `PENDENTE` tem "Aprovar", e a `REJEITADA` fica só para consulta (RF-08 / CA-27,
CA-34). **Rodada 1 do `/gate` da fatia 6:** cada item traz também `contaExcluidaEm`, a data e a
hora em que o responsável excluiu a conta, de `Organizacao.contaExcluidaEm`, gravada pela
exclusão ([UC-08](UC-08-excluir-conta.md)); é nula em toda organização com responsável, então só
vem preenchida no filtro "Conta excluída". Não é dado do responsável (RS-22), e não há consulta
nova: a coluna vem na mesma leitura da organização.

Cenários da fatia 2 (decisão do usuário em 2026-12-03; RS-48). Cada item da lista traz também
`editadoEm`, a data da última edição do perfil pelo responsável, e `ultimaDecisao`, a decisão mais
recente da organização (só a decisão, a data e a hora e o motivo). É com os dois que a tela
escreve "Editada depois da aprovação em 28/11/2026" e, na `PENDENTE` que voltou da rejeição,
"Rejeitada antes em 25/11/2026. Motivo: …" (RF-08 / CA-24, CA-25). Para isso o service faz **uma**
consulta a mais por página, com os ids das organizações lidas. A lista não traz `versao` nem
conferências, observação ou autor.

**Fase 6 (item 1 de [`cenarios/fase-6.md`](../../cenarios/fase-6.md), decisão do usuário em
2026-12-06; RF-08 / CA-25 e CA-27; só na tela).** A organização `REJEITADA` passa a mostrar na
lista só o status "Rejeitada" e "Ver histórico": a data e o motivo da rejeição ficam no histórico
([UC-43](UC-43-consultar-historico-de-decisoes.md)), que já os mostra em cada decisão, e a frase
"Ela volta para análise se a organização corrigir os dados." passa para o topo dele. A `PENDENTE`
que voltou da rejeição **mantém** "Rejeitada antes em… Motivo: …", para o `ADMIN` não aprovar sem
conferir quem já foi rejeitada. A chamada, a resposta e os métodos não mudam: `ultimaDecisao`
continua vindo em todo item, e a tela só deixa de escrevê-la na `REJEITADA`. O link "Ver
histórico" passa a levar, além de `state.nome`, o status do item em `state.status`.

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminOrganizacoesPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant RD as DecisaoOrganizacaoRepository
    participant DB as MySQL
    U->>P: abre a lista de organizações (sem status no endereço, com o filtro "Pendente"), escolhe o filtro de status ou troca de página
    P->>A: get("/api/organizacoes", parametros)
    A->>SEG: GET /api/organizacoes
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listar(status, contaExcluida, pageable)
        alt status fora da lista, ou contaExcluida que não é true nem false (RS-16)
            C-->>A: 400
        else filtro válido
            C->>S: listar(status, contaExcluida, pageable)
            alt contaExcluida verdadeiro (RF-08 / CA-33)
                S->>RO: findByUsuarioIsNull(pageable)
                RO->>DB: SELECT organizacao WHERE usuario_id IS NULL
            else sem o filtro de status
                S->>RO: findByUsuarioIsNotNull(pageable)
                RO->>DB: SELECT organizacao WHERE usuario_id IS NOT NULL
            else com o filtro de status
                S->>RO: findByStatusAndUsuarioIsNotNull(status, pageable)
                RO->>DB: SELECT organizacao WHERE status = ? AND usuario_id IS NOT NULL
            end
            S->>RD: buscarUltimasPorOrganizacao(organizacaoIds)
            RD->>DB: SELECT decisao_organizacao, a mais recente de cada organização da página
            S-->>C: página de OrganizacaoResponse
            C-->>A: 200 página de OrganizacaoResponse
            A-->>P: página de organizações
            P-->>U: nome, descrição, cidade, UF, link, status e data de cadastro, mais os avisos de edição depois da aprovação e, só na PENDENTE que voltou da rejeição, de rejeição anterior, ou, no filtro Conta excluída, a data de contaExcluidaEm no lugar do status
        end
    end
```

`organizacaoIds` são os ids das organizações da página lida; com a página vazia, o service não
faz a segunda consulta. `buscarUltimasPorOrganizacao` devolve no máximo uma decisão por
organização: a de `decididoEm` mais recente e, no empate, a de maior `id`, a mesma ordem do
histórico ([UC-43](UC-43-consultar-historico-de-decisoes.md)).

| Resposta | Quando | Critério |
|---|---|---|
| 200 | todas as organizações com responsável, ou só as do status pedido, cada uma com `editadoEm` (nulo se nunca foi editada) e `ultimaDecisao` (nula se nunca foi decidida); sem nenhuma, a página vem vazia, também com 200 | RF-08 / CA-1, CA-10, CA-11, CA-24, CA-25, RS-48 |
| 200 | com `contaExcluida=true`: só as organizações cujo responsável excluiu a conta, de qualquer status, com os mesmos campos e nenhum dado do responsável; o `status` do pedido não filtra. Cada item traz `contaExcluidaEm` com a data e a hora da exclusão (rodada 1 do `/gate`), nulo só na organização que ficou sem responsável antes da `V4_1`; sem o filtro, `contaExcluidaEm` vem sempre nulo | RF-08 / CA-33, RF-27 / CA-6, RS-22, RS-32 |
| 200 (cidade do IBGE) | a organização gravada com "Recif", `PE` e sem código vem com `cidadeForaDaLista: true`, e a que tem código, com `false`; nenhuma traz o código | RF-08 / CA-40, RS-22, RS-48, RS-57 |
| 400 | `status` fora de `PENDENTE`, `APROVADA` e `REJEITADA`, ou `contaExcluida` que não é `true` nem `false` | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-08 / CA-6, RS-10 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26). Nome, descrição e
link são exibidos como texto; o
link só vira link se começar com `https://` (RS-20, RS-21).

Na tela (`AdminOrganizacoesPage`, fatia 2). É a primeira lista paginada do projeto, onde nasce o
`Pagination`:

| Regra | Como | Critério |
|---|---|---|
| Filtro padrão e endereço (cenários da fatia 2) | o filtro e a página ficam no endereço desde a fatia 2 (`/admin/organizacoes?status=APROVADA&pagina=2`, com `page = pagina - 1`). **Sem `status` no endereço, o filtro mostra "Pendente"** e `parametros` leva `status` igual a `PENDENTE`; "Todos" fica no endereço como `status=TODOS`, valor só da tela, com o qual `parametros` não leva `status`; valor fora da lista vale como ausente. Voltar do histórico pelo botão voltar do navegador, recarregar ou abrir o endereço em outra aba traz o mesmo filtro e a mesma página | RF-08 / CA-31, CA-32, RNF-10 / CA-12 |
| Paginação | `parametros` leva `status` (se houver) e `page`; o `size` fica no padrão da API, 20. O `Pagination` mostra "Página 1 de 2", "Anterior" e "Próxima", desabilitados nas pontas, e não aparece com 20 itens ou menos; trocar de página mantém o filtro de status, e trocar o filtro volta à página 1 (regra comum, [UC-10](UC-10-buscar-oportunidades.md)) | RNF-10 / CA-12, RS-26 |
| Carregando e erro | "Carregando..."; erro de rede, 5xx ou falta de resposta em 20 s, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo" | RNF-10 / CA-8, CA-16 |
| Anúncio do total | a mesma região `role="status"` que anunciou "Carregando..." anuncia, ao terminar a carga: "3 organizações com status Pendente.", "1 organização com status Pendente.", "5 organizações no total." (filtro "Todos") ou a mensagem de lista vazia. O número é `totalElementos`, o total do filtro, não o da página | RF-08 / CA-31 |
| Status e data | status com o texto de tela ("Pendente", "Aprovada", "Rejeitada", de `textosDeLista.js`) e data de cadastro em dd/mm/aaaa | RNF-10 / CA-5, CA-6 |
| Lista vazia, filtro "Pendente" | "Nenhuma organização esperando análise. Escolha outro status para ver as já analisadas." | RF-08 / CA-10, RNF-10 / CA-8 |
| Lista vazia, filtro "Todos" | "Nenhuma organização se cadastrou ainda. Quando alguma se cadastrar, ela aparece aqui para você analisar." | RF-08 / CA-10, RNF-10 / CA-8 |
| Lista vazia, filtro "Aprovada" ou "Rejeitada" | "Nenhuma organização com esse status. Escolha outro status para ver as demais."; escolher outro status refaz a chamada com o novo `status` | RF-08 / CA-11, RNF-10 / CA-8 |
| Cartões abaixo de 768 px (decisão do usuário em 2026-12-03) | em largura menor que 768 px, cada organização aparece como um cartão, empilhado um abaixo do outro e não como linha de tabela, com os mesmos dados, avisos e ações; no cartão, a descrição aparece resumida em até 3 linhas, pelo CSS (`line-clamp`), e, quando tem mais de 160 caracteres, com o botão "Ver descrição completa" (`aria-expanded="false"`), que mostra o texto inteiro e passa a "Mostrar menos" (`aria-expanded="true"`), que a resume de novo; com 160 caracteres ou menos, não há botão. A página decide pelo tamanho do texto, não pelo layout, para o teste rodar no jsdom; a partir de 768 px, a lista é uma tabela. É marcação e CSS da página, sem chamada nova; as larguras e o corte em 3 linhas são conferência manual na Fase 6 | RF-08 / CA-12 |
| Link com o destino à vista | na linha e no cartão: o nome do servidor em destaque, em ASCII, lido com o `URL` do navegador, seguido do endereço completo, e o aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site."; valor que não começa com `https://` não ganha link nem destaque. Só apresentação | RF-08 / CA-22, RS-21 |
| Editada depois da aprovação | na organização `APROVADA` com `editadoEm` posterior a `ultimaDecisao.decididoEm`: "Editada depois da aprovação em 28/11/2026" (a data é a de `editadoEm`). Com o status `APROVADA`, a última decisão é sempre a aprovação mais recente. Não aparece na nunca editada, na editada antes da aprovação nem na `PENDENTE` ou `REJEITADA` | RF-08 / CA-24, RS-48 |
| Última decisão (texto revisto na fatia 6 e na Fase 6) | só na `PENDENTE` que voltou da rejeição (`status` `PENDENTE` e `ultimaDecisao.decisao` igual a `REJEITADA`): "Rejeitada antes em 25/11/2026. Motivo: Atuação fora do escopo da plataforma.", com o `motivo` de `ultimaDecisao` como texto. **Fase 6:** a organização `REJEITADA` não mostra mais a linha: fica só o status "Rejeitada" (linha "Status e data"), sem data, sem motivo e sem a frase "Ela volta para análise se a organização corrigir os dados."; a data e o motivo aparecem em "Ver histórico", na decisão de rejeição, e a frase, no topo dele ([UC-43](UC-43-consultar-historico-de-decisoes.md)). Sem decisão, ou com a última sendo aprovação, a linha não aparece. Não há campo novo: é o `ultimaDecisao` da fatia 2. (Na fatia 6, a `REJEITADA` mostrava "Rejeitada em 25/11/2026. Motivo: Atuação fora do escopo da plataforma." e, logo abaixo, a frase.) | RF-08 / CA-25, RS-20 |
| Ações de cada organização (fatia 6) | no cartão e na linha da tabela: "Aprovar" **só na `PENDENTE`**, que abre a janela de aprovação ([UC-26](UC-26-aprovar-organizacao.md)); "Rejeitar" na `PENDENTE` e na `APROVADA` ([UC-27](UC-27-rejeitar-organizacao.md)); a `REJEITADA` não tem "Aprovar" nem "Rejeitar" e, desde a Fase 6, nenhum texto no lugar deles; e, em toda organização, "Ver histórico", um `Link` para `/admin/organizacoes/{id}/historico` que leva o nome da organização em `state.nome` e, desde a Fase 6, o `status` do item em `state.status` ([UC-43](UC-43-consultar-historico-de-decisoes.md)). O nome acessível começa pelo rótulo visível e traz o nome da organização: "Aprovar Grupo Mulheres em Rede", "Rejeitar Coletivo Travessia", "Ver histórico de Associação Nova Aurora". A API segue a mesma regra: aprovar o que não está `PENDENTE` e rejeitar uma `REJEITADA` respondem 409. A lista não chama o endpoint do histórico | RF-08 / CA-17, CA-19, CA-27, CA-34 |
| Filtro "Conta excluída" (fatia 6) | a quinta opção do filtro, depois de "Rejeitada"; fica no endereço como `status=CONTA_EXCLUIDA`, valor só da tela, com o qual `parametros` leva `contaExcluida` igual a `true` e não leva `status`. Cada organização aparece com os mesmos dados e **só** com "Ver histórico": sem "Aprovar", sem "Rejeitar" e sem os avisos de edição. **Rodada 1 do `/gate`:** no cartão e na linha da tabela, no lugar do status, "Conta excluída em 04/12/2026", com a data de `contaExcluidaEm` em dd/mm/aaaa (`formatarData`); com `contaExcluidaEm` nulo (organização sem responsável anterior à `V4_1`), só "Conta excluída". Lista vazia: "Nenhuma organização com a conta excluída." | RF-08 / CA-33, RF-27 / CA-6 |
| 409 de organização já analisada (fatia 6) | quando a aprovação ou a rejeição responde 409 com "Esta organização já foi analisada.", a página refaz esta chamada com o mesmo filtro e a mesma página e mostra "Esta organização já foi analisada. A lista foi atualizada." junto da organização, ou abaixo do título da lista se ela saiu do filtro | RF-08 / CA-36 |
| Bloqueio por organização | com uma ação pendente numa organização, só os botões dela ficam desabilitados, com `aria-busy="true"`, até a resposta dela chegar; a resposta de outra organização não os libera | RNF-09 / CA-2 |
| Depois de aprovar ou de rejeitar | a página refaz esta chamada com o mesmo filtro e a mesma página, em vez de trocar o item pela resposta da ação ([UC-26](UC-26-aprovar-organizacao.md), [UC-27](UC-27-rejeitar-organizacao.md)) | RF-08 / CA-28 |

As mensagens de lista vazia saem da mesma resposta (200 com a página vazia): a página escolhe o
texto pelo filtro que ela mesma enviou em `parametros`, sem chamada nova.

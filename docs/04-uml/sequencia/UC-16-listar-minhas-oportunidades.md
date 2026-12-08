# UC-16 — Listar as próprias oportunidades

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-12 (CA-1 a CA-7; RF-12 / CA-8, o resumo da descrição no cartão); RF-11 (CA-17), RF-13 (CA-10) e RF-14 (CA-7), a volta à lista; RNF-10 (CA-5, CA-8, CA-12, CA-15), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-11, RS-13, RS-20, RS-22, RS-26, RS-50, RS-57 |
| Endpoint | `GET /api/organizacoes/minha/oportunidades?page=&size=` |
| Perfil | `ORGANIZACAO`, em qualquer status |
| Página | `MinhasOportunidadesPage` |

CRUD 2, listar. A organização vê só as oportunidades dela, abertas e encerradas. A rota não
recebe id de organização: é sempre a do usuário da sessão, e a consulta filtra por ela (RS-11,
caso a). Listar continua permitido à organização `PENDENTE` ou `REJEITADA` (P-8, RS-13). A rota
fica sob `/api/organizacoes/minha` para não casar com o par público (verbo e padrão)
`GET /api/oportunidades/{id}` ([ADR-018](../../decisoes/ADR-018-desenho-das-rotas.md)); por isso
quem a atende é o `OrganizacaoController`, que chama o `OportunidadeService`.

**Fatia 4 (itens 1, 12 e 15 de [`cenarios/fatia-4.md`](../../cenarios/fatia-4.md), decisões do
usuário em 2026-12-03).** A removida **pela própria organização** continua fora da lista; a
removida **pelo `ADMIN`** passa a aparecer, com a data e o motivo da remoção, lidos do registro
de `decisao_oportunidade` ([RS-50](../../03-seguranca.md#rs-50)), e sem a identidade de quem
removeu (RS-22). A ordem é a da criação, a mais recente primeiro (RF-12 / CA-5). O item da lista
passa a ser `MinhaOportunidadeResponse`.

**Descrição no cartão (2026-12-08; [`cenarios/descricao-no-cartao.md`](../../cenarios/descricao-no-cartao.md);
RF-12 / CA-8).** Nenhuma chamada, consulta nem assinatura muda. O `MinhaOportunidadeResponse` ganha
`resumo`, pela mesma regra da busca: `Oportunidade.resumoDaDescricao()`
([regra](../classes.md#enumerações-e-entidades)). O cartão mostra o resumo logo abaixo do título.

**Cidade pela lista do IBGE (2026-12-06; RS-57, RF-12 / CA-7).** O `MinhaOportunidadeResponse`
ganha `cidadeForaDaLista`, calculada no servidor por `Oportunidade.cidadeForaDaLista()`:
verdadeira quando a oportunidade tem cidade e não tem `codigoIbge`; falsa nas demais, inclusive na
`ONLINE` sem cidade, em que `cidade` vem nula. O código do IBGE não sai na resposta (IB-5), e a
marca não existe na busca nem no detalhe públicos (RF-15 / CA-19). Nenhuma chamada, consulta nem
assinatura muda: a fábrica continua `de(oportunidade, hoje, remocaoPeloAdmin)`.

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as MinhasOportunidadesPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OportunidadeService
    participant RO as OrganizacaoRepository
    participant ROP as OportunidadeRepository
    participant RDO as DecisaoOportunidadeRepository
    participant DB as MySQL
    U->>P: abre Minhas oportunidades ou troca de página
    P->>A: get("/api/organizacoes/minha/oportunidades", parametros)
    A->>SEG: GET /api/organizacoes/minha/oportunidades
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listarMinhasOportunidades(usuarioId, pageable)
        C->>S: listarMinhas(usuarioId, pageable)
        S->>RO: findByUsuarioId(usuarioId)
        RO->>DB: SELECT organizacao WHERE usuario_id = ?
        Note over S: descarta o sort do cliente e fixa a ordem criadaEm decrescente, id decrescente (RS-26)
        S->>ROP: listarDaOrganizacao(organizacaoId, pageable)
        ROP->>DB: SELECT oportunidade WHERE organizacao_id = ? AND (removida = false OR existe registro de remoção com autor_perfil = ADMIN) ORDER BY criada_em DESC, id DESC
        opt a página tem oportunidade removida
            S->>RDO: findByOportunidadeIdInAndAutorPerfil(oportunidadeIds, Perfil.ADMIN)
            RDO->>DB: SELECT decisao_oportunidade WHERE oportunidade_id IN (?) AND autor_perfil = ?
        end
        Note over S: resumo de cada item vem de Oportunidade.resumoDaDescricao() (RF-12 / CA-8)
        S-->>C: página de MinhaOportunidadeResponse, com resumo
        C-->>A: 200 página de MinhaOportunidadeResponse
        A-->>P: página de oportunidades
        alt lista vazia
            P-->>U: "Você ainda não publicou oportunidades."
        else há oportunidades
            P-->>U: título, categoria, prazo, vagas e a situação Aberta ou Encerrada, ou o aviso de removida pelo administrador
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | só as oportunidades da organização da sessão: as não removidas, com `aberta` indicando a situação, e as removidas pelo `ADMIN`, com `removidaPeloAdminEm` e `motivoRemocao`; a removida pela própria organização não vem; a mais recente primeiro | RF-12 / CA-1 a CA-3, CA-5; RS-11, RS-22, RS-50 |
| 200 (cidade do IBGE) | cada item traz `cidadeForaDaLista`: `true` em "Oficina de currículo", de dado antigo ("Recif", `PE`, sem código), e `false` em "Mutirão de emissão de documentos", com código; nenhum item traz o código | RF-12 / CA-7, RS-22, RS-57 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RF-12 / CA-4, RS-10 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26): a ordem é sempre
`criadaEm` decrescente, com o `id` decrescente como desempate. Editar não muda a ordem, porque
`criadaEm` não muda (RF-12 / CA-5). Desta página saem editar
([UC-17](UC-17-editar-oportunidade.md)), remover ([UC-18](UC-18-remover-oportunidade.md)) e ver
as inscrições ([UC-19](UC-19-listar-inscricoes-da-oportunidade.md)).

**A removida pelo `ADMIN`.** `listarDaOrganizacao` traz a oportunidade com `removida` verdadeiro
só quando ela tem registro de remoção com `autorPerfil` `ADMIN`. Para as removidas da página, o
service lê os registros numa consulta só, nunca uma por oportunidade, e preenche
`removidaPeloAdminEm` com o `decididoEm` e `motivoRemocao` com o `motivo`; havendo mais de um
registro da mesma oportunidade, vale o de menor `id` (desde a rodada 1 do `/gate`, a versão da
oportunidade impede o segundo registro de duas remoções simultâneas,
[UC-18](UC-18-remover-oportunidade.md); a regra fica como defesa). Nas não
removidas os dois campos são nulos. O `MinhaOportunidadeResponse` não tem o id, o nome nem o
e-mail de quem removeu (RS-22), e o motivo é exibido como texto (RS-20).

## Na tela

`MinhasOportunidadesPage` (fatia 4). Textos, foco e posição dos avisos são apresentação; ficam
aqui para os testes de página.

| Regra | Como | Critério |
|---|---|---|
| Paginação | `parametros` leva só `page` (o `size` fica no padrão da API, 20); o `Pagination` mostra "Página 1 de 2", "Anterior" e "Próxima", desabilitados nas pontas, e não aparece com 20 itens ou menos. A página fica no endereço (`/minhas-oportunidades?pagina=2`, com `page = pagina - 1`): voltar do navegador, recarregar ou abrir em outra aba mostra a mesma página (regra comum, [UC-10](UC-10-buscar-oportunidades.md)) | RNF-10 / CA-12, RS-26 |
| Carregando, vazia e erro | "Carregando..."; "Você ainda não publicou oportunidades."; erro de rede ou 5xx, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo" | RF-12 / CA-2, RNF-10 / CA-8 |
| Prazo | em dd/mm/aaaa, pelo `formatarData.js` | RNF-10 / CA-5 |
| Removida pelo `ADMIN` | item com `removidaPeloAdminEm`: o título, o selo "Removida" no lugar de "Aberta" ou "Encerrada" (texto, não só cor), **sem prazo nem vagas** e, dentro do cartão, o aviso fixo em destaque "Removida pelo administrador em dd/mm/aaaa. Motivo: <motivo>." (sem repetir o ponto final quando o motivo já termina com ponto); sem "Editar", "Remover" nem "Ver inscrições". O selo, o aviso em destaque e a linha sem prazo e vagas entraram no `/gate` da fatia 4 | RF-12 / CA-3, RNF-10 / CA-15 |
| Cidade fora da lista (cidade do IBGE; só apresentação) | no cartão do item com `cidadeForaDaLista` verdadeiro e sem `removidaPeloAdminEm`, o aviso fixo "Cidade fora da lista do IBGE."; quando o cartão tem "Editar", o aviso continua com "Veja os detalhes em Editar."; cartão de removida pelo `ADMIN` não mostra o aviso. O aviso é o componente `AvisoDeCidade`, usado pelo `OportunidadeNaLista`. O cartão da `ONLINE` não tem as linhas "Local" e "Cidade", e "Online" aparece uma vez só, na linha "Modalidade" | RF-12 / CA-7, RF-15 / CA-6 |
| Organização fora de `APROVADA` | ao montar, a página chama também `organizacaoService.buscarMinha()` ([UC-13](UC-13-consultar-perfil-da-organizacao.md)); com `status` diferente de `APROVADA`, mostra no topo um `Alert` fixo, com "Minha organização" como link, e os cartões ficam sem "Editar" e com "Remover". O texto depende do status (`/gate` da fatia 4): com `REJEITADA`, "Suas oportunidades não aparecem na busca enquanto a organização não for aprovada. Veja o motivo em Minha organização."; com `PENDENTE`, recém-cadastrada ou depois de uma rejeição, "Sua organização está em análise. Depois que ela for aprovada, você poderá publicar e suas oportunidades aparecerão na busca. Acompanhe o resultado em Minha organização.", sem "Veja o motivo", porque o motivo é apagado quando a rejeitada salva o perfil ([UC-14](UC-14-editar-perfil-da-organizacao.md)) | RF-12 / CA-6, P-8 |
| Chegada depois de publicar | a `OportunidadeFormPage` navega para `/minhas-oportunidades` (página 1) com `state.mensagem` (`Oportunidade "<título>" publicada.`) e `state.oportunidadeId`; o `Toast` aparece junto do cartão dela, e o foco vai para o cartão | RF-11 / CA-17, RNF-10 / CA-15 |
| Chegada depois de editar | a mesma navegação, para a página de onde a edição partiu (`state.origem`, que a lista põe no link "Editar"), com "Alterações salvas." | RF-13 / CA-10 |
| Depois de remover | a lista é recarregada; página que ficou vazia leva à anterior; `Toast` `Oportunidade "<título>" removida.` no lugar do cartão, e o foco no cartão vizinho ou no título da lista ([UC-18](UC-18-remover-oportunidade.md)) | RF-14 / CA-7 |

`state.mensagem`, `state.oportunidadeId` e `state.origem` são estado da navegação do React Router:
nunca vão para o endereço nem para o armazenamento do navegador (RS-07).

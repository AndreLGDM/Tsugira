# UC-44 — Consultar os dados de análise da organização

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-08 (CA-20, CA-21, CA-23, CA-25, na fatia 6, CA-37 e CA-38, e, na cidade pela lista do IBGE, CA-40; CA-22, só na tela); RNF-10 (CA-5, CA-6, CA-8, CA-16), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-15, RS-18, RS-20, RS-21, RS-22, RS-30, RS-33, RS-48, RS-52, RS-57 |
| Endpoint | `GET /api/organizacoes/{id}/analise` |
| Perfil | `ADMIN` |
| Página | `JanelaDeAprovacao`, componente da `AdminOrganizacoesPage` (a janela de aprovação do [UC-26](UC-26-aprovar-organizacao.md)) |

A janela de aprovação mostra o que o `ADMIN` precisa para conferir, e é esta consulta que a
preenche (cenários da fatia 2, decisão do usuário em 2026-12-03; RS-48, CN-6). Ela devolve **uma**
organização por vez: os dados atuais, a `versao` que a aprovação devolve no corpo (RS-15), o
e-mail do responsável, as outras organizações com o mesmo nome e a última decisão. É uma leitura:
não altera nada. O e-mail do responsável só sai nesta resposta, só para o `ADMIN` (RS-22, RS-30):
a lista ([UC-25](UC-25-listar-organizacoes.md)), a aprovação, a rejeição e o histórico
([UC-43](UC-43-consultar-historico-de-decisoes.md)) não o trazem. `CIDADAO` e `ORGANIZACAO`,
inclusive a própria organização, recebem 403. A organização que não existe, ou cujo responsável
excluiu a conta, responde 404, como a aprovação.

**Cidade pela lista do IBGE (2026-12-06; RS-48, RS-57; RF-08 / CA-40).** O `organizacao` do
`AnaliseOrganizacaoResponse` (o `OrganizacaoResponse`) traz `cidadeForaDaLista`, calculada no
servidor por `Organizacao.cidadeForaDaLista()`; o código do IBGE não sai. Com a marca verdadeira,
a `JanelaDeAprovacao` mostra "Cidade fora da lista do IBGE." junto da cidade e da UF, como texto;
não há conferência nova, caixa, campo nem botão sobre a cidade, e o aviso não impede a decisão
([UC-26](UC-26-aprovar-organizacao.md), [UC-27](UC-27-rejeitar-organizacao.md)). O histórico
([UC-43](UC-43-consultar-historico-de-decisoes.md)) continua com a cópia da cidade como estava,
sem a marca. Nenhuma chamada, consulta nem assinatura muda.

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminOrganizacoesPage
    participant J as JanelaDeAprovacao
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant RD as DecisaoOrganizacaoRepository
    participant DB as MySQL
    U->>P: escolhe Aprovar em uma organização
    P->>J: monta a janela, com organizacao, aoAprovar e aoFechar
    J-->>U: a janela de aprovação abre com "Carregando..." e o botão "Aprovar" desabilitado
    J->>A: get("/api/organizacoes/{id}/analise")
    A->>SEG: GET /api/organizacoes/{id}/analise
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN, inclusive a própria organização (RS-10, RS-48)
        SEG-->>A: 403
    else autorizado
        SEG->>C: consultarAnalise(id)
        C->>S: consultarAnalise(id)
        S->>RO: findByIdAndUsuarioIsNotNull(id)
        RO->>DB: SELECT organizacao WHERE id = ? AND usuario_id IS NOT NULL
        alt não existe, ou o responsável excluiu a conta
            S-->>C: NaoEncontradoException
            C-->>A: 404
            A-->>J: erro 404
            J-->>U: "Organização não encontrada." dentro da janela, sem o formulário
        else existe
            RO->>DB: SELECT usuario do responsável, pela associação usuario da organização lida
            S->>RD: buscarUltimasPorOrganizacao(organizacaoIds)
            RD->>DB: SELECT decisao_organizacao, a mais recente da organização
            S->>RO: findByIdNotOrderByIdAsc(id)
            RO->>DB: SELECT organizacao WHERE id diferente de ? ORDER BY id
            Note over S: fica só com as de mesma TextoNormalizado.chaveDeComparacao do nome,<br/>calculada dos dois lados (RS-48, fatia 4)
            opt a organização tem CNPJ (RS-52, RF-08 / CA-38)
                S->>RO: findByCnpjStartingWithAndIdNotOrderByIdAsc(raiz, id)
                RO->>DB: SELECT organizacao WHERE cnpj LIKE ? AND id diferente de ? ORDER BY id
            end
            S-->>C: AnaliseOrganizacaoResponse
            C-->>A: 200 AnaliseOrganizacaoResponse
            A-->>J: dados de análise
            J-->>U: descrição completa, cidade e UF, link com o nome do servidor em destaque, "E-mail informado no cadastro (não confirmado): ana@exemplo.com", o aviso de nome repetido e a última decisão, acima do grupo "O que você conferiu?"
        end
    end
```

`organizacaoIds` leva só o `id` consultado: é a mesma consulta que a lista usa para a página
inteira ([UC-25](UC-25-listar-organizacoes.md)). O e-mail vem de `organizacao.usuario`, a
associação da entidade lida; o service só usa o `email` dele.

**Nome repetido pela chave (fatia 4; RS-48, RF-08 / CA-21; item 6 de
[`cenarios/fatia-4.md`](../../cenarios/fatia-4.md)).** Até a fatia 3, a consulta era
`findByNomeAndIdNotOrderByIdAsc(nome, id)`, que comparava pelo agrupamento da coluna e só igualava
maiúsculas e acentos; ela **saiu do contrato**. Agora o service lê as outras organizações com
`findByIdNotOrderByIdAsc(id)`, consulta derivada, com parâmetro (RS-18), e fica só com aquelas
cujo nome tem a mesma `TextoNormalizado.chaveDeComparacao` do nome da organização analisada. A
chave é calculada **na hora, dos dois lados**, sobre o nome como está gravado: não há coluna de
chave em `organizacao`, então a organização gravada antes da fatia 4 como "Coletivo  Travessia"
seguido de U+200B é encontrada por "Coletivo Travessia", sem preenchimento de linhas antigas.
"Defensoria Pública de PE 2" não é o mesmo nome: o número faz parte da chave. A consulta **não**
termina em `UsuarioIsNotNull`: conta também a organização que ficou sem responsável, o caso de
quem exclui a conta depois do golpe e se cadastra de novo (CN-6); a própria organização não
conta, e a ordem é a do cadastro. A chave nunca vem do pedido nem sai na resposta (RS-12, RS-22).
Limite conhecido: a consulta lê todas as organizações a cada abertura da janela de aprovação, o
que serve às centenas de organizações deste projeto; passando disso, a troca é por uma coluna
`organizacao.chave_nome` gravada pela aplicação.

**CNPJ repetido (fatia 6; RS-52, RF-08 / CA-38).** Quando a organização analisada tem CNPJ, o
service lê as outras com a mesma **raiz** (as 8 primeiras posições do CNPJ normalizado, a mesma
empresa) por `findByCnpjStartingWithAndIdNotOrderByIdAsc(String raiz, Long id)`, consulta
derivada, com parâmetro (RS-18): entram as de qualquer status, com ou sem responsável, menos a
própria, por ordem de cadastro. A resposta as devolve em `cnpjsRepetidos`, com nome e status
(`NomeRepetidoResponse`, o mesmo tipo de `nomesRepetidos`), **sem o número** de cada uma. Sem
CNPJ, a consulta não é feita e a lista vem vazia. O `organizacao.cnpj` da resposta é o CNPJ
normalizado da organização analisada; ele sai aqui e na lista porque as duas rotas são só do
`ADMIN`. Desde 2026-12-05 a exclusão da conta apaga o CNPJ ([UC-08](UC-08-excluir-conta.md), RS-52):
a organização sem responsável só entra no aviso por linha gravada antes dessa regra.

| Resposta | Quando | Critério |
|---|---|---|
| 200 | `AnaliseOrganizacaoResponse`: `organizacao` (o `OrganizacaoResponse`, com `editadoEm`, `ultimaDecisao` e, desde a fatia 6, `cnpj`), `versao`, `emailResponsavel`, `nomesRepetidos` (nome e status de cada outra organização com o mesmo nome, por ordem de cadastro; lista vazia quando não há) e, desde a fatia 6, `cnpjsRepetidos` (nome e status de cada outra organização com o mesmo CNPJ ou com um da mesma empresa; lista vazia quando não há ou quando a analisada não tem CNPJ) | RF-08 / CA-20, CA-21, CA-23, CA-25, CA-37, CA-38, RS-15, RS-48, RS-52 |
| 400, sem `campos` | `id` que não é número | RS-23 |
| 401 | sem sessão ou sessão inválida; o corpo não traz o e-mail do responsável | RS-06, RS-09, RS-48 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`, inclusive a organização consultada; o corpo não traz o e-mail do responsável | RS-10, RS-48 |
| 404 | identificador que não existe, ou organização cujo responsável excluiu a conta | RS-48, ADR-014 |
| 405 | `POST`, `PUT` ou `DELETE` em `/api/organizacoes/{id}/analise`: o caminho só tem leitura | RS-08, RS-48 |

Do responsável, a resposta traz só o e-mail: nem nome, nem data de nascimento, nem id (RS-22,
RS-48). A `ultimaDecisao` traz só a decisão, a data e a hora e o motivo: conferências, observação
e autor continuam saindo só no histórico (RS-15, AU-1). O e-mail não vai para o log nem para a
URL (RS-33): viaja só no corpo da resposta.

Na tela (`JanelaDeAprovacao`, dentro da `AdminOrganizacoesPage`; fatia 2). Quem faz a chamada é a
`JanelaDeAprovacao({ organizacao, aoAprovar, aoFechar })`, com
`organizacaoService.consultarAnalise(organizacao.id)`
([contrato](../classes.md#frontend-páginas-serviços-e-chamadas); portão de qualidade da fatia 2:
antes, o diagrama a mostrava saindo da página): quando a janela abre e, de novo, depois do 409 da
aprovação ([UC-26](UC-26-aprovar-organizacao.md)); a janela nunca usa os dados da linha da lista,
que podem estar velhos, e da `organizacao` recebida só usa o `id` e o `nome`:

| Regra | Como | Critério |
|---|---|---|
| Carregando e erro | "Carregando..." dentro da janela, com "Aprovar" desabilitado; falha de rede, 5xx ou falta de resposta em 20 s: "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo", que refaz a chamada, e "Cancelar" | RNF-10 / CA-8, CA-16 |
| Organização que não existe mais | com o 404, "Organização não encontrada." num `Alert`, dentro da janela, sem o formulário; ao fechar, a janela chama `aoFechar(recarregar)` com `recarregar` verdadeiro, e a página recarrega a lista ([UC-25](UC-25-listar-organizacoes.md)) | RS-48 |
| Dados a conferir | acima do grupo "O que você conferiu?": a descrição completa, a cidade e a UF e o link, tudo como texto (RS-20) | RF-08 / CA-20 |
| Link | o nome do servidor em destaque, em ASCII, lido com o `URL` do navegador (`https://аррӏе.com` mostra `xn--80ak6aa92e.com`), seguido do endereço completo, que só vira link se começar com `https://`, e o aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site."; sem link, "Esta organização não informou link." junto da primeira caixa, "Site ou rede social conferido". É só apresentação | RF-08 / CA-20, CA-22, RS-21 |
| E-mail do responsável | "E-mail informado no cadastro (não confirmado): ana@exemplo.com", como texto, sem link `mailto:` (CN-8) | RF-08 / CA-20, RS-48 |
| Nome repetido | com `nomesRepetidos` não vazia: "Já existe outra organização com este nome: Coletivo Travessia (Aprovada). Confira se não é uma imitação antes de aprovar."; com mais de uma, todas, separadas por vírgula, cada uma com o status pelo texto de `STATUS_ORGANIZACAO`; lista vazia, sem aviso. O aviso não impede aprovar | RF-08 / CA-21, RS-48 |
| CNPJ (fatia 6) | "CNPJ informado: 11.222.333/0001-81", com `organizacao.cnpj` formatado por `formatarCnpj`; sem CNPJ, "Esta organização não informou CNPJ." e a caixa `CNPJ_CONFERIDO` não aparece ([UC-26](UC-26-aprovar-organizacao.md)). Com `cnpjsRepetidos` não vazia, junto do CNPJ: "Outra organização informou o mesmo CNPJ ou um da mesma empresa: Coletivo Travessia (Aprovada). Confira se não é uma imitação antes de aprovar."; com mais de uma, todas, separadas por vírgula, como no nome repetido. O aviso não impede aprovar | RF-08 / CA-37, CA-38, RS-52 |
| Última decisão (texto revisto na fatia 6) | com `organizacao.ultimaDecisao.decisao` igual a `REJEITADA` (a janela só abre para a `PENDENTE`): "Rejeitada antes em 25/11/2026. Motivo: Atuação fora do escopo da plataforma." (data por `formatarData`); sem decisão, ou com a última sendo aprovação, a linha não aparece | RF-08 / CA-25, RNF-10 / CA-5 |
| Versão | a `JanelaDeAprovacao` guarda `versao` desta resposta e a entrega à página em `aoAprovar(dados)`, que a envia na aprovação; não a mostra | RF-08 / CA-23, RS-15 |

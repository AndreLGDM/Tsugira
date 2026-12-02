# UC-40 — Listar denúncias

> **Desejável.** Faz parte do RF-31, construído depois da fatia 6, se houver tempo.

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-31 (CA-7, CA-8, CA-12, CA-13, CA-14), RF-06 (CA-6); RNF-10 (CA-1, CA-5, CA-6, CA-8, CA-12), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-20, RS-22, RS-26, RS-45 |
| Endpoint | `GET /api/denuncias?page=&size=` |
| Perfil | `ADMIN` |
| Página | `AdminDenunciasPage`, em `/admin/denuncias`, pelo item "Denúncias" de "Administração" no menu |

O `ADMIN` vê todas as denúncias: primeiro as **pendentes**, da mais antiga para a mais nova (quem
denunciou primeiro é atendido primeiro), depois as **decididas**, da decisão mais recente para a
mais antiga (RF-31 / CA-7). A ordem é fixa na consulta, como a da busca pública: o `sort` do
cliente é ignorado (RS-26). Cada item traz o título da oportunidade, o nome da organização dona, o
motivo, o comentário, a data da denúncia, a situação e, se decidida, o nome de quem decidiu e a
data da decisão, **sem nome, e-mail nem id de quem denunciou** (RS-22): o `DenunciaResponse` não
tem esses campos. Nas pendentes, o `ADMIN` decide ([UC-41](UC-41-decidir-denuncia.md)).

**Oportunidade que a organização tirou do ar** ([RS-45](../../03-seguranca.md#rs-45), RF-31 /
CA-7). Remover a oportunidade (RF-14, [UC-18](UC-18-remover-oportunidade.md)) ou excluir a conta
(RF-27, [UC-08](UC-08-excluir-conta.md)) não muda nenhuma denúncia: as pendentes continuam
`PENDENTE`, sem decisor nem data, e aparecem entre as pendentes, na ordem de sempre. Por isso
`listarParaAnalise` **não filtra** oportunidade removida nem exige que a organização ainda tenha
usuário. O `DenunciaResponse` traz dois campos derivados, sem coluna nova:
`oportunidadeRemovida` (`Oportunidade.removida`) e `organizacaoExcluiuConta` (a organização sem
usuário, `organizacao.usuario_id` nulo). A tela mostra a observação na linha cuja oportunidade
está removida e cuja situação não é `RETIRADA` (a retirada é decisão do `ADMIN`, não da
organização): "A oportunidade já saiu do ar" ou, com `organizacaoExcluiuConta`, "A
organização excluiu a conta, e a oportunidade saiu do ar". A observação continua na linha depois
que o `ADMIN` arquiva (RF-31 / CA-14), e a pendente com observação mostra só "Arquivar"
([UC-41](UC-41-decidir-denuncia.md)). **Pergunta em aberto:** o CA-7 escreve a data na observação
("em 01/12/2026"), mas a opção (a) do usuário não guarda data de remoção na oportunidade, e nenhuma
operação da organização grava em denúncia (RS-45): o contrato não tem de onde ler essa data. Ver
[`06-rastreabilidade.md`](../../06-rastreabilidade.md#perguntas-em-aberto-desta-revisão).

A denúncia de quem excluiu a conta continua na lista, no lugar que a situação dela manda, sem
comentário: o UC-08 apagou o comentário e o vínculo com a pessoa (RF-31 / CA-13, RS-32). Como a
resposta nunca traz quem denunciou, a linha aparece como as demais.

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminDenunciasPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as DenunciaController
    participant S as DenunciaService
    participant RD as DenunciaRepository
    participant DB as MySQL
    U->>P: abre "Denúncias" ou troca de página
    P->>A: get("/api/denuncias", parametros)
    A->>SEG: GET /api/denuncias
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil CIDADAO ou ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else perfil ADMIN
        SEG->>C: listar(pageable)
        C->>S: listar(pageable)
        S->>RD: listarParaAnalise(pageable)
        RD->>DB: SELECT denuncia com a oportunidade (removida ou não), a organização (com ou sem usuário) e o decisor, ORDER BY pendentes primeiro, criado_em crescente nas pendentes, decidido_em decrescente nas decididas, id
        S-->>C: página de DenunciaResponse
        C-->>A: 200 página de DenunciaResponse
        A-->>P: página de denúncias
        alt lista vazia (RF-31 / CA-8)
            P-->>U: "Nenhuma denúncia por enquanto."
        else há denúncias
            P-->>U: uma linha por denúncia; "Arquivar" e "Retirar do ar" só nas pendentes; com oportunidadeRemovida, a observação e só "Arquivar"
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | página de denúncias, pendentes antes das decididas, sem dado de quem denunciou; inclui as de oportunidade removida e de organização sem usuário, com `oportunidadeRemovida` e `organizacaoExcluiuConta` | RF-31 / CA-7, CA-8, RS-22, RS-45 |
| 401 | sem sessão ou sessão inválida | RF-31 / CA-12, RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-31 / CA-12, RS-10 |

`size` acima de 50 é atendido com 50; sem parâmetros, a página tem 20 itens; o `sort` do cliente
é ignorado (RS-26). A consulta tem a ordem dentro dela, e o service lhe entrega um `PageRequest`
só com o número e o tamanho da página, como em `buscarDisponiveisAbertas`.

Na tela (`AdminDenunciasPage`):

| Regra | Como | Critério |
|---|---|---|
| Linha | título da oportunidade, nome da organização, motivo com o texto de tela ("Pede pagamento", "Parece golpe", "Informação falsa", "Outro"), comentário (se houver), data da denúncia em dd/mm/aaaa e situação com o texto de tela ("Pendente", "Arquivada" ou "Oportunidade retirada do ar") | RF-31 / CA-7, RNF-10 / CA-5, CA-6 |
| Quem decidiu | toda denúncia decidida tem `decisorNome`: "Decidida por Ana em 30/11/2026", com a data de `decididoEm`; a pendente não mostra nada aqui | RF-31 / CA-7, CA-9 |
| Observação | `oportunidadeRemovida` verdadeiro e situação diferente de `RETIRADA`: "A oportunidade já saiu do ar" ou, com `organizacaoExcluiuConta`, "A organização excluiu a conta, e a oportunidade saiu do ar"; continua depois do arquivamento; a data do CA-7 depende da pergunta em aberto | RF-31 / CA-7, CA-14, RS-45 |
| Lista vazia, carregando e erro | "Nenhuma denúncia por enquanto."; "Carregando..." e "Tentar de novo" do RNF-10 / CA-8 | RF-31 / CA-8, RNF-10 / CA-8 |
| Paginação | o `Pagination`, com 20 por página ("Página 1 de 2"); a página fica no endereço (`/admin/denuncias?pagina=2`), e voltar do navegador a restaura (regra comum das listas paginadas, [UC-10](UC-10-buscar-oportunidades.md)) | RF-31 / CA-8, RNF-10 / CA-12 |
| Texto vindo de dados | título, nome da organização e comentário exibidos como texto, nunca como HTML | RS-20 |
| Acesso | `CIDADAO` e `ORGANIZACAO` que abrem `/admin/denuncias` veem "Você não tem permissão para acessar esta página." (`ProtectedRoute`) | RF-31 / CA-12, RF-06 / CA-6 |
| Menu | "Denúncias" dentro de "Administração", só para o `ADMIN` | RNF-10 / CA-1 |

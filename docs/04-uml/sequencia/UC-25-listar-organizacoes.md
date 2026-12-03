# UC-25 — Listar organizações

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-08 (CA-1, CA-6; CA-10 a CA-12, só na tela), RF-27 (CA-6); RNF-10 (CA-5, CA-6, CA-8, CA-12), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-16, RS-20, RS-22, RS-26 |
| Endpoint | `GET /api/organizacoes?status=&page=&size=` |
| Perfil | `ADMIN` |
| Página | `AdminOrganizacoesPage` |

O `ADMIN` vê a fila de análise, com filtro opcional de status. A resposta traz só os dados da
organização (nome, descrição, cidade, UF, link, status e data de cadastro), nenhum do
responsável (RS-22). A organização cujo responsável excluiu a conta não tem mais usuário e não
aparece (RF-27 / CA-6,
[ADR-014](../../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)).

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminOrganizacoesPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant DB as MySQL
    U->>P: abre a lista de organizações, escolhe o filtro de status ou troca de página
    P->>A: get("/api/organizacoes", parametros)
    A->>SEG: GET /api/organizacoes
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listar(status, pageable)
        alt status fora da lista (RS-16)
            C-->>A: 400
        else filtro válido
            C->>S: listar(status, pageable)
            alt sem o filtro de status
                S->>RO: findByUsuarioIsNotNull(pageable)
                RO->>DB: SELECT organizacao WHERE usuario_id IS NOT NULL
            else com o filtro de status
                S->>RO: findByStatusAndUsuarioIsNotNull(status, pageable)
                RO->>DB: SELECT organizacao WHERE status = ? AND usuario_id IS NOT NULL
            end
            S-->>C: página de OrganizacaoResponse
            C-->>A: 200 página de OrganizacaoResponse
            A-->>P: página de organizações
            P-->>U: nome, descrição, cidade, UF, link, status e data de cadastro
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | todas as organizações com responsável, ou só as do status pedido; sem nenhuma, a página vem vazia, também com 200 | RF-08 / CA-1, CA-10, CA-11 |
| 400 | `status` fora de `PENDENTE`, `APROVADA` e `REJEITADA` | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-08 / CA-6, RS-10 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26). Nome, descrição e
link são exibidos como texto; o
link só vira link se começar com `https://` (RS-20, RS-21).

Na tela (`AdminOrganizacoesPage`, fatia 2), sem mudar a chamada (planejamento das lacunas,
2026-12-02). É a primeira lista paginada do projeto, onde nasce o `Pagination`:

| Regra | Como | Critério |
|---|---|---|
| Paginação | `parametros` leva `status` (se escolhido) e `page`; o `size` fica no padrão da API, 20. O `Pagination` mostra "Página 1 de 2", "Anterior" e "Próxima", desabilitados nas pontas, e não aparece com 20 itens ou menos; trocar de página mantém o filtro de status, e trocar o filtro volta à página 1. O filtro fica no endereço desde a fatia 2 (`/admin/organizacoes?status=PENDENTE`) e a página, desde a fatia 4 (`&pagina=2`, com `page = pagina - 1`): voltar do navegador, recarregar ou abrir em outra aba mostra o mesmo filtro e a mesma página (regra comum, [UC-10](UC-10-buscar-oportunidades.md)) | RNF-10 / CA-12, RS-26 |
| Carregando e erro | "Carregando..."; erro de rede ou 5xx, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo" | RNF-10 / CA-8 |
| Status e data | status com o texto de tela ("Pendente", "Aprovada", "Rejeitada", de `textosDeLista.js`) e data de cadastro em dd/mm/aaaa | RNF-10 / CA-5, CA-6 |
| Lista vazia, sem filtro | "Nenhuma organização se cadastrou ainda. Quando alguma se cadastrar, ela aparece aqui para você analisar." | RF-08 / CA-10, RNF-10 / CA-8 |
| Lista vazia, com filtro de status | "Nenhuma organização com esse status. Escolha outro status para ver as demais.", não a mensagem da lista sem filtro; escolher outro status refaz a chamada com o novo `status` | RF-08 / CA-11, RNF-10 / CA-8 |
| Cartões abaixo de 768 px (decisão do usuário em 2026-12-03) | em largura menor que 768 px, cada organização aparece como um cartão, empilhado um abaixo do outro e não como linha de tabela, com os mesmos dados e as mesmas ações ("Aprovar", [UC-26](UC-26-aprovar-organizacao.md), e "Rejeitar", [UC-27](UC-27-rejeitar-organizacao.md)); no cartão, a descrição aparece resumida em até 3 linhas, pelo CSS (`line-clamp`), e, quando tem mais de 160 caracteres, com o botão "Ver descrição completa" (`aria-expanded="false"`), que mostra o texto inteiro e passa a "Mostrar menos" (`aria-expanded="true"`), que a resume de novo; com 160 caracteres ou menos, não há botão. A página decide pelo tamanho do texto, não pelo layout, para o teste rodar no jsdom; a partir de 768 px, a lista é uma tabela. É marcação e CSS da página, sem chamada nova; as larguras e o corte em 3 linhas são conferência manual na Fase 6 | RF-08 / CA-12 |

As duas mensagens de lista vazia saem da mesma resposta (200 com a página vazia): a página escolhe
o texto pelo filtro que ela mesma enviou em `parametros`, sem chamada nova.

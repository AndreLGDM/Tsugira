# UC-16 — Listar as próprias oportunidades

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-12 (CA-1 a CA-4); RNF-10 (CA-5, CA-8, CA-12), só na tela |
| Segurança | RS-06, RS-09, RS-10, RS-11, RS-13, RS-26 |
| Endpoint | `GET /api/organizacoes/minha/oportunidades?page=&size=` |
| Perfil | `ORGANIZACAO`, em qualquer status |
| Página | `MinhasOportunidadesPage` |

CRUD 2, listar. A organização vê só as oportunidades dela, abertas e encerradas, sem as
removidas. A rota não recebe id de organização: é sempre a do usuário da sessão, e a consulta
filtra por ela (RS-11, caso a). Listar continua permitido à organização `PENDENTE` ou
`REJEITADA` (P-8, RS-13). A rota fica sob `/api/organizacoes/minha` para não casar com o par
público (verbo e padrão) `GET /api/oportunidades/{id}`
([ADR-018](../../decisoes/ADR-018-desenho-das-rotas.md)); por isso quem a atende é o
`OrganizacaoController`, que chama o `OportunidadeService`.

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
        S->>ROP: findByOrganizacaoIdAndRemovidaFalse(organizacaoId, pageable)
        ROP->>DB: SELECT oportunidade WHERE organizacao_id = ? AND removida = false
        S-->>C: página de OportunidadeResponse
        C-->>A: 200 página de OportunidadeResponse
        A-->>P: página de oportunidades
        alt lista vazia
            P-->>U: "Você ainda não publicou oportunidades."
        else há oportunidades
            P-->>U: título, categoria, prazo, vagas e a situação Aberta ou Encerrada
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | só as oportunidades da organização da sessão, sem as removidas; `aberta` indica a situação | RF-12 / CA-1 a CA-3, RS-11 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RF-12 / CA-4, RS-10 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26). Desta página saem
editar
([UC-17](UC-17-editar-oportunidade.md)), remover ([UC-18](UC-18-remover-oportunidade.md)) e ver
as inscrições ([UC-19](UC-19-listar-inscricoes-da-oportunidade.md)).

Na tela (`MinhasOportunidadesPage`, fatia 4), sem mudar a chamada (planejamento das lacunas,
2026-12-02):

| Regra | Como | Critério |
|---|---|---|
| Paginação | `parametros` leva só `page` (o `size` fica no padrão da API, 20); o `Pagination` mostra "Página 1 de 2", "Anterior" e "Próxima", desabilitados nas pontas, e não aparece com 20 itens ou menos. A página fica no endereço (`/minhas-oportunidades?pagina=2`, com `page = pagina - 1`): voltar do navegador, recarregar ou abrir em outra aba mostra a mesma página (regra comum, [UC-10](UC-10-buscar-oportunidades.md)) | RNF-10 / CA-12, RS-26 |
| Carregando, vazia e erro | "Carregando..."; "Você ainda não publicou oportunidades."; erro de rede ou 5xx, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo" | RF-12 / CA-2, RNF-10 / CA-8 |
| Prazo | em dd/mm/aaaa, pelo `formatarData.js` | RNF-10 / CA-5 |

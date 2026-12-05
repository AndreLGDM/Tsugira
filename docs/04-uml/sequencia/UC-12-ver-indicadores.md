# UC-12 — Ver indicadores

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-26 (CA-1, CA-2; CA-3 a CA-5, só na tela); RNF-10 (CA-6, CA-8, CA-16), só na tela |
| Segurança | RS-09, RS-14, RS-18, RS-22, RS-26 |
| Endpoint | `GET /api/indicadores` |
| Perfil | público |
| Página | `IndicadoresPage` |

**Fatia 6 (item 22 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do usuário em
2026-12-04; só apresentação, sem mudança na chamada nem na resposta).** Na `IndicadoresPage`:
"Carregando..." anunciado enquanto a API não responde e, com erro de rede, 5xx ou 20 s sem
resposta, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de
novo", pelos mesmos `MSG_CARREGAR_FALHOU` e `ErroAoCarregar` da busca (RF-26 / CA-3). Os números
saem em duas tabelas, com `caption` "Oportunidades abertas por categoria" e "Oportunidades abertas
por público prioritário", cabeçalhos "Categoria" (ou "Público prioritário") e "Oportunidades", as
linhas na ordem do filtro da busca e o público com os textos de `PUBLICO_PRIORITARIO`, de
`textosDeLista.js`, nunca com o código (RF-26 / CA-4). Cada tabela mostra só as linhas com
contagem maior que 0; as de contagem 0 viram uma única linha abaixo dela, "Sem oportunidades no
momento: Emprego e renda, Orientação jurídica e Qualificação profissional."; sem zero, a linha não
aparece (RF-26 / CA-5). Com tudo em 0, só "Ainda não há oportunidades publicadas.", sem tabelas
(RF-26 / CA-2). A API continua devolvendo todas as categorias e todos os públicos, inclusive os
de contagem 0: quem agrupa é a tela.

A página mostra quantas oportunidades existem por categoria e por público prioritário. A contagem
considera as mesmas oportunidades da busca pública: disponíveis e abertas (RS-14). Toda categoria
e todo público aparecem, mesmo com contagem zero. **Correção do `/gate` da fatia 6:** o service
faz **duas consultas agrupadas** (`group by` por categoria e por público prioritário), no lugar de
uma contagem por categoria e uma por público; categoria ou público sem oportunidade não vem nelas,
e o service completa os zeros **em memória**, partindo da lista de categorias (na ordem do nome)
e dos sete valores de `PublicoPrioritario` (na ordem da enumeração). A resposta não muda. Não há
dado de pessoa: são contagens de oportunidades (RNF-04, RS-22).

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as IndicadoresPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as IndicadorController
    participant S as OportunidadeService
    participant RC as CategoriaRepository
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    U->>P: abre a página de indicadores
    P->>A: get("/api/indicadores")
    A->>SEG: GET /api/indicadores
    SEG->>C: consultar()
    C->>S: calcularIndicadores()
    S->>RC: findAllByOrderByNomeAsc()
    RC->>DB: SELECT categoria ORDER BY nome
    S->>ROP: contarDisponiveisAbertasAgrupadasPorCategoria(hoje)
    ROP->>DB: SELECT categoria_id, COUNT de oportunidade disponível e aberta GROUP BY categoria_id
    ROP-->>S: linhas [categoriaId, total], só das categorias com oportunidade
    S->>ROP: contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(hoje)
    ROP->>DB: SELECT publico_prioritario, COUNT de oportunidade disponível e aberta GROUP BY publico_prioritario
    ROP-->>S: linhas [publicoPrioritario, total], só dos públicos com oportunidade
    Note over S: completa os zeros em memória: cada categoria (na ordem do nome) e cada valor de PublicoPrioritario recebe o total da sua linha, ou 0
    S-->>C: IndicadoresResponse
    C-->>A: 200 IndicadoresResponse
    A-->>P: contagens
    alt todas as contagens são zero
        P-->>U: "Ainda não há oportunidades publicadas."
    else há oportunidades
        P-->>U: contagem por categoria e por público prioritário
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | sempre: `porCategoria` e `porPublicoPrioritario`, com zero onde não há oportunidade | RF-26 / CA-1, CA-2 |

Não há fluxo 400, 401, 403, 404 nem 409: a operação é pública, só de leitura e sem parâmetros.
Desde a correção do `/gate` da fatia 6, são três consultas por requisição (as categorias e as duas
agrupadas), qualquer que seja o número de categorias; antes eram 13 com os dados iniciais, uma por
categoria e uma por público. Conferir na documentação oficial da biblioteca, antes do código, o
retorno `List<Object[]>` de uma `@Query` JPQL com `group by`.

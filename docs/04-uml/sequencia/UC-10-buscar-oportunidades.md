# UC-10 — Buscar oportunidades

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-15 (CA-1 a CA-7), RF-17 (CA-1 a CA-3) |
| Segurança | RS-09, RS-14, RS-16, RS-18, RS-20, RS-22, RS-26 |
| Endpoint | `GET /api/oportunidades?cidade=&categoriaId=&publicoPrioritario=&page=&size=` |
| Perfil | público |
| Página | `BuscaPage` |

A busca mostra só oportunidades **disponíveis e abertas**: de organização `APROVADA`, não
removidas e com prazo igual ou posterior à data do servidor. Esse filtro é feito na consulta ao
banco, não na memória nem no frontend (RS-14). Os três filtros são opcionais e se combinam; a
cidade compara o nome inteiro, sem diferenciar maiúsculas, minúsculas nem acentos. A consulta é
JPQL com parâmetros nomeados (RS-18). O resultado é paginado e vem do prazo mais próximo para o
mais distante. A resposta não traz dado de nenhum usuário: da organização, só o nome (RS-22). O
atalho "Oportunidades para mulheres" da `HomePage` abre esta página com
`publicoPrioritario=MULHERES` (RF-17 / CA-2).

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as BuscaPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    U->>P: escolhe os filtros e busca
    P->>A: get("/api/oportunidades", parametros)
    A->>SEG: GET /api/oportunidades
    SEG->>C: buscar(cidade, categoriaId, publicoPrioritario, pageable)
    alt publicoPrioritario fora da lista, categoriaId não numérico ou cidade fora de 2 a 80 caracteres (RS-16)
        C-->>A: 400
    else filtros válidos
        C->>S: buscar(cidade, categoriaId, publicoPrioritario, pageable)
        S->>ROP: buscarDisponiveisAbertas(cidade, categoriaId, publicoPrioritario, hoje, pageable)
        ROP->>DB: SELECT oportunidade de organização APROVADA, não removida, com prazo a partir de hoje, ORDER BY prazo, id
        S-->>C: página de OportunidadeResponse
        C-->>A: 200 página de OportunidadeResponse
        A-->>P: página de oportunidades
        alt nenhum resultado
            P-->>U: "Nenhuma oportunidade encontrada. Tente mudar os filtros."
        else há resultados
            P-->>U: um cartão por oportunidade, com o selo "Para mulheres" quando o público é MULHERES
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | sempre que os filtros são válidos, inclusive com lista vazia | RF-15 / CA-1 a CA-5 |
| 400 | filtro inválido, como `publicoPrioritario=XYZ` | RF-15 / CA-7, RS-16 |

`size` acima de 50 é atendido com 50; sem parâmetros, a página tem 20 itens; o `sort` do cliente
é ignorado, e a ordem é sempre a do prazo (RS-26). Texto com
aspas ou comandos SQL no filtro de cidade é tratado como texto e devolve lista vazia (RS-18). O
cartão mostra título, nome da organização, categoria, público prioritário, modalidade, cidade e
UF, prazo e vagas (RF-15 / CA-6); o selo "Para mulheres" é texto, não só cor (RF-17 / CA-3).

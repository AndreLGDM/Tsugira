# UC-15 — Criar oportunidade

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-11 (CA-1 a CA-6), RF-10 (CA-2, CA-4), RF-06 (CA-2) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-16, RS-21 |
| Endpoint | `POST /api/oportunidades` |
| Perfil | `ORGANIZACAO`, com a organização `APROVADA` |
| Página | `OportunidadeFormPage` |

CRUD 2, criar. A dona da oportunidade é sempre a organização do usuário da sessão: o
`OportunidadeRequest` não tem campo de dona, e um identificador de outra organização no corpo é
ignorado (RF-11 / CA-6, RS-12). O status da organização é lido do banco na hora (RS-13). O
formulário carrega as categorias pelo [UC-09](UC-09-listar-categorias.md), mostra o aviso do
edital (RF-10 / CA-2) e oferece só os sete públicos prioritários da lista fixa (RF-10 / CA-4).

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as OportunidadeFormPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant RO as OrganizacaoRepository
    participant RC as CategoriaRepository
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    U->>P: preenche o formulário e envia
    P->>A: post("/api/oportunidades", dados)
    A->>SEG: POST /api/oportunidades
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: criar(request, usuarioId)
        alt campos fora das regras, valor fora de uma lista ou link que não é https (RS-16, RS-21)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: criar(request, usuarioId)
            S->>RO: findByUsuarioId(usuarioId)
            RO->>DB: SELECT organizacao WHERE usuario_id = ?
            alt organização PENDENTE ou REJEITADA (RS-13)
                S-->>C: AcessoNegadoException
                C-->>A: 403
                A-->>P: erro 403
                P-->>U: "Sua organização ainda não foi aprovada para publicar."
            else prazo anterior à data do servidor
                S-->>C: CampoInvalidoException("prazo")
                C-->>A: 400 com campos
            else categoria inexistente
                S->>RC: findById(categoriaId)
                RC->>DB: SELECT categoria WHERE id = ?
                S-->>C: CampoInvalidoException("categoriaId")
                C-->>A: 400 com campos
            else sucesso
                S->>RC: findById(categoriaId)
                RC->>DB: SELECT categoria WHERE id = ?
                S->>ROP: save(oportunidade)
                ROP->>DB: INSERT oportunidade da organização da sessão
                S-->>C: OportunidadeResponse
                C-->>A: 201 OportunidadeResponse, com Location
                A-->>P: oportunidade criada
                P-->>U: a oportunidade aparece em Minhas oportunidades
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 201 | oportunidade criada para a organização da sessão, mesmo com outra dona no corpo | RF-11 / CA-1, CA-6, RS-12 |
| 400 `campos` | título, descrição, vagas, público, modalidade, cidade ou UF fora das regras | RF-11 / CA-4, RS-16 |
| 400 `campos.link` | "O link deve começar com https://." | RF-11 / CA-5, RS-21 |
| 400 `campos.prazo` | "O prazo deve ser hoje ou uma data futura." | RF-11 / CA-3 |
| 400 `campos.categoriaId` | a categoria não existe | RF-11 / CA-4 |
| 401 | sem sessão ou sessão inválida | RF-06 / CA-1, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RF-06 / CA-2, RS-10 |
| 403 | organização `PENDENTE` ou `REJEITADA`: "Sua organização ainda não foi aprovada para publicar." | RF-11 / CA-2, RS-13 |

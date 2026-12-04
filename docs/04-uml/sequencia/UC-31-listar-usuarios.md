# UC-31 — Listar usuários

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-25 (CA-1, CA-5; CA-9 e CA-10, só na tela), RF-27 (CA-2) |
| Segurança | RS-06, RS-09, RS-10, RS-22, RS-26 |
| Endpoint | `GET /api/usuarios?page=&size=` |
| Perfil | `ADMIN` |
| Página | `AdminUsuariosPage` |

**Fatia 6 (itens 3 e 19 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do usuário
em 2026-12-04).** A chamada e a resposta não mudam: o `UsuarioResumoResponse` continua com `id`,
`nome`, `email`, `perfil` e `ativo`, e **não** traz o histórico de desativação, que não tem rota
de consulta nesta fatia (RS-51). Só a tela muda: no item do `ADMIN` da sessão (`id` igual ao do
usuário do `SessaoProvider`), "Esta é a sua conta." aparece no lugar do botão "Desativar" (RF-25 /
CA-10); o `perfil` de cada item é o que a janela de desativação usa para o texto da organização,
e o resultado de desativar ou reativar aparece junto do item, sem nova chamada a esta rota
([UC-32](UC-32-desativar-ou-reativar-usuario.md)).

O `ADMIN` vê de cada usuário só nome, e-mail, perfil e situação. O `UsuarioResumoResponse` não tem
senha, hash nem data de nascimento (RS-22, RNF-04). A lista é paginada e a ordem é a do servidor:
o parâmetro `sort` do cliente é ignorado, como exige o RS-26, para que ninguém ordene a lista
pela coluna da senha. Quem excluiu a própria conta não aparece, porque a linha foi apagada (RF-27 / CA-2).

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminUsuariosPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: abre a lista de usuários
    P->>A: get("/api/usuarios", parametros)
    A->>SEG: GET /api/usuarios
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: listar(pageable)
        C->>S: listar(pageable)
        S->>RU: findAll(pageable)
        RU->>DB: SELECT usuario ORDER BY id
        S-->>C: página de UsuarioResumoResponse
        C-->>A: 200 página de UsuarioResumoResponse
        A-->>P: página de usuários
        P-->>U: nome, e-mail, perfil e situação de cada usuário
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | página de usuários, sem senha e sem data de nascimento | RF-25 / CA-1, RS-22 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-25 / CA-5, RS-10 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado (RS-26). Na tela, a lista
tem o `Pagination` de 20 por página e a página no endereço (`/admin/usuarios?pagina=2`, regra
comum do [UC-10](UC-10-buscar-oportunidades.md), RNF-10 / CA-12).

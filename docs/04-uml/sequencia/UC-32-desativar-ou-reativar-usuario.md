# UC-32 — Desativar ou reativar usuário

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-25 (CA-2 a CA-5), RF-04 (CA-4) |
| Segurança | RS-03, RS-06, RS-08, RS-09, RS-10, RS-16, RS-22 |
| Endpoint | `PUT /api/usuarios/{id}/situacao` |
| Perfil | `ADMIN` |
| Página | `AdminUsuariosPage` |

O `ADMIN` define a situação de um usuário com o corpo `ativo` verdadeiro ou falso. Desativar não
apaga nada: impede o login, que passa a responder o 401 genérico (RS-03), e derruba a sessão
aberta na requisição seguinte, porque o usuário é lido do banco a cada requisição (RS-06).
Reativar desfaz. O `ADMIN` não desativa a própria conta: o service compara o `id` da rota com o
`usuarioId` da sessão.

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
    U->>P: escolhe Desativar ou Reativar em um usuário
    P->>A: put("/api/usuarios/{id}/situacao", dados)
    A->>SEG: PUT /api/usuarios/{id}/situacao
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: alterarSituacao(id, request, usuarioId)
        alt campo ativo ausente (RS-16)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: alterarSituacao(id, request, usuarioId)
            S->>RU: findById(id)
            RU->>DB: SELECT usuario WHERE id = ?
            alt usuário inexistente
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else desativar a própria conta
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>P: erro 409
                P-->>U: "Você não pode desativar a própria conta."
            else sucesso
                S->>RU: save(usuario)
                RU->>DB: UPDATE usuario SET ativo = ?
                S-->>C: UsuarioResumoResponse
                C-->>A: 200 UsuarioResumoResponse
                A-->>P: usuário atualizado
                P-->>U: a situação passa a Ativo ou Inativo
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | usuário desativado: o login dele com a senha certa passa a responder 401 | RF-25 / CA-2, RF-04 / CA-4, RS-03, RS-06 |
| 200 | usuário reativado: o login volta a responder 200 | RF-25 / CA-3 |
| 400 `campos.ativo` | corpo sem `ativo` | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-25 / CA-5, RS-10 |
| 404 | identificador de usuário que não existe | — |
| 409 | "Você não pode desativar a própria conta." | RF-25 / CA-4 |

Desativar um usuário de perfil `ORGANIZACAO` não tira as oportunidades dele do ar: para isso o
`ADMIN` rejeita a organização ([UC-27](UC-27-rejeitar-organizacao.md)). O 404 não tem critério
de aceitação próprio: segue o comportamento de RF-08 / CA-7.

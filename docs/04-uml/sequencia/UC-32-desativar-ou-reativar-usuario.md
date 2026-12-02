# UC-32 — Desativar ou reativar usuário

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-25 (CA-2 a CA-7), RF-04 (CA-4); RNF-09 (regra 6), só na tela |
| Segurança | RS-03, RS-06, RS-08, RS-09, RS-10, RS-16, RS-22 |
| Endpoint | `PUT /api/usuarios/{id}/situacao` |
| Perfil | `ADMIN` |
| Página | `AdminUsuariosPage` |

O `ADMIN` define a situação de um usuário com o corpo `ativo` verdadeiro ou falso. Desativar não
apaga nada: impede o login, que passa a responder o 401 genérico (RS-03), e derruba a sessão
aberta na requisição seguinte, porque o usuário é lido do banco a cada requisição (RS-06).
Reativar desfaz. O `ADMIN` não desativa a própria conta: o service compara o `id` da rota com o
`usuarioId` da sessão.

Planejamento das lacunas (2026-12-02; fatia 6). "Desativar" abre antes uma janela de confirmação,
e "Cancelar" não faz requisição (RF-25 / CA-7, regra 6 do RNF-09). "Reativar" não pede
confirmação. A chamada e as respostas não mudam.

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
    opt escolheu Desativar (RF-25 / CA-7)
        P-->>U: janela "Desativar a conta de 'Maria Souza'? Ela não vai conseguir entrar até ser reativada.", com "Desativar" e "Cancelar"
    end
    alt escolhe "Cancelar" na janela
        P-->>U: fecha a janela, sem chamar a API, e o usuário continua ativo
    else confirma "Desativar", ou escolheu Reativar (sem janela)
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
    end
```

O nome entre aspas na janela é o do usuário escolhido; a janela é o `Modal` da regra 6 do
RNF-09.

| Resposta | Quando | Critério |
|---|---|---|
| 200 | usuário desativado: o login dele com a senha certa passa a responder 401 | RF-25 / CA-2, RF-04 / CA-4, RS-03, RS-06 |
| 200 | usuário reativado: o login volta a responder 200 | RF-25 / CA-3 |
| 400 `campos.ativo` | corpo sem `ativo` | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-25 / CA-5, RS-10 |
| 404 | identificador de usuário que não existe; nenhum usuário muda | RF-25 / CA-6 |
| 409 | "Você não pode desativar a própria conta." | RF-25 / CA-4 |

Desativar um usuário de perfil `ORGANIZACAO` não tira as oportunidades dele do ar: para isso o
`ADMIN` rejeita a organização ([UC-27](UC-27-rejeitar-organizacao.md)).

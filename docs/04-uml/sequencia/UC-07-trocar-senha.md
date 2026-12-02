# UC-07 — Trocar a senha

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-05 (CA-3, CA-4) |
| Segurança | RS-01, RS-02, RS-04, RS-06, RS-08, RS-09, RS-11, RS-32, RS-33 |
| Endpoint | `PUT /api/usuarios/eu/senha` |
| Perfil | qualquer perfil autenticado |
| Página | `MeusDadosPage` |

A troca exige a senha atual, conferida no backend, e as duas senhas viajam no corpo (RS-32,
RS-33). A nova senha segue a mesma política do cadastro (RS-02) e é gravada como um novo hash
BCrypt (RS-01). As falhas na senha atual contam no **mesmo contador** do login, pelo e-mail da
conta: com o e-mail bloqueado, a resposta é 429 (RS-04). Senha atual com mais de 72 bytes é
tratada como incorreta, nunca como erro interno. A sessão já aberta continua valendo até o token
vencer (risco RR-5).

```mermaid
sequenceDiagram
    actor U as Pessoa autenticada
    participant P as MeusDadosPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant T as TentativaLoginService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: informa a senha atual e a nova senha e salva
    P->>A: put("/api/usuarios/eu/senha", dados)
    A->>SEG: PUT /api/usuarios/eu/senha
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else sessão válida
        SEG->>C: alterarSenha(request, usuarioId)
        alt nova senha fora da política ou senha atual ausente (RS-02, RS-16)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: alterarSenha(request, usuarioId)
            S->>RU: findById(usuarioId)
            RU->>DB: SELECT usuario WHERE id = ?
            S->>T: estaBloqueado(usuario.email)
            alt e-mail bloqueado por excesso de tentativas (RS-04)
                S-->>C: MuitasTentativasException
                C-->>A: 429
            else senha atual com mais de 72 bytes em UTF-8 (RS-32, ADR-022)
                S->>T: registrarFalha(usuario.email)
                S-->>C: CampoInvalidoException("senhaAtual"), sem chamar o PasswordEncoder
                C-->>A: 400 com campos
            else senha atual errada (RS-32)
                S->>PE: matches(senhaAtual, usuario.senha)
                PE-->>S: falso
                S->>T: registrarFalha(usuario.email)
                S-->>C: CampoInvalidoException("senhaAtual")
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>U: "Senha atual incorreta."
            else sucesso
                S->>PE: matches(senhaAtual, usuario.senha)
                PE-->>S: verdadeiro
                S->>PE: encode(novaSenha)
                PE-->>S: novo hash BCrypt
                S->>RU: save(usuario)
                RU->>DB: UPDATE usuario SET senha = novo hash BCrypt
                S-->>C: concluído
                C-->>A: 204
                A-->>P: senha trocada
                P-->>U: confirmação da troca
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 204 | senha trocada: entrar com a nova responde 200 e com a antiga, 401 | RF-05 / CA-3, RS-01 |
| 400 `campos.novaSenha` | nova senha fora da política, com a mensagem do RS-02 | RS-02 |
| 400 `campos.senhaAtual` | "Senha atual incorreta."; a senha não muda e a falha entra no contador | RF-05 / CA-4, RS-04, RS-32 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | sem o token CSRF | RS-08 |
| 429 | cinco senhas atuais erradas em 15 minutos bloquearam o e-mail | RS-04 |

Acertar a senha atual não zera o contador: só o login com sucesso zera (RS-04). Senha atual com
mais de 72 bytes é dada como incorreta sem chamar `PasswordEncoder.matches` (RS-32): o `matches`
do BCrypt cortaria a senha em 72 bytes em vez de recusá-la
([ADR-022](../../decisoes/ADR-022-senha-acima-de-72-bytes.md)).

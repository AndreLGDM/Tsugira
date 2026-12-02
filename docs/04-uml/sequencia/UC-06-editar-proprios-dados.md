# UC-06 — Editar os próprios dados

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-05 (CA-2, CA-5); RF-06 (CA-8), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-11, RS-12, RS-16, RS-22, RS-34 |
| Endpoint | `PUT /api/usuarios/eu` |
| Perfil | qualquer perfil autenticado |
| Página | `MeusDadosPage` |

Só o nome é editável. O `UsuarioRequest` tem apenas `nome`: se o corpo trouxer `email`,
`dataNascimento` ou `perfil`, esses campos são ignorados e os valores gravados continuam os mesmos
(RF-05 / CA-5, RS-12, RS-34). A rota não recebe id (RS-11, caso e).

```mermaid
sequenceDiagram
    actor U as Pessoa autenticada
    participant P as MeusDadosPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: altera o nome e salva
    P->>A: put("/api/usuarios/eu", dados)
    A->>SEG: PUT /api/usuarios/eu
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else sessão válida
        SEG->>C: atualizarEu(request, usuarioId)
        alt nome vazio ou fora de 2 a 120 caracteres (RS-16)
            C-->>A: 400 com campos
        else nome válido
            C->>S: atualizarEu(request, usuarioId)
            S->>RU: findById(usuarioId)
            RU->>DB: SELECT usuario WHERE id = ?
            S->>RU: save(usuario)
            RU->>DB: UPDATE usuario SET nome = ?
            S-->>C: UsuarioResponse
            C-->>A: 200 UsuarioResponse
            A-->>P: usuário atualizado
            P-->>U: "Dados atualizados."
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | nome alterado; `email`, `dataNascimento` e `perfil` do corpo, se vierem, não têm efeito | RF-05 / CA-2, CA-5, RS-12 |
| 400 `campos.nome` | nome fora das regras | RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | sem o token CSRF | RS-08 |

Depois do 200, o `SessaoProvider` atualiza o nome que guarda em memória. A resposta é o mesmo
`UsuarioResponse` do UC-05, com a data de nascimento: é a tela "Meus dados" da própria pessoa
(RS-22). Login e cadastro é que não a trazem.

Na tela (`MeusDadosPage`, fatia 6), sem mudar a chamada: o 401 de "Salvar" com o nome alterado
(sessão vencida) não abre "Sair sem salvar?"; a página guarda o rascunho com `guardarRascunho`,
**sem nenhum campo de senha**, e, depois de a pessoa entrar de novo com a mesma conta, "Meus
dados" volta com "Maria Souza Lima" no nome, os campos de senha vazios, nada enviado e "Mantivemos
o que você tinha preenchido. Confira e envie de novo."; outra conta não vê nada de Maria (RF-06 /
CA-8, RS-07; percurso no
[trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)).

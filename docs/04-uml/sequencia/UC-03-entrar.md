# UC-03 — Entrar

| | |
|---|---|
| Ator | Visitante (com conta de qualquer perfil) |
| Requisitos | RF-04 (CA-1 a CA-4, CA-6) |
| Segurança | RS-03, RS-04, RS-05, RS-07, RS-08, RS-16, RS-22, RS-33 |
| Endpoint | `POST /api/auth/login` |
| Perfil | público |
| Página | `LoginPage`, pelo `entrar` do `SessaoProvider` |

A pessoa entra com e-mail e senha, enviados no corpo, nunca na URL (RS-33). O `LoginRequest` não
tem validação: e-mail vazio, malformado ou com acento recebe o mesmo 401 de senha errada (RS-03,
RS-16). O bloqueio do [RS-04](../../03-seguranca.md#rs-04) é conferido **antes** da senha. A
conferência é do provedor padrão do Spring Security (`AuthenticationManager`), que chama
`UsuarioDetailsService`; não existe comparação de senha própria. No sucesso, o controller grava o
token no cookie `ponte_sessao` (`HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api`,
`Max-Age=1800`); o corpo é um `UsuarioResumoResponse` (`id`, `nome`, `email`, `perfil` e `ativo`),
sem token, sem senha e sem a data de nascimento, que só volta em "Meus dados"
(RF-04 / CA-1, RS-07, RS-22). O `SessaoProvider` guarda esses dados em memória para montar o menu
do perfil.

```mermaid
sequenceDiagram
    actor U as Visitante
    participant P as LoginPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as AuthController
    participant S as AuthService
    participant T as TentativaLoginService
    participant AM as AuthenticationManager
    participant D as UsuarioDetailsService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant DB as MySQL
    participant TK as TokenService
    U->>P: informa e-mail e senha e envia
    P->>A: post("/api/auth/login", credenciais)
    A->>SEG: POST /api/auth/login
    alt sem o token CSRF (RS-08)
        SEG-->>A: 403
    else com o token CSRF
        SEG->>C: login(request)
        C->>S: login(request)
        alt e-mail com mais de 254 caracteres (RS-04)
            S-->>C: AuthenticationException, sem contador e sem banco
            C-->>A: 401
        else e-mail bloqueado (RS-04)
            S->>T: estaBloqueado(email)
            T-->>S: verdadeiro
            S-->>C: MuitasTentativasException
            C-->>A: 429
            A-->>P: erro 429
            P-->>U: "Muitas tentativas. Aguarde 15 minutos e tente de novo."
        else senha com mais de 72 bytes em UTF-8 (RS-03, ADR-022)
            S->>T: estaBloqueado(email)
            S->>T: registrarFalha(email)
            S-->>C: AuthenticationException, sem chamar o AuthenticationManager
            C-->>A: 401
        else e-mail sem conta, senha errada ou conta desativada (RS-03)
            S->>T: estaBloqueado(email)
            S->>AM: authenticate(UsernamePasswordAuthenticationToken)
            AM->>D: loadUserByUsername(email)
            D->>RU: findByEmail(email)
            RU->>DB: SELECT usuario WHERE email = ?
            AM->>PE: matches(senha, hash)
            PE-->>AM: falso
            AM-->>S: AuthenticationException
            S->>T: registrarFalha(email)
            S-->>C: AuthenticationException
            C-->>A: 401
            A-->>P: erro 401
            P-->>U: "E-mail ou senha inválidos."
        else sucesso
            S->>T: estaBloqueado(email)
            S->>AM: authenticate(UsernamePasswordAuthenticationToken)
            AM->>D: loadUserByUsername(email)
            D->>RU: findByEmail(email)
            RU->>DB: SELECT usuario WHERE email = ?
            AM->>PE: matches(senha, hash)
            PE-->>AM: verdadeiro
            AM-->>S: autenticado
            S->>T: registrarSucesso(email)
            S->>RU: findByEmail(email)
            RU->>DB: SELECT usuario WHERE email = ?
            S-->>C: UsuarioResumoResponse
            C->>TK: emitirCookie(usuarioId)
            TK-->>C: cookie ponte_sessao com o JWT de 30 minutos
            C-->>A: 200 UsuarioResumoResponse e Set-Cookie ponte_sessao
            A-->>P: usuário
            P-->>U: menu do perfil
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | credenciais corretas de conta ativa; o cookie é gravado e o contador do e-mail é zerado; a resposta não contém a senha nem a data de nascimento | RF-04 / CA-1, RS-05, RS-07, RS-22 |
| 401 | e-mail sem conta, senha errada, conta desativada, e-mail vazio ou malformado, senha acima de 72 bytes: mesmo status, mesmo corpo, "E-mail ou senha inválidos." | RF-04 / CA-2 a CA-4, RS-03, RS-16 |
| 401 | e-mail com mais de 254 caracteres: não consulta o banco nem entra no contador | RS-04 |
| 403 | sem o token CSRF | RS-08 |
| 429 | quinta falha em 15 minutos bloqueou o e-mail; vale mesmo com a senha certa, que nem é conferida | RF-04 / CA-6, RS-04 |

Quem chama `PasswordEncoder.matches` é o provedor padrão, por trás do `AuthenticationManager`,
nunca o `AuthService`. Para e-mail sem conta, o provedor ainda gasta uma conferência de senha,
para o tempo de resposta não denunciar a diferença (RS-03); para conta desativada, ele recusa
antes de conferir a senha (risco aceito RR-13).

A senha com mais de 72 bytes é barrada pelo `AuthService` **antes** do `AuthenticationManager`, e
isso é obrigatório: o `matches` do BCrypt não recusa senha longa, ele a corta em 72 bytes e
compara, e aceitaria a senha certa de 72 bytes seguida de qualquer texto
([ADR-022](../../decisoes/ADR-022-senha-acima-de-72-bytes.md)). A recusa não consulta o banco:
sai igual para e-mail com conta e sem conta, e por isso não revela se o e-mail existe. Nas duas
recusas que o próprio `AuthService` faz (e-mail acima de 254 caracteres e senha acima de 72
bytes), a exceção é `BadCredentialsException`, subclasse de `AuthenticationException`; o
`ApiExceptionHandler.tratarCredenciaisInvalidas` responde sempre o mesmo corpo.

O e-mail é normalizado por `Usuario.normalizarEmail` antes de qualquer passo: variação de
maiúsculas é a mesma conta e conta no mesmo contador; variação com acento não encontra conta
(RS-16). O menu exibido vem do `perfil` da resposta: "Minhas inscrições" (`CIDADAO`), "Minhas
oportunidades" (`ORGANIZACAO`) ou "Administração" (`ADMIN`). As regras da janela e do bloqueio
estão no diagrama 5 de [`../atividades.md`](../atividades.md#5-limite-de-tentativas-de-senha).

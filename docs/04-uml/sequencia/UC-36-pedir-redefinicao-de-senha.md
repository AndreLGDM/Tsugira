# UC-36 — Pedir a redefinição de senha

| | |
|---|---|
| Ator | Visitante: pessoa com conta de qualquer perfil (`CIDADAO`, `ORGANIZACAO` ou `ADMIN`, P-18) que não consegue entrar |
| Requisitos | RF-29 (CA-1 a CA-3, CA-7); RNF-09 (CA-2, CA-3) e RNF-10 (CA-9), só na tela |
| Segurança | RS-08, RS-09, RS-16, RS-17, RS-33, RS-36, RS-37, RS-38, RS-41, RS-42 |
| Endpoint | `POST /api/auth/senha/pedido` |
| Perfil | público |
| Página | `EsqueciSenhaPage`, em `/esqueci-minha-senha`; chega-se a ela pelo link "Esqueci minha senha" da `LoginPage` |
| Fatia | 6 |

A pessoa informa o e-mail e recebe **sempre a mesma resposta**: 202, sem corpo, exista ou não uma
conta com aquele e-mail, esteja ela ativa ou desativada (RS-36). Dentro da requisição, o
`RedefinicaoSenhaService` só normaliza o e-mail (`Usuario.normalizarEmail`), confere os limites
do [RS-38](../../03-seguranca.md#rs-38) e **agenda** o trabalho: tudo o que depende de a conta
existir (a consulta ao banco, o token, a gravação e o envio) roda em
`LinkRedefinicaoService.enviar`, depois de a resposta ser liberada. Por isso o tempo de resposta
não revela se a conta existe, e uma falha no envio não muda a resposta. O pedido não muda a
senha. O IP é o da conexão (`HttpServletRequest.getRemoteAddr()`), nunca um cabeçalho. O envio
fica atrás da interface `EmailSender`
([ADR-029](../../decisoes/ADR-029-envio-de-email-atras-de-interface.md)).

```mermaid
sequenceDiagram
    actor U as Visitante
    participant P as EsqueciSenhaPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as AuthController
    participant S as RedefinicaoSenhaService
    participant L as LimiteRedefinicaoService
    participant LS as LinkRedefinicaoService
    participant RU as UsuarioRepository
    participant RR as RedefinicaoSenhaRepository
    participant DB as MySQL
    participant E as EmailSender
    U->>P: informa o e-mail e escolhe "Enviar link"
    alt e-mail vazio (RS-17)
        P-->>U: "Informe o e-mail.", sem chamar a API
    else e-mail preenchido
        P->>A: post("/api/auth/senha/pedido", dados)
        A->>SEG: POST /api/auth/senha/pedido
        alt sem o token CSRF (RS-08)
            SEG-->>A: 403
        else com o token CSRF
            SEG->>C: pedirRedefinicao(request, httpRequest)
            alt e-mail vazio (RS-36)
                C-->>A: 400 com campos
            else DTO válido
                C->>S: pedirRedefinicao(request, ip)
                S->>L: registrarPedido(email, ip)
                alt quarto pedido do e-mail ou décimo primeiro do IP em 60 minutos (RS-38)
                    L-->>S: MuitasTentativasException
                    S-->>C: MuitasTentativasException
                    C-->>A: 429
                    A-->>P: erro 429
                    P-->>U: "Muitos pedidos. Aguarde até 1 hora e tente de novo."
                else dentro dos limites
                    opt e-mail com até 254 caracteres (RS-36)
                        S->>LS: enviar(email), agendado para depois da resposta
                    end
                    S-->>C: concluído, sem consultar o banco
                    C-->>A: 202, sem corpo
                    A-->>P: pedido aceito
                    P-->>U: "Se este e-mail estiver cadastrado, você vai receber um link para criar uma nova senha. Confira também a caixa de spam."
                end
            end
        end
    end
    Note over LS,E: depois de a resposta ser liberada, fora da requisição (RS-36)
    LS->>RU: findByEmail(email)
    RU->>DB: SELECT usuario WHERE email = ?
    alt e-mail sem conta ou conta desativada (RS-36)
        Note over LS: termina sem gravar nem enviar nada
    else conta ativa, de qualquer perfil
        LS->>LS: gera o token e calcula RedefinicaoSenha.hashDe(token)
        LS->>RR: findByUsuarioId(usuarioId)
        RR->>DB: SELECT redefinicao_senha WHERE usuario_id = ?
        LS->>RR: save(redefinicaoSenha)
        RR->>DB: INSERT ou UPDATE redefinicao_senha com o hash novo e o vencimento em 30 minutos
        LS->>E: enviarLinkRedefinicao(usuarioId, destinatario, link)
        alt perfil dev (RS-42)
            Note over E: ConsoleEmailSender escreve o link no console, sem e-mail nem nome
        else demais perfis, com SMTP configurado
            Note over E: SmtpEmailSender envia o e-mail de texto fixo, com TLS e autenticação
        else demais perfis, sem SMTP configurado
            Note over E: SmtpEmailSender não envia nem escreve nada
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 202, sem corpo | e-mail com conta ativa, sem conta ou de conta desativada: mesmo status, mesmo corpo (vazio) e a mesma mensagem na tela; só a conta ativa recebe o link | RF-29 / CA-2, CA-3, RS-36 |
| 202, sem corpo | e-mail com mais de 254 caracteres: não entra no contador por e-mail e nada é agendado | RS-36, RS-38 |
| 400 `campos.email` | e-mail vazio ou ausente; o formato não é conferido, como no login | RF-29 / CA-1, RS-16, RS-36 |
| 403 | sem o token CSRF; nenhum e-mail é enviado | RS-08 |
| 429 | quarto pedido para o mesmo e-mail, ou décimo primeiro do mesmo IP, em 60 minutos: "Muitos pedidos. Aguarde até 1 hora e tente de novo."; igual para e-mail com conta e sem conta; nada é agendado | RF-29 / CA-7, RS-38 |

O que roda depois da resposta, em `LinkRedefinicaoService.enviar` (nenhum destes passos muda o
que a pessoa recebeu):

| Passo | Regra | Requisito |
|---|---|---|
| Conta | só conta que existe e está ativa; para as demais, o método termina em silêncio | RS-36 |
| Token | 32 bytes de `SecureRandom`, em Base64 para URL sem preenchimento: 43 caracteres. O banco recebe só `RedefinicaoSenha.hashDe(token)` | RS-37 |
| Um por conta | se a conta já tem registro (`findByUsuarioId`), ele recebe o hash e o vencimento novos; senão, nasce um. O link anterior deixa de valer | RS-37 |
| Vencimento | `venceEm` é o instante do relógio injetado mais 30 minutos | RS-37 |
| Link | `FRONTEND_ORIGEM`, mais `/nova-senha`, mais o fragmento `#token=` e o token; nada do pedido (`Host`, `X-Forwarded-Host`, `Origin`, `Referer`) entra no link | RS-41 |
| Destinatário | o e-mail **gravado na conta**, nunca o texto digitado no pedido | RS-41 |
| Falha no envio | o log recebe só o id da conta e o tipo do erro, nunca a mensagem do erro, o link, o token nem o e-mail | RS-42, RS-33 |

Na tela (`EsqueciSenhaPage`): o campo "E-mail" é `FormField` com `obrigatorio`, `type="email"`,
`autocomplete="email"` e `inputmode="email"` (RNF-10 / CA-9); "Enviar link" é o `Button` com
`carregando` (RNF-09 / CA-2); não há "Cancelar" (RNF-10 / CA-7). A mesma mensagem de sucesso
aparece nos três casos do 202, e a tela não diz se o e-mail existe.

Conferir no Context7 antes do código (seção 7 de
[`03-seguranca.md`](../../03-seguranca.md#7-o-que-estes-requisitos-pedem-às-próximas-fases)): a
execução assíncrona do Spring (`@Async` em um bean separado de quem chama, com `@EnableAsync`),
que é a razão de `enviar` ficar em `LinkRedefinicaoService` e não no próprio
`RedefinicaoSenhaService`; e as propriedades de TLS do `spring-boot-starter-mail`.

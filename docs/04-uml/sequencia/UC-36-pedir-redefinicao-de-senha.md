# UC-36 — Pedir a redefinição de senha

| | |
|---|---|
| Ator | Visitante: pessoa com conta de qualquer perfil (`CIDADAO`, `ORGANIZACAO` ou `ADMIN`, P-18) que não consegue entrar |
| Requisitos | RF-29 (CA-1 a CA-3, CA-7, CA-9, CA-15); RF-04 (CA-13, CA-14: o desvio com sessão ativa, etapa acesso-e-ajuda); RNF-09 (CA-2, CA-3) e RNF-10 (CA-9), só na tela |
| Segurança | RS-08, RS-09, RS-16, RS-17, RS-33, RS-36, RS-37, RS-38, RS-41, RS-42, RS-43 |
| Endpoint | `POST /api/auth/senha/pedido` |
| Perfil | público |
| Página | `EsqueciSenhaPage`, em `/esqueci-minha-senha`; chega-se a ela pelo link "Esqueci minha senha" da `LoginPage` |
| Fatia | 6 |

A pessoa informa o e-mail e recebe **sempre a mesma resposta**: 202, sem corpo, exista ou não uma
conta com aquele e-mail, esteja ela ativa ou desativada (RS-36). Dentro da requisição, o
`RedefinicaoSenhaService` só normaliza o e-mail (`Usuario.normalizarEmail`), confere os limites
do [RS-38](../../03-seguranca.md#rs-38) e **agenda** o trabalho: tudo o que depende de a conta
existir (a consulta ao banco, o token, a gravação e o envio) roda em
`LinkRedefinicaoService.enviar`, **fora da requisição**, em outra thread (`@Async`). A requisição
não espera esse trabalho, que pode começar antes ou depois de a resposta sair: o tempo de resposta
não revela se a conta existe porque nada na resposta depende do resultado, e uma falha no envio
não muda a resposta. O executor tem **2 threads e fila de 100**, nunca ilimitada; com a fila
cheia, o pedido novo é **descartado** pela política de rejeição própria do executor (no
`AsyncConfig`, fora do contrato de classes), que escreve uma linha fixa no log e não lança
exceção, sem fila própria: a resposta continua 202, com o mesmo corpo
(RS-36, PL-13; números em [`05-arquitetura.md`](../../05-arquitetura.md#configuração)). O pedido
não muda a senha. O envio
fica atrás da interface `EmailSender`
([ADR-029](../../decisoes/ADR-029-envio-de-email-atras-de-interface.md)).

**Fatia 6 (itens 9, 17 e 23 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do
usuário em 2026-12-04; ADR-040).** O limite do pedido é **só por e-mail**, contado depois da
normalização: o limite por IP saiu, porque telecentros e redes compartilhadas dividem o mesmo IP.
Com isso o IP deixa de ser lido: `AuthController.pedirRedefinicao`,
`RedefinicaoSenhaService.pedirRedefinicao` e `LimiteRedefinicaoService.registrarPedido` perdem o
parâmetro (`HttpServletRequest httpRequest` e `String ip`), e a constante
`MAXIMO_DE_PEDIDOS_POR_IP` sai. O trabalho assíncrono fica observável sem dado pessoal:
`LinkRedefinicaoService.enviar` captura **qualquer** falha (do banco, do token ou do envio) e
escreve uma linha de log só com o id da conta, quando já o conhece, e o tipo do erro; o descarte
por fila cheia e o 429 escrevem uma linha cada, sem e-mail nem IP (RS-33, RS-42).

**Correções do `/gate` da fatia 6.** (1) O contador por e-mail é uma **tabela fixa de 65 536
posições**, escolhida pelo SHA-256 do e-mail normalizado com um sal secreto sorteado ao iniciar,
**sem despejo**: inundar o backend com e-mails novos não apaga o contador de ninguém; dois e-mails
no mesmo contador só deixam o limite mais rígido, e o sal impede escolher a colisão; o 429 vem só
do limite do contador ([RS-38](../../03-seguranca.md#rs-38), ADR-040). (2) `enviar` não é
transacional: grava com `saveAndFlush`, que confirma a gravação ali mesmo, e só então chama o
`EmailSender`; com o envio dentro da transação, quem abrisse o link, ou pedisse de novo, antes do
commit não acharia o registro.

**Acesso com sessão ativa (etapa acesso-e-ajuda, 2026-12-06; itens 1, 4 e 5 de
[`cenarios/acesso-e-ajuda.md`](../../cenarios/acesso-e-ajuda.md), decisão do usuário; RF-29 /
CA-15, RF-04 / CA-13 e CA-14, [RS-43](../../03-seguranca.md#rs-43)).** Só na tela, sem chamada
nova. A rota `/esqueci-minha-senha` passa a ficar dentro da `RotaDeVisitante`
([trecho comum, seção 5](transversal-cadeia-de-seguranca.md#5-telas-de-acesso-com-sessão-ativa)):
com usuário na sessão, nem o formulário nem a mensagem do 202 aparecem, a API não é chamada e a
tela vai para `destinoSeguro(state.destino)`, que sem destino é a página inicial, trocando a
entrada do histórico, mesmo com `state.email` na navegação (o estado de chegada leva só
`focarTitulo`); enquanto a sessão não é conhecida, só "Carregando...". Com sessão, a Ajuda não
mostra o link "Esqueci minha senha" ([UC-42](UC-42-consultar-ajuda.md)). É conforto, não controle:
a API continua aceitando o pedido com sessão ativa (RS-10, RR-36).

```mermaid
sequenceDiagram
    actor U as Visitante
    participant RV as RotaDeVisitante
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
    U->>RV: abre "/esqueci-minha-senha", pelo link do login, pelo endereço ou pelo voltar do navegador
    alt sessão ainda desconhecida, com carregando do SessaoProvider verdadeiro (RF-04 / CA-14)
        RV-->>U: só "Carregando...", sem nenhum campo
    else há usuário na sessão e state.sessaoExpirada não é verdadeiro (RF-29 / CA-15, RF-04 / CA-13, RS-43)
        RV->>RV: destinoSeguro(state.destino)
        RV-->>U: Navigate para o caminho devolvido, com replace e o estado só com focarTitulo: a tela de destino ou, sem destino, a página inicial, sem o formulário e sem chamar a API
    else sem usuário na sessão
        RV->>P: desenha a EsqueciSenhaPage
    end
    Note over RV,P: o que segue só acontece no último ramo, com a EsqueciSenhaPage na tela
    U->>P: informa o e-mail e escolhe "Enviar link"
    alt e-mail vazio (RS-17)
        P-->>U: "Informe o e-mail.", sem chamar a API
    else e-mail preenchido
        P->>A: post("/api/auth/senha/pedido", dados)
        A->>SEG: POST /api/auth/senha/pedido
        alt sem o token CSRF (RS-08)
            SEG-->>A: 403
        else com o token CSRF
            SEG->>C: pedirRedefinicao(request)
            alt e-mail vazio (RS-36)
                C-->>A: 400 com campos
            else DTO válido
                C->>S: pedirRedefinicao(request)
                S->>L: registrarPedido(email)
                alt quarto pedido no contador do e-mail normalizado em 60 minutos (RS-38, ADR-040)
                    L-->>S: MuitasTentativasException, e uma linha de log sem e-mail nem IP
                    S-->>C: MuitasTentativasException
                    C-->>A: 429
                    A-->>P: erro 429
                    P-->>U: "Muitos pedidos. Aguarde até 1 hora e tente de novo."
                else dentro do limite
                    opt e-mail com até 254 caracteres (RS-36)
                        S->>LS: enviar(email), entregue ao executor (@Async), sem esperar
                        Note over S,LS: fila cheia (100 à espera, 2 threads ocupadas): o executor descarta o pedido e escreve uma linha de log sem e-mail nem IP, e nada muda abaixo
                    end
                    S-->>C: concluído, sem consultar o banco
                    C-->>A: 202, sem corpo
                    A-->>P: pedido aceito
                    P-->>U: a mensagem do 202, que repete o e-mail digitado e recebe o foco
                end
            end
        end
    end
    Note over LS,E: fora da requisição, em uma das 2 threads do executor, antes ou depois de a resposta sair (RS-36)
    LS->>RU: findByEmail(email)
    RU->>DB: SELECT usuario WHERE email = ?
    alt e-mail sem conta ou conta desativada (RS-36)
        Note over LS: termina sem gravar nem enviar nada
    else conta ativa, de qualquer perfil
        LS->>LS: gera o token e calcula RedefinicaoSenha.hashDe(token)
        LS->>RR: findByUsuarioId(usuarioId)
        RR->>DB: SELECT redefinicao_senha WHERE usuario_id = ?
        LS->>RR: saveAndFlush(redefinicaoSenha)
        RR->>DB: INSERT ou UPDATE redefinicao_senha com o hash novo e o vencimento em 30 minutos, confirmado ali mesmo (sem transação em volta)
        Note over LS,E: o envio só sai depois da gravação confirmada
        LS->>E: enviarLinkRedefinicao(usuarioId, destinatario, link)
        alt perfil dev (RS-42)
            Note over E: ConsoleEmailSender escreve o link no console, sem e-mail nem nome
        else demais perfis, com SMTP configurado e destinatário em example.com (ADR-041)
            Note over E: SmtpEmailSender descarta sem abrir conexão e escreve uma linha com o id da conta, sem o e-mail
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
| 202, sem corpo | fila do executor cheia: o pedido é descartado, sem envio, e o log ganha uma linha sem e-mail nem IP; mesmo status e mesmo corpo | RS-36, RS-33 |
| 202, sem corpo | vinte pedidos seguidos do mesmo IP, cada um com um e-mail diferente: todos 202, porque não há limite por IP | RF-29 / CA-7, RS-38, ADR-040 |
| 400 `campos.email` | e-mail vazio ou ausente; o formato não é conferido, como no login | RF-29 / CA-1, RS-16, RS-36 |
| 403 | sem o token CSRF; nenhum e-mail é enviado | RS-08 |
| 429 | quarto pedido para o mesmo e-mail em 60 minutos, contado depois da normalização (` Maria@Exemplo.com` e `maria@exemplo.com` somam juntos): "Muitos pedidos. Aguarde até 1 hora e tente de novo."; igual, com o mesmo corpo, para e-mail com conta e sem conta; nada é agendado, e o log ganha uma linha sem e-mail nem IP | RF-29 / CA-7, RS-38, RS-33, ADR-040 |

O que roda fora da requisição, em `LinkRedefinicaoService.enviar` (nenhum destes passos muda o
que a pessoa recebeu):

| Passo | Regra | Requisito |
|---|---|---|
| Conta | só conta que existe e está ativa; para as demais, o método termina em silêncio | RS-36 |
| Token | 32 bytes de `SecureRandom`, em Base64 para URL sem preenchimento: 43 caracteres. O banco recebe só `RedefinicaoSenha.hashDe(token)` | RS-37 |
| Um por conta | se a conta já tem registro (`findByUsuarioId`), ele recebe o hash e o vencimento novos; senão, nasce um, gravado com `saveAndFlush`, sem transação em volta; o e-mail só sai depois da gravação confirmada. O link anterior deixa de valer | RS-37 |
| Vencimento | `venceEm` é o instante do relógio injetado mais 30 minutos | RS-37 |
| Link | `FRONTEND_ORIGEM`, mais `/nova-senha`, mais o fragmento `#token=` e o token; nada do pedido (`Host`, `X-Forwarded-Host`, `Origin`, `Referer`) entra no link | RS-41 |
| Destinatário | o e-mail **gravado na conta**, nunca o texto digitado no pedido | RS-41 |
| Falha em qualquer passo (fatia 6) | o método captura toda exceção, do banco, do token ou do envio, e nenhuma escapa para o executor; o log recebe só o id da conta (quando a conta já foi lida) e o tipo do erro (o nome simples da classe), nunca a mensagem do erro, o link, o token nem o e-mail | RS-42, RS-33 |

Na tela (`EsqueciSenhaPage`): o campo "E-mail" é `FormField` com `obrigatorio`, `type="email"`,
`autocomplete="email"` e `inputmode="email"` (RNF-10 / CA-9); "Enviar link" é o `Button` com
`carregando` (RNF-09 / CA-2); não há "Cancelar" (RNF-10 / CA-7). A mesma mensagem de sucesso
aparece nos três casos do 202, e a tela não diz se o e-mail existe.

| Regra | Na `EsqueciSenhaPage` | Critério |
|---|---|---|
| Ao abrir | título "Esqueci minha senha", a frase "Informe o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.", o campo "E-mail", "Enviar link" e o link "Voltar para entrar", que leva a `/entrar` sem chamar a API | RF-29 / CA-1, CA-9 |
| E-mail vindo do login | vinda da `LoginPage` pelo link "Esqueci minha senha", a página preenche "E-mail" com `state.email` (o que estava digitado no login), nunca com parâmetro do endereço; sem estado, o campo começa vazio | RF-29 / CA-9, RS-33 |
| Depois do 202 | o campo e o botão dão lugar a "Se este e-mail estiver cadastrado, você vai receber um link para criar uma nova senha. Confira também a caixa de spam.", seguida de "O link vale por 30 minutos. Se você pedir outro, só o mais recente vai funcionar.", de "Se o e-mail não chegar, veja a página Ajuda.", com "Ajuda" como link para `/ajuda` (a página do [UC-42](UC-42-consultar-ajuda.md)), e do link "Voltar para entrar"; o corpo da resposta não muda. **Fatia 6 (item 17):** a mensagem recebe o foco e repete, como texto, o e-mail que a pessoa digitou (o valor do campo, nunca um dado da resposta), para ela perceber um erro de digitação; a mensagem é a mesma com ou sem conta | RF-29 / CA-2, CA-3, RS-36, RS-20 |

Conferir na documentação oficial da biblioteca antes do código (seção 7 de
[`03-seguranca.md`](../../03-seguranca.md#7-o-que-estes-requisitos-pedem-às-próximas-fases)): a
execução assíncrona do Spring (`@Async` em um bean separado de quem chama, com `@EnableAsync`),
que é a razão de `enviar` ficar em `LinkRedefinicaoService` e não no próprio
`RedefinicaoSenhaService`; o executor de 2 threads e fila de 100, com a política de rejeição
própria no bean (o Spring Boot não tem propriedade para ela); e as propriedades de TLS do
`spring-boot-starter-mail`.

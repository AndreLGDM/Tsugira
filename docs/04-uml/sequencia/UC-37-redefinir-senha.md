# UC-37 — Redefinir a senha pelo link

| | |
|---|---|
| Ator | Visitante: pessoa que recebeu o link do [UC-36](UC-36-pedir-redefinicao-de-senha.md) |
| Requisitos | RF-29 (CA-4 a CA-6, CA-8, CA-10); RNF-09 (CA-1, CA-2) e RNF-10 (CA-7, CA-9), só na tela |
| Segurança | RS-01, RS-02, RS-04, RS-07, RS-08, RS-09, RS-16, RS-17, RS-33, RS-37, RS-38, RS-39, RS-40, RS-41 |
| Endpoint | `POST /api/auth/senha/redefinicao` |
| Perfil | público |
| Página | `NovaSenhaPage`, em `/nova-senha` |
| Fatia | 6 |

O link leva o token **no fragmento** do endereço, que o navegador não envia a servidor nenhum
(RS-41). A página lê o token, tira-o da barra de endereço na mesma hora (troca a entrada do
histórico, sem criar outra) e o guarda só na memória. **Abrir a página não chama a API**: não
existe operação de "validar o link", e nenhum `GET` confere nem gasta o token (RS-37, PL-6). O
token só é conferido quando a nova senha é enviada, no corpo do `POST`. A API recebe só o token e
a senha: "Confirmar nova senha" é conferência da tela (P-17). O consumo do token e a gravação da
senha acontecem na **mesma transação**, e o consumo é uma remoção condicionada ao hash e ao
vencimento: de dois usos ao mesmo tempo, só um encontra o registro (RS-37). A redefinição grava o
corte de sessões em `Usuario.senhaAlteradaEm` e **não abre sessão**: a resposta apaga o cookie, e
a pessoa entra com a senha nova (RS-39, RS-40,
[ADR-030](../../decisoes/ADR-030-redefinicao-de-senha-encerra-sessoes.md)).

```mermaid
sequenceDiagram
    actor U as Visitante
    participant P as NovaSenhaPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as AuthController
    participant S as RedefinicaoSenhaService
    participant L as LimiteRedefinicaoService
    participant T as TentativaLoginService
    participant PE as PasswordEncoder
    participant RR as RedefinicaoSenhaRepository
    participant RU as UsuarioRepository
    participant DB as MySQL
    participant TK as TokenService
    U->>P: abre o link recebido por e-mail
    P->>P: lê o token do fragmento, guarda só na memória e tira o fragmento da barra de endereço
    Note over P: abrir a página não chama a API (RS-37)
    alt endereço sem token no fragmento (RF-29 / CA-10)
        P-->>U: "Abra de novo o link que enviamos para o seu e-mail ou peça um novo." e o link "Esqueci minha senha", sem os campos e sem chamar a API
    else token lido
        U->>P: informa a nova senha e a confirmação e envia
        alt senha fora da política, ou confirmação vazia ou diferente (RS-17, P-17)
            P-->>U: mensagem junto ao campo, sem chamar a API
        else formulário válido na tela
            P->>A: post("/api/auth/senha/redefinicao", dados)
            A->>SEG: POST /api/auth/senha/redefinicao
            alt sem o token CSRF (RS-08)
                SEG-->>A: 403
            else com o token CSRF
                SEG->>C: redefinirSenha(request, httpRequest)
                alt nova senha fora da política (RS-02, RS-39)
                    C-->>A: 400 com campos.senha, e o link continua valendo
                else token ausente ou com tamanho diferente de 43 caracteres (RS-16, RS-37)
                    C-->>A: 400 com campos.token
                else DTO válido
                    C->>S: redefinirSenha(request, ip)
                    S->>L: conferirTentativa(ip)
                    alt IP com 10 tentativas com link que não vale em 15 minutos (RS-38)
                        L-->>S: MuitasTentativasException
                        S-->>C: MuitasTentativasException
                        C-->>A: 429, e o link não é gasto
                        A-->>P: erro 429
                        P-->>U: "Muitas tentativas. Aguarde 15 minutos e tente de novo."
                    else token desconhecido, alterado, já usado ou substituído (RS-37)
                        S->>RR: findByTokenHash(tokenHash)
                        RR->>DB: SELECT redefinicao_senha WHERE token_hash = ?
                        S->>L: registrarTentativaInvalida(ip)
                        S-->>C: CampoInvalidoException("token")
                        C-->>A: 400 com campos.token
                        A-->>P: erro 400
                        P-->>U: "Este link não vale mais. Peça um novo." e o link "Esqueci minha senha"
                    else conta desativada depois do pedido (RS-39)
                        S->>RR: findByTokenHash(tokenHash)
                        RR->>DB: SELECT redefinicao_senha WHERE token_hash = ?
                        S->>L: registrarTentativaInvalida(ip)
                        S-->>C: CampoInvalidoException("token")
                        C-->>A: 400 com campos.token
                    else link vencido, ou gasto por outro uso ao mesmo tempo (RS-37)
                        S->>RR: findByTokenHash(tokenHash)
                        RR->>DB: SELECT redefinicao_senha WHERE token_hash = ?
                        S->>RR: consumir(tokenHash, agora)
                        RR->>DB: DELETE redefinicao_senha WHERE token_hash = ? AND vence_em posterior a agora
                        RR-->>S: 0
                        S->>L: registrarTentativaInvalida(ip)
                        S-->>C: CampoInvalidoException("token")
                        C-->>A: 400 com campos.token
                    else sucesso
                        S->>RR: findByTokenHash(tokenHash)
                        RR->>DB: SELECT redefinicao_senha WHERE token_hash = ?
                        S->>RR: consumir(tokenHash, agora)
                        RR->>DB: DELETE redefinicao_senha WHERE token_hash = ? AND vence_em posterior a agora
                        RR-->>S: 1
                        S->>PE: encode(senha)
                        PE-->>S: novo hash BCrypt
                        S->>RU: save(usuario)
                        RU->>DB: UPDATE usuario SET senha = novo hash BCrypt, senha_alterada_em = agora
                        S->>T: registrarSucesso(usuario.email)
                        S-->>C: concluído
                        C->>TK: cookieDeEncerramento()
                        TK-->>C: cookie tsugira_sessao vazio, com Max-Age=0
                        C-->>A: 200, sem corpo, e Set-Cookie tsugira_sessao com Max-Age=0
                        A-->>P: senha redefinida
                        P-->>U: esquece a sessão e abre o login com "Senha alterada. Entre com a nova senha."
                    end
                end
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200, sem corpo, com o cookie de sessão apagado | link válido e senha dentro da política: o token é gasto, a senha é gravada em BCrypt, o corte de sessões é gravado e o contador de tentativas de login do e-mail é zerado; **nenhuma sessão é aberta** | RF-29 / CA-4, RS-01, RS-37, RS-39, RS-40 |
| 400 `campos.senha` | nova senha fora da política, com a mensagem do RS-02; a senha não muda e **o link continua valendo** | RF-29 / CA-6, RS-02, RS-39 |
| 400 `campos.token` | "Este link não vale mais. Peça um novo.": token desconhecido ou alterado, vencido, já usado, substituído por um pedido mais novo, ou de conta desativada ou excluída depois do pedido; também o token ausente ou com tamanho diferente de 43 caracteres, recusado no DTO, que não conta no RS-38. **Mesmo status e mesmo corpo** em todos os casos; a resposta não diz o motivo, e nada muda | RF-29 / CA-5, RS-16, RS-37, RS-39 |
| 403 | sem o token CSRF; a senha não muda | RS-08 |
| 429 | dez tentativas com link que não vale, do mesmo IP, em 15 minutos: "Muitas tentativas. Aguarde 15 minutos e tente de novo.", inclusive com um link válido, que não é gasto | RF-29 / CA-8, RS-38 |

O que o `RedefinicaoSenhaService.redefinirSenha` garante:

| Regra | Como | Requisito |
|---|---|---|
| Limite antes do banco | `LimiteRedefinicaoService.conferirTentativa(ip)` é o primeiro passo; nenhum repository é chamado antes dele | RS-38 |
| Só o hash é comparado | a busca e o consumo usam `RedefinicaoSenha.hashDe(token)`; o token nunca é gravado nem vai para o log | RS-37, RS-42 |
| Conta conferida de novo | a conta do registro precisa estar ativa na hora do uso; a excluída não tem mais registro, porque o [UC-08](UC-08-excluir-conta.md) o apaga | RS-37, RS-39 |
| Uso único e atômico | `consumir` devolve 1 só para quem removeu o registro; com 0, o link não vale. Se a gravação da senha falhar, a transação desfaz a remoção e o token não é gasto | RS-37 |
| Só a senha muda | o service troca o hash da senha e grava `senhaAlteradaEm` (relógio injetado, truncado para o segundo); não reativa conta nem muda perfil, e-mail ou nome | RS-39, RS-40 |
| Login liberado | `TentativaLoginService.registrarSucesso(email)` zera o contador do RS-04: quem errou cinco vezes entra com a senha nova sem esperar | RS-04, RS-39 |
| Sessões encerradas | todo token com `iat` anterior a `senhaAlteradaEm` passa a receber 401 no [trecho comum](transversal-cadeia-de-seguranca.md); a resposta apaga o cookie do navegador que fez a redefinição | RS-07, RS-40 |

A ordem dos ramos segue a regra geral: o 400 do DTO vem antes do service, como no
[UC-07](UC-07-trocar-senha.md). Por isso, com o IP no limite, uma senha fora da política ainda
recebe 400, e não 429: a validação do DTO não olha o token e não revela nada sobre o link. O
token tem exatamente 43 caracteres (32 bytes em Base64 para URL sem preenchimento, como no
[UC-36](UC-36-pedir-redefinicao-de-senha.md)): o DTO recusa qualquer outro tamanho
(`@Size(min = 43, max = 43)`) com o mesmo corpo do link que não vale, e esse 400 não entra no
contador do RS-38, porque um token de outro tamanho nunca é válido.

Na tela (`NovaSenhaPage`):

| Regra | Como | Critério |
|---|---|---|
| Token fora da barra de endereço | ao abrir, a página lê o fragmento e navega para o mesmo caminho sem ele, trocando a entrada do histórico; o token fica só em memória, nunca em `localStorage`, `sessionStorage` nem `console` | RF-29 / CA-4, RS-41, RS-07, RS-33 |
| Token só no corpo | o `apiClient` recebe o token no corpo; o caminho chamado não o contém | RS-41, RS-33 |
| Ao abrir com token | título "Criar nova senha", "Nova senha" com a mesma `dica` do cadastro (a mesma constante do frontend que o cadastro e a troca de senha usam), "Confirmar nova senha", o botão "Salvar nova senha" e o link "Voltar para entrar"; sem "Cancelar" e sem a janela "Sair sem salvar?". "Voltar para entrar" leva a `/entrar` sem chamar a API e sem gastar o link | RF-29 / CA-10, RF-05 / CA-7, RNF-10 / CA-7 |
| Campos | "Nova senha" e "Confirmar nova senha", os dois `Input` com `type="password"` e `autocomplete="new-password"`; com valores diferentes, "As senhas não são iguais." com a conferência do UC-01 (ao sair do campo ou no mesmo tamanho, anúncio `aria-live="polite"`) e ao enviar, sem chamar a API | RF-29 / CA-6, RF-01 / CA-12, RNF-09 / CA-1, RNF-10 / CA-9 |
| Sucesso | a página chama `esquecer()` do `SessaoProvider` e navega para `/entrar` com a mensagem "Senha alterada. Entre com a nova senha." | RF-29 / CA-4, RS-40 |
| Link que não vale | resposta 400: "Este link não vale mais. Peça um novo." com o link "Esqueci minha senha", que leva a `/esqueci-minha-senha` | RF-29 / CA-5 |
| Aberta sem token | endereço sem fragmento (digitado à mão): "Abra de novo o link que enviamos para o seu e-mail ou peça um novo.", com o link "Esqueci minha senha", sem os campos; a API não é chamada | RF-29 / CA-10 |
| 429 | "Muitas tentativas. Aguarde 15 minutos e tente de novo." | RF-29 / CA-8, RS-38 |

Conferir na documentação oficial da biblioteca antes do código: a navegação do React Router que troca a entrada do
histórico (`replace`), usada para tirar o fragmento da barra de endereço (RS-41).

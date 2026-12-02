# UC-01 — Cadastrar-se como cidadão

| | |
|---|---|
| Ator | Visitante |
| Requisitos | RF-01 (CA-1 a CA-14), RF-02 (CA-1 a CA-4, CA-6); RNF-09 (CA-1 a CA-3) e RNF-10 (CA-4, CA-7, CA-9, CA-10), só na tela |
| Segurança | RS-01, RS-02, RS-08, RS-12, RS-16, RS-17, RS-22, RS-30, RS-31, RS-33, RS-34 |
| Endpoint | `POST /api/usuarios` |
| Perfil | público |
| Página | `CadastroCidadaoPage` |

O visitante informa nome, e-mail, senha e data de nascimento e marca o aceite do aviso de
privacidade. A tela espelha as regras e não chama a API enquanto houver erro ou o aceite estiver
desmarcado (RF-01 / CA-6, RF-02 / CA-6), mas quem decide é o backend. O DTO recusa o campo
`perfil` (RF-01 / CA-4): o perfil gravado é sempre `CIDADAO`, definido pelo servidor. A idade é
conferida em `UsuarioService.criarUsuario`, com o relógio injetado. A senha só é gravada depois de
passar pelo `PasswordEncoder` (BCrypt, RS-01). A resposta é um `UsuarioResumoResponse`: não leva a
senha nem a data de nascimento, que só volta em "Meus dados" (RF-01 / CA-1, RS-22).

Planejamento das lacunas (2026-12-02). "Confirmar senha" é conferência **só da tela**: o campo não
vai no corpo, e o `CadastroUsuarioRequest` não muda (RF-01 / CA-12, P-17). Depois do 201 **não há
login automático**: a tela abre o login com o e-mail preenchido, e nenhuma sessão é aberta
(RF-01 / CA-11, P-10). O e-mail viaja no estado da navegação do React Router, nunca no endereço
(RS-33). A chamada e as respostas da API são as mesmas de antes.

```mermaid
sequenceDiagram
    actor U as Visitante
    participant P as CadastroCidadaoPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: preenche os dados, confirma a senha, marca o aceite e envia
    alt formulário com erro, menor de 18 anos ou aceite desmarcado (RS-17, RS-31)
        P-->>U: mensagem junto ao campo, sem chamar a API
    else "Confirmar senha" vazio ou diferente de "Senha" (RF-01 / CA-12, P-17)
        P-->>U: "Confirme a senha." ou "As senhas não são iguais.", sem chamar a API
    else formulário válido na tela
        Note over P: botão "Criar conta" com carregando, disabled e aria-busy="true" (RNF-09 / CA-2)
        P->>A: post("/api/usuarios", dados)
        opt segundo acionamento antes da resposta (RNF-09 / CA-2)
            U->>P: aciona "Criar conta" de novo
            P-->>U: botão desabilitado, nenhuma chamada nova
        end
        A->>SEG: POST /api/usuarios
        SEG->>C: cadastrarCidadao(request)
        alt DTO inválido, sem aceite ou com o campo perfil (RS-02, RS-12, RS-16, RS-31)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: cadastrarCidadao(request)
            S->>S: criarUsuario(request, Perfil.CIDADAO)
            alt menos de 18 anos na data do servidor, ou data futura (RS-34)
                S-->>C: CampoInvalidoException("dataNascimento")
                C-->>A: 400 com campos
            else e-mail normalizado já cadastrado
                S->>RU: existsByEmail(email)
                RU->>DB: SELECT usuario WHERE email = ?
                S-->>C: ConflitoException
                C-->>A: 409
            else sucesso
                S->>RU: existsByEmail(email)
                RU->>DB: SELECT usuario WHERE email = ?
                S->>PE: encode(senha)
                PE-->>S: hash BCrypt
                S->>RU: saveAndFlush(usuario)
                RU->>DB: INSERT usuario
                S-->>C: UsuarioResumoResponse
                C-->>A: 201 UsuarioResumoResponse
                A-->>P: conta criada
                P-->>U: abre o login com "Conta criada. Entre para continuar.", o e-mail preenchido e o foco em "Senha", sem abrir sessão
            end
        end
        Note over P: a resposta chegou, de sucesso ou de erro, e carregando volta a falso
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 201 | conta criada com perfil `CIDADAO`, senha em BCrypt e `criadoEm` do relógio do servidor; a resposta traz `id`, `nome`, `email`, `perfil` e `ativo`, sem a senha e sem a data de nascimento | RF-01 / CA-1, RF-02 / CA-1, RS-01, RS-22, RS-31 |
| 400 `campos` | nome, e-mail ou senha fora das regras | RF-01 / CA-3, CA-7, CA-8, RS-02, RS-16 |
| 400 `campos.perfil` | o corpo traz `perfil` | RF-01 / CA-4, RS-12 |
| 400 `campos.aceitePrivacidade` | sem o aceite: "Para criar a conta, marque que você leu o aviso de privacidade." | RF-01 / CA-5, RS-31 |
| 400 `campos.dataNascimento` | data ausente: "Informe a data de nascimento."; menor de 18 ou data futura: "É preciso ter 18 anos ou mais para se cadastrar." | RF-02 / CA-2 a CA-4, RS-34 |
| 403 | sem o token CSRF | RS-08 |
| 409 | "Este e-mail já está cadastrado.", também quando a unicidade falha no banco | RF-01 / CA-2, RS-23 |

Na tela, sem mudar a chamada (RNF-09 e RF-01 / CA-9; componentes em
[`../classes.md`](../classes.md#componentes-reutilizáveis)):

| Regra | Na `CadastroCidadaoPage` | Critério |
|---|---|---|
| Senha com mostrar e ocultar | o campo "Senha" é o `Input` com `type="password"`, que traz o botão "Mostrar senha"; acioná-lo não envia o formulário nem chama a API | RNF-09 / CA-1 |
| Envio sem clique duplo | "Criar conta" é o `Button` com `carregando` do envio até a resposta: um segundo acionamento não faz outra chamada. Quando a resposta chega, de sucesso ou de erro (400, 409), `carregando` volta a falso | RNF-09 / CA-2 |
| Campos obrigatórios | nome, e-mail, senha, data de nascimento e aceite do aviso de privacidade são `FormField` com `obrigatorio`: o formulário não tem campo opcional | RNF-09 / CA-3 |
| Dica da senha | o `FormField` "Senha" recebe a `dica` exata "Mínimo de 8 caracteres, com letras e números." (com ponto final desde o PR 4, RNF-10 / CA-10), que não cita o limite de 72 bytes. Com uma senha de 73 caracteres sem acento, a tela mostra ao lado do campo "A senha pode ter até 72 caracteres." (texto do PR 4) e não chama a API (validação espelhada, RS-17); o 400 do backend para o mesmo caso é o de RF-01 / CA-7, com a mesma mensagem | RF-01 / CA-7, CA-9, RS-02 |

O que o planejamento das lacunas acrescenta à tela, sem mudar a chamada. A coluna "Onde" diz o PR
ou a fatia que constrói:

| Regra | Na `CadastroCidadaoPage` | Critério | Onde |
|---|---|---|---|
| Confirmar senha | campo obrigatório "Confirmar senha", `Input` com `type="password"` e `autocomplete="new-password"`. Enquanto ele tem o foco e menos caracteres que "Senha", nenhuma mensagem aparece; quando a pessoa sai dele, ou quando ele chega ao tamanho da senha, a tela mostra junto dele, como texto, "As senhas não são iguais." ou "As senhas são iguais.", e daí em diante a mensagem acompanha cada alteração, anunciada sem interromper a digitação (`aria-live="polite"`). Ao enviar com os dois diferentes, "As senhas não são iguais." vira erro do campo; com ele vazio, "Confirme a senha.". Nos dois casos a API não é chamada. O valor não entra em `dados` | RF-01 / CA-12, RNF-09 / CA-1 | PR de senhas |
| Link para o login | "Já tem conta? Entrar" leva a `/entrar` sem enviar nada | RF-01 / CA-10 | PR 4 |
| Depois do 201 | a página navega para `/entrar` com `state.mensagem` "Conta criada. Entre para continuar." e `state.email` com o e-mail cadastrado; a `LoginPage` preenche "E-mail", deixa "Senha" vazia e com o foco ([UC-03](UC-03-entrar.md)). Nenhuma sessão é aberta: abrir uma tela protegida em seguida leva ao login | RF-01 / CA-11 | PR 4 |
| Data de nascimento | três campos, "Dia", "Mês" e "Ano", com `inputmode="numeric"` e `autocomplete` `bday-day`, `bday-month` e `bday-year`, sem calendário nativo. A página monta `dataNascimento` em `aaaa-mm-dd` (dia 10, mês 5 e ano 1990 viram `1990-05-10`); data que não existe (31 de fevereiro) mostra "Informe uma data válida." e ano com dois dígitos ("90") mostra "Informe o ano com 4 números, como 1990.", as duas junto à data, e a API não é chamada | RF-01 / CA-13, RNF-10 / CA-9 | PR 4 |
| Foco depois do erro | validação recusada, na tela ou na API: o foco vai para o primeiro campo com erro | RNF-10 / CA-4 | PR 4 |
| Cancelar e alterações não salvas | "Cancelar" e os links do menu abrem "Sair sem salvar? O que você preencheu será perdido." quando há campo alterado | RNF-10 / CA-7 | PR 4 |
| Link para a organização | "Cadastrar uma organização" leva a `/cadastro/organizacao` sem pedir login | RF-03 / CA-7 | fatia 2 |
| Aviso de privacidade | o aviso ganha a frase "Usamos seu e-mail para você entrar e, se você pedir, para enviar o link de criar uma nova senha." | RF-01 / CA-6, RS-31 | fatia 6 |
| E-mail conferido | na `LoginPage`, junto de "Conta criada. Entre para continuar.", aparecem o e-mail cadastrado e "Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se estiver errado, fale com a equipe pela página Ajuda.", com "Ajuda" como link para `/ajuda` ([UC-42](UC-42-consultar-ajuda.md)) | RF-01 / CA-14 | fatia 6 |

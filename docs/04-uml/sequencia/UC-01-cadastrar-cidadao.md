# UC-01 — Cadastrar-se como cidadão

| | |
|---|---|
| Ator | Visitante |
| Requisitos | RF-01 (CA-1 a CA-19), RF-02 (CA-1 a CA-4, CA-6); RNF-09 (CA-1 a CA-3, CA-5) e RNF-10 (CA-4, CA-7, CA-9, CA-10), só na tela |
| Segurança | RS-01, RS-02, RS-08, RS-12, RS-16, RS-17, RS-22, RS-30, RS-31, RS-33, RS-34, RS-46; RS-47 (fatia 6) |
| Endpoint | `POST /api/usuarios` |
| Perfil | público |
| Página | `CadastroCidadaoPage` |

O visitante informa nome, e-mail, senha e data de nascimento e marca o aceite do aviso de
privacidade. A tela espelha as regras e não chama a API enquanto houver erro ou o aceite estiver
desmarcado (RF-01 / CA-6, RF-02 / CA-6), mas quem decide é o backend. O DTO recusa o campo
`perfil` (RF-01 / CA-4): o perfil gravado é sempre `CIDADAO`, definido pelo servidor. A idade é
conferida em `UsuarioService.criarUsuario`, com o relógio injetado. A senha só é gravada depois de
passar pelo `PasswordEncoder` (BCrypt de custo 12, RS-01,
[ADR-031](../../decisoes/ADR-031-bcrypt-custo-12.md)). A resposta é um `UsuarioResumoResponse`:
não leva a senha nem a data de nascimento, que só volta em "Meus dados" (RF-01 / CA-1, RS-22).

Planejamento das lacunas (2026-12-02). "Confirmar senha" é conferência **só da tela**: o campo não
vai no corpo, e o `CadastroUsuarioRequest` não muda (RF-01 / CA-12, P-17). Depois do 201 **não há
login automático**: a tela abre o login com o e-mail preenchido, e nenhuma sessão é aberta
(RF-01 / CA-11, P-10). O e-mail viaja no estado da navegação do React Router, nunca no endereço
(RS-33).

PR de senhas (2026-12-02). A regra "Senha" passou a aceitar só os caracteres de `!` a `~` e a
exigir pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo; maiúscula e
minúscula contam só `A` a `Z` e `a` a `z` (RS-02,
[ADR-013](../../decisoes/ADR-013-politica-de-senha.md); maiúscula e minúscula acrescentadas por
decisão do usuário na aprovação do planejamento, 2026-12-02). No backend, quem a aplica é o
`SenhaValidaValidator`, com as mensagens na ordem do RS-02: caracteres, mínimo, máximo,
composição. Na tela, a mesma regra fica em um único módulo, `src/regraDaSenha.js`, que o
`validarCadastro` passa a usar no lugar da função própria que tinha. Enquanto a pessoa digita, a
página mostra o aviso de caractere (`avisoDeCaractere`, pela prop `aviso` do `FormField`), e o
componente `RegrasDaSenha` mostra a lista de regras e o medidor de força; o medidor vem de
`import()` dinâmico, feito só por esse componente
([ADR-032](../../decisoes/ADR-032-medidor-de-forca-da-senha.md)). Copiar e recortar são
impedidos pelo `Input`, em todo campo de senha (RS-46). Nada disso chama a API: digitar não faz
requisição, e a chamada e o corpo do cadastro são os mesmos de antes. O diagrama 2 mostra a tela
antes do envio. O aviso de senha vazada (RS-47) é da fatia 6, e a escolha de onde roda a
consulta foi adiada pelo usuário para o planejamento dessa fatia
([seção própria](#aviso-de-senha-vazada-fatia-6-ponto-em-aberto)).

## Diagrama 1 — envio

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
    P->>P: validarCadastro(valores) e conferirConfirmacao(senha, confirmacao)
    alt formulário com erro, senha fora da regra, menor de 18 anos ou aceite desmarcado (RS-02, RS-17, RS-31)
        P-->>U: mensagem junto ao campo, sem chamar a API (na senha, a primeira regra que falha, na ordem caracteres, mínimo, máximo, composição)
    else "Confirmar senha" vazio ou diferente de "Senha" (RF-01 / CA-12, P-17)
        P-->>U: "Confirme a senha." ou "As senhas ainda não são iguais.", como erro do campo, sem chamar a API
    else formulário válido na tela
        Note over P: botão "Criar conta" com carregando, disabled e aria-busy="true" (RNF-09 / CA-2)
        Note over P: fatia 6: aqui entra a consulta de senha vazada do RS-47, desenhada no planejamento da fatia 6 (seção própria, abaixo)
        P->>A: post("/api/usuarios", dados)
        opt segundo acionamento antes da resposta (RNF-09 / CA-2)
            U->>P: aciona "Criar conta" de novo
            P-->>U: botão desabilitado, nenhuma chamada nova
        end
        A->>SEG: POST /api/usuarios
        SEG->>C: cadastrarCidadao(request)
        alt DTO inválido, senha fora da regra, sem aceite ou com o campo perfil (RS-02, RS-12, RS-16, RS-31)
            C-->>A: 400 com campos (em campos.senha, a mensagem do SenhaValidaValidator)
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
                PE-->>S: hash BCrypt de custo 12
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
| 201 | conta criada com perfil `CIDADAO`, senha em BCrypt de custo 12 e `criadoEm` do relógio do servidor; a resposta traz `id`, `nome`, `email`, `perfil` e `ativo`, sem a senha e sem a data de nascimento; `Abcdef1!`, `Abcdef1_` e `Abcdef1-` são aceitas | RF-01 / CA-1, CA-7, RF-02 / CA-1, RS-01, RS-22, RS-31 |
| 400 `campos` | nome, e-mail ou senha fora das regras | RF-01 / CA-3, CA-7, CA-8, RS-02, RS-16 |
| 400 `campos.senha` | uma mensagem por vez, na ordem do RS-02: caractere fora do conjunto ("A senha não pode ter espaços nem acentos.", "A senha não pode ter espaços.", "A senha não pode ter acentos." ou "Use só letras sem acento, números e símbolos do teclado."); "A senha deve ter pelo menos 8 caracteres."; "A senha pode ter até 72 caracteres."; "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." para `12345678`, `abcdefgh`, `abcdefg1`, `abcdef1!` (sem maiúscula), `ABCDEF1!` (sem minúscula), `Abcdefg!` (sem número) e `Abcdefg1` (sem símbolo) | RF-01 / CA-7, CA-17, RS-02 |
| 400 `campos.perfil` | o corpo traz `perfil` | RF-01 / CA-4, RS-12 |
| 400 `campos.aceitePrivacidade` | sem o aceite: "Para criar a conta, marque que você leu o aviso de privacidade." | RF-01 / CA-5, RS-31 |
| 400 `campos.dataNascimento` | data ausente: "Informe a data de nascimento."; menor de 18 ou data futura: "É preciso ter 18 anos ou mais para se cadastrar." | RF-02 / CA-2 a CA-4, RS-34 |
| 403 | sem o token CSRF | RS-08 |
| 409 | "Este e-mail já está cadastrado.", também quando a unicidade falha no banco | RF-01 / CA-2, RS-23 |

## Diagrama 2 — a senha na tela, antes do envio (PR de senhas)

O que acontece enquanto a pessoa preenche "Senha" e "Confirmar senha". Nenhuma mensagem sai do
navegador: o único carregamento é o do medidor, por `import()` dinâmico, que traz arquivos do
próprio site, e só nesta tela e nas outras que definem senha (RS-46, ADR-032). `Z` são os três
pacotes `@zxcvbn-ts/core`, `@zxcvbn-ts/language-common` e `@zxcvbn-ts/language-pt-br`, que o Vite
põe em arquivos à parte; a página inicial e o login não os baixam (RF-01 / CA-18).

```mermaid
sequenceDiagram
    actor U as Visitante
    participant P as CadastroCidadaoPage
    participant F as FormField
    participant I as Input
    participant R as RegrasDaSenha
    participant Z as pacotes do medidor
    U->>P: abre /cadastro
    P->>F: "Senha" com dica DICA_DA_SENHA e sem aviso
    P->>R: monta com senha vazia
    R-->>U: lista "Pelo menos 8 caracteres", "Uma letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo" e "Sem espaços ou acentos", os seis "Pendente", sem medidor
    R->>Z: import() dos três pacotes, uma vez por carga da página
    Z-->>R: medidor pronto (até lá, o lugar do medidor fica vazio e o formulário funciona sem ele)
    loop a cada caractere digitado, colado ou apagado em "Senha"
        U->>I: digita, cola ou apaga
        I->>P: onChange com o valor exato, sem cortar nem apagar caractere
        P->>P: avisoDeCaractere(senha)
        alt caractere fora do conjunto (RF-01 / CA-16)
            P->>F: aviso com a mensagem do caractere
            F-->>U: aviso junto ao campo, anunciado com aria-live="polite"
        else só caracteres aceitos
            P->>F: sem aviso
        end
        P->>R: senha
        R->>R: itensDaRegra(senha) e, com o medidor pronto e a senha não vazia, a nota de 0 a 4
        R-->>U: cada item "Atendido" ou "Pendente", com ícone e texto, e "Força da senha: fraca" (0 ou 1), "média" (2) ou "forte" (3 ou 4)
    end
    Note over P,R: nenhuma requisição enquanto digita (RS-46), e o medidor só informa, não impede o envio
    loop a cada alteração em "Confirmar senha", e ao sair dele
        U->>I: digita, cola, apaga ou sai do campo
        I->>P: onChange ou onBlur (conferida passa a verdadeiro ao sair do campo ou ao chegar ao tamanho de "Senha")
        P->>P: avisoDaConfirmacao(senha, confirmacao, conferida)
        alt confirmação vazia, ou ainda não conferida (com o foco e menos caracteres que "Senha")
            P->>F: sem aviso
        else conferida
            P->>F: aviso "As senhas são iguais." ou "As senhas ainda não são iguais."
            F-->>U: o texto junto ao campo, com aria-live="polite"
        end
    end
    opt copiar ou recortar em qualquer campo de senha, oculto ou à mostra (RS-46)
        U->>I: Ctrl+C, Ctrl+X ou o menu do navegador
        I-->>U: evento cancelado com preventDefault, nada vai para a área de transferência e o valor não muda
    end
    opt colar
        U->>I: Ctrl+V ou o menu do navegador
        I->>P: onChange com o valor colado (colar não é cancelado)
    end
```

## Aviso de senha vazada (fatia 6, ponto em aberto)

O [RS-47](../../03-seguranca.md#rs-47) deixa ao diagrama da fatia 6 a escolha entre consultar o
serviço Pwned Passwords pelo backend ou pelo navegador, e pede o aviso **antes** do envio, para a
pessoa decidir se continua ([ADR-033](../../decisoes/ADR-033-aviso-de-senha-vazada.md)). As duas
saídas mudam um requisito antes do código, e por isso a consulta não está desenhada. **Decisão
adiada pelo usuário para o planejamento da fatia 6** (aprovação do PR de senhas, 2026-12-02); até
lá, as duas saídas continuam valendo:

- **Pelo backend** (a recomendação do RS-47): para o aviso vir antes do cadastro, a consulta tem
  de ser uma operação própria, chamada no envio. Ela é **pública** (o cadastro e a redefinição não
  têm sessão), e a lista de operações públicas do RS-09 é fechada. O teste "RS-47: o cadastro
  responde 201 com o serviço de senhas vazadas fora do ar" passaria a valer para essa operação.
- **Pelo navegador** (`crypto.subtle` e `fetch`): nenhuma operação nova, mas o aviso de privacidade
  (RS-31) passa a citar a consulta, e o serviço vê o IP da pessoa.

O que já vale nas duas: a consulta acontece no envio, nunca ao digitar (RS-46); só os 5 primeiros
caracteres do SHA-1 saem, com `Add-Padding: true`; sem resposta em 2 s, com erro ou corpo fora do
formato, segue sem aviso; com o aviso, o cadastro não é enviado naquele clique, e o envio seguinte
com a mesma senha cadastra (201); trocando a senha, o aviso some. O ponto da chamada está marcado
no diagrama 1. A mesma decisão vale para UC-02, UC-07 e UC-37. Os avisos de senha igual à atual
(UC-07) e igual à anterior (UC-37) não dependem dela e estão desenhados.

## Na tela

Na tela, sem mudar a chamada (RNF-09 e RF-01 / CA-9; componentes em
[`../classes.md`](../classes.md#componentes-reutilizáveis)):

| Regra | Na `CadastroCidadaoPage` | Critério |
|---|---|---|
| Senha com mostrar e ocultar | o campo "Senha" é o `Input` com `type="password"`, que traz o botão "Mostrar senha"; acioná-lo não envia o formulário nem chama a API | RNF-09 / CA-1 |
| Envio sem clique duplo | "Criar conta" é o `Button` com `carregando` do envio até a resposta: um segundo acionamento não faz outra chamada. Quando a resposta chega, de sucesso ou de erro (400, 409), `carregando` volta a falso | RNF-09 / CA-2 |
| Campos obrigatórios | nome, e-mail, senha, "Confirmar senha", data de nascimento e aceite do aviso de privacidade são `FormField` com `obrigatorio`: o formulário não tem campo opcional | RNF-09 / CA-3 |
| Dica da senha | o `FormField` "Senha" recebe `dica={DICA_DA_SENHA}`, de `src/regraDaSenha.js`: exatamente "Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo.", com ponto final. Nem a dica nem a lista citam o limite de 72 caracteres. Com 73 caracteres que cumprem as demais regras, nada aparece enquanto a pessoa digita, o campo não corta o que passa de 72 (sem `maxLength`), e ao enviar a tela mostra "A senha pode ter até 72 caracteres." ao lado do campo, sem chamar a API; o 400 do backend para o mesmo caso é o de RF-01 / CA-7 | RF-01 / CA-7, CA-9, RNF-10 / CA-10, RS-02, RS-17 |

O que o planejamento das lacunas acrescenta à tela, sem mudar a chamada. A coluna "Onde" diz o PR
ou a fatia que constrói:

| Regra | Na `CadastroCidadaoPage` | Critério | Onde |
|---|---|---|---|
| Confirmar senha | campo obrigatório "Confirmar senha", `Input` com `type="password"` e `autocomplete="new-password"`. Enquanto ele tem o foco e menos caracteres que "Senha", nenhuma mensagem aparece; quando a pessoa sai dele, ou quando ele chega ao tamanho da senha, a tela mostra junto dele, como texto, "As senhas ainda não são iguais." ou "As senhas são iguais.", e daí em diante a mensagem acompanha cada alteração: `avisoDaConfirmacao(senha, confirmacao, conferida)` a calcula, e a prop `aviso` do `FormField` a mostra (`aria-live="polite"`); `conferida` é estado da página, que passa a verdadeiro ao sair do campo ou ao chegar ao tamanho de "Senha", e campo vazio não mostra aviso. Ao enviar, `conferirConfirmacao(senha, confirmacao)` devolve "Confirme a senha." (vazio) ou "As senhas ainda não são iguais." (diferente), que vira erro do campo, e a API não é chamada. O valor não entra em `dados` | RF-01 / CA-12, RNF-09 / CA-1 | PR de senhas |
| Link para o login | "Já tem conta? Entrar" leva a `/entrar` sem enviar nada | RF-01 / CA-10 | PR 4 |
| Depois do 201 | a página navega para `/entrar` com `state.mensagem` "Conta criada. Entre para continuar." e `state.email` com o e-mail cadastrado; a `LoginPage` preenche "E-mail", deixa "Senha" vazia e com o foco ([UC-03](UC-03-entrar.md)). Nenhuma sessão é aberta: abrir uma tela protegida em seguida leva ao login | RF-01 / CA-11 | PR 4 |
| Data de nascimento | três campos, "Dia", "Mês" e "Ano", com `inputmode="numeric"` e `autocomplete` `bday-day`, `bday-month` e `bday-year`, sem calendário nativo. A página monta `dataNascimento` em `aaaa-mm-dd` (dia 10, mês 5 e ano 1990 viram `1990-05-10`); data que não existe (31 de fevereiro) mostra "Informe uma data válida." e ano com dois dígitos ("90") mostra "Informe o ano com 4 números, como 1990.", as duas junto à data, e a API não é chamada | RF-01 / CA-13, RNF-10 / CA-9 | PR 4 |
| Foco depois do erro | validação recusada, na tela ou na API: o foco vai para o primeiro campo com erro | RNF-10 / CA-4 | PR 4 |
| Cancelar e alterações não salvas | "Cancelar" e os links do menu abrem "Sair sem salvar? O que você preencheu será perdido." quando há campo alterado | RNF-10 / CA-7 | PR 4 |
| Link para a organização | "Cadastrar uma organização" leva a `/cadastro/organizacao` sem pedir login | RF-03 / CA-7 | fatia 2 |
| Aviso de privacidade | o aviso ganha a frase "Usamos seu e-mail para você entrar e, se você pedir, para enviar o link de criar uma nova senha." | RF-01 / CA-6, RS-31 | fatia 6 |
| E-mail conferido | na `LoginPage`, junto de "Conta criada. Entre para continuar.", aparecem o e-mail cadastrado e "Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se estiver errado, fale com a equipe pela página Ajuda.", com "Ajuda" como link para `/ajuda` ([UC-42](UC-42-consultar-ajuda.md)) | RF-01 / CA-14 | fatia 6 |

O que o PR de senhas acrescenta à tela (diagrama 2), sem mudar a chamada. Fica em quatro peças,
para valer igual no cadastro de organização (fatia 2), na troca de senha e em "Criar nova senha"
(fatia 6):

| Regra | Como | Critério | Onde |
|---|---|---|---|
| Lista de regras | logo abaixo de "Senha", o `RegrasDaSenha` mostra desde o início "Pelo menos 8 caracteres", "Uma letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo" e "Sem espaços ou acentos", sem ponto final (não são dica, RNF-10 / CA-10), cada um com ícone (`aria-hidden="true"`) e o estado em texto para leitor de tela, "Atendido" ou "Pendente", marcado em tempo real. Os itens vêm de `itensDaRegra(senha)`: com `tsugira`, atendidos "Uma letra minúscula" e "Sem espaços ou acentos"; com `tsugira1`, também "Pelo menos 8 caracteres" e "Um número"; com `Tsugira1`, também "Uma letra maiúscula", e só "Um símbolo" pendente; com `Tsugira#2026a`, os seis; com `Tsugirá#2026a`, "Sem espaços ou acentos" volta a pendente; com `TSUGIRá#2026`, "Uma letra minúscula" e "Sem espaços ou acentos" pendentes (o `á` não conta como minúscula). Senha vazia: os seis pendentes. Enviando com `abcdefg1`, `abcdef1!` ou `ABCDEF1!`, "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." junto ao campo, sem chamar a API | RF-01 / CA-15 | PR de senhas |
| Aviso de caractere | a cada alteração, a página passa `aviso={avisoDeCaractere(senha)}` ao `FormField` "Senha": `Tsugira 2026!`, "A senha não pode ter espaços."; `Tsugirá#2026` e `Coraçao#2026`, "A senha não pode ter acentos."; `Tsugirá 2026!`, "A senha não pode ter espaços nem acentos."; `Tsugira#2026€` e `Tsugirá#2026€`, "Use só letras sem acento, números e símbolos do teclado." O aviso fica em região `aria-live="polite"`, não apaga o caractere e some quando o caractere é apagado. Ao enviar com o aviso, `validarSenha` devolve a mesma mensagem, que vira erro do campo, e a API não é chamada; ao alterar o campo de novo, o erro dele é limpo e o aviso volta a acompanhar a digitação | RF-01 / CA-16, RS-02 | PR de senhas |
| Medidor de força | abaixo da lista, só com a senha não vazia: "Força da senha: fraca" (nota 0 ou 1), "Força da senha: média" (2) ou "Força da senha: forte" (3 ou 4), em texto, atualizado a cada alteração, com o dicionário em português do Brasil. Não impede o envio: senha que cumpre a regra com força "fraca" é aceita (201). O `RegrasDaSenha` faz o `import()` dos três pacotes ao montar; a `HomePage` e a `LoginPage` não o usam | RF-01 / CA-18, ADR-032, RS-46 | PR de senhas |
| Copiar e recortar | o `Input` com `type="password"` cancela os eventos de copiar e de recortar, com a senha oculta ou à mostra; colar continua permitido. Vale para "Senha" e "Confirmar senha" sem nada na página | RNF-09 / CA-5, RS-46 | PR de senhas |
| Validação da senha ao enviar | `validarCadastro` chama `validarSenha(senha)`, de `src/regraDaSenha.js`, e mostra a primeira regra que falha, com o mesmo texto do backend | RF-01 / CA-7, CA-9, CA-15, CA-16, RS-17 | PR de senhas |
| Senha vazada | no envio, antes do cadastro, a consulta do RS-47 (onde roda, decidido no planejamento da fatia 6: seção acima); achada, "Esta senha aparece em vazamentos de dados conhecidos. Você pode usá-la, mas é mais seguro escolher outra." junto a "Senha", com `aria-live="polite"`, sem enviar o cadastro; o envio seguinte, com a mesma senha, cadastra (201); trocando a senha, o aviso some | RF-01 / CA-19, RS-47, ADR-033 | fatia 6 |

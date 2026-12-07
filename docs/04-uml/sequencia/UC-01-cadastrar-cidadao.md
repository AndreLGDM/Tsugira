# UC-01 — Cadastrar-se como cidadão

| | |
|---|---|
| Ator | Visitante |
| Requisitos | RF-01 (CA-1 a CA-21; o CA-21, nome aparado, é a decisão (b) do PR 4; CA-23, o desvio com sessão ativa, na etapa acesso-e-ajuda; CA-24, o envio sem confirmação, e o CA-13 revisto, na Fase 7), RF-02 (CA-1 a CA-4, CA-6, CA-7; CA-8 a CA-10, na Fase 7), RF-04 (CA-13, CA-14: o desvio); RNF-03 (CA-1, a data que o leitor de JSON não lê, no [trecho comum, seção 6](transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)); RNF-09 (CA-1 a CA-3, CA-5) e RNF-10 (CA-4, CA-7, CA-9, CA-10, CA-13, CA-23), só na tela |
| Segurança | RS-01, RS-02, RS-08, RS-09, RS-12, RS-16, RS-17, RS-22, RS-23, RS-30, RS-31, RS-33, RS-34, RS-43, RS-46, RS-47 |
| Endpoint | `POST /api/usuarios` (diagrama 1); `POST /api/auth/senha/vazamento` (diagrama 3) |
| Perfil | público (os dois) |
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
página mostra o aviso imediato (`avisoDaSenha`, pela prop `aviso` do `FormField`), e o componente
`RegrasDaSenha` mostra a lista de regras, o medidor de força e o motivo; o medidor vem de
`import()` dinâmico, feito só por esse componente
([ADR-032](../../decisoes/ADR-032-medidor-de-forca-da-senha.md)). Copiar e recortar são
impedidos pelo `Input`, em todo campo de senha, e colar, só em "Confirmar senha" (RS-46). O
diagrama 2 mostra a tela antes do envio; nada dele chama a API.

Teste do PR de senhas (2026-12-02, decisões do usuário; PS-9 a PS-14 de
[`03-seguranca.md`](../../03-seguranca.md#teste-do-pr-de-senhas-2026-12-02)). A dica em texto da
senha sai: a lista de regras faz esse papel (RF-01 / CA-9). A senha acima de 72 caracteres ganha
aviso imediato, que bloqueia o envio sem cortar o texto (RF-01 / CA-9). O medidor passa a barra de
3 segmentos com o texto ao lado, na escala 0 a 2 "fraca", 3 "média" e 4 "forte", com os
dicionários comum, inglês, português do Brasil e português sem acento, o nome e o e-mail do
formulário como dados pessoais e, abaixo dele, o motivo da força (RF-01 / CA-18, CA-20). Colar
fica bloqueado só em "Confirmar senha", com aviso (RF-01 / CA-12, RNF-09 / CA-5). E a consulta de
senha vazada entra já neste PR, **pelo backend**, ao sair do campo "Senha" com a senha dentro da
regra (RF-01 / CA-19, RS-47, [ADR-033](../../decisoes/ADR-033-aviso-de-senha-vazada.md)): é o
diagrama 3, com uma operação pública nova, o 13º par do RS-09.

Consulta na pausa (2026-12-02, decisão do usuário no mesmo PR; PS-16 de
[`03-seguranca.md`](../../03-seguranca.md#teste-do-pr-de-senhas-2026-12-02)). A consulta de senha
vazada passa a ser pedida também 500 ms depois da última alteração de "Senha", e não só ao sair do
campo, sempre só com a senha dentro da regra e no máximo uma vez por senha enquanto a tela está
aberta. Quem pede é um hook novo, `useConsultaDeVazamento(senha)`, o mesmo nas quatro telas que
definem senha (RF-01 / CA-19, RF-03, RF-05 / CA-10, RF-29 / CA-12). O aviso vira um balão logo
abaixo do campo, pela prop nova `balao` do `FormField`, e, com ele na tela, o `RegrasDaSenha` não
mostra o motivo (prop nova `vazada`, RF-01 / CA-20). A página deixa de ter o estado `senhaVazada`,
a referência `senhaDoCampo` e a região própria do aviso. Backend e rota não mudam: no diagrama 3,
muda só o lado da tela.

Falha da consulta (2026-12-02, decisão do usuário no mesmo PR; PS-17 de
[`03-seguranca.md`](../../03-seguranca.md#rs-47)). A consulta que falha não conta como feita: o
hook guarda só os resultados que vieram da operação e conta as consultas enviadas de cada senha, e
a mesma senha pode ser consultada de novo uma única vez, na próxima pausa de 500 ms ou ao sair do
campo, nunca enquanto outra consulta dela espera resposta (RF-01 / CA-19, RS-47). No mesmo dia, o
usuário decidiu também que, com o Pwned Passwords fora do ar, a operação responde **503**, e não
mais 200 com `vazada` falso, para a tela distinguir a falha de uma senha não encontrada (RF-01 /
CA-19): `VazamentoSenhaService.consultarVazamento` lança a exceção nova
`ConsultaDeVazamentoIndisponivelException`, e o `ApiExceptionHandler` a transforma em 503 com
detalhe fixo. Para a tela, o 503 é falha como as demais. A rota, a assinatura do controller e a
chamada não mudam.

PR 4, base de usabilidade (2026-12-02). A rota, o corpo e as respostas não mudam; muda o que a
tela e o service fazem com eles. **Nome aparado** (RF-01 / CA-21; decisão (b) do usuário, achado
da auditoria): o `validarCadastro` confere o nome sem os espaços das pontas (`trim()`, que já
remove o espaço não separável, U+00A0), a página envia o nome assim, e
`UsuarioService.criarUsuario` também o apara antes de conferir e de gravar, **inclusive do espaço
não separável (U+00A0)**, que o `strip()` do Java não remove (achado do portão de qualidade): o
nome que, aparado, fica com menos de 2 caracteres (no teste, `"  M  "`), e o nome feito só de
espaços não separáveis, que passa no `@NotBlank`, recebem o mesmo 400 em `campos.nome`, e o nome
gravado nunca tem espaço nas pontas. A conferência de tamanho do service vem antes da de idade.
**Data em três campos** (RF-01 / CA-13): o componente novo `CampoDataDeNascimento` mostra "Dia",
"Mês" e "Ano", que aceitam só algarismos, até 2 em "Dia" e "Mês" e até 4 em "Ano" (o que não é
algarismo é descartado ao digitar ou colar, e o que passa do tamanho também), avançam o foco
sozinhos de "Dia" para "Mês" e de "Mês" para "Ano", com o conteúdo do campo seguinte selecionado,
voltam com `Backspace` em campo vazio e recebem a data inteira colada em qualquer dos três
(`7/12/2000`, `07-12-2000`, `07.12.2000`, `07 12 2000`, `07122000` e, desde a Fase 6,
`2000-12-07`; linha "Data de nascimento" da tabela "Na tela"); ao sair do grupo com algo digitado,
a mensagem da data aparece pela mesma `validarData(dia, mes, ano)` do envio, agora exportada e com
uma mensagem por parte vazia (ajustes do usuário no PR 4, RF-01 / CA-13). **Validação ao sair do
campo** (RNF-10 / CA-13): "Nome" e "E-mail" com algo digitado são validados ao perder o foco, com
`validarCadastro(valores)[campo]`, a mesma função do envio; com a mensagem na tela, cada mudança a
recalcula; "Confirmar senha" segue o RF-01 / CA-12, e "Senha", a lista de regras; a função nova `montarData(dia, mes, ano)`, de `validacao.js`, monta a
`dataNascimento` em `aaaa-mm-dd` que vai no corpo, e o `validarCadastro` passa a receber `dia`,
`mes` e `ano` no lugar de `dataNascimento`. **Depois do 201** (RF-01 / CA-11): a página navega para
`/entrar` com a mensagem e o e-mail no estado da navegação, sem a tela intermediária de hoje.
**Foco** (RNF-10 / CA-4): o erro da tela ou o 400 da API levam o foco ao primeiro campo com erro, e
o erro sem campo (409, 500, falha de rede), à mensagem. Desde a Fase 6 (RNF-10 / CA-21, só
apresentação), com **dois ou mais** campos com erro no envio, o foco vai ao `ResumoDeErros`, no
início do formulário, no lugar do primeiro campo; com um só, nada muda
([`../classes.md`](../classes.md#componentes-reutilizáveis)). **Sair sem salvar** (RNF-10 / CA-7): o
botão "Cancelar" e o componente novo `AvisoDeSaida`. **Lista de regras** (RF-01 / CA-15): com
caractere proibido, o item "Só letras sem acento, números e símbolos, sem espaços" mostra "Não
atendido", com ícone e cor de erro, no lugar de "Pendente" (campo novo `naoAtendido` de
`itensDaRegra`). Contratos em [`../classes.md`](../classes.md#o-que-o-pr-4-base-de-usabilidade-acrescentou).

Fase 7 (verificação, 2026-12-06; F7-1, F7-12, F7-15 e F7-23 de
[`cenarios/fase-7.md`](../../cenarios/fase-7.md), decisões do usuário; RF-02 / CA-8 a CA-10, RF-01 /
CA-13 revisto e CA-24, [RS-34](../../03-seguranca.md#rs-34)). A rota, o corpo, as respostas e as
assinaturas não mudam; nenhum método novo. **No servidor**, `UsuarioService.criarUsuario` deixa de
somar anos à data recebida (o `nascimento.plusYears(18)` estourava com o ano `+999999999` e dava
500): com `hoje = LocalDate.now(clock)`, recusa por idade mínima quando
`nascimento.isAfter(hoje.minusYears(18))` e por idade máxima quando
`!nascimento.isAfter(hoje.minusYears(121))`. Os limites saem só do relógio, e nenhuma conta é feita
sobre o valor recebido. A data futura, inclusive `+999999999-12-31`, cai na primeira comparação
(RF-02 / CA-8); `-999999999-01-01` e `0999-12-31`, na segunda. Quem nasceu em 29/02 completa 18
anos em 1º/03 nos anos não bissextos (Lei 810/1949, art. 3º): com o relógio em 2026-02-28,
`hoje.minusYears(18)` é 2008-02-28, e 2008-02-29 é recusado; em 2026-03-01 o limite é 2008-03-01, e
ele é aceito (RF-02 / CA-9). A ordem do service fica: nome aparado, data ausente, 18 anos, 120 anos
e, só depois, o e-mail: com a data recusada, `existsByEmail` não é chamado (RR-2). A data que o
leitor de JSON nem consegue ler (`+1000000000-01-01`, `2026-02-30`, `31/12/2000`) não chega ao
service: é o 400 em `campos.dataNascimento` com "Valor inválido." do
[trecho comum, seção 6](transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)
(RNF-03 / CA-1). **Na tela**, `validarData(dia, mes, ano)` (mesma assinatura) segue a mesma regra:
compara a data, como número (ano × 10000 + mês × 100 + dia), com hoje menos 18 anos e com hoje menos
121 anos, com o dia do limite levado ao último dia do mês quando ele não existe no ano alvo (como o
`minusYears`), e devolve também "A data indica mais de 120 anos. Confira o ano de nascimento."
(RF-02 / CA-10); com o ano 9999, a mensagem dos 18 anos. A colagem com dia e mês dentro da faixa e
ano de 4 algarismos fora de 1900 a 2100 preenche os três campos e recebe na hora essa conferência
(`01/01/1890` e `20081202` dão a frase dos 120 anos; `01/01/2200`, a dos 18; RF-01 / CA-13). E o
envio sem resposta (rede caída, 20 s) ou com qualquer 5xx mostra, no lugar das mensagens de rede, o
aviso fixo de alerta "Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar
de novo.", com o link "Entrar" (RF-01 / CA-24), sem chamada nova à API.

## Diagrama 1 — envio

O envio não espera a consulta de senha vazada nem depende dela: com o aviso na tela, a chamada e
o corpo são os mesmos de sem aviso, e a resposta também (RS-47).

Acesso com sessão ativa (etapa acesso-e-ajuda, 2026-12-06; itens 1, 4 e 5 de
[`cenarios/acesso-e-ajuda.md`](../../cenarios/acesso-e-ajuda.md), decisão do usuário; RF-01 /
CA-23, RF-04 / CA-13 e CA-14, [RS-43](../../03-seguranca.md#rs-43)), só na tela, sem chamada nova.
A rota `/cadastro` passa a ficar dentro da `RotaDeVisitante`
([trecho comum, seção 5](transversal-cadeia-de-seguranca.md#5-telas-de-acesso-com-sessão-ativa)):
com usuário na sessão, o formulário não aparece em nenhum momento e a tela vai para
`destinoSeguro(state.destino)`, que sem destino é a página inicial, trocando a entrada do
histórico; enquanto a sessão não é conhecida, só "Carregando...". O ramo está no começo do diagrama
abaixo e vale também para os diagramas 2 e 3, que começam com a página já na tela. É conforto,
não controle: a API continua aceitando o cadastro com sessão ativa (RS-10, RR-36).

```mermaid
sequenceDiagram
    actor U as Visitante
    participant RV as RotaDeVisitante
    participant P as CadastroCidadaoPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>RV: abre "/cadastro", pelo endereço, por um link ou pelo voltar do navegador
    alt sessão ainda desconhecida, com carregando do SessaoProvider verdadeiro (RF-04 / CA-14)
        RV-->>U: só "Carregando...", sem nenhum campo
    else há usuário na sessão e state.sessaoExpirada não é verdadeiro (RF-01 / CA-23, RF-04 / CA-13, RS-43)
        RV->>RV: destinoSeguro(state.destino)
        RV-->>U: Navigate para o caminho devolvido, com replace e o estado só com focarTitulo: a tela de destino ou, sem destino, a página inicial, sem o formulário e sem chamar a API
    else sem usuário na sessão
        RV->>P: desenha a CadastroCidadaoPage
    end
    Note over RV,P: o que segue só acontece no último ramo, com a CadastroCidadaoPage na tela
    opt o foco sai de "Nome" ou de "E-mail" com algo digitado (RNF-10 / CA-13, PR 4)
        U->>P: sai do campo, com o valor não vazio
        P->>P: sairDoCampo(evento), que guarda em erros[campo] o que validarCadastro(valores)[campo] devolver
        P-->>U: a mensagem do campo, com o ícone dos avisos e aria-live="polite", ou nenhuma, sem chamar a API
    end
    opt o foco sai do grupo "Dia", "Mês" e "Ano" com algo digitado em algum deles (RF-01 / CA-13, PR 4)
        U->>P: sai do grupo da data, por Tab, clique ou toque fora dele (passar de um campo do grupo a outro não conta)
        P->>P: sairDaData(), chamada pelo aoSairDoGrupo do CampoDataDeNascimento, que guarda em erros.dataNascimento o que validarData(dia, mes, ano) devolver
        P-->>U: a primeira mensagem da data que se aplicar, com o ícone dos avisos e aria-live="polite", e o destaque só nos campos vazios ou, sem campo vazio, nos três, sem chamar a API
    end
    opt com a mensagem de "Nome", "E-mail" ou da data na tela, a pessoa muda o valor
        P->>P: alterar(evento) ou alterarData({ dia, mes, ano }) recalcula com validarCadastro(valores)[campo] ou validarData(dia, mes, ano)
        P-->>U: a próxima mensagem que se aplicar, ou nenhuma quando o valor fica válido
    end
    U->>P: preenche os dados, com a data em "Dia", "Mês" e "Ano" do CampoDataDeNascimento, confirma a senha, marca o aceite e envia
    P->>P: validarCadastro(valores) e conferirConfirmacao(senha, confirmacao)
    alt formulário com erro, nome aparado fora de 2 a 120 caracteres, data incompleta, inexistente ou com ano sem 4 números, senha fora da regra ou acima de 72 caracteres, menor de 18 anos, mais de 120 anos (Fase 7, RF-02 / CA-10, comparação numérica) ou aceite desmarcado (RS-02, RS-17, RS-31, RS-34)
        P-->>U: mensagem junto ao campo (a da data junto aos três campos), com o foco no primeiro campo com erro ou, desde a Fase 6, com dois ou mais campos com erro, no ResumoDeErros, sem chamar a API (na senha, a primeira regra que falha, na ordem caracteres, mínimo, máximo, composição)
    else "Confirmar senha" vazio ou diferente de "Senha" (RF-01 / CA-12, P-17)
        P-->>U: "Confirme a senha." ou "As senhas ainda não são iguais.", como erro do campo, sem chamar a API
    else formulário válido na tela
        Note over P: botão "Criar conta" com carregando, disabled e aria-busy="true" (RNF-09 / CA-2)
        Note over P: o balão de senha vazada (diagrama 3), se estiver na tela, não impede o envio (RF-01 / CA-19)
        Note over P: dados com nome aparado (trim) e dataNascimento igual a montarData(dia, mes, ano), sem confirmacao, dia, mes e ano (PR 4)
        P->>A: post("/api/usuarios", dados)
        opt segundo acionamento antes da resposta (RNF-09 / CA-2)
            U->>P: aciona "Criar conta" de novo
            P-->>U: botão desabilitado, nenhuma chamada nova
        end
        A->>SEG: POST /api/usuarios
        SEG->>C: cadastrarCidadao(request)
        alt DTO inválido, senha fora da regra, sem aceite ou com o campo perfil (RS-02, RS-12, RS-16, RS-31)
            C-->>A: 400 com campos (em campos.senha, a mensagem do SenhaValidaValidator)
            A-->>P: erro 400 com campos
            P-->>U: a mensagem da API junto a cada campo, com o foco no primeiro campo com erro ou, desde a Fase 6, com dois ou mais campos com erro, no ResumoDeErros (RNF-10 / CA-4, CA-21)
        else DTO válido
            C->>S: cadastrarCidadao(request)
            S->>S: criarUsuario(request, Perfil.CIDADAO), com o nome aparado nas pontas do espaço comum e do não separável (U+00A0) antes de conferir e de gravar (PR 4)
            Note over S: Fase 7: hoje = LocalDate.now(clock), e os limites saem só dele (hoje.minusYears(18) e hoje.minusYears(121)),<br/>sem somar anos ao nascimento recebido (RF-02 / CA-8, RS-34)
            alt nome aparado com menos de 2 caracteres, inclusive o nome só de espaços não separáveis (RF-01 / CA-21)
                S-->>C: CampoInvalidoException("nome")
                C-->>A: 400 com campos.nome
            else data de nascimento ausente (RF-02 / CA-3)
                S-->>C: CampoInvalidoException("dataNascimento", "Informe a data de nascimento.")
                C-->>A: 400 com campos.dataNascimento
            else nascimento.isAfter(hoje.minusYears(18)): menos de 18 anos, data futura (até +999999999-12-31) ou 29/02 antes de 1º/03 (RS-34, RF-02 / CA-2, CA-4, CA-8, CA-9)
                S-->>C: CampoInvalidoException("dataNascimento", "É preciso ter 18 anos ou mais para se cadastrar.")
                C-->>A: 400 com campos.dataNascimento, sem consultar o e-mail
            else nascimento não é depois de hoje.minusYears(121): mais de 120 anos, inclusive 0999-12-31 e -999999999-01-01 (RS-34, RF-02 / CA-7, CA-8)
                S-->>C: CampoInvalidoException("dataNascimento", "A data indica mais de 120 anos. Confira o ano de nascimento.")
                C-->>A: 400 com campos.dataNascimento, sem consultar o e-mail
            else e-mail normalizado já cadastrado
                S->>RU: existsByEmail(email)
                RU->>DB: SELECT usuario WHERE email = ?
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>P: erro 409, sem campos
                P-->>U: "Este e-mail já está cadastrado.", com o foco na mensagem (RNF-10 / CA-4)
            else sucesso
                S->>RU: existsByEmail(email)
                RU->>DB: SELECT usuario WHERE email = ?
                S->>PE: encode(senha)
                PE-->>S: hash BCrypt de custo 12
                S->>RU: saveAndFlush(usuario)
                RU->>DB: INSERT usuario, com o nome aparado
                S-->>C: UsuarioResumoResponse
                C-->>A: 201 UsuarioResumoResponse
                A-->>P: conta criada
                P->>P: navigate("/entrar", { state: { mensagem: "Conta criada. Entre para continuar.", email } }), sem passar pelo AvisoDeSaida
                P-->>U: a LoginPage com a mensagem, o e-mail conferido e o foco em "Senha", com focus({ preventScroll: true }) para a mensagem continuar visível em 360 px, sem abrir sessão (UC-03)
            end
        end
        opt a chamada rejeita sem confirmação: rede caída, 20 s sem resposta (status 0) ou qualquer 5xx, da API ou do proxy (Fase 7, RF-01 / CA-24)
            A-->>P: erro com status 0 ou 5xx (semConfirmacao, de src/mensagens.js)
            P-->>U: no lugar de "Não foi possível conectar..." e de "O serviço não respondeu...", o Alert fixo de alerta "Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.", com o link "Entrar" para /entrar e o foco, e o que foi preenchido continua nos campos
        end
        Note over P: a resposta chegou, de sucesso ou de erro, e carregando volta a falso
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 201 | conta criada com perfil `CIDADAO`, senha em BCrypt de custo 12 e `criadoEm` do relógio do servidor; a resposta traz `id`, `nome`, `email`, `perfil` e `ativo`, sem a senha e sem a data de nascimento; `Abcdef1!`, `Abcdef1_` e `Abcdef1-` são aceitas; também com o aviso de senha vazada na tela | RF-01 / CA-1, CA-7, CA-19, RF-02 / CA-1, RS-01, RS-22, RS-31, RS-47 |
| 400 `campos` | nome, e-mail ou senha fora das regras | RF-01 / CA-3, CA-7, CA-8, RS-02, RS-16 |
| 400 `campos.nome` | **PR 4:** o nome passa no `@NotBlank` e no `@Size` mas, aparado do espaço comum e do não separável (U+00A0), tem menos de 2 caracteres (no teste, `"  M  "`, e o nome só com U+00A0): "O nome deve ter de 2 a 120 caracteres.", lançado por `UsuarioService.criarUsuario` como `CampoInvalidoException("nome", ...)`; com `"  Maria Souza  "`, 201 e o nome gravado é `Maria Souza` | RF-01 / CA-21, decisão (b) do usuário, RS-16 |
| 400 `campos.senha` | uma mensagem por vez, na ordem do RS-02: caractere fora do conjunto ("A senha não pode ter espaços nem acentos.", "A senha não pode ter espaços.", "A senha não pode ter acentos." ou "Use só letras sem acento, números e símbolos do teclado."); "A senha deve ter pelo menos 8 caracteres."; "A senha pode ter até 72 caracteres."; "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." para `12345678`, `abcdefgh`, `abcdefg1`, `abcdef1!` (sem maiúscula), `ABCDEF1!` (sem minúscula), `Abcdefg!` (sem número) e `Abcdefg1` (sem símbolo) | RF-01 / CA-7, CA-17, RS-02 |
| 400 `campos.perfil` | o corpo traz `perfil` | RF-01 / CA-4, RS-12 |
| 400 `campos.aceitePrivacidade` | sem o aceite: "Para criar a conta, marque que você leu o aviso de privacidade." | RF-01 / CA-5, RS-31 |
| 400 `campos.dataNascimento` | data ausente: "Informe a data de nascimento."; menor de 18 ou data futura: "É preciso ter 18 anos ou mais para se cadastrar."; mais de 120 anos: "A data indica mais de 120 anos. Confira o ano de nascimento." **Fase 7:** `+999999999-12-31` recebe a mensagem dos 18 anos, e `-999999999-01-01` e `0999-12-31`, a dos 120, nunca 500; com o relógio em 2026-02-28, 2008-02-29 recebe a dos 18 anos, e em 2026-03-01 é aceito (201); com a data recusada e um e-mail já cadastrado, a resposta é este 400, e não o 409, e `existsByEmail` não é chamado. A data que nem pode ser lida (`+1000000000-01-01`, `2026-02-30`, `31/12/2000`) recebe "Valor inválido." nesta chave, pelo `ApiExceptionHandler` ([trecho comum, seção 6](transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)) | RF-02 / CA-2 a CA-4 e CA-7 a CA-9, RNF-03 / CA-1, RS-23, RS-34 |
| 403 | sem o token CSRF | RS-08 |
| 409 | "Este e-mail já está cadastrado.", também quando a unicidade falha no banco | RF-01 / CA-2, RS-23 |

## Diagrama 2 — a senha na tela, antes do envio (PR de senhas)

O que acontece enquanto a pessoa preenche "Senha" e "Confirmar senha". Nenhuma mensagem deste
diagrama sai do navegador: o único carregamento é o do medidor, por `import()` dinâmico, que traz
arquivos do próprio site, e só nesta tela e nas outras que definem senha (RS-46, ADR-032). A única
chamada antes do envio é a consulta de senha vazada do diagrama 3, 500 ms depois da última
alteração de "Senha" ou ao sair dele; enquanto a pessoa digita sem essa pausa, nada é enviado. `Z` são os quatro
pacotes `@zxcvbn-ts/core`, `@zxcvbn-ts/language-common`, `@zxcvbn-ts/language-en` e
`@zxcvbn-ts/language-pt-br`, que o Vite põe em arquivos à parte; a página inicial e o login não os
baixam (RF-01 / CA-18). As palavras do português sem acento não vêm de pacote nem de arquivo: o
`RegrasDaSenha` as deriva do dicionário pt-br quando ele chega (PS-14). O nome e o e-mail entram no
medidor como dados pessoais, calculados por `dadosPessoais(nome, email)`, e não saem do navegador.

```mermaid
sequenceDiagram
    actor U as Visitante
    participant P as CadastroCidadaoPage
    participant F as FormField
    participant I as Input
    participant R as RegrasDaSenha
    participant Z as pacotes do medidor
    U->>P: abre /cadastro
    P->>F: "Senha" sem dica e sem aviso
    P->>R: monta com senha vazia e dadosPessoais(nome, email)
    R-->>U: lista "Pelo menos 8 caracteres", "Uma letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo" e "Só letras sem acento, números e símbolos, sem espaços", os seis "Pendente", sem barra nem texto de força
    R->>Z: import() dos quatro pacotes, uma vez por carga da página
    Z-->>R: pacotes carregados
    R->>R: deriva as palavras do pt-br sem acento e monta o medidor com os dicionários comum, inglês, pt-br e pt-br sem acento
    Note over R: até o medidor ficar pronto, ou se o carregamento falhar, a senha não vazia mostra 1 segmento e "Força da senha: fraca", sem motivo, e o formulário funciona
    loop a cada caractere digitado, colado ou apagado em "Senha"
        U->>I: digita, cola ou apaga
        I->>P: onChange com o valor exato, sem cortar nem apagar caractere
        P->>P: avisoDaSenha(senha), e useConsultaDeVazamento(senha) recomeça a contagem de 500 ms e devolve vazada da senha nova (diagrama 3)
        alt caractere fora do conjunto (RF-01 / CA-16)
            P->>F: aviso com a mensagem do caractere
            F-->>U: aviso junto ao campo, com ícone e cor de alerta, anunciado com aria-live="polite"
        else só caracteres aceitos e mais de 72 caracteres (RF-01 / CA-9)
            P->>F: aviso "A senha pode ter até 72 caracteres."
            F-->>U: o mesmo estilo de alerta, com aria-live="polite", e o campo continua com todos os caracteres
        else só caracteres aceitos e até 72 caracteres
            P->>F: sem aviso
        end
        P->>R: senha, dadosPessoais(nome, email) e vazada (diagrama 3)
        R->>R: itensDaRegra(senha) e, com o medidor pronto e a senha não vazia, check(senha, dadosPessoais), com a nota limitada a 2 enquanto algum item estiver pendente ou a senha passar de 72 caracteres
        alt senha vazia
            R-->>U: a lista, sem barra nem texto de força
        else senha não vazia
            R-->>U: cada item "Atendido" ou "Pendente", com ícone e texto, ou, no item "Só letras sem acento, números e símbolos, sem espaços" com caractere proibido (naoAtendido), "Não atendido" com ícone e cor de erro (PR 4), a barra de 3 segmentos e, ao lado, textoDaForca(nota): 1 segmento e "fraca" (0 a 2), 2 e "média" (3) ou 3 e "forte" (4)
            R-->>U: abaixo da barra, motivoDaForca(feedback, sequence) quando a força não é "forte", a biblioteca devolveu aviso ou sugestão e vazada é falso (sem o balão do diagrama 3, RF-01 / CA-20), e, com um dado pessoal de 3 caracteres ou mais na senha, o feedback passado é o de userInputs
        end
    end
    Note over P,R: alterar "Nome completo" ou "E-mail" também passa dadosPessoais(nome, email) novos ao RegrasDaSenha, que recalcula a nota<br/>nenhuma requisição enquanto digita sem pausa de 500 ms (RS-46), e o medidor só informa, não impede o envio
    loop a cada alteração em "Confirmar senha", e ao sair dele
        U->>I: digita, apaga ou sai do campo
        I->>P: onChange ou onBlur (conferida passa a verdadeiro ao sair do campo com valor, desde a 4ª rodada do portão do PR 4, ou ao chegar ao tamanho de "Senha")
        P->>P: avisoDaConfirmacao(senha, confirmacao, conferida)
        alt confirmação vazia, ou ainda não conferida (com o foco e menos caracteres que "Senha")
            P->>F: sem aviso
        else conferida e diferente
            P->>F: aviso "As senhas ainda não são iguais."
            F-->>U: o texto junto ao campo, com ícone e cor de alerta, com aria-live="polite"
        else conferida e igual
            P->>F: aviso "As senhas são iguais." com sucesso
            F-->>U: o texto junto ao campo, com ícone e cor de sucesso, com aria-live="polite"
        end
    end
    opt copiar ou recortar em qualquer campo de senha, oculto ou à mostra (RS-46)
        U->>I: Ctrl+C, Ctrl+X ou o menu do navegador
        I-->>U: evento cancelado com preventDefault, nada vai para a área de transferência e o valor não muda
    end
    opt colar em "Senha"
        U->>I: Ctrl+V ou o menu do navegador
        I->>P: onChange com o valor colado (colar não é cancelado)
    end
    opt colar em "Confirmar senha", o Input com confirmacao (RNF-09 / CA-5)
        U->>I: Ctrl+V ou o menu do navegador
        I-->>U: evento cancelado com preventDefault, o valor não muda e "Digite a senha de novo para confirmar." aparece junto ao campo, com ícone e cor de alerta e aria-live="polite"
        U->>I: digita no campo
        I->>P: onChange, e o aviso de colar sai, dando lugar à conferência acima
    end
```

## Diagrama 3 — consulta de senha vazada na pausa e ao sair de "Senha"

Decidido pelo usuário no teste do PR de senhas (PS-9): a consulta é do **backend**, por uma
operação pública própria, chamada só com a senha dentro da regra (`validarSenha` sem mensagem: os
seis itens atendidos e até 72 caracteres); fora da regra, nada é chamado. O corpo leva só a senha (PS-10); o `VazamentoSenhaRequest` não tem e-mail nem nome,
e, como em toda operação pública, o cookie de sessão é ignorado
([ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md)). A senha é validada
pelo `@SenhaValida` **antes** de qualquer consulta. O `VazamentoSenhaService` calcula o SHA-1 em
hexadecimal maiúsculo e manda ao Pwned Passwords só os 5 primeiros caracteres, com
`Add-Padding: true`, pelo `RestClient` do Spring, com 2 segundos para conectar e para ler; o
endereço base vem da propriedade `tsugira.pwned-passwords.url`, que os testes apontam para um
servidor local. Qualquer falha do serviço (sem resposta em 2 segundos, conexão recusada, status
diferente de 200 corpo vazio ou linha fora do formato) faz o service lançar
`ConsultaDeVazamentoIndisponivelException`, que o `ApiExceptionHandler` transforma em 503
`problem+json` com o detalhe fixo "A consulta de senha vazada está indisponível agora.", sem o
motivo (RF-01 / CA-19, RS-47; antes, 200 com `vazada` falso).

Na tela (revisto pelo usuário no mesmo PR, PS-16, [ADR-033](../../decisoes/ADR-033-aviso-de-senha-vazada.md)),
quem pede a consulta é o hook `useConsultaDeVazamento(senha)`, de `src/useConsultaDeVazamento.js`,
que a página chama a cada desenho com a senha do campo e que devolve `{ vazada, consultarAoSair }`.
Ele pede a consulta em dois momentos: 500 ms depois da última alteração de "Senha" (`setTimeout`
num efeito que depende só da senha: cada alteração faz `clearTimeout` e recomeça a contagem, e
alterar outro campo não a recomeça) e, na hora, quando a pessoa sai do campo (`consultarAoSair()`,
no `onBlur`). O hook guarda, criados dentro dele a cada montagem, `resultados`
(`useRef(new Map())`, senha → vazada, só com as respostas 200 da operação), `tentativas`
(`useRef(new Map())`, senha → número de consultas enviadas) e `pendentes` (`useRef(new Set())`, as
senhas com consulta esperando resposta). Consulta uma senha só se ela está dentro da regra, não tem
resultado, não está em `pendentes` e tem menos de 2 tentativas; ao enviar, põe a senha em
`pendentes` e soma 1 em `tentativas`. A resposta tira a senha de `pendentes` e grava o resultado.
A falha (a chamada rejeitada: 400, 403, 500, 503 ou falha de rede) só tira a senha de `pendentes`, sem
resultado: a mesma senha pode ser consultada de novo uma única vez, na próxima saída do campo ou na
próxima pausa de 500 ms com ela no campo (o temporizador recomeça só quando a senha muda), e depois
da segunda falha não é mais consultada enquanto a tela está montada (decisão do usuário, PS-17;
antes, a falha contava como consultada). O Pwned Passwords fora do ar chega à tela como 503 e é
falha como as outras: nenhum balão, nenhum resultado e uma única nova tentativa.
`vazada` é verdadeiro só quando `resultados` tem verdadeiro para a senha que está no campo: a
resposta de uma senha antiga vai para `resultados` sem mudar a tela, voltar a uma senha com
resultado mostra o resultado guardado sem nova chamada, e a resposta ou a falha que chega com a
tela desmontada é ignorada. Com `vazada` verdadeiro, a página passa o texto `AVISO_DE_SENHA_VAZADA`,
de `src/regraDaSenha.js`, à prop `balao` do `FormField` "Senha" e `vazada` ao `RegrasDaSenha`, que
deixa de mostrar o motivo (RF-01 / CA-20). Falha da própria operação não mostra nada. Os dois mapas
e o conjunto ficam só na memória da tela: nunca em `localStorage`, `sessionStorage`, endereço,
contexto, variável de módulo, log nem `console` (RS-46, RS-47). Os dados são só os do formulário:
nada é lido ou gravado no banco, por isso não há repository nem MySQL neste diagrama.

```mermaid
sequenceDiagram
    actor U as Visitante
    participant P as CadastroCidadaoPage
    participant F as FormField
    participant R as RegrasDaSenha
    participant H as useConsultaDeVazamento
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as AuthController
    participant S as VazamentoSenhaService
    participant PP as Pwned Passwords
    U->>P: abre /cadastro
    P->>H: useConsultaDeVazamento(senha), com a senha vazia e resultados, tentativas e pendentes vazios, criados nesta montagem
    loop a cada alteração de "Senha", digitada, colada ou apagada (diagrama 2)
        U->>P: altera "Senha"
        P->>H: useConsultaDeVazamento(senha), com a senha nova
        H->>H: clearTimeout do temporizador anterior e setTimeout de 500 ms para a senha nova
        alt a senha nova tem vazada verdadeiro em resultados (já respondida nesta tela)
            H-->>P: vazada verdadeiro, sem chamada
            P->>F: balao com AVISO_DE_SENHA_VAZADA
            P->>R: vazada verdadeiro
        else sem resultado (nunca consultada, pendente ou só com falha) ou com vazada falso em resultados
            H-->>P: vazada falso
            P->>F: sem balao
            P->>R: vazada falso
        end
    end
    Note over P,H: alterar outro campo redesenha a página, mas não recomeça a contagem, porque o efeito do temporizador depende só de senha
    alt 500 ms sem alterar "Senha"
        H->>H: o temporizador dispara para a senha do campo
    else a pessoa sai de "Senha" antes da pausa (onBlur)
        U->>P: sai do campo "Senha"
        P->>H: consultarAoSair()
        Note over H: o temporizador segue e, ao disparar, não chama se a consulta da saída espera resposta ou já respondeu, e, se ela já falhou, é a nova tentativa
    end
    H->>H: validarSenha(senha), resultados, pendentes e tentativas
    alt senha fora da regra, com algum item pendente, caractere fora do conjunto ou mais de 72 caracteres (RF-01 / CA-19)
        Note over H: nenhuma chamada, e nenhum balão
    else senha com resultado guardado, verdadeiro ou falso (RS-47)
        Note over H: nenhuma chamada, e vazada continua o resultado guardado
    else senha em pendentes, com uma consulta esperando resposta (RS-47)
        Note over H: nenhuma chamada, nem em paralelo
    else senha sem resultado e com 2 tentativas, as duas com falha (RF-01 / CA-19, RS-47)
        Note over H: nenhuma chamada nesta tela, vazada falso e nenhum balão
    else senha dentro da regra, sem resultado, fora de pendentes e com 0 ou 1 tentativa
        H->>H: põe a senha em pendentes e soma 1 em tentativas, antes de enviar
        H->>A: post("/api/auth/senha/vazamento", dados), com só a senha em dados
        A->>SEG: POST /api/auth/senha/vazamento
        alt sem o token CSRF (RS-08)
            SEG-->>A: 403, e o serviço externo não recebe pedido
        else com o token CSRF, par público do RS-09 (o cookie de sessão é ignorado)
            SEG->>C: consultarVazamento(request)
            alt senha fora do @SenhaValida (RS-02)
                C-->>A: 400 com campos.senha e a mensagem do RS-02, sem chamar o service
            else senha válida
                C->>S: consultarVazamento(request)
                S->>S: SHA-1 dos bytes da senha em hexadecimal maiúsculo, prefixo com os 5 primeiros caracteres
                S->>PP: GET /range/{prefixo} com Add-Padding: true, 2 s para conectar e 2 s para ler
                alt 200 com o sufixo de 35 caracteres numa linha de contagem maior que 0
                    PP-->>S: linhas SUFIXO:CONTAGEM
                    S-->>C: VazamentoSenhaResponse(true)
                    C-->>A: 200 VazamentoSenhaResponse, só com vazada
                else 200 sem o sufixo, ou com ele só em linha de contagem 0 (preenchimento)
                    PP-->>S: linhas SUFIXO:CONTAGEM
                    S-->>C: VazamentoSenhaResponse(false)
                    C-->>A: 200 VazamentoSenhaResponse, só com vazada
                else sem resposta em 2 s, conexão recusada, status diferente de 200, corpo vazio ou alguma linha fora do formato
                    PP-->>S: falha
                    S->>S: registra só uma frase fixa com o status ou o nome da classe da exceção, nunca a mensagem, a senha, o hash nem o prefixo (RS-33)
                    S-->>C: lança ConsultaDeVazamentoIndisponivelException, sem mensagem com dados nem causa
                    C-->>A: 503 problem+json pelo ApiExceptionHandler, com o detalhe fixo "A consulta de senha vazada está indisponível agora.", sem o motivo
                end
            end
        end
        A-->>H: a resposta, ou o erro (400, 403, 500, 503, falha de rede)
        alt a tela foi desmontada antes da resposta (RS-47)
            Note over H: a resposta ou a falha é ignorada, porque os mapas morreram com a tela, e nada é redesenhado nem dá erro
        else vazada verdadeiro
            H->>H: tira a senha de pendentes, grava vazada verdadeiro em resultados e redesenha a página
            alt o campo ainda tem a senha consultada
                H-->>P: vazada verdadeiro
                P->>F: balao com AVISO_DE_SENHA_VAZADA
                F-->>U: logo abaixo do campo e acima da lista, o balão com a seta para o campo, o IconeDoAviso e "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.", no aria-describedby do campo e anunciado com aria-live="polite"
                P->>R: vazada verdadeiro
                R-->>U: a barra e o texto da força continuam, sem o motivo (RF-01 / CA-20)
            else o campo já tem outra senha (resposta antiga)
                Note over P,H: vazada continua o da senha do campo, e nada muda na tela<br/>voltar à senha consultada mostra o balão guardado em resultados, sem nova chamada
            end
        else vazada falso
            H->>H: tira a senha de pendentes e grava vazada falso em resultados
            Note over H: a senha não é consultada de novo nesta tela<br/>nenhum balão e nenhuma mensagem de erro
        else falha da consulta, a chamada rejeitada (400, 403, 500, 503 do serviço fora do ar, falha de rede)
            H->>H: tira a senha de pendentes, sem gravar em resultados
            Note over H: nenhum balão e nenhuma mensagem de erro<br/>com 1 tentativa, a mesma senha pode ser consultada mais uma vez, na próxima saída do campo ou pausa de 500 ms<br/>com 2, não é mais consultada nesta tela (RF-01 / CA-19, RS-47)
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 `{"vazada": true}` | o serviço traz o sufixo do SHA-1 numa linha de contagem maior que 0; a tela mostra o balão enquanto o campo tem essa senha, e o cadastro segue com a mesma senha (201 no diagrama 1) | RF-01 / CA-19, RS-47 |
| 200 `{"vazada": false}` | o serviço não traz o sufixo, ou só numa linha de contagem 0. Para o hook é resposta, guardada em `resultados`: a senha não é consultada de novo nesta tela | RF-01 / CA-19, RS-47 |
| 400 `campos.senha` | senha fora da regra do RS-02 (no teste, `abcdefg1` e 73 caracteres), com a mensagem do RS-02; o serviço externo não é chamado. Pela tela isso não acontece: fora da regra, o hook não chama | RS-02, RS-47 |
| 403 | sem o token CSRF; o serviço externo não recebe pedido. Para o hook, como o 500, o 503 e a falha de rede, é falha da consulta: nenhum balão, e a senha pode ser consultada mais uma vez | RS-08, RS-47 |
| 503 `problem+json` | o serviço não responde em 2 segundos, recusa a conexão, responde com status diferente de 200 traz corpo vazio ou alguma linha fora do formato (mesmo com o sufixo no corpo): o service lança `ConsultaDeVazamentoIndisponivelException`, e o `ApiExceptionHandler` responde com o detalhe fixo "A consulta de senha vazada está indisponível agora.", sem o motivo nem dado da requisição. Para o hook, falha da consulta: nenhum balão, nada em `resultados`, e a senha pode ser consultada mais uma vez. Antes desta decisão do usuário, 200 com `vazada` falso | RF-01 / CA-19, RS-33, RS-47 |

Não há 401: a operação é pública (RS-09), e uma sessão vencida no cookie não a afeta (ADR-016).
Não há 404 nem 409: nada é procurado nem gravado.

## Na tela

Na tela, sem mudar a chamada (RNF-09 e RF-01 / CA-9; componentes em
[`../classes.md`](../classes.md#componentes-reutilizáveis)):

| Regra | Na `CadastroCidadaoPage` | Critério |
|---|---|---|
| Senha com mostrar e ocultar | o campo "Senha" é o `Input` com `type="password"`, que traz o botão "Mostrar senha"; acioná-lo não envia o formulário nem chama a API | RNF-09 / CA-1 |
| Envio sem clique duplo | "Criar conta" é o `Button` com `carregando` do envio até a resposta: um segundo acionamento não faz outra chamada. Quando a resposta chega, de sucesso ou de erro (400, 409), `carregando` volta a falso | RNF-09 / CA-2 |
| Campos obrigatórios | nome, e-mail, senha, "Confirmar senha", data de nascimento e aceite do aviso de privacidade são `FormField` com `obrigatorio`: o formulário não tem campo opcional | RNF-09 / CA-3 |
| Senha sem dica e sem corte | o `FormField` "Senha" não recebe `dica`: a lista de regras faz esse papel, e nem ela cita o limite de 72 caracteres. O campo não tem `maxLength`. Com 73 caracteres que cumprem as demais regras, digitados ou colados, o campo guarda os 73 e, na hora, `avisoDaSenha` devolve "A senha pode ter até 72 caracteres.", que a prop `aviso` mostra com o estilo de alerta e `aria-live="polite"`; com 72, nenhum aviso; apagando um caractere (de 73 para 72), o aviso some. Enviando com 73, `validarSenha` dá a mesma mensagem como erro do campo, e a API não é chamada; o 400 do backend para o mesmo caso é o de RF-01 / CA-7. Com caractere fora do conjunto e mais de 72 caracteres, vale a mensagem do caractere | RF-01 / CA-7, CA-9, RNF-10 / CA-10, RS-02, RS-17 |

O que o planejamento das lacunas acrescenta à tela, sem mudar a chamada. A coluna "Onde" diz o PR
ou a fatia que constrói:

| Regra | Na `CadastroCidadaoPage` | Critério | Onde |
|---|---|---|---|
| Confirmar senha | campo obrigatório "Confirmar senha", `Input` com `type="password"`, `autocomplete="new-password"` e `confirmacao`. Enquanto ele tem o foco e menos caracteres que "Senha", nenhuma mensagem aparece; quando a pessoa sai dele, ou quando ele chega ao tamanho da senha, a tela mostra junto dele, como texto, "As senhas ainda não são iguais." (ícone e cor de alerta) ou "As senhas são iguais." (ícone e cor de sucesso, pela prop `sucesso` do `FormField`), e daí em diante a mensagem acompanha cada alteração: `avisoDaConfirmacao(senha, confirmacao, conferida)` a calcula, e a prop `aviso` do `FormField` a mostra (`aria-live="polite"`); `conferida` é estado da página, que passa a verdadeiro ao sair do campo **com valor** (o `onBlur` só o liga se "Confirmar senha" não está vazio; 4ª rodada do portão do PR 4, RNF-10 / CA-13: focar e sair sem digitar não conta) ou ao chegar ao tamanho de "Senha", e campo vazio não mostra aviso. Ao enviar, `conferirConfirmacao(senha, confirmacao)` devolve "Confirme a senha." (vazio) ou "As senhas ainda não são iguais." (diferente), que vira erro do campo, e a API não é chamada. O valor não entra em `dados`. Colar é bloqueado pelo `Input`, com "Digite a senha de novo para confirmar." | RF-01 / CA-12, RNF-09 / CA-1, CA-5 | PR de senhas |
| Link para o login | "Já tem conta? Entrar" leva a `/entrar` sem enviar nada | RF-01 / CA-10 | PR 4 |
| Depois do 201 | a página navega para `/entrar` com `state.mensagem` "Conta criada. Entre para continuar." e `state.email` com o e-mail cadastrado; a `LoginPage` preenche "E-mail", deixa "Senha" vazia e com o foco ([UC-03](UC-03-entrar.md)). Sai a tela intermediária de hoje (o estado `criada` e o link "Ir para a tela de entrada"). Nenhuma sessão é aberta: abrir uma tela protegida em seguida leva ao login | RF-01 / CA-11 | PR 4 |
| Data de nascimento | o `CampoDataDeNascimento` (componente novo) mostra três campos, "Dia", "Mês" e "Ano" (ids e nomes `dia`, `mes` e `ano`), com `inputmode="numeric"` e `autocomplete` `bday-day`, `bday-month` e `bday-year`, sem calendário nativo; "Dia" e "Mês" aceitam só algarismos, até 2, e "Ano" só algarismos, até 4: ao digitar, o que não é algarismo é descartado e o resto é cortado no tamanho (digitar "1a€ 😀0" em "Dia" deixa "10"), e o texto colado só com algarismos é cortado no tamanho (colar "123" em "Dia" deixa "12"); desde a Fase 6, o texto colado com outros caracteres segue a regra da colagem, adiante (colar "1a2b3" em "Dia", que antes deixava "12", hoje não preenche nada e mostra a mensagem da colagem); agrupados sob "Data de nascimento" com a dica "Só para confirmar que você tem 18 anos ou mais." e uma única mensagem junto à data, com `IconeDoAviso` e cor de alerta, numa região `aria-live="polite"` que existe sempre (o estilo do `aviso` do `FormField`) e reserva a altura de uma linha mesmo vazia, para a mensagem que aparece ao sair do grupo não deslocar o aceite e o botão abaixo (o clique que tirou o foco se perdia); a mensagem começa com "Erro:" visualmente oculto, lido só pelo leitor de tela, como no `FormField`. A mensagem vem de `validarData(dia, mes, ano)` (exportação nova de `validacao.js`; `validarCadastro` a usa para a chave `dataNascimento`, então o envio mostra as mesmas mensagens), nesta ordem: só "Dia" vazio, "Informe o dia."; só "Mês" vazio, "Informe o mês."; só "Ano" vazio, "Informe o ano."; dois vazios, "Informe o dia e o mês.", "Informe o dia e o ano." ou "Informe o mês e o ano."; os três vazios, "Informe a data de nascimento." (4ª rodada do portão de qualidade); ano sem exatamente 4 algarismos ("90"), "Informe o ano com 4 números, como 1990."; `montarData(dia, mes, ano)` sem data (31 de fevereiro, mês 13), "Informe uma data válida."; menor de 18 anos ou data futura, "É preciso ter 18 anos ou mais para se cadastrar."; **desde a Fase 7** (RF-02 / CA-9 e CA-10), mais de 120 anos, "A data indica mais de 120 anos. Confira o ano de nascimento.", com a data comparada como número com hoje menos 18 e menos 121 anos (com o relógio em 2026-12-01, 1/12/1905, 1890 e 0001 dão a frase dos 120 anos, 2/12/1905 não dá mensagem, e 9999 e 9982 dão a dos 18; com o relógio em 2026-02-28, 29/02/2008 dá a dos 18, e em 2026-03-01, nenhuma). Em todos, a API não é chamada. **Destaque:** com mensagem e algum campo vazio, só os vazios recebem `aria-invalid="true"` e a borda de erro; sem campo vazio, os três (o componente deduz pelos valores; `validarData` devolve só o texto). **Ajustes do usuário no PR 4:** completar 2 algarismos em "Dia" leva o foco a "Mês", e em "Mês", a "Ano" (só quando o campo passa de menos de 2 para 2), com o conteúdo do campo seguinte selecionado, para o que se digita substituí-lo (com "02" em "Mês", completar "Dia" com "10" e digitar "05" deixa "05"); `Backspace` em campo vazio leva o foco ao anterior ("Ano" → "Mês" → "Dia"), sem apagar nada; colar em qualquer dos três uma data inteira preenche os três, e o foco fica onde se colou. **Fase 6 (item 2 de [`cenarios/fase-6.md`](../../cenarios/fase-6.md); só apresentação):** nestes formatos, com o texto colado inteiro (sem nada antes nem depois, além de espaços nas pontas): os do PR 4, que continuam, dia, mês e ano, nessa ordem, com dia e mês de 1 ou 2 algarismos e ano de 4, separados por `/`, `-`, `.` ou espaço, e os 8 algarismos juntos (`ddmmaaaa`); e, novo, `aaaa-mm-dd`. `7/12/2000`, `07/12/2000`, `07-12-2000`, `07.12.2000`, `07 12 2000`, `07122000` e `2000-12-07` dão "07", "12" e "2000"; fora do `aaaa-mm-dd`, o dia vem sempre antes do mês, e o ano tem sempre 4 algarismos. Em qualquer formato, a colagem só é aceita com dia de 1 a 31, mês de 1 a 12 e ano de 1900 a 2100; fora disso, nada é preenchido e aparece a mensagem da colagem, mesmo com o texto só de algarismos (`20081202`, que seria dia 20, mês 08 e ano 1202, e `20270105`; faixas acrescentadas no `/gate` da Fase 6: sem elas, o `aaaammdd` colado era lido como `ddmmaaaa`, em silêncio). **Fase 7 (RF-01 / CA-13 revisto, RF-02 / CA-10):** só neste campo, dia e mês dentro da faixa com ano de 4 algarismos fora de 1900 a 2100 preenchem os três campos e recebem na hora a mensagem de `validarData`: `01/01/1890` e `20081202` (20/08/1202) dão "A data indica mais de 120 anos. Confira o ano de nascimento.", e `01/01/2200`, "É preciso ter 18 anos ou mais para se cadastrar."; `20270105` (mês 27) continua com a mensagem da colagem. Texto colado só com algarismos que não forma uma data inteira segue a regra do campo (colar `05` em "Mês" deixa "05"). Texto colado com outros caracteres que não forma uma data num desses formatos (`10/05/00`, `2000-5-10`, `2000/12/07`, `10 de maio de 2000`) não preenche nada, nem o campo em que se colou, e mostra junto à data, no estilo de aviso de erro, "Não entendemos a data colada. Digite o dia, o mês e o ano.", que sai na próxima mudança em qualquer dos três campos; nenhuma data é adivinhada. (Antes: sem `aaaa-mm-dd`, e o texto colado que não fechava data seguia a regra do campo, em silêncio: `2000-05-10` deixava "20" em "Dia".) **Quando o foco sai do grupo** (Tab, clique ou toque fora; passar de um campo do grupo a outro não conta) **com algo digitado em algum dos três**, a página mostra a mensagem de `validarData`, ou nenhuma; focar o grupo e sair sem digitar não mostra mensagem. Com a mensagem na tela, cada mudança em "Dia", "Mês" ou "Ano" recalcula `validarData` e mostra a próxima mensagem que se aplicar (com só "Mês" e "Ano" vazios, "Informe o mês e o ano."; digitando o mês 5, "Informe o ano.") ou nenhuma quando a data fica válida. Com dia 10, mês 5 e ano 1990, `montarData` devolve `1990-05-10`, que vai em `dataNascimento` no corpo; `dia`, `mes` e `ano` não vão. O erro de data, da tela ou da API (`campos.dataNascimento`), leva o foco a "Dia" | RF-01 / CA-13, RF-02 / CA-6, RNF-10 / CA-4, CA-9, CA-10 | PR 4 |
| Nome aparado | `validarCadastro` confere o nome com `trim()`: em branco, "Informe o nome."; aparado com menos de 2 ou mais de 120 caracteres, "O nome deve ter de 2 a 120 caracteres." (no teste, `"  M  "` é recusado na tela, sem chamar a API); a página envia o nome aparado (`"  Maria Souza  "` vai como `Maria Souza`); o `trim()` do JavaScript já remove o espaço não separável (U+00A0) | RF-01 / CA-21, decisão (b) do usuário, RS-17 | PR 4 |
| Validação ao sair do campo | "Nome" e "E-mail" recebem `onBlur={sairDoCampo}`: com o valor não vazio (algo digitado; um campo nunca preenchido, ou esvaziado, não mostra nada ao sair), a página guarda em `erros[campo]` o que `validarCadastro(valores)[campo]` devolver, a mesma regra e as mesmas mensagens do envio (com "A" em "Nome", "O nome deve ter de 2 a 120 caracteres."; focar "E-mail" e sair sem digitar, nada). A mensagem aparece como erro do campo (`aria-invalid`), no estilo dos avisos, com o `IconeDoAviso`, numa região `aria-live="polite"` sempre presente (contrato do `FormField`). Com a mensagem na tela, `alterar` a recalcula a cada mudança de "Nome" ou "E-mail" ("Ana" a tira); os demais campos continuam como antes: "Senha" com a lista de regras e o aviso de mais de 72 caracteres, sem mensagem ao sair; "Confirmar senha" com o RF-01 / CA-12; o aceite, só no envio. Nada chama a API | RNF-10 / CA-13, RF-01 / CA-12 | PR 4 |
| Atributos dos campos | "Nome completo" com `autocomplete="name"`; "E-mail" com `type="email"`, `autocomplete="email"` e `inputmode="email"`; "Senha" e "Confirmar senha" com `autocomplete="new-password"`; "Dia", "Mês" e "Ano" como na linha da data | RNF-10 / CA-9 | PR 4 |
| Foco depois do erro | validação recusada, na tela ou na API (400 com `campos`): o foco vai para o primeiro campo com erro, na ordem da tela; erro sem campo (409 "Este e-mail já está cadastrado.", 500, falha de rede): o foco vai para a mensagem (`Alert`). **Fase 6 (RNF-10 / CA-21; só apresentação):** com dois ou mais campos com erro no envio, somando os da tela e os do `campos` do 400, o foco vai para o `ResumoDeErros`, no início do formulário ("Corrija 3 campos para continuar." e um link por campo, só com o rótulo); com um só, continua no campo | RNF-10 / CA-4, CA-21 | PR 4; o resumo, na Fase 6 |
| Cancelar e alterações não salvas | o botão "Cancelar" volta à tela anterior do app com `navigate(-1)`; sem tela anterior no app (página aberta direto, em aba nova, quando `useLocation().key === 'default'`), vai para `/` com `navigate("/")`, para não sair do site (achado do portão de qualidade). A página passa `alterado` (algum campo diferente do valor inicial) ao `AvisoDeSaida`, que, com `alterado`, bloqueia essa navegação e a dos links do menu e abre "Sair sem salvar? O que você preencheu será perdido.", com "Sair sem salvar" (sai, sem chamar a API) e "Continuar preenchendo" (fecha e mantém os valores), e liga o aviso do navegador ao fechar ou recarregar a aba; sem alteração, "Cancelar" volta direto. A navegação para `/entrar` depois do 201 não é bloqueada | RNF-10 / CA-7 | PR 4 |
| Envio sem confirmação | com a chamada rejeitada sem confirmação (`semConfirmacao`: status 0, inclusive os 20 s sem resposta, ou qualquer 5xx; no teste, sem resposta aos 20 s, 500 e 503 em `text/html`), o botão volta a ficar disponível, o que foi preenchido continua nos campos e, junto do botão de envio, no lugar de "Não foi possível conectar. …" (RNF-10 / CA-16) e de "O serviço não respondeu. …" (RNF-10 / CA-19), que não aparecem, fica o `Alert` fixo de tipo `alerta` (RNF-10 / CA-23) "Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.", seguido do link "Entrar", para `/entrar`, e o aviso recebe o foco. O 400 e o 409 continuam com as mensagens deles. Nenhuma chamada nova | RF-01 / CA-24, RNF-10 / CA-4, CA-23 | Fase 7 |
| Link para a organização | "Cadastrar uma organização" leva a `/cadastro/organizacao` sem pedir login | RF-03 / CA-7 | fatia 2 |
| Aviso de privacidade | o aviso ganha a frase "Usamos seu e-mail para você entrar e, se você pedir, para enviar o link de criar uma nova senha." | RF-01 / CA-6, RS-31 | fatia 6 |
| E-mail conferido | na `LoginPage`, junto de "Conta criada. Entre para continuar.", aparecem o e-mail cadastrado e "Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se estiver errado, veja o que fazer na Ajuda.", com "veja o que fazer na Ajuda" como link para `/ajuda#email-ou-data-errados` ([UC-03](UC-03-entrar.md), tabela "Na tela"; [UC-42](UC-42-consultar-ajuda.md)). (Fase 6: antes, "Se estiver errado, fale com a equipe pela página Ajuda.", com "Ajuda" como link para `/ajuda`) | RF-01 / CA-14 | PR 4 (passou da fatia 6); o texto e o destino do link, na Fase 6 |

O que o PR de senhas acrescenta à tela (diagramas 2 e 3). Fica nas mesmas peças, para valer igual no
cadastro de organização (fatia 2), na troca de senha e em "Criar nova senha" (fatia 6):

| Regra | Como | Critério | Onde |
|---|---|---|---|
| Lista de regras | logo abaixo de "Senha", o `RegrasDaSenha` mostra desde o início "Pelo menos 8 caracteres", "Uma letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo" e "Só letras sem acento, números e símbolos, sem espaços", sem ponto final (não são dica, RNF-10 / CA-10), cada um com ícone (`aria-hidden="true"`) e o estado em texto para leitor de tela, "Atendido" ou "Pendente", marcado em tempo real. Os itens vêm de `itensDaRegra(senha)`: com `tsugira`, atendidos "Uma letra minúscula" e "Só letras sem acento, números e símbolos, sem espaços"; com `tsugira1`, também "Pelo menos 8 caracteres" e "Um número"; com `Tsugira1`, também "Uma letra maiúscula", e só "Um símbolo" pendente; com `Tsugira#2026a`, os seis; com `Tsugirá#2026a`, "Só letras sem acento, números e símbolos, sem espaços" fica "Não atendido", com ícone e cor de erro (**PR 4**, pelo `naoAtendido` de `itensDaRegra`; antes, voltava a "Pendente"); com `TSUGIRá#2026`, "Uma letra minúscula" pendente e "Só letras sem acento, números e símbolos, sem espaços" "Não atendido" (o `á` não conta como minúscula). Senha vazia: os seis pendentes (vazia não é "Não atendido"). Enviando com `abcdefg1`, `abcdef1!` ou `ABCDEF1!`, "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." junto ao campo, sem chamar a API | RF-01 / CA-15 | PR de senhas |
| Aviso imediato | a cada alteração, a página passa `aviso={avisoDaSenha(senha)}` ao `FormField` "Senha": `Tsugira 2026!`, "A senha não pode ter espaços."; `Tsugirá#2026` e `Coraçao#2026`, "A senha não pode ter acentos."; `Tsugirá 2026!`, "A senha não pode ter espaços nem acentos."; `Tsugira#2026€` e `Tsugirá#2026€`, "Use só letras sem acento, números e símbolos do teclado."; só caracteres aceitos e mais de 72, "A senha pode ter até 72 caracteres.". O aviso aparece com ícone e cor de alerta, fica em região `aria-live="polite"`, não apaga nem corta nada e some quando o problema é corrigido. Ao enviar com o aviso, `validarSenha` devolve a mesma mensagem, que vira erro do campo, e a API não é chamada; ao alterar o campo de novo, o erro dele é limpo e o aviso volta a acompanhar a digitação | RF-01 / CA-9, CA-16, RS-02 | PR de senhas |
| Medidor de força | abaixo da lista, desde o primeiro caractere: uma barra de 3 segmentos (`aria-hidden="true"`) e, ao lado, "Força da senha: fraca" (1 segmento, nota 0 a 2), "Força da senha: média" (2 segmentos, nota 3) ou "Força da senha: forte" (3 segmentos, nota 4), por `textoDaForca(nota)`, na região `aria-live="polite"` sempre presente; com a senha vazia, nem barra nem texto; enquanto o medidor carrega, 1 segmento e "fraca". Com item pendente na lista, no máximo "fraca". O `RegrasDaSenha` faz o `import()` dos quatro pacotes ao montar, com os dicionários comum, inglês, pt-br e pt-br sem acento, e passa `dadosPessoais(nome, email)` ao `check`: com o nome "Maria Silva", `Maria#2026` fica "fraca". Não impede o envio: senha que cumpre a regra com força "fraca" é aceita (201). A `HomePage` e a `LoginPage` não o usam | RF-01 / CA-18, ADR-032, RS-46 | PR de senhas |
| Motivo da força | abaixo da barra, na mesma região, `motivoDaForca(feedback, sequence)`, de `src/regraDaSenha.js`, com o texto próprio da tabela de RF-01 / CA-20 para a chave do aviso ou, sem aviso, pelo trecho reconhecido na `sequence` (senha muito usada, palavra comum ou, sem palavra, a primeira sugestão que não seja `anotherWord` ou "Essa senha é curta e fácil de adivinhar."); nada com força "forte", com a senha vazia, com o medidor carregando ou com o balão de senha vazada (`vazada`, PS-16) | RF-01 / CA-20 | PR de senhas |
| Copiar, recortar e colar | o `Input` com `type="password"` cancela copiar e recortar, com a senha oculta ou à mostra, em "Senha" e em "Confirmar senha". Colar continua permitido em "Senha"; em "Confirmar senha", que recebe `confirmacao`, colar é cancelado, o valor não muda e o próprio `Input` mostra "Digite a senha de novo para confirmar." com ícone e cor de alerta e `aria-live="polite"`, até a pessoa digitar no campo | RNF-09 / CA-5, RF-01 / CA-12, RS-46 | PR de senhas |
| Validação da senha ao enviar | `validarCadastro` chama `validarSenha(senha)`, de `src/regraDaSenha.js`, e mostra a primeira regra que falha, com o mesmo texto do backend | RF-01 / CA-7, CA-9, CA-15, CA-16, RS-17 | PR de senhas |
| Senha vazada: quando consulta | a página chama `const { vazada, consultarAoSair } = useConsultaDeVazamento(valores.senha)` e passa `onBlur={consultarAoSair}` ao `FormField` "Senha". O hook chama `authService.consultarVazamento({ senha })` (diagrama 3) só com `validarSenha(senha)` sem mensagem, 500 ms depois da última alteração de "Senha" ou, na hora, ao sair dele. No teste, com o relógio simulado: `Senha123@x` digitada e parada, 1 consulta depois de 500 ms, com `Senha123@x`; digitada com 200 ms entre as teclas, nenhuma consulta enquanto se digita (nem de `Senha123@`, que já cumpre a regra) e 1 depois de 500 ms; saindo do campo 100 ms depois da última tecla, 1 na hora e continua 1 depois de mais 500 ms; com `abcdefg1` ou 73 caracteres, nenhuma, nem na pausa nem ao sair. O envio não espera a consulta | RF-01 / CA-19, RS-46, RS-47, ADR-033 | PR de senhas (PS-16; antes, só ao sair do campo) |
| Senha vazada: uma resposta por senha | cada senha (o texto exato) tem no máximo uma resposta enquanto a tela está montada: com resultado em `resultados`, a pausa ou a saída do campo com ela não chamam de novo, e com a consulta em `pendentes`, também não. Voltar a uma senha com resultado mostra o resultado guardado: com `Senha123@x` vazada, apagar o `x` e digitá-lo de novo em menos de 500 ms não chama e o balão volta na hora; esperando 500 ms com `Senha123@`, essa senha é consultada uma vez. A resposta de uma senha que já saiu do campo vai para `resultados` e não muda a tela; a que chega com a tela desmontada é ignorada. Os mapas vivem só no hook e somem ao desmontar a tela | RF-01 / CA-19, RS-46, RS-47 | PR de senhas (PS-16) |
| Senha vazada: nova tentativa depois de falha | a consulta rejeitada (400, 403, 500, 503, falha de rede) não guarda resultado nem mostra nada; a mesma senha pode ser consultada mais uma vez, na próxima saída do campo ou na próxima pausa de 500 ms com ela no campo, no máximo 2 consultas por senha (`tentativas`). No teste, com a primeira consulta de `Senha123@x`, feita na pausa, rejeitada: sair do campo faz a 2ª, na hora; com a 2ª também rejeitada, nem nova saída nem nova pausa com ela (apagar e redigitar o `x` em menos de 500 ms e parar) fazem a 3ª, e outra senha chama; o mesmo com a 2ª vinda da pausa; com a 2ª respondendo vazada, o balão aparece e nada mais é chamado. O Pwned Passwords fora do ar chega como 503 e é falha como as outras, com a mesma nova tentativa | RF-01 / CA-19, RS-47 | PR de senhas (PS-17; antes, a falha contava como consultada e o serviço fora do ar dava 200 com `vazada` falso) |
| Senha vazada: o balão | com `vazada` verdadeiro, a página passa `balao={AVISO_DE_SENHA_VAZADA}` ao `FormField` "Senha" (texto "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.", de `src/regraDaSenha.js`). O `FormField` o mostra logo abaixo do campo e acima do `RegrasDaSenha`, abaixo do `aviso` e do `erro` do campo (que não aparecem junto, porque o balão só existe com a senha dentro da regra), com a seta para o campo, o `IconeDoAviso` e a cor de alerta, sempre visível enquanto o campo tem essa senha, no fluxo da página (sem posição absoluta ou fixa, sem se sobrepor a nada em 360, 768 e 1280 px), numa região `aria-live="polite"` sempre presente e com o id dela no `aria-describedby` do campo. Mudar para uma senha não consultada, não vazada ou cuja consulta falhou tira o balão. Erro da consulta: nada. O balão não impede o envio (201) | RF-01 / CA-19, RS-47, ADR-033 | PR de senhas (PS-16; antes, um aviso abaixo do medidor) |
| Senha vazada: sem motivo | a página passa `vazada` ao `RegrasDaSenha`; com ele verdadeiro, o motivo de `motivoDaForca` não aparece, e a barra e o texto da força continuam. No teste, com a biblioteca real e `Senha123@` informada como vazada: antes da resposta, "Força da senha: fraca" e "Essa senha está entre as mais usadas e é fácil de adivinhar."; com o balão, "Força da senha: fraca" e nenhum motivo; numa senha sem balão, o motivo volta | RF-01 / CA-20 | PR de senhas (PS-16) |

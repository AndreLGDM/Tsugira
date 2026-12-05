# UC-33 — Criar a conta `ADMIN` na inicialização

| | |
|---|---|
| Ator | Sistema (o backend, ao iniciar) |
| Requisitos | RNF-08 (CA-2 e CA-3: uma só conta `ADMIN` ativa e o que impede o início, diagrama 2); RF-01 (CA-4): não existe cadastro público de `ADMIN` |
| Segurança | RS-01, RS-02, RS-03, RS-06, RS-12, RS-16, RS-27, RS-29, RS-33, RS-37, RS-41, RS-51, RS-55 |
| Endpoint | nenhum |
| Classe | `AdminInicializador` |

Não há tela nem rota: o `AdminInicializador` roda uma vez a cada inicialização do backend
([ADR-012](../../decisoes/ADR-012-criacao-da-conta-admin.md)). O e-mail e a senha vêm do ambiente
(`ADMIN_EMAIL` e `ADMIN_SENHA`, fixados em
[`05-arquitetura.md`](../../05-arquitetura.md#configuração)), nunca do repositório (RS-27,
RS-29). A senha passa pela mesma política do cadastro, conferida pelo validador do Bean
Validation sobre o campo `senha` de `CadastroUsuarioRequest`, e é gravada em BCrypt. A conta nasce
com perfil `ADMIN`, ativa, com o nome "Administração" e **sem data de nascimento**
([ADR-017](../../decisoes/ADR-017-admin-sem-data-de-nascimento.md)). Conta que já existe nunca
tem o nome, o e-mail, a senha nem o perfil alterados por esta classe; desde o RS-55, a situação
(ativa ou desativada) das contas `ADMIN` é ela quem acerta.

**Publicação de teste (plano aprovado pelo usuário em 2026-12-05,
[`cenarios/publicacao-de-teste.md`](../../cenarios/publicacao-de-teste.md); RS-29, RS-41, RS-55).**
O `run` passou a ter duas partes, desenhadas em dois diagramas: primeiro as **travas de ambiente**,
que não consultam o banco; depois a **conta `ADMIN` única**: ao fim de toda inicialização com
`ADMIN_EMAIL` preenchido, só a conta desse e-mail tem perfil `ADMIN` ativo. O único método público
continua sendo `run(ApplicationArguments args)`. Toda conferência que impede o início vem antes
de qualquer gravação.

## 1. Travas de ambiente

Antes de qualquer consulta ao banco, o `run` confere as variáveis, nesta ordem, e para na primeira
que falha. Toda mensagem diz qual variável trocar e **nunca mostra o valor** (RS-33). Os e-mails
são comparados depois de `Usuario.normalizarEmail` nos dois lados (aparar e minúsculas, RS-16); as
senhas, como estão escritas. As duas primeiras travas são da fatia 6 (IN-5, decisão do usuário em
2026-12-04); as demais entraram na publicação de teste. Para isso o `AdminInicializador` recebe,
além de `ADMIN_EMAIL`, `ADMIN_SENHA`, `CONTATO_EMAIL` e do `Environment` do Spring (para saber o
perfil ativo), os valores de `FRONTEND_ORIGEM`, `SMTP_HOST`, `SMTP_USER`, `EMAIL_REMETENTE`,
`DEMO_ATIVA` e `DEMO_SENHA`.

```mermaid
sequenceDiagram
    participant SB as Spring Boot
    participant AI as AdminInicializador
    SB->>AI: run(args)
    Note over AI: travas de ambiente, nesta ordem, sem consulta ao banco
    alt CONTATO_EMAIL ausente fora do perfil dev (RS-29, IN-5)
        AI-->>SB: falha com "Defina CONTATO_EMAIL.", e o backend não inicia
    else CONTATO_EMAIL igual a ADMIN_EMAIL depois de Usuario.normalizarEmail (RS-29, IN-5)
        AI-->>SB: falha com "CONTATO_EMAIL não pode ser igual a ADMIN_EMAIL. Troque CONTATO_EMAIL.", e o backend não inicia
    else FRONTEND_ORIGEM fora da regra do RS-41
        AI-->>SB: falha com "FRONTEND_ORIGEM deve ser só a origem do site, com https://, sem caminho nem barra no fim. Corrija FRONTEND_ORIGEM.", e o backend não inicia
    else SMTP_HOST e ADMIN_EMAIL preenchidos, e SMTP_USER igual a ADMIN_EMAIL depois de Usuario.normalizarEmail (RS-29)
        AI-->>SB: falha com "SMTP_USER não pode ser igual a ADMIN_EMAIL. Troque SMTP_USER.", e o backend não inicia
    else SMTP_HOST e ADMIN_EMAIL preenchidos, e o endereço de EMAIL_REMETENTE igual a ADMIN_EMAIL depois de Usuario.normalizarEmail (RS-29)
        AI-->>SB: falha com "EMAIL_REMETENTE não pode ser igual a ADMIN_EMAIL. Troque EMAIL_REMETENTE.", e o backend não inicia
    else DEMO_ATIVA verdadeira, ADMIN_SENHA preenchida e DEMO_SENHA igual a ADMIN_SENHA (RS-29)
        AI-->>SB: falha com "DEMO_SENHA não pode ser igual à senha do ADMIN. Troque DEMO_SENHA.", e o backend não inicia
    else ambiente aceito
        Note over AI: segue para o diagrama 2, no mesmo run(args)
    end
```

| Resultado | Quando | Requisito |
|---|---|---|
| o backend não inicia | `CONTATO_EMAIL` ausente ou vazio fora do perfil `dev` | RS-29 (IN-5) |
| o backend não inicia, e a mensagem nomeia a variável sem mostrar os e-mails | `CONTATO_EMAIL` igual a `ADMIN_EMAIL` depois da normalização (por exemplo, `Equipe@Exemplo.org ` e `equipe@exemplo.org`), em qualquer perfil | RS-29 (IN-5), RS-16, RS-33 |
| o backend não inicia, e a mensagem não mostra o valor | `FRONTEND_ORIGEM` que não é só uma origem, em **qualquer perfil**: precisa ter esquema, nome do servidor e, se houver, porta, sem caminho, sem barra no fim, sem `?`, sem `#`, sem `usuário@` e sem espaço. **Fora do perfil `dev`**, o esquema precisa ser `https`; `http` só é aceito com servidor local (`localhost`, `127.0.0.1` ou `[::1]`), que é como os testes e o CI sobem o perfil padrão. No perfil `dev` continua valendo também a trava do [ADR-041](../../decisoes/ADR-041-demonstracao-com-smtp-em-dominio-reservado.md) (só servidor local), que fica no `ConsoleEmailSender` e não muda | RS-41, RS-24, RS-33 |
| o backend não inicia, e a mensagem não mostra os e-mails | com `SMTP_HOST` e `ADMIN_EMAIL` preenchidos, em qualquer perfil: `SMTP_USER` igual a `ADMIN_EMAIL` depois da normalização; ou o endereço de `EMAIL_REMETENTE` igual a `ADMIN_EMAIL`. O endereço de `EMAIL_REMETENTE` é o trecho entre `<` e `>` quando a variável tem nome de exibição (`Tsugira <caixa@exemplo.org>`), e o valor inteiro quando não tem. Sem `SMTP_HOST` ou sem `ADMIN_EMAIL`, nada é comparado | RS-29, RS-16, RS-33 |
| o backend não inicia, e a mensagem não mostra nenhuma senha; nenhuma conta de demonstração é criada | com `DEMO_ATIVA` verdadeira, em qualquer perfil: `DEMO_SENHA` igual a `ADMIN_SENHA`, na comparação exata, quando `ADMIN_SENHA` está preenchida. Com `DEMO_ATIVA` falsa, nada é comparado. A comparação com a senha **gravada** da conta do `ADMIN_EMAIL` está no diagrama 2, porque lê o banco | RS-29 |
| segue para a conta `ADMIN` | nenhuma trava falhou | — |

## 2. Conta `ADMIN` única

Com o ambiente aceito, o `run` cuida da conta. Tudo o que ele grava acontece **em uma única
transação**: se uma gravação falha, inclusive a de um registro do histórico, nada muda e o backend
não inicia (RS-51, RS-55). O autor dos registros é o **sistema**: `autorId` nulo em
`DecisaoUsuario` (a migração `V4_2` torna `decisao_usuario.autor_id` anulável,
[`er.md`](../er.md)). Nenhuma conta é apagada, e nenhum nome, e-mail, senha ou perfil é alterado.

```mermaid
sequenceDiagram
    participant SB as Spring Boot
    participant AI as AdminInicializador
    participant V as Validator
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant RD as DecisaoUsuarioRepository
    participant RR as RedefinicaoSenhaRepository
    participant DB as MySQL
    Note over SB,AI: continua o run(args) do diagrama 1, com o ambiente aceito
    alt ADMIN_EMAIL ausente, vazio ou só de espaços (RS-55)
        AI-->>SB: termina sem ler nem alterar nenhuma conta, com ADMIN_SENHA preenchida ou não
    else ADMIN_EMAIL preenchido
        AI->>RU: findByEmail(email)
        RU->>DB: SELECT usuario WHERE email = ?
        alt a conta existe e o perfil não é ADMIN (RS-55, RS-12)
            AI-->>SB: falha com "ADMIN_EMAIL é o e-mail de uma conta que não é ADMIN. Troque ADMIN_EMAIL.", sem mostrar o e-mail, e o backend não inicia
        else a conta não existe e ADMIN_SENHA está ausente ou vazia (RS-55)
            AI-->>SB: falha com "ADMIN_EMAIL não tem conta. Defina ADMIN_SENHA para criar a conta.", e o backend não inicia
        else a conta não existe e a senha está fora da política do RS-02 (RS-29)
            AI->>V: validateValue(CadastroUsuarioRequest.class, "senha", senha)
            V-->>AI: violação da política
            AI-->>SB: falha com o motivo, sem mostrar a senha, e o backend não inicia
        else a conta é ADMIN, DEMO_ATIVA é verdadeira e DEMO_SENHA confere com a senha gravada (RS-29)
            AI->>PE: matches(demoSenha, usuario.senha)
            PE-->>AI: verdadeiro
            AI-->>SB: falha com "DEMO_SENHA não pode ser igual à senha do ADMIN. Troque DEMO_SENHA.", e o backend não inicia
        else a conta do ADMIN_EMAIL existe como ADMIN, ou pode ser criada
            alt a conta não existe
                AI->>V: validateValue(CadastroUsuarioRequest.class, "senha", senha)
                V-->>AI: nenhuma violação
                AI->>PE: encode(senha)
                PE-->>AI: hash BCrypt
                AI->>RU: save(usuario)
                RU->>DB: INSERT usuario com perfil ADMIN, ativo e data_nascimento nula
            else a conta é ADMIN e está desativada (RS-55, RS-51)
                AI->>RU: save(usuario)
                RU->>DB: UPDATE usuario SET ativo = true
                AI->>RD: save(decisaoUsuario)
                RD->>DB: INSERT decisao_usuario com REATIVAR, autor_id nulo e o motivo "ADMIN_EMAIL atual"
            else a conta é ADMIN e está ativa
                Note over AI: nada muda nela, nem a senha
            end
            AI->>RU: findByPerfilAndAtivoTrueAndIdNot(Perfil.ADMIN, id)
            RU->>DB: SELECT usuario WHERE perfil = 'ADMIN' AND ativo = true AND id diferente do id da conta do ADMIN_EMAIL
            loop cada outra conta ADMIN ativa (RS-55, RS-51)
                AI->>RU: save(usuario)
                RU->>DB: UPDATE usuario SET ativo = false
                AI->>RD: save(decisaoUsuario)
                RD->>DB: INSERT decisao_usuario com DESATIVAR, autor_id nulo e o motivo "ADMIN_EMAIL alterado"
                AI->>RR: deleteByUsuarioId(id)
                RR->>DB: DELETE redefinicao_senha WHERE usuario_id = ?
            end
            AI-->>SB: só a conta do ADMIN_EMAIL tem perfil ADMIN ativo
        end
    end
```

| Resultado | Quando | Requisito |
|---|---|---|
| nada muda, e o backend inicia | `ADMIN_EMAIL` ausente, vazio ou só de espaços, com `ADMIN_SENHA` preenchida ou não: nenhuma conta é lida, criada, reativada nem desativada | RS-55, RS-29 |
| o backend não inicia, e a mensagem cita `ADMIN_EMAIL` sem mostrar o e-mail; nada é gravado | já existe conta com o e-mail de `ADMIN_EMAIL` e o perfil dela é `CIDADAO` ou `ORGANIZACAO`: o perfil de uma conta nunca é trocado, e as contas `ADMIN` ativas continuam ativas | RS-55, RS-12, RS-33 |
| o backend não inicia, e a mensagem cita `ADMIN_SENHA`; nada é gravado | não existe conta com o e-mail e `ADMIN_SENHA` está ausente ou vazia: sem senha não há como criar a conta, e nenhuma outra conta `ADMIN` é desativada (PT-7 de `03-seguranca.md`). Com a conta já criada, `ADMIN_SENHA` vazia é o normal, e nada disto se aplica | RS-55 |
| o backend não inicia, e a mensagem não mostra a senha; nada é gravado | não existe conta com o e-mail e a senha está fora da política | RS-29, RS-02 |
| o backend não inicia, e a mensagem não mostra senha nenhuma; nada é gravado | a conta do e-mail é `ADMIN`, `DEMO_ATIVA` é verdadeira e `DEMO_SENHA` confere com o hash gravado dela. É o caso em que `ADMIN_SENHA` já saiu do ambiente (PT-3 de `03-seguranca.md`). Antes do `matches`, `SenhaValidaValidator.conferivel(demoSenha)`, como em todo ponto que confere senha ([ADR-022](../../decisoes/ADR-022-senha-acima-de-72-bytes.md)): a `DEMO_SENHA` que não é conferível não é comparada aqui e é recusada em seguida pelo `DemoInicializador` ([UC-34](UC-34-carregar-dados-de-demonstracao.md)) | RS-29 |
| conta `ADMIN` criada, com a senha em BCrypt | não existe conta com o e-mail e a senha está dentro da política | RS-29, RS-01 |
| conta reativada, com um registro `REATIVAR`, `autorId` nulo, a data e a hora do relógio injetado e o motivo "ADMIN_EMAIL atual"; a senha não muda | a conta do e-mail é `ADMIN` e estava desativada | RS-55, RS-51 |
| a conta não muda | a conta do e-mail é `ADMIN` e está ativa; a senha não é alterada, mesmo com `ADMIN_SENHA` preenchida | RS-29, RS-55 |
| cada outra conta `ADMIN` ativa é desativada, com um registro `DESATIVAR`, `autorId` nulo, a data e a hora do relógio injetado e o motivo "ADMIN_EMAIL alterado"; o pedido de redefinição de senha pendente dela é apagado, como no [UC-32](UC-32-desativar-ou-reativar-usuario.md) | depois de a conta do `ADMIN_EMAIL` estar criada, reativada ou conferida, e só então | RS-55, RS-51, RS-37 |
| nenhum registro novo | não há outra conta `ADMIN` ativa: reiniciar o backend com o mesmo `ADMIN_EMAIL` não grava nada | RS-55, RS-51 |

A conta desativada aqui tem os mesmos efeitos da desativada pelo `ADMIN`: recebe 401 na
requisição seguinte, sem passo a mais, porque o `UsuarioJwtConverter` lê `ativo` do banco a cada
requisição ([trecho comum](transversal-cadeia-de-seguranca.md), RS-06), e o login dela responde o
401 genérico (RS-03). Nenhum e-mail de aviso é enviado. Contas `ADMIN` que já estavam desativadas
não são lidas nem alteradas. `findByPerfilAndAtivoTrueAndIdNot` é a única consulta nova do
`UsuarioRepository` neste caso de uso; `findByEmail` e os `save` já existiam, e `existsByEmail`
deixa de ser chamado pelo `AdminInicializador`.

O e-mail é normalizado por `Usuario.normalizarEmail`, como em todo o sistema (RS-16). O log desta
classe nunca registra e-mail nem senha (RS-33): a reativação escreve uma linha de texto fixo com
o id da conta reativada, e as desativações, outra, só com os ids das contas desativadas (testes
"RS-55, RS-33: a reativação da conta do ADMIN_EMAIL atual escreve uma linha de log com o id da
conta, sem e-mail" e "RS-55, RS-33: a troca do ADMIN_EMAIL não escreve nenhum e-mail no log", do
`AdminInicializadorTest`).

**Registrado para o usuário conferir no PR** (PT-7 e PT-8 de
[`03-seguranca.md`](../../03-seguranca.md), decididos em 2026-12-05 pela recomendação mais
segura). PT-7: a conta que não existe, sem `ADMIN_SENHA`, impede o início. Na publicação,
`ADMIN_SENHA` é apagada do painel depois de criada a conta, e este ramo não atrapalha: com a conta
já criada, a senha não é lida, e a regra da conta única roda do mesmo jeito. PT-8: o `ADMIN` não
reativa pela tela uma conta `ADMIN` antiga; o 409 está no
[UC-32](UC-32-desativar-ou-reativar-usuario.md).

# UC-33 — Criar a conta `ADMIN` na inicialização

| | |
|---|---|
| Ator | Sistema (o backend, ao iniciar) |
| Requisitos | RNF-08; RF-01 (CA-4): não existe cadastro público de `ADMIN` |
| Segurança | RS-01, RS-02, RS-12, RS-27, RS-29 |
| Endpoint | nenhum |
| Classe | `AdminInicializador` |

Não há tela nem rota: o `AdminInicializador` roda uma vez a cada inicialização do backend
([ADR-012](../../decisoes/ADR-012-criacao-da-conta-admin.md)). O e-mail e a senha vêm do ambiente
(`ADMIN_EMAIL` e `ADMIN_SENHA`, fixados em
[`05-arquitetura.md`](../../05-arquitetura.md#configuração)), nunca do repositório (RS-27,
RS-29). A conta só é criada se ainda não existir usuário com esse e-mail; conta que já existe
não é alterada, nem a senha. A senha passa pela mesma política do cadastro, conferida pelo
validador do Bean Validation sobre o campo `senha` de `CadastroUsuarioRequest`, e é gravada em
BCrypt. A conta nasce com perfil `ADMIN`, ativa, com o nome "Administração" e **sem data de
nascimento** ([ADR-017](../../decisoes/ADR-017-admin-sem-data-de-nascimento.md)).

```mermaid
sequenceDiagram
    participant SB as Spring Boot
    participant AI as AdminInicializador
    participant V as Validator
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant DB as MySQL
    SB->>AI: run(args)
    alt variáveis ADMIN_EMAIL ou ADMIN_SENHA ausentes
        AI-->>SB: termina sem criar nenhum ADMIN
    else já existe usuário com o e-mail normalizado
        AI->>RU: existsByEmail(email)
        RU->>DB: SELECT usuario WHERE email = ?
        AI-->>SB: termina sem alterar a conta existente
    else senha fora da política do RS-02
        AI->>RU: existsByEmail(email)
        RU->>DB: SELECT usuario WHERE email = ?
        AI->>V: validateValue(CadastroUsuarioRequest.class, "senha", senha)
        V-->>AI: violação da política
        AI-->>SB: falha com o motivo, sem mostrar a senha, e o backend não inicia
    else sucesso
        AI->>RU: existsByEmail(email)
        RU->>DB: SELECT usuario WHERE email = ?
        AI->>V: validateValue(CadastroUsuarioRequest.class, "senha", senha)
        V-->>AI: nenhuma violação
        AI->>PE: encode(senha)
        PE-->>AI: hash BCrypt
        AI->>RU: save(usuario)
        RU->>DB: INSERT usuario com perfil ADMIN, ativo e data_nascimento nula
        AI-->>SB: conta ADMIN criada
    end
```

| Resultado | Quando | Requisito |
|---|---|---|
| conta `ADMIN` criada, com a senha em BCrypt | variáveis presentes, e-mail livre e senha dentro da política | RS-29, RS-01 |
| nada muda | já existe usuário com o e-mail | RS-29 |
| nenhum `ADMIN` é criado e o backend inicia | variáveis ausentes | RS-29 |
| o backend não inicia, e a mensagem não mostra a senha | senha fora da política | RS-29, RS-02 |

O e-mail é normalizado por `Usuario.normalizarEmail`, como em todo o sistema (RS-16). Nenhum log
desta classe registra o e-mail nem a senha (RS-33).

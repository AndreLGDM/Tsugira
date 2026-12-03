# UC-34 — Carregar os dados de demonstração

| | |
|---|---|
| Ator | Sistema (o backend, ao iniciar) |
| Requisitos | RNF-08; RF-10 (CA-5) |
| Segurança | RS-01, RS-02, RS-27, RS-29, RS-30 |
| Endpoint | nenhum |
| Classe | `DemoInicializador` |

O avaliador percorre os três CRUDs sem cadastrar nada: os dados de demonstração trazem um usuário
de cada perfil, organizações nos três status e oportunidades em mais de uma cidade, inclusive
voltadas a mulheres (RNF-08). A carga **não roda por padrão**: só quando ligada de propósito, com
a variável `DEMO_ATIVA` valendo `true`, e as contas usam a senha vinda do ambiente (`DEMO_SENHA`);
os dois nomes estão fixados em [`05-arquitetura.md`](../../05-arquitetura.md#configuração).
Nenhuma senha e nenhum hash ficam no repositório (RS-29): por isso a carga não é SQL, é esta
classe, que chama os **mesmos services** dos casos de uso. Assim as contas passam pela idade
mínima e pelo BCrypt, as organizações nascem `PENDENTE` e só mudam de status por `aprovar` e
`rejeitar`, com registro no histórico. Roda depois do [UC-33](UC-33-criar-admin-na-inicializacao.md),
porque as decisões precisam do id do `ADMIN`, e dentro de uma única transação.

Logo depois da ativação, e antes da senha, vem a **trava da PL-13** (RS-29, fatia 6): fora do
perfil `dev`, a carga ligada com `SMTP_HOST` preenchido impede o backend de iniciar, porque os
dados de demonstração têm e-mails fictícios e não convivem com envio de e-mail de verdade. A
conferência lê só o perfil ativo e a variável, sem método público novo; o
`DemoInicializador` passa a receber o `Environment` do Spring (conferir na documentação oficial da biblioteca como ler o
perfil ativo).

A senha é a primeira coisa conferida depois da trava, antes de qualquer leitura do banco: a
carga ligada sem `DEMO_SENHA`, ou com uma senha fora da política do RS-02, **impede o backend de
iniciar**, e a mensagem diz o motivo sem mostrar o valor (RS-27), como no UC-33. Não existe
senha padrão no código. A política é conferida aqui pelo `Validator`, sobre o campo `senha` de
`CadastroUsuarioRequest`, porque os services chamados não passam pelo Bean Validation do
controller.

```mermaid
sequenceDiagram
    participant SB as Spring Boot
    participant DI as DemoInicializador
    participant V as Validator
    participant RU as UsuarioRepository
    participant SU as UsuarioService
    participant SO as OrganizacaoService
    participant SOP as OportunidadeService
    participant SI as InscricaoService
    participant DB as MySQL
    SB->>DI: run(args)
    alt DEMO_ATIVA ausente ou diferente de true, que é o padrão (RS-29)
        DI-->>SB: termina sem gravar nada
    else carga ativada fora do perfil dev com SMTP_HOST preenchido (RS-29, trava da PL-13, fatia 6)
        DI-->>SB: falha dizendo que os dados de demonstração não podem ser carregados onde há envio de e-mail, sem mostrar valores, e o backend não inicia
    else carga ativada sem a variável DEMO_SENHA (RS-27, RS-29)
        DI-->>SB: falha dizendo que a senha de demonstração não foi definida, e o backend não inicia
    else DEMO_SENHA fora da política do RS-02
        DI->>V: validateValue(CadastroUsuarioRequest.class, "senha", senha)
        V-->>DI: violação da política
        DI-->>SB: falha com o motivo, sem mostrar a senha, e o backend não inicia
    else dados de demonstração já carregados
        DI->>V: validateValue(CadastroUsuarioRequest.class, "senha", senha)
        DI->>RU: existsByEmail(emailDoCidadaoDeDemonstracao)
        RU->>DB: SELECT usuario WHERE email = ?
        DI-->>SB: termina sem gravar nada
    else conta ADMIN inexistente
        DI->>V: validateValue(CadastroUsuarioRequest.class, "senha", senha)
        DI->>RU: existsByEmail(emailDoCidadaoDeDemonstracao)
        DI->>RU: findByEmail(emailDoAdmin)
        RU->>DB: SELECT usuario WHERE email = ?
        DI-->>SB: falha dizendo que a conta ADMIN precisa existir
    else sucesso
        DI->>V: validateValue(CadastroUsuarioRequest.class, "senha", senha)
        V-->>DI: nenhuma violação
        DI->>RU: existsByEmail(emailDoCidadaoDeDemonstracao)
        DI->>RU: findByEmail(emailDoAdmin)
        RU->>DB: SELECT usuario WHERE email = ?
        DI->>SU: criarUsuario(request, Perfil.CIDADAO)
        SU->>DB: INSERT usuario
        loop para cada organização de demonstração
            DI->>SO: cadastrar(request)
            SO->>DB: INSERT usuario e INSERT organizacao com status PENDENTE
        end
        DI->>SO: consultarAnalise(id)
        SO-->>DI: AnaliseOrganizacaoResponse, de onde sai a versao
        DI->>SO: aprovar(id, request, usuarioId)
        SO->>DB: UPDATE organizacao, INSERT decisao_organizacao e INSERT decisao_conferencia
        DI->>SO: rejeitar(id, request, usuarioId)
        SO->>DB: UPDATE organizacao e INSERT decisao_organizacao
        loop para cada oportunidade de demonstração
            DI->>RU: findByEmail(emailDoResponsavel)
            DI->>SOP: criar(request, usuarioId)
            SOP->>DB: INSERT oportunidade
        end
        loop para cada inscrição de demonstração
            DI->>SI: criar(request, usuarioId)
            SI->>DB: INSERT inscricao
        end
        DI-->>SB: dados de demonstração carregados
    end
```

| Resultado | Quando | Requisito |
|---|---|---|
| nada é gravado | a carga não foi ativada: `DEMO_ATIVA` ausente ou diferente de `true` (padrão) | RS-29 |
| o backend não inicia, e a mensagem não mostra valores | fora do perfil `dev`, a carga foi ativada com `SMTP_HOST` preenchido (trava da PL-13, fatia 6); no perfil `dev` as variáveis de SMTP não são lidas e a trava não age; sem SMTP, a carga segue | RS-29 |
| o backend não inicia, e a mensagem não mostra a senha | a carga foi ativada sem `DEMO_SENHA`, ou com senha fora da política | RS-27, RS-29, RS-02 |
| nada é gravado | os dados já foram carregados antes | RNF-08 |
| a inicialização falha com mensagem clara | a carga foi ativada sem a conta `ADMIN` | RS-29 |
| dados carregados | carga ativada, `ADMIN` existente e banco sem os dados | RNF-08 |

Nas chamadas `aprovar` e `rejeitar`, `usuarioId` é o id do `ADMIN` lido por `findByEmail`. Desde
a fatia 2 (aprovação com registro para auditoria, 2026-12-03), o `request` do `aprovar` é um
`AprovacaoRequest` montado no código, com pelo menos uma conferência da lista e uma observação
fictícia de 10 a 500 caracteres, sem dado pessoal: a chamada direta ao service não passa pelo Bean
Validation, e a aprovação de demonstração fica no histórico como qualquer outra
([UC-26](UC-26-aprovar-organizacao.md), RS-15). Desde os cenários da fatia 2, o `AprovacaoRequest`
leva também a `versao`, que o inicializador lê com `OrganizacaoService.consultarAnalise(id)`
([UC-44](UC-44-consultar-analise-da-organizacao.md)), a mesma consulta da janela de aprovação, em
vez de supor o número; a decisão de demonstração guarda a cópia dos dados como qualquer outra. Em
`OportunidadeService.criar`, é o id do responsável pela organização aprovada; em
`InscricaoService.criar`, o do cidadão de demonstração. As gravações no MySQL estão resumidas: o
caminho completo de cada service é o do caso de uso correspondente (UC-01, UC-02, UC-26, UC-27,
UC-15 e UC-21).

O **conteúdo** dos dados (nomes fictícios, cidades, textos) é definido na Fase 4 na
etapa de banco de dados e conferido na Fase 7: nenhum dado é de pessoa real, e nenhuma categoria,
organização ou oportunidade trata de saúde, esporte ou religião nem se dirige a menores de 18
anos (RF-10 / CA-5). As seis categorias iniciais não são criadas aqui: vêm de migração (UC-09).

# Modelo entidade-relacionamento

> **Situação:** aprovado na Fase 3 (PR #13). Revisto na Fase 4 (2026-12-01): os agrupamentos de
> `usuario.email` e de `oportunidade.cidade` foram fixados; nenhuma tabela, coluna ou chave
> mudou. Depois da aprovação da Fase 4, só muda junto com o código, no mesmo PR. No **PR de
> planejamento das lacunas** (2026-12-02, só documentos) entraram as colunas `oportunidade.local`
> e `oportunidade.inicio` (migração V3, fatia 4), a tabela `redefinicao_senha` e a coluna
> `usuario.senha_alterada_em` (migração V4, fatia 6) e, como **desejável**, a tabela `denuncia`
> (migração V5, depois da fatia 6), com a situação e o registro da decisão do `ADMIN` (RF-31 /
> CA-7 a CA-11, decisão do usuário em 2026-12-02). Nenhuma delas existe no banco ainda. No mesmo
> dia, com a decisão de anonimizar as denúncias de quem exclui a conta (P-16, RF-31 / CA-13,
> RS-32), `denuncia.usuario_id` passou a aceitar nulo. Nas correções do `/gate`, com o RS-45,
> `denuncia.decisor_id` passou a ser nulo só enquanto a denúncia está pendente: a remoção e a
> exclusão de conta pela organização não mudam denúncia. Nenhuma coluna nova: a oportunidade não
> guarda data de remoção (opção (a) do usuário).

O banco é MySQL 8.4, criado só pelo Flyway; o JPA apenas valida o schema. Cada tabela corresponde a
uma entidade de [`classes.md`](classes.md), com o mesmo nome em `snake_case` e no singular:

| Tabela | Entidade |
|---|---|
| `usuario` | `Usuario` |
| `organizacao` | `Organizacao` |
| `decisao_organizacao` | `DecisaoOrganizacao` |
| `categoria` | `Categoria` |
| `oportunidade` | `Oportunidade` |
| `inscricao` | `Inscricao` |
| `redefinicao_senha` (fatia 6) | `RedefinicaoSenha` |
| `denuncia` (desejável, depois da fatia 6) | `Denuncia` |

## Diagrama

Sete tabelas ligadas por chave estrangeira (RNF-06), e a oitava, `denuncia`, se o RF-31 for
construído. Um usuário de perfil `ORGANIZACAO` responde
por uma organização; a organização publica oportunidades, cada uma em uma categoria; o cidadão
se inscreve, no máximo uma vez em cada oportunidade; cada aprovação ou rejeição do `ADMIN` vira
uma linha de `decisao_organizacao`, que nunca é alterada (RS-15). Os únicos dados pessoais são
os de `usuario` (RS-30): não há coluna para documento, endereço, telefone, renda, raça, gênero,
deficiência ou orientação sexual. `redefinicao_senha` guarda o pedido de redefinição pendente de
uma conta, no máximo um, só com o hash do token e o vencimento: nenhum dado pessoal e nenhum
token em claro (RS-37). `oportunidade.local` é o endereço do **lugar da oportunidade**, não de
uma pessoa. `denuncia` liga o cidadão à oportunidade denunciada, no máximo uma vez, e o
comentário dela é texto livre com o mesmo aviso de dados sensíveis da inscrição (RF-31). A
denúncia nasce `PENDENTE` e é decidida uma única vez: `situacao`, `decisor_id` (o `ADMIN`) e
`decidido_em` registram a decisão; a linha não é apagada pela decisão. Quando quem denunciou
exclui a conta, a linha também fica, anonimizada: `usuario_id` e `comentario` passam a nulo, e
motivo, situação, decisor e datas permanecem (P-16, RF-31 / CA-13, RS-32).

```mermaid
erDiagram
    usuario |o--o| organizacao : "responde por"
    organizacao ||--o{ oportunidade : "publica"
    categoria ||--o{ oportunidade : "classifica"
    usuario ||--o{ inscricao : "faz"
    oportunidade ||--o{ inscricao : "recebe"
    organizacao ||--o{ decisao_organizacao : "tem no historico"
    usuario ||--o{ decisao_organizacao : "decide como ADMIN"
    usuario ||--o| redefinicao_senha : "tem pendente"
    usuario |o--o{ denuncia : "faz"
    oportunidade ||--o{ denuncia : "recebe"
    usuario |o--o{ denuncia : "decide como ADMIN"

    usuario {
        BIGINT id PK
        VARCHAR(120) nome
        VARCHAR(254) email UK "agrupamento utf8mb4_bin, so minusculas"
        VARCHAR(60) senha "hash BCrypt"
        DATE data_nascimento "nula so na conta ADMIN"
        VARCHAR(20) perfil
        BOOLEAN ativo
        DATETIME criado_em
        DATETIME senha_alterada_em "nula ate a primeira troca ou redefinicao"
    }
    redefinicao_senha {
        BIGINT id PK
        BIGINT usuario_id FK, UK "um pedido por conta"
        CHAR(64) token_hash UK "SHA-256 do token, em hexadecimal"
        DATETIME vence_em
    }
    denuncia {
        BIGINT id PK
        BIGINT usuario_id FK "nula depois que quem denunciou excluiu a conta"
        BIGINT oportunidade_id FK
        VARCHAR(20) motivo
        VARCHAR(500) comentario "opcional; apagado na exclusao da conta de quem denunciou"
        DATETIME criado_em
        VARCHAR(20) situacao "PENDENTE, ARQUIVADA ou RETIRADA"
        BIGINT decisor_id FK "nulo so enquanto pendente"
        DATETIME decidido_em "nulo enquanto pendente"
    }
    organizacao {
        BIGINT id PK
        BIGINT usuario_id FK, UK "nula quando o responsavel excluiu a conta"
        VARCHAR(120) nome
        VARCHAR(1000) descricao
        VARCHAR(80) cidade
        CHAR(2) uf
        VARCHAR(255) link "opcional"
        VARCHAR(20) status
        VARCHAR(500) motivo_rejeicao "opcional"
        DATETIME criado_em
    }
    decisao_organizacao {
        BIGINT id PK
        BIGINT organizacao_id FK
        VARCHAR(20) decisao
        VARCHAR(500) motivo "so na rejeicao"
        BIGINT autor_id FK
        DATETIME decidido_em
    }
    categoria {
        BIGINT id PK
        VARCHAR(60) nome UK
    }
    oportunidade {
        BIGINT id PK
        BIGINT organizacao_id FK
        BIGINT categoria_id FK
        VARCHAR(120) titulo
        VARCHAR(2000) descricao
        VARCHAR(30) publico_prioritario
        VARCHAR(20) modalidade
        VARCHAR(80) cidade "agrupamento padrao utf8mb4_0900_ai_ci"
        CHAR(2) uf
        VARCHAR(200) local "nulo quando a modalidade e ONLINE"
        DATETIME inicio
        DATE prazo
        INT vagas
        VARCHAR(255) link "opcional"
        BOOLEAN removida
    }
    inscricao {
        BIGINT id PK
        BIGINT usuario_id FK
        BIGINT oportunidade_id FK
        VARCHAR(500) mensagem "opcional"
        VARCHAR(20) status
        DATETIME criado_em
    }
```

## Chaves, unicidade e índices

Toda tabela tem `id BIGINT AUTO_INCREMENT PRIMARY KEY`. Chaves estrangeiras e restrições de
unicidade são nomeadas, como pede a skill `api-conventions`. Todas as colunas são `NOT NULL`,
salvo as marcadas como opcionais ou nulas no diagrama.

| Restrição | Tabela e colunas | Motivo |
|---|---|---|
| `uk_usuario_email` | `usuario (email)` | e-mail único (RF-01 / CA-2) |
| `chk_usuario_email_minusculo` | `usuario (email)`: `CHECK (email = LOWER(email))` | o e-mail só é gravado em minúsculas; com o agrupamento binário, é o que mantém a unicidade sem depender só do código (RS-16) |
| `uk_organizacao_usuario` | `organizacao (usuario_id)` | cada usuário representa no máximo uma organização; o MySQL aceita várias linhas com `usuario_id` nulo |
| `uk_categoria_nome` | `categoria (nome)` | nome único sem diferenciar maiúsculas de minúsculas (RF-09 / CA-2) |
| `uk_inscricao_usuario_oportunidade` | `inscricao (usuario_id, oportunidade_id)` | uma inscrição por pessoa em cada oportunidade (RF-19 / CA-2) |
| `fk_organizacao_usuario` | `organizacao.usuario_id` → `usuario.id` | responsável pela organização |
| `fk_decisao_organizacao_organizacao` | `decisao_organizacao.organizacao_id` → `organizacao.id` | histórico da organização |
| `fk_decisao_organizacao_autor` | `decisao_organizacao.autor_id` → `usuario.id` | o `ADMIN` que decidiu |
| `fk_oportunidade_organizacao` | `oportunidade.organizacao_id` → `organizacao.id` | dona da oportunidade |
| `fk_oportunidade_categoria` | `oportunidade.categoria_id` → `categoria.id` | impede remover categoria em uso (RF-09 / CA-7) |
| `fk_inscricao_usuario` | `inscricao.usuario_id` → `usuario.id` | dono da inscrição |
| `fk_inscricao_oportunidade` | `inscricao.oportunidade_id` → `oportunidade.id` | oportunidade da inscrição |
| `uk_redefinicao_senha_usuario` | `redefinicao_senha (usuario_id)` | no máximo um pedido por conta: um pedido novo substitui o anterior (RS-37) |
| `uk_redefinicao_senha_token_hash` | `redefinicao_senha (token_hash)` | a busca e o consumo são pelo hash (RS-37) |
| `fk_redefinicao_senha_usuario` | `redefinicao_senha.usuario_id` → `usuario.id` | a conta do pedido |
| `uk_denuncia_usuario_oportunidade` (desejável) | `denuncia (usuario_id, oportunidade_id)` | uma denúncia por pessoa em cada oportunidade (RF-31 / CA-2, RS-44); o MySQL aceita várias linhas com `usuario_id` nulo, então as denúncias anonimizadas não colidem entre si, e a conta nova criada com o mesmo e-mail denuncia de novo (RF-31 / CA-13) |
| `fk_denuncia_usuario` (desejável) | `denuncia.usuario_id` → `usuario.id` | quem denunciou; nula depois da exclusão da conta (RS-32) |
| `fk_denuncia_oportunidade` (desejável) | `denuncia.oportunidade_id` → `oportunidade.id` | a oportunidade denunciada |
| `fk_denuncia_decisor` (desejável) | `denuncia.decisor_id` → `usuario.id` | o `ADMIN` que decidiu; a conta `ADMIN` não pode ser excluída (RF-27 / CA-7), então a chave nunca impede uma exclusão de conta |

Nenhuma chave estrangeira apaga em cascata: o que é apagado e em que ordem é decisão do service,
dentro de uma transação (UC-08). Por isso a exclusão de conta apaga antes, de propósito, o pedido
de redefinição e tira das denúncias da pessoa o vínculo com ela. A anonimização não usa
`ON DELETE SET NULL`: o comentário também precisa ser apagado, e as duas colunas mudam juntas, no
service (`DenunciaRepository.anonimizarDoUsuario`).

Colunas novas e migrações planejadas. As migrações são do `db-engineer`, cada uma na sua fatia:

| Migração | O que cria | Observação | Onde |
|---|---|---|---|
| V3 | `oportunidade.local VARCHAR(200) NULL` e `oportunidade.inicio DATETIME NOT NULL` | a tabela `oportunidade` não tem linhas antes da fatia 4, então `inicio` nasce `NOT NULL` sem valor padrão; se houver linha, a migração precisa de um valor para as existentes | fatia 4 |
| V4 | tabela `redefinicao_senha` e `usuario.senha_alterada_em DATETIME NULL` | a coluna nasce nula: conta que nunca trocou a senha não tem corte (RS-40) | fatia 6 |
| V5 (desejável) | tabela `denuncia`, com `situacao`, `decisor_id` e `decidido_em`; `usuario_id`, `comentario`, `decisor_id` e `decidido_em` aceitam nulo | só se o RF-31 for construído; índice em `denuncia (situacao)` para a ordem da lista do `ADMIN` fica a critério do `db-engineer` | depois da fatia 6 |

`senha_alterada_em` e `vence_em` são `DATETIME` sem fração de segundo: o corte de sessões é
gravado já truncado para o segundo, porque o `iat` do token é contado em segundos (RS-40).

Índices para os filtros da busca pública (RF-15): `oportunidade (cidade)`,
`oportunidade (categoria_id)`, `oportunidade (publico_prioritario)` e `oportunidade (prazo)`. Os
nomes dos índices e as migrações são do `db-engineer`, na Fase 4.

## Agrupamentos (collation)

Os schemas são criados por `db/criar-banco.sql` com `utf8mb4`, cujo agrupamento padrão no MySQL
8.4 é `utf8mb4_0900_ai_ci`: não diferencia maiúsculas de minúsculas nem acentos. Toda coluna de
texto fica com esse padrão, salvo uma.

| Coluna | Agrupamento | Efeito | Requisito |
|---|---|---|---|
| `usuario.email` | `utf8mb4_bin`, declarado na coluna | compara byte a byte: `maria@` e `mária@` são e-mails diferentes, e `ｍaria@` (letra de largura cheia) também, na busca e na unicidade | RS-04, RS-16 |
| `oportunidade.cidade` | `utf8mb4_0900_ai_ci`, o padrão, sem declaração própria | "recife" encontra "Recife" e "sao paulo" encontra "São Paulo" | RF-15 / CA-2, CA-3 |
| `categoria.nome` | `utf8mb4_0900_ai_ci`, o padrão | "inclusão digital" e "Inclusao digital" são o mesmo nome para a unicidade | RF-09 / CA-2 |

Para o e-mail, `utf8mb4_bin` foi preferido a `utf8mb4_0900_as_ci` ([ADR-024](../decisoes/ADR-024-email-com-agrupamento-binario.md); revisão de segurança da
Fase 4): o `as_ci` diferencia acentos, mas ignora largura e formas de compatibilidade do Unicode,
e um login com `ｍaria@exemplo.com` encontraria a conta `maria@exemplo.com`. Como o limite de
tentativas é contado pelo texto do e-mail (RS-04), cada variante abriria um contador novo contra a
mesma conta. Maiúsculas não são problema: o e-mail é normalizado para minúsculas antes de gravar e
de buscar (`Usuario.normalizarEmail`), e a restrição `chk_usuario_email_minusculo` recusa no banco
qualquer gravação fora disso. Em `categoria.nome`, o padrão é
mais restrito do que RF-09 / CA-2 pede (que só fala de maiúsculas): duas categorias que só
diferem no acento são recusadas com 409, pela consulta `existsByNomeIgnoreCase` e pela chave
`uk_categoria_nome`. Nenhum critério de aceitação depende do contrário.

O `db-engineer` declara o agrupamento do e-mail na migração V1. O teste de repositório do RS-16
confere os dois comportamentos no MySQL real.

## Regras que o banco precisa respeitar

- **Listas de valores** (`perfil`, `status`, `decisao`, `publico_prioritario`, `modalidade`, `uf`
  e, se o RF-31 for construído, `denuncia.motivo` e `denuncia.situacao`) são gravadas como texto,
  com o nome do valor da enumeração.
- **Token de redefinição.** O banco guarda só `token_hash`; o token em claro nunca é gravado em
  coluna, log nem migração (RS-37).
- **Comparação do e-mail.** `usuario.email` é comparado de forma exata: `maria@` e `mária@` são
  e-mails diferentes (RS-16). O agrupamento padrão do MySQL 8 ignora acentos, então a coluna usa
  `utf8mb4_bin` (seção [Agrupamentos](#agrupamentos-collation)). Maiúsculas não importam,
  porque o e-mail é gravado e buscado já em minúsculas.
- **Comparação da cidade.** O filtro de cidade compara o nome inteiro sem diferenciar maiúsculas,
  minúsculas nem acentos (RF-15 / CA-2 e CA-3). É o comportamento do agrupamento padrão,
  `utf8mb4_0900_ai_ci`, mantido em `oportunidade.cidade`.
- **Categorias iniciais.** Uma migração insere as seis categorias de RF-10 / CA-1, e nenhuma
  outra: "Documentação e cidadania", "Orientação jurídica", "Qualificação profissional",
  "Inclusão digital", "Empreendedorismo" e "Emprego e renda". Nenhuma trata de saúde, esporte ou
  religião.
- **Sem senha nem hash em migração.** A conta `ADMIN` e os dados de demonstração são criados pela
  aplicação, com a senha do ambiente (RS-29, UC-33 e UC-34).

## O que é apagado e o que é só marcado

Decisão do [ADR-014](../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md).

| Operação | Efeito no banco |
|---|---|
| Cancelar inscrição (RF-22) | apaga a linha de `inscricao` |
| Remover oportunidade (RF-14, RF-18) | `oportunidade.removida` passa a verdadeiro; as inscrições ficam |
| Remover categoria (RF-09) | apaga a linha de `categoria`; recusada se houver qualquer oportunidade ligada, mesmo removida |
| Excluir conta de `CIDADAO` (RF-27) | apaga as linhas de `inscricao` da pessoa, a linha de `redefinicao_senha` (se houver) e a linha de `usuario`; se o RF-31 existir, as linhas de `denuncia` da pessoa, pendentes ou decididas, **ficam**, com `usuario_id` e `comentario` nulos (P-16, RF-31 / CA-13, RS-32) |
| Excluir conta de `ORGANIZACAO` (RF-27) | marca `removida` em todas as oportunidades da organização; se o RF-31 existir, **nenhuma linha de `denuncia` muda**: as `PENDENTE` continuam pendentes, sem `decisor_id` nem `decidido_em`, para o `ADMIN` decidir (RS-45); `organizacao.usuario_id` passa a nulo; apaga a linha de `redefinicao_senha` (se houver) e a linha de `usuario`. A organização e o histórico `decisao_organizacao` ficam |
| Desativar usuário (RF-25) | `usuario.ativo` passa a falso; nada é apagado. Um pedido de redefinição pendente fica, mas não vale: a conta é conferida de novo na hora do uso (RS-39) |
| Pedir redefinição de senha (RF-29) | grava ou substitui a linha de `redefinicao_senha` da conta; a senha não muda |
| Redefinir a senha (RF-29) | apaga a linha de `redefinicao_senha` (é o consumo do token) e, na mesma transação, grava `usuario.senha` e `usuario.senha_alterada_em` |
| Trocar a senha em "Meus dados" (RF-05) | grava `usuario.senha` e `usuario.senha_alterada_em` |
| Arquivar denúncia (RF-31 / CA-9, desejável) | grava `situacao` `ARQUIVADA`, `decisor_id` e `decidido_em` na linha de `denuncia`, por uma atualização condicional que só muda a linha ainda `PENDENTE` (RS-44); nada é apagado e a oportunidade não muda |
| Retirar do ar pela denúncia (RF-31 / CA-10, desejável) | primeiro a denúncia escolhida passa a `RETIRADA`, pela mesma atualização condicional (RS-44); depois, o mesmo da remoção pelo `ADMIN` (RF-18): `oportunidade.removida` passa a verdadeiro, e as demais denúncias `PENDENTE` da oportunidade passam a `RETIRADA`, com o mesmo `decisor_id` e o mesmo `decidido_em` da escolhida, na mesma transação |
| Remover oportunidade com denúncia pendente (RF-14, RF-18; com o RF-31) | se quem remove é o `ADMIN`, as denúncias `PENDENTE` da oportunidade passam a `RETIRADA`, com o `ADMIN` em `decisor_id` e o instante em `decidido_em`; se é a organização dona, **nenhuma denúncia muda** (RS-45). A oportunidade não guarda data de remoção, só `removida`. Nenhuma denúncia é apagada |
| Retirar do ar pela denúncia oportunidade que a organização já removeu (RF-31 / CA-14, desejável) | nada muda: a atualização condicional da denúncia é desfeita junto com a transação, que termina em 409; a denúncia continua `PENDENTE`. Arquivá-la grava `ARQUIVADA`, `decisor_id` e `decidido_em`, e a oportunidade continua removida |

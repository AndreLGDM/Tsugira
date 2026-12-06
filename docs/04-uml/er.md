# Modelo entidade-relacionamento

> **Situação:** aprovado na Fase 3 (PR #13). Revisto na Fase 4 (2026-12-01): os agrupamentos de
> `usuario.email` e de `oportunidade.cidade` foram fixados; nenhuma tabela, coluna ou chave
> mudou. Depois da aprovação da Fase 4, só muda junto com o código, no mesmo PR. No **PR de
> planejamento das lacunas** (2026-12-02, só documentos) entraram as colunas `oportunidade.local`
> e `oportunidade.inicio` (migração V3, fatia 4), a tabela `redefinicao_senha` e a coluna
> `usuario.senha_alterada_em` (migração V4, fatia 6) e, como **desejável**, a tabela `denuncia`
> (migração V5, depois da fatia 6), com a situação e o registro da decisão do `ADMIN` (RF-31 /
> CA-7 a CA-11, decisão do usuário em 2026-12-02). Nenhuma delas existe no banco ainda. Em
> `denuncia`, `usuario_id` aceita nulo (denúncia anonimizada, RF-31 / CA-13) e `decisor_id` é nulo
> só enquanto a denúncia está pendente (RS-45); a oportunidade não guarda data de remoção (opção
> (a) do usuário). Na **fatia 2** (2026-12-03, decisão do usuário: aprovação com registro para
> auditoria), entraram a coluna `decisao_organizacao.observacao` e a tabela `decisao_conferencia`
> (migração `V2_1`, no mesmo PR do código; RF-08 / CA-13 a CA-17, RS-15). Com os **cenários
> antecipados da fatia 2** (decisões do usuário em 2026-12-03), a mesma `V2_1` passou a criar
> também `organizacao.versao`, `organizacao.editado_em` e as cinco colunas da cópia em
> `decisao_organizacao` (`nome`, `descricao`, `cidade`, `uf` e `link`), e
> `decisao_conferencia.conferencia` passou a `VARCHAR(40)`, para caber a quarta conferência
> (RF-08 / CA-19, CA-23, CA-24; RS-15, RS-48). Na **fatia 3** (decisões do usuário em 2026-12-03
> sobre [`cenarios/fatia-3.md`](../cenarios/fatia-3.md)), entrou a tabela `decisao_categoria`, o
> histórico só de inserção das categorias, sem chave estrangeira para `categoria` (migração
> `V2_2`, no mesmo PR do código; RF-09 / CA-10 a CA-12, RS-49). Ainda na fatia 3, **depois do
> teste do usuário** (2026-12-03), a mesma `V2_2` passou a criar também a coluna `categoria.chave`
> e o índice único `uk_categoria_chave`, a chave só de letras pela qual o nome repetido é
> conferido (RF-09 / CA-19, RS-16). Na **fatia 4** (decisões do usuário em 2026-12-03 sobre
> [`cenarios/fatia-4.md`](../cenarios/fatia-4.md)), a **V3** passou a criar, além de
> `oportunidade.local` e `oportunidade.inicio`: `oportunidade.criada_em` e `oportunidade.editada_em`
> (RS-48, RF-13 / CA-7); `oportunidade.chave_titulo`, a coluna gerada `oportunidade.chave_ativa` e
> o índice único `uk_oportunidade_organizacao_chave_ativa`, que decide a corrida do título repetido
> (RF-11 / CA-13, RS-16, RS-23); e a tabela `decisao_oportunidade`, o histórico só de inserção das
> remoções (RF-14 / CA-6, RF-18 / CA-5, [RS-50](../03-seguranca.md#rs-50)). **A frase "a
> oportunidade não guarda data de remoção (opção (a))" foi revista (CO-4):** a coluna continua não
> existindo em `oportunidade`, e a data da remoção passa a existir em
> `decisao_oportunidade.decidido_em`. Na **rodada 1 do `/gate` da fatia 4** (achado de segurança),
> entrou `oportunidade.versao`, a trava otimista que impede a edição de desfazer uma remoção e
> duas remoções simultâneas de deixarem dois registros (RS-50); como a V3 já tinha sido aplicada,
> a coluna vem na migração `V3_1`, no mesmo PR. Na **fatia 6** (decisões do usuário em 2026-12-04
> sobre [`cenarios/fatia-6.md`](../cenarios/fatia-6.md) e [`cenarios/cnpj.md`](../cenarios/cnpj.md);
> [RS-51](../03-seguranca.md#rs-51), [RS-52](../03-seguranca.md#rs-52),
> [ADR-039](../decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md)), a **V4** passou a criar,
> além de `redefinicao_senha` e `usuario.senha_alterada_em`: a tabela `decisao_usuario`, o
> histórico só de inserção das desativações e reativações, sem chave estrangeira, como
> `decisao_categoria` (RF-25 / CA-8); `organizacao.cnpj`, opcional e sem índice único (RF-03 /
> CA-14, RS-52); e `decisao_organizacao.cnpj`, a cópia do CNPJ no momento da decisão (RF-08 /
> CA-37). A marca de conferência do CNPJ é uma linha `CNPJ_CONFERIDO` em `decisao_conferencia`,
> que já tem `VARCHAR(40)`: não há coluna nova para ela, e o selo não é gravado em lugar nenhum.
> Na **rodada 1 do `/gate` da fatia 6**, com a V4 já aplicada, a migração `V4_1` criou
> `organizacao.conta_excluida_em`, a data e a hora em que o responsável excluiu a conta, mostrada
> no filtro "Conta excluída" da lista do `ADMIN` (RF-08 / CA-33, RF-27 / CA-6). Na **publicação
> de teste** (plano aprovado pelo usuário em 2026-12-05; RS-55), a migração `V4_2` torna
> `decisao_usuario.autor_id` anulável: o registro gravado pelo sistema na inicialização
> ([UC-33](sequencia/UC-33-criar-admin-na-inicializacao.md)) não tem autor. Nenhuma tabela nem
> coluna nova. Na **cidade pela lista do IBGE** (aprovada pelo usuário em 2026-12-06;
> [ADR-045](../decisoes/ADR-045-lista-de-municipios-do-ibge.md), RS-57), a `V5` cria e preenche a
> tabela `municipio`, a `V5_1` cria `organizacao.codigo_ibge` e `oportunidade.codigo_ibge`, com
> chave estrangeira para ela, e torna `oportunidade.cidade` anulável, e a `V5_2` preenche o código
> das cidades já gravadas que casam com a lista. A denúncia, se for construída, passa à próxima
> versão livre.

O banco é MySQL 8.4, criado só pelo Flyway; o JPA apenas valida o schema. Cada tabela corresponde a
uma entidade de [`classes.md`](classes.md), com o mesmo nome em `snake_case` e no singular. A
única exceção é `decisao_conferencia`, que não tem entidade própria: é a tabela da coleção
`DecisaoOrganizacao.conferencias`.

| Tabela | Entidade |
|---|---|
| `usuario` | `Usuario` |
| `organizacao` | `Organizacao` |
| `decisao_organizacao` | `DecisaoOrganizacao` |
| `decisao_conferencia` (fatia 2) | a coleção `conferencias` de `DecisaoOrganizacao`, com valores de `ConferenciaAprovacao` |
| `categoria` | `Categoria` |
| `decisao_categoria` (fatia 3) | `DecisaoCategoria`, com a ação em `AcaoCategoria` |
| `oportunidade` | `Oportunidade` (a coluna gerada `chave_ativa` não é mapeada) |
| `decisao_oportunidade` (fatia 4) | `DecisaoOportunidade`, com a ação em `AcaoOportunidade` e o perfil do autor em `Perfil` |
| `inscricao` | `Inscricao` |
| `redefinicao_senha` (fatia 6) | `RedefinicaoSenha` |
| `decisao_usuario` (fatia 6) | `DecisaoUsuario`, com a ação em `AcaoUsuario` |
| `municipio` (cidade pela lista do IBGE) | `Municipio`, só de leitura |
| `denuncia` (desejável, depois da fatia 6) | `Denuncia` |

## Diagrama

Doze tabelas (RNF-06), e a décima terceira, `denuncia`, se o RF-31 for construído (eram sete e oito
até a fatia 2, que acrescentou `decisao_conferencia`, oito e nove até a fatia 3, que acrescentou
`decisao_categoria`, nove e dez até a fatia 4, que acrescentou `decisao_oportunidade`, dez e
onze até a fatia 6, que acrescentou `decisao_usuario`, e onze e doze até a cidade pela lista do
IBGE, que acrescentou `municipio`). `municipio` é a lista oficial dos 5.571 municípios do IBGE
(ADR-045): só a migração `V5` a grava, e a aplicação só a lê. `organizacao` e `oportunidade`
apontam para ela por `codigo_ibge`, que aceita nulo: o dado antigo que não casou com a lista e,
na oportunidade, a `ONLINE` sem cidade. As ligadas por chave estrangeira são
todas, menos os dois históricos que guardam ids como números, `decisao_categoria` e
`decisao_usuario`, para o registro sobreviver à remoção da categoria e à exclusão das contas. Desde a fatia 4, cada remoção de oportunidade, da dona ou do `ADMIN`,
vira uma linha de `decisao_oportunidade`, com a ação, o id e o perfil de quem removeu, a data e a
hora, a cópia do título e o motivo do `ADMIN`; ela se liga a `oportunidade` e **não** se liga a
`usuario`, para não impedir a exclusão da conta de quem removeu (RS-50). O motivo é texto livre
do `ADMIN` sobre a oportunidade; a tela avisa para não escrever nele dados de outra pessoa
(RS-30). Um usuário de
perfil `ORGANIZACAO` responde
por uma organização; a organização publica oportunidades, cada uma em uma categoria; o cidadão
se inscreve, no máximo uma vez em cada oportunidade; cada aprovação ou rejeição do `ADMIN` vira
uma linha de `decisao_organizacao`, que nunca é alterada (RS-15), salvo o `cnpj`, posto em nulo
na exclusão da conta da organização (decisão do usuário em 2026-12-05, RS-52). Desde a fatia 2, a aprovação
guarda também a `observacao` do `ADMIN` e, em `decisao_conferencia`, uma linha para cada item que
ele conferiu; essas linhas também só recebem inserção, nunca alteração nem remoção (RS-15). Desde
os cenários da fatia 2, cada linha de `decisao_organizacao` guarda ainda a cópia de nome,
descrição, cidade, UF e link da organização no momento da decisão, e `organizacao` tem `versao`,
que o banco confere em toda gravação, e `editado_em`, a data da última edição do perfil (RS-15,
RS-48). A cópia é dado da organização: o e-mail do responsável só existe em `usuario.email`
(RS-30). Desde a fatia 3, cada criação, renomeação e remoção de categoria feita pelo `ADMIN` vira
uma linha de `decisao_categoria`, com a ação, o nome anterior, o nome novo, o motivo, o autor e a
data e a hora; ela se liga a `usuario` pelo autor e **não** se liga a `categoria`: guarda o número
do id e a cópia dos nomes, para continuar existindo depois que a categoria é apagada (RS-49). Os
únicos dados pessoais são
os de `usuario` (RS-30): não há coluna para documento, endereço, telefone, renda, raça, gênero,
deficiência ou orientação sexual. A `observacao` é texto livre do `ADMIN` sobre a organização; a
tela avisa para não escrever nela dados pessoais do responsável (RS-30). `redefinicao_senha` guarda o pedido de redefinição pendente de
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
    decisao_organizacao ||--o{ decisao_conferencia : "registra o que foi conferido"
    usuario ||--o{ decisao_categoria : "registra como ADMIN"
    oportunidade ||--o{ decisao_oportunidade : "tem no historico"
    usuario ||--o| redefinicao_senha : "tem pendente"
    usuario |o--o{ denuncia : "faz"
    oportunidade ||--o{ denuncia : "recebe"
    usuario |o--o{ denuncia : "decide como ADMIN"
    municipio |o--o{ organizacao : "e a cidade de"
    municipio |o--o{ oportunidade : "e a cidade de"

    municipio {
        INT codigo PK "codigo do IBGE, 7 digitos, sem AUTO_INCREMENT"
        CHAR(2) uf
        VARCHAR(80) nome "nome oficial"
    }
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
        INT codigo_ibge FK "nulo no dado antigo que nao casou com a lista"
        VARCHAR(255) link "opcional"
        CHAR(14) cnpj "opcional, normalizado, sem indice unico, nulo depois da exclusao da conta"
        VARCHAR(20) status
        VARCHAR(500) motivo_rejeicao "opcional"
        DATETIME criado_em
        DATETIME editado_em "nula ate a primeira edicao do perfil"
        DATETIME conta_excluida_em "nula enquanto ha responsavel"
        BIGINT versao "controle de concorrencia, padrao 0"
    }
    decisao_organizacao {
        BIGINT id PK
        BIGINT organizacao_id FK
        VARCHAR(20) decisao
        VARCHAR(500) motivo "so na rejeicao"
        VARCHAR(500) observacao "so na aprovacao, nula na rejeicao e na aprovacao anterior a regra"
        BIGINT autor_id FK
        DATETIME decidido_em
        VARCHAR(120) nome "copia, nula no registro anterior a regra"
        VARCHAR(1000) descricao "copia, nula no registro anterior a regra"
        VARCHAR(80) cidade "copia, nula no registro anterior a regra"
        CHAR(2) uf "copia, nula no registro anterior a regra"
        VARCHAR(255) link "copia, nula tambem quando a organizacao nao tinha link"
        CHAR(14) cnpj "copia, nula sem CNPJ, no registro anterior a V4 e depois da exclusao da conta"
    }
    decisao_conferencia {
        BIGINT decisao_id PK, FK
        VARCHAR(40) conferencia PK "SITE_OU_REDE_SOCIAL, CONTATO, DESCRICAO_COMPATIVEL, NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO ou CNPJ_CONFERIDO"
    }
    decisao_usuario {
        BIGINT id PK
        BIGINT usuario_id "numero copiado, sem chave estrangeira"
        VARCHAR(20) acao "DESATIVAR ou REATIVAR"
        BIGINT autor_id "numero copiado, sem chave estrangeira, nulo quando o autor e o sistema"
        DATETIME decidido_em
        VARCHAR(500) motivo "nulo em REATIVAR feita pelo ADMIN"
    }
    categoria {
        BIGINT id PK
        VARCHAR(60) nome UK
        VARCHAR(180) chave UK "so letras do nome, sem acento, em minusculas"
    }
    decisao_categoria {
        BIGINT id PK
        BIGINT categoria_id "numero copiado, sem chave estrangeira"
        VARCHAR(20) acao "CRIADA, RENOMEADA ou REMOVIDA"
        VARCHAR(60) nome_anterior "copia, nula em CRIADA"
        VARCHAR(60) nome_novo "copia, nula em REMOVIDA"
        VARCHAR(500) motivo "nulo em CRIADA"
        BIGINT autor_id FK
        DATETIME decidido_em
    }
    oportunidade {
        BIGINT id PK
        BIGINT organizacao_id FK
        BIGINT categoria_id FK
        VARCHAR(120) titulo
        VARCHAR(360) chave_titulo "letras e numeros do titulo, sem acento, em minusculas"
        VARCHAR(360) chave_ativa "coluna gerada, nula se removida, senao chave_titulo, unica com organizacao_id"
        VARCHAR(2000) descricao
        VARCHAR(30) publico_prioritario
        VARCHAR(20) modalidade
        VARCHAR(80) cidade "agrupamento padrao utf8mb4_0900_ai_ci, nula so na ONLINE sem cidade"
        CHAR(2) uf
        INT codigo_ibge FK "nulo no dado antigo que nao casou com a lista e na ONLINE sem cidade"
        VARCHAR(200) local "nulo quando a modalidade e ONLINE"
        DATETIME inicio
        DATE prazo
        INT vagas
        VARCHAR(255) link "opcional"
        BOOLEAN removida
        DATETIME criada_em
        DATETIME editada_em "nula ate a primeira edicao aceita"
        BIGINT versao "controle de concorrencia, padrao 0"
    }
    decisao_oportunidade {
        BIGINT id PK
        BIGINT oportunidade_id FK
        VARCHAR(20) acao "REMOVIDA"
        BIGINT autor_id "numero copiado, sem chave estrangeira"
        VARCHAR(20) autor_perfil "ORGANIZACAO ou ADMIN, copiado na hora"
        DATETIME decidido_em "a data da remocao"
        VARCHAR(120) titulo "copia"
        VARCHAR(500) motivo "obrigatorio quando o autor e ADMIN, nulo quando e a dona"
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

Toda tabela tem `id BIGINT AUTO_INCREMENT PRIMARY KEY`, menos `decisao_conferencia`, cuja chave
primária é o par (`decisao_id`, `conferencia`): a mesma conferência não se repete na mesma
decisão, e menos `municipio`, cuja chave primária é `codigo INT`, o código do IBGE, sem
`AUTO_INCREMENT`. Chaves estrangeiras e restrições de
unicidade são nomeadas. Todas as colunas são `NOT NULL`,
salvo as marcadas como opcionais ou nulas no diagrama.

| Restrição | Tabela e colunas | Motivo |
|---|---|---|
| `uk_usuario_email` | `usuario (email)` | e-mail único (RF-01 / CA-2) |
| `chk_usuario_email_minusculo` | `usuario (email)`: `CHECK (email = LOWER(email))` | o e-mail só é gravado em minúsculas; com o agrupamento binário, é o que mantém a unicidade sem depender só do código (RS-16) |
| `uk_organizacao_usuario` | `organizacao (usuario_id)` | cada usuário representa no máximo uma organização; o MySQL aceita várias linhas com `usuario_id` nulo |
| `uk_categoria_nome` | `categoria (nome)` | nome único sem diferenciar maiúsculas de minúsculas (RF-09 / CA-2). Vem da V1 e **continua**; desde a chave da linha seguinte, quem confere o nome repetido e decide a corrida é `uk_categoria_chave`, e esta fica como segunda barreira: a recusa de qualquer uma das duas vira o mesmo 409 no `CategoriaService` (RF-09 / CA-16, RS-16) |
| `uk_categoria_chave` (fatia 3, depois do teste do usuário) | `categoria (chave)` | uma categoria por chave: a chave é o nome sem acentos, em minúsculas e só com letras (`TextoNormalizado.chaveDeCategoria`), então "Inclusão digital", "inclusao-digital" e "Inclusão Digital 2026" não coexistem (RF-09 / CA-19). Decide a corrida entre dois pedidos com a mesma chave: os dois passam por `findByChave`, o banco recusa o segundo, e a recusa vira 409 (RF-09 / CA-16, RS-16, RS-23) |
| `fk_decisao_categoria_autor` (fatia 3) | `decisao_categoria.autor_id` → `usuario.id` | o `ADMIN` que criou, renomeou ou removeu; a conta `ADMIN` não pode ser excluída (RF-27 / CA-7), então a chave nunca impede uma exclusão de conta (RS-49) |
| nenhuma, de propósito (fatia 3) | `decisao_categoria.categoria_id` | **sem chave estrangeira** para `categoria.id` e sem cascata: remover a categoria apaga a linha dela, e os registros, inclusive o `REMOVIDA`, continuam guardados (RF-09 / CA-10, RS-49) |
| `uk_inscricao_usuario_oportunidade` | `inscricao (usuario_id, oportunidade_id)` | uma inscrição por pessoa em cada oportunidade (RF-19 / CA-2) |
| `fk_organizacao_usuario` | `organizacao.usuario_id` → `usuario.id` | responsável pela organização |
| `fk_decisao_organizacao_organizacao` | `decisao_organizacao.organizacao_id` → `organizacao.id` | histórico da organização |
| `fk_decisao_organizacao_autor` | `decisao_organizacao.autor_id` → `usuario.id` | o `ADMIN` que decidiu |
| `pk_decisao_conferencia` (fatia 2) | `decisao_conferencia (decisao_id, conferencia)` | chave primária composta: cada conferência aparece no máximo uma vez em cada decisão (RF-08 / CA-15) |
| `fk_decisao_conferencia_decisao` (fatia 2) | `decisao_conferencia.decisao_id` → `decisao_organizacao.id` | a decisão a que a conferência pertence; sem cascata, como as demais |
| `fk_oportunidade_organizacao` | `oportunidade.organizacao_id` → `organizacao.id` | dona da oportunidade |
| `fk_oportunidade_categoria` | `oportunidade.categoria_id` → `categoria.id` | impede remover categoria em uso (RF-09 / CA-7) |
| `uk_oportunidade_organizacao_chave_ativa` (fatia 4) | `oportunidade (organizacao_id, chave_ativa)` | uma oportunidade **não removida** por chave de título em cada organização (RF-11 / CA-13). O MySQL 8 não tem índice parcial; por isso `chave_ativa` é coluna **gerada** (`IF(removida, NULL, chave_titulo)`, `VIRTUAL`): na removida ela é nula, e o índice único aceita várias linhas com nulo, então a removida não conta e remover libera o título. Decide a corrida entre dois pedidos da mesma organização com a mesma chave: os dois passam por `findByOrganizacaoIdAndChaveTituloAndRemovidaFalse`, o banco recusa o segundo, e o `OportunidadeService` reconhece a recusa **pelo nome desta restrição** e responde 409 com a mensagem genérica (RS-16, RS-23) |
| `fk_decisao_oportunidade_oportunidade` (fatia 4) | `decisao_oportunidade.oportunidade_id` → `oportunidade.id` | a oportunidade removida. **Com chave estrangeira**, ao contrário de `decisao_categoria.categoria_id`: a linha de `oportunidade` nunca é apagada (a remoção é lógica, e a exclusão da conta da organização só marca `removida`, ADR-014), então a chave nunca impede operação nenhuma, garante que o registro aponta para uma oportunidade que existe e serve à junção de "Minhas oportunidades" (RF-12 / CA-3). O índice que o InnoDB cria para ela é o que a leitura do registro usa |
| nenhuma, de propósito (fatia 4) | `decisao_oportunidade.autor_id` | **sem chave estrangeira** para `usuario.id` (CO-2): quem remove pode ser a responsável pela organização, que pode excluir a própria conta (RF-27), e o registro não pode impedir a exclusão nem ser apagado por ela. Ficam o número e o `autor_perfil` copiados na hora; nome e e-mail nunca são copiados (RS-32, RS-50) |
| `fk_inscricao_usuario` | `inscricao.usuario_id` → `usuario.id` | dono da inscrição |
| `fk_inscricao_oportunidade` | `inscricao.oportunidade_id` → `oportunidade.id` | oportunidade da inscrição |
| `uk_redefinicao_senha_usuario` | `redefinicao_senha (usuario_id)` | no máximo um pedido por conta: um pedido novo substitui o anterior (RS-37) |
| `uk_redefinicao_senha_token_hash` | `redefinicao_senha (token_hash)` | a busca e o consumo são pelo hash (RS-37) |
| `fk_redefinicao_senha_usuario` | `redefinicao_senha.usuario_id` → `usuario.id` | a conta do pedido |
| nenhuma, de propósito (fatia 6) | `decisao_usuario.usuario_id` e `decisao_usuario.autor_id` | **sem chave estrangeira** para `usuario.id` (SG-6 do RS-51): a conta desativada e depois reativada pode excluir a própria conta (RF-27), e o registro não pode impedir a exclusão nem ser apagado por ela; ficam os dois números. Nome e e-mail nunca são copiados (RS-32, RS-51). **Publicação de teste (`V4_2`):** `autor_id` passa de `NOT NULL` a `NULL`; nulo é o registro gravado pelo sistema na inicialização (UC-33, RS-55), e todo registro do `ADMIN` continua com o id dele |
| nenhuma, de propósito (fatia 6) | `organizacao.cnpj` | **sem índice único**: CNPJ repetido é aceito com a mesma resposta, para não revelar quais números estão na base nem deixar quem chegou primeiro barrar a entidade verdadeira; o `ADMIN` é avisado na análise (RF-08 / CA-38). A unicidade entre organizações com o selo é conferida pela aplicação, na aprovação, com 409 (RF-08 / CA-39): depende da última decisão de cada organização, que nenhuma restrição de tabela enxerga (RS-52) |
| `fk_organizacao_municipio` (cidade pela lista do IBGE) | `organizacao.codigo_ibge` → `municipio.codigo` | a cidade da organização na lista do IBGE. Anulável: nulo é o dado antigo que não casou. Sem cascata, e `municipio` nunca perde linha, então a chave não impede operação nenhuma. O índice dela é `idx_organizacao_codigo_ibge` (RS-57) |
| `fk_oportunidade_municipio` (cidade pela lista do IBGE) | `oportunidade.codigo_ibge` → `municipio.codigo` | a cidade da oportunidade na lista do IBGE. Anulável: o dado antigo que não casou e a `ONLINE` sem cidade. O índice dela é `idx_oportunidade_codigo_ibge` (RS-57, RS-16) |
| `idx_municipio_uf` (cidade pela lista do IBGE; índice, não restrição) | `municipio (uf)` | a leitura do `MunicipioRepository.findByUf`, a única consulta da tabela: no máximo 853 linhas (MG) por pedido |
| nenhuma, de propósito (cidade pela lista do IBGE) | `municipio (uf, nome)` | **sem índice único** e sem coluna de chave: a unicidade que importa é a da chave de comparação dentro da UF (`TextoNormalizado.chaveDeComparacao`), que o SQL não reproduz; quem a garante é o teste do RS-57 sobre a lista, e não o banco |
| `uk_denuncia_usuario_oportunidade` (desejável) | `denuncia (usuario_id, oportunidade_id)` | uma denúncia por pessoa em cada oportunidade (RF-31 / CA-2, RS-44); o MySQL aceita várias linhas com `usuario_id` nulo, então as denúncias anonimizadas não colidem entre si, e a conta nova criada com o mesmo e-mail denuncia de novo (RF-31 / CA-13) |
| `fk_denuncia_usuario` (desejável) | `denuncia.usuario_id` → `usuario.id` | quem denunciou; nula depois da exclusão da conta (RS-32) |
| `fk_denuncia_oportunidade` (desejável) | `denuncia.oportunidade_id` → `oportunidade.id` | a oportunidade denunciada |
| `fk_denuncia_decisor` (desejável) | `denuncia.decisor_id` → `usuario.id` | o `ADMIN` que decidiu; a conta `ADMIN` não pode ser excluída (RF-27 / CA-7), então a chave nunca impede uma exclusão de conta |

Nenhuma chave estrangeira apaga em cascata: o que é apagado e em que ordem é decisão do service,
dentro de uma transação (UC-08). Por isso a exclusão de conta apaga antes, de propósito, o pedido
de redefinição e tira das denúncias da pessoa o vínculo com ela. A anonimização não usa
`ON DELETE SET NULL`: o comentário também precisa ser apagado, e as duas colunas mudam juntas, no
service (`DenunciaRepository.anonimizarDoUsuario`).

Colunas novas e migrações planejadas. As migrações são da etapa de banco de dados, cada uma na sua fatia:

| Migração | O que cria | Observação | Onde |
|---|---|---|---|
| V2_1 (versão 2.1 do Flyway) | `decisao_organizacao.observacao VARCHAR(500) NULL` e a tabela `decisao_conferencia` (`decisao_id BIGINT NOT NULL`, `conferencia VARCHAR(40) NOT NULL`, `pk_decisao_conferencia` e `fk_decisao_conferencia_decisao`). **Cenários da fatia 2:** também `organizacao.versao BIGINT NOT NULL DEFAULT 0`, `organizacao.editado_em DATETIME NULL` e, em `decisao_organizacao`, a cópia `nome VARCHAR(120) NULL`, `descricao VARCHAR(1000) NULL`, `cidade VARCHAR(80) NULL`, `uf CHAR(2) NULL` e `link VARCHAR(255) NULL`, com os tipos das colunas de `organizacao` | a coluna nasce nula e a migração **não tem `UPDATE`**: aprovação e rejeição já gravadas ficam como estão, sem observação e sem conferências (AU-4), e também **sem cópia**: preencher com os dados de hoje registraria como analisado o que ninguém analisou (CN-2). As organizações que já existem ficam com `versao` 0, pelo valor padrão, e `editado_em` nulo. `conferencia` tem 40 caracteres porque `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO` tem 35 (era `VARCHAR(30)` na primeira versão do contrato, antes da quarta conferência; a `V2_1` ainda não tinha sido aplicada). A versão 2.1 fica entre a V2, já aplicada, e a V3, já planejada: assim V3, V4 e V5 não são renumeradas em nenhum documento | fatia 2 |
| V2_2 (versão 2.2 do Flyway; `V2_2__historico_de_categorias.sql`) | a tabela `decisao_categoria`: `id BIGINT AUTO_INCREMENT PRIMARY KEY`, `categoria_id BIGINT NOT NULL` (sem chave estrangeira), `acao VARCHAR(20) NOT NULL`, `nome_anterior VARCHAR(60) NULL`, `nome_novo VARCHAR(60) NULL`, `motivo VARCHAR(500) NULL`, `autor_id BIGINT NOT NULL`, com `fk_decisao_categoria_autor`, e `decidido_em DATETIME NOT NULL`. **Depois do teste do usuário (2026-12-03):** também `categoria.chave VARCHAR(180) NOT NULL` (a decomposição NFD pode alongar letras como as do hangul) e o índice único `uk_categoria_chave` | em `decisao_categoria`, só cria a tabela: **sem `INSERT`, `UPDATE` nem `DELETE`**. As seis categorias da V2 ficam sem registro, porque não são ação de um `ADMIN` (RF-09 / CA-10, CT-3). `nome_anterior` e `nome_novo` têm o tamanho de `categoria.nome`, e `motivo`, o do motivo da rejeição. Sem índice próprio: nesta fatia nada lê a tabela. **A coluna `chave`**, em três passos: `ALTER TABLE categoria ADD COLUMN chave`, aceitando nulo; um `UPDATE` por categoria da V2, com a chave **literal** ("documentacaoecidadania", "orientacaojuridica", "qualificacaoprofissional", "inclusaodigital", "empreendedorismo" e "empregoerenda"), porque o SQL não reproduz o `TextoNormalizado.chaveDeCategoria`; e, por fim, `NOT NULL` e `uk_categoria_chave`. É o único `UPDATE` da migração, e é em `categoria`. A versão 2.2 fica entre a `V2_1`, já aplicada, e a V3, reservada para a fatia 4: V3, V4 e V5 não são renumeradas | fatia 3 |
| V3 | Em `oportunidade`: `local VARCHAR(200) NULL`, `inicio DATETIME NOT NULL`, `criada_em DATETIME NOT NULL`, `editada_em DATETIME NULL`, `chave_titulo VARCHAR(360) NOT NULL`, a coluna gerada `chave_ativa VARCHAR(360) GENERATED ALWAYS AS (IF(removida, NULL, chave_titulo)) VIRTUAL` e o índice único `uk_oportunidade_organizacao_chave_ativa (organizacao_id, chave_ativa)`. A tabela `decisao_oportunidade`: `id BIGINT AUTO_INCREMENT PRIMARY KEY`, `oportunidade_id BIGINT NOT NULL`, com `fk_decisao_oportunidade_oportunidade`, `acao VARCHAR(20) NOT NULL`, `autor_id BIGINT NOT NULL` (sem chave estrangeira), `autor_perfil VARCHAR(20) NOT NULL`, `decidido_em DATETIME NOT NULL`, `titulo VARCHAR(120) NOT NULL` e `motivo VARCHAR(500) NULL` | a tabela `oportunidade` não tem linhas antes da fatia 4 (até aqui nenhum endpoint as cria), então `inicio`, `criada_em` e `chave_titulo` nascem `NOT NULL` sem valor padrão e **a migração não tem `UPDATE`**; se houver linha, a migração precisa de um valor para as existentes, e a chave delas só pode vir de `TextoNormalizado.chaveDeComparacao`, nunca de SQL. `chave_titulo` tem três vezes o tamanho de `titulo`, como `categoria.chave`: a decomposição NFD pode alongar letras como as do hangul. `chave_ativa` é `VIRTUAL` (o InnoDB aceita índice único sobre coluna gerada virtual) e **não é mapeada na entidade**: o JPA só valida as colunas mapeadas e nunca a grava. `decisao_oportunidade` nasce vazia: **sem `INSERT`, `UPDATE` nem `DELETE`** na migração; `titulo` tem o tamanho de `oportunidade.titulo`, e `motivo`, o dos outros motivos. **Nenhuma coluna nova em `organizacao`:** a chave do nome é calculada na hora da comparação (seção [Agrupamentos](#agrupamentos-collation)), então as linhas gravadas antes da fatia 4 não precisam de preenchimento. Índice para a ordem de "Minhas oportunidades" (`organizacao_id`, `criada_em`) fica a critério da etapa de banco de dados | fatia 4 |
| V3_1 (versão 3.1 do Flyway; `V3_1__versao_da_oportunidade.sql`; rodada 1 do `/gate` da fatia 4) | `oportunidade.versao BIGINT NOT NULL DEFAULT 0`, com uma única instrução: `ALTER TABLE oportunidade ADD COLUMN versao BIGINT NOT NULL DEFAULT 0;` | a mesma forma de `organizacao.versao`, da `V2_1`. Só estrutura: **sem `INSERT`, `UPDATE` nem `DELETE`**; as oportunidades que já existem ficam com `versao` 0, pelo valor padrão, e é por ele que os testes que inserem oportunidade por SQL não precisam informar a coluna. Sem índice. Migração nova, e não uma linha a mais na V3, porque a V3 já foi aplicada no banco de desenvolvimento e uma migração aplicada não é alterada. A versão 3.1 fica entre a V3 e a V4, já planejada: V4 e V5 não são renumeradas | fatia 4 |
| V4 | tabela `redefinicao_senha` e `usuario.senha_alterada_em DATETIME NULL`. **Contrato da fatia 6 (2026-12-04):** também a tabela `decisao_usuario` (`id BIGINT AUTO_INCREMENT PRIMARY KEY`, `usuario_id BIGINT NOT NULL` e `autor_id BIGINT NOT NULL`, os dois sem chave estrangeira, `acao VARCHAR(20) NOT NULL`, `decidido_em DATETIME NOT NULL` e `motivo VARCHAR(500) NULL`), `organizacao.cnpj CHAR(14) NULL` e `decisao_organizacao.cnpj CHAR(14) NULL` | `senha_alterada_em` nasce nula: conta que nunca trocou a senha não tem corte (RS-40). Só estrutura: **sem `INSERT`, `UPDATE` nem `DELETE`**. As organizações que já existem ficam sem CNPJ, e as decisões já gravadas, sem cópia e sem `CNPJ_CONFERIDO`: nenhuma aprovação anterior dá selo (RS-52). `decisao_usuario` nasce vazia: as desativações anteriores à V4 não têm registro. `CNPJ_CONFERIDO` (14 caracteres) cabe no `VARCHAR(40)` de `decisao_conferencia.conferencia`, sem `ALTER`. Sem índice novo: `decisao_usuario` não é lida nesta fatia, e a busca por raiz de CNPJ percorre poucas linhas (atalho: índice em `organizacao (cnpj)` se o número de organizações crescer). A V4 ainda não tinha sido aplicada no contrato, então recebeu tudo da fatia até a rodada 1 do `/gate`; o que veio depois está na `V4_1`. A V5 continua reservada à denúncia | fatia 6 |
| V4_1 (versão 4.1 do Flyway; rodada 1 do `/gate` da fatia 6) | `organizacao.conta_excluida_em DATETIME NULL` | só estrutura: **sem `INSERT`, `UPDATE` nem `DELETE`**. As organizações que já existem ficam com a coluna nula, inclusive a que ficou sem responsável antes da migração: a data da exclusão dela não é conhecida, e a tela mostra só "Conta excluída" (UC-25). Sem índice: a lista com `contaExcluida=true` filtra por `usuario_id IS NULL`, não por esta coluna. Migração nova, e não uma linha a mais na V4, porque a V4 já foi aplicada no banco de desenvolvimento (a mesma razão da `V3_1`); a versão 4.1 fica entre a V4 e a V5, que não muda de número | fatia 6 |
| V5 (`V5__municipios_do_ibge.sql`) | a tabela `municipio`: `codigo INT NOT NULL PRIMARY KEY`, `uf CHAR(2) NOT NULL`, `nome VARCHAR(80) NOT NULL` e o índice `idx_municipio_uf (uf)`; e as 5.571 linhas da lista | gerada por `scripts/gerar-municipios.mjs`, nunca editada à mão; origem, data e SHA-256 no cabeçalho do arquivo e no ADR-045. Só `CREATE TABLE` e `INSERT` de forma fixa em `municipio`: nenhuma outra tabela é tocada (teste do RS-57). O número V5 estava reservado à denúncia, que ainda não foi construída | cidade pela lista do IBGE |
| V5_1 (`V5_1__codigo_ibge_em_organizacao_e_oportunidade.sql`) | `organizacao.codigo_ibge INT NULL`, com `idx_organizacao_codigo_ibge` e `fk_organizacao_municipio`; `oportunidade.codigo_ibge INT NULL`, com `idx_oportunidade_codigo_ibge` e `fk_oportunidade_municipio`; e `oportunidade.cidade` passa a `VARCHAR(80) NULL` | só estrutura: **sem `INSERT`, `UPDATE` nem `DELETE`**. As linhas que já existem ficam com o código nulo até a `V5_2`. O tipo e o agrupamento de `oportunidade.cidade` continuam os da V1; `organizacao.cidade` continua `NOT NULL` | cidade pela lista do IBGE |
| V5_2 (`V5_2__reconciliacao_da_cidade.sql`) | nenhuma estrutura: dois `UPDATE`, um em `organizacao` e um em `oportunidade` | preenche `codigo_ibge` e troca `cidade` pelo nome oficial **só** na linha sem código cuja UF é igual e cujo nome casa, pela igualdade do banco (`utf8mb4_0900_ai_ci`), com **um único** município da UF; o que não casa fica como está e passa a ser sinalizado (`cidadeForaDaLista`). Rodar de novo não muda nada. Não toca `editado_em`, `editada_em`, `versao` nem `decisao_organizacao`, cujas cópias da cidade ficam como estavam (RS-15). Em arquivo próprio para o teste do RS-57 rodar este mesmo SQL sobre linhas preparadas. A igualdade do banco é mais estreita que a chave da aplicação ("embu guacu" não casa com "Embu-Guaçu"): essas linhas ficam sinalizadas e são corrigidas pela dona, na edição | cidade pela lista do IBGE |
| próxima versão livre (desejável; era V5) | tabela `denuncia`, com `situacao`, `decisor_id` e `decidido_em`; `usuario_id`, `comentario`, `decisor_id` e `decidido_em` aceitam nulo | só se o RF-31 for construído; índice em `denuncia (situacao)` para a ordem da lista do `ADMIN` fica a critério da etapa de banco de dados. Onde este documento ou outro ainda dizem "V5 da denúncia", vale esta linha | depois da fatia 6 |

`senha_alterada_em` e `vence_em` são `DATETIME` sem fração de segundo: o corte de sessões é
gravado já truncado para o segundo, porque o `iat` do token é contado em segundos (RS-40).

Índices para os filtros da busca pública (RF-15): `oportunidade (cidade)`,
`oportunidade (categoria_id)`, `oportunidade (publico_prioritario)` e `oportunidade (prazo)`. Os
nomes dos índices e as migrações são da etapa de banco de dados, na Fase 4. O filtro de texto
(RF-15 / CA-14, publicação de teste) é a exceção, sem índice: procura o trecho no meio de `titulo`
e de `descricao`, e o `LIKE` com o trecho no meio não usa índice comum; um índice de texto
completo compararia palavras inteiras, e não o trecho que o critério pede. **Busca ampliada
(2026-12-05; [ADR-044](../decisoes/ADR-044-busca-ampliada.md)):** o filtro `cidade` saiu da busca,
e o índice `oportunidade (cidade)` continua no banco, sem uso por ela (não há migração nesta
mudança). O texto passa a procurar o começo de palavra em `oportunidade.titulo`, `descricao` e
`cidade`, em `categoria.nome` e em `organizacao.nome`: o padrão "começa com a palavra" poderia
usar índice, mas o "espaço (ou quebra de linha) seguido da palavra" não, e os três vão juntos
num `OU`; por isso
continua **sem índice novo**. O custo é limitado pelo teto de 80 caracteres e de 5 termos, pelas
condições de disponibilidade e pela página; limite de taxa ou índice de texto completo ficam para
antes de uso real (item 18 de [`cenarios/busca-ampliada.md`](../cenarios/busca-ampliada.md)).

## Agrupamentos (collation)

Os schemas são criados por `db/criar-banco.sql` com `utf8mb4`, cujo agrupamento padrão no MySQL
8.4 é `utf8mb4_0900_ai_ci`: não diferencia maiúsculas de minúsculas nem acentos. Toda coluna de
texto fica com esse padrão, salvo uma.

| Coluna | Agrupamento | Efeito | Requisito |
|---|---|---|---|
| `usuario.email` | `utf8mb4_bin`, declarado na coluna | compara byte a byte: `maria@` e `mária@` são e-mails diferentes, e `ｍaria@` (letra de largura cheia) também, na busca e na unicidade | RS-04, RS-16 |
| `oportunidade.cidade` | `utf8mb4_0900_ai_ci`, o padrão, sem declaração própria | "recife" encontra "Recife" e "sao paulo" encontra "São Paulo". **Fatia 4:** as sugestões de cidade (`OportunidadeRepository.sugerirCidades`) são **agrupadas** por esta coluna (`GROUP BY`), então "Recife" e "RECIFE" saem uma vez só. O agrupamento não iguala o apóstrofo comum (U+0027) ao tipográfico (U+2019): por isso o `OportunidadeService` troca o U+2019 por U+0027 antes de gravar a cidade e antes de comparar o filtro `cidade` e o `termo` (RS-16, CO-3). **Busca ampliada:** o filtro `cidade`, o `termo` e `sugerirCidades` saíram; a troca do apóstrofo fica só na gravação, e a cidade é uma das cinco colunas do texto da busca (linha seguinte). **Cidade pela lista do IBGE:** a troca na gravação também saiu, porque o que se grava é o nome da lista, que usa o apóstrofo comum ("Santa Bárbara d'Oeste"); a coluna aceita nulo, e a linha nula não casa com palavra nenhuma da busca | RF-15 / CA-2, CA-3, CA-8; RS-16 |
| `municipio.nome` e `municipio.uf` (cidade pela lista do IBGE) | `utf8mb4_0900_ai_ci`, o padrão da tabela, declarado na `V5` | a aplicação **não** compara a cidade por esta coluna: lê os municípios da UF (`MunicipioRepository.findByUf`) e compara pela chave, no Java (`TextoNormalizado.chaveDeComparacao`), que iguala também espaço, hífen e apóstrofo. O agrupamento só participa da reconciliação da `V5_2`, que casa nome com nome sem diferenciar acentos nem maiúsculas | RS-57, RS-16 |
| `oportunidade.titulo` (`VARCHAR(120)`) e `oportunidade.descricao` (`VARCHAR(2000)`) (publicação de teste) | `utf8mb4_0900_ai_ci`, o padrão da tabela desde a V1, sem declaração própria | o filtro de texto da busca pública (`OportunidadeRepository.buscarDisponiveisAbertas`, parâmetro `texto`) procura o trecho nas duas colunas com `LIKE`: "INFORMATICA" encontra "informática" e "certidao" encontra "certidão". O `LIKE` usa o agrupamento da coluna; `%`, `_` e o caractere de escape do trecho contam como texto, pela cláusula `ESCAPE`. Nenhuma coluna, índice nem migração novos. **Busca ampliada:** a consulta recebe `termos` no lugar de `texto` e procura cada palavra no **começo de palavra** (o campo começa com ela, ou contém um espaço ou uma quebra de linha seguidos dela) destas duas colunas e também de `oportunidade.cidade`, `categoria.nome` e `organizacao.nome`, as cinco com este mesmo agrupamento: "informatica" encontra "Informática básica", e "rio" não encontra "horário" | RF-15 / CA-14; RS-18 |
| `oportunidade.chave_titulo` e `oportunidade.chave_ativa` (fatia 4) | `utf8mb4_0900_ai_ci`, o padrão, sem declaração própria | a chave já chega sem acentos, em minúsculas e só com letras e números (`TextoNormalizado.chaveDeComparacao`). Fica o padrão para a consulta `findByOrganizacaoIdAndChaveTituloAndRemovidaFalse` e o índice `uk_oportunidade_organizacao_chave_ativa` compararem do mesmo jeito, como em `categoria.chave`: o que a consulta não encontra, o índice não recusa, salvo na corrida | RF-11 / CA-13; RS-16 |
| `categoria.nome` | `utf8mb4_0900_ai_ci`, o padrão | "inclusão digital" e "Inclusao digital" são o mesmo nome para a chave única `uk_categoria_nome`; a letra acentuada composta e a decomposta ("a" seguido de U+0303) também, e a chave da linha seguinte as iguala do mesmo jeito, o que dispensa converter o nome para a forma composta. Espaços a mais e caracteres invisíveis **não** são igualados pelo agrupamento: quem os tira, antes de gravar, é `TextoNormalizado.normalizar` (fatia 3). Desde a chave da linha seguinte, a conferência de nome repetido não é feita por esta coluna | RF-09 / CA-2, CA-14; RS-16 |
| `categoria.chave` (fatia 3, depois do teste do usuário) | `utf8mb4_0900_ai_ci`, o padrão, sem declaração própria | a chave já chega sem acentos, em minúsculas e só com letras (`TextoNormalizado.chaveDeCategoria`), então o agrupamento quase não tem o que igualar. Fica o padrão para a consulta `CategoriaRepository.findByChave` e o índice `uk_categoria_chave` compararem do mesmo jeito: o que a consulta não encontra, o índice não recusa, salvo na corrida entre dois pedidos | RF-09 / CA-19, CA-16; RS-16 |
| `organizacao.cnpj` e `decisao_organizacao.cnpj` (fatia 6) | `utf8mb4_0900_ai_ci`, o padrão, sem declaração própria | o valor já chega normalizado, só com `0-9` e `A-Z` maiúsculas (`Organizacao.normalizarCnpj`), então o agrupamento não tem o que igualar: a igualdade do CNPJ é a mesma em qualquer agrupamento. A consulta por raiz (`findByCnpjStartingWithAndIdNotOrderByIdAsc`) vira `LIKE ?%`, e a raiz, de 8 posições do CNPJ normalizado, nunca leva `%` nem `_`. A comparação da cópia com o CNPJ gravado, para o selo, é feita no Java (`DecisaoOrganizacao.confereCnpj`), não no banco | RF-08 / CA-38, CA-39, RS-52 |
| `organizacao.nome` (cenários da fatia 2) | `utf8mb4_0900_ai_ci`, o padrão, sem declaração própria e **sem unicidade** | **até a fatia 3**, a busca de nome repetido era feita por esta coluna (`OrganizacaoRepository.findByNomeAndIdNotOrderByIdAsc`, que saiu do contrato). **Desde a fatia 4, o agrupamento não participa mais dessa comparação:** "o mesmo nome" é a mesma chave (`TextoNormalizado.chaveDeComparacao`), calculada pelo `OrganizacaoService` **na hora da consulta, dos dois lados**, sobre o nome da organização analisada e sobre o nome gravado de cada uma das outras, lidas por `OrganizacaoRepository.findByIdNotOrderByIdAsc`. Não há coluna de chave em `organizacao`: assim as linhas gravadas antes da fatia 4, com espaço a mais ou caractere invisível, são comparadas pela mesma função, sem preenchimento nem aproximação em SQL. Nome repetido continua não sendo recusado, só avisado ao `ADMIN` | RF-08 / CA-21, RS-48 |

Para o e-mail, `utf8mb4_bin` foi preferido a `utf8mb4_0900_as_ci` ([ADR-024](../decisoes/ADR-024-email-com-agrupamento-binario.md); revisão de segurança da
Fase 4): o `as_ci` diferencia acentos, mas ignora largura e formas de compatibilidade do Unicode,
e um login com `ｍaria@exemplo.com` encontraria a conta `maria@exemplo.com`. Como o limite de
tentativas é contado pelo texto do e-mail (RS-04), cada variante abriria um contador novo contra a
mesma conta. Maiúsculas não são problema: o e-mail é normalizado para minúsculas antes de gravar e
de buscar (`Usuario.normalizarEmail`), e a restrição `chk_usuario_email_minusculo` recusa no banco
qualquer gravação fora disso. Em `categoria`, duas categorias que só diferem no acento, nas
maiúsculas, nos espaços, na pontuação ou nos dígitos são recusadas com 409: quem as iguala é a
chave (`TextoNormalizado.chaveDeCategoria`), conferida pela consulta `findByChave` e garantida pelo índice
`uk_categoria_chave`; a chave `uk_categoria_nome` continua, como segunda barreira (RF-09 / CA-19).

A etapa de banco de dados declara o agrupamento do e-mail na migração V1. O teste de repositório do RS-16
confere os dois comportamentos no MySQL real.

## Regras que o banco precisa respeitar

- **Lista de municípios (cidade pela lista do IBGE; RS-57, ADR-045).** `municipio` só recebe as
  linhas da `V5`: nenhum método de repositório, service ou rotina a grava, altera ou apaga, e uma
  lista nova entra por migração nova, gerada pelo mesmo script. `codigo_ibge` de `organizacao` e
  de `oportunidade` só recebe um código que existe em `municipio` (a chave estrangeira garante) e
  sai sempre do `MunicipioService`, nunca do corpo do pedido (RS-12). Com `codigo_ibge`
  preenchido, `cidade` é o `nome` desse município. `cidade` preenchida com `codigo_ibge` nulo é o
  dado antigo, sinalizado nas respostas da dona e do `ADMIN`; os dois nulos, só na oportunidade
  `ONLINE`. `municipio.uf` é gravada como texto, com a sigla da enumeração `Uf`.
- **Listas de valores** (`perfil`, `status`, `decisao`, `publico_prioritario`, `modalidade`, `uf`,
  desde a fatia 2, `decisao_conferencia.conferencia`, desde a fatia 3, `decisao_categoria.acao`,
  desde a fatia 4, `decisao_oportunidade.acao` e `decisao_oportunidade.autor_perfil`, desde a
  fatia 6, `decisao_usuario.acao`, e, se o RF-31 for construído, `denuncia.motivo` e `denuncia.situacao`) são gravadas como texto,
  com o nome do valor da enumeração.
- **Histórico de decisões.** `decisao_organizacao` e `decisao_conferencia` só recebem `INSERT`:
  nenhum método de repositório, migração ou rotina as altera ou apaga (RS-15). Vale também para a
  cópia de nome, descrição, cidade, UF e link: editar o perfil muda `organizacao` e deixa as cópias
  como estavam, e a exclusão da conta da organização não apaga o histórico, que o `ADMIN` continua
  lendo (RS-32, ADR-036). Desde a fatia 6, vale também para a cópia do CNPJ
  (`decisao_organizacao.cnpj`), lida da linha da organização na mesma transação da decisão, nunca
  do corpo (RS-12, RS-52), com uma exceção, decidida pelo usuário em 2026-12-05: a exclusão da
  conta da organização põe `decisao_organizacao.cnpj` em nulo em todas as decisões dela, na mesma
  transação, pela entidade (sem método de atualização no repositório); a linha `CNPJ_CONFERIDO` de
  `decisao_conferencia` e `decidido_em` ficam (RS-52, UC-08).
- **Histórico de desativação (fatia 6).** `decisao_usuario` também só recebe `INSERT`: uma linha
  por desativação ou reativação que muda `usuario.ativo`, gravada na mesma transação; se uma das
  duas gravações falha, nenhuma fica (RF-25 / CA-8, RS-51). Pedido que não muda a situação, ou
  recusado (400, 403, 404, 409), não grava linha. Nenhum método de repositório, migração ou rotina
  a altera ou apaga, e a exclusão da conta alvo não a toca (RS-32). Nesta fatia ninguém a lê. O
  "só inserção" é garantido pela aplicação, não pelo banco (RR-24). **Publicação de teste
  (RS-55):** a inicialização também insere linhas, com `autor_id` nulo: `REATIVAR` com o motivo
  "ADMIN_EMAIL atual", para a conta do `ADMIN_EMAIL` que estava desativada, e `DESATIVAR` com o
  motivo "ADMIN_EMAIL alterado", para cada outra conta `ADMIN` ativa, na mesma transação da
  mudança (UC-33). A migração `V4_2__autor_da_decisao_de_usuario_opcional.sql` só muda a coluna
  `autor_id` para aceitar nulo, sem `INSERT`, `UPDATE` nem `DELETE`.
- **Selo do CNPJ (fatia 6).** Não há coluna para o selo: ele é calculado a cada leitura, a partir
  de `organizacao.status`, `organizacao.cnpj`, da última linha de `decisao_organizacao` da
  organização, da cópia `decisao_organizacao.cnpj` dela e da linha `CNPJ_CONFERIDO` em
  `decisao_conferencia` (RS-52).
- **Histórico das categorias (fatia 3).** `decisao_categoria` também só recebe `INSERT`: uma linha
  por criação, renomeação ou remoção aceita, gravada na mesma transação da mudança em `categoria`,
  e nenhum método de repositório, migração ou rotina a altera ou apaga (RS-49). Renomear de novo e
  remover a categoria não tocam nas linhas anteriores. O "só inserção" é garantido pela aplicação,
  não pelo banco (RR-24).
- **Histórico das oportunidades (fatia 4).** `decisao_oportunidade` também só recebe `INSERT`:
  uma linha por remoção aceita, da dona ou do `ADMIN`, gravada na mesma transação em que
  `oportunidade.removida` passa a verdadeiro; se uma das duas gravações falha, nenhuma fica
  (RS-50). Nenhum método de repositório, migração ou rotina a altera ou apaga, e a exclusão da
  conta de quem removeu não a toca (RS-32). Tentativa recusada (400, 403, 404, 409) não grava
  linha. É nela, em `decidido_em`, que fica a data da remoção (CO-4). O "só inserção" é garantido
  pela aplicação, não pelo banco (RR-24).
- **Versão da oportunidade (fatia 4, rodada 1 do `/gate`).** `oportunidade.versao` é o `@Version`
  do JPA, como `organizacao.versao`: toda gravação da linha pela aplicação é
  `UPDATE ... SET versao = versao + 1 WHERE id = ? AND versao = ?`, e a que não encontra a versão
  lida falha, sem gravar nada. É o que impede a edição que leu a oportunidade antes de uma
  remoção de gravar `removida` falso de volta, e o que faz de duas remoções simultâneas uma
  remoção e um 409, com **uma linha só** em `decisao_oportunidade` (RS-50). Não há restrição
  única em `decisao_oportunidade` para isso: quem garante é a versão. A versão não sai em
  resposta nem é lida do pedido (RS-12, RS-22). **Resolvido no contrato da fatia 6:** a
  exclusão da conta da organização não usa atualização em lote (`marcarRemovidasPorOrganizacaoId`
  saiu do contrato); grava cada oportunidade pela entidade, com `saveAndFlush`, que soma 1 à
  `versao`, e acrescenta uma linha `REMOVIDA` em `decisao_oportunidade` para cada uma (UC-08).
- **Chave do título (fatia 4).** `oportunidade.chave_titulo` é sempre o resultado de
  `TextoNormalizado.chaveDeComparacao` sobre o `titulo` da mesma linha, gravada pelo
  `OportunidadeService` junto dele, ao publicar e ao editar; nenhuma rotina grava um sem a outra.
  `chave_ativa` é calculada pelo banco a partir de `removida` e de `chave_titulo`, e nenhuma
  instrução a grava. Nenhuma das duas sai em resposta nem é lida do pedido (RS-12, RS-22).
- **Datas da oportunidade (fatia 4).** `oportunidade.criada_em` é gravada uma vez, na publicação,
  e `oportunidade.editada_em`, em toda edição aceita, mesmo com valores iguais aos gravados; as
  duas vêm do relógio do servidor. Edição recusada e remoção não gravam `editada_em` (RS-48).
- **Versão da organização.** `organizacao.versao` é o `@Version` do JPA: toda gravação da linha
  é `UPDATE ... SET versao = versao + 1 WHERE id = ? AND versao = ?`, e a que não encontra a
  versão lida falha, sem gravar nada (RS-15). A aprovação só vale para a versão que o `ADMIN`
  viu.
- **Edição datada.** `organizacao.editado_em` só é gravada pela edição do perfil
  (`OrganizacaoService.atualizarMinha`); aprovar e rejeitar não a alteram (RS-48).
- **Data da exclusão da conta (fatia 6, rodada 1 do `/gate`).** `organizacao.conta_excluida_em`
  só é gravada por `UsuarioService.excluirConta`, com o relógio do servidor, na mesma gravação que
  põe `usuario_id` e, desde 2026-12-05, `cnpj` em nulo, e na transação da exclusão: desfeita a
  exclusão (409), a coluna continua nula e o CNPJ continua gravado (RS-52). Nenhuma rotina a altera depois, e ela não sai do pedido (RS-12, RS-34; UC-08).
- **Token de redefinição.** O banco guarda só `token_hash`; o token em claro nunca é gravado em
  coluna, log nem migração (RS-37).
- **Comparação do e-mail.** `usuario.email` é comparado de forma exata: `maria@` e `mária@` são
  e-mails diferentes (RS-16). O agrupamento padrão do MySQL 8 ignora acentos, então a coluna usa
  `utf8mb4_bin` (seção [Agrupamentos](#agrupamentos-collation)). Maiúsculas não importam,
  porque o e-mail é gravado e buscado já em minúsculas.
- **Comparação da cidade.** A cidade é procurada pelo texto da busca, pelo começo de palavra, sem
  diferenciar maiúsculas, minúsculas nem acentos (RF-15; até a busca ampliada, havia um filtro
  próprio, que comparava o nome inteiro). É o comportamento do agrupamento padrão,
  `utf8mb4_0900_ai_ci`, mantido em `oportunidade.cidade`.
- **Categorias iniciais.** Uma migração insere as seis categorias de RF-10 / CA-1, e nenhuma
  outra: "Documentação e cidadania", "Orientação jurídica", "Qualificação profissional",
  "Inclusão digital", "Empreendedorismo" e "Emprego e renda". Nenhuma trata de saúde, esporte ou
  religião. A `V2_2` grava a chave de cada uma, com o valor literal que o
  `TextoNormalizado.chaveDeCategoria` daria ao nome (RF-09 / CA-19).
- **Chave da categoria (fatia 3).** `categoria.chave` é sempre o resultado de
  `TextoNormalizado.chaveDeCategoria` sobre o `nome` da mesma linha, gravada pelo service junto dele, ao
  criar e ao renomear; nenhuma rotina grava uma sem a outra, e o banco não a calcula (não é coluna
  gerada: o MySQL não tem a decomposição NFD do Java).
- **Sem senha nem hash em migração.** A conta `ADMIN` e os dados de demonstração são criados pela
  aplicação, com a senha do ambiente (RS-29, UC-33 e UC-34).

## O que é apagado e o que é só marcado

Decisão do [ADR-014](../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md).

| Operação | Efeito no banco |
|---|---|
| Cancelar inscrição (RF-22) | apaga a linha de `inscricao` |
| Remover oportunidade (RF-14, RF-18) | `oportunidade.removida` passa a verdadeiro; as inscrições ficam. Desde a fatia 4, na mesma transação, **acrescenta** a linha `REMOVIDA` em `decisao_oportunidade`, com o id e o perfil de quem removeu, a data e a hora, a cópia do título e, quando é o `ADMIN`, o motivo; `chave_ativa` passa a nula, e o título fica livre para outra oportunidade da organização (RF-14 / CA-6, RF-18 / CA-5, RS-50) |
| Publicar ou editar oportunidade (RF-11, RF-13; fatia 4) | grava a linha de `oportunidade`, com o `titulo` e a `chave_titulo`; a publicação grava `criada_em`, e a edição aceita, `editada_em`. Nenhuma linha em `decisao_oportunidade` |
| Remover categoria (RF-09) | apaga a linha de `categoria`; recusada se houver qualquer oportunidade ligada, mesmo removida. Desde a fatia 3, na mesma transação, **acrescenta** a linha `REMOVIDA` em `decisao_categoria`, e os registros anteriores da categoria **ficam**, iguais, com o número do id e a cópia dos nomes (RF-09 / CA-10, RS-49) |
| Criar ou renomear categoria (RF-09; fatia 3) | grava a linha de `categoria`, com o `nome` e a `chave`, e, na mesma transação, acrescenta a linha `CRIADA` ou `RENOMEADA` em `decisao_categoria`; renomear para o nome normalizado idêntico não grava nada (RF-09 / CA-18, RS-49) |
| Excluir conta de `CIDADAO` (RF-27) | apaga as linhas de `inscricao` da pessoa, a linha de `redefinicao_senha` (se houver) e a linha de `usuario`; se o RF-31 existir, as linhas de `denuncia` da pessoa, pendentes ou decididas, **ficam**, com `usuario_id` e `comentario` nulos (P-16, RF-31 / CA-13, RS-32) |
| Excluir conta de `ORGANIZACAO` (RF-27) | marca `removida` em todas as oportunidades não removidas da organização, uma a uma, somando 1 à `versao` de cada, e, desde a fatia 6, **acrescenta** uma linha `REMOVIDA` em `decisao_oportunidade` para cada, com o id do responsável, o perfil `ORGANIZACAO`, a data e a hora e a cópia do título, sem motivo (RS-50; RF-27 / CA-11); se uma delas mudou no meio, nada é gravado; se o RF-31 existir, **nenhuma linha de `denuncia` muda**: as `PENDENTE` continuam pendentes, sem `decisor_id` nem `decidido_em`, para o `ADMIN` decidir (RS-45); `organizacao.usuario_id` passa a nulo; desde 2026-12-05, `organizacao.cnpj` e `decisao_organizacao.cnpj` de todas as decisões da organização passam a nulos, e a linha `CNPJ_CONFERIDO` e `decidido_em` ficam (RS-52); apaga a linha de `redefinicao_senha` (se houver) e a linha de `usuario`. A organização e o histórico `decisao_organizacao` ficam, com a `observacao`, as linhas de `decisao_conferencia` de cada aprovação e a cópia dos dados analisados (RS-15, RS-30); o `ADMIN` continua lendo esse histórico pelo identificador da organização, sem nome nem e-mail do responsável (RF-08 / CA-33, RF-27 / CA-6, RS-32, [ADR-036](../decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md)) |
| Desativar usuário (RF-25) | `usuario.ativo` passa a falso; nada é apagado. Um pedido de redefinição pendente fica, mas não vale: a conta é conferida de novo na hora do uso (RS-39). Desde a fatia 6, na mesma transação, **acrescenta** a linha `DESATIVAR` em `decisao_usuario`, com o alvo, o `ADMIN`, a data e a hora e o motivo (RS-51) |
| Reativar usuário (RF-25; fatia 6) | `usuario.ativo` passa a verdadeiro e, na mesma transação, **acrescenta** a linha `REATIVAR` em `decisao_usuario`, sem motivo. Desativar quem já está inativo, ou reativar quem já está ativo, não grava nada (RS-51) |
| Aprovar ou rejeitar organização (RF-08; fatia 6) | além do que já gravava, a linha de `decisao_organizacao` leva a cópia de `organizacao.cnpj` (nula sem CNPJ); a aprovação com a conferência do CNPJ grava a linha `CNPJ_CONFERIDO` em `decisao_conferencia`, junto das outras. Nada é gravado sobre o selo (RS-52) |
| Informar ou trocar o CNPJ (RF-03, RF-07; fatia 6) | grava `organizacao.cnpj` normalizado, ou nulo, e soma 1 à `versao`; o histórico não muda, e o selo some na leitura seguinte porque a cópia da última decisão deixa de ser igual (RS-52) |
| Pedir redefinição de senha (RF-29) | grava ou substitui a linha de `redefinicao_senha` da conta; a senha não muda |
| Redefinir a senha (RF-29) | apaga a linha de `redefinicao_senha` (é o consumo do token) e, na mesma transação, grava `usuario.senha` e `usuario.senha_alterada_em` |
| Trocar a senha em "Meus dados" (RF-05) | grava `usuario.senha` e `usuario.senha_alterada_em` |
| Arquivar denúncia (RF-31 / CA-9, desejável) | grava `situacao` `ARQUIVADA`, `decisor_id` e `decidido_em` na linha de `denuncia`, por uma atualização condicional que só muda a linha ainda `PENDENTE` (RS-44); nada é apagado e a oportunidade não muda |
| Retirar do ar pela denúncia (RF-31 / CA-10, desejável) | primeiro a denúncia escolhida passa a `RETIRADA`, pela mesma atualização condicional (RS-44); depois, o mesmo da remoção pelo `ADMIN` (RF-18): `oportunidade.removida` passa a verdadeiro, e as demais denúncias `PENDENTE` da oportunidade passam a `RETIRADA`, com o mesmo `decisor_id` e o mesmo `decidido_em` da escolhida, na mesma transação |
| Remover oportunidade com denúncia pendente (RF-14, RF-18; com o RF-31) | se quem remove é o `ADMIN`, as denúncias `PENDENTE` da oportunidade passam a `RETIRADA`, com o `ADMIN` em `decisor_id` e o instante em `decidido_em`; se é a organização dona, **nenhuma denúncia muda** (RS-45). A linha de `oportunidade` não guarda data de remoção, só `removida`: desde a fatia 4, a data fica em `decisao_oportunidade.decidido_em` (CO-4). Nenhuma denúncia é apagada |
| Retirar do ar pela denúncia oportunidade que a organização já removeu (RF-31 / CA-14, desejável) | nada muda: a atualização condicional da denúncia é desfeita junto com a transação, que termina em 409; a denúncia continua `PENDENTE`. Arquivá-la grava `ARQUIVADA`, `decisor_id` e `decidido_em`, e a oportunidade continua removida |

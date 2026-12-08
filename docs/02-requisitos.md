# 02 — Requisitos

Este documento lista o que o Tsugira precisa fazer (requisitos funcionais, `RF-xx`) e as qualidades
que precisa ter (requisitos não funcionais, `RNF-xx`). Cada requisito funcional traz uma história
de usuário e critérios de aceitação que um teste automatizado consegue verificar. Ele parte da
proposta descrita em [`01-visao.md`](01-visao.md) e serve de entrada para a segurança (Fase 2),
os diagramas UML (Fase 3) e a arquitetura (Fase 4).

## Como ler

- **Identificadores estáveis.** Um `RF-xx` ou `RNF-xx` publicado não é renumerado. Requisito
  retirado continua na lista, marcado como "removido".
- **Prioridade.** *Essencial*: exigido pelo edital ou necessário para os três CRUDs funcionarem
  de ponta a ponta. *Importante*: faz parte da entrega, mas os CRUDs funcionam sem ele.
  *Desejável*: entra se o prazo permitir. A Fase 5 constrói nessa ordem (ver
  [Prioridades](#prioridades)).
- **Critérios de aceitação (CA).** Seguem a forma "dado / quando / então", com valores concretos.
  São citados como `RF-19 / CA-2` (ou `RNF-09 / CA-1`). Texto entre aspas é a mensagem exata esperada na tela.
- **Data atual.** Nos critérios que dependem de data, a data atual é **2026-12-01**; os testes
  fixam o relógio nesse dia.
- **Códigos HTTP.** 201 criação, 200 leitura ou atualização, 202 pedido aceito (RF-29 / CA-2), 204
  remoção, 400 validação, 401 sem autenticação, 403 sem permissão ou não é dono do registro, 404
  não existe, 409 conflito, 429 excesso de tentativas (RF-04 / CA-6, RF-27 / CA-10 e RF-29 / CA-7).
- **Fatia ou PR.** Critério acrescentado ou alterado depois da Fase 4 traz entre parênteses onde é
  construído: "PR de senhas", "PR 4" (base de usabilidade, antes da fatia 2) ou "fatia N" (backlog
  em [`05-arquitetura.md`](05-arquitetura.md)). Sem a marca, vale a fatia do requisito no backlog.
- **O que não está aqui.** Requisitos de segurança numerados (`RS-xx`) e modelo de ameaças são da
  Fase 2; casos de uso e diagramas, da Fase 3; endpoints e tabelas, da Fase 4.

## Perfis

| Perfil | Quem é | Como obtém acesso |
|---|---|---|
| Visitante | Qualquer pessoa sem login | Não precisa de conta |
| `CIDADAO` | Pessoa com 18 anos ou mais que busca oportunidades | Cadastro público (RF-01) |
| `ORGANIZACAO` | Pessoa responsável por uma organização que oferece serviços gratuitos | Cadastro público (RF-03); publica só depois de aprovada |
| `ADMIN` | Equipe da plataforma | Conta criada na implantação (RNF-08); não existe cadastro público de `ADMIN` |

Cada usuário `ORGANIZACAO` representa exatamente uma `Organizacao`.

## Vocabulário do domínio

Os nomes abaixo são os mesmos que o código e o banco vão usar
([ADR-001](decisoes/ADR-001-idioma-do-codigo.md)). A Fase 3 detalha as classes; aqui ficam só os
dados que o produto precisa e os limites usados nos critérios de aceitação.

| Entidade | Dados | Relações |
|---|---|---|
| `Usuario` | `nome` (2 a 120 caracteres), `email` (único, até 254 caracteres; ver regra "E-mail"), `senha` (ver regra "Senha"), `dataNascimento`, `perfil`, situação (ativo ou inativo) e o registro de cada desativação e reativação pelo `ADMIN` (RF-25 / CA-8; fatia 6) | um `Usuario` de perfil `ORGANIZACAO` tem uma `Organizacao` |
| `Organizacao` | `nome` (2 a 120, depois de normalizado; ver regra "Texto normalizado"), `descricao` (20 a 1000), `cidade` (nome oficial do município; ver regra "Cidade"), `codigoIbge` (código do município, vazio só em dado antigo fora da lista; ver regra "Cidade"; etapa cidade-ibge), `uf`, `link` (opcional; ver regra "Link"), `cnpj` (opcional; ver regra "CNPJ"; fatia 6), `status`, motivo da rejeição, data e hora da última edição pelo responsável ("editada em") e versão dos dados (RF-08 / CA-23 e CA-24; fatia 2) | pertence a um `Usuario`; tem várias `Oportunidade` |
| `Categoria` | `nome` (3 a 60, único sem diferenciar maiúsculas de minúsculas) | tem várias `Oportunidade` |
| `Oportunidade` | `titulo` (5 a 120, depois de normalizado), `descricao` (20 a 2000), `publicoPrioritario`, `modalidade`, `cidade` (nome oficial do município; opcional na modalidade `ONLINE`; ver regra "Cidade"), `codigoIbge` (código do município, vazio sem cidade ou em dado antigo fora da lista; etapa cidade-ibge), `uf` (obrigatória em todas as modalidades), `prazo` (data limite para se inscrever; ver regra "Prazo e início"), `vagas` (inteiro de 1 a 9999), `link` (opcional; ver regra "Link"), `local` (endereço onde acontece, 5 a 200, depois de normalizado; ver regra "Local"), `inicio` (data e horário de início; ver regra "Prazo e início"), data e hora da criação e da última edição pela organização (`criadaEm` e `editadaEm`, gravadas pelo servidor; RF-13 / CA-7; fatia 4) e, quando removida, o registro da remoção (RF-14 / CA-6 e RF-18 / CA-5; fatia 4) | pertence a uma `Organizacao` e a uma `Categoria`; tem várias `Inscricao` |
| `Municipio` (etapa cidade-ibge) | `codigoIbge` (7 dígitos, chave; os dois primeiros são o código da UF), `uf`, `nome` (nome oficial, como na lista do IBGE). Lista fixa versionada no repositório e carregada pela migração (ADR-045, [RS-57](03-seguranca.md#rs-57)); não tem tela nem operação de manutenção | referenciado por `Organizacao` e por `Oportunidade` |
| `Inscricao` | `mensagem` (opcional, até 500 caracteres), `status`, data da inscrição | liga um `Usuario` de perfil `CIDADAO` a uma `Oportunidade`; no máximo uma por pessoa em cada oportunidade |

| Lista de valores | Valores |
|---|---|
| Perfil | `CIDADAO`, `ORGANIZACAO`, `ADMIN` |
| Status da `Organizacao` | `PENDENTE` (inicial), `APROVADA`, `REJEITADA` |
| Status da `Inscricao` | `PENDENTE` (inicial), `ACEITA`, `RECUSADA` |
| Modalidade | `PRESENCIAL`, `ONLINE`, `HIBRIDA` |
| Público prioritário | `GERAL`, `MULHERES`, `PESSOAS_50_MAIS`, `MIGRANTES`, `DESEMPREGADOS`, `BAIXA_RENDA`, `MORADORES_DE_PERIFERIA` (lista fixa; ver P-1) |
| UF | as 27 siglas das unidades da federação |
| Motivo da `Denuncia` (RF-31, desejável) | `PEDE_PAGAMENTO`, `PARECE_GOLPE`, `INFORMACAO_FALSA`, `OUTRO` |
| Situação da `Denuncia` (RF-31, desejável) | `PENDENTE` (inicial), `ARQUIVADA`, `RETIRADA` |
| Conferência da aprovação (RF-08; fatia 2) | `SITE_OU_REDE_SOCIAL`, `CONTATO`, `DESCRICAO_COMPATIVEL`, `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO` (o quarto valor, decisão do usuário em 2026-12-03), `CNPJ_CONFERIDO` (só para organização com CNPJ; fatia 6, [ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), RF-08 / CA-37) |

Regras que valem em vários requisitos:

- **Link.** Quando informado, é um endereço completo que começa com `https://`, tem nome de
  servidor e até 255 caracteres. A regra é a mesma para a organização (RF-03, RF-07) e para a
  oportunidade (RF-11, RF-13). Na tela, um endereço digitado sem protocolo (sem `:`; ver
  [ADR-034](decisoes/ADR-034-link-completado-na-tela.md)), sem espaços e com ponto no nome (`www.exemplo.org` ou `exemplo.org`) é completado com `https://` ao sair do campo
  e, se a pessoa enviar sem sair dele, antes do envio; o campo passa a mostrar o valor completado
  (`https://exemplo.org`). A tela recusa, sem chamar a API, com a mensagem junto ao campo: o
  endereço que começa com `http://`, com "Endereços com http:// não são aceitos. Use um que comece
  com https://."; e qualquer outro endereço que, depois de completado, não cumpre a regra (como
  `javascript:alert(1)`, `exemplo`, um endereço com espaços, com mais de 255 caracteres ou com `@`
  antes da primeira `/` do nome de servidor, como `https://www.gov.br@site-falso.example` ou o
  e-mail `maria@exemplo.org`, que não é completado), com
  "Digite um endereço válido, como https://exemplo.org.". A API não completa nada (defesa no
  servidor, [RS-21](03-seguranca.md#rs-21)): aceita só o endereço completo da regra e responde 400
  com a mesma mensagem que a tela daria para aquele valor, a de `http://` para o que começa com
  `http://` e a de endereço inválido para todo o resto, inclusive o endereço sem esquema
  (`exemplo.org`). (Fatia 2; decisão do usuário em 2026-12-03. Antes, toda recusa respondia "O
  link deve começar com https://.")
- **Senha.** Aceita só caracteres ASCII imprimíveis sem espaço, os de `!` a `~` (códigos 33 a
  126): letras sem acento, números e os símbolos da lista da OWASP, inclusive `_` e `-`. Espaço,
  letra com acento ou cedilha (como `á`, `Ã`, `ê`, `ü`, `ç`) e qualquer outro caractere (como `€`)
  não são aceitos. Em todo ponto que define senha (cadastro de cidadão e de organização, troca de
  senha e nova senha do "Esqueci minha senha"), ela tem de 8 a 72 caracteres, com pelo menos uma
  letra maiúscula, uma letra minúscula, um número e um símbolo; maiúscula e minúscula contam só
  letras ASCII (`A` a `Z` e `a` a `z`), e símbolo é todo caractere aceito que não é letra nem
  número. Como só há caracteres ASCII, 72 caracteres são 72 bytes. No login e
  nos campos que só conferem a senha existente ("Senha atual" da troca e a senha da exclusão de
  conta), só os caracteres são conferidos; tamanho e composição não, para que senhas criadas antes
  desta regra, sem maiúscula ou sem símbolo, continuem entrando (RF-04 / CA-10). A regra é validada na tela e na API, no
  cadastro, no login e na troca ([RS-02](03-seguranca.md#rs-02),
  [ADR-013](decisoes/ADR-013-politica-de-senha.md); mensagens em RF-01 / CA-7, CA-9, CA-15 a CA-17
  e RF-04 / CA-9). (Regra alterada no PR de senhas: antes, 8 caracteres a 72 bytes em UTF-8, com
  letra e número, sem exigir símbolo; maiúscula e minúscula obrigatórias decididas pelo usuário
  em 2026-12-02; ver P-21 e P-22.)
- **E-mail.** No cadastro, tem até 254 caracteres e só caracteres ASCII; é gravado e comparado
  sem espaços nas pontas e em minúsculas. O login não valida o formato do e-mail
  ([RS-16](03-seguranca.md#rs-16)).
- **CNPJ (fatia 6; [ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md),
  [RS-52](03-seguranca.md#rs-52)).** Opcional, porque coletivos e grupos informais não têm CNPJ.
  O valor bruto tem no máximo 30 caracteres, conferido antes de tudo (SG-10 do RS-52).
  Antes de validar, gravar e comparar, o valor é normalizado: perde espaços, pontos, barra e
  traço e as letras viram maiúsculas, ficando com 14 posições. Vale o formato alfanumérico da
  Receita Federal: as 12 primeiras posições são letras de `A` a `Z` ou números e as 2 últimas são
  os dígitos verificadores, calculados pelo módulo 11 com cada caractere valendo o seu código
  ASCII menos 48 ([perguntas e respostas da Receita sobre o CNPJ alfanumérico](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf)).
  Exemplos válidos: `11.222.333/0001-81` (numérico) e `12.ABC.345/01DE-35` (o exemplo da
  Receita). Recusados: dígito verificador errado (`11.222.333/0001-82`), outro tamanho, outro
  caractere e as 14 posições iguais (`00.000.000/0000-00`, `11.111.111/1111-11`). Campo vazio ou
  só com espaços significa "sem CNPJ". Na tela, o CNPJ gravado aparece formatado
  (`12.ABC.345/01DE-35`). O número aparece só para o `ADMIN` e para a própria organização; o
  público vê só o selo de RF-16 / CA-14. CNPJ repetido em outra organização é aceito no cadastro
  e na edição, sem revelar que já existe; só o `ADMIN` é avisado (RF-08 / CA-38).
- **Cidade (revista na etapa cidade-ibge, 2026-12-06; decisões do usuário em
  [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md)).** A cidade da organização (RF-03, RF-07)
  e a da oportunidade (RF-11, RF-13) é um município da lista oficial do IBGE, da UF escolhida.
  A lista fica versionada no repositório, com origem, data e SHA-256 no ADR-045 e a conferência de
  [RS-57](03-seguranca.md#rs-57); a aplicação nunca chama o IBGE e não há operação de API que
  liste cidades: a tela usa um arquivo estático por UF (item 9 de `cenarios/cidade-ibge.md`).
  - *Pedido.* Continua só com `cidade` e `uf`. O valor bruto da cidade tem teto de 200
    caracteres, conferido antes de normalizar (item 20; RS-16), e de 2 a 80 depois de
    normalizada; depois vem a normalização (regra "Texto
    normalizado", que passa a valer também para a cidade da organização). Código IBGE, nome
    oficial ou marca de cidade fora da lista vindos no corpo são ignorados
    ([RS-12](03-seguranca.md#rs-12); item 4).
  - *Conferência.* O servidor procura, só dentro da UF informada, o município com a mesma chave
    de comparação da cidade: o texto sem acentos, em minúsculas e sem espaço, hífen e apóstrofo
    (reto, `'`, ou curvo, `’`, que o teclado do celular costuma inserir); a chave é a mesma
    `TextoNormalizado.chaveDeComparacao` do resto da aplicação, e a regra do campo (só letras,
    espaço, hífen e apóstrofo) recusa antes qualquer outro caractere. Achou: grava o código IBGE e o nome oficial da lista ("recife" com UF `PE` grava
    "Recife"; "embu guacu" com UF `SP` grava "Embu-Guaçu"; "Bonito" grava o Bonito de `PE` ou o de
    `MS`, conforme a UF). Não achou: 400 no campo `cidade` com "Escolha uma cidade da lista.", a
    mesma mensagem para nome inexistente ("Cidade Inventada"), com número ou símbolo ("Recife 2"),
    de bairro ou distrito ("Ceilândia", "Capão Redondo"; no Distrito Federal, a cidade é
    Brasília) e para cidade de outra UF ("Olinda" com UF `SP`), sem revelar qual foi o caso
    (itens 2, 4 e 6). Cidade vazia depois da normalização, onde é obrigatória: 400 com "Informe a
    cidade.".
  - *Obrigatoriedade.* Obrigatória na organização e nas modalidades `PRESENCIAL` e `HIBRIDA`; na
    modalidade `ONLINE` é opcional, e a UF continua obrigatória (decisão D). Toda oportunidade
    `ONLINE`, com ou sem cidade, aparece no cartão e no detalhe sem as linhas "Local" e "Cidade",
    com "Online" uma vez só, na linha "Modalidade" (RF-15 / CA-6, RF-16 / CA-17).
  - *Dado antigo.* A migração preenche código e nome oficial só quando nome e UF gravados casam
    com um único município, e não toca "editada em", `editadaEm`, versão dos dados nem o
    histórico de decisões (item 3). O que não casar fica com o texto gravado, sem código, e é
    **sinalizado**: a marca `cidadeForaDaLista` é calculada pelo servidor (cidade preenchida e
    código vazio), nunca lida do pedido, e só a dona do registro e o `ADMIN` a recebem (item 11).
    Nada é corrigido sozinho. Na edição, cidade e UF sem mudança (cidade comparada pela chave, no
    servidor e na tela) são aceitas sem conferência; mudar uma das duas passa pela conferência
    acima.
  - (Antes desta etapa: texto livre de 2 a 80 caracteres; na oportunidade, só letras, espaço,
    hífen e apóstrofo, com a mensagem de caracteres de RF-11 / CA-11.)
- **Texto normalizado (fatia 4).** O título, o local e a cidade da oportunidade e o nome da
  organização passam pela normalização do nome da categoria (RF-09 / CA-14) antes de validar,
  comparar e gravar: perdem os caracteres invisíveis, os espaços Unicode viram espaço comum, as
  pontas são aparadas e espaços seguidos viram um só. O tamanho é conferido depois da
  normalização, o valor precisa ter pelo menos uma letra, e o valor bruto tem um teto conferido
  antes de normalizar, como o nome da categoria (RF-09 / CA-15; o número de cada campo fica no
  [RS-16](03-seguranca.md#rs-16)). Na descrição da oportunidade, só os caracteres invisíveis
  saem; quebras de linha e espaços ficam como foram digitados. (Item 6 de
  [`cenarios/fatia-4.md`](cenarios/fatia-4.md); decisão do usuário em 2026-12-03.)
- **Chave de comparação (fatia 4).** Onde um nome é comparado com outro (título repetido na
  mesma organização, RF-11 / CA-13; nome de organização igual, RF-08 / CA-21; trava do nome
  depois da aprovação, RF-07 / CA-6; linha da categoria no dicionário da busca, RF-15 / CA-16;
  até a busca ampliada, também as sugestões de cidade, RF-15 / CA-8), a comparação usa uma
  chave tirada do texto já normalizado: sem acentos, em minúsculas e só com letras e números, sem
  espaços, pontuação nem símbolos. "Coletivo Travessia", "COLETIVO TRAVÉSSIA" e
  "Coletivo-Travessia" têm a mesma chave; "Turma 1" e "Turma 2" não. Só a chave da categoria
  ignora também os números (RF-09 / CA-19).
- **Prazo e início (fatia 4).** O prazo vai de hoje até um ano depois de hoje; o início, do
  momento atual até o fim do dia um ano depois de hoje (com a data atual 2026-12-01, até
  2027-12-01). O teto vale na publicação e na edição e é conferido pelo servidor com o relógio
  dele (RF-11 / CA-12; item 20 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md), decisão do
  usuário em 2026-12-03). A recusa de início no passado vale só na publicação (P-15); na edição,
  o piso é a data de publicação da oportunidade (RF-13 / CA-14, Fase 7). Na tela, os
  dois campos seguem o padrão da data de nascimento (RNF-10 / CA-11).
- **Local.** É o endereço onde a oportunidade acontece, informado pela organização; nunca é
  endereço de uma pessoa (RNF-04). É obrigatório nas modalidades `PRESENCIAL` e `HIBRIDA`. Na
  modalidade `ONLINE` não é pedido, e a tela mostra "Online" no lugar do endereço (RF-11 / CA-7;
  ver P-14).
- **Oportunidade disponível.** É a que aparece para o público: pertence a uma `Organizacao` com
  status `APROVADA` e não foi removida. Uma oportunidade disponível está **aberta** enquanto o
  `prazo` for igual ou posterior à data atual; depois disso está **encerrada**.
- **Público prioritário é da oportunidade**, nunca da pessoa. O sistema não pergunta a ninguém
  se pertence a algum desses grupos.

## Os CRUDs exigidos pelo edital

O edital pede pelo menos três CRUDs completos, operáveis pela interface. São estes:

| # | Entidade | Criar | Listar | Atualizar | Remover | Quem opera pela interface |
|---|---|---|---|---|---|---|
| 1 | `Categoria` | RF-09 | RF-09 | RF-09 | RF-09 | `ADMIN` |
| 2 | `Oportunidade` | RF-11 | RF-12 (as próprias), RF-15 e RF-16 (público) | RF-13 | RF-14 | `ORGANIZACAO` aprovada, dona do registro |
| 3 | `Inscricao` | RF-19 | RF-20 (as próprias), RF-23 (da oportunidade) | RF-21 (mensagem), RF-24 (status) | RF-22 | `CIDADAO` cria, lista, edita a mensagem e cancela; `ORGANIZACAO` aprovada, dona da oportunidade, lista e altera o status |

`Usuario` e `Organizacao` têm criação, consulta e atualização (RF-01, RF-03, RF-05, RF-07, RF-08,
RF-25) e são removidos quando a pessoa exclui a própria conta (RF-27). Como essa remoção é um
requisito *importante*, e não *essencial*, eles **não** são contados entre os três CRUDs que
atendem ao edital.

## Requisitos funcionais

| ID | Requisito | Ator | Prioridade |
|---|---|---|---|
| [RF-01](#rf-01) | Cadastro de cidadão | Visitante | Essencial |
| [RF-02](#rf-02) | Idade mínima de 18 anos validada no backend | Visitante | Essencial |
| [RF-03](#rf-03) | Cadastro de organização | Visitante | Essencial |
| [RF-04](#rf-04) | Entrar e sair | `CIDADAO`, `ORGANIZACAO`, `ADMIN` | Essencial |
| [RF-05](#rf-05) | Consultar e editar os próprios dados | `CIDADAO`, `ORGANIZACAO`, `ADMIN` | Importante |
| [RF-06](#rf-06) | Acesso por perfil e por dono do registro | todos | Essencial |
| [RF-07](#rf-07) | Consultar e editar o perfil da própria organização | `ORGANIZACAO` | Importante |
| [RF-08](#rf-08) | Aprovar ou rejeitar organizações | `ADMIN` | Essencial |
| [RF-09](#rf-09) | Gerenciar categorias (CRUD 1) | `ADMIN` | Essencial |
| [RF-10](#rf-10) | Restrições de tema e de idade do edital | `ADMIN`, `ORGANIZACAO` | Essencial |
| [RF-11](#rf-11) | Criar oportunidade (CRUD 2) | `ORGANIZACAO` | Essencial |
| [RF-12](#rf-12) | Listar as próprias oportunidades (CRUD 2) | `ORGANIZACAO` | Essencial |
| [RF-13](#rf-13) | Editar oportunidade (CRUD 2) | `ORGANIZACAO` | Essencial |
| [RF-14](#rf-14) | Remover oportunidade (CRUD 2) | `ORGANIZACAO` | Essencial |
| [RF-15](#rf-15) | Busca pública com filtros | Visitante e todos os perfis | Essencial |
| [RF-16](#rf-16) | Detalhe da oportunidade | Visitante e todos os perfis | Essencial |
| [RF-17](#rf-17) | Destaque para oportunidades voltadas a mulheres | Visitante e todos os perfis | Importante |
| [RF-18](#rf-18) | Remover oportunidade que foge às regras | `ADMIN` | Importante |
| [RF-19](#rf-19) | Inscrever-se em oportunidade (CRUD 3) | `CIDADAO` | Essencial |
| [RF-20](#rf-20) | Listar as próprias inscrições (CRUD 3) | `CIDADAO` | Essencial |
| [RF-21](#rf-21) | Editar a mensagem da inscrição (CRUD 3) | `CIDADAO` | Essencial |
| [RF-22](#rf-22) | Cancelar inscrição (CRUD 3) | `CIDADAO` | Essencial |
| [RF-23](#rf-23) | Listar as inscrições de uma oportunidade (CRUD 3) | `ORGANIZACAO` | Essencial |
| [RF-24](#rf-24) | Alterar o status de uma inscrição (CRUD 3) | `ORGANIZACAO` | Essencial |
| [RF-25](#rf-25) | Listar, desativar e reativar usuários | `ADMIN` | Importante |
| [RF-26](#rf-26) | Indicadores públicos | Visitante e todos os perfis | Desejável |
| [RF-27](#rf-27) | Excluir a própria conta | `CIDADAO`, `ORGANIZACAO` | Importante |
| [RF-28](#rf-28) | Identidade do Tsugira e página "Sobre o nome" | Visitante e todos os perfis | Importante |
| [RF-29](#rf-29) | Esqueci minha senha | Pessoa com conta, sem login | Importante |
| [RF-30](#rf-30) | Página "Como funciona" | Visitante e todos os perfis | Importante |
| [RF-31](#rf-31) | Denunciar oportunidade | `CIDADAO`, `ADMIN` | Desejável |
| [RF-32](#rf-32) | Página "Ajuda" | Visitante e todos os perfis | Importante |

### Prioridades

A Fase 5 constrói primeiro os requisitos essenciais, depois os importantes e por último os
desejáveis, para que o que o edital exige esteja pronto e testado antes do resto. RF-31 só entra
depois da fatia 6, se houver tempo.

| Prioridade | Requisitos | Quantidade | Critérios de aceitação |
|---|---|---|---|
| Essencial | RF-01 a RF-04, RF-06, RF-08 a RF-16, RF-19 a RF-24 | 20 | 282 |
| Importante | RF-05, RF-07, RF-17, RF-18, RF-25, RF-27 a RF-30, RF-32 | 10 | 95 |
| Desejável | RF-26, RF-31 | 2 | 16 |
| **Total** | | **32** | **393** |

(Na fatia 4, entraram 29 critérios: RF-03 / CA-13, RF-09 / CA-20, RF-11 / CA-10 a CA-17, RF-12 /
CA-5 e CA-6, RF-13 / CA-7 a CA-10, RF-14 / CA-6 e CA-7, RF-15 / CA-12 e CA-13, RF-16 / CA-7 a
CA-10, RF-17 / CA-4 e RF-18 / CA-3 a CA-6. A contagem foi refeita na abertura da fatia 6, em
2026-12-04: inclui os 17 critérios essenciais da fatia 5, que faltavam, e os 26 acrescentados pela
fatia 6, menos RF-29 / CA-8, removido; a lista está em
[Pontos decididos pelo usuário](#pontos-decididos-pelo-usuário). A publicação de teste, em
2026-12-05, acrescentou 10: RF-01 / CA-22, RF-03 / CA-15 e RF-25 / CA-11 a CA-18; o pedido do
usuário do mesmo dia sobre a busca acrescentou 2: RF-15 / CA-14 e CA-15; a busca ampliada, no
mesmo dia, acrescentou 4, RF-15 / CA-16 a CA-18 e RF-16 / CA-16, e removeu RF-15 / CA-8. A
etapa da cidade pelo IBGE, em 2026-12-06, acrescentou 13, que faltavam nesta tabela: 11 essenciais
(RF-03 / CA-16 a CA-18, RF-08 / CA-40, RF-11 / CA-18 e CA-19, RF-12 / CA-7, RF-13 / CA-11 e CA-12,
RF-15 / CA-19 e RF-16 / CA-17) e 2 importantes (RF-07 / CA-8 e CA-9). A etapa acesso-e-ajuda, no
mesmo dia, acrescentou 12: 5 essenciais (RF-01 / CA-23, RF-03 / CA-19, RF-04 / CA-13 e CA-14 e
RF-13 / CA-13) e 7 importantes (RF-29 / CA-15 a CA-17, RF-30 / CA-6 e RF-32 / CA-4 a CA-6). A
Fase 6, em 2026-12-06, acrescentou 2 essenciais, RF-15 / CA-20 e RF-02 / CA-7 (este faltava
nesta tabela até a Fase 7); o resumo de erros, RNF-10 / CA-21, é não funcional e não entra nesta
tabela. A Fase 7, em 2026-12-06, acrescentou 6 essenciais: RF-01 / CA-24, RF-02 / CA-8 a CA-10,
RF-13 / CA-14 e RF-15 / CA-21; RNF-03 / CA-1 e CA-2 e RNF-10 / CA-22 e CA-23 são não funcionais.
A fatia da descrição no cartão, em 2026-12-08, acrescentou 2 essenciais: RF-12 / CA-8 e RF-15 /
CA-22.)

Critério marcado como "substituído" (RF-31 / CA-4 a CA-6) ou "removido" (RF-29 / CA-8; RF-30 /
CA-4 e RF-15 / CA-8, em 2026-12-05) continua
no texto com o seu número, mas não entra na contagem.

### Conta e acesso

#### RF-01

**Cadastro de cidadão.** Ator: visitante. Prioridade: essencial.

> Como pessoa adulta que procura serviços gratuitos, quero criar uma conta informando poucos
> dados, para poder me inscrever em oportunidades.

O cadastro pede apenas `nome`, `email`, `senha` e `dataNascimento`, com as regras "Senha" e
"E-mail" do [vocabulário](#vocabulário-do-domínio), e só é aceito com o aceite explícito do aviso
de privacidade. A conta guarda a data em que foi criada, que é a data do aceite
([RS-31](03-seguranca.md#rs-31)).

- **CA-1:** dado um visitante que informa nome "Maria Souza", e-mail `maria@exemplo.com`, senha
  `Tsugira#2026a` e data de nascimento 1990-05-10 e marca o aceite do aviso de privacidade, quando
  envia o cadastro de cidadão, então a API responde 201, o usuário é criado com perfil `CIDADAO`,
  a resposta não contém a senha nem a data de nascimento (ela só volta em "Meus dados", RF-05 /
  CA-1) e a tela mostra "Conta criada. Entre para continuar."
- **CA-2:** dado que já existe um usuário com o e-mail `maria@exemplo.com`, quando outro cadastro
  usa esse e-mail, então a API responde 409 e a tela mostra "Este e-mail já está cadastrado."
- **CA-3:** dado um cadastro com nome vazio, e-mail `maria@` e senha `1234567` (7 caracteres),
  quando é enviado, então a API responde 400 indicando os três campos, a tela mostra a mensagem
  ao lado de cada campo e nenhum usuário é criado.
- **CA-4:** dado um cadastro público cujo corpo traz o campo `perfil` (no teste, com o valor
  `ADMIN`), quando é enviado, então a API responde 400 e nenhum usuário é criado. Recusar o campo
  é o comportamento deste caso, não uma regra global: em outros pontos, um campo que o cliente não
  define é ignorado, como o dono da oportunidade em RF-11 / CA-6 ([RS-12](03-seguranca.md#rs-12)).
- **CA-5:** dado um cadastro com dados válidos sem o aceite do aviso de privacidade, quando é
  enviado, então a API responde 400 com "Para criar a conta, marque que você leu o aviso de
  privacidade." e nenhum usuário é criado.
- **CA-6:** dado o formulário de cadastro na tela, quando é exibido, então mostra o aviso de
  privacidade e, junto dele, a caixa "Li o aviso de privacidade e concordo com o uso dos meus
  dados." desmarcada; e, enquanto ela está desmarcada, enviar o formulário não chama a API. O
  aviso lista só os dados que a conta guarda da pessoa: nome, e-mail e data de nascimento (só
  para confirmar que ela tem 18 anos ou mais); não menciona a senha nem a consulta de senha
  vazada de CA-19 (no teste, o texto do aviso não contém "sua senha", "protegida" nem "vazamento"; a
  frase da fatia 6 sobre o link de criar uma nova senha fala do e-mail, não guarda dado; decisão
  do usuário em 2026-12-02). Vale igual para o responsável no cadastro de organização (RF-03). O
  aviso contém a frase "Usamos seu e-mail para você entrar e, se você pedir, para enviar o link de
  criar uma nova senha." ([RS-31](03-seguranca.md#rs-31), PL-7; frase acrescentada na fatia 6,
  junto com o RF-29, porque promete o link de redefinição; até lá, o aviso fica como está). O
  texto do aviso tem 16 px, não menor que o corpo do texto (decisão do usuário em
  2026-12-02, no PR 4).
- **CA-7:** dadas, uma de cada vez, as senhas `12345678` (sem letra nem símbolo), `abcdefgh` (sem
  maiúscula, número nem símbolo), `abcdefg1` (sem maiúscula nem símbolo), `abcdef1!` (sem
  maiúscula), `ABCDEF1!` (sem minúscula), `Abcdefg!` (sem número), `Abcdefg1` (sem símbolo) e uma
  de 73 caracteres que cumpre as demais regras, quando o cadastro é enviado, então a API responde
  400 indicando o campo `senha`, com "A senha deve ter pelo menos uma letra maiúscula, uma
  minúscula, um número e um símbolo." nos sete primeiros casos e "A senha pode ter até 72
  caracteres." no oitavo, e nenhum usuário é criado; dadas, uma de cada vez e com e-mails
  diferentes, as senhas `Abcdef1!`, `Abcdef1_` e `Abcdef1-`, então a API responde 201. (Mensagem
  da senha longa e símbolo obrigatório no PR de senhas, com a mensagem nova e `abcdefg1` passando
  a ser recusada; maiúscula e minúscula obrigatórias, com os casos `abcdef1!`, `ABCDEF1!`,
  `Abcdefg!` e `Abcdefg1`, decididas pelo usuário em 2026-12-02.)
- **CA-8:** dados, um de cada vez, o e-mail `mária@exemplo.com` (com acento) e um e-mail de 255
  caracteres, quando o cadastro é enviado, então a API responde 400 indicando o campo `email` e
  nenhum usuário é criado.
- **CA-9:** dado o formulário de cadastro na tela, quando é exibido, então o campo "Senha" não tem
  dica em texto (a lista de regras de CA-15 faz esse papel) e a lista não menciona o limite de 72
  caracteres; o campo não tem limite de tamanho (sem `maxlength`): dada uma senha de 73
  caracteres que cumpre as demais regras, digitada ou colada, o campo guarda os 73 caracteres e,
  sem esperar que a pessoa saia do campo ou envie, a tela mostra junto ao campo o aviso "A senha
  pode ter até 72 caracteres.", com o estilo de alerta de CA-16 e anunciado sem interromper a
  digitação (`aria-live="polite"`); com 72 caracteres, o aviso não aparece; apagando um caractere
  (de 73 para 72), o aviso some; enviando com 73, o aviso aparece como erro do campo, a API não é
  chamada e nenhum usuário é criado. Com caractere não aceito e mais de 72 caracteres ao mesmo
  tempo, vale a mensagem de caractere de CA-16; o aviso de tamanho aparece quando o caractere é
  corrigido. Pela API, a senha de 73 caracteres segue CA-7. Vale em toda tela que define senha
  (RF-03 / CA-8, RF-05 / CA-9, RF-29 / CA-11). (Ponto final alterado no PR 4; mensagem e dica com
  símbolos no PR de senhas; dica com maiúscula e minúscula decidida pelo usuário em 2026-12-02.
  PR de senhas, revisto após o teste do usuário em 2026-12-02: a dica em texto sai e a senha longa
  passa de erro só no envio a aviso imediato que bloqueia o envio.)
- **CA-10 (PR 4; revisto em 2026-12-05, pedido 15 de
  [`cenarios/ajustes-de-interface.md`](cenarios/ajustes-de-interface.md)):** dado o formulário de
  cadastro, quando é exibido, então tem, abaixo dele, só o link "Já tem conta? Entrar", que leva à
  tela de login sem enviar nada; o caminho para o cadastro de organização fica na navegação "Tipo
  de conta", no topo do cartão ([RNF-10](#rnf-10) / CA-18). (Antes: abaixo do formulário também
  ficava "Representa uma organização? Cadastrar uma organização", de RF-03 / CA-7.)
- **CA-11 (PR 4):** dado o cadastro de CA-1 aceito pela API, quando a tela muda, então abre a tela
  de login com a mensagem "Conta criada. Entre para continuar.", o campo "E-mail" preenchido com
  `maria@exemplo.com`, o campo "Senha" vazio e com o foco; nenhuma sessão é aberta (não há login
  automático): abrir uma tela protegida em seguida leva ao login.
- **CA-12 (PR de senhas):** dado o formulário de cadastro, quando é exibido, então tem o campo
  obrigatório "Confirmar senha", com o botão de mostrar e ocultar de RNF-09 / CA-1; com `Tsugira#2026a`
  (13 caracteres) em "Senha", enquanto "Confirmar senha" tem o foco e menos caracteres que "Senha"
  (no teste, `Tsugira#2026`), nenhuma mensagem aparece; quando a pessoa sai de "Confirmar senha" com
  `Tsugira#2026`, ou quando ele chega ao mesmo tamanho da senha com `Tsugira#2026b`, a tela mostra
  (passar por "Confirmar senha" sem digitar nada nele não liga a conferência: ao sair do campo
  vazio, nenhuma mensagem aparece, como em RNF-10 / CA-13; decisão do usuário em 2026-12-02)
  junto a "Confirmar senha", como texto (não só por cor), "As senhas ainda não são iguais."; a
  partir daí a mensagem acompanha cada alteração, em tempo real, e, quando os dois ficam iguais,
  mostra "As senhas são iguais."; a mensagem é anunciada por leitor de tela sem interromper a
  digitação (`aria-live="polite"`); enviando com os dois diferentes, "As senhas ainda não são
  iguais." aparece como erro do campo e a API não é chamada; com "Confirmar senha" vazio, a tela
  mostra "Confirme a senha." e a API não é chamada. A conferência é da tela: a API recebe só a
  senha (ver P-17). "As senhas ainda não são iguais." aparece com ícone e cor de alerta, os mesmos
  dos avisos de CA-16, e "As senhas são iguais.", com ícone e cor de sucesso, os dois com aparência
  diferente da dica de campo (RNF-10 / CA-10); o estado vem também pelo ícone e pelo texto, não só pela
  cor. Colar em "Confirmar senha" é bloqueado, com o aviso "Digite a senha de novo para
  confirmar." (RNF-09 / CA-5). (Momento da conferência e anúncio `polite` definidos em
  2026-12-02; mensagem "As senhas ainda não são iguais." no lugar de "As senhas não são iguais."
  no PR de senhas. PR de senhas, revisto após o teste do usuário em 2026-12-02: ícone e cor de
  alerta e de sucesso; colar bloqueado.)
- **CA-13 (PR 4):** dado o formulário de cadastro, quando é exibido, então a data de nascimento é
  pedida em três campos, "Dia", "Mês" e "Ano", com teclado numérico (`inputmode="numeric"`) e sem
  calendário nativo; com dia 10, mês 5 e ano 1990, a API recebe a data 1990-05-10; com dia 31, mês
  2 e ano 1990, a tela mostra "Informe uma data válida." junto à data e a API não é chamada; com o
  ano "90", a tela mostra "Informe o ano com 4 números, como 1990." junto à data e a API não é
  chamada. Ao completar 2 algarismos em "Dia", o foco vai para "Mês"; ao completar 2 em "Mês", vai
  para "Ano"; no avanço automático, o conteúdo do campo que recebe o foco fica selecionado e o que
  se digita o substitui (com "02" em "Mês", completar "Dia" com "10" leva o foco a "Mês" com "02"
  selecionado, e digitar "05" deixa "05"); `Backspace` num campo vazio leva o foco ao campo
  anterior (de "Ano" para "Mês", de "Mês" para "Dia"). Colar uma data inteira em qualquer dos três
  campos preenche os três, com o texto colado inteiro (sem nada antes nem depois, além de espaços
  nas pontas), nestes formatos: dia, mês e ano, nessa ordem, com dia e mês de 1 ou 2 algarismos e
  o ano de 4, separados por `/`, `-`, `.` ou espaço; os 8 algarismos juntos (`ddmmaaaa`); e
  `aaaa-mm-dd`, com o ano primeiro, mês e dia de 2 algarismos e hífen. `7/12/2000`, `07/12/2000`,
  `07-12-2000`, `07.12.2000`, `07 12 2000`, `07122000` e `2000-12-07` dão dia "07", mês "12" e ano
  "2000" (dia e mês de 1 algarismo ganham zero à esquerda). Fora do `aaaa-mm-dd`, o dia vem sempre
  antes do mês, e o ano tem sempre 4 algarismos. Texto colado só com algarismos que não forma uma
  data inteira segue a regra do campo (só algarismos, até 2, 2 e 4, no próprio campo; no teste,
  colar `05` em "Mês" deixa "05"). Texto colado com outros caracteres que não forma uma data em
  nenhum desses formatos (no teste, `10/05/00`, `2000-5-10`, `2000/12/07` e `10 de maio de 2000`)
  não preenche nada, nem o campo em que se colou, e mostra junto à data, no estilo de aviso de erro
  (RNF-10 / CA-20), "Não entendemos a data colada. Digite o dia, o mês e o ano."; essa mensagem
  sai na próxima mudança em qualquer dos três campos, quando volta a valer a regra abaixo. Em
  qualquer formato, a colagem só é aceita com dia de 1 a 31, mês de 1 a 12 e ano de 1900 a 2100;
  fora disso, nada é preenchido e aparece a mesma mensagem, com uma exceção na data de nascimento:
  dia e mês dentro da faixa com ano de 4 algarismos fora dela preenchem os três campos e recebem
  na hora a conferência de RF-02 / CA-10. No teste, `20270105` (que seria dia 20, mês 27 e ano
  0105) não preenche nada e mostra "Não entendemos a data colada. Digite o dia, o mês e o ano.";
  `20081202` (dia 20, mês 08 e ano 1202) preenche 20, 08 e 1202 e mostra "A data indica mais de
  120 anos. Confira o ano de nascimento." A colagem é reconhecida pelo campo de data, que avisa a
  página de que houve uma colagem, e não pela quantidade de partes que mudaram: colar uma data que
  muda só uma das partes também recebe a conferência na hora (no teste, com 20, 08 e 2000 já
  preenchidos, colar `20/08/1202` deixa 20, 08 e 1202 e mostra a frase dos 120 anos sem o foco
  sair do grupo). (Fase 7, `/gate`, 2026-12-07: antes, só a colagem que mudava mais de uma parte
  era conferida na hora.) (Alterado na Fase 6,
  `/gate`: faixas acrescentadas; sem elas, o texto `aaaammdd` colado era lido como `ddmmaaaa` e preenchia uma data
  absurda em silêncio. Alterado na Fase 7, F7-12 de [`cenarios/fase-7.md`](cenarios/fase-7.md),
  decisão do usuário em 2026-12-06: antes, `20081202` e `01/01/1890` não preenchiam nada e
  mostravam "Não entendemos a data colada. Digite o dia, o mês e o ano.", uma frase diferente da
  que o servidor daria para a mesma data.) Nenhuma
  data é adivinhada (mês antes do dia, ano de 2 algarismos ou leitura livre do texto). (Alterado
  na Fase 6, item 2 de [`cenarios/fase-6.md`](cenarios/fase-6.md), decisão do usuário em
  2026-12-06: colar `2000-05-10` deixava "20" em "Dia" em silêncio, e `10/05/00` deixava só "10";
  os formatos do PR 4 continuam, `aaaa-mm-dd` foi acrescentado e o texto com outros caracteres que
  não fecha data passou a mostrar a mensagem. Antes, esse texto seguia a regra do campo.) Quando
  o foco sai do grupo dos três campos (não a cada tecla, nem ao passar de um campo
  do grupo para outro) e algo foi digitado em algum deles, a tela mostra junto à data, com o mesmo
  ícone e estilo dos avisos dos outros campos, a primeira mensagem que se aplicar, nesta ordem:
  só "Dia" vazio, "Informe o dia."; só "Mês" vazio, "Informe o mês."; só "Ano" vazio, "Informe o
  ano."; "Dia" e "Mês" vazios, "Informe o dia e o mês."; "Dia" e "Ano" vazios, "Informe o dia e o
  ano."; "Mês" e "Ano" vazios, "Informe o mês e o ano."; os três vazios, "Informe a data de
  nascimento."; com o ano "90", "Informe o ano com 4
  números, como 1990."; com dia 31 e mês 2, "Informe uma data válida."; com menos de 18 anos, "É
  preciso ter 18 anos ou mais para se cadastrar." (RF-02); com mais de 120 anos, "A data indica
  mais de 120 anos. Confira o ano de nascimento." (RF-02 / CA-10, Fase 7). Nas mensagens de campo
  vazio, só os campos vazios ficam destacados (borda de erro e `aria-invalid="true"`); nas outras,
  os três campos. Focar o grupo e sair sem digitar não mostra mensagem. Com a mensagem na tela, ela é
  recalculada a cada mudança, sem esperar sair de novo do grupo: mostra a próxima que se aplicar
  (no teste, com só "Mês" e "Ano" vazios, "Informe o mês e o ano."; digitando o mês 5,
  "Informe o ano.") e some quando a data fica válida. O envio continua validando como acima.
  (Mensagem do ano com 2 números acrescentada em 2026-12-02; avanço
  automático, colagem da data completa e validação ao sair do grupo decididos pelo usuário em
  2026-12-02, no PR 4, e revistos no mesmo dia, depois da revisão de experiência: seleção no
  avanço, mais formatos de colagem, mensagem por parte vazia, validação só depois de digitar e
  recálculo a cada mudança; com duas partes vazias, a mensagem nomeia as duas, também decidido
  no mesmo dia.)
- **CA-14 (PR 4; antes, fatia 6, junto com o RF-29; decisão do usuário em 2026-12-02):** dado o cadastro de CA-1 aceito pela API, quando a tela de login abre (CA-11),
  então, junto da mensagem "Conta criada. Entre para continuar.", mostra o e-mail cadastrado,
  `maria@exemplo.com`, e a frase exata "Confira se o e-mail está certo: é para ele que enviaremos o
  link se você esquecer a senha. Se estiver errado, veja o que fazer na Ajuda." (PL-8 de
  [`03-seguranca.md`](03-seguranca.md); segunda frase decidida pelo usuário em 2026-12-02), com
  "veja o que fazer na Ajuda" como link para `/ajuda#email-ou-data-errados`, o caso "Cadastrei o
  e-mail ou a data de nascimento errados" de RF-32, com o foco no título dele ao chegar, como em
  RF-05 / CA-12. (Alterado na Fase 6, item 4 de [`cenarios/fase-6.md`](cenarios/fase-6.md),
  decisão do usuário em 2026-12-06: a equipe não troca o e-mail, e a saída é excluir a conta e
  cadastrar de novo; antes, "Se estiver errado, fale com a equipe pela página Ajuda.", com "Ajuda"
  como link para `/ajuda`.)
- **CA-15 (PR de senhas):** dado o formulário de cadastro, quando é exibido, então logo abaixo do
  campo "Senha", antes de qualquer digitação, aparece a lista "Pelo menos 8 caracteres", "Uma
  letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo" e "Só letras sem acento, números e símbolos, sem espaços",
  com os seis itens pendentes; cada item tem um ícone e o estado também em texto para leitor de
  tela ("Atendido" ou "Pendente"), nunca só por cor; a cada caractere digitado, colado ou apagado,
  os itens são atualizados: com `tsugira`, só "Uma letra minúscula" e "Só letras sem acento, números e símbolos, sem espaços"
  ficam atendidos; com `tsugira1`, também "Pelo menos 8 caracteres" e "Um número"; com
  `Tsugira1`, também "Uma letra maiúscula", e só "Um símbolo" fica pendente; com `Tsugira#2026a`,
  os seis ficam atendidos. O item "Só letras sem acento, números e símbolos, sem espaços" tem um
  terceiro estado: sem nenhum caractere proibido, fica "Atendido"; com pelo menos um (acento,
  espaço ou qualquer caractere fora de `!` a `~`), fica "Não atendido", com ícone e cor de erro e o
  texto "Não atendido" para leitor de tela, nunca só por cor; com o campo vazio, fica "Pendente",
  como os outros cinco, que só têm "Atendido" e "Pendente". Com `Tsugirá#2026a`, esse item fica
  "Não atendido". Maiúscula e minúscula contam só letras ASCII (`A` a `Z` e `a` a `z`): com
  `TSUGIRá#2026`, "Uma letra minúscula" fica pendente e "Só letras sem acento, números e símbolos,
  sem espaços" fica "Não atendido". Enviando com `abcdefg1`, a tela
  mostra junto ao campo "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número
  e um símbolo." e a API não é chamada. A lista substitui a dica em texto: o campo "Senha" não tem
  dica (CA-9). (Lista de seis itens, com maiúscula e minúscula, decidida pelo usuário em
  2026-12-02; antes, três itens. PR de senhas, revisto após o teste do usuário em 2026-12-02: com
  a lista na tela, a dica em texto sai. Estado "Não atendido" do item de caracteres decidido pelo
  usuário em 2026-12-02, no PR 4; antes, com caractere proibido o item voltava a pendente.)
- **CA-16 (PR de senhas):** dado o campo "Senha" do cadastro, quando a pessoa digita ou cola, uma
  de cada vez, `Tsugira 2026!`, `Tsugirá#2026`, `Coraçao#2026`, `Tsugirá 2026!` e `Tsugira#2026€`,
  então, sem esperar que ela saia do campo ou envie, a tela mostra junto ao campo,
  respectivamente, "A senha não pode ter espaços.", "A senha não pode ter acentos.", "A senha não
  pode ter acentos." (o `ç` conta como acento), "A senha não pode ter espaços nem acentos." e "Use
  só letras sem acento, números e símbolos do teclado."; quando há, junto com espaço ou acento,
  outro caractere não aceito (no teste, `Tsugirá#2026€`), vale a última mensagem. O aviso é
  anunciado por leitor de tela sem interromper a digitação (`aria-live="polite"`); o caractere não
  é apagado sozinho: o valor do campo continua exatamente o que foi digitado ou colado; apagando o
  caractere não aceito, o aviso some; enviando com o aviso na tela, ele aparece como erro do campo
  e a API não é chamada. O aviso aparece com ícone e cor de alerta, com aparência diferente da
  dica de campo (RNF-10 / CA-10), e o estado vem também pelo ícone e pelo texto, não só pela cor;
  o aviso de senha longa de CA-9 usa o mesmo estilo. (PR de senhas, revisto após o teste do
  usuário em 2026-12-02: ícone e cor de alerta.)
- **CA-17 (PR de senhas):** dadas, uma de cada vez, as senhas `Tsugira 2026!`, `Tsugirá#2026`,
  `Tsugirá 2026!` e `Tsugira#2026€`, quando o cadastro é enviado direto à API, sem a tela, então
  ela responde 400 indicando o campo `senha`, com a mesma mensagem que CA-16 mostra para cada uma,
  e nenhum usuário é criado.
- **CA-18 (PR de senhas):** dado o campo "Senha" do cadastro vazio, quando a tela é exibida, então
  o medidor de força não aparece; desde o primeiro caractere digitado ou colado, aparece abaixo
  da lista de CA-15 uma barra de 3 segmentos e, ao lado dela, o texto "Força da senha: fraca"
  (1 segmento preenchido), "Força da senha: média" (2 segmentos) ou "Força da senha: forte" (3
  segmentos), atualizados a cada alteração; a força vem pelo texto e pelo número de segmentos,
  não só pela cor. Enquanto o medidor ainda carrega, a barra fica com 1 segmento e o texto
  "Força da senha: fraca". A nota de 0 a 4 do `zxcvbn-ts` vira força assim (notas simuladas no
  teste): 0, 1 ou 2 → fraca; 3 → média; 4 → forte. Enquanto algum item da lista de CA-15 estiver
  pendente ou não atendido, a força fica no máximo em "fraca", qualquer que seja a nota (no teste,
  `cavalocorretobateriagrampo` com nota 4 simulada mostra "fraca" e 1 segmento), para o medidor
  não contradizer a lista; o mesmo vale com mais de 72 caracteres, enquanto o aviso de CA-9 está
  na tela (no teste, `Tsugira#2026a` seguida de 60 `b`, com nota 4 simulada, mostra "fraca" e 1
  segmento). O medidor usa os dicionários comum (`@zxcvbn-ts/language-common`),
  inglês (`@zxcvbn-ts/language-en`) e português do Brasil (`@zxcvbn-ts/language-pt-br`), mais as
  palavras do português do Brasil escritas sem acento (como a regra "Senha" não aceita acento,
  "fácil" vira `facil` na senha), e trata como palavras fracas os dados digitados no próprio
  formulário: o nome inteiro, cada parte do nome, o e-mail e a parte do e-mail antes do `@` (na
  troca de senha e em "Criar nova senha", os dados de RF-05 / CA-9 e RF-29 / CA-11). Com a
  biblioteca e os dicionários reais, sem simulação: `Facil123@` → "fraca"; `Senha123@` →
  "fraca"; `Maria#2026`, com o nome "Maria Silva" no formulário → "fraca"; `Tsugira#2026a` →
  "forte". O medidor não impede o envio: uma senha que cumpre a regra "Senha" com força "fraca" é
  aceita (201). O medidor e os dicionários só são baixados quando abre uma tela que define senha
  (cadastro e, na fatia 6, a troca de senha de RF-05 / CA-9 e "Criar nova senha" de RF-29 /
  CA-11): abrir a página inicial ou o login não os baixa. (PR de senhas, revisto após o teste do
  usuário em 2026-12-02: barra de 3 segmentos, nota 2 passa de média a fraca e nota 3 de forte a
  média, dicionários comum, inglês e português sem acento, nome e e-mail do formulário.)
- **CA-19 (PR de senhas, revisto após o teste do usuário em 2026-12-02; antes, fatia 6):**
  critério registrado pelo usuário em 2026-12-02: "Senha vazada/comum (HIBP por k-anonymity) e
  reuso da própria senha geram AVISO, não bloqueio." A tela pede a consulta à API do sistema, e é
  o backend que consulta o serviço Pwned Passwords por k-anonimato: só o começo do resumo da senha
  sai do sistema, e nem a senha nem o resumo completo dela são enviados ao serviço (serviço
  simulado no teste). Só é consultada uma senha que cumpre a regra "Senha" (os seis itens de
  CA-15 atendidos e até 72 caracteres), em dois momentos: 500 ms depois da última alteração do
  campo "Senha" (cada caractere digitado, colado ou apagado recomeça a contagem) e, na hora, quando
  a pessoa sai do campo. Cada senha (o texto exato) é consultada no máximo uma vez enquanto a tela
  está aberta: uma consulta já pedida conta como feita enquanto espera a resposta. Só o resultado
  que veio do serviço fica guardado na tela; quando o campo volta a ter uma senha com resultado
  guardado, a tela mostra esse resultado sem nova consulta. Uma consulta que falhou não guarda
  resultado: a mesma senha pode ser consultada de novo na próxima pausa de 500 ms ou ao sair do
  campo, no máximo uma nova tentativa por senha, para não insistir com o serviço fora do ar
  (decisão do usuário em 2026-12-02; antes, a falha contava como consultada). No teste, com o relógio simulado e a API contando as chamadas:
  - digitando `Senha123@x` e parando, depois de 500 ms há 1 consulta, com `Senha123@x`;
  - digitando `Senha123@x` com 200 ms entre os caracteres, nenhuma consulta é feita enquanto a
    pessoa digita (nem de `Senha123@`, que já cumpre a regra); 500 ms depois do último caractere,
    há 1 consulta, com `Senha123@x`;
  - digitando `Senha123@x` e saindo do campo 100 ms depois, há 1 consulta na hora; passados mais
    500 ms, continua 1 (o temporizador não consulta de novo); voltando ao campo e saindo de novo
    sem mudar a senha, continua 1;
  - com `Senha123@x` já consultada e informada como vazada, apagando o `x` e digitando-o de novo
    em menos de 500 ms, não há nova consulta e o balão volta assim que o campo tem `Senha123@x`
    de novo (se a pessoa espera 500 ms com `Senha123@`, essa senha é consultada uma vez, e voltar
    a `Senha123@x` continua sem nova consulta);
  - com `abcdefg1` (fora da regra) ou com `Tsugira#2026a` seguida de 60 `b` (73 caracteres),
    parando 500 ms ou saindo do campo,
    nenhuma consulta é feita.

  Se o serviço informa a senha como vazada, aparece um balão logo abaixo do campo "Senha" e acima
  da lista de CA-15, com uma seta apontando para o campo, ícone de alerta e o texto "Esta senha já
  apareceu em vazamentos de dados. Recomendamos escolher outra."; o balão fica sempre visível
  enquanto o campo tem essa senha (não depende de passar o mouse nem do foco), o campo o aponta
  por `aria-describedby` e ele é anunciado sem interromper (`aria-live="polite"`). O balão fica
  no fluxo da página, sem posição absoluta ou fixa: empurra a lista para baixo e, em 360, 768 e
  1280 px, não se sobrepõe ao campo, à lista, ao medidor nem a outro elemento. O aviso de
  caractere ou de tamanho do campo (CA-9 e CA-16) fica acima do balão, mas os dois não aparecem
  juntos, porque o balão só existe com a senha dentro da regra. Com o balão na tela, o motivo do
  medidor (CA-20) não aparece; a barra e o texto da força de CA-18 continuam. O cadastro não é
  bloqueado: enviado com a senha vazada, a API responde 201. Se o serviço não a encontra (no
  teste, `Tsugira#2026a`), nenhum balão aparece. Se o serviço não responde ou a consulta falha (no
  teste, erro e tempo esgotado), a API responde 503, sem dizer o motivo, e não 200 com "não
  vazada", para a tela distinguir a falha de uma senha não encontrada (decisão do usuário em
  2026-12-02); nenhum balão aparece e o cadastro segue normalmente (201); a
  mesma senha é consultada de novo uma única vez, na próxima pausa de 500 ms ou ao sair do campo
  (no teste, com a primeira consulta falhando: saindo do campo, há a 2ª chamada; se ela também
  falha, sair do campo de novo ou esperar 500 ms não gera a 3ª; se ela responde "vazada", o balão
  aparece).
  Mudar a senha para uma que ainda não foi consultada, que o serviço não encontrou ou cuja
  consulta falhou tira o balão. A resposta que chega para uma senha que já não está no campo não
  muda a tela, mas fica guardada (no teste, as respostas de duas senhas vazadas chegam fora de
  ordem, e o balão continua valendo para a senha que está no campo; voltando à primeira, o balão
  aparece sem nova consulta). Vale também para o responsável no cadastro de organização (RF-03,
  fatia 2). Na troca de senha (RF-05 / CA-10) e em "Criar nova senha" (RF-29 / CA-12), com o
  mesmo comportamento, na fatia 6, onde também está o aviso de reuso da própria senha. (Texto do
  aviso decidido pelo usuário no teste; antes, "Esta senha aparece em vazamentos de dados
  conhecidos. Você pode usá-la, mas é mais seguro escolher outra." Momento da consulta, balão e
  motivo do medidor oculto revistos pelo usuário em 2026-12-02, no PR de senhas; antes, a
  consulta era feita só ao sair do campo, sem guardar o resultado, e o aviso ficava abaixo do
  medidor.)
- **CA-20 (PR de senhas, revisto após o teste do usuário em 2026-12-02):** dado o medidor de CA-18
  com força "fraca" ou "média", quando a biblioteca devolve um aviso, então abaixo do medidor
  aparece o texto da tabela abaixo para a chave desse aviso. Sem aviso e com alguma sugestão, o
  motivo depende do trecho que a biblioteca reconheceu na senha (a biblioteca sempre põe
  `anotherWord` em primeiro lugar nas sugestões com nota 0 a 2, mesmo sem palavra nenhuma, então
  a primeira sugestão sozinha não diz o problema): com um trecho da lista de senhas mais usadas
  (dicionários `passwords-*`), o texto do aviso `common`, mesmo que haja outra palavra; senão, com outra palavra dos dicionários, o
  texto da sugestão `anotherWord`; sem palavra nenhuma, o da primeira sugestão que não seja
  `anotherWord` e, sem ela, "Essa senha é curta e fácil de adivinhar.". Sem aviso e sem sugestão, nenhum motivo aparece. O motivo segue o que a
  biblioteca devolve: com nota 3 ou 4 ela não devolve aviso nem sugestão, então a força "média"
  (nota 3) nunca tem motivo, e a força "fraca" que vem de item pendente ou não atendido da lista
  com nota 3 ou 4 também não (os itens pendentes ou não atendidos da lista de CA-15 já dizem o que
  falta).
  Com força "forte", com o campo vazio e enquanto o medidor carrega, nenhum motivo aparece. Com o
  balão de senha vazada de CA-19 na tela, nenhum motivo aparece, qualquer que seja o retorno da
  biblioteca; a barra e o texto da força continuam (no teste, com a biblioteca real e o serviço
  simulado informando `Senha123@` como vazada: antes da resposta, "Força da senha: fraca" e o
  motivo "Essa senha está entre as mais usadas e é fácil de adivinhar."; com o balão, "Força da
  senha: fraca" e nenhum motivo; mudando para uma senha sem balão, o motivo volta a seguir este
  critério). (Motivo oculto com o balão decidido pelo usuário em 2026-12-02, no PR de senhas.) Os
  textos são próprios, não os da tradução da biblioteca, e dizem o que está errado na senha,
  em linguagem simples, sem mandar fazer nada (a lista de CA-15 já diz o que falta; revisto após
  o segundo teste do usuário, em 2026-12-02). No teste, com retorno simulado: aviso
  `topTen` e nota 0 → "Essa senha está entre as mais usadas e é fácil de adivinhar."; aviso `userInputs` e nota 1 →
  "Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber."; sem aviso, sugestões `anotherWord` e `capitalization`, nota 2 e
  só trecho sem palavra → "Essa senha tem maiúscula só na primeira letra, o jeito mais fácil de
  adivinhar."; com a biblioteca real, sem simulação: `Facil123@` → "Essa senha usa uma palavra
  comum e um padrão fácil de adivinhar."; `Senha123@` e `Aaaaaaa1!` → "Essa senha está entre as
  mais usadas e é fácil de adivinhar."; `Kp7#mQ2z` → "Essa senha é curta e fácil de adivinhar."; sem aviso nem sugestão e nota 3 → força
  "média" e nenhum motivo; aviso `common` e nota 4 com todos os itens da lista atendidos → força
  "forte" e nenhum motivo. As chaves `pwned` da biblioteca não são usadas: a consulta de senha
  vazada é a de CA-19. Antes do retorno da biblioteca, quando a senha contém, sem diferenciar
  maiúsculas de minúsculas, um dos dados pessoais de CA-18 com 3 caracteres ou mais (o nome
  inteiro, uma parte do nome, o e-mail ou a parte antes do `@`), o motivo é "Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.", porque a biblioteca pode reconhecer o mesmo trecho primeiro como nome
  comum (no teste, com a biblioteca real, nome "Maria Silva" e senha `Maria#2026` → esse motivo;
  com o nome "Ana Lu" e a senha `Lu#Tsugira2026`, a parte `Lu`, de 2 caracteres, não conta).

  | Tipo | Chave | Texto de tela |
  |---|---|---|
  | Aviso | `straightRow` | "Essa senha usa letras seguidas do teclado, como qwerty, fáceis de adivinhar." |
  | Aviso | `keyPattern` | "Essa senha segue um desenho no teclado, fácil de adivinhar." |
  | Aviso | `simpleRepeat` | "Essa senha repete o mesmo caractere, como aaa, e fica fácil de adivinhar." |
  | Aviso | `extendedRepeat` | "Essa senha repete um grupo de caracteres, como abcabc, e fica fácil de adivinhar." |
  | Aviso | `sequences` | "Essa senha tem uma sequência, como abc ou 123, fácil de adivinhar." |
  | Aviso | `recentYears` | "Essa senha tem um ano recente, fácil de adivinhar." |
  | Aviso | `dates` | "Essa senha tem uma data, fácil de adivinhar." |
  | Aviso | `topTen` | "Essa senha está entre as mais usadas e é fácil de adivinhar." |
  | Aviso | `topHundred` | "Essa senha está entre as mais usadas e é fácil de adivinhar." |
  | Aviso | `common` | "Essa senha está entre as mais usadas e é fácil de adivinhar." |
  | Aviso | `similarToCommon` | "Essa senha é muito parecida com uma das senhas mais usadas." |
  | Aviso | `wordByItself` | "Essa senha é quase só uma palavra, fácil de adivinhar." |
  | Aviso | `namesByThemselves` | "Essa senha é quase só um nome ou sobrenome, fácil de adivinhar." |
  | Aviso | `commonNames` | "Essa senha usa um nome ou sobrenome comum, fácil de adivinhar." |
  | Aviso | `userInputs` | "Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber." |
  | Sugestão | `l33t` | "Essa senha troca letras por símbolos de um jeito previsível, como @ no lugar de a." |
  | Sugestão | `reverseWords` | "Essa senha usa uma palavra comum escrita de trás para frente, fácil de adivinhar." |
  | Sugestão | `allUppercase` | "Essa senha está toda em maiúsculas, o que não a deixa mais difícil de adivinhar." |
  | Sugestão | `capitalization` | "Essa senha tem maiúscula só na primeira letra, o jeito mais fácil de adivinhar." |
  | Sugestão | `dates` | "Essa senha tem uma data, fácil de adivinhar." |
  | Sugestão | `recentYears` | "Essa senha tem um ano recente, fácil de adivinhar." |
  | Sugestão | `associatedYears` | "Essa senha tem um ano que pode estar ligado a você." |
  | Sugestão | `sequences` | "Essa senha tem uma sequência, como abc ou 123, fácil de adivinhar." |
  | Sugestão | `repeated` | "Essa senha repete palavras ou caracteres e fica fácil de adivinhar." |
  | Sugestão | `longerKeyboardPattern` | "Essa senha segue um desenho no teclado, fácil de adivinhar." |
  | Sugestão | `anotherWord` | "Essa senha usa uma palavra comum e um padrão fácil de adivinhar." |
  | Sugestão | `useWords` | "Essa senha é previsível e fácil de adivinhar." |
  | Sugestão | `noNeed` | "Essa senha é previsível e fácil de adivinhar." |

- **CA-21 (PR 4):** dado o cadastro de cidadão, quando é enviado, então os espaços no início e no
  fim do nome são removidos antes de validar e de gravar, na tela e na API: com o nome
  "  Maria Souza  " e os demais dados de CA-1, a API responde 201 e a conta é criada com o nome
  "Maria Souza"; com o nome "  M  " (sobra 1 caractere), a tela mostra junto ao campo "O nome deve
  ter de 2 a 120 caracteres." e a API não é chamada; enviado direto à API, sem a tela, com o nome
  "  M  ", ela responde 400 indicando o campo `nome`, com a mesma mensagem, e nenhum usuário é
  criado. (Critério acrescentado no PR 4, aprovado pelo usuário em 2026-12-02.)
- **CA-22 (publicação de teste; decisão 6 do usuário em 2026-12-05, item 6 de
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md);
  [RS-31](03-seguranca.md#rs-31), PT-11):** dado o formulário de cadastro de cidadão, quando é
  exibido, então o aviso de privacidade contém, uma única vez, a frase exata "No site publicado na
  internet, seus dados ficam guardados em servidores nos Estados Unidos, e o e-mail com o link de
  nova senha é enviado pelo Gmail, do Google.", logo depois da frase "Usamos seu e-mail para você
  entrar e, se você pedir, para enviar o link de criar uma nova senha." (CA-6). A frase aparece em
  qualquer ambiente, sem depender de variável, e o resto do aviso não muda: continua sem "sua
  senha", "protegida" e "vazamento" (CA-6).
- **CA-23 (etapa acesso-e-ajuda; itens 1, 4 e 5 de
  [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decisão do usuário em 2026-12-06):**
  dada Maria, `CIDADAO`, com a sessão ativa, quando ela chega a `/cadastro` pelo endereço ou pelo
  botão voltar do navegador, então o formulário de cadastro não aparece em nenhum momento e a tela
  vai para a página inicial, como em RF-04 / CA-13 e CA-14 (enquanto a sessão não é conhecida, só
  "Carregando..."); com a sessão encerrada, o formulário aparece como em CA-6.
- **CA-24 (envio sem confirmação; F7-15 de [`cenarios/fase-7.md`](cenarios/fase-7.md), decisão
  do usuário em 2026-12-06; vale também para o cadastro de organização, RF-03):** dado o
  formulário de CA-1 (ou o de RF-03 / CA-1) enviado, com o botão travado durante o envio (RNF-09 /
  CA-2), quando a rede cai, a API não responde em 20 s (RNF-10 / CA-16) ou responde com qualquer
  status 5xx (no teste: sem resposta, aos 20 s; 500; e 503 em `text/html`), então o botão volta a
  ficar disponível, o que foi preenchido continua nos campos e, junto do botão de envio (logo
  acima dele, como o aviso da troca de senha no `FormularioDaSenha`, RF-05 / CA-13), no lugar
  das mensagens de RNF-10 / CA-16 ("Não foi possível conectar. …") e de RNF-10 / CA-19 ("O serviço
  não respondeu. …"), que não aparecem, fica o aviso fixo de alerta (RNF-10 / CA-23) "Não sabemos
  se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.", seguido do link
  "Entrar", para `/entrar`, e o aviso recebe o foco (RNF-10 / CA-4), como em RF-11 / CA-16. O
  link "Entrar" do aviso navega para `/entrar` sem abrir "Sair sem salvar?" (RNF-10 / CA-7): com o
  aviso na tela, os dados podem já ter chegado ao servidor, e não há perda a avisar. As
  respostas 400 e 409 continuam com as mensagens delas (no 409, "Este e-mail já está
  cadastrado."). (Antes, o status 0 e o 5xx mostravam "Não foi possível conectar. …" mesmo com a
  conta já criada. Posição do aviso e link sem confirmação explicitados na Fase 7, `/gate`,
  2026-12-07.)

#### RF-02

**Idade mínima de 18 anos validada no backend.** Ator: visitante. Prioridade: essencial.

> Como responsável pela plataforma, quero que só pessoas com 18 anos ou mais consigam criar
> conta, para que o serviço não seja usado por menores, como exige o edital.

Vale para **todo** cadastro: de cidadão (RF-01) e de organização (RF-03). A regra é verificada
pela API; a validação na tela é só uma ajuda. Os critérios CA-1 a CA-5 são testados chamando a
API diretamente, sem passar pela interface.

- **CA-1:** dada a data atual 2026-12-01 e a data de nascimento 2008-12-01 (a pessoa completa 18
  anos hoje), quando o cadastro é enviado com os demais dados válidos, então a API responde 201.
- **CA-2:** dada a data de nascimento 2008-12-02 (a pessoa tem 17 anos e completa 18 amanhã),
  quando o cadastro é enviado, então a API responde 400 indicando o campo `dataNascimento` com a
  mensagem "É preciso ter 18 anos ou mais para se cadastrar." e nenhum usuário é criado.
- **CA-3:** dado um cadastro sem data de nascimento, quando é enviado, então a API responde 400
  com a mensagem "Informe a data de nascimento." e nenhum usuário é criado.
- **CA-4:** dada a data de nascimento 2027-01-01 (futura), quando o cadastro é enviado, então a
  API responde 400 e nenhum usuário é criado.
- **CA-5:** dado um cadastro de organização cujo responsável nasceu em 2008-12-02, quando é
  enviado, então a API responde 400 e não são criados nem o usuário nem a organização. O mesmo vale
  quando o e-mail desse responsável já está cadastrado: a resposta é o 400 da idade, e não o 409 de
  RF-03 / CA-4, porque a idade é conferida antes do e-mail. (Fatia 2; item 31 de
  [`cenarios/fatia-2.md`](cenarios/fatia-2.md), decisão do usuário em 2026-12-03.)
- **CA-6:** dado o formulário de cadastro na tela com a data de nascimento 2008-12-02, quando a
  pessoa tenta enviar, então a tela mostra "É preciso ter 18 anos ou mais para se cadastrar."
- **CA-7:** dada a data atual 2026-12-01, quando o cadastro (de cidadão ou de organização) é
  enviado direto à API com a data de nascimento 1905-12-01 (a pessoa completa 121 anos hoje) ou
  com uma data absurda como 1202-08-20, então a API responde 400 no campo `dataNascimento` (no cadastro de organização,
  `responsavel.dataNascimento`) com a mensagem "A data indica mais de 120 anos. Confira o ano de nascimento." e nada é criado; com 1905-12-02 (120 anos, completa
  121 amanhã), a idade é aceita. A idade máxima é 120 anos completos. (Novo na Fase 6, pedido do
  usuário em 2026-12-06, antes do merge do PR #41.)

Os critérios CA-8 a CA-10 vêm dos itens F7-1, F7-12 e F7-23 de
[`cenarios/fase-7.md`](cenarios/fase-7.md), decididos pelo usuário em 2026-12-06 (Fase 7).

- **CA-8 (data extrema; F7-1):** dada a data atual 2026-12-01, quando o cadastro de cidadão ou o
  de organização é enviado direto à API com a data de nascimento `+999999999-12-31` (futura, no
  limite do tipo de data), então a API responde 400 no campo `dataNascimento` (no cadastro de
  organização, `responsavel.dataNascimento`) com "É preciso ter 18 anos ou mais para se
  cadastrar.", como em CA-4; com `-999999999-01-01` ou `0999-12-31`, responde 400 no mesmo campo
  com a mensagem de CA-7. Em nenhum dos casos a API responde 500, nenhum usuário nem organização é
  criado e o e-mail não é consultado: com um e-mail já cadastrado, a resposta é o mesmo 400, como
  em CA-5. A regra de idade não muda; a data futura é recusada antes de qualquer conta de anos.
  Data que nem chega a ser lida, como `+1000000000-01-01`, segue RNF-03 / CA-1.
- **CA-9 (quem nasceu em 29 de fevereiro; F7-23):** dada a data de nascimento 2008-02-29, quando o
  cadastro de cidadão ou o de organização é enviado direto à API com o relógio fixo em 2026-02-28,
  então a API responde 400 no campo `dataNascimento` (ou `responsavel.dataNascimento`) com "É
  preciso ter 18 anos ou mais para se cadastrar." e nada é criado; com o relógio em 2026-03-01, a
  API responde 201. A tela segue a mesma regra, ao sair do grupo da data e no envio: em 2026-02-28
  mostra essa mensagem e não chama a API; em 2026-03-01, nenhuma mensagem. Base legal: pela
  [Lei nº 810/1949](https://www.planalto.gov.br/ccivil_03/leis/1930-1949/l810-49.htm), art. 3º,
  quando no ano do vencimento não houver o dia correspondente ao do início do prazo, ele termina
  no primeiro dia seguinte: quem nasceu em 29/02 completa 18 anos em 1º/03 nos anos não
  bissextos. (Mudança da Fase 7: antes, a API e a tela aceitavam em 28/02, como faz a soma de anos
  da plataforma, e um teste do frontend afirmava isso; nenhum critério anterior fixava o dia.)
- **CA-10 (120 anos e comparação numérica na tela; F7-12):** dada a data atual 2026-12-01, no
  cadastro de cidadão e no de organização (grupo da data de RF-01 / CA-13), quando o foco sai do
  grupo com dia 1, mês 12 e ano 1905 (completa 121 anos hoje), com o ano 1890 ou com o ano 0001,
  então a tela mostra junto à data, como aviso de erro (RNF-10 / CA-20), a mesma frase do
  servidor, "A data indica mais de 120 anos. Confira o ano de nascimento.", os três campos ficam
  destacados e, no envio, a API não é chamada; com dia 2, mês 12 e ano 1905, nenhuma mensagem.
  Com o ano 9999 (ou 9982), a tela mostra "É preciso ter 18 anos ou mais para se cadastrar." e não
  chama a API: a idade é comparada como número, não como texto. Colar `01/01/1890` ou `20081202`
  (lido como 20/08/1202) preenche os três campos e mostra a frase dos 120 anos (RF-01 / CA-13),
  em vez de "Não entendemos a data colada. Digite o dia, o mês e o ano."; colar `01/01/2200`
  preenche os três campos e mostra a frase dos 18 anos. Vale também quando a colagem muda só uma
  das partes (com 01, 01 e 2000 preenchidos, colar `01/01/1890` mostra a frase dos 120 anos na
  hora): quem reconhece a colagem é o campo de data, não a quantidade de partes alteradas (Fase 7,
  `/gate`, 2026-12-07). (Antes, a tela não conferia os 120 anos,
  e de 9982 a 9999 aceitava a pessoa como maior de idade.)

#### RF-03

**Cadastro de organização.** Ator: visitante. Prioridade: essencial.

> Como responsável por uma organização que oferece serviços gratuitos, quero cadastrar a
> organização, para divulgar as oportunidades dela depois de verificada.

Em um único passo, o cadastro cria o usuário responsável (mesmos dados de RF-01) e a
`Organizacao` (`nome`, `descricao`, `cidade`, `uf`, `link` opcional e, desde a fatia 6, `cnpj`
opcional, regra "CNPJ" do [vocabulário](#vocabulário-do-domínio)). Valem para o responsável
as mesmas regras de RF-01, inclusive o aceite do aviso de privacidade
([RS-31](03-seguranca.md#rs-31)). Toda organização nasce `PENDENTE`.

- **CA-1:** dados válidos do responsável, com o aceite do aviso de privacidade, e da organização
  "Coletivo Travessia", com descrição de 40 caracteres, cidade "Recife" e UF `PE`, quando o
  cadastro é enviado, então a API responde
  201, o usuário tem perfil `ORGANIZACAO`, a organização tem status `PENDENTE`, a resposta não
  contém a senha nem a data de nascimento do responsável e a tela mostra "Cadastro recebido. Sua
  organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização,
  depois de entrar." (Última frase acrescentada na fatia 2; decisão do usuário em 2026-12-03.)
- **CA-2:** dado um cadastro com descrição da organização de 10 caracteres e UF `XX`, quando é
  enviado, então a API responde 400 indicando os dois campos e não são criados nem o usuário nem
  a organização.
- **CA-3 (reescrito na fatia 2; decisão do usuário em 2026-12-03):** dado o link `exemplo.org`
  digitado no formulário, quando a pessoa sai do campo, então o campo passa a mostrar
  `https://exemplo.org` e, com os demais dados de CA-1, o cadastro enviado é aceito (201) com o
  link `https://exemplo.org`; o mesmo vale para `www.exemplo.org`, que vira
  `https://www.exemplo.org`, também quando a pessoa envia sem sair do campo. Dado o link
  `http://exemplo.org` na tela, quando a pessoa sai do campo ou envia, então a tela mostra junto
  ao campo "Endereços com http:// não são aceitos. Use um que comece com https://." e a API não é
  chamada; dado `javascript:alert(1)`, a tela mostra "Digite um endereço válido, como
  https://exemplo.org." e a API não é chamada. Enviados direto à API, um de cada vez, então
  `http://exemplo.org` recebe 400 com "Endereços com http:// não são aceitos. Use um que comece com
  https://.", e `javascript:alert(1)` e `exemplo.org` (sem esquema) recebem 400 com "Digite um
  endereço válido, como https://exemplo.org.", sempre no campo do link, e em nenhum dos três casos
  são criados o usuário ou a organização (regra "Link" do vocabulário).
- **CA-4:** dado um e-mail já cadastrado, quando o cadastro é enviado, então a API responde 409 e
  nenhuma organização é criada.
- **CA-5:** dado um cadastro de organização com dados válidos sem o aceite do aviso de
  privacidade, quando é enviado, então a API responde 400 com "Para criar a conta, marque que você
  leu o aviso de privacidade." e não são criados nem o usuário nem a organização.
- **CA-6:** dado um cadastro de organização com dados válidos cujo corpo traz o campo `perfil`
  (no teste, com o valor `ADMIN`), um de cada vez no topo do corpo e dentro de `responsavel`,
  quando é enviado, então a API responde 400 nos dois casos e não são criados nem o usuário nem a
  organização, como em RF-01 / CA-4.
- **CA-7 (fatia 2; revisto em 2026-12-05, pedido 15 de
  [`cenarios/ajustes-de-interface.md`](cenarios/ajustes-de-interface.md), e pedido 16 do mesmo
  dia):** dada a tela de login, quando é exibida, então tem só "Ainda não tem conta? Criar conta",
  sem "Representa uma organização?"; a organização chega ao cadastro dela por "Criar conta" e pela
  aba "Para uma organização", sem pedir login; o cadastro de cidadão também não tem esse link e chega ao de organização pelo link "Para uma organização" da
  navegação "Tipo de conta" ([RNF-10](#rnf-10) / CA-18); e o cadastro de organização tem, abaixo
  do formulário, só o link "Já tem conta? Entrar", que leva à tela de login, e no topo do cartão a
  mesma navegação, com "Para mim" levando ao cadastro de cidadão. (Antes: o login e o cadastro de
  cidadão tinham "Representa uma organização? Cadastrar uma organização" abaixo do formulário.)
- **CA-8 (fatia 2):** dado o formulário de cadastro de organização, quando é exibido, então os
  dados do responsável seguem RF-01 / CA-12 (campo "Confirmar senha" com a mesma conferência;
  senhas diferentes não chamam a API), RF-01 / CA-9, CA-15, CA-16, CA-18 e CA-20 (aviso imediato
  de senha longa, lista de regras, avisos imediatos de caracteres, medidor de força e motivo) e
  RF-01 / CA-13 (data de nascimento em dia, mês e ano). (Lista, avisos e medidor acrescentados no
  PR de senhas; aviso de senha longa e motivo, no PR de senhas, revisto após o teste do usuário em
  2026-12-02.)
- **CA-9 (fatia 2):** dado o cadastro de CA-1 aceito pela API, quando a tela muda, então abre a tela
  de login com a mensagem de CA-1, o e-mail do responsável preenchido, o campo "Senha" vazio e com o
  foco, e nenhuma sessão é aberta, como em RF-01 / CA-11. Quando o responsável entra com a senha
  correta nessa tela, então vai para "Minha organização" (RF-07), e não para a página inicial: o
  cadastro abre o login com esse destino, como a tela protegida de RF-04 / CA-8. (Destino
  acrescentado na fatia 2; decisão do usuário em 2026-12-03.)
- **CA-10 (fatia 2, como RF-01 / CA-14, que passou ao PR 4; antes, fatia 6, junto com o RF-29; decisão do usuário em 2026-12-02):** dado o cadastro de CA-1 aceito pela API, quando a tela de login abre (CA-9),
  então, junto da mensagem de CA-1, mostra o e-mail cadastrado do responsável e a frase exata
  "Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se
  estiver errado, veja o que fazer na Ajuda.", com "veja o que fazer na Ajuda" como link para
  `/ajuda#email-ou-data-errados`, como em RF-01 / CA-14. (Alterado na Fase 6, item 4 de
  [`cenarios/fase-6.md`](cenarios/fase-6.md), decisão do usuário em 2026-12-06; antes, "Se estiver
  errado, fale com a equipe pela página Ajuda.", com "Ajuda" como link.)
- **CA-11 (fatia 2; decisão do usuário em 2026-12-03):** dado o campo "Descrição" da organização,
  no cadastro e na edição do perfil (RF-07), quando é exibido vazio, então mostra junto dele o
  contador "0 de 1000 caracteres (mínimo 20)", ligado ao campo como descrição acessível
  (`aria-describedby`) e sem `aria-live`, para não falar a cada letra; com "Coletivo de costura"
  (19 caracteres) digitado, mostra "19 de 1000 caracteres (mínimo 20)"; o contador não impede
  digitar além de 1000, e o excesso vira o erro de validação do campo. É o mesmo contador da
  observação da aprovação e do motivo da rejeição (RF-08 / CA-19 e CA-26).
- **CA-12 (fatia 2; decisão do usuário em 2026-12-03):** dado o campo "Link" da organização, no
  cadastro e na edição do perfil (RF-07), quando é exibido, então mostra a dica "Pode ser o site ou
  a página da organização numa rede social, como instagram.com/suaorganizacao. Se não tiver, deixe
  em branco.", e o campo continua opcional (RNF-09 / CA-3); com `instagram.com/suaorganizacao`
  digitado, ao sair do campo, ele passa a mostrar `https://instagram.com/suaorganizacao` (regra
  "Link" do vocabulário).
- **CA-13 (fatia 4; decisão do usuário em 2026-12-03, item 6 de
  [`cenarios/fatia-4.md`](cenarios/fatia-4.md)):** dado o cadastro de CA-1 com o nome da
  organização "  Coletivo   Travessia " (espaços nas pontas e repetidos) ou com U+200B logo depois
  de "Coletivo", quando é enviado, então a API responde 201 e grava "Coletivo Travessia" (regra
  "Texto normalizado" do vocabulário); com o nome `"   "` ou só com U+200B, responde 400 no campo
  `nome` e nada é criado; com "123", responde 400 com "Escreva o nome com pelo menos uma letra." no
  campo `nome`. A mesma normalização vale na edição do perfil (RF-07), e a mensagem do 400 aparece
  junto ao campo "Nome da organização".
- **CA-14 (fatia 6; [ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), corte
  mínimo; [RS-52](03-seguranca.md#rs-52); decisão "CNPJ" de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
  itens 2 e 5 de [`cenarios/cnpj.md`](cenarios/cnpj.md)):** dado o formulário de cadastro de
  organização, quando é exibido, então tem o campo de texto "CNPJ (opcional)", sem indicação de
  obrigatório, sem máscara enquanto se digita e sem limite de caracteres no campo, com a dica
  "Coletivos e grupos sem CNPJ também podem se cadastrar. Se tiver, digite com ou sem pontos,
  barra e traço."; com os demais dados de CA-1, enviar com o campo vazio responde 201 e a
  organização fica sem CNPJ; com `11.222.333/0001-81`, com `11222333000181` ou com
  `12.abc.345/01de-35`, responde 201 e grava `11222333000181` ou `12ABC34501DE35` (regra "CNPJ" do
  vocabulário). Com `11.222.333/0001-82` digitado, ao sair do campo, a tela mostra junto dele "CNPJ
  inválido. Confira os números e as letras ou deixe o campo em branco." e, ao enviar, não chama a
  API; com o campo vazio, sair dele não mostra erro. Enviados direto à API, um de cada vez,
  `11.222.333/0001-82`, `1122233300018` (13 posições), `11.111.111/1111-11` e `11.222.333/0001-8!`
  recebem 400 com a mesma mensagem no campo `cnpj`, e não são criados nem o usuário nem a
  organização. Dada outra organização já cadastrada com `11.222.333/0001-81`, em qualquer status,
  o cadastro com o mesmo CNPJ responde 201, com o mesmo corpo de um CNPJ novo, e a tela não diz
  que o número já existe (o aviso vai só ao `ADMIN`, RF-08 / CA-38). A resposta do cadastro não
  devolve o CNPJ.
- **CA-15 (publicação de teste; decisão 6 do usuário em 2026-12-05, item 6 de
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md);
  [RS-31](03-seguranca.md#rs-31), PT-11):** dado o formulário de cadastro de organização, quando é
  exibido, então o aviso de privacidade contém, logo depois de "A equipe do Tsugira usa esses dados
  para analisar o cadastro e pode escrever para o e-mail da pessoa responsável para confirmar o
  contato.", duas frases, uma única vez cada uma e nesta ordem: "Usamos o e-mail da pessoa
  responsável para ela entrar e, se ela pedir, para enviar o link de criar uma nova senha." e a
  mesma frase de RF-01 / CA-22 ("No site publicado na internet, seus dados ficam guardados em
  servidores nos Estados Unidos, e o e-mail com o link de nova senha é enviado pelo Gmail, do
  Google."). O resto do aviso não muda. (A frase "Usamos o e-mail da pessoa responsável..." é
  decisão de texto de tela do `/gate` de 2026-12-05, achado do `ux-reviewer`, registrada no PR: o
  aviso da organização não dizia que o e-mail serve para entrar e para receber o link de nova
  senha, que a frase seguinte cita; é a frase de RF-01 / CA-6 em terceira pessoa.)

Os critérios CA-16 a CA-18 vêm dos riscos de [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md),
decididos pelo usuário em 2026-12-06, e valem também na edição do perfil (RF-07 / CA-8) e nos
formulários de publicar e de editar oportunidade (RF-11 / CA-18).

- **CA-16 (cidade da lista do IBGE; itens 2, 4, 6 e 20 de `cenarios/cidade-ibge.md`):** dado o
  cadastro de CA-1 com a cidade "recife" (ou "RECIFE ", ou "Récife") e a UF `PE`, quando é enviado
  direto à API, então ela responde 201 e a organização é gravada com a cidade "Recife" e o código
  IBGE `2611606`; com "embu guacu" e UF `SP`, grava "Embu-Guaçu" e `3515103`; com "Bonito" e UF
  `MS`, grava o código `5002209`, e com UF `PE`, `2602308`. Enviados um de cada vez, "Olinda" com
  UF `SP`, "Cidade Inventada" com UF `PE`, "Ceilândia" com UF `DF` e "Recife 2" com UF `PE`
  recebem 400 com "Escolha uma cidade da lista." no campo `cidade`, o mesmo corpo nos quatro
  casos; a cidade vazia recebe 400 com "Informe a cidade."; uma cidade com 201 caracteres, ou com
  vários KB, recebe 400 no campo `cidade` antes de qualquer normalização ou procura (teto de 200
  no valor bruto, [RS-16](03-seguranca.md#rs-16)); uma com 81 caracteres depois de normalizada
  recebe 400 no campo `cidade` sem procura na lista (2 a 80 depois de normalizar; regra "Cidade"
  do vocabulário; texto alinhado na rodada 1 do /gate da etapa cidade-ibge); em nenhum
  desses casos são criados o usuário ou a organização. Dado o corpo com a cidade "Recife", a UF
  `PE` e também `codigoIbge` igual a `2609600` (Olinda) e `cidadeForaDaLista: true`, então a API
  responde 201 e grava "Recife" com `2611606`, sem marca: esses campos do corpo são ignorados.
- **CA-17 (campos de estado e cidade; itens 7, 9, 15 e 18):** dado o formulário de cadastro de
  organização, quando é exibido, então o campo "Estado (UF)" vem antes do campo "Cidade"; é um
  `select` nativo com as 27 unidades da federação pelo nome e pela sigla, como "Mato Grosso do Sul
  (MS)" e "Mato Grosso (MT)", e envia a sigla. Sem estado escolhido, o campo "Cidade" continua
  focável (não é desativado) e mostra junto dele, ligado como descrição acessível, "Escolha
  primeiro o estado."; ao escolher "Pernambuco (PE)", a tela pede o arquivo estático das cidades de
  PE (nenhuma chamada à API do Tsugira) e, enquanto ele não chega, mostra junto do campo
  "Carregando as cidades do estado."; se o arquivo não chegar (rede, erro ou 20 s sem resposta,
  RNF-10 / CA-16), mostra junto do campo "Não foi possível carregar as cidades do estado. Confira
  sua internet e tente de novo." com o botão "Tentar de novo", que pede só esse arquivo outra vez,
  e nunca a mensagem de cidade não encontrada; quando "Tentar de novo" dá certo, o foco volta ao
  campo "Cidade". (Rodada 1 do /gate da etapa cidade-ibge, 2026-12-06: as mensagens deixam de
  levar a sigla da UF, que produzia "de DF"; antes, "Carregando as cidades de PE." e "Não foi
  possível carregar as cidades de PE. …".) A 360 px, ao focar o campo "Cidade" ele rola para o
  alto da tela, a lista mostra até 5 sugestões sem rolar e cada sugestão tem alvo de pelo menos
  44 px de altura (conferido no teste no navegador).
- **CA-18 (sugestões, escolha e troca de estado; itens 2, 6, 8, 9, 13, 14 e 17):** dado o campo
  "Cidade" com o estado `SP` carregado, quando a pessoa digita, então ele segue o padrão de
  combobox do APG (WAI-ARIA), sem biblioteca nova: as sugestões vêm da chave de RF-03 / CA-16
  aplicada ao começo de qualquer palavra do nome, as que começam pelo texto primeiro, no máximo 8,
  com "Continue digitando para ver menos." quando houver mais; com "barbara d’o" (apóstrofo curvo)
  aparece "Santa Bárbara d'Oeste" (como grafada na lista); uma região `role="status"` anuncia
  quantas sugestões há e, quando há mais de 8, também "Continue digitando para ver menos."; as
  opções são texto puro; a lista abre ao digitar ou com a seta para baixo, e não só porque o campo
  recebeu o foco (assim ela não cobre a mensagem do campo depois de um erro no envio); a opção
  marcada pelas setas fica sempre visível dentro da lista; Enter escolhe a sugestão marcada, ou a
  única sugestão quando há uma só, e nunca envia o formulário; Esc só fecha a lista; tocar numa
  sugestão no celular a escolhe mesmo com o leitor de tela. Com "Capão Redondo", nenhuma sugestão
  aparece e, no lugar da lista, um retorno neutro, que não é erro (o campo não recebe
  `aria-invalid`), mostra "Nenhuma cidade com esse nome nesse estado. Bairros e distritos não
  aparecem: escolha o município. No Distrito Federal, escolha Brasília." (padrão Input e
  Autocomplete do Design System gov.br). Ao sair do campo, um texto cuja chave é igual à de uma
  cidade da UF é escolhido sozinho e o campo passa a mostrar o nome oficial ("sao paulo" vira "São
  Paulo"). Ao sair do campo e no envio, sem chamar a API: um texto que não casa com nenhuma cidade
  da UF e não tem sugestão, como "Capão Redondo", mostra junto do campo, agora como erro
  (`aria-invalid="true"`), o mesmo texto "Nenhuma cidade com esse nome nesse estado. Bairros e
  distritos não aparecem: escolha o município. No Distrito Federal, escolha Brasília." (NBR 17225
  5.9.10: sugestão de correção quando conhecida); um texto que tem sugestões, mas nenhuma
  escolhida, como "Campi" (ou "Reci" com o estado `PE`), mostra "Escolha uma cidade da lista.";
  o campo vazio mostra "Informe a cidade.". Com "Bonito" escolhido em "Pernambuco (PE)", trocar o
  estado para "Mato Grosso do Sul (MS)" mantém "Bonito"; com "Recife" escolhido, trocar para "São
  Paulo (SP)" deixa o texto no campo e mostra "Essa cidade não fica nesse estado. Escolha uma
  cidade da lista.", sem apagar nada. Nenhuma mensagem do campo leva a sigla da UF. O campo mostra
  uma mensagem por vez, com ponto final; o 400 da API aparece no mesmo lugar, com o texto dela
  ("Escolha uma cidade da lista." ou "Informe a cidade."). (Rodada 1 do /gate da etapa
  cidade-ibge, 2026-12-06: retorno neutro durante a digitação e o mesmo texto como erro ao sair e
  no envio, mensagens sem a sigla, anúncio do "Continue digitando", Enter com sugestão única,
  opção marcada visível e lista que não abre só com o foco; antes, "Nenhuma cidade de SP com esse
  nome. …" como mensagem do campo, "Escolha uma cidade da lista." para todo texto que não casava e
  "Esta cidade não é de SP. Escolha uma cidade da lista." na troca de estado.) Para o
  preenchimento automático do navegador e o rascunho que volta depois da sessão expirada, vale a
  escolha ao sair do campo e, no envio, a conferência do servidor (itens 2 e 21).
- **CA-19 (etapa acesso-e-ajuda; itens 1, 4, 5 e 6 de
  [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decisão do usuário em 2026-12-06):**
  dado o responsável pela organização "Coletivo Travessia", `ORGANIZACAO`, com a sessão ativa,
  quando ele chega a `/cadastro/organizacao` pelo endereço ou pelo botão voltar do navegador (por
  exemplo, voltando à aba "Para uma organização" de RNF-10 / CA-18 aberta antes de entrar), então
  o formulário não aparece em nenhum momento e a tela vai para a página inicial, como em RF-04 /
  CA-13 e CA-14. Para quem está logado, o caminho para cadastrar outra organização é a frase de
  RF-30 / CA-6.

#### RF-04

**Entrar e sair.** Atores: `CIDADAO`, `ORGANIZACAO`, `ADMIN`. Prioridade: essencial.

> Como pessoa cadastrada, quero entrar com e-mail e senha e sair quando terminar, para que só eu
> use a minha conta.

O mecanismo de sessão é definido na Fase 2. Para dificultar a adivinhação de senha, cinco falhas
com o mesmo e-mail em 15 minutos bloqueiam o login desse e-mail por 15 minutos, contados da quinta
falha ([ADR-010](decisoes/ADR-010-limite-de-tentativas-de-login.md),
[RS-04](03-seguranca.md#rs-04)).

- **CA-1:** dado um usuário ativo com e-mail `maria@exemplo.com` e senha `Tsugira#2026a`, quando
  entra com esses dados, então a API responde 200, a resposta não contém a senha nem a data de
  nascimento, e a tela mostra o menu do perfil: "Minhas
  inscrições" para `CIDADAO`, "Minhas oportunidades" para `ORGANIZACAO`, "Administração" para
  `ADMIN`. (Desde 2026-12-05, esses itens ficam nos menus suspensos "Minha conta" e
  "Administração" de [RNF-10](#rnf-10) / CA-17.)
- **CA-2:** dado o mesmo usuário, quando tenta entrar com a senha `errada123`, então a API
  responde 401 e a tela mostra "E-mail ou senha incorretos. Confira os dados e tente de novo."
  (Mensagem alterada no PR 4 para dizer o que fazer, sem revelar se o e-mail existe;
  [RS-03](03-seguranca.md#rs-03).)
- **CA-3:** dado um e-mail que não está cadastrado, quando alguém tenta entrar com ele, então a
  API responde 401 com a mesma mensagem de CA-2 (a resposta não revela se o e-mail existe).
- **CA-4:** dado um usuário desativado pelo `ADMIN` (RF-25), quando tenta entrar com a senha
  correta, então a API responde 401 e ele não entra.
- **CA-5:** dado um usuário que entrou, quando escolhe "Sair", então, enquanto a API não responde,
  o item "Sair" mostra "Saindo...", fica desabilitado e indica carregamento (`aria-busy="true"`),
  e a tela não muda; quando a API confirma a saída, a tela volta à página
  inicial sem o menu do perfil e mostra "Você saiu da sua conta." num aviso passageiro (RNF-10 /
  CA-15), e abrir "Minhas inscrições" leva à tela de login. (Mensagem acrescentada no PR 4; aviso
  passageiro na fatia 2, decisão do usuário em 2026-12-03; "Saindo..." acrescentado na fatia 2,
  decisão do usuário em 2026-12-03, para a pessoa não ir embora achando que saiu.) Quando a saída
  falha, vale o CA-12. **Exceção, só em `/nova-senha`** (etapa acesso-e-ajuda, item 2 de
  [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decisão do usuário em 2026-12-06):
  a saída confirmada pelo botão do aviso dessa tela não leva à página inicial; a tela continua com o link do e-mail
  guardado e mostra o formulário de nova senha (RF-29 / CA-17).
- **CA-6:** dado o usuário `maria@exemplo.com` com cinco tentativas de senha errada em menos de 15
  minutos (relógio fixo), quando tenta entrar pela sexta vez, mesmo com a senha correta
  `Tsugira#2026a`, então a API responde 429 e a tela mostra "Muitas tentativas. Aguarde 15 minutos e
  tente de novo."; e, 15 minutos depois da quinta falha, entrar com a senha correta responde 200.
  Junto da mensagem de bloqueio, a tela mostra o link "Esqueci minha senha" (RF-29 / CA-1; link
  acrescentado na fatia 6).
- **CA-7 (PR 4):** dada a tela de login, quando é exibida, então tem o link "Ainda não tem conta?
  Criar conta", que leva ao cadastro de cidadão.
- **CA-8 (PR 4):** dado um visitante que abre diretamente uma tela protegida (por exemplo, "Minhas
  inscrições") e é levado ao login, quando entra com dados válidos, então vai para essa tela, e não
  para a página inicial; o mesmo vale para o "Inscrever-se" do detalhe de uma oportunidade, que
  volta ao detalhe (RF-16 / CA-1). Quem entra direto pela tela de login vai para a página inicial; e
  um destino que não é endereço do próprio site (no teste, `https://exemplo.org`) é ignorado e
  leva à página inicial. Um destino que é tela de acesso (`/entrar`, `/cadastro`,
  `/cadastro/organizacao`, `/esqueci-minha-senha` ou `/nova-senha`, com ou sem parâmetros depois
  do caminho) também leva à página inicial, no login e no desvio de CA-13 (etapa acesso-e-ajuda,
  item 3 de [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md); no teste, entrar com o
  destino `/cadastro` vai para `/`).
- **CA-9 (PR de senhas):** dada a tela de login, quando é exibida, então o campo "Senha" não tem a
  lista de regras de RF-01 / CA-15 nem o medidor de RF-01 / CA-18; quando a pessoa digita ou cola
  `Tsugirá#2026a` em "Senha", então a tela mostra na hora "A senha não pode ter acentos.", sem
  apagar o caractere (as quatro mensagens e a regra de escolha são as de RF-01 / CA-16); quando a
  pessoa digita ou cola em "Senha" uma senha de 73 caracteres, então a tela mostra na hora "A
  senha pode ter até 72 caracteres.", sem cortar o texto, como em RF-01 / CA-9; com 72, o aviso
  não aparece; enviando com qualquer um dos dois avisos, ele aparece como erro do campo, a API não
  é chamada e nenhuma tentativa é contada. Os avisos aparecem com ícone e cor de alerta, como em
  RF-01 / CA-16. Colar em "Senha" do login é permitido; copiar e recortar, não (RNF-09 / CA-5).
  (PR de senhas, revisto após o teste do usuário em 2026-12-02: aviso imediato de senha longa,
  ícone e cor de alerta.) Pela API, um login cuja senha tem caractere não aceito recebe o mesmo 401 genérico de senha
  errada, sem chegar ao BCrypt, e conta como falha no limite de CA-6, como a senha acima de 72
  bytes ([RS-03](03-seguranca.md#rs-03)): a resposta não revela a regra a quem testa a API.
- **CA-10 (PR de senhas):** dada uma conta criada antes do PR de senhas (no teste, gravada direto
  no banco) com a senha `abcdefg1`, que não tem maiúscula nem símbolo, quando a pessoa entra com
  ela, então a API responde 200: no login, tamanho e composição não são conferidos, só os
  caracteres (CA-9).
  Consequência aceita pelo usuário: uma conta antiga cuja senha tem espaço ou acento (no teste,
  `Tsugirá#2026`, gravada direto no banco) não consegue mais entrar: a tela mostra o aviso de CA-9
  e a API responde o 401 genérico de CA-9. Hoje só contas de teste estão nessa situação; a saída para elas é o
  "Esqueci minha senha" (RF-29, fatia 6).
- **CA-11 (fatia 2; decisão do usuário em 2026-12-03):** dada a tela de login aberta depois de um
  cadastro aceito, com "Conta criada. Entre para continuar." (RF-01 / CA-11) ou "Cadastro recebido.
  Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha
  organização, depois de entrar." (RF-03 / CA-1 e CA-9), quando a pessoa tenta
  entrar com a senha `errada123` e a API responde 401, então a mensagem de cadastro some e a tela
  mostra o erro de CA-2, "E-mail ou senha incorretos. Confira os dados e tente de novo.", com o
  campo "E-mail" ainda preenchido. O mesmo vale para toda recusa do envio pela API ou pela rede
  (429, 5xx, falha de rede) e para a recusa feita só na tela, sem chamar a API: no teste, com
  "Conta criada. Entre para continuar." na tela, enviar com "Senha" vazia mostra o erro junto do
  campo e tira a mensagem de cadastro; com "Entre para ver esta página." (RF-06 / CA-9), enviar
  com "E-mail" vazio ou com `Tsugirá#2026a` em "Senha" (CA-9) tira essa mensagem do mesmo jeito;
  com "Sua sessão terminou por inatividade. Entre de novo para continuar." (ou a variante "...
  para continuar de onde parou.", RF-06 / CA-7), qualquer recusa, da tela ou do servidor, também
  tira o aviso. Uma mensagem de chegada que saiu não volta enquanto a tela estiver aberta; o que
  foi preenchido e guardado antes da sessão vencer (RF-06 / CA-8) continua guardado e volta depois
  de entrar. O bloco de
  conferência do e-mail (RF-01 / CA-14, RF-03 / CA-10) continua, porque ajuda a notar um e-mail
  digitado errado no cadastro. (Alterado na Fase 6, item 6 de
  [`cenarios/fase-6.md`](cenarios/fase-6.md), decisão do usuário em 2026-12-06, pelo critério 2
  da skill `criterios-do-andre`; antes, a recusa feita só na tela não tirava a mensagem, e o
  critério não citava "Entre para ver esta página." nem o aviso de sessão expirada.)
- **CA-12 (fatia 2; decisão do usuário em 2026-12-03):** dado um usuário que entrou, quando escolhe
  "Sair" e a requisição de saída falha (no teste, falha de rede e, em outro caso, resposta 500 da
  API e, num terceiro, sem resposta em 20 s, RNF-10 / CA-16), então "Saindo..." volta a "Sair",
  a tela não mostra "Você saiu da sua conta." e mostra, num aviso fixo de erro, que não
  fecha sozinho (RNF-10 / CA-15), "Sua conta continua aberta neste computador. Tente de novo ou
  peça ajuda a quem cuida do espaço. A sessão se encerra sozinha em até 30 minutos." com o botão
  "Tentar de novo"; o usuário continua logado na tela, com o menu do perfil
  visível, até a API confirmar a saída. O aviso não sugere fechar o navegador, que não encerra a
  sessão. Quando a pessoa aciona "Tentar de novo", o botão fica
  desabilitado e indica carregamento (`aria-busy="true"`) até o novo pedido terminar, como em
  RNF-09 / CA-2; se o novo pedido falha, o aviso de erro continua; se dá certo, a tela segue como
  no CA-5: o menu do perfil some e aparece o aviso passageiro "Você saiu da sua conta.". Dado o
  aviso de erro aberto, quando a pessoa navega para outra tela (no teste, abre "Minhas
  inscrições"), então o aviso **continua visível** na nova tela, com o "Tentar de novo", e a pessoa
  continua logada; ele só sai quando a saída dá certo (por "Tentar de novo" ou por "Sair" no menu)
  ou quando a sessão vence e a tela vai para o login de RF-06 / CA-7. (Texto e permanência
  alterados na fatia 2, decisão do usuário em 2026-12-03, item 1 de
  [`cenarios/fatia-2.md`](cenarios/fatia-2.md): antes, "Não foi possível sair agora. Verifique sua
  conexão e tente de novo.", e navegar descartava o aviso.)

Os critérios CA-13 e CA-14 vêm dos itens 1, 3, 4 e 5 de
[`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decididos pelo usuário em 2026-12-06,
e são construídos na etapa acesso-e-ajuda. Valem para as quatro telas de acesso: login (este
requisito), cadastro de cidadão (RF-01 / CA-23), cadastro de organização (RF-03 / CA-19) e
"Esqueci minha senha" (RF-29 / CA-15). `/nova-senha` tem regra própria (RF-29 / CA-16 e CA-17).

- **CA-13 (telas de acesso com sessão ativa; itens 3 e 4):** dada Maria, `CIDADAO`, com a sessão
  ativa, quando ela chega a `/entrar`, `/cadastro`, `/cadastro/organizacao` ou
  `/esqueci-minha-senha`, uma de cada vez, pelo endereço, por um link ou pelo botão voltar do
  navegador, então o formulário da tela não aparece e a tela vai para o destino de retorno guardado
  no estado da navegação, conferido pela mesma regra do login (CA-8,
  [RS-43](03-seguranca.md#rs-43)), ou para a página inicial quando não há destino; a ida troca a
  entrada do histórico, sem acrescentar uma; o foco vai para o título principal do destino, como
  depois do login (RNF-10 / CA-4); e nenhuma mensagem guardada para a tela de acesso aparece no
  destino. No teste: `/entrar` sem destino vai para `/`; com o destino `/minhas-inscricoes`, para
  "Minhas inscrições", com o foco no título dela; com o destino `//exemplo.com`, `https://exemplo.org`
  ou uma tela de acesso (`/cadastro`, `/nova-senha`), para `/`, sem laço; o destino escrito no
  endereço (`/entrar?destino=/minhas-inscricoes`) é ignorado e leva a `/`; `/entrar` com
  "Conta criada. Entre para continuar." e o destino `/minhas-inscricoes` no estado abre "Minhas
  inscrições" sem essa mensagem; com o histórico `/ajuda`, `/cadastro` e `/oportunidades` (a
  atual), o primeiro "Voltar" do navegador mostra a página inicial, sem que o cadastro apareça, e o
  segundo mostra `/ajuda`. O mesmo vale para `ORGANIZACAO` e `ADMIN`. A conferência usa a sessão
  que a tela já conhece: a sessão vencida no servidor, ou encerrada em outra aba, sem que a tela
  saiba ainda é risco residual registrado em [`03-seguranca.md`](03-seguranca.md) (item 13).
- **CA-14 (sessão que acaba de mudar e sessão ainda desconhecida; itens 1 e 5):** dada Maria em
  "Minhas inscrições" com a sessão vencida, quando a próxima requisição responde 401 (RF-06 /
  CA-7), então a tela de login aparece com "Sua sessão terminou por inatividade. Entre de novo para
  continuar." e não é desviada, nem no instante em que a tela ainda tem Maria como logada: o desvio
  de CA-13 não age quando a navegação traz a marca de sessão expirada. Dado o visitante que chegou
  ao login pelo "Inscrever-se" do detalhe de "Curso gratuito de informática básica" (CA-8), quando
  entra com dados válidos, então volta ao detalhe, e não à página inicial: o desvio não se antecipa
  à navegação do próprio login. Dada a consulta da sessão ainda sem resposta (RNF-10 / CA-2),
  quando qualquer uma das quatro telas abre, então mostra só "Carregando...", anunciado por leitor
  de tela, com a aba "Carregando · Tsugira" (RNF-10 / CA-14) e sem nenhum campo; quando a consulta
  responde sem sessão, o formulário aparece; com sessão, vale CA-13.

#### RF-05

**Consultar e editar os próprios dados.** Atores: `CIDADAO`, `ORGANIZACAO`, `ADMIN`. Prioridade:
importante.

> Como pessoa cadastrada, quero ver e corrigir meus dados e trocar minha senha, para manter a
> conta correta e segura.

São editáveis o `nome` e a `senha`. O `email` e a `dataNascimento` não mudam depois do cadastro.
A exclusão da conta é o [RF-27](#rf-27).

- **CA-1:** dado um usuário que entrou, quando abre "Meus dados", então a API responde 200 com
  nome, e-mail, data de nascimento e perfil, sem a senha.
- **CA-2:** dado o nome "Maria Souza", quando a pessoa o altera para "Maria Souza Lima", então a
  API responde 200 e a tela mostra "Dados atualizados."
- **CA-3:** dada a senha atual `Tsugira#2026a`, quando a pessoa informa a senha atual correta e a
  nova senha `Travessia#2027`, então a troca é aceita, entrar com a nova senha responde 200 e
  entrar com a antiga responde 401.
- **CA-4:** dada uma troca de senha com a senha atual errada, quando é enviada, então a API
  responde 400 com "Senha atual incorreta." e a senha não muda.
- **CA-5:** dada uma requisição de edição que tenta alterar `email` ou `dataNascimento`, quando é
  enviada, então esses dois valores continuam iguais; na tela, os dois campos são somente
  leitura.
- **CA-6:** dado um visitante sem login, quando pede os próprios dados, então a API responde 401.
- **CA-7 (fatia 6):** dado o formulário de troca de senha, quando é exibido, então tem os campos
  "Senha atual", "Nova senha" e "Confirmar nova senha"; "Nova senha" segue RF-01 / CA-9: não tem
  dica em texto, e a lista de regras de RF-01 / CA-15 vem da mesma fonte que a do cadastro (se a
  regra "Senha" mudar, muda igual no cadastro, aqui e em RF-29 / CA-10); com `Travessia#2027` em "Nova senha" e
  `Travessia#2028` em "Confirmar nova senha", a tela mostra "As senhas ainda não são iguais." com
  a conferência de RF-01 / CA-12 (ao sair do campo ou no mesmo tamanho, anúncio `polite`) e, ao
  enviar, a API não é chamada e a senha não muda. (Mensagem alterada no PR de senhas. PR de
  senhas, revisto após o teste do usuário em 2026-12-02: sem dica em texto, como no cadastro.)
- **CA-8 (fatia 6):** dada Maria com sessões abertas em dois navegadores, A e B, quando troca a
  senha em "Meus dados" no navegador A (CA-3), então a API responde 200 e as **outras** sessões
  são encerradas ([RS-40](03-seguranca.md#rs-40), PL-2): no navegador A, a pessoa continua logada
  (a própria resposta da troca traz a sessão nova) e a tela mostra "Senha alterada."; no navegador
  B, a próxima ação responde 401 e a tela mostra "Sua sessão terminou por inatividade. Entre de
  novo para continuar." (RF-06 / CA-7). A redefinição pelo "Esqueci minha senha" continua sem abrir sessão (RF-29 / CA-4,
  [RS-39](03-seguranca.md#rs-39)).
- **CA-9 (fatia 6; critério registrado no PR de senhas):** dado o formulário de troca de senha,
  quando é exibido, então "Nova senha" tem o conjunto completo do cadastro: desde o início, a
  lista de regras de RF-01 / CA-15, marcada em tempo real, os avisos imediatos de caracteres de
  RF-01 / CA-16, sem apagar o caractere, o aviso imediato de senha longa de RF-01 / CA-9 e o
  medidor de força de RF-01 / CA-18, com o motivo de RF-01 / CA-20 (aviso de senha longa e motivo
  acrescentados no PR de senhas, revisto após o teste do usuário em 2026-12-02). Como a troca não
  tem campos de nome e e-mail, o medidor trata como palavras fracas o nome e o e-mail da conta
  que a tela já tem pela sessão (nome inteiro, cada parte do nome, e-mail e a parte antes do `@`,
  como em RF-01 / CA-18): no teste, com a conta "Maria Souza" e `maria@exemplo.com`, o medidor
  recebe `Maria Souza`, `Maria`, `Souza`, `maria@exemplo.com` e `maria`. "Senha atual", que
  só confere a senha existente, não tem lista nem medidor e mostra só os avisos imediatos de
  caracteres e de senha longa, como o login (RF-04 / CA-9): com `Tsugirá#2026a` em "Senha atual",
  a tela mostra na hora "A senha não pode ter acentos."; com 73 caracteres, mostra na hora "A
  senha pode ter até 72 caracteres.", sem cortar o texto (com 72, nenhum aviso); ao enviar com
  qualquer um dos dois avisos, ele aparece como erro do campo e a API não é chamada; pela API, uma
  senha atual com caractere não aceito ou com mais de 72 caracteres recebe a mesma resposta da
  senha atual errada (CA-4). (Dados da conta no medidor e aviso de senha longa em "Senha atual"
  acrescentados no PR de senhas, revisto após o teste do usuário em 2026-12-02.) Com a senha atual correta e a nova senha `Travessia2027` (sem símbolo), ao enviar, a
  tela mostra junto a "Nova senha" "A senha deve ter pelo menos uma letra maiúscula, uma
  minúscula, um número e um símbolo." e a API não é chamada. Enviadas direto à API, uma de cada
  vez, as novas senhas `Travessia2027`, `travessia#2027` (sem maiúscula), `Travessiá#2027` e uma
  de 73 caracteres que cumpre as demais regras, ela responde 400 indicando o campo da nova senha,
  com as mensagens de RF-01 / CA-7 e CA-16 ("A senha deve ter pelo menos uma letra maiúscula, uma
  minúscula, um número e um símbolo." nas duas primeiras, "A senha não pode ter acentos." e "A
  senha pode ter até 72 caracteres."), e a senha não muda. (Maiúscula e minúscula obrigatórias
  decididas pelo usuário em 2026-12-02.)
- **CA-10 (fatia 6; critério registrado no PR de senhas):** vale na troca o critério de RF-01 /
  CA-19, "Senha vazada/comum (HIBP por k-anonymity) e reuso da própria senha geram AVISO, não
  bloqueio.": dada uma nova senha que o serviço Pwned Passwords (simulado no teste) informa como
  vazada, quando a pessoa a digita em "Nova senha", então a consulta segue o momento e as regras
  de RF-01 / CA-19 (só com a regra "Senha" cumprida; 500 ms depois da última alteração ou, na
  hora, ao sair do campo; cada senha no máximo uma vez com resposta do serviço, e no máximo uma nova
  tentativa depois de falha; resultado guardado e mostrado de novo sem nova consulta), e a tela mostra o
  balão de RF-01 / CA-19 logo abaixo de "Nova senha" e acima da lista de regras, com a seta, o
  ícone, o texto "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.",
  `aria-describedby` e `aria-live="polite"`, sem o motivo do medidor de RF-01 / CA-20; a troca não
  é bloqueada (200); sem resposta do serviço (503) ou com falha da consulta, nenhum balão
  aparece, a senha é consultada de novo no máximo uma vez, como em RF-01 / CA-19, e a troca segue
  (200). No teste, digitando `Senha123@x` em "Nova senha" e parando, depois de
  500 ms há 1 consulta e o balão; saindo do campo em seguida, continua 1. "Senha atual" não é
  consultada. (Momento da consulta e balão revistos pelo usuário em 2026-12-02, no PR de senhas.) Dada
  a senha atual `Tsugira#2026a`, quando a pessoa informa a mesma `Tsugira#2026a` como nova senha,
  então a tela mostra "A nova senha é igual à atual. Você pode mantê-la, mas é mais seguro
  escolher outra." e a troca não é bloqueada: a API responde 200 e entrar com `Tsugira#2026a`
  continua respondendo 200.

Os critérios CA-11 a CA-13 vêm dos itens 6, 20 e 29 de
[`cenarios/fatia-6.md`](cenarios/fatia-6.md), decididos pelo usuário em 2026-12-04, e são
construídos na fatia 6.

- **CA-11 (três formulários numa página; item 20):** dada Maria, `CIDADAO`, em "Meus dados", quando
  a página é exibida, então ela tem, nesta ordem, o formulário dos dados (nome, e-mail e data de
  nascimento), o de troca de senha e, separada no fim, a seção de título "Excluir conta", com o
  botão "Excluir minha conta" (RF-27 / CA-1); para o `ADMIN`, a seção "Excluir conta" não aparece
  (RF-27 / CA-7). Cada resultado aparece junto do botão do próprio formulário: o sucesso, num
  aviso passageiro (RNF-10 / CA-15), "Dados atualizados." junto de "Salvar" e "Senha alterada."
  junto do botão da troca; o erro de envio, junto do mesmo botão; o erro de campo (400), junto do
  campo. Nenhuma mensagem de um formulário aparece no outro. Depois da troca aceita (CA-3), "Senha
  atual", "Nova senha" e "Confirmar nova senha" ficam vazios.
- **CA-12 (e-mail somente leitura; item 29; alterado na Fase 6, item 4 de
  [`cenarios/fase-6.md`](cenarios/fase-6.md)):** dado o campo "E-mail" de "Meus dados", somente
  leitura (CA-5), quando é exibido para `CIDADAO` ou `ORGANIZACAO`, então tem a dica "O e-mail não
  pode ser trocado. Se estiver errado, veja o que fazer na Ajuda.", com "veja o que fazer na Ajuda"
  como link para `/ajuda#email-ou-data-errados`, o caso "Cadastrei o e-mail ou a data de
  nascimento errados" de RF-32, ligada ao campo por `aria-describedby`. Do mesmo modo, a "Data de
  nascimento", somente leitura (CA-5), tem a dica "A data de nascimento não pode ser trocada. Se
  estiver errada, veja o que fazer na Ajuda.", com o mesmo link, ligada ao campo por
  `aria-describedby`. Quando a pessoa escolhe o link, a Ajuda abre com esse caso à vista e o foco
  no título dele (`tabindex="-1"`, sem contorno, critério 15 da skill `criterios-do-andre`), também
  quando a sessão ainda está sendo consultada e o caso só aparece depois (RF-32 / CA-6): o foco vai
  ao título quando ele aparece. Para o `ADMIN`, as duas dicas não têm link e não citam a Ajuda, que
  não tem esse caso para ele: "O e-mail do administrador é definido na instalação e não pode ser
  trocado aqui." e "A data de nascimento do administrador é definida na instalação e não pode ser
  trocada aqui.". No teste: com `CIDADAO`, escolher o link da dica do e-mail abre `/ajuda`, e o
  elemento com o foco é o título "Cadastrei o e-mail ou a data de nascimento errados"; com o
  `ADMIN`, a dica do e-mail tem o texto acima e nenhum link. (Dica da data de nascimento
  acrescentada na 1ª rodada do portão de qualidade da fatia 6. Na Fase 6, decisão do usuário em
  2026-12-06, as dicas passaram a levar direto ao caso, porque o link para o topo da Ajuda
  deixava a pessoa procurar numa página longa, e o `ADMIN` ganhou dicas próprias; antes, "O e-mail
  não pode ser trocado. Se estiver errado, veja a página Ajuda." e "A data de nascimento não pode
  ser trocada. Se estiver errada, veja a página Ajuda.", com "Ajuda" como link para `/ajuda`, para
  todos os perfis.)
- **CA-13 (troca sem confirmação; item 6):** dada a troca de CA-3 enviada, quando a rede cai ou a
  API não responde em 20 s (RNF-10 / CA-16), então, no lugar da falha de rede de RNF-10 / CA-16,
  aparece junto do botão da troca o aviso fixo "Não sabemos se a senha foi alterada. Na próxima vez
  que entrar, tente primeiro a nova senha. Se não der certo, use a anterior.", que recebe o foco;
  o botão volta a ficar disponível e os campos de senha ficam vazios, para a pessoa não reenviar
  sem saber o resultado (como o aviso "Não sabemos..." de RF-19 / CA-12).

#### RF-06

**Acesso por perfil e por dono do registro.** Atores: todos. Prioridade: essencial.

> Como pessoa que usa a plataforma, quero que cada um só consiga ver e alterar o que é seu, para
> que meus dados e meus registros fiquem protegidos.

A tabela diz quem pode fazer o quê. "Dona" e "dono" significam que a operação só vale para os
registros do próprio usuário. O detalhamento técnico é da Fase 2.

| Operação | Visitante | `CIDADAO` | `ORGANIZACAO` | `ADMIN` |
|---|---|---|---|---|
| Buscar e ver oportunidades, categorias e indicadores | sim | sim | sim | sim |
| Cadastrar-se | sim | — | — | — |
| Pedir um link e criar uma nova senha (RF-29) | sim (para a própria conta) | — | — | — |
| Ver e editar os próprios dados | não | sim | sim | sim |
| Excluir a própria conta (RF-27) | não | sim | sim | não |
| Criar, editar e remover `Categoria` | não | não | não | sim |
| Ver e editar o perfil da `Organizacao` | não | não | dona | não |
| Listar, aprovar e rejeitar `Organizacao` | não | não | não | sim |
| Criar `Oportunidade` | não | não | aprovada | não |
| Listar as próprias, editar e remover `Oportunidade` | não | não | dona | só remover (RF-18) |
| Criar, listar as próprias, editar a mensagem e cancelar `Inscricao` | não | dono | não | não |
| Listar as inscrições de uma oportunidade e alterar o status | não | não | dona da oportunidade, aprovada | não |
| Listar, desativar e reativar `Usuario` | não | não | não | sim |
| Denunciar oportunidade e consultar se já denunciou (RF-31, desejável) | não | sim | não | não |
| Listar e decidir denúncias (RF-31, desejável) | não | não | não | sim |

- **CA-1:** dado um visitante sem login, quando chama uma operação protegida (por exemplo, criar
  uma inscrição), então a API responde 401 e a tela leva ao login.
- **CA-2:** dado um `CIDADAO` que entrou, quando tenta criar uma oportunidade, então a API
  responde 403 e nada é criado.
- **CA-3:** dada uma `ORGANIZACAO` aprovada, quando tenta criar uma categoria, então a API
  responde 403 e nada é criado.
- **CA-4:** dadas as organizações aprovadas A e B, quando A tenta editar ou remover uma
  oportunidade de B, então a API responde 403 e a oportunidade não muda.
- **CA-5:** dados os cidadãos Maria e João, quando Maria tenta editar ou cancelar uma inscrição
  de João, então a API responde 403 e a inscrição não muda.
- **CA-6:** dado um `CIDADAO` que entrou, quando olha o menu, então não vê "Minhas oportunidades"
  nem "Administração"; e, quando abre diretamente o endereço de uma página de administração,
  então a tela mostra o título principal (`h1`) "Sem permissão", que recebe o foco
  (`tabindex="-1"`, sem contorno, RNF-10 / CA-4), e logo abaixo "Esta página é de outro tipo de
  conta." seguido do link "Ir para a página inicial", que leva a `/`; a aba continua "Sem
  permissão · Tsugira" (RNF-10 / CA-14). (Título e foco acrescentados na Fase 6, item 7 de
  [`cenarios/fase-6.md`](cenarios/fase-6.md), decisão do usuário em 2026-12-06: sem `h1`, o foco
  ficava no `body` e o leitor de tela não anunciava a tela; antes, só o texto. Alterado na Fase 6,
  `/gate`: o texto "Você não tem permissão para acessar esta página." repetia o título e não
  dizia o que fazer; passou a "Esta página é de outro tipo de conta." com o link para a página
  inicial.)
- **CA-7 (PR 4):** dado um `CIDADAO` que entrou e está em uma tela protegida (por exemplo, "Minhas
  inscrições") com a sessão vencida, quando a próxima requisição à API responde 401, então a tela
  vai para o login com a mensagem "Sua sessão terminou por inatividade. Entre de novo para
  continuar.", o menu volta ao de visitante e, ao entrar de novo, a pessoa volta à tela em que
  estava (RF-04 / CA-8). Quando há o que foi preenchido guardado (CA-8), a mensagem do login é "Sua
  sessão terminou por inatividade. Entre de novo para continuar de onde parou."; sem nada
  guardado, continua "Sua sessão terminou por inatividade. Entre de novo para continuar.". Não há
  renovação automática da sessão. O 401 do próprio login (RF-04 / CA-2) e o de quem nunca entrou
  (CA-1) não mostram essa mensagem. **Nota (decisão do usuário em 2026-12-05, PR #28):** o aviso é
  informativo, não de erro: `role="status"`, sem o "!" de erro, fixo (não some sozinho) e no
  próprio espaço acima do cartão de login, sem sobrepor nada; troca o texto anterior "Sua sessão
  expirou. Entre de novo." (e a variante "... Entre de novo para continuar de onde parou.").
  Qualquer recusa do login, da tela ou do servidor, tira esse aviso, como os outros avisos de
  chegada (RF-04 / CA-11; alterado na Fase 6, item 6 de
  [`cenarios/fase-6.md`](cenarios/fase-6.md); antes, o aviso ficava junto dos erros).
- **CA-8 (PR 4; o mecanismo nasce no PR 4 e cada formulário que exige login o segue na sua
  fatia):** dada Maria, logada, em "Meus dados" com o nome alterado para "Maria Souza Lima" e
  `Tsugira#2026a` digitada em "Senha atual" da troca de senha, e a sessão vencida, quando ela salva
  o nome e a API responde 401, então a ida para o login de CA-7 não abre a janela "Sair sem salvar?" de
  RNF-10 / CA-7; depois de Maria entrar de novo com a mesma conta, a tela volta a "Meus dados" com
  "Maria Souza Lima" no campo do nome, todos os campos de senha vazios, nada enviado sozinho e a
  mensagem "Mantivemos o que você tinha preenchido. Confira e envie de novo."; se quem entra é
  outra conta, o que foi preenchido é descartado e nenhum valor de Maria aparece. O que foi
  preenchido fica só na memória da página, nunca em `localStorage` nem em `sessionStorage`
  ([RS-07](03-seguranca.md#rs-07)): recarregar ou fechar a aba antes de entrar de novo o perde.
  Campo de senha nunca é guardado. Vale para todo formulário de RNF-10 / CA-7 que exige login.
- **CA-9 (fatia 2; decisão do usuário em 2026-12-03):** dado um visitante sem sessão que abre
  diretamente o endereço de uma tela protegida (por exemplo, "Minha organização") e é levado ao
  login (RF-04 / CA-8), quando a tela de login é exibida, então mostra a mensagem exata "Entre para
  ver esta página."; dado quem abre a tela de login diretamente (pelo menu "Entrar" ou pelo
  endereço), então essa mensagem não aparece. A ida ao login por sessão expirada (CA-7) mostra só a
  mensagem de CA-7, não esta. (Fase 6, item 7 de [`cenarios/fase-6.md`](cenarios/fase-6.md),
  decisão do usuário em 2026-12-06:) na chegada ao login desviada da tela protegida, o foco vai
  para o título principal da tela de login (`tabindex="-1"`, sem contorno, RNF-10 / CA-4), e a
  mensagem "Entre para ver esta página." vem logo depois dele na leitura. Só esse desvio muda: a
  chegada depois do cadastro continua com o foco em "Senha" (RF-01 / CA-11), e a chegada por
  sessão expirada (CA-7) continua como está. No teste, as três chegadas são conferidas: desviada
  de "Minhas inscrições", o elemento com o foco é o `h1` da tela de login; depois do cadastro, é
  o campo "Senha"; por sessão expirada, não é o `h1`. (Antes, nesse desvio, o foco ficava no
  `body`.)

### Organizações

#### RF-07

**Consultar e editar o perfil da própria organização.** Ator: `ORGANIZACAO`. Prioridade:
importante.

> Como responsável por uma organização, quero ver a situação do meu cadastro e corrigir os dados
> da organização, para conseguir a aprovação e manter as informações atualizadas.

Depois que a organização é aprovada, o `nome` não muda; os demais campos continuam editáveis sem
nova análise. Enquanto ela está `PENDENTE` ou `REJEITADA`, o nome é editável, porque ainda vai
passar pela análise. A razão é o risco de uma organização aprovada passar a se apresentar com o
nome de outra ([seção 5.1 de `03-seguranca.md`](03-seguranca.md#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada);
ver P-7).

- **CA-1:** dada uma organização `REJEITADA` com o motivo "Descrição insuficiente para a
  análise.", quando o responsável abre o perfil da organização, então vê nome, descrição, cidade,
  UF, link, o status "Rejeitada" e o motivo.
- **CA-2:** dada uma organização `APROVADA`, quando o responsável altera a descrição para um
  texto válido, então a API responde 200 e o status continua `APROVADA`.
- **CA-3:** dada uma organização `REJEITADA`, quando o responsável corrige os dados e salva,
  então a API responde 200, o status volta para `PENDENTE` e a tela mostra "Dados enviados para
  nova análise. Você poderá publicar oportunidades depois da aprovação." (Fatia 2; decisão do
  usuário em 2026-12-03, item 19 de [`cenarios/fatia-2.md`](cenarios/fatia-2.md):) enquanto a
  organização está `REJEITADA`, o botão de envio do perfil se chama "Salvar e pedir nova análise"
  (com `PENDENTE` ou `APROVADA`, "Salvar"); depois de salvar, "Dados enviados para nova análise.
  Você poderá publicar oportunidades depois da aprovação." aparece num aviso fixo junto do botão,
  logo abaixo dele, que não fecha sozinho e recebe o foco (RNF-10 / CA-4), no lugar do aviso
  passageiro de RNF-10 / CA-15, porque orienta o próximo passo; o status mostrado passa a
  "Pendente", o botão volta a "Salvar" e o aviso continua até a pessoa sair da tela ou salvar de
  novo. Enquanto esse aviso está na tela, o aviso de situação do topo, "Sua organização está em
  análise…" (RF-11 / CA-9), não aparece, para não haver duas mensagens dizendo a mesma coisa; ao
  recarregar a página, volta só o aviso de situação do topo. (Posição, texto e aviso único:
  ajuste do /gate da fatia 2, 2026-12-03.)
- **CA-4:** dada uma edição com o nome vazio, quando é enviada, então a API responde 400 e nada
  muda.
- **CA-5:** dada uma organização `PENDENTE`, quando o responsável envia uma edição que tenta
  definir o status como `APROVADA`, então o status continua `PENDENTE`.
- **CA-6:** dada a organização `APROVADA` "Coletivo Travessia", quando o responsável envia uma
  edição com o nome "Associação Nova Aurora" e uma descrição nova válida, então a API responde
  400 com "O nome não pode ser alterado depois da aprovação." no campo `nome` e nada muda (nem o
  nome, nem a descrição); enviar o próprio nome "Coletivo Travessia" não é alteração e segue
  CA-2. (Fatia 4; item 6 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md):) a comparação usa a
  chave do vocabulário, depois da normalização: enviar "COLETIVO TRAVÉSSIA" ou "Coletivo
  Travessia" com U+200B também não é alteração, segue CA-2 e o nome gravado continua "Coletivo
  Travessia". Na tela, enquanto a organização está `APROVADA`, o campo do nome aparece bloqueado, com a
  explicação "O nome não pode ser alterado depois da aprovação." junto dele.
- **CA-7 (fatia 6; [ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), corte
  mínimo; [RS-52](03-seguranca.md#rs-52); decisão "CNPJ" de
  [`cenarios/fatia-6.md`](cenarios/fatia-6.md)):** dada a organização "Coletivo Travessia" com o
  CNPJ `11222333000181`, quando o responsável abre o perfil, então a API devolve o CNPJ e o campo
  "CNPJ (opcional)" mostra `11.222.333/0001-81`, com a dica e a validação de RF-03 / CA-14; o campo
  é editável em qualquer status. Trocar por `12.ABC.345/01DE-35` grava `12ABC34501DE35`; apagar o
  campo e salvar deixa a organização sem CNPJ; `11.222.333/0001-82` recebe 400 com a mensagem de
  RF-03 / CA-14 e nada muda. Com a organização `APROVADA`, trocar o CNPJ segue CA-2: o status
  continua `APROVADA` (P-7), "editada em" muda (RF-08 / CA-24) e, se as oportunidades dela tinham
  o selo "CNPJ verificado", ele sai na hora (RF-16 / CA-14), porque o número conferido não é mais o
  gravado. Com a organização `REJEITADA`, trocar o CNPJ é uma correção e segue CA-3. Nenhum outro
  perfil recebe o CNPJ por este perfil nem pela busca (RF-16 / CA-15).

Os critérios CA-8 e CA-9 vêm dos itens 10 e 11 de
[`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md), decididos pelo usuário em 2026-12-06. A
correção da cidade usa a mesma edição do perfil (`PUT` que já existe); não há operação só para
corrigir a cidade.

- **CA-8 (cidade conferida na edição; item 10):** dada a organização `APROVADA` "Coletivo
  Travessia" com a cidade "Recife" e o código `2611606`, quando o responsável abre o perfil, então
  os campos "Estado (UF)" e "Cidade" seguem RF-03 / CA-17 e CA-18, já com "Pernambuco (PE)" e
  "Recife"; salvar com a cidade "Olinda" grava "Olinda" e `2609600` (200; o status continua
  `APROVADA` e "editada em" muda, como em CA-2); com "Ceilândia" e UF `PE`, ou com a UF trocada
  para `SP` mantendo "Recife", a API responde 400 com "Escolha uma cidade da lista." no campo
  `cidade` e nada muda. Dada a organização com dado antigo, cidade "Recif", UF `PE` e sem código
  (sinalizada), quando o responsável muda só a descrição e envia "Recif" e `PE` como estavam (ou
  "RECIF"), então a API responde 200, a cidade continua "Recif", sem código, e a marca
  `cidadeForaDaLista` continua `true`; quando envia a cidade "Recife", então grava "Recife" com
  `2611606` e a marca passa a `false`; quando envia "Recif" com a UF `SP`, então responde 400 com
  "Escolha uma cidade da lista." e nada muda. Com a organização `REJEITADA`, corrigir a cidade é
  uma correção e segue CA-3.
- **CA-9 (aviso da cidade fora da lista para a dona; item 11):** dada a organização sinalizada de
  CA-8, quando o responsável abre "Minha organização", então a resposta da API traz
  `cidadeForaDaLista: true` e a tela mostra, abaixo dos avisos de situação, o aviso fixo (`Alert`)
  "A cidade da sua organização não está na lista de cidades do IBGE. Escolha a cidade na lista e
  salve." e, junto do campo "Cidade", desde a abertura e ligado como descrição acessível, só
  "Cidade fora da lista do IBGE." (o que fazer fica no aviso do topo: uma mensagem só); o campo
  abre com o texto gravado, "Recif", nada é trocado sozinho, e sair da tela sem mexer em nada não
  pergunta "Sair sem salvar?". Na tela, a cidade é comparada com a carregada pela chave de
  comparação, como no servidor (CA-8): "Recif " ou "RECIF" com `PE` não é mudança e não passa pela
  lista; trocar a UF mantendo "Recif" mostra "Essa cidade não fica nesse estado. Escolha uma
  cidade da lista." (RF-03 / CA-18); quando cidade e UF voltam ao valor carregado, o erro do campo
  sai. Depois de salvar com uma cidade da lista, os dois avisos somem. (Rodada 1 do /gate da etapa
  cidade-ibge, 2026-12-06; antes, o aviso do campo era "Cidade fora da lista do IBGE. Escolha uma
  cidade da lista.".) Dada uma organização com código, a
  marca é `false` e nenhum dos avisos aparece. Nenhum texto diz que a cidade foi "verificada".

#### RF-08

**Aprovar ou rejeitar organizações.** Ator: `ADMIN`. Prioridade: essencial.

> Como administrador, quero analisar cada organização antes de ela publicar, para proteger um
> público vulnerável contra golpes e contra conteúdo fora das regras do edital.

Desde a fatia 6, o `ADMIN` aprova só organização `PENDENTE` e rejeita organização `PENDENTE` ou
`APROVADA`; organização `REJEITADA` não tem ação e só é consultada, até a própria organização
corrigir os dados e voltar a `PENDENTE` (RF-07 / CA-3). Rejeitar uma `APROVADA` continua sendo o
jeito de tirar todas as oportunidades dela do ar de uma vez (CA-34 e CA-35; item 1 de
[`cenarios/fatia-6.md`](cenarios/fatia-6.md), decisão do usuário em 2026-12-04; antes, o `ADMIN`
aprovava ou rejeitava em qualquer status). A rejeição exige um motivo de 10 a 500 caracteres. A aprovação exige marcar
pelo menos um item conferido, da lista "Conferência da aprovação" do
[vocabulário](#vocabulário-do-domínio), e escrever uma observação de 10 a 500 caracteres, contados
sem os espaços do começo e do fim, que também não são gravados (como no nome, RF-01 / CA-21). Toda
aprovação e toda rejeição acrescenta um registro a um histórico de decisões da organização, com a
decisão, a data e a hora e o autor, mais as conferências e a observação (aprovação) ou o motivo
(rejeição). Nenhum registro é alterado, sobrescrito nem apagado. O histórico é visível só ao
`ADMIN`, só para leitura, da decisão mais recente para a mais antiga (CA-17 e CA-18). (Fatia 2;
decisão do usuário em 2026-12-03, para que a aprovação tenha registro para auditoria. Antes, aprovar
não pedia conferências nem observação, e o histórico não tinha tela nem endpoint,
[RS-15](03-seguranca.md#rs-15).)

Pelos riscos de [`cenarios/fatia-2.md`](cenarios/fatia-2.md), decididos pelo usuário em
2026-12-03, cada registro do histórico guarda também uma cópia do nome, da descrição, da cidade,
da UF e do link da organização naquele momento, e a organização guarda a data da última edição
(CA-24); a aprovação leva a versão dos dados que o `ADMIN` viu, e o servidor recusa a aprovação
quando os dados mudaram (CA-23); a janela de aprovação mostra o que o `ADMIN` precisa para
conferir (CA-20 a CA-22 e CA-25); e o histórico de uma organização cujo responsável excluiu a
conta continua acessível ao `ADMIN` (CA-33). A cópia é da organização, não do responsável: não
guarda nome, e-mail nem outro dado pessoal dele.

- **CA-1:** dadas duas organizações `PENDENTE` e uma `APROVADA`, quando o `ADMIN` lista as
  organizações com o filtro de status `PENDENTE`, então recebe exatamente as duas pendentes, com
  nome, descrição, cidade, UF, link e data de cadastro.
- **CA-2 (alterado na fatia 2):** dada uma organização `PENDENTE`, quando o `ADMIN` a aprova
  marcando "Contato confirmado" (`conferencias` com `CONTATO`) e com a `observacao` "Telefone e
  e-mail conferidos com a coordenadora.", e com a versão dos dados que a janela de aprovação recebeu
  (consulta de análise; CA-23), então a API responde 200, o status passa a `APROVADA` e
  a organização consegue criar oportunidades (RF-11 / CA-1). (Decisão do usuário em 2026-12-03:
  antes, aprovar não pedia conferências nem observação; a versão foi acrescentada no mesmo dia,
  item 3 de [`cenarios/fatia-2.md`](cenarios/fatia-2.md).)
- **CA-3:** dada uma organização `PENDENTE`, quando o `ADMIN` a rejeita sem informar o motivo,
  então a API responde 400 com "Informe o motivo da rejeição." e o status não muda.
- **CA-4:** dada uma organização `PENDENTE`, quando o `ADMIN` a rejeita com o motivo "Atuação
  fora do escopo da plataforma.", então o status passa a `REJEITADA` e o responsável vê esse
  motivo no perfil (RF-07 / CA-1).
- **CA-5:** dada uma organização `APROVADA` com uma oportunidade aberta, quando o `ADMIN` a
  rejeita, então a oportunidade deixa de aparecer na busca pública (RF-15) e o detalhe dela
  responde 404.
- **CA-6:** dado um usuário que não é `ADMIN`, quando tenta listar, aprovar ou rejeitar
  organizações, então a API responde 403.
- **CA-7:** dado um identificador de organização que não existe, quando o `ADMIN` tenta aprová-la
  com conferências e observação válidas (CA-2), então a API responde 404.
- **CA-8:** dada uma organização `PENDENTE` e o relógio fixo em 2026-12-01, quando o `ADMIN` a
  aprova (com as conferências e a observação de CA-2), depois a rejeita com o motivo "Atuação fora
  do escopo da plataforma.", a organização corrige os dados e volta a `PENDENTE` (RF-07 / CA-3) e
  o `ADMIN` a aprova de novo, então o histórico gravado tem três
  registros, em ordem, cada um com a decisão, a data e a hora e o identificador do `ADMIN` que
  decidiu, os da aprovação também com as conferências e a observação e o da rejeição também com o
  motivo; e os dois primeiros registros continuam iguais depois da terceira decisão. (Conferências
  e observação acrescentadas na fatia 2, pela decisão do usuário em 2026-12-03. Volta a
  `PENDENTE` antes da segunda aprovação acrescentada na fatia 6, porque só `PENDENTE` é aprovada,
  CA-34.)
- **CA-9 (fatia 2; janela revista na fatia 4, item 5 de
  [`cenarios/fatia-4.md`](cenarios/fatia-4.md), decisão do usuário em 2026-12-03):** dada a
  organização `APROVADA` "Coletivo Travessia", quando o `ADMIN` escolhe "Rejeitar", então abre uma
  única janela, que é a própria confirmação (não há segunda janela), com o título `Rejeitar a
  organização "Coletivo Travessia"?` (o nome entre aspas duplas), o texto "A organização verá o
  motivo em Minha organização, e as oportunidades dela deixam de aparecer na busca. Elas só voltam
  se a organização corrigir os dados e for aprovada de novo." (texto alterado na fatia 6, item 1 de
  [`cenarios/fatia-6.md`](cenarios/fatia-6.md), porque a `REJEITADA` não é mais aprovada direto,
  CA-34; na fatia 4, "... Se você aprovar a organização de novo, elas voltam a aparecer.", ajustado
  no /gate da fatia 4, critério 13 da skill `criterios-do-andre`, 2026-12-03; antes, "As
  oportunidades dela deixam de aparecer na busca."), o campo do motivo (com a dica e o contador de CA-26), o botão
  principal "Rejeitar organização", com estilo destrutivo, e o botão "Cancelar"; ao abrir, o foco
  está no campo do motivo, nunca no botão destrutivo. "Rejeitar organização" com motivo válido
  envia (CA-5); com motivo inválido, a mensagem de CA-3 aparece junto ao campo, dentro da janela;
  "Cancelar" ou `Esc` fecham a janela sem nenhuma requisição, e a organização continua `APROVADA`.
  Rejeitar uma organização `PENDENTE` não abre janela: o motivo é digitado na linha ou no cartão.
  (Antes: o motivo era digitado na linha e abria uma segunda janela, "Rejeitar a organização
  'Coletivo Travessia'? As oportunidades dela deixam de aparecer na busca.", com o botão
  "Rejeitar".)
- **CA-10 (fatia 2):** dado um banco sem nenhuma organização cadastrada, quando o `ADMIN` abre
  "Administração" > "Organizações", então a lista abre com o filtro "Pendente" (CA-31), a API
  responde 200 com a lista vazia e a tela mostra "Nenhuma organização esperando análise. Escolha
  outro status para ver as já analisadas."; quando ele escolhe o filtro "Todos", então a API
  responde 200 com a lista vazia e a tela mostra
  "Nenhuma organização se cadastrou ainda. Quando alguma se cadastrar, ela aparece aqui para você
  analisar." (lista vazia de RNF-10 / CA-8; decisão do usuário em 2026-12-02; mensagem do filtro
  "Pendente" acrescentada na fatia 2, quando "Pendente" passou a ser o filtro padrão, decisão do
  usuário em 2026-12-03).
- **CA-11 (fatia 2):** dadas duas organizações `PENDENTE` e nenhuma `REJEITADA`, quando o `ADMIN`
  escolhe o filtro de status "Rejeitada" (RNF-10 / CA-6), então a API responde 200 com a lista vazia
  e a tela mostra "Nenhuma organização com esse status. Escolha outro status para ver as demais."
  (lista vazia de RNF-10 / CA-8), não a mensagem de CA-10; ao escolher "Pendente", a tela mostra as
  duas organizações (decisão do usuário em 2026-12-02).
- **CA-12 (fatia 2; decisão do usuário em 2026-12-03):** dada a lista de organizações do `ADMIN`
  em largura menor que 768 px, quando é exibida, então cada organização aparece como um cartão,
  empilhado um abaixo do outro e não como linha de tabela, com os mesmos dados, avisos e ações da
  tabela (CA-1, os avisos de CA-22, CA-24 e CA-25 e as ações de CA-27); no cartão, a descrição aparece resumida em até 3 linhas e,
  quando passa de 160 caracteres, com o botão "Ver descrição completa" (`aria-expanded="false"`), que mostra
  o texto inteiro e passa a "Mostrar menos" (`aria-expanded="true"`), que a resume de novo; a partir
  de 768 px, a lista é uma tabela. As larguras e o corte em 3 linhas são conferidos manualmente na
  Fase 6 (RNF-07).
- **CA-13 (fatia 2; decisão do usuário em 2026-12-03):** dada a organização `PENDENTE` "Coletivo
  Travessia", quando o `ADMIN` a aprova sem marcar nenhum item (`conferencias` vazia ou ausente) e
  com a observação "Telefone e e-mail conferidos com a coordenadora.", então a API responde 400
  com "Marque pelo menos um item conferido." no campo `conferencias`, o status continua `PENDENTE`
  e o histórico não ganha registro. Na tela, a mesma mensagem aparece junto ao grupo "O que você
  conferiu?" e a API não é chamada (CA-19).
- **CA-14 (fatia 2; decisão do usuário em 2026-12-03):** dada a organização `PENDENTE` "Coletivo
  Travessia" e a conferência `CONTATO` marcada, quando o `ADMIN` a aprova com a `observacao`
  ausente, vazia ou só com espaços (`"   "`), então a API responde 400 com "Escreva uma observação
  sobre a aprovação." no campo `observacao`; com `"  Conferido  "` (9 caracteres sem os espaços
  das pontas) ou com um texto de 501 caracteres, responde 400 com "A observação deve ter de 10 a
  500 caracteres." no mesmo campo; nos dois casos o status continua `PENDENTE` e o histórico não
  ganha registro. Nos limites, `"  Tudo certo  "` (10 caracteres sem as pontas) e um texto de 500
  caracteres são aceitos (200), e a observação é gravada sem os espaços das pontas ("Tudo certo").
  Uma observação com mais de 1000 caracteres brutos, contados antes de tirar os espaços das pontas
  (no teste, "Tudo certo" precedido de 991 espaços, 1001 caracteres brutos e 10 sem as pontas), é
  recusada já na validação do pedido, antes de aparar: a API responde 400 com a mesma mensagem, "A
  observação deve ter de 10 a 500 caracteres.", no campo `observacao`, o status continua
  `PENDENTE` e o histórico não ganha registro ([RS-16](03-seguranca.md#rs-16); ajuste do /gate da
  fatia 2, 2026-12-03).
  Na tela, as mesmas mensagens aparecem junto ao campo "Observação" e a API não é chamada (CA-19).
- **CA-15 (fatia 2; decisão do usuário em 2026-12-03; exemplo trocado na fatia 6, porque
  `CNPJ_CONFERIDO` passou a ser valor da lista, CA-37 e
  [ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md)):** dada a organização
  `PENDENTE` "Coletivo Travessia", quando o `ADMIN` a aprova com `conferencias` `["CONTATO",
  "DOCUMENTO_CONFERIDO"]` e uma observação válida, então a API responde 400 com "Escolha uma das opções da lista." no campo
  `conferencias` (a mensagem de valor fora da lista que o projeto já usa,
  [RS-16](03-seguranca.md#rs-16)), o status continua `PENDENTE` e o histórico não ganha registro:
  o valor desconhecido não é ignorado, mesmo junto de um válido. Um item repetido
  (`["CONTATO", "CONTATO"]`) é aceito e gravado uma vez só.
- **CA-16 (fatia 2; decisão do usuário em 2026-12-03):** dada a organização `PENDENTE` "Coletivo
  Travessia", o relógio fixo em 2026-12-01 às 10:30 e o `ADMIN` "Carla Mendes" com a sessão
  aberta, quando ela aprova marcando "Site ou rede social conferido" e "Contato confirmado"
  (`SITE_OU_REDE_SOCIAL` e `CONTATO`) com a observação "Site e telefone conferidos com a
  coordenadora.", então a API responde 200, o status passa a `APROVADA` e o histórico ganha
  exatamente um registro, com a decisão de aprovação, as duas conferências marcadas (sem
  `DESCRICAO_COMPATIVEL` nem `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO`), essa observação, Carla Mendes
  como autora, a data e a hora 2026-12-01 10:30 e a cópia dos dados da organização (CA-24); autor
  e data são definidos pelo servidor, e um autor ou uma data enviados no
  corpo são ignorados ([RS-15](03-seguranca.md#rs-15)). A tela fecha a janela de CA-19 e mostra o
  aviso passageiro "Organização aprovada." junto da organização, com o foco como em CA-28 (RNF-10
  / CA-15).
- **CA-17 (fatia 2; decisão do usuário em 2026-12-03):** dada a organização "Coletivo Travessia"
  com três decisões, em 2026-11-20 às 09:00 aprovada por "Carla Mendes" com "Contato confirmado" e
  a observação "Telefone e e-mail conferidos com a coordenadora.", em 2026-11-25 às 14:15 rejeitada
  por "Bruno Lima" com o motivo "Atuação fora do escopo da plataforma." e em 2026-12-01 às 10:30
  aprovada por "Carla Mendes" com "Site ou rede social conferido" e "Descrição compatível com as
  categorias do Tsugira" e a observação "Descrição corrigida pela organização; atuação dentro das
  categorias.", quando o `ADMIN` escolhe "Ver histórico" nessa organização da lista (CA-1 e
  CA-12), então a API responde 200 com as três decisões da mais recente para a mais antiga (a de
  01/12, a de 25/11 e a de 20/11), cada uma com a decisão, a data e a hora e o nome de quem decidiu
  (só o nome, sem o e-mail), a aprovação com as conferências e a observação e a rejeição com o
  motivo; e a tela mostra as decisões numa lista ordenada (`<ol>`), nessa ordem, um item por
  decisão, cada um com um título no formato "Aprovada em 01/12/2026 às 10:30, por Carla Mendes"
  (ou "Rejeitada em 25/11/2026 às 14:15, por Bruno Lima"; data e hora como em RNF-10 / CA-5),
  as conferências numa lista (`<ul>`), com os textos de RNF-10 / CA-6, e a observação, ou o
  motivo, para o leitor de tela navegar decisão por decisão (estrutura acrescentada na fatia 2,
  decisão do usuário em 2026-12-03, item 25 de [`cenarios/fatia-2.md`](cenarios/fatia-2.md);
  antes, "Aprovada", a data e "por Carla Mendes" sem título nem lista). Decisões com a
  mesma data e hora aparecem pela ordem de registro, a última primeiro. Dada a organização
  `PENDENTE` "Associação Nova Aurora", sem decisões, a API responde 200 com a lista vazia e a tela
  mostra "Nenhuma decisão registrada ainda."; carregando e erro de rede seguem RNF-10 / CA-8. Dado
  um identificador de organização que não existe, a API responde 404.
- **CA-18 (fatia 2; decisão do usuário em 2026-12-03):** dado o histórico de "Coletivo Travessia"
  (CA-17), quando um usuário `ORGANIZACAO`, mesmo o responsável por ela, ou um `CIDADAO` tenta
  lê-lo, então a API responde 403; sem login, responde 401; nos dois casos a resposta não traz
  nenhuma decisão. Nenhum registro do histórico é alterado nem apagado: a API não oferece edição
  nem remoção de registro (uma tentativa, mesmo do `ADMIN`, deixa os registros como estavam), a
  tela do histórico não tem ação de editar nem de remover, e editar o perfil da organização
  (RF-07) ou decidir de novo (CA-8) deixa os registros anteriores iguais.
- **CA-19 (fatia 2; decisão do usuário em 2026-12-03):** dada a lista de organizações do `ADMIN`
  com "Coletivo Travessia" `PENDENTE`, quando o `ADMIN` escolhe "Aprovar", então abre a janela
  "Aprovar a organização 'Coletivo Travessia'" com: um grupo (`fieldset`) de legenda "O que você
  conferiu?", indicado como obrigatório (RNF-09, regra 4), com as caixas de seleção "Site ou rede
  social conferido", "Contato confirmado", "Descrição compatível com as categorias do Tsugira" e
  "Não se apresenta como órgão público", nessa ordem e desmarcadas; o campo obrigatório
  "Observação", de texto livre
  (`autocomplete="off"`), com a dica "De 10 a 500 caracteres. Fica no histórico da organização.",
  o aviso "Não escreva dados pessoais do responsável, como nome, e-mail, telefone ou documento:
  este registro continua guardado mesmo que a organização exclua a conta."
  ([RS-30](03-seguranca.md#rs-30), AU-3) e
  o contador "0 de 500 caracteres (mínimo 10)", que acompanha a digitação contando sem os espaços
  das pontas ("Conferido" mostra "9 de 500 caracteres (mínimo 10)"), está ligado ao campo como
  descrição acessível (`aria-describedby`), sem `aria-live`, para não falar a cada letra, e
  não impede digitar além de 500 (o excesso vira o erro de CA-14); e os botões "Aprovar" e
  "Cancelar". (Quarta caixa, aviso e mínimo no contador acrescentados na fatia 2, decisão do
  usuário em 2026-12-03, itens 5, 22 e AU-3 de [`cenarios/fatia-2.md`](cenarios/fatia-2.md).)
  Acima do grupo, a janela mostra os dados a conferir (CA-20 a CA-22 e CA-25). A validação é ao
  sair do campo e no envio, como em RNF-10 / CA-13: com "Conferido" na observação, ao sair do campo aparece junto a ele "A observação deve ter de 10 a 500
  caracteres.", que some ao completar "Conferido ok"; ao desmarcar a única caixa marcada e sair do
  grupo, aparece junto ao grupo "Marque pelo menos um item conferido.". Enviar sem nenhuma caixa
  marcada e com a observação vazia mostra as duas mensagens, cada uma junto ao seu campo, leva o
  foco à primeira caixa do grupo, "Site ou rede social conferido" (RNF-10 / CA-4), e não chama a
  API; um 400 da API mostra a mensagem junto ao campo indicado. "Cancelar" ou `Esc` fecha a janela
  sem nenhuma requisição e descarta o que foi preenchido, sem o aviso de RNF-10 / CA-7 (como no
  motivo da rejeição); a organização continua `PENDENTE`, o foco volta ao botão "Aprovar" dela e,
  reaberta, a janela vem vazia. Durante o envio da aprovação, enquanto a API não responde (RNF-09
  / CA-2), "Cancelar" e `Esc` ficam sem efeito e a janela continua aberta, como na janela de
  rejeitar uma organização `APROVADA` (CA-9); com a resposta, voltam a funcionar (ajuste do /gate
  da fatia 2, 2026-12-03). (Até a fatia 5, aprovar uma organização `REJEITADA` abria a mesma
  janela; desde a fatia 6, só `PENDENTE` tem "Aprovar", CA-27 e CA-34.)

Os critérios CA-20 a CA-33 vêm dos riscos de [`cenarios/fatia-2.md`](cenarios/fatia-2.md) e foram
decididos pelo usuário em 2026-12-03; entre parênteses, o número do item de lá.

- **CA-20 (fatia 2; decisão do usuário em 2026-12-03; item 4):** dada a organização `PENDENTE`
  "Coletivo Travessia", com cidade "Recife", UF `PE`, o link `https://www.coletivotravessia.org`
  e o responsável cadastrado com o e-mail `ana@exemplo.com`, quando o `ADMIN` abre a janela de
  aprovação (CA-19), então, acima do grupo "O que você conferiu?", a janela mostra a descrição
  completa, a cidade e a UF, o link (como em CA-22) e "E-mail informado no cadastro (não
  confirmado): ana@exemplo.com", para o `ADMIN` escrever à organização e confirmar o contato antes
  de marcar "Contato confirmado". Dada uma organização sem link, a janela mostra "Esta organização
  não informou link." junto da primeira caixa, "Site ou rede social conferido". O e-mail do
  responsável chega só ao `ADMIN`: a lista de organizações é só dele (CA-6), e nem o histórico
  (CA-17) nem resposta alguma a outro perfil traz esse e-mail ([RS-22](03-seguranca.md#rs-22),
  [RS-30](03-seguranca.md#rs-30)).
- **CA-21 (fatia 2; decisão do usuário em 2026-12-03; item 5):** dada a organização `APROVADA`
  "Coletivo Travessia" e a organização `PENDENTE` "COLETIVO TRAVÉSSIA", quando o `ADMIN` abre a
  janela de aprovação da pendente, então a janela mostra, acima do grupo, o aviso "Já existe outra
  organização com este nome: Coletivo Travessia (Aprovada). Confira se não é uma imitação antes de
  aprovar."; a comparação usa a chave do vocabulário (desde a fatia 4, item 6 de
  [`cenarios/fatia-4.md`](cenarios/fatia-4.md): ignora também espaços, pontuação, símbolos e
  caracteres invisíveis, de modo que "Coletivo  Travessia" com U+00A0 ou U+200B também gera o
  aviso; antes, ignorava só maiúsculas, minúsculas e acentos) e considera todas as
  organizações cadastradas, em qualquer status, não só as da página aberta (com a outra
  `REJEITADA`, o aviso diz "(Rejeitada)"; com mais de uma, cita todas, separadas por vírgula).
  Dada a "Associação Nova Aurora", sem outra de nome igual, o aviso não aparece; a própria
  organização não conta. O aviso não impede aprovar; a quarta conferência, "Não se apresenta como
  órgão público" (CA-19), é a declaração do `ADMIN` sobre o nome.
- **CA-22 (fatia 2; decisão do usuário em 2026-12-03; item 6):** dado o link
  `https://www.coletivotravessia.org/quem-somos` de uma organização, quando ele aparece na lista do
  `ADMIN` (linha ou cartão) e na janela de aprovação, então o nome do servidor,
  "www.coletivotravessia.org", aparece em destaque, seguido do endereço completo, e logo abaixo o
  aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site."; dado o link
  `https://аррӏе.com`, escrito com letras do alfabeto cirílico parecidas com as latinas, então o
  nome do servidor aparece na forma ASCII, "xn--80ak6aa92e.com", e não com as letras parecidas. É
  só apresentação: o link gravado não muda.
- **CA-23 (fatia 2; decisão do usuário em 2026-12-03; item 3):** dada a lista do `ADMIN`
  carregada com a organização `PENDENTE` "Associação Nova Aurora", quando o responsável edita a
  descrição (RF-07) e só depois o `ADMIN` a aprova, com conferências e observação válidas e a
  versão dos dados que a janela de aprovação recebeu (consulta de análise, RS-48), então a API responde 409 com "Os dados da organização
  mudaram. Confira de novo.", o status continua `PENDENTE` e o histórico não ganha registro; sem a
  versão no corpo, a API responde 400 e nada muda. Na tela, a mensagem aparece dentro da janela,
  junto dos botões, e recebe o foco (como em CA-29); a janela continua aberta e passa a mostrar os
  dados atuais da organização, com a nova descrição, as caixas desmarcadas, porque a conferência
  anterior foi feita sobre outros dados, e a observação preservada; aprovar de novo envia a versão
  nova e segue CA-16. A rejeição não leva versão.
- **CA-24 (fatia 2; decisão do usuário em 2026-12-03; item 2):** dada a organização "Coletivo
  Travessia" aprovada em 2026-11-20 às 09:00, com o link `https://www.coletivotravessia.org`,
  quando, em 2026-11-28 às 16:00, o responsável troca a descrição por "Oficinas gratuitas;
  inscrição com taxa de R$ 20 pelo link." e o link por `https://www.travessia-doacoes.example`
  (RF-07 / CA-2), então a API responde 200, o status continua `APROVADA` (sem nova análise, P-7),
  o registro da aprovação de 20/11 continua com o nome, a descrição, a cidade, a UF e o link de
  20/11, a organização passa a ter "editada em" 2026-11-28 16:00, e a lista do `ADMIN` mostra na
  linha ou no cartão dela "Editada depois da aprovação em 28/11/2026". Toda decisão, aprovação ou
  rejeição, grava a cópia dos dados daquele momento. A frase não aparece quando a organização não
  foi editada depois da última aprovação, nem quando ela está `PENDENTE` ou `REJEITADA`. Só a
  edição pelo responsável muda "editada em"; aprovar ou rejeitar não muda.
- **CA-25 (fatia 2; decisão do usuário em 2026-12-03; item 12):** dada a organização "Coletivo
  Travessia", rejeitada em 2026-11-25 às 14:15 com o motivo "Atuação fora do escopo da
  plataforma." e de volta a `PENDENTE` depois de corrigir os dados (RF-07 / CA-3), quando o
  `ADMIN` abre a lista com o filtro "Pendente" e depois a janela de aprovação dela, então a linha
  ou o cartão e a janela mostram "Rejeitada antes em 25/11/2026. Motivo: Atuação fora do escopo da
  plataforma.", lida do histórico (CA-17). Dada a "Associação Nova Aurora" `REJEITADA` em
  2026-11-25 com o mesmo motivo, a linha ou o cartão dela mostra só o status "Rejeitada" (RNF-10 /
  CA-6) e o botão "Ver histórico" (CA-27), sem data, sem motivo e sem frase no lugar de "Aprovar"
  e "Rejeitar"; a data e o motivo aparecem só em "Ver histórico", na decisão de rejeição (CA-17),
  e a frase "Ela volta para análise se a organização corrigir os dados." aparece logo abaixo do
  nome da organização, no topo do histórico, quando ele é aberto pelo "Ver histórico" de uma
  organização `REJEITADA` (o status vai no estado da navegação, como o nome já vai; aberto direto
  pelo endereço, a frase não aparece, e a rejeição continua na lista de decisões). A responsável
  pela organização continua vendo o motivo em "Minha organização" (RF-07 / CA-1; RF-11 / CA-9).
  Uma organização sem decisões, ou cuja última decisão é uma aprovação, não mostra a linha.
  (Alterado na Fase 6, item 1 de [`cenarios/fase-6.md`](cenarios/fase-6.md), decisão do usuário
  em 2026-12-06: a `REJEITADA` não tem ação na lista, e a linha repetia o que o histórico mostra;
  a `PENDENTE` em nova análise mantém "Rejeitada antes em…", para o `ADMIN` não aprovar sem
  conferir quem já foi rejeitada. Na fatia 6, a linha da `REJEITADA` mostrava "Rejeitada em
  25/11/2026. Motivo: Atuação fora do escopo da plataforma." e, logo abaixo, "Ela volta para
  análise se a organização corrigir os dados." Textos alterados na fatia 6, itens 13 e 14 de
  [`cenarios/fatia-6.md`](cenarios/fatia-6.md), decisão do usuário em 2026-12-04; antes, nos dois
  casos, "Última decisão: Rejeitada em 25/11/2026 — Atuação fora do escopo da plataforma.")
- **CA-26 (fatia 2; decisão do usuário em 2026-12-03; itens 13 e 23):** dado o campo do motivo da
  rejeição, quando é exibido, então tem a dica "A organização vai ler este motivo. Diga o que ela
  precisa corrigir, em linguagem simples." e o contador "0 de 500 caracteres (mínimo 10)", com o
  comportamento do contador da observação (CA-19): ligado ao campo por `aria-describedby`, sem
  `aria-live`, e sem impedir digitar além de 500; com "Fora do escopo" digitado, mostra "14 de 500
  caracteres (mínimo 10)". Durante o envio da rejeição, enquanto a API não responde (RNF-09 /
  CA-2), "Cancelar" e `Esc` ficam sem efeito e o campo do motivo continua aberto, como na janela de
  CA-9. Com o campo do motivo já aberto e "Fora do escopo" digitado, escolher de novo o "Rejeitar"
  da linha ou do cartão, o que abriu o campo, mantém o texto e leva o foco ao campo. (Envio e novo clique: ajuste do /gate da fatia 2,
  2026-12-03.)
- **CA-27 (fatia 2; decisão do usuário em 2026-12-03; itens 20 e 27):** dada a lista com o filtro
  "Todos" e as organizações "Coletivo Travessia" `APROVADA`, "Associação Nova Aurora" `REJEITADA`
  e "Grupo Mulheres em Rede" `PENDENTE`, quando é exibida, então a primeira tem "Rejeitar" e "Ver
  histórico", sem "Aprovar"; a segunda tem só "Ver histórico", sem texto no lugar de "Aprovar" e
  "Rejeitar" (CA-25; alterado na Fase 6, item 1 de [`cenarios/fase-6.md`](cenarios/fase-6.md);
  antes, com os textos de CA-25 nesse lugar); a terceira tem os três. O nome acessível de cada botão começa pelo
  rótulo visível e traz o nome da organização: "Aprovar Grupo Mulheres em Rede", "Rejeitar
  Coletivo Travessia", "Ver histórico de Associação Nova Aurora". A API segue a mesma regra
  (CA-34). (Alterado na fatia 6, itens 1 e 13 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
  decisão do usuário em 2026-12-04; antes, a `REJEITADA` tinha "Aprovar", e, pela API, aprovar uma
  `APROVADA` ou rejeitar uma `REJEITADA` respondia 200 e acrescentava um registro ao histórico.)
- **CA-28 (fatia 2; decisão do usuário em 2026-12-03; item 16):** dada a lista com o filtro "Todos"
  e "Coletivo Travessia" `PENDENTE`, quando o `ADMIN` a aprova (CA-16) ou a rejeita (CA-4), então a
  lista é recarregada com o mesmo filtro e a mesma página, o foco vai para o botão "Ver histórico"
  dessa organização e o aviso passageiro, "Organização aprovada." ou "Organização rejeitada.",
  aparece junto dela, logo abaixo da linha ou do cartão (RNF-10 / CA-15). Com o filtro "Pendente",
  em que a organização sai da lista depois da decisão, o foco vai para o título da lista e o aviso
  aparece logo abaixo dele. O foco nunca fica no `body`.
- **CA-29 (fatia 2; decisão do usuário em 2026-12-03; itens 11 e 17):** dado o `ADMIN` na lista,
  quando rejeita a organização `PENDENTE` "Coletivo Travessia" (sem janela, CA-9) e a requisição
  falha por rede, por resposta 5xx ou por falta de resposta em 20 s (RNF-10 / CA-16), então o erro
  "Não foi possível rejeitar a organização 'Coletivo Travessia'. Verifique sua conexão e tente de
  novo." aparece dentro da linha ou do cartão dessa organização e recebe o foco, a página não pula
  para o topo, o motivo digitado continua no campo e a organização continua `PENDENTE`. Quando a
  ação foi feita numa janela (a de aprovação, CA-19, ou a de rejeitar uma `APROVADA`, CA-9) e falha
  do mesmo jeito, então o erro aparece dentro da janela, junto dos botões, "Não foi possível
  aprovar a organização 'Coletivo Travessia'. Verifique sua conexão e tente de novo." (ou "Não foi
  possível rejeitar a organização 'Coletivo Travessia'. Verifique sua conexão e tente de novo."),
  e recebe o foco; a janela continua aberta, com as caixas, a observação ou o motivo preservados,
  e nada vai para um aviso atrás da janela. Os erros de campo (400) continuam junto do campo
  (CA-13 e CA-14).
- **CA-30 (fatia 2; decisão do usuário em 2026-12-03; item 26):** dada a janela de aprovação aberta
  com "Contato confirmado" marcado e a observação "Telefone e e-mail conferidos com a
  coordenadora." (ou o motivo da rejeição digitado) e a sessão vencida, quando o `ADMIN` envia e a
  API responde 401, então a tela vai para o login de RF-06 / CA-7 com "Sua sessão terminou por
  inatividade. Entre de novo para continuar." e não guarda as caixas, a observação nem o motivo, porque as conferências seriam
  declaradas sobre dados que podem ter mudado (exceção a RF-06 / CA-8); depois de entrar de novo,
  a tela volta à lista de organizações, recarregada da API, com o mesmo filtro e a mesma página, e
  sem janela aberta.
- **CA-31 (fatia 2; decisão do usuário em 2026-12-03; itens 21 e 28):** dado o endereço de
  "Administração" > "Organizações" sem status, quando a lista abre, então o filtro mostra
  "Pendente" e a API é chamada com o status `PENDENTE`; escolher "Todos" ou outro status fica no
  endereço (RNF-10 / CA-12), e voltar ou recarregar mantém a escolha. Dadas 3 organizações
  `PENDENTE`, quando a lista termina de carregar, ao abrir ou ao trocar o filtro, então a mesma
  região que anunciou "Carregando..." (RNF-10 / CA-8; `aria-live="polite"`) anuncia "3
  organizações com status Pendente."; com uma, "1 organização com status Pendente."; com o filtro
  "Todos" e 5 organizações, "5 organizações no total."; com a lista vazia, anuncia a mensagem de
  lista vazia (CA-10 e CA-11). O número é o total do filtro, não o da página.
- **CA-32 (fatia 2; decisão do usuário em 2026-12-03; item 24):** dadas 25 organizações
  `PENDENTE`, quando o `ADMIN` vai para a página 2 ("Página 2 de 2", RNF-10 / CA-12), escolhe "Ver
  histórico" numa delas e volta pelo botão voltar do navegador, então a lista abre na página 2 com
  o filtro "Pendente"; recarregar ou abrir o mesmo endereço em outra aba também traz a página 2.  (Antes, a página da lista do `ADMIN` ia para o endereço só na fatia 4.)
- **CA-33 (fatia 2; decisão do usuário em 2026-12-03; item 7):** dada a organização "Coletivo
  Travessia", com as três decisões de CA-17, cujo responsável excluiu a conta (RF-27 / CA-6),
  quando o `ADMIN` pede o histórico pelo identificador dela, então a API responde 200 com as três
  decisões, como em CA-17, sem nome nem e-mail do responsável, que continuam anonimizados; a
  organização não aparece na lista de CA-1, e `ORGANIZACAO`, `CIDADAO` e visitante continuam
  recebendo 403 e 401 (CA-18). A tela que leva a esse histórico, o filtro "Conta excluída", só
  para leitura, entra na fatia 6, junto com a exclusão de conta. É a exceção ao RF-27 / CA-6
  registrada no ADR-036: o histórico trata da organização, não da pessoa. Quando o responsável
  exclui a conta, a data da exclusão fica gravada na organização; dado que o responsável de
  "Coletivo Travessia" excluiu a conta em 2026-12-04, quando o `ADMIN` escolhe o filtro "Conta
  excluída", então o cartão dela mostra "Conta excluída em 04/12/2026" no lugar do status (que não
  aparece), e a lista do `ADMIN` traz essa data, ainda sem nome nem e-mail do responsável. (Data no
  cartão acrescentada na 1ª rodada do portão de qualidade da fatia 6; antes, o cartão mostrava o
  status que a organização tinha.)

Os critérios CA-34 a CA-36 vêm dos itens 1 e 13 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md);
CA-37 a CA-39, da decisão "CNPJ" do mesmo arquivo, dos itens 2, 3 e 6 de
[`cenarios/cnpj.md`](cenarios/cnpj.md) e do corte mínimo do
[ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md). Todos foram decididos pelo
usuário em 2026-12-04 e são construídos na fatia 6 (os do CNPJ saem da fatia se, em 2026-12-06,
ainda faltarem; item 11).

- **CA-34 (quem é decidido; item 1):** dadas as organizações "Grupo Mulheres em Rede" `PENDENTE`,
  "Coletivo Travessia" `APROVADA` e "Associação Nova Aurora" `REJEITADA`, quando o `ADMIN` chama a
  API, então: aprovar a `PENDENTE` com conferências, observação e versão válidas responde 200
  (CA-16); rejeitar a `PENDENTE` ou a `APROVADA` com um motivo válido responde 200, e cada rejeição
  acrescenta um registro ao histórico com autor, data e motivo ([RS-15](03-seguranca.md#rs-15));
  aprovar a `APROVADA`, aprovar a `REJEITADA` ou rejeitar a `REJEITADA`, mesmo com dados válidos,
  responde 409 com "Esta organização já foi analisada.", o status não muda e o histórico não ganha
  registro. A conferência do status é feita pelo servidor no momento da gravação, então duas
  decisões simultâneas sobre a mesma `PENDENTE` gravam uma só e a outra recebe esse 409.
- **CA-35 (rejeitar uma aprovada; item 1):** dada "Coletivo Travessia" `APROVADA`, dona da
  oportunidade aberta O3, em que João está inscrito, quando o `ADMIN` a rejeita (CA-9), então, já
  na resposta seguinte, O3 sai da busca pública e o detalhe dela responde 404 (CA-5), sem ser
  apagada: a organização continua vendo O3 em "Minhas oportunidades" (P-8) e João vê a inscrição
  com o aviso de RF-20 / CA-3. Enquanto a organização corrige os dados e fica `PENDENTE`, O3
  continua fora da busca; quando o `ADMIN` a aprova depois dessa nova análise (CA-16), O3 volta à
  busca, se ainda estiver aberta e não tiver sido removida. A busca pública mostra só
  oportunidade de organização `APROVADA` (regra "Oportunidade disponível" do vocabulário).
- **CA-36 (lista desatualizada; item 13):** dada a lista do `ADMIN` carregada com "Grupo Mulheres
  em Rede" `PENDENTE`, quando outro `ADMIN` a rejeita e só depois este escolhe "Rejeitar" e envia
  um motivo válido (ou "Aprovar" e envia a janela de CA-19), e a API responde 409 (CA-34), então a
  janela, se houver, fecha, a lista é recarregada com o mesmo filtro e a mesma página e a tela
  mostra "Esta organização já foi analisada. A lista foi atualizada." junto da linha ou do cartão
  dessa organização, ou, se ela saiu do filtro, logo abaixo do título da lista, como em CA-28; a
  mensagem recebe o foco. O 409 de dados alterados (CA-23) continua com a mensagem e o
  comportamento de lá.
- **CA-37 (conferência do CNPJ na aprovação; [RS-52](03-seguranca.md#rs-52)):** dada a organização
  `PENDENTE` "Coletivo Travessia" com o CNPJ `11222333000181`, quando o `ADMIN` abre a janela de
  aprovação (CA-19), então, entre os dados a conferir (CA-20), a janela mostra "CNPJ informado:
  11.222.333/0001-81" e o grupo "O que você conferiu?" tem, por último, a caixa "CNPJ conferido na
  Receita: ativo e com nome compatível" (`CNPJ_CONFERIDO`), desmarcada; dada uma organização sem
  CNPJ, a janela mostra "Esta organização não informou CNPJ." e a caixa não aparece. Aprovada com
  `CNPJ_CONFERIDO` marcado, a API responde 200 e o registro da decisão guarda a conferência e a
  cópia do CNPJ daquele momento, junto da cópia dos demais dados (CA-24); o histórico (CA-17)
  mostra a conferência com o texto da caixa. Pela API, aprovar com `CNPJ_CONFERIDO` uma organização
  sem CNPJ responde 400 com "Esta organização não informou CNPJ." no campo `conferencias`, o status
  continua `PENDENTE` e o histórico não ganha registro. `CNPJ_CONFERIDO` não conta para o mínimo
  de uma conferência (SG-8 do RS-52): marcado sozinho, a API responde 400 com "Marque pelo menos um
  item além do CNPJ." no campo `conferencias`, e nada muda. Aprovações anteriores à fatia 6 não têm
  essa conferência.
- **CA-38 (CNPJ repetido; item 2 de `cnpj.md`):** dada "Coletivo Travessia" `APROVADA` com o CNPJ
  `11222333000181` e a `PENDENTE` "Associação Nova Aurora" com o mesmo CNPJ (ou com
  `11222333000262`, da mesma empresa: as 8 primeiras posições iguais), quando o `ADMIN` abre a
  janela de aprovação da pendente, então ela mostra, junto do CNPJ, o aviso "Outra organização
  informou o mesmo CNPJ ou um da mesma empresa: Coletivo Travessia (Aprovada). Confira se não é uma
  imitação antes de aprovar."; a comparação usa o CNPJ normalizado e considera todas as
  organizações cadastradas, em qualquer status (com mais de uma, cita todas, separadas por
  vírgula, como em CA-21); a própria organização não conta. O aviso não impede aprovar.
- **CA-39 (unicidade só entre conferidos; item 2 de `cnpj.md`):** dada "Coletivo Travessia" com o
  selo de RF-16 / CA-14 sobre o CNPJ `11222333000181` e a `PENDENTE` "Associação Nova Aurora" com
  o mesmo CNPJ, quando o `ADMIN` a aprova com `CNPJ_CONFERIDO` marcado, então a API responde 409
  com "Este CNPJ já foi conferido para outra organização: Coletivo Travessia. Confira os dados
  antes de aprovar.", o status continua `PENDENTE` e o histórico não ganha registro; na tela, a
  mensagem aparece dentro da janela, junto dos botões, e recebe o foco, com as caixas e a
  observação preservadas (como em CA-29). Aprovar a mesma organização sem marcar `CNPJ_CONFERIDO`
  responde 200, sem selo. CNPJ igual ao de uma organização sem selo não impede a conferência.
- **CA-40 (cidade fora da lista do IBGE; item 11 de
  [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md), decisão do usuário em 2026-12-06):** dada
  a organização `PENDENTE` com o dado antigo "Recif", UF `PE` e sem código (RF-07 / CA-8), quando o
  `ADMIN` lista as organizações e abre a janela de análise dela, então a resposta traz
  `cidadeForaDaLista: true` e, junto da cidade e da UF, a linha (ou o cartão) da lista e a janela
  mostram "Cidade fora da lista do IBGE."; dada uma organização com código, a marca é `false` e o
  texto não aparece. O aviso não impede aprovar nem rejeitar, não acrescenta conferência nem ação
  do `ADMIN` sobre a cidade, e nem a lista nem a janela mostram selo ou "verificada" para a cidade
  com código. A cópia do histórico (CA-17) guarda a cidade como estava, sem a marca.

### Categorias

#### RF-09

**Gerenciar categorias (CRUD 1).** Ator: `ADMIN`. Prioridade: essencial.

> Como administrador, quero criar, listar, editar e remover categorias, para organizar as
> oportunidades dentro dos temas permitidos.

A lista de categorias é pública, porque alimenta o filtro da busca. Criar, editar e remover são
exclusivos do `ADMIN`.

Pelos riscos de [`cenarios/fatia-3.md`](cenarios/fatia-3.md), decididos pelo usuário em
2026-12-03: toda criação, renomeação e remoção acrescenta um registro a um histórico das
categorias, só de inserção, no padrão do histórico de decisões da organização (RF-08), com motivo
obrigatório ao renomear e ao remover (CA-10 a CA-13); o nome é normalizado antes de validar,
comparar e gravar (CA-14 e CA-15); renomear para o mesmo nome tem regra própria (CA-18); os
conflitos e a categoria que sumiu têm resposta e texto de tela definidos (CA-7, CA-16 e CA-17);
e, por decisão do usuário em 2026-12-03 depois de testar a fatia, o nome repetido é conferido por
uma chave só de letras, sem acentos, maiúsculas, números, espaços nem pontuação (CA-19).
Como a remoção leva um motivo, ela é pedida por `POST /api/categorias/{id}/remocao`, com
`{ "motivo": "..." }` no corpo JSON, e não por `DELETE` (sem corpo em `DELETE` nem motivo no
endereço); renomear continua em `PUT /api/categorias/{id}`. A tela e o endpoint de leitura do
histórico das categorias ficam para depois; nesta fatia, o histórico é só gravado.

- **CA-1 (criar):** dado o `ADMIN`, quando cria a categoria "Educação financeira", então a API
  responde 201 e a categoria aparece na tabela de categorias e no filtro da busca pública. (Nesta
  fatia, a evidência é `GET /api/categorias` passar a trazer "Educação financeira"; a parte do
  filtro da busca é conferida na fatia 4, que constrói a busca. Nota da fatia 3; decisão do
  usuário em 2026-12-03, item 12 de [`cenarios/fatia-3.md`](cenarios/fatia-3.md).)
- **CA-2 (criar, duplicada):** dado que existe a categoria "Inclusão digital", quando o `ADMIN`
  tenta criar "inclusão digital", então a API responde 409 e a tela mostra `Já existe a
  categoria "Inclusão digital".`, com o nome da categoria já gravada entre aspas duplas. (Texto
  revisto na fatia 3; decisão do usuário em 2026-12-03. Texto anterior: "Já existe uma categoria
  com este nome."; a comparação é pela chave do CA-19.)
- **CA-3 (criar, inválida):** dado um nome com 2 caracteres ou com 61 caracteres, quando o
  `ADMIN` tenta criar a categoria, então a API responde 400 e nada é criado.
- **CA-4 (listar):** dadas as categorias "Orientação jurídica", "Empreendedorismo" e "Inclusão
  digital", quando qualquer pessoa, mesmo sem login, lista as categorias, então a API responde
  200 com as três em ordem alfabética.
- **CA-5 (atualizar):** dada a categoria "Emprego e renda" com uma oportunidade vinculada, quando
  o `ADMIN` muda o nome para "Trabalho e renda", então a API responde 200 e a oportunidade passa
  a exibir "Trabalho e renda".
- **CA-6 (remover; texto revisto na fatia 3; decisão do usuário em 2026-12-03):** dada a
  categoria "Educação financeira" sem oportunidades, quando o `ADMIN` escolhe remover, então abre
  uma única janela, que é a própria confirmação (não há segunda janela), com o título
  `Remover a categoria "Educação financeira"?` (o nome entre aspas duplas), o texto "A categoria
  deixará de aparecer na lista e no filtro da busca. Esta ação não pode ser desfeita.", o campo
  "Motivo" (CA-13), o botão principal "Remover categoria", com estilo destrutivo (nunca
  "Confirmar" nem "OK"), e o botão "Cancelar" como opção segura (CA-8); ao abrir, o foco está no
  campo "Motivo", nunca no botão destrutivo; e, quando ele escolhe "Remover categoria" com motivo
  válido, a API responde 204 e a categoria some da tabela e do filtro. (Texto anterior: a
  remoção era confirmada na janela "Remover a categoria 'Educação financeira'?". Nesta fatia, a evidência é `GET /api/categorias` deixar de trazer
  "Educação financeira"; a parte do filtro da busca é conferida na fatia 4. A remoção é o
  `POST /api/categorias/{id}/remocao` com um motivo válido no corpo (CA-11), que responde 204.
  Notas da fatia 3; decisão do usuário em 2026-12-03, item 12 de
  [`cenarios/fatia-3.md`](cenarios/fatia-3.md).)
- **CA-7 (remover, em uso; texto revisto na fatia 3; decisão do usuário em 2026-12-03):** dada uma
  categoria com pelo menos uma oportunidade vinculada, inclusive uma oportunidade removida (a
  remoção de oportunidade é lógica e a linha continua no banco,
  [ADR-014](decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)), quando o `ADMIN` tenta
  removê-la (`POST /api/categorias/{id}/remocao`) com um motivo válido (CA-11), então a API
  responde 409, a tela mostra "Esta categoria
  tem ou já teve oportunidades vinculadas e não pode ser removida. Se o nome não serve mais, edite
  a categoria.", a categoria continua existindo e o histórico não ganha registro. (Texto
  anterior: "Esta categoria tem oportunidades vinculadas e não pode ser removida."; item 6 de
  [`cenarios/fatia-3.md`](cenarios/fatia-3.md).)
- **CA-8 (remover, desistência; texto revisto na fatia 3; decisão do usuário em 2026-12-03):**
  dada a janela de remover "Educação financeira" aberta (CA-6), com ou sem motivo digitado,
  quando o `ADMIN` escolhe "Cancelar" ou aperta Esc, então a janela fecha, nenhuma requisição de
  remoção é feita e a categoria continua na tabela.
- **CA-9 (permissão e inexistente):** dado um usuário que não é `ADMIN`, quando tenta criar,
  editar ou remover uma categoria, então a API responde 403; e, dado um identificador que não
  existe, quando o `ADMIN` tenta editar ou remover, então a API responde 404. (Na fatia 3, remover
  é o `POST /api/categorias/{id}/remocao`, com motivo válido no corpo; as respostas 403 e 404
  valem para ele. Decisão do usuário em 2026-12-03.)
- **CA-10 (histórico; fatia 3; decisão do usuário em 2026-12-03):** dado o relógio fixo em
  2026-12-01 às 10:30 e o `ADMIN` "Carla Mendes", quando ela cria a categoria "Educação
  financeira", depois a renomeia para "Finanças pessoais" com o motivo "Nome mais claro para quem
  procura." e depois a remove com o motivo "Tema já coberto por Empreendedorismo.", então o
  histórico das categorias tem três registros, nessa ordem, cada um com a ação, a data e a hora e
  o identificador de Carla: `CRIADA`, sem nome anterior, com o nome novo "Educação financeira" e
  sem motivo; `RENOMEADA`, com o nome anterior "Educação financeira", o nome novo "Finanças
  pessoais" e o motivo; e `REMOVIDA`, com o nome anterior "Finanças pessoais", sem nome novo e com
  o motivo. Os nomes são cópias: os três registros continuam guardados e iguais depois que a
  categoria é removida. Nenhum registro é alterado nem apagado, e a API não oferece edição nem
  remoção do histórico. As seis categorias dos dados iniciais (RF-10 / CA-1) não geram registro,
  porque não são ação de um `ADMIN`. A tela e o endpoint de leitura do histórico ficam para
  depois; nesta fatia, o critério é verificado pelos testes do serviço e do repositório. (Item 1
  de [`cenarios/fatia-3.md`](cenarios/fatia-3.md).)
- **CA-11 (motivo; fatia 3; decisão do usuário em 2026-12-03):** dada a categoria "Emprego e
  renda", quando o `ADMIN` a renomeia para "Trabalho e renda" (`PUT /api/categorias/{id}`), ou a
  remove (`POST /api/categorias/{id}/remocao` com `{ "motivo": "..." }`), com o `motivo`
  ausente, vazio ou só com espaços (`"   "`), então a API responde 400 com "Informe o motivo." no
  campo `motivo`; com o motivo "Mudança" (7 caracteres) ou com um texto de 501 caracteres,
  responde 400 com "O motivo deve ter de 10 a 500 caracteres." no mesmo campo; nos dois casos a
  categoria continua "Emprego e renda" e o histórico não ganha registro. Nos limites, motivos de
  10 e de 500 caracteres são aceitos (200 ao renomear, 204 ao remover). O motivo não é aparado:
  o tamanho é conferido no valor bruto, como chegou, e o valor é gravado assim; por isso "Nome
  mais claro." precedido de 490 espaços (506 caracteres brutos, 16 sem os espaços) também recebe
  400 com "O motivo deve ter de 10 a 500 caracteres.". São as regras de tamanho e a mensagem de
  tamanho do motivo da rejeição de organização (RF-08 / CA-3). Criar não pede
  motivo. Nenhuma tentativa recusada (400, 403, 404, ou 409 de nome repetido ou de categoria em
  uso) gera registro. Na tela, as mesmas mensagens aparecem junto ao campo "Motivo" da janela
  (CA-13).
- **CA-12 (histórico na mesma gravação; fatia 3; decisão do usuário em 2026-12-03):** dada a
  categoria "Emprego e renda" e uma falha simulada na gravação do registro do histórico, quando o
  `ADMIN` a renomeia para "Trabalho e renda" com motivo válido, então a API responde 500 e a
  categoria continua "Emprego e renda"; com a mesma falha, criar "Educação financeira" não cria a
  categoria e remover "Emprego e renda" (sem oportunidades) não a remove. A mudança na categoria e
  o registro do histórico são gravados juntos ou nenhum dos dois.
- **CA-13 (janelas de editar e de remover; fatia 3; decisão do usuário em 2026-12-03):** dado o
  `ADMIN` na tela de categorias, quando abre a janela de editar "Emprego e renda", então ela
  mostra, além do aviso de RF-10 / CA-3 e do campo "Nome", o aviso "As oportunidades desta
  categoria vão mostrar o nome novo." e o campo obrigatório "Motivo", com a dica "De 10 a 500
  caracteres. Fica no histórico das categorias."; a janela de remover (CA-6), que é a própria
  confirmação, tem o mesmo campo "Motivo", com a mesma dica, e abre com o foco nele, nunca no
  botão destrutivo "Remover categoria" (texto revisto na fatia 3; decisão do usuário em
  2026-12-03); a janela de criar não tem o campo "Motivo".
- **CA-14 (nome normalizado; fatia 3; decisão do usuário em 2026-12-03):** dada a categoria
  "Inclusão digital", quando o `ADMIN` tenta criar "Inclusão digital " (espaço no fim), " Inclusão
  digital" (espaço no começo), "Inclusão  digital" (dois espaços seguidos), "Inclusão digital"
  com U+00A0 (espaço não separável) entre as palavras ou "Inclusão digital" com U+200B (largura
  zero) logo depois de "Inclusão", ou renomear outra categoria para um desses nomes, então a API
  responde 409 com `Já existe a categoria "Inclusão digital".` e nada muda (texto revisto na
  fatia 3; decisão do usuário em 2026-12-03; anterior: "Já existe uma categoria com este
  nome."). Antes de validar,
  comparar e gravar, o nome é normalizado: perde os caracteres invisíveis (U+200B a U+200D,
  U+2060, U+FEFF, U+00AD, as marcas de direção U+202A a U+202E e U+2066 a U+2069 e os caracteres
  de controle, exceto a tabulação e a quebra de linha, que viram espaço); U+00A0 e os demais
  espaços Unicode viram espaço comum; as pontas são aparadas; e espaços seguidos viram um só.
  Assim, criar "  Educação   financeira " responde 201 e grava "Educação financeira", que é o nome
  devolvido na resposta e na lista. A conferência de nome repetido usa a chave tirada deste nome
  normalizado (CA-19). As letras parecidas de outros alfabetos (como o "о" cirílico
  no lugar do "o" latino) ficam para depois (item 13 de [`cenarios/fatia-3.md`](cenarios/fatia-3.md)).
- **CA-15 (nome inválido depois de normalizado; fatia 3; decisão do usuário em 2026-12-03):** dado
  o `ADMIN`, quando tenta criar uma categoria, ou renomear uma, com o nome `"   "` ou com um nome
  só com U+200B, então a API responde 400 com "Informe o nome da categoria." no campo `nome`; com
  "Ab", com " Ab " ou com 61 caracteres depois de normalizado (CA-3), responde 400 com "O nome deve
  ter de 3 a 60 caracteres."; com "123", responde 400 com "Escreva o nome com pelo menos uma
  letra.". O tamanho e a letra são conferidos depois da normalização (CA-14); letra com ou sem
  acento conta. Antes de normalizar, o valor bruto tem teto de 200 caracteres: um nome com 201
  caracteres brutos, inclusive um feito só de espaços ou só de U+200B, recebe 400 com "O nome deve
  ter de 3 a 60 caracteres." no campo `nome`, sem chegar à normalização; já "Educação financeira"
  precedido de 181 espaços (200 caracteres brutos) é aceito e gravado como "Educação financeira".
  Em todos os casos de recusa nada é criado nem alterado e o histórico não ganha registro. Nos
  limites, "Ana" e um nome de 60 caracteres são aceitos. Na tela, a mensagem do 400 aparece junto
  ao campo "Nome". (Teto do valor bruto: decisão do usuário em 2026-12-03.)
- **CA-16 (pedidos simultâneos; fatia 3; decisão do usuário em 2026-12-03):** dado que não existe
  a categoria "Educação financeira", quando dois pedidos de criar "Educação financeira" chegam ao
  mesmo tempo (clique duplo, duas abas ou nova tentativa depois de a resposta se perder), então um
  recebe 201 e o outro 409 com "Já existe uma categoria com este nome.", nunca 500, e existem uma
  categoria e um registro `CRIADA`; da mesma forma, duas renomeações simultâneas de categorias
  diferentes para "Educação financeira" terminam com uma resposta 200, uma 409 com a mesma
  mensagem e um registro `RENOMEADA`. No teste, a corrida é simulada pela recusa do índice único
  da chave normalizada (CA-19) no momento de gravar. Aqui a mensagem é a genérica, sem o nome,
  porque a recusa vem do índice único sem que a categoria existente tenha sido lida, e depois da
  recusa do banco a transação não pode mais consultá-la; quando a conferência anterior à gravação
  encontra a categoria existente, vale `Já existe a categoria "<nome gravado>".` (CA-2, CA-14 e
  CA-19). (Item 5 de [`cenarios/fatia-3.md`](cenarios/fatia-3.md). Mensagem da corrida: decisão
  do orquestrador na fatia 3, em 2026-12-03, ao rever o texto de duplicata.)
- **CA-17 (categoria que sumiu; fatia 3; decisão do usuário em 2026-12-03):** dada a janela de
  editar ou de remover "Educação financeira" aberta e a categoria já removida por outro `ADMIN`,
  quando o `ADMIN` envia com motivo válido, então a API responde 404 (CA-9), a janela mostra "A
  categoria "Educação financeira" não existe mais. Ela pode ter sido removida há pouco." e, ao
  fechar a janela, a lista é recarregada, já sem a categoria, e o foco vai para o título da
  página. O histórico não ganha registro. (Item 7 de [`cenarios/fatia-3.md`](cenarios/fatia-3.md).)
- **CA-18 (renomear para o mesmo nome; fatia 3; decisão do usuário em 2026-12-03):** dada a
  categoria "inclusão digital", quando o `ADMIN` a renomeia para "Inclusão digital" com o motivo
  "Corrige a letra maiúscula.", então a API responde 200, a categoria passa a "Inclusão digital",
  sem 409 (a conferência de nome repetido, pela chave do CA-19, não compara a categoria com ela
  mesma), e o histórico
  ganha um registro `RENOMEADA`, com o nome anterior "inclusão digital" e o nome novo "Inclusão
  digital"; sem motivo, a resposta é 400 com "Informe o motivo." (CA-11), como em toda
  renomeação. Qualquer diferença no nome normalizado, mesmo só de maiúsculas e minúsculas, é
  renomeação. Dada a categoria "Inclusão digital", quando o `ADMIN` a renomeia para "Inclusão
  digital" ou para " Inclusão  digital " (nome normalizado idêntico ao atual, CA-14) com motivo
  válido, então a API responde 200 com a categoria como está, nada é gravado e o histórico não
  ganha registro. O motivo é conferido na validação do pedido, antes da comparação: sem ele, a
  resposta é 400 também nesse caso.
- **CA-19 (nome repetido pela chave normalizada; fatia 3; decisão do usuário em 2026-12-03):**
  a unicidade compara uma chave tirada do nome já normalizado (CA-14): sem acentos (decomposição
  NFD e retirada das marcas diacríticas), em minúsculas e só com letras, sem números, espaços,
  pontuação nem símbolos (complemento do usuário em 2026-12-03: os dígitos também são
  ignorados). Como o CA-15 exige pelo menos uma letra, a chave nunca fica vazia. A chave fica numa coluna própria da categoria, com índice único, o que
  cobre também a corrida de duas gravações (CA-16); o nome exibido continua como o `ADMIN`
  digitou, com a normalização do CA-14. Dada a categoria "Inclusão digital", quando o `ADMIN`
  tenta criar "InclusaoDigital", "inclusao-digital", "INCLUSÃO DIGITAL!", "Inclusão.Digital",
  "Inclusão digital 2" ou "Inclusão Digital 2026", então a API responde 409 com `Já existe a categoria "Inclusão digital".`, nada é criado e o
  histórico não ganha registro; quando renomeia outra categoria para "inclusao digital", a API
  responde 409 com a mesma mensagem e nada muda; quando renomeia a própria "Inclusão digital"
  para "InclusaoDigital" com motivo válido, a API responde 200, a categoria passa a
  "InclusaoDigital" e o histórico ganha um registro `RENOMEADA` (a chave é a mesma e a
  conferência exclui a própria categoria, como no CA-18). Quando o `ADMIN` cria "Educação
  financeira", a API responde 201 e a categoria é gravada com o nome "Educação financeira" e a
  chave "educacaofinanceira". A regra compara chaves inteiras, não procura um nome dentro do
  outro: dada a categoria "Educação", criar "Educação financeira" responde 201, porque as chaves
  "educacaofinanceira" e "educacao" são diferentes.
- **CA-20 (remoção que perde a corrida; fatia 4; item 26 de
  [`cenarios/fatia-4.md`](cenarios/fatia-4.md), decisão do usuário em 2026-12-03):** dada a
  categoria "Educação financeira" sem oportunidades, quando o `ADMIN` a remove com motivo válido
  no mesmo momento em que uma organização publica uma oportunidade nela e a publicação grava
  primeiro (no teste, a recusa da chave estrangeira simulada na remoção), então a API responde 409
  com o texto de CA-7, nunca 500, a categoria continua existindo e o histórico não ganha registro.
  O lado da publicação está em RF-11 / CA-14.

#### RF-10

**Restrições de tema e de idade do edital.** Atores: `ADMIN`, `ORGANIZACAO`. Prioridade:
essencial.

> Como responsável pela plataforma, quero que o sistema não tenha conteúdo de saúde, esporte ou
> religião nem oportunidades para menores de 18 anos, para cumprir o edital.

A moderação é humana: o `ADMIN` rejeita a organização que atua fora das regras (RF-08) e remove
a oportunidade que foge a elas (RF-18). O sistema avisa quem publica.

- **CA-1:** dado um banco vazio, quando as migrações e os dados iniciais são aplicados, então a
  lista de categorias contém exatamente: "Documentação e cidadania", "Orientação jurídica",
  "Qualificação profissional", "Inclusão digital", "Empreendedorismo" e "Emprego e renda".
- **CA-2:** dada uma `ORGANIZACAO` aprovada, quando abre o formulário de criar ou editar
  oportunidade, então a tela mostra o aviso "Publique apenas oportunidades gratuitas, para
  pessoas com 18 anos ou mais. Oportunidades de saúde, esporte ou religião não são aceitas e
  serão removidas."
- **CA-3:** dado o `ADMIN`, quando abre o formulário de criar ou editar categoria, então a tela
  mostra o aviso "Não crie categorias de saúde, esporte ou religião: o edital não permite."
- **CA-4:** dada a lista fixa de públicos prioritários, quando ela é exibida no formulário e no
  filtro, então contém apenas os sete valores do [vocabulário](#vocabulário-do-domínio); nenhum
  se refere a crianças ou adolescentes.
- **CA-5:** dados os dados de demonstração (RNF-08), quando são conferidos na Fase 7, então
  nenhuma categoria, organização ou oportunidade trata de saúde, esporte ou religião nem se
  dirige a menores de 18 anos.

### Oportunidades

#### RF-11

**Criar oportunidade (CRUD 2).** Ator: `ORGANIZACAO` com status `APROVADA`. Prioridade:
essencial.

> Como organização aprovada, quero publicar uma oportunidade gratuita, para que as pessoas que
> precisam dela a encontrem.

A oportunidade pertence sempre à organização do usuário que a criou.

- **CA-1:** dada uma organização `APROVADA`, quando cria a oportunidade com título "Curso
  gratuito de informática básica", descrição de 60 caracteres, categoria "Inclusão digital",
  público prioritário `PESSOAS_50_MAIS`, modalidade `PRESENCIAL`, cidade "Recife", UF `PE`, prazo
  2026-12-31, 30 vagas, sem link, local "Rua da Aurora, 100 — Boa Vista" e início 2027-01-05 às
  14:00, então a API responde 201 e a oportunidade aparece em "Minhas oportunidades" (RF-12) e na
  busca pública (RF-15). (Local e início acrescentados na fatia 4.)
- **CA-2:** dada uma organização `PENDENTE` ou `REJEITADA`, quando tenta criar uma oportunidade,
  então a API responde 403 e a tela mostra "Sua organização ainda não foi aprovada para
  publicar."
- **CA-3:** dado o prazo 2026-11-30 (ontem), quando a oportunidade é enviada, então a API
  responde 400 com "O prazo deve ser hoje ou uma data futura." No formulário, o grupo de dia, mês
  e ano do prazo (RNF-10 / CA-11) tem a legenda "Prazo para se inscrever", o mesmo texto do cartão
  (/gate da fatia 4, 2026-12-03).
- **CA-4:** dados, um de cada vez, título com 4 caracteres, 0 vagas, uma categoria que não
  existe, o público prioritário `CRIANCAS` e a UF `XX`, quando a oportunidade é enviada, então a
  API responde 400 indicando o campo inválido e nada é criado.
- **CA-5 (construído na fatia 4; texto reescrito na fatia 2, como RF-03 / CA-3; decisão do usuário em 2026-12-03):** dado o
  link `exemplo.org/curso` digitado no formulário, quando a pessoa sai do campo ou envia, então o
  campo passa a mostrar `https://exemplo.org/curso` e a oportunidade é criada com esse link; dado
  o link `https://exemplo.org/curso`, a oportunidade é criada. Enviados direto à API, um de cada
  vez, `http://exemplo.org/curso` recebe 400 com "Endereços com http:// não são aceitos. Use um que
  comece com https://.", e `javascript:alert(1)` e `exemplo.org/curso` (sem esquema) recebem 400
  com "Digite um endereço válido, como https://exemplo.org.", no campo `link`, e nada é criado; na
  tela, os dois primeiros mostram as mesmas mensagens sem chamar a API (regra "Link" do
  vocabulário).
- **CA-6:** dadas as organizações aprovadas A e B, quando A envia a criação informando o
  identificador de B como dona, então a oportunidade criada pertence a A. Ignorar o dono informado
  é o comportamento deste caso, não uma regra global: no cadastro, o campo `perfil` no corpo faz a
  API responder 400, como em RF-01 / CA-4 ([RS-12](03-seguranca.md#rs-12)).
- **CA-7 (fatia 4):** dada a modalidade `PRESENCIAL` ou `HIBRIDA`, uma de cada vez, sem local,
  quando a oportunidade é enviada, então a API responde 400 indicando o campo `local` com "Informe
  o endereço onde a oportunidade acontece." e nada é criado; com local de 4 ou de 201 caracteres,
  a API responde 400 indicando o campo `local`; dada a modalidade `ONLINE` sem local, a API
  responde 201 e o cartão e o detalhe mostram "Online" no lugar do endereço. No formulário, o campo
  do local some quando a modalidade escolhida é `ONLINE`; se a requisição trouxer local com
  `ONLINE`, ele é descartado. (Item 29 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md), decisão
  do usuário em 2026-12-03:) o valor digitado no local fica guardado enquanto o formulário está
  aberto: com "Rua da Aurora, 100 — Boa Vista" digitado, trocar a modalidade para "Online" e voltar
  para "Presencial" mostra o campo com o mesmo valor; ele só é descartado no envio com "Online".
  Junto da modalidade aparece a dica "Para oportunidades online, não é preciso informar o
  endereço." (texto trocado na etapa cidade-ibge; ver CA-19). Desde a rodada 1 do /gate da etapa
  cidade-ibge, o cartão e o detalhe da `ONLINE` não têm a linha "Local": "Online" aparece só na
  linha "Modalidade" (RF-15 / CA-6, RF-16 / CA-17).
- **CA-8 (fatia 4):** dado o relógio fixo em 2026-12-01 às 10:00, quando a oportunidade é
  publicada sem início, então a API responde 400 indicando o campo `inicio` com "Informe a data e o
  horário de início." e nada é criado; com o início 2026-11-30 às 09:00 ou 2026-12-01 às 09:00 (já
  passou), a API responde 400 indicando o campo `inicio` com "Essa data já passou. Escolha uma data
  e um horário a partir de agora.", a tela mostra essa mensagem ao lado do campo e nada é criado;
  com o início 2026-12-01 às 11:00, a API responde 201. O início não depende do prazo de inscrição
  (P-15).
- **CA-9 (fatia 2; no formulário, fatia 4):** dada uma organização `PENDENTE`, quando o
  responsável abre "Minha organização", então vê no topo "Sua organização está em análise. Você
  poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado nesta página:
  não enviamos aviso por e-mail."; e, quando escolhe "Nova oportunidade", vê no lugar do formulário,
  sem nenhum campo para preencher, "Sua organização está em análise. Você poderá publicar
  oportunidades depois que ela for aprovada. Acompanhe o resultado em Minha organização: não
  enviamos aviso por e-mail.", com "Minha organização" como link. Dada uma organização `REJEITADA`,
  "Minha organização" mostra no topo "Sua organização não foi aprovada. Veja o motivo abaixo,
  corrija os dados e salve para pedir uma nova análise. Se discordar do motivo, fale com a equipe
  pela página Ajuda." (com "Ajuda" como link para RF-32, e o motivo logo abaixo, RF-07 / CA-1), e
  "Nova oportunidade" mostra, no lugar do formulário, "Sua organização não foi aprovada. Veja o
  motivo em Minha organização, corrija os dados e salve para pedir uma nova análise.", com "Minha
  organização" como link. (Textos revistos em 2026-12-02.) Nos dois casos, a tela de "Nova
  oportunidade" não tem "Cancelar": abaixo do aviso fica o link "Voltar para Minhas oportunidades",
  que leva a "Minhas oportunidades" (/gate da fatia 4, 2026-12-03).

Os critérios CA-10 a CA-17 vêm dos riscos de [`cenarios/fatia-4.md`](cenarios/fatia-4.md),
decididos pelo usuário em 2026-12-03, e são construídos na fatia 4.

- **CA-10 (texto normalizado; item 6):** dada a publicação de CA-1 com o título "  Curso gratuito
  de   informática básica " e a cidade "Recife " (ou "Recife" com U+200B no fim), quando é
  enviada, então a API responde 201 e grava "Curso gratuito de informática básica" e "Recife"; o
  local passa pela mesma normalização (regra "Texto normalizado" do vocabulário). Com o título só
  com U+00A0 e U+200B, a API responde 400 com "Informe o título." no campo `titulo`; com o título
  "12345", 400 com "Escreva o título com pelo menos uma letra."; com a cidade só com U+200B, 400
  com "Informe a cidade." no campo `cidade`; com a modalidade `PRESENCIAL` e o local só com
  espaços, 400 com a mensagem de CA-7; em todos os casos nada é criado. Dada a descrição com uma
  quebra de linha entre dois parágrafos e U+202E no meio de uma palavra, a oportunidade é gravada
  com a quebra de linha e sem o U+202E. A mesma normalização vale na edição (RF-13).
- **CA-11 (caracteres da cidade; item 6; revisto na etapa cidade-ibge, 2026-12-06, itens 2 e 17
  de [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md)):** dadas as cidades "Recife 2", "81
  99999-0000" e "PIX: Recife" com a UF `PE`, uma de cada vez, quando a oportunidade é enviada à
  API, então ela responde 400 com "Escolha uma cidade da lista." no campo `cidade` (regra
  "Cidade" do vocabulário) e nada é criado; na tela, a mesma mensagem aparece junto ao campo ao
  sair dele (RF-03 / CA-18) e no envio, sem chamar a API. "Embu-Guaçu", "Santa Bárbara d'Oeste" e
  "Santa Bárbara d’Oeste" com a UF `SP` são aceitas (201) e gravadas com o nome oficial. Vale
  também na edição (RF-13). (Antes: 400 com "O nome da cidade só pode ter letras, espaço, hífen e
  apóstrofo. Apague números e outros símbolos.", mensagem que deixa de existir, para o campo ter
  uma mensagem por vez.)
- **CA-12 (teto de um ano; item 20):** dado o relógio fixo em 2026-12-01 às 10:00, quando a
  oportunidade é publicada com o prazo 2027-12-02, então a API responde 400 com "O prazo pode ser
  de até um ano a partir de hoje. Escolha uma data até 01/12/2027." no campo `prazo` e nada é
  criado; com o início 2027-12-02 às 00:00, responde 400 com "O início pode ser em até um ano a
  partir de hoje. Escolha uma data até 01/12/2027." no campo `inicio`; com o prazo 2027-12-01 e o
  início 2027-12-01 às 23:59, responde 201. Na edição (RF-13), os mesmos valores recebem a mesma
  recusa, e nada muda, e os limites são aceitos (200). A tela mostra a mensagem do 400 junto ao
  campo.
- **CA-13 (título repetido na mesma organização; item 21):** dada a organização A com a
  oportunidade disponível "Curso gratuito de informática básica" (aberta ou encerrada), quando A
  publica outra com o título "curso gratuito de informatica basica" ou "Curso gratuito de
  informática básica!", então a API responde 409 com `Sua organização já tem a oportunidade
  "Curso gratuito de informática básica". Mude o título ou edite a que já existe.` (com o título
  gravado entre aspas duplas), nada é criado e a tela mostra a mensagem junto ao campo "Título". O
  mesmo vale ao editar outra oportunidade de A para esse título (RF-13); editar a própria sem mudar
  a chave do título não é conflito. A comparação usa a chave do vocabulário: "Curso gratuito de
  informática básica — turma 2" é aceito (201), porque o número faz parte da chave. Não há conflito
  com uma oportunidade removida de A nem com uma oportunidade de outra organização. Dois pedidos
  de A com o mesmo título chegando ao mesmo tempo (clique duplo, duas abas) terminam com um 201 e
  um 409, nunca 500, e uma oportunidade só; o 409 da corrida traz a mensagem genérica "Sua
  organização já tem uma oportunidade com este título. Mude o título ou edite a que já existe.",
  como em RF-09 / CA-16. O teto de oportunidades abertas por organização fica para depois (o
  número é regra de negócio).
- **CA-14 (categoria removida durante a publicação; item 26):** dado o formulário de publicar (ou
  de editar, RF-13) com a categoria "Educação financeira" escolhida e essa categoria removida pelo
  `ADMIN` antes do envio, inclusive no mesmo instante (no teste, a recusa da chave estrangeira
  simulada na gravação), quando a organização envia, então a API responde 400 com "A categoria
  escolhida foi removida. Escolha outra." no campo `categoriaId`, nunca 500, nada é criado nem
  alterado, e a tela recarrega a lista de categorias, já sem ela, e mostra a mensagem junto ao
  campo "Categoria". O lado da remoção está em RF-09 / CA-20.
- **CA-15 (dados de pessoas na descrição e no local; item 23):** dado o formulário de publicar ou
  de editar, quando é exibido, então os campos "Descrição" e "Local" têm a dica "Este texto aparece
  para todas as pessoas. Não escreva telefone nem endereço de uma pessoa." Apagar esse texto quando
  a organização exclui a conta é pergunta para a fatia 6 (RF-27).
- **CA-16 (envio sem confirmação; item 3):** dado o formulário de CA-1 enviado, com o botão
  travado durante o envio (RNF-09 / CA-2), quando a rede cai ou a API não responde em 20 s
  (RNF-10 / CA-16), então o botão volta a ficar disponível, o que foi preenchido continua nos
  campos e, junto do botão, no lugar da mensagem de falha de rede de RNF-10 / CA-16, aparece o
  aviso fixo "Não sabemos se a oportunidade foi publicada. Confira em Minhas oportunidades antes de
  enviar de novo.", com "Minhas oportunidades" como link, e o aviso recebe o foco (RNF-10 / CA-4).
  Na edição (RF-13), o aviso é "Não sabemos se as alterações foram salvas. Confira em Minhas
  oportunidades antes de enviar de novo."
- **CA-17 (depois de publicar; item 12):** dada a organização A com 25 oportunidades, quando ela
  publica a de CA-1, então a tela vai para "Minhas oportunidades" na página 1, com a nova no
  primeiro cartão (RF-12 / CA-5), o aviso passageiro `Oportunidade "Curso gratuito de informática
  básica" publicada.` aparece junto desse cartão (RNF-10 / CA-15) e o foco vai para o cartão.

Os critérios CA-18 e CA-19 vêm dos riscos de [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md)
e da decisão D do usuário, de 2026-12-06, e valem também na edição (RF-13).

- **CA-18 (cidade da lista do IBGE; itens 2, 4, 6, 7 e 20 de `cenarios/cidade-ibge.md`):** dada a
  publicação de CA-1 com a cidade "recife" e a UF `PE`, quando é enviada, então a API responde 201
  e a oportunidade é gravada com "Recife" e o código `2611606`; "Olinda" com UF `SP`, "Ceilândia"
  com UF `DF`, uma cidade com 201 caracteres (teto do valor bruto, antes de normalizar) e uma com
  81 caracteres depois de normalizada seguem os 400 de RF-03 / CA-16, no campo `cidade`, e
  nada é criado; `codigoIbge` e `cidadeForaDaLista` no corpo são ignorados, como em RF-03 / CA-16.
  No formulário de publicar e no de editar, "Estado (UF)" vem antes de "Cidade", e os dois seguem
  RF-03 / CA-17 e CA-18, com a mesma mensagem de cidade não encontrada; o bairro vai no campo
  "Local" (CA-7), que não é conferido com a lista.
- **CA-19 (cidade opcional na oportunidade online; decisão D e item 16):** dada a publicação de
  CA-1 com a modalidade `ONLINE`, sem local, sem cidade e com a UF `PE`, quando é enviada, então a
  API responde 201, a oportunidade fica sem cidade e sem código e aparece na busca (RF-15 / CA-19);
  com a cidade só com espaços ou só com U+200B, também 201, sem cidade; com a cidade "recife", 201
  com "Recife" e `2611606`; com "Recife 2", 400 com "Escolha uma cidade da lista.": cidade
  informada é sempre conferida. Sem a UF, `ONLINE` recebe 400 no campo `uf`. Dada a modalidade
  `PRESENCIAL` ou `HIBRIDA` sem cidade, a API responde 400 com "Informe a cidade." no campo
  `cidade` (como em CA-10) e nada é criado. No formulário, com a modalidade "Online" o rótulo do
  campo passa a "Cidade (opcional)" e a dica junto da modalidade passa a "Para oportunidades
  online, não é preciso informar o endereço nem a cidade."; o campo continua na tela, e o que foi
  escolhido nele fica guardado ao trocar de modalidade, como o local (CA-7). Com o campo vazio e o
  erro "Informe a cidade." na tela, mudar a modalidade para "Online" tira esse erro na hora
  (rodada 1 do /gate da etapa cidade-ibge, 2026-12-06).

#### RF-12

**Listar as próprias oportunidades (CRUD 2).** Ator: `ORGANIZACAO`. Prioridade: essencial.

> Como organização, quero ver tudo o que publiquei, para acompanhar e manter minhas
> oportunidades.

- **CA-1:** dada a organização A com duas oportunidades (uma com prazo 2026-12-31 e outra com
  prazo 2026-11-30) e a organização B com uma, quando A abre "Minhas oportunidades", então vê
  exatamente as duas dela, com título, categoria, prazo, vagas e a situação "Aberta" e
  "Encerrada", respectivamente.
- **CA-2:** dada uma organização sem oportunidades, quando abre "Minhas oportunidades", então a
  tela mostra "Você ainda não publicou oportunidades."
- **CA-3 (revisto na fatia 4; item 1 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md), decisão do
  usuário em 2026-12-03):** dada uma oportunidade removida pela própria organização (RF-14), quando
  a organização abre "Minhas oportunidades", então ela não aparece. Dada a oportunidade "Curso
  gratuito de informática básica" removida pelo `ADMIN` em 2026-12-01 com o motivo "Oferece
  atendimento de saúde, o que o edital não permite" (RF-18), quando a organização abre "Minhas
  oportunidades", então ela aparece com o título e o selo "Removida" no lugar da situação "Aberta"
  ou "Encerrada" (o selo é texto, não só cor), sem prazo nem vagas, sem nenhuma ação ("Editar" e
  "Remover" não aparecem) e, dentro do cartão, o aviso fixo em destaque (RNF-10 / CA-15, "Fixos")
  "Removida pelo administrador em 01/12/2026. Motivo: Oferece atendimento de saúde, o que o edital
  não permite."; quando o motivo já termina com ponto, o ponto final do aviso não se repete.
  (Antes: a removida pelo `ADMIN` também sumia da lista. Selo, aviso fixo e linha sem prazo e
  vagas: /gate da fatia 4, 2026-12-03.)
- **CA-4:** dado um `CIDADAO`, quando pede a lista de oportunidades próprias, então a API
  responde 403.
- **CA-5 (ordem; fatia 4; item 12):** dada a organização A com as oportunidades "Oficina de
  currículo" (criada em 2026-11-20), "Mutirão de emissão de documentos" (2026-11-25) e "Curso
  gratuito de informática básica" (2026-11-28), quando ela abre "Minhas oportunidades", então a
  ordem é a do curso, a do mutirão e a da oficina: a mais recente primeiro, pela data de criação,
  nas páginas de RNF-10 / CA-12. Editar uma oportunidade não muda a ordem; depois de salvar, a tela
  volta à mesma página (RF-13 / CA-10).
- **CA-6 (organização fora de `APROVADA`; fatia 4; item 15):** dada a organização `REJEITADA` (ou
  `PENDENTE` depois de uma rejeição, RF-07 / CA-3) com duas oportunidades publicadas quando estava
  `APROVADA`, quando ela abre "Minhas oportunidades", então a tela mostra no topo o aviso fixo
  "Suas oportunidades não aparecem na busca enquanto a organização não for aprovada. Veja o motivo
  em Minha organização.", com "Minha organização" como link, e os cartões não têm "Editar", mas
  continuam com "Remover" (P-8). Com a organização `APROVADA`, o aviso não aparece e os cartões
  têm "Editar" e "Remover". (/gate da fatia 4, 2026-12-03:) o texto acima vale só para a
  organização `REJEITADA`, a única que tem motivo para ver: quando a rejeitada salva o perfil e
  volta a `PENDENTE` (RF-07 / CA-3), o motivo é apagado ([`04-uml/classes.md`](04-uml/classes.md)) e "Minha organização" não o mostra mais. Dada a
  organização `PENDENTE`, recém-cadastrada (sem oportunidades, com a mensagem de CA-2) ou depois de
  uma rejeição (com as oportunidades antigas), o aviso fixo do topo é "Sua organização está em
  análise. Depois que ela for aprovada, você poderá publicar e suas oportunidades aparecerão na
  busca. Acompanhe o resultado em Minha organização.", com "Minha organização" como link e sem
  "Veja o motivo"; os cartões seguem a mesma regra (sem "Editar", com "Remover").
- **CA-7 (cidade fora da lista do IBGE; item 11 de
  [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md), decisão do usuário em 2026-12-06):** dada
  a organização A com a oportunidade não removida "Oficina de currículo", de dado antigo com a
  cidade "Recif", UF `PE` e sem código, e a oportunidade "Mutirão de emissão de documentos" com
  código, quando A abre "Minhas oportunidades", então a resposta traz `cidadeForaDaLista: true` só
  na primeira e o cartão dela mostra o aviso fixo "Cidade fora da lista do IBGE." logo abaixo da
  linha da cidade (posição definida na rodada 1 do /gate da etapa cidade-ibge); quando o cartão
  tem "Editar" (CA-6), o aviso continua com "Veja os detalhes em Editar." (a correção pode estar
  travada por inscrição aceita, RF-13 / CA-11); o cartão do
  mutirão não mostra aviso. Cartão de oportunidade removida pelo `ADMIN` (CA-3) não mostra o
  aviso. A marca nunca aparece na busca nem no detalhe públicos (RF-15 / CA-19).
- **CA-8 (resumo da descrição no cartão; item 1 de
  [`cenarios/descricao-no-cartao.md`](cenarios/descricao-no-cartao.md), decisão do usuário em
  2026-12-08):** dada a organização A com a oportunidade "Oficina de currículo", de descrição
  "Montagem de currículo e simulação de entrevista.", quando A abre "Minhas oportunidades", então a
  resposta traz o campo `resumo` e o cartão mostra, abaixo do título, "Montagem de currículo e
  simulação de entrevista.", sem "…"; com a descrição de 199 caracteres de RF-15 / CA-22
  ("abcdefghi" repetido 20 vezes, separado por um espaço), o cartão mostra o mesmo resumo de 140
  caracteres terminado em "…". O resumo segue a mesma regra de RF-15 / CA-22 (espaços, limite de 140
  caracteres contando o "…", corte no fim da palavra, sinais tirados do fim e no máximo 2 linhas na
  tela). O cartão da oportunidade removida pelo `ADMIN` (CA-3) também mostra o resumo, porque o
  cartão é o mesmo.

#### RF-13

**Editar oportunidade (CRUD 2).** Ator: `ORGANIZACAO` aprovada, dona do registro. Prioridade:
essencial.

> Como organização, quero corrigir uma oportunidade publicada, para que a informação esteja
> sempre certa.

Valem as mesmas validações de RF-11, inclusive a do local (CA-7, fatia 4) e a do início
obrigatório; a recusa de início no passado vale na publicação (RF-11 / CA-8, P-15). Na edição, o
início pode estar no passado, mas não antes da data de publicação (CA-14, Fase 7).

- **CA-1:** dada uma oportunidade própria com 30 vagas e prazo 2026-12-31, quando a organização
  muda para 40 vagas e prazo 2027-01-15, então a API responde 200 e a busca pública mostra os
  novos valores.
- **CA-2:** dada uma oportunidade de outra organização, quando a organização tenta editá-la,
  então a API responde 403 e nada muda.
- **CA-3:** dada uma edição com 0 vagas ou com o prazo 2026-11-30, quando é enviada, então a API
  responde 400 e nada muda.
- **CA-4:** dada uma oportunidade com 3 inscrições `ACEITA`, quando a organização tenta reduzir
  as vagas para 2, então a API responde 409 com "O número de vagas não pode ser menor que o de
  inscrições aceitas." e nada muda.
- **CA-5:** dada uma oportunidade removida ou um identificador que não existe, quando a
  organização tenta editar, então a API responde 404.
- **CA-6:** dada uma organização que foi rejeitada depois de publicar, quando tenta editar uma
  oportunidade própria, então a API responde 403.

Valem também na edição, desde a fatia 4, RF-11 / CA-10 a CA-14 e CA-16. Os critérios abaixo vêm
dos itens 7, 12 e 27 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md), decididos pelo usuário em
2026-12-03. Ficam para depois a cópia do conteúdo a cada edição e, na Fase 6 (item 25), o texto
"Já começou em dd/mm/aaaa" no cartão e o aviso na edição da oportunidade cujo início já passou
com o prazo ainda aberto.

- **CA-7 (datas de criação e de edição; fatia 4):** dado o relógio fixo em 2026-12-01 às 10:00,
  quando a organização publica a oportunidade de RF-11 / CA-1, então ela é gravada com a criação
  em 2026-12-01 10:00 e sem data de edição; quando, com o relógio em 2026-12-03 às 15:00, a
  organização muda as vagas para 40, então a data de edição passa a 2026-12-03 15:00, a de criação
  não muda e o detalhe mostra "Atualizada em 03/12/2026" (RF-16 / CA-10). As duas datas vêm do
  relógio do servidor; datas enviadas no corpo são ignoradas (CA-9).
- **CA-8 (local, início e modalidade com inscrição aceita; contrato na fatia 4, comprovado na
  fatia 5, junto com as inscrições):** dada uma oportunidade `PRESENCIAL` com uma inscrição
  `ACEITA`, quando a organização tenta mudar o local, a cidade, a UF, o início ou a modalidade, um
  de cada vez, então a API responde 409 com "Esta oportunidade já tem inscrições aceitas: local,
  cidade, UF, início e modalidade não podem mudar. Se remover a oportunidade para publicar outra,
  quem já tem inscrição aceita perde a vaga." e nada muda. (Cidade e UF entraram na trava no gate da fatia
  5, 2026-12-04; antes, a trava e a mensagem citavam só local, início e modalidade.) Na tela de
  edição (texto e tela revistos na fatia 5, item 4 de
  [`cenarios/fatia-5.md`](cenarios/fatia-5.md), decisão do usuário em 2026-12-04; antes, a
  mensagem "... remova-a e publique outra." só aparecia junto do botão de salvar depois do 409),
  a lista de inscritos da oportunidade (endpoint 30, só a dona) informa as vagas preenchidas, e os
  cinco campos (local, cidade, UF, início e modalidade) já abrem desativados, com aparência de
  desativados, e essa mesma mensagem aparece junto do grupo de local, cidade e UF e junto do
  grupo "Início", ligada aos campos de cada grupo como descrição acessível (gate da fatia 5,
  2026-12-04); sem inscrição `ACEITA`, os cinco ficam ativos e a mensagem não aparece.
  Na mesma oportunidade, mudar a descrição, o prazo ou o link responde 200 (as vagas
  seguem CA-4). Enviar os mesmos valores (local comparado depois da normalização; cidade, desde a
  etapa cidade-ibge, pelo código IBGE que o servidor acha para o texto enviado, e, no dado antigo
  sem código, pela chave da cidade do texto gravado; regra "Cidade" do vocabulário) não é
  mudança: com a cidade gravada "Recife" (`2611606`), enviar "recife" não é mudança e enviar
  "Olinda" é. Sem inscrição `ACEITA` (só `PENDENTE` ou `RECUSADA`), mudar local, cidade, UF, início e
  modalidade é aceito (200).
- **CA-9 (campos de controle no corpo; fatia 4):** dada uma oportunidade própria, quando a
  organização envia a edição com `removida: true`, outro `id`, o identificador de outra
  organização como dona e datas de criação e de edição no corpo, então a API responde 200 e esses
  campos são ignorados: a oportunidade continua disponível, com o mesmo identificador, a mesma
  dona e as datas gravadas pelo servidor ([RS-12](03-seguranca.md#rs-12)).
- **CA-10 (depois de salvar; fatia 4):** dada a organização na página 2 de "Minhas
  oportunidades", quando edita uma oportunidade dessa página e salva com sucesso, então a tela
  volta para "Minhas oportunidades" na página 2, o aviso passageiro "Alterações salvas." aparece
  junto do cartão dela (RNF-10 / CA-15) e o foco vai para o cartão.

Os critérios CA-11 e CA-12 vêm dos itens 1 e 11 e das decisões A e D de
[`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md), decididas pelo usuário em 2026-12-06. Valem
também na edição RF-11 / CA-11, CA-18 e CA-19.

- **CA-11 (dado antigo fora da lista; item 1, decisão A):** dada a oportunidade "Oficina de
  currículo", `PRESENCIAL`, de dado antigo com a cidade "Recif", UF `PE` e sem código, sem
  inscrição `ACEITA`, quando a organização muda as vagas para 40 e envia "Recif" e `PE` como
  estavam, então a API responde 200, a cidade continua "Recif", sem código, e
  `cidadeForaDaLista` continua `true`; quando envia a cidade "Recife", então responde 200, grava
  "Recife" com `2611606` e a marca passa a `false`; quando envia "Recif" com a UF `SP`, ou
  "Ceilândia", então responde 400 com "Escolha uma cidade da lista." no campo `cidade` e nada muda.
  Dada a mesma oportunidade com uma inscrição `ACEITA`, quando a organização muda só a descrição e
  envia cidade e UF como estavam, então a API responde 200 e a oportunidade continua sinalizada;
  quando tenta corrigir a cidade para "Recife", então responde 409 com a mensagem de CA-8 e nada
  muda: a trava continua valendo para dado antigo. Na tela de edição, a cidade abre com o texto
  gravado e nada é trocado sozinho (sair sem mexer não pergunta "Sair sem salvar?"); sem inscrição
  `ACEITA`, aparece junto do campo, desde a abertura e ligada como descrição acessível, a dica
  neutra de CA-13; com inscrição `ACEITA`, o campo abre desativado como em CA-8, e junto do grupo
  aparece, além da mensagem da trava, a dica de CA-13 para a trava. (Etapa acesso-e-ajuda,
  2026-12-06: a dica passou a dizer o que fazer, CA-13; antes, só "Cidade fora da lista do
  IBGE.", nos dois casos.) Na tela, a cidade
  é comparada com a carregada pela chave de comparação, como no servidor (CA-8): "Recif " ou
  "RECIF" com `PE` não é mudança e não passa pela lista; trocar a UF mantendo "Recif" mostra "Essa
  cidade não fica nesse estado. Escolha uma cidade da lista." (RF-03 / CA-18); quando cidade e UF
  voltam ao valor carregado, o erro do campo sai. (Rodada 1 do /gate da etapa cidade-ibge,
  2026-12-06; antes, o aviso do campo sem inscrição `ACEITA` era "Cidade fora da lista do IBGE.
  Escolha uma cidade da lista.".)
- **CA-12 (edição da oportunidade online; decisão D):** dada a oportunidade `ONLINE` com a cidade
  "Recife" e a UF `PE`, sem inscrição `ACEITA`, quando a organização apaga a cidade e salva, então
  a API responde 200 e a oportunidade fica sem cidade e sem código, com a UF `PE`; quando, depois,
  muda a modalidade para `PRESENCIAL`, com o local "Rua da Aurora, 100 — Boa Vista" e sem
  cidade, então responde 400 com "Informe a
  cidade." no campo `cidade` e nada muda. Com uma inscrição `ACEITA`, apagar a cidade é mudança e
  recebe o 409 de CA-8.

O critério CA-13 vem do P4 do PR #39 e do item 7 de
[`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decididos pelo usuário em 2026-12-06,
e é construído na etapa acesso-e-ajuda.

- **CA-13 (o que fazer com a cidade fora da lista; P4 e item 7):** dada a oportunidade sinalizada
  de CA-11 ("Recif", `PE`, sem código), sem inscrição `ACEITA`, quando a organização abre a edição,
  então junto do campo "Cidade", desde a abertura e ligada como descrição acessível, aparece a dica
  neutra (RNF-10 / CA-20) "Cidade fora da lista do IBGE. Escolha a cidade na lista para
  atualizar.", sem ícone de alerta, sem a cor de erro e sem `aria-invalid` no campo (o texto não é
  o erro "Escolha uma cidade da lista." de RF-03 / CA-18, e enviar "Recif" sem mexer continua
  aceito, CA-11). Dada a mesma oportunidade com uma inscrição `ACEITA`, quando a organização abre a
  edição, então o campo abre desativado (CA-8) e a dica neutra é "Cidade fora da lista do IBGE.
  Para mudar, remova a oportunidade em Minhas oportunidades e publique outra com os dados certos."
  (a segunda frase é a mesma do caso "Não consigo mudar o local ou a data de uma oportunidade" da
  Ajuda, RF-32), sem "Escolha a cidade na lista para atualizar.", que mandaria mexer num campo
  desativado; a consequência para quem já foi aceito continua na mensagem da trava de CA-8, junto
  do grupo. O campo desativado também traz a nota curta da trava, e o motivo vem antes do caminho
  (gate da etapa, sugestão de leitura): "Cidade fora da lista do IBGE. Não pode mudar: esta
  oportunidade já tem inscrição aceita. Para mudar, remova a oportunidade em Minhas oportunidades e
  publique outra com os dados certos." Dada uma oportunidade com código, nenhuma das duas dicas aparece.

O critério CA-14 vem do item F7-2 de [`cenarios/fase-7.md`](cenarios/fase-7.md), decidido pelo
usuário em 2026-12-06 (Fase 7), e ajusta a P-15.

- **CA-14 (piso do início na edição; F7-2):** dada a oportunidade de RF-11 / CA-1 publicada com a
  criação em 2026-12-01 às 10:00 (CA-7), sem inscrição `ACEITA`, e o relógio em 2026-12-10 às
  09:00, quando a organização edita o início para 2026-11-30 às 09:00, ou envia direto à API o
  início `-999999999-01-01T00:00` ou `0999-12-31T10:00`, então a API responde 400 no campo
  `inicio` com "O início não pode ser antes da publicação da oportunidade, em 01/12/2026. Escolha
  uma data a partir desse dia.", nunca 500, e nada muda; a tela mostra essa mensagem junto do grupo
  "Início" (RNF-10 / CA-11). Com o início 2026-12-01 às 08:00 (dia da publicação, antes da hora
  dela) ou 2026-12-05 às 14:00 (já passou, mas depois da publicação), a API responde 200: na
  edição, o início continua podendo estar no passado (P-15). A comparação é pela data, sem a hora;
  a data da mensagem é a da criação, em dd/mm/aaaa, no fuso do servidor. (Antes, a edição aceitava
  qualquer início no passado, sem piso: `-999999999-01-01T00:00` quebrava na gravação com 500, e
  anos de 0001 a 0999 podiam ser gravados e aparecer na busca pública.)

#### RF-14

**Remover oportunidade (CRUD 2).** Ator: `ORGANIZACAO`, dona do registro. Prioridade: essencial.

> Como organização, quero retirar uma oportunidade que não vou mais oferecer, para não gerar
> expectativa em quem procura.

A remoção sempre é permitida, mesmo com inscrições. As pessoas inscritas não perdem o registro:
a inscrição continua na lista delas, marcada como indisponível.

Desde a fatia 4 (item 1 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md), decisão do usuário em
2026-12-03), toda remoção, da dona ou do `ADMIN` (RF-18), acrescenta um registro a um histórico
só de inserção, gravado junto com a remoção, e é pedida por `POST /api/oportunidades/{id}/remocao`,
com corpo JSON, como a remoção de categoria (RF-09), e não por `DELETE`. A dona remove sem motivo;
o motivo é obrigatório só para o `ADMIN` (RF-18 / CA-3). A tela e o endpoint de leitura desse
histórico ficam para depois; nesta fatia, ele é só gravado, e o que a organização lê é o aviso de
RF-12 / CA-3.

- **CA-1 (janela revista na fatia 4; item 14):** dada uma oportunidade própria sem inscrições,
  quando a organização escolhe "Remover" no cartão, então abre uma única janela, que é a própria
  confirmação, com o título `Remover a oportunidade "Curso gratuito de informática básica"?` (o
  título entre aspas duplas), o texto "A oportunidade sai da busca e da sua lista em Minhas
  oportunidades. Quem se inscreveu verá 'Oportunidade indisponível'. Não é possível desfazer."
  (consequência principal acrescentada no /gate da fatia 4, critério 13 da skill
  `criterios-do-andre`, 2026-12-03), o botão principal "Remover oportunidade", com estilo destrutivo, e o botão
  "Cancelar"; como a janela da dona não tem campo de motivo, o foco inicial fica em "Cancelar",
  nunca no botão destrutivo. Quando ela escolhe "Remover oportunidade", então a API responde 204,
  a oportunidade some de "Minhas oportunidades" e da busca pública, e o detalhe dela responde 404.
  (Antes: janela "Remover a oportunidade 'Curso gratuito de informática básica'?", sem a
  consequência.)
- **CA-2:** dada uma oportunidade própria com duas inscrições, quando a organização a remove,
  então a API responde 204 e cada pessoa inscrita vê a inscrição em "Minhas inscrições" com o
  aviso "Oportunidade indisponível" (RF-20 / CA-3).
- **CA-3:** dada uma oportunidade de outra organização, quando a organização tenta removê-la,
  então a API responde 403 e a oportunidade continua disponível.
- **CA-4:** dada a janela de confirmação aberta, quando a organização escolhe "Cancelar", então
  nenhuma requisição de remoção é feita.
- **CA-5:** dada uma oportunidade já removida, quando a organização tenta removê-la de novo,
  então a API responde 404.
- **CA-6 (registro da remoção; fatia 4; item 1):** dado o relógio fixo em 2026-12-01 às 10:30,
  quando a responsável pela organização A remove a oportunidade "Curso gratuito de informática
  básica", então o histórico ganha um registro com a ação de remoção, o identificador e o perfil
  (`ORGANIZACAO`) de quem removeu, a data e a hora, a cópia do título e nenhum motivo; o corpo da
  dona não leva motivo e, se levar, ele é ignorado. Com uma falha simulada na gravação do
  registro, a API responde 500 e a oportunidade continua disponível: a remoção e o registro são
  gravados juntos ou nenhum dos dois. Nenhum registro é alterado nem apagado, a API não oferece
  edição nem remoção do histórico, e o registro não impede a exclusão da conta de quem removeu
  (RF-27; [RS-32](03-seguranca.md#rs-32)). Nenhuma tentativa recusada (403, 404) gera registro.
- **CA-7 (lista depois de remover; fatia 4; item 13):** dada a organização com 21 oportunidades,
  na página 2 de "Minhas oportunidades", que tem um só cartão, quando ela remove essa
  oportunidade, então a lista é recarregada e, como a página 2 ficou vazia, a tela vai para a
  página 1, o aviso passageiro `Oportunidade "<título>" removida.` aparece no fim da lista e o foco
  vai para o último cartão dela. Dada a página 1 com 20 cartões, quando ela remove o terceiro,
  então a lista é recarregada na mesma página, o aviso aparece no lugar do cartão removido e o foco
  vai para o cartão que passou a ocupar esse lugar (o próximo); removendo o último cartão da
  página, o foco vai para o anterior. Removendo a única oportunidade, a tela mostra a mensagem de
  RF-12 / CA-2 e o foco vai para o título da lista. O foco nunca fica no `body`.

#### RF-15

**Busca pública com filtros.** Atores: visitante e todos os perfis. Prioridade: essencial.

> Como pessoa que procura um serviço gratuito, quero buscar oportunidades escrevendo o que procuro
> com as minhas palavras (o tema, a cidade, o público ou a organização) e escolhendo categoria e
> público prioritário, sem precisar de conta, para achar rápido o que serve para mim.

A busca mostra apenas oportunidades **disponíveis e abertas** (ver
[vocabulário](#vocabulário-do-domínio)), da que tem o prazo mais próximo para a que tem o prazo
mais distante. Os três filtros ("O que você procura?", categoria e público prioritário) são
opcionais e se combinam por E. O texto procura cada palavra pelo começo da palavra, sem diferenciar
maiúsculas, minúsculas nem acentos, no título, na descrição, na cidade, no nome da categoria e no
nome da organização, e também no público prioritário e na categoria por um dicionário de rótulos e
sinônimos (CA-14, CA-16 e CA-17). Modalidade, local e UF não são procurados. (Busca ampliada,
decisões do usuário de 2026-12-05, itens 1 a 23 de
[`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md): saem o campo de cidade e as sugestões
de cidade, e categoria e público passam a valer só ao tocar em "Buscar". Antes, o filtro de cidade
comparava o nome inteiro e o texto procurava o trecho só no título e na descrição.)

Dados usados nos critérios (todas de organizações `APROVADA`, salvo O5):

| | Título | Descrição | Categoria | Público | Organização | Cidade/UF | Prazo |
|---|---|---|---|---|---|---|---|
| O1 | Mutirão de emissão de documentos | Emissão gratuita de RG, CPF e segunda via de certidão de nascimento. | Documentação e cidadania | `GERAL` | Associação Bairro Unido | São Paulo/SP | 2026-12-10 |
| O2 | Oficina de empreendedorismo para mulheres | Como formalizar o seu negócio, com horário flexível. | Empreendedorismo | `MULHERES` | Coletivo Travessia | Recife/PE | 2026-12-20 |
| O3 | Curso gratuito de informática básica | Aulas de computador para iniciantes. | Inclusão digital | `PESSOAS_50_MAIS` | Coletivo Travessia | Recife/PE | 2026-12-15 |
| O4 | Oficina de currículo | Montagem de currículo e simulação de entrevista. | Emprego e renda | `DESEMPREGADOS` | Coletivo Travessia | Recife/PE | 2026-11-30 (encerrada) |
| O5 | Plantão de orientação jurídica | Atendimento com advogados voluntários. | Orientação jurídica | `GERAL` | Instituto Ponte (`REJEITADA`) | Recife/PE | 2026-12-18 |

- **CA-1:** dado um visitante sem login, quando abre a busca sem filtros, então a API responde
  200 com O1, O3 e O2, nessa ordem; O4 e O5 não aparecem.
- **CA-2 (revisto na busca ampliada, 2026-12-05; antes, filtro de cidade):** dado o texto
  "recife" (ou "rec", começo da palavra), quando a busca é feita, então o resultado é O3 e O2,
  nessa ordem; dado o texto "travessia" (nome da organização), também O3 e O2; dado "bairro", O1.
  Dado o texto "rio", então a lista vem vazia: "horário", na descrição de O2, contém "rio" mas não
  começa por ele (item 10).
- **CA-3 (revisto na busca ampliada):** dado o texto "sao paulo" (sem acento), quando a busca é
  feita, então o resultado é O1; com "São Paulo SP" ou "Paulo SP", também O1 (a sigla de UF é
  ignorada, CA-17).
- **CA-4 (revisto na busca ampliada):** dados o texto "Recife", a categoria "Empreendedorismo" e o
  público prioritário `MULHERES`, quando a busca é aplicada, então o resultado é apenas O2.
- **CA-5 (revisto na busca ampliada, itens 9 e 13; antes, "Tente mudar os filtros." com o botão
  "Limpar filtros" logo abaixo):** dado o texto "Manaus" aplicado, sem categoria nem público,
  quando a busca é feita, então a API responde 200 com lista vazia e a tela mostra só o texto
  "Nenhuma oportunidade encontrada. Tente palavras como curso, internet, Salvador ou mulheres.",
  sem botão junto da mensagem (o "Limpar filtros" de CA-9 continua ao lado de "Buscar", porque há
  filtro aplicado; no teste, há exatamente um botão "Limpar filtros", e ele vem antes da
  mensagem). Dada a lista vazia com a categoria ou o público prioritário aplicados, com ou sem
  texto (no teste, a categoria "Orientação jurídica", que só O5 tem), então a mensagem ganha no fim
  "Ou limpe os filtros acima.": "Nenhuma oportunidade encontrada. Tente palavras como curso,
  internet, Salvador ou mulheres. Ou limpe os filtros acima.", também sem botão; só com o texto
  aplicado, essa frase não aparece. (/gate da fatia 4, 2026-12-03:) dado um banco sem nenhuma
  oportunidade disponível e aberta, quando a busca é feita sem filtro, então a API responde 200
  com lista vazia e a tela mostra "Ainda não há oportunidades abertas. Volte mais tarde.", sem
  "Tente palavras" e sem "Limpar filtros"; a região de CA-12 anuncia a mensagem que aparecer. As
  palavras de exemplo acham algo nos dados de demonstração (CA-18).
- **CA-6:** dado o resultado de CA-1, quando a tela é exibida, então cada oportunidade aparece em
  um cartão com título, nome da organização, categoria, público prioritário, modalidade, cidade e
  UF, local (ou "Online"), prazo, início e vagas, com os textos de tela de RNF-10 / CA-6 e as
  datas em dd/mm/aaaa (RNF-10 / CA-5). (Local e início acrescentados na fatia 4.) O prazo para se
  inscrever aparece antes do início (F7-26 de [`cenarios/fase-7.md`](cenarios/fase-7.md), decisão
  do usuário em 2026-12-06: antes, o início vinha primeiro, e quem lê de cima para baixo o tomava
  pelo prazo; só apresentação, sem mudar a P-15). As vagas
  aparecem como total, "30 vagas no total" (com 1, "1 vaga no total"), no cartão e no detalhe
  (fatia 4; item 30); as vagas restantes ficam para depois. (Etapa cidade-ibge, decisão D de
  [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md), 2026-12-06:) na oportunidade `ONLINE`, com
  ou sem cidade gravada, o cartão não tem a linha "Local" nem a linha "Cidade" (nem cidade, nem
  UF) e "Online" aparece uma vez só, na linha "Modalidade" (rodada 1 do /gate da etapa
  cidade-ibge; antes, "Online" no lugar do local, da cidade e da UF); nas modalidades `PRESENCIAL`
  e `HIBRIDA`, nada muda.
- **CA-7:** dado o filtro de público prioritário com o valor `XYZ`, quando a busca é feita, então
  a API responde 400. (Fatia 4; item 22:) a resposta indica o parâmetro em `campos`
  (`publicoPrioritario`), como os erros de campo dos formulários. (Busca ampliada, item 21:) o
  parâmetro `cidade` saiu: `GET /api/oportunidades?cidade=Manaus` responde 200 com o resultado de
  CA-1, sem filtrar nada, e a operação de sugestões de cidade (`GET /api/oportunidades/cidades`)
  deixa de existir: o endereço não devolve lista de cidades.
- **CA-8 (removido na busca ampliada, 2026-12-05, itens 1 e 21 de
  [`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md)):** era a lista de sugestões do campo
  de cidade (combobox, fatia 4), que saiu com o campo. A cidade passou a ser procurada pelo texto
  (CA-2).
- **CA-9 (fatia 4; revisto na busca ampliada):** dada a busca, quando é exibida, então logo
  abaixo dos três campos ficam, lado a lado e nessa ordem, o botão "Buscar" e, só com algum filtro
  aplicado (texto, categoria ou público prioritário no endereço), o botão "Limpar filtros", também
  lado a lado a 360 px. Dados os filtros de CA-4 aplicados, quando a pessoa escolhe "Limpar
  filtros", então os três campos ficam vazios, o endereço fica sem filtros, o resultado volta a ser
  o de CA-1 (O1, O3 e O2) na página 1, o botão "Limpar filtros" some e o foco vai para o campo "O
  que você procura?". Sem nenhum filtro aplicado, o botão não aparece, nem com uma categoria
  escolhida e ainda não aplicada (CA-11). A lista vazia não tem botão (CA-5).
- **CA-10 (fatia 4; revisto na busca ampliada):** dadas 25 oportunidades disponíveis e abertas, 22
  delas em Recife, quando a pessoa está na página 2 da busca sem filtros, escreve "Recife" em "O
  que você procura?" e toca em "Buscar", então a busca volta à página 1 ("Página 1 de 2", RNF-10 /
  CA-12); o mesmo vale para aplicar uma categoria ou um público e para "Limpar filtros". Quando ela
  vai para a página 2 da busca por "Recife", então o endereço da tela contém `texto=Recife` e o
  número da página; quando abre o detalhe de uma oportunidade e usa o botão voltar do navegador,
  então a busca reaparece com "Recife" no campo de texto, "Página 2 de 2" e os mesmos resultados; e
  abrir esse endereço em outra aba mostra a mesma busca.
- **CA-11 (fatia 4; revisto na busca ampliada, itens 6 e 7, que revêem o "aplica ao escolher"
  da categoria e do público):** dada a busca, quando a pessoa digita "Recife" letra a letra em "O
  que você procura?" ou escolhe uma categoria ou um público prioritário, com clique ou a cada passo
  das setas do teclado no seletor, então nenhuma busca é feita, o endereço da tela não muda e
  nenhuma entrada é criada no histórico do navegador (no teste: passando por "Inclusão digital"
  com as setas, nenhuma chamada à API). Os três filtros são aplicados juntos, somente pelo botão
  "Buscar" ou pela tecla `Enter` no campo de texto; só então a busca é feita, na página 1, e o
  endereço muda (CA-10): com a categoria "Inclusão digital" escolhida, tocar em "Buscar" faz uma
  chamada com essa categoria e o resultado é O3. A categoria ou o público escolhido continua
  marcado no seletor enquanto não é aplicado. Ao aplicar, o texto vai sem os espaços das pontas;
  dada a busca aplicada com "Recife", com o campo apagado (ou só com espaços), aplicar tira o texto
  do endereço e a busca é feita sem ele. Enquanto a resposta não chega, o botão mostra "Buscando..."
  (o estado de carregando do `Button`) e volta a "Buscar" com a resposta ou com a falha. Quando
  vários pedidos seguidos estão em andamento (no teste, `Enter` no campo com "Inclusão digital"
  escolhida e, antes da resposta, `Enter` de novo com "Empreendedorismo"), a tela mostra só a
  resposta do último, mesmo que a do primeiro chegue por último: a lista mostra o resultado de
  "Empreendedorismo". (Acrescentado na 2ª rodada do portão de qualidade de 2026-12-02 e revisto na
  fatia 4, item 16 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md); antes da busca ampliada, a
  categoria e o público eram aplicados assim que um valor era escolhido.)
- **CA-12 (anúncio do resultado; fatia 4; item 11 de
  [`cenarios/fatia-4.md`](cenarios/fatia-4.md); revisto na busca ampliada, item 6):** dada a busca
  aplicada com o texto "Recife", quando o resultado chega, então logo acima da lista aparece "2
  oportunidades encontradas." numa região `role="status"` (com uma, "1 oportunidade encontrada.";
  com 22 em duas páginas, "22 oportunidades encontradas.", o total e não o da página); com a lista
  vazia, a região anuncia a mensagem de CA-5. Em largura menor que 768 px, quando a busca é
  aplicada pelo botão "Buscar" ou pela tecla `Enter`, a página rola até essa linha sem tirar o foco
  do controle usado. Quando a busca falha (rede, 5xx ou 20 s sem resposta, RNF-10 / CA-16), o aviso
  de falha aparece nesse mesmo lugar, logo acima da lista, e a página rola até ele do mesmo jeito;
  a 360 px, depois de aplicar, a linha do resultado ou o aviso de falha fica dentro da área visível
  (conferido no teste no navegador).
- **CA-13 (valor inválido no endereço; fatia 4; item 22; revisto na busca ampliada):** dado o
  endereço da busca com `texto=a` (1 letra), com um texto de 81 caracteres ou com
  `publicoPrioritario=XYZ`, quando a tela abre, então ela ignora o valor inválido, como já faz com
  `pagina=abc`: a busca é feita sem esse filtro, o campo ou o seletor correspondente fica vazio e
  nenhuma mensagem de erro aparece; os demais filtros válidos do endereço são aplicados. Dado um
  endereço antigo com `cidade=Recife`, a tela ignora esse parâmetro: o campo de texto fica vazio e
  o resultado é o de CA-1.
- **CA-14 (filtro de texto na API; pedido do usuário em 2026-12-05; revisto na busca ampliada,
  itens 10, 15, 19 e 22):** o parâmetro opcional `texto` de `GET /api/oportunidades` tem as pontas
  aparadas pelo servidor, e o tamanho (2 a 80 caracteres) é conferido antes de qualquer outro
  passo. Depois, o texto é separado em palavras: espaços e os sinais `,` `.` `;` `:` `!` `?` `"`
  `(` `)` separam; hífen, barra, apóstrofo, `%` e `_` ficam dentro da palavra e contam como texto,
  nunca como curinga. Cada palavra (com as regras de CA-17) procura, nas oportunidades disponíveis
  e abertas, uma palavra que **comece** por ela, sem diferenciar maiúsculas, minúsculas nem
  acentos, no título, na descrição, na cidade, no nome da categoria ou no nome da organização (uma
  palavra do campo começa no início dele ou logo depois de um espaço ou de uma quebra de linha), ou
  casa com o público prioritário ou a categoria pelo dicionário (CA-16). Dado `texto=oficina`,
  então a API responde 200 com O2 (O4, encerrada, não aparece); dado `texto=INFORMATICA`, o
  resultado é O3; dado `texto=certidao` (só na descrição), o resultado é O1; dado `texto=gratuit`,
  o resultado é O1 (descrição) e O3 (título), nessa ordem; dado `texto=empreendedorismo` (nome da
  categoria), O2; dado `texto=%20oficina%20` ou `texto=oficina.`, o resultado é o mesmo de
  "oficina"; dado `texto=%25%25` (`%%`) ou `texto=__`, a resposta é 200 com lista vazia. O texto se
  combina por E com os outros filtros: com público prioritário `MULHERES`, `texto=oficina` dá só
  O2; com `texto=oficina` e a categoria "Inclusão digital", lista vazia. Dado `texto` com 1
  caractere ("a" ou " a "), só com espaços, com 81 caracteres depois de aparar ou com vários KB,
  então a API responde 400 com `campos.texto` "Digite pelo menos 2 letras ou apague o campo." (curto)
  ou "Use no máximo 80 letras." (longo), os mesmos textos da tela,
  sem separar palavras nem consultar o banco; com 80 caracteres, responde 200. A resposta não diz
  qual campo, palavra ou sinônimo casou.
- **CA-15 (filtro de texto na tela; pedido do usuário em 2026-12-05; revisto na busca ampliada,
  itens 9 e 12):** dada a busca, quando é exibida, então o primeiro campo, antes da categoria e do
  público prioritário, é o de texto, com o rótulo visível "O que você procura?", o placeholder
  "Ex.: informática em Recife" (sem vírgulas) e, visível junto do campo e ligada a ele por
  `aria-describedby`, a dica "Procure pelo tema, pela cidade, pelo público ou pelo nome da
  organização.", que não repete o placeholder; o campo não tem `maxLength` e tem
  `autocomplete="off"`, para os termos não ficarem no histórico de um computador compartilhado (item 20). Dado "oficina" e o
  botão "Buscar", então a busca vai à página 1, o endereço contém `texto=oficina` e o resultado é o
  de CA-14; ao abrir o detalhe de O2 e usar o voltar do navegador, "oficina" volta ao campo com o
  mesmo resultado, e o endereço aberto em outra aba mostra a mesma busca (CA-10). Validação (o
  campo passa a seguir RNF-10 / CA-13, com o tamanho contado sem as pontas): quando o foco sai do
  campo com "a" (ou " a "), a tela mostra junto dele "Digite pelo menos 2 letras ou apague o
  campo."; com 81 caracteres, "Use no máximo 80 letras."; há uma mensagem só por vez, ligada ao
  campo por `aria-describedby` junto com a dica, recalculada a cada mudança e que some quando o
  valor fica válido; sair do campo vazio ou só com espaços não mostra mensagem. Sair do campo
  inválido para escolher uma categoria ou um público não devolve o foco a ele (o teclado do celular
  não abre de novo). Quando a pessoa aplica a busca ("Buscar" ou `Enter`) com o campo inválido,
  então a mesma mensagem continua na tela, sem sumir e voltar nem aparecer duas vezes, a API não é
  chamada, o endereço não muda e só então o foco vai para o campo. "Limpar filtros" (CA-9) esvazia
  o campo e tira a mensagem. Dado o endereço com `texto=a` ou com 81 caracteres, a tela ignora o
  valor como em CA-13: o campo fica vazio, a busca é feita sem ele e nenhuma mensagem aparece.

Os critérios CA-16 a CA-18 vêm dos itens 5, 8, 9, 11, 14 e 20 de
[`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md) e das perguntas B e C, decididos pelo
usuário em 2026-12-05, e são construídos na busca ampliada.

- **CA-16 (dicionário de rótulos e sinônimos; itens 8, 11, 14 e 20, pergunta C):** o dicionário
  fica em `backend/src/main/resources/busca/sinonimos.txt`, revisável sem mudar o código, com uma
  linha por público prioritário (pelo código, como `MULHERES`), uma por categoria (pela chave de
  comparação do nome, regra do [vocabulário](#vocabulário-do-domínio), como `inclusaodigital`) e a
  lista das palavras de ligação e de intenção (CA-17). Uma palavra digitada com 3 letras ou mais
  casa com um sinônimo de uma palavra só que comece por ela; com 1 ou 2 letras, só com um sinônimo
  igual a ela; uma expressão do dicionário (várias palavras) casa só inteira. Com O1 a O5: "mulher"
  dá O2; "idosos" dá O3, só pelo dicionário (nenhum campo de O3 tem a palavra); "pessoas com 50
  anos ou mais", o rótulo de tela de RNF-10 / CA-6, também dá O3; "empreender" dá O2, pelo
  sinônimo da categoria ("empreendedorismo" não começa por "empreender"); "celular" dá O3, pelo
  sinônimo de "Inclusão digital"; "geral" dá O1. A busca continua só nas disponíveis e abertas,
  qualquer que seja o campo que casou: "advogado" (sinônimo de "Orientação jurídica", que só O5
  tem), "desempregadas" (só O4, encerrada) e "ponte" (organização de O5, rejeitada) dão lista
  vazia. Duas letras não casam por começo: dado O3 com o público `MORADORES_DE_PERIFERIA`, "per" dá
  O3 e "pe" dá lista vazia. Dada "Inclusão digital" renomeada para "Mundo digital" (RF-09),
  "celular" passa a dar lista vazia, porque a linha da chave antiga fica órfã e é ignorada sem
  erro, e "mundo" dá O3, pelo nome, que é sempre procurado. Os testes conferem, contra a migração
  das categorias iniciais e a tabela de RNF-10 / CA-6, que cada categoria inicial tem a sua linha e
  que cada rótulo de público está no dicionário do seu código. O dicionário não tem termo de saúde,
  religião, etnia ou orientação sexual nem termo pejorativo ("carente" e "pobre" ficam fora,
  pergunta C); não é devolvido pela API nem escrito em log, e a tela continua mostrando só o nome
  oficial da categoria e o rótulo do público. (Fase 6, itens 9 e 11 de
  [`cenarios/fase-6.md`](cenarios/fase-6.md), pedido F6-2 e decisão do usuário em 2026-12-06:) a
  linha de `BAIXA_RENDA` ("Pessoas de baixa renda") passa a ter também as expressões "baixa
  renda", "renda baixa", "sem renda", "pouca renda", "cad unico", "cadastro unico", "bolsa
  familia", "beneficio de prestacao continuada" e "vulnerabilidade social" e as palavras
  "cadunico", "bolsa-familia", "bpc", "auxilio", "auxilios", "vulneravel", "vulneraveis" e
  "vulnerabilidade" (comparadas sem acentos nem maiúsculas: "CadÚnico", "Bolsa Família",
  "cadastro único", "auxílio" e "vulnerável" casam do mesmo jeito; "bolsa-familia" é uma palavra
  só, porque o hífen fica dentro da palavra, CA-14). Dada a oportunidade disponível e aberta O6,
  com o público `BAIXA_RENDA` e nenhum desses termos no título, na descrição, na cidade, na
  categoria nem no nome da organização, quando a busca é feita com cada um destes textos, um de
  cada vez (um caso de teste por variação), então o resultado contém O6: "baixa renda", "renda
  baixa", "sem renda", "pouca renda", "CadÚnico", "cad unico", "cadastro único", "Bolsa Família",
  "bolsa-familia", "BPC", "beneficio de prestacao continuada", "auxílio", "auxilios",
  "vulnerável", "vulneraveis", "vulnerabilidade" e "vulnerabilidade social"; com "pobre" ou
  "carente", O6 não aparece. A lista não aparece na tela. O risco de a palavra de um benefício
  levar a qualquer oportunidade marcada "baixa renda", inclusive de organização falsa, fica
  registrado em [`03-seguranca.md`](03-seguranca.md) (item 11). (Alterado na Fase 6; antes, a
  linha de `BAIXA_RENDA` não tinha esses termos.)
- **CA-17 (várias palavras; itens 5 e 11 e pergunta B):** dado o texto de busca, depois de
  conferido o tamanho e separado em palavras (CA-14), então, nesta ordem: (1) as expressões do
  dicionário são reconhecidas primeiro, cada uma valendo uma palavra; (2) as palavras de ligação e
  de intenção do dicionário são ignoradas, mas a única palavra do texto nunca é ignorada, e um
  texto com duas ou mais palavras, todas de ligação ou de intenção, conta como vazio; (3) a sigla
  de uma UF é ignorada quando sobra outra palavra; (4) valem as 5 primeiras palavras que sobram, e
  da 6ª em diante são ignoradas, sem erro; (5) cada palavra que vale tem de casar com a
  oportunidade (E), sem volta a OU quando o resultado é vazio. Com O1 a O5: "Quero um curso
  gratuito de informática em Recife." dá O3 (valem "curso", "informatica" e "recife"); "oficina
  mulheres" dá O2; "oficina São Paulo" dá lista vazia; "Recife PE" dá O3 e O2; "pessoas com 50
  anos ou mais" dá O3, como expressão; "curso informática básica aulas computador Recife Manaus"
  dá O3, com 200, porque "Recife" e "Manaus" são a 6ª e a 7ª palavras; "para" sozinha dá O3 e O2
  (descrição de O3 e título de O2); "de para" dá o resultado de CA-1.
- **CA-18 (exemplos que acham algo; item 9):** dados os dados de demonstração de RNF-08 carregados
  num banco sem outras oportunidades, quando a busca é feita com cada palavra de exemplo da lista
  vazia (CA-5) e com o texto do placeholder (CA-15) sem o "Ex.: ", então cada uma acha pelo menos
  uma oportunidade: "curso", "Costura e geração de renda para mulheres" (a descrição começa por
  "Curso"); "internet", "Informática básica para adultos" e "Segurança na internet e golpes
  digitais"; "Salvador", "Costura e geração de renda para mulheres" e "Orientação para primeiro
  emprego formal"; "mulheres", as mesmas duas; "informática em Recife", "Informática básica para
  adultos". O teste de backend usa essas palavras literais; trocar o texto de tela ou os dados de
  demonstração exige trocar o teste junto.
- **CA-19 (busca sem mudança na etapa cidade-ibge; itens 12 e 19 e decisões B e D de
  [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md), 2026-12-06):** a busca não ganha parâmetro
  novo (`cidade` continua ignorado, CA-7) e o texto continua procurando a cidade pelo nome gravado,
  que passa a ser o oficial. Dada O3 como dado antigo, sem código (sinalizada), quando a busca é
  feita com "recife", então O3 continua no resultado, e nem a busca nem o detalhe trazem
  `cidadeForaDaLista` ou qualquer aviso sobre a cidade (a marca é só da dona e do `ADMIN`; o prazo
  para corrigir fica para a Fase 6). Dada uma oportunidade disponível e aberta `ONLINE` sem cidade,
  com a UF `PE`, então ela aparece na busca sem filtros e com a categoria dela, e o texto "recife"
  não a encontra; dada uma `ONLINE` com a cidade "Recife", "recife" a encontra, e o cartão mostra
  "Online" (CA-6).
- **CA-20 (dica do público geral; item 10 de [`cenarios/fase-6.md`](cenarios/fase-6.md), item 24
  de [`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md), decisão do usuário em
  2026-12-06):** o público entra na busca de dois jeitos: pelo filtro de público prioritário,
  que fica no endereço (`publicoPrioritario`, CA-10), e pelo texto, através do dicionário (CA-16),
  sem que a resposta diga o que casou (CA-14). A tela só sabe do primeiro sem mudar a API, e a
  dica usa só ele. Dada a busca aplicada com o público prioritário `MULHERES` (no teste, pelo
  atalho de RF-17 / CA-2, resultado O2), quando o resultado chega com pelo menos uma
  oportunidade, então logo abaixo da linha do resultado (CA-12), fora da região `role="status"`,
  aparece "Veja também as oportunidades para o público geral.", com essa frase inteira como link
  (`<a>`) para o endereço da mesma busca com `publicoPrioritario=GERAL`: o mesmo `texto` e a mesma
  `categoriaId` aplicados, sem `pagina` (página 1), pela mesma operação de busca, sem endpoint nem
  parâmetro novo. Escolher o link faz a busca como o botão "Buscar" (CA-11): o seletor de público
  passa a "Público geral", o endereço muda (voltar do navegador traz a busca com `MULHERES`), o
  resultado é só O1 e a dica some. Com o público `GERAL` aplicado, sem público aplicado ou com a lista vazia
  (em que vale "Ou limpe os filtros acima.", CA-5), a dica não aparece. Com o texto
  "bolsa familia" aplicado sem filtro de público, a dica não aparece, porque a tela não sabe que o
  texto casou com um público. **Pendência (depois da entrega):** mostrar a dica também quando o
  público vem do texto pelo dicionário exige um campo novo na resposta da busca, dizendo que o
  texto casou com um público, e fica de fora desta fase (decisão de 2026-12-06). (Critério novo
  da Fase 6. Alterado na Fase 6, `/gate`: o link levava à busca sem `publicoPrioritario`, que
  mostra todos os públicos e não só o geral; passou a `publicoPrioritario=GERAL`, para o destino
  bater com o texto.)
- **CA-21 (busca por benefício; F7-3 de [`cenarios/fase-7.md`](cenarios/fase-7.md), decisão do
  usuário em 2026-12-06; completa a F6-2):** dado o texto aplicado na busca que, sem diferença de
  maiúsculas, minúsculas e acentos, contém como palavra inteira "BPC", "LOAS" (a lei do BPC),
  "auxílio" ou "CadÚnico", ou as sequências "Cad Único", "Cadastro Único", "Bolsa Família",
  "bolsa-familia" ou "bolsafamilia", quando o resultado chega, com oportunidades ou com a lista vazia,
  então logo depois da linha do resultado (CA-12) ou da mensagem de lista vazia (CA-5), e antes da
  dica de CA-20 e do primeiro cartão, aparece o aviso fixo de informação (RNF-10 / CA-23), sem
  botão de fechar, com o texto exato "O Tsugira não concede benefícios nem faz inscrição no
  CadÚnico. Para BPC, Bolsa Família ou CadÚnico, procure o CRAS da sua cidade. Para o BPC, também
  o Meu INSS ou o telefone 135." O aviso fica fora da região `role="status"` de CA-12 (o anúncio da
  contagem continua curto), e quem decide mostrá-lo é só a tela, pelo texto aplicado: sem
  parâmetro, endpoint nem campo novo na API. No teste: "BPC", "bpc", "bolsa familia", "Bolsa Família", "Auxílio Brasil",
  "auxilio", "cadunico", "Cad Único", "cad unico", "Cadastro Único", "bolsa-familia",
  "bolsafamilia" e "LOAS" mostram o aviso; "auxiliar de cozinha", "bolsa de estudos" e "curso" não
  mostram; o aviso aparece uma vez só, e a busca seguinte sem esses termos o tira. O texto do aviso
  não muda (decisão do usuário). (Alterado na Fase 7, `/gate`, 2026-12-07: grafias de "Cad Único",
  "Cadastro Único" e "Bolsa Família" e o termo "LOAS" acrescentados; antes, só as quatro formas
  iniciais mostravam o aviso.)
- **CA-22 (resumo da descrição no cartão; itens 1 e 6 de
  [`cenarios/descricao-no-cartao.md`](cenarios/descricao-no-cartao.md), decisão do usuário em
  2026-12-08):** cada cartão da busca mostra, logo abaixo do título, o resumo da descrição. A
  resposta da busca traz só o resumo, no campo `resumo`, e não a descrição inteira, que continua só
  no detalhe (RF-16). Regra do resumo: toda sequência de espaços na descrição, inclusive quebras de
  linha e tabulações, vira um espaço só; com até 140 caracteres, o resumo é a descrição inteira, sem
  "…"; com mais, é cortado no fim da última palavra que cabe, tira-se do fim todo espaço e todo sinal
  `,` `;` `:` `.` `!` `?` `-` que sobrar ali, e termina em "…", com no máximo 140 caracteres contando
  o "…"; uma palavra única maior que o limite é cortada no limite. No teste:
  - O3 ("Aulas de computador para iniciantes.") mostra exatamente "Aulas de computador para
    iniciantes.", sem "…"; a mesma descrição escrita com dois espaços entre "Aulas" e "de", uma
    quebra de linha entre "de" e "computador", duas entre "computador" e "para" e três espaços
    entre "para" e "iniciantes." dá o mesmo resumo;
  - a descrição de exatamente 140 caracteres, "abcdefghi" repetido 14 vezes, separado por um
    espaço, e terminada em ".", aparece inteira, sem "…";
  - a descrição de 199 caracteres, "abcdefghi" repetido 20 vezes, separado por um espaço, dá
    "abcdefghi" repetido 14 vezes, separado por um espaço, seguido de "…": 140 caracteres;
  - a descrição de 199 caracteres, "abcdefgh," repetido 20 vezes, separado por um espaço, dá
    "abcdefgh," repetido 13 vezes e "abcdefgh", separados por um espaço, seguidos de "…" (a vírgula
    do fim sai): 139 caracteres;
  - a descrição de 200 letras "a", sem espaço, dá 139 letras "a" seguidas de "…": 140 caracteres.

  Na tela, o resumo ocupa no máximo 2 linhas na largura do cartão; se passar disso, a segunda linha
  termina em reticências (conferido no navegador em 360 e 1280 px). No código do cartão, a ordem é
  título, selos e resumo, e o leitor de tela ouve nessa ordem; o resumo fica fora do link do título
  (no teste, o elemento do resumo vem depois dos selos e não está dentro do `<a>` do título).

#### RF-16

**Detalhe da oportunidade.** Atores: visitante e todos os perfis. Prioridade: essencial.

> Como pessoa interessada, quero ver todas as informações de uma oportunidade e de quem a
> oferece, para decidir se me inscrevo.

- **CA-1:** dado um visitante sem login, quando abre o detalhe de O2, então vê todos os dados do
  cartão (inclusive local e início), a descrição completa, o link (se houver, abrindo em nova
  aba) e o nome e a descrição da organização; o botão "Inscrever-se" leva à tela de login e,
  depois de entrar, de volta a este detalhe (RF-04 / CA-8). (Local, início e volta ao detalhe
  acrescentados na fatia 4.)
- **CA-2 (fatia 5, com RF-19):** dado um `CIDADAO` que entrou e ainda não se inscreveu em O2,
  quando abre o detalhe, então o botão "Inscrever-se" abre o formulário de inscrição (RF-19).
- **CA-3 (fatia 5, com RF-19):** dado um `CIDADAO` já inscrito em O2, quando abre o detalhe, então
  vê "Sua inscrição nesta oportunidade já foi feita. Veja em Minhas inscrições." no lugar do
  botão, com "Minhas inscrições" como link (texto neutro no gate da fatia 5, 2026-12-04; antes,
  "Você já está inscrito nesta oportunidade.").
- **CA-4:** dada a oportunidade encerrada O4, quando qualquer pessoa abre o detalhe, então vê
  "Inscrições encerradas" e não há botão "Inscrever-se".
- **CA-5:** dada uma oportunidade removida, a oportunidade O5 ou um identificador que não existe,
  quando alguém abre o detalhe, então a API responde 404 e a tela mostra "Oportunidade não
  encontrada."
- **CA-6:** dada qualquer pessoa, com ou sem login, quando abre o detalhe de O2, então a tela
  mostra o aviso contra golpe "As oportunidades do Tsugira são gratuitas: você não precisa pagar
  nada. Desconfie de quem pedir pagamento, senha ou foto de documento." (Fatia 4; item 9 de
  [`cenarios/fatia-4.md`](cenarios/fatia-4.md), decisão do usuário em 2026-12-03:) quando a
  modalidade é `PRESENCIAL` ou `HIBRIDA`, como em O2, o aviso termina com a frase "Antes de ir,
  confira o endereço e avise alguém de confiança."; na modalidade `ONLINE`, essa frase não aparece.

Os critérios CA-7 a CA-10 vêm dos itens 7, 8, 18 e 19 de
[`cenarios/fatia-4.md`](cenarios/fatia-4.md), decididos pelo usuário em 2026-12-03, e são
construídos na fatia 4.

- **CA-7 (link da oportunidade):** dada uma oportunidade com o link
  `https://www.coletivotravessia.org/inscricao`, quando o detalhe é exibido, então o nome do
  servidor, "www.coletivotravessia.org", aparece em destaque, seguido do endereço completo, e logo
  abaixo o aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site."; com
  um link cujo servidor usa letras de outro alfabeto parecidas com as latinas, como
  `https://аррӏе.com`, o nome do servidor aparece na forma ASCII, "xn--80ak6aa92e.com". É a mesma
  apresentação do link da organização para o `ADMIN` (RF-08 / CA-22); o link gravado não muda.
  Sem link, nada disso aparece.
- **CA-8 (voltar):** dado o detalhe de O2 aberto a partir da busca por "Recife" na página 2, quando
  a pessoa escolhe o link "Voltar para os resultados", então volta à busca com "Recife" e "Página 2
  de 2", como o botão voltar do navegador (RF-15 / CA-10); dado o detalhe aberto direto pelo
  endereço, ou a tela "Oportunidade não encontrada." (CA-5), o link leva a `/oportunidades`, sem filtros.
- **CA-9 (quem vê "Inscrever-se"):** dado um usuário `ORGANIZACAO` (inclusive a dona) ou `ADMIN`,
  quando abre o detalhe de O2, então o botão "Inscrever-se" não aparece; o visitante sem login vê o
  botão e segue CA-1; o `CIDADAO` só passa a ver o botão na fatia 5 (CA-2 e CA-3).
- **CA-10 (data de atualização):** dada a oportunidade editada em 2026-12-03 (RF-13 / CA-7),
  quando qualquer pessoa abre o detalhe, então ele mostra "Atualizada em 03/12/2026"; dada uma
  oportunidade nunca editada, essa linha não aparece.

Os critérios CA-11 a CA-13 vêm dos itens 11, 20 e 28 de
[`cenarios/fatia-5.md`](cenarios/fatia-5.md), decididos pelo usuário em 2026-12-04, e são
construídos na fatia 5.

- **CA-11 (inscrição conferida no detalhe; item 11):** dado um `CIDADAO` que entrou, quando abre o
  detalhe de O2 e a conferência da própria inscrição ainda não respondeu, então a área do botão
  fica reservada com "Carregando..." e nem "Inscrever-se" nem o texto de CA-3 aparecem; se a
  conferência falhar (rede, 5xx ou 20 s sem resposta, RNF-10 / CA-16), a área mostra "Não foi
  possível conferir sua inscrição. Confira sua internet e tente de novo." com o botão "Tentar de
  novo", que refaz só a conferência (texto completado no gate da fatia 5, 2026-12-04; antes, só
  "Não foi possível conferir sua inscrição."). Dada Maria inscrita na oportunidade encerrada O4,
  quando abre o detalhe, então vê "Inscrições encerradas" (CA-4) e também "Sua inscrição nesta
  oportunidade já foi feita. Veja em Minhas inscrições." com o link "Minhas inscrições" (texto
  neutro no gate da fatia 5, 2026-12-04).
- **CA-12 (visitante que cria conta; item 20):** dado um visitante no detalhe de O2, quando
  escolhe "Inscrever-se", vai ao login, escolhe "Criar conta", conclui o cadastro (RF-01 / CA-11)
  e entra, então volta ao detalhe de O2 com o foco no botão "Inscrever-se"; pelo login direto
  (CA-1), a volta também deixa o foco nesse botão.
- **CA-13 (voltar para Minhas inscrições; item 28):** dado o detalhe de O2 aberto a partir de
  "Minhas inscrições", quando é exibido, então o link de volta é "Voltar para Minhas inscrições"
  e leva à lista na mesma página; aberto da busca ou direto pelo endereço, vale CA-8.

Os critérios CA-14 e CA-15 vêm da decisão "CNPJ" de [`cenarios/fatia-6.md`](cenarios/fatia-6.md)
e dos itens 1, 3, 4 e 10 de [`cenarios/cnpj.md`](cenarios/cnpj.md), decididos pelo usuário em
2026-12-04, no corte mínimo do [ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md)
(selo só no detalhe; sem página pública da organização), e são construídos na fatia 6, se o
prazo permitir (item 11).

- **CA-14 (selo "CNPJ verificado"; item 15 de `fatia-6.md`; [RS-52](03-seguranca.md#rs-52)):**
  dada a organização de O2 aprovada em 2026-12-01 com `CNPJ_CONFERIDO` marcado e a cópia do CNPJ
  `11222333000181` igual ao CNPJ gravado (RF-08 / CA-37), quando qualquer pessoa, com ou sem
  login, abre o detalhe de O2, então, junto do nome da organização, aparece o selo verde com um
  ícone decorativo (`aria-hidden="true"`) e o texto "CNPJ verificado", seguido de "conferido na
  Receita em 01/12/2026" (data da aprovação), com contraste AA e legível sem cor (RNF-02). O selo é
  calculado pelo servidor a cada leitura, nunca recebido de quem chama a API, e aparece só quando a
  última decisão da organização é a aprovação, com `CNPJ_CONFERIDO` marcado e a cópia do CNPJ dessa
  decisão igual ao CNPJ gravado agora. Sem selo, nada aparece no lugar (nem "sem CNPJ"), nos casos:
  aprovação sem `CNPJ_CONFERIDO`; aprovação anterior à fatia 6; organização sem CNPJ; e CNPJ trocado
  pela organização depois da aprovação (RF-07 / CA-7), quando o selo some na leitura seguinte. CNPJ
  de MEI segue a mesma regra, sem tratamento diferente. O cartão da busca não mostra o selo.
- **CA-15 (número só para quem pode ver; item 4 de `cnpj.md`; [RS-52](03-seguranca.md#rs-52)):**
  dada a organização de O2 com o CNPJ `11222333000181`, quando um visitante, um `CIDADAO` ou outra
  `ORGANIZACAO` abre o detalhe de O2 ou faz a busca (RF-15), então nenhuma resposta da API traz o
  número do CNPJ, só a indicação do selo e a data dele; o número chega só à própria organização
  (RF-07 / CA-7) e ao `ADMIN` (RF-08 / CA-37 e CA-38).
- **CA-16 (onde estou e foco; item 16 de [`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md),
  decisão do usuário em 2026-12-05):** dado um visitante ou um `CIDADAO` na busca, quando abre o
  detalhe de O2 pelo título do cartão, então, assim que o detalhe carrega, o foco vai para o título
  principal, "Oficina de empreendedorismo para mulheres", e o link "Buscar oportunidades" do
  cabeçalho (RNF-10 / CA-17) tem `aria-current="true"`, e não `"page"`, porque o detalhe faz parte
  da busca sem ser a página dela; nas páginas que não são o detalhe, esse link não tem
  `aria-current`.
- **CA-17 (oportunidade online; decisão D de [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md),
  2026-12-06):** dada uma oportunidade `ONLINE` sem cidade e outra `ONLINE` com a cidade "Recife",
  ambas com a UF `PE`, quando qualquer pessoa abre o detalhe de cada uma, então ele não tem a
  linha "Local" nem a linha "Cidade", mostra "Online" uma vez só, na linha "Modalidade", e nem
  "Recife" nem `PE` aparecem (rodada 1 do /gate da etapa cidade-ibge; antes, "Online" no lugar
  do local, da cidade e da UF); o
  aviso contra golpe segue CA-6, sem a frase do endereço. Dada O2 (`PRESENCIAL`, Recife/PE), o
  detalhe continua com local, cidade e UF. Dada uma oportunidade sinalizada (cidade fora da lista,
  RF-13 / CA-11), o detalhe público mostra a cidade gravada sem nenhum aviso (RF-15 / CA-19).

#### RF-17

**Destaque para oportunidades voltadas a mulheres.** Atores: visitante e todos os perfis.
Prioridade: importante.

> Como mulher que procura qualificação, apoio para empreender ou orientação sobre direitos, quero
> encontrar com facilidade as oportunidades voltadas a mulheres, para não ter de procurar uma a
> uma.

Este requisito é o que liga o sistema à ODS 5 ([`01-visao.md`](01-visao.md#ods-e-metas)). O
filtro em si é o de público prioritário de RF-15.

- **CA-1:** dadas O1 e O2, quando aparecem na busca e no detalhe, então O2 exibe o selo com o
  texto "Para mulheres" e O1 não exibe.
- **CA-2:** dado um visitante na página inicial, quando escolhe o atalho "Oportunidades para
  mulheres", então é levado à busca com o filtro de público prioritário `MULHERES` aplicado e o
  resultado é apenas O2.
- **CA-3:** dado o selo de CA-1, quando é lido por um leitor de tela ou visto sem cores, então a
  informação continua disponível como texto (RNF-02).
- **CA-4 (fatia 4; /gate da fatia 4, 2026-12-03):** dado um visitante na página inicial, em 360 e
  em 1280 px, quando ela é exibida, então o conteúdo principal (`main`) mostra o link "Buscar
  oportunidades", com aparência de botão principal, antes do atalho "Oportunidades para mulheres"
  de CA-2 (antes na leitura e na ordem do `Tab`), sem precisar abrir o "Menu" do cabeçalho
  (RNF-10 / CA-1); quando o visitante o escolhe, então vai para `/oportunidades`, sem filtros, com
  o resultado de RF-15 / CA-1.

#### RF-18

**Remover oportunidade que foge às regras.** Ator: `ADMIN`. Prioridade: importante.

> Como administrador, quero remover uma oportunidade que trate de saúde, esporte ou religião, que
> se dirija a menores ou que não seja gratuita, para manter a plataforma dentro das regras.

O `ADMIN` remove, mas não cria nem edita oportunidades. Para a busca e para as inscrições, o
efeito é o mesmo de RF-14. Desde a fatia 4 (item 1 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md),
decisão do usuário em 2026-12-03), o `ADMIN` informa um motivo obrigatório, a remoção fica no
histórico de RF-14 e a organização lê a data e o motivo em "Minhas oportunidades" (RF-12 / CA-3).
O motivo registrado é a prova da moderação depois da publicação (P-2); não há filtro por palavras
(item 24). Ficam para depois (item 10, Fase 6): a contagem, na janela de aprovação de uma
organização, das oportunidades que voltam à busca, e a escolha entre o RF-31 e uma lista de
publicações recentes para o `ADMIN`.

- **CA-1 (janela e efeito revistos na fatia 4; itens 1 e 10):** dado o `ADMIN` no detalhe de O3,
  quando escolhe "Remover oportunidade", então abre uma única janela, que é a própria confirmação,
  com o título `Remover a oportunidade "Curso gratuito de informática básica"?`, o texto "A
  oportunidade sai da busca, e a organização verá o motivo em Minhas oportunidades. Quem se
  inscreveu verá 'Oportunidade indisponível'. Não é possível desfazer.", o campo obrigatório
  "Motivo", com a dica "A organização vai ler este motivo. Diga qual regra a oportunidade não
  cumpre, em linguagem simples. Não escreva dados de outra pessoa, como o nome de quem
  reclamou." (RS-30) e o contador "0 de 500 caracteres (mínimo 10)" (como em RF-08 /
  CA-26), o texto "Se a organização agiu de má-fé, rejeite-a em Organizações.", o botão principal
  "Remover oportunidade", com estilo destrutivo, e o botão "Cancelar"; ao abrir, o foco está no
  campo "Motivo", nunca no botão destrutivo. Quando ele escolhe "Remover oportunidade" com motivo
  válido, então a API responde 204 (`POST /api/oportunidades/{id}/remocao` com
  `{ "motivo": "..." }`), O3 some da busca pública, aparece em "Minhas oportunidades" da
  organização dona com o aviso de RF-12 / CA-3, sem ações, e as inscrições existentes passam a
  mostrar "Oportunidade indisponível". (Antes: confirmação sem motivo, e O3 sumia também de "Minhas
  oportunidades".)
- **CA-2:** dado um `CIDADAO` ou uma `ORGANIZACAO` que não é a dona, quando abre o detalhe de O3,
  então não vê "Remover oportunidade"; e, quando tenta remover pela API, então recebe 403.
- **CA-3 (motivo; fatia 4):** dado o `ADMIN` removendo O3, quando envia o `motivo` ausente, vazio
  ou só com espaços (`"   "`), então a API responde 400 com "Informe o motivo." no campo `motivo`;
  com "Mudança" (7 caracteres) ou com 501 caracteres, responde 400 com "O motivo deve ter de 10 a
  500 caracteres." no mesmo campo; nos dois casos O3 continua disponível e o histórico não ganha
  registro. Nos limites, motivos de 10 e de 500 caracteres são aceitos (204). O motivo não é
  aparado: o tamanho é conferido no valor bruto, como no motivo da categoria (RF-09 / CA-11). Na
  tela, as mesmas mensagens aparecem junto ao campo "Motivo", dentro da janela, que continua aberta
  com o texto digitado.
- **CA-4 (detalhe depois da remoção; fatia 4; item 2):** dado o `ADMIN` no detalhe de O3, quando a
  remoção de CA-1 é aceita (204), então o conteúdo do detalhe dá lugar ao aviso fixo `Oportunidade
  "Curso gratuito de informática básica" removida. Ela não aparece mais na busca.`, que recebe o
  foco, com o link "Voltar para a busca", que leva a `/oportunidades`; recarregar a página mostra
  "Oportunidade não encontrada." (RF-16 / CA-5). Depois da remoção, o título principal da tela
  passa a "Oportunidade removida" e o da aba, a "Oportunidade removida · Tsugira" (RNF-10 / CA-14;
  /gate da fatia 4, 2026-12-03).
- **CA-5 (registro; fatia 4; item 1):** dado o relógio fixo em 2026-12-01 às 10:30 e o `ADMIN`
  "Carla Mendes", quando ela remove O3 com o motivo "Oferece atendimento de saúde, o que o edital
  não permite", então o histórico de RF-14 ganha um registro com a ação de remoção, o identificador
  e o perfil (`ADMIN`) de Carla, a data e a hora, a cópia do título e o motivo, nas mesmas
  condições de RF-14 / CA-6 (gravado junto com a remoção ou nenhum dos dois; sem edição nem
  remoção do registro). Dada O3 já removida, quando o `ADMIN` tenta removê-la de novo com motivo
  válido, então a API responde 404 e o histórico não ganha registro. Nenhuma tentativa recusada
  (400, 403, 404) gera registro.
- **CA-6 (desistência; fatia 4):** dada a janela de CA-1 aberta, com ou sem motivo digitado,
  quando o `ADMIN` escolhe "Cancelar" ou aperta `Esc`, então a janela fecha, nenhuma requisição é
  feita e O3 continua disponível.

### Inscrições

#### RF-19

**Inscrever-se em oportunidade (CRUD 3).** Ator: `CIDADAO`. Prioridade: essencial.

> Como pessoa interessada em uma oportunidade, quero me inscrever em poucos passos, para garantir
> meu lugar na análise da organização.

A inscrição nasce `PENDENTE`. Cada pessoa tem no máximo uma inscrição por oportunidade. A
mensagem é opcional.

- **CA-1:** dada a cidadã Maria e a oportunidade aberta O3, quando ela se inscreve com a mensagem
  "Tenho interesse no turno da manhã.", então a API responde 201, a inscrição tem status
  `PENDENTE` e a tela mostra "Inscrição enviada."
- **CA-2:** dada Maria já inscrita em O3, quando tenta se inscrever de novo, então a API responde
  409 e a tela mostra "Sua inscrição nesta oportunidade já foi feita. Veja em Minhas inscrições."
  (texto neutro no gate da fatia 5, 2026-12-04; antes, "Você já está inscrito nesta
  oportunidade.").
- **CA-3:** dada uma mensagem de 501 caracteres, quando a inscrição é enviada, então a API
  responde 400 com "A mensagem pode ter no máximo 500 caracteres."; dada uma inscrição sem
  mensagem, então a API responde 201.
- **CA-4:** dada a oportunidade encerrada O4, quando Maria tenta se inscrever, então a API
  responde 409 com "As inscrições desta oportunidade estão encerradas."; na tela, o formulário
  sai e fica só o aviso do servidor com o link "Buscar oportunidades", que abre a busca sem
  filtros (gate da fatia 5, 2026-12-04).
- **CA-5:** dada uma oportunidade removida, a oportunidade O5 ou um identificador que não existe,
  quando Maria tenta se inscrever, então a API responde 404; na tela, como em CA-4, o formulário
  sai e fica só o aviso do servidor com o link "Buscar oportunidades" (gate da fatia 5,
  2026-12-04).
- **CA-6:** dado um usuário `ORGANIZACAO` ou `ADMIN`, quando tenta se inscrever, então a API
  responde 403; dado um visitante sem login, então a API responde 401.
- **CA-7:** dado o formulário de inscrição, quando é exibido, então mostra junto ao campo de
  mensagem o aviso "Não inclua dados sensíveis, como números de documentos, renda ou endereço
  completo."
- **CA-8 (revisto na fatia 5, item 10 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md), decisão
  do usuário em 2026-12-04):** dado o formulário de inscrição aberto no detalhe de O2, quando é
  exibido, então a tela mostra uma única vez o aviso contra golpe, o do detalhe (RF-16 / CA-6), e
  o texto "A inscrição e a oportunidade são gratuitas. Não pague nada a ninguém para participar."
  não aparece (antes, o formulário repetia esse segundo aviso).
- **CA-9:** dado o formulário de inscrição, quando é exibido, então mostra, antes do botão de
  enviar, o aviso "A organização verá seu nome, seu e-mail e esta mensagem."
  ([RS-31](03-seguranca.md#rs-31)).
- **CA-10 (fatia 5):** dada a inscrição de CA-1 aceita pela API, quando a tela mostra "Inscrição
  enviada.", então mostra também "Próximo passo: a organização vai analisar sua inscrição.
  Acompanhe a resposta em Minhas inscrições. A organização vai responder para <e-mail da conta>.
  Confira também a caixa de spam." com o link "Minhas inscrições", que abre a lista com a nova
  inscrição como "Pendente" (item 21 dos cenários da fatia 5).

Os critérios CA-11 a CA-13 vêm dos itens 5, 9 e 14 de
[`cenarios/fatia-5.md`](cenarios/fatia-5.md), decididos pelo usuário em 2026-12-04, e são
construídos na fatia 5.

- **CA-11 (depois de enviar; item 9):** dada a inscrição de CA-1 aceita pela API, quando a tela
  muda, então o formulário dá lugar a um aviso fixo, que não fecha sozinho (RNF-10 / CA-15), com
  "Inscrição enviada." e o próximo passo de CA-10, e o aviso recebe o foco (RNF-10 / CA-4);
  nenhum aviso passageiro aparece e o texto de RF-16 / CA-3 ("Sua inscrição nesta oportunidade já
  foi feita. Veja em Minhas inscrições.") não aparece junto dele.
- **CA-12 (envio sem confirmação; item 5):** dado o formulário de CA-1 enviado, quando a rede cai
  ou a API não responde em 20 s (RNF-10 / CA-16), então o botão volta a ficar disponível, a
  mensagem continua no campo e, no lugar da falha de rede de RNF-10 / CA-16, aparece o aviso
  fixo "Não sabemos se a inscrição foi enviada. Confira em Minhas inscrições.", com "Minhas
  inscrições" como link, que recebe o foco; se, ao enviar de novo, a API responder 409 de
  inscrição repetida (CA-2), então a tela mostra o aviso de CA-11 como informação, não como erro.
- **CA-13 (campo "Mensagem"; item 14):** dado o campo "Mensagem", quando é exibido, então tem o
  contador "0 de 500 caracteres" do campo de formulário compartilhado, ligado a ele como
  descrição acessível; ao colar 520 caracteres, nada é cortado, o contador mostra "520 de 500
  caracteres" e o envio mostra o erro de CA-3 sem chamar a API. Na API, a mensagem segue a regra
  da descrição em "Texto normalizado" ([RS-16](03-seguranca.md#rs-16), passo 2): a mensagem
  "Tenho interesse." com a marca de direção U+202E antes do ponto é gravada como "Tenho
  interesse." (caracteres invisíveis e de direção
  saem; quebras de linha ficam), e uma mensagem só com espaços ou caracteres invisíveis é gravada
  como ausente. Vale também na edição (RF-21).

#### RF-20

**Listar as próprias inscrições (CRUD 3).** Ator: `CIDADAO`. Prioridade: essencial.

> Como pessoa inscrita, quero acompanhar minhas inscrições e a resposta de cada organização, para
> saber o que fazer em seguida.

- **CA-1:** dadas duas inscrições de Maria e uma de João, quando Maria abre "Minhas inscrições",
  então vê exatamente as duas dela, cada uma com título da oportunidade, nome da organização,
  data da inscrição, status e mensagem.
- **CA-2:** dada uma pessoa sem inscrições, quando abre "Minhas inscrições", então a tela mostra
  "Você ainda não se inscreveu em nenhuma oportunidade." e um atalho para a busca.
- **CA-3 (texto revisto na fatia 5, item 1 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md),
  decisão do usuário em 2026-12-04; antes, só "Oportunidade indisponível"):** dada uma inscrição
  `ACEITA` de Maria em uma oportunidade que foi removida ou cuja organização deixou de estar
  aprovada, quando Maria abre "Minhas inscrições", então a API devolve a inscrição com local,
  início e modalidade nulos, e a tela mostra o título da oportunidade sem link, sem local, início
  nem modalidade, o aviso "Esta oportunidade saiu do Tsugira. Não vá ao local nem envie dinheiro
  ou documentos a quem falar em nome dela." com o link "Buscar oportunidades", que abre a busca
  sem filtros, e nenhuma ação de editar a mensagem; o mesmo vale nos status `PENDENTE` e
  `RECUSADA`.
- **CA-4:** dada uma inscrição de Maria que a organização mudou para `ACEITA` (RF-24), quando
  Maria abre "Minhas inscrições", então o status exibido é "Aceita".
- **CA-5 (fatia 5; texto revisto pelos itens 2 e 21 de
  [`cenarios/fatia-5.md`](cenarios/fatia-5.md), decisão do usuário em 2026-12-04; antes, "a
  organização pode entrar em contato pelo seu e-mail para combinar os detalhes."):** dada uma
  inscrição `ACEITA` de Maria (`maria@exemplo.com`) em uma oportunidade disponível com início
  2027-01-10 às 09:00 e local "Rua da Aurora, 100 — Boa Vista", quando Maria abre "Minhas
  inscrições", então a inscrição mostra "Próximo passo: a organização vai responder para
  maria@exemplo.com. Confira também a caixa de spam. Início em 10/01/2027 às 09:00, em Rua da
  Aurora, 100 — Boa Vista."; se a modalidade for `ONLINE`, o trecho do início é "Início em
  10/01/2027 às 09:00, online."; com a oportunidade indisponível, vale CA-3, sem o próximo passo.
  Com pelo menos uma inscrição na lista, o topo de "Minhas inscrições" mostra, uma vez só, o aviso
  fixo "A participação é gratuita. Desconfie de quem pedir pagamento, senha ou foto de
  documento.", que não se repete no próximo passo de cada inscrição aceita (gate da fatia 5,
  2026-12-04; antes, o próximo passo terminava com esse aviso). No detalhe da oportunidade, o
  próximo passo da inscrição aceita continua terminando com esse aviso.
- **CA-6 (fatia 5; texto revisto pelo item 30 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md),
  decisão do usuário em 2026-12-04):** dada uma inscrição de Maria que a organização mudou para
  `RECUSADA` (RF-24 / CA-2), quando Maria abre "Minhas inscrições", então a inscrição mostra o
  status "Recusada" e "Próximo passo: esta inscrição não foi aceita. Veja outras oportunidades na
  busca. Se cancelar esta inscrição, a organização deixa de ver seu nome, seu e-mail e sua
  mensagem.", com o link "Buscar oportunidades", que abre a busca sem filtros (a frase do
  cancelamento foi acrescentada pelo item 30; o cancelamento segue RF-22).

Os critérios CA-7 a CA-9 vêm dos itens 3, 7 e 18 de
[`cenarios/fatia-5.md`](cenarios/fatia-5.md), decididos pelo usuário em 2026-12-04, e são
construídos na fatia 5.

- **CA-7 (oportunidade editada depois da inscrição; item 3):** dada a inscrição de Maria feita em
  2026-12-02 em uma oportunidade disponível editada em 2026-12-03 (RF-13 / CA-7), quando Maria abre
  "Minhas inscrições", então a inscrição mostra "A organização atualizou esta oportunidade em
  03/12/2026, depois da sua inscrição. Confira o início e o local."; com a oportunidade nunca
  editada, ou editada antes da inscrição, o texto não aparece; com a oportunidade indisponível,
  vale CA-3, sem esse texto.
- **CA-8 (pendente depois do início; item 7):** dada, com a data atual 2026-12-01, uma inscrição
  `PENDENTE` de Maria em uma oportunidade disponível com início em 2026-11-30 às 09:00, quando
  Maria abre "Minhas inscrições", então a inscrição mostra "A organização não respondeu e a
  oportunidade já começou. Veja outras oportunidades na busca." com o link "Buscar
  oportunidades"; com o início em 2026-12-10, o texto não aparece.
- **CA-9 (ordem; item 18):** dadas as inscrições de Maria feitas em 2026-11-28, 2026-11-29 e
  2026-11-30, quando ela abre "Minhas inscrições", então a lista vem da mais recente para a mais
  antiga (30, 29, 28), também entre as páginas de RNF-10 / CA-12; a organização mudar o status de
  uma delas não muda a ordem.

#### RF-21

**Editar a mensagem da inscrição (CRUD 3).** Ator: `CIDADAO`, dono da inscrição. Prioridade:
essencial.

> Como pessoa inscrita, quero corrigir a mensagem que enviei, para explicar melhor o meu
> interesse antes de a organização responder.

- **CA-1:** dada uma inscrição `PENDENTE` de Maria em uma oportunidade disponível, quando ela
  troca a mensagem para "Posso participar à tarde.", então a API responde 200 e a organização vê
  a nova mensagem (RF-23).
- **CA-2:** dada uma inscrição `ACEITA` ou `RECUSADA`, quando Maria tenta editar a mensagem,
  então a API responde 409 com "A mensagem só pode ser alterada enquanto a inscrição está
  pendente."
- **CA-3:** dada uma mensagem de 501 caracteres, quando a edição é enviada, então a API responde
  400 e a mensagem anterior permanece.
- **CA-4:** dada uma inscrição `PENDENTE` em uma oportunidade indisponível, quando Maria tenta
  editar a mensagem, então a API responde 409 com "Esta oportunidade não está mais disponível."
- **CA-5:** dada uma inscrição de João, quando Maria tenta editá-la, então a API responde 403.
- **CA-6:** dado um identificador de inscrição que não existe, quando Maria tenta editar a
  mensagem, então a API responde 404 e nenhuma inscrição muda.
- **CA-7 (botão e confirmação; fatia 5; item 13 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md),
  decisão do usuário em 2026-12-04):** dadas, em "Minhas inscrições", uma inscrição `PENDENTE` em
  oportunidade disponível, uma `ACEITA`, uma `RECUSADA` e uma `PENDENTE` em oportunidade
  indisponível, quando a lista é exibida, então só a primeira tem o botão de editar a mensagem;
  quando Maria salva a nova mensagem de CA-1, então o aviso passageiro "Mensagem salva." aparece
  junto da inscrição (RNF-10 / CA-15) e o foco volta ao botão de editar dela. O campo segue RF-19 /
  CA-13.

#### RF-22

**Cancelar inscrição (CRUD 3).** Ator: `CIDADAO`, dono da inscrição. Prioridade: essencial.

> Como pessoa inscrita, quero cancelar uma inscrição quando eu desistir, para liberar a vaga e
> não deixar meus dados com a organização sem necessidade.

Cancelar **remove** a inscrição: ela deixa de existir para a pessoa e para a organização. É
permitido em qualquer status e mesmo com a oportunidade indisponível. A razão está no
[ADR-005](decisoes/ADR-005-cancelar-inscricao-remove-registro.md).

- **CA-1:** dada uma inscrição `PENDENTE` de Maria em O3, quando ela confirma na janela `Cancelar
  a inscrição em "Curso gratuito de informática básica"?` (CA-6), então a API responde 204, a inscrição
  some de "Minhas inscrições" e deixa de aparecer para a organização (RF-23).
- **CA-2:** dada a inscrição cancelada em CA-1 e O3 ainda aberta, quando Maria se inscreve de
  novo, então a API responde 201.
- **CA-3:** dada uma oportunidade com 1 vaga e a inscrição `ACEITA` de Maria, quando Maria
  cancela, então a organização consegue aceitar a inscrição de João (RF-24 / CA-1).
- **CA-4:** dada uma inscrição de João, quando Maria tenta cancelá-la, então a API responde 403 e
  a inscrição continua existindo.
- **CA-5:** dado um identificador de inscrição que não existe, quando Maria tenta cancelar, então
  a API responde 404.
- **CA-6 (janela revista na fatia 5, item 8 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md),
  decisão do usuário em 2026-12-04; desvio consciente da letra do critério 13 da skill
  `criterios-do-andre`):** dada a inscrição de Maria em O3, quando ela escolhe cancelar, então
  abre a janela com o título `Cancelar a inscrição em "Curso gratuito de informática básica"?`, o
  texto, em três parágrafos, "Se sua inscrição já foi aceita, você perde a vaga.", "A organização
  deixa de ver seu nome, seu e-mail e sua mensagem." e "Não dá para desfazer. Enquanto as
  inscrições estiverem abertas, você pode se inscrever de novo." (gate da fatia 5, 2026-12-04;
  antes, só "Se você já foi aceita, perde a vaga."), o botão destrutivo "Cancelar inscrição" e o botão
  "Voltar", que recebe o foco; quando Maria escolhe "Voltar" (ou fecha a janela), então nenhuma
  requisição de cancelamento é feita e o foco volta ao botão que abriu a janela.

Os critérios CA-7 e CA-8 vêm dos itens 12 e 5 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md),
decididos pelo usuário em 2026-12-04, e são construídos na fatia 5.

- **CA-7 (depois de cancelar; item 12):** dada a página 1 de "Minhas inscrições" com as inscrições
  A, B e C, quando Maria cancela B, então "Inscrição cancelada." aparece onde B estava (RNF-10 /
  CA-15) e o foco vai para C; cancelando a última da página, o foco vai para o título da lista.
  Dada a página 2 de 2 só com a inscrição D, quando Maria cancela D, então a tela volta à página 1
  ("Página 1 de 1" não aparece, pois a paginação some com 20 ou menos itens), com "Inscrição
  cancelada." e o foco no título da lista.
- **CA-8 (cancelamento sem confirmação; item 5):** dada a janela de CA-6 confirmada, quando a rede
  cai ou a API não responde em 20 s, então a inscrição continua na lista com a falha de rede de
  RNF-10 / CA-16; se, ao tentar de novo, a API responder 404 porque o primeiro pedido já tinha
  cancelado, então a tela trata como sucesso e segue CA-7, sem mensagem de erro.

#### RF-23

**Listar as inscrições de uma oportunidade (CRUD 3).** Ator: `ORGANIZACAO` com status
`APROVADA`, dona da oportunidade. Prioridade: essencial.

> Como organização, quero ver quem se inscreveu em cada oportunidade, para entrar em contato e
> responder.

A organização vê de cada pessoa inscrita somente o nome, o e-mail, a mensagem, a data da
inscrição e o status (RNF-04). Ela precisa estar `APROVADA`: a que está `PENDENTE` ou `REJEITADA`
não vê os inscritos, nem os das oportunidades que publicou antes
([RS-13](03-seguranca.md#rs-13)).

- **CA-1:** dada a oportunidade O3 com as inscrições de Maria e de João, quando a organização
  dona abre as inscrições de O3, então vê as duas, com nome, e-mail, mensagem, data e status; a
  resposta da API não contém data de nascimento nem senha.
- **CA-2:** dada uma oportunidade de outra organização, quando a organização tenta listar as
  inscrições dela, então a API responde 403.
- **CA-3:** dada uma oportunidade própria sem inscrições, quando a organização abre as
  inscrições, então a tela mostra "Ainda não há inscrições nesta oportunidade."
- **CA-4:** dada a oportunidade O3 com as inscrições de Maria e de João e a organização dona
  rejeitada pelo `ADMIN` depois de publicá-la (RF-08 / CA-5), quando a organização tenta listar as
  inscrições de O3, então a API responde 403 e a resposta não contém nome nem e-mail de ninguém.
- **CA-5:** dada uma oportunidade própria com a inscrição de Maria, removida pela organização
  (RF-14) ou pelo `ADMIN` (RF-18), quando a organização tenta listar as inscrições dela, então a
  API responde 404 e a resposta não contém nome nem e-mail de ninguém.

Os critérios CA-6 a CA-8 vêm dos itens 16, 18, 19 e 22 de
[`cenarios/fatia-5.md`](cenarios/fatia-5.md), decididos pelo usuário em 2026-12-04, e são
construídos na fatia 5.

- **CA-6 (topo da lista; itens 16 e 22):** dada a oportunidade O3 com 30 vagas e 2 inscrições
  `ACEITA`, quando a organização dona abre as inscrições de O3, então o topo da lista mostra "2 de
  30 vagas preenchidas" (a mesma contagem de aceitas da trava de RF-13 / CA-4) e o aviso fixo "Nome,
  e-mail e mensagem são informados por quem se inscreve. O Tsugira não confirma o e-mail e nunca
  pede sua senha."; depois de aceitar mais uma (RF-24 / CA-1), o texto passa a "3 de 30 vagas
  preenchidas", sem recarregar a página.
- **CA-7 (ordem; item 18):** dadas as inscrições em O3 feitas em 2026-11-28, 2026-11-29 e
  2026-11-30, quando a organização abre as inscrições, então a lista vem da mais antiga para a mais
  recente (28, 29, 30), também entre as páginas de RNF-10 / CA-12; aceitar ou recusar uma delas
  não muda a ordem.
- **CA-8 (organização fora de `APROVADA`; item 19):** dada a organização `PENDENTE` ou `REJEITADA`
  com oportunidades publicadas, quando abre "Minhas oportunidades", então nenhum cartão tem o
  acesso às inscrições, e o aviso fixo de RF-12 / CA-6 explica a situação.

#### RF-24

**Alterar o status de uma inscrição (CRUD 3).** Ator: `ORGANIZACAO` com status `APROVADA`, dona
da oportunidade. Prioridade: essencial.

> Como organização, quero aceitar ou recusar cada inscrição, para que a pessoa saiba se foi
> atendida.

A organização pode definir `ACEITA` ou `RECUSADA`, e pode trocar uma pela outra para corrigir um
engano. Não pode voltar a inscrição para `PENDENTE`. O número de inscrições `ACEITA` nunca passa
do número de `vagas`. Como em RF-23, a organização precisa estar `APROVADA`
([RS-13](03-seguranca.md#rs-13)).

- **CA-1:** dada uma inscrição `PENDENTE` em uma oportunidade própria com vaga livre, quando a
  organização a aceita, então a API responde 200, o status passa a `ACEITA` e a pessoa vê
  "Aceita" em "Minhas inscrições".
- **CA-2:** dada uma inscrição `PENDENTE`, quando a organização a recusa, então a API responde
  200 e o status passa a `RECUSADA`.
- **CA-3:** dada uma oportunidade com 1 vaga e uma inscrição já `ACEITA`, quando a organização
  tenta aceitar outra, então a API responde 409, a linha da segunda inscrição mostra "Todas as
  vagas desta oportunidade já foram preenchidas. Para aceitar esta pessoa, recuse uma inscrição
  aceita ou aumente as vagas em Editar." e ela continua `PENDENTE` (gate da fatia 5, 2026-12-04;
  antes, só a primeira frase).
- **CA-4:** dada a situação de CA-3, quando a organização muda a primeira inscrição para
  `RECUSADA` e depois aceita a segunda, então as duas alterações respondem 200.
- **CA-5:** dado o status `PENDENTE` ou o valor `XYZ`, quando a organização tenta defini-lo,
  então a API responde 400 e o status não muda.
- **CA-6:** dada uma inscrição em oportunidade de outra organização, quando a organização tenta
  alterar o status, então a API responde 403.
- **CA-7:** dada uma inscrição `PENDENTE` em uma oportunidade própria e a organização `PENDENTE`
  ou `REJEITADA`, quando ela tenta aceitar ou recusar a inscrição, então a API responde 403 e o
  status continua `PENDENTE`.
- **CA-8:** dada uma inscrição `PENDENTE` em uma oportunidade própria que foi removida (RF-14 ou
  RF-18), quando a organização tenta aceitá-la ou recusá-la, então a API responde 404 e o status
  continua `PENDENTE`.

Os critérios CA-9 e CA-10 vêm dos itens 6 e 15 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md),
decididos pelo usuário em 2026-12-04, e são construídos na fatia 5.

- **CA-9 (confirmação de recusa; item 6):** dada a inscrição `PENDENTE` de Maria Souza na lista
  de inscritos, quando a organização escolhe "Recusar", então abre a janela com o título `Recusar
  a inscrição de "Maria Souza"?`, o botão destrutivo "Recusar inscrição" e o botão "Cancelar",
  que recebe o foco; escolher "Cancelar" não faz requisição e o status continua `PENDENTE`.
  "Aceitar" não abre janela e envia direto.
- **CA-10 (botões por pessoa; item 15):** dada a lista de inscritos com Maria Souza e João Lima,
  quando é exibida, então os botões têm os nomes acessíveis "Aceitar inscrição de Maria Souza" e
  "Recusar inscrição de Maria Souza" (e o mesmo com João Lima); enquanto a alteração de Maria
  é enviada, só os botões da linha dela ficam bloqueados (RNF-09 / CA-2) e os de João continuam
  disponíveis; depois da resposta, o novo status ("Aceita" ou "Recusada") é anunciado junto da
  linha (`aria-live="polite"`) e o foco vai para a linha de Maria.

### Administração e indicadores

#### RF-25

**Listar, desativar e reativar usuários.** Ator: `ADMIN`. Prioridade: importante.

> Como administrador, quero ver os usuários e desativar quem usa a plataforma de forma indevida,
> para proteger as outras pessoas.

Desativar impede o login, mas não apaga dados. Para tirar do ar as oportunidades de uma
organização, o `ADMIN` rejeita a organização (RF-08). Reativar desfaz a desativação. Desde a
fatia 6, desativar exige um motivo, e cada desativação e reativação fica num histórico só de
inserção, com autor e data (CA-8; critério 6 da skill `criterios-do-andre`). Desde a publicação
de teste (decisões do usuário em 2026-12-05,
[`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md);
[UC-31](04-uml/sequencia/UC-31-listar-usuarios.md)), a lista tem filtros por situação (padrão: só
as contas ativas) e por perfil, busca por nome ou e-mail e paginação (CA-11 a CA-16). O `ADMIN`
não exclui a conta de ninguém: a exclusão é da própria pessoa (RF-27, LGPD), e desativar preserva
o histórico (CA-17).

- **CA-1:** dado o `ADMIN`, quando lista os usuários, então a API responde 200 com nome, e-mail,
  perfil e situação (ativo ou inativo) de cada um, sem senha e sem data de nascimento.
- **CA-2:** dada a usuária ativa Maria, quando o `ADMIN` a desativa (desde a fatia 6, com um
  motivo válido, CA-8), então a situação passa a inativo e a tentativa de login de Maria com a
  senha correta responde 401 (RF-04 / CA-4).
- **CA-3:** dada a usuária inativa Maria, quando o `ADMIN` a reativa, então o login dela com a
  senha correta responde 200.
- **CA-4:** dado o `ADMIN`, quando tenta desativar a própria conta, então a API responde 409 com
  "Você não pode desativar a própria conta."
- **CA-5:** dado um usuário que não é `ADMIN`, quando tenta listar, desativar ou reativar
  usuários, então a API responde 403.
- **CA-6:** dado um identificador de usuário que não existe, quando o `ADMIN` tenta desativá-lo ou
  reativá-lo, então a API responde 404 e nenhum usuário muda.
- **CA-7 (fatia 6; janela revista pelos itens 2 e 3 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
  decisão do usuário em 2026-12-04, critério 13 da skill `criterios-do-andre`):** dada a usuária
  ativa "Maria Souza", `maria@exemplo.com`, perfil `CIDADAO`, quando o `ADMIN` escolhe "Desativar"
  na linha dela, então abre uma única janela, com o título `Desativar a conta de "Maria Souza"?`,
  as linhas "E-mail: maria@exemplo.com" e "Perfil: Cidadão" (para não confundir homônimas), o
  texto "A pessoa não vai conseguir entrar até a conta ser reativada.", o campo obrigatório "Motivo" com a dica
  "Fica registrado no histórico da conta. De 10 a 500 caracteres." e o contador "0 de 500
  caracteres (mínimo 10)", que se comporta como o de RF-08 / CA-26, o botão principal "Desativar
  conta", com estilo destrutivo, e "Cancelar"; ao abrir, o foco está no campo "Motivo".
  "Desativar conta" com motivo válido envia (CA-2); com motivo inválido, a mensagem de CA-8
  aparece junto do campo, dentro da janela; "Cancelar" ou `Esc` fecham a janela sem nenhuma
  requisição, e Maria continua ativa. Dado o usuário `ORGANIZACAO` responsável por "Coletivo
  Travessia", a janela mostra também "As oportunidades desta organização continuam publicadas.
  Para tirá-las do ar, rejeite a organização." Reativar não pede confirmação nem motivo. (Antes: a
  janela "Desativar a conta de 'Maria Souza'? Ela não vai conseguir entrar até ser reativada.",
  com o botão "Desativar" e sem motivo; "Ela não vai conseguir entrar até ser reativada." trocado
  por "A pessoa não vai conseguir entrar até a conta ser reativada." no portão de qualidade da
  fatia 6, porque a conta pode ser de uma organização.)

Os critérios CA-8 a CA-10 vêm dos itens 2 e 19 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
decididos pelo usuário em 2026-12-04, e são construídos na fatia 6.

- **CA-8 (motivo e histórico; item 2; [RS-51](03-seguranca.md#rs-51)):** dada a usuária ativa
  Maria e o `ADMIN` "Carla Mendes" com a sessão aberta, o relógio fixo em 2026-12-01 às 10:30,
  quando Carla a desativa com o motivo "Publicou pedido de pagamento em nome de outra
  organização.", então a API responde sem erro, Maria fica inativa e, na mesma transação, o
  histórico da conta ganha exatamente um registro com Maria como alvo, a ação de desativar, Carla
  como autora, a data e a hora 2026-12-01 10:30 e o motivo; autor e data são do servidor, e
  valores enviados no corpo são ignorados. Quando Carla a reativa, o histórico ganha um registro
  com a ação de reativar, sem motivo. Com o motivo ausente, vazio ou só com espaços, a API responde
  400 com "Informe o motivo." no campo `motivo`; com "Mudança" (7 caracteres sem os espaços das
  pontas) ou com 501 caracteres, 400 com "O motivo deve ter de 10 a 500 caracteres."; nos dois
  casos Maria continua ativa e o histórico não ganha registro (mensagens e contagem como em RF-18 /
  CA-3). Desativar quem já está inativo, ou reativar quem já está ativo, não muda a situação e não
  acrescenta registro. Se a gravação do registro falha, a desativação também não é gravada.
  Nenhum registro é alterado nem apagado, e a API não oferece edição nem remoção dele.
- **CA-9 (resultado junto do item; item 19):** dada a lista com "Maria Souza" ativa, quando o
  `ADMIN` a desativa pela janela de CA-7 e a API responde, então a janela fecha, a linha ou o
  cartão de Maria passa a "Inativo" e mostra logo abaixo "Conta de 'Maria Souza' desativada.", numa
  região `role="status"`, e o foco volta ao botão da linha dela, que passa a "Reativar"; ao
  reativar, aparece "Conta de 'Maria Souza' reativada." no mesmo lugar e o foco fica no botão, que
  volta a "Desativar". Quando o envio falha por rede, 5xx ou 20 s sem resposta (RNF-10 / CA-16),
  a janela continua aberta, com o motivo preservado, e mostra junto dos botões "Não foi possível
  desativar a conta de 'Maria Souza'. Verifique sua conexão e tente de novo.", que recebe o foco
  (como em RF-08 / CA-29).
- **CA-10 (a própria conta; item 19):** dado o `ADMIN` "Carla Mendes" na lista de usuários,
  quando a linha ou o cartão dela é exibido, então mostra "Esta é a sua conta." no lugar do botão
  "Desativar"; pela API, desativar a própria conta continua respondendo 409 (CA-4).

Os critérios CA-11 a CA-18 vêm das decisões do usuário de 2026-12-05 sobre a publicação de teste
([`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md), "Pedidos novos no mesmo
PR"; PT-8 a PT-10 de [`03-seguranca.md`](03-seguranca.md)) e são construídos nela. Contrato:
[UC-31](04-uml/sequencia/UC-31-listar-usuarios.md) (`POST /api/usuarios/busca`, com `situacao`,
`perfil` e `busca` no corpo) e [UC-32](04-uml/sequencia/UC-32-desativar-ou-reativar-usuario.md).
Dados usados em CA-11 a CA-16: "Maria Souza", `maria@exemplo.com`, `CIDADAO`, ativa; "João Lima",
`joao@exemplo.com`, `CIDADAO`, inativo; "José Araújo", `contato@travessia.org`, `ORGANIZACAO`,
ativo; e o `ADMIN` "Carla Mendes", `carla@exemplo.com`, ativo.

- **CA-11 (filtros por situação e perfil):** dados os quatro usuários, quando o `ADMIN` envia
  `POST /api/usuarios/busca` com o corpo `{}`, então a API responde 200 só com Maria, José e Carla
  (sem `situacao`, só as contas ativas); com `{"situacao": "DESATIVADAS"}`, só com João; com
  `{"situacao": "TODAS"}`, com os quatro; com `{"perfil": "CIDADAO"}`, só com Maria; com
  `{"situacao": "TODAS", "perfil": "CIDADAO"}`, com Maria e João; com
  `{"situacao": "DESATIVADAS", "perfil": "ADMIN"}`, com a página vazia, também 200. Cada item
  continua só com `id`, nome, e-mail, perfil e situação (CA-1). Sem o token CSRF, a resposta é 403
  ([RS-08](03-seguranca.md#rs-08)); e `GET /api/usuarios` não devolve mais a lista (não responde
  200), porque a lista tem um caminho só. (Antes: a lista trazia todas as contas, sem filtro.)
- **CA-12 (filtro fora da lista):** dado o `ADMIN`, quando envia `{"situacao": "INATIVAS"}` ou
  `{"perfil": "SUPERADMIN"}`, um de cada vez, então a API responde 400 com "Escolha uma das opções
  da lista." no campo `situacao` ou `perfil`, e o corpo da resposta não contém `INATIVAS`,
  `SUPERADMIN`, nome de enumeração, de classe nem de pacote ([RS-23](03-seguranca.md#rs-23)). Na
  tela, o endereço `/admin/usuarios?situacao=INATIVAS&perfil=SUPERADMIN` vale como sem filtro: os
  filtros mostram "Ativas" e "Todos os perfis", e a chamada leva `{"situacao": "ATIVAS"}`, sem
  `perfil`.
- **CA-13 (busca por nome ou e-mail):** dado o `ADMIN`, com `{"situacao": "TODAS"}`, quando envia a
  `busca` "SOUZA", então a API responde 200 só com Maria; com "travessia", só com José (pelo
  e-mail); com "jose", só com José (no nome, sem diferenciar acentos nem maiúsculas); com
  "  lima  ", só com João (o termo é aparado); com "exemplo", com Maria, João e Carla; com "%%" ou
  com "_o", com a página vazia (`%`, `_`, aspas e o caractere de escape valem como texto); com a
  `busca` vazia, só de espaços, nula ou ausente, com os quatro, como sem busca. A busca combina com
  os filtros: "lima" sem `situacao` (só as ativas) traz a página vazia. A busca compara só com o
  nome e o e-mail, que a resposta já mostra ([RS-16](03-seguranca.md#rs-16)).
- **CA-14 (tamanho da busca):** dado o `ADMIN`, quando envia a `busca` "M", " M " (1 caractere
  depois de aparada), um texto de 255 caracteres ou "ab" seguido de 253 espaços (255 caracteres
  antes de aparar), um de cada vez, então a API responde 400 com "A busca deve ter de 2 a 254
  caracteres." no campo `busca`, e nem a resposta nem o log contêm o termo
  ([RS-33](03-seguranca.md#rs-33)); com "Ma" ou com um texto de 254 caracteres, responde 200. Na
  tela, com "M" ou com 255 caracteres no campo "Buscar por nome ou e-mail", "Buscar" mostra a
  mesma mensagem junto do campo e a API não é chamada.
- **CA-15 (filtros e busca na tela):** dado o `ADMIN` em `/admin/usuarios`, sem nada no endereço,
  quando a página abre, então os filtros mostram "Ativas" e "Todos os perfis", a chamada leva só
  `{"situacao": "ATIVAS"}`, e só um título da página tem o texto "Usuários" (sai o subtítulo que
  repetia o título acima da lista). Quando ele escolhe "Desativadas" e "Cidadão", então o endereço
  passa a `/admin/usuarios?situacao=DESATIVADAS&perfil=CIDADAO`, sem `pagina`, e recarregar,
  voltar pelo navegador ou abrir o endereço em outra aba traz os mesmos filtros (RNF-10 / CA-12).
  Quando digita "souza" no campo "Buscar por nome ou e-mail", nenhuma chamada sai enquanto digita;
  com "Buscar" ou `Enter`, sai uma chamada com `busca` igual a "souza" só no corpo, e nem o
  endereço, nem o `localStorage`, nem o `sessionStorage` contêm "souza"
  ([RS-33](03-seguranca.md#rs-33)); recarregar volta à lista sem busca, com os filtros e a página
  do endereço; apagar o campo e escolher "Buscar" tira a busca. Escolher outro filtro ou aplicar
  uma busca volta à página 1. Com a lista vazia, sem filtro além do padrão e sem busca, a tela
  mostra "Nenhum usuário cadastrado ainda."; com filtro ou busca, "Nenhum usuário encontrado. Mude
  os filtros ou a busca." e o botão "Limpar filtros", que volta a "Ativas" e "Todos os perfis",
  sem busca e na página 1 (texto de tela decidido aqui, no padrão de RF-15 / CA-5 e CA-9). No
  filtro "Ativas", a conta que acabou de ser desativada continua na tela, já com "Reativar"
  (CA-9), até a lista ser pedida de novo.
- **CA-16 (paginação):** dadas 25 contas ativas, quando o `ADMIN` abre a lista, então a tela mostra
  20 e "Página 1 de 2"; "Próxima" mostra as 5 restantes, na ordem crescente de `id`, e o foco vai a
  um elemento cujo texto anunciado inclui "Página 2 de 2" (RNF-10 / CA-12), sem o subtítulo
  "Usuários" de antes. Com a busca "exemplo" aplicada e 22 resultados, trocar de página mantém os
  filtros e a busca: a chamada da página 2 vai a `/api/usuarios/busca?page=1`, com o mesmo corpo.
  Pela API, `size=100` responde no máximo 50 itens, e `sort=senha,asc` (como qualquer `sort`) é
  ignorado: a ordem continua a de `id` crescente, com qualquer combinação de filtros
  ([RS-26](03-seguranca.md#rs-26)).
- **CA-17 (o `ADMIN` não exclui contas):** dado o `ADMIN` na lista de usuários, quando a linha ou o
  cartão de Maria é exibido, então não há botão nem link de excluir, só "Desativar" ou "Reativar";
  e nenhuma operação da API deixa o `ADMIN` excluir a conta de outra pessoa: com a sessão do
  `ADMIN`, `DELETE /api/usuarios/{id}` com o `id` de Maria não responde 2xx, Maria continua na
  lista e entra com a senha correta. A exclusão é só da própria pessoa (RF-27); quem precisa ser
  afastado é desativado, com histórico (CA-8).
- **CA-18 (conta `ADMIN` antiga; PT-8, [RS-55](03-seguranca.md#rs-55)):** dado o `ADMIN_EMAIL`
  igual a `admin@exemplo.org`, com a conta `ADMIN` ativa desse e-mail na sessão, e a conta `ADMIN`
  `gate.admin@exemplo.com` desativada (por exemplo, pela inicialização, RNF-08 / CA-2), quando o
  `ADMIN` escolhe "Reativar" na linha dela, ou envia a reativação direto à API, então a API
  responde 409 com "Só a conta do ADMIN_EMAIL atual pode ser ADMIN ativa. Para reativar esta
  conta, troque o ADMIN_EMAIL e reinicie o sistema.", a resposta não contém e-mail nenhum, a conta
  continua desativada e o histórico não ganha registro; a tela mostra a mensagem junto da linha
  ou do cartão dela, que continua "Inativo", com o botão "Reativar". A comparação usa o e-mail
  normalizado: no teste do service, com `ADMIN_EMAIL` igual a ` Gate.Admin@Exemplo.com `, a
  reativação de `gate.admin@exemplo.com` não responde 409. Com `ADMIN_EMAIL` vazio, toda reativação de conta `ADMIN` responde o mesmo 409.
  Reativar uma conta desativada de `CIDADAO` ou `ORGANIZACAO` continua como em CA-3, e reativar uma
  conta `ADMIN` que já está ativa não muda nada e não responde erro (CA-8).

#### RF-26

**Indicadores públicos.** Atores: visitante e todos os perfis. Prioridade: desejável.

> Como pessoa que avalia o projeto, quero ver quantas oportunidades existem por categoria e por
> público prioritário, para entender o alcance da plataforma.

A contagem considera as mesmas oportunidades da busca pública: disponíveis e abertas.

- **CA-1:** dadas as oportunidades O1 a O5 de RF-15, quando um visitante sem login abre a página
  de indicadores, então a contagem por categoria é "Documentação e cidadania" 1,
  "Empreendedorismo" 1, "Inclusão digital" 1, e 0 para "Emprego e renda", "Orientação jurídica" e
  "Qualificação profissional"; e a contagem por público prioritário é `GERAL` 1, `MULHERES` 1,
  `PESSOAS_50_MAIS` 1 e 0 para os demais.
- **CA-2:** dado um banco sem oportunidades, quando a página é aberta, então todas as contagens
  são 0 e a tela mostra "Ainda não há oportunidades publicadas." (desde a fatia 6, sem as tabelas
  nem a linha de zeros de CA-5).

Os critérios CA-3 a CA-5 vêm do item 22 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
decidido pelo usuário em 2026-12-04, e são construídos na fatia 6, se o UC-12 entrar (item 11).

- **CA-3 (carregando e erro):** dada a página de indicadores aberta, quando a API ainda não
  respondeu, então a tela mostra "Carregando...", anunciado por leitor de tela; com erro de rede,
  resposta 5xx ou 20 s sem resposta, mostra "Não foi possível carregar. Verifique sua conexão e
  tente de novo." e o botão "Tentar de novo", que refaz a requisição e, com sucesso, mostra os
  indicadores (os mesmos estados da busca, RNF-10 / CA-8 e CA-16).
- **CA-4 (tabelas com rótulos):** dadas as oportunidades de CA-1, quando a página é exibida, então
  os números aparecem em duas tabelas, com as legendas (`caption`) "Oportunidades abertas por
  categoria" e "Oportunidades abertas por público prioritário", cabeçalhos de coluna "Categoria"
  (ou "Público prioritário") e "Oportunidades", e as linhas na ordem do filtro da busca; o público
  aparece com os textos do filtro da busca (RNF-10 / CA-6), como "Pessoas com 50 anos ou mais",
  nunca com o código (`PESSOAS_50_MAIS`).
- **CA-5 (zeros agrupados):** dadas as oportunidades de CA-1, quando a página é exibida, então cada
  tabela traz só as linhas com contagem maior que 0, e logo abaixo dela uma única linha reúne as
  de contagem 0: "Sem oportunidades no momento: Emprego e renda, Orientação jurídica e Qualificação
  profissional." na tabela de categorias e "Sem oportunidades no momento: Pessoas migrantes,
  Pessoas desempregadas, Pessoas de baixa renda e Pessoas moradoras de periferia." na de público
  prioritário; sem nenhum zero, essa linha não aparece.

### Exclusão de conta

#### RF-27

**Excluir a própria conta.** Atores: `CIDADAO`, `ORGANIZACAO`. Prioridade: importante.

> Como pessoa cadastrada, quero excluir a minha conta e os meus dados, para exercer o direito de
> exclusão que a LGPD me garante.

A exclusão é definitiva: pede a senha atual dentro de uma única janela de confirmação (desde a
fatia 6, CA-1). Os dados pessoais (`nome`,
`email`, `senha` e `dataNascimento`) deixam de existir no sistema. Para os registros ligados à
conta vale o seguinte (a razão está no
[ADR-007](decisoes/ADR-007-exclusao-da-propria-conta.md)):

- **`CIDADAO`:** todas as inscrições da pessoa são removidas, como em RF-22, e as vagas que ela
  ocupava são liberadas. Com o RF-31 construído, as denúncias dela ficam, anonimizadas: perdem o
  vínculo com a pessoa e o comentário, e guardam o motivo e a decisão (RF-31 / CA-13).
- **`ORGANIZACAO`:** a `Organizacao` e as oportunidades dela são removidas, com o mesmo efeito de
  RF-14: quem estava inscrito continua vendo a inscrição, com o aviso "Oportunidade
  indisponível". Com o RF-31 construído, as denúncias pendentes dessas oportunidades continuam
  pendentes para o `ADMIN` (RF-31 / CA-7). O histórico de decisões da organização (RF-08) continua
  guardado e acessível ao `ADMIN`, sem dado pessoal do responsável (RF-08 / CA-33; exceção
  registrada no ADR-036, decisão do usuário em 2026-12-03).
- **`ADMIN`:** não exclui a própria conta pela interface; a conta vem da implantação (RNF-08).

- **CA-1 (janela revista na fatia 6, itens 4, 5 e 21 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
  decisão do usuário em 2026-12-04, critério 13 da skill `criterios-do-andre`):** dada a cidadã
  Maria, com a senha `Tsugira#2026a`, uma inscrição `PENDENTE` em O3 e uma `ACEITA` em O2, quando
  ela escolhe "Excluir minha conta" na seção "Excluir conta" de "Meus dados" (RF-05 / CA-11), então
  abre uma única janela, com o título "Excluir a sua conta no Tsugira?", o texto "Seus dados e
  todas as suas inscrições serão apagados, inclusive as já aceitas, e as vagas ficam livres para
  outras pessoas. Esta ação não pode ser desfeita.", o campo "Senha atual", com o foco ao abrir e
  os avisos de CA-8, o botão principal "Excluir minha conta", com estilo destrutivo, e "Cancelar";
  quando ela informa `Tsugira#2026a` e escolhe "Excluir minha conta", então a API responde 204, a
  tela volta à página inicial, sem o menu do perfil, e mostra o aviso passageiro "Sua conta foi
  excluída." no mesmo lugar e pelo mesmo tempo de "Você saiu da sua conta." (RF-04 / CA-5, RNF-10 /
  CA-15). (Antes: a senha era digitada fora da janela, e a janela dizia "Excluir a conta e todos os
  seus dados? Esta ação não pode ser desfeita.", sem botão definido nem lugar para a mensagem.)
- **CA-2:** dada a exclusão de CA-1, quando alguém tenta entrar com `maria@exemplo.com` e a senha
  antiga, então a API responde 401; quando o `ADMIN` lista os usuários (RF-25), Maria não
  aparece; e, quando um novo cadastro usa `maria@exemplo.com`, então a API responde 201.
- **CA-3:** dada a exclusão de CA-1, quando as organizações donas de O3 e de O2 abrem as
  inscrições (RF-23), então as de Maria não aparecem e a vaga que ela ocupava em O2 pode ser
  dada a outra pessoa (RF-24 / CA-1).
- **CA-4:** dada uma exclusão com a senha atual errada, quando é enviada, então a API responde
  400 com "Senha atual incorreta." e a conta, com as inscrições, continua existindo.
- **CA-5:** dada a janela de confirmação aberta, quando a pessoa escolhe "Cancelar" (ou `Esc`,
  desde a fatia 6), então nenhuma requisição de exclusão é feita, a janela fecha e a senha digitada
  é descartada.
- **CA-6:** dada uma `ORGANIZACAO` aprovada, dona da oportunidade aberta O3 em que João está
  inscrito, quando o responsável exclui a conta, então a API responde 204, O3 some da busca
  pública e o detalhe dela responde 404, a organização deixa de aparecer na lista do `ADMIN`
  (RF-08) e João vê a inscrição com o aviso "Oportunidade indisponível" (RF-20 / CA-3). Exceção:
  o histórico de decisões dela continua acessível ao `ADMIN` pelo identificador da organização,
  com resposta 200 e sem nome nem e-mail do responsável (RF-08 / CA-33); o filtro "Conta excluída"
  da lista do `ADMIN`, que leva a ele pela tela, entra na fatia 6. (Exceção acrescentada na fatia
  2, decisão do usuário em 2026-12-03, registrada no ADR-036.)
- **CA-7:** dado o `ADMIN`, quando tenta excluir a própria conta, então a API responde 403 (a
  rota de exclusão só aceita os perfis `CIDADAO` e `ORGANIZACAO`, RF-06) e nada muda: a conta
  continua existindo e o login dela com a senha correta responde 200; dado um visitante sem login,
  então a API responde 401.
- **CA-8 (fatia 6; critério registrado no PR de senhas):** dado o campo da senha atual da exclusão
  de conta, que só confere a senha existente, quando é exibido, então não tem a lista de regras de
  RF-01 / CA-15 nem o medidor de RF-01 / CA-18; quando a pessoa digita ou cola `Tsugirá#2026a`,
  então a tela mostra na hora "A senha não pode ter acentos.", sem apagar o caractere (as quatro
  mensagens e a regra de escolha são as de RF-01 / CA-16), como no login (RF-04 / CA-9); quando
  digita ou cola uma senha de 73 caracteres, então a tela mostra na hora "A senha pode ter até 72
  caracteres.", sem cortar o texto (com 72, nenhum aviso), como no login; ao enviar com qualquer
  um dos dois avisos, ele aparece como erro do campo, a janela de confirmação não abre e a API não
  é chamada; pela API, uma senha com caractere não aceito ou com mais de 72 caracteres recebe a
  mesma resposta da senha atual errada (CA-4) e a conta continua existindo. (Aviso de senha longa
  acrescentado no PR de senhas, revisto após o teste do usuário em 2026-12-02.)

Os critérios CA-9 a CA-12 vêm dos itens 4 a 7 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
decididos pelo usuário em 2026-12-04, e são construídos na fatia 6.

- **CA-9 (texto para a organização; item 4):** dado o responsável pela organização "Coletivo
  Travessia", quando abre a janela de CA-1, então o título é o mesmo e o texto é "Seus dados, a
  organização "Coletivo Travessia" e todas as oportunidades dela saem do Tsugira. Quem se
  inscreveu vai ver a oportunidade como indisponível. Esta ação não pode ser desfeita.", com o
  campo, os botões e o foco de CA-1; o texto de CA-1 não aparece para a organização, nem este para
  a cidadã.
- **CA-10 (erros dentro da janela; item 5):** dada a janela de CA-1 aberta, quando a pessoa envia a
  senha atual errada e a API responde 400 (CA-4), então a janela continua aberta e "Senha atual
  incorreta." aparece junto do campo "Senha atual", que recebe o foco; quando a conferência está
  bloqueada pelo limite de tentativas ([RS-04](03-seguranca.md#rs-04)) e a API responde 429, então
  a janela continua aberta e "Muitas tentativas. Aguarde 15 minutos e tente de novo." aparece no
  mesmo lugar; nos dois casos a conta continua existindo.
- **CA-11 (oportunidades removidas uma a uma; item 7; [RS-50](03-seguranca.md#rs-50)):** dada a
  organização de CA-6, dona das oportunidades O3 e O6, quando o responsável exclui a conta, então,
  na mesma transação da exclusão, cada oportunidade é removida pela regra de RF-14, respeitando a
  versão dos dados de cada uma, e ganha o registro de remoção com o perfil `ORGANIZACAO` e a data do
  servidor, como na remoção pela própria organização (RF-14 / CA-6); se uma edição de O3 e a
  exclusão se cruzam, uma das duas é recusada pelo controle de versão e O3 não volta à busca
  pública; se alguma remoção falha, nada da exclusão é gravado e a conta continua existindo.
- **CA-12 (exclusão sem confirmação; item 6):** dada a janela de CA-1 enviada com a senha correta,
  quando a rede cai ou a API não responde em 20 s (RNF-10 / CA-16), então a janela continua aberta
  e, no lugar da falha de rede de RNF-10 / CA-16, aparece junto do botão "Excluir minha conta" o
  aviso fixo "Não sabemos se a sua conta foi excluída. Abra Meus dados de novo: se a página pedir
  para entrar, a exclusão deu certo; se os seus dados aparecerem, tente excluir de novo.", que
  recebe o foco; o campo "Senha atual" fica vazio.

### Identidade

#### RF-28

**Identidade do Tsugira e página "Sobre o nome".** Atores: visitante e todos os perfis.
Prioridade: importante.

> Como pessoa que visita o site, quero entender o que o nome Tsugira significa, para reconhecer a
> proposta de reparar rupturas e promover justiça.

**Marca.** No cabeçalho, na página inicial e no README (Fase 8), o nome aparece como a marca
**TSUGIRA**: em maiúsculas, com tratamento de logo (fonte própria e um detalhe dourado do
Kintsugi). A rachadura dourada fica entre TSUGI e RA, a composição do nome (Tsugi + Ra), igual no
cabeçalho, na página inicial, no fechamento da "Sobre o nome" e no SVG do README. No meio de um texto, o nome continua escrito "Tsugira". O slogan "A reconstrução de uma
sociedade mais justa." acompanha a marca no cabeçalho, e o título da página inicial (aba do navegador) é
só "Tsugira" (decisão do usuário em 2026-12-05). A frase "Não podemos construir uma
sociedade justa ignorando as rupturas que existem nela." fica em evidência na página inicial e na
página "Sobre o nome". A identidade visual (vinho e coral com dourado de destaque, o Kintsugi,
animações e microinterações) respeita o contraste e o movimento reduzido de [RNF-02](#rnf-02).

**Página "Sobre o nome"** (`/sobre-o-nome`). É pública e estática, tem exatamente o conteúdo
abaixo e **não cita ODS** (a ligação do nome com as ODS 5 e 10 fica em
[`01-visao.md`](01-visao.md) e no [ADR-028](decisoes/ADR-028-nome-tsugira.md)). Libra entra no
sentido da balança, símbolo da justiça, sem astrologia nem religião (RF-10).

| Parte | Texto exato |
|---|---|
| Título | Sobre o nome |
| Frase de destaque | Não podemos construir uma sociedade justa ignorando as rupturas que existem nela. |
| Seção "Tsugi" | Vem do Kintsugi, a arte japonesa de reparar cerâmicas quebradas com ouro. Em vez de esconder as rachaduras, o Kintsugi as destaca: a peça reparada carrega a própria história e se torna ainda mais valiosa. |
| Seção "Ra" | Vem de Libra, a balança, símbolo de equilíbrio e justiça. |
| Seção "Reconstruir sem esconder" | Toda sociedade tem rupturas: oportunidades que não chegam a todos, direitos que ficam pelo caminho, portas que se fecham para alguns. O Tsugira nasce da ideia de que nada se reconstrói fingindo que elas não existem. É olhando para cada fratura que se descobre onde colocar o ouro. |
| Fechamento (marca) | TSUGIRA, e abaixo: A reconstrução de uma sociedade mais justa. |

- **CA-1:** dado um visitante sem login, quando abre a página inicial (`/`), então o cabeçalho
  mostra a marca "TSUGIRA", em maiúsculas, e o slogan "A reconstrução de uma sociedade mais
  justa.", e o título da aba é exatamente "Tsugira" (sem slogan nem travessão; também o título do
  `index.html`, que vale antes de o React carregar; decisão do usuário em 2026-12-05);
  o elemento da marca mostra "TSUGI" e "RA" como dois trechos separados pelo fio dourado
  (decorativo, sem texto próprio) e o leitor de tela ouve só "Tsugira".
- **CA-2:** dado um visitante sem login, quando abre a página inicial, então o conteúdo principal
  (`main`) mostra a marca "TSUGIRA" (com "TSUGI" e "RA" separados pelo fio dourado, como em CA-1)
  e a frase "Não podemos construir uma sociedade justa
  ignorando as rupturas que existem nela."
- **CA-3:** dado um visitante sem login na página inicial, quando escolhe o link "Sobre o nome" no
  rodapé, então a rota muda para `/sobre-o-nome` sem pedir login e a página mostra o título
  "Sobre o nome", a frase de destaque, os títulos de seção "Tsugi", "Ra" e "Reconstruir sem
  esconder", cada um com o texto exato da tabela acima, e o fechamento "TSUGIRA" (com "TSUGI" e
  "RA" separados pelo fio dourado, como em CA-1) seguido de "A
  reconstrução de uma sociedade mais justa."; e nenhum texto da página contém "ODS".
- **CA-4:** dado um usuário logado como `CIDADAO`, `ORGANIZACAO` ou `ADMIN`, quando abre
  `/sobre-o-nome`, então vê o mesmo conteúdo de CA-3, o cabeçalho com o slogan de CA-1 e o link
  "Sobre o nome" no rodapé.
- **CA-5:** dada a API fora do ar, quando um visitante abre `/sobre-o-nome`, então o conteúdo de
  CA-3 aparece completo, com o slogan de CA-1 no cabeçalho, e nenhuma mensagem de erro é
  mostrada (a página não depende de dado da API).
- **CA-6 (PR 4):** dado o cabeçalho em 360, 768 e 1280 px, quando é exibido, então o espaço entre o
  fio dourado e o "I" de TSUGI guarda, em relação à altura das letras, a mesma proporção da marca
  grande do conteúdo principal da página inicial (CA-2), e nenhuma letra encosta no fio.
  Conferência manual na Fase 6 (RNF-07).

### Senha e ajuda

#### RF-29

**Esqueci minha senha.** Ator: pessoa com conta (`CIDADAO`, `ORGANIZACAO` ou `ADMIN`) que não
consegue entrar. Prioridade: importante. Fatia 6.

> Como pessoa que esqueceu a senha, quero receber um link para criar uma nova, para voltar a usar
> minha conta sem precisar de ajuda da equipe.

A pessoa informa o e-mail e a resposta é sempre a mesma, exista ou não uma conta com ele, esteja
ela ativa ou desativada ([RS-36](03-seguranca.md#rs-36)). Se a conta existe e está ativa, o sistema
envia ao e-mail um link que vale por 30 minutos e uma única vez; um pedido novo substitui o link
anterior ([RS-37](03-seguranca.md#rs-37)). O link abre a tela para criar uma nova senha, com
"Confirmar nova senha" e a regra "Senha" do [vocabulário](#vocabulário-do-domínio); a tela abre sem
consultar a API, e o link só é conferido quando a nova senha é enviada. Os pedidos têm limite por
e-mail, sem limite por IP, porque telecentros e o proxy da publicação fazem muitas pessoas
chegarem com o mesmo IP ([RS-38](03-seguranca.md#rs-38), ADR-040; item 9 de
[`cenarios/fatia-6.md`](cenarios/fatia-6.md), decisão do usuário em 2026-12-04). Redefinir não abre sessão: a pessoa entra com a senha nova
([RS-39](03-seguranca.md#rs-39)), e as sessões que estavam abertas na conta são encerradas
([RS-40](03-seguranca.md#rs-40)). O envio do e-mail e o formato do link seguem
[RS-41](03-seguranca.md#rs-41) e [RS-42](03-seguranca.md#rs-42) (no ambiente de desenvolvimento, o
link é escrito no console do backend).

- **CA-1:** dada a tela de login, quando é exibida, então tem o link "Esqueci minha senha" (logo
  abaixo do campo "Senha"; posição definida pelo usuário em 2026-12-05, pedido 14 de
  [`cenarios/ajustes-de-interface.md`](cenarios/ajustes-de-interface.md)), que leva, sem pedir login, à tela "Esqueci minha senha", com o campo "E-mail" e o botão "Enviar
  link"; enviando com o e-mail vazio, a tela mostra "Informe o e-mail." e a API não é chamada;
  pela API, o pedido com e-mail vazio responde 400.
- **CA-2:** dado o usuário ativo `maria@exemplo.com`, quando ele pede o link informando esse
  e-mail, então a API responde 202, o campo "E-mail" e o botão "Enviar link" dão lugar à mensagem
  "Se o e-mail maria@exemplo.com estiver cadastrado, você vai receber um link para criar uma nova
  senha. Confira também a caixa de spam." (com o e-mail que a pessoa digitou, tirado do campo e não
  da resposta da API; a mensagem recebe o foco, para o leitor de tela lê-la; item 17 de
  [`cenarios/fatia-6.md`](cenarios/fatia-6.md), decisão do usuário em 2026-12-04; antes, "Se este
  e-mail estiver cadastrado, ...", sem foco definido), seguida de "O link vale por 30 minutos. Se você pedir outro, só o mais
  recente vai funcionar.", de "Se o e-mail não chegar, veja a página Ajuda.", com "Ajuda" como
  link para `/ajuda` (RF-32), do botão "Usar outro e-mail" e do link "Voltar para entrar", e um
  link de redefinição é enviado para `maria@exemplo.com`; na mensagem, o e-mail digitado aparece em
  negrito. "Usar outro e-mail" volta ao formulário com `maria@exemplo.com` já preenchido no campo
  "E-mail" e o foco nele, sem chamar a API. Antes do envio, ao sair do campo "E-mail" com
  `maria@`, a tela mostra junto do campo "Informe um e-mail válido, só com letras sem acento,
  números e símbolos comuns.", com a mesma regra e a mesma mensagem do cadastro (RF-01 / CA-3 e a
  regra "E-mail" do [vocabulário](#vocabulário-do-domínio)), e enviar assim não chama a API. (Segunda frase e troca do formulário pela
  mensagem acrescentadas em 2026-12-02; frase da Ajuda acrescentada na 2ª rodada do portão de
  qualidade; e-mail em negrito, "Usar outro e-mail" e conferência ao sair do campo acrescentados na
  1ª rodada do portão de qualidade da fatia 6; o corpo da resposta da API não muda,
  [RS-36](03-seguranca.md#rs-36).)
- **CA-3:** dados, um de cada vez, o e-mail não cadastrado `ninguem@exemplo.com` e o e-mail de um
  usuário desativado (RF-25), quando o link é pedido, então a API responde 202 com o mesmo corpo de
  CA-2, a tela mostra a mesma mensagem e nenhum link é enviado.
- **CA-4:** dado o link de CA-2 dentro dos 30 minutos, quando a pessoa o abre, então a tela de nova
  senha aparece sem chamar a API e o código do link sai da barra de endereço; quando ela informa
  `Travessia#2027` em "Nova senha" e em "Confirmar nova senha" e envia, então a API responde 200
  sem abrir sessão, a tela vai para o login com "Senha alterada. Entre com a nova senha.", entrar
  com `Travessia#2027` responde 200 e entrar com a senha antiga responde 401.
- **CA-5:** dados, um de cada vez, o link de CA-4 já usado, um link pedido há 30 minutos (relógio
  fixo), um link substituído por um pedido mais novo e um link com o código alterado, quando a
  pessoa envia uma nova senha válida, então a API responde 400 com o mesmo corpo nos quatro casos,
  a senha não muda e a tela mostra "Este link não vale mais. Peça um novo." com o link "Esqueci
  minha senha".
- **CA-6:** dado o link de CA-2 dentro da validade, quando a pessoa envia a nova senha `abcdefgh`,
  então a API responde 400 com a mensagem de RF-01 / CA-7, a senha não muda e o link continua
  valendo; com "Nova senha" e "Confirmar nova senha" diferentes, a tela mostra "As senhas ainda não
  são iguais." com a conferência de RF-01 / CA-12 e a API não é chamada. (Mensagem da conferência
  alterada no PR de senhas; a de `abcdefgh` segue a de RF-01 / CA-7, que passou a pedir símbolo e,
  por decisão do usuário em 2026-12-02, maiúscula e minúscula.)
- **CA-7:** dados três pedidos para `maria@exemplo.com` em menos de 60 minutos (relógio fixo),
  quando o quarto é feito, então a API responde 429, a tela de "Esqueci minha senha" mostra "Muitos
  pedidos. Aguarde até 1 hora e tente de novo." e nenhum link é enviado; com
  `ninguem@exemplo.com` (sem conta), o quarto pedido recebe a mesma resposta, de corpo igual (o
  limite não revela se o e-mail existe); o e-mail conta depois da normalização (regra "E-mail" do
  vocabulário): ` Maria@Exemplo.com` e `maria@exemplo.com` somam no mesmo limite; vinte pedidos do
  mesmo IP, cada um com um e-mail diferente, respondem todos 202 (sem limite por IP, ADR-040); e,
  60 minutos depois do primeiro pedido, um novo pedido responde 202 ([RS-38](03-seguranca.md#rs-38)).
  (Limite por IP retirado na fatia 6, item 9 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
  decisão do usuário em 2026-12-04; antes, dez pedidos do mesmo IP com e-mails diferentes faziam o
  décimo primeiro responder 429.)
- **CA-8 (removido na fatia 6; ADR-040, item 9 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md)):**
  limitava por IP as tentativas de redefinição com link que não vale (dez em 15 minutos, depois
  429 "Muitas tentativas. Aguarde 15 minutos e tente de novo."). Saiu pelo mesmo motivo do limite
  por IP de CA-7; o link aleatório de alta entropia torna inviável adivinhá-lo
  ([RS-38](03-seguranca.md#rs-38), [RS-42](03-seguranca.md#rs-42)).
- **CA-9:** dada a tela de login com `maria@exemplo.com` digitado no campo "E-mail", quando a pessoa
  escolhe "Esqueci minha senha", então a tela "Esqueci minha senha" abre com esse e-mail no campo
  (sem pôr o e-mail no endereço da página), o título "Esqueci minha senha", a frase "Informe o
  e-mail da sua conta. Vamos enviar um link para você criar uma nova senha." e o link "Voltar para
  entrar", que leva ao login sem chamar a API; com o campo do login vazio, o campo abre vazio.
- **CA-10:** dado o link de CA-2 aberto (CA-4), quando a tela de nova senha aparece, então tem o
  título "Criar nova senha", o campo "Nova senha" sem dica em texto, como no cadastro (RF-01 /
  CA-9, com a lista de regras pela mesma fonte de RF-05 / CA-7; revisto no PR de senhas após o
  teste do usuário em 2026-12-02), o campo "Confirmar nova senha" com a conferência de RF-01 / CA-12, o
  botão "Salvar nova senha" e o link "Voltar para entrar"; a tela não tem "Cancelar" nem a janela
  "Sair sem salvar?" (RNF-10 / CA-7), e sair por "Voltar para entrar" não chama a API e não gasta o
  link. Dada a tela de nova senha aberta sem código no endereço (por exemplo, digitando o endereço
  dela), quando aparece, então mostra "Abra de novo o link que enviamos para o seu e-mail ou peça um
  novo.", com o link "Esqueci minha senha", sem os campos, e a API não é chamada.
- **CA-11 (fatia 6; critério registrado no PR de senhas):** dada a tela "Criar nova senha" de
  CA-10, quando é exibida, então "Nova senha" tem o conjunto completo do cadastro: desde o início,
  a lista de regras de RF-01 / CA-15, marcada em tempo real, os avisos imediatos de caracteres de
  RF-01 / CA-16, sem apagar o caractere, o aviso imediato de senha longa de RF-01 / CA-9 e o
  medidor de força de RF-01 / CA-18, com o motivo de RF-01 / CA-20 (aviso de senha longa e motivo
  acrescentados no PR de senhas, revisto após o teste do usuário em 2026-12-02). A tela abre sem
  consultar a API e o backend não expõe o nome nem o e-mail da conta pelo link, então o medidor
  usa só os dados pessoais que a tela tiver; como hoje ela não tem nenhum, o medidor usa só os
  dicionários de RF-01 / CA-18, sem dados pessoais (no teste, o medidor não recebe nome nem
  e-mail). (Revisto no PR de senhas após o teste do usuário em 2026-12-02.) Com `Travessia2027`
  (sem símbolo) nos dois campos, ao enviar, a tela mostra junto a "Nova senha" "A senha deve ter
  pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." e a API não é chamada.
  Enviadas direto à API, com o link válido de CA-2, uma de cada vez, as novas senhas
  `Travessia2027`, `travessia#2027` (sem maiúscula), `Travessiá#2027` e uma de 73 caracteres que
  cumpre as demais regras, ela responde 400 com as mensagens de RF-01 / CA-7 e CA-16, a senha não
  muda e o link continua valendo, como em CA-6. (Maiúscula e minúscula obrigatórias decididas pelo
  usuário em 2026-12-02.)
- **CA-12 (fatia 6; critério registrado no PR de senhas):** vale em "Criar nova senha" o critério
  de RF-01 / CA-19, "Senha vazada/comum (HIBP por k-anonymity) e reuso da própria senha geram
  AVISO, não bloqueio.": dada uma nova senha que o serviço Pwned Passwords (simulado no teste)
  informa como vazada, quando a pessoa a digita em "Nova senha", com o link válido de CA-2, então a
  consulta segue o momento e as regras de RF-01 / CA-19 (só com a regra "Senha" cumprida; 500 ms
  depois da última alteração ou, na hora, ao sair do campo; cada senha no máximo uma vez enquanto
  a tela está aberta, com no máximo uma nova tentativa depois de falha; resultado guardado e mostrado de novo sem
  nova consulta), e a tela mostra o balão de RF-01 / CA-19 logo abaixo de "Nova senha" e acima da
  lista de regras, com a seta, o ícone, o texto "Esta senha já apareceu em vazamentos de dados.
  Recomendamos escolher outra.", `aria-describedby` e `aria-live="polite"`, sem o motivo do
  medidor de RF-01 / CA-20; enviada com o link válido, a redefinição não é bloqueada (200); sem
  resposta do serviço (503) ou com falha da consulta, nenhum balão aparece, a senha é consultada de
  novo no máximo uma vez, como em RF-01 / CA-19, e a redefinição segue (200). No teste, digitando `Senha123@x` em "Nova senha" e parando, depois de 500 ms há 1
  consulta e o balão; apagando o `x` e digitando-o de novo em menos de 500 ms, continua 1 e o
  balão volta. (Momento da consulta e balão revistos pelo usuário em
  2026-12-02, no PR de senhas.) Dada Maria com a senha `Tsugira#2026a` e o link válido
  de CA-2, quando ela informa `Tsugira#2026a` em "Nova senha" e em "Confirmar nova senha" e envia,
  então a API confere a nova senha contra o hash gravado, responde 200 sem bloquear e indica que a
  senha é igual à anterior; a tela vai para o login com "Senha alterada. Entre com a nova senha." e
  também "A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra.";
  o link é gasto e entrar com `Tsugira#2026a` responde 200.

Os critérios CA-13 e CA-14 vêm dos itens 18 e 6 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
decididos pelo usuário em 2026-12-04, e são construídos na fatia 6.

- **CA-13 (link vencido; item 18):** dada a tela "Criar nova senha" aberta com um dos links de
  CA-5, quando a pessoa envia uma nova senha válida e a API responde 400, então os campos "Nova
  senha" e "Confirmar nova senha" e o botão "Salvar nova senha" dão lugar a um aviso fixo
  (`Alert`) com "Este link não vale mais. Peça um novo." e o link "Esqueci minha senha", e o aviso
  recebe o foco; o link "Voltar para entrar" continua. O 400 de senha fora da regra (CA-6 e CA-11)
  não troca os campos: a mensagem fica junto do campo e o link continua valendo.
- **CA-14 (redefinição sem confirmação; item 6):** dada a tela "Criar nova senha" de CA-4 enviada,
  quando a rede cai ou a API não responde em 20 s (RNF-10 / CA-16), então, no lugar da falha de
  rede de RNF-10 / CA-16, aparece junto do botão "Salvar nova senha" o aviso fixo "Não sabemos se a
  senha foi alterada. Tente entrar com a nova senha. Se não der certo, peça um novo link.", com
  "entrar" como link para o login e "peça um novo link" como link para "Esqueci minha senha", e o
  aviso recebe o foco; os campos de senha ficam vazios.

Os critérios CA-15 a CA-17 vêm dos itens 1, 2, 4 e 5 de
[`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decididos pelo usuário em 2026-12-06,
e são construídos na etapa acesso-e-ajuda. A conta aberta no navegador pode ser de outra pessoa
(telecentro, computador compartilhado): por isso as telas não dizem "você já está conectado" nem
mostram dado dela ([RS-22](03-seguranca.md#rs-22), [RS-30](03-seguranca.md#rs-30)).

- **CA-15 ("Esqueci minha senha" com sessão ativa; itens 1, 4 e 5):** dada Maria com a sessão
  ativa, quando ela chega a `/esqueci-minha-senha` pelo endereço, com `maria@exemplo.com` no estado
  da navegação (como o link de CA-9 leva), ou pelo botão voltar do navegador, então nem o
  formulário nem a mensagem de CA-2 aparecem, a API não é chamada e a tela vai para a página
  inicial, como em RF-04 / CA-13 e CA-14. Com sessão, a Ajuda não mostra o link "Esqueci minha
  senha" (RF-32 / CA-4): o caminho de quem não lembra a senha atual é sair e usar "Esqueci minha
  senha" na tela de entrar.
- **CA-16 (link do e-mail com sessão ativa; itens 2 e 5):** dada uma sessão ativa, de qualquer
  perfil, quando o link de CA-2 é aberto (`/nova-senha#token=...`), então o código sai da barra de
  endereço já no primeiro desenho, como em CA-4, mesmo enquanto a sessão não é conhecida (quando a
  tela mostra só "Carregando...", como em RF-04 / CA-14), e o voltar do navegador não o traz de
  volta; conhecida a sessão, a tela mostra o título "Criar nova senha", um aviso informativo, que
  não é de erro (sem o ícone de erro, como o de RF-06 / CA-7), com o texto exato "Há uma conta
  aberta neste navegador. Para criar a nova senha, saia dessa conta." e o botão "Sair", única ação
  da tela: sem os campos de senha, sem "Salvar nova senha" e sem "Voltar para entrar". O aviso não
  mostra o nome, o e-mail nem o perfil da conta aberta, e abrir a tela não chama a API. Aberta sem
  código no endereço e com sessão ativa, a tela mostra o mesmo aviso e o mesmo "Sair"; depois da
  saída, vale a mensagem de CA-10 para a tela sem código.
- **CA-17 ("Sair" na tela do link; item 2; exceção a RF-04 / CA-5):** dado o aviso de CA-16, quando
  a pessoa aciona "Sair", então, enquanto a API não responde, o botão mostra "Saindo...", fica
  desabilitado e indica carregamento (`aria-busy="true"`), como em RF-04 / CA-5, e o formulário não
  aparece; quando a API confirma a saída, então a tela **continua** em `/nova-senha`, com o mesmo
  código guardado na memória dela, o menu volta ao de visitante, o aviso passageiro "Você saiu da
  sua conta." aparece (RNF-10 / CA-15), o aviso e o botão dão lugar ao formulário de CA-10 e CA-11
  e o foco vai para o título "Criar nova senha"; no teste, enviando então `Travessia#2027` em "Nova
  senha" e em "Confirmar nova senha", a redefinição segue CA-4 (200, e o login com "Senha alterada.
  Entre com a nova senha."). O "Sair" do menu usado nesta tela segue RF-04 / CA-5 (vai à página
  inicial): a exceção é só do botão do aviso, e quem saiu pelo menu reabre o link do e-mail, que
  continua valendo até o primeiro uso ou 30 minutos (RS-37). Quando a saída pelo botão do aviso falha (falha de rede, resposta
  500 ou sem resposta em 20 s, RNF-10 / CA-16), então "Saindo..." volta a "Sair", a conta continua
  aberta, com o menu do perfil, o formulário não aparece e, junto do botão, um aviso fixo de erro,
  que recebe o foco, mostra "Não foi possível sair. A conta continua aberta neste navegador. Tente
  sair de novo.", no lugar do aviso de RF-04 / CA-12 (uma mensagem só); acionar "Sair" de novo e
  dar certo segue o caso de sucesso. A falha do "Sair" do menu nesta tela segue RF-04 / CA-12.

#### RF-30

**Página "Como funciona".** Atores: visitante e todos os perfis. Prioridade: importante. Fatia 6.

> Como pessoa que chega ao site pela primeira vez, quero entender em poucos passos como buscar,
> me inscrever ou publicar, para usar a plataforma sem precisar perguntar a ninguém.

A página (`/como-funciona`) é pública e estática e só descreve o que os outros requisitos já
fazem. O texto final de cada passo é aprovado pelo usuário no PR da fatia 6; os títulos e os
passos abaixo são os que os testes conferem.

| Seção | Passos |
|---|---|
| Para quem procura uma oportunidade | Busque por cidade, categoria e público (RF-15). Crie sua conta, com 18 anos ou mais (RF-01, RF-02). Inscreva-se e acompanhe a resposta em "Minha conta", "Minhas inscrições" (RF-19, RF-20; texto ajustado em 2026-12-05 para os menus suspensos de RNF-10 / CA-17). |
| Para organizações | Cadastre a organização (RF-03). Aguarde a análise da equipe (RF-08). Publique oportunidades gratuitas e responda às inscrições (RF-11, RF-24). |
| Cuidados | Tudo no Tsugira é gratuito: ninguém pode cobrar para você participar (RF-16 / CA-6). Se alguém pedir pagamento, não pague. O Tsugira só envia e-mail quando você pede um link de nova senha e nunca pede senha, pagamento ou foto de documento. A análise da equipe não garante a oportunidade; avise a equipe pela página Ajuda. (Duas últimas frases acrescentadas na fatia 6, item 16 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md).) Com o RF-31 construído, o passo ganha: denuncie a oportunidade pelo botão "Denunciar oportunidade", no detalhe dela. |

- **CA-1:** dado um visitante sem login, quando escolhe o link "Como funciona" no rodapé, então a
  rota muda para `/como-funciona` sem pedir login e a página mostra o título "Como funciona" e as
  três seções da tabela, com os seus passos.
- **CA-2:** dada a API fora do ar, quando a página é aberta, então o conteúdo de CA-1 aparece
  completo e nenhuma mensagem de erro é mostrada; logado em qualquer perfil, o conteúdo é o mesmo,
  exceto o link "Cadastrar uma organização", que dá lugar à frase de CA-6 (etapa acesso-e-ajuda).
- **CA-3:** dado o texto da página, quando é conferido, então não trata de saúde, esporte nem
  religião nem se dirige a menores de 18 anos (RF-10).
- **CA-4 (removido na fatia de ajustes de interface; decisão do usuário em 2026-12-05, escopo de
  [`cenarios/ajustes-de-interface.md`](cenarios/ajustes-de-interface.md)):** exigia o link "Como
  funciona" no conteúdo principal (`main`) da página inicial. O link saiu do destaque da página
  inicial e continua no rodapé (CA-1).
- **CA-5 (fatia 6; item 16 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md), decisão do usuário em
  2026-12-04):** dada a página "Como funciona", quando é exibida, então a seção "Cuidados" tem as
  frases "O Tsugira só envia e-mail quando você pede um link de nova senha e nunca pede senha,
  pagamento ou foto de documento." e "A análise da equipe não garante a oportunidade; avise a
  equipe pela página Ajuda.", e cada seção tem exatamente um link para o próximo passo: "Buscar
  oportunidades", para `/oportunidades` (RF-15), em "Para quem procura uma oportunidade";
  "Cadastrar uma organização", para o cadastro de organização (RF-03), em "Para organizações"; e
  "Ajuda", para `/ajuda` (RF-32), dentro da última frase de "Cuidados". Os três levam ao destino
  sem pedir login. "Cadastrar uma organização" aparece só para o visitante (CA-6).
- **CA-6 (link de cadastro só para o visitante; etapa acesso-e-ajuda, item 6 de
  [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decisão do usuário em 2026-12-06):**
  dada a página "Como funciona" com Maria, `CIDADAO`, logada (e, um de cada vez, a `ORGANIZACAO` e o
  `ADMIN`), quando é exibida, então a seção "Para organizações" não tem o link "Cadastrar uma
  organização" e mostra, no lugar dele, a frase exata "Para cadastrar uma organização, saia da sua
  conta e crie outra com outro e-mail.", sem link; para o visitante, o link de CA-5 continua e a
  frase não aparece; enquanto a sessão não é conhecida, nem o link nem a frase aparecem, e o resto
  da página aparece completo. A regra vale para toda a interface: um link para `/entrar`,
  `/cadastro`, `/cadastro/organizacao` ou `/esqueci-minha-senha` só aparece para o visitante (no
  cabeçalho, RNF-10 / CA-17; no detalhe da oportunidade, RF-16 / CA-9; na Ajuda, RF-32 / CA-4);
  os links dentro das próprias telas de acesso continuam, porque com sessão ativa essas telas não
  aparecem (RF-04 / CA-13; RF-29 / CA-16).

### Moderação pela comunidade

#### RF-31

**Denunciar oportunidade.** Atores: `CIDADAO` denuncia, `ADMIN` analisa. Prioridade: desejável.
Construído depois da fatia 6, se houver tempo.

> Como pessoa que encontrou uma oportunidade suspeita, quero avisar a equipe do Tsugira, para que
> ela seja analisada e removida se fugir às regras.

A denúncia (`Denuncia`) guarda a oportunidade, quem denunciou, o motivo (um valor da lista "Motivo
da `Denuncia`" do [vocabulário](#vocabulário-do-domínio)), um comentário opcional de até 500
caracteres e a data. Cada pessoa denuncia uma oportunidade no máximo uma vez. O `ADMIN` decide
cada denúncia uma única vez, entre **arquivar** (não há problema e nada muda na oportunidade)
e **retirar a oportunidade do ar** (o mesmo efeito de RF-18: a oportunidade é removida, some da
busca e o detalhe responde 404); a denúncia guarda a decisão (situação `ARQUIVADA` ou `RETIRADA`),
o `ADMIN` que decidiu e a data da decisão (decisão do usuário em 2026-12-02, CA-7 a CA-12). Se a
organização remove a oportunidade (RF-14) ou exclui a conta (RF-27), as denúncias pendentes da
oportunidade continuam `PENDENTE` para o `ADMIN`, com a observação "A oportunidade já saiu do ar."
(ou, se a organização excluiu a conta, "A organização excluiu a conta, e a oportunidade saiu do
ar."), sem data, e a única decisão
possível passa a ser arquivar (decisão do usuário em 2026-12-02, CA-7 e CA-14). Quem
denunciou não aparece para a organização nem na lista do `ADMIN`. Quando a pessoa exclui a conta
(RF-27), as denúncias dela, pendentes ou decididas, ficam anonimizadas: perdem o vínculo com
quem denunciou e o comentário (que pode conter dados pessoais) é apagado; o motivo, a situação, a
decisão, quem decidiu e as datas permanecem (decisão do usuário em 2026-12-02, P-16, CA-13).

- **CA-1:** dado o `CIDADAO` Maria no detalhe de O2, quando escolhe "Denunciar oportunidade", então
  o formulário mostra o motivo como lista com exatamente as opções "Pede pagamento", "Parece
  golpe", "Informação falsa" e "Outro", nenhuma marcada, e o campo opcional "Comentário" com o aviso
  de RF-19 / CA-7 sobre dados sensíveis; quando ela escolhe "Pede pagamento", escreve "Pediram
  pagamento para fazer a inscrição." e envia, então a API responde 201 e a tela mostra "Denúncia
  enviada. A equipe do Tsugira vai analisar. Você não recebe aviso do resultado."; escolhendo "Outro" sem comentário, a API também
  responde 201.
- **CA-2:** dada uma denúncia sem motivo, quando é enviada, então a tela mostra "Escolha o motivo da
  denúncia." e a API não é chamada; pela API, sem motivo ou com o motivo `XYZ`, a resposta é 400 e
  nada é criado; com comentário de 501 caracteres, a API responde 400 com "O comentário pode ter no
  máximo 500 caracteres." e nada é criado; dada Maria, que já denunciou O2, quando denuncia de novo,
  então a API responde 409 com "Você já denunciou esta oportunidade."; na tela, quando Maria abre
  de novo o detalhe de O2, vê "Você já denunciou esta oportunidade." no lugar do botão "Denunciar
  oportunidade".
- **CA-3:** dado um visitante sem login, quando escolhe "Denunciar oportunidade", então vai para o
  login e volta ao detalhe depois de entrar (RF-04 / CA-8); pela API, recebe 401. Dado um usuário
  `ORGANIZACAO` ou `ADMIN`, o botão não aparece e a API responde 403.
- **CA-4 (substituído por CA-7 em 2026-12-02):** listagem das denúncias pelo `ADMIN`.
- **CA-5 (substituído por CA-9 e CA-10 em 2026-12-02):** "Descartar" apagava a denúncia; agora a
  decisão é arquivar ou retirar a oportunidade do ar, e fica registrada.
- **CA-6 (substituído por CA-12 em 2026-12-02):** acesso só do `ADMIN`.
- **CA-7:** dadas uma denúncia pendente de O2 feita em 2026-11-30, uma pendente de O3 feita em
  2026-11-29 e uma de O1 arquivada em 2026-11-30 pelo `ADMIN` Ana, quando o `ADMIN` abre
  "Denúncias", então a API responde 200 e a tela mostra as duas pendentes antes da arquivada, as
  pendentes da mais antiga para a mais nova (O3 antes de O2: quem denunciou primeiro é atendido
  primeiro) e as decididas da decisão mais recente para a mais antiga; cada
  linha mostra o título da oportunidade, o nome da organização dona, o motivo com o texto de tela
  (RNF-10 / CA-6), o comentário (se houver), a data da denúncia em dd/mm/aaaa (RNF-10 / CA-5) e a
  situação ("Pendente", "Arquivada" ou "Oportunidade retirada do ar"); a arquivada mostra também
  "Decidida por Ana em 30/11/2026"; nenhuma linha mostra nome nem e-mail de quem denunciou. Dada
  uma denúncia pendente de O2, quando a organização dona remove O2 (RF-14) em 2026-12-01, então a
  denúncia continua `PENDENTE`, sem `ADMIN` nem data de decisão, e a lista a mostra entre as
  pendentes, na mesma ordem, com "Pendente" e a observação "A oportunidade já saiu do ar."; se, em
  vez disso, a organização exclui a conta (RF-27) em 2026-12-01, a observação é "A organização
  excluiu a conta, e a oportunidade saiu do ar.". A observação não traz data (a oportunidade só
  guarda que foi removida, sem quando; decisão de 2026-12-02) e aparece em toda denúncia cuja
  oportunidade saiu do ar, pendente ou arquivada, inclusive depois que o `ADMIN` decide (CA-14),
  salvo as `RETIRADA`, cuja situação "Oportunidade retirada do ar" já diz isso. (Revisto pelo usuário em 2026-12-02:
  antes, essas denúncias eram arquivadas sem `ADMIN`.)
- **CA-8:** dado um banco sem denúncias, quando o `ADMIN` abre "Denúncias", então a tela mostra
  "Nenhuma denúncia por enquanto."; com a API ainda sem responder ou com erro, valem
  "Carregando..." e "Tentar de novo" de RNF-10 / CA-8; dadas 22 denúncias, a tela mostra as 20
  primeiras e "Página 1 de 2", com a paginação de RNF-10 / CA-12.
- **CA-9:** dada a denúncia pendente de O2, quando o `ADMIN` Ana escolhe "Arquivar", então a API
  responde 200, a tela mostra "Denúncia arquivada. Nada mudou na oportunidade.", a denúncia
  passa para depois das pendentes com "Arquivada" e "Decidida por Ana em 01/12/2026", e O2 continua
  na busca pública e no detalhe. Dada uma denúncia pendente de O5 (organização `REJEITADA`: fora
  da busca, mas não removida), quando Ana escolhe "Arquivar", então a API responde 200, a tela
  mostra o mesmo "Denúncia arquivada. Nada mudou na oportunidade." e O5 continua como estava. O
  texto vale para todo arquivamento de denúncia cuja oportunidade não foi removida; a removida
  segue CA-14. Arquivar não é destrutivo e não pede confirmação.
- **CA-10:** dadas duas denúncias pendentes de O3, D1 e D2, e uma inscrição de Maria em O3, quando
  o `ADMIN` Ana escolhe, em D1,
  "Retirar do ar", então abre a janela "Retirar do ar a oportunidade 'Curso gratuito de informática
  básica'? Ela vai sair da busca e quem se inscreveu vai ver que ela está indisponível.", com o
  título da oportunidade, "Retirar do ar" e "Cancelar";
  escolhendo "Cancelar", nenhuma requisição é feita e nada muda; confirmando, a API responde 200, a
  tela mostra "Oportunidade retirada do ar.", D1 e D2 passam a `RETIRADA` com a mesma decisão (Ana,
  no mesmo instante) e vão para depois das pendentes com "Oportunidade retirada do ar" e "Decidida
  por Ana em 01/12/2026", O3 é removida com o efeito de
  RF-18 / CA-1 (some da busca, aparece em "Minhas oportunidades" da organização como removida pelo
  administrador, RF-12 / CA-3, e Maria vê "Oportunidade indisponível"; texto ajustado na fatia 4) e abrir o detalhe de O3 responde 404 (RF-16 / CA-5). Do mesmo modo, dada uma
  denúncia pendente de O2, quando o `ADMIN` Ana remove O2 direto pelo detalhe (RF-18 / CA-1), então
  a denúncia passa a `RETIRADA` com Ana e o instante da remoção e aparece entre as decididas com
  "Oportunidade retirada do ar" e "Decidida por Ana em 01/12/2026".
- **CA-11:** dada a denúncia de O1 já arquivada, quando o `ADMIN` tenta pela API arquivá-la de novo
  ou retirar a oportunidade por ela, então a API responde 409 com "Esta denúncia já foi analisada."
  e nada muda (a situação, quem decidiu e a data continuam os mesmos, e O1 continua no ar); na tela,
  denúncia decidida não mostra "Arquivar" nem "Retirar do ar". Dada a lista aberta pelo `ADMIN` Ana
  com a denúncia pendente de O2, e a mesma denúncia arquivada em outra aba depois disso, quando Ana
  escolhe "Arquivar" na lista desatualizada, então a API responde 409 com "Esta denúncia já foi
  analisada.", a tela mostra "Esta denúncia já foi analisada. A lista foi atualizada." e pede a
  lista de novo, que mostra a denúncia entre as decididas. Pela API, uma decisão diferente de
  arquivar ou retirar responde 400 e uma denúncia que não existe responde 404.
- **CA-12:** dado um `CIDADAO` ou uma `ORGANIZACAO`, quando tenta listar ou decidir denúncias pela
  API, então recebe 403; quando abre o endereço da tela "Denúncias", então vê "Você não tem
  permissão para acessar esta página." (RF-06); dado um visitante sem login, a API responde 401.
- **CA-13:** dadas duas denúncias da cidadã Maria, uma pendente de O2 com o motivo "Pede
  pagamento" e o comentário "Pediram pagamento para fazer a inscrição.", e uma de O1 com o motivo
  "Informação falsa" e o comentário "O endereço não existe.", arquivada em 2026-11-30 pelo `ADMIN`
  Ana, quando Maria exclui a conta (RF-27 / CA-1), então a API responde 204 e as duas denúncias
  continuam existindo, sem vínculo com nenhum usuário e sem comentário; quando o `ADMIN` abre
  "Denúncias", então a de O2 aparece entre as pendentes com "Pede pagamento", "Pendente",
  "Arquivar" e "Retirar do ar", e a de O1 entre as decididas com "Informação falsa", "Arquivada" e
  "Decidida por Ana em 30/11/2026"; nenhuma das duas mostra comentário, e nenhuma linha mostra nome
  nem e-mail de quem denunciou (CA-7). Quando um novo cadastro com `maria@exemplo.com` (RF-27 /
  CA-2) denuncia O2, então a API responde 201: a conta nova não tem ligação com as denúncias
  anonimizadas.
- **CA-14:** dada a denúncia pendente de O2 com a observação "A oportunidade já saiu do ar."
  (CA-7), quando o `ADMIN` Ana abre "Denúncias", então a linha mostra "Arquivar" e
  não mostra "Retirar do ar"; quando Ana escolhe "Arquivar", então a API responde 200, a tela mostra
  "Denúncia arquivada. A oportunidade já tinha saído do ar." e a denúncia passa para depois das
  pendentes com "Arquivada", "Decidida por Ana em 01/12/2026" e a mesma observação. Pela API,
  retirar a oportunidade por essa denúncia responde 409 com "Esta oportunidade já saiu do ar.
  Arquive a denúncia." e nada muda: a denúncia continua `PENDENTE`, sem `ADMIN` nem data de decisão.
  O mesmo vale para a denúncia com a observação de conta excluída. (Decisão do usuário em
  2026-12-02; arquivar como única saída foi definido neste documento.)

### Contato com a equipe

#### RF-32

**Página "Ajuda".** Atores: visitante e todos os perfis. Prioridade: importante. PR 4; por perfil
desde a etapa acesso-e-ajuda.

> Como pessoa que tem um problema que não consigo resolver sozinha no site, quero saber como falar
> com a equipe do Tsugira, para pedir ajuda.

> Como pessoa que entrou na conta, quero ver na Ajuda o que posso resolver sozinha no site, para
> não esperar a resposta da equipe.

A página (`/ajuda`) é pública, sem formulário e sem envio de e-mail pelo sistema: mostra o e-mail
de contato da equipe como link `mailto:`, os casos em que a pessoa deve escrever e, para quem
entrou, os casos que ela resolve no próprio site, conforme o perfil (etapa acesso-e-ajuda: pedido
3 e itens 9 a 12 de [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decisões do
usuário em 2026-12-06). O e-mail vem da
variável `CONTATO_EMAIL`, que o Vite coloca no frontend no build (só variáveis com o prefixo
`CONTATO_` chegam ao código do navegador; a regra fica em [`03-seguranca.md`](03-seguranca.md));
a página não faz requisição própria à API: o perfil vem da sessão que o site já consulta ao abrir
(RNF-10 / CA-2). O e-mail é da equipe, não de uma pessoa (RNF-04). O atendimento dos
casos acontece fora do sistema. Decisão do usuário em 2026-12-02. Desde a fatia 6, o backend
também lê `CONTATO_EMAIL`, só para recusar iniciar quando ele é o e-mail do `ADMIN` (e, fora do
ambiente de desenvolvimento, quando falta); a regra é a IN-5 do
[RS-29](03-seguranca.md#rs-29) (item 12 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md),
decisão do usuário em 2026-12-04), e o valor não sai em nenhuma resposta da API.

A página tem dois grupos, nesta ordem: "Você resolve aqui", com os casos que a pessoa resolve no
site, cada um com o link para onde se resolve, e "Escreva para a equipe", com o e-mail logo abaixo
do título do grupo. Um caso vai para "Escreva para a equipe" quando o último passo dele é escrever.
A coluna "Quem vê" diz o perfil de cada parte; o efeito descrito em cada caso novo é o do
requisito indicado.

| Parte | Quem vê | Texto exato |
|---|---|---|
| Título | todos | Ajuda |
| Grupo "Você resolve aqui" | visitante (desde a Fase 6), `CIDADAO`, `ORGANIZACAO`, `ADMIN` | Título de seção "Você resolve aqui", seguido dos casos do perfil |
| Caso "Quero trocar minha senha" (RF-05) | `CIDADAO`, `ORGANIZACAO`, `ADMIN` | Em Meus dados, preencha "Trocar senha" com a senha atual e a nova. Se não lembra a senha atual, ou esta conta não é sua, saia e use "Esqueci minha senha" na tela de entrar. Seguido do link "Trocar senha", para `/meus-dados#trocar-senha` |
| Caso "Quero cancelar uma inscrição" (RF-22) | `CIDADAO` | Em Minhas inscrições, escolha "Cancelar inscrição" e confirme. Se a inscrição já foi aceita, você perde a vaga. Enquanto as inscrições estiverem abertas, você pode se inscrever de novo. Seguido do link "Minhas inscrições", para `/minhas-inscricoes` |
| Caso "Quero excluir minha conta" (RF-27) | `CIDADAO` | Em Meus dados, escolha "Excluir minha conta" e confirme com a sua senha. Seus dados e todas as suas inscrições são apagados, inclusive as já aceitas, e não dá para desfazer. Seguido do link "Excluir conta", para `/meus-dados#excluir-conta` |
| Caso "Não consigo mudar o local ou a data de uma oportunidade" (RF-13 / CA-8, [RS-48](03-seguranca.md#rs-48)) | `ORGANIZACAO` | Quando uma oportunidade já tem inscrições aceitas, local, cidade, UF, início e modalidade não podem mudar. Para mudar, remova a oportunidade em Minhas oportunidades e publique outra com os dados certos. Ao remover, quem já tem inscrição aceita perde a vaga. Seguido do link "Minhas oportunidades", para `/minhas-oportunidades` |
| Caso "Quero excluir a conta da organização" (RF-27 / CA-6 e CA-9) | `ORGANIZACAO` | Em Meus dados, escolha "Excluir minha conta" e confirme com a sua senha. Seus dados, a organização e todas as oportunidades dela saem do Tsugira, e não dá para desfazer. Quem se inscreveu passa a ver a oportunidade como indisponível. Seguido do link "Excluir conta", para `/meus-dados#excluir-conta` |
| Caso "Cadastrei o e-mail ou a data de nascimento errados" (RF-05 / CA-5 e CA-12, RF-27; Fase 6) | visitante | O e-mail e a data de nascimento não podem ser trocados depois do cadastro, nem pela equipe. Entre na conta, exclua-a em Meus dados e cadastre-se de novo com os dados certos. Se não consegue entrar, crie outra conta com o e-mail certo. Se a conta é de uma organização, excluí-la tira do ar todas as oportunidades dela, e a nova conta passa por uma nova análise. Seguido dos links "Entrar", para `/entrar`, e "Criar conta", para `/cadastro` (link "Entrar" alterado na Fase 6, `/gate`: o primeiro passo é entrar e excluir a conta, e antes só havia "Criar conta") |
| Caso "Cadastrei o e-mail ou a data de nascimento errados" (RF-05 / CA-5 e CA-12, RF-27 / CA-1; Fase 6) | `CIDADAO` | O e-mail e a data de nascimento não podem ser trocados depois do cadastro, nem pela equipe. Exclua a conta em Meus dados e cadastre-se de novo com os dados certos. Ao excluir, suas inscrições também são apagadas. Seguido do link "Excluir conta", para `/meus-dados#excluir-conta` |
| Caso "Cadastrei o e-mail ou a data de nascimento errados" (RF-05 / CA-5 e CA-12, RF-27 / CA-6 e CA-9; Fase 6) | `ORGANIZACAO` | O e-mail e a data de nascimento não podem ser trocados depois do cadastro, nem pela equipe. Exclua a conta em Meus dados e cadastre a organização de novo com os dados certos. Atenção: excluir a conta tira do ar todas as oportunidades da organização, e a nova conta passa por uma nova análise antes de publicar. Seguido do link "Excluir conta", para `/meus-dados#excluir-conta` |
| Grupo "Escreva para a equipe" | todos | Título de seção "Escreva para a equipe", seguido do contato e, quando o perfil tem caso neste grupo (visitante e `ORGANIZACAO`; desde a Fase 6, não `CIDADAO` nem `ADMIN`), da abertura e dos casos do perfil |
| Contato | todos | E-mail da equipe: seguido do e-mail configurado, como link `mailto:`; quando não cabe na linha, o e-mail só quebra depois de "@" ou de "." |
| Abertura | visitante, `ORGANIZACAO` (o `CIDADAO`, até a Fase 6) | Se alguma das situações abaixo aconteceu com você, escreva para a equipe do Tsugira. Conte o que aconteceu e informe o e-mail da sua conta. Não envie senha nem foto de documento. |
| Caso "Minha conta foi desativada" | visitante | Se você não consegue entrar e acha que sua conta foi desativada, escreva contando o que aconteceu. |
| Caso "Cadastrei o e-mail errado" (substituído na Fase 6 pelo caso "Cadastrei o e-mail ou a data de nascimento errados", do grupo "Você resolve aqui"; item 4 de [`cenarios/fase-6.md`](cenarios/fase-6.md)) | ninguém | Era: O e-mail não pode ser trocado depois do cadastro. Escreva contando qual e-mail foi cadastrado e qual é o certo. A equipe não troca e-mail nem data de nascimento à mão: seria mexer no banco sem registro, e um golpista poderia tomar a conta de outra pessoa ([`03-seguranca.md`](03-seguranca.md)) |
| Caso "Minha organização foi rejeitada e eu discordo" | visitante, `ORGANIZACAO` | Primeiro, veja o motivo em Minha organização: você pode corrigir os dados e salvar para pedir uma nova análise. Se ainda discordar, escreva explicando por quê. Seguido do link "Minha organização", para `/minha-organizacao` (etapa acesso-e-ajuda) |
| Caso "Não recebo o e-mail para criar uma nova senha" (fatia 6) | visitante | Confira se digitou o e-mail certo e olhe a caixa de spam. Se pediu mais de uma vez, use só o e-mail mais recente. Se depois de alguns minutos o e-mail ainda não chegou, escreva informando o e-mail da sua conta. Seguido do link "Esqueci minha senha", para a tela de RF-29 / CA-1 |

- **CA-1:** dado o frontend construído com `CONTATO_EMAIL=equipe@tsugira.exemplo`, quando um visitante sem
  login escolhe o link "Ajuda" no rodapé, então a rota muda para `/ajuda` sem pedir login e a página
  mostra o título, a abertura e os três casos do PR 4 com os textos exatos da tabela (o quarto,
  "Não recebo o e-mail para criar uma nova senha", entra na fatia 6, junto com o RF-29, porque o
  recurso ainda não existe; decisão do usuário em 2026-12-02; o quarto caso tem o link "Esqueci
  minha senha", que abre a tela de RF-29 / CA-1 sem pedir login, acrescentado na 1ª rodada do portão de
  qualidade da fatia 6), e o link
  "equipe@tsugira.exemplo" com o destino `mailto:equipe@tsugira.exemplo`; a página não tem nenhum
  campo de formulário nem botão de envio, e abrir a página não faz nenhuma requisição própria à API.
  Desde a etapa acesso-e-ajuda, cada perfil, inclusive o visitante, vê os grupos e os casos de
  CA-4 (antes, o conteúdo era o mesmo para todos os perfis, com a abertura antes do contato e sem
  grupos). (Alterado na Fase 6, item 4 de [`cenarios/fase-6.md`](cenarios/fase-6.md): na etapa
  acesso-e-ajuda, o visitante via só o grupo "Escreva para a equipe", com os quatro casos de
  visitante, e "Cadastrei o e-mail errado" era um deles.)
- **CA-2:** dado o frontend construído sem `CONTATO_EMAIL` (ausente ou vazia), quando alguém abre
  `/ajuda`, então a página mostra o que CA-1 e CA-4 mostram para o perfil, e, no lugar do e-mail
  (também enquanto a sessão carrega, CA-6), "O
  e-mail da equipe ainda não está disponível. Enquanto isso, procure a organização ou o local onde
  você conheceu o Tsugira.", sem nenhum link `mailto:` e sem mensagem de erro.
- **CA-3:** dado o texto da página, quando é conferido, então não trata de saúde, esporte nem
  religião nem se dirige a menores de 18 anos (RF-10), e não pede senha nem documento; vale também
  para os casos de cada perfil (CA-4).

Os critérios CA-4 a CA-6 vêm do pedido 3 e dos itens 5 e 9 a 12 de
[`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decididos pelo usuário em 2026-12-06,
e são construídos na etapa acesso-e-ajuda.

- **CA-4 (Ajuda por perfil; pedido 3 e itens 9 a 12):** dado o frontend construído com
  `CONTATO_EMAIL=equipe@tsugira.exemplo`, quando a página é aberta por cada perfil, então mostra,
  nesta ordem, o grupo "Você resolve aqui" (só quando o perfil tem caso nele) e o grupo "Escreva
  para a equipe", com "E-mail da equipe: equipe@tsugira.exemplo" logo abaixo do título do grupo, e
  exatamente os casos da coluna "Quem vê", na ordem da tabela, com os textos e os links exatos dela:
  - **visitante:** "Você resolve aqui" só com "Cadastrei o e-mail ou a data de nascimento
    errados"; "Escreva para a equipe" com a abertura e "Minha conta foi desativada", "Minha
    organização foi rejeitada e eu discordo" e "Não recebo o e-mail para criar uma nova senha";
  - **`CIDADAO`:** "Você resolve aqui" com "Quero trocar minha senha", "Quero cancelar uma
    inscrição", "Quero excluir minha conta" e "Cadastrei o e-mail ou a data de nascimento
    errados"; "Escreva para a equipe" só com o contato, sem a abertura, que fala das "situações
    abaixo", e sem casos, como o `ADMIN` (Fase 6: o único caso de escrever do `CIDADAO` passou ao
    outro grupo);
  - **`ORGANIZACAO`:** "Você resolve aqui" com "Quero trocar minha senha", "Não consigo mudar o
    local ou a data de uma oportunidade", "Quero excluir a conta da organização" e "Cadastrei o
    e-mail ou a data de nascimento errados"; "Escreva para a equipe" com a abertura e "Minha
    organização foi rejeitada e eu discordo";
  - **`ADMIN`:** "Você resolve aqui" só com "Quero trocar minha senha"; "Escreva para a equipe" só
    com o contato, sem a abertura e sem casos (decisão do usuário, item 12; a Ajuda própria do
    `ADMIN` fica para depois da entrega).

  Nenhum perfil logado vê "Minha conta foi desativada", "Não recebo o e-mail para criar uma nova
  senha" nem o link "Esqueci minha senha" (com sessão, ele levaria à página inicial, RF-04 /
  CA-13); quem não lembra a senha atual tem o caminho na frase de "Quero trocar minha senha". Os
  textos dos casos não citam a recusa das inscrições aceitas como forma de destravar a oportunidade
  ([RS-48](03-seguranca.md#rs-48)). Conferido no navegador em 360 px: o e-mail da equipe quebra de
  linha, quando precisa, só depois de "@" ou de ".". (Fase 6, item 4 de
  [`cenarios/fase-6.md`](cenarios/fase-6.md):) o caso "Cadastrei o e-mail ou a data de nascimento
  errados" tem o identificador `email-ou-data-errados` no título, destino das dicas de RF-05 /
  CA-12, e o texto de cada perfil é o da sua linha na tabela; nenhum texto da Ajuda diz que a
  equipe troca o e-mail ou a data de nascimento. O `ADMIN` não vê esse caso. (Alterado na Fase 6;
  antes, visitante, `CIDADAO` e `ORGANIZACAO` viam "Cadastrei o e-mail errado" em "Escreva para a
  equipe", e o `CIDADAO` via a abertura.)
- **CA-5 (links dos casos; itens 9 e 10):** dada Maria, `CIDADAO`, na Ajuda, quando escolhe
  "Minhas inscrições", então abre a lista dela, com o foco no título (RNF-10 / CA-4); quando escolhe
  "Trocar senha" (ou "Excluir conta"), então abre "Meus dados" com a seção "Trocar senha" (ou
  "Excluir conta") à vista e o foco no título dessa seção, conferido também no navegador em 360 e
  1280 px. Dado o visitante, quando escolhe "Minha organização", então vai ao login com "Entre para
  ver esta página." (RF-06 / CA-9) e, ao entrar como `ORGANIZACAO`, volta a "Minha organização"
  (RF-04 / CA-8).
- **CA-6 (sessão ainda desconhecida; item 5):** dada a consulta da sessão ainda sem resposta (RNF-10
  / CA-2), quando a Ajuda abre, então mostra o título "Ajuda", o contato ("E-mail da equipe:
  equipe@tsugira.exemplo", ou o texto de CA-2) e, no lugar dos grupos e dos casos, "Carregando...",
  anunciado por leitor de tela; nenhum caso de visitante aparece antes de a sessão ser conhecida;
  quando a consulta responde, os grupos de CA-4 aparecem para o perfil, sem mover o foco, e o
  contato passa a ficar logo abaixo do título "Escreva para a equipe".

## Requisitos não funcionais

| ID | Requisito | Como se verifica |
|---|---|---|
| [RNF-01](#rnf-01) | Responsividade | Capturas de tela em 360, 768 e 1280 px (Fase 6) |
| [RNF-02](#rnf-02) | Acessibilidade básica | Testes de componente e conferência manual (Fase 6) |
| [RNF-03](#rnf-03) | Linguagem simples e mensagens de erro úteis | Testes de componente e de API (CA-1 e CA-2 desde a Fase 7) |
| [RNF-04](#rnf-04) | Privacidade e coleta mínima de dados | Testes de API; detalhamento na Fase 2 |
| [RNF-05](#rnf-05) | Segurança | `RS-xx` da Fase 2 |
| [RNF-06](#rnf-06) | Tecnologias exigidas pelo edital | Diagramas (Fase 3), arquitetura (Fase 4) e revisão de código |
| [RNF-07](#rnf-07) | Qualidade verificável | Integração contínua |
| [RNF-08](#rnf-08) | Dados de demonstração | Testes de inicialização (CA-1 a CA-3), de API e de componente (CA-4 e CA-5) e roteiro de demonstração (Fase 8) |
| [RNF-09](#rnf-09) | Regras de interface em todas as telas | Testes de componente (CA-1 a CA-3, CA-5 e, desde a Fase 7, CA-6) e conferência manual (CA-4, Fase 6) |
| [RNF-10](#rnf-10) | Base de usabilidade | Testes de componente (CA-1 a CA-23; CA-11 desde a fatia 4; CA-17 e CA-18 desde os ajustes de interface; CA-19 desde a publicação de teste; CA-20 desde a etapa acesso-e-ajuda; CA-21 desde a Fase 6; CA-22 e CA-23 desde a Fase 7) e conferência manual (as larguras de CA-1 e a posição do aviso de CA-15, Fase 6; a barra de CA-22 e os ícones de CA-23 no navegador, Fase 7) |

São 10 requisitos não funcionais. RNF-03 (2), RNF-08 (5), RNF-09 (6) e RNF-10 (24) têm critérios
de aceitação numerados, 37 ao todo; somados aos 393 dos requisitos funcionais (tabela de
[Prioridades](#prioridades)), o documento tem 430 critérios de aceitação. (A fatia da descrição no
cartão, em 2026-12-08, somou RF-12 / CA-8 e RF-15 / CA-22 e corrigiu a contagem, que não incluía
RNF-10 / CA-24, da Fase 8. O `/gate` da Fase 7,
em 2026-12-07, somou RNF-09 / CA-6. Na Fase 7, em
2026-12-06, os números foram conferidos contra o texto: antes dela, eram 385 funcionais, e não
383 nem 384, e 31 não funcionais, com RNF-10 / CA-21; a Fase 7 somou 6 funcionais, RNF-03 / CA-1
e CA-2 e RNF-10 / CA-22 e CA-23. A etapa da cidade pelo
IBGE somou 13 critérios funcionais, e a etapa acesso-e-ajuda, 12 funcionais e RNF-10 / CA-20, todos
em 2026-12-06. Contagem refeita na
publicação de teste, em 2026-12-05: a anterior, de 322, não incluía RNF-08 / CA-1, RNF-10 / CA-18
nem os critérios funcionais acrescentados desde a fatia 4. Depois dela, o pedido do usuário sobre
a busca, no mesmo dia, somou RF-15 / CA-14 e CA-15, e a busca ampliada somou RF-15 / CA-16 a
CA-18, RF-16 / CA-16 e RNF-08 / CA-5 e removeu RF-15 / CA-8.)

### RNF-01

**Responsividade.** O site é construído primeiro para celular e funciona em 360, 768 e 1280 px
de largura.

- Em cada uma das três larguras, nenhuma página tem rolagem horizontal.
- Em 360 px, todas as operações dos três CRUDs são possíveis: o menu vira um menu recolhível e
  as tabelas viram cartões ou rolam dentro do próprio contêiner.
- No celular (360 px), todo elemento clicável (botões, links, inclusive os do rodapé, e o botão
  de mostrar senha de RNF-09 / CA-1) tem área de toque de pelo menos 44 por 44 px.

### RNF-02

**Acessibilidade básica.**

- Todo campo de formulário tem rótulo associado; toda mensagem de erro aparece como texto ligado
  ao campo, nunca só por cor, e começa com o prefixo "Erro:", oculto na tela e lido pelo leitor
  de tela (no teste, o leitor de tela lê a mensagem de RNF-10 / CA-13 como "Erro: O nome deve
  ter de 2 a 120 caracteres.", e o texto visível não tem "Erro:"; decisão do usuário em 2026-12-02, no PR 4).
- Tudo é operável por teclado, com foco visível; as janelas de confirmação prendem o foco e
  fecham com `Esc`. Exceção (decisão do usuário em 2026-12-05): os títulos (`h1`/`h2` com
  `tabindex="-1"`, não interativos) recebem o foco movido por código só para o anúncio ao leitor
  de tela (RNF-10 / CA-4) e não mostram contorno, também para quem usa teclado; avisos (`Alert`),
  itens de lista, janelas (`Modal`) e controles mantêm o contorno de foco.
- Texto e fundo têm contraste mínimo de 4,5:1, inclusive nas cores da identidade visual (vinho,
  coral e dourado, RF-28): cor que não atinge 4,5:1 sobre o fundo em que aparece é usada só como
  detalhe decorativo, nunca em texto.
- **Movimento reduzido:** dado o sistema com a preferência `prefers-reduced-motion: reduce`
  (emulada nas ferramentas do navegador na conferência da Fase 6), quando qualquer página abre ou
  um elemento recebe hover, foco ou clique, então nenhuma animação nem transição roda e o
  conteúdo aparece direto no estado final.
- As páginas usam marcação semântica (cabeçalho, navegação, conteúdo principal, rodapé) e uma
  hierarquia de títulos coerente.

### RNF-03

**Linguagem simples e mensagens de erro úteis.** A interface é em português do Brasil, com frases
curtas e sem jargão técnico. Toda mensagem de erro diz o que aconteceu e o que a pessoa pode
fazer. A API devolve mensagens em português e nunca expõe detalhes internos (rastro de erro,
nomes de tabelas).

Os critérios CA-1 e CA-2 vêm dos itens F7-8 e F7-9 de [`cenarios/fase-7.md`](cenarios/fase-7.md),
decididos pelo usuário em 2026-12-06 (Fase 7), e valem para toda a API.

- **CA-1 (valor que não pode ser lido no tipo do campo; F7-8; [RS-23](03-seguranca.md#rs-23)):**
  dado um `POST` ou `PUT` cujo corpo traz, num campo, um valor que não pode ser lido no tipo dele
  (data fora do alcance, `+1000000000-01-01`; data que não existe, `2026-02-30`; data em outro
  formato, `31/12/2000`; ou tipo trocado, `"vagas": "trinta"`), quando é enviado, então a API
  responde 400 com o título "Dados inválidos", o detalhe "Um ou mais campos estão inválidos." e,
  em `campos`, o caminho do campo com o texto fixo "Valor inválido.", e nada é criado nem
  alterado. No teste: no cadastro de cidadão, `campos.dataNascimento`; no cadastro de organização,
  `campos` com a chave `responsavel.dataNascimento`; ao publicar oportunidade com o início
  `2026-02-30T10:00`, `campos.inicio`; com `"vagas": "trinta"`, `campos.vagas`. A resposta não traz
  o valor enviado, o nome do tipo (`LocalDate`, `Integer`) nem texto em inglês (`Bad Request`).
  Corpo que não é JSON válido, em que nenhum campo pode ser apontado, continua com o 400 "A
  requisição está inválida.", sem `campos`. (Antes, o valor ilegível também recebia esse 400
  genérico, com o título "Bad Request", e a tela não tinha campo onde mostrar o erro.)
- **CA-2 (página absurda nas listagens; F7-9; [RS-26](03-seguranca.md#rs-26)):** dada cada
  listagem paginada (a busca pública, "Minhas oportunidades", "Minhas inscrições", as inscrições de
  uma oportunidade e as listas de organizações e de usuários do `ADMIN`), quando é pedida com
  `page=2147483647` (a busca sem sessão; as outras com a sessão do perfil que tem acesso a ela),
  então a API responde 400 com `campos.page` igual a "Valor inválido.", nunca 500; com `page=1000`,
  responde 200 com a lista vazia, porque página além do fim não é erro. O limite exato entre os
  dois casos (a página cujo deslocamento não cabe na consulta) fica no diagrama de sequência
  transversal.

### RNF-04

**Privacidade e coleta mínima de dados.**

- Os únicos dados pessoais coletados são `nome`, `email`, `senha` e `dataNascimento`. A data de
  nascimento existe só para validar a idade mínima (RF-02).
- O sistema **não** coleta raça, gênero, deficiência, orientação sexual, renda, documentos,
  endereço nem telefone. Nenhum formulário tem campo para isso.
- A organização vê das pessoas inscritas apenas nome, e-mail, mensagem, data e status (RF-23). O
  `ADMIN` não vê a data de nascimento na lista de usuários (RF-25).
- Nenhuma página pública mostra dados de pessoas: os indicadores (RF-26) são contagens de
  oportunidades.
- O campo de mensagem da inscrição tem limite de 500 caracteres e aviso para não incluir dados
  sensíveis (RF-19 / CA-7).
- A pessoa pode excluir a própria conta e os dados pessoais a qualquer momento (RF-27), como
  prevê a LGPD.

O tratamento desses dados (armazenamento, registros de log, retenção) é detalhado na Fase 2.

### RNF-05

**Segurança.** Em nível de produto: toda operação que não é pública exige login; cada perfil faz
apenas o que a tabela de RF-06 permite; a senha nunca é guardada nem devolvida em texto legível.
O modelo de ameaças e os requisitos numerados `RS-xx`, com a forma de verificação de cada um,
são escritos na Fase 2 em `03-seguranca.md` e passam a valer como critérios de aceitação.

### RNF-06

**Tecnologias exigidas pelo edital.**

- **Banco:** MySQL, com as cinco entidades do [vocabulário](#vocabulário-do-domínio) em tabelas
  relacionadas por chave estrangeira.
- **Backend:** API em Java, que atende a todos os requisitos funcionais deste documento.
- **Frontend:** ReactJS componentizado. Barra de navegação, rodapé, cartão, campos de formulário,
  botão, tabela e janela de confirmação são componentes reutilizados em mais de uma página;
  nenhuma página concentra tudo em um único componente.

As escolhas e versões estão na seção de versões fixadas de [`05-arquitetura.md`](05-arquitetura.md#versões-fixadas) (Fase 4).

### RNF-07

**Qualidade verificável.** Todo critério de aceitação deste documento tem ao menos um teste
automatizado, com exceção de RF-10 / CA-5, que é uma conferência manual dos dados de demonstração
na Fase 7, e de RNF-09 / CA-4, RF-28 / CA-6 e as partes de larguras de RNF-10 /
CA-1 e de RF-08 / CA-12 (com o corte da descrição em 3 linhas), a posição do aviso passageiro de RNF-10 / CA-15 (onde aparece e o que não pode cobrir) e a linha do resultado ou o aviso de falha da busca dentro da área visível a 360 px depois de aplicar (RF-15 / CA-12; antes da busca ampliada, a altura da lista de sugestões de cidade de RF-15 / CA-8, removido), que são aparência e são conferidos manualmente nas três larguras na Fase 6. A integração contínua roda os testes a cada pull request e falha abaixo dos limites
de cobertura definidos em [`07-testes.md`](07-testes.md).

### RNF-08

**Dados de demonstração.** O avaliador consegue percorrer os três CRUDs sem cadastrar nada: o
sistema acompanha dados fictícios com ao menos um usuário de cada perfil (`CIDADAO`,
`ORGANIZACAO` aprovada e `ADMIN`), as seis categorias iniciais, organizações nos três status e
oportunidades em mais de uma cidade, incluindo voltadas a mulheres. Nenhum dado é de pessoa real
e todos respeitam RF-10. A forma segura de criar a conta `ADMIN` é definida na Fase 2. Na
publicação (Fase 8), as senhas das contas de demonstração ficam fora do README (item 10 de
[`cenarios/fatia-6.md`](cenarios/fatia-6.md)).

- **CA-1 (fatia 6; item 8 de [`cenarios/fatia-6.md`](cenarios/fatia-6.md), decisão do usuário em
  2026-12-04):** dado um banco vazio, quando o backend inicia, então os dados de demonstração são
  carregados; dado um banco em que existe pelo menos um dos e-mails das contas de demonstração,
  qualquer um deles, quando o backend inicia, então considera os dados já carregados, não grava nem
  duplica nada e inicia normalmente. No teste de inicialização: com os dados carregados e a conta
  de demonstração do cidadão excluída (RF-27), o backend inicia de novo sem erro e os demais dados
  de demonstração continuam como estavam; com só a conta de demonstração da organização no banco,
  também. Dado já existente nunca impede o backend de iniciar.

Os critérios CA-2 a CA-4 vêm das decisões do usuário de 2026-12-05 sobre a publicação de teste
([`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md): o pedido do RS-55 e a
decisão 6) e são construídos nela; CA-4 foi reescrito e CA-5 acrescentado pela busca ampliada, no
mesmo dia (o aviso de CA-4 virou a linha de CA-5). Contrato: [UC-33](04-uml/sequencia/UC-33-criar-admin-na-inicializacao.md)
(diagrama 2) para CA-2 e CA-3, e [UC-12](04-uml/sequencia/UC-12-ver-indicadores.md) (diagrama 2)
para CA-5; para CA-4, os diagramas da busca e do detalhe. Em CA-2 e CA-3, o `ADMIN_EMAIL` é `admin@exemplo.org` e o relógio está fixo em
2026-12-01 às 10:30.

- **CA-2 (uma só conta `ADMIN` ativa; [RS-55](03-seguranca.md#rs-55),
  [ADR-042](decisoes/ADR-042-admin-unico-ativo.md)):** dadas as contas `ADMIN` ativas
  `admin@exemplo.org` e `gate.admin@exemplo.com`, esta com um pedido de redefinição de senha
  pendente, quando o backend inicia, então só `admin@exemplo.org` continua `ADMIN` ativa;
  `gate.admin@exemplo.com` fica desativada, com exatamente um registro no histórico de usuários
  (ação de desativar, autor nulo, que quer dizer "sistema", 2026-12-01 10:30 e o motivo "ADMIN_EMAIL
  alterado"), e o pedido de redefinição dela é apagado; o login de `gate.admin@exemplo.com` com a
  senha correta responde 401, e um token dela emitido antes da inicialização recebe 401 na
  requisição seguinte. Iniciar de novo com o mesmo `ADMIN_EMAIL` não grava registro nenhum. Os
  demais casos, cada um com a conta `gate.admin@exemplo.com` ativa, que é desativada como acima:
  sem conta com `admin@exemplo.org` e com `ADMIN_SENHA` dentro da política, a conta é criada como
  `ADMIN` ativa, sem data de nascimento e com a senha em BCrypt; com a conta `admin@exemplo.org`
  `ADMIN` desativada, ela é reativada, com um registro de reativar, autor nulo e o motivo
  "ADMIN_EMAIL atual", e a senha não muda; com ela `ADMIN` ativa, nada muda nela, nem a senha,
  mesmo com `ADMIN_SENHA` preenchida. `ADMIN_EMAIL` igual a ` Admin@Exemplo.org ` vale como
  `admin@exemplo.org`. Com `ADMIN_EMAIL` ausente, vazio ou só de espaços, com `ADMIN_SENHA`
  preenchida ou não, nenhuma conta é criada, desativada nem reativada, e o backend inicia. Contas
  `ADMIN` que já estavam desativadas não mudam, nenhum e-mail de aviso é enviado e o log não contém
  e-mail nem senha.
- **CA-3 (o que impede o início, sem gravar nada; [RS-55](03-seguranca.md#rs-55)):** dadas as
  contas `ADMIN` ativas `carla@exemplo.com` e `gate.admin@exemplo.com`, quando o backend inicia
  com o `ADMIN_EMAIL` igual a `maria@exemplo.com`, que é de uma conta `CIDADAO`, então o backend
  não inicia, com "ADMIN_EMAIL é o e-mail de uma conta que não é ADMIN. Troque ADMIN_EMAIL.", sem
  mostrar o e-mail; Maria continua `CIDADAO` (nenhuma conta é promovida) e as duas contas `ADMIN`
  continuam ativas. Com `ADMIN_EMAIL` igual a `admin@exemplo.org`, sem conta com esse e-mail:
  com `ADMIN_SENHA` ausente ou vazia, o backend não inicia, com "ADMIN_EMAIL não tem conta. Defina
  ADMIN_SENHA para criar a conta.", e as duas contas continuam ativas; com `ADMIN_SENHA` fora da
  política, também não inicia, sem mostrar a senha, e nada é gravado. Se a gravação de um registro
  do histórico falha (no teste, simulada), nada muda: nem a conta nova, nem as desativações, e o
  backend não inicia.
- **CA-4 (marca de demonstração nas oportunidades; decisão 6, PT-12 de
  [`03-seguranca.md`](03-seguranca.md), revista pelo usuário em 2026-12-05, itens 1 a 3 e 23 de
  [`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md); [RS-56](03-seguranca.md#rs-56)):**
  dada uma oportunidade de organização cujo responsável tem um dos e-mails da carga de
  demonstração (a lista fixa `DemoInicializador.EMAILS_DA_DEMONSTRACAO`), quando a busca (RF-15) ou o detalhe
  (RF-16) são pedidos, então a oportunidade vem com `demonstracao` igual a `true`, com
  `DEMO_ATIVA` ligada, desligada ou ausente, inclusive a que essa organização publicar depois da
  carga; a oportunidade de qualquer outra organização (como O2, do "Coletivo Travessia") vem com
  `false`. O valor é calculado pelo servidor a cada leitura, pela organização dona: enviar
  `demonstracao=true` na consulta ou no corpo de qualquer requisição não muda nada. Na tela, com
  `true`: o cartão da busca mostra o selo "Exemplo fictício" logo depois do título, fora do link
  dele (o nome do link continua só o título), em texto comum, sem `role="status"` nem
  `aria-live`, e com estilo próprio (contorno neutro), diferente da pílula "Para mulheres" de
  RF-17; o detalhe mostra "Oportunidade fictícia, criada para demonstração." duas vezes, junto do
  local e junto da área de inscrição (o botão "Inscrever-se", o texto de inscrição feita de RF-16 /
  CA-3 ou "Inscrições encerradas"; para quem não vê o botão, RF-16 / CA-9, no mesmo lugar). Com
  `false`, nem o selo nem a frase aparecem. A inscrição não é bloqueada (pergunta A). A faixa fixa
  do topo ("Site de demonstração: as oportunidades são fictícias.") sai: nenhuma página a mostra.
- **CA-5 (linha de site de teste; item 4 de
  [`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md), decisão do usuário em 2026-12-05):**
  dado o backend com `DEMO_ATIVA=true`, quando `GET /api/indicadores` é pedido, então a resposta
  traz `demonstracao` igual a `true`; com `DEMO_ATIVA` falsa ou ausente, `false`. Dada essa resposta
  com `true`, quando qualquer página abre (no teste, `/`, `/oportunidades` e `/entrar`), então o
  rodapé mostra a linha "Site de teste: as oportunidades são exemplos e as contas podem ser
  apagadas. Não use seus dados verdadeiros.", e o aviso de privacidade do cadastro de cidadão
  (RF-01) e do cadastro de organização (RF-03) mostra a mesma frase logo depois dele, fora do texto do aviso (RS-56, BA-2); a linha não tem botão
  de fechar, não recebe o foco, não é região viva e não empurra o conteúdo do topo. Com `false`,
  a linha não aparece em lugar nenhum. Quando essa chamada falha (rede, 5xx ou 20 s sem resposta),
  nenhuma linha e nenhuma mensagem de erro aparecem por causa dela, e a chamada é feita de novo na
  mudança de rota seguinte; depois da primeira resposta, não é feita mais (no teste: a 1ª chamada
  falha, ao navegar a 2ª responde com `true` e a linha aparece, e navegar mais uma vez não faz uma
  3ª chamada).

### RNF-09

**Regras de interface em todas as telas.** Sete regras valem para toda tela, as que já existem
(login, cadastro, página inicial, "Sobre o nome", cabeçalho e rodapé) e as que vierem. Onde a
regra já tinha critério em outro requisito, a tabela aponta para ele; os critérios novos estão
abaixo dela.

| # | Regra | Onde está o critério |
|---|---|---|
| 1 | Campo de senha com botão de mostrar e ocultar | CA-1 |
| 2 | Todo clicável com cursor de ponteiro e retorno visual em hover, foco e clique; foco pelo teclado bem visível | CA-4; foco visível também em [RNF-02](#rnf-02) |
| 3 | Botão de envio com estado de carregando, bloqueado contra clique duplo e focável durante o envio | CA-2 e CA-6 |
| 4 | Mensagem de erro ao lado do campo, em linguagem simples; campos obrigatórios indicados | Erro ligado ao campo: [RNF-02](#rnf-02), RF-01 / CA-3 e RF-02 / CA-6; linguagem: [RNF-03](#rnf-03); obrigatórios: CA-3 |
| 5 | Área de toque de pelo menos 44 por 44 px no celular | [RNF-01](#rnf-01) |
| 6 | Confirmação antes de ação destrutiva | RF-22 / CA-1 e CA-6 (cancelar inscrição); RF-27 / CA-1 e CA-5 (excluir conta); também RF-09 / CA-6 e CA-8, RF-14 / CA-1 e CA-4, RF-18 / CA-1 e CA-6, RF-08 / CA-9 (rejeitar organização aprovada, fatia 2), RF-25 / CA-7 (desativar usuário, fatia 6) e RF-31 / CA-10 (retirar do ar a oportunidade denunciada). "Sair" (RF-04 / CA-5) não é destrutivo e não pede confirmação; sair de um formulário com alterações segue RNF-10 / CA-7 |
| 7 | Campo de senha sem copiar nem recortar; colar bloqueado só na confirmação da senha (PR de senhas, revisto após o teste do usuário em 2026-12-02) | CA-5 |

- **CA-1:** dado qualquer campo de senha do site (login, cadastros e o campo "Confirmar senha"
  deles, troca de senha de RF-05, nova senha de RF-29 e exclusão de conta de RF-27) com `Tsugira#2026a` digitada, quando a tela é exibida, então os
  caracteres ficam ocultos e ao lado do campo há um botão com ícone de olho e rótulo acessível
  "Mostrar senha"; quando a pessoa aciona o botão, a senha fica legível, o rótulo passa a "Ocultar
  senha", o valor digitado não muda e o formulário não é enviado; acionando de novo, os caracteres
  voltam a ficar ocultos e o rótulo volta a "Mostrar senha".
- **CA-2:** dado o formulário de login com e-mail e senha válidos e a API ainda sem responder,
  quando a pessoa aciona "Entrar" duas vezes seguidas, então a API recebe uma única requisição e o
  botão fica desabilitado e indica carregamento (`aria-busy="true"`) até a resposta chegar; quando
  a resposta chega, de sucesso ou de erro (por exemplo, o 401 de RF-04 / CA-2), o botão volta a
  ficar disponível. O mesmo vale para todo botão que envia dados à API. Numa lista com ações por
  item, o bloqueio é por item e nenhuma ação em outro item o desfaz: dada a lista de organizações
  do `ADMIN` com a API ainda sem responder à rejeição de "Coletivo Travessia" (`PENDENTE`, sem
  janela, RF-08 / CA-9), quando o `ADMIN` rejeita "Associação Nova Aurora", também `PENDENTE`, e
  essa resposta chega primeiro, então os botões de
  "Coletivo Travessia" continuam desabilitados, com `aria-busy="true"`, até a resposta dela
  chegar, e o histórico dela ganha um registro só. (Fatia 2; decisão do usuário em 2026-12-03,
  item 9 de [`cenarios/fatia-2.md`](cenarios/fatia-2.md).)
- **CA-3:** dado o formulário de login, quando é exibido, então os campos "E-mail" e "Senha" têm
  uma indicação visível de obrigatório no rótulo e são anunciados como obrigatórios a leitores de
  tela (`aria-required="true"`); quando é enviado com o e-mail vazio, então "Informe o e-mail."
  aparece ao lado do campo, ligada a ele como descrição acessível, e a API não é chamada. Campo
  opcional, como o `link` da organização (RF-03), não leva a indicação.
- **CA-4:** dado cada botão, link e controle clicável do cabeçalho, do rodapé, do login, do
  cadastro, da página inicial e da página "Sobre o nome", em 360, 768 e 1280 px, quando o ponteiro
  passa por cima, então o cursor é de ponteiro e a aparência muda; quando recebe foco pelo
  teclado (`Tab`), mostra um contorno de pelo menos 3 px com contraste de pelo menos 3:1 sobre o
  fundo; quando é pressionado, a aparência muda de novo; e, desabilitado, não mostra cursor de
  ponteiro. Conferência manual na Fase 6 (RNF-07).
- **CA-5 (PR de senhas; cada fatia nas telas que cria):** dado qualquer campo de senha do site (os
  mesmos de CA-1) com `Tsugira#2026a` digitada, com os caracteres ocultos ou legíveis pelo botão
  de CA-1, quando a pessoa tenta copiar ou recortar (pelo teclado ou pelo menu do navegador),
  então nada vai para a área de transferência (o evento é cancelado) e o valor do campo não muda.
  Quando a pessoa cola `Tsugira#2026a` em um campo de senha vazio que não é de confirmação (o
  login, "Senha" dos cadastros, "Senha atual" e "Nova senha" da troca, "Nova senha" de "Criar
  nova senha" e a senha da exclusão de conta), então o campo passa a ter `Tsugira#2026a`. Quando
  a pessoa tenta colar em um campo de confirmação ("Confirmar senha" dos cadastros e "Confirmar
  nova senha" da troca e de "Criar nova senha"), pelo teclado ou pelo menu do navegador, então o
  evento é cancelado, o valor do campo continua o que era antes (vazio, no teste) e a tela mostra
  junto ao campo o aviso "Digite a senha de novo para confirmar.", com ícone e cor de alerta, como
  os de RF-01 / CA-16, e anunciado sem interromper (`aria-live="polite"`); quando a pessoa digita
  no campo, o aviso dá lugar à conferência de RF-01 / CA-12. (PR de senhas, revisto após o teste
  do usuário em 2026-12-02: antes, colar era permitido em todos os campos.)
- **CA-6 (botão focável durante o envio; F7-17 de [`cenarios/fase-7.md`](cenarios/fase-7.md),
  decisão do usuário "como recomendado"; Fase 7, `/gate`, 2026-12-07):** dado o formulário de login
  com e-mail e senha válidos e a API ainda sem responder, quando a pessoa aciona "Entrar" pelo
  teclado (`Enter` com o foco no botão), então, enquanto o envio dura, o botão tem
  `aria-disabled="true"` e `aria-busy="true"`, não tem o atributo `disabled`, continua com o foco
  (`document.activeElement` é o botão, e não o `body`) e um novo clique ou `Enter` nele é ignorado
  (a API recebe uma única requisição, como em CA-2); quando a resposta chega, o `aria-disabled` e o
  `aria-busy` saem. Onde um critério deste documento diz que o botão de envio "fica desabilitado"
  enquanto envia (CA-2, RF-04 / CA-5 e os demais), vale esta forma. (Antes, o botão recebia
  `disabled`, e o foco caía no `body` durante o envio.)

### RNF-10

**Base de usabilidade.** Regras que valem para toda tela, construídas no PR 4 (depois do PR de
senhas e antes da fatia 2) e seguidas por cada fatia nas telas que ela cria. Os critérios que
pertencem a um requisito estão nele: links entre entrar e criar conta (RF-01 / CA-10, RF-04 /
CA-7), login com o e-mail preenchido após o cadastro (RF-01 / CA-11), data de nascimento em dia,
mês e ano (RF-01 / CA-13), erro de login que diz o que fazer (RF-04 / CA-2), "Você saiu da sua
conta." (RF-04 / CA-5), aviso fixo quando a saída falha (RF-04 / CA-12), volta à tela de origem
depois de entrar (RF-04 / CA-8), sessão expirada (RF-06 / CA-7), o que foi preenchido mantido depois da sessão expirada (RF-06 / CA-8), aviso no
login de quem veio de uma tela protegida (RF-06 / CA-9, fatia 2), respiro da
marca no cabeçalho (RF-28 / CA-6) e a página "Ajuda" (RF-32).

- **CA-1 (PR 4; cada fatia acrescenta seus itens):** dado cada perfil, quando o cabeçalho é
  exibido, então o menu tem exatamente os itens da tabela abaixo que já existem (a marca leva à
  página inicial; "Sobre o nome", "Como funciona", "Indicadores" e "Ajuda" (PR 4, RF-32) ficam
  no rodapé); em largura
  menor que 768 px, os itens ficam recolhidos atrás do botão "Menu" (`aria-expanded="false"`), que
  os mostra ao ser acionado (`aria-expanded="true"`) e os recolhe de novo com `Esc` ou ao escolher
  um item; a partir de 768 px, aparecem direto. A largura é conferida manualmente na Fase 6.
  (Desde 2026-12-05, a organização dos itens no cabeçalho, "Administração" como botão de menu
  suspenso no lugar de link, e o comportamento do botão "Menu" estão em CA-17, que substitui esta
  parte; a tabela abaixo continua dizendo quais itens cada perfil tem. Exceção decidida pelo
  usuário em 2026-12-05, antes do merge do PR #28: "Buscar oportunidades" fica só para visitante e
  `CIDADAO` e sai do menu de `ORGANIZACAO` e `ADMIN`, como diz CA-17.)

  | Perfil | Itens do menu (fatia em que entram) |
  |---|---|
  | Visitante | "Buscar oportunidades" (4), "Entrar" (PR 4), "Criar conta" (PR 4) |
  | `CIDADAO` | "Buscar oportunidades" (4), "Minhas inscrições" (5), "Meus dados" (6), "Sair" (PR 4) |
  | `ORGANIZACAO` | "Buscar oportunidades" (4), "Minha organização" (2), "Minhas oportunidades" (4), "Meus dados" (6), "Sair" (PR 4) |
  | `ADMIN` | "Buscar oportunidades" (4), "Administração" com "Organizações" (2), "Categorias" (3), "Usuários" (6) e "Denúncias" (desejável, depois da 6; RF-31), "Meus dados" (6), "Sair" (PR 4) |

- **CA-2 (PR 4):** dada a consulta da sessão ainda sem resposta, quando qualquer página abre,
  então o cabeçalho já mostra a marca e o slogan (RF-28 / CA-1) com a altura final; os itens que
  dependem do perfil, inclusive "Entrar", só aparecem quando a consulta responde, e o cabeçalho
  não some nem muda de altura nesse meio-tempo.
- **CA-3 (PR 4):** dado o endereço `/pagina-que-nao-existe`, quando é aberto, então a tela mostra o
  cabeçalho, o rodapé, o título "Página não encontrada." e o link "Voltar para a página inicial",
  que leva a `/`.
- **CA-4 (PR 4):** dado o cadastro de cidadão enviado com nome vazio e e-mail `maria@` (RF-01 /
  CA-3), quando a validação falha, na tela ou na API, então o foco vai para o primeiro campo com
  erro ("Nome"), quando há um só campo com erro; com dois ou mais, nos formulários de CA-21, o foco
  vai para o resumo de erros de CA-21 (alterado na Fase 6, item 5 de
  [`cenarios/fase-6.md`](cenarios/fase-6.md); antes, sempre para o primeiro campo); quando o erro não é de um campo (por exemplo, o 401 de RF-04 / CA-2), o foco vai
  para a mensagem de erro. Dado um envio com sucesso, quando a tela muda, então o foco vai para o
  título principal da nova tela (exceção: o campo "Senha" de RF-01 / CA-11); quando a tela não
  muda (por exemplo, "Dados atualizados.", RF-05 / CA-2), o foco vai para a mensagem de sucesso,
  exceto quando ela é um aviso passageiro (CA-15): aí o foco fica onde estava.
  Mensagens de erro e de sucesso são anunciadas por leitor de tela. O título que recebe o foco
  (`tabindex="-1"`) não mostra contorno de foco, também para quem usa teclado (exceção de
  [RNF-02](#rnf-02), decisão do usuário em 2026-12-05).
- **CA-5 (PR 4; início na fatia 4):** dada a data 2026-12-31, quando aparece em qualquer tela
  (prazo, data da inscrição, data de cadastro da organização, denúncia), então é mostrada como
  "31/12/2026"; data e horário, como o início 2027-01-05 às 14:00, aparecem como "05/01/2027 às
  14:00"; nenhuma tela mostra data no formato aaaa-mm-dd.
- **CA-6 (PR 4):** dado qualquer valor de lista fixa, quando aparece na tela (cartão, detalhe,
  filtro, formulário, tabela), então é mostrado com o texto da tabela abaixo, nunca com o código
  (por exemplo, `PESSOAS_50_MAIS`); a API continua recebendo e devolvendo os códigos.

  | Lista | Código → texto de tela |
  |---|---|
  | Público prioritário | `GERAL` → "Público geral"; `MULHERES` → "Mulheres"; `PESSOAS_50_MAIS` → "Pessoas com 50 anos ou mais"; `MIGRANTES` → "Pessoas migrantes"; `DESEMPREGADOS` → "Pessoas desempregadas"; `BAIXA_RENDA` → "Pessoas de baixa renda"; `MORADORES_DE_PERIFERIA` → "Pessoas moradoras de periferia" |
  | Modalidade | `PRESENCIAL` → "Presencial"; `ONLINE` → "Online"; `HIBRIDA` → "Híbrida" |
  | Status da `Organizacao` | `PENDENTE` → "Pendente"; `APROVADA` → "Aprovada"; `REJEITADA` → "Rejeitada" |
  | Status da `Inscricao` | `PENDENTE` → "Pendente"; `ACEITA` → "Aceita"; `RECUSADA` → "Recusada" |
  | Perfil | `CIDADAO` → "Cidadão"; `ORGANIZACAO` → "Organização"; `ADMIN` → "Administrador" |
  | Situação do `Usuario` | ativo → "Ativo"; inativo → "Inativo" |
  | Motivo da `Denuncia` | `PEDE_PAGAMENTO` → "Pede pagamento"; `PARECE_GOLPE` → "Parece golpe"; `INFORMACAO_FALSA` → "Informação falsa"; `OUTRO` → "Outro" |
  | Situação da `Denuncia` | `PENDENTE` → "Pendente"; `ARQUIVADA` → "Arquivada"; `RETIRADA` → "Oportunidade retirada do ar" |
  | Conferência da aprovação (fatia 2) | `SITE_OU_REDE_SOCIAL` → "Site ou rede social conferido"; `CONTATO` → "Contato confirmado"; `DESCRICAO_COMPATIVEL` → "Descrição compatível com as categorias do Tsugira"; `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO` → "Não se apresenta como órgão público"; `CNPJ_CONFERIDO` → "CNPJ conferido na Receita: ativo e com nome compatível" (fatia 6, RF-08 / CA-37) |

- **CA-7 (PR 4):** dado um formulário de cadastro ou de edição (cadastros, categoria, oportunidade,
  perfil da organização, "Meus dados", inscrição, denúncia) com um campo alterado, quando a pessoa
  escolhe "Cancelar" ou um link do menu, então abre a janela "Sair sem salvar? O que você
  preencheu será perdido.", com "Sair sem salvar" e "Continuar preenchendo"; "Continuar
  preenchendo" fecha a janela e mantém os valores; "Sair sem salvar" sai sem chamar a API de
  dados (quando a janela veio do "Sair" do menu, a saída da conta segue, como no RF-04 / CA-5); sem
  alteração, "Cancelar" volta à tela anterior direto; com alteração, fechar ou recarregar a aba
  dispara o aviso do próprio navegador; depois de salvar com sucesso, não há aviso. A ida para o
  login forçada por sessão expirada não abre essa janela: o que foi preenchido é mantido e volta
  depois de entrar de novo (RF-06 / CA-8). O login, a busca, "Esqueci minha senha" e "Criar nova
  senha" (RF-29 / CA-10) não têm "Cancelar" nem esse aviso.
- **CA-8 (PR 4; cada lista na sua fatia):** dada uma tela de lista, quando a API ainda não
  respondeu, então a tela mostra "Carregando...", anunciado por leitor de tela; com a lista vazia,
  mostra a mensagem do requisito (por exemplo, RF-12 / CA-2 e RF-08 / CA-10 e CA-11); com erro de rede ou resposta 5xx,
  mostra "Não foi possível carregar. Verifique sua conexão e tente de novo." e o botão "Tentar de
  novo", que refaz a requisição e, com sucesso, mostra a lista.
- **CA-9 (PR 4):** dado cada campo de formulário, quando é exibido, então tem os atributos da
  tabela abaixo; campo de texto livre (título, descrição, mensagem, comentário da denúncia, local) tem
  `autocomplete="off"`.

  | Campo | Atributos |
  |---|---|
  | Nome da pessoa | `autocomplete="name"` |
  | E-mail (cadastro, login, "Esqueci minha senha") | `type="email"`, `autocomplete="email"`, `inputmode="email"` |
  | Senha do login, senha atual (RF-05, RF-27) | `autocomplete="current-password"` |
  | Senha do cadastro, nova senha e confirmações (RF-01, RF-03, RF-05, RF-29) | `autocomplete="new-password"` |
  | Dia, Mês e Ano de nascimento | `autocomplete="bday-day"`, `"bday-month"` e `"bday-year"`; `inputmode="numeric"` |
  | Dia, Mês, Ano, Hora e Minuto do prazo e do início da oportunidade (CA-11; fatia 4) | `autocomplete="off"`, `inputmode="numeric"` |
  | Nome da organização | `autocomplete="organization"` |
  | Cidade (cadastro da organização) e UF | `autocomplete="address-level2"` e `"address-level1"` |
  | (Removido na busca ampliada, 2026-12-05: a cidade da busca, que saiu com as sugestões de RF-15 / CA-8) | — |
  | Link | `type="url"`, `inputmode="url"`, `autocomplete="url"` |
  | Vagas | `inputmode="numeric"` |

- **CA-10 (PR 4):** dado cada campo com dica (texto de ajuda junto ao campo), quando é exibido,
  então a dica termina com ponto final, como "Só para confirmar que você tem 18 anos ou mais.",
  junto à data de nascimento do cadastro (RF-01 / CA-13). Os itens da lista de regras da senha
  (RF-01 / CA-15) não são dica: são uma lista de conferência e não levam ponto final; o campo
  "Senha" não tem dica em texto (RF-01 / CA-9). (Exemplo trocado no PR de senhas, revisto após o
  teste do usuário em 2026-12-02, porque a dica da senha saiu.)
- **CA-11 (fatia 4; reescrito pelo item 4 de [`cenarios/fatia-4.md`](cenarios/fatia-4.md),
  decisão do usuário em 2026-12-03):** dado o formulário de publicar ou de editar oportunidade,
  quando é exibido, então o prazo é pedido em três campos, "Dia", "Mês" e "Ano", e o início em
  cinco, "Dia", "Mês", "Ano", "Hora" e "Minuto", todos com teclado numérico (`inputmode="numeric"`)
  e sem o seletor nativo do navegador, com o comportamento da data de nascimento (RF-01 / CA-13):
  avanço automático ao completar 2 algarismos em "Dia" e em "Mês" (no início, também ao completar
  4 em "Ano" e 2 em "Hora"), conteúdo selecionado no campo que recebe o foco, `Backspace` em campo
  vazio volta ao anterior, colagem da data inteira nos formatos de RF-01 / CA-13 (os do PR 4 e
  `aaaa-mm-dd`; no início, o foco vai então para "Hora"), colagem do horário em "Hora" ("14:30" ou
  "14h30" preenche hora e minuto) e validação do grupo ao sair dele, só se algo foi digitado
  (RNF-10 / CA-13). No início, colar em qualquer um dos cinco campos ("Dia", "Mês", "Ano", "Hora"
  ou "Minuto") também aceita a data e o horário juntos, `dd/mm/aaaa hh:mm` (dia e mês com 1 ou 2
  algarismos, como na data; hora com 1 ou 2; minuto sempre com 2): `05/01/2027 14:30` e
  `5/1/2027 14:30` preenchem os cinco campos com 05, 01, 2027, 14 e 30, `5/1/2027 9:30` colado em
  "Minuto" preenche 05, 01, 2027, 09 e 30, e o foco fica no campo em que se colou; no prazo, que
  não tem horário, esse formato não é aceito. As faixas de RF-01 / CA-13 (dia de 1 a 31, mês de 1
  a 12, ano de 1900 a 2100) valem para toda colagem de data, no prazo e no início. (Alterado na
  Fase 6, `/gate`: antes, a data com horário só era aceita em "Dia", "Mês" ou "Ano" e com hora de
  2 algarismos.)
  Texto colado com outros caracteres que não forma uma data em nenhum desses formatos (no teste,
  `05/01/27`, `2027-1-5` e `05/01/2027 às 14:30` no "Dia" do início) não preenche nada e mostra
  junto ao grupo a mensagem de RF-01 / CA-13, "Não entendemos a data colada. Digite o dia, o mês e
  o ano.", que sai na próxima mudança em qualquer campo do grupo. (Alterado na Fase 6, item 2 de
  [`cenarios/fase-6.md`](cenarios/fase-6.md), decisão do usuário em 2026-12-06: acrescentados
  `aaaa-mm-dd`, a data com horário no início e a mensagem; antes, nenhum formato com data e
  horário juntos, e o texto que não fechava data seguia a regra do campo.) Com dia 31, mês 12 e ano 2026 no
  prazo, a API recebe 2026-12-31; com dia 5, mês 1, ano 2027, hora 14 e minuto 0 no início, a API
  recebe 2027-01-05 14:00. As mensagens de parte da data vazia, de ano com 2 números (no exemplo,
  "Informe o ano com 4 números, como 2027.") e de data que não existe são as de RF-01 / CA-13; com
  o grupo todo vazio, no envio, "Informe o prazo de inscrição." ou a mensagem de RF-11 / CA-8; no
  início, com a hora ou o minuto vazios, "Informe a hora e o minuto."; com a hora acima de 23 ou o
  minuto acima de 59, "Informe um horário válido, como 14:30." Data passada e teto de um ano são
  conferidos na tela, antes do envio, e de novo pela API (RF-11 / CA-3, CA-8 e CA-12; UC-15). (Antes: seletor nativo do navegador, com
  cursor de ponteiro sobre o ícone do calendário, conferido manualmente na Fase 6.)
- **CA-12 (fatia 4):** dadas 22 oportunidades disponíveis e abertas, quando a busca abre, então
  mostra as 20 primeiras, o texto "Página 1 de 2" e o botão "Próxima", com "Anterior" desabilitado;
  "Próxima" mostra as 2 restantes e "Página 2 de 2", com "Próxima" desabilitado; depois de
  "Próxima" ou "Anterior", o foco do teclado vai para o título da lista de resultados, no topo
  dela, cujo texto anunciado inclui "Página N de M", e a tela rola até o início da lista (revisto
  pelo usuário em 2026-12-04, 1º item da fatia 5; antes: foco no texto "Página N de M", junto dos
  botões); dado o endereço com `pagina=9`, quando a busca abre com essas 2 páginas, então a
  tela mostra a última página ("Página 2 de 2"); trocar de página mantém os filtros; mudar um filtro volta à página 1; os filtros e a página ficam no endereço da
  tela, de modo que voltar de um item aberto pelo botão voltar do navegador, recarregar ou abrir o
  endereço em outra aba traz os mesmos filtros e a mesma página (RF-15 / CA-10; na lista de
  organizações do `ADMIN`, o filtro de status e a página já ficam no endereço na fatia 2, RF-08 /
  CA-31 e CA-32; antes, a página ia para o endereço na fatia 4); com 20 ou menos itens (o tamanho padrão de página da API, RS-26), a paginação não aparece. Vale para toda tela de lista:
  na fatia 4, a busca, "Minhas oportunidades" e a lista de organizações do `ADMIN` (fatia 2); as
  listas das fatias seguintes já nascem com ela. O foco no título com "Página N de M" e a rolagem
  ao início da lista valem para todas as listas paginadas, inclusive "Minhas oportunidades"
  (decisão do usuário em 2026-12-04, por consistência), "Minhas inscrições" (RF-20) e a lista de
  inscritos da organização (RF-23), com a correção feita uma vez na paginação compartilhada (item
  17 de [`cenarios/fatia-5.md`](cenarios/fatia-5.md)).
- **CA-13 (PR 4; cada formulário na sua fatia):** dado um formulário de cadastro ou de edição (o
  mesmo escopo de CA-7), quando o foco sai de um campo em que algo foi digitado, então a tela
  valida esse campo e mostra junto a ele a primeira mensagem que se aplicar, no estilo de aviso dos
  outros campos; um campo nunca preenchido não mostra mensagem ao sair; com a mensagem na tela, ela
  é recalculada a cada mudança do campo, sem esperar sair de novo: mostra a próxima mensagem que se
  aplicar ou some quando o valor fica válido; o envio continua validando todos os campos. No
  cadastro de cidadão, valem assim "Nome", "E-mail", "Confirmar senha" (RF-01 / CA-12) e a data de
  nascimento, como grupo (RF-01 / CA-13); o campo "Senha" continua com a lista de regras ao vivo
  (RF-01 / CA-15) e o aviso de mais de 72 caracteres (RF-01 / CA-9), sem mensagem extra ao sair. No
  teste: com "A" em "Nome", ao sair do campo a tela mostra "O nome deve ter de 2 a 120
  caracteres."; digitando até ficar "Ana", a mensagem some; focar "E-mail" e sair sem digitar não
  mostra mensagem. O login, "Esqueci minha senha" e "Criar nova senha" ficam de fora e validam só
  no envio. (Decisão do usuário em 2026-12-02, no PR 4. Na busca ampliada, em 2026-12-05, o campo
  "O que você procura?" passou a seguir este critério, com o foco no campo só no envio, RF-15 /
  CA-15; antes, a busca ficava de fora.)
- **CA-14 (fatia 2; decisão do usuário em 2026-12-03; vale para toda tela, existente e nova):**
  dada qualquer tela, quando é exibida, então o título da aba do navegador é "Nome da tela ·
  Tsugira", com o ponto médio (U+00B7) entre espaços e o nome da tela igual ao título principal,
  sem ponto final (no teste, o cadastro de cidadão tem "Criar conta · Tsugira" e a tela de
  `/pagina-que-nao-existe`, "Página não encontrada · Tsugira"); as telas sem título principal usam
  "Carregando · Tsugira" e "Em breve · Tsugira"; a tela "Sem permissão", que ganhou o título
  principal "Sem permissão" na Fase 6 (RF-06 / CA-6), continua com "Sem permissão · Tsugira",
  agora pela regra geral; a página inicial mantém
  o título de RF-28 / CA-1 ([WCAG 2.4.2](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html)).
  No detalhe da oportunidade (RF-16; /gate da fatia 4, 2026-12-03), a aba mostra "Carregando ·
  Tsugira" enquanto a API não responde, "<título da oportunidade> · Tsugira" com o detalhe
  carregado, "Oportunidade não encontrada · Tsugira" no 404 (RF-16 / CA-5) e, depois da remoção
  pelo `ADMIN`, "Oportunidade removida · Tsugira", com o título principal "Oportunidade removida"
  (RF-18 / CA-4). O título da aba nunca leva o prefixo "Erro: " (decisão do usuário em 2026-12-05,
  que substitui a de 2026-12-03): no teste, o cadastro de cidadão enviado com o nome vazio e os
  demais campos válidos continua com "Criar conta · Tsugira"; o erro é anunciado pelo foco no campo
  e pela mensagem ligada a ele (RNF-10 / CA-13 e o prefixo "Erro:" oculto das mensagens de campo,
  que continua).
- **CA-15 (fatia 2; decisão do usuário em 2026-12-03; vale para toda tela, existente e nova;
  tempo, posição e região revistos pelo usuário no mesmo dia, itens 10 e 18 de
  [`cenarios/fatia-2.md`](cenarios/fatia-2.md)):** a
  mensagem de sucesso passageiro ("Você saiu da sua conta.", RF-04 / CA-5; "Dados atualizados.",
  RF-07; e o resultado de aprovar ou rejeitar uma organização, RF-08 / CA-28) aparece num aviso
  passageiro, sem tirar o foco do lugar.
  - **Anúncio:** a página tem, desde que abre, uma região `role="status"` permanente e vazia; só o
    texto do aviso entra nela e sai dela, para que o leitor de tela anuncie a mensagem (a região
    nascer junto com o texto pode não ser anunciada; técnica
    [ARIA22 do W3C](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22), WCAG 4.1.3). No teste,
    a região existe antes do aviso e continua na página depois que ele some.
  - **Tempo:** o aviso fica na tela 2 segundos mais 1 segundo a cada 6 palavras (contadas pelos
    espaços, de forma proporcional), nunca menos de 3 nem mais de 6 segundos, e a barra embaixo
    diminui até sumir nesse mesmo tempo. No teste, com relógio simulado: "Você saiu da sua conta."
    (5 palavras, 2,83 s pela conta) fica 3 s, e aos 2,9 s continua e aos 3 s some; uma mensagem de
    18 palavras fica 5 s; uma de 30, 6 s. A contagem pausa enquanto o mouse está sobre o aviso ou
    enquanto ele tem o foco, e volta quando o mouse sai ou o foco sai. O botão de fechar, com o
    rótulo acessível "Fechar aviso", fecha na hora e leva o foco ao título principal da tela.
    Depois de "Sair", a troca de tela segue CA-4: o foco vai ao título principal da página
    inicial, e o aviso não o recebe. Com `prefers-reduced-motion: reduce`, a barra não anima, mas
    o aviso fecha no mesmo tempo.
  - **Posição:** o aviso sobrepõe o conteúdo, sem deslocar a página, mas nunca cobre o menu,
    botões nem campos. O resultado de navegação ("Você saiu da sua conta.") aparece logo abaixo do
    cabeçalho, alinhado à direita a partir de 768 px e com a largura total abaixo disso; quando ali
    ele cobriria um controle, a página abre espaço para ele. O resultado de uma ação no meio de uma
    lista ou de um formulário (aprovar, rejeitar, salvar) aparece junto da ação: logo abaixo da
    linha ou do cartão (RF-08 / CA-28) ou do botão de salvar. A posição é conferida manualmente
    nas três larguras na Fase 6 (RNF-07).
  - **Celular (Fase 6, item 8 de [`cenarios/fase-6.md`](cenarios/fase-6.md), decisão do usuário
    em 2026-12-06):** abaixo de 768 px, o aviso do topo (o resultado de navegação, como "Você saiu
    da sua conta." e "Sua conta foi excluída.") nunca cobre o título principal da tela nem um
    controle: quando, logo abaixo do cabeçalho, ele cruzaria o título ou um controle, a página abre
    espaço para ele, e o espaço sai quando o aviso fecha. Em qualquer largura, a contagem do tempo
    de qualquer aviso passageiro também pausa quando a pessoa toca no aviso com o dedo ou a caneta
    (`pointerdown` com `pointerType` `touch` ou `pen`) e volta quando ela toca fora dele ou quando
    o foco sai dele; o clique do mouse não pausa por esse caminho (o mouse já pausa ao passar por
    cima). O espaço aberto para o aviso do topo vale só abaixo de 768 px. Os avisos junto do item
    da lista ou do botão de salvar (RF-08 / CA-28, RF-05 / CA-11) não mudam de posição. No teste no
    navegador, a 360 px, depois de "Sair": a caixa do aviso não se sobrepõe à do `h1` da página
    inicial nem à de nenhum controle. No teste do componente, com relógio simulado, um
    `pointerdown` de toque no aviso a 1 s o mantém na tela aos 10 s, e um `pointerdown` de toque
    fora dele retoma a contagem; um `pointerdown` de mouse no aviso, sem o evento de o mouse
    entrar nele, não pausa (o aviso de 3 s some aos 3 s). (Antes, o espaço
    era aberto só quando o aviso cobriria um controle, e ele cobria o título a 360 px; a pausa era
    só com o mouse ou o foco. Alterado na Fase 6, `/gate`: a pausa pelo toque valia só abaixo de
    768 px e para qualquer `pointerdown`; passou a valer em qualquer largura, só para toque e
    caneta, porque um tablet de 1024 px também não tem mouse.)
  - **Fixos:** erros (por exemplo, "Sua conta continua aberta neste computador…", RF-04 / CA-12),
    avisos que exigem ação e as mensagens que orientam o próximo passo ("Conta criada. Entre para
    continuar.", "Cadastro recebido…", "Dados enviados para nova análise…", RF-01 / CA-11, RF-03 /
    CA-9, RF-07 / CA-3) continuam fixos.

  (Antes da revisão: 5 segundos para toda mensagem, aviso no topo da página, região de anúncio
  criada junto com o texto, e "Dados enviados para nova análise." como aviso passageiro.)
- **CA-16 (fatia 2; decisão do usuário em 2026-12-03, item 8 de
  [`cenarios/fatia-2.md`](cenarios/fatia-2.md); vale para toda tela, existente e nova):** dada
  qualquer chamada da tela à API (envio de formulário, carga de lista, aprovar, rejeitar, sair),
  quando a API não responde em 20 segundos, então a chamada é cancelada e tratada como falha de
  rede (no teste, com relógio simulado: aos 19,9 s continua esperando; aos 20 s desiste): o botão
  volta a ficar disponível (RNF-09 / CA-2), o que foi preenchido continua nos campos e a tela
  mostra, junto do formulário, a mensagem de falha de rede "Não foi possível conectar. Verifique
  sua internet e tente de novo."; nas listas, vale a mensagem com "Tentar de novo" de CA-8; no
  "Sair", o aviso de RF-04 / CA-12; na lista e na janela de organizações do `ADMIN`, os erros de
  RF-08 / CA-29. Nenhuma chamada fica esperando sem fim.
- **CA-17 (fatia de ajustes de interface; decisões do usuário em 2026-12-05, itens 1 a 14 de
  [`cenarios/ajustes-de-interface.md`](cenarios/ajustes-de-interface.md), e pedidos do usuário de
  2026-12-05 antes do merge do PR #28; substitui a organização do menu e o comportamento do botão
  "Menu" de CA-1):** dado cada perfil, quando o cabeçalho é exibido a partir de 768 px, então o
  menu mostra, nesta ordem: visitante, "Buscar oportunidades", "Entrar" e "Criar conta";
  `CIDADAO`, "Buscar oportunidades" e "Minha conta ▾"; `ORGANIZACAO`, só "Minha conta ▾"; `ADMIN`,
  "Administração ▾" e "Minha conta ▾". Os itens se agrupam assim:
  - **"Buscar oportunidades" (só visitante e `CIDADAO`):** link direto, em toda página menos a
    inicial e a própria busca (`/oportunidades`; pedido do usuário em 2026-12-05), onde sai do topo
    e também do botão "Menu" (o link do `main` de RF-17 / CA-4 continua); os outros itens mantêm a
    ordem. Onde aparece, é um link com a forma de botão discreto dos outros itens do topo: só o
    texto, sem a lupa nem outro ícone, com borda visível, alvo de pelo menos 44 px de altura e o
    mesmo contorno de foco dos outros itens, sem cara de campo de digitação (apresentação; pedidos
    do usuário em 2026-12-05 e, sem a lupa, em 2026-12-06, pedido 1 e item 14 de
    [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md); antes, fundo preenchido discreto e
    a lupa). Para `ORGANIZACAO` e `ADMIN`, não aparece no topo nem no botão
    "Menu", em nenhuma página; a rota `/oportunidades` continua pública e abre para qualquer perfil.
    Também não aparece nas telas de acesso (`/entrar`, `/cadastro`, `/cadastro/organizacao`,
    `/esqueci-minha-senha` e `/nova-senha`; decisão do usuário, 2026-12-05); a marca continua
    levando à página inicial.
  - **"Administração ▾" (só `ADMIN`):** botão que abre "Organizações", "Categorias" e "Usuários".
    Não aparece para visitante, `CIDADAO` nem `ORGANIZACAO`; o menu vem só do perfil devolvido por
    `GET /api/usuarios/eu` (RS-06), e as rotas e a API continuam barrando (RS-09, RS-10).
  - **"Minha conta ▾" (quem entrou):** botão que abre os itens do perfil ("Minhas inscrições" para
    `CIDADAO`; "Minha organização" e "Minhas oportunidades" para `ORGANIZACAO`), "Meus dados" e,
    por último e separado dos outros, "Sair", como item comum do menu com ícone de saída (um botão,
    não um link). O visitante continua
    com "Entrar" e "Criar conta" como links diretos.

  Cada botão de grupo segue o padrão disclosure do
  [APG do W3C](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/): tem texto visível, o ▾ com
  `aria-hidden="true"` e `aria-expanded` (`"false"` fechado, `"true"` aberto); abre só no clique,
  com `Enter` ou com `Espaço`, nunca ao passar o mouse; `Esc` fecha o grupo aberto e devolve o foco
  ao botão dele; o grupo fecha ao clicar fora, quando o foco sai do menu ou chega ao botão do outro
  grupo, sem mover o foco, e quando a página muda (inclusive pelo voltar do navegador); se a
  janela "Sair sem salvar?" barrar a navegação, o grupo continua aberto e o foco volta ao item; só um
  grupo fica aberto por vez (abrir um fecha o outro). Botões e itens têm alvo de pelo menos 44 px
  de altura. Escolher um item navega e move o foco ao título principal da página nova (CA-4); o
mesmo vale para a marca no cabeçalho e para os links do rodapé ("Sobre o nome", "Como funciona",
"Indicadores" e "Ajuda").
  Quando a página atual é um item de um grupo fechado, o botão do grupo aparece destacado só no
  visual, e `aria-current="page"` fica no link do item. Apresentação (2026-12-05): uma só marcação
  de "onde estou", discreta e sem sublinhado (o item atual dentro do menu com uma barra vertical
  dourada à esquerda; desde a Fase 7, a mesma barra marca também o item de primeiro nível, o botão
  do grupo fechado e o botão "Menu", CA-22; antes, o botão do grupo fechado só em negrito ou cor
  mais clara); no cabeçalho, o
  dourado fica só na identidade (borda ondulada, traço do título) e no foco de teclado, sem
  sublinhado dourado na navegação; passar o mouse ou focar um item clareia levemente o fundo da
  linha inteira (com o contorno no foco por teclado); e "Sair" não tem divisória, só um
  espaçamento maior acima. Abaixo de 768 px, todos os itens ficam
  atrás do botão "Menu", com o texto "Menu" e o ☰ ao lado (`aria-hidden="true"`); dentro dele, os
  grupos aparecem já abertos, sob os rótulos de texto "Administração" e "Minha conta", sem botão
  interno. No teste: com o `ADMIN` logado em 1280 px, "Administração" tem `aria-expanded="false"`;
  ao clicar, passa a `"true"` e mostra "Organizações", "Categorias" e "Usuários"; clicar em "Minha
  conta" fecha "Administração" e abre "Minha conta", com "Sair" como último item; `Esc` fecha e o
  foco volta a "Minha conta"; escolher "Organizações" leva à lista e o foco vai ao título dela; com
  o `CIDADAO` logado, "Administração" não existe na página; na página inicial e em
  `/oportunidades`, com o visitante e com o `CIDADAO`, nenhum link "Buscar oportunidades" aparece
  no cabeçalho nem dentro do "Menu" (em `/como-funciona`, aparece, só com o texto, sem `svg` nem
  `img` dentro do link); com o `ADMIN` ou a
  `ORGANIZACAO` logados em `/oportunidades`, em 1280 px e em 360 px com o "Menu" aberto, nenhum
  link "Buscar oportunidades" aparece no cabeçalho, e a lista de oportunidades abre normalmente.
- **CA-18 (fatia de ajustes de interface; pedido 15 do usuário em 2026-12-05, antes do merge do
  PR #28, em [`cenarios/ajustes-de-interface.md`](cenarios/ajustes-de-interface.md)):** dado o
  cadastro de cidadão (`/cadastro`) ou o de organização (`/cadastro/organizacao`), quando é
  exibido, então o topo do cartão tem uma navegação com o nome acessível "Tipo de conta" e dois
  links, cada um para a sua página: "Para mim", para `/cadastro`, com a frase "Para buscar e se
  inscrever em oportunidades.", e "Para uma organização", para `/cadastro/organizacao`, com a
  frase "Para publicar oportunidades gratuitas."; cada link tem um ícone decorativo
  (`aria-hidden="true"`), e o da página atual tem `aria-current="page"`. Trocar de tipo com algum
  campo alterado abre a janela "Sair sem salvar?" de CA-7 ("Continuar preenchendo" mantém a página
  e os valores; "Sair sem salvar" abre a outra página com o formulário vazio); sem alteração, a
  troca é direta. O "Criar conta" do cabeçalho leva a "Para mim" (`/cadastro`) e fica marcado como página atual nas duas abas, que são as duas formas de criar conta. A tela de login
  tem só "Ainda não tem conta? Criar conta" (RF-03 / CA-7, pedido 16). No teste: em `/cadastro`, "Para mim" tem
  `aria-current="page"` e "Para uma organização" não; escolher "Para uma organização" sem digitar
  nada abre o cadastro de organização, onde o `aria-current="page"` passa a "Para uma organização";
  com "Ana" digitado em "Nome", escolher "Para uma organização" abre a janela "Sair sem salvar?",
  e "Continuar preenchendo" mantém `/cadastro` com "Ana" no campo; o cadastro de cidadão não tem
  o link "Cadastrar uma organização" (RF-01 / CA-10).
- **CA-19 (publicação de teste; item 12 de
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md), decisão do usuário em
  2026-12-05; seção 4 de
  [`transversal-cadeia-de-seguranca.md`](04-uml/sequencia/transversal-cadeia-de-seguranca.md);
  vale para toda tela):** dada qualquer chamada da tela à API, quando a resposta é 502, 503 ou 504
  com `Content-Type` que não contém `application/problem+json` (ou sem o cabeçalho) (no teste, `text/html` com uma
  página do proxy), então a chamada é rejeitada com o status da resposta e a mensagem "O serviço
  não respondeu. Aguarde um minuto e tente de novo.", sem `campos` e sem mostrar o corpo
  recebido; as telas que mostram a mensagem do erro mostram esse texto, e as que tratam 5xx como
  envio sem confirmação (por exemplo, RF-19 / CA-12) continuam como estão. O 503 em
  `application/problem+json`, como o da consulta de senha vazada (RF-01 / CA-19), continua
  mostrando o `detail` dele. Quando um caminho de `/api` responde 200 com HTML (o `index.html` da
  página única), a chamada é rejeitada com "Ocorreu um erro inesperado. Tente de novo mais tarde.",
  sem `SyntaxError` nem o corpo na tela; um 2xx com corpo vazio continua sendo aceito.
- **CA-20 (dica neutra e aviso de erro junto do campo; etapa acesso-e-ajuda, P3 do PR #39 e item 8
  de [`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), decisão do usuário em
  2026-12-06; vale para toda tela):** dado cada texto que aparece junto de um campo, quando é
  exibido, então segue um de dois estilos, e a diferença entre eles não depende só da cor
  ([RNF-02](#rnf-02); NBR 17225; [WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)):
  - **Dica neutra**, para informação e dado antigo, que não barram o envio: texto na cor das dicas,
    com contraste de pelo menos 4,5:1, sem ícone de alerta, sem a cor de erro, sem o prefixo oculto
    "Erro:" e sem `aria-invalid` no campo. São dicas neutras: as da cidade fora da lista (RF-07 /
    CA-9 e RF-13 / CA-11 e CA-13); o retorno "Nenhuma cidade com esse nome nesse estado. …"
    durante a digitação (RF-03 / CA-18); e "Se você trocar o CNPJ, o selo "CNPJ verificado" sai das
    suas oportunidades até a equipe conferir de novo.", junto do CNPJ da organização `APROVADA`
    quando o número muda (RF-07 / CA-7).
  - **Aviso de erro**, para o que barra o envio ou falhou: ícone de erro e cor de erro (desde a
    Fase 7, o ícone é o círculo com X de CA-23; antes, o ícone de alerta).
    São avisos de erro: os avisos imediatos da senha (RF-01 / CA-9 e CA-16, RF-04 / CA-9, RF-27 /
    CA-8 e RF-29 / CA-11), "As senhas ainda não são iguais." (RF-01 / CA-12), "Digite a senha de
    novo para confirmar." (RNF-09 / CA-5), "Não foi possível carregar as cidades do estado. Confira
    sua internet e tente de novo." (RF-03 / CA-17) e toda mensagem de erro de campo (validação ao
    sair do campo ou no envio, e o 400 da API).

  No teste: na edição da oportunidade sinalizada sem trava (RF-13 / CA-13), a dica não tem o ícone
  de alerta nem a classe de erro, e o campo não tem `aria-invalid`; em "Minha organização"
  `APROVADA`, trocar o CNPJ mostra a dica do selo sem o ícone de alerta; no cadastro de cidadão,
  digitar `Tsugirá#2026a` em "Senha" mostra "A senha não pode ter acentos." com o ícone de erro
  (CA-23).
  Uma mensagem nova junto de campo entra num dos dois estilos pelo mesmo critério: barra o envio ou
  falhou, aviso de erro; senão, dica neutra.
- **CA-21 (resumo de erros no envio; item 5 de [`cenarios/fase-6.md`](cenarios/fase-6.md),
  decisão do usuário em 2026-12-06):** vale exatamente para estes formulários: cadastro de
  cidadão, cadastro de organização, "Minha organização", oportunidade (publicar e editar), "Trocar
  senha" em "Meus dados" e "Criar nova senha" (RF-29 / CA-10). Ficam sem resumo a categoria, a
  inscrição e a denúncia (janela ou campo único), os dados de "Meus dados" (um só campo editável),
  o login e "Esqueci minha senha" (a resposta de RF-04 / CA-2 e de RF-29 / CA-2 é única,
  [RS-03](03-seguranca.md#rs-03) e [RS-36](03-seguranca.md#rs-36)), a busca (um campo de texto) e
  as janelas (`Modal`), em que todos os campos ficam à vista juntos (por exemplo, a aprovação de
  RF-08 / CA-19 continua levando o foco à primeira caixa). (Lista alterada na Fase 6, `/gate`:
  antes, incluía a categoria, a inscrição, a denúncia e os dados de "Meus dados".)
  - **Quando:** só no envio, e só quando há dois ou mais campos com erro, somando os erros achados
    pela tela e os do `campos` de um 400 da API. Com um só, não há resumo e o foco vai para o
    campo (CA-4). Sair de um campo (CA-13) nunca cria o resumo.
  - **Onde e como:** dentro de um aviso fixo de erro (`Alert`) no início do próprio formulário,
    antes do primeiro campo; em "Meus dados", só no início da seção "Trocar senha", e nunca na
    seção dos dados (RF-05 / CA-11). O aviso recebe
    o foco no lugar do primeiro campo, com o contorno de foco visível (critério 15 da skill
    `criterios-do-andre`), e mostra o texto "Corrija N campos para continuar.", com N em
    algarismos e igual ao número de campos com erro, seguido de uma lista (`<ul>`)
    com um link por campo com erro, na ordem dos campos na tela, cujo texto é só o rótulo do campo
    ("Nome", "E-mail", "Data de nascimento"). O aviso não tem `aria-live` nem `role="alert"`: o
    leitor de tela o anuncia ao receber o foco, com o texto "Corrija N campos para continuar." como
    nome acessível. A mensagem específica de cada erro fica só junto do campo; o resumo nunca a
    repete e nunca mostra o valor digitado.
  - **Links:** escolher um link leva o foco ao campo; num grupo de data, ao "Dia" (o do prazo ou o
    do início, conforme o link); num grupo de caixas de seleção, à primeira caixa.
  - **Contagem depois do envio:** enquanto o resumo está na tela, ele lista todo campo para o qual
    a validação do envio falha agora (inclusive o erro que aparece ao sair de um campo, a senha com
    regra pendente e a confirmação diferente), mais os erros do servidor ainda não corrigidos, na
    ordem dos campos na tela, com N igual a essa quantidade; a lista e o N mudam a cada alteração,
    sem mover o foco. Um campo que passa a falhar entra na lista; um que fica válido (ou cuja
    mensagem do servidor saiu) sai dela. Com um só, o texto é "Corrija 1 campo para continuar." (o
    resumo só aparece com dois ou mais no envio, mas pode cair para um depois). Quando N chega a 0,
    o aviso some e só volta no próximo envio: sair de um campo nunca o cria de novo. Um novo envio
    refaz o resumo: com dois ou mais erros, um resumo novo, com o N novo, que recebe o foco; com
    um, nenhum resumo e o foco no campo; com nenhum, nenhum resumo. (Alterado na Fase 6, `/gate`:
    antes, a lista só perdia itens, conforme cada mensagem sumia, e um campo que passava a falhar
    depois do envio não entrava nela.)

  No teste: o cadastro de cidadão enviado com "Nome" vazio, `maria@` em "E-mail" e a data de
  nascimento vazia não chama a API e mostra, no início do formulário, "Corrija 3 campos para
  continuar." com os links "Nome", "E-mail" e "Data de nascimento", nessa ordem, e o foco no
  aviso; o texto do aviso não contém `maria@` nem as mensagens que aparecem junto de "Nome", de
  "E-mail" e da data; escolher "Data de nascimento" leva o foco ao "Dia"; digitar "Ana" em "Nome"
  tira o link "Nome", o texto passa a "Corrija 2 campos para continuar." e o foco fica em "Nome";
  corrigir o e-mail deixa "Corrija 1 campo para continuar." só com o link "Data de nascimento";
  corrigir a data tira o aviso; depois disso, apagar o "Nome" e sair dele mostra a mensagem junto
  ao campo, mas não traz o aviso de volta, que só reaparece no próximo envio. No mesmo cadastro
  enviado com "Nome" vazio e `maria@` em "E-mail" (os outros campos válidos), o aviso mostra
  "Corrija 2 campos para continuar."; digitar em "Confirmar senha" um valor diferente de "Senha"
  e sair dele faz o aviso passar a "Corrija 3 campos para continuar.", com o link "Confirmar
  senha" depois de "E-mail" (na ordem da tela), e o foco continua em "Confirmar senha". Enviado só com "Nome"
  vazio, não há aviso e o foco vai para "Nome". Dado o cadastro válido na tela e um 400 da API com
  `campos` para `nome` e `email`, o aviso mostra "Corrija 2 campos para continuar." com "Nome" e
  "E-mail". Em "Meus dados", enviar a troca de senha com os três campos vazios mostra o aviso
  dentro da seção "Trocar senha", e a seção dos dados não mostra aviso. O login enviado com
  "E-mail" e "Senha" vazios não mostra resumo.

Os critérios CA-22 e CA-23 são da Fase 7: o CA-22 vem do item F7-13 de
[`cenarios/fase-7.md`](cenarios/fase-7.md), e o CA-23, do pedido do usuário incluído na fase,
ambos decididos pelo usuário em 2026-12-06.

- **CA-22 (página atual com um segundo sinal além da cor; F7-13; NBR 17225, eMAG 4.2 e
  [WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)):** dada uma página
  que está no menu do cabeçalho, quando o cabeçalho é exibido, então, além da cor, a página atual é
  marcada pela mesma barra vertical que marca o item atual dentro do grupo aberto (CA-17),
  nestes lugares: no botão do grupo fechado ("Administração ▾" ou "Minha conta ▾") quando
  a página atual é um item dele; e, abaixo de 768 px, no botão "Menu" (☰) quando a página atual é
  um item dele. **Exceção do visitante** (decisão do usuário, Fase 8, 2026-12-07): "Entrar" e
  "Criar conta" (inclusive nas duas abas de CA-18) não têm nenhuma marca visual de página atual,
  nem barra, nem cor mais clara, nem a moldura do botão coral, e o botão "Menu" não ganha a barra
  por causa deles; continuam só com `aria-current="page"` para o leitor de tela. Sem indicação
  visual, não há informação passada só pela cor (WCAG 1.4.1 não se aplica a eles). O espaço entre
  "Entrar" e "Criar conta" é de 16 a 24 px em 360 e 1280 px. A largura da barra fica reservada também nos itens não marcados (marcar não
  desloca o texto), a barra tem contraste de pelo menos 3:1 com o fundo em que está
  ([WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)), continua
  visível no `:hover` e no foco, e nada é sublinhado (decisão de 2026-12-05, CA-17). A barra é
  dourada (botões de grupo, "Menu" e itens do grupo aberto, todos sobre o vinho). (Alterado na
  Fase 8, 2026-12-07: antes, "Entrar" e "Criar conta" tinham a barra, a dourada e, no botão coral,
  a vinho profunda.) O `aria-current="page"` continua só no link da página
  (CA-17). No teste: com o visitante em `/entrar` e em `/cadastro`, a 1280 px e a 360 px, "Entrar"
  e "Criar conta" têm `aria-current="page"` na própria página, sem a barra, sem a cor de página
  atual e sem a moldura, e o botão "Menu" não tem a barra; com o `CIDADAO` em `/minhas-inscricoes`, o botão
  "Minha conta ▾" fechado tem a barra, e, aberto, o link "Minhas inscrições" tem
  `aria-current="page"` e a barra; a 360 px, na mesma página, o botão "Menu" tem a barra; na
  página inicial, nenhum item nem botão do cabeçalho tem a barra. A aparência é conferida no
  navegador em 360, 768 e 1280 px.
- **CA-23 (ícones das mensagens; pedido do usuário incluído na Fase 7, padrão do componente
  Mensagem do Design System do gov.br):** dado cada aviso com ícone (aviso fixo `Alert`, aviso
  passageiro `Toast`, mensagem de erro junto de campo e o resumo de CA-21), quando é exibido,
  então o ícone segue o tipo da mensagem:
  - **erro** (barra o envio ou falhou, inclusive toda mensagem de erro de campo de CA-20 e o
    resumo "Corrija N campos para continuar."): círculo com X;
  - **alerta** (pede atenção, mas não barra nem diz que algo falhou; por exemplo, o balão de senha
    vazada de RF-01 / CA-19 e os avisos de envio sem confirmação, "Não sabemos se …", como RF-01 /
    CA-24 e RF-11 / CA-16): triângulo com ponto de exclamação; no aviso fixo e no passageiro, o
    alerta usa a superfície amarela com texto e ícone escuros do estado "Alerta" do padrão de
    mensagens do gov.br, para não ser confundido com o erro (vermelho), com o texto em 4,5:1 e o
    ícone em 3:1 sobre o amarelo (Fase 7, `/gate`, 2026-12-07);
  - **informação** (orienta o próximo passo; por exemplo, "Sua sessão terminou por inatividade. …"
    da P-11 e o aviso de RF-15 / CA-21): círculo com "i";
  - **sucesso** (por exemplo, "Conta criada. Entre para continuar." e "Alterações salvas."): o ✓
    simples atual.

  Os quatro ícones são SVG de um único conjunto, com o mesmo tamanho e o mesmo alinhamento com a
  primeira linha do texto, têm `aria-hidden="true"` (o tipo é dito pelo texto e, no erro de campo,
  pelo prefixo oculto "Erro:" de RNF-02) e contraste de pelo menos 3:1 com o fundo
  ([WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)), com o texto
  em 4,5:1 (RNF-02); a cor nunca é o único sinal, porque o formato muda com o tipo. A dica neutra
  de CA-20 continua sem ícone. Onde um critério anterior fala em "ícone de alerta" para uma
  mensagem de erro (por exemplo, os avisos imediatos da senha de RF-01 / CA-9 e CA-16 e "As senhas
  ainda não são iguais." de RF-01 / CA-12, da P-23), vale o círculo com X. No teste: um aviso de
  cada tipo mostra um `svg` com `aria-hidden="true"`, diferente dos outros três; a mensagem de erro
  de campo e o resumo de CA-21 mostram o mesmo ícone do aviso de erro; nenhum `svg` desses avisos
  tem nome acessível.
- **CA-24 (painel do menu no celular; decisão do usuário, Fase 8, 2026-12-07, a partir da sugestão
  do `ux-reviewer`):** dado o menu aberto abaixo de 768 px (a lista sob o botão "Menu"), quando
  aparece sobre a página inicial, cujo bloco de abertura tem o mesmo vinho profundo, então o painel
  se distingue dele: tem fundo próprio, num tom de vinho diferente do vinho profundo, e uma borda
  dourada embaixo, com sombra. O texto dos itens fica em pelo menos 4,5:1 sobre o novo fundo
  ([WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)), a borda em
  pelo menos 3:1 sobre o vinho profundo do bloco abaixo
  ([WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)), e o foco
  dourado e a barra de página atual (CA-22) continuam com pelo menos 3:1 sobre o novo fundo. A
  partir de 768 px nada muda. No teste: a 360 px, o painel aberto usa um fundo diferente do fundo
  do bloco de abertura e tem borda inferior dourada; os contrastes acima são calculados sobre as
  cores usadas. A aparência é conferida no navegador em 360 px, na página inicial e em outra página.

## Fora do escopo

A lista do que não faz parte da entrega está em
[`01-visao.md`](01-visao.md#fora-de-escopo).

## Pontos decididos pelo usuário

Pontos em que a proposta aprovada não era explícita. Todos foram decididos pelo usuário na
Fase 1, e a P-7 foi restringida pelo usuário na Fase 2 (pergunta PA-2 de
[`03-seguranca.md`](03-seguranca.md)): a coluna "Adotado neste documento" é a decisão que vale.
P-9 a P-20 foram decididos pelo usuário em 2026-12-02, no planejamento das lacunas (P-14 a P-18
são os detalhes dessas decisões, confirmados por ele, com ajustes em P-15 e P-16; P-19 e P-20 vêm
da revisão de usabilidade do mesmo planejamento). P-21 a P-25 foram decididos pelo usuário em
2026-12-02 para o PR de senhas, e P-23 a P-25 foram revistos por ele no mesmo dia, depois de
testar esse PR. A P-26 foi decidida pelo usuário em 2026-12-07, para a fatia da descrição no cartão. Os cenários da fatia 5, decididos pelo usuário em 2026-12-04
([`cenarios/fatia-5.md`](cenarios/fatia-5.md), coluna "Decisão"), revisaram RF-13 / CA-8, RF-19 /
CA-8, RF-20 / CA-3, CA-5 e CA-6, RF-22 / CA-1 e CA-6 e RNF-10 / CA-12, e acrescentaram RF-16 /
CA-11 a CA-13, RF-19 / CA-11 a CA-13, RF-20 / CA-7 a CA-9, RF-21 / CA-7, RF-22 / CA-7 e CA-8,
RF-23 / CA-6 a CA-8 e RF-24 / CA-9 e CA-10, sem pergunta nova. Os cenários da fatia 6 e do CNPJ,
decididos pelo usuário em 2026-12-04 ([`cenarios/fatia-6.md`](cenarios/fatia-6.md), seção
"Decisões do usuário"), reverteram a P-4 e revisaram RF-08 (introdução, CA-8, CA-9, CA-15, CA-19,
CA-25 e CA-27), RF-25 / CA-2 e CA-7, RF-26 / CA-2, RF-27 / CA-1 e CA-5, RF-29 / CA-2 e CA-7
(com CA-8 removido) e a tabela de RF-30, e acrescentaram RF-03 / CA-14, RF-05 / CA-11 a CA-13,
RF-07 / CA-7, RF-08 / CA-34 a CA-39, RF-16 / CA-14 e CA-15, RF-25 / CA-8 a CA-10, RF-26 / CA-3
a CA-5, RF-27 / CA-9 a CA-12, RF-29 / CA-13 e CA-14, RF-30 / CA-5 e RNF-08 / CA-1. Os cenários
dos ajustes de interface, decididos pelo usuário em 2026-12-05
([`cenarios/ajustes-de-interface.md`](cenarios/ajustes-de-interface.md), seção "Decisões do
usuário"), removeram RF-30 / CA-4, substituíram a parte do menu de RNF-10 / CA-1 e acrescentaram
RNF-10 / CA-17; os pedidos 14 e 15 do mesmo dia revisaram RF-01 / CA-10, RF-03 / CA-7 e RF-29 /
CA-1 e acrescentaram RNF-10 / CA-18. As decisões do usuário de 2026-12-05 sobre a publicação de
teste ([`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md), seção "Decisões do
usuário") acrescentaram RF-01 / CA-22, RF-03 / CA-15, RF-25 / CA-11 a CA-18 (com a introdução de
RF-25 revista), RNF-08 / CA-2 a CA-4 e RNF-10 / CA-19. O pedido do usuário de 2026-12-05 sobre a
busca revisou a introdução e a história de RF-15, RF-15 / CA-5 e CA-9 e RNF-10 / CA-17 e
acrescentou RF-15 / CA-14 e CA-15. As decisões do usuário de 2026-12-05 sobre a busca ampliada
([`cenarios/busca-ampliada.md`](cenarios/busca-ampliada.md), seção "Decisões do usuário": itens 1
a 23 como recomendado, sem bloqueio da inscrição em oportunidade fictícia, sem volta a OU e sem
"carente" e "pobre" no dicionário) revisaram a introdução, a história e os dados de RF-15, RF-15 /
CA-2 a CA-5, CA-7 e CA-9 a CA-15, RNF-08 / CA-4 e RNF-10 / CA-13, removeram RF-15 / CA-8 (e a
linha da cidade da busca em RNF-10 / CA-9) e acrescentaram RF-15 / CA-16 a CA-18, RF-16 / CA-16 e
RNF-08 / CA-5. As decisões do usuário de 2026-12-06 sobre a cidade pela lista do IBGE
([`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md), seção "Decisões do usuário": itens 1 a 15
e 17 a 22 como recomendado, A a C como recomendado e D com a cidade opcional na oportunidade
`ONLINE`) revisaram as linhas de `Organizacao` e `Oportunidade` do vocabulário (com a entidade
`Municipio` nova), a regra "Cidade", RF-11 / CA-11, RF-13 / CA-8, RF-15 / CA-6 e a P-14, e
acrescentaram RF-03 / CA-16 a CA-18, RF-07 / CA-8 e CA-9, RF-08 / CA-40, RF-11 / CA-18 e CA-19,
RF-12 / CA-7, RF-13 / CA-11 e CA-12, RF-15 / CA-19 e RF-16 / CA-17. As decisões do usuário de
2026-12-06 sobre o acesso com sessão ativa e a Ajuda por perfil
([`cenarios/acesso-e-ajuda.md`](cenarios/acesso-e-ajuda.md), seção "Decisões do usuário": itens 1 a
12 e 14 como recomendado, com o 2 contrariando RF-04 / CA-5 só em `/nova-senha`, o 6 com a frase
para cadastrar organização e o 12 com o `ADMIN` vendo só "Quero trocar minha senha" e o e-mail; o
13 como risco residual em `03-seguranca.md`), junto com o P3 e o P4 do PR #39, revisaram RF-04 /
CA-5 e CA-8, RF-13 / CA-11, RF-30 / CA-2 e CA-5, a introdução, a tabela e CA-1 a CA-3 de RF-32 e
RNF-10 / CA-17, e acrescentaram RF-01 / CA-23, RF-03 / CA-19, RF-04 / CA-13 e CA-14, RF-13 /
CA-13, RF-29 / CA-15 a CA-17, RF-30 / CA-6, RF-32 / CA-4 a CA-6 e RNF-10 / CA-20. As decisões
do usuário de 2026-12-06 sobre a Fase 6 ([`cenarios/fase-6.md`](cenarios/fase-6.md), seção
"Decisões do usuário": itens 1 a 12 como recomendado) revisaram RF-01 / CA-13 e CA-14, RF-03 / CA-10, RF-04 / CA-11, RF-05 / CA-12, RF-06 / CA-6,
CA-7 e CA-9, RF-08 / CA-25 e CA-27, RF-15 / CA-16, a tabela e CA-1 e
CA-4 de RF-32 e RNF-10 / CA-4, CA-11, CA-14 e CA-15, e acrescentaram RF-15 / CA-20 e RNF-10 /
CA-21. O item 3 descartou o pedido F6-6 (campo de usuário oculto em "Criar nova senha", para o
gerenciador de senhas): a tela só conhece o token, e toda origem para o e-mail enfraquece a
segurança (API devolvendo o e-mail a quem tem o link, e-mail no link, armazenamento do
navegador); os campos já têm `autocomplete="new-password"` e aceitam colar, o que atende a
[WCAG 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html),
e o motivo fica em [`03-seguranca.md`](03-seguranca.md). Nenhum requisito citava esse campo, e
nenhum critério muda por isso. As decisões do usuário de 2026-12-06 sobre a Fase 7
([`cenarios/fase-7.md`](cenarios/fase-7.md), seção "Decisões do usuário": todos os itens como
recomendado, com o texto da F7-3 ajustado e a F7-2 ajustando a P-15) e o pedido dos ícones de
mensagem incluído na fase revisaram o vocabulário (regra "Prazo e início"), a introdução de RF-13,
RF-01 / CA-13, RF-15 / CA-6, RNF-10 / CA-17 e CA-20 e a P-15, e acrescentaram RF-01 / CA-24,
RF-02 / CA-8 a CA-10, RF-13 / CA-14, RF-15 / CA-21, RNF-03 / CA-1 e CA-2 e RNF-10 / CA-22 e CA-23.
A F7-23 mudou o dia em que quem nasceu em 29/02 completa 18 anos (de 28/02 para 1º/03, RF-02 /
CA-9). Os ajustes da 1ª rodada do `/gate` da Fase 7, em 2026-12-07, decididos pelo orquestrador
com base nos padrões do gov.br e da WCAG e nas decisões do usuário em
[`cenarios/fase-7.md`](cenarios/fase-7.md), revisaram RF-01 / CA-13 e CA-24, RF-02 / CA-10,
RF-15 / CA-21 e RNF-10 / CA-22 e CA-23, e acrescentaram RNF-09 / CA-6. Não há pergunta em aberto.

| # | Pergunta | Adotado neste documento | Requisitos afetados | Situação |
|---|---|---|---|---|
| P-1 | Quais são os valores de público prioritário, e uma oportunidade pode ter mais de um? | Lista fixa de sete valores, tirada do texto da proposta; um valor por oportunidade | RF-10, RF-11, RF-15, RF-26 | Decidida pelo usuário em 2026-12-01 |
| P-2 | A moderação de oportunidades é antes ou depois da publicação? | Depois: a organização aprovada publica direto e o `ADMIN` remove o que foge às regras | RF-18 | Decidida pelo usuário em 2026-12-01 |
| P-3 | A pessoa pode excluir definitivamente a própria conta? | Sim, pelo direito de exclusão da LGPD: RF-27 e ADR-007 | RF-05, RF-06, RF-27 | Decidida pelo usuário em 2026-12-01 |
| P-4 | A organização informa CNPJ? | Desde a fatia 6: sim, como campo opcional, porque coletivos podem não ter; o `ADMIN` pode conferir o número na Receita ao aprovar, e só essa conferência dá o selo "CNPJ verificado" no detalhe da oportunidade (regra "CNPJ" do vocabulário; RF-03 / CA-14, RF-07 / CA-7, RF-08 / CA-37 a CA-39, RF-16 / CA-14 e CA-15). Antes: não, e a verificação usava só nome, descrição, cidade e link | RF-03, RF-07, RF-08, RF-16 | Decidida pelo usuário em 2026-12-01; revertida pelo usuário em 2026-12-04 ([ADR-039](decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), decisão "CNPJ" de [`cenarios/fatia-6.md`](cenarios/fatia-6.md)) |
| P-5 | Como o número de `vagas` limita as inscrições? | A inscrição é sempre aceita enquanto o prazo estiver aberto; o limite vale para as inscrições `ACEITA` | RF-13, RF-19, RF-24 | Decidida pelo usuário em 2026-12-01 |
| P-6 | O que acontece com as inscrições quando a oportunidade é removida? | Continuam visíveis para a pessoa, com o aviso "Oportunidade indisponível" | RF-14, RF-18, RF-20, RF-27 | Decidida pelo usuário em 2026-12-01 |
| P-7 | Editar o perfil de uma organização já aprovada exige nova análise? | Não, com uma restrição: depois da aprovação, o `nome` não muda (RF-07 / CA-6); os demais campos são editados sem nova análise, e o `ADMIN` pode rejeitá-la a qualquer momento | RF-07, RF-08 | Decidida pelo usuário em 2026-12-01; restringida pelo usuário em 2026-12-01 na PA-2 da Fase 2, depois da avaliação de risco da [seção 5.1 de `03-seguranca.md`](03-seguranca.md#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada) |
| P-8 | A organização que deixou de estar aprovada ainda lista e remove as próprias oportunidades? | Sim: lista e remove (a operação é da dona do registro); não cria nem edita | RF-06, RF-12, RF-13, RF-14 | Decidida pelo usuário em 2026-12-01 |
| P-9 | Há recuperação de senha? | Sim: "Esqueci minha senha" por link enviado ao e-mail, com resposta igual para e-mail existente ou não | RF-29, RF-06 | Decidida pelo usuário em 2026-12-02 |
| P-10 | Depois do cadastro, a pessoa já entra? | Não: a tela de login abre com o e-mail preenchido | RF-01, RF-03 | Decidida pelo usuário em 2026-12-02 |
| P-11 | A sessão é renovada sozinha? | Não: no 401, "Sua sessão terminou por inatividade. Entre de novo para continuar." (aviso informativo; texto trocado em 2026-12-05) e, depois de entrar, volta à tela de origem | RF-04, RF-06 | Decidida pelo usuário em 2026-12-02 |
| P-12 | A oportunidade informa onde e quando acontece? | Sim: local (endereço ou "Online") e data e horário de início | RF-11, RF-13, RF-15, RF-16, RF-20 | Decidida pelo usuário em 2026-12-02 |
| P-13 | Há denúncia de oportunidade? | Sim, como desejável, depois da fatia 6 e se houver tempo | RF-31 | Decidida pelo usuário em 2026-12-02 |
| P-14 | Como a oportunidade `ONLINE` informa o local? | Pela modalidade: sem endereço, e a tela mostra "Online"; endereço obrigatório em `PRESENCIAL` e `HIBRIDA`. Desde a etapa cidade-ibge, a cidade também é opcional no `ONLINE` (a UF continua obrigatória), e o cartão e o detalhe mostram "Online" no lugar do local, da cidade e da UF (RF-11 / CA-19, RF-15 / CA-6, RF-16 / CA-17) | RF-11, RF-13, RF-15, RF-16 | Decidida pelo usuário em 2026-12-02; cidade opcional decidida pelo usuário em 2026-12-06 (decisão D de [`cenarios/cidade-ibge.md`](cenarios/cidade-ibge.md)) |
| P-15 | Que regra vale para o início? | Na publicação, o início não pode estar no passado (RF-11 / CA-8); não tem relação com o prazo de inscrição. Na edição, pode estar no passado, mas não antes da data de publicação da oportunidade (RF-13 / CA-14; antes da Fase 7, sem piso) | RF-11, RF-13 | Decidida pelo usuário em 2026-12-02; ajustada pelo usuário em 2026-12-06 (F7-2 de [`cenarios/fase-7.md`](cenarios/fase-7.md)) |
| P-16 | Quem denuncia, com que dados, e o que o `ADMIN` faz? | Só `CIDADAO` logado, uma vez por oportunidade, escolhendo o motivo em uma lista ("Pede pagamento", "Parece golpe", "Informação falsa", "Outro") com comentário opcional de até 500 caracteres; o `ADMIN` lista as denúncias e decide cada uma uma única vez entre arquivar e retirar a oportunidade do ar (efeito de RF-18), com a decisão, quem decidiu e a data registrados (revisto pelo usuário em 2026-12-02; antes, o `ADMIN` descartava a denúncia). Quando o cidadão exclui a conta, as denúncias dele ficam anonimizadas: sem o vínculo com ele e sem o comentário, mantidos o motivo e a decisão (revisto pelo usuário em 2026-12-02; antes, eram apagadas) | RF-31, RF-27, RF-06 | Decidida pelo usuário em 2026-12-02 |
| P-17 | A API também confere "Confirmar senha"? | Não: a conferência é da tela, e a API recebe só a senha | RF-01, RF-03, RF-05, RF-29 | Decidida pelo usuário em 2026-12-02 |
| P-18 | O `ADMIN` também pode usar "Esqueci minha senha"? | Sim, como qualquer conta ativa | RF-29 | Decidida pelo usuário em 2026-12-02 |
| P-19 | O que acontece com a denúncia pendente quando a organização remove a oportunidade ou exclui a conta? | Continua `PENDENTE` para o `ADMIN`, com a observação "A oportunidade já saiu do ar." (ou, se a organização excluiu a conta, "A organização excluiu a conta, e a oportunidade saiu do ar."), sem data (RF-31 / CA-7); como a oportunidade já saiu do ar, a única decisão é arquivar (antes, era arquivada sem `ADMIN`). A remoção pelo `ADMIN` (RF-18) continua marcando as pendentes como `RETIRADA` | RF-31, RF-14, RF-27 | Decidida pelo usuário em 2026-12-02 |
| P-20 | Como a pessoa fala com a equipe quando o site não resolve (conta desativada, e-mail errado, organização rejeitada)? | Página pública "Ajuda", com o e-mail da equipe vindo de `CONTATO_EMAIL`, colocado no frontend pelo Vite no build (sem endpoint), como link `mailto:`; sem formulário e sem envio de e-mail pelo sistema; o atendimento é fora do sistema | RF-32, RF-01, RF-03, RF-11 | Decidida pelo usuário em 2026-12-02 |
| P-21 | Que caracteres a senha aceita? | Só ASCII imprimível sem espaço (`!` a `~`): letras sem acento, números e os símbolos da lista da OWASP, inclusive `_` e `-`, validado na tela e na API no cadastro, no login e na troca; ao digitar ou colar um caractere não aceito, aviso imediato com uma de quatro mensagens (o `ç` conta como acento), sem apagar o caractere. A [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#implement-proper-password-strength-controls) recomenda aceitar todos os caracteres, inclusive Unicode e espaço; a restrição é escolha do usuário. Consequência aceita: senhas antigas com acento ou espaço deixam de entrar (hoje só contas de teste) | RF-01, RF-03, RF-04, RF-05, RF-27, RF-29 | Decidida pelo usuário em 2026-12-02 |
| P-22 | A senha precisa ter símbolo? E maiúscula e minúscula? | Sim: pelo menos uma letra maiúscula, uma letra minúscula (só letras ASCII, `A` a `Z` e `a` a `z`), um número e um símbolo onde a senha é definida, com "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."; no login, na "Senha atual" da troca e na exclusão de conta, a composição não é exigida, só o conjunto de caracteres (senhas antigas sem maiúscula ou sem símbolo, como `abcdefg1`, continuam entrando). Maiúscula e minúscula obrigatórias acrescentadas pelo usuário em 2026-12-02, ao aprovar o planejamento do PR de senhas (antes, letra, número e símbolo). Escolha do usuário **contra** a recomendação da [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#implement-proper-password-strength-controls) e do [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b/passwords) de não exigir composição; o registro da decisão fica em [ADR-013](decisoes/ADR-013-politica-de-senha.md) | RF-01, RF-03, RF-04, RF-05, RF-29 | Decidida pelo usuário em 2026-12-02 |
| P-23 | Como a tela ajuda a criar a senha? | Lista "Pelo menos 8 caracteres", "Uma letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo" e "Só letras sem acento, números e símbolos, sem espaços" visível desde o início e marcada em tempo real (ícone e texto; seis itens desde 2026-12-02, antes três), sem dica em texto no campo "Senha"; medidor de força com `zxcvbn-ts`, em barra de 3 segmentos com "Força da senha: fraca/média/forte" desde o primeiro caractere (notas 0 a 2 → fraca, 3 → média, 4 → forte; no máximo "fraca" com item da lista pendente), com os dicionários comum, inglês, português do Brasil e português sem acento, penalizando o nome e o e-mail digitados no formulário, carregado só nas telas que definem senha; abaixo do medidor, o motivo da força não "forte", com textos próprios, que não aparece junto com o balão de senha vazada (RF-01 / CA-20); senha acima de 72 caracteres sem corte no campo e com aviso imediato ("A senha pode ter até 72 caracteres.") que bloqueia o envio, também no login; "Confirmar senha" com "As senhas são iguais." (ícone e cor de sucesso) e "As senhas ainda não são iguais." (ícone e cor de alerta, como os avisos de caractere e de senha longa) em tempo real. Na troca de senha e em "Criar nova senha", o conjunto completo do cadastro (lista, avisos imediatos, medidor, motivo e confirmação). Revisto pelo usuário em 2026-12-02, depois de testar o PR de senhas (antes: senha longa só como erro no envio, medidor só em texto com nota 2 média e 3 forte, só o dicionário em português, dica em texto e avisos sem ícone). No login e nos campos que só conferem a senha existente ("Senha atual" da troca e senha da exclusão de conta), sem lista e sem medidor, só os avisos imediatos de caracteres e de senha acima de 72 caracteres; no medidor da troca, o nome e o e-mail da conta, da sessão; em "Criar nova senha", sem dados pessoais, porque a tela não os tem; pela tela, a API não é chamada (pela API direto, o login responde o 401 genérico e conta falha, RF-04 / CA-9) | RF-01, RF-03, RF-04, RF-05, RF-27, RF-29 | Decidida pelo usuário em 2026-12-02 |
| P-24 | A senha pode ser copiada ou colada? | Copiar e recortar ficam bloqueados em todo campo de senha, também com a senha visível. Colar é bloqueado só nos campos de confirmação ("Confirmar senha" e "Confirmar nova senha"), com o aviso "Digite a senha de novo para confirmar."; no campo "Senha", nos demais campos de senha e no login, colar continua permitido. Revisto pelo usuário em 2026-12-02, depois de testar o PR de senhas (antes, colar era permitido em todos) | RNF-09, RF-01, RF-04 | Decidida pelo usuário em 2026-12-02 |
| P-25 | O que acontece com senha vazada ou repetida? | Critério exato: "Senha vazada/comum (HIBP por k-anonymity) e reuso da própria senha geram AVISO, não bloqueio." Consulta ao Pwned Passwords por k-anonimato, feita pelo backend, no cadastro, na troca e em "Criar nova senha", com o aviso "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra."; sem resposta do serviço, segue sem aviso; na troca, aviso quando a nova senha é igual à atual; na redefinição, aviso quando a nova senha é igual à anterior, conferida contra o hash gravado. No cadastro de cidadão, construído no PR de senhas: a consulta é feita só com a senha dentro da regra, 500 ms depois da última alteração do campo "Senha" ou, na hora, ao sair do campo; cada senha é consultada no máximo uma vez enquanto a tela está aberta, inclusive se a consulta falhou, e voltar a uma senha já consultada mostra o resultado guardado; o aviso é um balão fixo logo abaixo do campo, com seta para ele, acima da lista de regras, ligado ao campo por `aria-describedby` e no fluxo da página, e com ele o motivo do medidor não aparece (RF-01 / CA-19 e CA-20); no responsável do cadastro de organização, na fatia 2; na troca e na redefinição, com o mesmo comportamento, na fatia 6. Revisto pelo usuário em 2026-12-02, depois de testar o PR de senhas (antes, tudo na fatia 6, com o texto "Esta senha aparece em vazamentos de dados conhecidos. Você pode usá-la, mas é mais seguro escolher outra."); momento da consulta, balão e motivo oculto revistos por ele no mesmo dia, depois de novo teste (antes, consulta só ao sair do campo, sem guardar o resultado, e aviso abaixo do medidor) | RF-01, RF-03, RF-05, RF-29 | Decidida pelo usuário em 2026-12-02 |
| P-26 | Uma pessoa que não pertence ao público prioritário pode se inscrever? | Sim. O público prioritário indica para quem a oportunidade foi pensada e orienta a busca e o destaque (RF-17), mas não trava a inscrição: o sistema não coleta gênero e, por isso, não tem dado para conferir. A organização analisa essa inscrição como qualquer outra (Aceitar ou Recusar). | RF-17, RF-19, RF-24 | Decidida pelo usuário em 2026-12-07 |

# 01 — Visão do produto

Este documento diz qual problema o Tsugira resolve, para quem, com qual solução, a quais metas dos
Objetivos de Desenvolvimento Sustentável (ODS) ele se alinha e o que fica de fora. Ele também
guarda o checklist do edital, com a evidência de cada item. É a base dos requisitos em
[`02-requisitos.md`](02-requisitos.md).

**O nome.** Tsugira une *Tsugi*, do Kintsugi (a união e a reparação de fragmentos), e "Ra", de
Libra (o equilíbrio e a justiça): as rupturas são reconhecidas como parte da transformação, o que
liga as ODS 5 e 10. Slogan: "A reconstrução de uma sociedade mais justa." O significado completo
está no [ADR-028](decisoes/ADR-028-nome-tsugira.md) e na página "Sobre o nome"
([RF-28](02-requisitos.md#rf-28)).

## Problema

Adultos em situação de vulnerabilidade (baixa renda, desemprego, moradia em periferia, migração,
50 anos ou mais) não sabem onde encontrar os serviços e as oportunidades gratuitas a que têm
direito: emissão de documentos, orientação jurídica, qualificação profissional, inclusão digital
e apoio para empreender. A informação está espalhada em redes sociais, sites e boca a boca.

Do outro lado, organizações da sociedade civil, coletivos e órgãos públicos que oferecem esses
serviços não alcançam quem mais precisa deles.

**Natureza destas afirmações.** O problema está descrito de forma qualitativa, como foi aprovado
na proposta. São hipóteses a validar, não medições: este documento não traz estatísticas, porque
as páginas do IBGE consultadas para isso não puderam ser abertas na Fase 1 (o servidor recusou o
acesso). Nenhum número entra aqui sem fonte oficial conferida: o autor do projeto trará os dados
e, até lá, as três hipóteses continuam "a validar".

| Hipótese | Situação |
|---|---|
| H1. A informação sobre serviços gratuitos está dispersa e é difícil de encontrar | a validar |
| H2. Organizações pequenas têm pouco alcance junto ao público que atendem | a validar |
| H3. Reunir as oportunidades em um só lugar, com busca simples, aumenta o acesso | a validar |

## Solução

Um site responsivo com um **catálogo único de oportunidades gratuitas**, publicadas por
**organizações verificadas**. A pessoa busca por cidade, categoria e público prioritário e se
inscreve em poucos passos.

- A busca e o detalhe das oportunidades são públicos: não é preciso ter conta para consultar.
- Para se inscrever, a pessoa cria uma conta com poucos dados e precisa ter 18 anos ou mais.
- Toda organização passa por aprovação de um administrador antes de publicar. O público é
  vulnerável, e essa verificação é uma proteção contra golpes.
- "Público prioritário" é uma característica da oportunidade (por exemplo, "para mulheres"),
  nunca um dado coletado da pessoa.

A palavra "mapa", usada na proposta, tem sentido figurado: o sistema é uma lista pesquisável,
sem cartografia nem geolocalização (ver [Fora de escopo](#fora-de-escopo) e
[ADR-004](decisoes/ADR-004-catalogo-sem-mapa-geografico.md)).

## ODS e metas

O edital exige alinhamento a pelo menos uma das ODS 4, 5, 8 ou 10. O Tsugira tem a **ODS 10 como
principal** e a **ODS 5 como secundária**.

O texto das metas abaixo é o da tradução oficial publicada pela ONU Brasil, conferido em
2026-12-01 nas páginas indicadas. A versão em inglês, do Departamento de Assuntos Econômicos e
Sociais da ONU, foi consultada no mesmo dia para confirmar a numeração e o sentido.

### ODS 10 — Redução das desigualdades (principal)

Objetivo: "Reduzir a desigualdade dentro dos países e entre eles".
Fontes: <https://brasil.un.org/pt-br/sdgs/10> e <https://sdgs.un.org/goals/goal10>.

| Meta | Texto oficial | Como o Tsugira contribui | Requisitos |
|---|---|---|---|
| **10.2** | "Até 2030, empoderar e promover a inclusão social, econômica e política de todos, independentemente da idade, gênero, deficiência, raça, etnia, origem, religião, condição econômica ou outra" | Contribuição direta: reúne em um só lugar oportunidades gratuitas de documentação, orientação jurídica, qualificação, inclusão digital, empreendedorismo e emprego e renda, com busca por público prioritário | RF-15, RF-16, RF-19 |
| **10.3** | "Garantir a igualdade de oportunidades e reduzir as desigualdades de resultados, inclusive por meio da eliminação de leis, políticas e práticas discriminatórias e da promoção de legislação, políticas e ações adequadas a este respeito" | Contribuição direta na parte de "ações adequadas": dá a organizações pequenas o mesmo espaço de divulgação das grandes e torna pública a contagem de oportunidades por categoria e por público | RF-11, RF-15, RF-26 |

A meta 10.2 cita religião como um dos critérios de não discriminação. Isso é o texto da ONU: o
sistema não tem categoria nem oportunidade de tema religioso (RF-10).

### ODS 5 — Igualdade de gênero (secundária)

Objetivo: "Alcançar a igualdade de gênero e empoderar todas as mulheres e meninas".
Fontes: <https://brasil.un.org/pt-br/sdgs/5> e <https://sdgs.un.org/goals/goal5>.

| Meta | Texto oficial | Como o Tsugira contribui | Requisitos |
|---|---|---|---|
| **5.b** | "Aumentar o uso de tecnologias de base, em particular as tecnologias de informação e comunicação, para promover o empoderamento das mulheres" | Contribuição direta: filtro e destaque para oportunidades voltadas a mulheres (qualificação, empreendedorismo, orientação sobre direitos) | RF-15, RF-17 |
| **5.a** | "Realizar reformas para dar às mulheres direitos iguais aos recursos econômicos, bem como o acesso a propriedade e controle sobre a terra e outras formas de propriedade, serviços financeiros, herança e os recursos naturais, de acordo com as leis nacionais" | Só contribuição indireta, sem cumprir a meta: ela trata de reformas legais, que o Tsugira não faz; o sistema contribui com o acesso das mulheres a recursos econômicos por meio de oportunidades de geração de renda (empreendedorismo, emprego e renda) voltadas a elas | RF-17, RF-26 |

O objetivo 5 fala em "mulheres e meninas". O Tsugira atende apenas mulheres adultas: o cadastro
exige 18 anos ou mais (RF-02) e nenhuma oportunidade é voltada a menores.

## Público-alvo

| Público | Quem é | O que faz no sistema | Perfil |
|---|---|---|---|
| Pessoas atendidas | Pessoas com 18 anos ou mais em situação de vulnerabilidade social ou econômica | Buscam oportunidades e se inscrevem | `CIDADAO` |
| Organizações | Organizações da sociedade civil, coletivos e órgãos públicos que oferecem serviços gratuitos | Publicam oportunidades e respondem às inscrições | `ORGANIZACAO` |
| Administração | Equipe responsável pela plataforma | Verifica organizações, mantém as categorias e remove o que foge às regras | `ADMIN` |

Quem ainda não tem conta (visitante) consulta a busca, o detalhe das oportunidades, os
indicadores e as páginas "Sobre o nome", "Como funciona" e "Ajuda" (contato com a equipe, RF-32).

## Impacto esperado

- **Mais pessoas acessando serviços que já existem e são gratuitos**, porque a informação passa a
  estar em um só lugar, com busca por cidade, categoria e público prioritário.
- **Mais alcance para organizações pequenas**, que publicam sem custo e sem depender de alcance
  em rede social.
- **Mais segurança para um público vulnerável**, porque só organizações aprovadas publicam.
- **Transparência**: uma página pública mostra quantas oportunidades existem por categoria e por
  público prioritário (RF-26), incluindo as voltadas a mulheres.

O impacto é uma expectativa, não um resultado medido. Na entrega, o que se demonstra é o sistema
funcionando com dados de demonstração e a página de indicadores.

## Fora de escopo

**Por exigência do edital**

- Qualquer conteúdo de **saúde, esporte ou religião**: não existe como categoria nem como
  oportunidade (RF-10).
- Qualquer serviço **voltado a menores de 18 anos**: ninguém com menos de 18 se cadastra (RF-02)
  e nenhum público prioritário é de crianças ou adolescentes.

**Por decisão de privacidade**

- Coleta de dados sensíveis da pessoa (raça, gênero, deficiência, orientação sexual, renda) e de
  documentos, endereço ou telefone (RNF-04). A pessoa pode excluir a própria conta e os dados
  dela quando quiser (RF-27).

**Fora da primeira entrega**

- Mapa geográfico, geolocalização e busca por distância.
- Notificações por e-mail, SMS ou aplicativo de mensagens. O único e-mail que o sistema envia é o
  link para criar uma nova senha, que a pessoa pede em "Esqueci minha senha"
  ([RF-29](02-requisitos.md#rf-29)).
- Login por telefone ou por rede social.
- Envio de arquivos (imagens, comprovantes, documentos).
- Aprovação prévia de cada oportunidade: a moderação é feita depois da publicação (RF-18).
- Bloqueio automático de temas por palavra-chave: a moderação é humana.
- Mais de um usuário por organização.
- Tratamento especial de oportunidades `ONLINE` na busca por cidade: elas aparecem na cidade
  informada pela organização.
- Avaliações, comentários, conversa entre pessoa e organização, pagamentos e doações.
- Aplicativo nativo e outros idiomas além do português do Brasil.

## Checklist do edital

Requisitos inegociáveis. Cada item só está marcado (☑) com evidência verificável no repositório:
código, teste ou documento, com o caminho. Estado na Fase 7.

| # | Requisito | Atendido | Evidência |
|---|---|---|---|
| 1 | Alinhado a pelo menos uma destas ODS: 4, 5, 8 ou 10 | ☑ | Seção [ODS e metas](#ods-e-metas): ODS 10 (metas 10.2 e 10.3) e ODS 5 (meta 5.b; com a 5.a, só contribuição indireta pelo acesso das mulheres a recursos econômicos); [RF-15](02-requisitos.md#rf-15), [RF-17](02-requisitos.md#rf-17), [RF-26](02-requisitos.md#rf-26) |
| 2 | **Não** é voltado a menores de 18 anos (o cadastro valida idade mínima de 18) | ☑ | Validação no backend em [`UsuarioService`](../backend/src/main/java/br/com/tsugira/service/UsuarioService.java) (RS-34, [RF-02](02-requisitos.md#rf-02)); testes em [`UsuarioServiceTest`](../backend/src/test/java/br/com/tsugira/service/UsuarioServiceTest.java) (aceita quem completa 18 hoje, recusa quem completa amanhã) e em [`OrganizacaoControllerTest`](../backend/src/test/java/br/com/tsugira/controller/OrganizacaoControllerTest.java); datas extremas em [`EntradaHostilTest`](../backend/src/test/java/br/com/tsugira/controller/EntradaHostilTest.java) |
| 3 | **Não** trata de esporte, saúde ou religião | ☑ | As seis categorias iniciais em [`V2__inserir_categorias_iniciais.sql`](../backend/src/main/resources/db/migration/V2__inserir_categorias_iniciais.sql) não incluem nenhum desses temas; o aviso ao criar categoria está em [`JanelaDeCategoria.jsx`](../frontend/src/pages/AdminCategoriasPage/JanelaDeCategoria.jsx); a moderação que remove oportunidade fora do edital é [RF-08](02-requisitos.md#rf-08) e [RF-18](02-requisitos.md#rf-18) |
| 4 | Banco de dados **MySQL** estruturado, com tabelas relacionadas | ☑ | Migrações Flyway em [`db/migration`](../backend/src/main/resources/db/migration) (`V1__criar_tabelas.sql` e seguintes); diagrama em [`04-uml/er.md`](04-uml/er.md); [RNF-06](02-requisitos.md#rnf-06) |
| 5 | Backend: **API em Java**, funcional | ☑ | Código em [`backend/src/main/java`](../backend/src/main/java/br/com/tsugira); contrato em [`openapi.json`](openapi.json); testes e cobertura em [`07-testes.md`](07-testes.md); [RNF-06](02-requisitos.md#rnf-06) |
| 6 | Pelo menos **3 CRUDs completos** (criar, listar, atualizar, remover), todos operáveis pela interface | ☑ | [Os CRUDs exigidos pelo edital](02-requisitos.md#os-cruds-exigidos-pelo-edital): `Categoria` ([`AdminCategoriasPage`](../frontend/src/pages/AdminCategoriasPage)), `Oportunidade` ([`MinhasOportunidadesPage`](../frontend/src/pages/MinhasOportunidadesPage) e [`OportunidadeFormPage`](../frontend/src/pages/OportunidadeFormPage)) e `Inscricao` (criada no detalhe da oportunidade, [`InscricaoNoDetalhe`](../frontend/src/pages/OportunidadeDetalhePage/InscricaoNoDetalhe.jsx); listada, com a mensagem editada e cancelada em [`MinhasInscricoesPage`](../frontend/src/pages/MinhasInscricoesPage); status alterado pela organização em [`InscricoesOportunidadePage`](../frontend/src/pages/InscricoesOportunidadePage)); controllers e testes `CategoriaControllerTest`, `OportunidadeControllerTest` e `InscricaoControllerTest` em [`backend/src/test/.../controller`](../backend/src/test/java/br/com/tsugira/controller) |
| 7 | Frontend em **ReactJS**, **componentizado** (nenhuma página monolítica) | ☑ | [`frontend/src/pages`](../frontend/src/pages) (uma pasta por página, com subcomponentes e teste) e [`frontend/src/components`](../frontend/src/components); lista de componentes em [`04-uml/classes.md`](04-uml/classes.md#componentes-reutilizáveis); [RNF-06](02-requisitos.md#rnf-06) |
| 8 | A proposta deixa claro: problema, ODS, público-alvo e impacto esperado | ☑ | Seções [Problema](#problema), [ODS e metas](#ods-e-metas), [Público-alvo](#público-alvo) e [Impacto esperado](#impacto-esperado) deste documento |
| 9 | Site **responsivo** | ☑ | [RNF-01](02-requisitos.md#rnf-01) (360, 768 e 1280 px); capturas nas três larguras, por exemplo [360](img/ajustes-cadastro-360.png), [768](img/ajustes-cadastro-768.png) e [1280](img/ajustes-cadastro-1280.png) |

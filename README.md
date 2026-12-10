<h1 align="center"><img src="docs/img/tsugira-marca.svg" alt="Tsugira" width="408"></h1>

<p align="center"><strong>A reconstrução de uma sociedade mais justa.</strong></p>

**Tsugira** é um mapa único de oportunidades gratuitas (emissão de documentos, orientação jurídica,
qualificação profissional, inclusão digital, apoio para empreender, emprego e renda), publicadas por
organizações verificadas. Serve a adultos em situação de vulnerabilidade social ou econômica e é
o projeto final do **Programa Transforma Futuros**.

> **Site de demonstração:** <https://tsugira.netlify.app>, no ar durante a avaliação do projeto.
> **Todos os dados são fictícios: não cadastre dados reais nem conte com as vagas mostradas.** Os
> dados ficam em servidores fora do Brasil (Netlify e Northflank) e o e-mail de nova senha sai por
> uma caixa do Google. Para avaliar o projeto, siga o roteiro de
> [`docs/08-entrega.md`](docs/08-entrega.md).
>
> **Vídeo de demonstração:** <https://youtu.be/k5H6Dt8d4wc> (4 min 36 s, não listado no YouTube),
> gravado no site publicado. Ele mostra o uso completo: visitante, organização, administração
> (`ADMIN`) e cidadã.

## Problema

Adultos em situação de vulnerabilidade não sabem onde encontrar os serviços e as oportunidades
gratuitas a que têm direito, porque a informação está espalhada em redes sociais, sites e boca a
boca. Do outro lado, organizações pequenas, coletivos e órgãos públicos que oferecem esses
serviços não alcançam quem mais precisa. As hipóteses e o que ainda falta validar estão em
[`docs/01-visao.md`](docs/01-visao.md#problema).

## ODS

O Tsugira tem a **ODS 10 (Redução das Desigualdades)** como principal e a **ODS 5 (Igualdade de
Gênero)** como secundária. Texto das metas e fontes oficiais da ONU em
[`docs/01-visao.md`](docs/01-visao.md#ods-e-metas).

- **Meta 10.2** (inclusão social, econômica e política de todos): reúne em um só lugar as
  oportunidades gratuitas, com busca por cidade, categoria e público prioritário.
- **Meta 10.3** (igualdade de oportunidades): dá a organizações pequenas o mesmo espaço de
  divulgação das grandes e publica a contagem de oportunidades por categoria e por público.
- **Meta 5.b** (tecnologias de informação para empoderar as mulheres): filtro e destaque para
  oportunidades voltadas a mulheres.
- A meta 5.a trata de reformas legais, que o Tsugira não faz. O sistema só contribui com o acesso
  das mulheres a recursos econômicos por meio de oportunidades de geração de renda, sem cumprir a meta.

## Público-alvo

- **Pessoas atendidas** (`CIDADAO`): adultos, com 18 anos ou mais (validado no backend), que buscam
  oportunidades e se inscrevem.
- **Organizações** (`ORGANIZACAO`): sociedade civil, coletivos e órgãos públicos que publicam
  oportunidades gratuitas depois de aprovados.
- **Administração** (`ADMIN`): verifica as organizações e mantém as categorias.

O sistema não é voltado a menores de 18 anos e não trata de esporte, saúde nem religião.

## Impacto esperado

Mais pessoas chegando a serviços que já existem e são gratuitos; mais alcance para organizações
pequenas, sem custo; mais segurança para um público vulnerável, porque só organizações aprovadas
publicam; e transparência, com uma página pública de indicadores. É uma expectativa, não um
resultado medido ([`docs/01-visao.md`](docs/01-visao.md#impacto-esperado)).

## Funcionalidades

- Busca pública por texto, cidade (lista de municípios do IBGE), categoria e público prioritário,
  com detalhe da oportunidade, indicadores e a página "Ajuda", sem precisar de conta.
- Cadastro de cidadão e de organização, login com sessão em cookie `HttpOnly`, troca e
  redefinição de senha, exclusão da própria conta.
- Inscrição em oportunidades, com acompanhamento e cancelamento.
- Aprovação de organizações pelo `ADMIN`, com o que foi conferido e histórico das decisões.
- **Três CRUDs completos, todos operáveis pela interface** (detalhes em
  [`docs/02-requisitos.md`](docs/02-requisitos.md#os-cruds-exigidos-pelo-edital)):

| CRUD | Quem opera | Onde |
|---|---|---|
| `Categoria` | `ADMIN` | tela de categorias da administração |
| `Oportunidade` | organização aprovada, dona do registro | "Minhas oportunidades" e formulário |
| `Inscricao` | cidadã cria, lista, edita a mensagem e cancela; a organização lista e muda o status | detalhe da oportunidade, "Minhas inscrições" e "Ver inscrições" |

A API é documentada em [`docs/openapi.json`](docs/openapi.json), gerado do código.

## Capturas de tela

Site de demonstração, só com dados fictícios. Em cada linha, 360, 768 e 1280 px.

| Tela | 360 px | 768 px | 1280 px |
|---|---|---|---|
| Página inicial | [![Início em 360 px](docs/img/entrega-inicio-360.png)](docs/img/entrega-inicio-360.png) | [![Início em 768 px](docs/img/entrega-inicio-768.png)](docs/img/entrega-inicio-768.png) | [![Início em 1280 px](docs/img/entrega-inicio-1280.png)](docs/img/entrega-inicio-1280.png) |
| Busca (público "Mulheres") | [![Busca em 360 px](docs/img/entrega-busca-360.png)](docs/img/entrega-busca-360.png) | [![Busca em 768 px](docs/img/entrega-busca-768.png)](docs/img/entrega-busca-768.png) | [![Busca em 1280 px](docs/img/entrega-busca-1280.png)](docs/img/entrega-busca-1280.png) |
| Detalhe da oportunidade | [![Detalhe em 360 px](docs/img/entrega-detalhe-360.png)](docs/img/entrega-detalhe-360.png) | [![Detalhe em 768 px](docs/img/entrega-detalhe-768.png)](docs/img/entrega-detalhe-768.png) | [![Detalhe em 1280 px](docs/img/entrega-detalhe-1280.png)](docs/img/entrega-detalhe-1280.png) |
| Indicadores | [![Indicadores em 360 px](docs/img/entrega-indicadores-360.png)](docs/img/entrega-indicadores-360.png) | [![Indicadores em 768 px](docs/img/entrega-indicadores-768.png)](docs/img/entrega-indicadores-768.png) | [![Indicadores em 1280 px](docs/img/entrega-indicadores-1280.png)](docs/img/entrega-indicadores-1280.png) |
| Ajuda | [![Ajuda em 360 px](docs/img/entrega-ajuda-360.png)](docs/img/entrega-ajuda-360.png) | [![Ajuda em 768 px](docs/img/entrega-ajuda-768.png)](docs/img/entrega-ajuda-768.png) | [![Ajuda em 1280 px](docs/img/entrega-ajuda-1280.png)](docs/img/entrega-ajuda-1280.png) |

As telas de cada fatia, com cadastro, inscrição e administração, estão em [`docs/img/`](docs/img/).
O vídeo do `ADMIN` operando categorias e verificando organizações está em
[`docs/video/plano-b-admin.mp4`](docs/video/plano-b-admin.mp4).

## Arquitetura

O navegador roda o frontend React; ele fala só com a API Spring Boot, que é a única a tocar o
banco. Detalhes, camadas, endpoints e versões em [`docs/05-arquitetura.md`](docs/05-arquitetura.md).

```mermaid
flowchart LR
    nav["Navegador: React + Vite"] -- "HTTPS, JSON, cookie HttpOnly" --> api["API Spring Boot"]
    subgraph api_["Backend"]
        api --> seg["Spring Security: CORS, CSRF, JWT"]
        seg --> ctl["controller"] --> svc["service"] --> repo["repository: Spring Data JPA"]
    end
    repo -- "Flyway + JDBC" --> db[("MySQL 8")]
```

## Tecnologias

| Camada | Escolha |
|---|---|
| Backend | Java (nível de linguagem 21) e Spring Boot 4.2, Maven |
| Persistência e banco | Spring Data JPA, Flyway e MySQL 8, sem Docker ([ADR-002](docs/decisoes/ADR-002-mysql-local-sem-docker.md)) |
| Segurança | Spring Security, JWT em cookie `HttpOnly`, BCrypt, Bean Validation |
| Frontend | React e Vite, JavaScript, React Router, CSS Modules, mobile-first |
| Testes | JUnit 5, Mockito, MockMvc, JaCoCo; Vitest e Testing Library |
| CI e publicação | GitHub Actions; Netlify (frontend) e Northflank (API e MySQL) |

Versões exatas em [`docs/05-arquitetura.md`](docs/05-arquitetura.md#versões-fixadas).

## Estrutura do repositório

```
backend/    API em Java com Spring Boot: controller, service, repository, model e migrações Flyway
frontend/   interface em React: pages, components, services e estilos
db/         script que cria os bancos e o usuário da aplicação
docs/       visão, requisitos, segurança, diagramas, decisões, testes e capturas
scripts/    utilitários de desenvolvimento
.github/    integração contínua (CI) e modelo de pull request
```

## Como rodar localmente

Requer JDK 21 ou superior, Maven, Node.js 24 e MySQL 8 locais. Clone o repositório
(`git clone https://github.com/AndreLGDM/Tsugira.git`), copie `.env.example` para `.env`
e preencha (inclusive `DEMO_ATIVA=true` e `DEMO_SENHA`, para carregar os dados de demonstração).

1. **Banco** (o próprio usuário executa; a senha de `root` nunca é guardada): `mysql -u root -p -e "source db/criar-banco.sql"`. O script mostra a senha de `tsugira_app`, para o `.env`.
2. **Backend:** `cd backend; mvn spring-boot:run "-Dspring-boot.run.profiles=dev"` (porta 8080).
3. **Frontend:** `cd frontend; npm install; npm run dev` (abre em <http://localhost:5173>).

**Contas de demonstração** (só os e-mails; a senha é a `DEMO_SENHA` do `.env`): cidadã
`marina.demo@example.com`; organizações `responsavel.trilha.demo@example.com`,
`responsavel.rede.demo@example.com`, `responsavel.primeiropasso.demo@example.com` e
`responsavel.novorumo.demo@example.com`. A conta `ADMIN` é a que você definir no `ADMIN_EMAIL` do `.env`.
No site publicado, as senhas dessas contas não são públicas.

## Como rodar os testes

| Para | Comando |
|---|---|
| Backend: testes e cobertura (falha abaixo de 80 %) | `cd backend; mvn verify` |
| Frontend: testes | `cd frontend; npm test` |
| Frontend: lint e cobertura (falha abaixo de 70 %) | `cd frontend; npm run lint; npm run coverage` |

Os testes do backend usam o schema `tsugira_test`, recriado pelo Flyway. A estratégia está em
[`docs/07-testes.md`](docs/07-testes.md). O CI roda três jobs (backend, frontend e segurança) em
[`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Cobertura

Números da versão `v1.1.0`, copiados de [`docs/07-testes.md`](docs/07-testes.md):

| Parte | Testes | Linhas cobertas | Mínimo |
|---|---|---|---|
| Backend (`service` e `controller`, JaCoCo) | 2489, 0 falhas | 98,5 % | 80 % |
| Frontend (v8) | 2795 | 99,03 % | 70 % |

## Documentação

| Documento | Conteúdo |
|---|---|
| [`docs/01-visao.md`](docs/01-visao.md) | problema, ODS, público-alvo, impacto e checklist do edital |
| [`docs/02-requisitos.md`](docs/02-requisitos.md) | requisitos, histórias e critérios de aceitação |
| [`docs/03-seguranca.md`](docs/03-seguranca.md) | modelo de ameaças e requisitos de segurança |
| [`docs/04-uml/`](docs/04-uml/) | casos de uso, atividades, classes, sequência e ER |
| [`docs/05-arquitetura.md`](docs/05-arquitetura.md) | arquitetura, endpoints e backlog |
| [`docs/06-rastreabilidade.md`](docs/06-rastreabilidade.md) | requisito → caso de uso → endpoint → testes |
| [`docs/07-testes.md`](docs/07-testes.md) | estratégia de testes e cobertura |
| [`docs/08-entrega.md`](docs/08-entrega.md) | roteiros de demonstração e de apresentação |
| [`docs/09-publicacao.md`](docs/09-publicacao.md) | publicação de teste (Netlify e Northflank) |
| [`docs/openapi.json`](docs/openapi.json) | contrato OpenAPI da API, gerado e conferido por teste |
| [`docs/decisoes/`](docs/decisoes/) | registros de decisão (ADRs) |
| [`docs/cenarios/`](docs/cenarios/) | riscos antecipados antes de cada parte do sistema |
| [`docs/auditoria-fase-7.md`](docs/auditoria-fase-7.md) | verificação final antes da entrega |
| [`docs/notas-da-release-v1.1.0.md`](docs/notas-da-release-v1.1.0.md) | o que mudou na `v1.1.0` |
| [`docs/ESTADO.md`](docs/ESTADO.md) | acompanhamento interno do projeto |

## Como este projeto foi construído

1. **Segurança antes do código:** os requisitos de segurança (RS-xx) viram critérios de aceitação
   e testes.
2. **UML como contrato:** todo método público e toda chamada de API existe em um diagrama de
   sequência antes de ser implementado.
3. **TDD estrito:** o teste é visto falhar (commit `test:`) antes do código de produção (`feat:`).
4. **Código mínimo:** só o que o requisito pede, sem cortar validação, segurança ou
   acessibilidade.
5. **Portão de qualidade antes de cada PR:** testes e cobertura, diagramas conferidos contra o
   código, revisão de código, de segurança e de experiência.
6. **Decisões registradas:** cada escolha importante tem um ADR em
   [`docs/decisoes/`](docs/decisoes/).

## Próximos passos

Visão de produto para depois do curso. **Nada disto está implementado.**

- **Cliente:** uma secretaria estadual ou municipal (assistência social, trabalho ou direitos
  humanos), que usa o Tsugira para reunir e verificar as oportunidades da sua região.
- **Vários administradores por secretaria:** um principal cadastra e desativa os demais. Hoje
  existe uma única conta `ADMIN`.
- **Auditoria por funcionário:** cada decisão já registra quem decidiu, quando, o que foi
  conferido e a observação (RF-08, RS-15); com vários administradores, mostra o trabalho de cada um.
- **Separação dos dados por secretaria ou região.**

## Segurança

Para relatar uma vulnerabilidade, siga o [`SECURITY.md`](SECURITY.md); não abra uma issue pública.

## Licença

Copyright (C) 2026 André Luiz Gomes de Medeiros.

O código está sob a **GNU Affero General Public License v3.0** (`AGPL-3.0-only`); o texto completo
está em [`LICENSE`](LICENSE). Quem oferecer uma versão modificada como serviço na internet também
precisa disponibilizar o código dela.

**Nome e marca reservados:** o nome "Tsugira" e a marca (o logotipo do T com o traço dourado e o nome
TSUGI/RA com o fio dourado) não estão incluídos na licença. Quem distribuir uma versão modificada deve usar outro nome e outra
marca.

As fontes em [`frontend/public/fonts/`](frontend/public/fonts/) têm licença própria (OFL), no
mesmo diretório.

## Autor

**André Luiz Gomes de Medeiros** ([@AndreLGDM](https://github.com/AndreLGDM)). Projeto final do
Programa Transforma Futuros, 2026.

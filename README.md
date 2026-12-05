<h1 align="center"><img src="docs/img/tsugira-marca.svg" alt="Tsugira" width="408"></h1>

<p align="center"><strong>A reconstrução de uma sociedade mais justa.</strong></p>

Mapa único de oportunidades gratuitas — emissão de documentos, orientação jurídica, qualificação
profissional, inclusão digital, apoio para empreender — publicadas por organizações verificadas,
para adultos em situação de vulnerabilidade social ou econômica. Alinhado à **ODS 10 (Redução das
Desigualdades)** e, de forma secundária, à **ODS 5 (Igualdade de Gênero)**.

> **Situação:** em planejamento. Ainda não há código: o projeto é construído em fases, e nenhuma
> linha de código de produção é escrita antes de requisitos, segurança, UML e arquitetura estarem
> aprovados. O andamento está em [`docs/ESTADO.md`](docs/ESTADO.md). Este README é substituído
> pela versão de entrega na Fase 8.

## Site de demonstração

> **Aviso:** o endereço abaixo é um **site de demonstração**, no ar só durante a avaliação. As
> oportunidades e as contas são fictícias; não cadastre dados reais. Os dados ficam em servidores
> fora do Brasil (Netlify e Northflank) e o e-mail de nova senha sai por uma caixa do Google.

- **Endereço:** <https://tsugira.netlify.app>
- **Contrato da API (OpenAPI):** [`docs/openapi.json`](docs/openapi.json), gerado a partir do código; um teste falha no CI se o arquivo ficar diferente do contrato (regenerar: `cd backend; mvn test "-Dtest=ContratoOpenApiExportadoTest" "-Dopenapi.gravar=true"`). No site publicado o contrato não é servido (ADR-023).
- **Roteiro curto para o avaliador:** [`docs/08-entrega.md`](docs/08-entrega.md#roteiro-curto-para-o-avaliador).
- **Contas de demonstração** (só os e-mails; as senhas e a conta `ADMIN` vão pelo formulário de
  entrega, nunca no repositório): cidadã `marina.demo@example.com`; organizações
  `responsavel.trilha.demo@example.com`, `responsavel.rede.demo@example.com`,
  `responsavel.primeiropasso.demo@example.com` e `responsavel.novorumo.demo@example.com`.

## Processo de desenvolvimento

1. **Planejamento em fases antes do código:** visão, requisitos, segurança, UML e arquitetura são
   escritos e aprovados primeiro. Os requisitos de segurança viram critérios de aceitação e testes.
2. **Diagrama antes do método:** todo método público e toda chamada de API existe em um diagrama
   de sequência antes de ser implementado.
3. **TDD estrito:** o teste é escrito e visto falhar (commit `test:`, vermelho) antes do código de
   produção (commit `feat:`).
4. **Código mínimo:** só o que o requisito pede, sem cortar validação, segurança ou acessibilidade.
5. **Portão de qualidade antes de cada PR:** testes e cobertura, conferência dos diagramas contra o
   código, revisão de código, revisão de segurança por requisito (RS) e revisão de experiência
   pelas heurísticas de Nielsen.
6. **Uma branch e um PR por fase ou fatia**, com as decisões registradas em ADRs
   ([`docs/decisoes/`](docs/decisoes/)).

## Tecnologias previstas

Java + Spring Boot, Spring Data JPA, Flyway, MySQL 8, Spring Security com JWT · React + Vite,
React Router, CSS Modules · JUnit 5, Mockito, Vitest, Testing Library ·
GitHub Actions.

## Próximos passos

Visão de produto para depois do curso. **Nada disto está implementado nem planejado nas fases
atuais.**

- **Cliente:** uma secretaria estadual ou municipal (assistência social, trabalho ou direitos
  humanos), que usa o Tsugira para reunir e verificar as oportunidades da sua região.
- **Vários administradores por secretaria:** um administrador principal cadastra e desativa os
  demais. Hoje existe uma única conta `ADMIN`, criada na inicialização.
- **Auditoria das decisões por funcionário:** cada aprovação e rejeição já fica registrada com
  quem decidiu, quando, o que foi conferido e a observação (RF-08, RS-15). Com vários
  administradores, esse registro passa a mostrar o trabalho de cada funcionário.
- **Separação dos dados por secretaria ou região:** cada secretaria vê e analisa só as
  organizações e oportunidades do seu território.

## Documentação

| Documento | Conteúdo |
|---|---|
| [`docs/ESTADO.md`](docs/ESTADO.md) | onde o projeto está e o próximo passo |
| [`docs/01-visao.md`](docs/01-visao.md) | problema, ODS, público-alvo, impacto e checklist do edital |
| [`docs/02-requisitos.md`](docs/02-requisitos.md) | requisitos, histórias e critérios de aceitação |
| [`docs/03-seguranca.md`](docs/03-seguranca.md) | modelo de ameaças e requisitos de segurança |
| [`docs/04-uml/`](docs/04-uml/) | casos de uso, atividades, classes, sequência e ER |
| [`docs/05-arquitetura.md`](docs/05-arquitetura.md) | arquitetura, endpoints e backlog |
| [`docs/06-rastreabilidade.md`](docs/06-rastreabilidade.md) | requisito → caso de uso → endpoint → testes |
| [`docs/07-testes.md`](docs/07-testes.md) | estratégia de testes e cobertura |
| [`docs/08-entrega.md`](docs/08-entrega.md) | roteiro de demonstração |
| [`docs/09-publicacao.md`](docs/09-publicacao.md) | roteiro da publicação de teste (Netlify e Northflank) |
| [`docs/openapi.json`](docs/openapi.json) | contrato OpenAPI da API, gerado e conferido por teste |
| [`docs/decisoes/`](docs/decisoes/) | registros de decisão (ADRs) |

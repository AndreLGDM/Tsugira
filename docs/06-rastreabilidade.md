# 06 — Matriz de rastreabilidade

> **Situação:** iniciada na Fase 3 (2026-12-01); aguarda a aprovação do usuário. A coluna
> **Testes** é preenchida na Fase 5, com os testes que levam o identificador no nome. A Fase 4
> confere os endpoints contra `05-arquitetura.md`.

Uma linha por requisito funcional e uma por requisito de segurança, ligando o requisito ao caso
de uso, ao diagrama de sequência, ao endpoint e aos testes. Os requisitos estão em
[`02-requisitos.md`](02-requisitos.md) e [`03-seguranca.md`](03-seguranca.md); os casos de uso,
em [`04-uml/casos-de-uso.md`](04-uml/casos-de-uso.md); as classes e as rotas, em
[`04-uml/classes.md`](04-uml/classes.md).

Como ler:

- A coluna **Sequência** cita arquivos de [`04-uml/sequencia/`](04-uml/sequencia/README.md) só
  pelo número do caso de uso: `UC-15` é `UC-15-criar-oportunidade.md`. "Trecho comum" é
  [`transversal-cadeia-de-seguranca.md`](04-uml/sequencia/transversal-cadeia-de-seguranca.md).
- Um requisito sem teste na última coluna está **não atendido**, salvo os de segurança que
  `03-seguranca.md` marca como verificados só por CI ou revisão.
- Diagrama alterado: esta matriz muda no mesmo commit.

## Requisitos funcionais

| RF | UC | Sequência | Endpoint | Testes |
|---|---|---|---|---|
| RF-01 Cadastro de cidadão | UC-01 | UC-01 | `POST /api/usuarios` | a preencher |
| RF-02 Idade mínima de 18 anos | UC-01, UC-02 | UC-01, UC-02 | `POST /api/usuarios`, `POST /api/organizacoes` | a preencher |
| RF-03 Cadastro de organização | UC-02 | UC-02 | `POST /api/organizacoes` | a preencher |
| RF-04 Entrar e sair | UC-03, UC-04, UC-05 | UC-03, UC-04, UC-05 | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/usuarios/eu` | a preencher |
| RF-05 Consultar e editar os próprios dados | UC-05, UC-06, UC-07 | UC-05, UC-06, UC-07 | `GET /api/usuarios/eu`, `PUT /api/usuarios/eu`, `PUT /api/usuarios/eu/senha` | a preencher |
| RF-06 Acesso por perfil e por dono | todos os casos com endpoint | trecho comum; fluxos 401 e 403 de UC-05 a UC-08 e de UC-13 a UC-32 | os 32 endpoints | a preencher |
| RF-07 Perfil da própria organização | UC-13, UC-14 | UC-13, UC-14 | `GET /api/organizacoes/minha`, `PUT /api/organizacoes/minha` | a preencher |
| RF-08 Aprovar ou rejeitar organizações | UC-25, UC-26, UC-27 | UC-25, UC-26, UC-27 | `GET /api/organizacoes`, `POST /api/organizacoes/{id}/aprovacao`, `POST /api/organizacoes/{id}/rejeicao` | a preencher |
| RF-09 Gerenciar categorias (CRUD 1) | UC-09, UC-28, UC-29, UC-30 | UC-09, UC-28, UC-29, UC-30 | `GET /api/categorias`, `POST /api/categorias`, `PUT /api/categorias/{id}`, `DELETE /api/categorias/{id}` | a preencher |
| RF-10 Restrições de tema e de idade | UC-09, UC-15, UC-17, UC-18, UC-26, UC-27, UC-28, UC-29, UC-34 | os mesmos | CA-1: migração das categorias iniciais, lida por `GET /api/categorias`; CA-2 a CA-4: telas de UC-15, UC-17, UC-28 e UC-29; CA-5: conferência manual na Fase 7 | a preencher |
| RF-11 Criar oportunidade (CRUD 2) | UC-15 | UC-15 | `POST /api/oportunidades` | a preencher |
| RF-12 Listar as próprias oportunidades (CRUD 2) | UC-16 | UC-16 | `GET /api/organizacoes/minha/oportunidades` | a preencher |
| RF-13 Editar oportunidade (CRUD 2) | UC-17 | UC-17 | `PUT /api/oportunidades/{id}` | a preencher |
| RF-14 Remover oportunidade (CRUD 2) | UC-18 | UC-18 | `DELETE /api/oportunidades/{id}` | a preencher |
| RF-15 Busca pública com filtros | UC-10 | UC-10 | `GET /api/oportunidades` | a preencher |
| RF-16 Detalhe da oportunidade | UC-11, UC-22 | UC-11, UC-22 | `GET /api/oportunidades/{id}`, `GET /api/inscricoes/minhas?oportunidadeId=` | a preencher |
| RF-17 Destaque para mulheres | UC-10, UC-11 | UC-10, UC-11 | `GET /api/oportunidades?publicoPrioritario=MULHERES`, `GET /api/oportunidades/{id}` | a preencher |
| RF-18 Remover oportunidade fora das regras | UC-18 | UC-18 | `DELETE /api/oportunidades/{id}` | a preencher |
| RF-19 Inscrever-se (CRUD 3) | UC-21 | UC-21 | `POST /api/inscricoes` | a preencher |
| RF-20 Listar as próprias inscrições (CRUD 3) | UC-22 | UC-22 | `GET /api/inscricoes/minhas` | a preencher |
| RF-21 Editar a mensagem da inscrição (CRUD 3) | UC-23 | UC-23 | `PUT /api/inscricoes/{id}` | a preencher |
| RF-22 Cancelar inscrição (CRUD 3) | UC-24 | UC-24 | `DELETE /api/inscricoes/{id}` | a preencher |
| RF-23 Listar as inscrições de uma oportunidade (CRUD 3) | UC-19 | UC-19 | `GET /api/inscricoes?oportunidadeId=` | a preencher |
| RF-24 Alterar o status de uma inscrição (CRUD 3) | UC-20 | UC-20 | `PUT /api/inscricoes/{id}/status` | a preencher |
| RF-25 Listar, desativar e reativar usuários | UC-31, UC-32 | UC-31, UC-32 | `GET /api/usuarios`, `PUT /api/usuarios/{id}/situacao` | a preencher |
| RF-26 Indicadores públicos | UC-12 | UC-12 | `GET /api/indicadores` | a preencher |
| RF-27 Excluir a própria conta | UC-08 | UC-08 | `POST /api/usuarios/eu/exclusao` | a preencher |

Os três CRUDs do edital, operáveis pela interface:

| CRUD | Criar | Listar | Atualizar | Remover |
|---|---|---|---|---|
| 1 — `Categoria` | UC-28 | UC-09 | UC-29 | UC-30 |
| 2 — `Oportunidade` | UC-15 | UC-16, UC-10, UC-11 | UC-17 | UC-18 |
| 3 — `Inscricao` | UC-21 | UC-22, UC-19 | UC-23, UC-20 | UC-24 |

## Requisitos de segurança

"Todos" na coluna de endpoint significa os 32 endpoints do
[índice](04-uml/sequencia/README.md#índice).

| RS | UC | Sequência | Endpoint | Testes |
|---|---|---|---|---|
| RS-01 Senha só como hash BCrypt | UC-01, UC-02, UC-07, UC-33, UC-34 | os mesmos | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu/senha` | a preencher |
| RS-02 Política de senha | UC-01, UC-02, UC-07, UC-33, UC-34 | os mesmos | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu/senha` | a preencher |
| RS-03 Erro de login genérico | UC-03, UC-32 | UC-03, UC-32 | `POST /api/auth/login` | a preencher |
| RS-04 Limite de tentativas de senha | UC-03, UC-07, UC-08 | UC-03, UC-07, UC-08; diagrama 5 de `atividades.md` | `POST /api/auth/login`, `PUT /api/usuarios/eu/senha`, `POST /api/usuarios/eu/exclusao` | a preencher |
| RS-05 Token curto, assinado e sem dados pessoais | UC-03 | UC-03; trecho comum | `POST /api/auth/login`; validação em todas as rotas protegidas | a preencher |
| RS-06 Usuário conferido no banco a cada requisição | UC-05 a UC-08, UC-13 a UC-32 | trecho comum; fluxo 401 de cada caso | todas as rotas protegidas | a preencher |
| RS-07 Token só em cookie `HttpOnly` | UC-03, UC-04, UC-05, UC-08 | UC-03, UC-04, UC-05, UC-08; trecho comum | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/usuarios/eu`, `POST /api/usuarios/eu/exclusao` | a preencher |
| RS-08 Proteção CSRF ligada | todos os casos de escrita | trecho comum; UC-03, UC-04 | todo `POST`, `PUT` e `DELETE` | a preencher |
| RS-09 Tudo exige login, salvo a lista pública | todos | trecho comum; fluxo 401 de cada caso protegido | todos; públicos, como pares (verbo, padrão): UC-01 a UC-04, UC-09 a UC-12 e o `GET` do contrato OpenAPI (caminho a fixar na Fase 4) | a preencher |
| RS-10 Perfil conferido em cada operação | UC-08, UC-13 a UC-32 | trecho comum; fluxo 403 de cada caso | todas as rotas com perfil, inclusive `POST /api/usuarios/eu/exclusao` (só `CIDADAO` e `ORGANIZACAO`) | a preencher |
| RS-11 Dono do registro conferido no service | UC-05 a UC-08, UC-13, UC-14, UC-16 a UC-20, UC-22 a UC-24 | os mesmos | rotas de `/api/usuarios/eu`, `/api/organizacoes/minha`, `/api/oportunidades/{id}` (escrita) e `/api/inscricoes` | a preencher |
| RS-12 Campos de controle nunca vêm do cliente | UC-01, UC-02, UC-06, UC-14, UC-15, UC-17, UC-21, UC-23, UC-26, UC-27 | os mesmos | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu`, `PUT /api/organizacoes/minha`, `POST /api/oportunidades`, `PUT /api/oportunidades/{id}`, `POST /api/inscricoes`, `PUT /api/inscricoes/{id}` | a preencher |
| RS-13 Só organização aprovada publica e acessa inscrições | UC-15, UC-17, UC-19, UC-20 | os mesmos | `POST /api/oportunidades`, `PUT /api/oportunidades/{id}`, `GET /api/inscricoes?oportunidadeId=`, `PUT /api/inscricoes/{id}/status` | a preencher |
| RS-14 Organização não aprovada fora das respostas públicas | UC-10, UC-11, UC-12, UC-21, UC-27 | os mesmos | `GET /api/oportunidades`, `GET /api/oportunidades/{id}`, `GET /api/indicadores`, `POST /api/inscricoes` | a preencher |
| RS-15 Só o `ADMIN` decide o status; decisões registradas | UC-14, UC-26, UC-27 | os mesmos | `POST /api/organizacoes/{id}/aprovacao`, `POST /api/organizacoes/{id}/rejeicao`, `PUT /api/organizacoes/minha` | a preencher |
| RS-16 Toda entrada validada no backend | todos os casos com entrada | fluxo 400 de cada caso | todos os que recebem corpo ou parâmetro | a preencher |
| RS-17 Validação espelhada nos formulários | UC-01, UC-02, UC-03, UC-06, UC-07, UC-08, UC-14, UC-15, UC-17, UC-21, UC-23, UC-27, UC-28, UC-29 | UC-01 (desenhado); `README.md` de `sequencia/` para os demais | nenhum: a tela não chama a API | a preencher |
| RS-18 Só consultas parametrizadas | todos os casos com banco | UC-10 e a seção Repositories de `classes.md` | todos | a preencher |
| RS-19 Banco com usuário de privilégio mínimo | — | — | nenhum (conexão do backend; `db/criar-banco.sql`) | a preencher |
| RS-20 Nenhum HTML vindo de dados | UC-09, UC-10, UC-11, UC-19, UC-22, UC-25, UC-27, UC-28 | os mesmos | nenhum próprio: é regra de exibição no frontend | a preencher |
| RS-21 Links externos só `https` | UC-02, UC-11, UC-14, UC-15, UC-17, UC-25 | os mesmos | `POST /api/organizacoes`, `PUT /api/organizacoes/minha`, `POST /api/oportunidades`, `PUT /api/oportunidades/{id}` | a preencher |
| RS-22 Respostas só com o necessário | UC-01, UC-02, UC-03, UC-05, UC-06, UC-10, UC-11, UC-12, UC-13, UC-19, UC-25, UC-31 | os mesmos; seção DTOs de saída de `classes.md` | todos; a data de nascimento só volta em `GET` e `PUT /api/usuarios/eu` | a preencher |
| RS-23 Erros sem detalhe interno | todos | trecho comum; UC-01, UC-02 e UC-21 (unicidade vira 409) | todos | a preencher |
| RS-24 Mesmo host; CORS com uma origem | todos | trecho comum | todos | a preencher |
| RS-25 Cabeçalhos de segurança padrão | todos | trecho comum | todos | a preencher |
| RS-26 Paginação com tamanho máximo e `sort` do cliente ignorado | UC-10, UC-16, UC-19, UC-22, UC-25, UC-31 | os mesmos; regra de paginação de `classes.md` | `GET /api/oportunidades`, `GET /api/organizacoes/minha/oportunidades`, `GET /api/inscricoes?oportunidadeId=`, `GET /api/inscricoes/minhas`, `GET /api/organizacoes`, `GET /api/usuarios` | a preencher |
| RS-27 Segredos só por variável de ambiente | UC-33, UC-34 | UC-33, UC-34 | nenhum (inicialização e CI) | a preencher |
| RS-28 Dependências vigiadas no CI | — | — | nenhum (CI; sem teste de código) | CI e revisão |
| RS-29 `ADMIN` e demonstração sem senha no repositório | UC-33, UC-34 | UC-33, UC-34 | nenhum (inicialização) | a preencher |
| RS-30 Coleta mínima de dados pessoais | UC-01, UC-02, UC-21 | os mesmos; `er.md` | `POST /api/usuarios`, `POST /api/organizacoes`, `POST /api/inscricoes` | a preencher |
| RS-31 Consentimento no cadastro | UC-01, UC-02, UC-21 | UC-01, UC-02; UC-21 (aviso do formulário, RF-19 / CA-9) | `POST /api/usuarios`, `POST /api/organizacoes`; o aviso do UC-21 é só de tela | a preencher |
| RS-32 A pessoa corrige e exclui os próprios dados | UC-06, UC-07, UC-08 | UC-06, UC-07, UC-08 | `PUT /api/usuarios/eu`, `PUT /api/usuarios/eu/senha`, `POST /api/usuarios/eu/exclusao` | a preencher |
| RS-33 Nenhum dado pessoal em log nem em URL | UC-01, UC-02, UC-03, UC-07, UC-08, UC-21 | os mesmos | todos: nenhuma rota leva dado pessoal no caminho nem na consulta | a preencher |
| RS-34 Idade mínima validada no backend | UC-01, UC-02, UC-06 | UC-01, UC-02, UC-06; diagrama 1 de `atividades.md` | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu` | a preencher |
| RS-35 Nome da organização não muda depois da aprovação | UC-13, UC-14 | UC-13, UC-14; diagrama 2 de `atividades.md` | `PUT /api/organizacoes/minha` | a preencher |

## Requisitos não funcionais com caso de uso

| RNF | UC | Sequência | Endpoint | Testes |
|---|---|---|---|---|
| RNF-08 Dados de demonstração | UC-33, UC-34 | UC-33, UC-34 | nenhum (inicialização) | a preencher |

Os demais RNF não têm caso de uso próprio: RNF-01 a RNF-03 são verificados nas telas (Fases 5 e
6), RNF-04 e RNF-05 pelos RS acima, RNF-06 por este conjunto de diagramas e pela Fase 4, e
RNF-07 pela integração contínua.

## Critérios acrescentados ou alterados na Fase 3

Decisões do usuário sobre as perguntas da Fase 3, já refletidas nos diagramas:

| Critério | O que diz | Onde está nos diagramas |
|---|---|---|
| RF-27 / CA-7 | o `ADMIN` que tenta excluir a própria conta recebe 403 | UC-08: a rota só aceita `CIDADAO` e `ORGANIZACAO` (RS-10) |
| RF-03 / CA-6 | `perfil` no topo do corpo ou em `responsavel` responde 400 | UC-02; `CadastroOrganizacaoRequest` em `classes.md`; ADR-015 |
| RF-01 / CA-1, RF-03 / CA-1, RF-04 / CA-1 | as respostas de cadastro e de login não trazem a data de nascimento | UC-01, UC-02, UC-03; `UsuarioResumoResponse` em `classes.md` (RS-22) |
| RF-19 / CA-9 | aviso "A organização verá seu nome, seu e-mail e esta mensagem." | UC-21 (RS-31) |
| RF-23 / CA-5 | listar inscrições de oportunidade removida responde 404 | UC-19 |
| RF-24 / CA-8 | alterar o status de inscrição de oportunidade removida responde 404 | UC-20 |
| RF-21 / CA-6 | editar a mensagem de inscrição inexistente responde 404 | UC-23 |
| RF-25 / CA-6 | desativar ou reativar usuário inexistente responde 404 | UC-32 |
| RS-26 | o `sort` do cliente é ignorado | regra de paginação de `classes.md`; UC-10, UC-16, UC-19, UC-22, UC-25, UC-31 |
| RR-14 (risco aceito) | corrida entre duas aceitações no limite de vagas | ADR-019; UC-17, UC-20 |

## Conferência de consistência da Fase 3

Feita em 2026-12-01, antes da entrega:

- Todo RF (27) tem pelo menos um caso de uso; todo RS (35) tem linha, e só RS-19 e RS-28 não têm
  caso de uso, porque são de banco e de CI.
- Todo caso de uso (34) tem um arquivo de sequência.
- Todo endpoint (32) aparece em um caso de uso, na tabela de rotas de `classes.md` e na tabela de
  chamadas do frontend.
- Toda tabela de `er.md` (6) corresponde a uma entidade de `classes.md`.

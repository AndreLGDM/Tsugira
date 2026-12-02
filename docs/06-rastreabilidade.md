# 06 — Matriz de rastreabilidade

> **Situação:** iniciada na Fase 3 e completada na Fase 4 (2026-12-01), com a fatia e os testes
> planejados de cada linha; aguarda a aprovação do usuário. Na Fase 5, cada fatia confere esta
> matriz no `/gate`: o arquivo de teste citado precisa existir e conter o identificador. Em
> 2026-12-02, no PR do nome ([ADR-028](decisoes/ADR-028-nome-tsugira.md)), entraram o RF-28 e o
> UC-35. No PR da identidade visual, no mesmo dia, o RF-28 foi revisto e entrou o RNF-09. No PR
> do logo, ainda no mesmo dia, o RF-28 / CA-1 passou a pedir a rachadura entre "TSUGI" e "RA" e
> entrou o RF-01 / CA-9.

Esta matriz liga cada requisito ao caso de uso, ao diagrama de sequência, ao endpoint, à fatia em
que é construído e aos testes que o comprovam. Tem uma linha por requisito funcional, uma por
critério de aceitação, uma por requisito de segurança, uma para o RNF-08 e uma para o RNF-09. Os requisitos estão em
[`02-requisitos.md`](02-requisitos.md) e [`03-seguranca.md`](03-seguranca.md); os casos de uso,
em [`04-uml/casos-de-uso.md`](04-uml/casos-de-uso.md); as classes e as rotas, em
[`04-uml/classes.md`](04-uml/classes.md); as fatias e a lista de endpoints, em
[`05-arquitetura.md`](05-arquitetura.md).

## Como ler

- A coluna **Sequência** cita arquivos de [`04-uml/sequencia/`](04-uml/sequencia/README.md) só
  pelo número do caso de uso: `UC-15` é `UC-15-criar-oportunidade.md`. "Trecho comum" é
  [`transversal-cadeia-de-seguranca.md`](04-uml/sequencia/transversal-cadeia-de-seguranca.md).
- A coluna **Fatia** é a fatia vertical do
  [backlog](05-arquitetura.md#backlog-de-fatias-verticais) em que o requisito fica pronto. Quando
  há duas, a primeira constrói e a segunda completa a comprovação. "PR do nome" é o PR que
  trocou o nome do projeto para Tsugira, depois da fatia 1 e fora das seis fatias. "PR da
  identidade visual" é o PR seguinte, só de frontend e também fora das seis fatias.
- A coluna **Testes** traz os testes **planejados**: o nome da classe ou do arquivo de teste. O
  identificador do requisito vai no nome do teste, como manda a skill `tdd-cycle`: no backend, no
  `@DisplayName` (`"RF-19 / CA-2: responde 409 quando a pessoa já está inscrita"`); no frontend,
  no `it(...)`. Um teste que comprova um critério e um RS leva os dois identificadores. Para os
  RS, o texto do nome é o da seção "Verificação" de cada requisito em `03-seguranca.md`.
- Um requisito sem teste está **não atendido**, salvo os que esta matriz marca como verificados
  só por CI, revisão ou conferência manual, sempre com o motivo.
- Diagrama alterado: esta matriz muda no mesmo commit.

Onde fica cada teste e o que ele exercita:

| Camada | Classe ou arquivo | O que exercita |
|---|---|---|
| Service | `<Classe>ServiceTest`, em `backend/src/test/java/br/com/tsugira/service/` | uma classe de service, com JUnit 5 e Mockito; repositories simulados |
| Controller | `<Classe>ControllerTest`, `SecurityConfigTest` e `ApiExceptionHandlerTest`, em `.../controller/` e `.../config/` | a aplicação inteira pelo MockMvc: cadeia de segurança, controller, service, repository e o schema `tsugira_test` |
| Repository | `<Classe>RepositoryTest`, em `.../repository/` | a consulta no MySQL real, schema `tsugira_test` |
| Inicialização | `AdminInicializadorTest`, `DemoInicializadorTest` e `SecurityConfigInicializacaoTest`, em `.../config/` | o contexto do Spring subindo (ou recusando subir) com cada configuração |
| Cliente HTTP | `frontend/src/services/apiClient.test.js` | o `apiClient`, com a rede simulada |
| Componente | `<Componente>.test.jsx`, na pasta do componente | um componente reutilizável, por comportamento |
| Página | `<Pagina>.test.jsx`, na pasta da página; `App.test.jsx` e `SessaoProvider.test.jsx`, em `frontend/src/` | uma tela, com os serviços simulados: carregando, vazio, erro, sucesso e rota protegida |
| Lint | `npm run lint` | regras do ESLint que o RS-07, o RS-20 e o RS-33 pedem |
| CI | job `seguranca` de `.github/workflows/ci.yml` | segredos e dependências |
| Revisão | `security-reviewer` no `/gate` | só onde não cabe teste |

Os testes de controller exercitam a aplicação inteira, e não o controller isolado, porque os
critérios de aceitação e os testes que `03-seguranca.md` atribui a essa camada atravessam mais
de uma requisição: cadastrar e depois entrar, rejeitar a organização e depois buscar. Toda regra
de negócio dos services continua com teste de unidade em JUnit 5 + Mockito, sem banco (decisão do
usuário na Fase 4).

## Requisitos funcionais

| RF | UC | Sequência | Endpoint | Fatia | Testes planejados |
|---|---|---|---|---|---|
| RF-01 Cadastro de cidadão | UC-01 | UC-01 | `POST /api/usuarios` | 1 | `UsuarioServiceTest`, `UsuarioControllerTest`, `UsuarioRepositoryTest`; `CadastroCidadaoPage.test.jsx` |
| RF-02 Idade mínima de 18 anos | UC-01, UC-02 | UC-01, UC-02 | `POST /api/usuarios`, `POST /api/organizacoes` | 1, 2 | `UsuarioServiceTest`, `UsuarioControllerTest`, `OrganizacaoServiceTest`, `OrganizacaoControllerTest`; `CadastroCidadaoPage.test.jsx`, `CadastroOrganizacaoPage.test.jsx` |
| RF-03 Cadastro de organização | UC-02 | UC-02 | `POST /api/organizacoes` | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`; `CadastroOrganizacaoPage.test.jsx` |
| RF-04 Entrar e sair | UC-03, UC-04, UC-05 | UC-03, UC-04, UC-05 | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/usuarios/eu` | 1 | `AuthServiceTest`, `TentativaLoginServiceTest`, `AuthControllerTest`; `LoginPage.test.jsx`, `Navbar.test.jsx`, `SessaoProvider.test.jsx`, `App.test.jsx` |
| RF-05 Consultar e editar os próprios dados | UC-05, UC-06, UC-07 | UC-05, UC-06, UC-07 | `GET /api/usuarios/eu`, `PUT /api/usuarios/eu`, `PUT /api/usuarios/eu/senha` | 1 (a consulta pela API), 6 | `UsuarioServiceTest`, `UsuarioControllerTest`; `MeusDadosPage.test.jsx`, `SessaoProvider.test.jsx` |
| RF-06 Acesso por perfil e por dono | todos os casos com endpoint | trecho comum; fluxos 401 e 403 de UC-05 a UC-08 e de UC-13 a UC-32 | os 32 endpoints | 1 a 6 | `SecurityConfigTest` e os casos 401 e 403 de cada `<Classe>ControllerTest`; `OportunidadeServiceTest`, `InscricaoServiceTest`; `ProtectedRoute.test.jsx`, `Navbar.test.jsx`, `App.test.jsx` |
| RF-07 Perfil da própria organização | UC-13, UC-14 | UC-13, UC-14 | `GET /api/organizacoes/minha`, `PUT /api/organizacoes/minha` | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`; `MinhaOrganizacaoPage.test.jsx` |
| RF-08 Aprovar ou rejeitar organizações | UC-25, UC-26, UC-27 | UC-25, UC-26, UC-27 | `GET /api/organizacoes`, `POST /api/organizacoes/{id}/aprovacao`, `POST /api/organizacoes/{id}/rejeicao` | 2; CA-5 na 4 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`, `OrganizacaoRepositoryTest`, `OportunidadeControllerTest`; `AdminOrganizacoesPage.test.jsx` |
| RF-09 Gerenciar categorias (CRUD 1) | UC-09, UC-28, UC-29, UC-30 | UC-09, UC-28, UC-29, UC-30 | `GET /api/categorias`, `POST /api/categorias`, `PUT /api/categorias/{id}`, `DELETE /api/categorias/{id}` | 3 | `CategoriaServiceTest`, `CategoriaControllerTest`, `CategoriaRepositoryTest`; `AdminCategoriasPage.test.jsx`, `BuscaPage.test.jsx` |
| RF-10 Restrições de tema e de idade | UC-09, UC-15, UC-17, UC-18, UC-26, UC-27, UC-28, UC-29, UC-34 | os mesmos | CA-1: migração das categorias iniciais, lida por `GET /api/categorias`; CA-2 a CA-4: telas de UC-15, UC-17, UC-28 e UC-29; CA-5: conferência manual na Fase 7 | 3, 4; CA-5 na Fase 7 | `CategoriaRepositoryTest`; `AdminCategoriasPage.test.jsx`, `OportunidadeFormPage.test.jsx`, `BuscaPage.test.jsx` |
| RF-11 Criar oportunidade (CRUD 2) | UC-15 | UC-15 | `POST /api/oportunidades` | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest`; `OportunidadeFormPage.test.jsx` |
| RF-12 Listar as próprias oportunidades (CRUD 2) | UC-16 | UC-16 | `GET /api/organizacoes/minha/oportunidades` | 4 | `OportunidadeServiceTest`, `OrganizacaoControllerTest`, `OportunidadeRepositoryTest`; `MinhasOportunidadesPage.test.jsx` |
| RF-13 Editar oportunidade (CRUD 2) | UC-17 | UC-17 | `PUT /api/oportunidades/{id}` | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest`; `OportunidadeFormPage.test.jsx` |
| RF-14 Remover oportunidade (CRUD 2) | UC-18 | UC-18 | `DELETE /api/oportunidades/{id}` | 4; o aviso de CA-2 na 5 | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `InscricaoControllerTest`; `MinhasOportunidadesPage.test.jsx`, `MinhasInscricoesPage.test.jsx` |
| RF-15 Busca pública com filtros | UC-10 | UC-10 | `GET /api/oportunidades` | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `OportunidadeRepositoryTest`; `BuscaPage.test.jsx` |
| RF-16 Detalhe da oportunidade | UC-11, UC-22 | UC-11, UC-22 | `GET /api/oportunidades/{id}`, `GET /api/inscricoes/minhas?oportunidadeId=` | 4; CA-2 e CA-3 na 5 | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `InscricaoControllerTest`; `OportunidadeDetalhePage.test.jsx` |
| RF-17 Destaque para mulheres | UC-10, UC-11 | UC-10, UC-11 | `GET /api/oportunidades?publicoPrioritario=MULHERES`, `GET /api/oportunidades/{id}` | 4 | `OportunidadeControllerTest`; `BuscaPage.test.jsx`, `OportunidadeDetalhePage.test.jsx`, `HomePage.test.jsx` |
| RF-18 Remover oportunidade fora das regras | UC-18 | UC-18 | `DELETE /api/oportunidades/{id}` | 4; o aviso de CA-1 na 5 | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `InscricaoControllerTest`; `OportunidadeDetalhePage.test.jsx` |
| RF-19 Inscrever-se (CRUD 3) | UC-21 | UC-21 | `POST /api/inscricoes` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`, `InscricaoRepositoryTest`; `OportunidadeDetalhePage.test.jsx` |
| RF-20 Listar as próprias inscrições (CRUD 3) | UC-22 | UC-22 | `GET /api/inscricoes/minhas` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`, `InscricaoRepositoryTest`; `MinhasInscricoesPage.test.jsx` |
| RF-21 Editar a mensagem da inscrição (CRUD 3) | UC-23 | UC-23 | `PUT /api/inscricoes/{id}` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`; `MinhasInscricoesPage.test.jsx` |
| RF-22 Cancelar inscrição (CRUD 3) | UC-24 | UC-24 | `DELETE /api/inscricoes/{id}` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`; `MinhasInscricoesPage.test.jsx` |
| RF-23 Listar as inscrições de uma oportunidade (CRUD 3) | UC-19 | UC-19 | `GET /api/inscricoes?oportunidadeId=` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`, `InscricaoRepositoryTest`; `InscricoesOportunidadePage.test.jsx` |
| RF-24 Alterar o status de uma inscrição (CRUD 3) | UC-20 | UC-20 | `PUT /api/inscricoes/{id}/status` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`; `InscricoesOportunidadePage.test.jsx`, `MinhasInscricoesPage.test.jsx` |
| RF-25 Listar, desativar e reativar usuários | UC-31, UC-32 | UC-31, UC-32 | `GET /api/usuarios`, `PUT /api/usuarios/{id}/situacao` | 6 | `UsuarioServiceTest`, `UsuarioControllerTest`; `AdminUsuariosPage.test.jsx` |
| RF-26 Indicadores públicos | UC-12 | UC-12 | `GET /api/indicadores` | 6 | `OportunidadeServiceTest`, `OportunidadeRepositoryTest`, `IndicadorControllerTest`; `IndicadoresPage.test.jsx` |
| RF-27 Excluir a própria conta | UC-08 | UC-08 | `POST /api/usuarios/eu/exclusao` | 6 | `UsuarioServiceTest`, `UsuarioControllerTest`, `UsuarioRepositoryTest`, `InscricaoRepositoryTest`, `OportunidadeRepositoryTest`, `OrganizacaoRepositoryTest`; `MeusDadosPage.test.jsx` |
| RF-28 Identidade do Tsugira e página "Sobre o nome" | UC-35 | UC-35 | nenhum: telas `SobreONomePage`, `Navbar`, `Footer`, `HomePage` e `App` e componentes `Marca` e `FraseDestaque`, sem chamada de API nova | PR do nome; a marca TSUGIRA e o texto novo, no PR da identidade visual; os trechos "TSUGI" e "RA", no PR do logo | `SobreONomePage.test.jsx`, `Navbar.test.jsx`, `Footer.test.jsx`, `HomePage.test.jsx`, `App.test.jsx`, `Marca.test.jsx`, `FraseDestaque.test.jsx` |

Os três CRUDs do edital, operáveis pela interface:

| CRUD | Criar | Listar | Atualizar | Remover | Fatia |
|---|---|---|---|---|---|
| 1 — `Categoria` | UC-28 | UC-09 | UC-29 | UC-30 | 3 |
| 2 — `Oportunidade` | UC-15 | UC-16, UC-10, UC-11 | UC-17 | UC-18 | 4 |
| 3 — `Inscricao` | UC-21 | UC-22, UC-19 | UC-23, UC-20 | UC-24 | 5 |

## Testes planejados por critério de aceitação

Uma linha para cada um dos 168 critérios de [`02-requisitos.md`](02-requisitos.md): os 164 dos
requisitos funcionais e os 4 do RNF-09. O teste leva
o identificador do critério no nome. "—" na coluna de uma camada quer dizer que o critério não
tem parte naquela camada. A validação espelhada dos formulários, que não é critério de nenhum
RF, é comprovada pelos testes do RS-17.

### Conta e acesso

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-01 / CA-1 | cadastro válido: 201, perfil `CIDADAO`, resposta sem senha nem data de nascimento | 1 | `UsuarioServiceTest`, `UsuarioControllerTest` | `CadastroCidadaoPage.test.jsx` |
| RF-01 / CA-2 | e-mail já cadastrado: 409 | 1 | `UsuarioServiceTest`, `UsuarioControllerTest`, `UsuarioRepositoryTest` | `CadastroCidadaoPage.test.jsx` |
| RF-01 / CA-3 | três campos inválidos: 400 com `campos`, mensagem ao lado de cada campo | 1 | `UsuarioControllerTest` | `CadastroCidadaoPage.test.jsx` |
| RF-01 / CA-4 | `perfil` no corpo: 400, nada criado | 1 | `UsuarioControllerTest` | — |
| RF-01 / CA-5 | sem o aceite: 400 com a mensagem | 1 | `UsuarioControllerTest` | — |
| RF-01 / CA-6 | aviso de privacidade e caixa desmarcada; sem o aceite a API não é chamada | 1 | — | `CadastroCidadaoPage.test.jsx` |
| RF-01 / CA-7 | senhas fora da política: 400; `abcdefg1`: 201 | 1 | `UsuarioControllerTest` | — |
| RF-01 / CA-8 | e-mail com acento ou com 255 caracteres: 400 | 1 | `UsuarioControllerTest` | — |
| RF-01 / CA-9 | dica do campo de senha exata, "Mínimo de 8 caracteres, com letras e números", sem citar 72 bytes; senha de 73 caracteres: "A senha é longa demais. Use uma senha menor." ao lado do campo, e a API não é chamada | PR do logo | — (o 400 do backend para a senha longa é o do CA-7) | `CadastroCidadaoPage.test.jsx` |
| RF-02 / CA-1 | completa 18 anos hoje: 201 | 1 | `UsuarioServiceTest`, `UsuarioControllerTest` | — |
| RF-02 / CA-2 | completa 18 anos amanhã: 400 com a mensagem | 1 | `UsuarioServiceTest`, `UsuarioControllerTest` | — |
| RF-02 / CA-3 | sem data de nascimento: 400 | 1 | `UsuarioControllerTest` | — |
| RF-02 / CA-4 | data futura: 400 | 1 | `UsuarioServiceTest`, `UsuarioControllerTest` | — |
| RF-02 / CA-5 | responsável menor de 18: 400, sem usuário nem organização | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | — |
| RF-02 / CA-6 | a tela mostra a mensagem de idade | 1 | — | `CadastroCidadaoPage.test.jsx`; na fatia 2, `CadastroOrganizacaoPage.test.jsx` |
| RF-03 / CA-1 | cadastro válido: 201, `ORGANIZACAO`, `PENDENTE`, sem dado do responsável | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | `CadastroOrganizacaoPage.test.jsx` |
| RF-03 / CA-2 | descrição curta e UF inválida: 400 nos dois campos | 2 | `OrganizacaoControllerTest` | — |
| RF-03 / CA-3 | link que não é `https`: 400 com a mensagem | 2 | `OrganizacaoControllerTest` | — |
| RF-03 / CA-4 | e-mail já cadastrado: 409, nenhuma organização | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | — |
| RF-03 / CA-5 | sem o aceite: 400 | 2 | `OrganizacaoControllerTest` | — |
| RF-03 / CA-6 | `perfil` no topo do corpo ou em `responsavel`: 400 | 2 | `OrganizacaoControllerTest` | — |
| RF-04 / CA-1 | login: 200, sem senha nem data; menu do perfil | 1 | `AuthServiceTest`, `AuthControllerTest` | `LoginPage.test.jsx`, `Navbar.test.jsx` |
| RF-04 / CA-2 | senha errada: 401 e "E-mail ou senha inválidos." | 1 | `AuthServiceTest`, `AuthControllerTest` | `LoginPage.test.jsx` |
| RF-04 / CA-3 | e-mail sem conta: o mesmo 401 | 1 | `AuthControllerTest` | — |
| RF-04 / CA-4 | conta desativada: 401 | 1 | `AuthControllerTest` | — |
| RF-04 / CA-5 | sair: página inicial sem o menu; página protegida leva ao login | 1 | `AuthControllerTest` | `Navbar.test.jsx`, `SessaoProvider.test.jsx`, `App.test.jsx` |
| RF-04 / CA-6 | sexta tentativa: 429; 15 minutos depois, 200 | 1 | `TentativaLoginServiceTest`, `AuthServiceTest`, `AuthControllerTest` | `LoginPage.test.jsx` |
| RF-05 / CA-1 | "Meus dados": 200 com nome, e-mail, data e perfil, sem senha | 6 (a API, na 1) | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-2 | alterar o nome: 200 e "Dados atualizados." | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-3 | trocar a senha: a nova entra, a antiga recebe 401 | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-4 | senha atual errada: 400, a senha não muda | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-5 | `email` e `dataNascimento` não mudam; na tela, somente leitura | 6 | `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-6 | visitante pede os próprios dados: 401 | 1 | `UsuarioControllerTest` | `SessaoProvider.test.jsx` |
| RF-06 / CA-1 | visitante em operação protegida: 401; a tela leva ao login | 1 (o exemplo da inscrição, na 5; o 401 em chamada protegida esquecendo a sessão, na 2) | `SecurityConfigTest`, `InscricaoControllerTest` | `ProtectedRoute.test.jsx`, `App.test.jsx` (fatia 1); `SessaoProvider.test.jsx` (fatia 2: primeira chamada protegida além da recuperação da sessão; o mecanismo de aviso do `apiClient` é desenhado lá) |
| RF-06 / CA-2 | `CIDADAO` tenta criar oportunidade: 403 | 4 | `OportunidadeControllerTest` | — |
| RF-06 / CA-3 | `ORGANIZACAO` tenta criar categoria: 403 | 3 | `CategoriaControllerTest` | — |
| RF-06 / CA-4 | organização A edita ou remove oportunidade de B: 403 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-06 / CA-5 | Maria edita ou cancela inscrição de João: 403 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-06 / CA-6 | menu só com o que o perfil pode; página de administração mostra "sem permissão" | 1 | — | `Navbar.test.jsx`, `ProtectedRoute.test.jsx`, `App.test.jsx` |

### Organizações

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-07 / CA-1 | perfil com o status "Rejeitada" e o motivo | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | `MinhaOrganizacaoPage.test.jsx` |
| RF-07 / CA-2 | aprovada edita a descrição: 200 e continua `APROVADA` | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | — |
| RF-07 / CA-3 | rejeitada corrige os dados: volta para `PENDENTE` | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | `MinhaOrganizacaoPage.test.jsx` |
| RF-07 / CA-4 | nome vazio: 400, nada muda | 2 | `OrganizacaoControllerTest` | — |
| RF-07 / CA-5 | `status` no corpo é ignorado | 2 | `OrganizacaoControllerTest` | — |
| RF-07 / CA-6 | outro nome em organização aprovada: 400; campo bloqueado na tela | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | `MinhaOrganizacaoPage.test.jsx` |
| RF-08 / CA-1 | lista filtrada por `PENDENTE`, com os dados da organização | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`, `OrganizacaoRepositoryTest` | `AdminOrganizacoesPage.test.jsx` |
| RF-08 / CA-2 | aprovar: 200 e `APROVADA`; a organização passa a publicar | 2 (publicar, na 4) | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`, `OportunidadeControllerTest` | `AdminOrganizacoesPage.test.jsx` |
| RF-08 / CA-3 | rejeitar sem motivo: 400 | 2 | `OrganizacaoControllerTest` | `AdminOrganizacoesPage.test.jsx` |
| RF-08 / CA-4 | rejeitar com motivo: `REJEITADA`, e o responsável vê o motivo | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | `AdminOrganizacoesPage.test.jsx`, `MinhaOrganizacaoPage.test.jsx` |
| RF-08 / CA-5 | rejeitar organização aprovada: a oportunidade some da busca e o detalhe responde 404 | 4 | `OportunidadeControllerTest`, `OportunidadeRepositoryTest` | — |
| RF-08 / CA-6 | quem não é `ADMIN` lista, aprova ou rejeita: 403 | 2 | `OrganizacaoControllerTest` | — |
| RF-08 / CA-7 | organização inexistente: 404 | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | — |
| RF-08 / CA-8 | três decisões deixam três registros no histórico, sem alterar os anteriores | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | — |

### Categorias

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-09 / CA-1 | criar: 201; aparece na tabela e no filtro da busca | 3 (o filtro, na 4) | `CategoriaServiceTest`, `CategoriaControllerTest` | `AdminCategoriasPage.test.jsx`, `BuscaPage.test.jsx` |
| RF-09 / CA-2 | nome repetido, com outra caixa: 409 | 3 | `CategoriaServiceTest`, `CategoriaControllerTest`, `CategoriaRepositoryTest` | `AdminCategoriasPage.test.jsx` |
| RF-09 / CA-3 | nome com 2 ou com 61 caracteres: 400 | 3 | `CategoriaControllerTest` | — |
| RF-09 / CA-4 | listar sem login: 200, em ordem alfabética | 3 | `CategoriaControllerTest`, `CategoriaRepositoryTest` | — |
| RF-09 / CA-5 | renomear: 200, e a oportunidade exibe o nome novo | 3 (a oportunidade, na 4) | `CategoriaServiceTest`, `CategoriaControllerTest`, `OportunidadeControllerTest` | `AdminCategoriasPage.test.jsx` |
| RF-09 / CA-6 | remover categoria sem uso: 204 | 3 | `CategoriaServiceTest`, `CategoriaControllerTest` | `AdminCategoriasPage.test.jsx` |
| RF-09 / CA-7 | remover categoria em uso: 409, com a mensagem | 3 | `CategoriaServiceTest`, `CategoriaControllerTest` | `AdminCategoriasPage.test.jsx` |
| RF-09 / CA-8 | "Cancelar" na janela: nenhuma requisição | 3 | — | `AdminCategoriasPage.test.jsx` |
| RF-09 / CA-9 | quem não é `ADMIN`: 403; categoria inexistente: 404 | 3 | `CategoriaServiceTest`, `CategoriaControllerTest` | — |
| RF-10 / CA-1 | depois das migrações, exatamente as seis categorias iniciais | 3 | `CategoriaRepositoryTest` | — |
| RF-10 / CA-2 | aviso no formulário de oportunidade | 4 | — | `OportunidadeFormPage.test.jsx` |
| RF-10 / CA-3 | aviso no formulário de categoria | 3 | — | `AdminCategoriasPage.test.jsx` |
| RF-10 / CA-4 | só os sete públicos prioritários, no formulário e no filtro | 4 | — | `OportunidadeFormPage.test.jsx`, `BuscaPage.test.jsx` |
| RF-10 / CA-5 | dados de demonstração dentro das regras do edital | Fase 7 | **sem teste automatizado**: é julgamento de conteúdo (se um texto trata de saúde, esporte ou religião), e o RNF-07 já o define como conferência manual | — |

### Oportunidades

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-11 / CA-1 | criar: 201; aparece em "Minhas oportunidades" e na busca | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeFormPage.test.jsx` |
| RF-11 / CA-2 | organização não aprovada: 403, com a mensagem na tela | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeFormPage.test.jsx` |
| RF-11 / CA-3 | prazo de ontem: 400 com a mensagem | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-11 / CA-4 | título curto, 0 vagas, categoria inexistente, público e UF inválidos: 400 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-11 / CA-5 | link que não é `https`: 400; link `https`: criada | 4 | `OportunidadeControllerTest` | — |
| RF-11 / CA-6 | dono informado no corpo é ignorado | 4 | `OportunidadeControllerTest` | — |
| RF-12 / CA-1 | só as oportunidades da organização, com "Aberta" e "Encerrada" | 4 | `OportunidadeServiceTest`, `OrganizacaoControllerTest`, `OportunidadeRepositoryTest` | `MinhasOportunidadesPage.test.jsx` |
| RF-12 / CA-2 | sem oportunidades: mensagem de lista vazia | 4 | — | `MinhasOportunidadesPage.test.jsx` |
| RF-12 / CA-3 | oportunidade removida não aparece | 4 | `OrganizacaoControllerTest`, `OportunidadeRepositoryTest` | — |
| RF-12 / CA-4 | `CIDADAO` pede a lista: 403 | 4 | `OrganizacaoControllerTest` | — |
| RF-13 / CA-1 | editar vagas e prazo: 200, e a busca mostra os valores novos | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeFormPage.test.jsx` |
| RF-13 / CA-2 | oportunidade de outra organização: 403 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-13 / CA-3 | 0 vagas ou prazo de ontem: 400 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-13 / CA-4 | vagas abaixo das inscrições aceitas: 409 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-13 / CA-5 | oportunidade removida ou inexistente: 404 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-13 / CA-6 | organização rejeitada depois de publicar: 403 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-14 / CA-1 | remover: 204; some das listas e o detalhe responde 404 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `MinhasOportunidadesPage.test.jsx` |
| RF-14 / CA-2 | remover com inscrições: 204, e quem se inscreveu vê "Oportunidade indisponível" | 4 (o aviso, na 5) | `OportunidadeControllerTest`, `InscricaoControllerTest` | `MinhasInscricoesPage.test.jsx` |
| RF-14 / CA-3 | oportunidade de outra organização: 403 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-14 / CA-4 | "Cancelar" na janela: nenhuma requisição | 4 | — | `MinhasOportunidadesPage.test.jsx` |
| RF-14 / CA-5 | já removida: 404 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-15 / CA-1 | sem filtros: O1, O3 e O2, nessa ordem; O4 e O5 fora | 4 | `OportunidadeRepositoryTest`, `OportunidadeControllerTest` | — |
| RF-15 / CA-2 | cidade "recife": O3 e O2 | 4 | `OportunidadeRepositoryTest`, `OportunidadeControllerTest` | — |
| RF-15 / CA-3 | cidade "sao paulo", sem acento: O1 | 4 | `OportunidadeRepositoryTest`, `OportunidadeControllerTest` | — |
| RF-15 / CA-4 | três filtros combinados: só O2 | 4 | `OportunidadeRepositoryTest`, `OportunidadeControllerTest` | — |
| RF-15 / CA-5 | cidade sem resultado: 200 com lista vazia e a mensagem | 4 | `OportunidadeControllerTest` | `BuscaPage.test.jsx` |
| RF-15 / CA-6 | cada cartão mostra os oito dados | 4 | — | `BuscaPage.test.jsx` |
| RF-15 / CA-7 | público prioritário `XYZ`: 400 | 4 | `OportunidadeControllerTest` | — |
| RF-16 / CA-1 | detalhe completo; link em nova aba; "Inscrever-se" leva ao login | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-16 / CA-2 | `CIDADAO` ainda não inscrito: o botão abre o formulário | 5 | — | `OportunidadeDetalhePage.test.jsx` |
| RF-16 / CA-3 | já inscrito: "Você já está inscrito nesta oportunidade." | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-16 / CA-4 | encerrada: "Inscrições encerradas", sem botão | 4 | `OportunidadeControllerTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-16 / CA-5 | removida, de organização rejeitada ou inexistente: 404 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-16 / CA-6 | aviso contra golpe no detalhe | 4 | — | `OportunidadeDetalhePage.test.jsx` |
| RF-17 / CA-1 | selo "Para mulheres" em O2, e não em O1 | 4 | — | `BuscaPage.test.jsx`, `OportunidadeDetalhePage.test.jsx` |
| RF-17 / CA-2 | atalho da página inicial: busca filtrada, só O2 | 4 | `OportunidadeControllerTest` | `HomePage.test.jsx`, `BuscaPage.test.jsx` |
| RF-17 / CA-3 | o selo é texto, não só cor | 4 | — | `BuscaPage.test.jsx` |
| RF-18 / CA-1 | `ADMIN` remove pelo detalhe: 204, com o mesmo efeito de RF-14 | 4 (o aviso, na 5) | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `InscricaoControllerTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-18 / CA-2 | quem não é `ADMIN` não vê o botão; pela API, 403 | 4 | `OportunidadeControllerTest` | `OportunidadeDetalhePage.test.jsx` |

### Inscrições

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-19 / CA-1 | inscrever-se: 201, `PENDENTE`, "Inscrição enviada." | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-19 / CA-2 | segunda inscrição: 409 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`, `InscricaoRepositoryTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-19 / CA-3 | mensagem de 501 caracteres: 400; sem mensagem: 201 | 5 | `InscricaoControllerTest` | — |
| RF-19 / CA-4 | oportunidade encerrada: 409 com a mensagem | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-19 / CA-5 | oportunidade removida, indisponível ou inexistente: 404 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-19 / CA-6 | `ORGANIZACAO` ou `ADMIN`: 403; visitante: 401 | 5 | `InscricaoControllerTest` | — |
| RF-19 / CA-7 | aviso de dados sensíveis junto ao campo | 5 | — | `OportunidadeDetalhePage.test.jsx` |
| RF-19 / CA-8 | aviso contra golpe no formulário | 5 | — | `OportunidadeDetalhePage.test.jsx` |
| RF-19 / CA-9 | aviso "A organização verá seu nome, seu e-mail e esta mensagem." | 5 | — | `OportunidadeDetalhePage.test.jsx` |
| RF-20 / CA-1 | só as inscrições da pessoa, com os cinco dados | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`, `InscricaoRepositoryTest` | `MinhasInscricoesPage.test.jsx` |
| RF-20 / CA-2 | sem inscrições: mensagem e atalho para a busca | 5 | — | `MinhasInscricoesPage.test.jsx` |
| RF-20 / CA-3 | oportunidade indisponível: aviso, e sem a ação de editar | 5 | `InscricaoControllerTest` | `MinhasInscricoesPage.test.jsx` |
| RF-20 / CA-4 | inscrição aceita aparece como "Aceita" | 5 | `InscricaoControllerTest` | `MinhasInscricoesPage.test.jsx` |
| RF-21 / CA-1 | editar a mensagem: 200, e a organização vê a nova | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | `MinhasInscricoesPage.test.jsx` |
| RF-21 / CA-2 | inscrição aceita ou recusada: 409 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-21 / CA-3 | mensagem de 501 caracteres: 400 | 5 | `InscricaoControllerTest` | — |
| RF-21 / CA-4 | oportunidade indisponível: 409 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-21 / CA-5 | inscrição de outra pessoa: 403 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-21 / CA-6 | inscrição inexistente: 404 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-22 / CA-1 | cancelar: 204, e a inscrição some para a pessoa e para a organização | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | `MinhasInscricoesPage.test.jsx` |
| RF-22 / CA-2 | inscrever-se de novo depois de cancelar: 201 | 5 | `InscricaoControllerTest` | — |
| RF-22 / CA-3 | cancelar uma aceita libera a vaga | 5 | `InscricaoControllerTest` | — |
| RF-22 / CA-4 | inscrição de outra pessoa: 403 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-22 / CA-5 | inscrição inexistente: 404 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-22 / CA-6 | "Voltar" na janela: nenhuma requisição | 5 | — | `MinhasInscricoesPage.test.jsx` |
| RF-23 / CA-1 | a organização vê as inscrições, sem data de nascimento nem senha | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | `InscricoesOportunidadePage.test.jsx` |
| RF-23 / CA-2 | oportunidade de outra organização: 403 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-23 / CA-3 | sem inscrições: mensagem de lista vazia | 5 | — | `InscricoesOportunidadePage.test.jsx` |
| RF-23 / CA-4 | organização rejeitada: 403, sem nome nem e-mail de ninguém | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-23 / CA-5 | oportunidade removida: 404 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-24 / CA-1 | aceitar: 200, e a pessoa vê "Aceita" | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | `InscricoesOportunidadePage.test.jsx`, `MinhasInscricoesPage.test.jsx` |
| RF-24 / CA-2 | recusar: 200 e `RECUSADA` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-24 / CA-3 | vagas preenchidas: 409, com a mensagem na tela | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | `InscricoesOportunidadePage.test.jsx` |
| RF-24 / CA-4 | recusar uma e aceitar outra: as duas respondem 200 | 5 | `InscricaoControllerTest` | — |
| RF-24 / CA-5 | status `PENDENTE` ou `XYZ`: 400 | 5 | `InscricaoControllerTest` | — |
| RF-24 / CA-6 | inscrição em oportunidade de outra organização: 403 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-24 / CA-7 | organização não aprovada: 403 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-24 / CA-8 | oportunidade removida: 404 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |

### Administração, indicadores e exclusão de conta

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-25 / CA-1 | lista de usuários, sem senha nem data de nascimento | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `AdminUsuariosPage.test.jsx` |
| RF-25 / CA-2 | desativar: o login passa a responder 401 | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `AdminUsuariosPage.test.jsx` |
| RF-25 / CA-3 | reativar: o login volta a responder 200 | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `AdminUsuariosPage.test.jsx` |
| RF-25 / CA-4 | desativar a própria conta: 409 | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | — |
| RF-25 / CA-5 | quem não é `ADMIN`: 403 | 6 | `UsuarioControllerTest` | — |
| RF-25 / CA-6 | usuário inexistente: 404 | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | — |
| RF-26 / CA-1 | contagens por categoria e por público, com zero onde não há | 6 | `OportunidadeServiceTest`, `OportunidadeRepositoryTest`, `IndicadorControllerTest` | `IndicadoresPage.test.jsx` |
| RF-26 / CA-2 | sem oportunidades: tudo zero e a mensagem | 6 | `IndicadorControllerTest` | `IndicadoresPage.test.jsx` |
| RF-27 / CA-1 | excluir a conta: 204; página inicial com "Sua conta foi excluída." | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-27 / CA-2 | depois: login 401, fora da lista do `ADMIN`, e-mail livre para novo cadastro | 6 | `UsuarioControllerTest`, `UsuarioRepositoryTest` | — |
| RF-27 / CA-3 | as inscrições somem e a vaga é liberada | 6 | `UsuarioControllerTest`, `InscricaoRepositoryTest` | — |
| RF-27 / CA-4 | senha atual errada: 400, e a conta continua | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-27 / CA-5 | "Cancelar" na janela: nenhuma requisição | 6 | — | `MeusDadosPage.test.jsx` |
| RF-27 / CA-6 | organização exclui a conta: oportunidades saem do ar e ela sai da lista do `ADMIN` | 6 | `UsuarioServiceTest`, `UsuarioControllerTest`, `OportunidadeRepositoryTest`, `OrganizacaoRepositoryTest` | — |
| RF-27 / CA-7 | `ADMIN`: 403 e a conta continua; visitante: 401 | 6 | `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |

### Identidade

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-28 / CA-1 | página inicial: cabeçalho com a marca "TSUGIRA", em maiúsculas, e o slogan; título da aba exato, "Tsugira — A reconstrução de uma sociedade mais justa."; a marca mostra "TSUGI" e "RA" como dois trechos separados pelo fio dourado (decorativo, com `aria-hidden="true"` e sem texto próprio), e o leitor de tela ouve só "Tsugira". Os trechos são comprovados uma vez, em `Marca.test.jsx`, e valem para CA-2 e CA-3, que usam o mesmo componente | PR do nome; a marca, no PR da identidade visual; os trechos, no PR do logo | — | `Marca.test.jsx`, `Navbar.test.jsx`, `App.test.jsx` |
| RF-28 / CA-2 | página inicial: a marca "TSUGIRA" e a frase de destaque dentro do `main` | PR do nome; a marca, no PR da identidade visual | — | `FraseDestaque.test.jsx`, `HomePage.test.jsx`, `App.test.jsx` |
| RF-28 / CA-3 | link "Sobre o nome" do rodapé leva a `/sobre-o-nome` sem pedir login; título, frase de destaque, seções "Tsugi", "Ra" e "Reconstruir sem esconder" com o texto exato, fechamento "TSUGIRA" com o slogan; nenhum texto da página contém "ODS" | PR do nome; o texto novo, no PR da identidade visual | — | `Footer.test.jsx`, `App.test.jsx`, `SobreONomePage.test.jsx` |
| RF-28 / CA-4 | `CIDADAO`, `ORGANIZACAO` e `ADMIN` em `/sobre-o-nome`: o mesmo conteúdo, o slogan no cabeçalho e o link no rodapé | PR do nome | — | `App.test.jsx`, `Navbar.test.jsx` |
| RF-28 / CA-5 | API fora do ar: `/sobre-o-nome` completo, com o slogan e sem mensagem de erro. Revelar ao rolar: sem `IntersectionObserver`, a raiz não recebe `data-pronto`, nada fica escondido e todo o texto está no documento; o observer usa `threshold: 0` e `rootMargin: '0px 0px -15% 0px'`, para a seção mais alta que a janela não ficar apagada | PR do nome; o revelar ao rolar, no PR da identidade visual | — | `App.test.jsx`, `SobreONomePage.test.jsx` (inclusive o `describe` "SobreONomePage: revelar ao rolar") |

### Regras de interface

Critérios do RNF-09, só de frontend. O componente comprova o comportamento uma vez; a página
comprova que o usa. As telas das fatias 2 a 6 repetem o teste no arquivo da própria página.

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RNF-09 / CA-1 | campo de senha oculto, com o botão "Mostrar senha"; acionado, a senha fica legível e o rótulo vira "Ocultar senha", sem mudar o valor nem enviar o formulário; acionado de novo, volta a ocultar | PR da identidade visual (login e cadastro); 2 e 6 (cadastro de organização, troca de senha e exclusão de conta) | — | `Input.test.jsx`, `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx`; depois, `CadastroOrganizacaoPage.test.jsx` e `MeusDadosPage.test.jsx` |
| RNF-09 / CA-2 | "Entrar" acionado duas vezes com a API sem responder: uma só requisição, botão desabilitado e com `aria-busy="true"`; com a resposta, de sucesso ou de erro (401), o botão volta a ficar disponível. O mesmo em "Criar conta" | PR da identidade visual (login e cadastro); 2 a 6, em cada formulário novo | — | `Button.test.jsx`, `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx`; depois, o teste da página de cada formulário |
| RNF-09 / CA-3 | login: "E-mail" e "Senha" com a indicação visível "(obrigatório)" no rótulo e `aria-required="true"`; e-mail vazio: "Informe o e-mail." ligada ao campo, e a API não é chamada; campo opcional sem a indicação | PR da identidade visual (login e cadastro); 2 (o `link` opcional da organização) e as demais, em cada formulário novo | — | `FormField.test.jsx`, `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx`; depois, `CadastroOrganizacaoPage.test.jsx` e o teste da página de cada formulário |
| RNF-09 / CA-4 | cursor de ponteiro, mudança de aparência em hover e em clique e contorno de foco de 3 px, em 360, 768 e 1280 px. No `Navbar`: o link da página atual com `aria-current="page"` e o sublinhado dourado, e "Criar conta" como botão de destaque, em coral | Fase 6 | — | **sem teste automatizado**: é aparência (CSS), que o jsdom não calcula, e o RNF-07 já o define como conferência manual. O `aria-current="page"` é posto pelo `NavLink` do React Router e não tem teste dedicado: entra na mesma conferência manual |

O que no RNF-09 não tem critério próprio é comprovado nas linhas dos critérios que ele cita: o
erro ao lado do campo (regra 4), por RF-01 / CA-3, RF-02 / CA-6 e pelo RNF-02; o toque de 44 por
44 px (regra 5), pelo RNF-01; a confirmação antes de ação destrutiva (regra 6), por RF-22 / CA-1 e
CA-6, na fatia 5, e por RF-27 / CA-1 e CA-5, na fatia 6, além de RF-09 / CA-6 e CA-8, RF-14 / CA-1
e CA-4 e RF-18 / CA-1.

## Requisitos de segurança

"Todos" na coluna de endpoint significa os 32 endpoints da
[lista](05-arquitetura.md#endpoints). O nome de cada teste é o da seção "Verificação" do
requisito em [`03-seguranca.md`](03-seguranca.md).

| RS | UC | Sequência | Endpoint | Fatia | Testes planejados |
|---|---|---|---|---|---|
| RS-01 Senha só como hash BCrypt | UC-01, UC-02, UC-07, UC-33, UC-34 | os mesmos | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu/senha` | 1; a troca de senha, na 6 | `UsuarioServiceTest`; `AdminInicializadorTest` |
| RS-02 Política de senha | UC-01, UC-02, UC-07, UC-33, UC-34 | os mesmos | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu/senha` | 1, 2, 6 | `UsuarioControllerTest`, `OrganizacaoControllerTest`, `AdminInicializadorTest`, `DemoInicializadorTest`; `CadastroCidadaoPage.test.jsx`, `CadastroOrganizacaoPage.test.jsx`, `MeusDadosPage.test.jsx` |
| RS-03 Erro de login genérico | UC-03, UC-32 | UC-03, UC-32 | `POST /api/auth/login` | 1 | `AuthControllerTest`, `AuthServiceTest`. O caso da senha acima de 72 bytes usa uma conta com senha de 72 bytes e tenta essa senha com um caractere a mais (ADR-022). Revisão: o login usa o provedor padrão |
| RS-04 Limite de tentativas de senha | UC-03, UC-07, UC-08 | UC-03, UC-07, UC-08; diagrama 5 de `atividades.md` | `POST /api/auth/login`, `PUT /api/usuarios/eu/senha`, `POST /api/usuarios/eu/exclusao` | 1; senha atual, na 6 | `TentativaLoginServiceTest`, inclusive os quatro planejados na revisão da fatia 1: "RS-04: requisições em paralelo não passam de 5 conferências de senha", "RS-04: exceção inesperada na conferência libera a reserva e não conta falha", "RS-04: conferência certa libera a reserva e não zera a contagem" (ADR-027) e "RS-04: no teto, um bloqueio ativo não é expulso por e-mails novos" (ADR-010); `AuthServiceTest`, `AuthControllerTest`, `UsuarioControllerTest`; `LoginPage.test.jsx` |
| RS-05 Token curto, assinado e sem dados pessoais | UC-03 | UC-03; trecho comum | `POST /api/auth/login`; validação em todas as rotas protegidas | 1 | `TokenServiceTest`, `SecurityConfigTest` |
| RS-06 Usuário conferido no banco a cada requisição | UC-05 a UC-08, UC-13 a UC-32 | trecho comum; fluxo 401 de cada caso | todas as rotas protegidas | 1 | `SecurityConfigTest` |
| RS-07 Token só em cookie `HttpOnly` | UC-03, UC-04, UC-05, UC-08 | UC-03, UC-04, UC-05, UC-08; trecho comum | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/usuarios/eu`, `POST /api/usuarios/eu/exclusao` | 1; a exclusão, na 6 | `AuthControllerTest`, `SecurityConfigTest`, `UsuarioControllerTest`; `apiClient.test.js`; lint (`localStorage` e `sessionStorage` proibidos) |
| RS-08 Proteção CSRF ligada | todos os casos de escrita | trecho comum; UC-03, UC-04 | todo `POST`, `PUT` e `DELETE` | 1 | `SecurityConfigTest`, inclusive "RS-08: a primeira resposta, 200 ou 401, traz o cookie XSRF-TOKEN" (ADR-021) e "RS-08: PUT sem token CSRF responde 403 e nada muda", enviado com o cookie de sessão (ADR-026); `apiClient.test.js`. Revisão: nenhum `csrf` desabilitado |
| RS-09 Tudo exige login, salvo a lista pública | todos | trecho comum; fluxo 401 de cada caso protegido | todos; públicos, como pares (verbo, padrão): UC-01 a UC-04, UC-09 a UC-12 e `GET /v3/api-docs` | 1 a 6 | o caso "RS-09: responde 401 sem sessão" de cada `<Classe>ControllerTest`; `SecurityConfigTest` (rota desconhecida; `GET /v3/api-docs` público; `/v3/api-docs.yaml`, `/v3/api-docs/swagger-config` e `/swagger-ui/index.html` com 401 no perfil padrão; no perfil `dev`, a interface pública e com CSRF). Revisão: cada liberação corresponde a um item da lista |
| RS-10 Perfil conferido em cada operação | UC-08, UC-13 a UC-32 | trecho comum; fluxo 403 de cada caso | todas as rotas com perfil, inclusive `POST /api/usuarios/eu/exclusao` (só `CIDADAO` e `ORGANIZACAO`) | 2 a 6 | o caso parametrizado "RS-10: responde 403 para perfil sem permissão" de cada `<Classe>ControllerTest`; o do `ADMIN` na exclusão fica em `UsuarioControllerTest` |
| RS-11 Dono do registro conferido no service | UC-05 a UC-08, UC-13, UC-14, UC-16 a UC-20, UC-22 a UC-24 | os mesmos | rotas de `/api/usuarios/eu`, `/api/organizacoes/minha`, `/api/oportunidades/{id}` (escrita) e `/api/inscricoes` | 1 (caso e, em `GET /api/usuarios/eu`), 4, 5 | `OportunidadeServiceTest`, `InscricaoServiceTest`, `OportunidadeControllerTest`, `OrganizacaoControllerTest`, `InscricaoControllerTest`, `OportunidadeRepositoryTest`, `InscricaoRepositoryTest`; `UsuarioControllerTest`: "RS-11: a rota não recebe id; usuarioId na consulta é ignorado e volta o usuário da sessão" (fatia 1, além do planejado). Revisão: nos casos d e e, a rota não tem id |
| RS-12 Campos de controle nunca vêm do cliente | UC-01, UC-02, UC-06, UC-14, UC-15, UC-17, UC-21, UC-23, UC-26, UC-27 | os mesmos | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu`, `PUT /api/organizacoes/minha`, `POST /api/oportunidades`, `PUT /api/oportunidades/{id}`, `POST /api/inscricoes`, `PUT /api/inscricoes/{id}` | 1, 2, 4, 5, 6 | `UsuarioControllerTest`, inclusive "RS-12: campo de controle não declarado no DTO (ativo, id) é ignorado e o servidor define os valores" (fatia 1, além do planejado); `OrganizacaoControllerTest`, `OportunidadeControllerTest`, `InscricaoControllerTest` |
| RS-13 Só organização aprovada publica e acessa inscrições | UC-15, UC-17, UC-19, UC-20 | os mesmos | `POST /api/oportunidades`, `PUT /api/oportunidades/{id}`, `GET /api/inscricoes?oportunidadeId=`, `PUT /api/inscricoes/{id}/status` | 4, 5 | `OportunidadeServiceTest`, `InscricaoServiceTest`, `OportunidadeControllerTest`, `InscricaoControllerTest` |
| RS-14 Organização não aprovada fora das respostas públicas | UC-10, UC-11, UC-12, UC-21, UC-27 | os mesmos | `GET /api/oportunidades`, `GET /api/oportunidades/{id}`, `GET /api/indicadores`, `POST /api/inscricoes` | 4, 5; os indicadores, na 6 | `OportunidadeRepositoryTest`, `OportunidadeControllerTest`, `InscricaoControllerTest` |
| RS-15 Só o `ADMIN` decide o status; decisões registradas | UC-14, UC-26, UC-27 | os mesmos | `POST /api/organizacoes/{id}/aprovacao`, `POST /api/organizacoes/{id}/rejeicao`, `PUT /api/organizacoes/minha` | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` |
| RS-16 Toda entrada validada no backend | todos os casos com entrada | fluxo 400 de cada caso | todos os que recebem corpo ou parâmetro | 1 a 6 | o caso "RS-16: responde 400 e nada é gravado" de cada `<Classe>ControllerTest`; `AuthControllerTest` e `UsuarioControllerTest` (maiúsculas, acento e formato do e-mail); `OportunidadeControllerTest` (filtro inválido); `UsuarioRepositoryTest`: "RS-16: o e-mail só encontra a conta na forma gravada (acento e largura cheia não encontram)" e "RS-16: o banco recusa e-mail com maiúscula" (agrupamento e restrição de `er.md`); `AuthControllerTest`: "RS-04: variante Unicode do e-mail não encontra a conta nem abre contador contra ela" |
| RS-17 Validação espelhada nos formulários | UC-01, UC-02, UC-03, UC-06, UC-07, UC-08, UC-14, UC-15, UC-17, UC-21, UC-23, UC-27, UC-28, UC-29 | UC-01 (desenhado); `README.md` de `sequencia/` para os demais | nenhum: a tela não chama a API | 1 a 6 | um teste por formulário: `CadastroCidadaoPage.test.jsx`, `LoginPage.test.jsx` (1); `CadastroOrganizacaoPage.test.jsx`, `MinhaOrganizacaoPage.test.jsx`, `AdminOrganizacoesPage.test.jsx` (2); `AdminCategoriasPage.test.jsx` (3); `OportunidadeFormPage.test.jsx` (4); `OportunidadeDetalhePage.test.jsx`, `MinhasInscricoesPage.test.jsx` (5); `MeusDadosPage.test.jsx` (6) |
| RS-18 Só consultas parametrizadas | todos os casos com banco | UC-10 e a seção Repositories de `classes.md` | todos | 4 | `OportunidadeRepositoryTest`. Revisão: busca por texto concatenado em consultas |
| RS-19 Banco com usuário de privilégio mínimo | — | — | nenhum (conexão do backend; `db/criar-banco.sql`) | 1 | `UsuarioRepositoryTest` ("RS-19: os testes conectam como tsugira_app"; "RS-19: os testes conectam ao schema tsugira_test"). Revisão: `db/criar-banco.sql`, `.env.example` e busca por `root` |
| RS-20 Nenhum HTML vindo de dados | UC-09, UC-10, UC-11, UC-19, UC-22, UC-25, UC-27, UC-28 | os mesmos | nenhum próprio: é regra de exibição no frontend | 1 (lint), 2, 4, 5 | lint; `AdminOrganizacoesPage.test.jsx` (2), `BuscaPage.test.jsx` e `OportunidadeDetalhePage.test.jsx` (4), `InscricoesOportunidadePage.test.jsx` (5). Revisão: `index.html` sem script de outro site |
| RS-21 Links externos só `https` | UC-02, UC-11, UC-14, UC-15, UC-17, UC-25 | os mesmos | `POST /api/organizacoes`, `PUT /api/organizacoes/minha`, `POST /api/oportunidades`, `PUT /api/oportunidades/{id}` | 2, 4 | `OrganizacaoControllerTest`, `OportunidadeControllerTest`; `AdminOrganizacoesPage.test.jsx`, `OportunidadeDetalhePage.test.jsx` |
| RS-22 Respostas só com o necessário | UC-01, UC-02, UC-03, UC-05, UC-06, UC-10, UC-11, UC-12, UC-13, UC-19, UC-25, UC-31 | os mesmos; seção DTOs de saída de `classes.md` | todos; a data de nascimento só volta em `GET` e `PUT /api/usuarios/eu` | 1 a 6 | `UsuarioControllerTest`, `AuthControllerTest`, `OrganizacaoControllerTest`, `OportunidadeControllerTest`, `InscricaoControllerTest`, `IndicadorControllerTest`. Revisão: nenhum controller devolve entidade |
| RS-23 Erros sem detalhe interno | todos | trecho comum; UC-01, UC-02 e UC-21 (unicidade vira 409) | todos | 1; a inscrição repetida, na 5 | `ApiExceptionHandlerTest`, `SecurityConfigTest`, `UsuarioServiceTest`, `InscricaoServiceTest` |
| RS-24 Mesmo host; CORS com uma origem | todos | trecho comum | todos | 1 | `SecurityConfigTest`; `apiClient.test.js`. Revisão: proxy do Vite e nenhum endereço absoluto da API |
| RS-25 Cabeçalhos de segurança padrão | todos | trecho comum | todos | 1 | `SecurityConfigTest`. Revisão: nenhum cabeçalho desabilitado |
| RS-26 Paginação com tamanho máximo e `sort` do cliente ignorado | UC-10, UC-16, UC-19, UC-22, UC-25, UC-31 | os mesmos; regra de paginação de `classes.md` | `GET /api/oportunidades`, `GET /api/organizacoes/minha/oportunidades`, `GET /api/inscricoes?oportunidadeId=`, `GET /api/inscricoes/minhas`, `GET /api/organizacoes`, `GET /api/usuarios` | 2, 4, 5, 6 | um conjunto por listagem: `OrganizacaoControllerTest` (organizações, na 2; minhas oportunidades, na 4), `OportunidadeControllerTest` (4), `InscricaoControllerTest` (5), `UsuarioControllerTest` (6) |
| RS-27 Segredos só por variável de ambiente | UC-33, UC-34 | UC-33, UC-34 | nenhum (inicialização e CI) | 1; a demonstração, na 6 | `SecurityConfigInicializacaoTest`, inclusive a borda "RS-27: o backend inicia com chave de exatamente 32 bytes" (fatia 1, além do planejado); `DemoInicializadorTest`; CI (gitleaks). Revisão: nenhuma propriedade de segredo com valor padrão |
| RS-28 Dependências vigiadas no CI | — | — | nenhum (CI) | 1 em diante | **sem teste de código**: o requisito é sobre o processo de build, e quem o comprova é o próprio CI (`npm audit`, OSV-Scanner, Dependabot) e a revisão |
| RS-29 `ADMIN` e demonstração sem senha no repositório | UC-33, UC-34 | UC-33, UC-34 | nenhum (inicialização) | 1; a demonstração, na 6 | `AdminInicializadorTest`, `DemoInicializadorTest`; CI (gitleaks). Revisão: busca por hash BCrypt fora dos testes |
| RS-30 Coleta mínima de dados pessoais | UC-01, UC-02, UC-21 | os mesmos; `er.md` | `POST /api/usuarios`, `POST /api/organizacoes`, `POST /api/inscricoes` | 1, 2 | `CadastroCidadaoPage.test.jsx`, `CadastroOrganizacaoPage.test.jsx`. Revisão: ER, migrações e DTOs sem os campos proibidos |
| RS-31 Consentimento no cadastro | UC-01, UC-02, UC-21 | UC-01, UC-02; UC-21 (aviso do formulário, RF-19 / CA-9) | `POST /api/usuarios`, `POST /api/organizacoes`; o aviso do UC-21 é só de tela | 1, 2; o aviso, na 5 | `UsuarioControllerTest`, `OrganizacaoControllerTest`, `UsuarioServiceTest`; `CadastroCidadaoPage.test.jsx`, `CadastroOrganizacaoPage.test.jsx`, `OportunidadeDetalhePage.test.jsx` |
| RS-32 A pessoa corrige e exclui os próprios dados | UC-06, UC-07, UC-08 | UC-06, UC-07, UC-08 | `PUT /api/usuarios/eu`, `PUT /api/usuarios/eu/senha`, `POST /api/usuarios/eu/exclusao` | 6 | `UsuarioServiceTest`, `UsuarioRepositoryTest`, `InscricaoRepositoryTest`, `UsuarioControllerTest`. O caso da senha atual acima de 72 bytes usa a senha de 72 bytes com um caractere a mais (ADR-022), com o mesmo corpo do ramo da senha errada ("Senha atual incorreta.") |
| RS-33 Nenhum dado pessoal em log nem em URL | UC-01, UC-02, UC-03, UC-07, UC-08, UC-21, UC-33 | os mesmos | todos: nenhuma rota leva dado pessoal no caminho nem na consulta | 1; a inscrição, na 5 | com o log capturado: `UsuarioControllerTest` (cadastro aceito e recusado), `AuthControllerTest` (login certo e errado), `InscricaoControllerTest` (inscrição com mensagem); `AdminInicializadorTest`: "RS-33: a criação do ADMIN não escreve o e-mail nem a senha no log" (fatia 1, além do planejado); lint (`no-console`). Revisão: lista de endpoints sem dado pessoal em URL |
| RS-34 Idade mínima validada no backend | UC-01, UC-02, UC-06 | UC-01, UC-02, UC-06; diagrama 1 de `atividades.md` | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu` | 1, 2; a data que não muda, na 6 | `UsuarioServiceTest`, `UsuarioControllerTest`, `OrganizacaoControllerTest`; `CadastroCidadaoPage.test.jsx` (29 de fevereiro igual ao backend) |
| RS-35 Nome da organização não muda depois da aprovação | UC-13, UC-14 | UC-13, UC-14; diagrama 2 de `atividades.md` | `PUT /api/organizacoes/minha` | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`; `MinhaOrganizacaoPage.test.jsx` |

## Requisitos não funcionais

| RNF | UC | Sequência | Endpoint | Fatia | Testes planejados |
|---|---|---|---|---|---|
| RNF-08 Dados de demonstração | UC-33, UC-34 | UC-33, UC-34 | nenhum (inicialização) | 1 (o `ADMIN`), 6 (a carga) | `AdminInicializadorTest`; `DemoInicializadorTest`: "RNF-08: carrega um usuário de cada perfil, organizações nos três status e oportunidades em mais de uma cidade, ao menos uma para mulheres", "RNF-08: não carrega duas vezes" e "RNF-08: falha com mensagem clara sem a conta ADMIN". O roteiro de demonstração é da Fase 8 |
| RNF-09 Regras de interface em todas as telas | nenhum próprio: vale para toda tela; o envio está desenhado em UC-01 e UC-03 | UC-01, UC-03; regra geral no índice de `sequencia/` | nenhum: só frontend, sem chamada de API nova | PR da identidade visual (telas que já existem); 2 a 6 (telas novas); CA-4, na Fase 6 | CA-1 a CA-3: [linhas dos critérios](#regras-de-interface), com `Input.test.jsx`, `Button.test.jsx`, `FormField.test.jsx`, `LoginPage.test.jsx` e `CadastroCidadaoPage.test.jsx`. CA-4: conferência manual |

Os demais RNF não têm caso de uso próprio:

| RNF | Como é verificado |
|---|---|
| RNF-01 Responsividade | capturas de tela em 360, 768 e 1280 px na Fase 6, e, em 360 px, a medida da área de toque de 44 por 44 px de todo clicável, inclusive os links do rodapé e o botão de mostrar senha; sem teste automatizado, porque o jsdom não calcula layout |
| RNF-02 Acessibilidade básica | `Input.test.jsx` e `FormField.test.jsx` (rótulo associado e erro ligado ao campo), `Modal.test.jsx` (prende o foco e fecha com `Esc`), `Navbar.test.jsx` (menu operável por teclado). Movimento reduzido: `styles/global.test.js` confere, no texto de `styles/global.css`, que `@media (prefers-reduced-motion: reduce)` desliga `animation` e `transition` de `*`, `*::before` e `*::after`; o efeito na tela, com a preferência emulada no navegador, é conferência manual na Fase 6. Revelar ao rolar da `SobreONomePage` (UC-35): `SobreONomePage.test.jsx`, no `describe` "SobreONomePage: revelar ao rolar", confere `data-pronto` na raiz, `data-visivel="true"` e a saída da observação de quem entra na tela, o `disconnect` ao desmontar e as opções do observer; que o estado escondido só existe dentro de `@media (prefers-reduced-motion: no-preference)` é CSS, e entra na conferência manual da Fase 6. Contraste, inclusive o das cores da identidade visual (vinho, coral e dourado), e foco visível, por conferência manual na Fase 6 |
| RNF-03 Linguagem simples | pelas mensagens exatas dos critérios de aceitação acima e pelo RS-23 |
| RNF-04 Privacidade | pelos RS-22, RS-30 a RS-33 |
| RNF-05 Segurança | pelos 35 RS |
| RNF-06 Tecnologias do edital | por [`05-arquitetura.md`](05-arquitetura.md), pelos diagramas e pela revisão de código |
| RNF-07 Qualidade verificável | pela integração contínua: `mvn verify` (JaCoCo, 80%) e `npm run coverage` (70%) |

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

## O que a Fase 4 mudou nos diagramas

A conferência dos mecanismos do Spring mudou o contrato em três pontos. Nenhum método público de
controller, service ou repository mudou, e nenhum endpoint entrou ou saiu.

| Mudança | Onde | Requisito | Teste que a protege |
|---|---|---|---|
| Classe nova `CsrfCookieFilter`: o cookie `XSRF-TOKEN` é garantido na primeira resposta, mesmo em 401 | `classes.md`; diagramas 1 e 2 do trecho comum; UC-05; ADR-021 | RS-08 | `SecurityConfigTest` |
| O ramo da senha acima de 72 bytes ficou separado e não chama `matches` | UC-03, UC-07, UC-08; `classes.md`; ADR-022 | RS-03, RS-04, RS-32 | `AuthServiceTest`, `AuthControllerTest`, `UsuarioServiceTest` |
| A rota do contrato OpenAPI é `GET /v3/api-docs`; a interface do Swagger só existe no perfil `dev` | `classes.md`; trecho comum; ADR-023 | RS-09 | `SecurityConfigTest` |
| Validação de parâmetro de consulta responde 400 com `campos` | tabela de exceções de `classes.md` | RS-16, RS-23 | `OportunidadeControllerTest` |
| Agrupamentos de `usuario.email` e de `oportunidade.cidade` fixados | `er.md` | RS-16; RF-15 / CA-2, CA-3 | `UsuarioRepositoryTest`, `OportunidadeRepositoryTest` |
| Nomes das variáveis de ambiente fixados (`DEMO_ATIVA` é nova) | UC-33, UC-34; `05-arquitetura.md` | RS-27, RS-29 | `AdminInicializadorTest`, `DemoInicializadorTest` |

## O que a fatia 1 mudou nos diagramas

A implementação da fatia 1 achou uma brecha no item 1 dos mecanismos confirmados, e a revisão de
segurança da fatia achou duas no limite de tentativas (RS-04). Nenhum endpoint entrou ou saiu, e
nenhum método de controller ou de repository mudou. Mudou um service: em `TentativaLoginService`,
`estaBloqueado(String email) boolean` e `registrarFalha(String email) void` saíram, e entrou
`tentar(String email, BooleanSupplier conferencia) boolean`. O ADR-026 e o ADR-027 estão
propostos e aguardam o aceite do usuário.

| Mudança | Onde | Requisito | Teste que a protege |
|---|---|---|---|
| A sessão é lida por um `BearerTokenAuthenticationFilter` registrado à mão no `SecurityConfig`, sem o configurer `oauth2ResourceServer()`, que dispensaria da proteção CSRF toda requisição com o cookie de sessão | itens 1 e 2 dos mecanismos e linha do `SecurityConfig` em `classes.md`; diagrama 1 do trecho comum; [ADR-026](decisoes/ADR-026-filtro-jwt-registrado-a-mao.md) | RS-08 | `SecurityConfigTest`: "RS-08: PUT sem token CSRF responde 403 e nada muda", enviado com o cookie de sessão |
| A tentativa de senha é reservada antes da conferência, na mesma operação sincronizada que confere o bloqueio: falhas mais tentativas em andamento não passam de 5, e a reserva é desfeita em todo caminho | `TentativaLoginService` e `AuthService.login` em `classes.md`; UC-03, UC-07, UC-08; diagrama 5 de `atividades.md`; [ADR-027](decisoes/ADR-027-tentativa-reservada-antes-da-conferencia.md) | RS-04 | `TentativaLoginServiceTest`: "RS-04: requisições em paralelo não passam de 5 conferências de senha", "RS-04: exceção inesperada na conferência libera a reserva e não conta falha" e "RS-04: conferência certa libera a reserva e não zera a contagem" |
| No teto de 10 000 e-mails sai a entrada mais antiga não bloqueada; um bloqueio ativo só sai se todas estiverem bloqueadas | `TentativaLoginService.tentar` em `classes.md`; diagrama 5 de `atividades.md`; [ADR-010](decisoes/ADR-010-limite-de-tentativas-de-login.md) | RS-04 | `TentativaLoginServiceTest`: "RS-04: no teto, um bloqueio ativo não é expulso por e-mails novos" |

O teste das requisições em paralelo fica em `TentativaLoginServiceTest`, e não em
`AuthServiceTest`: a reserva é do `TentativaLoginService`, e o `AuthServiceTest` o simula com
Mockito, o que não prova nada sobre concorrência. Os testes que já existem nas duas classes
passam a usar `tentar` no lugar de `estaBloqueado` e `registrarFalha`.

O `test-writer` escreveu na fatia 1 quatro testes além dos planejados. Estão nas linhas do RS-11,
do RS-12, do RS-27 e do RS-33, marcados com "fatia 1, além do planejado".

## O que o PR do nome mudou nos diagramas

O projeto passou a se chamar Tsugira ([ADR-028](decisoes/ADR-028-nome-tsugira.md)) e ganhou o
RF-28. Nenhum endpoint, método de controller, service ou repository, nem chamada de API do
frontend entrou ou saiu.

| Mudança | Onde | Requisito | Teste que a protege |
|---|---|---|---|
| Caso de uso novo UC-35, Consultar Sobre o nome, só de frontend | `casos-de-uso.md`; [`UC-35`](04-uml/sequencia/UC-35-consultar-sobre-o-nome.md); índice de `sequencia/` | RF-28 | `SobreONomePage.test.jsx`, `App.test.jsx` |
| Página nova `SobreONomePage`, na rota pública `/sobre-o-nome` | tabela de páginas de `classes.md`; rotas do frontend e backlog de `05-arquitetura.md` | RF-28 / CA-3 a CA-5 | `SobreONomePage.test.jsx`, `App.test.jsx` |
| Nome e slogan no `Navbar`, link "Sobre o nome" no `Navbar` e no `Footer`, frase de destaque na `HomePage`, título da aba pelo `App` | tabela de páginas de `classes.md`; UC-35 | RF-28 / CA-1 a CA-4 | `Navbar.test.jsx`, `Footer.test.jsx`, `HomePage.test.jsx`, `App.test.jsx` |

## O que o PR da identidade visual mudou nos diagramas

O RF-28 foi revisto (marca TSUGIRA e texto novo da página "Sobre o nome", sem ODS) e entrou o
RNF-09. Nenhum endpoint, método de controller, service ou repository, nem chamada de API do
frontend entrou ou saiu. O que mudou é contrato de componente do frontend, na
[tabela de componentes](04-uml/classes.md#componentes-reutilizáveis) de `classes.md`.

| Mudança | Onde | Requisito | Teste que a protege |
|---|---|---|---|
| Componente novo `Marca`: `role="img"`, `aria-label="Tsugira"` e o texto "TSUGIRA"; usado no `Navbar`, na `HomePage` e no fechamento da `SobreONomePage` | tabela de componentes e de páginas de `classes.md`; UC-35; camadas, árvore e backlog de `05-arquitetura.md` | RF-28 / CA-1 a CA-3 | `Marca.test.jsx`, `Navbar.test.jsx`, `HomePage.test.jsx`, `SobreONomePage.test.jsx` |
| Componente novo `FraseDestaque`, no lugar do texto repetido na `HomePage` e na `SobreONomePage` | os mesmos | RF-28 / CA-2, CA-3 | `FraseDestaque.test.jsx`, `HomePage.test.jsx`, `SobreONomePage.test.jsx` |
| `SobreONomePage` com as seções "Tsugi", "Ra" e "Reconstruir sem esconder" e o fechamento; a página não cita mais ODS | diagrama e tabela do UC-35; tabela de páginas de `classes.md` | RF-28 / CA-3 | `SobreONomePage.test.jsx` |
| `Input` com `type="password"`: estado interno `senhaVisivel` e botão "Mostrar senha" e "Ocultar senha"; sem prop nova | tabela de componentes; UC-01, UC-03; índice de `sequencia/` | RNF-09 / CA-1 | `Input.test.jsx`, `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx` |
| `Button`: prop nova `carregando` (`disabled` e `aria-busy="true"`); o envio do login e do cadastro não aceita o segundo acionamento | tabela de componentes; diagramas de UC-01 e UC-03; índice de `sequencia/` | RNF-09 / CA-2 | `Button.test.jsx`, `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx` |
| `FormField`: prop nova `obrigatorio` ("(obrigatório)" no rótulo e `aria-required="true"`) | tabela de componentes; UC-01, UC-03; índice de `sequencia/` | RNF-09 / CA-3 | `FormField.test.jsx`, `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx` |
| A regra de movimento reduzido de `styles/global.css` passa a alcançar `*::before` e `*::after`, e só esse arquivo desliga o movimento (consulta `reduce`). Um `.module.css` pode esconder estado inicial apenas dentro de `@media (prefers-reduced-motion: no-preference)` e sob o atributo de "pronto" posto pelo JavaScript (`data-pronto`) | seção "Frontend" de `05-arquitetura.md` | RNF-02 | `styles/global.test.js` (a regra de `global.css`); a consulta `no-preference` do módulo, por conferência manual na Fase 6 |
| Revelar ao rolar na `SobreONomePage`: `IntersectionObserver` nativo em um `useLayoutEffect` (`threshold: 0`, `rootMargin: '0px 0px -15% 0px'`); `data-pronto="true"` na raiz e `data-visivel="true"` em cada elemento com `data-revelar` que entra na tela; sem `IntersectionObserver` ou com `prefers-reduced-motion: reduce`, nada é escondido. Sem chamada de API | diagrama, tabela e seção "Revelar ao rolar" do UC-35; tabela de páginas de `classes.md`; seção "Frontend" de `05-arquitetura.md` | RF-28 / CA-5; RNF-02 | `SobreONomePage.test.jsx` (`describe` "SobreONomePage: revelar ao rolar") |
| `Navbar`: os links do menu são `NavLink` do React Router, e o da página atual recebe `aria-current="page"` e o sublinhado dourado; "Criar conta" é o botão de destaque, em coral | tabela de componentes de `classes.md`; backlog de `05-arquitetura.md` | RNF-09 / CA-4 | sem teste dedicado: conferência manual na Fase 6, na linha do RNF-09 / CA-4 |
| Arquivos novos em `styles/`: `efeitos.module.css` (classe `.sublinhado`, que `Navbar` e `Footer` usam por `composes`) e `pagina-formulario.module.css` (layout comum de `LoginPage`, `CadastroCidadaoPage`, `ProtectedRoute` e da tela "em breve" do `App`) | árvore do frontend e backlog de `05-arquitetura.md` | RNF-09 / CA-4 | nenhum próprio: é aparência (CSS), conferida na Fase 6 |

Decisões desta mudança, para o usuário confirmar no PR:

- **Indicação de obrigatório.** O RNF-09 / CA-3 pede "indicação visível" sem dizer qual. Ficou o
  texto "(obrigatório)" depois do rótulo, e não um asterisco: dispensa legenda e é linguagem
  simples (RNF-03). Ele fica fora do nome acessível (`aria-hidden="true"`), porque o leitor de
  tela já anuncia o campo como obrigatório por `aria-required="true"`.
- **Movimento reduzido tem teste.** O teste lê o texto do CSS: não prova o efeito na tela, que o
  jsdom não calcula, mas falha se a regra sumir ou deixar de alcançar os pseudo-elementos, onde
  ficam os indicadores animados. A conferência manual da Fase 6 continua valendo.
- **"Sair" fica sem `carregando`.** A regra 3 do RNF-09 fala de botão de envio; "Sair" não envia
  formulário, e o `Navbar` leva à página inicial antes de a resposta chegar (UC-04).
- **"Informe a senha."** já é a mensagem da `LoginPage` para a senha em branco (RS-17, fatia 1),
  mas não está em `02-requisitos.md`, que só cita "Informe o e-mail." O UC-03 registra as duas.

## O que o PR do logo mudou nos diagramas

Ainda em 2026-12-02, o RF-28 / CA-1 passou a pedir a rachadura da marca entre "TSUGI" e "RA", e o
RF-01 ganhou o CA-9, da dica do campo de senha. Nenhum caso de uso, endpoint, método de
controller, service ou repository, nem chamada de API do frontend entrou ou saiu, e nenhum bloco
Mermaid mudou: só tabelas e texto.

| Mudança | Onde | Requisito | Teste que a protege |
|---|---|---|---|
| `Marca`: três filhos, nesta ordem: o trecho "TSUGI", o fio dourado (elemento vazio, com `aria-hidden="true"`) e o trecho "RA"; o texto do elemento continua "TSUGIRA", e o `aria-label`, "Tsugira" | tabela de componentes de `classes.md`; texto e tabela do UC-35; índice de `sequencia/`; backlog de `05-arquitetura.md`; [ADR-025](decisoes/ADR-025-identidade-visual.md) | RF-28 / CA-1 (vale para CA-2 e CA-3) | `Marca.test.jsx` |
| `CadastroCidadaoPage`: a `dica` do campo "Senha" é exatamente "Mínimo de 8 caracteres, com letras e números", sem citar 72 bytes; a senha de 73 caracteres continua recusada na tela, com a mensagem ao lado do campo, sem chamar a API | tabela "Na tela" do UC-01; índice de `sequencia/`; backlog de `05-arquitetura.md` | RF-01 / CA-9; RS-02, RS-17 | `CadastroCidadaoPage.test.jsx` |

O SVG do README (`docs/img/tsugira-marca.svg`) segue a mesma composição (RF-28), mas não é
componente nem tem teste automatizado: é conferido pela leitura do arquivo, na revisão do PR.

## Conferência de consistência

Fase 3, em 2026-12-01:

- Todo RF (27) tem pelo menos um caso de uso; todo RS (35) tem linha, e só RS-19 e RS-28 não têm
  caso de uso, porque são de banco e de CI.
- Todo caso de uso (34) tem um arquivo de sequência.
- Todo endpoint (32) aparece em um caso de uso, na tabela de rotas de `classes.md` e na tabela de
  chamadas do frontend.
- Toda tabela de `er.md` (6) corresponde a uma entidade de `classes.md`.

Fase 4, em 2026-12-01:

- Os 32 endpoints de [`05-arquitetura.md`](05-arquitetura.md#endpoints) são os mesmos da tabela
  de rotas de `classes.md` e do índice de `sequencia/`, com o mesmo verbo, caminho, perfil e caso
  de uso; as nove operações públicas são as do RS-09.
- Os 34 casos de uso estão distribuídos nas seis fatias, sem sobra nem repetição, e nenhuma
  fatia depende de uma posterior.
- Os 158 critérios de aceitação daquela data (163 desde o RF-28: ver "PR do nome", abaixo) têm
  teste planejado, salvo RF-10 / CA-5, que é conferência manual (RNF-07). Os 35 RS têm teste planejado, salvo o RS-28, que é comprovado pelo CI. O RNF-08 tem
  teste planejado.
- Todo método citado nos diagramas alterados existe em `classes.md` com a mesma grafia:
  `CsrfCookieFilter.doFilterInternal`, `TentativaLoginService.estaBloqueado` e `registrarFalha`,
  `PasswordEncoder.matches`.
- As seis tabelas de `er.md` continuam correspondendo às seis entidades; a Fase 4 não mudou
  tabela, coluna nem chave.
- Os blocos Mermaid alterados na Fase 4 (trecho comum, UC-03, UC-07, UC-08, UC-34, `classes.md`,
  `er.md` e o diagrama de camadas) foram conferidos só pela leitura da sintaxe; a renderização é
  conferida no GitHub, no PR da fase.

Fatia 1, em 2026-12-01:

- O diagrama 1 do trecho comum mudou só em um rótulo e em duas notas: os participantes e as
  mensagens são os mesmos, e nenhum método citado mudou de nome nem de assinatura em `classes.md`.
- O que a correção descreve foi conferido em `SecurityConfig.filterChain`; os nomes dos testes
  citados, nos arquivos de `backend/src/test`.
- O bloco Mermaid alterado foi conferido só pela leitura da sintaxe; a renderização é conferida
  no GitHub, no PR da fatia.

Fatia 1, revisão de segurança, em 2026-12-01:

- `TentativaLoginService.tentar` e `registrarSucesso` têm a mesma grafia e a mesma assinatura em
  `classes.md`, no UC-03, no UC-07 e no UC-08. Nenhum diagrama cita mais `estaBloqueado` nem
  `registrarFalha`; a nota da Fase 4, acima, fala do contrato daquela data.
- O RS-04 continua com os mesmos casos de uso e endpoints; a linha dele ganhou os quatro testes
  planejados. As respostas para uma requisição por vez não mudaram em nenhum dos três casos.
- Os blocos Mermaid alterados (UC-03, UC-07, UC-08, o diagrama 5 de `atividades.md` e o diagrama
  dos services de autenticação em `classes.md`) foram conferidos só pela leitura da sintaxe.

PR do nome, em 2026-12-02:

- São 28 RF, 35 casos de uso e 163 critérios de aceitação: os 157 das seis fatias, os 5 do RF-28
  e RF-10 / CA-5, que é conferência manual. As contagens das notas acima são as daquelas datas.
- O RF-28 tem caso de uso (UC-35), e o UC-35 tem arquivo de sequência. Os cinco critérios têm
  teste de frontend planejado; nenhum tem parte no backend.
- O UC-35 não cita método novo: a única chamada do diagrama, `get("/api/usuarios/eu")`, é a
  recuperação da sessão do UC-05, com a mesma grafia. Os endpoints continuam 32, e as seis tabelas
  de `er.md` continuam correspondendo às seis entidades.
- `SobreONomePage` e `/sobre-o-nome` têm a mesma grafia em `casos-de-uso.md`, em `classes.md`, no
  UC-35, em `05-arquitetura.md` e nesta matriz.
- O nome antigo do projeto não aparece mais em `04-uml/`, em `05-arquitetura.md` nem nesta
  matriz.
- Os três blocos Mermaid alterados (o diagrama do Visitante, o do UC-35 e o de camadas, em
  `05-arquitetura.md`) foram conferidos só pela leitura da sintaxe; a renderização é conferida no
  GitHub, no PR.
- Falta a `03-seguranca.md` acompanhar: a tabela de decisões, o texto e a "Verificação" do RS-04 e
  o RR-7 ainda descrevem o teto antigo. O arquivo é do `security-architect`.

PR da identidade visual, em 2026-12-02:

- São 28 RF, 9 RNF, 35 casos de uso e 167 critérios de aceitação: os 163 dos RF e os 4 do
  RNF-09. Todos têm linha nesta matriz. Sem teste automatizado ficam RF-10 / CA-5 e
  RNF-09 / CA-4, as duas exceções do RNF-07. As contagens das notas acima são as daquelas datas.
- Nenhum caso de uso, endpoint, método de controller, service ou repository, função de serviço
  do frontend nem tabela mudou: continuam 35 casos de uso, 32 endpoints e 6 tabelas. O RNF-09 não
  tem caso de uso próprio; a parte dele que é fluxo (o envio) está em UC-01 e UC-03.
- `Marca`, `FraseDestaque`, `carregando`, `obrigatorio` e `senhaVisivel` têm a mesma grafia em
  `classes.md`, em UC-01, UC-03 e UC-35, no índice de `sequencia/`, em `05-arquitetura.md` e nesta
  matriz. Os rótulos "Mostrar senha" e "Ocultar senha" e o texto "Informe o e-mail." são os do
  RNF-09.
- "ODS" só aparece em `04-uml/`, em `05-arquitetura.md` e nesta matriz para dizer que a página
  "Sobre o nome" não cita ODS.
- As props que já existiam (`variant`, `type`, `id`, `label`, `dica`, `erro`) foram conferidas em
  `frontend/src/components`; a regra de movimento reduzido que já existia, em
  `frontend/src/styles/global.css`, que hoje só alcança `*`.
- Os blocos Mermaid alterados (UC-01, UC-03, UC-35 e o de camadas, em `05-arquitetura.md`) foram
  conferidos só pela leitura da sintaxe; a renderização é conferida no GitHub, no PR.
- Falta a skill `react-components` acompanhar: a lista de componentes previstos ainda não tem
  `Marca` nem `FraseDestaque`. O arquivo não é deste documento.
- A linha do RNF-02 citava `FormField.test.jsx` para rótulo e erro ligados ao campo, mas esses
  testes estão em `Input.test.jsx`; `FormField.test.jsx` nasce neste PR. A linha cita os dois.
- Depois do `/gate`, o contrato passou a registrar três itens que o código já tinha: o revelar ao
  rolar da `SobreONomePage`, o `NavLink` com `aria-current="page"` no `Navbar` e os dois arquivos
  novos de `styles/`. `data-pronto`, `data-revelar`, `data-visivel`, `threshold: 0` e
  `rootMargin: '0px 0px -15% 0px'` têm a mesma grafia no UC-35, em `classes.md`, em
  `05-arquitetura.md`, nesta matriz e em `SobreONomePage.test.jsx`. As contagens acima não mudam.

PR do logo, em 2026-12-02:

- São 168 critérios de aceitação: os 164 dos RF (entrou o RF-01 / CA-9) e os 4 do RNF-09, pela
  contagem das linhas "CA-" de `02-requisitos.md`. Todos têm linha nesta matriz. Continuam 28 RF,
  9 RNF, 35 casos de uso, 32 endpoints e 6 tabelas. As contagens das notas acima são as daquelas
  datas.
- Os trechos "TSUGI" e "RA" da `Marca` têm a mesma grafia em `classes.md`, no UC-35, em
  `05-arquitetura.md`, no ADR-025 e nesta matriz; a dica "Mínimo de 8 caracteres, com letras e
  números", no UC-01, em `05-arquitetura.md` e nesta matriz. A mensagem "A senha é longa demais.
  Use uma senha menor." é a do RF-01 / CA-7.
- O RF-01 / CA-9 não pede método nem chamada nova: a `dica` já é prop do `FormField`, e a recusa
  da senha longa na tela é a validação espelhada do RS-17, o primeiro ramo do diagrama do UC-01.
- Falta `02-requisitos.md` acompanhar: a tabela "Prioridades" ainda soma 126 critérios essenciais
  e 163 no total; com o RF-01 / CA-9 são 127 e 164. O arquivo é do `product-analyst`.

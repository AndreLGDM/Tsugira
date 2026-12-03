# 06 — Matriz de rastreabilidade

> **Situação:** iniciada na Fase 3 e completada na Fase 4 (2026-12-01), com a fatia e os testes
> planejados de cada linha; aguarda a aprovação do usuário. Na Fase 5, cada fatia confere esta
> matriz no portão de qualidade: o arquivo de teste citado precisa existir e conter o identificador. Em
> 2026-12-02, no PR do nome ([ADR-028](decisoes/ADR-028-nome-tsugira.md)), entraram o RF-28 e o
> UC-35. No PR da identidade visual, no mesmo dia, o RF-28 foi revisto e entrou o RNF-09. No PR
> do logo, ainda no mesmo dia, o RF-28 / CA-1 passou a pedir a rachadura entre "TSUGI" e "RA" e
> entrou o RF-01 / CA-9. No **PR de planejamento das lacunas** (2026-12-02, só documentos),
> entraram RF-29 a RF-31, o RNF-10, RS-36 a RS-43 e UC-36 a UC-41, com 56 critérios novos (53 e,
> depois da decisão do usuário sobre a denúncia, mais os 6 de RF-31 / CA-7 a CA-12 no lugar dos 3
> substituídos, CA-4 a CA-6); o resumo está em [O que o PR de planejamento das lacunas mudou](#o-que-o-pr-de-planejamento-das-lacunas-mudou-nos-diagramas).
> No mesmo PR entraram RF-08 / CA-10 e CA-11 (lista de organizações vazia), RF-31 / CA-13
> (anonimização das denúncias na exclusão da conta, P-16) e o RS-44 (decisão única da denúncia,
> PL-10), e o RS-09 passou a ter o par das sugestões de cidade: eram 227 critérios e 44 RS. Nas
> **correções do portão de qualidade** do mesmo PR entraram o RF-32 (página "Ajuda", UC-42), o RS-45
> (denúncia pendente só sai pela decisão do `ADMIN`) e 10 critérios (RF-06 / CA-8, RF-15 / CA-10,
> RF-20 / CA-6, RF-29 / CA-9 e CA-10, RF-30 / CA-4, RF-31 / CA-14 e RF-32 / CA-1 a CA-3); na 2ª
> rodada do portão de qualidade entrou o RF-15 / CA-11: eram 238 critérios e 45 RS; o resumo
> está em [Correções do portão de qualidade](#correções-do-portão-de-qualidade). No **PR de
> senhas** (2026-12-02, documentos) entraram 13 critérios (RF-01 / CA-15 a CA-19, RF-04 / CA-9 e
> CA-10, RF-05 / CA-9 e CA-10, RF-27 / CA-8, RF-29 / CA-11 e CA-12 e RNF-09 / CA-5), mudou o
> texto de 7 (RF-01 / CA-7, CA-9 e CA-12, RF-03 / CA-8, RF-05 / CA-7, RF-29 / CA-6 e RNF-10 /
> CA-10) e entraram o RS-46 e o RS-47: eram 251 critérios, 47 RS e 42 casos de uso. Depois do
> **teste do PR de senhas pelo usuário** (2026-12-02, no mesmo PR) entrou o RF-01 / CA-20 (motivo
> da força), mudou o texto de 17 (RF-01 / CA-9, CA-12, CA-15, CA-16, CA-18 e CA-19, RF-03 / CA-8,
> RF-04 / CA-9, RF-05 / CA-7, CA-9 e CA-10, RF-27 / CA-8, RF-29 / CA-10 a CA-12, RNF-09 / CA-5 e
> RNF-10 / CA-10), a consulta de senha vazada (RF-01 / CA-19) passou da fatia 6 ao PR de senhas,
> pelo backend, e entrou o endpoint `POST /api/auth/senha/vazamento`: são **252 critérios, 47 RS e
> 42 casos de uso**; o resumo está em [O que o PR de senhas mudou](#o-que-o-pr-de-senhas-mudou-nos-diagramas),
> na subseção do teste do usuário. Com a **consulta na pausa da digitação** (PS-16, no mesmo PR)
> mudou o texto de RF-01 / CA-19 e CA-20, RF-05 / CA-10 e RF-29 / CA-12 e das linhas de RS-46 e
> RS-47, com os testes renomeados e novos, e entrou o risco aceito RR-21; a contagem não muda
> ([subseção própria](#consulta-na-pausa-ps-16)). Com a **falha da consulta** (PS-17, no mesmo PR)
> mudaram as linhas de RF-01 / CA-19, RS-47, RR-20 e RR-21, com o teste (e) do RS-47 renomeado, e o
> RR-21 passou a aceito pelo usuário; a contagem não muda ([subseção própria](#falha-da-consulta-ps-17)).
> Na **fatia 2** (2026-12-03, decisões do usuário) entraram 4 critérios (RF-04 / CA-11, RF-06 /
> CA-9, RF-08 / CA-12 e RNF-10 / CA-14), mudou o texto de RF-03 / CA-3 e de RF-11 / CA-5 e a
> linha do RS-21 (link completado na tela e duas mensagens de recusa,
> [ADR-034](decisoes/ADR-034-link-completado-na-tela.md)); com RF-01 / CA-21 e RNF-10 / CA-13,
> que o PR 4 criou sem atualizar o total, eram 258 critérios. No mesmo dia entrou o RNF-10 / CA-15
> (aviso passageiro, o componente `Toast`), com RF-04 / CA-5 e RNF-10 / CA-4 revistos: eram 259
> critérios. Ainda no mesmo dia entrou o RF-04 / CA-12 (a saída que falha mantém a sessão e mostra
> o aviso de erro com "Tentar de novo"): são **260 critérios**, 47 RS e 42 casos de uso; o resumo
> está em [O que a fatia 2 mudou](#o-que-a-fatia-2-mudou-nos-diagramas).

Esta matriz liga cada requisito ao caso de uso, ao diagrama de sequência, ao endpoint, à fatia em
que é construído e aos testes que o comprovam. Tem uma linha por requisito funcional, uma por
critério de aceitação, uma por requisito de segurança e uma para cada um dos RNF-08, RNF-09 e
RNF-10. Os requisitos estão em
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
  identidade visual" é o PR seguinte, só de frontend e também fora das seis fatias. "PR de
  senhas" e "PR 4" (a base de usabilidade do RNF-10) são os dois PRs que vêm depois do
  planejamento das lacunas e antes da fatia 2, nessa ordem. "Depois da 6" é o RF-31, de
  prioridade desejável: só é construído se houver tempo.
- A coluna **Testes** traz os testes **planejados**: o nome da classe ou do arquivo de teste. O
  identificador do requisito vai no nome do teste, como manda o ciclo TDD estrito: no backend, no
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
| Unidade | `SenhaValidaValidatorTest`, em `.../validation/` (PR de senhas) | o `SenhaValidaValidator` sozinho, sem Spring: `isValid`, as mensagens do RS-02 e `conferivel` |
| Inicialização | `AdminInicializadorTest`, `DemoInicializadorTest` e `SecurityConfigInicializacaoTest`, em `.../config/`; na fatia 6, `EmailSenderInicializacaoTest` | o contexto do Spring subindo (ou recusando subir) com cada configuração |
| Cliente HTTP | `frontend/src/services/apiClient.test.js` | o `apiClient`, com a rede simulada |
| Componente | `<Componente>.test.jsx`, na pasta do componente | um componente reutilizável, por comportamento |
| Módulo | `formatarData.test.js`, `textosDeLista.test.js` e `regraDaSenha.test.js`, em `frontend/src/` | uma função do frontend que não desenha tela |
| Página | `<Pagina>.test.jsx`, na pasta da página; `App.test.jsx` e `SessaoProvider.test.jsx`, em `frontend/src/` | uma tela, com os serviços simulados: carregando, vazio, erro, sucesso e rota protegida |
| Lint | `npm run lint` | regras do ESLint que o RS-07, o RS-20 e o RS-33 pedem |
| CI | job `seguranca` de `.github/workflows/ci.yml` | segredos e dependências |
| Revisão | revisão de segurança no portão de qualidade | só onde não cabe teste |

Os testes de controller exercitam a aplicação inteira, e não o controller isolado, porque os
critérios de aceitação e os testes que `03-seguranca.md` atribui a essa camada atravessam mais
de uma requisição: cadastrar e depois entrar, rejeitar a organização e depois buscar. Toda regra
de negócio dos services continua com teste de unidade em JUnit 5 + Mockito, sem banco (decisão do
usuário na Fase 4).

## Requisitos funcionais

| RF | UC | Sequência | Endpoint | Fatia | Testes planejados |
|---|---|---|---|---|---|
| RF-01 Cadastro de cidadão | UC-01; UC-03 (login depois do cadastro, CA-11 e CA-14) | UC-01 (diagramas 1 a 3), UC-03 | `POST /api/usuarios`; `POST /api/auth/senha/vazamento` (CA-19) | 1; os textos revistos de CA-7 e CA-9, CA-12 e CA-15 a CA-20 no PR de senhas (o CA-19 desde o teste do usuário); CA-10, CA-11, CA-13, CA-14 (passou da 6), o "Não atendido" do CA-15 e o CA-21 (nome aparado, decisão (b)) no PR 4; a frase do CA-6 na 6 | `UsuarioServiceTest`, `UsuarioControllerTest`, `UsuarioRepositoryTest`, `SenhaValidaValidatorTest`, `VazamentoSenhaServiceTest`, `AuthControllerTest`; `CadastroCidadaoPage.test.jsx`, `LoginPage.test.jsx`, `App.test.jsx`, `RegrasDaSenha.test.jsx`, `regraDaSenha.test.js`, `Input.test.jsx`, `FormField.test.jsx`, `CampoDataDeNascimento.test.jsx`, `AvisoDeSaida.test.jsx` |
| RF-02 Idade mínima de 18 anos | UC-01, UC-02 | UC-01, UC-02 | `POST /api/usuarios`, `POST /api/organizacoes` | 1, 2 | `UsuarioServiceTest`, `UsuarioControllerTest`, `OrganizacaoServiceTest`, `OrganizacaoControllerTest`; `CadastroCidadaoPage.test.jsx`, `CadastroOrganizacaoPage.test.jsx` |
| RF-03 Cadastro de organização | UC-02; UC-03 (login depois do cadastro, CA-9 e CA-10) | UC-02, UC-03; UC-01, diagrama 3 (a consulta de senha vazada) | `POST /api/organizacoes`; `POST /api/auth/senha/vazamento` (do PR de senhas) | 2 (com o CA-8 revisto no PR de senhas, o CA-10, que estava na 6, e o CA-3 reescrito em 2026-12-03) | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`; `CadastroOrganizacaoPage.test.jsx`, `LoginPage.test.jsx` |
| RF-04 Entrar e sair | UC-03, UC-04, UC-05; UC-11 (volta ao detalhe depois do login, CA-8) | UC-03, UC-04, UC-05, UC-11; trecho comum, seção 3 (volta à tela de origem) | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/usuarios/eu` | 1; CA-9 e CA-10 no PR de senhas; os textos novos de CA-2 e CA-5, CA-7 e CA-8 no PR 4; CA-11, CA-12 e o aviso passageiro do CA-5 na 2 | `AuthServiceTest`, `TentativaLoginServiceTest`, `AuthControllerTest`, `SenhaValidaValidatorTest`; `LoginPage.test.jsx`, `Navbar.test.jsx`, `HomePage.test.jsx`, `ProtectedRoute.test.jsx`, `SessaoProvider.test.jsx`, `App.test.jsx` |
| RF-05 Consultar e editar os próprios dados | UC-05, UC-06, UC-07 | UC-05, UC-06, UC-07; UC-01, diagrama 3 (a consulta de senha vazada) | `GET /api/usuarios/eu`, `PUT /api/usuarios/eu`, `PUT /api/usuarios/eu/senha`; `POST /api/auth/senha/vazamento` (do PR de senhas) | 1 (a consulta pela API), 6 (com CA-9 e CA-10, registrados no PR de senhas) | `UsuarioServiceTest`, `UsuarioControllerTest`; `MeusDadosPage.test.jsx`, `SessaoProvider.test.jsx` |
| RF-06 Acesso por perfil e por dono | todos os casos com endpoint; UC-03 (o aviso no login de quem veio de uma tela protegida, CA-9) | trecho comum (a seção 3 é a sessão expirada, CA-7, o rascunho, CA-8, e o aviso de tela protegida, CA-9); UC-03 (CA-9); fluxos 401 e 403 de UC-05 a UC-08, de UC-13 a UC-32 e de UC-39 a UC-41 | todos os endpoints | 1 a 6; CA-7 e CA-8 no PR 4 (o rascunho de cada formulário, na fatia dele); CA-9 na 2 | `SecurityConfigTest` e os casos 401 e 403 de cada `<Classe>ControllerTest`; `OportunidadeServiceTest`, `InscricaoServiceTest`; `ProtectedRoute.test.jsx`, `LoginPage.test.jsx`, `Navbar.test.jsx`, `App.test.jsx`, `apiClient.test.js`, `SessaoProvider.test.jsx` |
| RF-07 Perfil da própria organização | UC-13, UC-14 | UC-13, UC-14 | `GET /api/organizacoes/minha`, `PUT /api/organizacoes/minha` | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`; `MinhaOrganizacaoPage.test.jsx` |
| RF-08 Aprovar ou rejeitar organizações | UC-25, UC-26, UC-27 | UC-25, UC-26, UC-27 | `GET /api/organizacoes`, `POST /api/organizacoes/{id}/aprovacao`, `POST /api/organizacoes/{id}/rejeicao` | 2 (com o CA-12, de 2026-12-03, só na tela); CA-5 na 4 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`, `OrganizacaoRepositoryTest`, `OportunidadeControllerTest`; `AdminOrganizacoesPage.test.jsx` |
| RF-09 Gerenciar categorias (CRUD 1) | UC-09, UC-28, UC-29, UC-30 | UC-09, UC-28, UC-29, UC-30 | `GET /api/categorias`, `POST /api/categorias`, `PUT /api/categorias/{id}`, `DELETE /api/categorias/{id}` | 3 | `CategoriaServiceTest`, `CategoriaControllerTest`, `CategoriaRepositoryTest`; `AdminCategoriasPage.test.jsx`, `BuscaPage.test.jsx` |
| RF-10 Restrições de tema e de idade | UC-09, UC-15, UC-17, UC-18, UC-26, UC-27, UC-28, UC-29, UC-34 | os mesmos | CA-1: migração das categorias iniciais, lida por `GET /api/categorias`; CA-2 a CA-4: telas de UC-15, UC-17, UC-28 e UC-29; CA-5: conferência manual na Fase 7 | 3, 4; CA-5 na Fase 7 | `CategoriaRepositoryTest`; `AdminCategoriasPage.test.jsx`, `OportunidadeFormPage.test.jsx`, `BuscaPage.test.jsx` |
| RF-11 Criar oportunidade (CRUD 2) | UC-15; UC-13 (aviso de organização não aprovada, CA-9); UC-17 (local e início, CA-7, CA-8) | UC-15, UC-13, UC-17; diagrama 3 de `atividades.md` | `POST /api/oportunidades`; `GET /api/organizacoes/minha` (CA-9) | 4 (com o CA-5 reescrito em 2026-12-03); a mensagem do CA-9 em "Minha organização", na 2 | `OportunidadeServiceTest`, `OportunidadeControllerTest`; `OportunidadeFormPage.test.jsx`, `MinhaOrganizacaoPage.test.jsx` |
| RF-12 Listar as próprias oportunidades (CRUD 2) | UC-16 | UC-16 | `GET /api/organizacoes/minha/oportunidades` | 4 | `OportunidadeServiceTest`, `OrganizacaoControllerTest`, `OportunidadeRepositoryTest`; `MinhasOportunidadesPage.test.jsx` |
| RF-13 Editar oportunidade (CRUD 2) | UC-17 | UC-17 | `PUT /api/oportunidades/{id}` | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest`; `OportunidadeFormPage.test.jsx` |
| RF-14 Remover oportunidade (CRUD 2) | UC-18 | UC-18 | `DELETE /api/oportunidades/{id}` | 4; o aviso de CA-2 na 5 | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `InscricaoControllerTest`; `MinhasOportunidadesPage.test.jsx`, `MinhasInscricoesPage.test.jsx` |
| RF-15 Busca pública com filtros | UC-10 | UC-10 (diagrama 1, a busca; diagrama 2, as sugestões de cidade) | `GET /api/oportunidades`, `GET /api/oportunidades/cidades` | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `OportunidadeRepositoryTest`; `BuscaPage.test.jsx` |
| RF-16 Detalhe da oportunidade | UC-11, UC-22; UC-41 (o detalhe da oportunidade retirada responde 404, CA-5, desejável) | UC-11, UC-22, UC-41 | `GET /api/oportunidades/{id}`, `GET /api/inscricoes/minhas?oportunidadeId=` | 4; CA-2 e CA-3 na 5 | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `InscricaoControllerTest`; `OportunidadeDetalhePage.test.jsx` |
| RF-17 Destaque para mulheres | UC-10, UC-11 | UC-10, UC-11 | `GET /api/oportunidades?publicoPrioritario=MULHERES`, `GET /api/oportunidades/{id}` | 4 | `OportunidadeControllerTest`; `BuscaPage.test.jsx`, `OportunidadeDetalhePage.test.jsx`, `HomePage.test.jsx` |
| RF-18 Remover oportunidade fora das regras | UC-18; UC-41 (retirar do ar pela denúncia, desejável, com o mesmo `OportunidadeService.remover`) | UC-18, UC-41 | `DELETE /api/oportunidades/{id}`; `PUT /api/denuncias/{id}/situacao` (desejável) | 4; o aviso de CA-1 na 5 | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `InscricaoControllerTest`; `OportunidadeDetalhePage.test.jsx` |
| RF-19 Inscrever-se (CRUD 3) | UC-21; UC-11 (próximo passo depois da inscrição, CA-10) | UC-21, UC-11 | `POST /api/inscricoes` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`, `InscricaoRepositoryTest`; `OportunidadeDetalhePage.test.jsx` |
| RF-20 Listar as próprias inscrições (CRUD 3) | UC-22 | UC-22 | `GET /api/inscricoes/minhas` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`, `InscricaoRepositoryTest`; `MinhasInscricoesPage.test.jsx` |
| RF-21 Editar a mensagem da inscrição (CRUD 3) | UC-23 | UC-23 | `PUT /api/inscricoes/{id}` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`; `MinhasInscricoesPage.test.jsx` |
| RF-22 Cancelar inscrição (CRUD 3) | UC-24 | UC-24 | `DELETE /api/inscricoes/{id}` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`; `MinhasInscricoesPage.test.jsx` |
| RF-23 Listar as inscrições de uma oportunidade (CRUD 3) | UC-19 | UC-19 | `GET /api/inscricoes?oportunidadeId=` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`, `InscricaoRepositoryTest`; `InscricoesOportunidadePage.test.jsx` |
| RF-24 Alterar o status de uma inscrição (CRUD 3) | UC-20 | UC-20 | `PUT /api/inscricoes/{id}/status` | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`; `InscricoesOportunidadePage.test.jsx`, `MinhasInscricoesPage.test.jsx` |
| RF-25 Listar, desativar e reativar usuários | UC-31, UC-32 | UC-31, UC-32 | `GET /api/usuarios`, `PUT /api/usuarios/{id}/situacao` | 6 | `UsuarioServiceTest`, `UsuarioControllerTest`; `AdminUsuariosPage.test.jsx` |
| RF-26 Indicadores públicos | UC-12 | UC-12 | `GET /api/indicadores` | 6 | `OportunidadeServiceTest`, `OportunidadeRepositoryTest`, `IndicadorControllerTest`; `IndicadoresPage.test.jsx` |
| RF-27 Excluir a própria conta | UC-08 | UC-08 | `POST /api/usuarios/eu/exclusao` | 6 (com CA-8, registrado no PR de senhas) | `UsuarioServiceTest`, `UsuarioControllerTest`, `UsuarioRepositoryTest`, `InscricaoRepositoryTest`, `OportunidadeRepositoryTest`, `OrganizacaoRepositoryTest`; `MeusDadosPage.test.jsx` |
| RF-28 Identidade do Tsugira e página "Sobre o nome" | UC-35 | UC-35 | nenhum: telas `SobreONomePage`, `Navbar`, `Footer`, `HomePage` e `App` e componentes `Marca` e `FraseDestaque`, sem chamada de API nova | PR do nome; a marca TSUGIRA e o texto novo, no PR da identidade visual; os trechos "TSUGI" e "RA", no PR do logo | `SobreONomePage.test.jsx`, `Navbar.test.jsx`, `Footer.test.jsx`, `HomePage.test.jsx`, `App.test.jsx`, `Marca.test.jsx`, `FraseDestaque.test.jsx` |
| RF-29 Recuperar a senha por e-mail | UC-36, UC-37; UC-03 (link e mensagem no login; aviso de senha igual à anterior, CA-12) | UC-36, UC-37; diagrama 6 de `atividades.md`; trecho comum (corte de sessões); UC-01, diagrama 3 (a consulta de senha vazada) | `POST /api/auth/senha/pedido`, `POST /api/auth/senha/redefinicao`; `POST /api/auth/senha/vazamento` (do PR de senhas) | 6 (com CA-11 e CA-12, registrados no PR de senhas) | `RedefinicaoSenhaServiceTest`, `LinkRedefinicaoServiceTest`, `LimiteRedefinicaoServiceTest`, `ConsoleEmailSenderTest`, `SmtpEmailSenderTest`, `AuthControllerTest`, `RedefinicaoSenhaRepositoryTest`, `EmailSenderInicializacaoTest`; `EsqueciSenhaPage.test.jsx`, `NovaSenhaPage.test.jsx`, `LoginPage.test.jsx` |
| RF-30 Página "Como funciona" | UC-38 | UC-38 | nenhum: tela `ComoFuncionaPage` e links no `Footer` e no `main` da `HomePage`, sem chamada de API | 6 | `ComoFuncionaPage.test.jsx`, `Footer.test.jsx`, `HomePage.test.jsx`, `App.test.jsx` |
| RF-31 Denunciar oportunidade (desejável) | UC-39, UC-40, UC-41; UC-11 (botão e aviso "já denunciou"); UC-18 (a remoção pelo `ADMIN` fecha as pendentes como `RETIRADA`; a da organização não muda denúncia, RS-45); UC-08 (anonimiza as do cidadão; a exclusão da organização não muda denúncia) | UC-39 (diagramas 1 e 2), UC-40, UC-41, UC-11; blocos `opt` de UC-08 e UC-18 | `POST /api/denuncias`, `GET /api/denuncias/minha`, `GET /api/denuncias`, `PUT /api/denuncias/{id}/situacao` | depois da 6, se houver tempo | `DenunciaServiceTest`, `DenunciaControllerTest`, `DenunciaRepositoryTest`, `OportunidadeServiceTest`, `UsuarioServiceTest`; `OportunidadeDetalhePage.test.jsx`, `AdminDenunciasPage.test.jsx`, `Navbar.test.jsx` |
| RF-32 Página "Ajuda" | UC-42 (os links "Ajuda" de outras telas são links de entrada da página, sem caso de uso próprio) | UC-42 | nenhum: tela `AjudaPage` e link no `Footer`, com `CONTATO_EMAIL` lido no build | PR 4 | `AjudaPage.test.jsx`, `Footer.test.jsx`, `App.test.jsx` |

Os três CRUDs do edital, operáveis pela interface:

| CRUD | Criar | Listar | Atualizar | Remover | Fatia |
|---|---|---|---|---|---|
| 1 — `Categoria` | UC-28 | UC-09 | UC-29 | UC-30 | 3 |
| 2 — `Oportunidade` | UC-15 | UC-16, UC-10, UC-11 | UC-17 | UC-18 | 4 |
| 3 — `Inscricao` | UC-21 | UC-22, UC-19 | UC-23, UC-20 | UC-24 | 5 |

## Testes planejados por critério de aceitação

Uma linha para cada um dos 260 critérios de [`02-requisitos.md`](02-requisitos.md): os 240 dos
requisitos funcionais (166 essenciais, 61 importantes e 13 desejáveis) e os 20 dos RNF (5 do
RNF-09 e 15 do RNF-10). Eram 252 até o PR de senhas; o PR 4 acrescentou 2 (RF-01 / CA-21 e
RNF-10 / CA-13) e a fatia 2, em 2026-12-03, mais 6 (RF-04 / CA-11 e CA-12, RF-06 / CA-9, RF-08 /
CA-12 e RNF-10 / CA-14 e CA-15, os quatro primeiros de requisitos essenciais), além de reescrever RF-03 /
CA-3 e RF-11 / CA-5 e de rever RF-04 / CA-5 e RNF-10 / CA-4 (aviso passageiro),
marcados "**fatia 2**" na linha. O PR de senhas acrescentou 13 (RF-01 / CA-15 a CA-19, RF-04 / CA-9 e
CA-10, RF-05 / CA-9 e CA-10, RF-27 / CA-8, RF-29 / CA-11 e CA-12 e RNF-09 / CA-5) e mudou o texto
de 7 (RF-01 / CA-7, CA-9 e CA-12, RF-03 / CA-8, RF-05 / CA-7, RF-29 / CA-6 e RNF-10 / CA-10),
marcados "**PR de senhas**" na linha. O teste do PR de senhas pelo usuário acrescentou 1 (RF-01 /
CA-20) e mudou o texto de 17 (RF-01 / CA-9, CA-12, CA-15, CA-16, CA-18 e CA-19, RF-03 / CA-8,
RF-04 / CA-9, RF-05 / CA-7, CA-9 e CA-10, RF-27 / CA-8, RF-29 / CA-10 a CA-12, RNF-09 / CA-5 e
RNF-10 / CA-10), marcados "**teste do usuário**" na linha. Eram 168 até o planejamento das lacunas, que acrescentou 59 e mudou o
texto de 9 (RF-01 / CA-6, CA-7 e CA-9, RF-04 / CA-2 e CA-5, RF-11 / CA-1, RF-15 / CA-6, RF-16 /
CA-1 e RNF-09 / CA-1); dos 59, os 3 últimos são RF-08 / CA-10 e CA-11 e RF-31 / CA-13. As
correções do portão de qualidade acrescentaram 10 (RF-06 / CA-8, RF-15 / CA-10, RF-20 / CA-6, RF-29 / CA-9
e CA-10, RF-30 / CA-4, RF-31 / CA-14, RF-32 / CA-1 a CA-3) e mudaram o texto de outros, listados
em [Correções do portão de qualidade](#correções-do-portão-de-qualidade); a 2ª rodada do portão de qualidade acrescentou 1 (RF-15 / CA-11). As linhas de RF-31 / CA-4 a CA-6, marcados
"substituído" nos requisitos, ficam como registro, sem teste e fora da contagem. O teste leva
o identificador do critério no nome. "—" na coluna de uma camada quer dizer que o critério não
tem parte naquela camada. A validação espelhada dos formulários, que não é critério de nenhum
RF, é comprovada pelos testes do RS-17.

### Conta e acesso

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-01 / CA-1 | cadastro válido: 201, perfil `CIDADAO`, resposta sem senha nem data de nascimento | 1 | `UsuarioServiceTest`, `UsuarioControllerTest` | `CadastroCidadaoPage.test.jsx` |
| RF-01 / CA-2 | e-mail já cadastrado: 409 | 1 | `UsuarioServiceTest`, `UsuarioControllerTest`, `UsuarioRepositoryTest` | `CadastroCidadaoPage.test.jsx` |
| RF-01 / CA-3 | três campos inválidos: 400 com `campos`, mensagem ao lado de cada campo | 1 | `UsuarioControllerTest` | `CadastroCidadaoPage.test.jsx` |
| RF-01 / CA-21 (nome aparado; decisão (b) do usuário) | o nome é aparado antes de conferido e de gravado, também de espaço não separável (U+00A0) nas pontas: pela API, `"  M  "` recebe 400 em `campos.nome` com "O nome deve ter de 2 a 120 caracteres." e nada é criado, como o nome só de espaços não separáveis; `"  Maria Souza  "` recebe 201 com `Maria Souza` gravado e na resposta; na tela, `"  M  "` mostra a mesma mensagem sem chamar a API, e o corpo enviado leva o nome aparado (UC-01, diagrama 1, ramo "nome aparado com menos de 2 caracteres"; `UsuarioService.criarUsuario`, `validarCadastro`) | PR 4 | `UsuarioServiceTest` (o nome gravado sem espaços nas pontas, inclusive U+00A0; o aparado com 1 caractere e o nome só com U+00A0 lançam `CampoInvalidoException` com a chave `nome`, antes da idade), `UsuarioControllerTest` (o 400 em `campos.nome`, também com o nome só de U+00A0, e o 201 com o nome aparado, contra `tsugira_test`) | `CadastroCidadaoPage.test.jsx` (`"  M  "` sem chamar a API; o corpo com o nome aparado) |
| RF-01 / CA-4 | `perfil` no corpo: 400, nada criado | 1 | `UsuarioControllerTest` | — |
| RF-01 / CA-5 | sem o aceite: 400 com a mensagem | 1 | `UsuarioControllerTest` | — |
| RF-01 / CA-6 | aviso de privacidade e caixa desmarcada; sem o aceite a API não é chamada. **Alterado (PL-7):** o aviso traz a frase "Usamos seu e-mail para você entrar e, se você pedir, para enviar o link de criar uma nova senha." | 1; a frase, na 6 | — | `CadastroCidadaoPage.test.jsx`, inclusive "RS-31: o aviso de privacidade diz para que o e-mail é usado" (fatia 6) |
| RF-01 / CA-7 | senhas fora da política: 400 no campo `senha`, nenhum usuário criado. **PR de senhas:** `12345678`, `abcdefgh`, `abcdefg1`, `abcdef1!` (sem maiúscula), `ABCDEF1!` (sem minúscula), `Abcdefg!` (sem número) e `Abcdefg1` (sem símbolo) respondem "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."; 73 caracteres que cumprem as demais regras, "A senha pode ter até 72 caracteres."; `Abcdef1!`, `Abcdef1_` e `Abcdef1-`: 201 (UC-01, diagrama 1, ramo 400; `SenhaValidaValidator.isValid`). **Alterado na aprovação (2026-12-02):** maiúscula e minúscula obrigatórias | 1; o símbolo, a maiúscula, a minúscula e a mensagem da senha longa, no PR de senhas | `UsuarioControllerTest` ("RS-02: cadastro responde 400 quando a senha não cumpre a política", com os sete casos de composição, inclusive sem maiúscula `abcdef1!` e sem minúscula `ABCDEF1!`; "RS-02: cadastro aceita senha nos limites", com `Abcdef1!`, `Abcdef1_` e `Abcdef1-`), `SenhaValidaValidatorTest` (a composição conferida depois de caracteres, mínimo e máximo) | — |
| RF-01 / CA-8 | e-mail com acento ou com 255 caracteres: 400 | 1 | `UsuarioControllerTest` | — |
| RF-01 / CA-9 | **Teste do usuário:** "Senha" sem dica em texto (sai `DICA_DA_SENHA`; a lista do CA-15 faz esse papel e não cita 72); sem `maxLength`: com 73 caracteres que cumprem as demais regras, digitados ou colados, o campo guarda os 73 e, na hora, "A senha pode ter até 72 caracteres." junto ao campo, com o estilo de alerta do CA-16 e `aria-live="polite"`; com 72, nenhum aviso; de 73 para 72, o aviso some; enviando com 73, erro do campo e a API não é chamada; com caractere fora do conjunto e mais de 72, vale a mensagem do caractere (UC-01, diagrama 2, laço da digitação, e tabela "Na tela"; `avisoDaSenha(senha)` na digitação, `validarSenha(senha)` no envio). Antes (PR de senhas): dica "Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo." e a senha longa só no envio | PR do logo; a dica fora e o aviso imediato da senha longa, no PR de senhas (teste do usuário) | — (o 400 do backend para a senha longa é o do CA-7) | `CadastroCidadaoPage.test.jsx` (sem dica no campo; "RS-02: senha acima de 72 caracteres mostra o aviso na hora e bloqueia o envio, digitada ou colada, sem cortar o texto"), `regraDaSenha.test.js` (`avisoDaSenha` com 72, 73 e com caractere fora do conjunto e 73) |
| RF-01 / CA-10 | link "Já tem conta? Entrar" no cadastro leva ao login, sem enviar nada | PR 4 | — | `CadastroCidadaoPage.test.jsx`, `App.test.jsx` |
| RF-01 / CA-11 | depois do 201, a tela de login abre com "Conta criada. Entre para continuar.", "E-mail" preenchido e "Senha" vazia e com o foco; nenhuma sessão é aberta: uma tela protegida aberta em seguida leva ao login (UC-01, UC-03) | PR 4 | — (o cadastro já não abre sessão: a resposta do UC-01 não traz cookie) | `CadastroCidadaoPage.test.jsx`, `LoginPage.test.jsx`, `App.test.jsx` |
| RF-01 / CA-12 | campo obrigatório "Confirmar senha", com mostrar e ocultar. Com o foco e menos caracteres que "Senha", nenhuma mensagem; ao sair do campo com algo digitado (desde a 4ª rodada do portão do PR 4; focar e sair sem digitar não conta, RNF-10 / CA-13) ou ao chegar ao mesmo tamanho, a mensagem como texto, e daí em diante a cada alteração, até "As senhas são iguais."; anúncio com `aria-live="polite"`; vazio: "Confirme a senha."; diferente ou vazio, a API não é chamada; o campo não vai no corpo (P-17). **PR de senhas:** a mensagem passa a "As senhas ainda não são iguais.", também como erro do campo no envio (UC-01, diagrama 2, laço da confirmação; `avisoDaConfirmacao(senha, confirmacao, conferida)` na digitação e `conferirConfirmacao(senha, confirmacao)` no envio; o `aviso` do `FormField`). **Teste do usuário:** "As senhas ainda não são iguais." com ícone e cor de alerta e "As senhas são iguais." com ícone e cor de sucesso (a prop `sucesso` do `FormField`), os dois diferentes da dica; colar em "Confirmar senha" é bloqueado, com "Digite a senha de novo para confirmar." (o `Input` com `confirmacao`; UC-01, diagrama 2, `opt` de colar) | PR de senhas | — (o `CadastroUsuarioRequest` não muda) | `CadastroCidadaoPage.test.jsx`, `regraDaSenha.test.js`, `FormField.test.jsx` (alerta e sucesso com ícone, aparência diferente da dica), `Input.test.jsx` ("RS-46: o campo de confirmação impede colar e mostra o aviso") |
| RF-01 / CA-13 | data de nascimento em "Dia", "Mês" e "Ano", com `inputmode="numeric"`; 10, 5 e 1990 enviam `1990-05-10`; 31 de fevereiro: "Informe uma data válida."; **alterado:** ano "90": "Informe o ano com 4 números, como 1990."; nos dois, sem chamar a API. **Ajustes do usuário (PR 4, revistos depois da revisão de experiência):** avanço do foco ao completar 2 algarismos em "Dia" e em "Mês", com o conteúdo do campo seguinte selecionado; `Backspace` em campo vazio volta ao anterior; a data inteira colada (`d/m/aaaa` com `/`, `-`, `.` ou espaço, ou `ddmmaaaa`) em qualquer campo preenche os três; ao sair do grupo com algo digitado, a primeira mensagem que se aplicar ("Informe o dia.", "Informe o mês.", "Informe o ano.", "Informe o dia e o mês.", "Informe o dia e o ano.", "Informe o mês e o ano.", os três vazios, ano sem 4, data inexistente, menor de 18), com o ícone dos avisos; destaque só nos vazios ou, sem vazio, nos três; focar e sair sem digitar, sem mensagem; com a mensagem na tela, recalculada a cada mudança; o envio usa as mesmas mensagens (UC-01, diagrama 1, blocos `opt` da data, e tabela "Na tela": `CampoDataDeNascimento({ dia, mes, ano, aoMudar, aoSairDoGrupo, erro })`, `validarData(dia, mes, ano)` exportada e devolvendo só o texto, `alterarData`, `sairDaData`, `montarData(dia, mes, ano)`, `validarCadastro` com `dia`, `mes` e `ano`, erro na chave `dataNascimento` e foco em "Dia") | PR 4 | — | `validacao.test.js` (`validarData`: só o dia vazio, "Informe o dia."; só o mês, "Informe o mês."; só o ano, "Informe o ano."; dia e mês vazios, "Informe o dia e o mês."; dia e ano, "Informe o dia e o ano."; mês e ano, "Informe o mês e o ano."; os três, "Informe a data de nascimento."; "90" com dia e mês preenchidos, a mensagem do ano; 31/02/1990, "Informe uma data válida."; menor de 18, a da idade; 10/05/1990, `undefined`; `validarCadastro` com só o dia vazio devolve `dataNascimento` "Informe o dia."), `CampoDataDeNascimento.test.jsx` (legenda, três campos rotulados com `inputmode` e `autocomplete`, dica com ponto final, um único erro ligado aos três por `aria-describedby`, sem `type="date"`; digitar ou colar "1a2b3" em "Dia" ou "Mês" chama `aoMudar` com "12", e "19a90x5" em "Ano", com "1990"; digitar "10" em "Dia" com "02" em "Mês" leva o foco a "Mês" com "02" selecionado, e "12" em "Mês", a "Ano"; `Backspace` em "Ano" vazio leva a "Mês", e em "Mês" vazio, a "Dia"; colar `7/12/2000`, `07/12/2000`, `07-12-2000`, `07.12.2000`, `07 12 2000` e `07122000` em "Ano" chama `aoMudar({ dia: "07", mes: "12", ano: "2000" })` uma vez; Tab de "Dia" para "Mês" não chama `aoSairDoGrupo`, e de "Ano" para fora do grupo chama uma vez; com `erro` e só "Mês" vazio, só "Mês" com `aria-invalid="true"`; com `erro` e nenhum vazio, os três; o `erro` com `IconeDoAviso` e "Erro:" no início do texto lido pelo leitor de tela, numa região `aria-live="polite"` sempre presente; a altura reservada é conferência manual), `CadastroCidadaoPage.test.jsx` (o corpo com `1990-05-10` e sem `dia`, `mes` e `ano`; as mensagens de 31/2, "90", "Informe o dia." e menor de 18 sem chamar a API, no envio e ao sair do grupo; focar "Dia" e sair sem digitar, nenhuma mensagem; com só o dia preenchido e sair, "Informe o mês e o ano."; digitar o mês 5, "Informe o ano." sem sair do grupo; completar o ano 1990, nenhuma; o foco em "Dia" no envio) |
| RF-01 / CA-14 | no login depois do cadastro, o e-mail cadastrado e "Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se estiver errado, fale com a equipe pela página Ajuda." (PL-8; **alterado:** a segunda frase), com "Ajuda" como link para `/ajuda`; sem `state.email` (login aberto direto), nada disso aparece (UC-03, nota do diagrama e tabela "Na tela"; a página é a do UC-42). **PR 4:** passou da fatia 6 | PR 4 | — | `LoginPage.test.jsx` (com `state.email`, o e-mail, a frase exata e o link `/ajuda`; sem `state.email`, nenhum dos três), `App.test.jsx` (do cadastro aceito ao login com o texto, e o link leva à `AjudaPage`) |
| RF-01 / CA-15 | **PR de senhas:** logo abaixo de "Senha", antes de digitar, a lista "Pelo menos 8 caracteres", "Uma letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo" e "Só letras sem acento, números e símbolos, sem espaços", os seis pendentes, com ícone e "Atendido" ou "Pendente" em texto; marcada em tempo real a cada caractere digitado, colado ou apagado (`tsugira`: só "Uma letra minúscula" e "Só letras sem acento, números e símbolos, sem espaços"; `tsugira1`: também "Pelo menos 8 caracteres" e "Um número"; `Tsugira1`: também "Uma letra maiúscula", e só "Um símbolo" pendente; `Tsugira#2026a`: os seis; `Tsugirá#2026a`: "Só letras sem acento, números e símbolos, sem espaços" volta a pendente; `TSUGIRá#2026`: "Uma letra minúscula" e "Só letras sem acento, números e símbolos, sem espaços" pendentes, porque o `á` não conta); enviando `abcdefg1`, "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." e a API não é chamada (UC-01, diagrama 2; `RegrasDaSenha`, `itensDaRegra(senha)`, `validarSenha(senha)`). **Alterado na aprovação (2026-12-02):** de três a seis itens. **Teste do usuário:** a lista substitui a dica em texto, que sai (CA-9). **PR 4:** com caractere proibido (`Tsugirá#2026a`, `TSUGIRá#2026`, `Tsugira 2026!`), "Só letras sem acento, números e símbolos, sem espaços" mostra "Não atendido", com ícone e cor de erro, no lugar de "Pendente"; com a senha vazia, continua "Pendente" (UC-01, diagrama 2; `itensDaRegra` com `naoAtendido`) | PR de senhas; o "Não atendido", no PR 4 | — | `RegrasDaSenha.test.jsx` (os seis itens), `regraDaSenha.test.js` (`itensDaRegra` com os seis passos acima, inclusive `TSUGIRá#2026`; `validarSenha` com `abcdef1!` e `ABCDEF1!`), `CadastroCidadaoPage.test.jsx` ("RS-02: o formulário mostra a regra da senha"; "RS-02: o formulário bloqueia senha fora da política") |
| RF-01 / CA-16 | **PR de senhas:** ao digitar ou colar, sem esperar sair do campo, `Tsugira 2026!`: "A senha não pode ter espaços."; `Tsugirá#2026` e `Coraçao#2026`: "A senha não pode ter acentos."; `Tsugirá 2026!`: "A senha não pode ter espaços nem acentos."; `Tsugira#2026€` e `Tsugirá#2026€`: "Use só letras sem acento, números e símbolos do teclado."; anúncio com `aria-live="polite"`; o valor do campo não muda; apagado o caractere, o aviso some; no envio, vira erro do campo e a API não é chamada (UC-01, diagrama 2, laço da digitação; `avisoDaSenha(senha)`, que usa `avisoDeCaractere`, e o `aviso` do `FormField`). **Teste do usuário:** o aviso com ícone e cor de alerta, diferente da dica, e o estado também pelo ícone e pelo texto; o aviso de senha longa do CA-9 no mesmo estilo | PR de senhas | — | `regraDaSenha.test.js`, `FormField.test.jsx` (o `aviso` com ícone de alerta), `CadastroCidadaoPage.test.jsx` ("RS-02: caractere fora do conjunto mostra o aviso ao digitar e ao colar, sem apagar o caractere") |
| RF-01 / CA-17 | **PR de senhas:** direto à API, `Tsugira 2026!`, `Tsugirá#2026`, `Tsugirá 2026!` e `Tsugira#2026€`: 400 no campo `senha`, com a mesma mensagem do CA-16 para cada uma, e nenhum usuário criado (UC-01, diagrama 1, ramo 400; `SenhaValidaValidator.isValid`) | PR de senhas | `UsuarioControllerTest` (os casos de caractere do "RS-02: cadastro responde 400 quando a senha não cumpre a política"), `SenhaValidaValidatorTest` ("RS-02: espaço, acento e outro caractere recebem a mensagem certa") | — |
| RF-01 / CA-18 | **Teste do usuário:** com "Senha" vazia, sem barra nem texto; desde o primeiro caractere, abaixo da lista, a barra de 3 segmentos e, ao lado, "Força da senha: fraca" (1 segmento, nota 0, 1 ou 2), "média" (2 segmentos, nota 3) ou "forte" (3 segmentos, nota 4), com as notas simuladas, a cada alteração, e a força também pelo texto e pelo número de segmentos; enquanto o medidor carrega, 1 segmento e "fraca"; com item pendente na lista, no máximo "fraca" (`cavalocorretobateriagrampo` com nota 4 simulada: "fraca" e 1 segmento); dicionários comum, inglês, pt-br e pt-br sem acento, e o nome e o e-mail do formulário como dados pessoais (nome inteiro, cada parte, e-mail e a parte antes do `@`); com a biblioteca real: `Facil123@`, `Senha123@` e `Maria#2026` com o nome "Maria Silva" → "fraca", `Tsugira#2026a` → "forte"; força fraca com a regra cumprida é aceita (201); medidor e dicionários baixados só nas telas que definem senha (UC-01, diagrama 2; `RegrasDaSenha({ senha, dadosPessoais })`, `import()` dos quatro pacotes `@zxcvbn-ts/*`, `check(senha, dadosPessoais)`, `textoDaForca(nota)`, `dadosPessoais(nome, email)`). Antes (PR de senhas): só o texto, com 0 ou 1 fraca, 2 média e 3 ou 4 forte, só pt-br | PR de senhas | — (o 201 com senha fraca é o do CA-1) | `RegrasDaSenha.test.jsx` (as três faixas com os segmentos e o texto, com o pacote simulado; nada com a senha vazia; 1 segmento e "fraca" enquanto carrega; com item pendente, "fraca" qualquer que seja a nota; região `aria-live` presente desde a montagem; os quatro exemplos com a biblioteca e os dicionários reais; os dados pessoais passados ao `check`), `regraDaSenha.test.js` (`textoDaForca` de 0 a 4; `dadosPessoais` com "Maria Souza" e `maria@exemplo.com`, e com nome e e-mail vazios), `CadastroCidadaoPage.test.jsx` (alterar o nome passa os dados novos ao medidor), `App.test.jsx` (abrir `/` e `/entrar` não importa os pacotes do medidor; `/cadastro` importa); revisão do RS-46: o medidor só por `import()` dinâmico |
| RF-01 / CA-19 | **Consulta na pausa (PS-16; antes, só ao sair do campo):** com a senha dentro da regra (os seis itens e até 72 caracteres), a tela pede à API a consulta 500 ms depois da última alteração de "Senha" (cada alteração recomeça a contagem) e, na hora, ao sair do campo; cada senha com no máximo uma resposta enquanto a tela está aberta, e voltar a uma senha com resultado mostra o resultado guardado; a consulta pendente não se repete; **falha da consulta (PS-17; antes, a falha contava como consultada):** a chamada rejeitada não guarda resultado, e a mesma senha pode ser consultada mais uma vez, na próxima pausa ou saída do campo, no máximo 2 consultas por senha; o backend consulta o serviço Pwned Passwords (simulado) por k-anonimato, com só o prefixo de 5 caracteres do SHA-1. No teste, com o relógio simulado: `Senha123@x` digitada e parada, 1 consulta depois de 500 ms; com 200 ms entre as teclas, nenhuma enquanto se digita e 1 depois de 500 ms; saindo 100 ms depois, 1 na hora e continua 1; apagar e redigitar o `x` em menos de 500 ms não consulta e o balão volta; `abcdefg1` e 73 caracteres, nenhuma; com a primeira consulta falhando, sair do campo faz a 2ª, e, se ela também falha, nem sair de novo nem nova pausa fazem a 3ª; se ela responde vazada, o balão aparece. Senha vazada: o balão logo abaixo de "Senha" e acima da lista, com seta, ícone e "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.", sempre visível, no fluxo da página, com `aria-describedby` e `aria-live="polite"`, e o cadastro segue com ela (201); não encontrada (`Tsugira#2026a`): nenhum balão; serviço externo fora do ar: o backend responde 503 com o detalhe fixo "A consulta de senha vazada está indisponível agora." (antes, 200 com `vazada` falso); falha da consulta, inclusive esse 503: nenhum balão, uma única nova tentativa, e 201; resposta de senha que já saiu do campo: vai para `resultados` e não muda a tela; com a tela desmontada: ignorada. Vale para o responsável do cadastro de organização (fatia 2) (UC-01, diagrama 3; `useConsultaDeVazamento(senha)` → `{ vazada, consultarAoSair }`, a prop `balao` do `FormField`, `AVISO_DE_SENHA_VAZADA`, `authService.consultarVazamento(dados)`, `POST /api/auth/senha/vazamento`, `AuthController.consultarVazamento`, `VazamentoSenhaService.consultarVazamento`, `ConsultaDeVazamentoIndisponivelException`, `ApiExceptionHandler.tratarConsultaDeVazamentoIndisponivel`) | PR de senhas | `VazamentoSenhaServiceTest` (os testes do RS-47), `AuthControllerTest` ("RS-47, RF-01 / CA-19: a consulta responde 200 só com o campo vazada"; "RS-02, RS-47: a consulta recusa senha fora da política com 400 e não chama o serviço"; "RS-47: serviço fora do ar responde 503 com o detalhe fixo, sem dados" (com o serviço simulado em 500 e em 429, o status externo não aparece no corpo), no lugar de "RS-47: com o serviço de senhas vazadas fora do ar, a consulta responde 200 com vazada falso") | `CadastroCidadaoPage.test.jsx`, com o relógio simulado do Vitest (os testes (a) a (i) do RS-47: "RS-47: 500 ms depois de parar de digitar, a senha dentro da regra é consultada; fora da regra, não"; "RS-47: enquanto a pessoa digita sem pausa, nada é consultado"; "RS-47: sair do campo consulta a senha ainda não consultada, sem esperar a pausa"; "RS-47: a mesma senha não é consultada duas vezes enquanto a tela está aberta"; "RS-47: depois de falha, a mesma senha é consultada de novo uma única vez" (PS-17; no lugar de "RS-47: depois de falha, a mesma senha não é consultada de novo"); "RS-47: mudar a senha tira o aviso, e a resposta de uma senha anterior não muda a tela"; "RS-47: com o aviso de senha vazada, o cadastro continua com a mesma senha"; "RS-47: sem resposta ou com erro da consulta, nenhum aviso aparece e o cadastro segue"; "RS-47: as senhas consultadas ficam só na memória da tela"), que substituem "RS-47: sair do campo Senha com a senha dentro da regra consulta a API; fora da regra, não consulta" e "RS-47: mudar a senha tira o aviso, e a resposta de uma senha anterior é descartada"; `FormField.test.jsx` (o `balao` abaixo do `aviso`, com o `IconeDoAviso`, na região `aria-live="polite"` presente desde a montagem e com o id no `aria-describedby` só com texto); na fatia 2, os testes (a), (c), (g) e (h) em `CadastroOrganizacaoPage.test.jsx`; `authService.test.js` (a função chama `post("/api/auth/senha/vazamento", dados)`). Sobreposição em 360, 768 e 1280 px: conferência manual na Fase 6 (RNF-01) |
| RF-01 / CA-20 | **Teste do usuário (novo):** com força "fraca" ou "média", abaixo da barra, o texto da tabela de RF-01 / CA-20 para a chave do aviso devolvido pela biblioteca; sem aviso, o da primeira sugestão; sem os dois, nada; com "forte", com o campo vazio e enquanto o medidor carrega, nada; textos próprios, não os da tradução da biblioteca; com retorno simulado: `topTen` e nota 0 → "Essa senha está entre as mais usadas e é fácil de adivinhar."; `userInputs` e nota 1 → "Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber."; sem aviso, sugestões `capitalization` e `anotherWord` e nota 2 → "Essa senha tem maiúscula só na primeira letra, o jeito mais fácil de adivinhar."; sem aviso nem sugestão e nota 3 → "média" sem motivo; `common` e nota 4 com a lista atendida → "forte" sem motivo (UC-01, diagrama 2; `motivoDaForca(feedback, sequence)`, o `RegrasDaSenha` sem `translations`). **Consulta na pausa (PS-16):** com o balão de senha vazada de RF-01 / CA-19 na tela, nenhum motivo, qualquer que seja o retorno da biblioteca, e a barra e o texto da força continuam; com a biblioteca real e `Senha123@` informada como vazada: antes da resposta, "Força da senha: fraca" e "Essa senha está entre as mais usadas e é fácil de adivinhar."; com o balão, "fraca" e nenhum motivo; numa senha sem balão, o motivo volta (UC-01, diagramas 2 e 3; a prop `vazada` do `RegrasDaSenha`) | PR de senhas | — | `regraDaSenha.test.js` (`motivoDaForca` com cada chave da tabela, aviso antes de sugestão, chave fora da tabela e retorno vazio), `RegrasDaSenha.test.jsx` (os cinco casos simulados do critério; nada com "forte", com a senha vazia e enquanto carrega; com `vazada`, nenhum motivo, com a barra e o texto da força), `CadastroCidadaoPage.dicionarios.test.jsx` (o exemplo de `Senha123@` com a biblioteca real e o serviço simulado), `CadastroCidadaoPage.test.jsx` ( o motivo oculto também no teste (g) do RS-47) |
| RF-02 / CA-1 | completa 18 anos hoje: 201 | 1 | `UsuarioServiceTest`, `UsuarioControllerTest` | — |
| RF-02 / CA-2 | completa 18 anos amanhã: 400 com a mensagem | 1 | `UsuarioServiceTest`, `UsuarioControllerTest` | — |
| RF-02 / CA-3 | sem data de nascimento: 400 | 1 | `UsuarioControllerTest` | — |
| RF-02 / CA-4 | data futura: 400 | 1 | `UsuarioServiceTest`, `UsuarioControllerTest` | — |
| RF-02 / CA-5 | responsável menor de 18: 400, sem usuário nem organização | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | — |
| RF-02 / CA-6 | a tela mostra a mensagem de idade | 1 | — | `CadastroCidadaoPage.test.jsx`; na fatia 2, `CadastroOrganizacaoPage.test.jsx` |
| RF-03 / CA-1 | cadastro válido: 201, `ORGANIZACAO`, `PENDENTE`, sem dado do responsável | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | `CadastroOrganizacaoPage.test.jsx` |
| RF-03 / CA-2 | descrição curta e UF inválida: 400 nos dois campos | 2 | `OrganizacaoControllerTest` | — |
| RF-03 / CA-3 | **fatia 2 (reescrito em 2026-12-03, ADR-034):** na tela, `exemplo.org` e `www.exemplo.org` são completados com `https://` ao sair do campo, e também no envio sem sair dele, e o cadastro é aceito (201) com o link completado; `http://exemplo.org` mostra "Endereços com http:// não são aceitos. Use um que comece com https://." e `javascript:alert(1)`, "Digite um endereço válido, como https://exemplo.org.", junto ao campo, sem chamar a API. Direto na API, um de cada vez: `http://exemplo.org` recebe 400 com a mensagem de `http://`, e `javascript:alert(1)` e `exemplo.org` (o servidor não completa), 400 com a de endereço inválido, em `campos.organizacao.link`, sem criar usuário nem organização (UC-02: bloco `opt` e ramo "link recusado na tela" do diagrama, tabela de respostas e linha "Link completado" da tabela "Na tela"; `completarLink` e `validarLink`, de `src/link.js`; `LinkValidoValidator`) | 2 | `OrganizacaoControllerTest` ("RF-03 / CA-3, RS-21: responde 400 com a mensagem de http" e "RF-03 / CA-3, RS-21: responde 400 com a mensagem de endereço inválido", com `javascript:alert(1)` e `exemplo.org` entre os valores; nenhum usuário nem organização criados) | `CadastroOrganizacaoPage.test.jsx` ("RF-03 / CA-3, RS-21: o campo de link completa com https:// o endereço sem protocolo", ao sair do campo e no envio sem sair dele, com o 201; "RF-03 / CA-3, RS-21: o campo de link não completa nem envia endereço recusado") |
| RF-03 / CA-4 | e-mail já cadastrado: 409, nenhuma organização | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` | — |
| RF-03 / CA-5 | sem o aceite: 400 | 2 | `OrganizacaoControllerTest` | — |
| RF-03 / CA-6 | `perfil` no topo do corpo ou em `responsavel`: 400 | 2 | `OrganizacaoControllerTest` | — |
| RF-03 / CA-7 | link "Cadastrar uma organização" no login e no cadastro de cidadão, sem pedir login; "Já tem conta? Entrar" no cadastro de organização | 2 | — | `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx`, `CadastroOrganizacaoPage.test.jsx` |
| RF-03 / CA-8 | cadastro de organização com "Confirmar senha" (RF-01 / CA-12, com o momento da conferência e o `aria-live="polite"`) e data em "Dia", "Mês" e "Ano" (RF-01 / CA-13, com a mensagem do ano com 2 números). **PR de senhas:** também a lista de regras, os avisos de caractere e o medidor de RF-01 / CA-15, CA-16 e CA-18, com as mesmas peças do cadastro de cidadão. **Teste do usuário:** também o aviso imediato de senha longa (RF-01 / CA-9, sem dica), o medidor revisto com o nome e o e-mail do responsável, o motivo (RF-01 / CA-20), a confirmação com alerta, sucesso e colar bloqueado (RF-01 / CA-12) e o aviso de senha vazada (RF-01 / CA-19); peças: `RegrasDaSenha` com `dadosPessoais(nome, email)`, `avisoDaSenha`, `avisoDaConfirmacao`, `conferirConfirmacao`, `validarCadastro`, `Input` com `confirmacao`, `FormField` com `sucesso`, `authService.consultarVazamento`; **consulta na pausa (PS-16):** o `useConsultaDeVazamento`, o `balao` do `FormField` e `vazada` do `RegrasDaSenha` (UC-02: o ramo da tela no diagrama e a tabela "Na tela"; a consulta, no UC-01, diagrama 3) | 2 | — (o endpoint da consulta é o do PR de senhas) | `CadastroOrganizacaoPage.test.jsx` (inclusive os testes de página do RS-02, "RS-46: digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa" e os testes (a), (c), (g) e (h) de página do RS-47, repetidos do cadastro de cidadão) |
| RF-03 / CA-9 | depois do 201, login com a mensagem do cadastro, "E-mail" preenchido com o do responsável e "Senha" vazia e com o foco; sem sessão (UC-02, UC-03) | 2 | — | `CadastroOrganizacaoPage.test.jsx`, `LoginPage.test.jsx` |
| RF-03 / CA-10 | no login depois do cadastro de organização, o e-mail e o texto de RF-01 / CA-14, com as duas frases e o link "Ajuda" (UC-03, a tela de login depois do cadastro) | 2 (a `LoginPage` mostra o texto sempre que recebe `state.email`, desde o PR 4, e o cadastro de organização o põe desde a fatia 2) | — | `LoginPage.test.jsx` |
| RF-04 / CA-1 | login: 200, sem senha nem data de nascimento; menu do perfil. **PR 4, decisão (a):** a API não muda; o `entrar` do `SessaoProvider` chama `GET /api/usuarios/eu` depois do 200 e guarda essa resposta; se ela falhar, nenhuma sessão fica na tela, o cookie é apagado com `POST /api/auth/logout` e a `LoginPage` mostra a mensagem de falha de rede (UC-03) | 1; o `buscarEu` no `entrar`, no PR 4 | `AuthServiceTest`, `AuthControllerTest` (o corpo do 200 não tem senha, hash nem `dataNascimento`) | `LoginPage.test.jsx` (com o `entrar` rejeitado pela falha do `buscarEu`, mostra "Não foi possível conectar. Verifique sua internet e tente de novo." com o foco e não navega), `Navbar.test.jsx`, `SessaoProvider.test.jsx` (`entrar` chama `buscarEu` depois de `authService.entrar` e guarda a resposta dele, não a do login; com `buscarEu` rejeitado, nenhum usuário, nenhuma navegação, `authService.sair` chamado e a promessa rejeitada com a mensagem de falha de rede, mesmo se `sair` também falhar) |
| RF-04 / CA-2 | senha errada: 401 e "E-mail ou senha incorretos. Confira os dados e tente de novo." (**alterado:** texto novo) | 1; o texto novo, no PR 4 | `AuthServiceTest`, `AuthControllerTest` | `LoginPage.test.jsx` |
| RF-04 / CA-3 | e-mail sem conta: o mesmo 401 | 1 | `AuthControllerTest` | — |
| RF-04 / CA-4 | conta desativada: 401 | 1 | `AuthControllerTest` | — |
| RF-04 / CA-5 | sair: página inicial sem o menu, com "Você saiu da sua conta." (**alterado:** a mensagem); página protegida leva ao login. **Fatia 2 (2026-12-03, revisto):** a mensagem aparece num aviso passageiro, o `Toast` (RNF-10 / CA-15), anunciado por leitor de tela e sem receber o foco, que vai ao título da página inicial por `state.focarTitulo` (a troca de tela de RNF-10 / CA-4), no lugar do `Alert` com o foco (UC-04: a mensagem da `HomePage` no diagrama). **Portão de qualidade da fatia 2:** com um formulário alterado na tela, "Sair" abre "Sair sem salvar?" (RNF-10 / CA-7): "Continuar preenchendo" não encerra a sessão nem chama a API, e "Sair sem salvar" segue a saída; o `Navbar` navega com `state.saida` e só chama `sair()` quando a localização com `state.saida` aparece (UC-04: participante `AvisoDeSaida` e bloco `alt` do aviso de saída). Quando o pedido de saída falha, vale o CA-12 | 1; a mensagem, no PR 4; o aviso passageiro, na 2 | `AuthControllerTest` | `Navbar.test.jsx`, `SessaoProvider.test.jsx`; `HomePage.test.jsx` ("RF-04 / CA-5, RNF-10 / CA-15: com state.mensagem, mostra Você saiu da sua conta. num aviso passageiro, sem tirar o foco do lugar", que substitui o teste do `Alert` com o foco; "RF-04 / CA-5: sem state.mensagem, nenhuma mensagem aparece"), `App.test.jsx` ("RF-04 / CA-5, RNF-10 / CA-15: depois de Sair, volta à página inicial sem o menu, com Você saiu da sua conta. num aviso passageiro, e Minhas inscrições leva ao login", que substitui o teste com o foco na mensagem e exige o foco no `h1` da página inicial; "RF-04 / CA-5, RNF-10 / CA-7: com a cidade alterada, "Sair" abre "Sair sem salvar?"; "Continuar preenchendo" não encerra a sessão, mantém o menu do perfil e a cidade"; "RF-04 / CA-5, RNF-10 / CA-7: com a cidade alterada, "Sair" e depois "Sair sem salvar" encerra a sessão e vai à página inicial com "Você saiu da sua conta.""; "RF-04 / CA-5: sem alteração em Minha organização, "Sair" sai direto, sem "Sair sem salvar?"") |
| RF-04 / CA-6 | sexta tentativa: 429; 15 minutos depois, 200; na tela, a mensagem do bloqueio com o link "Esqueci minha senha" junto (UC-03, tabela "Na tela") | 1; o link, na 6 | `TentativaLoginServiceTest`, `AuthServiceTest`, `AuthControllerTest` | `LoginPage.test.jsx` |
| RF-04 / CA-7 | link "Ainda não tem conta? Criar conta" no login leva ao cadastro de cidadão | PR 4 | — | `LoginPage.test.jsx`, `App.test.jsx` |
| RF-04 / CA-8 | visitante que tentou abrir "Minhas inscrições" entra e vai para essa tela; "Inscrever-se" leva ao login e volta ao detalhe; login direto vai para a página inicial; destino fora do site (`https://exemplo.org`) é ignorado e vira a página inicial; `/entrar?destino=/minhas-inscricoes` aberto direto, sem estado, leva à página inicial (o parâmetro do endereço é ignorado, RS-43) (UC-03; trecho comum, seção 3) | PR 4; a volta ao detalhe, na 4 | — (o destino não é enviado à API) | `LoginPage.test.jsx` (com os três testes do RS-43), `ProtectedRoute.test.jsx`, `App.test.jsx`; na fatia 4, `OportunidadeDetalhePage.test.jsx` |
| RF-04 / CA-9 | **PR de senhas:** o login não tem lista de regras nem medidor; `Tsugirá#2026a` em "Senha", digitada ou colada: "A senha não pode ter acentos." na hora, sem apagar o caractere (as quatro mensagens do RF-01 / CA-16); no envio, erro do campo, a API não é chamada e nenhuma tentativa é contada. **Teste do usuário:** com 73 caracteres, "A senha pode ter até 72 caracteres." na hora, sem cortar (com 72, nada), e o envio também não chama a API; os avisos com ícone e cor de alerta; colar em "Senha" continua permitido. Pela API, senha com caractere fora do conjunto: o 401 genérico, sem chegar ao BCrypt, contando falha no CA-6 (UC-03: o `alt` da tela, com `avisoDaSenha(senha)`, e o ramo "senha com caractere fora do conjunto ou com mais de 72 caracteres", com `SenhaValidaValidator.conferivel(senha)` na conferência entregue a `tentar(email, conferencia)`) | PR de senhas | `AuthControllerTest` ("RS-02, RS-03: no login, senha com caractere fora do conjunto responde o 401 genérico, mesmo sendo a senha certa"), `AuthServiceTest` ("RS-03, RS-04: senha com caractere fora do conjunto conta como falha e não chega ao AuthenticationManager"), `SenhaValidaValidatorTest` ("RF-04 / CA-9, RS-03: conferivel é falso com caractere fora do conjunto", "RS-03, ADR-022: conferivel aceita 72 caracteres e recusa 73" e "RF-04 / CA-10, RS-02: conferivel não confere tamanho mínimo nem composição") | `LoginPage.test.jsx` ("RS-02: no login, caractere fora do conjunto mostra o aviso e não chama a API"; "RS-02: no login, senha acima de 72 caracteres mostra o aviso e não chama a API"; "RS-46: no login, colar a senha é permitido"; sem lista nem medidor) |
| RF-04 / CA-10 | **PR de senhas:** conta gravada no teste com `abcdefg1` (sem maiúscula nem símbolo) entra com 200: no login só o conjunto de caracteres é conferido; conta gravada com `Tsugirá#2026` não entra: aviso na tela e 401 genérico pela API (UC-03, tabela de respostas) | PR de senhas | `AuthControllerTest` ("RS-02, RS-03: no login, senha antiga sem símbolo continua entrando"; o caso acentuado é o teste do CA-9) | `LoginPage.test.jsx` ("RS-02: no login, senha sem símbolo é enviada") |
| RF-04 / CA-11 | **fatia 2 (2026-12-03):** login aberto depois de um cadastro aceito, com "Conta criada. Entre para continuar." ou "Cadastro recebido. Sua organização será analisada antes de poder publicar."; com a senha `errada123` e o 401, a mensagem do cadastro some e a tela mostra "E-mail ou senha incorretos. Confira os dados e tente de novo.", com "E-mail" ainda preenchido; o bloco do e-mail conferido (RF-01 / CA-14, RF-03 / CA-10) continua. Detalhado no mesmo dia: vale para qualquer erro do envio (401, 429, falha de rede ou 5xx), a mensagem não volta enquanto a pessoa está na tela, e a recusa só na tela (campo em branco) não a tira (UC-03: ramo do 401 e nota final do diagrama e linha "Mensagens somem no erro do envio" da tabela "Na tela") | 2 | — (o 401 é o de RF-04 / CA-2) | `LoginPage.test.jsx` ("RF-04 / CA-11: depois do 401, a mensagem do cadastro some e o e-mail conferido continua", com cada uma das duas mensagens de cadastro e "E-mail" ainda preenchido; "RF-04 / CA-11: a mensagem do cadastro some também no 429 e na falha de rede"; "RF-04 / CA-11: envio recusado na tela, com a senha em branco, não tira a mensagem do cadastro") |
| RF-04 / CA-12 | **fatia 2 (2026-12-03):** com o pedido de saída falhando (falha de rede e, em outro caso, 500), a tela não mostra "Você saiu da sua conta." e mostra, num `Alert` de erro que não fecha sozinho, "Não foi possível sair agora. Verifique sua conexão e tente de novo." com o botão "Tentar de novo"; a pessoa continua logada, com o menu do perfil, até a API confirmar a saída. "Tentar de novo" fica desabilitado e com `aria-busy="true"` até o novo pedido terminar: se falha, o aviso continua; se dá certo, o menu do perfil some e aparece o aviso passageiro "Você saiu da sua conta.". Abrir outra tela ("Minhas inscrições") descarta o aviso, mantém a sessão e deixa escolher "Sair" de novo (UC-04: o ramo da falha no diagrama 1, o diagrama 2 e a tabela da tela; `SessaoProvider.sair()`, que não ignora mais a falha do pedido, e o `Navbar`, com o estado `falha`, em `classes.md`) | 2 | — (o `POST /api/auth/logout` não muda: o 204 é o de RF-04 / CA-5 e o 403, o do RS-08) | `SessaoProvider.test.jsx` ("RF-04 / CA-12: com o pedido de saída rejeitado, sair() rejeita e mantém o usuário e o rascunho", com falha de rede e com 500; "RF-04 / CA-12: sair() só esquece o usuário e o rascunho depois que o pedido de saída dá certo"), `Navbar.test.jsx` ("RF-04 / CA-12: com a saída rejeitada, mostra Não foi possível sair agora. com Tentar de novo, com o foco no aviso, e mantém o menu do perfil", com falha de rede e com 500; "RF-04 / CA-12: Tentar de novo fica desabilitado e com aria-busy até o novo pedido terminar, e o aviso continua se ele falha"; "RF-04 / CA-12: Tentar de novo que dá certo tira o aviso e o menu do perfil"; "RF-04 / CA-12: abrir outra tela descarta o aviso de erro e mantém a sessão"; "RF-04 / CA-12: a falha do pedido de saída que chega depois de a pessoa abrir outra tela não mostra o aviso e mantém a sessão"), `App.test.jsx` ("RF-04 / CA-12: com a saída rejeitada, a página inicial não mostra Você saiu da sua conta.; depois de Tentar de novo com sucesso, mostra o aviso passageiro, com o foco no título", com a `HomePage` de verdade, que o `Navbar.test.jsx` não monta) |
| RF-05 / CA-1 | "Meus dados": 200 com nome, e-mail, data e perfil, sem senha | 6 (a API, na 1) | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-2 | alterar o nome: 200 e "Dados atualizados." | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-3 | trocar a senha: a nova entra, a antiga recebe 401 | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-4 | senha atual errada: 400, a senha não muda | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-5 | `email` e `dataNascimento` não mudam; na tela, somente leitura | 6 | `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-05 / CA-6 | visitante pede os próprios dados: 401 | 1 | `UsuarioControllerTest` | `SessaoProvider.test.jsx` |
| RF-05 / CA-7 | troca de senha com "Senha atual", "Nova senha" e "Confirmar nova senha"; confirmação diferente, com a mesma conferência do RF-01 / CA-12, sem chamar a API, e a senha não muda. **PR de senhas:** a mensagem passa a "As senhas ainda não são iguais." (UC-07; `avisoDaConfirmacao` e `conferirConfirmacao`). **Teste do usuário:** "Nova senha" sem dica em texto, com a lista de regras da mesma fonte do cadastro (antes, a dica de `DICA_DA_SENHA`) | 6 | — (o `SenhaRequest` não muda) | `MeusDadosPage.test.jsx` |
| RF-05 / CA-8 | trocar a senha: 200; as outras sessões da conta recebem 401; quem trocou continua logado, com o cookie novo da resposta, e vê "Senha alterada."; no outro navegador, "Sua sessão expirou. Entre de novo." (UC-07; trecho comum) | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` ("RS-40: a troca de senha encerra as outras sessões e mantém a que fez a troca") | `MeusDadosPage.test.jsx` ("RS-40: depois de trocar a senha, a pessoa continua na sessão"), `SessaoProvider.test.jsx` |
| RF-05 / CA-9 | **PR de senhas, fatia 6:** "Nova senha" com o conjunto do cadastro (lista, avisos de caractere sem apagar e medidor); "Senha atual" só com o aviso de caractere: `Tsugirá#2026a` mostra "A senha não pode ter acentos." e, no envio, a API não é chamada. **Teste do usuário:** "Nova senha" também com o aviso de senha longa e o motivo, e o medidor recebe o nome e o e-mail da conta da sessão (com "Maria Souza" e `maria@exemplo.com`: `Maria Souza`, `Maria`, `Souza`, `maria@exemplo.com` e `maria`); "Senha atual" também com o aviso de senha longa (73 caracteres, na hora, sem cortar; 72, nada), que impede o envio; pela API, senha atual com caractere fora do conjunto recebe a resposta da senha atual errada (400 "Senha atual incorreta."), contando falha; nova senha `Travessia2027` na tela: "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." sem chamar a API; direto à API, `Travessia2027`, `travessia#2027` (sem maiúscula), `Travessiá#2027` e 73 caracteres: 400 no campo `novaSenha` com as mensagens do RF-01 / CA-7 e CA-16, e a senha não muda (UC-07: o laço da tela com `avisoDaSenha(senhaAtual)` e `avisoDaSenha(novaSenha)`, o `RegrasDaSenha` com `dadosPessoais(nome, email)`, o ramo `SenhaValidaValidator.conferivel(senhaAtual)` e o 400 do `@SenhaValida`) | 6 | `UsuarioControllerTest` ("RS-02: troca de senha aplica a mesma política"; "RS-04, RS-32: cinco senhas atuais com caractere fora do conjunto bloqueiam a troca e a exclusão"), `UsuarioServiceTest` ("RS-32: senha atual com caractere fora do conjunto é tratada como incorreta") | `MeusDadosPage.test.jsx` (os testes de página do RS-02 repetidos em "Nova senha"; "RS-02: senha atual com caractere fora do conjunto mostra o aviso"; o aviso de senha longa nos dois campos; os dados da conta passados ao medidor; "RS-46: digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa", repetido na troca) |
| RF-05 / CA-10 | **PR de senhas, fatia 6:** nova senha que o serviço (simulado) informa como vazada: o aviso do RF-01 / CA-19, "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra." (**teste do usuário:** texto novo), e a troca segue (200); sem resposta, sem aviso e 200. **Consulta na pausa (PS-16):** a consulta segue o momento e as regras de RF-01 / CA-19 (só com a regra cumprida; 500 ms depois da última alteração de "Nova senha" ou ao sair dela; cada senha com uma resposta enquanto a tela está aberta e uma única nova tentativa depois de falha da operação, PS-17; resultado guardado), e o aviso é o balão logo abaixo de "Nova senha" e acima da lista, sem o motivo do medidor; no teste, `Senha123@x` digitada e parada: 1 consulta depois de 500 ms e o balão; saindo do campo em seguida, continua 1; "Senha atual" não é consultada. Nova senha igual à atual informada (`Tsugira#2026a`): "A nova senha é igual à atual. Você pode mantê-la, mas é mais seguro escolher outra.", a troca segue (200) e entrar com `Tsugira#2026a` responde 200 (UC-07: a nota "igual à atual", comparação na `MeusDadosPage`; o `useConsultaDeVazamento(novaSenha)` no laço e o `opt` da consulta na pausa ou ao sair de "Nova senha", com a chamada do UC-01, diagrama 3) | 6 | — (a consulta é a do PR de senhas, com os testes do RF-01 / CA-19) | `MeusDadosPage.test.jsx` ("RS-47: nova senha igual à atual mostra o aviso, e a troca continua"; os testes (a), (c), (g) e (h) de página do RS-47 repetidos em "Nova senha") |
| RF-06 / CA-1 | visitante em operação protegida: 401; a tela leva ao login | 1 (o exemplo da inscrição, na 5; o 401 em chamada protegida esquecendo a sessão, no PR 4) | `SecurityConfigTest`, `InscricaoControllerTest` | `ProtectedRoute.test.jsx`, `App.test.jsx` (fatia 1); `apiClient.test.js` e `SessaoProvider.test.jsx` (PR 4: o aviso de 401 do `apiClient`, `aoReceber401`, está desenhado na seção 3 do trecho comum) |
| RF-06 / CA-2 | `CIDADAO` tenta criar oportunidade: 403 | 4 | `OportunidadeControllerTest` | — |
| RF-06 / CA-3 | `ORGANIZACAO` tenta criar categoria: 403 | 3 | `CategoriaControllerTest` | — |
| RF-06 / CA-4 | organização A edita ou remove oportunidade de B: 403 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-06 / CA-5 | Maria edita ou cancela inscrição de João: 403 | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | — |
| RF-06 / CA-6 | menu só com o que o perfil pode; página de administração mostra "sem permissão" | 1 | — | `Navbar.test.jsx`, `ProtectedRoute.test.jsx`, `App.test.jsx` |
| RF-06 / CA-7 | 401 com a pessoa logada (sessão vencida): login com "Sua sessão expirou. Entre de novo.", menu de visitante e, depois de entrar, a tela de origem; **alterado:** com rascunho guardado (CA-8), "Sua sessão expirou. Entre de novo para continuar de onde parou." (pelo `SessaoProvider.temRascunho`); o 401 do próprio login e o de quem nunca entrou não mostram a mensagem (trecho comum, seção 3); **depois do portão de qualidade:** a mensagem vem só de `state.sessaoExpirada` da navegação (o `SessaoProvider` não tem mais `sessaoExpirada`), e o login aberto por outro caminho (menu, link, endereço digitado) não a mostra | PR 4 | — (o 401 com o cookie apagado é o do RS-05 e do RS-06, em `SecurityConfigTest`) | `apiClient.test.js`, `SessaoProvider.test.jsx` (no 401 com usuário, navega para `/entrar` com `state.sessaoExpirada` verdadeiro e `state.destino`; `temRascunho` liga em `guardarRascunho` e desliga em `retomarRascunho`, no `entrar` com outra conta e em `sair()`; com `esquecer()`, na fatia 6), `LoginPage.test.jsx` ("RS-43: sessão expirada volta à tela de origem depois do login"; as duas mensagens, com e sem rascunho, com `state.sessaoExpirada`; sem esse estado, nenhuma das duas, mesmo depois de uma sessão vencida; "a `LoginPage` montada com `temRascunho` falso troca a mensagem quando `guardarRascunho` é chamado"), `App.test.jsx` |
| RF-06 / CA-8 | 401 no envio de um formulário alterado: a ida ao login não abre "Sair sem salvar?"; depois de entrar com a mesma conta, o formulário volta preenchido, sem os campos de senha, com "Mantivemos o que você tinha preenchido. Confira e envie de novo.", e nada é enviado sozinho; com outra conta (descartado no próprio `entrar`, também quando ela não tem perfil para a tela), ou depois de `sair()`, o rascunho é descartado; nada vai para `localStorage` nem `sessionStorage` (trecho comum, seção 3; `SessaoProvider.entrar`, `guardarRascunho` e `retomarRascunho`) | PR 4; cada formulário, na sua fatia | — (nenhuma chamada nova) | `SessaoProvider.test.jsx` ("RS-07: o rascunho fica só em memória e não guarda senha"; "RS-07: entrar com outra conta descarta o rascunho no próprio entrar"), `Modal.test.jsx`, `App.test.jsx`; um caso em cada página de formulário protegido, a partir da fatia dela (`MeusDadosPage.test.jsx`, `OportunidadeFormPage.test.jsx`, ...) |
| RF-06 / CA-9 | **fatia 2 (2026-12-03):** visitante sem sessão abre direto o endereço de uma tela protegida ("Minha organização") e é levado ao login, que mostra a mensagem exata "Entre para ver esta página."; login aberto pelo menu "Entrar" ou pelo endereço: sem a mensagem; ida por sessão expirada (CA-7): só a mensagem de sessão expirada. Detalhado no mesmo dia: os botões do detalhe (fatia 4) levam `state.destino` sem `state.telaProtegida` e não mostram a mensagem, e ela some quando o envio do login termina em erro, como a do cadastro (RF-04 / CA-11) (UC-03: notas do diagrama e linhas "Veio de uma tela protegida" e "Mensagens somem no erro do envio" da tabela "Na tela"; trecho comum, seção 3; `state.telaProtegida`, posto só pelo `ProtectedRoute`) | 2 | — (nenhuma chamada à API) | `ProtectedRoute.test.jsx` ("RF-06 / CA-9: sem sessão, leva ao login com state.telaProtegida"), `LoginPage.test.jsx` ("RF-06 / CA-9: com state.telaProtegida, mostra Entre para ver esta página"; "RF-06 / CA-9: aberta direto ou só com state.destino, não mostra a mensagem"; "RF-06 / CA-9: com state.sessaoExpirada, mostra só a mensagem de sessão expirada"; "RF-06 / CA-9: depois de um erro do envio, a mensagem some"), `App.test.jsx` (de `/minha-organizacao`, sem sessão, ao login com a mensagem) |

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
| RF-08 / CA-9 | rejeitar organização **aprovada** abre a janela "Rejeitar a organização 'Coletivo Travessia'? As oportunidades dela deixam de aparecer na busca."; "Cancelar" não chama a API; organização pendente não pede confirmação (UC-27: a janela no diagrama, sem chamada nova) | 2 | — | `AdminOrganizacoesPage.test.jsx` |
| RF-08 / CA-10 | banco sem organizações: 200 com a página vazia, e a tela mostra "Nenhuma organização se cadastrou ainda. Quando alguma se cadastrar, ela aparece aqui para você analisar." (UC-25, tabela "Na tela", sem chamada nova) | 2 | `OrganizacaoControllerTest` | `AdminOrganizacoesPage.test.jsx` |
| RF-08 / CA-11 | duas `PENDENTE` e nenhuma `REJEITADA`, filtro "Rejeitada": 200 com a página vazia, e a tela mostra "Nenhuma organização com esse status. Escolha outro status para ver as demais.", não a mensagem de CA-10; filtro "Pendente": as duas organizações (UC-25, tabela "Na tela", sem chamada nova) | 2 | `OrganizacaoControllerTest` | `AdminOrganizacoesPage.test.jsx` |
| RF-08 / CA-12 | **fatia 2 (2026-12-03):** em largura menor que 768 px, cada organização em um cartão, empilhado, com os mesmos dados e as ações "Aprovar" e "Rejeitar" da tabela; no cartão, a descrição resumida em até 3 linhas e, quando não cabe nelas, o botão "Ver descrição completa" (`aria-expanded="false"`), que mostra o texto inteiro e passa a "Mostrar menos" (`aria-expanded="true"`), que a resume de novo; a partir de 768 px, tabela. Detalhado no mesmo dia: o botão aparece quando a descrição tem mais de 160 caracteres, e o corte em 3 linhas é do CSS (`line-clamp`) (UC-25, tabela "Na tela", linha "Cartões abaixo de 768 px", sem chamada nova) | 2; as larguras e o corte em 3 linhas, conferência na Fase 6 | — | `AdminOrganizacoesPage.test.jsx` ("RF-08 / CA-12: Ver descrição completa mostra o texto inteiro e passa a Mostrar menos", com uma descrição de 161 caracteres, `aria-expanded` nos dois estados e a volta ao resumo; "RF-08 / CA-12: descrição de até 160 caracteres não tem o botão"). **Sem teste automatizado** para as larguras, o empilhamento e o corte em 3 linhas: é aparência (CSS), o jsdom não calcula layout, e o RNF-07 os lista como conferência manual |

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
| RF-11 / CA-1 | criar: 201; aparece em "Minhas oportunidades" e na busca. **Alterado:** o corpo e a resposta levam o local ("Rua da Aurora, 100 — Boa Vista") e o início (2027-01-05 às 14:00) | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeFormPage.test.jsx` |
| RF-11 / CA-2 | organização não aprovada: 403, com a mensagem na tela | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeFormPage.test.jsx` |
| RF-11 / CA-3 | prazo de ontem: 400 com a mensagem | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-11 / CA-4 | título curto, 0 vagas, categoria inexistente, público e UF inválidos: 400 | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | — |
| RF-11 / CA-5 | **fatia 2 (texto reescrito em 2026-12-03, ADR-034; construído na 4):** na tela, `exemplo.org/curso` passa a `https://exemplo.org/curso` ao sair do campo ou no envio, e a oportunidade é criada com esse link; com `https://exemplo.org/curso`, é criada; `http://exemplo.org/curso` e `javascript:alert(1)` mostram a mensagem de `http://` e a de endereço inválido, sem chamar a API. Direto na API, um de cada vez: `http://exemplo.org/curso` recebe 400 com "Endereços com http:// não são aceitos. Use um que comece com https://.", e `javascript:alert(1)` e `exemplo.org/curso` (sem esquema), 400 com "Digite um endereço válido, como https://exemplo.org.", em `campos.link`, e nada é criado (UC-15: ramo "link recusado na tela" do diagrama, tabela de respostas e linha "Link completado" da tabela "Na tela") | 4 | `OportunidadeControllerTest` ("RF-11 / CA-5, RS-21: responde 400 com a mensagem de http" e "RF-11 / CA-5, RS-21: responde 400 com a mensagem de endereço inválido"; com link `https`, criada) | `OportunidadeFormPage.test.jsx` ("RF-11 / CA-5, RS-21: o campo de link completa com https:// o endereço sem protocolo"; "RF-11 / CA-5, RS-21: o campo de link não completa nem envia endereço recusado") |
| RF-11 / CA-6 | dono informado no corpo é ignorado | 4 | `OportunidadeControllerTest` | — |
| RF-11 / CA-7 | `PRESENCIAL` ou `HIBRIDA` sem local: 400 em `local`, "Informe o endereço onde a oportunidade acontece."; local com 4 ou com 201 caracteres: 400; `ONLINE` sem local: 201, e cartão e detalhe mostram "Online"; local enviado com `ONLINE` é descartado; o formulário esconde o campo com "Online" (UC-15) | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeFormPage.test.jsx`, `BuscaPage.test.jsx`, `OportunidadeDetalhePage.test.jsx` |
| RF-11 / CA-8 | relógio em 2026-12-01 10:00: sem início, 400 em `inicio`, "Informe a data e o horário de início."; início em 2026-11-30 09:00 ou em 2026-12-01 09:00, 400 com "Essa data já passou. Escolha uma data e um horário a partir de agora."; início às 11:00, 201 (UC-15; relógio fixo) | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeFormPage.test.jsx` |
| RF-11 / CA-9 | **Alterado (textos revistos):** organização pendente vê, em "Minha organização", "Sua organização está em análise. Você poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado nesta página: não enviamos aviso por e-mail." e, no lugar do formulário, sem campo, a versão com "Acompanhe o resultado em Minha organização", com o link; a rejeitada, em "Minha organização", "Sua organização não foi aprovada. Veja o motivo abaixo, corrija os dados e salve para pedir uma nova análise. Se discordar do motivo, fale com a equipe pela página Ajuda.", com o link "Ajuda" e o motivo abaixo, e, no lugar do formulário, a versão com "Veja o motivo em Minha organização", com o link (UC-13, UC-15, só na tela) | 2 ("Minha organização"); 4 (o formulário) | — | `MinhaOrganizacaoPage.test.jsx`, `OportunidadeFormPage.test.jsx` |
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
| RF-15 / CA-6 | cada cartão mostra os dados da oportunidade. **Alterado:** inclusive o local (ou "Online") e o início, com os textos de tela e as datas em dd/mm/aaaa | 4 | `OportunidadeControllerTest` (a resposta traz `local` e `inicio`) | `BuscaPage.test.jsx` |
| RF-15 / CA-7 | público prioritário `XYZ`: 400 | 4 | `OportunidadeControllerTest` | — |
| RF-15 / CA-8 | campo de cidade: "rec" sugere "Recife" e "sao" sugere "São Paulo"; um caractere não mostra lista nem chama a API; só cidades de oportunidades disponíveis e abertas; escolher a sugestão preenche o campo e busca (UC-10, diagrama 2; `GET /api/oportunidades/cidades`) | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest`, `OportunidadeRepositoryTest` | `BuscaPage.test.jsx` |
| RF-15 / CA-9 | "Limpar filtros" esvazia os três filtros e busca de novo; sem filtro aplicado, o botão não aparece (UC-10) | 4 | — | `BuscaPage.test.jsx` |
| RF-15 / CA-10 | na página 2 sem filtros, escolher "Recife" (ou mudar categoria, público, ou "Limpar filtros") volta à página 1; a página 2 da busca por "Recife" fica no endereço (`/oportunidades?cidade=Recife&pagina=2`); voltar do detalhe pelo navegador mostra "Recife", "Página 2 de 2" e os mesmos resultados; o mesmo endereço em outra aba mostra a mesma busca (UC-10: a consulta lida do endereço, com `page = pagina - 1`) | 4 | — (a API já recebe `page`; nada muda nela) | `BuscaPage.test.jsx`, `Pagination.test.jsx` |
| RF-15 / CA-11 | digitar "Recife" letra a letra não busca, não muda o endereço e não cria entrada no histórico (só as sugestões); "Buscar", `Enter` ou a escolha de uma sugestão aplicam a cidade e buscam; **alterado:** escolher categoria ou público também aplica o texto atual do campo de cidade; ao aplicar, sem os espaços das pontas, "R" (por qualquer desses caminhos, inclusive pela categoria ou pelo público): "A cidade precisa ter pelo menos 2 letras. Digite mais letras ou apague o campo." junto ao campo, sem chamar a API e sem mudar o endereço; campo vazio ao aplicar: a cidade sai do endereço e a busca é feita sem ela; a mensagem some ao voltar a digitar; "Manaus" com "Buscar": a busca é feita e mostra o resultado de CA-5; com "R" no campo, a categoria ou o público escolhido continua marcado no seletor, o foco vai para o campo de cidade, e a escolha é aplicada junto na próxima aplicação válida (UC-10, diagrama 1 e tabela "Na tela") | 4 | — (o 400 da cidade com 1 caractere é o do RS-16, em `OportunidadeControllerTest`) | `BuscaPage.test.jsx` |
| RF-16 / CA-1 | detalhe completo; link em nova aba; "Inscrever-se" leva ao login. **Alterado:** o detalhe mostra o local e o início, e depois do login a pessoa volta a este detalhe (RF-04 / CA-8) | 4 | `OportunidadeServiceTest`, `OportunidadeControllerTest` | `OportunidadeDetalhePage.test.jsx` |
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

O RF-13 não ganhou critério, mas a regra dele mudou: a edição confere `local` como o RF-11 / CA-7
e exige `inicio`, e **aceita início no passado** (P-15). Os testes planejados, na fatia 4, levam
o identificador do requisito: em `OportunidadeServiceTest`, "RF-13: editar aceita início no
passado" e "RF-13: editar exige o local fora da modalidade ONLINE"; em
`OportunidadeControllerTest`, "RF-13: editar sem início responde 400".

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
| RF-19 / CA-10 | depois de se inscrever: "Próximo passo: a organização vai analisar sua inscrição. Acompanhe a resposta em Minhas inscrições.", com o link "Minhas inscrições" (UC-21, UC-11, só na tela) | 5 | — | `OportunidadeDetalhePage.test.jsx` |
| RF-20 / CA-1 | só as inscrições da pessoa, com os cinco dados | 5 | `InscricaoServiceTest`, `InscricaoControllerTest`, `InscricaoRepositoryTest` | `MinhasInscricoesPage.test.jsx` |
| RF-20 / CA-2 | sem inscrições: mensagem e atalho para a busca | 5 | — | `MinhasInscricoesPage.test.jsx` |
| RF-20 / CA-3 | oportunidade indisponível: aviso, e sem a ação de editar | 5 | `InscricaoControllerTest` | `MinhasInscricoesPage.test.jsx` |
| RF-20 / CA-4 | inscrição aceita aparece como "Aceita" | 5 | `InscricaoControllerTest` | `MinhasInscricoesPage.test.jsx` |
| RF-20 / CA-5 | inscrição `ACEITA` em oportunidade disponível: "Próximo passo: a organização pode entrar em contato pelo seu e-mail para combinar os detalhes. Início em 10/01/2027 às 09:00, em Rua da Aurora, 100 — Boa Vista."; se `ONLINE`, "Início em 10/01/2027 às 09:00, online." (UC-22: `oportunidadeInicio`, `oportunidadeLocal` e `oportunidadeModalidade` na resposta) | 5 | `InscricaoServiceTest`, `InscricaoControllerTest` | `MinhasInscricoesPage.test.jsx` |
| RF-20 / CA-6 | inscrição `RECUSADA`: "Recusada" e "Próximo passo: esta inscrição não foi aceita. Veja outras oportunidades na busca.", com o link "Buscar oportunidades", que abre a busca sem filtros (UC-22, só na tela) | 5 | — | `MinhasInscricoesPage.test.jsx` |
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
| RF-25 / CA-7 | desativar abre a janela "Desativar a conta de 'Maria Souza'? Ela não vai conseguir entrar até ser reativada."; "Cancelar" não chama a API; reativar não pede confirmação (UC-32: a janela no diagrama, sem chamada nova) | 6 | — | `AdminUsuariosPage.test.jsx` |
| RF-26 / CA-1 | contagens por categoria e por público, com zero onde não há | 6 | `OportunidadeServiceTest`, `OportunidadeRepositoryTest`, `IndicadorControllerTest` | `IndicadoresPage.test.jsx` |
| RF-26 / CA-2 | sem oportunidades: tudo zero e a mensagem | 6 | `IndicadorControllerTest` | `IndicadoresPage.test.jsx` |
| RF-27 / CA-1 | excluir a conta: 204; página inicial com "Sua conta foi excluída." | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-27 / CA-2 | depois: login 401, fora da lista do `ADMIN`, e-mail livre para novo cadastro | 6 | `UsuarioControllerTest`, `UsuarioRepositoryTest` | — |
| RF-27 / CA-3 | as inscrições somem e a vaga é liberada | 6 | `UsuarioControllerTest`, `InscricaoRepositoryTest` | — |
| RF-27 / CA-4 | senha atual errada: 400, e a conta continua | 6 | `UsuarioServiceTest`, `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-27 / CA-5 | "Cancelar" na janela: nenhuma requisição | 6 | — | `MeusDadosPage.test.jsx` |
| RF-27 / CA-6 | organização exclui a conta: oportunidades saem do ar e ela sai da lista do `ADMIN` | 6 | `UsuarioServiceTest`, `UsuarioControllerTest`, `OportunidadeRepositoryTest`, `OrganizacaoRepositoryTest` | — |
| RF-27 / CA-7 | `ADMIN`: 403 e a conta continua; visitante: 401 | 6 | `UsuarioControllerTest` | `MeusDadosPage.test.jsx` |
| RF-27 / CA-8 | **PR de senhas, fatia 6:** a senha da exclusão não tem lista nem medidor; `Tsugirá#2026a`, digitada ou colada: "A senha não pode ter acentos." na hora, sem apagar o caractere; no envio, erro do campo, a janela de confirmação não abre e a API não é chamada. **Teste do usuário:** também o aviso de senha longa (73 caracteres, na hora, sem cortar; 72, nada), que impede a janela e a chamada. Pela API, senha com caractere fora do conjunto: 400 "Senha atual incorreta." no campo `senhaAtual`, contando falha, e a conta continua (UC-08: o `alt` da tela com `avisoDaSenha(senhaAtual)` antes do `Modal`, e o ramo `SenhaValidaValidator.conferivel(senhaAtual)`) | 6 | `UsuarioServiceTest` ("RS-32: senha atual com caractere fora do conjunto é tratada como incorreta", na exclusão), `UsuarioControllerTest` ("RS-04, RS-32: cinco senhas atuais com caractere fora do conjunto bloqueiam a troca e a exclusão") | `MeusDadosPage.test.jsx` ("RS-02: senha atual com caractere fora do conjunto mostra o aviso", na exclusão; o aviso de senha longa; a janela não abre) |

### Identidade

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-28 / CA-1 | página inicial: cabeçalho com a marca "TSUGIRA", em maiúsculas, e o slogan; título da aba exato, "Tsugira — A reconstrução de uma sociedade mais justa."; a marca mostra "TSUGI" e "RA" como dois trechos separados pelo fio dourado (decorativo, com `aria-hidden="true"` e sem texto próprio), e o leitor de tela ouve só "Tsugira". Os trechos são comprovados uma vez, em `Marca.test.jsx`, e valem para CA-2 e CA-3, que usam o mesmo componente | PR do nome; a marca, no PR da identidade visual; os trechos, no PR do logo | — | `Marca.test.jsx`, `Navbar.test.jsx`, `App.test.jsx` |
| RF-28 / CA-2 | página inicial: a marca "TSUGIRA" e a frase de destaque dentro do `main` | PR do nome; a marca, no PR da identidade visual | — | `FraseDestaque.test.jsx`, `HomePage.test.jsx`, `App.test.jsx` |
| RF-28 / CA-3 | link "Sobre o nome" do rodapé leva a `/sobre-o-nome` sem pedir login; título, frase de destaque, seções "Tsugi", "Ra" e "Reconstruir sem esconder" com o texto exato, fechamento "TSUGIRA" com o slogan; nenhum texto da página contém "ODS" | PR do nome; o texto novo, no PR da identidade visual | — | `Footer.test.jsx`, `App.test.jsx`, `SobreONomePage.test.jsx` |
| RF-28 / CA-4 | `CIDADAO`, `ORGANIZACAO` e `ADMIN` em `/sobre-o-nome`: o mesmo conteúdo, o slogan no cabeçalho e o link no rodapé | PR do nome | — | `App.test.jsx`, `Navbar.test.jsx` |
| RF-28 / CA-5 | API fora do ar: `/sobre-o-nome` completo, com o slogan e sem mensagem de erro. Revelar ao rolar: sem `IntersectionObserver`, a raiz não recebe `data-pronto`, nada fica escondido e todo o texto está no documento; o observer usa `threshold: 0` e `rootMargin: '0px 0px -15% 0px'`, para a seção mais alta que a janela não ficar apagada | PR do nome; o revelar ao rolar, no PR da identidade visual | — | `App.test.jsx`, `SobreONomePage.test.jsx` (inclusive o `describe` "SobreONomePage: revelar ao rolar") |
| RF-28 / CA-6 | no cabeçalho, o respiro entre o fio dourado e o "I" da marca | PR 4; conferência na Fase 6 | — | **sem teste automatizado**: é espaçamento (CSS), que o jsdom não calcula, e o RNF-07 o lista como conferência manual |

### Recuperação de senha, "Como funciona" e denúncia

RF-29 e RF-30 são da fatia 6. O RF-31 é **desejável**: as onze linhas válidas dele (CA-1 a CA-3
e CA-7 a CA-14) só valem se o requisito for construído, depois da fatia 6; as de CA-4 a CA-6 ficam
como registro do que foi substituído. Nos testes de controller da redefinição, o token é
lido do link entregue ao remetente simulado, porque o banco só tem o hash (RS-37).

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-29 / CA-1 | link "Esqueci minha senha" no login abre a tela com "E-mail" e "Enviar link"; e-mail vazio: "Informe o e-mail.", sem chamar a API; pela API, e-mail vazio responde 400 (UC-36) | 6 | `AuthControllerTest` | `LoginPage.test.jsx`, `EsqueciSenhaPage.test.jsx`, `App.test.jsx` |
| RF-29 / CA-2 | pedido com e-mail de conta ativa: 202; o campo e o botão dão lugar a "Se este e-mail estiver cadastrado, você vai receber um link para criar uma nova senha. Confira também a caixa de spam.", "O link vale por 30 minutos. Se você pedir outro, só o mais recente vai funcionar." (**alterado:** a segunda frase e a troca do formulário pela mensagem), "Se o e-mail não chegar, veja a página Ajuda.", com "Ajuda" como link para `/ajuda` (**alterado**), e o link "Voltar para entrar"; o link é enviado, fora da requisição (UC-36) | 6 | `AuthControllerTest` ("RS-36: o pedido responde igual para e-mail com conta, sem conta e de conta desativada"; "RS-36: só conta ativa recebe o link"), `RedefinicaoSenhaServiceTest`, `LinkRedefinicaoServiceTest` | `EsqueciSenhaPage.test.jsx` |
| RF-29 / CA-3 | e-mail sem conta ou de conta desativada: o mesmo 202, o mesmo corpo e a mesma mensagem; nenhum link é enviado (UC-36) | 6 | `AuthControllerTest` (os mesmos dois testes do RS-36), `LinkRedefinicaoServiceTest` | `EsqueciSenhaPage.test.jsx` |
| RF-29 / CA-4 | abrir o link mostra a tela de nova senha sem chamar a API, e o código sai da barra de endereço; com as duas senhas iguais e válidas, 200 sem sessão; a tela vai para o login com "Senha alterada. Entre com a nova senha."; a senha nova entra e a antiga responde 401 (UC-37) | 6 | `AuthControllerTest` ("RS-39: depois da redefinição, a senha nova entra e a antiga responde 401"; "RS-39: a redefinição não abre sessão"), `RedefinicaoSenhaServiceTest` | `NovaSenhaPage.test.jsx` ("RS-41: a página de nova senha tira o token da barra de endereço e o envia só no corpo"; "RS-40: concluída a redefinição, a tela esquece a sessão e vai para o login"), `LoginPage.test.jsx` |
| RF-29 / CA-5 | link usado, vencido, substituído ou alterado: 400 com o mesmo corpo, e "Este link não vale mais. Peça um novo." com o link "Esqueci minha senha" (UC-37) | 6 | `AuthControllerTest` ("RS-37: link alterado, vencido, usado e substituído recebem a mesma resposta"; "RS-37: o link só serve uma vez"; "RS-37: token de outro tamanho recebe a resposta do link que não vale e não conta no limite"), `RedefinicaoSenhaServiceTest`, `RedefinicaoSenhaRepositoryTest` | `NovaSenhaPage.test.jsx` |
| RF-29 / CA-6 | `abcdefgh` como nova senha: 400 com a mensagem de RF-01 / CA-7 e o link continua valendo; senhas diferentes na tela, sem chamar a API. **PR de senhas:** a mensagem do 400 passa a "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." e a da tela, a "As senhas ainda não são iguais." (UC-37; `conferirConfirmacao`) | 6 | `AuthControllerTest` ("RS-39: a redefinição recusa senha fora da política e o link continua valendo") | `NovaSenhaPage.test.jsx` |
| RF-29 / CA-7 | quarto pedido do mesmo e-mail em 60 minutos: 429 e "Muitos pedidos. Aguarde até 1 hora e tente de novo.", igual para e-mail sem conta; o décimo primeiro pedido do mesmo IP também (UC-36) | 6 | `LimiteRedefinicaoServiceTest`, `AuthControllerTest` ("RS-38: pedido acima do limite responde 429 e nenhum link é enviado") | `EsqueciSenhaPage.test.jsx` ("RS-38: as telas de esqueci minha senha e de nova senha mostram a mensagem do 429") |
| RF-29 / CA-8 | depois de dez tentativas com link que não vale, do mesmo IP, em 15 minutos, a décima primeira responde 429 com "Muitas tentativas. Aguarde 15 minutos e tente de novo.", mesmo com link válido, que não é gasto (UC-37) | 6 | `LimiteRedefinicaoServiceTest`, `AuthControllerTest` ("RS-38: IP no limite de tentativas recebe 429 mesmo com link válido") | `NovaSenhaPage.test.jsx` (o mesmo teste do RS-38) |
| RF-29 / CA-9 | com `maria@exemplo.com` no "E-mail" do login, "Esqueci minha senha" abre a tela com esse e-mail no campo (por `state.email`, nunca no endereço), o título, a frase "Informe o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha." e "Voltar para entrar", sem chamar a API; com o campo do login vazio, abre vazio (UC-03, UC-36) | 6 | — | `LoginPage.test.jsx`, `EsqueciSenhaPage.test.jsx` |
| RF-29 / CA-10 | tela de nova senha com o título "Criar nova senha", "Nova senha" sem dica em texto, com a lista de regras da mesma fonte do cadastro (**teste do usuário;** antes, a dica da constante de RF-05 / CA-7), "Confirmar nova senha" com a conferência de RF-01 / CA-12, "Salvar nova senha" e "Voltar para entrar"; sem "Cancelar" nem "Sair sem salvar?"; "Voltar para entrar" não chama a API e não gasta o link; aberta sem código no endereço: "Abra de novo o link que enviamos para o seu e-mail ou peça um novo.", com "Esqueci minha senha", sem campos e sem chamar a API (UC-37) | 6 | — | `NovaSenhaPage.test.jsx` |
| RF-29 / CA-11 | **PR de senhas, fatia 6:** "Nova senha" de "Criar nova senha" com o conjunto do cadastro (lista, avisos de caractere sem apagar e medidor; **teste do usuário:** também o aviso de senha longa e o motivo, e o medidor sem dados pessoais, porque a tela não tem nome nem e-mail; "Confirmar nova senha" com alerta, sucesso e colar bloqueado); `Travessia2027` nos dois campos: "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." sem chamar a API; direto à API, com o link válido, `Travessia2027`, `travessia#2027` (sem maiúscula), `Travessiá#2027` e 73 caracteres: 400 no campo `senha` com as mensagens do RF-01 / CA-7 e CA-16, a senha não muda e o link continua valendo (UC-37: a tabela "Na tela" e o 400 do `@SenhaValida` no `RedefinicaoSenhaRequest`) | 6 | `AuthControllerTest` ("RS-39: a redefinição recusa senha fora da política e o link continua valendo", com os casos do RS-02) | `NovaSenhaPage.test.jsx` (os testes de página do RS-02 e "RS-46: digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa", repetidos na nova senha) |
| RF-29 / CA-12 | **PR de senhas, fatia 6:** nova senha que o serviço (simulado) informa como vazada: o aviso do RF-01 / CA-19 (**teste do usuário:** texto novo, e a consulta ao sair de "Nova senha", com a chamada do UC-01, diagrama 3, sem o token) e a redefinição segue (200); sem resposta, sem aviso e 200. **Consulta na pausa (PS-16):** a consulta segue o momento e as regras de RF-01 / CA-19 (500 ms depois da última alteração de "Nova senha" ou ao sair dela, uma resposta por senha e uma única nova tentativa depois de falha da operação (PS-17), pelo `useConsultaDeVazamento(senha)`), e o aviso é o balão logo abaixo de "Nova senha" e acima da lista, sem o motivo do medidor; no teste, `Senha123@x` digitada e parada: 1 consulta depois de 500 ms e o balão; apagando o `x` e digitando-o de novo em menos de 500 ms, continua 1 e o balão volta. Maria com `Tsugira#2026a` e o link válido envia `Tsugira#2026a`: a API confere a nova senha contra o hash gravado só depois de gastar o link, grava, responde 200 com `RedefinicaoSenhaResponse(senhaIgualAnterior)` verdadeiro; a tela vai para o login com "Senha alterada. Entre com a nova senha." e "A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra.", pelo `state.aviso`; o link é gasto e `Tsugira#2026a` entra (UC-37: `consumir` devolve 1, `matches(senha, usuario.senha)`, `encode`, `save`; UC-03, a linha "Depois da redefinição"; diagrama 6 de `atividades.md`) | 6 | `AuthControllerTest` ("RS-47: na redefinição, nova senha igual à anterior é gravada, o link é gasto e a resposta traz o aviso"; "RS-47: na redefinição, senha diferente da anterior não traz o aviso"), `RedefinicaoSenhaServiceTest` ("RS-47: na redefinição, a comparação com a senha anterior só acontece junto da gravação"); a senha vazada, com os testes de consulta do RF-01 / CA-19 | `NovaSenhaPage.test.jsx` (o `state.aviso` entregue ao login; os testes (a), (c), (g) e (h) de página do RS-47 repetidos em "Nova senha"), `LoginPage.test.jsx` ("RS-47: depois da redefinição com senha igual à anterior, o login mostra o aviso", e o aviso no endereço ignorado) |
| RF-30 / CA-1 | link "Como funciona" no rodapé leva a `/como-funciona` sem pedir login; título "Como funciona" e as seções "Para quem procura uma oportunidade", "Para organizações" e "Cuidados", com os passos da tabela do requisito (UC-38) | 6 | — | `Footer.test.jsx`, `App.test.jsx`, `ComoFuncionaPage.test.jsx` |
| RF-30 / CA-2 | API fora do ar, ou sessão de qualquer perfil: a página aparece completa, sem mensagem de erro (UC-38) | 6 | — | `App.test.jsx`, `ComoFuncionaPage.test.jsx` |
| RF-30 / CA-3 | o texto da página não trata de saúde, esporte nem religião nem se dirige a menores de 18 anos (UC-38) | 6; conferência na Fase 7 | — | `ComoFuncionaPage.test.jsx` confere os títulos e os passos fixos; o julgamento do conteúdo é **conferência manual**, como RF-10 / CA-5 |
| RF-30 / CA-4 | página inicial, sem login: o `main` tem o link "Como funciona", que leva a `/como-funciona` sem pedir login (UC-38) | 6 | — | `HomePage.test.jsx`, `App.test.jsx` |
| RF-31 / CA-1 | `CIDADAO` denuncia pelo detalhe: quatro motivos com os textos de tela, nenhum marcado, comentário opcional com o aviso de dados sensíveis; 201 e "Denúncia enviada. A equipe do Tsugira vai analisar. Você não recebe aviso do resultado." (**alterado:** a terceira frase); "Outro" sem comentário: 201 (UC-39) | depois da 6 | `DenunciaServiceTest`, `DenunciaControllerTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-31 / CA-2 | sem motivo: "Escolha o motivo da denúncia.", sem chamar a API; pela API, sem motivo ou `XYZ`: 400; comentário de 501 caracteres: 400 com a mensagem; segunda denúncia da mesma pessoa: 409 e "Você já denunciou esta oportunidade."; ao abrir de novo o detalhe, o aviso no lugar do botão, pela consulta `GET /api/denuncias/minha` (200 `denunciou` verdadeiro ou falso; 401 sem sessão; 403 para `ORGANIZACAO` e `ADMIN`; 400 sem `oportunidadeId`) (UC-39, diagramas 1 e 2; UC-11) | depois da 6 | `DenunciaServiceTest` (inclusive "RF-31 / CA-2: buscarMinha usa o usuário da sessão e não conta denúncia anonimizada"), `DenunciaControllerTest` (inclusive "RS-10: GET /api/denuncias/minha só para CIDADAO"), `DenunciaRepositoryTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-31 / CA-3 | visitante: o botão leva ao login e de volta ao detalhe, e a API responde 401; `ORGANIZACAO` e `ADMIN`: sem botão, e a API responde 403 (UC-39) | depois da 6 | `DenunciaControllerTest` | `OportunidadeDetalhePage.test.jsx` |
| RF-31 / CA-4 | **substituído por CA-7** (2026-12-02); sem teste próprio | — | — | — |
| RF-31 / CA-5 | **substituído por CA-9 e CA-10** (2026-12-02): "Descartar" apagava a denúncia; sem teste próprio | — | — | — |
| RF-31 / CA-6 | **substituído por CA-12** (2026-12-02); sem teste próprio | — | — | — |
| RF-31 / CA-7 | lista do `ADMIN`: pendentes primeiro, da mais antiga para a mais nova (O3 antes de O2), depois as decididas, da decisão mais recente; cada linha com título, organização, motivo e situação com os textos de tela, comentário, data em dd/mm/aaaa e "Decidida por Ana em 30/11/2026"; sem nome nem e-mail de quem denunciou. **Alterado (RS-45):** a organização remove O2 (RF-14) ou exclui a conta (RF-27): a denúncia continua `PENDENTE`, sem `ADMIN` nem data de decisão, entre as pendentes, com a observação "A oportunidade já saiu do ar." ou "A organização excluiu a conta, e a oportunidade saiu do ar." (sem data; ver [perguntas resolvidas](#perguntas-desta-revisão-já-resolvidas)), que continua depois da decisão; a observação aparece em toda denúncia cuja oportunidade saiu do ar, salvo as `RETIRADA` (as pendentes que a remoção pelo `ADMIN`, RF-18, fecha como `RETIRADA` não a mostram) (UC-40; UC-18 e UC-08 sem escrita em denúncia) | depois da 6 | `DenunciaServiceTest`, `DenunciaControllerTest`, `DenunciaRepositoryTest` (a ordem de `listarParaAnalise`; "RS-45: a lista do ADMIN traz a denúncia pendente de oportunidade removida"), `OportunidadeServiceTest` e `UsuarioServiceTest` (os dois testes de service do RS-45) | `AdminDenunciasPage.test.jsx` (a observação, com e sem decisão; a linha `RETIRADA` com `oportunidadeRemovida` verdadeiro não a mostra) |
| RF-31 / CA-8 | sem denúncias: "Nenhuma denúncia por enquanto."; "Carregando..." e "Tentar de novo"; 22 denúncias: as 20 primeiras e "Página 1 de 2" (UC-40) | depois da 6 | `DenunciaControllerTest` ("RS-26: sem parâmetros, a página tem 20 itens") | `AdminDenunciasPage.test.jsx` |
| RF-31 / CA-9 | "Arquivar", sem confirmação: 200, "Denúncia arquivada. Nada mudou na oportunidade." (**alterado**), a denúncia vai para as decididas com "Arquivada" e "Decidida por Ana em 01/12/2026"; O2 continua na busca e no detalhe; arquivar a pendente de O5 (organização `REJEITADA`, não removida): 200, a mesma mensagem, e O5 continua como estava (UC-41) | depois da 6 | `DenunciaServiceTest`, `DenunciaControllerTest` | `AdminDenunciasPage.test.jsx` |
| RF-31 / CA-10 | "Retirar do ar" abre a janela "Retirar do ar a oportunidade 'Curso gratuito de informática básica'? Ela vai sair da busca e quem se inscreveu vai ver que ela está indisponível." (**alterado:** com o título); "Cancelar" não chama a API; confirmado: 200, "Oportunidade retirada do ar.", D1 e D2 passam a `RETIRADA` com Ana e o mesmo instante, O3 removida como no RF-18 / CA-1 e o detalhe responde 404. O `ADMIN` remove O2 direto pelo detalhe (RF-18): a pendente de O2 vira `RETIRADA` com Ana e o instante da remoção. A oportunidade não guarda data de remoção (opção (a)) (UC-41; UC-18) | depois da 6 | `DenunciaServiceTest` ("RF-31 / CA-10: a retirada lê o relógio uma vez e usa o mesmo instante nas denúncias": relógio de teste que avança um segundo a cada leitura; confere uma única leitura e o mesmo valor em `decidirSePendente` e em `OportunidadeService.remover(oportunidadeId, usuarioId, agora)`), `OportunidadeServiceTest` ("RF-31 / CA-10: remover com instante fecha as pendentes com o instante recebido, sem ler o relógio"; "RF-31 / CA-10: o ADMIN que remove direto lê o relógio uma vez e passa o mesmo instante às pendentes", com o mesmo relógio que avança), `DenunciaControllerTest`, `OportunidadeControllerTest`, `DenunciaRepositoryTest` | `AdminDenunciasPage.test.jsx`, `MinhasInscricoesPage.test.jsx` |
| RF-31 / CA-11 | denúncia já decidida: 409 "Esta denúncia já foi analisada." e nada muda (situação, quem decidiu, data e a oportunidade); a decisão só é gravada por `decidirSePendente`, e 0 linhas é o 409, também na segunda de duas decisões simultâneas; decidida não mostra "Arquivar" nem "Retirar do ar"; "Arquivar" na lista desatualizada (a denúncia já arquivada em outra aba): 409, a tela pede a lista de novo e, depois do 200 dessa leitura, mostra "Esta denúncia já foi analisada. A lista foi atualizada." e a denúncia entre as decididas; se a nova leitura falhar, "Esta denúncia já foi analisada." sem a segunda frase e o erro de carregamento do RNF-10 / CA-8; decisão fora de `ARQUIVADA` e `RETIRADA`: 400; denúncia inexistente: 404 (UC-41) | depois da 6 | `DenunciaServiceTest` ("RS-44: denúncia decidida não é decidida de novo"), `DenunciaControllerTest` ("RS-44: denúncia já analisada responde 409 com a mensagem"; "RS-44: decidir com situação PENDENTE responde 400 e nada muda"), `DenunciaRepositoryTest` ("RS-44: a atualização condicional só grava denúncia pendente"; e, contra `tsugira_test`, com o `DenunciaService` real e duas threads, "RS-44: duas decisões simultâneas na mesma denúncia: uma é gravada e a outra recebe 409") | `AdminDenunciasPage.test.jsx` |
| RF-31 / CA-12 | `CIDADAO` e `ORGANIZACAO` listam ou decidem: 403; abrem `/admin/denuncias`: "Você não tem permissão para acessar esta página."; visitante: 401 (UC-40, UC-41) | depois da 6 | `DenunciaControllerTest` | `App.test.jsx`, `ProtectedRoute.test.jsx` |
| RF-31 / CA-13 | Maria, com uma denúncia pendente de O2 e uma arquivada de O1, ambas com comentário, exclui a conta: 204, e as duas continuam, sem vínculo com usuário e sem comentário (`anonimizarDoUsuario`); na lista do `ADMIN`, a de O2 entre as pendentes, com "Arquivar" e "Retirar do ar", e a de O1 entre as decididas, com "Decidida por Ana em 30/11/2026", nenhuma com comentário nem quem denunciou; o novo cadastro com `maria@exemplo.com` denuncia O2 e recebe 201 (UC-08, UC-40, UC-39) | depois da 6 | `UsuarioServiceTest` (a exclusão do cidadão chama `anonimizarDoUsuario` e não apaga denúncia), `DenunciaRepositoryTest` ("RS-32: depois da exclusão nenhuma denúncia guarda o id nem o comentário da pessoa"), `UsuarioControllerTest`, `DenunciaControllerTest` (a conta nova denuncia de novo) | `AdminDenunciasPage.test.jsx` |
| RF-31 / CA-14 | denúncia pendente de oportunidade que a organização tirou do ar: a linha mostra "Arquivar" e não "Retirar do ar"; "Arquivar": 200, "Denúncia arquivada. A oportunidade já tinha saído do ar.", "Arquivada", "Decidida por Ana em 01/12/2026" e a mesma observação; pela API, retirar por ela: 409 "Esta oportunidade já saiu do ar. Arquive a denúncia." e nada muda (a denúncia continua `PENDENTE`, sem `ADMIN` nem data); o mesmo com a observação de conta excluída (UC-41: `remover` lança `NaoEncontradoException`, o `decidir` a troca por `ConflitoException`, e a transação é desfeita) | depois da 6 | `DenunciaServiceTest` ("RF-31 / CA-14: retirar oportunidade já removida responde conflito, e não não encontrado"), `DenunciaControllerTest` ("RS-45: depois de a organização remover a oportunidade ou excluir a conta, a denúncia continua pendente e o ADMIN só a arquiva", parametrizado pelos dois casos, contra `tsugira_test`, o que comprova o desfazer da transação) | `AdminDenunciasPage.test.jsx` |

O item "Denúncias" em "Administração", só no menu do `ADMIN`, é da tabela do RNF-10 / CA-1 e é
comprovado em `Navbar.test.jsx`.

### Ajuda

O RF-32 é do PR 4 e não tem endpoint: a `AjudaPage` lê `CONTATO_EMAIL` no build
(`import.meta.env`, conferir na documentação oficial da biblioteca).

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RF-32 / CA-1 | com `CONTATO_EMAIL=equipe@tsugira.exemplo`, o link "Ajuda" do rodapé leva a `/ajuda` sem pedir login; título, abertura e os casos com os textos exatos: **PR 4**, três ("Minha conta foi desativada", "Cadastrei o e-mail errado", "Minha organização foi rejeitada e eu discordo"), sem nenhum texto do quarto; **fatia 6**, também "Não recebo o e-mail para criar uma nova senha"; link `mailto:equipe@tsugira.exemplo`; nenhum campo nem botão de envio; nenhuma requisição à API; o mesmo conteúdo em qualquer perfil (UC-42) | PR 4; o quarto caso, na 6 | — | `AjudaPage.test.jsx` (na fatia 6, o teste passa a esperar os quatro), `Footer.test.jsx`, `App.test.jsx` |
| RF-32 / CA-2 | sem `CONTATO_EMAIL` (ausente ou vazia): título, abertura e os casos (três no PR 4, quatro na 6), e "O e-mail da equipe ainda não está disponível. Enquanto isso, procure a organização ou o local onde você conheceu o Tsugira.", sem `mailto:` e sem mensagem de erro (UC-42) | PR 4 | — | `AjudaPage.test.jsx` |
| RF-32 / CA-3 | o texto não trata de saúde, esporte nem religião, não se dirige a menores de 18 anos e não pede senha nem documento (UC-42) | PR 4; conferência na Fase 7 | — | `AjudaPage.test.jsx` confere os textos fixos; o julgamento do conteúdo é **conferência manual**, como RF-10 / CA-5 |

### Regras de interface

Critérios do RNF-09 e do RNF-10, só de frontend. O componente comprova o comportamento uma vez; a
página comprova que o usa. As telas das fatias 2 a 6 repetem o teste no arquivo da própria página.
**Os critérios do RNF-10 não têm diagrama de sequência próprio**: são regras de tela que não
chamam a API, e não há mensagem entre camadas a desenhar. Onde uma regra aparece em um diagrama,
a linha diz qual (a paginação e os estados de lista, no UC-10 e nas tabelas "Na tela" de UC-16,
UC-25 e UC-40; o foco e os atributos dos campos, nas tabelas "Na tela" de UC-01, UC-02, UC-03,
UC-07, UC-36 e UC-37; o aviso passageiro, na mensagem de sucesso dos diagramas de UC-04, UC-14,
UC-26 e UC-27). O contrato dos componentes está na
[tabela do RNF-10](04-uml/classes.md#componentes-reutilizáveis) de `classes.md`.

| Critério | O que comprova | Fatia | Backend | Frontend |
|---|---|---|---|---|
| RNF-09 / CA-1 | campo de senha oculto, com o botão "Mostrar senha"; acionado, a senha fica legível e o rótulo vira "Ocultar senha", sem mudar o valor nem enviar o formulário; acionado de novo, volta a ocultar. **Alterado:** vale também para os campos "Confirmar senha" e "Confirmar nova senha" e para a nova senha do RF-29 | PR da identidade visual (login e cadastro); PR de senhas ("Confirmar senha" do cadastro); 2 e 6 (cadastro de organização, troca de senha, exclusão de conta e nova senha) | — | `Input.test.jsx`, `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx`; depois, `CadastroOrganizacaoPage.test.jsx`, `MeusDadosPage.test.jsx` e `NovaSenhaPage.test.jsx` |
| RNF-09 / CA-2 | "Entrar" acionado duas vezes com a API sem responder: uma só requisição, botão desabilitado e com `aria-busy="true"`; com a resposta, de sucesso ou de erro (401), o botão volta a ficar disponível. O mesmo em "Criar conta" | PR da identidade visual (login e cadastro); 2 a 6, em cada formulário novo | — | `Button.test.jsx`, `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx`; depois, o teste da página de cada formulário |
| RNF-09 / CA-3 | login: "E-mail" e "Senha" com a indicação visível "(obrigatório)" no rótulo e `aria-required="true"`; e-mail vazio: "Informe o e-mail." ligada ao campo, e a API não é chamada; campo opcional sem a indicação | PR da identidade visual (login e cadastro); 2 (o `link` opcional da organização) e as demais, em cada formulário novo | — | `FormField.test.jsx`, `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx`; depois, `CadastroOrganizacaoPage.test.jsx` e o teste da página de cada formulário |
| RNF-09 / CA-4 | cursor de ponteiro, mudança de aparência em hover e em clique e contorno de foco de 3 px, em 360, 768 e 1280 px. No `Navbar`: o link da página atual com `aria-current="page"` e o sublinhado dourado, e "Criar conta" como botão de destaque, em coral | Fase 6 | — | **sem teste automatizado**: é aparência (CSS), que o jsdom não calcula, e o RNF-07 já o define como conferência manual. O `aria-current="page"` é posto pelo `NavLink` do React Router e não tem teste dedicado: entra na mesma conferência manual |
| RNF-09 / CA-5 | **PR de senhas:** em todo campo de senha, com `Tsugira#2026a` oculta ou à mostra, copiar e recortar (teclado ou menu) são cancelados e o valor não muda. **Teste do usuário:** colar `Tsugira#2026a` num campo vazio que não é de confirmação (login, "Senha" dos cadastros, "Senha atual" e "Nova senha" da troca e da redefinição, senha da exclusão) funciona; nos campos de confirmação, colar é cancelado, o valor não muda e aparece "Digite a senha de novo para confirmar.", com ícone e cor de alerta e `aria-live="polite"`, até a pessoa digitar no campo (UC-01, diagrama 2: `onCopy` e `onCut` do `Input` com `preventDefault`; `onPaste` com `preventDefault` só com `confirmacao`; tabelas "Na tela" de UC-02, UC-03, UC-07, UC-08 e UC-37) | PR de senhas (o `Input`, o login e o cadastro de cidadão); 2 e 6 repetem o teste nos campos de senha que criam | — | `Input.test.jsx` ("RS-46: impede copiar e recortar a senha, oculta ou à mostra"; "RS-46: permite colar no campo de senha"; "RS-46: o campo de confirmação impede colar e mostra o aviso"; "RS-46: campo que não é de senha continua deixando copiar"), `LoginPage.test.jsx` ("RS-46: no login, colar a senha é permitido"), `CadastroCidadaoPage.test.jsx` ("RS-46: no cadastro, colar funciona em Senha e não em Confirmar senha"); depois, `CadastroOrganizacaoPage.test.jsx`, `MeusDadosPage.test.jsx` e `NovaSenhaPage.test.jsx` |
| RNF-10 / CA-1 | o menu de cada perfil tem exatamente os itens da tabela do requisito que já existem; "Sobre o nome", "Como funciona", "Indicadores" e "Ajuda" ficam no rodapé (no PR 4, "Sobre o nome" e "Ajuda"); abaixo de 768 px, os itens ficam atrás do botão "Menu", com `aria-expanded`, que fecha com `Esc` ou ao escolher um item | PR 4; cada fatia acrescenta os seus itens; a largura, na Fase 6 | — | `Navbar.test.jsx`, `Footer.test.jsx`, `App.test.jsx`. O comportamento do botão "Menu" é testado; **a troca em 768 px é conferência manual** (o jsdom não calcula layout; RNF-07) |
| RNF-10 / CA-2 | com a consulta da sessão ainda sem resposta, o cabeçalho já mostra a marca e o slogan e não some nem muda de altura; os itens do perfil, inclusive "Entrar", só aparecem depois da resposta; abaixo de 768 px, o menu aberto pelo botão "Menu" fecha com `Esc`, ao escolher um item e ao tocar fora dele | PR 4 | — | `Navbar.test.jsx` (também: o menu aberto fecha com `Esc`, ao escolher um item e com um clique fora dele, e `aria-expanded` volta a falso; o clique dentro dele não o fecha), `App.test.jsx` (a presença da marca e a ausência dos itens enquanto `carregando`); a altura é conferida na Fase 6 |
| RNF-10 / CA-3 | `/pagina-que-nao-existe`: cabeçalho, rodapé, "Página não encontrada." e o link "Voltar para a página inicial" | PR 4 | — | `NaoEncontradaPage.test.jsx`, `App.test.jsx` |
| RNF-10 / CA-4 | validação recusada, na tela ou na API: foco no primeiro campo com erro; erro que não é de campo: foco na mensagem; sucesso com troca de tela: foco no título; sucesso sem troca: foco na mensagem; mensagens anunciadas por leitor de tela (tabelas "Na tela" de UC-01 e UC-03; diagrama 1 do UC-01, diagrama do UC-03 e do UC-04. No PR 4: o 400 da API no cadastro leva ao primeiro campo com erro, o 409 à mensagem; o 401 e o 429 do login, à mensagem; depois de entrar, o `Layout` foca o `h1` do destino por `state.focarTitulo`; depois do cadastro, "Senha" no login; depois de sair, a mensagem na `HomePage`; o `Layout` usa `<ScrollRestoration />`, e cada tela nova abre no topo). **Fatia 2 (2026-12-03, revisto):** quando a mensagem de sucesso é um aviso passageiro (RNF-10 / CA-15), o aviso não recebe o foco: depois de sair, a `HomePage` mostra o `Toast` sem chamar `focus()`, e, como a tela muda, o `Layout` foca o título da página inicial por `state.focarTitulo` da navegação do `Navbar`; em "Dados atualizados.", "Dados enviados para nova análise." e no resultado de aprovar ou rejeitar uma organização, sem troca de tela, o foco fica onde estava; os erros e os avisos que exigem ação continuam com o foco na mensagem (UC-04, UC-14, UC-26 e UC-27) | PR 4; cada formulário na sua fatia; a exceção do aviso passageiro, na 2 | — | `Alert.test.jsx` (`tabIndex="-1"`, `ref` e o papel), `CadastroCidadaoPage.test.jsx`, `LoginPage.test.jsx`, `App.test.jsx` (o foco no `h1` depois de entrar; ao trocar de tela com a página rolada, `window.scrollTo` é chamado com o topo); depois, o teste da página de cada formulário. **Fatia 2:** `HomePage.test.jsx` e `App.test.jsx` deixam de exigir o foco em "Você saiu da sua conta." (os testes revistos estão na linha de RF-04 / CA-5); `AdminOrganizacoesPage.test.jsx` comprova o foco no `Alert` de erro e a falta dele no aviso passageiro (linha de RNF-10 / CA-15) |
| RNF-10 / CA-5 | datas como "31/12/2026" e data e horário como "05/01/2027 às 14:00"; nenhuma tela mostra aaaa-mm-dd | 4 (a função e as telas) | — | `formatarData.test.js` (`formatarData(valor)`, em `frontend/src/formatarData.js`, com `2026-12-31` e `2027-01-05T14:00`, com e sem segundos); `BuscaPage.test.jsx`, `OportunidadeDetalhePage.test.jsx`, `MinhasInscricoesPage.test.jsx` e as demais telas com data |
| RNF-10 / CA-6 | valores de lista fixa com o texto de tela da tabela do requisito, nunca com o código; a API continua com os códigos | PR 4 (as constantes); as telas, a partir da 2 | — | `textosDeLista.test.js` (as oito constantes de `frontend/src/textosDeLista.js`, com todos os códigos da tabela do requisito); `BuscaPage.test.jsx`, `OportunidadeFormPage.test.jsx`, `AdminOrganizacoesPage.test.jsx`, `AdminUsuariosPage.test.jsx` e as demais telas com esses valores |
| RNF-10 / CA-7 | formulário com campo alterado: "Cancelar" ou um link do menu abre "Sair sem salvar? O que você preencheu será perdido."; "Continuar preenchendo" mantém os valores; "Sair sem salvar" sai sem chamar a API, salvo no "Sair" do menu, que também abre a janela: nele, "Continuar preenchendo" mantém a sessão sem chamar a API, e "Sair sem salvar" segue a saída, com `POST /api/auth/logout` (UC-04, bloco `alt` do aviso de saída); sem alteração, "Cancelar" volta direto; login, busca, "Esqueci minha senha" e "Criar nova senha" não têm "Cancelar"; a ida forçada ao login por sessão vencida não abre a janela (RF-06 / CA-8) (UC-01, tabela "Na tela": "Cancelar" com `navigate(-1)` quando há tela anterior no app e para `/` quando não há, e o `AvisoDeSaida` com `alterado`; trecho comum, seção 3) | PR 4 (cadastro de cidadão); cada formulário na sua fatia | — | `AvisoDeSaida.test.jsx` (com `createMemoryRouter`: bloqueia com `alterado`, deixa passar sem ele e com `state.sessaoExpirada`, "Sair sem salvar" segue e "Continuar preenchendo" fica; `beforeunload` só com `alterado`), `Modal.test.jsx` (`Modal({ titulo, aoFechar, children })`: `role="dialog"`, `aria-modal="true"` e o nome acessível do `titulo`; o foco vai à janela ao abrir; `Tab` e `Shift+Tab` não saem dela; `Esc` chama `aoFechar`; ao desmontar, o foco volta a quem a abriu), `CadastroCidadaoPage.test.jsx` ("Cancelar" sem e com alteração; com tela anterior no app, volta a ela; aberto direto, sem tela anterior, vai para `/`; a ida para `/entrar` depois do 201 sem janela), `App.test.jsx` (o "Sair" do menu com Minha organização alterada: os três testes da linha de RF-04 / CA-5); depois, o teste da página de cada formulário. O aviso do próprio navegador ao fechar a aba é **conferência manual** |
| RNF-10 / CA-8 | tela de lista: "Carregando...", anunciado por leitor de tela; lista vazia com a mensagem do requisito; erro de rede ou 5xx com "Não foi possível carregar. Verifique sua conexão e tente de novo." e "Tentar de novo", que refaz a chamada (UC-10, tabela "Na tela") | cada lista na sua fatia (a primeira, na 2) | — | o teste da página de cada lista: `AdminOrganizacoesPage.test.jsx` (2), `AdminCategoriasPage.test.jsx` (3), `BuscaPage.test.jsx` e `MinhasOportunidadesPage.test.jsx` (4), `MinhasInscricoesPage.test.jsx` e `InscricoesOportunidadePage.test.jsx` (5), `AdminUsuariosPage.test.jsx` (6) |
| RNF-10 / CA-9 | cada campo com os atributos `autocomplete`, `inputmode` e `type` da tabela do requisito; texto livre com `autocomplete="off"` | PR 4 (login e cadastro); cada formulário na sua fatia | — | `LoginPage.test.jsx`, `CadastroCidadaoPage.test.jsx`; depois, o teste da página de cada formulário |
| RNF-10 / CA-10 | toda dica de campo termina com ponto final. **Teste do usuário:** o exemplo passa a "Só para confirmar que você tem 18 anos ou mais.", junto à data de nascimento do cadastro; o campo "Senha" não tem dica em texto (RF-01 / CA-9), e os itens da lista de regras (RF-01 / CA-15) não são dica e não levam ponto final. Antes (PR de senhas): o exemplo era a dica da senha | PR 4; a senha sem dica, no PR de senhas | — | `CadastroCidadaoPage.test.jsx` (a dica da data com ponto final; "Senha" sem dica, com RF-01 / CA-9), `RegrasDaSenha.test.jsx` (os itens sem ponto final); depois, o teste da página de cada formulário com dica |
| RNF-10 / CA-11 | campo de data com seletor nativo: cursor de ponteiro e mudança de aparência no ícone do calendário | 4; conferência na Fase 6 | — | **sem teste automatizado**: é aparência (CSS), e o RNF-07 o lista como conferência manual |
| RNF-10 / CA-12 | 22 oportunidades: as 20 primeiras, "Página 1 de 2", "Próxima" e "Anterior" desabilitado; na página 2, as 2 restantes e "Próxima" desabilitado; **alterado:** depois de "Próxima" ou "Anterior", o foco vai para "Página N de M" e a página rola até o topo da lista; `pagina=9` com 2 páginas mostra "Página 2 de 2" (`pagina` trocado no endereço pelo `totalPaginas` da primeira resposta, sem entrada nova no histórico; a segunda requisição é a leitura normal do endereço, sem chamada explícita a mais); trocar de página mantém os filtros; com 20 itens ou menos, sem paginação; a página fica no endereço (`?pagina=`, RF-15 / CA-10) (UC-10, diagrama 1; tabelas "Na tela" de UC-16, UC-19, UC-22, UC-25, UC-31 e UC-40) | 2 (a lista de organizações do `ADMIN`, primeira lista paginada, onde nasce o `Pagination`); 4 (busca e "Minhas oportunidades"); as listas das fatias 5 e 6 já nascem com ela | `OportunidadeControllerTest` ("RS-26: sem parâmetros, a página tem 20 itens") | `Pagination.test.jsx` (o foco em "Página N de M"), `AdminOrganizacoesPage.test.jsx` (2); `BuscaPage.test.jsx` (`pagina=9` com 2 páginas mostra a última com exatamente 2 chamadas à API; a rolagem até o topo da lista), `MinhasOportunidadesPage.test.jsx` (4) |
| RNF-10 / CA-13 | formulário de cadastro ou de edição: ao sair de um campo com algo digitado, a mensagem do campo, no estilo de aviso; campo nunca preenchido, nada ao sair; com a mensagem na tela, recalculada a cada mudança; o envio valida tudo. No cadastro de cidadão: "Nome", "E-mail", "Confirmar senha" (RF-01 / CA-12) e a data, como grupo (RF-01 / CA-13); "Senha", só a lista e o aviso de 72; login, busca, "Esqueci minha senha" e "Criar nova senha", só no envio (UC-01, diagrama 1, blocos `opt` e tabela "Na tela", linha "Validação ao sair do campo"; regra geral no índice de `sequencia/`: `sairDoCampo` com `validarCadastro(valores)[campo]`, `alterar` que recalcula, `FormField` com o `erro` em região `aria-live`) | PR 4 (cadastro de cidadão); cada formulário de cadastro ou de edição na sua fatia | — | `FormField.test.jsx` (a região `{id}-erro` com `aria-live="polite"` existe sempre; com `erro`, o `IconeDoAviso`, o texto precedido de "Erro:" visualmente oculto (o leitor de tela lê "Erro: ..."), `aria-invalid` e o id no `aria-describedby`; sem `erro`, vazia e fora do `aria-describedby`), `CadastroCidadaoPage.test.jsx` ("A" em "Nome" e sair: "O nome deve ter de 2 a 120 caracteres."; digitar até "Ana" tira a mensagem sem sair; focar "E-mail" e sair sem digitar: nada; focar "Confirmar senha" e sair sem digitar, com "Senha" preenchida: nenhum aviso, e o aviso só aparece depois de digitar e sair ou de chegar ao tamanho da senha; "maria@" e sair: a mensagem do e-mail; sair de "Senha" não mostra mensagem nova; nada disso chama a API); depois, o teste da página de cada formulário |
| RNF-10 / CA-14 | **fatia 2 (2026-12-03); vale para toda tela, existente e nova:** o título da aba é "Nome da tela · Tsugira", com o ponto médio (U+00B7) entre espaços e o nome igual ao título principal, sem ponto final (cadastro de cidadão: "Criar conta · Tsugira"; `/pagina-que-nao-existe`: "Página não encontrada · Tsugira"); a página inicial mantém o título de RF-28 / CA-1. Cadastro de cidadão enviado com o nome vazio e os demais campos válidos: "Erro: Criar conta · Tsugira"; ao digitar "Ana" em "Nome", volta a "Criar conta · Tsugira"; ao mudar de tela, o título da nova tela, sem o prefixo. Detalhado no mesmo dia: tela sem `h1` próprio tem "Carregando · Tsugira" e "Sem permissão · Tsugira" (`ProtectedRoute`) e "Em breve · Tsugira" (marcador `emBreve` do `App.jsx`); o prefixo "Erro: " vem só do envio recusado, não do erro mostrado ao sair do campo; o `<title>` estático de `index.html` sai, e o filho do `<title>` é uma só string (sem chamada de API e sem diagrama próprio: linha "Título da aba" da tabela do RNF-10 em `classes.md`; regra geral no índice de `sequencia/`; UC-35 para a página inicial e "Sobre o nome") | 2 (as telas que já existem e as da fatia); cada tela nova na sua fatia | — | `App.test.jsx` ("RNF-10 / CA-14: cada tela define o título da aba": a página inicial com o título de RF-28 / CA-1, "Criar conta · Tsugira", "Página não encontrada · Tsugira", "Em breve · Tsugira" e a troca do título ao navegar, com um só `<title>` no documento), `ProtectedRoute.test.jsx` ("RNF-10 / CA-14: Carregando e Sem permissão no título da aba"), `CadastroCidadaoPage.test.jsx` ("RNF-10 / CA-14: o título ganha Erro: quando o envio é recusado e o perde quando o erro é corrigido", na tela e com o 400 da API; "RNF-10 / CA-14: erro ao sair do campo não põe Erro: no título"); depois, o teste da página de cada tela, com o título dela |
| RNF-10 / CA-15 | **fatia 2 (2026-12-03); vale para toda tela, existente e nova:** a mensagem de sucesso passageiro ("Você saiu da sua conta.", RF-04 / CA-5; "Dados atualizados." e "Dados enviados para nova análise.", RF-07; "Organização aprovada." e "Organização rejeitada.", o resultado de RF-08) aparece num aviso passageiro, anunciado por leitor de tela (`aria-live="polite"`), sem tirar o foco do lugar; ele mostra uma barra embaixo, que diminui até sumir, e fecha sozinho em 5 segundos (relógio simulado: aos 4,9 s continua; aos 5 s some); a contagem pausa com o mouse sobre o aviso ou com o foco nele e continua quando o mouse sai ou o foco sai; "Fechar aviso" fecha na hora; com `prefers-reduced-motion: reduce`, a barra não anima e o aviso fecha do mesmo jeito; erros, avisos que exigem ação e as mensagens do login depois do cadastro continuam fixos, no `Alert` (sem chamada de API e sem diagrama próprio: `Toast({ aoFechar, children })` na tabela do RNF-10 de `classes.md`; a mensagem de sucesso dos diagramas de UC-04, UC-14, UC-26 e UC-27; regra geral no índice de `sequencia/`) | 2 (o `Toast` e as três telas que já têm sucesso passageiro); cada tela nova na sua fatia; a aparência da barra e o movimento reduzido no navegador, conferência na Fase 6 | — | `Toast.test.jsx` ("RNF-10 / CA-15: mostra a mensagem com role status e aria-live polite, sem receber o foco, com o botão Fechar aviso fora da região anunciada e a barra com aria-hidden"; "RNF-10 / CA-15: com o relógio simulado, continua aos 4,9 s e chama aoFechar aos 5 s, uma vez só"; "RNF-10 / CA-15: a contagem pausa com o mouse sobre o aviso e continua de onde parou quando o mouse sai"; "RNF-10 / CA-15: a contagem pausa com o foco em Fechar aviso e continua de onde parou quando o foco sai"; "RNF-10 / CA-15: Fechar aviso chama aoFechar na hora"; "RNF-10 / CA-15: desmontado antes dos 5 s, não chama aoFechar"; "RNF-10 / CA-15: com prefers-reduced-motion: reduce, a barra não anima e o aviso fecha aos 5 s", que lê o texto de `Toast.module.css`, como `styles/global.test.js`, e confere que a animação da barra não leva `!important`, para a regra global do RNF-02 desligá-la, e que, com `matchMedia` simulado em `reduce` e sem nenhum evento de animação, `aoFechar` é chamado aos 5 s), `HomePage.test.jsx` (o teste revisto da linha de RF-04 / CA-5; "RNF-10 / CA-15: o aviso de Você saiu da sua conta. some aos 5 s e com Fechar aviso"), `MinhaOrganizacaoPage.test.jsx` ("RNF-10 / CA-15: Dados atualizados. aparece num aviso passageiro, sem tirar o foco do lugar, e some aos 5 s"; "RNF-10 / CA-15, RF-07 / CA-3: Dados enviados para nova análise. aparece num aviso passageiro, sem tirar o foco do lugar"; "RNF-10 / CA-15, RF-06 / CA-8: o rascunho retomado e o erro que não é de um campo continuam no Alert, com o foco"), `AdminOrganizacoesPage.test.jsx` ("RNF-10 / CA-15, RF-08 / CA-2: aprovar mostra Organização aprovada. num aviso passageiro, sem tirar o foco do lugar"; "RNF-10 / CA-15, RF-08 / CA-4: rejeitar mostra Organização rejeitada. num aviso passageiro, sem tirar o foco do lugar"; "RNF-10 / CA-15: uma nova decisão com o aviso aberto mostra o resultado dela por mais 5 s"; "RNF-10 / CA-15, RNF-10 / CA-4: o erro de uma ação continua no Alert, com o foco, sem aviso passageiro"), `App.test.jsx` (o teste revisto da linha de RF-04 / CA-5); depois, o teste da página de cada tela nova com sucesso passageiro. A barra que diminui e o efeito de `prefers-reduced-motion` no navegador são **conferência manual** na Fase 6 (o jsdom não anima nem calcula a media query) |

O que no RNF-09 não tem critério próprio é comprovado nas linhas dos critérios que ele cita: o
erro ao lado do campo (regra 4), por RF-01 / CA-3, RF-02 / CA-6 e pelo RNF-02; o toque de 44 por
44 px (regra 5), pelo RNF-01; a confirmação antes de ação destrutiva (regra 6), por RF-22 / CA-1 e
CA-6, na fatia 5, e por RF-27 / CA-1 e CA-5, na fatia 6, além de RF-09 / CA-6 e CA-8, RF-14 / CA-1
e CA-4 e RF-18 / CA-1 e, desde o planejamento das lacunas, de RF-08 / CA-9 (UC-27), RF-25 / CA-7
(UC-32) e RF-31 / CA-10 (UC-41), cada uma desenhada no diagrama do seu caso de uso.

Sem teste automatizado ficam quatro critérios, todos listados no RNF-07 como conferência manual:
RF-10 / CA-5, RNF-09 / CA-4, RF-28 / CA-6 e RNF-10 / CA-11, mais a parte de largura do
RNF-10 / CA-1 e, desde a fatia 2, a de RF-08 / CA-12 (as larguras, o empilhamento dos cartões e o
corte da descrição em 3 linhas; o botão "Ver descrição completa" tem teste).

## Requisitos de segurança

"Todos" na coluna de endpoint significa os endpoints da
[lista](05-arquitetura.md#endpoints): 36 nas fatias e 40 com os quatro do RF-31. O nome de cada teste é o
da seção "Verificação" do requisito em [`03-seguranca.md`](03-seguranca.md). RS-36 a RS-43
entraram no planejamento das lacunas; as linhas de RS-01, RS-02, RS-04, RS-06, RS-07, RS-09,
RS-17, RS-26, RS-31, RS-32 e RS-33 ganharam o que a redefinição de senha, o corte de sessões e os
endpoints novos acrescentam. Com os diagramas das lacunas entrou o RS-44 (denúncia, desejável), e
mudaram as linhas de RS-09 (o par das sugestões de cidade já está no requisito), RS-22, RS-32
(anonimização das denúncias) e RS-33. Nas correções do portão de qualidade entrou o RS-45 (denúncia pendente
só sai pela decisão do `ADMIN`) e mudaram as linhas de RS-07 (o rascunho só em memória), RS-10 e
RS-11 (a consulta "já denunciou"), RS-27 (o passo do CI sobre o bundle), RS-29 (a trava da
PL-13), RS-30 (o aviso da denúncia e o ponto único de envio de e-mail), RS-36 (o executor de fila
fixa), RS-43 (o parâmetro do endereço ignorado) e RS-44 (`remover` nunca chamado, nas duas
assinaturas). No PR de senhas entraram o RS-46 (a senha não sai do campo) e o RS-47 (aviso de
senha vazada ou repetida, fatia 6), e mudaram as linhas de RS-01 (custo 12), RS-02 (conjunto de
caracteres e símbolo), RS-03 (caractere fora do conjunto no login), RS-17 (conjunto de caracteres
no login e na senha atual), RS-29 (a regra nova nas senhas do ambiente) e RS-32 (caractere fora do
conjunto na senha atual). Depois do teste do PR de senhas pelo usuário mudaram as linhas de RS-02
(aviso imediato de senha longa), RS-08 (a consulta no teste de CSRF), RS-09 (o 13º par), RS-33 (a
consulta no teste de log), RS-46 (colar bloqueado só na confirmação; a consulta ao sair do campo)
e RS-47 (a consulta pelo backend, no PR de senhas). Com a consulta na pausa (PS-16) mudaram de novo
as linhas de RS-46 (a consulta também depois da pausa, com o teste renomeado) e RS-47 (o hook
`useConsultaDeVazamento`, o balão e os testes (a) a (i)), e entrou a
[tabela dos riscos aceitos](#riscos-aceitos-que-os-diagramas-limitam) RR-20 e RR-21. Com a falha
da consulta (PS-17) mudou a linha de RS-47 (a nova tentativa depois de falha e o teste (e)
renomeado).

| RS | UC | Sequência | Endpoint | Fatia | Testes planejados |
|---|---|---|---|---|---|
| RS-01 Senha só como hash BCrypt de custo 12 | UC-01, UC-02, UC-03 (hash de custo 10 continua entrando), UC-07, UC-33, UC-34, UC-37 | os mesmos (UC-03, a tabela de respostas; o bean `PasswordEncoder` do `SecurityConfig`, com custo 12, está em `classes.md`) | `POST /api/usuarios`, `POST /api/organizacoes`, `POST /api/auth/login`, `PUT /api/usuarios/eu/senha`, `POST /api/auth/senha/redefinicao` | 1; o custo 12, no PR de senhas; a troca de senha e a redefinição, na 6 | `UsuarioServiceTest` ("RS-01: cadastro grava a senha como hash BCrypt"); `AdminInicializadorTest`; **PR de senhas:** `UsuarioControllerTest` ("RS-01: o cadastro grava hash BCrypt de custo 12") e `AuthControllerTest` ("RS-01: senha guardada com custo 10 continua entrando", com o hash no banco sem mudar); na 6, "RS-01: troca de senha grava um novo hash BCrypt" e `RedefinicaoSenhaServiceTest` ("RS-39: a redefinição grava a nova senha como hash BCrypt") |
| RS-02 Política de senha | UC-01, UC-02, UC-03, UC-07, UC-08, UC-33, UC-34, UC-37 | os mesmos (UC-01, diagramas 1 a 3; UC-03 e UC-08, o `alt` do aviso de `avisoDaSenha`) | `POST /api/usuarios`, `POST /api/organizacoes`, `POST /api/auth/login` (só o conjunto de caracteres), `PUT /api/usuarios/eu/senha`, `POST /api/usuarios/eu/exclusao` (só o conjunto, na senha atual), `POST /api/auth/senha/redefinicao`, `POST /api/auth/senha/vazamento` (a regra inteira, antes da consulta) | 1, 2, 6; o conjunto de caracteres, o símbolo, a maiúscula e a minúscula (estas, decididas na aprovação, 2026-12-02), as mensagens novas e a mensagem "A senha pode ter até 72 caracteres." e, depois do teste do usuário, o aviso imediato de senha longa e o 400 da consulta, no PR de senhas | **Teste do usuário:** `CadastroCidadaoPage.test.jsx` ("RS-02: senha acima de 72 caracteres mostra o aviso na hora e bloqueia o envio, digitada ou colada, sem cortar o texto"); `LoginPage.test.jsx` ("RS-02: no login, senha acima de 72 caracteres mostra o aviso e não chama a API"); `regraDaSenha.test.js` (`avisoDaSenha`); `AuthControllerTest` ("RS-02, RS-47: a consulta recusa senha fora da política com 400 e não chama o serviço"). **PR de senhas:** `SenhaValidaValidatorTest` ("RS-02: cada um dos 32 símbolos conta como símbolo", com `Abcdef1` seguido de cada símbolo; "RS-02: espaço, acento e outro caractere recebem a mensagem certa"; e o `conferivel`, pelo teste de RF-04 / CA-9); `UsuarioControllerTest` ("RS-02: cadastro responde 400 quando a senha não cumpre a política", com a composição em `abcdef1!` (sem maiúscula), `ABCDEF1!` (sem minúscula), `Abcdefg!` (sem número), `Abcdefg1` (sem símbolo), `12345678` e `abcdefg1`, todos com "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."; "RS-02: cadastro aceita senha nos limites", com `Abcdef1!`, `Abcdef1_`, `Abcdef1-` e 72 caracteres); `AuthControllerTest` (os dois testes "RS-02, RS-03" do login); `AdminInicializadorTest`; `regraDaSenha.test.js` (`validarSenha` e `itensDaRegra` com maiúscula e minúscula conferidas em separado, só `A` a `Z` e `a` a `z`); `CadastroCidadaoPage.test.jsx` ("RS-02: o formulário mostra a regra da senha", com os seis itens; "RS-02: o formulário bloqueia senha fora da política", com os casos do teste de controller, inclusive `abcdef1!` e `ABCDEF1!`; "RS-02: caractere fora do conjunto mostra o aviso ao digitar e ao colar, sem apagar o caractere"; "RS-02: cada um dos 32 símbolos conta como símbolo"); `LoginPage.test.jsx` ("RS-02: no login, caractere fora do conjunto mostra o aviso e não chama a API"; "RS-02: no login, senha sem símbolo é enviada"). Na 2, `OrganizacaoControllerTest` e `CadastroOrganizacaoPage.test.jsx`; na 6, `UsuarioControllerTest` ("RS-02: troca de senha aplica a mesma política"), `DemoInicializadorTest`, `AuthControllerTest` (o teste do RS-39 da senha fora da política), `MeusDadosPage.test.jsx` (inclusive "RS-02: senha atual com caractere fora do conjunto mostra o aviso", na troca e na exclusão) e `NovaSenhaPage.test.jsx` |
| RS-03 Erro de login genérico | UC-03, UC-32 | UC-03 (com o ramo "senha com caractere fora do conjunto ou com mais de 72 caracteres", por `SenhaValidaValidator.conferivel`), UC-32 | `POST /api/auth/login` | 1; o caractere fora do conjunto, no PR de senhas | `AuthControllerTest`, `AuthServiceTest`. O caso da senha acima de 72 bytes usa uma conta com senha de 72 bytes e tenta essa senha com um caractere a mais (ADR-022). **PR de senhas:** `AuthControllerTest` ("RS-02, RS-03: no login, senha com caractere fora do conjunto responde o 401 genérico, mesmo sendo a senha certa"; "RS-02, RS-03: no login, senha antiga sem símbolo continua entrando"); `AuthServiceTest` ("RS-03, RS-04: senha com caractere fora do conjunto conta como falha e não chega ao AuthenticationManager"). Revisão: o login usa o provedor padrão |
| RS-04 Limite de tentativas de senha | UC-03, UC-07, UC-08 | UC-03, UC-07, UC-08; diagrama 5 de `atividades.md` | `POST /api/auth/login`, `PUT /api/usuarios/eu/senha`, `POST /api/usuarios/eu/exclusao` | 1; senha atual, na 6 | `TentativaLoginServiceTest`, inclusive os quatro planejados na revisão da fatia 1: "RS-04: requisições em paralelo não passam de 5 conferências de senha", "RS-04: exceção inesperada na conferência libera a reserva e não conta falha", "RS-04: conferência certa libera a reserva e não zera a contagem" (ADR-027) e "RS-04: no teto, um bloqueio ativo não é expulso por e-mails novos" (ADR-010); `AuthServiceTest`, `AuthControllerTest`, `UsuarioControllerTest`; `LoginPage.test.jsx`. Na 6, a redefinição concluída zera o contador (UC-37): `AuthControllerTest`, "RS-39: a redefinição libera o login bloqueado por tentativas" |
| RS-05 Token curto, assinado e sem dados pessoais | UC-03, UC-07 | UC-03, UC-07; trecho comum | `POST /api/auth/login`, `PUT /api/usuarios/eu/senha` (segunda emissão, RS-40); validação em todas as rotas protegidas | 1; a emissão na troca de senha, na 6 | `TokenServiceTest`, `SecurityConfigTest` |
| RS-06 Usuário conferido no banco a cada requisição | UC-05 a UC-08, UC-13 a UC-32, UC-39 a UC-41 | trecho comum; fluxo 401 de cada caso | todas as rotas protegidas | 1; o corte de sessões do RS-40 usa a mesma leitura, na 6 | `SecurityConfigTest` |
| RS-07 Token só em cookie `HttpOnly` | UC-03, UC-04, UC-05, UC-07, UC-08, UC-37 | os mesmos; trecho comum | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/usuarios/eu`, `POST /api/usuarios/eu/exclusao`, `PUT /api/usuarios/eu/senha`, `POST /api/auth/senha/redefinicao` | 1; a exclusão, a troca e a redefinição, na 6; o rascunho da sessão vencida, no PR 4 | `AuthControllerTest`, `SecurityConfigTest`, `UsuarioControllerTest`; `apiClient.test.js`; lint (`localStorage` e `sessionStorage` proibidos). Na 6, os testes do RS-40 conferem os atributos do cookie novo da troca e o cookie apagado da redefinição. No PR 4, `SessaoProvider.test.jsx`: "RS-07: o rascunho fica só em memória e não guarda senha" (RF-06 / CA-8; `guardarRascunho` e `retomarRascunho`, trecho comum, seção 3) e "RS-07: entrar com outra conta descarta o rascunho no próprio entrar" (o `entrar` com outra conta zera `temRascunho` antes de a página montar, inclusive quando a outra conta não tem perfil para a tela de destino; com a mesma conta, o rascunho fica) |
| RS-08 Proteção CSRF ligada | todos os casos de escrita | trecho comum; UC-03, UC-04; UC-01, diagrama 3 (403 da consulta) | todo `POST`, `PUT` e `DELETE` | 1; a consulta de senha vazada, no PR de senhas | `SecurityConfigTest`, inclusive "RS-08: a primeira resposta, 200 ou 401, traz o cookie XSRF-TOKEN" (ADR-021) e "RS-08: PUT sem token CSRF responde 403 e nada muda", enviado com o cookie de sessão (ADR-026); no `AuthControllerTest`, "RS-08: POST sem token CSRF responde 403 e nada muda (consulta de senha vazada: o serviço externo não recebe pedido)"; `apiClient.test.js`. **Teste do usuário:** "RS-08: POST, PUT e DELETE sem token CSRF respondem 403 e nada muda" ganha o caso da consulta de senha vazada (403, e o serviço externo simulado não recebe pedido). Revisão: nenhum `csrf` desabilitado |
| RS-09 Tudo exige login, salvo a lista pública | todos | trecho comum; fluxo 401 de cada caso protegido | todos; públicos, os 13 pares (verbo, padrão) do requisito: UC-01 a UC-04 (com `POST /api/auth/senha/vazamento`, diagrama 3 do UC-01, no PR de senhas), UC-09 a UC-12 (com `GET /api/oportunidades/cidades`, diagrama 2 do UC-10, na 4), `GET /v3/api-docs` e, na 6, UC-36 e UC-37 | 1 a 6; o 13º par, no PR de senhas | o caso "RS-09: responde 401 sem sessão" de cada `<Classe>ControllerTest`; `SecurityConfigTest` (rota desconhecida; `GET /v3/api-docs` público; `/v3/api-docs.yaml`, `/v3/api-docs/swagger-config` e `/swagger-ui/index.html` com 401 no perfil padrão; no perfil `dev`, a interface pública e com CSRF); na 4, `OportunidadeControllerTest`: "RS-09: as sugestões de cidade não exigem sessão", "RS-09: as sugestões de cidade são uma lista de até 10 nomes", "RS-09: termo das sugestões fora de 2 a 80 caracteres responde 400", e `OportunidadeRepositoryTest`: "RS-09: as sugestões só trazem cidade de oportunidade disponível e aberta", "RS-09: o termo das sugestões é tratado como texto"; na 6, `AuthControllerTest`: "RS-09: pedir e concluir a redefinição de senha não exigem sessão"; no PR de senhas (teste do usuário), `AuthControllerTest`: "RS-09: a consulta de senha vazada não exige sessão" (sem cookie, com o token CSRF e o serviço simulado, 200; `GET` no mesmo caminho, 401). Revisão: cada liberação corresponde a um item da lista |
| RS-10 Perfil conferido em cada operação | UC-08, UC-13 a UC-32; UC-39 a UC-41 (desejáveis) | trecho comum; fluxo 403 de cada caso | todas as rotas com perfil, inclusive `POST /api/usuarios/eu/exclusao` (só `CIDADAO` e `ORGANIZACAO`) e, com o RF-31, as quatro de `/api/denuncias` (`GET /api/denuncias/minha` só `CIDADAO`; o par está na tabela do RS-10) | 2 a 6; depois da 6, o RF-31 | o caso parametrizado "RS-10: responde 403 para perfil sem permissão" de cada `<Classe>ControllerTest`; o do `ADMIN` na exclusão fica em `UsuarioControllerTest`; com o RF-31, `DenunciaControllerTest`, inclusive `ORGANIZACAO` e `ADMIN` em `GET /api/denuncias/minha` |
| RS-11 Dono do registro conferido no service | UC-05 a UC-08, UC-13, UC-14, UC-16 a UC-20, UC-22 a UC-24; UC-39 (desejável: a consulta "já denunciou" usa o usuário da sessão) | os mesmos (UC-39, diagrama 2) | rotas de `/api/usuarios/eu`, `/api/organizacoes/minha`, `/api/oportunidades/{id}` (escrita) e `/api/inscricoes`; com o RF-31, `GET /api/denuncias/minha` | 1 (caso e, em `GET /api/usuarios/eu`), 4, 5; depois da 6, o RF-31 | `OportunidadeServiceTest`, `InscricaoServiceTest`, `OportunidadeControllerTest`, `OrganizacaoControllerTest`, `InscricaoControllerTest`, `OportunidadeRepositoryTest`, `InscricaoRepositoryTest`; `UsuarioControllerTest`: "RS-11: a rota não recebe id; usuarioId na consulta é ignorado e volta o usuário da sessão" (fatia 1, além do planejado); com o RF-31, `DenunciaServiceTest` ("RF-31 / CA-2: buscarMinha usa o usuário da sessão e não conta denúncia anonimizada"). Revisão: nos casos d e e, a rota não tem id |
| RS-12 Campos de controle nunca vêm do cliente | UC-01, UC-02, UC-06, UC-14, UC-15, UC-17, UC-21, UC-23, UC-26, UC-27; UC-39 e UC-41 (desejáveis: quem denunciou e quem decidiu são os da sessão) | os mesmos | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu`, `PUT /api/organizacoes/minha`, `POST /api/oportunidades`, `PUT /api/oportunidades/{id}`, `POST /api/inscricoes`, `PUT /api/inscricoes/{id}`; com o RF-31, `POST /api/denuncias` e `PUT /api/denuncias/{id}/situacao` | 1, 2, 4, 5, 6; depois da 6, o RF-31 | `UsuarioControllerTest`, inclusive "RS-12: campo de controle não declarado no DTO (ativo, id) é ignorado e o servidor define os valores" (fatia 1, além do planejado); `OrganizacaoControllerTest`, `OportunidadeControllerTest`, `InscricaoControllerTest`; com o RF-31, `DenunciaControllerTest` |
| RS-13 Só organização aprovada publica e acessa inscrições | UC-15, UC-17, UC-19, UC-20 | os mesmos | `POST /api/oportunidades`, `PUT /api/oportunidades/{id}`, `GET /api/inscricoes?oportunidadeId=`, `PUT /api/inscricoes/{id}/status` | 4, 5 | `OportunidadeServiceTest`, `InscricaoServiceTest`, `OportunidadeControllerTest`, `InscricaoControllerTest` |
| RS-14 Organização não aprovada fora das respostas públicas | UC-10, UC-11, UC-12, UC-21, UC-27 | os mesmos | `GET /api/oportunidades`, `GET /api/oportunidades/{id}`, `GET /api/indicadores`, `POST /api/inscricoes` | 4, 5; os indicadores, na 6 | `OportunidadeRepositoryTest`, `OportunidadeControllerTest`, `InscricaoControllerTest` |
| RS-15 Só o `ADMIN` decide o status; decisões registradas | UC-14, UC-26, UC-27 | os mesmos | `POST /api/organizacoes/{id}/aprovacao`, `POST /api/organizacoes/{id}/rejeicao`, `PUT /api/organizacoes/minha` | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest` |
| RS-16 Toda entrada validada no backend | todos os casos com entrada | fluxo 400 de cada caso | todos os que recebem corpo ou parâmetro | 1 a 6 | o caso "RS-16: responde 400 e nada é gravado" de cada `<Classe>ControllerTest`; `AuthControllerTest` e `UsuarioControllerTest` (maiúsculas, acento e formato do e-mail); `OportunidadeControllerTest` (filtro inválido); `UsuarioRepositoryTest`: "RS-16: o e-mail só encontra a conta na forma gravada (acento e largura cheia não encontram)" e "RS-16: o banco recusa e-mail com maiúscula" (agrupamento e restrição de `er.md`); `AuthControllerTest`: "RS-04: variante Unicode do e-mail não encontra a conta nem abre contador contra ela" |
| RS-17 Validação espelhada nos formulários | UC-01, UC-02, UC-03, UC-06, UC-07, UC-08, UC-14, UC-15, UC-17, UC-21, UC-23, UC-27, UC-28, UC-29, UC-36, UC-37 | UC-01 (desenhado, com `validarCadastro`, `validarSenha` e `conferirConfirmacao`); UC-03, UC-07 e UC-08 (o aviso de caractere, `avisoDeCaractere`, desde o PR de senhas); UC-02, UC-14, UC-15 e UC-17 (o link, com `completarLink` e `validarLink`, desde a fatia 2); `README.md` de `sequencia/` para os demais | nenhum: a tela não chama a API | 1 a 6; a regra da senha espelhada (`src/regraDaSenha.js`), no PR de senhas; a do link (`src/link.js`), na fatia 2 | um teste por formulário: `CadastroCidadaoPage.test.jsx`, `LoginPage.test.jsx` (1); `CadastroOrganizacaoPage.test.jsx`, `MinhaOrganizacaoPage.test.jsx`, `AdminOrganizacoesPage.test.jsx` (2); `AdminCategoriasPage.test.jsx` (3); `OportunidadeFormPage.test.jsx` (4); `OportunidadeDetalhePage.test.jsx`, `MinhasInscricoesPage.test.jsx` (5); `MeusDadosPage.test.jsx`, `EsqueciSenhaPage.test.jsx`, `NovaSenhaPage.test.jsx` (6). As conferências de "Confirmar senha" e de "Confirmar nova senha" (P-17) só existem na tela e entram nesses mesmos testes. Desde o PR de senhas, `regraDaSenha.test.js` confere em `validarSenha` e `avisoDeCaractere` os textos e a ordem do RS-02, com os mesmos casos do `SenhaValidaValidatorTest` |
| RS-18 Só consultas parametrizadas | todos os casos com banco | UC-10 e a seção Repositories de `classes.md` | todos | 4 | `OportunidadeRepositoryTest`. Revisão: busca por texto concatenado em consultas |
| RS-19 Banco com usuário de privilégio mínimo | — | — | nenhum (conexão do backend; `db/criar-banco.sql`) | 1 | `UsuarioRepositoryTest` ("RS-19: os testes conectam como tsugira_app"; "RS-19: os testes conectam ao schema tsugira_test"). Revisão: `db/criar-banco.sql`, `.env.example` e busca por `root` |
| RS-20 Nenhum HTML vindo de dados | UC-09, UC-10, UC-11, UC-19, UC-22, UC-25, UC-27, UC-28; UC-40 (desejável) | os mesmos | nenhum próprio: é regra de exibição no frontend | 1 (lint), 2, 4, 5 | lint; `AdminOrganizacoesPage.test.jsx` (2), `BuscaPage.test.jsx` e `OportunidadeDetalhePage.test.jsx` (4), `InscricoesOportunidadePage.test.jsx` (5). Revisão: `index.html` sem script de outro site |
| RS-21 Links externos só `https` (revisto na fatia 2, 2026-12-03: a tela completa o `https://`, o servidor não completa nada, a recusa tem duas mensagens e o endereço com `@` antes da primeira `/` depois de `https://` é recusado na tela e no servidor, LK-4; [ADR-034](decisoes/ADR-034-link-completado-na-tela.md)) | UC-02, UC-11, UC-14, UC-15, UC-17, UC-25 | os mesmos; a tela do link está desenhada em UC-02 e repetida em UC-14, UC-15 e UC-17 (`completarLink`, `validarLink`; no servidor, `LinkValidoValidator`) | `POST /api/organizacoes`, `PUT /api/organizacoes/minha`, `POST /api/oportunidades`, `PUT /api/oportunidades/{id}` | 2, 4 | `OrganizacaoControllerTest` (2) e `OportunidadeControllerTest` (4): "RS-21: responde 400 com a mensagem de endereço inválido" (um caso para cada valor: `exemplo.org`, `www.exemplo.org`, `//exemplo.org`, `javascript:alert(1)`, `data:text/html,x`, `https://`, `https://javascript:alert(1)`, `https://www.gov.br@site-falso.example` (LK-4, decisão do usuário em 2026-12-03), `https://meu site.org`, `HTTPS://exemplo.org` e um endereço `https://` de 256 caracteres; nada é gravado) e "RS-21: responde 400 com a mensagem de http" (`http://exemplo.org`; nada é gravado); o teste antigo, da mensagem única, deixa de existir. `CadastroOrganizacaoPage.test.jsx` (2): "RS-21: o campo de link completa com https:// o endereço sem protocolo" (`exemplo.org` e `www.exemplo.org`, ao sair do campo; enviando sem sair dele, a API recebe o valor completado) e "RS-21: o campo de link não completa nem envia endereço recusado" (um caso para cada valor: `http://exemplo.org`, `javascript:alert(1)`, `data:text/html,x`, `meu site.org`, `exemplo.org:8443` e, pela LK-4, `maria@exemplo.org`, que fica como digitado, e `https://www.gov.br@site-falso.example`, os dois com a mensagem de endereço inválido); `MinhaOrganizacaoPage.test.jsx` (2) e `OportunidadeFormPage.test.jsx` (4) repetem o caso de `exemplo.org`. `AdminOrganizacoesPage.test.jsx` (2) e `OportunidadeDetalhePage.test.jsx` (4): "RS-21: o link externo abre em nova aba com rel noopener noreferrer" e "RS-21: valor que não começa com https não vira link" |
| RS-22 Respostas só com o necessário | UC-01, UC-02, UC-03, UC-05, UC-06, UC-10, UC-11, UC-12, UC-13, UC-19, UC-25, UC-31; UC-39 e UC-40 (desejáveis: denunciar responde 201 sem corpo, a consulta "já denunciou" só traz `denunciou`, e a lista não traz quem denunciou) | os mesmos; seção DTOs de saída de `classes.md` (`MinhaDenunciaResponse`) | todos; a data de nascimento só volta em `GET` e `PUT /api/usuarios/eu` | 1 a 6; depois da 6, o RF-31 | `UsuarioControllerTest`, `AuthControllerTest`, `OrganizacaoControllerTest`, `OportunidadeControllerTest`, `InscricaoControllerTest`, `IndicadorControllerTest`; com o RF-31, `DenunciaControllerTest`: "RS-22: a lista de denúncias não traz quem denunciou" (inclusive o 201 com corpo vazio). Revisão: nenhum controller devolve entidade; com o RF-31, "RS-22: a consulta já denunciou responde só sobre a própria conta" (`DenunciaServiceTest`) |
| RS-23 Erros sem detalhe interno | todos | trecho comum; UC-01, UC-02 e UC-21 (unicidade vira 409) | todos | 1; a inscrição repetida, na 5 | `ApiExceptionHandlerTest`, `SecurityConfigTest`, `UsuarioServiceTest`, `InscricaoServiceTest` |
| RS-24 Mesmo host; CORS com uma origem | todos | trecho comum | todos | 1 | `SecurityConfigTest`; `apiClient.test.js`. Revisão: proxy do Vite e nenhum endereço absoluto da API |
| RS-25 Cabeçalhos de segurança padrão | todos | trecho comum | todos | 1 | `SecurityConfigTest`. Revisão: nenhum cabeçalho desabilitado |
| RS-26 Paginação com tamanho máximo e `sort` do cliente ignorado | UC-10, UC-16, UC-19, UC-22, UC-25, UC-31 | os mesmos; regra de paginação de `classes.md` | `GET /api/oportunidades`, `GET /api/organizacoes/minha/oportunidades`, `GET /api/inscricoes?oportunidadeId=`, `GET /api/inscricoes/minhas`, `GET /api/organizacoes`, `GET /api/usuarios` | 2, 4, 5, 6 | um conjunto por listagem: `OrganizacaoControllerTest` (organizações, na 2; minhas oportunidades, na 4), `OportunidadeControllerTest` (4), `InscricaoControllerTest` (5), `UsuarioControllerTest` (6). As sugestões de cidade (UC-10) têm limite fixo de 10, sem `page`, `size` nem `sort`: `OportunidadeControllerTest`. Se o RF-31 for construído, `GET /api/denuncias` (UC-40) entra com o mesmo conjunto, em `DenunciaControllerTest` |
| RS-27 Segredos só por variável de ambiente | UC-33, UC-34; UC-42 (só `CONTATO_EMAIL` chega ao frontend) | UC-33, UC-34, UC-42 | nenhum (inicialização, build do frontend e CI) | 1; a demonstração, na 6; o prefixo do Vite e o passo do CI, no PR 4 | `SecurityConfigInicializacaoTest`, inclusive a borda "RS-27: o backend inicia com chave de exatamente 32 bytes" (fatia 1, além do planejado); `DemoInicializadorTest`; CI (gitleaks); CI, no PR 4: "RS-27: o bundle de produção não contém segredo do `.env`" (`.env` descartável com valores-sentinela, `npm run build` e busca em `frontend/dist`: nenhum segredo, e o valor de `CONTATO_EMAIL` presente). Revisão: nenhuma propriedade de segredo com valor padrão; `.env.example` com `CONTATO_EMAIL` marcada como pública; `vite.config.js` com `envPrefix` só `CONTATO_` e sem `define` com valor do ambiente (conferir na documentação oficial da biblioteca) |
| RS-28 Dependências vigiadas no CI | — | — | nenhum (CI) | 1 em diante | **sem teste de código**: o requisito é sobre o processo de build, e quem o comprova é o próprio CI (`npm audit`, OSV-Scanner, Dependabot) e a revisão |
| RS-29 `ADMIN` e demonstração sem senha no repositório | UC-33, UC-34 | UC-33, UC-34 (com o ramo da trava da PL-13) | nenhum (inicialização) | 1; a regra nova da senha (maiúscula, minúscula, número, símbolo e conjunto de caracteres), no PR de senhas; a demonstração e a trava, na 6 | `AdminInicializadorTest` ("RS-29: recusa senha de ADMIN fora da política", desde o PR de senhas com uma senha sem maiúscula, uma sem minúscula, uma sem símbolo e uma com acento, pelo mesmo `@SenhaValida`), `DemoInicializadorTest`, inclusive, na 6, "RS-29: com DEMO_ATIVA=true e SMTP configurado, fora do perfil dev, o backend não inicia" e "RS-29: com DEMO_ATIVA=true e sem SMTP, o backend inicia"; CI (gitleaks). Revisão: busca por hash BCrypt fora dos testes; `.env.example` e instruções dizem que, com SMTP, `ADMIN_EMAIL` é caixa real e a demonstração fica desligada |
| RS-30 Coleta mínima de dados pessoais | UC-01, UC-02, UC-21; UC-36 (o único envio de e-mail); UC-39 (desejável: o comentário da denúncia) | os mesmos; `er.md` | `POST /api/usuarios`, `POST /api/organizacoes`, `POST /api/inscricoes`, `POST /api/auth/senha/pedido`; com o RF-31, `POST /api/denuncias` | 1, 2; o envio de e-mail, na 6; a denúncia, depois da 6 | `CadastroCidadaoPage.test.jsx`, `CadastroOrganizacaoPage.test.jsx` ("RS-30: o cadastro só pede nome, e-mail, senha, data de nascimento e o aceite"); com o RF-31, `OportunidadeDetalhePage.test.jsx`: "RS-30: o formulário de denúncia mostra o aviso sobre dados sensíveis junto do comentário" (RF-31 / CA-1). Revisão: ER, migrações e DTOs sem os campos proibidos; na 6, a interface de envio de e-mail (`EmailSender`) é chamada em um único ponto, o da redefinição de senha |
| RS-31 Consentimento no cadastro | UC-01, UC-02, UC-21 | UC-01, UC-02; UC-21 (aviso do formulário, RF-19 / CA-9) | `POST /api/usuarios`, `POST /api/organizacoes`; o aviso do UC-21 é só de tela | 1, 2; o aviso, na 5 | `UsuarioControllerTest`, `OrganizacaoControllerTest`, `UsuarioServiceTest`; `CadastroCidadaoPage.test.jsx`, `CadastroOrganizacaoPage.test.jsx`, `OportunidadeDetalhePage.test.jsx`. Na 6, "RS-31: o aviso de privacidade diz para que o e-mail é usado", nos testes das duas páginas de cadastro (RF-01 / CA-6, PL-7) |
| RS-32 A pessoa corrige e exclui os próprios dados | UC-06, UC-07, UC-08 | UC-06, UC-07, UC-08 (com o RF-31, o bloco `opt` da anonimização) | `PUT /api/usuarios/eu`, `PUT /api/usuarios/eu/senha`, `POST /api/usuarios/eu/exclusao` | 6; a anonimização das denúncias, depois da 6, com o RF-31 | `UsuarioServiceTest`, `UsuarioRepositoryTest`, `InscricaoRepositoryTest`, `UsuarioControllerTest`. O caso da senha atual acima de 72 bytes usa a senha de 72 bytes com um caractere a mais (ADR-022), com o mesmo corpo do ramo da senha errada ("Senha atual incorreta."). **PR de senhas** (construídos na 6): `UsuarioServiceTest`, "RS-32: senha atual com caractere fora do conjunto é tratada como incorreta", na troca e na exclusão, contando falha e sem chamar o codificador (UC-07 e UC-08, o ramo `SenhaValidaValidator.conferivel(senhaAtual)`); `UsuarioControllerTest`, "RS-04, RS-32: cinco senhas atuais com caractere fora do conjunto bloqueiam a troca e a exclusão". A exclusão apaga também o pedido de redefinição pendente (UC-08): `RedefinicaoSenhaRepositoryTest`, "RS-37: a exclusão da conta apaga o pedido de redefinição pendente". Com o RF-31, as denúncias da pessoa ficam sem o id dela e sem comentário, e não são apagadas (`anonimizarDoUsuario`, P-16, RF-31 / CA-13): `DenunciaRepositoryTest`, "RS-32: depois da exclusão nenhuma denúncia guarda o id nem o comentário da pessoa" (inclusive duas pessoas que denunciaram a mesma oportunidade excluindo a conta) |
| RS-33 Nenhum dado pessoal em log nem em URL | UC-01, UC-02, UC-03, UC-07, UC-08, UC-21, UC-33; UC-39 (desejável: o comentário da denúncia) | os mesmos | todos: nenhuma rota leva dado pessoal no caminho nem na consulta | 1; a consulta de senha vazada, no PR de senhas; a inscrição, na 5; a denúncia, depois da 6 | com o log capturado: `UsuarioControllerTest` (cadastro aceito e recusado), `AuthControllerTest` (login certo e errado e, desde o teste do PR de senhas, uma consulta de senha vazada com o serviço simulado fora do ar, sem a senha, o hash nem o prefixo no log; UC-01, diagrama 3), `VazamentoSenhaServiceTest` ("RS-33, RS-47: a falha da consulta não escreve no log a senha, o hash nem o prefixo"), `InscricaoControllerTest` (inscrição com mensagem), e, com o RF-31, `DenunciaControllerTest` (denúncia com comentário); `AdminInicializadorTest`: "RS-33: a criação do ADMIN não escreve o e-mail nem a senha no log" (fatia 1, além do planejado); lint (`no-console`). Revisão: lista de endpoints sem dado pessoal em URL. Na 6, o token e o e-mail da redefinição só viajam no corpo e nunca vão para o log: testes do RS-41 e do RS-42. O destino de volta do login e o e-mail a preencher viajam no estado da navegação, nunca no endereço (UC-01, UC-03) |
| RS-34 Idade mínima validada no backend | UC-01, UC-02, UC-06 | UC-01, UC-02, UC-06; diagrama 1 de `atividades.md` | `POST /api/usuarios`, `POST /api/organizacoes`, `PUT /api/usuarios/eu` | 1, 2; a data que não muda, na 6 | `UsuarioServiceTest`, `UsuarioControllerTest`, `OrganizacaoControllerTest`; `CadastroCidadaoPage.test.jsx` (29 de fevereiro igual ao backend) |
| RS-35 Nome da organização não muda depois da aprovação | UC-13, UC-14 | UC-13, UC-14; diagrama 2 de `atividades.md` | `PUT /api/organizacoes/minha` | 2 | `OrganizacaoServiceTest`, `OrganizacaoControllerTest`; `MinhaOrganizacaoPage.test.jsx` |
| RS-36 Pedido de redefinição de senha com resposta única | UC-36 | UC-36; diagrama 6 de `atividades.md` | `POST /api/auth/senha/pedido` | 6 | Controller, `AuthControllerTest`: "RS-36: o pedido responde igual para e-mail com conta, sem conta e de conta desativada", "RS-36: só conta ativa recebe o link", "RS-36: o pedido responde antes de o envio terminar e igual quando o envio falha", "RS-36: com a fila cheia, o pedido responde 202 com o mesmo corpo" (executor de teste de 1 thread e fila de 1), "RS-36: o pedido não muda a senha", "RS-36: a resposta do pedido não traz o link nem o token". Inicialização, `EmailSenderInicializacaoTest`: "RS-36: o executor do trabalho assíncrono tem fila de capacidade fixa e descarta o excedente" (2 threads, fila de 100, `spring.task.execution.pool.*`, conferir na documentação oficial da biblioteca). Service, `RedefinicaoSenhaServiceTest`: "RS-36: o pedido só confere os limites e agenda", "RS-36: e-mail acima de 254 caracteres não agenda envio"; `LinkRedefinicaoServiceTest`: "RS-36: maiúsculas e espaços no e-mail encontram a mesma conta" |
| RS-37 Token de redefinição aleatório, guardado só como hash, de uso único e válido por 30 minutos | UC-36, UC-37, UC-08 | UC-36, UC-37, UC-08; `er.md` (`redefinicao_senha`) | `POST /api/auth/senha/pedido`, `POST /api/auth/senha/redefinicao`, `POST /api/usuarios/eu/exclusao` | 6 | Service, `LinkRedefinicaoServiceTest`: "RS-37: o token tem 32 bytes aleatórios e só o hash SHA-256 é gravado", "RS-37: o registro vence 30 minutos depois do pedido", "RS-37: um novo pedido substitui o registro anterior da conta". Repository, `RedefinicaoSenhaRepositoryTest`: "RS-37: o consumo do token é atômico e respeita o vencimento", "RS-37: a exclusão da conta apaga o pedido de redefinição pendente". Controller, `AuthControllerTest`: "RS-37: o link só serve uma vez", "RS-37: link alterado, vencido, usado e substituído recebem a mesma resposta", "RS-37: token de outro tamanho recebe a resposta do link que não vale e não conta no limite" (ausente, 42 e 44 caracteres: 400 com o mesmo corpo, e o contador do RS-38 não sobe). Revisão: nenhuma rota `GET` recebe o token |
| RS-38 Limite de pedidos e de tentativas de redefinição | UC-36, UC-37 | UC-36, UC-37; diagrama 6 de `atividades.md` | `POST /api/auth/senha/pedido`, `POST /api/auth/senha/redefinicao` | 6 | Service, `LimiteRedefinicaoServiceTest`: "RS-38: o quarto pedido para o mesmo e-mail em 60 minutos é recusado e o limite acaba com a janela", "RS-38: o limite por e-mail vale igual para e-mail sem conta", "RS-38: variação de maiúsculas conta no mesmo e-mail", "RS-38: o décimo primeiro pedido do mesmo IP é recusado, mesmo com e-mails diferentes", "RS-38: dez tentativas com link que não vale bloqueiam o IP até a janela vencer", "RS-38: descarta entradas vencidas e respeita o teto". Controller, `AuthControllerTest`: "RS-38: pedido acima do limite responde 429 e nenhum link é enviado", "RS-38: o cabeçalho X-Forwarded-For não muda o IP contado", "RS-38: IP no limite de tentativas recebe 429 mesmo com link válido". Página, `EsqueciSenhaPage.test.jsx` e `NovaSenhaPage.test.jsx`: "RS-38: as telas de esqueci minha senha e de nova senha mostram a mensagem do 429" |
| RS-39 A nova senha da redefinição segue a política e só vale para conta ativa | UC-37 | UC-37 | `POST /api/auth/senha/redefinicao` | 6 | Controller, `AuthControllerTest`: "RS-39: a redefinição recusa senha fora da política e o link continua valendo", "RS-39: depois da redefinição, a senha nova entra e a antiga responde 401", "RS-39: a redefinição libera o login bloqueado por tentativas", "RS-39: a redefinição não abre sessão". Service, `RedefinicaoSenhaServiceTest`: "RS-39: a redefinição grava a nova senha como hash BCrypt", "RS-39: conta desativada depois do pedido não redefine a senha", "RS-39: a redefinição não muda perfil, situação, e-mail nem nome" |
| RS-40 Trocar ou redefinir a senha encerra as outras sessões da conta | UC-07, UC-37; todos os casos protegidos, pelo trecho comum | UC-07, UC-37; trecho comum (diagrama 1, ramo do corte; seção 3) | `PUT /api/usuarios/eu/senha`, `POST /api/auth/senha/redefinicao`; a conferência, em todas as rotas protegidas | 6 | Controller, `AuthControllerTest`: "RS-40: token emitido antes da redefinição responde 401 e apaga o cookie", "RS-40: login feito depois da redefinição continua valendo", "RS-40: a resposta da redefinição apaga o cookie de sessão"; `UsuarioControllerTest`: "RS-40: a troca de senha encerra as outras sessões e mantém a que fez a troca", "RS-40: troca de senha com a senha atual errada não emite cookie nem encerra sessões". Service, `UsuarioServiceTest` e `RedefinicaoSenhaServiceTest`: "RS-40: a troca e a redefinição gravam o instante truncado para o segundo". Página, `NovaSenhaPage.test.jsx`: "RS-40: concluída a redefinição, a tela esquece a sessão e vai para o login"; `MeusDadosPage.test.jsx`: "RS-40: depois de trocar a senha, a pessoa continua na sessão" |
| RS-41 Link com base fixa e token só no fragmento; e-mail sem dados pessoais | UC-36, UC-37 | UC-36, UC-37 | `POST /api/auth/senha/pedido`; no frontend, a rota `/nova-senha` | 6 | Service, `LinkRedefinicaoServiceTest`: "RS-41: o link começa com a origem configurada e leva o token no fragmento"; `SmtpEmailSenderTest`: "RS-41: o e-mail leva só o texto fixo e o link". Controller, `AuthControllerTest`: "RS-41: os cabeçalhos Host e X-Forwarded-Host não mudam o link". Página, `NovaSenhaPage.test.jsx`: "RS-41: a página de nova senha tira o token da barra de endereço e o envia só no corpo". Revisão: nenhuma rota recebe o token em URL; nenhuma leitura de `Host` nem de cabeçalho encaminhado para montar endereço |
| RS-42 Envio de e-mail: console só no perfil `dev`, SMTP com TLS, nada sensível em log | UC-36 | UC-36; diagrama dos services da redefinição em `classes.md`; ADR-029 | nenhum próprio: é o envio disparado por `POST /api/auth/senha/pedido` | 6 | Inicialização, `EmailSenderInicializacaoTest`: "RS-42: no perfil padrão, o envio é por SMTP e o remetente do console não existe", "RS-42: no perfil dev, o envio é pelo console", "RS-42: a configuração de SMTP exige TLS e autenticação", "RS-42: sem configuração de SMTP, o backend inicia e não envia". Service, `ConsoleEmailSenderTest`: "RS-42: o remetente do console escreve o link e não escreve o e-mail"; `LinkRedefinicaoServiceTest`: "RS-42: falha no envio registra só o id da conta". Controller, `AuthControllerTest`, com o log capturado: "RS-42: pedir e concluir a redefinição não escrevem token, link nem e-mail no log". CI (gitleaks). Revisão: nenhuma propriedade de depuração de e-mail; `.env.example` só com os nomes; nenhuma resposta com o link |
| RS-43 A volta à tela de origem depois do login só aceita caminho interno | UC-03; trecho comum | UC-03; trecho comum, seção 3 | nenhum: o destino fica no frontend e não é enviado à API | PR 4 | Página, `LoginPage.test.jsx`: "RS-43: depois do login, destino que não é caminho interno leva à página inicial" (parametrizado), "RS-43: depois do login, caminho interno é respeitado, com consulta e fragmento", "RS-43: destino no endereço do login é ignorado" (`/entrar?destino=/minhas-inscricoes`, sem estado da navegação, leva à página inicial), "RS-43: sessão expirada volta à tela de origem depois do login". Revisão: nenhum `window.location` nem `href` recebendo valor vindo de URL; a `LoginPage` não usa a consulta do endereço para o destino; nenhum redirecionamento no backend com destino vindo do pedido |
| RS-44 Denúncia sem efeito até a decisão do `ADMIN`, uma por pessoa e decidida uma única vez (desejável) | UC-39, UC-41; UC-08 (a anonimização não apaga a denúncia) | UC-39, UC-41; `er.md` (`uk_denuncia_usuario_oportunidade`); `DenunciaRepository.decidirSePendente` em `classes.md` | `POST /api/denuncias`, `PUT /api/denuncias/{id}/situacao` | depois da 6, se o RF-31 for construído | Service, `DenunciaServiceTest`: "RS-44: denunciar não altera a oportunidade", "RS-44: denúncia decidida não é decidida de novo" (`decidirSePendente` devolvendo 0, nas decisões `ARQUIVADA` e `RETIRADA`, e `OportunidadeService.remover` nunca chamado, conferido com `never()` nas **duas** assinaturas, `remover(Long id, Long usuarioId)` e `remover(Long id, Long usuarioId, LocalDateTime instante)`), "RS-44: a decisão grava o ADMIN da sessão e a data do relógio". Controller, `DenunciaControllerTest`: "RS-44: com denúncias pendentes, a oportunidade continua na busca e no detalhe", "RS-44: a segunda denúncia responde 409 e nada é criado", "RS-44: denúncia já analisada responde 409 com a mensagem", "RS-44: decidir com situação PENDENTE responde 400 e nada muda". Repository, `DenunciaRepositoryTest`: "RS-44: o banco recusa a segunda denúncia da mesma pessoa na mesma oportunidade", "RS-44: a atualização condicional só grava denúncia pendente" e, contra `tsugira_test`, com o `DenunciaService` real, duas threads e um `CountDownLatch`, sem a transação do teste em volta, "RS-44: duas decisões simultâneas na mesma denúncia: uma é gravada e a outra recebe 409" |
| RS-45 Denúncia pendente só sai da fila pela decisão do `ADMIN` (desejável) | UC-18, UC-08, UC-40, UC-41 | UC-18 e UC-08 (a nota "nenhuma escrita em denúncia"), UC-40 (a observação), UC-41 (CA-14); `er.md` (efeitos da remoção e da exclusão) | `DELETE /api/oportunidades/{id}`, `POST /api/usuarios/eu/exclusao`, `GET /api/denuncias`, `PUT /api/denuncias/{id}/situacao` | depois da 6, se o RF-31 for construído | Service, `OportunidadeServiceTest`: "RS-45: a organização remover a oportunidade não muda as denúncias" (com a organização dona, nenhum método de escrita do `DenunciaRepository` é chamado); `UsuarioServiceTest`: "RS-45: excluir a conta da organização não muda as denúncias". Repository, `DenunciaRepositoryTest`: "RS-45: a lista do ADMIN traz a denúncia pendente de oportunidade removida" (e a de organização sem usuário). Controller, `DenunciaControllerTest`: "RS-45: depois de a organização remover a oportunidade ou excluir a conta, a denúncia continua pendente e o ADMIN só a arquiva" (também RF-31 / CA-14), parametrizado pelos dois casos; nenhuma resposta é 404 |
| RS-46 A senha digitada não sai do campo, salvo para a API | UC-01, UC-02, UC-03, UC-07, UC-08, UC-37 | UC-01 (diagrama 2: `onCopy` e `onCut` do `Input`, `onPaste` só com `confirmacao`, `import()` dos quatro pacotes do medidor no `RegrasDaSenha`, digitação sem pausa sem requisição; diagrama 3: a única saída antes do envio, a consulta do `useConsultaDeVazamento` depois da pausa de 500 ms ou ao sair do campo, uma resposta por senha e uma única nova tentativa depois de falha (PS-17), com os mapas só na memória da tela); tabelas "Na tela" de UC-02, UC-03, UC-07, UC-08 e UC-37 | nenhum: a regra é da tela; a senha sai no envio, para `POST /api/usuarios`, `POST /api/organizacoes`, `POST /api/auth/login`, `PUT /api/usuarios/eu/senha`, `POST /api/usuarios/eu/exclusao` e `POST /api/auth/senha/redefinicao`, e, com a senha nova dentro da regra, depois da pausa de 500 ms ou ao sair do campo, para `POST /api/auth/senha/vazamento` | PR de senhas (o `Input`, o `RegrasDaSenha`, o login e o cadastro de cidadão; a pausa, na PS-16); 2 e 6 repetem nas telas que criam | `Input.test.jsx` ("RS-46: impede copiar e recortar a senha, oculta ou à mostra"; "RS-46: permite colar no campo de senha"; "RS-46: o campo de confirmação impede colar e mostra o aviso"; "RS-46: campo que não é de senha continua deixando copiar"); `CadastroCidadaoPage.test.jsx` ("RS-46: no cadastro, colar funciona em Senha e não em Confirmar senha"; "RS-46: digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa", com o `apiClient`, o `fetch` e o relógio simulados: nenhuma chamada com menos de 500 ms entre as teclas, e depois da pausa ou ao sair de "Senha", dentro da regra, só a consulta do RS-47, no lugar de "RS-46: digitar a senha no cadastro não faz requisição"), o último repetido em `CadastroOrganizacaoPage.test.jsx` (2), `MeusDadosPage.test.jsx` e `NovaSenhaPage.test.jsx` (6); o mapa só na memória, pelo teste (i) do RS-47; `LoginPage.test.jsx` ("RS-46: no login, colar a senha é permitido"). Revisão: o medidor só por `import()` dinâmico, nas telas que definem senha; nenhum endereço externo no código dele; os quatro pacotes `@zxcvbn-ts/*` no `npm audit` (RS-28); `Input.test.jsx` "RS-46: onCopy e onCut passados ao campo de senha não desligam o bloqueio de copiar e recortar" |
| RS-47 Aviso de senha vazada ou igual à anterior, sem bloqueio | UC-01, UC-02, UC-07, UC-37; UC-03 (o aviso depois da redefinição) | UC-01 (diagrama 3: `useConsultaDeVazamento` com o temporizador de 500 ms, `consultarAoSair`, `resultados`, `tentativas` e `pendentes` e os ramos "fora da regra", "senha com resultado", "consulta pendente", "duas tentativas com falha", "falha da consulta" (uma nova tentativa, PS-17), "resposta antiga" e "tela desmontada"; `authService.consultarVazamento`, `AuthController.consultarVazamento`, `VazamentoSenhaService.consultarVazamento`, o Pwned Passwords com o prefixo e `Add-Padding: true`, os ramos 403, 400, vazada, não vazada e falha, esta com `ConsultaDeVazamentoIndisponivelException` e o 503 do `ApiExceptionHandler`; o balão pela prop `balao` do `FormField` e o motivo oculto pela prop `vazada` do `RegrasDaSenha`); UC-02, UC-07 e UC-37 (o mesmo hook e a mesma chamada); UC-37 (`matches(senha, usuario.senha)` depois de `consumir` devolver 1, `RedefinicaoSenhaResponse(senhaIgualAnterior)`); UC-03 (`state.aviso`); UC-07 (a nota "igual à atual", na tela); diagrama 6 de `atividades.md` | `POST /api/auth/senha/vazamento` (200 com `VazamentoSenhaResponse`; 503 com o serviço externo fora do ar); `POST /api/auth/senha/redefinicao` (200 com `RedefinicaoSenhaResponse`) | PR de senhas (a consulta e a tela do cadastro de cidadão, desde o teste do usuário); 2 (cadastro de organização); 6 (troca, redefinição, senha igual à atual e à anterior) | **Teste do usuário (PR de senhas):** `VazamentoSenhaServiceTest` ("RS-47: a consulta leva só os 5 primeiros caracteres do SHA-1, com preenchimento"; "RS-47, RF-01 / CA-19: sufixo encontrado numa linha de contagem maior que 0 responde vazada"; "RS-47, RF-01 / CA-19: sufixo ausente responde não vazada"; "RS-47: linha de contagem 0 é preenchimento e não conta como vazada"; "RS-47: sem resposta em 2 segundos, lança ConsultaDeVazamentoIndisponivelException em menos de 3 segundos"; "RS-47: conexão recusada lança ConsultaDeVazamentoIndisponivelException"; "RS-47: status diferente de 200 (503) lança ConsultaDeVazamentoIndisponivelException, mesmo com o sufixo no corpo"; "RS-47: alguma linha fora do formato lança ConsultaDeVazamentoIndisponivelException, mesmo com o sufixo no corpo", "RS-47: 200 com corpo vazio lança ConsultaDeVazamentoIndisponivelException", "RS-47: contagem de até 18 dígitos é válida; de 19 ou mais, a linha está fora do formato e lança ConsultaDeVazamentoIndisponivelException" (os quatro no lugar dos que diziam "responde não vazada", por decisão do usuário em 2026-12-02); "RS-33, RS-47: a falha da consulta não escreve no log a senha, o hash nem o prefixo"); `AuthControllerTest` ("RS-47, RF-01 / CA-19: a consulta responde 200 só com o campo vazada"; "RS-02, RS-47: a consulta recusa senha fora da política com 400 e não chama o serviço"; "RS-47: serviço fora do ar responde 503 com o detalhe fixo, sem dados": `problem+json` com status 503 e o detalhe "A consulta de senha vazada está indisponível agora.", sem `vazada`, sem o motivo, o status do serviço nem o prefixo, no lugar de "RS-47: com o serviço de senhas vazadas fora do ar, a consulta responde 200 com vazada falso", que já substituía "RS-47: o cadastro responde 201 com o serviço de senhas vazadas fora do ar"; a consulta nos testes do RS-08, do RS-09 e do RS-33); **consulta na pausa (PS-16):** `CadastroCidadaoPage.test.jsx`, com o relógio simulado do Vitest e o `apiClient` simulado, comprovando o `useConsultaDeVazamento` pela tela: (a) "RS-47: 500 ms depois de parar de digitar, a senha dentro da regra é consultada; fora da regra, não"; (b) "RS-47: enquanto a pessoa digita sem pausa, nada é consultado"; (c) "RS-47: sair do campo consulta a senha ainda não consultada, sem esperar a pausa"; (d) "RS-47: a mesma senha não é consultada duas vezes enquanto a tela está aberta"; (e) "RS-47: depois de falha, a mesma senha é consultada de novo uma única vez" (PS-17; no lugar de "RS-47: depois de falha, a mesma senha não é consultada de novo": com a primeira consulta, feita na pausa, rejeitada, sair do campo faz a segunda; com a segunda também rejeitada, nem nova pausa nem nova saída fazem a terceira, e outra senha chama; o mesmo com a segunda vinda da pausa; com a segunda respondendo vazada, o balão aparece e nada mais é chamado); (f) "RS-47: mudar a senha tira o aviso, e a resposta de uma senha anterior não muda a tela" (inclusive a tela desmontada com a consulta pendente); (g) "RS-47: com o aviso de senha vazada, o cadastro continua com a mesma senha" (o balão com `aria-describedby` e `aria-live="polite"`, sem o motivo do medidor); (h) "RS-47: sem resposta ou com erro da consulta, nenhum aviso aparece e o cadastro segue"; (i) "RS-47: as senhas consultadas ficam só na memória da tela"; os nove substituem "RS-47: sair do campo Senha com a senha dentro da regra consulta a API; fora da regra, não consulta" e "RS-47: mudar a senha tira o aviso, e a resposta de uma senha anterior é descartada". Na 2, os testes (a), (c), (g) e (h) em `CadastroOrganizacaoPage.test.jsx`. Na 6, os mesmos quatro em `MeusDadosPage.test.jsx` e `NovaSenhaPage.test.jsx`; `AuthControllerTest` ("RS-47: na redefinição, nova senha igual à anterior é gravada, o link é gasto e a resposta traz o aviso"; "RS-47: na redefinição, senha diferente da anterior não traz o aviso"); `RedefinicaoSenhaServiceTest` ("RS-47: na redefinição, a comparação com a senha anterior só acontece junto da gravação"); `MeusDadosPage.test.jsx` ("RS-47: nova senha igual à atual mostra o aviso, e a troca continua"); `LoginPage.test.jsx` ("RS-47: depois da redefinição com senha igual à anterior, o login mostra o aviso"). Revisão: nenhum log com a senha, o hash, o prefixo ou a resposta; o cliente HTTP do Spring sem `DEBUG`; nenhuma biblioteca nova; nenhum teste chama o serviço real; o frontend não tem o endereço do serviço nem calcula hash; `resultados`, `tentativas` e `pendentes` do `useConsultaDeVazamento` são criados dentro do hook, a cada montagem, nunca em variável de módulo, contexto nem armazenamento do navegador, e só respostas 200 entram em `resultados`; as quatro telas usam esse hook, sem cópia da lógica |

### Riscos aceitos que os diagramas limitam

Riscos residuais de [`03-seguranca.md`](03-seguranca.md#6-riscos-residuais-aceitos) que um
diagrama desta fase reduz sem eliminar. Não têm teste próprio: o que os limita é comprovado pelos
testes citados.

| Risco | Onde está nos diagramas | O que o limita | Testes que comprovam o limite |
|---|---|---|---|
| RR-20 Consulta de senha vazada pública, sem limite de uso próprio (revisto na PS-16: mais chamadas legítimas por pessoa) | UC-01, diagrama 3 (operação pública, 2 segundos de tempo limite, falha do serviço vira 503); o `useConsultaDeVazamento` só pede senha dentro da regra, nada enquanto a pessoa digita sem pausa, uma resposta por senha e no máximo 2 consultas por senha, a segunda só depois de falha da operação (PS-17) | RS-47 (senha validada antes, tempo limite), RS-16; gatilho no RR-20 | `AuthControllerTest` ("RS-02, RS-47: a consulta recusa senha fora da política com 400 e não chama o serviço"); `VazamentoSenhaServiceTest` ("RS-47: sem resposta em 2 segundos, lança ConsultaDeVazamentoIndisponivelException em menos de 3 segundos"); `CadastroCidadaoPage.test.jsx`, testes (a), (b), (d) e (e) do RS-47 |
| RR-21 Prefixos de senhas parecidas, digitadas devagar, chegam juntos ao serviço externo (PS-16; aceito pelo usuário em 2026-12-02) | UC-01, diagrama 3: só senha dentro da regra é enviada, com uma resposta cada (a nova tentativa depois de falha, PS-17, leva o mesmo prefixo e não enfraquece mais o k-anonimato), e quem digita sem pausa de 500 ms manda só a senha final; o corpo leva só a senha, e o serviço recebe só o prefixo, do servidor | RS-47 (sem e-mail, nome, sessão nem IP da pessoa); gatilho no RR-21 | `VazamentoSenhaServiceTest` ("RS-47: a consulta leva só os 5 primeiros caracteres do SHA-1, com preenchimento"); `CadastroCidadaoPage.test.jsx`, testes (a), (b) e (d) do RS-47; `authService.test.js` (só a senha no corpo) |

## Requisitos não funcionais

| RNF | UC | Sequência | Endpoint | Fatia | Testes planejados |
|---|---|---|---|---|---|
| RNF-08 Dados de demonstração | UC-33, UC-34 | UC-33, UC-34 | nenhum (inicialização) | 1 (o `ADMIN`), 6 (a carga) | `AdminInicializadorTest`; `DemoInicializadorTest`: "RNF-08: carrega um usuário de cada perfil, organizações nos três status e oportunidades em mais de uma cidade, ao menos uma para mulheres", "RNF-08: não carrega duas vezes" e "RNF-08: falha com mensagem clara sem a conta ADMIN". O roteiro de demonstração é da Fase 8 |
| RNF-09 Regras de interface em todas as telas | nenhum próprio: vale para toda tela; o envio está desenhado em UC-01 e UC-03 | UC-01 (diagrama 2: copiar e recortar), UC-03; regra geral no índice de `sequencia/` | nenhum: só frontend, sem chamada de API nova | PR da identidade visual (telas que já existem); CA-5, no PR de senhas; 2 a 6 (telas novas); CA-4, na Fase 6 | CA-1 a CA-3 e CA-5: [linhas dos critérios](#regras-de-interface), com `Input.test.jsx`, `Button.test.jsx`, `FormField.test.jsx`, `LoginPage.test.jsx` e `CadastroCidadaoPage.test.jsx`. CA-4: conferência manual |
| RNF-10 Base de usabilidade | nenhum próprio: vale para toda tela. O que muda um percurso está em UC-01, UC-02, UC-03, UC-04 e UC-10 e na seção 3 do trecho comum; o aviso passageiro (CA-15), na mensagem de sucesso de UC-04, UC-14, UC-26 e UC-27 | **sem chamada de API, sem diagrama de sequência próprio** (CA-1 a CA-7 e CA-9 a CA-11; o CA-13, também sem API, aparece nos blocos `opt` do diagrama 1 do UC-01; o CA-14, o título da aba, está na tabela do RNF-10 de `classes.md` e, para a página inicial e "Sobre o nome", no UC-35; o CA-15, o aviso passageiro, está na mesma tabela, linha `Toast`, e na mensagem de sucesso dos diagramas de UC-04, UC-14, UC-26 e UC-27); CA-8 e CA-12 estão desenhados no UC-10 e nas tabelas "Na tela" de UC-16, UC-19, UC-22, UC-25, UC-31 e UC-40, com a página no endereço (`?pagina=`); regra geral no índice de `sequencia/` | nenhum: só frontend. A paginação usa `page`, que os endpoints de lista já aceitam (RS-26); `page` vem de `pagina - 1`, lido do endereço | PR 4 (base e telas que já existem); 2 a 6 (telas novas); CA-12 na 2 (lista de organizações) e na 4 (busca e "Minhas oportunidades"); CA-14 e CA-15 na 2 (as telas que já existem) e em cada tela nova; CA-11 na 4; conferência manual de CA-11 e da largura do CA-1 na Fase 6 | [linhas dos critérios](#regras-de-interface): `Navbar.test.jsx`, `Footer.test.jsx`, `Alert.test.jsx`, `Toast.test.jsx`, `Modal.test.jsx`, `Pagination.test.jsx`, `NaoEncontradaPage.test.jsx`, `formatarData.test.js`, `textosDeLista.test.js`, `App.test.jsx` e o teste da página de cada tela |

Os demais RNF não têm caso de uso próprio:

| RNF | Como é verificado |
|---|---|
| RNF-01 Responsividade | capturas de tela em 360, 768 e 1280 px na Fase 6, e, em 360 px, a medida da área de toque de 44 por 44 px de todo clicável, inclusive os links do rodapé e o botão de mostrar senha; sem teste automatizado, porque o jsdom não calcula layout |
| RNF-02 Acessibilidade básica | `Input.test.jsx` e `FormField.test.jsx` (rótulo associado e erro ligado ao campo), `Modal.test.jsx` (prende o foco e fecha com `Esc`), `Navbar.test.jsx` (menu operável por teclado). Movimento reduzido: `styles/global.test.js` confere, no texto de `styles/global.css`, que `@media (prefers-reduced-motion: reduce)` desliga `animation` e `transition` de `*`, `*::before` e `*::after`; o efeito na tela, com a preferência emulada no navegador, é conferência manual na Fase 6. Revelar ao rolar da `SobreONomePage` (UC-35): `SobreONomePage.test.jsx`, no `describe` "SobreONomePage: revelar ao rolar", confere `data-pronto` na raiz, `data-visivel="true"` e a saída da observação de quem entra na tela, o `disconnect` ao desmontar e as opções do observer; que o estado escondido só existe dentro de `@media (prefers-reduced-motion: no-preference)` é CSS, e entra na conferência manual da Fase 6. Contraste, inclusive o das cores da identidade visual (vinho, coral e dourado), e foco visível, por conferência manual na Fase 6 |
| RNF-03 Linguagem simples | pelas mensagens exatas dos critérios de aceitação acima e pelo RS-23 |
| RNF-04 Privacidade | pelos RS-22, RS-30 a RS-33 |
| RNF-05 Segurança | pelos 47 RS (o RS-44 e o RS-45 só se o RF-31 for construído) |
| RNF-06 Tecnologias do edital | por [`05-arquitetura.md`](05-arquitetura.md), pelos diagramas e pela revisão de código |
| RNF-07 Qualidade verificável | pela integração contínua: `mvn verify` (JaCoCo, 80%) e `npm run coverage` (70%) |

## Critérios acrescentados ou alterados na Fase 3

Decisões do usuário sobre as perguntas da Fase 3, já refletidas nos diagramas:

| Critério | O que diz | Onde está nos diagramas |
|---|---|---|
| RF-27 / CA-7 | o `ADMIN` que tenta excluir a própria conta recebe 403 | UC-08: a rota só aceita `CIDADAO` e `ORGANIZACAO` (RS-10) |
| RF-03 / CA-6 | `perfil` no topo do corpo ou em `responsavel` responde 400 | UC-02; `CadastroOrganizacaoRequest` em `classes.md`; ADR-015 |
| RF-01 / CA-1, RF-03 / CA-1, RF-04 / CA-1 | as respostas de cadastro e de login não trazem a data de nascimento | UC-01, UC-02, UC-03; `UsuarioResumoResponse` e `UsuarioResponse` em `classes.md` (RS-22) |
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

Na fatia 1 entraram quatro testes além dos planejados. Estão nas linhas do RS-11,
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
  formulário, e o `Navbar` leva à página inicial antes de a resposta chegar (UC-04). Já o "Tentar
  de novo" da saída que falhou tem `carregando`, porque o RF-04 / CA-12 o pede: ali a pessoa
  espera a resposta com o aviso de erro na tela.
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
| `CadastroCidadaoPage`: a `dica` do campo "Senha" é exatamente "Mínimo de 8 caracteres, com letras e números" (texto daquela data; ganha o ponto final no PR 4), sem citar 72 bytes; a senha de 73 caracteres continua recusada na tela, com a mensagem ao lado do campo, sem chamar a API | tabela "Na tela" do UC-01; índice de `sequencia/`; backlog de `05-arquitetura.md` | RF-01 / CA-9; RS-02, RS-17 | `CadastroCidadaoPage.test.jsx` |

O SVG do README (`docs/img/tsugira-marca.svg`) segue a mesma composição (RF-28), mas não é
componente nem tem teste automatizado: é conferido pela leitura do arquivo, na revisão do PR.

## O que o PR de planejamento das lacunas mudou nos diagramas

Em 2026-12-02, depois do PR do logo, os requisitos ganharam RF-29 a RF-31, o RNF-10, critérios
novos em RF-01, RF-03, RF-04, RF-05, RF-06, RF-08, RF-11, RF-15, RF-19, RF-20, RF-25 e RF-28
(decisões P-14 a P-18) e, em `03-seguranca.md`, RS-36 a RS-43 (PL-1 a PL-8, ADR-029, ADR-030).
Este PR é só de documentos: nada do que está abaixo existe no código. É a primeira vez, desde a
Fase 3, que entram endpoints e métodos novos no contrato.

| Mudança | Onde | Requisito | Onde é construído | Testes planejados |
|---|---|---|---|---|
| Casos de uso novos UC-36 e UC-37 (redefinição de senha), com dois endpoints públicos | `casos-de-uso.md`; UC-36, UC-37; diagrama 6 de `atividades.md`; `classes.md` (services da redefinição, `RedefinicaoSenha`, DTOs, `AuthController`); `er.md` (`redefinicao_senha`) | RF-29; RS-36 a RS-42 | 6 | linhas de RF-29 e de RS-36 a RS-42 |
| Corte de sessões: `Usuario.senhaAlteradaEm`, conferido no `UsuarioJwtConverter`; a troca de senha passa a responder 200 com cookie novo, no lugar de 204 | diagrama 1 do trecho comum; UC-07, UC-37; `classes.md`; `er.md` (`usuario.senha_alterada_em`) | RS-40; RF-05 / CA-8 | 6 | linha do RS-40 |
| A exclusão de conta apaga o pedido de redefinição pendente | UC-08; `UsuarioService.excluirConta` em `classes.md`; `er.md` | RS-37, RS-32 | 6 | `RedefinicaoSenhaRepositoryTest`, `UsuarioServiceTest` |
| Sessão expirada no frontend e volta à tela de origem: `apiClient.aoReceber401`, `SessaoProvider.sessaoExpirada` (trocado por `state.sessaoExpirada` no portão de qualidade do PR 4) e `esquecer`, `destinoSeguro`, `state.destino` | seção 3 do trecho comum; UC-03; tabela "Sessão expirada e volta à tela de origem" de `classes.md` | RF-04 / CA-8; RF-06 / CA-7; RS-43 | PR 4 (`esquecer`, revisto no PR 4: fatia 6) | linhas de RF-04 / CA-8, RF-06 / CA-7 e RS-43 |
| Depois do cadastro, login com o e-mail preenchido, sem sessão; "Confirmar senha" só na tela; mensagens novas de login, de senha longa e de saída | UC-01, UC-03, UC-04; diagrama 1 de `atividades.md`; tabelas de DTOs e de exceções de `classes.md` | RF-01 / CA-7, CA-9 a CA-13; RF-04 / CA-2, CA-5, CA-7; P-17 | PR de senhas (CA-12); PR 4 | linhas dos critérios |
| `local` e `inicio` na oportunidade, no pedido e nas respostas; início no passado recusado só na publicação | UC-15, UC-17, UC-10, UC-11; diagrama 3 de `atividades.md`; `classes.md`; `er.md` (migração V3) | RF-11 / CA-1, CA-7, CA-8; RF-13; RF-15 / CA-6; RF-16 / CA-1; P-15 | 4 | linhas dos critérios |
| Sugestões de cidade: endpoint novo e **público**, `GET /api/oportunidades/cidades`, com `sugerirCidades` no controller, no service e no repository | UC-10, diagrama 2; `classes.md` | RF-15 / CA-8; RS-09 (o par já está no requisito) | 4 | linhas de RF-15 / CA-8 e de RS-09 |
| Paginação na tela, "Limpar filtros" e estados de lista | UC-10; índice de `sequencia/`; `Pagination` em `classes.md` | RF-15 / CA-9; RNF-10 / CA-8, CA-12 | 4 | linhas dos critérios |
| Próximo passo da inscrição: três campos novos em `InscricaoResponse` | UC-21, UC-22, UC-11; `classes.md` | RF-19 / CA-10; RF-20 / CA-5 | 5 | linhas dos critérios |
| Caso de uso novo UC-38, "Como funciona", só de frontend | `casos-de-uso.md`; UC-38; tabela de páginas de `classes.md` | RF-30 | 6 | linhas de RF-30 |
| Casos de uso novos UC-39 a UC-41 (denúncia), **desejáveis**, com três endpoints, a entidade `Denuncia` e a tabela `denuncia` | `casos-de-uso.md`; UC-39 a UC-41; `classes.md`; `er.md` (migração V5) | RF-31 | depois da 6, se houver tempo | linhas de RF-31 |
| UC-41 passa de "Descartar denúncia" (`DELETE /api/denuncias/{id}`, apagava a linha) a "Decidir denúncia" (`PUT /api/denuncias/{id}/situacao`, 200): arquivar ou retirar a oportunidade do ar, com `situacao`, `decisor` e `decididoEm` gravados; a retirada reusa `OportunidadeService.remover` (RF-18); a remoção de oportunidade (UC-18) e a exclusão de conta de organização (UC-08) fecham as pendentes (**revisto nas correções do portão de qualidade**, RS-45: só a remoção pelo `ADMIN` fecha; `arquivarPendentesDaOrganizacao` saiu); a lista (UC-40) mostra todas, pendentes primeiro | UC-39, UC-40, UC-41, UC-18, UC-08; `SituacaoDenuncia`, `DecisaoDenunciaRequest`, `DenunciaResponse`, `DenunciaService.decidir`, `DenunciaRepository.listarParaAnalise`, `decidirPendentesDaOportunidade` e `arquivarPendentesDaOrganizacao` em `classes.md`; `er.md` (`fk_denuncia_decisor`) | RF-31 / CA-7 a CA-12 (decisão do usuário, 2026-12-02) | depois da 6, se houver tempo | linhas de RF-31 / CA-7 a CA-12 |
| Ramos de tela desenhados nos diagramas, sem chamada nova: "Confirmar senha" e login depois do cadastro de organização (UC-02); aviso de organização não aprovada (UC-13, também na `OportunidadeFormPage`); paginação de 20 e estados de lista (UC-16, UC-25); confirmação antes de rejeitar organização aprovada (UC-27) e antes de desativar (UC-32) | UC-02, UC-13, UC-16, UC-25, UC-27, UC-32; estado da navegação e tabela de páginas de `classes.md` | RF-03 / CA-7 a CA-10; RF-11 / CA-9; RNF-10 / CA-8, CA-12; RF-08 / CA-9; RF-25 / CA-7 | 2 (UC-02, UC-13, UC-25, UC-27); 4 (UC-16 e o formulário); 6 (UC-32, RF-03 / CA-10) | linhas dos critérios |
| Regras do RNF-10 nos componentes (`Navbar`, `Footer`, `Alert`, `FormField`, `Modal`, `Pagination`), a `NaoEncontradaPage` e os módulos `formatarData.js` e `textosDeLista.js` | tabela do RNF-10 em `classes.md`; índice de `sequencia/` | RNF-10 | PR 4 (`formatarData.js` passou à 4 no PR 4); cada tela na sua fatia | linhas de RNF-10 / CA-1 a CA-12 |
| Confirmações novas antes de ação destrutiva, só na tela | UC-27, UC-32, UC-41; `Modal` em `classes.md` | RF-08 / CA-9; RF-25 / CA-7; RF-31 / CA-10 | 2; 6; depois da 6 | linhas dos critérios |
| A exclusão da conta do cidadão **anonimiza** as denúncias dele em vez de apagá-las: `DenunciaRepository.deleteByUsuarioId` sai, e entra `anonimizarDoUsuario(Long usuarioId) int` (`@Modifying`: `usuario_id` e `comentario` nulos); `denuncia.usuario_id` e `Denuncia.usuario` passam a aceitar nulo | UC-08 (bloco `opt`), UC-39, UC-40; `Denuncia`, `DenunciaRepository`, `UsuarioService.excluirConta` em `classes.md`; `er.md` (coluna, relação, `uk_denuncia_usuario_oportunidade`, V5) | RF-31 / CA-13, RF-27, P-16 revisto, RS-32 | depois da 6, se houver tempo | linhas de RF-31 / CA-13 e de RS-32 |
| A decisão da denúncia passa a ser gravada por `DenunciaRepository.decidirSePendente(Long id, SituacaoDenuncia situacao, Usuario decisor, LocalDateTime decididoEm) int` (`@Modifying`, atualização condicional), antes de `OportunidadeService.remover` na retirada; 0 linhas responde 409; o service não grava mais com `save` da entidade lida | UC-41; `DenunciaService.decidir` e `DenunciaRepository` em `classes.md`; `er.md` | RS-44, PL-10; RF-31 / CA-9 a CA-11 | depois da 6, se houver tempo | linhas de RF-31 / CA-11 e de RS-44 |
| Mensagens de lista vazia da `AdminOrganizacoesPage`, sem filtro e com filtro de status, só na tela | UC-25 (tabela "Na tela") | RF-08 / CA-10, CA-11 | 2 | linhas de RF-08 / CA-10 e CA-11 |
| Um único instante na retirada do ar (decisão do usuário): o `DenunciaService` lê o relógio uma vez e passa o instante a `decidirSePendente` e a `OportunidadeService.remover(Long id, Long usuarioId, LocalDateTime instante) void` (acréscimo, desejável), que fecha as outras pendentes com ele; `remover(Long id, Long usuarioId)` mantém a assinatura e, com o RF-31, lê o relógio uma vez e delega | UC-41, UC-18; `OportunidadeService`, `DenunciaService.decidir` em `classes.md` | RF-31 / CA-10, RF-18 / CA-1 | depois da 6, se houver tempo | linha de RF-31 / CA-10 |

Pontos para o usuário decidir neste PR, antes do código das fatias que eles tocam:

1. **`GET /api/oportunidades/cidades` é operação pública nova.** O RF-15 / CA-8 pede sugestões
   que vêm do banco, e a busca é pública; o endpoint foi desenhado como público, mas a lista
   fechada do RS-09 não o tem. A arquitetura de segurança precisa alterar o RS-09 (e o risco de
   enumeração de cidades, que já são públicas na busca) antes da fatia 4. **Resolvido:** o RS-09
   lista os 12 pares, com as regras e os testes das sugestões de cidade.
2. **A troca de senha passa de 204 para 200.** O RF-05 / CA-8 diz "a API responde 200", e a
   resposta agora leva o cookie novo. É mudança de contrato de um endpoint já desenhado (ainda
   não implementado: a troca é da fatia 6).
3. **Respostas de sucesso sem corpo.** O 202 do pedido, o 200 da redefinição, o 200 da troca de
   senha, o 201 da denúncia e o 200 da decisão da denúncia saem sem corpo. O `apiClient` de hoje só trata o 204 como "sem
   corpo"; o contrato passa a dizer que toda resposta de sucesso vazia resolve com `undefined`
   (ajuste no PR 4). **Revisto no PR de senhas:** o 200 da redefinição passa a ter corpo,
   `RedefinicaoSenhaResponse(boolean senhaIgualAnterior)` (RF-29 / CA-12, RS-47).
4. **Ordem do 400 e do 429 na redefinição.** O RS-38 diz que o IP no limite recebe 429 "mesmo
   com link válido"; no desenho, a senha fora da política recebe 400 do DTO antes do limite, como
   em todo endpoint. A validação do DTO não olha o token. Se o 429 tiver de vir antes de tudo, o
   limite sai do service e vai para o controller.
5. **Resposta 404 de denunciar sem critério escrito.** Denunciar oportunidade inexistente,
   removida ou de organização não aprovada responde 404, por analogia com a inscrição
   (RF-19 / CA-5). Decidir denúncia inexistente já tem critério (RF-31 / CA-11). A denúncia
   pendente de oportunidade cuja organização foi **rejeitada** depois continua pendente na lista
   do `ADMIN`: a rejeição não remove a oportunidade. Desde as correções do portão de qualidade (RS-45), só a
   remoção pelo `ADMIN` (RF-18) fecha as pendentes; a remoção pela organização (RF-14) e a
   exclusão da conta dela (RF-27) não mudam denúncia.
6. **Item "Denúncias" no menu do `ADMIN`.** Resolvido: a tabela do RNF-10 / CA-1 passou a ter
   "Denúncias" em "Administração" (desejável). A rota desenhada é `/admin/denuncias`.
7. **Itens do PR de senhas que ainda não são requisito.** O `docs/ESTADO.md` cita, para o PR de
   senhas, custo 12 do BCrypt, medidor de força, regra de caracteres, símbolo obrigatório, aviso
   de senha vazada e bloqueio de copiar e recortar. Nenhum deles está em `02-requisitos.md` nem
   em `03-seguranca.md`; por isso não foram desenhados. O PR de senhas, hoje, só tem o
   RF-01 / CA-12. **Resolvido:** o usuário decidiu os itens em 2026-12-02, e eles entraram nos
   requisitos (RF-01 / CA-15 a CA-19, RS-02, RS-46, RS-47, ADR-031 a ADR-033) e nos diagramas
   ([O que o PR de senhas mudou](#o-que-o-pr-de-senhas-mudou-nos-diagramas)).
8. **Mensagem do link aberto sem token.** Abrir `/nova-senha` sem fragmento mostra "Este link
   não vale mais. Peça um novo.", sem chamar a API. O RF-29 não descreve esse caso.
9. **Decisão registrada que some com a exclusão de conta.** Pelo P-16 da primeira versão, a
   exclusão da conta de `CIDADAO` apagava as denúncias da pessoa, e com isso sumia também o
   registro das decididas (quem decidiu e quando). A alternativa apontada era desligar o
   `usuario_id`, o que exigia mudar o P-16 e deixar `denuncia.usuario_id` nulo. **Resolvido pelo usuário (2026-12-02, P-16 revisto, RF-31 / CA-13, RS-32):** nenhuma
   denúncia é apagada; as da pessoa, pendentes ou decididas, ficam com `usuario_id` e `comentario`
   nulos (`DenunciaRepository.anonimizarDoUsuario`).
10. **Requisito de segurança da decisão da denúncia.** O registro da decisão da organização tem o
    RS-15 (só o `ADMIN` decide; decisões registradas e nunca alteradas). A decisão da denúncia
    segue o mesmo padrão (só `ADMIN`, 409 para a segunda decisão), mas não tem RS próprio; os
    testes dela levam o identificador do RF-31. Cabe à arquitetura de segurança dizer se quer um RS.
    **Resolvido:** entrou o RS-44, e, pelo PL-10, a decisão é gravada por atualização condicional
    (`DenunciaRepository.decidirSePendente`); de duas decisões simultâneas, a segunda recebe 409.
11. **Verbo e rota da decisão.** A decisão foi desenhada como `PUT /api/denuncias/{id}/situacao`,
    no mesmo padrão de `PUT /api/usuarios/{id}/situacao` (UC-32), com 200 sem corpo. O RF-31 diz
    só "a API responde 200".
12. **Lista de organizações vazia.** O RF-08 não escreve a mensagem de lista vazia da
    `AdminOrganizacoesPage`, que o RNF-10 / CA-8 manda mostrar "do requisito". Falta o texto.
    **Resolvido:** RF-08 / CA-10 (sem filtro) e CA-11 (com filtro de status), na tabela "Na tela"
    do UC-25.

## Correções do portão de qualidade

Mesmo PR, 2026-12-02, depois da revisão do portão de qualidade e das decisões do usuário sobre P-19, P-20 e
PL-11 a PL-13. Só documentos: nada disto existe no código.

| Mudança | Onde | Requisito | Onde é construído | Testes planejados |
|---|---|---|---|---|
| Caso de uso novo UC-42, "Consultar ajuda", só de frontend: `AjudaPage` em `/ajuda`, link "Ajuda" no `Footer`, `CONTATO_EMAIL` lido no build; links "Ajuda" no login depois do cadastro e em "Minha organização" | `casos-de-uso.md`; UC-42; UC-01, UC-02, UC-13; tabelas de páginas e de componentes de `classes.md`; `05-arquitetura.md` (configuração, rotas, PR 4) | RF-32, RS-27, RF-01 / CA-14, RF-03 / CA-10, RF-11 / CA-9 | PR 4 (os links do login: revisto no PR 4, o do RF-01 / CA-14 no PR 4 e o do RF-03 / CA-10 na 2) | linhas de RF-32 e de RS-27 |
| RS-45: a organização não grava em denúncia. Sai `DenunciaRepository.arquivarPendentesDaOrganizacao`; o UC-08 (organização) e o UC-18 (organização dona) passam a ter a nota "nenhuma escrita em denúncia"; só a remoção pelo `ADMIN` chama `decidirPendentesDaOportunidade`, com `RETIRADA`; `listarParaAnalise` não filtra oportunidade removida; `DenunciaResponse` ganha `oportunidadeRemovida` e `organizacaoExcluiuConta`, derivados, para a observação; `denuncia.decisor_id` é nulo só enquanto pendente | UC-08, UC-18, UC-40, UC-41; `classes.md` (`DenunciaResponse`, `DenunciaRepository`, regras de `OportunidadeService.remover` e de `DenunciaService.listar`); `er.md` | RS-45, RF-31 / CA-7, CA-14 | depois da 6 | linhas de RS-45 e de RF-31 / CA-7 e CA-14 |
| UC-41, opção (a): o instante único vale só para as denúncias, e a oportunidade não guarda data de remoção. CA-14: arquivar denúncia de oportunidade já removida responde 200; retirar responde 409 "Esta oportunidade já saiu do ar. Arquive a denúncia." (o `remover` lança `NaoEncontradoException`, o `decidir` a troca por `ConflitoException` e a transação é desfeita; nunca 404); janela de confirmação com o título | UC-41; regra de `DenunciaService.decidir` em `classes.md`; `er.md` | RF-31 / CA-10, CA-14, RS-44, RS-45 | depois da 6 | linhas de RF-31 / CA-10 e CA-14 |
| Consulta "já denunciou": `GET /api/denuncias/minha?oportunidadeId=` (endpoint 39, protegido, só `CIDADAO`), com `DenunciaController.buscarMinha(Long oportunidadeId, Long usuarioId) ResponseEntity<MinhaDenunciaResponse>`, `DenunciaService.buscarMinha(Long oportunidadeId, Long usuarioId) MinhaDenunciaResponse`, `MinhaDenunciaResponse(boolean denunciou)` e `denunciaService.buscarMinha(oportunidadeId)`; reusa `existsByUsuarioIdAndOportunidadeId` | UC-39 (diagrama 2), UC-11 (`opt`); `classes.md` (classes, rotas, chamadas do frontend); `05-arquitetura.md` (endpoint 39) | RF-31 / CA-2, RS-10, RS-11, RS-22 | depois da 6 | linhas de RF-31 / CA-2, RS-10, RS-11 e RS-22 |
| Rascunho na sessão vencida: `SessaoProvider.guardarRascunho(caminho, valores)` e `retomarRascunho(caminho)`, só em memória e sem senha, e `temRascunho` (a mensagem do login com rascunho, RF-06 / CA-7); `SessaoProvider.entrar` descarta o rascunho de outra conta (3ª rodada do portão de qualidade); `state.sessaoExpirada` deixa a ida forçada ao login passar pela janela "Sair sem salvar?" | seção 3 do trecho comum; UC-03, UC-06, UC-07, UC-15; tabela "Sessão expirada e volta à tela de origem" e `Modal` em `classes.md` | RF-06 / CA-8, RS-07, RNF-10 / CA-7 | PR 4; cada formulário na sua fatia | linhas de RF-06 / CA-8 e de RS-07 |
| Filtros e página no endereço (`?pagina=`, contada a partir de 1; `page = pagina - 1`); mudar filtro volta à página 1 | UC-10 (diagrama 1); tabelas "Na tela" de UC-16, UC-19, UC-22, UC-25, UC-31 e UC-40; `Pagination` e `BuscaPage` em `classes.md`; rotas de `05-arquitetura.md` | RF-15 / CA-10, RNF-10 / CA-12 | 4; as listas das fatias 5 e 6 e do RF-31 já nascem assim; o filtro de status do UC-25, na 2 | linhas de RF-15 / CA-10 e de RNF-10 / CA-12 |
| RS-43: a `LoginPage` ignora o parâmetro do endereço; o link "Esqueci minha senha" leva o e-mail digitado em `state.email`; o link junto do bloqueio por tentativas | UC-03, UC-36; tabela "Sessão expirada e volta à tela de origem" de `classes.md` | RS-43, RF-29 / CA-9, RF-04 / CA-6 | PR 4; 6 | linhas de RS-43, RF-29 / CA-9 e RF-04 / CA-6 |
| RS-36: o envio do link roda fora da requisição, em executor de 2 threads e fila de 100, com descarte silencioso da fila cheia | UC-36; `classes.md` (services da redefinição); `05-arquitetura.md` (configuração) | RS-36, RF-29 / CA-2 | 6 | linha do RS-36 |
| RS-29, trava da PL-13: fora do `dev`, `DEMO_ATIVA=true` com `SMTP_HOST` preenchido impede o backend de iniciar | UC-34; `DemoInicializador` em `classes.md`; `05-arquitetura.md` | RS-29 | 6 | linha do RS-29 |
| RS-27: passo do CI que procura segredo no bundle de produção; `envPrefix` só `CONTATO_` | UC-42; `05-arquitetura.md` (configuração, PR 4) | RS-27 | PR 4 | linha do RS-27 |
| Textos de tela novos ou revistos, sem chamada nova | UC-01, UC-02, UC-07 ("Confirmar senha", ano com 2 números, e-mail conferido); UC-13, UC-15 (aviso de organização não aprovada); UC-22 (inscrição recusada); UC-36, UC-37 (telas "Esqueci minha senha" e "Criar nova senha"); UC-38 (link na página inicial) | RF-01 / CA-12 a CA-14, RF-03 / CA-8, CA-10, RF-05 / CA-7, RF-11 / CA-9, RF-20 / CA-6, RF-29 / CA-2, CA-10, RF-30 / CA-4 | PR de senhas; PR 4; 2, 4, 5, 6 | linhas dos critérios |
| As quatro lacunas de rastreabilidade: RF-04 → UC-11 (volta ao detalhe), RF-11 → UC-13 e UC-17 (aviso; local e início), RF-19 → UC-11 (próximo passo), RF-16 → UC-41 (404 da oportunidade retirada) | `casos-de-uso.md` (tabela de casos e cobertura por RF); linhas dos RF nesta matriz | RF-04 / CA-8, RF-11 / CA-7 a CA-9, RF-19 / CA-10, RF-16 / CA-5 | — | as linhas desses critérios, que já existiam |
| RS-09: a nota de `classes.md` que dava o par das sugestões de cidade como ausente do RS-09 foi corrigida: os 12 pares estão no requisito | `classes.md` (contagens das rotas) | RS-09 | — | linha do RS-09 |

### Perguntas desta revisão, já resolvidas

1. **Data na observação da denúncia (RF-31 / CA-7 e CA-14):** resolvida pela saída (i). A
   observação não traz data ("A oportunidade já saiu do ar." ou "A organização excluiu a conta, e
   a oportunidade saiu do ar.") e vale para toda denúncia cuja oportunidade saiu do ar, salvo as
   `RETIRADA` (a retirada é decisão do `ADMIN`, não da organização; UC-40); o ER não
   ganha coluna (decisão de 2026-12-02).
2. **Operação nova `GET /api/denuncias/minha` (endpoint 39):** mantida para o RF-31 / CA-2; o par
   entrou no RS-10. A aprovação do usuário acontece com a dos diagramas deste PR.
3. **Rota no teste do RS-43:** o RS-43 passou a usar `/entrar?destino=...`, como esta matriz e o UC-03.

## O que o PR de senhas mudou nos diagramas

Em 2026-12-02, as decisões do usuário sobre a senha entraram em `02-requisitos.md` e em
`03-seguranca.md` (RF-01 / CA-15 a CA-19, RF-04 / CA-9 e CA-10, RF-05 / CA-9 e CA-10, RF-27 /
CA-8, RF-29 / CA-11 e CA-12, RNF-09 / CA-5; RS-01, RS-02, RS-03, RS-17, RS-29 e RS-32 revistos;
RS-46 e RS-47; ADR-013 revisto, ADR-031 a ADR-033). Este PR é só de documentos. Nenhum endpoint
entrou ou saiu, nenhuma tabela do banco mudou (`er.md` igual) e o `CadastroUsuarioRequest` não
ganhou campo. Mudou a resposta de um endpoint da fatia 6 (o 34) e entrou um método público, o
`SenhaValidaValidator.conferivel`.

| Mudança | Onde | Requisito | Onde é construído | Testes planejados |
|---|---|---|---|---|
| Regra da senha no backend: só `!` a `~`, 8 a 72 caracteres, letra maiúscula, letra minúscula, número e símbolo, com as quatro mensagens de caractere e a ordem do RS-02 (`SenhaValidaValidator.isValid`) | UC-01 (diagrama 1, ramo 400), UC-02, UC-07, UC-37; tabela de validação dos DTOs e `SenhaValidaValidator` em `classes.md`; diagrama 1 de `atividades.md` | RF-01 / CA-7, CA-17, RS-02, RS-29 | PR de senhas; as outras telas, nas fatias 2 e 6 | linhas de RF-01 / CA-7 e CA-17 e de RS-02 |
| Senha existente: `SenhaValidaValidator.conferivel(String senha) boolean` (estático: não nula, até 72 caracteres, todos de `!` a `~`) na conferência entregue a `TentativaLoginService.tentar`, no lugar da conferência de 72 bytes; falso é senha errada, conta falha e não chega ao BCrypt | UC-03 (ramo "senha com caractere fora do conjunto ou com mais de 72 caracteres"), UC-07, UC-08; `AuthService.login`, `UsuarioService.alterarSenha` e `UsuarioService.excluirConta` em `classes.md` (mesmas assinaturas) | RF-04 / CA-9, CA-10, RF-05 / CA-9, RF-27 / CA-8, RS-03, RS-32, ADR-022 | PR de senhas (login); 6 (troca e exclusão) | linhas de RF-04 / CA-9, RF-05 / CA-9, RF-27 / CA-8, RS-03 e RS-32 |
| BCrypt de custo 12, sem regravação do hash de custo 10 | UC-01, UC-02, UC-03 (tabela de respostas), UC-07, UC-37; o bean `PasswordEncoder` do `SecurityConfig` em `classes.md` | RS-01, ADR-031 | PR de senhas | linha do RS-01 |
| Regra espelhada no frontend: módulo `src/regraDaSenha.js` (`DICA_DA_SENHA`, `avisoDeCaractere(senha)`, `validarSenha(senha)`, `itensDaRegra(senha)`, `textoDaForca(nota)`, `conferirConfirmacao(senha, confirmacao)`, `avisoDaConfirmacao(senha, confirmacao, conferida)`); `validarCadastro` passa a usar `validarSenha` | UC-01 (diagramas 1 e 2), UC-02, UC-03, UC-07, UC-08, UC-37; "Regra da senha no frontend" em `classes.md` | RF-01 / CA-9, CA-12, CA-15, CA-16, RF-04 / CA-9, RS-02, RS-17 | PR de senhas; as outras telas, nas fatias 2 e 6 | linhas dos critérios; `regraDaSenha.test.js` |
| Lista de regras e medidor de força: componente novo `RegrasDaSenha({ senha })`, com `import()` dinâmico de `@zxcvbn-ts/core`, `@zxcvbn-ts/language-common` e `@zxcvbn-ts/language-pt-br`; só nas telas que definem senha | UC-01 (diagrama 2), UC-02, UC-07, UC-37; tabela de componentes de `classes.md`; versões de `05-arquitetura.md` | RF-01 / CA-15, CA-18, RS-46, ADR-032 | PR de senhas | linhas de RF-01 / CA-15 e CA-18 e de RS-46; `RegrasDaSenha.test.jsx` |
| Aviso junto ao campo: prop nova `aviso` do `FormField` (`aria-live="polite"`, sempre presente, oculta quando há `erro`) | UC-01 (diagrama 2), UC-03, UC-07, UC-08; tabela de componentes de `classes.md` | RF-01 / CA-12, CA-16, RF-04 / CA-9 | PR de senhas | `FormField.test.jsx` |
| Copiar e recortar impedidos no `Input` de `type="password"` (`onCopy` e `onCut` com `preventDefault`), colar permitido; sem prop nova | UC-01 (diagrama 2); tabelas "Na tela" de UC-02, UC-03, UC-07, UC-08 e UC-37; tabela de componentes de `classes.md` | RNF-09 / CA-5, RS-46 | PR de senhas; 2 e 6 repetem o teste | linhas de RNF-09 / CA-5 e de RS-46 |
| Senha igual à anterior, na redefinição: depois de `consumir` devolver 1, `PasswordEncoder.matches(senha, usuario.senha)` dá `senhaIgualAnterior`, e a senha é gravada do mesmo jeito; o 200 passa a ter corpo, `RedefinicaoSenhaResponse(boolean senhaIgualAnterior)`; a `NovaSenhaPage` leva o aviso à `LoginPage` por `state.aviso` | UC-37, UC-03; diagrama 6 de `atividades.md`; `AuthController`, `RedefinicaoSenhaService`, DTOs de saída e estado da navegação em `classes.md`; endpoint 34 de `05-arquitetura.md` | RF-29 / CA-12, RS-47, PS-8 | 6 | linhas de RF-29 / CA-12 e de RS-47 |
| Senha igual à atual, na troca: comparação da `MeusDadosPage`, sem chamada nova | UC-07 (nota na tela) | RF-05 / CA-10, RS-47 | 6 | linha de RF-05 / CA-10 |
| Textos de tela revistos: "As senhas ainda não são iguais."; a dica "Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo."; a senha longa só como erro no envio | UC-01, UC-02, UC-07, UC-37; `DICA_DA_SENHA` e `conferirConfirmacao` em `classes.md` | RF-01 / CA-9, CA-12, RF-03 / CA-8, RF-05 / CA-7, RF-29 / CA-6, RNF-10 / CA-10 | PR de senhas; 2; 6 | linhas dos critérios |
| **Na aprovação (decisão do usuário, 2026-12-02):** composição com letra maiúscula e letra minúscula, contadas só de `A` a `Z` e de `a` a `z`, além de número e símbolo. A quarta regra de `SenhaValidaValidator.isValid` e de `validarSenha` passa a conferir as quatro classes, com a mensagem "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."; `DICA_DA_SENHA` muda de texto; `itensDaRegra` passa de três a seis itens ("Pelo menos 8 caracteres", "Uma letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo", "Só letras sem acento, números e símbolos, sem espaços"). Nenhuma assinatura muda, e `conferivel` fica igual: login, senha atual e exclusão continuam sem conferir composição. Os exemplos válidos passam a `Abcdef1!`, `Abcdef1_` e `Abcdef1-`; `abcdef1!` (sem maiúscula) e `ABCDEF1!` (sem minúscula) entram nos casos recusados | UC-01 (diagrama 1, tabela do 400; diagrama 2, a lista), UC-02, UC-03 (a senha antiga sem maiúscula ou sem símbolo entra), UC-07, UC-37; `@SenhaValida`, `SenhaValidaValidator`, `AdminInicializador`, `RegrasDaSenha` e "Regra da senha no frontend" em `classes.md`; diagrama 1 de `atividades.md`; PR de senhas em `05-arquitetura.md` | RF-01 / CA-7, CA-9, CA-15; RF-05 / CA-9; RF-29 / CA-6, CA-11; RS-02, RS-29 | PR de senhas; 2; 6 | linhas de RF-01 / CA-7, CA-9 e CA-15, RF-05 / CA-9, RF-29 / CA-6 e CA-11, RNF-10 / CA-10, RS-02 e RS-29 |

Assinaturas novas ou alteradas, com a mesma grafia de `classes.md`:

- Novo: `SenhaValidaValidator.conferivel(String senha) boolean` (estático).
- Novo: `RedefinicaoSenhaResponse(boolean senhaIgualAnterior)` (record).
- Alterado (fatia 6, ainda não existe no código): `AuthController.redefinirSenha(RedefinicaoSenhaRequest
  request, HttpServletRequest httpRequest)` passa a devolver `ResponseEntity<RedefinicaoSenhaResponse>`;
  `RedefinicaoSenhaService.redefinirSenha(RedefinicaoSenhaRequest request, String ip)` passa a devolver
  `RedefinicaoSenhaResponse`.
- Frontend novo: o módulo `src/regraDaSenha.js`, o componente `RegrasDaSenha` e a prop `aviso` do
  `FormField`; nenhuma função de serviço nova (`authService.redefinirSenha(dados)` continua a mesma
  chamada, agora com corpo na resposta).

Perguntas do planejamento e o que o usuário decidiu na aprovação (2026-12-02): a 1 foi adiada, a
2 já estava resolvida, a 3 é do código, e a técnica PS-8 (comparar com a senha anterior só depois
de gastar o link, UC-37) foi aprovada como está desenhada.

1. **Onde roda a consulta de senha vazada (RS-47, fatia 6). Decidida pelo usuário no teste do PR
   de senhas (PS-9): pelo backend, já neste PR, no cadastro de cidadão**, com o nome proposto
   abaixo; a consulta é pedida ao sair do campo da senha, não no envio, e sem segundo clique, e a
   operação não tem limite de uso próprio (PS-11, RR-20). Ver a
   [subseção do teste do usuário](#teste-do-pr-de-senhas-pelo-usuário). O texto abaixo fica como
   registro. Adiada por decisão do usuário, na aprovação, para
   o planejamento da fatia 6, antes do código dela; nada mudava neste PR. O RS-47 deixa a escolha para o
   diagrama da fatia 6. O critério pede o aviso antes do envio, no cadastro, e o aviso não pode
   bloquear. **Pelo backend** (a recomendação do RS-47): a tela precisa de uma operação para
   consultar a senha antes do envio, e essa operação seria pública no cadastro e na redefinição,
   fora dos 12 pares fechados do RS-09; o RS-09 teria de ganhar um 13º par, com limite de uso, e
   o teste "RS-47: o cadastro responde 201 com o serviço de senhas vazadas fora do ar" iria para
   essa operação. Proposta, se for esta: `POST /api/auth/senha/vazamento`, com
   `AuthController.consultarVazamento(VazamentoSenhaRequest request)
   ResponseEntity<VazamentoSenhaResponse>`, um `VazamentoSenhaService` com o cliente HTTP do
   próprio Spring (2 segundos, `Add-Padding: true`), `VazamentoSenhaResponse(boolean vazada)` e
   `authService.consultarVazamento(dados)`, chamada no envio, com um segundo clique para seguir.
   **Pelo navegador** (`crypto.subtle` e `fetch`): nenhum endpoint novo, mas o aviso de
   privacidade (RS-31) passa a citar a consulta, e o frontend fala com um serviço de fora (RS-24).
   Nada disto está desenhado; decidido, o diagrama entra em UC-01 e vale para UC-02, UC-07 e
   UC-37, com esta matriz e o RS-09 ou o RS-31 no mesmo PR.
2. **Mensagem com caractere misto, PR da mensagem da senha longa e texto duplicado no RNF-10 /
   CA-10:** resolvidos no mesmo PR. O RS-02 segue o RF-01 / CA-16 (outro caractere leva sempre à
   mensagem genérica) e o RF-01 / CA-7 e CA-9 dizem que a mensagem da senha longa entra no PR de
   senhas.
3. **`.env.example`.** Os comentários de `ADMIN_SENHA` e `DEMO_SENHA` devem dizer que a senha
   precisa de letra maiúscula, letra minúscula, número e símbolo, só com caracteres do teclado sem
   acento (RS-29): é arquivo do código, fora destes documentos.

A conferir na documentação oficial da biblioteca antes do código: o nome exato dos três pacotes
`@zxcvbn-ts/*`, a versão estável, a forma de carregar o dicionário em português do Brasil e o campo
da nota de 0 a 4; o `preventDefault` em `onCopy` e `onCut` do React com o campo legível.

### Teste do PR de senhas pelo usuário

Em 2026-12-02, o usuário testou o PR de senhas e pediu mudanças, registradas em `02-requisitos.md`
e em `03-seguranca.md` (RF-01 / CA-9, CA-12, CA-15, CA-16, CA-18 e CA-19 revistos e CA-20 novo;
RF-03 / CA-8, RF-04 / CA-9, RF-05 / CA-7, CA-9 e CA-10, RF-27 / CA-8, RF-29 / CA-10 a CA-12,
RNF-09 / CA-5 e RNF-10 / CA-10 revistos; RS-02, RS-08, RS-09, RS-33, RS-46 e RS-47 revistos; RR-20;
ADR-032 e ADR-033 revistos; PS-9 a PS-15). No mesmo PR. Entrou um endpoint público, o 40 de
`05-arquitetura.md`; nenhuma tabela do banco mudou (`er.md` igual).

| Mudança | Onde | Requisito | Onde é construído | Testes planejados |
|---|---|---|---|---|
| Consulta de senha vazada pelo backend: `POST /api/auth/senha/vazamento` → `AuthController.consultarVazamento` → `VazamentoSenhaService.consultarVazamento` → `GET /range/{prefixo}` do Pwned Passwords, com `Add-Padding: true`, pelo `RestClient` (2 segundos); 400 fora do `@SenhaValida` sem chamar o serviço; falha vira `vazada` falso; 13º par público | UC-01 (diagrama 3, novo); `AuthController`, `VazamentoSenhaService`, DTOs e `SecurityConfig` em `classes.md`; endpoint 40, propriedade `tsugira.pwned-passwords.url` e camadas em `05-arquitetura.md` | RF-01 / CA-19, RS-02, RS-08, RS-09, RS-33, RS-47, RR-20, ADR-033 | PR de senhas | linhas de RF-01 / CA-19, RS-08, RS-09, RS-33 e RS-47 |
| A chamada na tela: `authService.consultarVazamento(dados)`, com `{ senha }`, no `onBlur` de "Senha" com `validarSenha` sem mensagem; `senhaVazada` na página, resposta de senha antiga descartada, erro sem mensagem; o aviso abaixo do medidor (**revisto na PS-16**: [subseção abaixo](#consulta-na-pausa-ps-16)) | UC-01 (diagrama 3 e tabela "Na tela"); UC-02, UC-07 e UC-37 (a mesma chamada); tabelas de serviços e de páginas de `classes.md` | RF-01 / CA-19, RF-03 / CA-8, RF-05 / CA-10, RF-29 / CA-12, RS-46, RS-47 | PR de senhas (cadastro de cidadão); 2; 6 | linha de RF-01 / CA-19; `authService.test.js` |
| Aviso imediato de senha longa: `avisoDaSenha(senha)` no lugar de `avisoDeCaractere` nas páginas, em todo campo de senha | UC-01 (diagrama 2), UC-02, UC-03, UC-07, UC-08, UC-37; "Regra da senha no frontend" em `classes.md` | RF-01 / CA-9, RF-04 / CA-9, RF-05 / CA-9, RF-27 / CA-8, RF-29 / CA-11, RS-02 | PR de senhas (cadastro e login); 2; 6 | linhas dos critérios e de RS-02 |
| Sem dica em texto: sai `DICA_DA_SENHA` | UC-01, UC-02, UC-07, UC-37; `classes.md` | RF-01 / CA-9, CA-15, RF-05 / CA-7, RF-29 / CA-10, RNF-10 / CA-10 | PR de senhas | linhas dos critérios |
| Medidor revisto: barra de 3 segmentos e texto ao lado, escala 0 a 2, 3 e 4, 1 segmento e "fraca" enquanto carrega, quatro pacotes (entra `@zxcvbn-ts/language-en`), pt-br sem acento derivado no navegador, `dadosPessoais(nome, email)` e a prop `dadosPessoais` do `RegrasDaSenha`; motivo por `motivoDaForca(feedback, sequence)` | UC-01 (diagrama 2), UC-02, UC-07, UC-37; componentes e "Regra da senha no frontend" em `classes.md`; versões em `05-arquitetura.md` | RF-01 / CA-18, CA-20, RF-05 / CA-9, RF-29 / CA-11, RS-46, ADR-032 | PR de senhas; 2; 6 | linhas de RF-01 / CA-18 e CA-20 e de RS-46 |
| Colar bloqueado só na confirmação: prop nova `confirmacao` do `Input`, com o aviso "Digite a senha de novo para confirmar." | UC-01 (diagrama 2), UC-02, UC-03 (colar permitido), UC-07, UC-37; tabela de componentes de `classes.md` | RF-01 / CA-12, RNF-09 / CA-5, RS-46 | PR de senhas; 2; 6 | linhas de RNF-09 / CA-5 e de RS-46 |
| Avisos com ícone e cor: o `aviso` do `FormField` com ícone e cor de alerta; prop nova `sucesso` para "As senhas são iguais." | UC-01 (diagrama 2), UC-02, UC-07, UC-37; tabela de componentes de `classes.md` | RF-01 / CA-9, CA-12, CA-16, RNF-09 / CA-5 | PR de senhas | `FormField.test.jsx`; linhas dos critérios |

Assinaturas novas ou alteradas, com a mesma grafia de `classes.md`:

- Novo: `AuthController.consultarVazamento(VazamentoSenhaRequest request) ResponseEntity<VazamentoSenhaResponse>`.
- Novo: `VazamentoSenhaService.consultarVazamento(VazamentoSenhaRequest request) VazamentoSenhaResponse`.
- Novos: `VazamentoSenhaRequest(String senha)` e `VazamentoSenhaResponse(boolean vazada)` (records).
- Alterado (comportamento): o `SecurityConfig` com o 13º par público.
- Frontend novo: `authService.consultarVazamento(dados)`; `avisoDaSenha(senha)`, `dadosPessoais(nome, email)`
  e `motivoDaForca(feedback, sequence)` em `src/regraDaSenha.js`; a prop `dadosPessoais` do `RegrasDaSenha`, a
  prop `confirmacao` do `Input` e a prop `sucesso` do `FormField`.
- Frontend alterado: `textoDaForca(nota)` (escala). Removido: `DICA_DA_SENHA`.

Pendência do planejamento resolvida: a pergunta 1 acima (PS-9). Ficou aberta, em
`03-seguranca.md`, a PS-15, sobre o aviso de senha longa na "Senha atual"; os diagramas seguem o
`02-requisitos.md`, que já o pede (RF-05 / CA-9 e RF-27 / CA-8).

A conferir na documentação oficial da biblioteca antes do código: os tempos de conexão e de
leitura do `RestClient` e a injeção do `RestClient.Builder` no Spring Boot 4.2; o segundo parâmetro
de `check` e as chaves do `feedback` sem `translations` no `@zxcvbn-ts/core`; o nome e a versão de
`@zxcvbn-ts/language-en`; o `preventDefault` em `onPaste` do React.

### Consulta na pausa (PS-16)

Em 2026-12-02, ainda no PR de senhas, o usuário decidiu que a consulta de senha vazada também é
pedida na pausa da digitação, com o aviso em balão e sem o motivo do medidor, registrado em
`02-requisitos.md` e em `03-seguranca.md` (RF-01 / CA-19 e CA-20, RF-05 / CA-10 e RF-29 / CA-12
revistos; RS-46 e RS-47 revistos; RR-20 revisto e RR-21 novo; ADR-033 revisto; PS-16). Nenhum
endpoint, classe do backend ou tabela mudou (`er.md` igual), e a contagem de critérios continua 252.

| Mudança | Onde | Requisito | Onde é construído | Testes planejados |
|---|---|---|---|---|
| Hook novo `useConsultaDeVazamento(senha)` → `{ vazada, consultarAoSair }`, em `src/useConsultaDeVazamento.js`: temporizador de 500 ms num efeito que depende só da senha, consulta ao sair do campo, só com `validarSenha` sem mensagem, mapa senha → vazada em `useRef(new Map())`, a senha no mapa ao enviar, resposta antiga no mapa sem mudar a tela, resposta com a tela desmontada ignorada | UC-01 (diagrama 3, participante novo, e diagrama 2); UC-02, UC-07 e UC-37 (o mesmo hook); "Consulta de senha vazada no frontend" e páginas de `classes.md`; estrutura do frontend em `05-arquitetura.md` | RF-01 / CA-19, RF-03, RF-05 / CA-10, RF-29 / CA-12, RS-46, RS-47, RR-20, RR-21 | PR de senhas (cadastro de cidadão); 2; 6 | linhas de RF-01 / CA-19, RS-46 e RS-47 (os testes (a) a (i) e o teste renomeado do RS-46) |
| Balão: prop nova `balao` do `FormField`, com a constante `AVISO_DE_SENHA_VAZADA` de `src/regraDaSenha.js`; a página deixa de ter `senhaVazada`, `senhaDoCampo` e a região própria do aviso | UC-01 (diagrama 3 e tabela "Na tela"); UC-02, UC-07 e UC-37 (tabelas "Na tela"); componentes, "Regra da senha no frontend" e páginas de `classes.md` | RF-01 / CA-19, RF-05 / CA-10, RF-29 / CA-12, RS-47 | PR de senhas; 2; 6 | linha de RF-01 / CA-19 (`FormField.test.jsx` e o teste (g) do RS-47) |
| Motivo oculto com o balão: prop nova `vazada` do `RegrasDaSenha` | UC-01 (diagramas 2 e 3, tabela "Na tela"); tabela de componentes de `classes.md` | RF-01 / CA-20 | PR de senhas; 2; 6 | linha de RF-01 / CA-20 |

Assinaturas novas ou alteradas, com a mesma grafia de `classes.md`:

- Frontend novo: `useConsultaDeVazamento(senha)`, exportado por padrão, que devolve `{ vazada, consultarAoSair }`,
  com `consultarAoSair()` sem parâmetro; a prop `balao` do `FormField`; a prop `vazada` do
  `RegrasDaSenha`; a constante `AVISO_DE_SENHA_VAZADA` em `src/regraDaSenha.js`.
- Frontend removido: na `CadastroCidadaoPage`, o estado `senhaVazada`, a referência
  `senhaDoCampo`, a função interna `consultarVazamento` e a região própria do aviso.
- Sem mudança: `authService.consultarVazamento(dados)`, agora chamada só pelo hook, e todo o backend.

### Falha da consulta (PS-17)

Em 2026-12-02, ainda no PR de senhas, o usuário decidiu que a falha da consulta de senha vazada não
conta como consultada e aceitou o RR-21, registrados em `02-requisitos.md` e em `03-seguranca.md`
(RF-01 / CA-19, RF-05 / CA-10 e RF-29 / CA-12 revistos; RS-47, RR-20 e RR-21 revistos; ADR-033
revisto; PS-17). No mesmo dia, o usuário decidiu também que o serviço externo fora do ar dá 503, e
não mais 200 com `vazada` falso (RF-01 / CA-19). Nenhum endpoint entrou ou saiu, nenhuma assinatura
existente mudou e nenhuma tabela mudou (`er.md` igual); entraram uma exceção e um método do
tratador. A contagem de critérios continua 252.

| Mudança | Onde | Requisito | Onde é construído | Testes planejados |
|---|---|---|---|---|
| Serviço externo fora do ar: `VazamentoSenhaService.consultarVazamento` lança a exceção nova `ConsultaDeVazamentoIndisponivelException()`, e o método novo `ApiExceptionHandler.tratarConsultaDeVazamentoIndisponivel(ConsultaDeVazamentoIndisponivelException ex) ProblemDetail` responde 503 com o detalhe fixo "A consulta de senha vazada está indisponível agora." | UC-01 (diagrama 3, ramo da falha, e tabela de respostas); `VazamentoSenhaService`, `ApiExceptionHandler`, exceções e "Falha da consulta (PS-17)" de `classes.md`; endpoint 40 e estrutura de pastas de `05-arquitetura.md` | RF-01 / CA-19, RS-33, RS-47 | PR de senhas | linha de RS-47: os quatro testes de falha do `VazamentoSenhaServiceTest` e o do `AuthControllerTest`, renomeados para a exceção e o 503 |
| Hook `useConsultaDeVazamento(senha)` por dentro: `resultados` (`useRef(new Map())`, só respostas 200), `tentativas` (`useRef(new Map())`) e `pendentes` (`useRef(new Set())`) no lugar do mapa único; consulta só sem resultado, fora de `pendentes` e com menos de 2 tentativas; a falha (promessa rejeitada) não guarda resultado | UC-01 (diagrama 3 e tabela "Na tela", linha nova "nova tentativa depois de falha"); UC-02, UC-07 e UC-37 (o mesmo hook); "Consulta de senha vazada no frontend" e "Falha da consulta (PS-17)" de `classes.md` | RF-01 / CA-19, RF-03, RF-05 / CA-10, RF-29 / CA-12, RS-47, RR-20 | PR de senhas (cadastro de cidadão); 2; 6 | linha de RS-47: o teste (e) renomeado, "RS-47: depois de falha, a mesma senha é consultada de novo uma única vez" |
| RR-21 aceito pelo usuário | tabela dos [riscos aceitos](#riscos-aceitos-que-os-diagramas-limitam) | RR-21 | — | os mesmos da linha do RR-21 |

## O que o PR 4 mudou nos diagramas

Em 2026-12-02, antes do código do PR 4 (base de usabilidade), os diagramas passaram a desenhar cada
peça que o PR constrói, com as decisões (a) e (b) do usuário (achados da auditoria) e três ajustes
do analista: RF-01 / CA-14 passa da fatia 6 ao PR 4; a `AjudaPage` nasce com três casos, e o do
e-mail de redefinição entra na fatia 6; e o item de caracteres da lista de regras mostra "Não
atendido" com caractere proibido. Nenhum endpoint entrou ou saiu, nenhum método de repository
mudou e nenhuma tabela mudou (`er.md` igual). Nenhuma resposta da API mudou: o login continua com
`UsuarioResumoResponse` (decisão (a), revista pelo usuário).

| Mudança | Onde | Requisito | Onde é construído | Testes planejados |
|---|---|---|---|---|
| Usuário da sessão no formato de "Meus dados": o `entrar` do `SessaoProvider` chama `usuarioService.buscarEu()` (`GET /api/usuarios/eu`) depois do 200 do login e guarda o `UsuarioResponse`; se `buscarEu` falhar, não guarda usuário, chama `authService.sair()` (`POST /api/auth/logout`) ignorando a falha e rejeita com a mensagem de falha de rede, que a `LoginPage` mostra com o foco. `AuthController.login` e `AuthService.login` não mudam | UC-03 (participante novo `SessaoProvider`, ramo da falha, tabela de respostas), UC-05 (texto), trecho comum (seção 3); `SessaoProvider`, serviços do frontend e "O que o PR 4 acrescentou" de `classes.md` | decisão (a); RF-04 / CA-1 e RS-22 intactos | PR 4 | linha de RF-04 / CA-1 (`SessaoProvider.test.jsx` e `LoginPage.test.jsx`) |
| Nome aparado: `UsuarioService.criarUsuario` apara as pontas do espaço comum e do espaço não separável (U+00A0, que `strip()` não remove) e recusa o aparado com menos de 2 caracteres, inclusive o nome só de U+00A0, com `CampoInvalidoException("nome", ...)`; `validarCadastro` confere `nome.trim()` (que já remove U+00A0); a página envia o aparado | UC-01 (diagrama 1, ramo novo, tabela de respostas e tabela "Na tela"); diagrama 1 de `atividades.md`; `UsuarioService` em `classes.md` | RF-01 / CA-21; decisão (b) | PR 4 | linha de RF-01 / CA-21 |
| Data em três campos: componente `CampoDataDeNascimento({ dia, mes, ano, aoMudar, aoSairDoGrupo, erro })` ("Dia" e "Mês" só com algarismos, até 2; "Ano" só com algarismos, até 4; o resto é descartado ao digitar ou colar; ajustes do usuário: avanço do foco com seleção, `Backspace` volta, data inteira colada em vários formatos, mensagem ao sair do grupo com algo digitado, recalculada a cada mudança, destaque só nos vazios), `montarData(dia, mes, ano)` e `validarData(dia, mes, ano)` (agora exportada; uma mensagem por parte vazia; o envio usa as mesmas) em `validacao.js`, `validarCadastro` com `dia`, `mes` e `ano`, `alterarData({ dia, mes, ano })` e `sairDaData()` na página, sem estado "tocado" |
| Validação ao sair do campo: `sairDoCampo({ target })` no `onBlur` de "Nome" e "E-mail", com `validarCadastro(valores)[campo]` só com valor não vazio; `alterar` recalcula `erros.nome` e `erros.email` na tela; "Confirmar senha" só liga `confirmacaoConferida` ao sair com valor; `FormField` e `CampoDataDeNascimento` com o `erro` em região `aria-live="polite"` sempre presente, com o `IconeDoAviso` e "Erro:" visualmente oculto (`.oculto` passa a `styles/efeitos.module.css`); a região da data reserva uma linha mesmo vazia | UC-01 (diagrama 1 e tabela "Na tela"); índice de `sequencia/` (regra geral); `FormField` e "O que o PR 4 acrescentou" de `classes.md` | RNF-10 / CA-13 | PR 4; cada formulário na sua fatia | linha de RNF-10 / CA-13 | UC-01 (diagrama 1 e tabela "Na tela"); componentes e "O que o PR 4 acrescentou" de `classes.md` | RF-01 / CA-13, RNF-10 / CA-9, CA-10 | PR 4 | linha de RF-01 / CA-13 (`CampoDataDeNascimento.test.jsx`) |
| Depois do cadastro, `navigate("/entrar", { state: { mensagem, email } })` (sai o estado `criada`); na `LoginPage`, o e-mail conferido com o link "Ajuda" | UC-01 (diagrama 1), UC-03 (nota do diagrama e tabela "Na tela"), UC-42 (links de entrada) | RF-01 / CA-11, CA-14 | PR 4 (o CA-14 passou da 6) | linhas de RF-01 / CA-11 e CA-14 |
| "Não atendido": `itensDaRegra(senha)` → `{ texto, atendido, naoAtendido }`; o `RegrasDaSenha` com ícone e cor de erro | UC-01 (diagrama 2 e tabela "Na tela"); `itensDaRegra` e `RegrasDaSenha` em `classes.md` | RF-01 / CA-15 | PR 4 | linha de RF-01 / CA-15: `regraDaSenha.test.js` (`naoAtendido` com `Tsugirá#2026a`, `TSUGIRá#2026` e a senha vazia), `RegrasDaSenha.test.jsx` e `CadastroCidadaoPage.test.jsx` ("Não atendido" no lugar de "Pendente") |
| Sessão expirada: o registro de `aoReceber401` ao montar, `await navigate("/entrar", { flushSync: true, state: { destino, sessaoExpirada: true } })` (sem `flushSync`, a navegação é desenhada depois do `setUsuario(null)`) e só depois `setUsuario(null)`, o login com `state.focarTitulo` e `flushSync: true`; `destinoSeguro` sem `new URL` (só as recusas de `//`, `\` e caractere de controle); a mensagem "Sua sessão expirou..." da `LoginPage` vem só de `state.sessaoExpirada` (sai o `sessaoExpirada` do `SessaoProvider`, achado do portão: a mensagem reaparecia ao voltar ao login por outro caminho); `esquecer()` passa à fatia 6, com a `NovaSenhaPage`, único chamador | trecho comum (seção 3), UC-03, UC-05; "Sessão expirada e volta à tela de origem" de `classes.md` | RF-04 / CA-8, RF-06 / CA-7, CA-8, RS-07, RS-43 | PR 4; `esquecer()`, na 6 | linhas de RF-04 / CA-8, RF-06 / CA-7 e CA-8 e RS-43 |
| Sair com a mensagem: o `Navbar` navega para `/` com `state.mensagem` antes de `sair()`; a `HomePage` a mostra com o foco | UC-04 (participante novo `HomePage`); `Navbar` e `HomePage` em `classes.md` | RF-04 / CA-5, RNF-10 / CA-4 | PR 4 | linha de RF-04 / CA-5 |
| Menu abaixo de 768 px: além de `Esc` e de escolher um item, fecha ao tocar fora dele | `Navbar` na tabela do RNF-10 de `classes.md` | RNF-10 / CA-2 | PR 4 | linha de RNF-10 / CA-2 (`Navbar.test.jsx`) |
| Foco e rolagem: `Alert` com `tabIndex="-1"` e `ref`; o `Layout` da rota raiz foca o `h1` com `state.focarTitulo` e usa `<ScrollRestoration />`, para cada tela nova abrir no topo (achado da revisão de experiência) | UC-01, UC-03, UC-04; trecho comum (seção 3); componentes de `classes.md` | RNF-10 / CA-4 | PR 4 | linha de RNF-10 / CA-4 (`App.test.jsx`) |
| Sair sem salvar: componente `AvisoDeSaida` (prop `alterado`), com `useBlocker` e o `Modal({ titulo, aoFechar, children })` (foco preso, `Esc` chama `aoFechar`, devolve o foco a quem a abriu); "Cancelar" com `navigate(-1)` quando há tela anterior no app, e para `/` quando não há (`location.key === 'default'`, aba nova) | UC-01 (tabela "Na tela"); trecho comum; componentes e "O que o PR 4 acrescentou" de `classes.md` | RNF-10 / CA-7, RF-06 / CA-8, RNF-02 | PR 4 | linha de RNF-10 / CA-7 (`Modal.test.jsx`, `AvisoDeSaida.test.jsx`, `CadastroCidadaoPage.test.jsx`) |
| E-mail conferido no login depois do cadastro de organização passa da fatia 6 à 2 | UC-02 e UC-03 (tabelas "Na tela"), UC-42 (links de entrada) | RF-03 / CA-10 | fatia 2 | linha de RF-03 / CA-10 |
| Ajuda com três casos no PR 4 | UC-42; `AjudaPage` em `classes.md` | RF-32 / CA-1, CA-2 | PR 4; o quarto caso, na 6 | linhas de RF-32 / CA-1 e CA-2 |
| Nomes de `textosDeLista.js` (oito constantes) no PR 4; `formatarData(valor)` passa à fatia 4, com a primeira tela que mostra data | tabela do RNF-10 em `classes.md` | RNF-10 / CA-5, CA-6 | PR 4; `formatarData`, na 4 | linhas de RNF-10 / CA-5 e CA-6 |

Assinaturas novas ou alteradas, com a mesma grafia de `classes.md`:

- Backend: nenhuma assinatura mudou. Comportamento novo, mesma assinatura:
  `UsuarioService.criarUsuario` (nome aparado) e `ApiExceptionHandler.tratarCredenciaisInvalidas`
  (texto do 401).
- Frontend novo: `CampoDataDeNascimento`, `AvisoDeSaida`, `Layout` (em `App.jsx`), `Modal`,
  `AjudaPage`, `NaoEncontradaPage`, `destinoSeguro(destino)`, `montarData(dia, mes, ano)`, as
  constantes de `textosDeLista.js`, `MSG_REDE` em `src/mensagens.js` (do `apiClient` e do
  `SessaoProvider`), `apiClient.aoReceber401(funcao)` e, no `SessaoProvider`,
  `temRascunho`, `guardarRascunho(caminho, valores)` e `retomarRascunho(caminho)`. Ficam para
  depois `formatarData(valor)` (fatia 4) e `SessaoProvider.esquecer()` (fatia 6). Saiu, depois do
  portão de qualidade, o `sessaoExpirada` do `SessaoProvider`: a `LoginPage` lê
  `state.sessaoExpirada`.
- Frontend alterado: `validarCadastro` (recebe `dia`, `mes` e `ano`; nome aparado), `validarData`
  (passa a exportação nomeada; uma mensagem por parte vazia), `FormField` (o `erro` com o ícone, em
  região `aria-live`), na `CadastroCidadaoPage` `alterarData`, `sairDaData` e `sairDoCampo`,
  `itensDaRegra` (`naoAtendido`), `RegrasDaSenha`, `SessaoProvider.entrar` (chama `buscarEu` e,
  se ele falhar, `authService.sair()`; descarta o rascunho de outra conta) e `sair`,
  `ProtectedRoute`, `LoginPage`, `CadastroCidadaoPage`, `Navbar`, `Footer`, `HomePage`, `Alert` e
  `App`.

## O que a fatia 2 mudou nos diagramas

Em 2026-12-03, na fatia 2, o usuário decidiu que a tela completa o link com `https://` e que a
recusa tem duas mensagens (RS-21 revisto,
[ADR-034](decisoes/ADR-034-link-completado-na-tela.md); RF-03 / CA-3 e RF-11 / CA-5 reescritos) e
acrescentou quatro critérios de tela: RF-04 / CA-11, RF-06 / CA-9, RF-08 / CA-12 e RNF-10 /
CA-14. No mesmo dia decidiu o aviso passageiro: o critério novo RNF-10 / CA-15 e o componente
`Toast`, com RF-04 / CA-5 e RNF-10 / CA-4 revistos (o sucesso passageiro não leva o foco). Ainda
no mesmo dia decidiu a falha ao sair, o critério novo RF-04 / CA-12: a tela só diz "Você saiu da
sua conta." depois que o servidor confirma, e a falha mostra um aviso de erro com "Tentar de
novo". O
componente `Table`, previsto para esta fatia, não foi criado: a tabela da lista de organizações é
marcação da `AdminOrganizacoesPage` (RF-08 / CA-12). Nenhum endpoint entrou ou saiu, nenhum método
de controller, service ou repository mudou e nenhuma tabela mudou (`er.md` igual).

| Mudança | Onde | Requisito | Onde é construído | Testes planejados |
|---|---|---|---|---|
| Link com duas mensagens no servidor: `@LinkValido` e `LinkValidoValidator.isValid(String link, ConstraintValidatorContext context)`, no `link` de `OrganizacaoRequest` e de `OportunidadeRequest`; o servidor não completa nada e recusa o endereço com `@` antes da primeira `/` depois de `https://` (LK-4) | tabela de validação dos DTOs e "Segurança, inicialização e erros" de `classes.md`; ramo do 400 e tabela de respostas de UC-02, UC-14, UC-15 e UC-17 | RS-21, RF-03 / CA-3, RF-11 / CA-5 | 2 (organização); 4 (oportunidade) | linhas de RF-03 / CA-3, RF-11 / CA-5 e RS-21 |
| Link completado na tela: módulo `src/link.js`, com `completarLink(valor)` e `validarLink(valor)`, ao sair do campo e no envio; texto com `@` antes da primeira `/` não é completado, e o `validarLink` o recusa (LK-4) | "Regra do link no frontend" de `classes.md`; UC-02 (bloco `opt`, ramo "link recusado na tela" e linha "Link completado"); UC-14, UC-15 e UC-17 (o passo da tela antes do envio); regra geral no índice de `sequencia/` | RS-21, RS-17, RF-03 / CA-3, RF-11 / CA-5 | 2 (`CadastroOrganizacaoPage`, `MinhaOrganizacaoPage`); 4 (`OportunidadeFormPage`) | linhas de RF-03 / CA-3, RF-11 / CA-5, RS-17 e RS-21 |
| "Entre para ver esta página.": o `ProtectedRoute` põe `state.telaProtegida`; a `LoginPage` mostra a mensagem só com essa chave e sem `state.sessaoExpirada` | UC-03 (nota do diagrama e tabela "Na tela"); trecho comum (seção 3); "Sessão expirada e volta à tela de origem" de `classes.md` | RF-06 / CA-9 | 2 | linha de RF-06 / CA-9 |
| A mensagem do cadastro e "Entre para ver esta página." somem em qualquer erro do envio do login (401, 429, falha de rede ou 5xx); "E-mail" e o e-mail conferido continuam | UC-03 (ramo do 401, nota final e tabela "Na tela"); `LoginPage` em `classes.md` | RF-04 / CA-11, RF-06 / CA-9 | 2 | linhas de RF-04 / CA-11 e RF-06 / CA-9 |
| Cartões abaixo de 768 px na lista de organizações, com "Ver descrição completa" e "Mostrar menos" quando a descrição tem mais de 160 caracteres; o corte em 3 linhas pelo CSS (`line-clamp`) | UC-25 (tabela "Na tela"); `AdminOrganizacoesPage` em `classes.md` | RF-08 / CA-12 | 2; larguras e corte, na Fase 6 | linha de RF-08 / CA-12 |
| Título da aba: um `<title>` por tela, com uma só string; a `HomePage` com o título de RF-28 / CA-1; "Carregando · Tsugira" e "Sem permissão · Tsugira" no `ProtectedRoute` e "Em breve · Tsugira" no marcador `emBreve`; o `App` sem `document.title` e o `index.html` sem `<title>`; o prefixo "Erro: " só depois do envio recusado | tabela do RNF-10 e `HomePage` em `classes.md`; UC-35; regra geral no índice de `sequencia/` | RNF-10 / CA-14, RF-28 / CA-1 | 2; cada tela nova na sua fatia | linha de RNF-10 / CA-14 |
| Aviso passageiro: componente novo `Toast({ aoFechar, children })`, com a mensagem em `role="status"` e `aria-live="polite"`, o botão "Fechar aviso" e a barra; 5 segundos contados por temporizador, com pausa pelo mouse e pelo foco; nunca chama `focus()`. A `HomePage` ("Você saiu da sua conta."), a `MinhaOrganizacaoPage` ("Dados atualizados." e "Dados enviados para nova análise.") e a `AdminOrganizacoesPage` ("Organização aprovada." e "Organização rejeitada.") passam a usá-lo; o `Alert` fica para erros e avisos que exigem ação | linha `Toast` da tabela do RNF-10, as três páginas e "O que a fatia 2 acrescentou" em `classes.md`; a mensagem de sucesso dos diagramas de UC-04, UC-14, UC-26 e UC-27; regra geral no índice de `sequencia/` | RNF-10 / CA-15, CA-4, RF-04 / CA-5 | 2; cada tela nova com sucesso passageiro na sua fatia | linhas de RNF-10 / CA-15, RNF-10 / CA-4 e RF-04 / CA-5 (`Toast.test.jsx`, `HomePage.test.jsx`, `MinhaOrganizacaoPage.test.jsx`, `AdminOrganizacoesPage.test.jsx`, `App.test.jsx`) |
| "Sair" pelo aviso de saída (portão de qualidade): o `Navbar` navega para `/` com `state.mensagem`, `state.focarTitulo` e a chave nova `state.saida`, e só chama `sair()` quando a localização com `state.saida` aparece; com formulário alterado, "Continuar preenchendo" não chama a API e mantém a sessão, e "Sair sem salvar" segue a saída; o `Layout` foca o título da página inicial | UC-04 (participante `AvisoDeSaida` e bloco `alt`); linhas `Navbar`, `AvisoDeSaida` e `Layout` da tabela do RNF-10, "Estado da navegação" e "O que a fatia 2 acrescentou" em `classes.md`; regra geral no índice de `sequencia/` | RF-04 / CA-5, RNF-10 / CA-4, CA-7 | 2 | linhas de RF-04 / CA-5, RNF-10 / CA-4 e RNF-10 / CA-7 (`App.test.jsx`, `Navbar.test.jsx`) |
| Falha ao sair: `SessaoProvider.sair()` (mesma assinatura) espera `authService.sair()`, só esquece o usuário e descarta o rascunho depois do sucesso e rejeita quando o pedido falha (sem resposta, 5xx ou 403); o `Navbar` mostra o `Alert` de erro "Não foi possível sair agora. Verifique sua conexão e tente de novo.", com o foco, e o `Button` "Tentar de novo" (com `carregando` enquanto o novo pedido pende), mantém o menu do perfil e, quando a nova tentativa dá certo, chama `navigate("/", { replace: true, state: { mensagem: "Você saiu da sua conta.", focarTitulo: true } })`; a mudança de localização tira o `Alert` | UC-04 (parágrafo da falha ao sair, ramo da falha no diagrama 1, diagrama 2 novo e tabela da tela); UC-03 (a falha de `authService.sair()` ignorada só no `entrar`); linhas `SessaoProvider`, `HomePage`, `temRascunho`, "Estado da navegação", `Button` e `Navbar` e "O que a fatia 2 acrescentou" em `classes.md` | RF-04 / CA-12, RNF-10 / CA-4, RNF-09 / CA-2 | 2 | linha de RF-04 / CA-12 (`SessaoProvider.test.jsx`, `Navbar.test.jsx`, `App.test.jsx`) |

Assinaturas novas ou alteradas, com a mesma grafia de `classes.md`:

- Backend novo: `LinkValidoValidator.isValid(String link, ConstraintValidatorContext context)` e a
  anotação `@LinkValido`, em `validation/`. Nenhuma assinatura de controller, service ou
  repository mudou.
- Frontend novo: `completarLink(valor)` e `validarLink(valor)`, em `src/link.js`, a chave
  `state.telaProtegida` e a chave `state.saida` do estado da navegação e o componente `Toast({ aoFechar, children })`, em
  `components/Toast/`.
- Frontend alterado: `ProtectedRoute`, `LoginPage`, `HomePage`, `App`, `AdminOrganizacoesPage`,
  `CadastroOrganizacaoPage`, `MinhaOrganizacaoPage`, `OportunidadeFormPage` (fatia 4) e, pelo título
  da aba, toda página; `frontend/index.html` perde o `<title>` estático. Pelo RF-04 / CA-12, o
  `Navbar` e `SessaoProvider.sair()`, que mantém a assinatura e passa a rejeitar quando o pedido
  de saída falha.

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
  o RR-7 ainda descrevem o teto antigo. O arquivo é da arquitetura de segurança.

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
- A linha do RNF-02 citava `FormField.test.jsx` para rótulo e erro ligados ao campo, mas esses
  testes estão em `Input.test.jsx`; `FormField.test.jsx` nasce neste PR. A linha cita os dois.
- Depois do portão de qualidade, o contrato passou a registrar três itens que o código já tinha: o revelar ao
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
  números", no UC-01, em `05-arquitetura.md` e nesta matriz (hoje "Mínimo de 8 caracteres, com
  letras e números.", com o ponto final do PR 4). A mensagem da senha longa era a do
  RF-01 / CA-7 daquela data; o texto atual é "A senha pode ter até 72 caracteres." (PR 4).
- O RF-01 / CA-9 não pede método nem chamada nova: a `dica` já é prop do `FormField`, e a recusa
  da senha longa na tela é a validação espelhada do RS-17, o primeiro ramo do diagrama do UC-01.
- A tabela "Prioridades" de `02-requisitos.md` soma 127 critérios essenciais e 164 no total, com o
  RF-01 / CA-9.

PR de planejamento das lacunas, em 2026-12-02:

- São 31 RF, 10 RNF, 43 RS e 41 casos de uso (38 das fatias e 3 desejáveis, do RF-31). Os
  critérios de aceitação são 224: os 208 dos RF (147 essenciais, 50 importantes e 11 desejáveis,
  pela tabela "Prioridades" de `02-requisitos.md`, que não conta RF-31 / CA-4 a CA-6,
  substituídos), os 4 do RNF-09 e os 12 do RNF-10. Entraram 59 linhas de critério nesta matriz
  (56 contadas e as 3 dos substituídos, mantidas como registro) e 8 de RS; 9 linhas de critério
  mudaram de texto. As contagens das notas acima são as daquelas datas.
- Todo RF tem caso de uso: RF-29 (UC-36, UC-37), RF-30 (UC-38) e RF-31 (UC-39 a UC-41). Todo
  caso de uso tem arquivo de sequência: os seis novos estão em `04-uml/sequencia/`. O RNF-10 não
  tem caso de uso próprio, como o RNF-09.
- Os endpoints são 35 nas fatias (32, mais `POST /api/auth/senha/pedido`,
  `POST /api/auth/senha/redefinicao` e `GET /api/oportunidades/cidades`) e 38 com os três de
  `/api/denuncias`. Cada um aparece na tabela de rotas de `classes.md`, no índice de `sequencia/`,
  na tabela de chamadas do frontend e na lista de `05-arquitetura.md`, com o mesmo verbo, caminho
  e perfil. As operações públicas são 12 pares; o RS-09 lista 11, e falta nele
  `GET /api/oportunidades/cidades`.
- As tabelas de `er.md` são 7 nas fatias (as 6 anteriores e `redefinicao_senha`) e 8 com
  `denuncia`; cada uma corresponde a uma entidade de `classes.md` (`RedefinicaoSenha`, `Denuncia`).
  As colunas novas `usuario.senha_alterada_em`, `oportunidade.local` e `oportunidade.inicio`
  correspondem a `Usuario.senhaAlteradaEm`, `Oportunidade.local` e `Oportunidade.inicio`.
- Todo método citado nos diagramas novos ou alterados existe em `classes.md` com a mesma grafia e
  a mesma assinatura: `AuthController.pedirRedefinicao` e `redefinirSenha`;
  `RedefinicaoSenhaService.pedirRedefinicao` e `redefinirSenha`; `LinkRedefinicaoService.enviar`;
  `LimiteRedefinicaoService.registrarPedido`, `conferirTentativa` e `registrarTentativaInvalida`;
  `EmailSender.enviarLinkRedefinicao`; `RedefinicaoSenhaRepository.findByTokenHash`,
  `findByUsuarioId`, `consumir` e `deleteByUsuarioId`; `RedefinicaoSenha.hashDe`;
  `sugerirCidades` no controller, no service e no repository; `DenunciaController.criar`, `listar`
  e `decidir`, com os mesmos nomes no service; `DenunciaRepository.existsByUsuarioIdAndOportunidadeId`,
  `listarParaAnalise`, `decidirPendentesDaOportunidade`, `arquivarPendentesDaOrganizacao` (saiu
  nas correções do portão de qualidade) e `deleteByUsuarioId` (saiu no alinhamento abaixo);
  `OportunidadeService.remover`, chamado pelo `DenunciaService` (com o
  instante, desde o alinhamento abaixo); `TokenService.emitirCookie` e `cookieDeEncerramento`;
  `TentativaLoginService.registrarSucesso`; e, no frontend, `aoReceber401`, `state.sessaoExpirada` (desde o portão de
  qualidade do PR 4, no lugar de `SessaoProvider.sessaoExpirada`), `esquecer`, `destinoSeguro` e `denunciaService.decidir`. Os métodos herdados usados são `save`,
  `saveAndFlush`, `findById`, `getReferenceById` e `delete`. Nenhum diagrama cita mais
  `descartar` nem `findByOportunidadeRemovidaFalse`; o antigo `UC-41-descartar-denuncia.md` foi
  apagado.
- Os diagramas de tela alterados depois da primeira conferência (UC-02, UC-13, UC-16, UC-25,
  UC-27, UC-32) não citam método nem chamada nova: cada um repete a chamada que já tinha, com a
  mesma grafia da tabela de chamadas do frontend.
- As mensagens novas têm a mesma grafia de `02-requisitos.md` nos diagramas, em `classes.md` e
  nesta matriz. As duas mensagens antigas, a da senha longa e a do login, não aparecem mais em
  `04-uml/` nem nesta matriz.
- Os nomes das classes de teste novas (`RedefinicaoSenhaServiceTest`, `LinkRedefinicaoServiceTest`,
  `LimiteRedefinicaoServiceTest`, `ConsoleEmailSenderTest`, `SmtpEmailSenderTest`,
  `RedefinicaoSenhaRepositoryTest`, `EmailSenderInicializacaoTest`, `DenunciaServiceTest`,
  `DenunciaControllerTest`, `DenunciaRepositoryTest`) seguem a regra `<Classe>Test`; os nomes dos
  testes de RS-36 a RS-43 são os da "Verificação" de cada requisito.
- Sem teste automatizado ficam RF-10 / CA-5, RNF-09 / CA-4, RF-28 / CA-6 e RNF-10 / CA-11, mais a
  largura do RNF-10 / CA-1 e o julgamento de conteúdo do RF-30 / CA-3: todos conferência manual
  (RNF-07).
- O código que já existe foi lido só para referência (`apiClient.js`, `SessaoProvider.jsx`,
  `ProtectedRoute.jsx`, `LoginPage.jsx`, `App.jsx`): hoje o `apiClient` chama `resposta.json()` em
  todo sucesso que não seja 204, o `ProtectedRoute` redireciona sem `state` e a `LoginPage` navega
  sempre para `/`. O contrato novo muda os três, no PR 4.
- API de terceiros a conferir na documentação oficial da biblioteca antes do código: execução assíncrona do Spring
  (`@Async`), propriedades de TLS do `spring-boot-starter-mail` e o bean condicional do envio,
  `HttpServletRequest.getRemoteAddr()`, `ESCAPE` e limite em JPQL com `DISTINCT`, a navegação
  com `replace` do React Router e, se o RF-31 for construído, `ORDER BY` com `CASE` em JPQL
  paginada (`listarParaAnalise`) e atualização em lote `@Modifying` com parâmetro de entidade
  nulo (`decidirPendentesDaOportunidade`).
- Os blocos Mermaid novos ou alterados (os diagramas do Visitante, do Cidadão e do Admin; os
  diagramas 1, 3 e 6 de `atividades.md`; os de `classes.md` e de `er.md`; UC-01, UC-02, UC-03,
  UC-04, UC-07, UC-08, UC-10, UC-13, UC-15, UC-16, UC-17, UC-18, UC-25, UC-27, UC-32, UC-36 a
  UC-41 e o trecho comum) foram conferidos só pela leitura da sintaxe; a renderização é conferida
  no GitHub, no PR.
- Falta fora deste documento: o RS-09 acompanhar o endpoint das sugestões de cidade
  (arquitetura de segurança; resolvido no alinhamento abaixo); `01-visao.md` ainda lista a recuperação de senha como fora de escopo.

Alinhamento às decisões de 2026-12-02 (anonimização, PL-10, RF-08 / CA-10 e CA-11), no mesmo PR:

- São 31 RF, 10 RNF, 44 RS e 41 casos de uso. Os critérios de aceitação são 227: os 211 dos RF
  (149 essenciais, 50 importantes e 12 desejáveis, pela tabela "Prioridades" de
  `02-requisitos.md`, sem RF-31 / CA-4 a CA-6) e os 16 dos RNF (4 do RNF-09 e 12 do RNF-10).
  Entraram as linhas de RF-08 / CA-10 e CA-11 e de RF-31 / CA-13, e a do RS-44; todos os 227
  critérios e os 44 RS têm linha. As contagens das notas acima são as daquelas datas.
- A distribuição por fatia, em [`05-arquitetura.md`](05-arquitetura.md#backlog-de-fatias-verticais),
  soma 227: 22 (fatia 1), 5 (PR do nome), 4 (PR da identidade visual), 1 (PR do logo), 1 (PR de
  senhas), 17 (PR 4), 26 (fatia 2), 12 (3), 49 (4), 43 (5), 36 (6), 10 (desejável) e RF-10 /
  CA-5, conferência manual.
- Os endpoints continuam 35 nas fatias e 38 com os do RF-31. As operações públicas são 12 pares,
  os mesmos do RS-09, que já tem `GET /api/oportunidades/cidades`. As colunas RS da lista de
  `05-arquitetura.md` seguem o que o `03-seguranca.md` pede: o 36 ganhou RS-22, RS-33 e RS-44; o
  38, RS-44; o 7 já tinha o RS-32.
- Métodos novos no contrato, os dois desejáveis e com `@Modifying`:
  `DenunciaRepository.decidirSePendente(Long id, SituacaoDenuncia situacao, Usuario decisor, LocalDateTime decididoEm) int`
  (UC-41) e `DenunciaRepository.anonimizarDoUsuario(Long usuarioId) int` (UC-08). Saiu
  `DenunciaRepository.deleteByUsuarioId`, que nenhum diagrama cita mais; o UC-41 não cita mais
  `save(denuncia)`. Todo método citado em UC-08 e UC-41 existe em `classes.md` com a mesma grafia
  e a mesma assinatura (`findById` e `getReferenceById` são herdados).
- As tabelas de `er.md` continuam 7 nas fatias e 8 com `denuncia`; `denuncia.usuario_id`
  (anulável) corresponde a `Denuncia.usuario` (`0..1` em `classes.md`).
- Os blocos Mermaid alterados (`er.md`, o diagrama de entidades e o de repositories de
  `classes.md`, UC-08 e UC-41) foram conferidos só pela leitura da sintaxe; a renderização é
  conferida no GitHub, no PR.
- A conferir na documentação oficial da biblioteca antes do código do RF-31: o retorno `int` de atualização `@Modifying` e o
  efeito dela sobre a `Denuncia` já lida por `findById` no mesmo contexto de persistência (o
  service não altera nem salva essa entidade).
- Um único instante na retirada (decisão do usuário, RF-31 / CA-10): o `DenunciaService` lê o
  relógio uma vez e o mesmo instante vai para a denúncia decidida e para as outras pendentes (a
  oportunidade não guarda data de remoção: opção (a), correções do portão de qualidade), por `OportunidadeService.remover(Long id, Long usuarioId, LocalDateTime instante) void`
  (acréscimo desejável, UC-41 e UC-18). `remover(Long id, Long usuarioId)` mantém a assinatura e,
  com o RF-31, lê o relógio uma vez e delega; no RF-18 direto, as pendentes viram `RETIRADA` com
  esse instante. Os testes exigem instantes iguais com um relógio que avança a cada leitura, sem
  depender de relógio fixo. Os blocos Mermaid alterados (o diagrama de services de `classes.md`,
  UC-18 e UC-41) foram conferidos só pela leitura da sintaxe.
- Ponto aberto: o teste de duas decisões simultâneas usa o `DenunciaService` real contra
  `tsugira_test`; foi posto em `DenunciaRepositoryTest`, a camada que roda contra o banco, porque
  `DenunciaServiceTest` é de unidade, com Mockito.

Correções do portão de qualidade, no mesmo PR:

- São 32 RF, 10 RNF, 45 RS e 42 casos de uso (39 das fatias e do PR 4, e 3 desejáveis, do
  RF-31). Os critérios de aceitação são 237: os 221 dos RF (152 essenciais, 56 importantes e 13
  desejáveis, sem RF-31 / CA-4 a CA-6) e os 16 dos RNF. Entraram 10 linhas de critério e a do
  RS-45; todos os 237 critérios e os 45 RS têm linha. A distribuição por fatia, em
  [`05-arquitetura.md`](05-arquitetura.md#backlog-de-fatias-verticais), soma 237: 22 (fatia 1),
  5, 4, 1, 1 (PR do nome, da identidade visual, do logo e de senhas), 21 (PR 4), 26 (2), 12 (3),
  50 (4), 44 (5), 39 (6), 11 (desejável) e RF-10 / CA-5, conferência manual. As contagens das
  notas acima são as daquelas datas.
- Todo RF tem caso de uso; o RF-32 tem o UC-42, e o UC-42 tem arquivo de sequência
  (`UC-42-consultar-ajuda.md`), só com participantes do frontend, como UC-35 e UC-38.
- Os endpoints são 35 nas fatias e 39 com os quatro do RF-31; o novo,
  `GET /api/denuncias/minha`, aparece com o mesmo verbo, caminho, perfil e método na tabela de
  rotas de `classes.md`, no índice de `sequencia/`, na tabela de chamadas do frontend
  (`denunciaService.buscarMinha`) e na lista de `05-arquitetura.md`. As operações públicas
  continuam 12 pares, os do RS-09; o endpoint novo é protegido.
- Métodos: entraram `DenunciaController.buscarMinha(Long oportunidadeId, Long usuarioId)
  ResponseEntity<MinhaDenunciaResponse>` e `DenunciaService.buscarMinha(Long oportunidadeId, Long
  usuarioId) MinhaDenunciaResponse` (UC-39, diagrama 2), e, no frontend,
  `denunciaService.buscarMinha`, `SessaoProvider.guardarRascunho` e `retomarRascunho`. Saiu
  `DenunciaRepository.arquivarPendentesDaOrganizacao`, que nenhum diagrama cita mais (só as notas
  de histórico desta matriz e do índice de `sequencia/`). Todo método citado nos diagramas alterados existe
  em `classes.md` com a mesma grafia e a mesma assinatura; a conversão do CA-14 não criou método:
  fica dentro de `DenunciaService.decidir`, com as exceções que já existiam
  (`NaoEncontradoException`, `ConflitoException`).
- As tabelas de `er.md` continuam 7 nas fatias e 8 com `denuncia`, sem coluna nova (opção (a));
  mudou só a regra de `denuncia.decisor_id`, nulo apenas na pendente.
- Os blocos Mermaid alterados (o diagrama do Visitante em `casos-de-uso.md`; os diagramas de
  DTOs, controllers, services e repositories de `classes.md`; `er.md`; UC-03, UC-08, UC-10, UC-11,
  UC-18, UC-34, UC-36, UC-37, UC-39, UC-40, UC-41, UC-42 e a seção 3 do trecho comum) foram
  conferidos só pela leitura da sintaxe; a renderização é conferida no GitHub, no PR.
- A conferir na documentação oficial da biblioteca antes do código: `spring.task.execution.pool.*` e a política de descarte
  do executor (RS-36); o desfazer da transação quando o `decidir` captura a exceção do `remover`
  da mesma transação e lança `ConflitoException` (CA-14); o perfil ativo pelo `Environment` (trava
  do RS-29); `envDir`, `envPrefix` e `import.meta.env` do Vite (RS-27, RF-32); o estado do
  `navigate` e o `createMemoryRouter` + `RouterProvider` dos testes que montam `useBlocker`
  (formulários; o `App` cria o roteador no componente e os demais continuam com `MemoryRouter`) (RF-06 / CA-8, RF-29 / CA-9);
  o `replace` do `setSearchParams` (RNF-10 / CA-12, página além da última). Já conferido: o `useBlocker` exige roteador de dados, e por isso o PR 4 migra o `App` de
  `<BrowserRouter>` para `createBrowserRouter` + `RouterProvider`; `useSearchParams` funciona nos
  dois modos (RF-15 / CA-10, RF-06 / CA-8).
- 2ª rodada do portão de qualidade: entrou o RF-15 / CA-11 (cidade aplicada só por "Buscar", `Enter` ou
  sugestão), com linha nesta matriz. São 238 critérios: os 222 dos RF (153 essenciais, 56
  importantes e 13 desejáveis) e os 16 dos RNF; a distribuição por fatia soma 238, com a fatia 4
  em 51. Mudaram os textos de RF-06 / CA-7 (mensagem com rascunho), RF-29 / CA-2 (link "Ajuda"),
  RF-31 / CA-1, CA-9 e CA-11, RF-32 (quatro casos) e RNF-10 / CA-12 (foco em "Página N de M" e
  página além da última). Entrou no contrato do frontend `SessaoProvider.temRascunho` (a
  aprovar); nenhum endpoint nem método do backend mudou. `casos-de-uso.md` e esta matriz têm o
  mesmo mapeamento RF↔UC: UC-03 cobre RF-01 e RF-03 (login depois do cadastro) e UC-08 e UC-18
  entram em RF-31.
- 3ª rodada do portão de qualidade: o UC-42 fica mapeado **só ao RF-32** (decisão do usuário). Os links "Ajuda"
  de outras telas (login depois do cadastro, "Minha organização", mensagem depois do pedido de
  redefinição) são links de entrada da página, sem RF próprio no UC-42: RF-01 / CA-14 e RF-03 /
  CA-10 citam UC-03, e RF-29 / CA-2 cita UC-36; UC-01, UC-02, UC-03, UC-13 e UC-36 não listam o
  RF-32, como os cabeçalhos deles. Entraram também: a cidade aplicada pela escolha de categoria ou
  público e o campo vazio (RF-15 / CA-11); a página além da última pela leitura normal do
  endereço, com exatamente 2 chamadas (RNF-10 / CA-12); o descarte do rascunho no
  `SessaoProvider.entrar` (RS-07); o `SessaoProvider`, a `Navbar` e o `Footer` dentro do
  `RouterProvider`, no layout da rota raiz, e o `createMemoryRouter` só nos testes com
  `useBlocker`; "A lista foi atualizada." só depois do 200 da nova leitura (RF-31 / CA-11); a
  observação da denúncia nunca nas `RETIRADA`; o teste do token de outro tamanho (RS-37). Nenhum
  endpoint nem assinatura do backend mudou.
- Perguntas em aberto: nenhuma; as três desta revisão estão em [Perguntas desta revisão, já resolvidas](#perguntas-desta-revisão-já-resolvidas).

PR de senhas, em 2026-12-02:

- São 32 RF, 10 RNF, 47 RS e 42 casos de uso. Os critérios de aceitação são 251: os 234 dos RF
  (160 essenciais, 61 importantes e 13 desejáveis, sem RF-31 / CA-4 a CA-6) e os 17 dos RNF (5 do
  RNF-09 e 12 do RNF-10). Entraram 13 linhas de critério e as do RS-46 e do RS-47; mudaram 7
  linhas de critério e as de RS-01, RS-02, RS-03, RS-17, RS-29 e RS-32. A distribuição por fatia,
  em [`05-arquitetura.md`](05-arquitetura.md#backlog-de-fatias-verticais), soma 251: 22 (fatia
  1), 5, 4, 1 (PR do nome, da identidade visual e do logo), 8 (PR de senhas), 21 (PR 4), 26 (2),
  12 (3), 51 (4), 44 (5), 45 (6), 11 (desejável) e RF-10 / CA-5, conferência manual.
- Nenhum caso de uso novo; todo RF continua com caso de uso e todo caso de uso com arquivo de
  sequência. Os 6 arquivos alterados (UC-01, UC-02, UC-03, UC-07, UC-08 e UC-37) estão no
  [índice de `sequencia/`](04-uml/sequencia/README.md#o-que-o-pr-de-senhas-mudou).
- Os endpoints continuam 35 nas fatias e 39 com os do RF-31, e as operações públicas, os 12 pares
  do RS-09: a consulta de senha vazada não foi desenhada (pergunta 1, adiada pelo usuário para a
  fatia 6).
- Métodos: `SenhaValidaValidator.conferivel(String senha) boolean` aparece com a mesma grafia em
  `classes.md`, em UC-03, UC-07 e UC-08 e nesta matriz; `RedefinicaoSenhaResponse` e
  `senhaIgualAnterior`, em `classes.md`, UC-37, UC-03, no diagrama 6 de `atividades.md`, em
  `05-arquitetura.md` e nesta matriz. As funções de `src/regraDaSenha.js`, o `RegrasDaSenha` e a
  prop `aviso` do `FormField` têm a mesma grafia em `classes.md`, nos diagramas e em
  `05-arquitetura.md`. Nenhum método de repository mudou.
- `er.md` não mudou: `usuario.senha` guarda o hash BCrypt de 60 caracteres, igual com custo 10 ou 12.
- Os blocos Mermaid alterados (UC-01, diagramas 1 e 2; UC-02; UC-03; UC-07; UC-08; UC-37; os
  diagramas de DTOs, controllers, services e segurança de `classes.md`; os diagramas 1 e 6 de
  `atividades.md`) foram conferidos só pela leitura da sintaxe, sem `;` nas mensagens; a
  renderização é conferida no GitHub, no PR.
- Na aprovação (2026-12-02), a composição ganhou maiúscula e minúscula: mudaram textos e
  exemplos em UC-01 (os dois diagramas), UC-02, UC-03, UC-07 e UC-37, em `classes.md`, no
  diagrama 1 de `atividades.md`, em `05-arquitetura.md` e nas linhas desta matriz listadas na
  [seção própria](#o-que-o-pr-de-senhas-mudou-nos-diagramas); nenhuma assinatura, endpoint ou
  tabela mudou. Nos blocos Mermaid, só o texto de mensagens e notas (sem `;`).
- Perguntas em aberto: nenhuma para este PR. A da senha vazada foi adiada pelo usuário para a
  fatia 6, e a do `.env.example` é do código ([O que o PR de senhas mudou](#o-que-o-pr-de-senhas-mudou-nos-diagramas)).

**Teste do PR de senhas pelo usuário (2026-12-02):**

- Todo RF tem caso de uso: o RF-01 / CA-20 é do UC-01 (diagrama 2). Todo caso de uso tem arquivo
  de sequência; a consulta de senha vazada não é caso de uso novo: é o diagrama 3 do UC-01, e UC-02,
  UC-07 e UC-37 o citam.
- Todo método citado em sequência existe em `classes.md` com a mesma assinatura:
  `AuthController.consultarVazamento(request)` e `VazamentoSenhaService.consultarVazamento(request)`
  (UC-01, diagrama 3; `classes.md`, controllers e "Consulta de senha vazada"), com o mesmo nome no
  controller e no service; `authService.consultarVazamento(dados)` com `post("/api/auth/senha/vazamento", dados)`
  (UC-01, UC-02, UC-07, UC-37; tabela de serviços de `classes.md`; chamadas de `05-arquitetura.md`);
  `avisoDaSenha(senha)`, `dadosPessoais(nome, email)`, `motivoDaForca(feedback, sequence)`, `textoDaForca(nota)`,
  as props `dadosPessoais`, `confirmacao` e `sucesso` (diagramas, "Regra da senha no frontend" e
  componentes de `classes.md`, `05-arquitetura.md`). `DICA_DA_SENHA` não aparece mais em diagrama,
  tabela de tela nem página de `classes.md`, salvo no registro histórico do PR de senhas.
- A rota `POST /api/auth/senha/vazamento` tem a mesma grafia em UC-01, UC-02, UC-07, UC-37,
  `sequencia/README.md`, `classes.md` (rotas e `SecurityConfig`), `05-arquitetura.md` (endpoint
  40) e nesta matriz; as operações públicas são 13 pares em `classes.md`, `05-arquitetura.md` e no
  RS-09; os endpoints, 36 nas fatias e 40 com os do RF-31.
- O RS-08 (403 sem CSRF) e o RS-09 (operação pública, sem 401) aparecem como ramos e nota no
  diagrama 3 do UC-01; não há 401, 404 nem 409 nessa operação, e o diagrama diz por quê.
- `er.md` não mudou: a consulta não lê nem grava o banco, e o diagrama 3 não tem repository.
- Os 252 critérios somam 22 + 5 + 4 + 1 + 10 + 21 + 26 + 12 + 51 + 44 + 44 + 11 + 1 (RF-10 /
  CA-5, manual), como em `05-arquitetura.md`.
- Os blocos Mermaid alterados (UC-01, diagramas 1 a 3; UC-03; UC-07; UC-37; os diagramas de DTOs,
  controllers e o novo do `VazamentoSenhaService` em `classes.md`; o diagrama de camadas de
  `05-arquitetura.md`) foram conferidos só pela leitura da sintaxe, sem `;` nas mensagens; a
  renderização é conferida no GitHub, no PR.
- Pergunta em aberto fora destes documentos: a PS-15 de `03-seguranca.md` (aviso de senha longa na
  "Senha atual") segue aberta lá, mas `02-requisitos.md` já o pede em RF-05 / CA-9 e RF-27 / CA-8, e
  os diagramas seguem os requisitos.

**Consulta na pausa (PS-16, 2026-12-02):**

- Nenhum RF, RS, caso de uso ou endpoint novo: 252 critérios, 47 RS, 42 casos de uso e 36
  endpoints nas fatias (40 com os do RF-31). Todo RF continua com caso de uso, e todo caso de uso
  com arquivo de sequência. Mudaram UC-01 (diagramas 2 e 3 e a tabela "Na tela"), UC-02, UC-07 e
  UC-37, listados no [índice de `sequencia/`](04-uml/sequencia/README.md#o-que-o-pr-de-senhas-mudou).
- `useConsultaDeVazamento(senha)`, `consultarAoSair()`, `vazada`, `balao`, `AVISO_DE_SENHA_VAZADA`
  e a prop `vazada` do `RegrasDaSenha` têm a mesma grafia em UC-01, UC-02, UC-07, UC-37,
  `sequencia/README.md`, `classes.md`, `05-arquitetura.md` e nesta matriz. Nos diagramas, a chamada
  `post("/api/auth/senha/vazamento", dados)` sai do participante `useConsultaDeVazamento`, não da
  página (UC-01, UC-07, UC-37; no UC-02, uma nota), como em `classes.md`, que diz que o
  `authService.consultarVazamento(dados)` é chamado só pelo hook. `senhaVazada` e `senhaDoCampo`
  só aparecem como removidos ou no registro histórico.
- O título do diagrama 3 do UC-01 mudou para "consulta de senha vazada na pausa e ao sair de
  "Senha"", e os dois links para ele (`classes.md` e `05-arquitetura.md`) usam a âncora nova.
- O RS-08 (403 sem CSRF) e o RS-09 (operação pública, sem 401) continuam ramos e nota do diagrama
  3; o backend não mudou, e o diagrama não tem 404 nem 409. `er.md` não mudou.
- Os testes renomeados e novos do RS-46 e do RS-47 têm o texto da "Verificação" de
  `03-seguranca.md`, nas linhas de RF-01 / CA-19, RF-03 / CA-8, RF-05 / CA-9 e CA-10, RF-29 /
  CA-11 e CA-12, RS-46 e RS-47 e em `05-arquitetura.md` (fatias 2 e 6). O RR-20 e o RR-21 estão
  na [tabela dos riscos aceitos](#riscos-aceitos-que-os-diagramas-limitam).
- Os blocos Mermaid alterados (UC-01, diagramas 1 a 3; UC-02; UC-07; UC-37; o diagrama de camadas
  de `05-arquitetura.md`, com o nó do hook) foram conferidos só pela leitura da sintaxe, sem `;`
  nem `#` nas mensagens; a renderização é conferida no GitHub, no PR.

**Falha da consulta (PS-17, 2026-12-02):**

- Nenhum RF, RS, caso de uso nem endpoint novos; as contagens continuam as da PS-16. Mudaram
  UC-01 (diagrama 3, a tabela de respostas e a tabela "Na tela"), UC-02, UC-07 e UC-37, listados
  no [índice de `sequencia/`](04-uml/sequencia/README.md#o-que-o-pr-de-senhas-mudou).
- `ConsultaDeVazamentoIndisponivelException` e `tratarConsultaDeVazamentoIndisponivel`, citados no
  diagrama 3 do UC-01, existem em `classes.md` com a mesma grafia (diagrama de "Segurança,
  inicialização e erros", tabela "Exceção e resposta" e diagrama do `VazamentoSenhaService`), em
  `05-arquitetura.md` (endpoint 40, estrutura de pastas e PR de senhas) e nesta matriz. A
  assinatura de `AuthController.consultarVazamento` e de `VazamentoSenhaService.consultarVazamento`
  não mudou.
- `resultados`, `tentativas` e `pendentes` têm a mesma grafia em UC-01, UC-07, UC-37,
  `classes.md`, `05-arquitetura.md` e nesta matriz; o UC-02 remete ao UC-01. Nenhum ramo de
  diagrama diz mais que a falha fica guardada como "não vazada"; isso só aparece como registro
  histórico.
- O teste (e) do RS-47 tem o nome da "Verificação" de `03-seguranca.md` nas linhas de RF-01 /
  CA-19 e RS-47; o RR-21 está como aceito na tabela dos riscos aceitos. Os testes de backend
  renomeados para o 503 têm os mesmos nomes aqui, na "Verificação" de `03-seguranca.md` e no
  código.
- Os blocos Mermaid alterados (UC-01, diagrama 3; UC-07; UC-37; em `classes.md`, o de "Segurança,
  inicialização e erros" e o do `VazamentoSenhaService`) foram conferidos só pela leitura da
  sintaxe, sem `;` nem `#` nas mensagens; a renderização é conferida no GitHub, no PR.

**Fatia 2 (2026-12-03):**

- Nenhum RF, RS, caso de uso nem endpoint novos: 47 RS, 42 casos de uso e 36 endpoints nas fatias
  (40 com os do RF-31). Os critérios passaram de 252 a 260: 6 novos nesta fatia (RF-04 / CA-11 e
  CA-12, RF-06 / CA-9, RF-08 / CA-12 e RNF-10 / CA-14 e CA-15) e 2 que o PR 4 criou em `02-requisitos.md`
  sem entrar na soma (RF-01 / CA-21 e RNF-10 / CA-13). Somam 22 + 5 + 4 + 1 + 10 + 24 + 33 + 12 +
  51 + 44 + 42 + 11 + 1 (RF-10 / CA-5), como em `05-arquitetura.md`. A recontagem também corrigiu a
  fatia de dois critérios que o usuário tirou da fatia 6 em 2026-12-02 e que continuavam somados
  nela: RF-01 / CA-14 conta no PR 4 (24, com os dois que ele criou) e RF-03 / CA-10 na fatia 2 (33,
  com os seis novos), e a fatia 6 fica com 42; as linhas desta matriz já os traziam na fatia
  certa. Todo RF continua com caso de uso, e todo caso de uso com arquivo de sequência; `er.md` não
  mudou.
- `LinkValidoValidator.isValid(String link, ConstraintValidatorContext context)`, `@LinkValido`,
  `completarLink(valor)`, `validarLink(valor)`, `src/link.js` e `state.telaProtegida` têm a mesma
  grafia em `classes.md`, em UC-02, UC-03, UC-14, UC-15, UC-17, no trecho comum, em
  `sequencia/README.md`, em `05-arquitetura.md` e nesta matriz. Nenhum método de controller,
  service ou repository citado nos diagramas mudou de assinatura.
- A mensagem única de recusa do link, de antes da fatia 2, não aparece mais em nenhum diagrama nem
  nesta matriz: fica só como registro histórico em `02-requisitos.md` (regra "Link") e em
  `03-seguranca.md`. As duas mensagens novas têm o mesmo texto em `02-requisitos.md`,
  `03-seguranca.md`, `classes.md`, UC-02, UC-14, UC-15, UC-17 e `sequencia/README.md`.
- O RS-21 e o RS-17 continuam ramos dos diagramas: o 400 do `LinkValidoValidator` (para quem chama
  a API sem a tela) e o ramo "link recusado na tela". Os ramos 401, 403, 404 e 409 de UC-02, UC-14,
  UC-15 e UC-17 não mudaram. Os testes do RS-21 têm o texto da "Verificação" de `03-seguranca.md`
  nas linhas de RF-03 / CA-3, RF-11 / CA-5 e RS-21.
- Os blocos Mermaid alterados (UC-02, UC-03, UC-14, UC-15, UC-17, UC-35, a seção 3 do trecho comum
  e, em `classes.md`, o de "Segurança, inicialização e erros") foram conferidos só pela leitura da
  sintaxe: `alt`, `opt` e `end` em mesmo número e nenhum `;` nem `#` nas mensagens (saíram os dois
  `;` que o PR 4 tinha deixado, na nota inicial do UC-03 e na seção 3 do trecho comum); a
  renderização é conferida no GitHub, no PR.
- Corrigido nesta conferência: o índice de `sequencia/` dizia 35 endpoints nas fatias (39 com o
  RF-31), sem o da consulta de senha vazada; agora diz 36 (40), como `classes.md` e
  `05-arquitetura.md`. O UC-14 e o UC-17 passaram a citar o RS-17 no cabeçalho, como a linha do
  RS-17 desta matriz já dizia.
- Decisões que chegaram no mesmo dia, depois da primeira conferência, e já estão nos diagramas e
  nesta matriz: a LK-4 (decisão do usuário: o endereço com `@` antes da primeira `/` depois de
  `https://` é recusado pelo `LinkValidoValidator` e pelo `validarLink`, e o `completarLink` não
  completa `maria@exemplo.org`; a regra "Link" de `02-requisitos.md` já o diz); o `<title>`
  estático de `index.html` sai, porque o React 19 acrescenta o do componente sem tirar o que já
  está no `<head>` (documentação do React, conferida no Context7); e quatro detalhes de tela: as
  mensagens do login somem em qualquer erro do envio, os títulos "Carregando · Tsugira", "Sem
  permissão · Tsugira" e "Em breve · Tsugira", o prefixo "Erro: " só depois do envio recusado, e o
  botão "Ver descrição completa" a partir de 161 caracteres. Os valores com `@` dos testes do
  RS-21 são os da "Verificação" de `03-seguranca.md`, já revista: no Controller,
  `https://www.gov.br@site-falso.example`; no Componente, ele e `maria@exemplo.org`. Depois da
  primeira `/`, o `@` continua aceito (`https://exemplo.org/contato?email=a@b`).
- Aviso passageiro (RNF-10 / CA-15, decisão do usuário no mesmo dia): `Toast({ aoFechar, children })`
  tem a mesma grafia em `classes.md` (tabela do RNF-10, as três páginas e o resumo da fatia 2), em
  UC-04, UC-14, UC-26, UC-27, em `sequencia/README.md`, em `05-arquitetura.md` e nesta matriz; as
  cinco mensagens ("Você saiu da sua conta.", "Dados atualizados.", "Dados enviados para nova
  análise.", "Organização aprovada." e "Organização rejeitada.") têm o mesmo texto nos diagramas e
  nas linhas de teste. As duas últimas não estão em `02-requisitos.md`, que só diz "o resultado de
  aprovar ou rejeitar uma organização": são texto de tela, decidido nesta fatia. Os blocos Mermaid
  de UC-04, UC-14, UC-26 e UC-27 mudaram só no texto de uma mensagem cada (duas no UC-14), sem `;`
  nem `#` e sem mexer em `alt`, `opt` ou `end`. O `Table` saiu da lista de componentes da fatia 2
  em `05-arquitetura.md`; continua nas listas gerais de componentes de `classes.md` e de
  `05-arquitetura.md`, sem fatia que o crie, até uma lista das fatias 3 a 6 precisar dele.
- Falha ao sair (RF-04 / CA-12, decisão do usuário no mesmo dia): nenhum RF, RS, caso de uso,
  endpoint nem método público novo; o critério é o 260º e conta na fatia 2 (33). `sair()`,
  `authService.sair()`, `post("/api/auth/logout")`, `POST /api/auth/logout`, `logout()` e
  `cookieDeEncerramento()` têm a mesma grafia nos dois diagramas do UC-04, em `classes.md` e nesta
  matriz, e o `navigate` da nova tentativa tem o mesmo texto no UC-04 (diagrama 2), em `classes.md`
  (linha `Navbar` e resumo da fatia 2) e na tabela acima. O texto "Não foi possível sair agora.
  Verifique sua conexão e tente de novo." é o de `02-requisitos.md`. A frase "a falha é ignorada,
  como em `sair()`" saiu do UC-03: a falha de `authService.sair()` só é ignorada no `entrar`. O
  RS-08 continua como ramo do UC-04 (403 sem o token CSRF), agora junto das outras falhas do
  pedido, porque a tela trata as três do mesmo jeito. Os dois blocos Mermaid do UC-04 foram
  conferidos só pela leitura da sintaxe: no diagrama 1, dois `alt` e um `opt` com três `end`; no
  diagrama 2, dois `alt` com dois `end`; nenhum `;` nem `#` nas mensagens; a renderização é
  conferida no GitHub, no PR.

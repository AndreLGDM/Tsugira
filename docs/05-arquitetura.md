# 05 — Arquitetura

> **Situação:** escrito na Fase 4 (2026-12-01); aguarda a aprovação do usuário. A primeira
> migração do Flyway e o `.env.example` são da etapa de banco de dados, a partir deste documento. Em
> 2026-12-02, no PR do nome ([ADR-028](decisoes/ADR-028-nome-tsugira.md)), entraram a rota
> `/sobre-o-nome`, a `SobreONomePage` e a linha do RF-28 no backlog. No PR da identidade visual,
> no mesmo dia, entraram os componentes `Marca` e `FraseDestaque`, a regra de movimento reduzido
> e a linha do RNF-09 no backlog. No PR do logo, ainda no mesmo dia, entrou a linha do
> RF-01 / CA-9 no backlog. No **PR de planejamento das lacunas** (2026-12-02, só documentos)
> entraram as telas, as classes e os endpoints de RF-29 a RF-31 e do RNF-10, a dependência
> `spring-boot-starter-mail`, as variáveis de SMTP, as migrações V3 a V5 e, no backlog, o PR de
> senhas, o PR 4 e o item desejável depois da fatia 6. Nas **correções do portão de qualidade** do mesmo PR
> entraram a página "Ajuda" (RF-32, `AjudaPage`, rota `/ajuda`, variável `CONTATO_EMAIL` levada ao
> frontend no build, passo do CI do RS-27), o rascunho guardado na sessão vencida (RF-06 / CA-8), a
> busca e as listas com a página no endereço (RF-15 / CA-10), o executor do RS-36 (2 threads, fila
> de 100, descarte) e, no RF-31, a consulta "já denunciou" (`GET /api/denuncias/minha`); saiu o
> arquivamento das denúncias pela organização (RS-45). Nada disso existe no código ainda. No **PR
> de senhas** (2026-12-02, documentos), a seção do [PR de senhas](#pr-de-senhas-antes-do-pr-4) foi
> reescrita com o escopo novo (regra revista da senha, BCrypt de custo 12, lista de regras, medidor,
> avisos, bloqueio de copiar e recortar), entraram o componente `RegrasDaSenha`, o módulo
> `src/regraDaSenha.js` e a dependência do medidor (`@zxcvbn-ts/*`, ADR-032), as fatias 2 e 6
> ganharam os critérios novos e a contagem passou a 251 critérios. Depois do **teste do PR de
> senhas pelo usuário** (2026-12-02, no mesmo PR), entraram o endpoint
> `POST /api/auth/senha/vazamento` (o 13º par público), o `VazamentoSenhaService` com o
> `RestClient` do Spring, a propriedade `tsugira.pwned-passwords.url` e o quarto pacote do
> medidor (`@zxcvbn-ts/language-en`); a consulta de senha vazada (RS-47) passou da fatia 6 para o
> PR de senhas, e a contagem, a 252 critérios. Com a **consulta na pausa da digitação** (PS-16, no
> mesmo PR), entrou o hook `src/useConsultaDeVazamento.js`, sem dependência nova; backend,
> endpoints e contagem não mudaram. Com a **falha da consulta** (PS-17, no mesmo PR), o hook passou
> a permitir uma única nova tentativa depois de falha, e o endpoint 40 passou a responder 503 com o
> serviço externo fora do ar (`ConsultaDeVazamentoIndisponivelException`); a contagem não mudou.
> Na **fatia 2** (2026-12-03, decisões do usuário), o link passou a ser completado na tela, com
> duas mensagens de recusa ([ADR-034](decisoes/ADR-034-link-completado-na-tela.md): `src/link.js`
> e `LinkValidoValidator`, sem dependência nova), e entraram quatro critérios de tela (RF-04 /
> CA-11, RF-06 / CA-9, RF-08 / CA-12 e RNF-10 / CA-14); com os dois que o PR 4 criou sem contar
> (RF-01 / CA-21 e RNF-10 / CA-13), a contagem passou a 258 critérios, 31 deles na fatia 2. A
> recontagem também pôs RF-01 / CA-14 no PR 4 e RF-03 / CA-10 na fatia 2: os dois saíram da fatia 6
> em 2026-12-02 e ainda eram somados nela. No mesmo dia entrou o aviso passageiro (RNF-10 / CA-15,
> o componente `Toast`, sem dependência nova; RF-04 / CA-5 e RNF-10 / CA-4 revistos): eram 259
> critérios, 32 deles na fatia 2. Ainda no mesmo dia entrou o RF-04 / CA-12 (a saída que falha
> mantém a sessão e mostra o aviso de erro com "Tentar de novo", sem dependência nem endpoint
> novos): eram 260 critérios, 33 deles na fatia 2. O componente `Table`, previsto para a fatia 2, não foi criado: a
> tabela da lista de organizações é marcação da `AdminOrganizacoesPage`. Por fim, com a
> **aprovação com registro para auditoria** (decisão do usuário em 2026-12-03; RF-08 / CA-13 a
> CA-19, RS-15), entraram o endpoint 41 (`GET /api/organizacoes/{id}/decisoes`), a tela
> `HistoricoOrganizacaoPage`, a migração `V2_1` (coluna `decisao_organizacao.observacao` e tabela
> `decisao_conferencia`) e o corpo da aprovação, sem dependência nova: eram 267 critérios, 40 deles
> na fatia 2. Com os **cenários antecipados da fatia 2** (decisões do usuário em 2026-12-03 sobre
> os riscos de [`cenarios/fatia-2.md`](cenarios/fatia-2.md); RF-08 / CA-20 a CA-33, RS-15 revisto,
> RS-48), entraram o endpoint 42 (`GET /api/organizacoes/{id}/analise`), a versão na aprovação
> (409 quando os dados mudaram), a cópia dos dados em cada decisão, a data da edição do perfil, o
> prazo de 20 s no `apiClient` e a saída que só navega depois da resposta; a `V2_1` ganhou
> `organizacao.versao`, `organizacao.editado_em` e as cinco colunas da cópia. Sem dependência
> nova: eram 284 critérios, 57 deles na fatia 2. Na **fatia 3** (decisões do usuário em
> 2026-12-03 sobre os riscos de [`cenarios/fatia-3.md`](cenarios/fatia-3.md); RF-09 / CA-10 a
> CA-18, RS-49), entraram o histórico das categorias (tabela `decisao_categoria`, migração `V2_2`),
> a normalização do nome, o motivo ao renomear e ao remover e a remoção por
> `POST /api/categorias/{id}/remocao` (o endpoint 20 trocou de rota; `DELETE /api/categorias/{id}`
> deixou de existir). Sem dependência nova e sem endpoint a mais: eram 293 critérios, 21 deles na
> fatia 3. Ainda na fatia 3, **depois do teste do usuário** (2026-12-03; RF-09 / CA-19, novo, e
> CA-2, CA-6, CA-8, CA-13, CA-14, CA-16 e CA-18 revistos), o nome repetido passou a ser conferido
> por uma chave só de letras (`categoria.chave`, com o índice único `uk_categoria_chave`, na mesma
> `V2_2`), o 409 passou a trazer o nome da categoria que já existe e a janela de remover ganhou o
> texto novo e o botão destrutivo. Sem dependência nova e sem endpoint a mais: são **294
> critérios, 22 deles na fatia 3**.
>
> **Publicação de teste** (plano aprovado pelo usuário em 2026-12-05): a seção
> [Implantação](#implantação-publicação-de-teste) é nova, com o diagrama da hospedagem; a
> [Configuração](#configuração) ganhou as travas de ambiente do RS-29 e do RS-41, a da credencial
> do SMTP vazia (RS-27, RS-42; `MailConfig`) e a conta `ADMIN` única do RS-55; a migração `V4_2`; o endpoint 8 trocou de `GET /api/usuarios` para
> `POST /api/usuarios/busca`, com filtros e busca no corpo (RS-33); e `GET /api/indicadores`
> ganhou o campo `demonstracao`, que alimenta o aviso fixo do site de demonstração. Sem
> dependência nova, sem caso de uso e sem endpoint a mais. Ainda nela (pedido do usuário em
> 2026-12-05), o endpoint 21, `GET /api/oportunidades`, ganhou o parâmetro opcional `texto`, e a
> `BuscaPage`, o `?texto=` no endereço (RF-15 / CA-14 e CA-15).

Este documento diz **como o Tsugira é montado**: as camadas, onde fica cada classe, as versões
exatas de cada tecnologia, as variáveis de configuração, os 37 endpoints das fatias (41 com os
quatro do RF-31, desejável) e a ordem em que o sistema será construído. Ele não repete o contrato do código: classes, assinaturas e rotas estão
em [`04-uml/classes.md`](04-uml/classes.md), e o passo a passo de cada operação, em
[`04-uml/sequencia/`](04-uml/sequencia/README.md). Os requisitos vêm de
[`02-requisitos.md`](02-requisitos.md) e de [`03-seguranca.md`](03-seguranca.md).

## Visão em camadas

O navegador roda o frontend React; o backend é uma API Spring Boot; os dados ficam no MySQL. A
dependência corre sempre no mesmo sentido, de cima para baixo: página → serviço do frontend →
`apiClient` → cadeia de segurança → controller → service → repository → banco. Nenhuma camada
pula a seguinte: uma página nunca chama a rede direto, um controller nunca chama um repository,
e o banco só é alcançado pela API. Como o `SessaoProvider`, o hook `useConsultaDeVazamento` (PS-16)
fica entre as páginas e os serviços: as telas que definem senha o usam, e só ele chama
`authService.consultarVazamento`.

```mermaid
flowchart TB
    subgraph navegador["Navegador: frontend React (porta 5173 no desenvolvimento)"]
        direction TB
        paginas["pages: 22 telas, uma pasta por tela (23 com a AdminDenunciasPage, desejável)"]
        componentes["components: Navbar, Footer, Card, Button, Input, FormField, Modal, Alert, Toast, Pagination, ProtectedRoute, Marca, FraseDestaque, RegrasDaSenha"]
        sessao["SessaoProvider: quem está logado, só em memória"]
        consulta["useConsultaDeVazamento: consulta de senha vazada na pausa e ao sair do campo, mapa só em memória"]
        servicos["services: um arquivo por recurso"]
        cliente["services/apiClient.js: o único que fala com a rede"]
        paginas --> componentes
        paginas --> servicos
        paginas --> consulta
        sessao --> servicos
        consulta --> servicos
        servicos --> cliente
    end
    subgraph backend["Backend: API Spring Boot (porta 8080)"]
        direction TB
        cadeia["Cadeia de segurança: CORS, CSRF, CsrfCookieFilter, leitura da sessão, perfil por rota"]
        controller["controller: 7 controllers e o ApiExceptionHandler (8 com o DenunciaController, desejável)"]
        service["service: regras de negócio, dono do registro, transações, envio do link de redefinição"]
        repository["repository: 11 interfaces Spring Data JPA (12 com o DenunciaRepository, desejável)"]
        cadeia --> controller
        controller --> service
        service --> repository
    end
    banco[("MySQL 8.4: schemas tsugira_dev e tsugira_test, usuário tsugira_app")]
    flyway["Flyway: migrações V1 e V2; V2_1 na fatia 2; V2_2 na fatia 3; V3 e V3_1 na fatia 4; V4 e V4_1 na fatia 6; V5 a V5_2 com a cidade do IBGE (V6 com o RF-31)"]
    smtp["Servidor SMTP do ambiente, com TLS (fatia 6; no perfil dev, o console)"]
    pwned["Serviço Pwned Passwords, por HTTPS (PR de senhas)"]
    cliente -- "caminho relativo /api, pelo proxy do Vite, com o cookie tsugira_sessao e o cabeçalho X-XSRF-TOKEN" --> cadeia
    repository -- "JPA, só consultas parametrizadas" --> banco
    flyway -- "cria e versiona o schema" --> banco
    service -- "SmtpEmailSender: só o link de redefinição" --> smtp
    service -- "VazamentoSenhaService, pelo RestClient: só os 5 primeiros caracteres do SHA-1 da senha" --> pwned
```

O que cada camada faz, e o que ela não faz:

| Camada | Responsabilidade | Não faz |
|---|---|---|
| Páginas e componentes | exibem dados, espelham a validação dos formulários (RS-17) e escondem o que o perfil não pode ver | não decidem acesso: quem decide é o backend (RS-10) |
| `apiClient` | único ponto de rede: caminho relativo, credenciais, cabeçalho CSRF, erro no formato `status`, mensagem e `campos`; desde os cenários da fatia 2, prazo de 20 s por chamada (`AbortSignal.timeout(20000)`, do navegador), que vira a falha de rede, com `status` 0 (RNF-10 / CA-16) | não guarda nada no navegador (RS-07) |
| Cadeia de segurança | CORS de uma origem (RS-24), CSRF (RS-08), sessão pelo cookie (RS-05 a RS-07), lista fechada de operações públicas (RS-09), perfil por rota (RS-10) | não confere o dono do registro: isso é do service |
| Controller | recebe e valida o DTO (`@Valid`), chama o service e devolve o DTO de saída | não tem regra de negócio nem devolve entidade (RS-22) |
| Service | regras de negócio, dono do registro (RS-11), organização aprovada (RS-13), transações, ordem fixa das listagens (RS-26) | não recebe a requisição nem devolve `ResponseEntity` |
| Repository | consultas derivadas ou JPQL com parâmetros nomeados (RS-18) | não tem regra de negócio |
| MySQL | tabelas ligadas por chave estrangeira: seis na V1, sete com `decisao_conferencia` (fatia 2), oito com `decisao_categoria` (fatia 3), nove com `redefinicao_senha` (fatia 6), mais `municipio` (cidade do IBGE) e `denuncia` (desejável) ([`er.md`](04-uml/er.md)) | não é criado nem alterado pelo JPA, que só valida o schema |

O caminho de uma requisição dentro da cadeia de segurança, com todas as respostas 401 e 403, está
em [`transversal-cadeia-de-seguranca.md`](04-uml/sequencia/transversal-cadeia-de-seguranca.md).

## Estrutura de pastas

### Backend

Pacotes por camada, sob `br.com.tsugira`. Os nomes dos pacotes `service` e `controller` não são
arbitrários: é sobre eles que o JaCoCo exige 80% de linhas cobertas. Todas as classes abaixo
existem em [`classes.md`](04-uml/classes.md); nenhuma foi criada aqui.

```
backend/
├── pom.xml
├── Dockerfile                      # publicação de teste: imagem da API (RS-53)
├── .dockerignore                   # publicação de teste: sem target/ nem .env na imagem
└── src/
    ├── main/java/br/com/tsugira/
    │   ├── TsugiraApplication.java   # classe principal; declara o bean Clock (America/Sao_Paulo)
    │   ├── config/                 # SecurityConfig, CookieTokenResolver, UsuarioJwtConverter,
    │   │                           # CsrfCookieFilter, AdminInicializador, DemoInicializador
    │   ├── controller/             # AuthController, UsuarioController, OrganizacaoController,
    │   │                           # CategoriaController, OportunidadeController,
    │   │                           # InscricaoController, IndicadorController, ApiExceptionHandler;
    │   │                           # DenunciaController (desejável)
    │   ├── service/                # UsuarioService, OrganizacaoService, CategoriaService,
    │   │                           # OportunidadeService, InscricaoService, AuthService,
    │   │                           # TokenService, TentativaLoginService, UsuarioDetailsService;
    │   │                           # na fatia 6, RedefinicaoSenhaService, LinkRedefinicaoService,
    │   │                           # LimiteRedefinicaoService, EmailSender, ConsoleEmailSender,
    │   │                           # SmtpEmailSender; no PR de senhas, VazamentoSenhaService;
    │   │                           # na fatia 4, TextoNormalizado (normalização e chaves, RS-16);
    │   │                           # na busca ampliada, SinonimosDaBusca (ADR-044);
    │   │                           # na cidade do IBGE, MunicipioService (RS-57, ADR-045);
    │   │                           # DenunciaService (desejável)
    │   ├── repository/             # as 11 interfaces (12 com o DenunciaRepository, desejável):
    │   │                           # UsuarioRepository, OrganizacaoRepository,
    │   │                           # DecisaoOrganizacaoRepository, CategoriaRepository,
    │   │                           # DecisaoCategoriaRepository (fatia 3),
    │   │                           # DecisaoOportunidadeRepository (fatia 4),
    │   │                           # OportunidadeRepository, InscricaoRepository;
    │   │                           # RedefinicaoSenhaRepository e DecisaoUsuarioRepository (fatia 6);
    │   │                           # MunicipioRepository (cidade do IBGE); e o record
    │   │                           # TermoDaBusca, parâmetro da busca (busca ampliada)
    │   ├── model/                  # as 11 entidades e as 10 enumerações (12 e 12 com o RF-31);
    │   │                           # a 7ª enumeração é ConferenciaAprovacao (fatia 2); na fatia 3,
    │   │                           # a entidade DecisaoCategoria e a enumeração AcaoCategoria;
    │   │                           # na fatia 4, DecisaoOportunidade e AcaoOportunidade;
    │   │                           # na fatia 6, RedefinicaoSenha, DecisaoUsuario e AcaoUsuario;
    │   │                           # na cidade do IBGE, a entidade Municipio (só leitura; RS-57)
    │   ├── dto/                    # os 20 records de entrada e os 17 de saída (22 e 19 com o RF-31);
    │   │                           # na fatia 4, RemocaoOportunidadeRequest e
    │   │                           # MinhaOportunidadeResponse;
    │   │                           # na fatia 2, AprovacaoRequest, DecisaoResponse,
    │   │                           # UltimaDecisaoResponse, AnaliseOrganizacaoResponse e
    │   │                           # NomeRepetidoResponse; na fatia 3,
    │   │                           # RenomeacaoCategoriaRequest e RemocaoCategoriaRequest;
    │   │                           # na publicação de teste, BuscaUsuariosRequest
    │   ├── validation/             # SenhaValida, SenhaValidaValidator, ValorDeEnum,
    │   │                           # ValorDeEnumValidator; na fatia 2, LinkValido e
    │   │                           # LinkValidoValidator (RS-21, ADR-034) e
    │   │                           # ValoresDeEnumValidator (RF-08 / CA-15)
    │   └── exception/              # CampoInvalidoException, NaoEncontradoException,
    │                               # ConflitoException, AcessoNegadoException,
    │                               # MuitasTentativasException,
    │                               # ConsultaDeVazamentoIndisponivelException
    ├── main/resources/
    │   ├── application.properties
    │   └── db/migration/           # V1 (as seis tabelas) e V2 (as seis categorias iniciais);
    │                               # V2_1 (fatia 2: observação, conferências e cópia dos dados
    │                               # da decisão; versão e data da edição da organização);
    │                               # V2_2 (fatia 3: histórico das categorias e chave do nome);
    │                               # V3 (fatia 4: local, início, datas e chave do título da
    │                               # oportunidade; histórico das remoções);
    │                               # V3_1 (fatia 4: versão da oportunidade);
    │                               # V4 e V4_1 (fatia 6); V4_2 (publicação de teste: autor
    │                               # opcional em decisao_usuario); V5, V5_1 e V5_2 (cidade
    │                               # do IBGE, ADR-045); planejada: V6 (desejável)
    └── test/java/br/com/tsugira/     # espelha os pacotes: <Classe>Test
```

`EmailSender` e as duas implementações ficam em `service/`, sem pacote próprio: são três tipos
pequenos, usados só pelo `LinkRedefinicaoService`
([ADR-029](decisoes/ADR-029-envio-de-email-atras-de-interface.md)), e assim entram na cobertura
exigida do pacote `service`.

### Frontend

`SessaoProvider.jsx` fica ao lado de `App.jsx` porque
não é componente reutilizável (ele chama os serviços) nem tela. Pelo mesmo motivo, o
`useConsultaDeVazamento.js` (PS-16) fica no mesmo nível: é um hook que chama o `authService` e é
usado por quatro telas. O `apiClient` usa o `fetch` do navegador: não há biblioteca de HTTP.

```
frontend/
├── index.html               # <title>Tsugira</title> até o React carregar; cada tela renderiza o seu, que o React 19 põe antes (RF-28 / CA-1, RNF-10 / CA-14)
├── package.json
├── vite.config.js           # proxy de /api para http://localhost:8080, configuração do Vitest e,
│                            # no PR 4, envDir na raiz e envPrefix só CONTATO_ (RS-27)
├── eslint.config.js         # regras que o RS-07, o RS-20 e o RS-33 pedem
└── src/
    ├── main.jsx
    ├── App.jsx              # rotas (React Router); no PR 4, createBrowserRouter, o Layout da rota raiz e a rota *
    ├── SessaoProvider.jsx   # quem está logado, em memória; entrar (no PR 4, com buscarEu depois do login), sair,
    │                        # sessão expirada e rascunho (guardarRascunho, retomarRascunho, temRascunho); esquecer, na fatia 6
    ├── destinoSeguro.js     # PR 4: a única regra do destino depois do login (RS-43)
    ├── formatarData.js      # fatia 4: datas em dd/mm/aaaa e "às hh:mm" (RNF-10 / CA-5)
    ├── link.js              # fatia 2: completarLink e validarLink, a regra do link na tela (RS-21, ADR-034)
    ├── normalizarTexto.js   # fatia 4: normalizarTexto e contarPontos, movidas de regrasDaCategoria.js (RS-17)
    ├── textosDeLista.js     # PR 4: textos de tela das listas fixas (RNF-10 / CA-6)
    ├── regraDaSenha.js      # PR de senhas: avisos, regra, lista, força, motivo e dados pessoais da senha (RS-02, RS-17)
    ├── useConsultaDeVazamento.js # PR de senhas (PS-16): consulta de senha vazada na pausa de 500 ms e ao sair do campo, uma resposta por senha e uma única nova tentativa depois de falha (PS-17), com os mapas só na memória da tela (RS-47)
    ├── components/          # Navbar, Footer, Card, Button, Input, FormField, Modal,
    │                        # Alert, Pagination, ProtectedRoute, Marca, FraseDestaque,
    │                        # RegrasDaSenha (PR de senhas: lista de regras, medidor e motivo),
    │                        # Modal, AvisoDeSaida e CampoDataDeNascimento (PR 4),
    │                        # CampoDeDataEHora e LinkExterno (fatia 4),
    │                        # CampoDeCidade e AvisoDeCidade (cidade do IBGE, RS-57),
    │                        # RotaDeVisitante (acesso-e-ajuda: telas de acesso com sessão ativa, RS-43),
    │                        # Toast (fatia 2: aviso passageiro, RNF-10 / CA-15): uma
    │                        # pasta para cada um, com .jsx, .module.css e .test.jsx
    ├── pages/               # uma pasta por tela, com .jsx, .module.css e .test.jsx
    │   ├── SobreONomePage/  # exemplo: página estática do RF-28, sem serviço
    │   ├── AjudaPage/       # PR 4: página do RF-32, sem serviço; lê import.meta.env.CONTATO_EMAIL
    │   │                    # e, desde a etapa acesso-e-ajuda, o perfil de useSessao() (casos por perfil)
    │   └── NaoEncontradaPage/ # PR 4: a rota *, sem serviço (RNF-10 / CA-3)
    ├── services/            # apiClient.js, authService.js, usuarioService.js,
    │                        # organizacaoService.js, categoriaService.js,
    │                        # oportunidadeService.js, inscricaoService.js, indicadorService.js;
    │                        # municipioService.js (cidade do IBGE: lê o arquivo estático
    │                        # /municipios/{UF}.json, de frontend/public/municipios/, fora de /api);
    │                        # denunciaService.js (desejável)
    └── styles/              # variaveis.css (paleta, tipografia, espaçamentos, larguras),
                             # global.css (base, foco visível e movimento reduzido) e
                             # global.test.js; efeitos.module.css (classe .sublinhado, que
                             # Navbar e Footer usam por composes) e
                             # pagina-formulario.module.css (layout comum de LoginPage,
                             # CadastroCidadaoPage, ProtectedRoute e tela "em breve")
```

O contrato dos componentes que um requisito fixa (`Marca`, `FraseDestaque`, `Input`, `Button`,
`FormField` e, desde o planejamento das lacunas, `Navbar`, `Footer`, `Alert`, `Modal` e
`Pagination`; desde o PR de senhas, `RegrasDaSenha`; desde o PR 4, `AvisoDeSaida`,
`CampoDataDeNascimento` e o `Layout` de `App.jsx`) está em [`classes.md`](04-uml/classes.md#componentes-reutilizáveis).
`textosDeLista.js` (PR 4), `regraDaSenha.js` e, na fatia 4, `formatarData.js` têm teste ao lado
(`textosDeLista.test.js`, `regraDaSenha.test.js` e `formatarData.test.js`); a regra do `destinoSeguro.js` é comprovada
pelos testes do RS-43, em `LoginPage.test.jsx`, e o `useConsultaDeVazamento.js`, pelos testes de
tela do RS-47, em `CadastroCidadaoPage.test.jsx`, com o relógio simulado do Vitest. O contrato do
`regraDaSenha.js` está em [`classes.md`](04-uml/classes.md#regra-da-senha-no-frontend), e o do
hook, em [`classes.md`](04-uml/classes.md#consulta-de-senha-vazada-no-frontend). O `link.js`
(fatia 2) tem duas funções puras, `completarLink` e `validarLink`, sem biblioteca: usa o `URL` do
navegador. Como o `destinoSeguro.js`, é comprovado pelos testes de página, os do RS-21, em
`CadastroOrganizacaoPage.test.jsx`; o contrato está em
[`classes.md`](04-uml/classes.md#regra-do-link-no-frontend).

**Título da aba (RNF-10 / CA-14, fatia 2; revisto em 2026-12-05).** Cada página renderiza o
próprio `<title>`, que o React 19 leva ao `<head>`: "Nome da tela · Tsugira". O título nunca leva
prefixo de erro, nem depois de um envio recusado: a decisão do usuário de 2026-12-05 substituiu a
de 2026-12-03, e o erro é anunciado pelo foco no campo e pela mensagem ligada a ele (RNF-10 /
CA-13). A `HomePage` renderiza o título de RF-28 / CA-1, só "Tsugira", e o `App` não atribui
`document.title`. O `frontend/index.html` tem `<title>Tsugira</title>`, que vale até o React
carregar (na fatia 2, o `<title>` estático tinha saído): o React acrescenta o `<title>` da tela
ao `<head>` sem tirar o estático e o põe antes dele, e a aba mostra o da tela;
`frontend/src/indexHtml.test.js` confere que o arquivo tem um só `<title>`. O filho do `<title>`
é uma só string, um template literal. As telas sem `h1` próprio têm nome fixo:
"Carregando · Tsugira" e "Sem permissão · Tsugira", no `ProtectedRoute`, e "Em breve · Tsugira",
no marcador `emBreve` do `App.jsx`. Nenhuma biblioteca nova e nenhum componente novo; o contrato
está na [tabela do RNF-10](04-uml/classes.md#componentes-reutilizáveis) de `classes.md`.

**Aviso passageiro (RNF-10 / CA-15, fatia 2).** O sucesso que não pede ação ("Você saiu da sua
conta.", "Dados atualizados." e o resultado de aprovar ou
rejeitar uma organização) aparece no componente `Toast({ aoFechar, children })`: anunciado por
leitor de tela (`aria-live="polite"`), sem receber o foco, fechado sozinho no tempo calculado pelo
texto (2 s mais 1 s a cada 6 palavras, entre 3 e 6 s; eram sempre 5 s até os cenários da fatia 2)
ou pelo botão "Fechar aviso", com a contagem pausada enquanto o mouse está em cima ou o foco está
dentro dele. O resultado de navegação vai no contêiner abaixo do cabeçalho, e o de uma ação numa
lista ou num formulário é renderizado no lugar, junto da ação (prop `noLugar`). "Dados enviados
para nova análise." deixou de ser passageiro: é aviso fixo, com o foco (RF-07 / CA-3). A contagem é um temporizador do JavaScript e a barra que diminui é animação do CSS:
com movimento reduzido a barra não anima (regra global abaixo) e o aviso fecha do mesmo jeito. O
`Alert` continua para erros, avisos que exigem ação e as mensagens do login depois do cadastro.
Nenhuma biblioteca nova; o contrato está na
[tabela do RNF-10](04-uml/classes.md#componentes-reutilizáveis) de `classes.md`.

**Movimento reduzido (RNF-02).** Quem desliga o movimento é um só lugar, `styles/global.css`:
dentro de `@media (prefers-reduced-motion: reduce)`, `animation` e `transition` valem `none` para
`*`, `*::before` e `*::after` (os pseudo-elementos não são alcançados por `*` sozinho). Nenhum
`.module.css` repete a consulta `reduce`. O padrão é o elemento animado ter o estado final no
próprio seletor e o estado inicial só no `@keyframes`: assim o conteúdo aparece inteiro quando a
animação é desligada.

Um caso foge do padrão e é permitido: o que se revela por transição depois que o JavaScript marca
o elemento, como o revelar ao rolar da `SobreONomePage`
([UC-35](04-uml/sequencia/UC-35-consultar-sobre-o-nome.md#revelar-ao-rolar)). Nele, o módulo pode
declarar o estado inicial escondido, com duas condições, as duas obrigatórias:

- **só dentro de `@media (prefers-reduced-motion: no-preference)`:** o estado escondido existe
  apenas quando o movimento é permitido;
- **só sob o atributo de "pronto" que o JavaScript põe na raiz** (`data-pronto`), em seletor como
  `.pagina[data-pronto] .secao:not([data-visivel])`: se o JavaScript não chegou a observar o
  elemento, nada o esconde.

Assim, em navegador sem `IntersectionObserver` ou com `reduce`, nenhum seletor de estado escondido
vale, e o conteúdo aparece completo. Movimento que não esconde conteúdo (a transição do próprio
revelar, uma animação ligada à rolagem) também pode ficar dentro da consulta `no-preference`.
`styles/global.test.js` lê o texto de `global.css` e confere a regra geral;
`SobreONomePage.test.jsx` confere os atributos com e sem `IntersectionObserver`; o efeito na tela
é conferido na Fase 6, com a preferência emulada no navegador.

### Rotas do frontend

Caminhos do React Router de cada página de [`classes.md`](04-uml/classes.md#frontend-páginas-serviços-e-chamadas).
São endereços de tela, em português e sem acento; não se confundem com as rotas da API, que
começam todas por `/api`. As páginas com perfil ficam atrás do `ProtectedRoute`: sem sessão, ele
leva a `/entrar`; com o perfil errado, mostra o título "Sem permissão", com o foco, o texto "Esta página é de outro tipo de conta." e o link "Ir para a página inicial" (Fase 6)
(RF-06 / CA-6). Desde a etapa acesso-e-ajuda (2026-12-06), as quatro telas de acesso (`/entrar`,
`/cadastro`, `/cadastro/organizacao` e `/esqueci-minha-senha`) ficam dentro da `RotaDeVisitante`:
com sessão ativa, ela leva ao destino de retorno, conferido por `destinoSeguro`, ou à página
inicial, sem mostrar o formulário (RF-04 / CA-13, RS-43); `/nova-senha` fica fora dela e, com
sessão ativa, mostra o aviso de conta aberta
([UC-37](04-uml/sequencia/UC-37-redefinir-senha.md); RF-29 / CA-16).

| Página | Caminho | Quem acessa |
|---|---|---|
| `HomePage` | `/` | todos |
| `BuscaPage` | `/oportunidades`, com os filtros e a página na consulta (`?texto=&categoriaId=&publicoPrioritario=&pagina=`, fatia 4; `texto`, desde a publicação de teste; sem `cidade` desde a busca ampliada, ADR-044) | todos |
| `OportunidadeDetalhePage` | `/oportunidades/:id` | todos |
| `IndicadoresPage` | `/indicadores` | todos |
| `SobreONomePage` | `/sobre-o-nome` | todos |
| `CadastroCidadaoPage` | `/cadastro` | visitante |
| `CadastroOrganizacaoPage` | `/cadastro/organizacao` | visitante |
| `LoginPage` | `/entrar` | visitante |
| `MeusDadosPage` | `/meus-dados` | qualquer perfil |
| `MinhasInscricoesPage` | `/minhas-inscricoes` | `CIDADAO` |
| `MinhaOrganizacaoPage` | `/minha-organizacao` | `ORGANIZACAO` |
| `MinhasOportunidadesPage` | `/minhas-oportunidades` | `ORGANIZACAO` |
| `OportunidadeFormPage` | `/minhas-oportunidades/nova` e `/minhas-oportunidades/:id/editar` | `ORGANIZACAO` |
| `InscricoesOportunidadePage` | `/minhas-oportunidades/:id/inscricoes` | `ORGANIZACAO` |
| `AdminOrganizacoesPage` | `/admin/organizacoes`, com o filtro e a página na consulta (`?status=&pagina=`, já na fatia 2; sem `status`, o filtro é "Pendente", e "Todos" é `status=TODOS`, valor só da tela) | `ADMIN` |
| `HistoricoOrganizacaoPage` (fatia 2) | `/admin/organizacoes/:id/historico` | `ADMIN` |
| `AdminCategoriasPage` | `/admin/categorias` | `ADMIN` |
| `AdminUsuariosPage` | `/admin/usuarios` | `ADMIN` |
| `EsqueciSenhaPage` (fatia 6) | `/esqueci-minha-senha` | visitante |
| `NovaSenhaPage` (fatia 6) | `/nova-senha`, com o token só no fragmento (`#token=`) | visitante |
| `ComoFuncionaPage` (fatia 6) | `/como-funciona` | todos |
| `AjudaPage` (PR 4) | `/ajuda` | todos |
| `AdminDenunciasPage` (desejável) | `/admin/denuncias` | `ADMIN` |
| `NaoEncontradaPage` (PR 4) | `*`, qualquer caminho que não é de outra tela | todos |

Nenhum caminho de tela leva dado pessoal (RS-33): os filtros da busca são cidade, categoria e
público prioritário da oportunidade. O token da redefinição de senha vai no fragmento, que o
navegador não envia ao servidor, e a `NovaSenhaPage` o tira da barra de endereço antes de qualquer
chamada (RS-41). O destino de volta depois do login e o e-mail a preencher viajam no estado da
navegação do React Router, nunca no endereço; a `LoginPage` não lê destino da consulta nem do
fragmento (RS-33, RS-43).

**Página no endereço** (RF-15 / CA-10, RNF-10 / CA-12; regra no
[UC-10](04-uml/sequencia/UC-10-buscar-oportunidades.md)). Toda lista paginada guarda a página na
consulta como `pagina`, contada a partir de 1 (`?pagina=2`), e a busca guarda também os filtros:
o endereço é a fonte do estado, lido e escrito com `useSearchParams` do React Router (conferir na
documentação oficial da biblioteca). Mudar um filtro ou "Limpar filtros" volta à página 1; valor inválido na consulta é
ignorado (página 1, filtro vazio); página além da última mostra a última, com `pagina` trocado no
endereço sem entrada nova no histórico; voltar do navegador e abrir o endereço em outra aba mostram a
mesma lista. Vale para `BuscaPage` e `MinhasOportunidadesPage` (na fatia 4), para a
`AdminOrganizacoesPage` (o `?status=` e, desde os cenários antecipados, também a página, já na
fatia 2: RF-08 / CA-31 e CA-32) e, nascendo assim, para
`MinhasInscricoesPage`, `InscricoesOportunidadePage`, `AdminUsuariosPage` e `AdminDenunciasPage`.
A API não muda: a página converte `pagina` em `page` (`pagina - 1`).

## Versões fixadas

Levantadas em 2026-12-01, no Maven Central, no registro do npm e na máquina de desenvolvimento.
A razão de usar o Spring Boot 4.2, com o Jackson 3 e o Flyway que ele gerencia, está no
[ADR-020](decisoes/ADR-020-spring-boot-4-jackson-3-flyway-do-boot.md).

**Máquina e CI**

| Ferramenta | Versão |
|---|---|
| JDK | 23.0.1 na máquina e 21 no CI; o código compila no nível de linguagem 21 ([ADR-003](decisoes/ADR-003-java-nivel-21.md)) |
| Maven | 3.9.9 |
| Node.js e npm | 24.15.0 e 11.12.1 |
| MySQL | 8.4.9 na máquina (serviço `MySQL84`); imagem `mysql:8.4` no CI |
| GitHub CLI | 2.106.0 |
| gitleaks (CI) | v8.30.1, fixada |
| OSV-Scanner (CI) | v2.7.1, fixada |

**Backend.** O `pom.xml` herda de `spring-boot-starter-parent` **4.2.0** e não declara a versão
do que o Boot gerencia.

| Biblioteca | Versão | Quem fixa |
|---|---|---|
| Spring Boot | 4.2.0 | `pom.xml` (parent) |
| Spring Framework | 7.1.0 | Boot |
| Spring Security | 7.2.0 | Boot |
| Hibernate ORM | 7.4.15.Final | Boot |
| Jackson | 3.1.8 (pacotes `tools.jackson.*`) | Boot |
| Flyway | 12.11.0 (a do Boot, não a série 13) | Boot |
| MySQL Connector/J | 26.10.0 | Boot |
| Tomcat | 11.0.27 | Boot |
| JUnit Jupiter | 6.1.3 | Boot |
| Mockito | 5.24.0 | Boot |
| springdoc-openapi | 3.2.1 | `pom.xml` |
| JaCoCo (plugin do Maven) | 0.8.16 | `pom.xml` |

| Dependência do `pom.xml` | Para quê |
|---|---|
| `spring-boot-starter-webmvc` | API REST e Tomcat |
| `spring-boot-starter-data-jpa` | Spring Data JPA e Hibernate |
| `spring-boot-starter-validation` | Bean Validation |
| `spring-boot-starter-flyway` e `flyway-mysql` | migrações |
| `spring-boot-starter-security` | cadeia de segurança, BCrypt, CSRF, CORS |
| `spring-boot-starter-oauth2-resource-server` | emissão e validação do JWT pelo próprio Spring Security ([ADR-008](decisoes/ADR-008-autenticacao-jwt.md)); **não há biblioteca JWT de terceiros** |
| `mysql-connector-j` (escopo de execução) | driver do MySQL |
| `springdoc-openapi-starter-webmvc-ui` | contrato OpenAPI e interface do Swagger, os dois desligados fora do perfil `dev` ([ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md)) |
| `spring-boot-starter-mail` (fatia 6; versão do Boot) | envio do link de redefinição de senha por SMTP, com o `JavaMailSender`, só no `SmtpEmailSender` ([ADR-029](decisoes/ADR-029-envio-de-email-atras-de-interface.md), RS-42). Nenhum SDK de serviço de e-mail. **Conferir na documentação oficial da biblioteca antes do código:** as propriedades `spring.mail.*` que obrigam TLS e autenticação e como registrar o `SmtpEmailSender` sem `JavaMailSender` configurado |
| `spring-boot-starter-test`, `-webmvc-test`, `-security-test` e `-data-jpa-test` (escopo de teste) | JUnit, Mockito, MockMvc, apoio de teste do Spring Security e do JPA |

**Frontend**

| Pacote | Versão |
|---|---|
| `react` e `react-dom` | 19.3.1 |
| `react-router` | 8.5.3 |
| `vite` | 8.4.0 |
| `@vitejs/plugin-react` | 6.3.0 |
| `vitest` e `@vitest/coverage-v8` | 5.1.2 |
| `@testing-library/react` | 16.3.3 |
| `@testing-library/jest-dom` | 8.0.0 |
| `@testing-library/user-event` | 14.6.13 |
| `jsdom` | 31.0.1 |
| `eslint` | 10.16.0 |
| `@zxcvbn-ts/core` (PR de senhas; dependência de execução) | 4.3.0, a do `package.json` |
| `@zxcvbn-ts/language-common` (idem) | 4.2.0, a do `package.json` |
| `@zxcvbn-ts/language-pt-br` (idem) | 4.1.2, a do `package.json` |
| `@zxcvbn-ts/language-en` (idem; entra depois do teste do PR de senhas, PS-14) | a fixar na instalação, com a versão estável do registro do npm daquele dia, e registrada aqui no mesmo commit |

Os quatro pacotes `@zxcvbn-ts/*` são o medidor de força da senha, carregado só por `import()`
dinâmico dentro do `RegrasDaSenha` ([ADR-032](decisoes/ADR-032-medidor-de-forca-da-senha.md),
RS-46), e entram na conferência de dependências do RS-28 (`npm audit`). Nenhum outro pacote
`@zxcvbn-ts/*`: o `matcher-pwned` faz requisição do navegador e não entra. As palavras do português
sem acento são derivadas do dicionário pt-br no navegador, sem pacote nem arquivo novo (PS-14).

Biblioteca fora destas listas só entra com necessidade demonstrada e ADR (RS-28).

## Configuração

Toda configuração que muda de máquina para máquina vem de variável de ambiente, lida do arquivo
`.env` na raiz do repositório, que não vai para o git (RS-27). O `.env.example`, escrito na
etapa de banco de dados a partir desta tabela, traz só os nomes e exemplos evidentes. **Nenhum segredo tem
valor padrão no código.**

| Variável | Para quê | Sem ela | Requisito |
|---|---|---|---|
| `DB_URL` | endereço JDBC do schema `tsugira_dev` | o backend não inicia | RS-19 |
| `DB_TEST_URL` | endereço JDBC do schema `tsugira_test`, usado só pelos testes | os testes param no início, dizendo o motivo | RS-19 |
| `DB_USER` | usuário do banco: `tsugira_app`, nunca `root` | o backend não inicia | RS-19 |
| `DB_PASSWORD` | senha de `tsugira_app`, gerada pelo MySQL ao executar `db/criar-banco.sql` | o backend não inicia | RS-19, RS-27 |
| `JWT_SECRET` | chave que assina o token de sessão (HS256). O texto da variável é a chave, em UTF-8, e precisa ter **32 bytes ou mais** | o backend não inicia e diz o motivo sem mostrar o valor; o mesmo com chave curta | RS-05, RS-27 |
| `FRONTEND_ORIGEM` | a única origem aceita pelo CORS; no desenvolvimento, `http://localhost:5173`. Na fatia 6, é também a base fixa do link de redefinição (com `/nova-senha` e o fragmento `#token=`); fora do desenvolvimento, com `https`. **Publicação de teste (2026-12-05):** o `AdminInicializador` confere o formato (RS-41): em qualquer perfil, só a origem (esquema, servidor e, se houver, porta), sem caminho, barra no fim, `?`, `#` nem `usuário@`; fora do perfil `dev`, com `https`, ou com `http` só em servidor local (`localhost`, `127.0.0.1`, `[::1]`). Fora da regra, o backend não inicia, com "FRONTEND_ORIGEM deve ser só a origem do site, com https://, sem caminho nem barra no fim. Corrija FRONTEND_ORIGEM.", sem mostrar o valor (UC-33) | o backend não inicia | RS-24, RS-41 |
| `SMTP_HOST` e `SMTP_PORT` (fatia 6) | servidor de envio de e-mail, fora do perfil `dev` | o backend inicia, avisa uma vez e não envia e-mail; no perfil `dev`, o link vai para o console e as variáveis não são lidas | RS-42 |
| `SMTP_USER` e `SMTP_PASSWORD` (fatia 6) | credencial do SMTP; a senha é segredo. **Publicação de teste:** com `SMTP_HOST` e `ADMIN_EMAIL` preenchidos, `SMTP_USER` igual a `ADMIN_EMAIL` (os dois pela `Usuario.normalizarEmail`) impede o início, em qualquer perfil, com "SMTP_USER não pode ser igual a ADMIN_EMAIL. Troque SMTP_USER." (UC-33) | sem `SMTP_HOST`, o mesmo de `SMTP_HOST`. **Publicação de teste (`/gate`, 2026-12-05):** com `SMTP_HOST` preenchido, `SMTP_USER` ou `SMTP_PASSWORD` ausente ou vazia impede o início, com "SMTP_USER está ausente ou vazia. Defina SMTP_USER." ou "SMTP_PASSWORD está ausente ou vazia. Defina SMTP_PASSWORD.", sem mostrar valor nenhum; a recusa é do `MailConfig`, ao criar o bean de envio (bean de configuração, fora do contrato de classes) | RS-27, RS-29, RS-42 |
| `EMAIL_REMETENTE` (fatia 6) | endereço que aparece como remetente; na publicação, `Tsugira <endereço de SMTP_USER>`. **Publicação de teste:** com `SMTP_HOST` e `ADMIN_EMAIL` preenchidos, o endereço dela (o trecho entre `<` e `>`, quando há nome de exibição) igual a `ADMIN_EMAIL` impede o início, com "EMAIL_REMETENTE não pode ser igual a ADMIN_EMAIL. Troque EMAIL_REMETENTE." (UC-33) | o mesmo de `SMTP_HOST` | RS-29, RS-42 |
| `ADMIN_EMAIL` e `ADMIN_SENHA` | conta `ADMIN` criada na inicialização (UC-33); a senha segue a política do RS-02. **Publicação de teste (RS-55):** a cada inicialização com `ADMIN_EMAIL` preenchido, a conta desse e-mail fica como a única `ADMIN` ativa: a que estava desativada é reativada, e toda outra conta `ADMIN` ativa é desativada, com registro em `decisao_usuario`; se o e-mail for de uma conta que não é `ADMIN`, o backend não inicia. `ADMIN_SENHA` só é lida para criar a conta que não existe, e sai do painel depois da primeira subida | sem `ADMIN_EMAIL`, nenhuma conta é criada nem alterada, e o backend inicia; com `ADMIN_EMAIL` de conta que não existe e sem `ADMIN_SENHA`, o backend **não inicia**, com "ADMIN_EMAIL não tem conta. Defina ADMIN_SENHA para criar a conta." (PT-7); com a conta já criada, `ADMIN_SENHA` vazia é o normal | RS-29, RS-55 |
| `DEMO_ATIVA` | `true` liga a carga dos dados de demonstração (UC-34); não é segredo. **Publicação de teste:** o backend também a devolve no campo `demonstracao` de `GET /api/indicadores`, para o aviso fixo "Site de demonstração: as oportunidades são fictícias." (UC-12); o frontend **não** a lê no build | a carga fica desligada, que é o padrão, e o aviso não aparece | RS-09, RS-27, RS-29, RNF-08 |
| `DEMO_SENHA` | senha das contas de demonstração; só é lida quando `DEMO_ATIVA=true`, e segue o RS-02. **Publicação de teste:** com `DEMO_ATIVA=true`, em qualquer perfil, o backend não inicia se ela for igual a `ADMIN_SENHA` (quando preenchida) ou se conferir com a senha gravada da conta do `ADMIN_EMAIL`, com "DEMO_SENHA não pode ser igual à senha do ADMIN. Troque DEMO_SENHA.", sem mostrar senha nenhuma (UC-33) | com a carga ligada, o backend não inicia | RS-29 |
| `CONTATO_EMAIL` (PR 4; lida também pelo backend desde a fatia 6) | e-mail de contato da equipe na página "Ajuda" (RF-32, UC-42); **não é segredo** e é a única variável lida pelo **frontend**, no build do Vite (`import.meta.env.CONTATO_EMAIL`). **Fatia 6 (IN-5, decisão do usuário em 2026-12-04):** o backend também a lê, só no `AdminInicializador`, para conferir que ela **não é igual** a `ADMIN_EMAIL` (as duas pela `Usuario.normalizarEmail`). Deve ser uma caixa da equipe, não o e-mail pessoal de alguém nem o da conta `ADMIN` (RNF-04) | frontend: o build continua, e a página mostra o texto de reserva, sem link `mailto:` (RF-32 / CA-2). Backend: no perfil `dev`, inicia; fora dele, **não inicia**, com "Defina CONTATO_EMAIL."; igual a `ADMIN_EMAIL`, em qualquer perfil, não inicia, com "CONTATO_EMAIL não pode ser igual a ADMIN_EMAIL. Troque CONTATO_EMAIL.", sem mostrar os e-mails (UC-33). O `.env.example` e o job `backend` do CI passam a declará-la | RS-27, RS-29, RF-32 |

- **Não existe `ADMIN_DATA_NASCIMENTO`.** A conta `ADMIN` não tem data de nascimento
  ([ADR-017](decisoes/ADR-017-admin-sem-data-de-nascimento.md)); o nome só aparece naquele ADR,
  como alternativa recusada.
- **O que chega ao frontend** (PR 4, RS-27, PL-12). O frontend chama a API por caminho relativo, e
  o destino do proxy fica em `vite.config.js`. A única variável que ele lê é `CONTATO_EMAIL`, do
  mesmo `.env` da raiz: `vite.config.js` aponta `envDir` para a raiz do repositório (`'..'`) e
  define `envPrefix` só `'CONTATO_'`, nunca texto vazio nem prefixo de segredo (`DB_`, `JWT_`,
  `SMTP_`, `ADMIN_`, `DEMO_`); o `VITE_` padrão deixa de ser exposto, e nenhum `define` leva valor
  do ambiente ao código. Nenhuma variável com segredo começa com `CONTATO_`. O `.env.example`
  marca `CONTATO_EMAIL` como pública. Conferir na documentação oficial da biblioteca antes do código: `envDir`, `envPrefix`,
  `import.meta.env` e quais variáveis do processo o Vite também expõe.
- **Aviso do site de demonstração** (publicação de teste, 2026-12-05; decisão 6 de
  [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md); PT-12 de
  [`03-seguranca.md`](03-seguranca.md)). O sinal chega à tela **sem operação pública nova e sem
  prefixo novo no build**: `vite.config.js` não muda (`envPrefix` continua só `'CONTATO_'`), e o
  a lista pública do RS-09 não ganha par. `GET /api/indicadores`, que já é público, ganha o campo
  `demonstracao`, com o valor de `DEMO_ATIVA` do backend; o `Layout` de `App.jsx` chama essa
  operação ao carregar o site e, com o campo verdadeiro, mostra o aviso fixo em toda tela
  ([UC-12, diagrama 2](04-uml/sequencia/UC-12-ver-indicadores.md#2-aviso-de-demonstração)). O
  valor fica num lugar só, o ambiente do backend. O custo é uma chamada a mais por carga do site.
  A variável de build foi descartada: exigiria `DEMO_ATIVA` em `envPrefix`, um prefixo novo ao
  lado de `DEMO_SENHA`, e o valor em dois painéis.
- **Passo do CI do RS-27** (PR 4, job `frontend` de `.github/workflows/ci.yml`): "RS-27: o bundle
  de produção não contém segredo do `.env`". O passo cria na raiz um `.env` descartável com
  valores-sentinela evidentes para `JWT_SECRET`, `DB_PASSWORD`, `SMTP_PASSWORD`, `ADMIN_SENHA`,
  `DEMO_SENHA` e `CONTATO_EMAIL`, roda `npm run build` e procura em `frontend/dist`: o passo falha
  se aparecer qualquer nome ou valor-sentinela dos segredos, e também se **não** aparecer o valor
  de `CONTATO_EMAIL` (prova de que a busca olha o lugar certo). Usa só o shell do runner, sem ação
  nova de terceiros.
- **Executor do envio do link** (fatia 6, RS-36, PL-13). O trabalho de `LinkRedefinicaoService.enviar`
  (`@Async`) roda em um executor de **2 threads** com **fila de 100**, nunca ilimitada; com a fila
  cheia, o pedido novo é **descartado** pela política de descarte do próprio executor, e a
  resposta continua 202 com o mesmo corpo. **Desde a fatia 6**, o descarte escreve uma linha de log,
  sem e-mail nem IP (RS-33), por um `RejectedExecutionHandler` próprio num bean de configuração,
  fora do contrato de classes; o `LinkRedefinicaoService.enviar` captura qualquer exceção e escreve
  só o id da conta e o tipo do erro (nome simples da classe). Os números (núcleo 2, máximo 2, fila
  100) e a política de rejeição ficam no bean `taskExecutor` do `AsyncConfig`; a política não lança
  exceção, então a requisição nunca fica sabendo do descarte (correção do `/gate` da fatia 6, RS-36
  alinhado ao código). Sem threads virtuais para esse executor (com elas não há fila).
- **Demonstração e SMTP** (RS-29, RS-42, [ADR-041](decisoes/ADR-041-demonstracao-com-smtp-em-dominio-reservado.md),
  que tirou a trava da PL-13 em 2026-12-05). As contas de demonstração usam `example.com`, e o
  `SmtpEmailSender` descarta o envio para esse domínio. O perfil `dev` só inicia com
  `FRONTEND_ORIGEM` em `localhost`, `127.0.0.1` ou `[::1]`.
- **Como o backend lê o `.env`.** Por um recurso do próprio Spring Boot, sem biblioteca extra:
  `spring.config.import=optional:file:../.env[.properties]`. No CI não há `.env`, e as variáveis
  vêm do ambiente do job. O arquivo é lido como `.properties`: uma barra invertida no valor
  precisa ser dobrada. Este ponto não estava entre os 14 mecanismos conferidos e é confirmado na
  documentação oficial da biblioteca na primeira fatia.
- **Nos testes**, `JWT_SECRET` e `FRONTEND_ORIGEM` são definidos pelo próprio teste; a chave é
  gerada a cada execução, para não existir chave fixa no repositório (RS-27). As variáveis de
  SMTP não são usadas nos testes: o envio é substituído por um `EmailSender` simulado, que guarda
  o link para o teste ler (RS-37), e `EmailSenderInicializacaoTest` confere a escolha da
  implementação por perfil (RS-42).
- **O envio de e-mail sem TLS não acontece.** A configuração do SMTP exige TLS e autenticação; o
  `.env.example` traz só os nomes das cinco variáveis, sem servidor nem credencial de exemplo
  (RS-27, RS-42).
- **Trava do `tsugira_dev`.** O `.env` também é lido quando os testes rodam, e `tsugira_app` pode
  apagar tabelas nos dois schemas. Por isso `src/test/resources/application.properties` fixa
  `spring.datasource.url=${DB_TEST_URL}` e é o **único** lugar com
  `spring.flyway.clean-disabled=false`; o `application.properties` principal mantém o padrão
  (limpeza desligada). O teste "RS-19: os testes conectam ao schema tsugira_test" confere
  `SELECT DATABASE()` (RS-19).
- **Geração da chave.** Uma frase digitada tem pouca entropia: gere `JWT_SECRET` com, por
  exemplo, `[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Max 256 }))` no
  PowerShell ou `openssl rand -base64 48`.

Propriedades do `application.properties` que um requisito fixa:

| Propriedade | Valor | Requisito |
|---|---|---|
| `spring.datasource.url`, `.username` e `.password` | `${DB_URL}`, `${DB_USER}` e `${DB_PASSWORD}`, sem valor padrão | RS-19, RS-27 |
| `spring.jpa.hibernate.ddl-auto` | `validate`: o schema é só do Flyway | RNF-06 |
| `spring.jpa.open-in-view` (2026-12-05, depois da primeira subida) | `false`, escrito nos dois `application.properties` (principal e de teste) para não depender do padrão, que o Spring Boot avisa na subida. Sem efeito direto de segurança; o `ArquivosDeImplantacaoTest` lê os dois arquivos, junto com as propriedades do ADR-023 | — |
| `spring.data.web.pageable.default-page-size` | `20` | RS-26 |
| `spring.data.web.pageable.max-page-size` | `50` | RS-26 |
| Jackson | nenhuma propriedade: valem os padrões do Jackson 3 (campo desconhecido é ignorado) | RS-12, ADR-015, ADR-020 |
| `springdoc.api-docs.enabled` (desde 2026-12-05) e `springdoc.swagger-ui.enabled` | `false` nos dois `application.properties` (principal e de teste); `true` só no `application-dev.properties`, junto com `springdoc.swagger-ui.csrf.enabled=true`. Fora do perfil `dev`, `/v3/api-docs` e a interface respondem 401. `springdoc.swagger-ui.query-config-enabled` nunca é ligado (carregaria configuração vinda da URL, vetor de XSS conhecido). No perfil `dev`, o contrato fica no caminho padrão, `/v3/api-docs` | RS-08, RS-09, ADR-023 |
| registro de SQL com parâmetros | não é ligado | RS-33 |
| `tsugira.pwned-passwords.url` (PR de senhas, depois do teste do usuário) | `https://api.pwnedpasswords.com` no `application.properties`; os testes a apontam para um servidor local, e nenhum teste chama o serviço de verdade. Não é segredo nem muda de máquina para máquina, por isso não é variável do `.env`. O `VazamentoSenhaService` acrescenta `/range/{prefixo}` | RS-47 |
| registro do cliente HTTP do Spring | fica no nível padrão, sem `DEBUG`, em todos os perfis: o endereço da consulta leva o prefixo do hash | RS-33, RS-47 |
| `server.forward-headers-strategy` (publicação de teste) | `none`, escrito no `application.properties` para não depender do padrão: atrás do proxy do Netlify e do Northflank, cabeçalhos `X-Forwarded-*` não mudam o esquema, o host nem o endereço que a aplicação enxerga | RS-24 |
| prazos do SMTP (publicação de teste) | 10 segundos de conexão, de leitura e de escrita, nas propriedades do Jakarta Mail que o `MailConfig` já monta (bean de configuração, fora do contrato de classes): `mail.smtp.connectiontimeout`, `mail.smtp.timeout` e `mail.smtp.writetimeout`, em 10000 ms, conferidas pelo teste do RS-42 no `EmailSenderInicializacaoTest` | RS-42 |

## Banco de dados

O modelo está em [`04-uml/er.md`](04-uml/er.md): seis tabelas na V1, sete com
`decisao_conferencia` (fatia 2), oito com `decisao_categoria` (fatia 3), nove com
`decisao_oportunidade` (fatia 4), onze com `redefinicao_senha` e `decisao_usuario` (fatia 6),
doze com `municipio` (cidade do IBGE, ADR-045) e treze com `denuncia` (desejável), chaves e restrições nomeadas.
Esta fase fechou as duas pendências que ele trazia.

- **Agrupamentos.** `usuario.email` usa `utf8mb4_bin`, que compara byte a byte, com a restrição
  `chk_usuario_email_minusculo` garantindo que só minúsculas são gravadas (RS-04, RS-16). `oportunidade.cidade` fica com o padrão `utf8mb4_0900_ai_ci`,
  que não diferencia nenhum dos dois (RF-15 / CA-2 e CA-3). A tabela completa e o motivo estão
  em [`er.md`](04-uml/er.md#agrupamentos-collation).
- **Migrações.** Duas, escritas na etapa de banco de dados nesta fase e aplicadas pela primeira vez na
  fatia 1: **V1** cria as seis tabelas, de uma vez, porque o modelo já está aprovado; **V2**
  insere as seis categorias iniciais de RF-10 / CA-1. Não há senha nem hash em migração: a conta
  `ADMIN` e os dados de demonstração são criados pela aplicação (RS-29).
- **Migrações planejadas** no planejamento das lacunas, cada uma escrita na etapa de banco de dados na
  sua fatia, sem alterar V1 nem V2:

  | Migração | O que cria | Fatia |
  |---|---|---|
  | V2_1 (versão 2.1; decisão do usuário em 2026-12-03) | `decisao_organizacao.observacao VARCHAR(500) NULL` e a tabela `decisao_conferencia` (`conferencia VARCHAR(40)`), sem `UPDATE` nas linhas que já existem (RF-08 / CA-13 a CA-17, RS-15, AU-4). Com os cenários da fatia 2, também `organizacao.versao BIGINT NOT NULL DEFAULT 0`, `organizacao.editado_em DATETIME NULL` e, em `decisao_organizacao`, a cópia dos dados analisados: `nome`, `descricao`, `cidade`, `uf` e `link`, todas `NULL` e sem preencher os registros antigos (RF-08 / CA-23, CA-24, RS-15, RS-48, CN-2). O arquivo é `V2_1__<descricao>.sql`: a versão 2.1 fica entre a V2 e a V3, e as planejadas não mudam de número | 2 |
  | V2_2 (versão 2.2; decisão do usuário em 2026-12-03) | a tabela `decisao_categoria`, o histórico só de inserção das categorias: `categoria_id` sem chave estrangeira, `acao`, `nome_anterior`, `nome_novo`, `motivo`, `autor_id` (com `fk_decisao_categoria_autor`) e `decidido_em`; nela, só cria a tabela, sem `INSERT`, `UPDATE` nem `DELETE`, e as seis categorias da V2 ficam sem registro (RF-09 / CA-10 a CA-12, RS-49, CT-3). **Depois do teste do usuário (2026-12-03):** também a coluna `categoria.chave VARCHAR(180) NOT NULL`, com o índice único `uk_categoria_chave`: a coluna nasce aceitando nulo, um `UPDATE` grava a chave literal de cada uma das seis categorias da V2 e só então vêm o `NOT NULL` e o índice (RF-09 / CA-19, RS-16); `uk_categoria_nome`, da V1, continua. O arquivo é `V2_2__historico_de_categorias.sql`: a versão 2.2 fica entre a `V2_1` e a V3, que continua reservada para a fatia 4 | 3 |
  | V3 | em `oportunidade`: `local VARCHAR(200) NULL`, `inicio DATETIME NOT NULL` (RF-11 / CA-7, CA-8), `criada_em DATETIME NOT NULL`, `editada_em DATETIME NULL` (RS-48), `chave_titulo VARCHAR(360) NOT NULL`, a coluna gerada `chave_ativa` e o índice único `uk_oportunidade_organizacao_chave_ativa` (RF-11 / CA-13); a tabela `decisao_oportunidade` (RS-50). Detalhe em [`er.md`](04-uml/er.md) | 4 |
  | V3_1 | `oportunidade.versao BIGINT NOT NULL DEFAULT 0`, a trava otimista da oportunidade (RS-50; rodada 1 do `/gate` da fatia 4, ADR-038 item 5). O arquivo é `V3_1__versao_da_oportunidade.sql`, com uma instrução só: a versão 3.1 fica entre a V3, já aplicada, e a V4, que não muda de número | 4 |
  | V4 | tabela `redefinicao_senha` e `usuario.senha_alterada_em DATETIME NULL` (RS-37, RS-40). **Contrato da fatia 6:** também a tabela `decisao_usuario` (histórico só de inserção das desativações e reativações, `usuario_id` e `autor_id` sem chave estrangeira; RS-51), `organizacao.cnpj CHAR(14) NULL`, sem índice único, e `decisao_organizacao.cnpj CHAR(14) NULL`, a cópia (RS-52). Só estrutura, sem `INSERT`, `UPDATE` nem `DELETE`; `CNPJ_CONFERIDO` cabe no `VARCHAR(40)` de `decisao_conferencia` | 6 |
  | V4_1 | `organizacao.conta_excluida_em DATETIME NULL`, a data da exclusão da conta da organização (RF-08 / CA-33, RF-27 / CA-6; rodada 1 do `/gate` da fatia 6). Só estrutura; migração nova porque a V4 já foi aplicada, e a V5 não muda de número | 6 |
  | V4_2 | `decisao_usuario.autor_id` passa de `NOT NULL` a `NULL`: nulo é o registro gravado pelo sistema na inicialização (UC-33, RS-55, RS-51). O arquivo é `V4_2__autor_da_decisao_de_usuario_opcional.sql`, com uma instrução só, sem `INSERT`, `UPDATE` nem `DELETE`; a V5 não muda de número | publicação de teste |
  | V5 | tabela `municipio` (código IBGE, UF, nome oficial) com os 5.571 municípios, gerada por `scripts/gerar-municipios.mjs` (RS-57, ADR-045) | cidade do IBGE |
  | V5_1 | `codigo_ibge INT NULL` com chave estrangeira para `municipio` em `organizacao` e `oportunidade`; `oportunidade.cidade` passa a `NULL` (oportunidade online sem cidade). Só estrutura | cidade do IBGE |
  | V5_2 | reconciliação: preenche código e nome oficial só onde UF e nome casam com um único município; só `UPDATE`, reexecutável, sem tocar datas, versão nem o histórico de decisões | cidade do IBGE |
  | V6 | tabela `denuncia`, com `situacao`, `decisor_id` e `decidido_em` (RF-31) | desejável, depois da 6 |

  `inicio` nasce `NOT NULL` sem valor padrão porque `oportunidade` não tem linhas antes da fatia
  4; o detalhe de cada uma está em [`er.md`](04-uml/er.md#chaves-unicidade-e-índices).
- **Usuário.** A aplicação e os testes conectam como `tsugira_app`
  ([ADR-002](decisoes/ADR-002-mysql-local-sem-docker.md), RS-19).

## Implantação (publicação de teste)

Onde cada parte roda na publicação de teste
([ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md); riscos e decisões em
[`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md), plano aprovado pelo usuário
em 2026-12-05). O navegador só fala com o host do Netlify: as páginas vêm de lá, e `/api/*` é
repassado à API no Northflank, de modo que o cookie de sessão continua no mesmo host (ADR-009,
RS-24). Nenhum recurso é criado sem a confirmação do usuário, e os segredos são digitados por ele
no painel, nunca gravados no repositório nem em argumento de build (RS-27).

```mermaid
flowchart LR
    pessoa["Navegador da pessoa"]
    subgraph netlify["Netlify: só a branch main publica"]
        regras["netlify.toml: regra 1, /api/* vai para a API com status 200. Regra 2, /* vai para /index.html com status 200. Cabeçalhos do RS-54"]
        estatico["frontend/dist: a página única React"]
    end
    subgraph northflank["Northflank: Developer Sandbox, us-central"]
        api["Serviço da API: imagem Docker de backend/ (RS-53), JRE 21, usuário não-root, porta 8080"]
        segredos["Secret group: as variáveis do ambiente, só em execução"]
        mysql[("Addon MySQL 8.4, sem acesso externo")]
    end
    gmail["SMTP do Gmail: porta 587, STARTTLS, prazo de 10 s (RS-42)"]
    pwned["Pwned Passwords, por HTTPS"]
    github["GitHub: repositório Tsugira e CI"]
    pessoa -- "HTTPS, um host só" --> regras
    regras -- "demais caminhos" --> estatico
    regras -- "HTTPS, só /api/*" --> api
    segredos -.-> api
    api -- "JDBC, rede interna do projeto" --> mysql
    api -- "só o link de redefinição" --> gmail
    api -- "prefixo de 5 caracteres do SHA-1 da senha" --> pwned
    github -- "push na main: build de frontend/" --> estatico
    github -- "push na main: build do Dockerfile de backend/" --> api
```

| Parte | O que é | Regras | Requisito |
|---|---|---|---|
| Frontend no Netlify | o resultado de `npm run build` em `frontend/` (`frontend/dist`), publicado só a partir da `main`; prévias de PR desligadas no painel, para nenhum endereço do projeto servir um frontend de PR com proxy para a API real | uma única variável de build, `CONTATO_EMAIL`, que é pública e tem o mesmo valor do painel do backend; nenhum segredo no Netlify. O aviso de demonstração não depende do build: vem da API (UC-12) | RS-27, RS-29; itens 19 e 23 dos cenários |
| `netlify.toml` (raiz do repositório) | duas regras de redirecionamento, **nesta ordem**: (1) `/api/*` para a API no Northflank, com status 200 (proxy), que vale mesmo existindo arquivo com o mesmo caminho; (2) `/*` para `/index.html`, com status 200, o retorno da página única, para recarregar `/oportunidades/12` ou abrir o link do e-mail não cair na página 404 da hospedagem. Com a ordem trocada, a API responderia `index.html` (o `apiClient` trata esse caso: [trecho comum, seção 4](04-uml/sequencia/transversal-cadeia-de-seguranca.md#4-resposta-que-não-vem-da-api)) | os cabeçalhos de resposta do HTML (`[[headers]]`): política de conteúdo (CSP) com `frame-ancestors 'none'`, `X-Frame-Options`, `X-Content-Type-Options: nosniff` e `Referrer-Policy`, com os valores do RS-54; um teste lê o arquivo e confere a ordem das regras e os cabeçalhos | RS-54, RS-24, RS-25; itens 1 e 13 |
| Imagem Docker da API | `backend/Dockerfile`, com o contexto de build em `backend/`: dois estágios (o de build com Maven e JDK, o final só com o JRE 21 de versão fixa), processo com usuário não-root, `-XX:MaxRAMPercentage=60` e `-Duser.timezone=America/Sao_Paulo` (para a hora do log; as datas da aplicação já vêm do `Clock`); `backend/.dockerignore` deixa de fora `target/` e qualquer `.env` | o CI faz o build da imagem, sem publicar, e falha se o processo da imagem for `root` ou se houver `.env` dentro dela; nenhum segredo em `ARG` nem em `ENV` do Dockerfile. Docker só existe no CI e na hospedagem: o desenvolvimento local continua sem ele ([ADR-002](decisoes/ADR-002-mysql-local-sem-docker.md)) | RS-53, RS-27; itens 4, 15 e 27 |
| Serviço da API no Northflank | um serviço, plano `nf-compute-20` (0,2 vCPU, 512 MiB), no perfil padrão do Spring (o perfil `dev` nunca é usado na publicação: ele escreve os links de redefinição no log, ADR-041). Conferência de saúde em `GET /api/categorias`, com atraso inicial longo (o Flyway e o BCrypt demoram com 0,2 vCPU); sem Actuator | pool de conexões pequeno (5) e menos threads do servidor web, para caber em 512 MiB; medir no primeiro deploy e subir para `nf-compute-50` se a memória passar de 85%. `server.forward-headers-strategy=none`: cabeçalhos `X-Forwarded-*` não mudam o que a aplicação entende como origem. Desde 2026-12-05, depois da primeira subida: `springdoc.api-docs.enabled=false` e `springdoc.swagger-ui.enabled=false` (o contrato OpenAPI e o Swagger só existem no perfil `dev`; no endereço publicado, `/v3/api-docs` responde 401) e `spring.jpa.open-in-view=false`, escrito para não depender do padrão | RS-24, RS-09, ADR-023; itens 4, 14 e 20 |
| Addon MySQL | MySQL **8.4**, escolhido à mão (o padrão do addon é 9.x), sem acesso externo; as tabelas são criadas pelo Flyway na primeira subida. As variáveis do addon entram no *secret group* com os nomes que a aplicação espera (`DB_URL`, sem credencial no endereço, `DB_USER` e `DB_PASSWORD`), nunca o usuário administrador do addon | `SHOW GRANTS FOR CURRENT_USER()` conferido e registrado; com privilégio global, criar o `tsugira_app` de privilégio mínimo. Migração que falha no meio: apagar o schema e refazer o deploy | RS-19; itens 10, 16 e 21 |
| SMTP do Gmail | caixa usada **só para envio**, com segundo fator e senha de app; `SMTP_HOST`, `SMTP_PORT` 587, `SMTP_USER`, `SMTP_PASSWORD` e `EMAIL_REMETENTE` no formato `Tsugira <endereço de SMTP_USER>` | TLS e autenticação obrigatórios (já no `MailConfig`); prazo de 10 segundos de conexão, de leitura e de escrita, para uma porta bloqueada não prender as duas threads do envio; `SMTP_USER` e o endereço de `EMAIL_REMETENTE` diferentes de `ADMIN_EMAIL` (trava do [UC-33](04-uml/sequencia/UC-33-criar-admin-na-inicializacao.md)) | RS-42, RS-29; itens 3 e 8 |

Variáveis do backend no Northflank: as da seção [Configuração](#configuração), todas novas (nunca
as da máquina local), com `FRONTEND_ORIGEM` igual ao endereço do site no Netlify, com `https://`
e sem barra no fim (RS-41), e `ADMIN_EMAIL` de uma caixa real. `ADMIN_SENHA` só é usada para criar
a conta: depois da primeira subida ela sai do painel, e as subidas seguintes mantêm a conta do
`ADMIN_EMAIL` como a única `ADMIN` ativa (RS-55). O passo a passo do painel, as conferências com
`curl -I` e a restauração da demonstração são do roteiro de entrega (`08-entrega.md`).

## Contrato OpenAPI

O springdoc gera o contrato a partir dos controllers. **Desde 2026-12-05, por decisão do usuário
depois da primeira subida, o contrato e a interface do Swagger só existem no perfil `dev`**
([ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md),
[RS-09](03-seguranca.md#rs-09)). No perfil padrão, que é o da publicação,
`springdoc.api-docs.enabled=false` e `springdoc.swagger-ui.enabled=false`, e `GET /v3/api-docs`
responde 401, como toda rota fora da lista pública. Quem avalia não vê o contrato no site
publicado; vê na própria máquina, com
`cd backend; mvn spring-boot:run "-Dspring-boot.run.profiles=dev"`: o contrato, em JSON, em
`http://localhost:8080/v3/api-docs`, e a interface, que envia o token CSRF, em
`http://localhost:8080/swagger-ui.html`. Só nesse perfil os pares `GET /v3/api-docs`,
`GET /swagger-ui.html`, `GET /swagger-ui/**` e `GET /v3/api-docs/swagger-config` entram na lista
pública (16 pares; 12 no perfil padrão). Até 2026-12-05, `GET /v3/api-docs` era público em
qualquer ambiente: era o nono par da lista na Fase 4, e a lista chegou a doze com os diagramas
das lacunas e a treze com o teste do PR de senhas.

## Endpoints

Os 37 endpoints das fatias (o 35 saiu com a busca ampliada, ADR-044) e os 4 do RF-31 (desejável), copiados da tabela de rotas de
[`classes.md`](04-uml/classes.md#controllers); nenhum foi acrescentado aqui. Os de número 33 a 39
entraram no planejamento das lacunas (o 39 nas correções do portão de qualidade), o 40, depois
do teste do PR de senhas pelo usuário, o 41, na fatia 2, com a aprovação com registro para
auditoria, e o 42, também na fatia 2, com os cenários antecipados; a numeração não foi refeita. O RF-32 (página "Ajuda") não
tem endpoint. "Público" são as operações da lista fechada do RS-09, sempre como par
(verbo, caminho). Todo `POST`, `PUT` e `DELETE` exige o cabeçalho CSRF (RS-08), e valem para todos
RS-05, RS-23, RS-24 e RS-25. A coluna "Fatia" aponta para o
[backlog](#backlog-de-fatias-verticais).

| # | Verbo e rota | Perfil | Controller e método | UC | RF | RS | Fatia |
|---|---|---|---|---|---|---|---|
| 1 | `POST /api/auth/login` | público | `AuthController.login` | UC-03 | RF-04 | RS-02, RS-03, RS-04, RS-05, RS-07, RS-08, RS-16, RS-22, RS-33 | 1 |
| 2 | `POST /api/auth/logout` | público | `AuthController.logout` | UC-04 | RF-04 | RS-07, RS-08, RS-09 | 1 |
| 3 | `POST /api/usuarios` | público | `UsuarioController.cadastrarCidadao` | UC-01 | RF-01, RF-02 | RS-01, RS-02, RS-08, RS-12, RS-16, RS-17, RS-22, RS-30, RS-31, RS-33, RS-34 | 1 |
| 4 | `GET /api/usuarios/eu` | qualquer perfil | `UsuarioController.buscarEu` | UC-05 | RF-04, RF-05 | RS-06, RS-07, RS-09, RS-11, RS-22 | 1 |
| 5 | `PUT /api/usuarios/eu` | qualquer perfil | `UsuarioController.atualizarEu` | UC-06 | RF-05 | RS-06, RS-08, RS-09, RS-11, RS-12, RS-16, RS-22, RS-34 | 6 |
| 6 | `PUT /api/usuarios/eu/senha` | qualquer perfil | `UsuarioController.alterarSenha` | UC-07 | RF-05 | RS-01, RS-02, RS-04, RS-05, RS-06, RS-07, RS-08, RS-09, RS-11, RS-32, RS-33, RS-40, RS-47 | 6 |
| 7 | `POST /api/usuarios/eu/exclusao` | `CIDADAO`, `ORGANIZACAO` | `UsuarioController.excluirConta` | UC-08 | RF-27, RF-06 | RS-02, RS-04, RS-06, RS-07, RS-08, RS-09, RS-10, RS-11, RS-32, RS-33, RS-37 | 6 |
| 8 | `POST /api/usuarios/busca` (publicação de teste; antes, `GET /api/usuarios`, que deixou de existir), com `situacao`, `perfil` e `busca` no corpo e `page` e `size` na consulta | `ADMIN` | `UsuarioController.listar` | UC-31 | RF-25 | RS-06, RS-08, RS-09, RS-10, RS-16, RS-18, RS-22, RS-23, RS-26, RS-33 | 6; a rota nova, os filtros e a busca, na publicação de teste |
| 9 | `PUT /api/usuarios/{id}/situacao` | `ADMIN` | `UsuarioController.alterarSituacao` | UC-32 | RF-25 | RS-03, RS-06, RS-08, RS-09, RS-10, RS-16, RS-22, RS-51; desde o contrato da fatia 6, recebe `motivo` e grava o registro em `decisao_usuario` | 6 |
| 10 | `POST /api/organizacoes` | público | `OrganizacaoController.cadastrar` | UC-02 | RF-03, RF-02 | RS-01, RS-02, RS-08, RS-12, RS-16, RS-17, RS-21, RS-22, RS-23, RS-30, RS-31, RS-33, RS-34, RS-52 (fatia 6: `cnpj` opcional no corpo; a resposta não o devolve) | 2 |
| 11 | `GET /api/organizacoes/minha` | `ORGANIZACAO` | `OrganizacaoController.buscarMinha` | UC-13; desde a fatia 6, também a `MeusDadosPage` (UC-08) | RF-07, RF-27 (CA-9) | RS-06, RS-09, RS-10, RS-11, RS-13, RS-22, RS-52 (fatia 6: `cnpj` na resposta) | 2 |
| 12 | `PUT /api/organizacoes/minha` | `ORGANIZACAO` | `OrganizacaoController.atualizarMinha` | UC-14 | RF-07, RF-08 (CA-24) | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-15, RS-16, RS-21, RS-23, RS-35, RS-48, RS-52 (fatia 6: `cnpj` no corpo e na resposta) | 2 |
| 13 | `GET /api/organizacoes/minha/oportunidades` | `ORGANIZACAO` | `OrganizacaoController.listarMinhasOportunidades` | UC-16 | RF-12 | RS-06, RS-09, RS-10, RS-11, RS-13, RS-22, RS-26, RS-50 | 4 |
| 14 | `GET /api/organizacoes?status=&contaExcluida=` (`contaExcluida` desde a fatia 6) | `ADMIN` | `OrganizacaoController.listar` | UC-25 | RF-08, RF-27 (CA-6) | RS-06, RS-09, RS-10, RS-16, RS-20, RS-22, RS-26, RS-48, RS-52 (o `cnpj` em cada item) | 2 |
| 15 | `POST /api/organizacoes/{id}/aprovacao` | `ADMIN` | `OrganizacaoController.aprovar` | UC-26 | RF-08, RF-10 | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-15, RS-16, RS-17, RS-20, RS-22, RS-23, RS-30, RS-33, RS-48, RS-52; desde a fatia 6, 409 fora de `PENDENTE`, 400 em `conferencias` para `CNPJ_CONFERIDO` sozinho ou sem CNPJ e 409 para CNPJ já conferido | 2 |
| 16 | `POST /api/organizacoes/{id}/rejeicao` | `ADMIN` | `OrganizacaoController.rejeitar` | UC-27 | RF-08, RF-10 | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-14, RS-15, RS-16, RS-20, RS-23, RS-52; desde a fatia 6, 409 para a `REJEITADA` | 2 |
| 17 | `GET /api/categorias` | público | `CategoriaController.listar` | UC-09 | RF-09, RF-10 | RS-09, RS-20, RS-22, RS-26 | 3 |
| 18 | `POST /api/categorias` | `ADMIN` | `CategoriaController.criar` | UC-28 | RF-09, RF-10, RF-06 | RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-20, RS-23, RS-49 | 3 |
| 19 | `PUT /api/categorias/{id}` | `ADMIN` | `CategoriaController.atualizar` | UC-29 | RF-09, RF-10 | RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-20, RS-23, RS-49 | 3 |
| 20 | `POST /api/categorias/{id}/remocao` (fatia 3; antes, `DELETE /api/categorias/{id}`, que deixou de existir) | `ADMIN` | `CategoriaController.remover` | UC-30 | RF-09 | RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-20, RS-49 | 3 |
| 21 | `GET /api/oportunidades?categoriaId=&publicoPrioritario=&texto=` (`texto` procura em seis campos desde a busca ampliada: RF-15, ADR-044) | público | `OportunidadeController.buscar` | UC-10 | RF-15, RF-17 | RS-09, RS-14, RS-16, RS-18, RS-20, RS-22, RS-23, RS-26 | 4 |
| 22 | `GET /api/oportunidades/{id}` | público | `OportunidadeController.detalhar` | UC-11 | RF-16, RF-17 | RS-09, RS-14, RS-20, RS-21, RS-22, RS-23, RS-48, RS-52 (fatia 6: `cnpjConferidoEm`, nunca o número) | 4 |
| 23 | `POST /api/oportunidades` | `ORGANIZACAO` | `OportunidadeController.criar` | UC-15 | RF-11, RF-10, RF-06 | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-16, RS-21, RS-23, RS-48; responde também 409 (título repetido) | 4 |
| 24 | `PUT /api/oportunidades/{id}` | `ORGANIZACAO` | `OportunidadeController.atualizar` | UC-17 | RF-13, RF-10, RF-06 | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-13, RS-16, RS-21, RS-23, RS-48; responde também 409 (título repetido, vagas e, na fatia 5, a trava com inscrição aceita) | 4 |
| 25 | `POST /api/oportunidades/{id}/remocao` (fatia 4; antes, `DELETE /api/oportunidades/{id}`, que deixou de existir) | `ORGANIZACAO`, `ADMIN` | `OportunidadeController.remover` | UC-18 | RF-14, RF-18, RF-12, RF-10, RF-06 | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-13, RS-14, RS-16, RS-22, RS-50 | 4 |
| 26 | `POST /api/inscricoes` | `CIDADAO` | `InscricaoController.criar` | UC-21 | RF-19, RF-06 | RS-06, RS-08, RS-09, RS-10, RS-12, RS-14, RS-16, RS-23, RS-30, RS-31, RS-33 | 5 |
| 27 | `GET /api/inscricoes/minhas?oportunidadeId=` | `CIDADAO` | `InscricaoController.listarMinhas` | UC-22 | RF-20, RF-16 | RS-06, RS-09, RS-10, RS-11, RS-14, RS-22, RS-26 | 5 |
| 28 | `PUT /api/inscricoes/{id}` | `CIDADAO` | `InscricaoController.atualizarMensagem` | UC-23 | RF-21, RF-06 | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-16 | 5 |
| 29 | `DELETE /api/inscricoes/{id}` | `CIDADAO` | `InscricaoController.cancelar` | UC-24 | RF-22, RF-06 | RS-06, RS-08, RS-09, RS-10, RS-11 | 5 |
| 30 | `GET /api/inscricoes?oportunidadeId=` | `ORGANIZACAO` | `InscricaoController.listarPorOportunidade` | UC-19 | RF-23 | RS-06, RS-09, RS-10, RS-11, RS-13, RS-20, RS-22, RS-26 | 5 |
| 31 | `PUT /api/inscricoes/{id}/status` | `ORGANIZACAO` | `InscricaoController.alterarStatus` | UC-20 | RF-24 | RS-06, RS-08, RS-09, RS-10, RS-11, RS-13, RS-16, RS-22, RS-23; a inscrição cancelada responde 404, também quando o cancelamento chega entre a leitura e a gravação | 5 |
| 32 | `GET /api/indicadores` (desde a publicação de teste, a resposta traz também `demonstracao`) | público | `IndicadorController.consultar` | UC-12 | RF-26; RNF-08 (o aviso de demonstração) | RS-09, RS-14, RS-18, RS-22, RS-26, RS-27 | 6; o campo `demonstracao`, na publicação de teste |
| 33 | `POST /api/auth/senha/pedido` | público | `AuthController.pedirRedefinicao` | UC-36 | RF-29 | RS-08, RS-09, RS-16, RS-17, RS-33, RS-36, RS-37, RS-38, RS-41, RS-42; o 429 só pelo e-mail, sem limite por IP ([ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md)) | 6 |
| 34 | `POST /api/auth/senha/redefinicao` | público | `AuthController.redefinirSenha` | UC-37 | RF-29 | RS-01, RS-02, RS-04, RS-07, RS-08, RS-09, RS-16, RS-17, RS-33, RS-37, RS-38, RS-39, RS-40, RS-41, RS-47; desde o ADR-040, sem 429 nem contagem de tentativas por IP | 6 |
| 35 | ~~`GET /api/oportunidades/cidades?termo=`~~ | removido na busca ampliada (ADR-044); a rota cai no par do detalhe e responde 400 | — | — | — | RS-09 | — |
| 36 | `POST /api/denuncias` | `CIDADAO` | `DenunciaController.criar` | UC-39 | RF-31, RF-06 | RS-06, RS-08, RS-09, RS-10, RS-12, RS-14, RS-16, RS-17, RS-22, RS-23, RS-30, RS-33, RS-44 | desejável, depois da 6 |
| 37 | `GET /api/denuncias` | `ADMIN` | `DenunciaController.listar` | UC-40 | RF-31, RF-06 | RS-06, RS-09, RS-10, RS-20, RS-22, RS-26 | desejável, depois da 6 |
| 38 | `PUT /api/denuncias/{id}/situacao` | `ADMIN` | `DenunciaController.decidir` | UC-41 | RF-31, RF-18, RF-06 | RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-23, RS-44, RS-45 | desejável, depois da 6 |
| 39 | `GET /api/denuncias/minha?oportunidadeId=` | `CIDADAO` | `DenunciaController.buscarMinha` | UC-39 (consulta ao abrir o detalhe, UC-11) | RF-31 (CA-2), RF-06 | RS-06, RS-09, RS-10, RS-11, RS-16, RS-22 | desejável, depois da 6 |
| 40 | `POST /api/auth/senha/vazamento` | público | `AuthController.consultarVazamento` | UC-01 (diagrama 3); também chamado de UC-02, UC-07 e UC-37 | RF-01 (CA-19), RF-03, RF-05, RF-29 | RS-02, RS-08, RS-09, RS-33, RS-47 | PR de senhas |
| 41 | `GET /api/organizacoes/{id}/decisoes` | `ADMIN` | `OrganizacaoController.listarDecisoes` | UC-43 | RF-08 (CA-17, CA-18, CA-24, CA-33), RF-27 (CA-6) | RS-06, RS-09, RS-10, RS-15, RS-20, RS-22, RS-26, RS-32, RS-33 | 2 |
| 42 | `GET /api/organizacoes/{id}/analise` | `ADMIN` | `OrganizacaoController.consultarAnalise` | UC-44; chamada pela janela de aprovação do UC-26 | RF-08 (CA-20, CA-21, CA-23, CA-25; na fatia 6, CA-38) | RS-06, RS-09, RS-10, RS-15, RS-18, RS-20, RS-21, RS-22, RS-30, RS-33, RS-48, RS-52 (`cnpj` e `cnpjsRepetidos`) | 2 |
| — | `GET /v3/api-docs` | público, só no perfil `dev`; fora dele, 401 | springdoc, sem controller próprio | — | RNF-06 | RS-09, ADR-023 | 1; só no perfil `dev` desde 2026-12-05 |

São onze operações públicas próprias (1, 2, 3, 10, 17, 21, 22, 32, 33, 34 e 40): os onze
pares do RS-09 no perfil padrão (o 35, `GET /api/oportunidades/cidades`, saiu com a busca ampliada; tinha entrado no
requisito com os diagramas das lacunas, antes do código da fatia 4; o 40,
`POST /api/auth/senha/vazamento`, com a revisão de segurança do teste do PR de senhas). O contrato
OpenAPI, que completava os doze pares (treze antes da busca ampliada), só é público no perfil `dev` desde 2026-12-05
([ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md)). O RF-31
não acrescenta operação pública. O 40 é o único endpoint que leva o backend a chamar um serviço
externo, e não tem limite de uso próprio (RR-20). Responde 200 com o `VazamentoSenhaResponse`, 400
com `campos.senha` (senha fora do RS-02), 403 sem o token CSRF e 503 com o serviço externo fora do
ar, com o detalhe fixo "A consulta de senha vazada está indisponível agora."
(`ConsultaDeVazamentoIndisponivelException`, tratada pelo `ApiExceptionHandler`; decisão do usuário
em 2026-12-02, RF-01 / CA-19; antes, 200 com `vazada` falso).
As listagens paginadas (8, 13, 14, 21, 27, 30 e 37) aceitam `page` e `size`, com 20 por página
sem parâmetro e no máximo 50, e o `sort` do cliente é ignorado (RS-26); as sugestões de cidade
(35) têm limite fixo de 10, sem `page`, `size` nem `sort`; o histórico de decisões (41) não é
paginado, vem do registro mais recente ao mais antigo e ignora `page`, `size` e `sort`. O 41 é só
leitura: `POST`, `PUT` e `DELETE` no mesmo caminho respondem 405 (RS-15). O 42, a consulta de
análise, é o único endpoint que devolve o e-mail de outra pessoa (o do responsável pela
organização), só ao `ADMIN` e uma organização por vez (RS-22, RS-48); não tem parâmetros de
consulta. Nenhuma rota leva dado
pessoal no
caminho nem na consulta (RS-33): o e-mail do pedido, o token da redefinição, a senha da consulta
de senha vazada, a observação da aprovação e, desde a fatia 3, o motivo da renomeação e da
remoção de categoria vão no corpo (RS-49).
UC-33 e UC-34 não têm endpoint: rodam na inicialização do backend. UC-35, UC-38 e UC-42 também
não têm: são páginas do frontend sem chamada própria à API (desde a etapa acesso-e-ajuda, UC-38 e
UC-42 leem a sessão que o `SessaoProvider` já tem).

Mudou o contrato de um endpoint já desenhado: o 6, a troca de senha, passa de 204 a **200 sem
corpo, com o cookie de sessão novo** no `Set-Cookie`, e encerra as outras sessões da conta
(RF-05 / CA-8, RS-40); o 34 responde 200 e **apaga** o cookie, sem abrir sessão (RS-39,
RS-40), e, desde o PR de senhas, leva no corpo o `RedefinicaoSenhaResponse`, com
`senhaIgualAnterior` (RF-29 / CA-12, RS-47). Se o RF-31 for construído, o 25 (remover oportunidade) passa a fechar as
denúncias pendentes da oportunidade **só quando quem remove é o `ADMIN`**, sem mudar a resposta
(RF-31 / CA-10); removida pela organização, nenhuma denúncia muda (RS-45, RF-31 / CA-7). O 7
(excluir a conta) passa a anonimizar as denúncias do cidadão, que ficam sem vínculo e sem
comentário, também sem mudar a resposta (RF-31 / CA-13, RS-32); a exclusão da conta da
organização não muda nenhuma denúncia (RS-45). **Fatia 2 (decisão do usuário em 2026-12-03):** o
15, a aprovação, que não tinha corpo, passa a exigir o `AprovacaoRequest` (`conferencias` e
`observacao`) e a responder 400 sem ele ou com ele inválido; a resposta de sucesso continua o
`OrganizacaoResponse`, sem campo novo (RF-08 / CA-13 a CA-16, RS-15). **Cenários da fatia 2
(decisões do usuário em 2026-12-03):** o 15 passa a exigir também `versao` no corpo (400 sem ela)
e a responder **409** com "Os dados da organização mudaram. Confira de novo." quando a versão
enviada não é a gravada; o 12 (editar o perfil), o 15 e o 16 (rejeitar) respondem o mesmo 409
quando a gravação perde a corrida para outra gravação da mesma organização, no lugar de um 500
(RS-15, RS-23); o 16 não leva versão. O `OrganizacaoResponse` ganha `editadoEm` e `ultimaDecisao`,
esta preenchida só no 14 (a lista do `ADMIN`) e no 42; o `DecisaoResponse` do 41 ganha a cópia
dos dados analisados; e o 41 responde 200 também para a organização sem responsável (RF-08 /
CA-23 a CA-25 e CA-33, RS-48, ADR-036). **Fatia 3 (decisões do usuário em 2026-12-03):** o 20, a
remoção de categoria, troca de verbo e de rota: era `DELETE /api/categorias/{id}`, sem corpo, e
passa a `POST /api/categorias/{id}/remocao`, com o `RemocaoCategoriaRequest` (`motivo`) no corpo,
respondendo 204; responde 400 sem o motivo ou com ele fora de 10 a 500 caracteres, e o 409 da
categoria em uso tem texto novo (RF-09 / CA-7). `DELETE /api/categorias/{id}` deixa de existir:
com a sessão do `ADMIN`, responde 405 e nada é removido (RS-49). O 19, a renomeação, passa a
exigir o `RenomeacaoCategoriaRequest` (`nome` e `motivo`), responde 400 sem o motivo e responde
200 sem gravar quando o nome normalizado é idêntico ao gravado (RF-09 / CA-11, CA-18). O 18 e o 19
normalizam o nome antes de validar, comparar e gravar, recusam com 400 o valor bruto com mais de
200 caracteres e o nome sem letra, e respondem 409, nunca 500, quando o banco recusa o nome
repetido de dois pedidos simultâneos (RF-09 / CA-14 a CA-16, RS-16, RS-23). Depois do teste do
usuário (2026-12-03), o 18 e o 19 conferem o nome repetido por uma chave só de letras, sem
acentos e em minúsculas ("Inclusão digital", "inclusao-digital" e "Inclusão Digital 2026" são a
mesma categoria; "Educação" e "Educação financeira", não), e o 409 traz o nome da categoria que
já existe: `Já existe a categoria "Inclusão digital".`; só o 409 da corrida, em que o banco
recusa a gravação, continua com "Já existe uma categoria com este nome." (RF-09 / CA-2, CA-16,
CA-19). O 18, o 19 e o 20
acrescentam, na mesma transação, um registro ao histórico das categorias, que não tem endpoint
de leitura (RF-09 / CA-10, CA-12, RS-49). As respostas não mudam de forma: `CategoriaResponse`
continua só com `id` e `nome`.

Chamadas do frontend acrescentadas, com a mesma grafia da
[tabela de chamadas](04-uml/classes.md#frontend-páginas-serviços-e-chamadas):

| Serviço e função | Chamada | Endpoint | Fatia |
|---|---|---|---|
| `authService.pedirRedefinicao(dados)` | `post("/api/auth/senha/pedido", dados)` | 33 | 6 |
| `authService.redefinirSenha(dados)` | `post("/api/auth/senha/redefinicao", dados)` | 34 | 6 |
| `authService.consultarVazamento(dados)` | `post("/api/auth/senha/vazamento", dados)`, com `dados` igual a `{ senha }`; chamada só pelo `useConsultaDeVazamento` (PS-16) | 40 | PR de senhas (o hook, na `CadastroCidadaoPage`); 2 e 6 (o mesmo hook nas outras telas) |
| ~~`oportunidadeService.sugerirCidades(termo)`~~ | removida na busca ampliada (ADR-044) | 35 | 4 |
| `oportunidadeService.remover(id, dados)` (fatia 4; antes, `remover(id)`, com `delete`) | `post("/api/oportunidades/{id}/remocao", dados)`, com `dados` igual a `{ motivo }` para o `ADMIN` e sem corpo para a organização dona | 25 | 4 |
| `denunciaService.criar(dados)` | `post("/api/denuncias", dados)` | 36 | desejável |
| `denunciaService.listar(parametros)` | `get("/api/denuncias", parametros)` | 37 | desejável |
| `denunciaService.decidir(id, dados)` | `put("/api/denuncias/{id}/situacao", dados)` | 38 | desejável |
| `denunciaService.buscarMinha(oportunidadeId)` | `get("/api/denuncias/minha", parametros)`, com `parametros` igual a `{ oportunidadeId }` | 39 | desejável |
| `organizacaoService.aprovar(id, dados)` (alterada: era `aprovar(id)`) | `post("/api/organizacoes/{id}/aprovacao", dados)`, com `dados` igual a `{ conferencias, observacao, versao }` (`versao` desde os cenários da fatia 2) | 15 | 2 |
| `organizacaoService.listarDecisoes(id)` | `get("/api/organizacoes/{id}/decisoes")` | 41 | 2 |
| `organizacaoService.consultarAnalise(id)` | `get("/api/organizacoes/{id}/analise")`; chamada ao abrir a janela de aprovação e depois do 409 | 42 | 2 |
| `categoriaService.atualizar(id, dados)` (alterada: `dados` ganhou `motivo`) | `put("/api/categorias/{id}", dados)`, com `dados` igual a `{ nome, motivo }` | 19 | 3 |
| `categoriaService.remover(id, dados)` (alterada: era `remover(id)`, com `delete("/api/categorias/{id}")`) | `post("/api/categorias/{id}/remocao", dados)`, com `dados` igual a `{ motivo }` | 20 | 3 |

## Backlog de fatias verticais

A Fase 5 constrói **uma fatia por vez**, cada uma com um portão de qualidade verde e um
PR próprio. Uma fatia vai do banco à tela: migração (quando há), repository, service,
controller, serviço do frontend e página, sempre com o teste antes do código. Dentro de cada
fatia a ordem é a que o usuário decidiu: primeiro os requisitos **essenciais**, depois os
**importantes**, por último o **desejável**. Nenhum requisito e nenhum critério é cortado.

| Fatia | Tema | Casos de uso | Endpoints | Critérios que ela conclui | Depende de |
|---|---|---|---|---|---|
| 1 | Autenticação e cadastro | UC-01, UC-03, UC-04, UC-05, UC-33 e a cadeia de segurança | 1 a 4 e o OpenAPI | 22 | — |
| PR do nome, após a fatia 1 | Identidade e página "Sobre o nome" (fora das seis fatias) | UC-35 | nenhum | 5 | 1 |
| PR da identidade visual, após o PR do nome | Marca TSUGIRA, texto novo de "Sobre o nome" e regras de interface (fora das seis fatias) | UC-35; a tela de UC-01 e de UC-03 | nenhum | 4 (RNF-09; o CA-4 é conferência manual na Fase 6); o RF-28 revisto | 1, PR do nome |
| PR do logo, após o PR da identidade visual | Rachadura da marca entre TSUGI e RA e dica do campo de senha (fora das seis fatias) | UC-35; a tela de UC-01 | nenhum | 1 (RF-01 / CA-9); o RF-28 / CA-1 revisto | 1, PR da identidade visual |
| PR de senhas, após o planejamento das lacunas | Política de senha revista, BCrypt de custo 12, "Confirmar senha", lista de regras, medidor de força com motivo, avisos imediatos, bloqueio de copiar e recortar (e de colar na confirmação) e, depois do teste do usuário, consulta de senha vazada pelo backend (fora das seis fatias) | a tela e o 400 de UC-01, e o diagrama 3 de UC-01; a tela e o 401 de UC-03 | 40, novo; mudam o comportamento de 1 e 3 | 10 (RF-01 / CA-12, CA-15 a CA-20, RF-04 / CA-9 e CA-10, RNF-09 / CA-5); os textos revistos de RF-01 / CA-7 e CA-9 e o RNF-09 / CA-1 revisto | 1, PR do logo |
| PR 4, após o PR de senhas | Base de usabilidade (RNF-10), sessão expirada com o rascunho mantido, volta à tela de origem e página "Ajuda" (fora das seis fatias) | a tela de UC-01, UC-03 e UC-04; UC-42; seção 3 do trecho comum | nenhum | 24 (RNF-10 / CA-1 a CA-10 e CA-13, RF-01 / CA-10, CA-11, CA-13, CA-14 e CA-21, RF-04 / CA-7 e CA-8, RF-06 / CA-7 e CA-8, RF-28 / CA-6, RF-32 / CA-1 a CA-3); os textos revistos de RF-04 / CA-2 e CA-5 | 1, PR de senhas |
| 2 | Organizações e aprovação | UC-02, UC-25, UC-26, UC-27, UC-43 (histórico de decisões), UC-44 (consulta de análise); depois UC-13, UC-14; a tela de UC-03, de UC-04 e de UC-35 (critérios de 2026-12-03) | 10, 11, 12, 14, 15, 16, 41 e 42 | 57 (os 26 de antes; RF-03 / CA-10, que veio da fatia 6; desde 2026-12-03, RF-04 / CA-11 e CA-12, RF-06 / CA-9, RF-08 / CA-12 e RNF-10 / CA-14 e CA-15; com a aprovação com registro para auditoria, RF-08 / CA-13 a CA-19; e, com os cenários antecipados, RF-08 / CA-20 a CA-33, RF-03 / CA-11 e CA-12 e RNF-10 / CA-16); o texto reescrito de RF-03 / CA-3, os revistos de RF-04 / CA-5 e CA-12, RNF-10 / CA-4, CA-12 e CA-15, RF-02 / CA-5, RF-03 / CA-1 e CA-9, RF-07 / CA-3, RF-27 / CA-6 e RNF-09 / CA-2, e os alterados de RF-08 / CA-2, CA-7, CA-8, CA-10, CA-12, CA-16, CA-17 e CA-19 | 1, PR 4 |
| 3 | Categorias (CRUD 1) | UC-09, UC-28, UC-29, UC-30 | 17 a 20 | 22 (os 12 de antes: RF-09 / CA-1 a CA-9, RF-10 / CA-1 e CA-3 e RF-06 / CA-3; com os cenários antecipados da fatia 3, RF-09 / CA-10 a CA-18; e, depois do teste do usuário, RF-09 / CA-19); os textos alterados de RF-09 / CA-1, CA-6, CA-7 e CA-9 e, depois do teste, os de CA-2, CA-6, CA-8, CA-13, CA-14, CA-16 e CA-18 | 1, 2 |
| 4 | Oportunidades (CRUD 2) | UC-15, UC-16, UC-17, UC-18, UC-10, UC-11 | 13, 21 a 25 e 35 | 51 | 1, 2, 3 |
| 5 | Inscrições (CRUD 3) | UC-21, UC-22, UC-23, UC-24, UC-19, UC-20 | 26 a 31 | 44 | 1, 2, 4 |
| 6 | Usuários, recuperação de senha, "Como funciona" e indicadores | UC-31, UC-32, UC-06, UC-07, UC-08, UC-36, UC-37, UC-38; UC-34; por último UC-12 | 5 a 9, 32, 33 e 34 | 42 (eram 44 com RF-01 / CA-14 e RF-03 / CA-10, que passaram ao PR 4 e à fatia 2) | todas |
| Depois da 6, se houver tempo | Denúncia (RF-31, desejável) | UC-39, UC-40, UC-41; os blocos `opt` de UC-08, UC-11 e UC-18 | 36 a 39 | 11 | todas |

Os 294 critérios de aceitação (273 dos RF e 21 dos RNF) somam 22 na fatia 1, 5 no PR do nome, 4
no PR da identidade visual, 1 no PR do logo, 10 no PR de senhas (RF-01 / CA-12 e CA-15 a CA-20,
RF-04 / CA-9 e CA-10 e RNF-09 / CA-5; o CA-19, a senha vazada, veio da fatia 6, e o CA-20, o
motivo da força, é novo, os dois depois do teste do usuário), 24 no PR 4 (com RF-06 / CA-8, o
rascunho mantido, RF-32 / CA-1 a CA-3, a página "Ajuda", e os três que só entraram nesta soma na
recontagem da fatia 2: RF-01 / CA-14, o e-mail conferido, que veio da fatia 6, e os dois que o
próprio PR 4 criou, RF-01 / CA-21, o nome aparado, e RNF-10 / CA-13, a validação ao sair do
campo), 57 na fatia 2 (com os dezessete dos cenários antecipados, decididos pelo usuário em
2026-12-03: RF-08 / CA-20 a CA-33, o que o `ADMIN` vê e o que a aprovação confere, RF-03 / CA-11
e CA-12, o contador da descrição e a dica do link, e RNF-10 / CA-16, o prazo de 20 s; com os
sete da aprovação com registro para auditoria, RF-08 / CA-13 a
CA-19, decididos pelo usuário em 2026-12-03: as conferências e a observação obrigatórias, o
registro com autor e data do servidor, a leitura do histórico só pelo `ADMIN` e a janela de
aprovação; com RF-08 / CA-10 e
CA-11, as mensagens de lista vazia, RF-03 / CA-10, o e-mail conferido depois do cadastro de
organização, que veio da fatia 6, e os seis de 2026-12-03: RF-04 / CA-11, a mensagem do
cadastro que some no erro do login; RF-04 / CA-12, a saída que falha, com a sessão mantida e o
aviso de erro com "Tentar de novo"; RF-06 / CA-9, "Entre para ver esta página."; RF-08 / CA-12, os
cartões da lista de organizações; RNF-10 / CA-14, o título da aba; e RNF-10 / CA-15, o aviso
passageiro), 22 na 3 (com os nove dos cenários antecipados da fatia 3, decididos pelo usuário em
2026-12-03: RF-09 / CA-10 a CA-13, o histórico das categorias e o motivo; CA-14 e CA-15, o nome
normalizado; CA-16, os pedidos simultâneos; CA-17, a categoria que sumiu; e CA-18, renomear para
o mesmo nome; e com o CA-19, o nome repetido pela chave só de letras, decidido pelo usuário no
mesmo dia, depois de testar a fatia), 51 na 4 (com RF-15 / CA-10, a busca no endereço, e
CA-11, a cidade aplicada só pela pessoa), 44
na 5 (com RF-20 / CA-6, o próximo passo da recusada), 42 na 6 (sem RF-01 / CA-14 e RF-03 /
CA-10, que saíram dela em 2026-12-02 e continuavam somados até a recontagem da fatia 2; com RF-29 / CA-9 e CA-10, RF-30 /
CA-4 e, do PR de senhas, RF-05 / CA-9 e CA-10, RF-27 / CA-8 e RF-29 / CA-11 e CA-12) e 11 no
item desejável depois dela (com RF-31 / CA-13, a anonimização, e CA-14, a
oportunidade que a organização tirou do ar), mais RF-10 / CA-5, que é conferência manual na
Fase 7. Cada critério conta na fatia que o conclui; os do RNF-10 que valem para toda tela nova
(CA-1, CA-4, CA-5, CA-7, CA-8 e CA-9) contam no PR 4, onde a regra nasce, e cada fatia seguinte
repete o teste nas suas telas; do mesmo jeito, o RNF-09 / CA-5 (copiar e recortar, e colar na
confirmação) e o RF-01 / CA-19 (senha vazada) contam no PR de senhas, e as fatias 2 e 6 repetem
o teste nos campos de senha que criam. RF-11 / CA-9 e RNF-10 /
CA-12 começam na fatia 2 e contam na 4. O RNF-10 / CA-14 (título da aba) nasce na fatia 2, que o
aplica a todas as telas que já existem, e conta nela; as fatias seguintes o repetem nas telas que
criam. O RNF-10 / CA-15 (aviso passageiro) segue a mesma regra: nasce e conta na fatia 2, com o
`Toast` e as três telas que já têm sucesso passageiro, e as fatias seguintes o repetem nas telas
que criam; RF-04 / CA-5 e RNF-10 / CA-4, revistos por ele, continuam contados na fatia 1 e no PR 4.
O RNF-10 / CA-16 (prazo de 20 s) nasce e conta na fatia 2, no `apiClient`, e vale para todas as
telas sem teste repetido em cada uma. Os critérios que os cenários antecipados só reescreveram
(RF-02 / CA-5, RF-04 / CA-5, RF-27 / CA-6, RNF-09 / CA-2 e RNF-10 / CA-12, entre outros)
continuam contados onde já estavam; o RF-08 / CA-33 conta na fatia 2, pela API, e a tela que
leva a ele, o filtro "Conta excluída", é da fatia 6.
RF-03 / CA-3 e RF-11 / CA-5, reescritos em 2026-12-03 (link completado na tela), continuam
contados nas fatias 2 e 4. Os 9 critérios que o planejamento das lacunas reescreveu,
os 7 que o PR de senhas reescreveu (RF-01 / CA-7, CA-9 e CA-12, RF-03 / CA-8, RF-05 / CA-7,
RF-29 / CA-6 e RNF-10 / CA-10) e os que o teste do usuário reescreveu (RF-01 / CA-9, CA-12,
CA-15, CA-16, CA-18 e CA-19, RF-03 / CA-8, RF-04 / CA-9, RF-05 / CA-7, CA-9 e CA-10, RF-27 /
CA-8, RF-29 / CA-10 a CA-12, RNF-09 / CA-5 e RNF-10 / CA-10) continuam contados na fatia de
origem, salvo o RF-01 / CA-19, que passou da fatia 6 ao PR de senhas; o texto novo é construído
no PR indicado na matriz. RF-31 / CA-4 a CA-6, substituídos, não contam. O critério de cada fatia e os testes planejados para ele estão em
[`06-rastreabilidade.md`](06-rastreabilidade.md#testes-planejados-por-critério-de-aceitação). As
fatias 4 e 5 são as maiores em critérios; a fatia 1 é a maior em infraestrutura.

### Fatia 1 — Autenticação e cadastro

Monta os dois projetos e a base de segurança que todas as outras fatias usam. Todos os
requisitos dela são essenciais.

| | |
|---|---|
| Ordem | base técnica; UC-01; UC-03; UC-05; UC-04; UC-33 |
| RF | RF-01, RF-02 (CA-1 a CA-4, CA-6), RF-04, RF-06 (CA-1, CA-6), RF-05 (CA-6, e a API de CA-1) |
| RS | RS-01 a RS-09, RS-11, RS-12, RS-16, RS-17, RS-19, RS-22 a RS-25, RS-27, RS-29 a RS-31, RS-33, RS-34 |
| Endpoints | 1, 2, 3, 4 e `GET /v3/api-docs` |
| Sequências | [`UC-01`](04-uml/sequencia/UC-01-cadastrar-cidadao.md), [`UC-03`](04-uml/sequencia/UC-03-entrar.md), [`UC-04`](04-uml/sequencia/UC-04-sair.md), [`UC-05`](04-uml/sequencia/UC-05-consultar-proprios-dados.md), [`UC-33`](04-uml/sequencia/UC-33-criar-admin-na-inicializacao.md), [trecho comum](04-uml/sequencia/transversal-cadeia-de-seguranca.md) |
| Telas | `App`, `SessaoProvider`, `HomePage` (só a casca), `CadastroCidadaoPage`, `LoginPage`; componentes `Navbar`, `Footer`, `Button`, `Input`, `FormField`, `Alert`, `ProtectedRoute`; `apiClient`, `authService`, `usuarioService` |
| Banco | V1 e V2 aplicadas pela primeira vez; a conta `ADMIN` nasce do `AdminInicializador` |
| Depende de | nada |

- **Base técnica**, antes do primeiro caso de uso: `pom.xml` e `package.json` com as versões
  deste documento, leitura do `.env`, Flyway recriando `tsugira_test` antes da suíte, cadeia de
  segurança (`SecurityConfig`, `CookieTokenResolver`, `UsuarioJwtConverter`, `CsrfCookieFilter`),
  `ApiExceptionHandler`, `apiClient`, proxy do Vite e regras do ESLint.
- **UC-33 entra aqui** porque a fatia 2 precisa de um `ADMIN` que consiga entrar para aprovar
  organizações.
- UC-06, UC-07 e UC-08 (editar dados, trocar senha e excluir a conta) **não** estão nesta fatia:
  são requisitos importantes, e UC-08 depende de inscrições e de oportunidades. Ficam na fatia 6,
  com a `MeusDadosPage` inteira.

### PR do nome, após a fatia 1 — Identidade e página "Sobre o nome"

Não é uma fatia vertical: entra no PR que troca o nome do projeto para Tsugira
([ADR-028](decisoes/ADR-028-nome-tsugira.md)), fora das seis fatias. Não tem banco, backend nem
chamada de API nova.

| | |
|---|---|
| RF | RF-28 (CA-1 a CA-5), importante |
| RS | nenhum próprio: rota pública, sem endpoint e com texto fixo |
| Endpoints | nenhum |
| Sequências | [`UC-35`](04-uml/sequencia/UC-35-consultar-sobre-o-nome.md) |
| Telas | `SobreONomePage` (nova); `Navbar` (nome, slogan e link "Sobre o nome"), `Footer` (link "Sobre o nome"), `HomePage` (frase de destaque), `App` (rota `/sobre-o-nome` e título da aba) |
| Banco | nada |
| Depende de | fatia 1: `App`, `Navbar`, `Footer` e a casca da `HomePage` |

### PR da identidade visual, após o PR do nome — Marca e regras de interface

Também fora das seis fatias, e só de frontend: não tem banco, backend nem chamada de API nova.
Aplica a identidade visual às telas que já existem e deixa prontos os componentes que as fatias 2
a 6 usam.

| | |
|---|---|
| RF e RNF | RF-28 revisto (CA-1 a CA-3: marca TSUGIRA e texto novo, sem ODS); RNF-09 (CA-1 a CA-4); RNF-01 (toque de 44 por 44 px); RNF-02 (contraste e movimento reduzido) |
| RS | nenhum próprio: sem endpoint e sem chamada de API nova |
| Endpoints | nenhum |
| Sequências | [`UC-35`](04-uml/sequencia/UC-35-consultar-sobre-o-nome.md); a tela de [`UC-01`](04-uml/sequencia/UC-01-cadastrar-cidadao.md) e de [`UC-03`](04-uml/sequencia/UC-03-entrar.md) |
| Telas | componentes novos `Marca` e `FraseDestaque`; `Input` (mostrar e ocultar senha), `Button` (`carregando`), `FormField` (`obrigatorio`); `Navbar` (`NavLink` com `aria-current="page"`), `Footer`, `HomePage`, `SobreONomePage` (revelar ao rolar), `LoginPage`, `CadastroCidadaoPage`; `styles/global.css` (movimento reduzido), `styles/efeitos.module.css` e `styles/pagina-formulario.module.css` |
| Banco | nada |
| Depende de | fatia 1 e PR do nome |

A regra 6 do RNF-09, confirmação antes de ação destrutiva, não entra neste PR: já é critério de
RF-22 (fatia 5) e de RF-27 (fatia 6). As telas das fatias 2 a 6 seguem a
[regra para todas as fatias](#regras-que-valem-para-todas-as-fatias).

### PR do logo, após o PR da identidade visual — Rachadura da marca e dica de senha

Também fora das seis fatias, e só de frontend: não tem banco, backend nem chamada de API nova.

| | |
|---|---|
| RF | RF-28 / CA-1 revisto (os trechos "TSUGI" e "RA" separados pelo fio dourado; vale para CA-2 e CA-3); RF-01 / CA-9 (dica do campo de senha: "Mínimo de 8 caracteres, com letras e números", texto daquela data; o PR de senhas a troca por "Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo.", com o ponto final do RNF-10 / CA-10) |
| RS | RS-02 e RS-17, que já valiam: a senha de 73 caracteres continua recusada na tela e no backend, com a mensagem "A senha pode ter até 72 caracteres." desde o PR de senhas |
| Endpoints | nenhum |
| Sequências | [`UC-35`](04-uml/sequencia/UC-35-consultar-sobre-o-nome.md); a tela de [`UC-01`](04-uml/sequencia/UC-01-cadastrar-cidadao.md) |
| Telas | `Marca`; `CadastroCidadaoPage` (a `dica` do campo "Senha") |
| Banco | nada |
| Depende de | fatia 1 e PR da identidade visual |

### PR de senhas, antes do PR 4

Política de senha revista, BCrypt de custo 12, "Confirmar senha", lista de regras, medidor de força
com motivo, avisos imediatos e bloqueio de copiar e recortar (e de colar na confirmação). Fora das
seis fatias, no frontend e no backend, sem banco. O `CadastroUsuarioRequest` não muda: "Confirmar
senha" é conferência da tela (P-17). As decisões são do usuário, registradas em 2026-12-02 em
[`02-requisitos.md`](02-requisitos.md#rf-01) e em [`03-seguranca.md`](03-seguranca.md#rs-02).

**Revisão depois do teste do usuário** (2026-12-02, no mesmo PR; PS-9 a PS-15). O usuário testou
o PR e pediu: sem dica em texto da senha; aviso imediato da senha acima de 72 caracteres, também
no login; o medidor em barra de 3 segmentos com o texto ao lado, na escala 0 a 2 "fraca", 3
"média" e 4 "forte", com o inglês e o português sem acento no dicionário, o nome e o e-mail do
formulário como dados pessoais e o motivo da força; colar bloqueado só na confirmação; avisos com
ícone e cor; e a consulta de senha vazada **já neste PR, pelo backend**, com uma operação pública
nova (o endpoint 40). A tabela abaixo já traz o escopo revisto.

**Consulta na pausa** (2026-12-02, no mesmo PR; PS-16). O usuário decidiu que a tela pede a
consulta de senha vazada também 500 ms depois da última alteração do campo, e não só ao sair dele,
uma vez por senha enquanto a tela está aberta, e que o aviso vira um balão logo abaixo do campo,
sem o motivo do medidor. Quem pede é o hook novo `src/useConsultaDeVazamento.js`, o mesmo nas
quatro telas que definem senha; o `FormField` ganha a prop `balao`, e o `RegrasDaSenha`, a prop
`vazada`. Sem dependência nova (temporizador e mapa da plataforma, `useRef` do React), sem
mudança no backend, nos endpoints nem no banco. A tabela abaixo já traz esse escopo.

| | |
|---|---|
| RF e RNF | RF-01 / CA-12 ("Confirmar senha", com "As senhas ainda não são iguais." e "As senhas são iguais.", colar bloqueado com "Digite a senha de novo para confirmar."), CA-15 (lista de seis regras, marcadas em tempo real), CA-16 (aviso de caractere ao digitar e ao colar, com ícone e cor de alerta), CA-17 (400 com a mensagem de caractere), CA-18 (barra de 3 segmentos com o texto ao lado, escala 0 a 2, 3 e 4, quatro dicionários e os dados pessoais, baixado só nas telas que definem senha), CA-19 (aviso de senha vazada pelo backend, pedido pela tela 500 ms depois da última alteração e ao sair do campo, só com a senha na regra e uma resposta por senha, com uma única nova tentativa depois de falha (PS-17), num balão logo abaixo do campo, sem bloquear; PS-16), CA-20 (motivo da força, oculto com o balão); RF-01 / CA-7 e CA-9 com os textos revistos (maiúscula, minúscula, número e símbolo obrigatórios, com `abcdefg1`, `abcdef1!` e `ABCDEF1!` recusadas; sem dica em texto; "A senha pode ter até 72 caracteres." como aviso imediato, sem cortar, e como erro no envio); RF-04 / CA-9 (avisos de caractere e de senha longa no login, sem chamar a API; pela API, o 401 genérico; colar permitido) e CA-10 (senha antiga sem maiúscula ou sem símbolo continua entrando); RNF-09 / CA-5 (copiar e recortar impedidos em todo campo de senha; colar impedido só na confirmação, com aviso); RNF-09 / CA-1 revisto (mostrar e ocultar também em "Confirmar senha") |
| RS | RS-01 (custo 12; hash de custo 10 continua entrando); RS-02 (conjunto `!` a `~`, 8 a 72 caracteres, letra maiúscula, letra minúscula, número e símbolo, quatro mensagens de caractere; aviso imediato de senha longa sem corte); RS-03 (caractere fora do conjunto no login: 401 genérico, conta como falha e não chega ao BCrypt); RS-08 e RS-09 (a consulta exige CSRF e é o 13º par público); RS-17 (a tela espelha a regra e mostra o aviso antes); RS-29 (`ADMIN_SENHA` e `DEMO_SENHA` com a regra nova); RS-33 (nem senha, nem hash, nem prefixo no log); RS-46 (copiar e recortar; colar só na confirmação; medidor só por `import()` dinâmico; digitar sem pausa não faz requisição, só a pausa de 500 ms ou a saída do campo, pela consulta do RS-47); RS-47 (consulta pelo backend com k-anonimato, 2 segundos, falha do serviço externo vira 503, e não mais `vazada` falso; na tela, o `useConsultaDeVazamento`, com os mapas só na memória da tela, uma resposta por senha e uma única nova tentativa depois de falha da operação (PS-17), e o balão); RR-20 (sem limite de uso próprio; revisto na PS-16, com mais chamadas legítimas); RR-21 (prefixos de senhas parecidas no serviço externo, PS-16; aceito pelo usuário) |
| ADR | [ADR-013](decisoes/ADR-013-politica-de-senha.md) revisto, [ADR-031](decisoes/ADR-031-bcrypt-custo-12.md), [ADR-032](decisoes/ADR-032-medidor-de-forca-da-senha.md) e [ADR-033](decisoes/ADR-033-aviso-de-senha-vazada.md), os dois revistos no teste do usuário |
| Endpoints | **40, novo** (`POST /api/auth/senha/vazamento`, público). O 3 (cadastro de cidadão) passa a recusar senha sem maiúscula, sem minúscula, sem número ou sem símbolo, ou com caractere fora do conjunto, com as mensagens do RS-02; o 1 (login) responde o 401 genérico à senha com caractere fora do conjunto. O 6, o 7, o 10 e o 34 recebem a mesma regra quando forem construídos (fatias 2 e 6) |
| Sequências | [`UC-01`](04-uml/sequencia/UC-01-cadastrar-cidadao.md) (diagrama 1, envio; diagrama 2, a senha na tela; diagrama 3, a consulta de senha vazada) e [`UC-03`](04-uml/sequencia/UC-03-entrar.md) (avisos na tela e ramo da senha com caractere fora do conjunto) |
| Backend | `SenhaValidaValidator` (`isValid` revisto e o método novo `conferivel`), `AuthService.login` (usa `conferivel` no lugar da conferência de 72 bytes), o bean `PasswordEncoder` do `SecurityConfig` com custo 12; o `AdminInicializador` passa a recusar senha fora da regra nova (sem uma das quatro classes, ou com acento ou espaço) pelo mesmo `@SenhaValida`. **Depois do teste do usuário:** `AuthController.consultarVazamento`, `VazamentoSenhaService.consultarVazamento`, com o `RestClient` do Spring (sem dependência nova), `VazamentoSenhaRequest`, `VazamentoSenhaResponse`, a propriedade `tsugira.pwned-passwords.url` e o 13º par público no `SecurityConfig`. **Falha da consulta (2026-12-02):** a exceção nova `ConsultaDeVazamentoIndisponivelException`, lançada pelo `VazamentoSenhaService.consultarVazamento` com o serviço externo fora do ar, e o método novo `ApiExceptionHandler.tratarConsultaDeVazamentoIndisponivel`, que responde 503 |
| Telas | `CadastroCidadaoPage` ("Confirmar senha" com `confirmacao` e `sucesso`, `RegrasDaSenha` com `dadosPessoais` e `vazada`, `avisoDaSenha`, o `useConsultaDeVazamento` e o `balao` em "Senha", sem o estado `senhaVazada` nem a região própria do aviso), `LoginPage` (`avisoDaSenha`), `Input` (copiar e recortar; colar com `confirmacao`), `FormField` (prop `aviso`, com ícone e cor, prop `sucesso` e, na PS-16, prop `balao`), componente novo `RegrasDaSenha` (com a prop `vazada` na PS-16), módulo novo `src/regraDaSenha.js` (sem `DICA_DA_SENHA`; com `avisoDaSenha`, `dadosPessoais`, `motivoDaForca` e, na PS-16, `AVISO_DE_SENHA_VAZADA`), hook novo `src/useConsultaDeVazamento.js` (PS-16); `authService.consultarVazamento`; `validacao.js` passa a usar `validarSenha` |
| Dependência nova | `@zxcvbn-ts/core`, `@zxcvbn-ts/language-common`, `@zxcvbn-ts/language-pt-br` e, depois do teste do usuário, `@zxcvbn-ts/language-en` (ADR-032), com versão fixada ([versões](#versões-fixadas)) e conferidas pelo `npm audit` (RS-28). No backend, nenhuma: o `RestClient` é do Spring Framework. O `useConsultaDeVazamento` (PS-16) não traz nenhuma: `setTimeout`, `clearTimeout` e `Map` são do navegador, e `useRef`, `useState` e `useEffect`, do React |
| Banco | nada: `usuario.senha` guarda o hash BCrypt de 60 caracteres, do mesmo tamanho com custo 10 ou 12; a consulta de senha vazada não lê nem grava o banco |
| Depende de | fatia 1 e PR do logo |

O que muda para quem já usa o sistema: a senha guardada com custo 10 continua entrando e não é
regravada; a conta antiga com senha sem maiúscula ou sem símbolo entra (RF-04 / CA-10); a conta antiga com senha
acentuada ou com espaço não entra mais, nem com a senha certa (consequência aceita pelo usuário;
hoje só contas de teste, e a saída é o "Esqueci minha senha", na fatia 6). **Ambiente local:** o
`.env` com `ADMIN_SENHA` sem maiúscula, sem minúscula, sem número ou sem símbolo, ou com acento ou espaço, passa a impedir o backend de iniciar
(RS-29); o usuário ajusta o próprio `.env` antes de rodar o backend deste PR.

O que fica para as fatias: as mesmas peças da tela, com a mesma consulta de senha vazada, no
cadastro de organização (fatia 2, RF-03 / CA-8) e na troca de senha e em "Criar nova senha"
(fatia 6, RF-05 / CA-9 e CA-10, RF-29 / CA-11 e CA-12); o aviso imediato na senha da exclusão da
conta (fatia 6, RF-27 / CA-8); os avisos de senha igual à atual e de senha igual à anterior do
RS-47, na fatia 6. O endpoint 40 e o `VazamentoSenhaService` nascem aqui, e as fatias 2 e 6 só os
chamam das telas novas.

O texto "A senha pode ter até 72 caracteres." entra neste PR, como dizem o RS-02 e o RF-01 / CA-7,
porque o validador é reescrito aqui.

### PR 4, após o PR de senhas — Base de usabilidade e volta à tela de origem

Fora das seis fatias. Não tem endpoint novo nem migração; muda o `apiClient`, o `SessaoProvider`,
o `ProtectedRoute` e a `LoginPage`, cria a página "Ajuda" e deixa prontos os componentes e
módulos que as fatias 2 a 6 usam.

| | |
|---|---|
| RF e RNF | RNF-10 (CA-1 a CA-10; a dica da senha com ponto final já vem do PR de senhas); RF-01 / CA-10, CA-11 e CA-13 (com a mensagem do ano com 2 números; os textos revistos de CA-7 e CA-9 vêm do PR de senhas), CA-14 (passou da fatia 6) e CA-15 ("Não atendido"), e o nome aparado (decisão (b) do usuário); RF-04 / CA-1 sem mudança na API, com o usuário da sessão vindo de `GET /api/usuarios/eu` no `entrar` (decisão (a)); RF-04 / CA-2 e CA-5 (textos revistos), CA-7 e CA-8; RF-06 / CA-7 e CA-8 (rascunho mantido: o mecanismo nasce aqui, com teste próprio, e cada formulário que exige login o segue na sua fatia; o cadastro é público e não o usa); RF-28 / CA-6 (conferência manual na Fase 6); RF-32 / CA-1 a CA-3 (página "Ajuda") |
| RS | RS-43 (destino só do estado da navegação; parâmetro do endereço ignorado); RS-03 (mensagem nova do login); RS-07 e RS-33 (destino, e-mail e rascunho só na memória e no estado da navegação); RS-27 (`envPrefix` só `CONTATO_` e o passo do CI do bundle) |
| Endpoints | nenhum novo; o 401 do login muda só o texto (o 400 da senha longa já mudou no PR de senhas) |
| Sequências | a tela de [`UC-01`](04-uml/sequencia/UC-01-cadastrar-cidadao.md), [`UC-03`](04-uml/sequencia/UC-03-entrar.md) e [`UC-04`](04-uml/sequencia/UC-04-sair.md); [`UC-42`](04-uml/sequencia/UC-42-consultar-ajuda.md); [trecho comum, seção 3](04-uml/sequencia/transversal-cadeia-de-seguranca.md) |
| Arquivos novos | `src/destinoSeguro.js`, `src/textosDeLista.js` (e `textosDeLista.test.js`); `components/Modal/`, `components/AvisoDeSaida/` e `components/CampoDataDeNascimento/`; `pages/AjudaPage/` e `pages/NaoEncontradaPage/` (cada pasta com `.jsx`, `.module.css` e `.test.jsx`); o `Layout` fica dentro de `App.jsx`, e `montarData` é exportação nova de `pages/CadastroCidadaoPage/validacao.js`. Não entram no PR 4: `formatarData.js` (fatia 4) e `SessaoProvider.esquecer()` (fatia 6, com a `NovaSenhaPage`, única que o chama) |
| Telas e arquivos alterados | `App` (passa a roteador de dados, com o `Layout` na rota raiz, ver abaixo); `NaoEncontradaPage` (rota `*`); `AjudaPage` (rota `/ajuda`); `Navbar` (menu por perfil, botão "Menu" e a mensagem ao sair), `Footer` (link "Ajuda"), `HomePage` (`state.mensagem`), `Alert` (foco e leitor de tela), `FormField` (ponto final da dica e atributos dos campos), `Modal` ("Sair sem salvar?", aberto pelo `AvisoDeSaida`, que não bloqueia a ida forçada ao login), `RegrasDaSenha` ("Não atendido"); `apiClient` (`aoReceber401` e resposta sem corpo), `SessaoProvider` (`entrar` com `usuarioService.buscarEu()` depois do login, sem sessão parcial se ele falhar; `guardarRascunho`, `retomarRascunho`, `temRascunho`), `ProtectedRoute` (`state.destino`), `LoginPage` (`state.sessaoExpirada`), `CadastroCidadaoPage` (data em três campos, nome aparado, `AvisoDeSaida`), `validacao.js` e `regraDaSenha.js` (`naoAtendido`); no backend, `UsuarioService.criarUsuario` (nome aparado) e o texto de `ApiExceptionHandler.tratarCredenciaisInvalidas`, sem assinatura nova; `vite.config.js` (`envDir` e `envPrefix`) e o passo do CI do RS-27 |
| Banco | nada |
| Depende de | fatia 1 e PR de senhas |

A janela "Sair sem salvar?" usa o `useBlocker` do React Router, que só funciona com roteador de
dados: com o `<BrowserRouter>` atual de `frontend/src/App.jsx` ele lança "must be used within a
data router" (conferido na documentação oficial da biblioteca). Por isso este PR migra o `App` de `<BrowserRouter>` para
`createBrowserRouter` + `RouterProvider` (de `react-router/dom`, que liga o `flushSync` do `react-dom`), do mesmo pacote `react-router`, sem biblioteca nova. O
`SessaoProvider` (que chama `navigate` no 401), a `Navbar` e o `Footer` ficam dentro do
`RouterProvider`, no elemento de layout da rota raiz: o `SessaoProvider` envolve a `Navbar`, o
`<Outlet />` das rotas filhas e o `Footer`. Só os testes que montam componente com `useBlocker`
(os das páginas de formulário) passam a usar `createMemoryRouter` + `RouterProvider`; o `App` cria
o roteador dentro do componente (`useState(() => createBrowserRouter(rotas))`), para ler o
endereço ao montar e não na importação, e o `App.test.jsx` continua como está;
os demais continuam com `MemoryRouter` (conferir na documentação oficial da biblioteca antes do código). `useSearchParams`
funciona nos dois modos.

O `Pagination` não entra aqui: nasce na fatia 2, com a primeira lista paginada.

### Fatia 2 — Organizações e aprovação

| | |
|---|---|
| Ordem | essenciais: UC-02, UC-25, UC-44, UC-26, UC-27, UC-43; importantes: UC-13, UC-14 |
| RF | RF-03 (inclusive CA-7 a CA-10: links, "Confirmar senha", data em três campos (com o `CampoDataDeNascimento` do PR 4), login com o e-mail preenchido e, desde o PR 4, o e-mail conferido com o link "Ajuda", que a `LoginPage` já mostra com `state.email`; pelo CA-8, revisto no PR de senhas e no teste do usuário, também a lista de regras, os avisos imediatos, o medidor de força com o motivo e o aviso de senha vazada de RF-01 / CA-9, CA-15, CA-16 e CA-18 a CA-20), RF-02 (CA-5), RF-08 (inclusive CA-9: confirmação antes de rejeitar organização aprovada; CA-10 e CA-11: lista vazia sem filtro e com filtro de status), RF-07, RF-10 (a moderação por rejeição); RF-11 / CA-9 em "Minha organização"; RNF-10 / CA-12 (primeira lista paginada) e as regras do RNF-10 nas telas novas; RNF-09 / CA-5 repetido nos dois campos de senha da `CadastroOrganizacaoPage`. **Decisões do usuário de 2026-12-03:** RF-03 / CA-3 reescrito (link completado na tela e duas mensagens de recusa, [ADR-034](decisoes/ADR-034-link-completado-na-tela.md); a mesma regra vale no link de "Minha organização", RF-07); RF-04 / CA-11 (no login, a mensagem do cadastro some em qualquer erro do envio, 401, 429, falha de rede ou 5xx, e o e-mail conferido continua); RF-06 / CA-9 ("Entre para ver esta página." quando o `ProtectedRoute` leva ao login; a sessão expirada tem precedência, e a mensagem some no erro do envio); RF-08 / CA-12 (cartões abaixo de 768 px, com "Ver descrição completa" e "Mostrar menos" quando a descrição tem mais de 160 caracteres); RNF-10 / CA-14 (título da aba em toda tela, com o prefixo "Erro: " só depois do envio recusado); RNF-10 / CA-15 (o sucesso passageiro num aviso que fecha sozinho em 5 segundos e não leva o foco, o `Toast`; com ele, RF-04 / CA-5 e RNF-10 / CA-4 revistos, na `HomePage`, na `MinhaOrganizacaoPage` e na `AdminOrganizacoesPage`); RF-04 / CA-12 (a saída que falha, por rede ou 5xx, mantém a sessão e mostra "Não foi possível sair agora. Verifique sua conexão e tente de novo." com "Tentar de novo", no `Navbar`; "Você saiu da sua conta." só depois que o servidor confirma); **aprovação com registro para auditoria** (RF-08 / CA-13 a CA-19, com CA-2, CA-7 e CA-8 alterados: aprovar exige pelo menos um item conferido e uma observação de 10 a 500 caracteres, gravados no histórico com o `ADMIN` da sessão e a data do servidor; o `ADMIN` lê o histórico, que ninguém altera; a aprovação é feita numa janela, e o histórico tem tela própria). **Cenários antecipados (decisões do usuário em 2026-12-03 sobre os riscos de [`cenarios/fatia-2.md`](cenarios/fatia-2.md)):** RF-08 / CA-20 a CA-33 (a janela mostra os dados, o e-mail não confirmado, o aviso de nome repetido, o destino do link e a última decisão; a aprovação leva a versão e responde 409 quando os dados mudaram; cada decisão guarda a cópia dos dados; "Editada depois da aprovação"; dica e contador do motivo; ações por status; lista recarregada e foco depois da decisão; erros dentro da linha ou da janela; sem rascunho no 401; filtro "Pendente" por padrão, com o filtro e a página no endereço; histórico da organização sem responsável); RF-03 / CA-11 e CA-12 (contador da descrição e dica do link) e CA-1 e CA-9 revistos (mensagem nova e destino "Minha organização"); RF-07 / CA-3 revisto (aviso fixo e "Salvar e pedir nova análise"); RF-04 / CA-5 e CA-12 revistos ("Saindo...", a navegação depois da resposta e o aviso "Sua conta continua aberta neste computador. …", que persiste ao navegar, no lugar de "Não foi possível sair agora."); RNF-10 / CA-15 revisto (tempo pelo texto, de 3 a 6 s, e dois lugares, no lugar dos 5 segundos fixos) e CA-16 (prazo de 20 s); RNF-09 / CA-2 (bloqueio por organização). São 57 critérios: RF-02 / CA-5, RF-03 / CA-1 a CA-12, RF-04 / CA-11 e CA-12, RF-06 / CA-9, RF-07 / CA-1 a CA-6, RF-08 / CA-1 a CA-4 e CA-6 a CA-33 e RNF-10 / CA-14 a CA-16 |
| RS | RS-01, RS-02, RS-06, RS-08 a RS-17, RS-20 a RS-23, RS-26, RS-30, RS-31, RS-32 (só o histórico da organização sem responsável, ADR-036), RS-33 a RS-35, RS-48 (cenários antecipados), RS-46 (o teste "RS-46: digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa" repetido no cadastro de organização) e RS-47 (os testes de tela (a), (c), (g) e (h) da consulta de senha vazada repetidos no cadastro de organização; os demais comprovam o hook, que é o mesmo) |
| Endpoints | 10, 11, 12, 14, 15, 16 e, com a aprovação com registro, o 41 (novo); com os cenários antecipados, o 42 (novo); o 15 passa a receber o `AprovacaoRequest`, com `versao`, e a responder 409; o 12 e o 16 passam a responder 409 na falha de versão; a `CadastroOrganizacaoPage` também chama o 40, do PR de senhas |
| Sequências | [`UC-02`](04-uml/sequencia/UC-02-cadastrar-organizacao.md), [`UC-13`](04-uml/sequencia/UC-13-consultar-perfil-da-organizacao.md), [`UC-14`](04-uml/sequencia/UC-14-editar-perfil-da-organizacao.md), [`UC-25`](04-uml/sequencia/UC-25-listar-organizacoes.md), [`UC-26`](04-uml/sequencia/UC-26-aprovar-organizacao.md), [`UC-27`](04-uml/sequencia/UC-27-rejeitar-organizacao.md), [`UC-43`](04-uml/sequencia/UC-43-consultar-historico-de-decisoes.md), [`UC-44`](04-uml/sequencia/UC-44-consultar-analise-da-organizacao.md); as mensagens `consultarAnalise` e `aprovar` de [`UC-34`](04-uml/sequencia/UC-34-carregar-dados-de-demonstracao.md), que é da fatia 6; pelos critérios de 2026-12-03, a tela de [`UC-03`](04-uml/sequencia/UC-03-entrar.md), de [`UC-04`](04-uml/sequencia/UC-04-sair.md) (o aviso passageiro e a falha ao sair, com o diagrama 2) e de [`UC-35`](04-uml/sequencia/UC-35-consultar-sobre-o-nome.md) e a seção 3 do [trecho comum](04-uml/sequencia/transversal-cadeia-de-seguranca.md) |
| Telas | `CadastroOrganizacaoPage` (com `RegrasDaSenha` e `dadosPessoais`, `avisoDaSenha`, `avisoDaConfirmacao`, `conferirConfirmacao`, "Confirmar senha" com `confirmacao` e `sucesso`, o `useConsultaDeVazamento` com o `balao` em "Senha" e `vazada` no `RegrasDaSenha`, e o mesmo `validarCadastro` nos dados do responsável, sem regra de senha própria), `AdminOrganizacoesPage` (abaixo de 768 px, um cartão por organização, com a descrição resumida em até 3 linhas pelo CSS (`line-clamp`) e, quando ela tem mais de 160 caracteres, "Ver descrição completa" ou "Mostrar menos"; a partir de 768 px, tabela: marcação e CSS da página, RF-08 / CA-12), `MinhaOrganizacaoPage` (com o aviso de organização não aprovada); componentes `Toast` e `Pagination` (nascem aqui), e a confirmação do `Modal`; `organizacaoService`; o link "Cadastrar uma organização" na `LoginPage` e na `CadastroCidadaoPage`. **Desde 2026-12-03:** o módulo `src/link.js` (`completarLink` e `validarLink`) no campo do link da `CadastroOrganizacaoPage` e da `MinhaOrganizacaoPage`; no backend, `LinkValido` e `LinkValidoValidator`; a `LoginPage` com "Entre para ver esta página." (`state.telaProtegida`, posto pelo `ProtectedRoute`) e sem ela nem a mensagem do cadastro depois de um erro do envio (401, 429, falha de rede ou 5xx); o título da aba em **todas** as páginas, as que já existem (`HomePage`, `LoginPage`, `CadastroCidadaoPage`, `SobreONomePage`, `AjudaPage`, `NaoEncontradaPage`) e as desta fatia: o `<title>` do React 19 dentro de cada página, sem biblioteca nova, o `App` sem `document.title` e o `index.html` sem `<title>`; "Carregando · Tsugira" e "Sem permissão · Tsugira" no `ProtectedRoute` e "Em breve · Tsugira" no marcador `emBreve` do `App.jsx`; o aviso passageiro `Toast({ aoFechar, children })` (RNF-10 / CA-15) na `HomePage` ("Você saiu da sua conta.", no lugar do `Alert` com o foco), na `MinhaOrganizacaoPage` ("Dados atualizados." e "Dados enviados para nova análise.") e na `AdminOrganizacoesPage` ("Organização aprovada." e "Organização rejeitada."); pela falha ao sair (RF-04 / CA-12), o `SessaoProvider.sair()` sem ignorar a falha do pedido e o `Navbar` com o `Alert` de erro e o `Button` "Tentar de novo", sem componente, método público nem chamada de API novos. O componente `Table` não é criado: a tabela da lista de organizações é marcação da `AdminOrganizacoesPage`. **Aprovação com registro para auditoria:** na `AdminOrganizacoesPage`, a janela de aprovação (o `Modal`, com o `fieldset` "O que você conferiu?", o campo "Observação" com contador e o aviso do RS-30, aprovado pelo usuário em 2026-12-03, AU-3), a função `validarAprovacao(conferencias, observacao)` e a ação "Ver histórico"; a página nova `HistoricoOrganizacaoPage`, em `/admin/organizacoes/:id/historico`, atrás do `ProtectedRoute` com o perfil `ADMIN`; `organizacaoService.aprovar(id, dados)` e `organizacaoService.listarDecisoes(id)`; a constante `CONFERENCIA_APROVACAO` em `textosDeLista.js`; no backend, `ConferenciaAprovacao`, `AprovacaoRequest`, `DecisaoResponse`, `ValoresDeEnumValidator`, `OrganizacaoService.listarDecisoes` e a regra de perfil do caminho do histórico no `SecurityConfig`. Sem dependência nova e sem componente reutilizável novo. **Cenários antecipados:** na `AdminOrganizacoesPage`, a consulta de análise ao abrir a janela (`organizacaoService.consultarAnalise(id)`), a quarta caixa, a `versao` no envio, o 409 dentro da janela, o filtro "Pendente" por padrão com `status` e `pagina` no endereço, a lista pedida de novo depois da decisão, os avisos "Editada depois da aprovação" e "Última decisão", as ações por status e o erro dentro da linha ou da janela; na `HistoricoOrganizacaoPage`, a lista ordenada e os "Dados analisados"; na `MinhaOrganizacaoPage`, o aviso fixo e "Salvar e pedir nova análise"; na `CadastroOrganizacaoPage`, a mensagem nova e `state.destino`; nos `CamposDaOrganizacao`, o contador e a dica; no `Navbar`, "Saindo...", a janela "Sair sem salvar?" antes do pedido e o aviso de erro que persiste; no `SessaoProvider`, o `sair()` que navega depois do 204 e `formularioAlterado` com `marcarFormularioAlterado(alterado)`; no `AvisoDeSaida`, o aviso ao provedor e a passagem de `state.saiu`; no `Toast`, o tempo pelo texto e a prop `noLugar`; no `apiClient`, o prazo de 20 s. No backend, `OrganizacaoController.consultarAnalise` e `OrganizacaoService.consultarAnalise`, `AnaliseOrganizacaoResponse`, `NomeRepetidoResponse`, `UltimaDecisaoResponse`, `Organizacao.versao` e `Organizacao.editadoEm`, a cópia em `DecisaoOrganizacao`, `OrganizacaoRepository.findByNomeAndIdNotOrderByIdAsc`, `DecisaoOrganizacaoRepository.buscarUltimasPorOrganizacao`, `ApiExceptionHandler.tratarConflitoDeVersao` e a regra de perfil do caminho da análise no `SecurityConfig`. Sem dependência nova: `@Version` é do JPA, e `AbortSignal.timeout` e `URL`, do navegador |
| Banco | até a aprovação com registro, nenhuma migração: `organizacao` e `decisao_organizacao` já estão na V1. Com ela, a migração `V2_1`: a coluna `decisao_organizacao.observacao` e a tabela `decisao_conferencia`, sem `UPDATE` nas linhas existentes ([`er.md`](04-uml/er.md#chaves-unicidade-e-índices)). Com os cenários antecipados, a mesma `V2_1` cria também `organizacao.versao` (`BIGINT NOT NULL DEFAULT 0`), `organizacao.editado_em` (`DATETIME NULL`) e, em `decisao_organizacao`, `nome`, `descricao`, `cidade`, `uf` e `link` (todas `NULL`), e `decisao_conferencia.conferencia` tem 40 caracteres |
| Depende de | fatia 1: `UsuarioService.criarUsuario`, o login e a conta `ADMIN`; PR 4: componentes e módulos do RNF-10 |

RF-08 / CA-5 (rejeitar tira a oportunidade da busca) e a segunda metade de RF-08 / CA-2 (a
organização aprovada consegue publicar) só podem ser comprovados com oportunidades: os testes
desses dois pontos entram na fatia 4.

### Fatia 3 — Categorias (CRUD 1)

| | |
|---|---|
| Ordem | UC-09, UC-28, UC-29, UC-30; todos essenciais |
| RF | RF-09 (CA-1 a CA-19), RF-10 (CA-1, CA-3), RF-06 (CA-3). **Cenários antecipados (decisões do usuário em 2026-12-03 sobre os riscos de [`cenarios/fatia-3.md`](cenarios/fatia-3.md)):** RF-09 / CA-10 a CA-18 (o histórico das categorias, só de inserção, gravado na mesma transação; o motivo obrigatório ao renomear e ao remover, com as janelas; o nome normalizado, com o teto de 200 no valor bruto, o tamanho de 3 a 60 e a letra conferidos depois; os pedidos simultâneos respondendo 409; a categoria que sumiu; e renomear para o mesmo nome) e CA-1, CA-6, CA-7 e CA-9 alterados (a evidência por `GET /api/categorias`, a remoção por `POST /api/categorias/{id}/remocao` e o texto novo do 409). **Depois do teste do usuário (2026-12-03):** RF-09 / CA-19, novo (o nome repetido conferido por uma chave só de letras, sem acentos, maiúsculas, dígitos, espaços nem pontuação), e os textos revistos de CA-2, CA-14, CA-16 e CA-18 (o 409 com o nome da categoria que já existe) e de CA-6, CA-8 e CA-13 (a janela de remover). São 22 critérios: RF-09 / CA-1 a CA-19, RF-10 / CA-1 e CA-3 e RF-06 / CA-3 |
| RS | RS-06, RS-08 a RS-10, RS-12, RS-16, RS-17, RS-20, RS-22, RS-23, RS-26, RS-49 |
| Endpoints | 17, 18, 19, 20; o 20 troca de rota, para `POST /api/categorias/{id}/remocao`, e `DELETE /api/categorias/{id}` deixa de existir (405); o 19 passa a receber o `RenomeacaoCategoriaRequest`, com `motivo`; o 18 e o 19 respondem 409 no nome repetido pela chave, com o nome da categoria que já existe, e na corrida pelo nome, com a mensagem sem o nome |
| Sequências | [`UC-09`](04-uml/sequencia/UC-09-listar-categorias.md), [`UC-28`](04-uml/sequencia/UC-28-criar-categoria.md), [`UC-29`](04-uml/sequencia/UC-29-editar-categoria.md), [`UC-30`](04-uml/sequencia/UC-30-remover-categoria.md) |
| Telas | `AdminCategoriasPage`, em `/admin/categorias`, com o item "Categorias" no menu do `ADMIN` (`Navbar`); `categoriaService` (`listar()`, `criar(dados)`, `atualizar(id, dados)` e `remover(id, dados)`, este com `post`). Um `Modal` para criar e editar e outro para remover, com o campo "Motivo" ao editar e ao remover; o resultado num `Toast` no lugar; a lista pedida de novo depois de cada ação. As peças da pasta da página: `JanelaDeCategoria`, `CartaoDeCategoria` e `LinhaDeCategoria` (em `CategoriaNaLista.jsx`) e `regrasDaCategoria.js` (`validarCategoria`, `normalizarNome`, `semConfirmacao`). A janela de remover é a própria confirmação, com o botão "Remover categoria" no estilo destrutivo (`Button` com `variant="danger"`, o único acréscimo a um componente reutilizável, só de estilo). Nenhum componente reutilizável novo. No backend, `CategoriaController`, `CategoriaService` (com `normalizarNome` e `chaveDe`), `CategoriaRepository` (com `findByChave`), `Categoria` (com `chave`), `DecisaoCategoria`, `AcaoCategoria`, `DecisaoCategoriaRepository`, `CategoriaRequest`, `RenomeacaoCategoriaRequest`, `RemocaoCategoriaRequest`, `CategoriaResponse`, e, no `SecurityConfig`, o par público `GET /api/categorias` e as regras de perfil de `POST /api/categorias`, `PUT /api/categorias/*` e `POST /api/categorias/*/remocao`. Sem dependência nova: a normalização é um laço por pontos de código, com as categorias de caractere do próprio Java, e a chave usa `java.text.Normalizer` e as classes `\p{M}` e `\p{L}`, também do próprio Java |
| Banco | o teste de RF-10 / CA-1 confere as seis categorias da V2. Migração `V2_2` (`V2_2__historico_de_categorias.sql`): a tabela `decisao_categoria`, sem chave estrangeira para `categoria`, só com `fk_decisao_categoria_autor`, sem `INSERT`, `UPDATE` nem `DELETE` nela; e, depois do teste do usuário, a coluna `categoria.chave VARCHAR(180) NOT NULL`, com o índice único `uk_categoria_chave` e as chaves das seis categorias da V2 gravadas por `UPDATE`, com o valor literal ([`er.md`](04-uml/er.md#chaves-unicidade-e-índices)). A V3 continua reservada para a fatia 4. No teste de repositório de RF-09 / CA-7, a linha de `oportunidade` é inserida por SQL (item 15 dos cenários) |
| Depende de | fatia 1 (login do `ADMIN`); fatia 2 (a entidade `Organizacao`) |

Remover categoria (UC-30) recusa a que está em uso, e para isso chama
`OportunidadeRepository.existsByCategoriaId`. Por isso **esta fatia cria a entidade
`Oportunidade` e o `OportunidadeRepository` só com esse método**; o resto do repositório vem na
fatia 4. A tabela já existe desde a V1. O filtro de categoria da busca pública (parte de
RF-09 / CA-1 e CA-6) e o nome novo na oportunidade (parte de CA-5) são comprovados na fatia 4;
nesta fatia, a evidência de CA-1 e de CA-6 é `GET /api/categorias` passar a trazer, ou deixar de
trazer, a categoria (item 12 de [`cenarios/fatia-3.md`](cenarios/fatia-3.md)). O histórico das
categorias não tem tela nem endpoint de leitura: RF-09 / CA-10 é comprovado pelos testes do
service, do repositório e do controller, que leem a tabela direto.

### Fatia 4 — Oportunidades (CRUD 2)

| | |
|---|---|
| Ordem | essenciais: UC-15, UC-16, UC-17, UC-18 (a dona remove), UC-10 (com as sugestões de cidade), UC-11; importantes: selo e atalho de RF-17, e UC-18 pelo `ADMIN` (RF-18) |
| RF | RF-11 a RF-16 (de RF-16: CA-1, CA-4, CA-5, CA-6; de RF-11: CA-7 e CA-8, local e início, e CA-9 no formulário; de RF-15: CA-8, sugestões de cidade, CA-9, "Limpar filtros", CA-10, filtros e página no endereço, e CA-11, cidade aplicada só por "Buscar", `Enter`, sugestão ou escolha de categoria ou público), RF-17, RF-18, RF-10 (CA-2, CA-4), RF-06 (CA-2, CA-4), RF-08 (CA-5); RNF-10 / CA-11 e CA-12 (busca e "Minhas oportunidades"; a página no endereço da lista de organizações passou à fatia 2, RF-08 / CA-32) |
| RS | RS-06, RS-08 a RS-14, RS-16 a RS-18, RS-20 a RS-23, RS-26, RS-30, RS-32, RS-35, RS-48 e RS-50 (os oito últimos a partir do RS-23, com a parte desta fatia, pelas decisões de 2026-12-03); o RS-09 já tem o par das sugestões de cidade e os testes dele |
| Endpoints | 13, 21, 22, 23, 24, 25 (agora `POST /api/oportunidades/{id}/remocao`) e 35; mudam de comportamento, sem mudar de rota, o 10 e o 12 (nome da organização normalizado; no 12, a trava do nome pela chave), o 20 (categoria removida em corrida) e o 42 (nome repetido pela chave) |
| Sequências | [`UC-10`](04-uml/sequencia/UC-10-buscar-oportunidades.md) (diagramas 1 e 2), [`UC-11`](04-uml/sequencia/UC-11-ver-detalhe-da-oportunidade.md), [`UC-15`](04-uml/sequencia/UC-15-criar-oportunidade.md), [`UC-16`](04-uml/sequencia/UC-16-listar-minhas-oportunidades.md), [`UC-17`](04-uml/sequencia/UC-17-editar-oportunidade.md), [`UC-18`](04-uml/sequencia/UC-18-remover-oportunidade.md); a chamada do [`UC-13`](04-uml/sequencia/UC-13-consultar-perfil-da-organizacao.md) na `OportunidadeFormPage` |
| Telas | `BuscaPage` (sugestões de cidade, "Limpar filtros", paginação, filtros e página no endereço, anúncio do resultado e só a última resposta), `OportunidadeDetalhePage` (ainda sem o formulário de inscrição; "Atualizada em", "Voltar para os resultados" e, para o `ADMIN`, a janela de remoção com motivo), `MinhasOportunidadesPage` (paginação, ordem pela criação, a removida pelo `ADMIN` com data e motivo, o aviso de organização não aprovada e a janela de remoção), `OportunidadeFormPage` (local, início, teto de um ano, dicas e o aviso de organização não aprovada), atalho "Oportunidades para mulheres" na `HomePage`; componentes `Card`, `CampoDeDataEHora` e `LinkExterno` (este, movido de `PecasDaOrganizacao.jsx`); `oportunidadeService`; módulos `formatarData.js` (RNF-10 / CA-5, que saiu do PR 4; já existe desde a fatia 2), `normalizarTexto.js` (movido de `regrasDaCategoria.js`) e `regrasDaOportunidade.js`; `semConfirmacao` passa a `mensagens.js` |
| Banco | migração **V3**: em `oportunidade`, `local`, `inicio`, `criada_em`, `editada_em`, `chave_titulo`, a coluna gerada `chave_ativa` e o índice único `uk_oportunidade_organizacao_chave_ativa`; a tabela `decisao_oportunidade`, com `fk_decisao_oportunidade_oportunidade` e sem chave estrangeira para `usuario` ([`er.md`](04-uml/er.md)). Migração **V3_1** (rodada 1 do `/gate`): `oportunidade.versao BIGINT NOT NULL DEFAULT 0`, a trava otimista da oportunidade (RS-50). Consultas JPQL `buscarDisponiveisAbertas`, `sugerirCidades` e `listarDaOrganizacao` |
| Backend novo | `OportunidadeController`, `OportunidadeService`, `TextoNormalizado` (pacote `service`; recebe a normalização e as chaves que estavam no `CategoriaService`), `DecisaoOportunidadeRepository`, `InscricaoRepository` (só a contagem), as entidades `DecisaoOportunidade` e `Inscricao`, a enumeração `AcaoOportunidade` e os records `OportunidadeRequest`, `RemocaoOportunidadeRequest`, `OportunidadeResponse`, `OportunidadeDetalheResponse` e `MinhaOportunidadeResponse`. Nenhuma dependência nova |
| Depende de | fatias 1, 2 (organização aprovada) e 3 (categorias) |

Editar oportunidade (UC-17) não deixa as vagas ficarem abaixo das inscrições aceitas, e para isso
chama `InscricaoRepository.countByOportunidadeIdAndStatus`. Por isso **esta fatia cria a entidade
`Inscricao` e o `InscricaoRepository` só com esse método**; o resto vem na fatia 5. A trava de
local, início e modalidade com inscrição aceita (RF-13 / CA-8) está no contrato do
[`UC-17`](04-uml/sequencia/UC-17-editar-oportunidade.md), marcada "fatia 5": é construída e
comprovada com as inscrições, usando essa mesma contagem. A retirada pela denúncia (RF-31) e a
remoção em lote da exclusão de conta (fatia 6) ainda não gravam o registro do RS-50: a primeira
depende do CO-8, e a segunda é pergunta em aberto em
[`06-rastreabilidade.md`](06-rastreabilidade.md#fatia-4-oportunidades). O aviso
"Oportunidade indisponível" para quem estava inscrito (parte de RF-14 / CA-2 e de RF-18 / CA-1) é
comprovado na fatia 5.

### Fatia 5 — Inscrições (CRUD 3)

| | |
|---|---|
| Ordem | UC-21, UC-22, UC-23, UC-24, UC-19, UC-20; todos essenciais |
| RF | RF-19 a RF-24 (inclusive RF-19 / CA-10, o próximo passo depois da inscrição, RF-20 / CA-5, início e local da inscrição aceita, e RF-20 / CA-6, o próximo passo da inscrição recusada), RF-16 (CA-2, CA-3), RF-06 (CA-5). **Dos cenários da fatia 5 (2026-12-04):** os critérios novos RF-16 / CA-11 a CA-13, RF-19 / CA-11 a CA-13, RF-20 / CA-7 a CA-9, RF-21 / CA-7, RF-22 / CA-7 e CA-8, RF-23 / CA-6 a CA-8 e RF-24 / CA-9 e CA-10; os revistos RF-19 / CA-8, RF-20 / CA-3, CA-5 e CA-6, RF-22 / CA-1 e CA-6 e RNF-10 / CA-12 (nas cinco listas); e RF-13 / CA-8, a trava de local, início e modalidade, construída aqui, com a cidade e a UF desde a rodada 1 do `/gate` |
| RS | RS-06, RS-08 a RS-14, RS-16 (agora com a `mensagem`), RS-17, RS-20, RS-22, RS-23, RS-26, RS-30, RS-31, RS-33, RS-48 (a trava com inscrição aceita e o aviso de edição depois da inscrição) |
| Endpoints | 26, 27, 28, 29, 30, 31; o 30 muda de resposta, sem mudar de rota (`InscricoesOportunidadeResponse`, com as vagas), e o 24 passa a responder o 409 da trava. O 22, público, não muda (RS-22) |
| Sequências | [`UC-19`](04-uml/sequencia/UC-19-listar-inscricoes-da-oportunidade.md), [`UC-20`](04-uml/sequencia/UC-20-alterar-status-da-inscricao.md), [`UC-21`](04-uml/sequencia/UC-21-inscrever-se.md), [`UC-22`](04-uml/sequencia/UC-22-listar-minhas-inscricoes.md), [`UC-23`](04-uml/sequencia/UC-23-editar-mensagem-da-inscricao.md), [`UC-24`](04-uml/sequencia/UC-24-cancelar-inscricao.md); o ramo da trava e a carga da edição no [`UC-17`](04-uml/sequencia/UC-17-editar-oportunidade.md) e a conferência da inscrição na oportunidade encerrada no [`UC-11`](04-uml/sequencia/UC-11-ver-detalhe-da-oportunidade.md) |
| Telas | formulário de inscrição, "Você já está inscrito" e o próximo passo na `OportunidadeDetalhePage`, `MinhasInscricoesPage`, `InscricoesOportunidadePage`; `inscricaoService`. **Dos cenários:** local, início e modalidade (e, desde a rodada 1 do `/gate`, cidade e UF) desativados na `OportunidadeFormPage` quando há inscrição aceita, lida do endpoint 30 (`vagasPreenchidas`); o link "Ver inscrições" na `MinhasOportunidadesPage`, só com a organização `APROVADA`; o `Pagination` com a prop `titulo` (foco no título da lista), nas cinco listas |
| Banco | nenhuma migração (o item 23 dos cenários decidiu sem a V4 nesta fatia, e a V4 continua sendo a da fatia 6): os campos novos das respostas vêm de colunas da V3 (`local`, `inicio`, `modalidade`, `editada_em`, `vagas`) e da contagem de inscrições aceitas, que já existe |
| Backend novo | `InscricaoController`, `InscricaoService` e o record `InscricoesOportunidadeResponse`, além dos records de inscrição já previstos (`InscricaoRequest`, `InscricaoMensagemRequest`, `StatusInscricaoRequest`, `InscricaoResponse`, `InscritoResponse`); no `InscricaoRepository`, `existsByUsuarioIdAndOportunidadeId`, `findByUsuarioId`, `findByUsuarioIdAndOportunidadeId` e `findByOportunidadeId` (`deleteByUsuarioId` é da fatia 6, com o UC-08); `Oportunidade.estaDisponivel()`. Nenhuma dependência nova ([resumo em `classes.md`](04-uml/classes.md#o-que-a-fatia-5-acrescentou)) |
| Depende de | fatias 1, 2 e 4 |

Ao fim desta fatia os três CRUDs do edital estão operáveis pela interface, e todos os requisitos
essenciais estão construídos.

### Fatia 6 — Usuários, recuperação de senha, "Como funciona" e indicadores

| | |
|---|---|
| Ordem | importantes: UC-31, UC-32, UC-06, UC-07, UC-08, UC-36, UC-37, UC-38; depois UC-34; por último, o desejável: UC-12 |
| RF | RF-25 (inclusive CA-7, confirmação antes de desativar), RF-05 (inclusive CA-7, "Confirmar nova senha" e a lista de regras da mesma fonte, sem dica em texto, e CA-8, corte das outras sessões), RF-27, RF-29 (inclusive CA-9, o e-mail levado do login, e CA-10, a tela "Criar nova senha"), RF-30 (inclusive CA-4, o link na página inicial), RF-26; a frase nova do aviso de privacidade (RF-01 / CA-6; o RF-01 / CA-14 passou ao PR 4 e o RF-03 / CA-10, à fatia 2); RF-04 / CA-6 (link "Esqueci minha senha" junto do bloqueio); RNF-08. **Do PR de senhas:** RF-05 / CA-9 (conjunto completo do cadastro em "Nova senha", com o nome e o e-mail da conta no medidor; "Senha atual" só com os avisos de caractere e de senha longa) e CA-10 (balão de senha vazada, pelo mesmo hook do cadastro, e aviso de senha igual à atual, sem bloquear); RF-27 / CA-8 (avisos de caractere e de senha longa na senha da exclusão); RF-29 / CA-10 (sem dica em texto), CA-11 (conjunto completo em "Criar nova senha", sem dados pessoais no medidor) e CA-12 (aviso de senha vazada e de senha igual à anterior, com a resposta `RedefinicaoSenhaResponse` e `state.aviso` no login); os textos revistos de RF-05 / CA-7 e RF-29 / CA-6; RNF-09 / CA-5 repetido nos campos de senha das telas desta fatia. O RF-01 / CA-19 saiu desta fatia: depois do teste do usuário, é do PR de senhas. **Cenários da fatia 6 (2026-12-04):** RF-03 / CA-14, RF-05 / CA-11 a CA-13, RF-07 / CA-7, RF-08 / CA-33 a CA-39, RF-16 / CA-14 e CA-15, RF-25 / CA-8 a CA-10, RF-26 / CA-3 a CA-5, RF-27 / CA-9 a CA-12, RF-29 / CA-13 e CA-14, RF-30 / CA-5, RNF-08 / CA-1; RF-29 / CA-8 foi removido (ADR-040) |
| RS | RS-01 a RS-04, RS-06 a RS-12, RS-14, RS-15 (decisão só a partir do status certo, fatia 6), RS-16 a RS-18, RS-22, RS-23, RS-26, RS-27, RS-29 (com a trava da PL-13 e, desde o contrato da fatia 6, a IN-5 e a demonstração já carregada), RS-30, RS-32 a RS-34, RS-36 (com o executor de 2 threads e fila de 100) a RS-42 (o RS-38 só por e-mail, ADR-040); RS-50 (o registro `REMOVIDA` na exclusão da organização); RS-51 e RS-52 (contrato da fatia 6); RS-46 (nos campos de senha desta fatia, inclusive "RS-46: digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa" em "Nova senha") e RS-47 (os testes de tela (a), (c), (g) e (h) da consulta repetidos na troca e na redefinição; a senha igual à atual e à anterior) |
| Endpoints | 5, 6 (agora 200 com cookie novo), 7, 8, 9 (com `motivo` e o registro do RS-51), 32, 33 e 34 (200 com `RedefinicaoSenhaResponse`, desde o PR de senhas; sem IP nem 429 de tentativas, ADR-040); a `MeusDadosPage` e a `NovaSenhaPage` também chamam o 40, do PR de senhas, e a `MeusDadosPage` da `ORGANIZACAO`, o 11. **Contrato da fatia 6 (2026-12-04):** mudam também o 10, o 12, o 22 e o 42 (CNPJ e selo), o 14 (`contaExcluida` e `cnpj`), o 15 e o 16 (decisão só a partir do status certo, `saveAndFlush`, cópia do CNPJ e `CNPJ_CONFERIDO`); nenhum endpoint novo |
| Sequências | [`UC-06`](04-uml/sequencia/UC-06-editar-proprios-dados.md), [`UC-07`](04-uml/sequencia/UC-07-trocar-senha.md), [`UC-08`](04-uml/sequencia/UC-08-excluir-conta.md), [`UC-12`](04-uml/sequencia/UC-12-ver-indicadores.md), [`UC-31`](04-uml/sequencia/UC-31-listar-usuarios.md), [`UC-32`](04-uml/sequencia/UC-32-desativar-ou-reativar-usuario.md), [`UC-34`](04-uml/sequencia/UC-34-carregar-dados-de-demonstracao.md), [`UC-36`](04-uml/sequencia/UC-36-pedir-redefinicao-de-senha.md), [`UC-37`](04-uml/sequencia/UC-37-redefinir-senha.md), [`UC-38`](04-uml/sequencia/UC-38-consultar-como-funciona.md); diagrama 1 do [trecho comum](04-uml/sequencia/transversal-cadeia-de-seguranca.md) (corte de sessões). **Contrato da fatia 6:** também [`UC-02`](04-uml/sequencia/UC-02-cadastrar-organizacao.md), [`UC-11`](04-uml/sequencia/UC-11-ver-detalhe-da-oportunidade.md), [`UC-13`](04-uml/sequencia/UC-13-consultar-perfil-da-organizacao.md), [`UC-14`](04-uml/sequencia/UC-14-editar-perfil-da-organizacao.md), [`UC-25`](04-uml/sequencia/UC-25-listar-organizacoes.md), [`UC-26`](04-uml/sequencia/UC-26-aprovar-organizacao.md), [`UC-27`](04-uml/sequencia/UC-27-rejeitar-organizacao.md), [`UC-33`](04-uml/sequencia/UC-33-criar-admin-na-inicializacao.md) e [`UC-44`](04-uml/sequencia/UC-44-consultar-analise-da-organizacao.md); o resumo por classe está em [o que a fatia 6 acrescentou](04-uml/classes.md#o-que-a-fatia-6-acrescentou) |
| Telas | `AdminUsuariosPage`, `MeusDadosPage` (troca e exclusão com as peças de `src/regraDaSenha.js`, o `RegrasDaSenha` com `dadosPessoais` da conta em "Nova senha", `confirmacao` e `sucesso` em "Confirmar nova senha" e o `useConsultaDeVazamento` com o `balao` em "Nova senha"), `IndicadoresPage`, `EsqueciSenhaPage`, `NovaSenhaPage` (com as mesmas peças, sem `dadosPessoais`, o `useConsultaDeVazamento` com o `balao` e `state.aviso`), `ComoFuncionaPage`; o link "Esqueci minha senha" (também junto do bloqueio) e `state.aviso` na `LoginPage` (o e-mail conferido, com o link "Ajuda", passou ao PR 4); `SessaoProvider.esquecer()`, que só a `NovaSenhaPage` chama (saiu do PR 4); o quarto caso da `AjudaPage`, "Não recebo o e-mail para criar uma nova senha"; o link "Como funciona" no `Footer` e na `HomePage`; `indicadorService`; `authService.pedirRedefinicao` e `redefinirSenha`. **Contrato da fatia 6:** `JanelaDeDesativacao` (pasta da `AdminUsuariosPage`) e `validarMotivo` em `src/validacao.js`; `src/cnpj.js` (`validarCnpj`, `formatarCnpj`) e o campo "CNPJ" nos `CamposDaOrganizacao`; o selo no `DadosDaOportunidade`; o filtro "Conta excluída", o 409 de "já analisada" e a quinta caixa na `AdminOrganizacoesPage` e na `JanelaDeAprovacao`; `organizacaoService.buscarMinha()` na `MeusDadosPage` da `ORGANIZACAO` ([frontend da fatia 6](04-uml/classes.md#frontend-da-fatia-6)) |
| Banco | migração **V4** (`redefinicao_senha`, `usuario.senha_alterada_em` e, desde o contrato da fatia 6, `decisao_usuario`, `organizacao.cnpj` e `decisao_organizacao.cnpj`); migração **V4_1**, da rodada 1 do `/gate` (`organizacao.conta_excluida_em DATETIME NULL`, gravada por `UsuarioService.excluirConta` e lida em `OrganizacaoResponse.contaExcluidaEm`; UC-08, UC-25); consultas JPQL `contarDisponiveisAbertasAgrupadasPorCategoria`, `contarDisponiveisAbertasAgrupadasPorPublicoPrioritario` (duas consultas com `group by`, desde a correção do `/gate`; antes, uma contagem por categoria e uma por público) e a remoção `consumir`; derivadas `findByOrganizacaoIdAndRemovidaFalse`, `findByUsuarioIsNull` e `findByCnpjStartingWithAndIdNotOrderByIdAsc`; dados de demonstração pelo `DemoInicializador`. `marcarRemovidasPorOrganizacaoId` saiu do contrato |
| Depende de | todas as anteriores; a dependência `spring-boot-starter-mail` e as variáveis de SMTP |

- **UC-08** (excluir a conta) apaga inscrições e tira as oportunidades do ar, uma a uma, pelo
  `OportunidadeService.removerDaOrganizacao`, com um registro `REMOVIDA` para cada: só é possível
  depois das fatias 4 e 5.
- **UC-34** (dados de demonstração) chama os services de usuários, organizações, oportunidades e
  inscrições: só é possível depois da fatia 5. A classe e os testes dela são desta fatia, antes
  do requisito desejável, porque a entrega depende deles (RNF-08). O conteúdo dos dados (nomes
  fictícios, cidades, textos) é revisto na Fase 6, com a navegação completa, e conferido à mão
  na Fase 7 (RF-10 / CA-5).
- **UC-36 e UC-37** (recuperação de senha) trazem a única dependência nova do planejamento das
  lacunas e os três services da redefinição; o envio é assíncrono e fica atrás do `EmailSender`
  ([ADR-029](decisoes/ADR-029-envio-de-email-atras-de-interface.md)), em um executor de 2 threads
  e fila de 100 que descarta o excedente (seção [Configuração](#configuração)). Conferir na
  documentação oficial da biblioteca antes do código: `@Async` com `@Transactional`, `spring.task.execution.pool.*` e a
  política de descarte, que escreve uma linha de log, e as propriedades `spring.mail.*`. Desde o
  [ADR-040](decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md), o limite é só por e-mail
  normalizado: nenhum controller lê o IP, e a redefinição não tem 429.
- **UC-07** muda de contrato aqui: a troca de senha responde 200 com o cookie novo e grava o corte
  de sessões, conferido pelo `UsuarioJwtConverter` em toda requisição (RS-40).
- **PR de senhas nesta fatia.** UC-07 e UC-08 conferem a senha atual com
  `SenhaValidaValidator.conferivel` antes do `matches` (RS-32); UC-37 compara a nova senha com o
  hash gravado só depois de gastar o link e responde com `RedefinicaoSenhaResponse` (RS-47, PS-8);
  a troca mostra o aviso de senha igual à atual, calculado na tela. A consulta de senha vazada foi
  decidida pelo usuário no teste do PR de senhas (PS-9): pelo backend, com o endpoint 40, que
  nasce no PR de senhas ([UC-01, diagrama 3](04-uml/sequencia/UC-01-cadastrar-cidadao.md#diagrama-3--consulta-de-senha-vazada-na-pausa-e-ao-sair-de-senha));
  esta fatia só usa o `useConsultaDeVazamento` em "Nova senha", na troca e na redefinição, com o
  `balao` do `FormField` e `vazada` do `RegrasDaSenha` (PS-16), e repete os testes de tela (a),
  (c), (g) e (h) do RS-47.
- **UC-12** (indicadores, RF-26) é o último item das seis fatias. O outro requisito desejável, o
  RF-31, fica para depois delas.

**Item acrescentado em 2026-12-04 (ADR-039):** CNPJ opcional no cadastro de organização, com selo
de conferência na Receita dado pelo ADMIN na aprovação. Riscos e perguntas ao usuário em
[`cenarios/cnpj.md`](cenarios/cnpj.md); corte mínimo descrito no ADR. **Contrato (2026-12-04,
[RS-52](03-seguranca.md#rs-52)):** `organizacao.cnpj` opcional e sem índice único, validado por
`@CnpjValido` (teto bruto de 30, módulo 11 alfanumérico); `CNPJ_CONFERIDO` na aprovação, que não
conta sozinho e exige CNPJ gravado; a cópia `decisao_organizacao.cnpj`; o selo calculado a cada
leitura do detalhe, por `DecisaoOrganizacao.confereCnpj`; o aviso de CNPJ repetido ao `ADMIN`
(`cnpjsRepetidos`); 409 para CNPJ já conferido em organização com responsável. É o último item da
fatia e sai dela se, em 2026-12-06, ainda faltar (item 11 dos cenários).

### Publicação de teste, após a fatia 6

Plano aprovado pelo usuário em 2026-12-05, sobre os itens "Agora" de
[`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md). Nenhum caso de uso novo e
nenhum endpoint a mais (o 8 troca de verbo e de rota); uma migração (`V4_2`). Ordem: contrato,
testes, código, e só então os recursos na hospedagem, criados com a confirmação do usuário.

- **UC-33** (RS-29, RS-41, RS-55): travas de ambiente novas e a conta `ADMIN` única, no
  `AdminInicializador`; `UsuarioRepository.findByPerfilAndAtivoTrueAndIdNot`; migração `V4_2`.
- **UC-31** (RF-25; pendência do PR #27; RS-33): a lista de usuários passa a
  `POST /api/usuarios/busca`, com `BuscaUsuariosRequest` (`situacao`, `perfil` e `busca`) e
  `UsuarioRepository.listarComFiltros`; `GET /api/usuarios` sai. Na `AdminUsuariosPage`,
  situação, perfil e página no endereço, e o termo só na memória da página
  ([UC-31](04-uml/sequencia/UC-31-listar-usuarios.md)).
- **UC-32** (RS-55, PT-8): 409 ao reativar conta `ADMIN` que não é a do `ADMIN_EMAIL` atual.
- **UC-12** (RNF-08, PT-12): campo `demonstracao` em `GET /api/indicadores`, lido pelo `Layout`
  para o aviso fixo do site de demonstração.
- **`apiClient`**: a resposta que não vem da API
  ([trecho comum, seção 4](04-uml/sequencia/transversal-cadeia-de-seguranca.md#4-resposta-que-não-vem-da-api)).
- **UC-10** (RF-15 / CA-14 e CA-15; pedido do usuário em 2026-12-05; RS-16, RS-18, RS-26): o
  filtro de texto "O que você procura?", com o parâmetro opcional `texto` no endpoint 21, de 2 a
  80 caracteres depois de aparado, procurado no título e na descrição; `texto` em
  `OportunidadeController.buscar`, `OportunidadeService.buscar` e
  `OportunidadeRepository.buscarDisponiveisAbertas`; na `BuscaPage`, o campo novo, com o texto no
  endereço (`?texto=`). Sem endpoint, tabela, índice nem migração
  ([UC-10](04-uml/sequencia/UC-10-buscar-oportunidades.md)).
- **Sem diagrama de sequência** (não mudam mensagem entre camadas): a frase nova do aviso de
  privacidade (RS-31); log fixo no bloqueio do login (RS-04) e no conflito de chave única
  (RS-33); `server.forward-headers-strategy=none` (RS-24); contrato OpenAPI e Swagger só no perfil
  `dev` (RS-09, ADR-023; depois da primeira subida) e `spring.jpa.open-in-view=false`, nos
  arquivos de propriedades e na lista de pares públicos; prazos do SMTP (RS-42); e o título da
  aba (decisão do usuário em 2026-12-05; RF-28 / CA-1, RNF-10 / CA-14): só "Tsugira" na página
  inicial e no `index.html`, e nunca com prefixo de erro ([Frontend](#frontend)).
- **Hospedagem** ([implantação](#implantação-publicação-de-teste)): `backend/Dockerfile` e
  `backend/.dockerignore`, com o build da imagem no CI (RS-53); `netlify.toml`, com o teste que o
  lê (RS-54).

### Depois da fatia 6, se houver tempo — Denúncia (desejável)

Só é construído se sobrar tempo depois da fatia 6. Nenhum requisito essencial ou importante
depende dele.

| | |
|---|---|
| Ordem | UC-39 (denunciar, e a consulta "já denunciou" ao abrir o detalhe); UC-40 (listar, com a observação da oportunidade que a organização tirou do ar); UC-41 (decidir: arquivar ou retirar do ar, gravando só a denúncia ainda pendente; retirar oportunidade já removida responde 409); por último, o fechamento das pendentes na remoção pelo `ADMIN` (UC-18) e a anonimização na exclusão de conta de cidadão (UC-08) |
| RF | RF-31 (CA-1 a CA-3 e CA-7 a CA-14); P-16 (a exclusão da conta do cidadão anonimiza as denúncias dele: ficam sem vínculo e sem comentário, com motivo, situação, decisão e datas, CA-13) |
| RS | RS-06, RS-08 a RS-12, RS-14, RS-16, RS-17, RS-20, RS-22, RS-23, RS-26, RS-30, RS-32, RS-33, RS-44, RS-45 |
| Endpoints | 36, 37, 38, 39 |
| Sequências | [`UC-39`](04-uml/sequencia/UC-39-denunciar-oportunidade.md), [`UC-40`](04-uml/sequencia/UC-40-listar-denuncias.md), [`UC-41`](04-uml/sequencia/UC-41-decidir-denuncia.md); os blocos `opt` de [`UC-08`](04-uml/sequencia/UC-08-excluir-conta.md), [`UC-11`](04-uml/sequencia/UC-11-ver-detalhe-da-oportunidade.md) e [`UC-18`](04-uml/sequencia/UC-18-remover-oportunidade.md) |
| Telas | "Denunciar oportunidade" e "Você já denunciou esta oportunidade." na `OportunidadeDetalhePage`; `AdminDenunciasPage`; item "Denúncias" em "Administração" no `Navbar`; `denunciaService` |
| Banco | migração **V6** (`denuncia`, com `usuario_id` e `comentario` anuláveis, para a anonimização, e `uk_denuncia_usuario_oportunidade`, que aceita várias linhas com `usuario_id` nulo); consultas JPQL `listarParaAnalise` (sem filtrar oportunidade removida nem organização sem usuário, RS-45), `decidirSePendente`, `decidirPendentesDaOportunidade` e `anonimizarDoUsuario` |
| Depende de | todas as fatias |

A retirada do ar não é mecanismo novo: o `DenunciaService` chama o `OportunidadeService.remover`
do RF-18, que passa a fechar as denúncias pendentes quando quem remove é o `ADMIN`. O relógio é
lido uma única vez, no `DenunciaService`, e o instante segue por
`remover(Long id, Long usuarioId, LocalDateTime instante)`: a denúncia decidida e as outras
pendentes ficam com o mesmo `decididoEm` (RF-31 / CA-10); a oportunidade não guarda data de
remoção (opção (a) do usuário). A decisão é gravada antes, por
`DenunciaRepository.decidirSePendente`, atualização condicional que só muda a denúncia ainda
`PENDENTE`: 0 linhas responde 409, e só com 1 linha a retirada chama o `remover` (RS-44, PL-10).
Se a organização já tirou a oportunidade do ar, o `remover` lança `NaoEncontradoException`, que o
`DenunciaService` troca por 409 "Esta oportunidade já saiu do ar. Arquive a denúncia.", e a
transação desfaz a decisão (RF-31 / CA-14, RS-45). Nenhuma operação da organização grava em
denúncia (RS-45).
Conferir na documentação oficial da biblioteca antes do código: `ORDER BY` com `CASE` em consulta JPQL paginada,
atualização em lote `@Modifying` com parâmetro de entidade nulo e o retorno `int` das linhas
afetadas, e o efeito de uma atualização `@Modifying` sobre a entidade já lida no mesmo contexto de
persistência (`findById` antes de `decidirSePendente`).

### Regras que valem para todas as fatias

- **As regras de acesso entram aos poucos.** Cada fatia acrescenta ao `SecurityConfig` as
  operações públicas e os perfis das suas rotas, puxados pelos testes 401 e 403 do controller.
  Rota que ainda não tem regra já responde 401 a quem não tem sessão: negar é o padrão (RS-09).
- **Consulta JPQL própria: o teste de repository vem primeiro.** Os testes de controller
  exercitam a aplicação inteira, até o banco (ver
  [`06-rastreabilidade.md`](06-rastreabilidade.md#como-ler)); para as consultas JPQL próprias
  (cinco nas fatias 4 e 6: `buscarDisponiveisAbertas`, `sugerirCidades`, as duas contagens dos
  indicadores e `consumir`; `marcarRemovidasPorOrganizacaoId` saiu no contrato da fatia 6; mais
  quatro do RF-31), o teste de repository é escrito e visto falhar antes do teste de controller que
  depende delas. Para as demais consultas vale a ordem do ciclo TDD.
- **Método fora do diagrama: parar.** Diagrama e matriz mudam antes, com aprovação do usuário, e
  entram no mesmo PR do código.
- **Regras de interface (RNF-09) em toda tela nova.** Campo de senha pelo `Input`, envio pelo
  `Button` com `carregando` e campo obrigatório pelo `FormField` com `obrigatorio`
  ([contrato](04-uml/classes.md#componentes-reutilizáveis)); o teste da página leva o
  identificador do critério (`RNF-09 / CA-1` a `CA-3`).
- **Base de usabilidade (RNF-10) em toda tela nova, a partir do PR 4.** Foco depois do erro,
  datas pelo `formatarData.js` (criado na fatia 4), listas fixas pelo `textosDeLista.js`, "Sair sem salvar?" em
  formulário alterado, estados de lista ("Carregando...", lista vazia e "Tentar de novo"),
  atributos dos campos, ponto final nas dicas, em toda lista o `Pagination` com 20 por página e a
  página no endereço (`?pagina=`), e, em todo formulário que exige login, o rascunho guardado na
  sessão vencida (RF-06 / CA-8); o teste da página leva o identificador do critério
  (`RNF-10 / CA-n`). Ação destrutiva pede
  confirmação no `Modal` (regra 6 do RNF-09).

## O que a primeira fatia precisa validar

Pontos que só se comprovam com o sistema rodando. Se algum falhar, a fatia para e o diagrama ou
este documento é corrigido antes de seguir.

| Ponto | Como se valida | Origem |
|---|---|---|
| O cookie `XSRF-TOKEN` vem na primeira resposta, mesmo em 401 | teste do RS-08 em `SecurityConfigTest` | ADR-021 |
| O controller recebe o id da sessão com `@AuthenticationPrincipal Long` | primeiro teste de controller protegido (`GET /api/usuarios/eu`) | item 3 dos mecanismos confirmados |
| O login funciona em `http://localhost` no Chrome e no Firefox, com o cookie `Secure` | teste manual pela tela de login | RS-07 |
| O `.env` é lido por `spring.config.import` | o backend sobe com `mvn spring-boot:run` só com o `.env` preenchido | seção Configuração |
| O contrato não mostra `usuarioId` como parâmetro; no perfil `dev`, a interface carrega sem rota pública além das três do ADR-023 (conferir se os arquivos estáticos vêm de `/swagger-ui/**` ou de `/webjars/**`) | `GET /v3/api-docs`; abrir `/swagger-ui.html` no perfil `dev`. Desde 2026-12-05 as duas conferências são no perfil `dev`, o único em que o contrato existe (quatro pares públicos do ADR-023, e não três) | ADR-023 |
| O OSV-Scanner alcança as dependências transitivas do Maven | job `seguranca` do CI no PR da fatia | RS-28, ADR-011 |
| Os jobs de backend e de frontend do CI rodam de verdade | CI do PR da fatia, agora com `backend/pom.xml` e `frontend/package-lock.json` | RNF-07 |

## Decisões desta fase

| Decisão | Registro |
|---|---|
| Spring Boot 4.2, Jackson 3 com os padrões dele e o Flyway que o Boot gerencia | [ADR-020](decisoes/ADR-020-spring-boot-4-jackson-3-flyway-do-boot.md) |
| `CsrfCookieFilter`: o cookie `XSRF-TOKEN` é garantido em toda resposta | [ADR-021](decisoes/ADR-021-filtro-do-cookie-csrf.md) |
| Senha com mais de 72 bytes nunca chega ao BCrypt | [ADR-022](decisoes/ADR-022-senha-acima-de-72-bytes.md) |
| Contrato OpenAPI (`GET /v3/api-docs`) e interface do Swagger só no perfil `dev` (revisto em 2026-12-05; antes, o contrato era público em qualquer ambiente) | [ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md) |
| Agrupamento `utf8mb4_bin` no e-mail e o padrão na cidade | [`er.md`](04-uml/er.md#agrupamentos-collation) |
| Variáveis `JWT_SECRET`, `FRONTEND_ORIGEM` e `DEMO_ATIVA`; nenhuma `ADMIN_DATA_NASCIMENTO` | seção [Configuração](#configuração) |
| Pacotes por camada sob `br.com.tsugira`; caminhos das telas | seção [Estrutura de pastas](#estrutura-de-pastas) |
| UC-02 na fatia 2; UC-06, UC-07 e UC-08 na fatia 6; UC-33 na fatia 1; UC-34 na fatia 6 | seção [Backlog](#backlog-de-fatias-verticais) |
| Planejamento das lacunas (2026-12-02): envio de e-mail atrás de `EmailSender`, com `spring-boot-starter-mail` e as variáveis de SMTP; corte de sessões na troca e na redefinição de senha; migrações V3 a V5; PR de senhas e PR 4 antes da fatia 2; RF-31 depois da fatia 6 | [ADR-029](decisoes/ADR-029-envio-de-email-atras-de-interface.md), [ADR-030](decisoes/ADR-030-redefinicao-de-senha-encerra-sessoes.md), seções [Configuração](#configuração), [Banco de dados](#banco-de-dados) e [Backlog](#backlog-de-fatias-verticais) |
| Correções do portão de qualidade (2026-12-02): `CONTATO_EMAIL` no build do frontend (`envDir` e `envPrefix`), com o passo do CI do RS-27; executor do RS-36 com 2 threads, fila de 100 e descarte; trava da PL-13; página no endereço das listas; página "Ajuda" no PR 4 | seção [Configuração](#configuração), [Rotas do frontend](#rotas-do-frontend) e [Backlog](#backlog-de-fatias-verticais); PL-12 e PL-13 de [`03-seguranca.md`](03-seguranca.md) |
| PR de senhas (2026-12-02): política de senha revista (só `!` a `~`, letra maiúscula, letra minúscula, número e símbolo); BCrypt de custo 12; medidor `@zxcvbn-ts/*` só nas telas que definem senha, por `import()` dinâmico; aviso, e não bloqueio, de senha vazada ou repetida | [ADR-013](decisoes/ADR-013-politica-de-senha.md) (revisto), [ADR-031](decisoes/ADR-031-bcrypt-custo-12.md), [ADR-032](decisoes/ADR-032-medidor-de-forca-da-senha.md), [ADR-033](decisoes/ADR-033-aviso-de-senha-vazada.md); seção [PR de senhas](#pr-de-senhas-antes-do-pr-4) |
| Teste do PR de senhas pelo usuário (2026-12-02): consulta de senha vazada pelo backend, no PR de senhas, com o endpoint 40 (13º par público), o `RestClient` do Spring, 2 segundos e a propriedade `tsugira.pwned-passwords.url`; medidor com quatro pacotes (entra `@zxcvbn-ts/language-en`), escala 0 a 2, 3 e 4, dados pessoais e motivo; colar bloqueado só na confirmação | [ADR-032](decisoes/ADR-032-medidor-de-forca-da-senha.md) e [ADR-033](decisoes/ADR-033-aviso-de-senha-vazada.md) (revistos); PS-9 a PS-15 de [`03-seguranca.md`](03-seguranca.md); seções [Configuração](#configuração), [Endpoints](#endpoints) e [PR de senhas](#pr-de-senhas-antes-do-pr-4) |
| Consulta na pausa (2026-12-02, no mesmo PR): a tela pede a consulta de senha vazada 500 ms depois da última alteração e ao sair do campo, uma vez por senha, pelo hook `src/useConsultaDeVazamento.js`, sem dependência nova; o aviso em balão (`balao` do `FormField`), sem o motivo do medidor (`vazada` do `RegrasDaSenha`) | [ADR-033](decisoes/ADR-033-aviso-de-senha-vazada.md) (revisto); PS-16 e RR-21 de [`03-seguranca.md`](03-seguranca.md); seções [Frontend](#frontend) e [PR de senhas](#pr-de-senhas-antes-do-pr-4) |
| Falha da consulta (2026-12-02, no mesmo PR): a falha não conta como consultada; o hook guarda só as respostas da operação, conta as tentativas por senha e permite uma única nova tentativa; o serviço externo fora do ar dá 503 (`ConsultaDeVazamentoIndisponivelException`), e não mais 200 com `vazada` falso; RR-21 aceito pelo usuário | [ADR-033](decisoes/ADR-033-aviso-de-senha-vazada.md) (revisto); PS-17 e RR-21 de [`03-seguranca.md`](03-seguranca.md); [`classes.md`](04-uml/classes.md#falha-da-consulta-ps-17) |
| Link completado na tela (2026-12-03, fatia 2, decisão do usuário): a tela põe `https://` no endereço digitado sem protocolo (texto sem `:`, sem espaço, com ponto e sem `@` no nome de servidor), pelo módulo `src/link.js`; o servidor continua estrito e não completa nada, com duas mensagens de recusa, pelo `LinkValidoValidator`; o endereço com `@` antes da primeira `/` depois de `https://` é recusado na tela e no servidor (LK-4, decidida pelo usuário no mesmo dia); nenhuma dependência nova, porque o Java (`java.net.URI`) e o navegador (`URL`) já sabem ler um endereço | [ADR-034](decisoes/ADR-034-link-completado-na-tela.md); RS-21 e LK-1 a LK-4 de [`03-seguranca.md`](03-seguranca.md); [`classes.md`](04-uml/classes.md#regra-do-link-no-frontend) |
| Critérios de tela de 2026-12-03 (fatia 2, decisão do usuário): aviso no login de quem veio de uma tela protegida (`state.telaProtegida`), mensagens do login que somem em qualquer erro do envio, cartões na lista de organizações abaixo de 768 px (botão da descrição a partir de 161 caracteres, corte por `line-clamp`) e título da aba por página, com o `<title>` do React 19, sem biblioteca nova, sem o `<title>` estático de `index.html` e com o prefixo "Erro: " só depois do envio recusado | RF-04 / CA-11, RF-06 / CA-9, RF-08 / CA-12 e RNF-10 / CA-14 de [`02-requisitos.md`](02-requisitos.md); [`classes.md`](04-uml/classes.md#o-que-a-fatia-2-acrescentou) |
| Cenários antecipados da fatia 2 (2026-12-03, decisões do usuário): versão da organização pelo `@Version` do JPA, enviada na aprovação (409 quando os dados mudaram), com a falha de versão na gravação tratada num lugar só, o `ApiExceptionHandler`; cópia dos dados em cada decisão, sem preencher os registros antigos; consulta de análise em endpoint próprio (o 42), para o e-mail do responsável não ir na lista; nome repetido pelo agrupamento padrão do MySQL, sem coluna nem biblioteca; última decisão da lista numa consulta só por página; histórico legível depois da exclusão da conta; prazo de 20 s no `apiClient`, com `AbortSignal.timeout`; "Sair" que só navega depois da resposta. Nenhuma dependência nova | [ADR-036](decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md); RS-15, RS-48 e CN-1 a CN-9 de [`03-seguranca.md`](03-seguranca.md); [`classes.md`](04-uml/classes.md#cenários-antecipados-da-fatia-2) |
| Publicação de teste (2026-12-05, plano aprovado pelo usuário): conta `ADMIN` única a cada inicialização, com o sistema como autor do registro (`autorId` nulo, migração `V4_2`); travas de ambiente no `AdminInicializador`, sem classe nova; lista de usuários por `POST /api/usuarios/busca`, com filtros e termo no corpo e consulta JPQL, no lugar de `GET /api/usuarios` (endpoint 8); 409 ao reativar conta `ADMIN` antiga; resposta do proxy tratada no `apiClient`; aviso de demonstração por um campo de `GET /api/indicadores`, sem operação pública nova e sem prefixo novo no build; implantação em Netlify e Northflank. Nenhuma dependência nova no backend nem no frontend | [ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md), [ADR-041](decisoes/ADR-041-demonstracao-com-smtp-em-dominio-reservado.md), [ADR-042](decisoes/ADR-042-admin-unico-ativo.md), [ADR-043](decisoes/ADR-043-publicacao-de-teste-decisoes-de-seguranca.md); RS-29, RS-33, RS-41 e RS-53 a RS-55 e PT-1 a PT-14 de [`03-seguranca.md`](03-seguranca.md); seções [Configuração](#configuração), [Implantação](#implantação-publicação-de-teste) e [Backlog](#publicação-de-teste-após-a-fatia-6); [`classes.md`](04-uml/classes.md#o-que-a-publicação-de-teste-acrescentou) |
| Título da aba revisto (2026-12-05, decisão do usuário): só "Tsugira" na página inicial e no `<title>` do `index.html`, que volta a existir e vale até o React carregar; nenhum prefixo de erro no título. Substitui, nesses pontos, os critérios de tela de 2026-12-03, acima (o `index.html` sem `<title>` e o prefixo depois do envio recusado) | RF-28 / CA-1 e RNF-10 / CA-14 de [`02-requisitos.md`](02-requisitos.md); seção [Frontend](#frontend); [`classes.md`](04-uml/classes.md#o-que-a-publicação-de-teste-acrescentou) |

Os 14 mecanismos do Spring que a Fase 3 deixou para confirmar estão resolvidos, com a fonte, no
fim de [`classes.md`](04-uml/classes.md#mecanismos-do-spring-confirmados-na-fase-4).

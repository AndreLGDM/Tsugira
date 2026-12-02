# Diagrama de classes

> **Situação:** aprovado na Fase 3 (PR #13). Revisto na Fase 4 (2026-12-01), com os mecanismos
> do Spring confirmados: entrou o `CsrfCookieFilter`, a rota do contrato OpenAPI foi fixada e a
> recusa de senha acima de 72 bytes ficou explícita (ver a
> [última seção](#mecanismos-do-spring-confirmados-na-fase-4)). Essas mudanças aguardam a
> aprovação da Fase 4; depois dela, o documento só muda junto com o código, no mesmo PR. Em
> 2026-12-02, no PR do nome ([ADR-028](../decisoes/ADR-028-nome-tsugira.md)), entrou a
> `SobreONomePage` na [tabela de páginas](#frontend-páginas-serviços-e-chamadas) (UC-35, RF-28):
> nenhuma classe, método público ou chamada de API mudou. No PR da identidade visual, no mesmo
> dia, entrou a [tabela de componentes](#componentes-reutilizáveis): `Marca` e `FraseDestaque`
> (RF-28 revisto) e as props e os comportamentos novos de `Input`, `Button` e `FormField`
> (RNF-09); de novo, nenhuma classe do backend nem chamada de API mudou. No mesmo PR, o contrato
> passou a registrar o que o código já fazia: o `NavLink` com `aria-current="page"` no `Navbar` e
> o revelar ao rolar da `SobreONomePage`. No PR do logo, ainda em 2026-12-02, a `Marca` passou a
> ter os trechos "TSUGI" e "RA" separados pelo fio dourado (RF-28 / CA-1); nada mais mudou aqui.

Este documento e os arquivos de [`sequencia/`](sequencia/README.md) são o **contrato do código**:
nenhum método público de controller, service ou repository e nenhuma chamada de API do frontend
existe sem estar aqui. Os nomes seguem o [ADR-001](../decisoes/ADR-001-idioma-do-codigo.md):
domínio em português sem acento, sufixos técnicos em inglês. Os limites de tamanho vêm do
vocabulário de [`02-requisitos.md`](../02-requisitos.md#vocabulário-do-domínio) e do
[RS-16](../03-seguranca.md#rs-16).

O que **não** está aqui, de propósito: getters, setters, construtores, `equals`, `hashCode`, métodos
privados e os métodos de configuração (beans). Versões, pacotes e camadas estão em
[`05-arquitetura.md`](../05-arquitetura.md).

## Regras que valem para todas as classes

- **Usuário da sessão.** Todo parâmetro `Long usuarioId` de controller é o id do usuário
  autenticado, entregue pela cadeia de segurança ([RS-06](../03-seguranca.md#rs-06)). Nunca vem
  do corpo, da rota nem da consulta ([RS-11](../03-seguranca.md#rs-11),
  [RS-12](../03-seguranca.md#rs-12)).
- **Mesmo nome, mesma ordem.** O método do controller tem o nome do método do service que ele
  chama. Ordem dos parâmetros: id do recurso, DTO de entrada, `usuarioId`, `pageable`.
- **Ordem das respostas de erro.** 403 de CSRF, 401, 403 de perfil, 400 do DTO, 404, 403 de dono
  ou de organização não aprovada, 400 de regra do service, 409. Onde há conferência de senha, o
  429 de bloqueio vem antes dela. O diagrama de sequência de cada caso de uso é quem fixa a ordem
  exata dos ramos.
- **Paginação ([RS-26](../03-seguranca.md#rs-26)).** Parâmetros `page` (padrão 0) e `size` (padrão
  20, máximo 50). A ordenação é sempre a do servidor: o parâmetro `sort` do cliente é ignorado,
  como o RS-26 passou a exigir, para ninguém ordenar por coluna que a resposta não mostra (por
  exemplo, o hash da senha). Busca pública: `prazo` crescente e, no empate, `id` crescente
  (RF-15). Demais listagens: `id` crescente. Quem descarta o `sort` é o **service**: ele não
  repassa o `Pageable` recebido, monta um `PageRequest` novo só com o número e o tamanho da
  página e a ordem fixa da listagem.
- **`Location`.** Só `POST /api/oportunidades` devolve o cabeçalho `Location`, porque é o único
  recurso criado que tem rota de leitura por id; os demais 201 não o levam (decisão do usuário
  na Fase 3).
- **Datas.** `LocalDate` para datas e `LocalDateTime` para data e hora, lidas do relógio injetado
  (`java.time.Clock`, fuso `America/Sao_Paulo`), nunca do relógio do sistema direto
  ([RS-34](../03-seguranca.md#rs-34)).
- **Erros ([RS-23](../03-seguranca.md#rs-23)).** `application/problem+json`. Erro de campo traz
  `campos`, com o caminho do campo como chave: `nome`, `dataNascimento`, e, no cadastro de
  organização, `responsavel.email` e `organizacao.uf`.

## Enumerações e entidades

As seis entidades e as listas de valores do domínio. `DecisaoOrganizacao` é o histórico de
aprovações e rejeições do [RS-15](../03-seguranca.md#rs-15): só recebe inserções.
`Oportunidade.removida` e `Organizacao.usuario` nulo são as duas marcas de remoção lógica
([ADR-014](../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)). `Usuario.senha` guarda
só o hash BCrypt ([RS-01](../03-seguranca.md#rs-01)). `Usuario.dataNascimento` é nula apenas na
conta `ADMIN` ([ADR-017](../decisoes/ADR-017-admin-sem-data-de-nascimento.md)).

```mermaid
classDiagram
    class Perfil {
        <<enumeration>>
        CIDADAO
        ORGANIZACAO
        ADMIN
    }
    class StatusOrganizacao {
        <<enumeration>>
        PENDENTE
        APROVADA
        REJEITADA
    }
    class StatusInscricao {
        <<enumeration>>
        PENDENTE
        ACEITA
        RECUSADA
    }
    class Modalidade {
        <<enumeration>>
        PRESENCIAL
        ONLINE
        HIBRIDA
    }
    class PublicoPrioritario {
        <<enumeration>>
        GERAL
        MULHERES
        PESSOAS_50_MAIS
        MIGRANTES
        DESEMPREGADOS
        BAIXA_RENDA
        MORADORES_DE_PERIFERIA
    }
    class Uf {
        <<enumeration>>
        AC
        AL
        AP
        AM
        BA
        CE
        DF
        ES
        GO
        MA
        MT
        MS
        MG
        PA
        PB
        PR
        PE
        PI
        RJ
        RN
        RS
        RO
        RR
        SC
        SP
        SE
        TO
    }
    class Usuario {
        <<entity>>
        -Long id
        -String nome
        -String email
        -String senha
        -LocalDate dataNascimento
        -Perfil perfil
        -boolean ativo
        -LocalDateTime criadoEm
        +normalizarEmail(String email) String$
    }
    class Organizacao {
        <<entity>>
        -Long id
        -Usuario usuario
        -String nome
        -String descricao
        -String cidade
        -Uf uf
        -String link
        -StatusOrganizacao status
        -String motivoRejeicao
        -LocalDateTime criadoEm
    }
    class DecisaoOrganizacao {
        <<entity>>
        -Long id
        -Organizacao organizacao
        -StatusOrganizacao decisao
        -String motivo
        -Long autorId
        -LocalDateTime decididoEm
    }
    class Categoria {
        <<entity>>
        -Long id
        -String nome
    }
    class Oportunidade {
        <<entity>>
        -Long id
        -Organizacao organizacao
        -Categoria categoria
        -String titulo
        -String descricao
        -PublicoPrioritario publicoPrioritario
        -Modalidade modalidade
        -String cidade
        -Uf uf
        -LocalDate prazo
        -int vagas
        -String link
        -boolean removida
        +estaDisponivel() boolean
        +estaAberta(LocalDate hoje) boolean
        +pertenceA(Long usuarioId) boolean
    }
    class Inscricao {
        <<entity>>
        -Long id
        -Usuario usuario
        -Oportunidade oportunidade
        -String mensagem
        -StatusInscricao status
        -LocalDateTime criadoEm
    }
    Organizacao "0..1" --> "0..1" Usuario : usuario
    DecisaoOrganizacao "0..*" --> "1" Organizacao : organizacao
    Oportunidade "0..*" --> "1" Organizacao : organizacao
    Oportunidade "0..*" --> "1" Categoria : categoria
    Inscricao "0..*" --> "1" Usuario : usuario
    Inscricao "0..*" --> "1" Oportunidade : oportunidade
    Usuario --> Perfil
    Organizacao --> StatusOrganizacao
    Organizacao --> Uf
    DecisaoOrganizacao --> StatusOrganizacao
    Oportunidade --> PublicoPrioritario
    Oportunidade --> Modalidade
    Oportunidade --> Uf
    Inscricao --> StatusInscricao
```

Métodos das entidades (os únicos além de getters e setters):

| Método | Regra |
|---|---|
| `Usuario.normalizarEmail(String email) String` | estático; apara os espaços das pontas e passa a minúsculas com `Locale.ROOT` (nunca a localidade da JVM), sem remover acentos (RS-16). É o único lugar onde a regra existe: cadastro, login, contador de tentativas e criação do `ADMIN` chamam este método |
| `Oportunidade.estaDisponivel() boolean` | `removida` é falso **e** a organização tem status `APROVADA` |
| `Oportunidade.estaAberta(LocalDate hoje) boolean` | `prazo` é igual ou posterior a `hoje` |
| `Oportunidade.pertenceA(Long usuarioId) boolean` | a organização tem responsável e o id dele é `usuarioId`; é a conferência de dono do RS-11 |

`DecisaoOrganizacao.decisao` só recebe `APROVADA` ou `REJEITADA`; `autorId` é o id do `ADMIN` da
sessão e `motivo` só existe na rejeição.

## DTOs de entrada

Um `record` por corpo de requisição. Nenhum tem id, dono, `status`, situação nem datas de
controle: quem define esses valores é o servidor (RS-12). A única exceção é o campo `perfil` dos
dois DTOs de cadastro, `CadastroUsuarioRequest` e `CadastroOrganizacaoRequest`, que existe **para
ser recusado** ([ADR-015](../decisoes/ADR-015-campo-perfil-recusado-no-cadastro.md)): no
cadastro de organização, tanto no nível de cima do corpo quanto dentro de `responsavel`
(RF-03 / CA-6). Campos que são listas de
valores (`uf`, `publicoPrioritario`, `modalidade`, `status`) chegam como texto e são validados
por anotação: assim um valor inválido entra na mesma resposta 400, com `campos`, que os demais
erros do formulário (RF-03 / CA-2).

```mermaid
classDiagram
    class CadastroUsuarioRequest {
        <<record>>
        +String nome
        +String email
        +String senha
        +LocalDate dataNascimento
        +Boolean aceitePrivacidade
        +String perfil
    }
    class CadastroOrganizacaoRequest {
        <<record>>
        +CadastroUsuarioRequest responsavel
        +OrganizacaoRequest organizacao
        +String perfil
    }
    class LoginRequest {
        <<record>>
        +String email
        +String senha
    }
    class UsuarioRequest {
        <<record>>
        +String nome
    }
    class SenhaRequest {
        <<record>>
        +String senhaAtual
        +String novaSenha
    }
    class ExclusaoContaRequest {
        <<record>>
        +String senhaAtual
    }
    class SituacaoUsuarioRequest {
        <<record>>
        +Boolean ativo
    }
    class OrganizacaoRequest {
        <<record>>
        +String nome
        +String descricao
        +String cidade
        +String uf
        +String link
    }
    class RejeicaoRequest {
        <<record>>
        +String motivo
    }
    class CategoriaRequest {
        <<record>>
        +String nome
    }
    class OportunidadeRequest {
        <<record>>
        +String titulo
        +String descricao
        +Long categoriaId
        +String publicoPrioritario
        +String modalidade
        +String cidade
        +String uf
        +LocalDate prazo
        +Integer vagas
        +String link
    }
    class InscricaoRequest {
        <<record>>
        +Long oportunidadeId
        +String mensagem
    }
    class InscricaoMensagemRequest {
        <<record>>
        +String mensagem
    }
    class StatusInscricaoRequest {
        <<record>>
        +String status
    }
    CadastroOrganizacaoRequest --> CadastroUsuarioRequest : responsavel
    CadastroOrganizacaoRequest --> OrganizacaoRequest : organizacao
```

Validação (Bean Validation; o controller recebe com `@Valid`). Mensagem entre aspas é texto fixado
por requisito; as demais são escritas na Fase 5, em português.

| DTO | Campo | Regra |
|---|---|---|
| `CadastroUsuarioRequest` | `nome` | obrigatório, 2 a 120 caracteres |
| | `email` | obrigatório, formato de e-mail, até 254 caracteres, só ASCII (RF-01 / CA-8) |
| | `senha` | `@SenhaValida`: de 8 caracteres a 72 bytes em UTF-8, com uma letra e um número. Mensagens do RS-02: "A senha deve ter pelo menos 8 caracteres.", "A senha deve ter pelo menos uma letra e um número.", "A senha é longa demais. Use uma senha menor." |
| | `dataNascimento` | obrigatória: "Informe a data de nascimento." A idade é conferida no service (RS-34) |
| | `aceitePrivacidade` | obrigatório e verdadeiro: "Para criar a conta, marque que você leu o aviso de privacidade." (RS-31) |
| | `perfil` | `@Null`: qualquer valor responde 400 (RF-01 / CA-4); o service nunca lê o campo |
| `CadastroOrganizacaoRequest` | `responsavel`, `organizacao` | obrigatórios, validados em cascata (`@Valid`) |
| | `perfil` | `@Null`: qualquer valor no nível de cima do corpo responde 400 (RF-03 / CA-6); `responsavel.perfil` já é recusado pelo DTO aninhado; o service nunca lê o campo |
| `LoginRequest` | `email`, `senha` | **sem validação**: vazio, malformado ou ausente recebe o 401 genérico (RS-03, RS-16) |
| `UsuarioRequest` | `nome` | obrigatório, 2 a 120 |
| `SenhaRequest` | `senhaAtual` | obrigatória |
| | `novaSenha` | `@SenhaValida` |
| `ExclusaoContaRequest` | `senhaAtual` | obrigatória |
| `SituacaoUsuarioRequest` | `ativo` | obrigatório |
| `OrganizacaoRequest` | `nome` | obrigatório, 2 a 120 |
| | `descricao` | obrigatória, 20 a 1000 |
| | `cidade` | obrigatória, 2 a 80 |
| | `uf` | obrigatória, `@ValorDeEnum(Uf.class)` |
| | `link` | opcional; começa com `https://`, tem nome de servidor e até 255 caracteres: "O link deve começar com https://." (RS-21) |
| `RejeicaoRequest` | `motivo` | obrigatório: "Informe o motivo da rejeição."; 10 a 500 |
| `CategoriaRequest` | `nome` | obrigatório, 3 a 60 |
| `OportunidadeRequest` | `titulo` | obrigatório, 5 a 120 |
| | `descricao` | obrigatória, 20 a 2000 |
| | `categoriaId` | obrigatório; a existência é conferida no service |
| | `publicoPrioritario` | obrigatório, `@ValorDeEnum(PublicoPrioritario.class)` |
| | `modalidade` | obrigatória, `@ValorDeEnum(Modalidade.class)` |
| | `cidade` | obrigatória, 2 a 80 |
| | `uf` | obrigatória, `@ValorDeEnum(Uf.class)` |
| | `prazo` | obrigatório; "O prazo deve ser hoje ou uma data futura." é conferido no service, com o relógio injetado |
| | `vagas` | obrigatório, de 1 a 9999 |
| | `link` | igual ao de `OrganizacaoRequest` |
| `InscricaoRequest` | `oportunidadeId` | obrigatório |
| | `mensagem` | opcional, até 500: "A mensagem pode ter no máximo 500 caracteres." |
| `InscricaoMensagemRequest` | `mensagem` | opcional, até 500, mesma mensagem |
| `StatusInscricaoRequest` | `status` | obrigatório, só `ACEITA` ou `RECUSADA` (RF-24 / CA-5) |

Campo que o DTO não declara é **ignorado**: é o padrão do Jackson 3, que vem com o Spring Boot
4.2 (`FAIL_ON_UNKNOWN_PROPERTIES` desligado), e o projeto não o altera nem liga
`spring.jackson.use-jackson2-defaults`
([ADR-020](../decisoes/ADR-020-spring-boot-4-jackson-3-flyway-do-boot.md)). É assim que `email`
e `dataNascimento` (RF-05 / CA-5), `status` (RF-07 / CA-5), o dono da oportunidade
(RF-11 / CA-6) e o dono e o `status` da inscrição (RS-12) não têm efeito. Não existe regra
global que recuse campos desconhecidos; o `perfil` do cadastro é recusado porque é um campo
**declarado**, com `@Null` (ADR-015).

## DTOs de saída

Um `record` por resposta, sempre separado da entidade (RS-22). Nenhum leva senha, hash nem token.
A **data de nascimento só volta em "Meus dados"**, para a própria pessoa: o `UsuarioResponse` é
usado só em `GET /api/usuarios/eu` e em `PUT /api/usuarios/eu` (RF-05 / CA-1, RS-22). O cadastro
de cidadão e o login respondem com `UsuarioResumoResponse`, que não tem a data (RF-01 / CA-1,
RF-04 / CA-1); é o mesmo DTO da lista do `ADMIN` (RF-25 / CA-1), reaproveitado para não criar um
terceiro. O cadastro de organização responde com `OrganizacaoResponse`, sem dado do responsável
(RF-03 / CA-1).
`InscritoResponse` (o que a organização vê) só tem nome, e-mail, mensagem, data e status
(RF-23 / CA-1); as respostas de oportunidade só levam nome e descrição da organização (RF-16).
Cada um se constrói pelo método estático `de`.

```mermaid
classDiagram
    class UsuarioResponse {
        <<record>>
        +Long id
        +String nome
        +String email
        +LocalDate dataNascimento
        +Perfil perfil
        +de(Usuario usuario) UsuarioResponse$
    }
    class UsuarioResumoResponse {
        <<record>>
        +Long id
        +String nome
        +String email
        +Perfil perfil
        +boolean ativo
        +de(Usuario usuario) UsuarioResumoResponse$
    }
    class OrganizacaoResponse {
        <<record>>
        +Long id
        +String nome
        +String descricao
        +String cidade
        +Uf uf
        +String link
        +StatusOrganizacao status
        +String motivoRejeicao
        +LocalDateTime criadoEm
        +de(Organizacao organizacao) OrganizacaoResponse$
    }
    class CategoriaResponse {
        <<record>>
        +Long id
        +String nome
        +de(Categoria categoria) CategoriaResponse$
    }
    class OportunidadeResponse {
        <<record>>
        +Long id
        +String titulo
        +String organizacaoNome
        +String categoriaNome
        +PublicoPrioritario publicoPrioritario
        +Modalidade modalidade
        +String cidade
        +Uf uf
        +LocalDate prazo
        +int vagas
        +boolean aberta
        +de(Oportunidade oportunidade, LocalDate hoje) OportunidadeResponse$
    }
    class OportunidadeDetalheResponse {
        <<record>>
        +Long id
        +String titulo
        +String descricao
        +String link
        +String organizacaoNome
        +String organizacaoDescricao
        +Long categoriaId
        +String categoriaNome
        +PublicoPrioritario publicoPrioritario
        +Modalidade modalidade
        +String cidade
        +Uf uf
        +LocalDate prazo
        +int vagas
        +boolean aberta
        +de(Oportunidade oportunidade, LocalDate hoje) OportunidadeDetalheResponse$
    }
    class InscricaoResponse {
        <<record>>
        +Long id
        +Long oportunidadeId
        +String oportunidadeTitulo
        +String organizacaoNome
        +String mensagem
        +StatusInscricao status
        +LocalDateTime criadoEm
        +boolean oportunidadeDisponivel
        +de(Inscricao inscricao) InscricaoResponse$
    }
    class InscritoResponse {
        <<record>>
        +Long id
        +String nome
        +String email
        +String mensagem
        +StatusInscricao status
        +LocalDateTime criadoEm
        +de(Inscricao inscricao) InscritoResponse$
    }
    class ContagemResponse {
        <<record>>
        +String nome
        +long total
    }
    class IndicadoresResponse {
        <<record>>
        +List~ContagemResponse~ porCategoria
        +List~ContagemResponse~ porPublicoPrioritario
    }
    class PaginaResponse~T~ {
        <<record>>
        +List~T~ conteudo
        +int pagina
        +int tamanho
        +long totalElementos
        +int totalPaginas
        +de(Page~T~ page) PaginaResponse~T~$
    }
    IndicadoresResponse --> ContagemResponse
```

`PaginaResponse` é o formato único das listagens paginadas (conteúdo e metadados, como pede a
skill `api-conventions`); existe para a resposta não depender da forma como o Spring serializa
`Page`. `OportunidadeResponse.aberta` vem de `Oportunidade.estaAberta(hoje)` e
`InscricaoResponse.oportunidadeDisponivel`, de `Oportunidade.estaDisponivel()`.

## Controllers

Um controller por recurso. Todo método devolve `ResponseEntity` com o DTO de saída; nenhum
devolve entidade (RS-22). O perfil exigido não fica no controller: fica em um único lugar, o
`SecurityConfig` (RS-10).

```mermaid
classDiagram
    class AuthController {
        +login(LoginRequest request) ResponseEntity~UsuarioResumoResponse~
        +logout() ResponseEntity~Void~
    }
    class UsuarioController {
        +cadastrarCidadao(CadastroUsuarioRequest request) ResponseEntity~UsuarioResumoResponse~
        +buscarEu(Long usuarioId) ResponseEntity~UsuarioResponse~
        +atualizarEu(UsuarioRequest request, Long usuarioId) ResponseEntity~UsuarioResponse~
        +alterarSenha(SenhaRequest request, Long usuarioId) ResponseEntity~Void~
        +excluirConta(ExclusaoContaRequest request, Long usuarioId) ResponseEntity~Void~
        +listar(Pageable pageable) ResponseEntity~PaginaResponse~UsuarioResumoResponse~~
        +alterarSituacao(Long id, SituacaoUsuarioRequest request, Long usuarioId) ResponseEntity~UsuarioResumoResponse~
    }
    class OrganizacaoController {
        +cadastrar(CadastroOrganizacaoRequest request) ResponseEntity~OrganizacaoResponse~
        +buscarMinha(Long usuarioId) ResponseEntity~OrganizacaoResponse~
        +atualizarMinha(OrganizacaoRequest request, Long usuarioId) ResponseEntity~OrganizacaoResponse~
        +listarMinhasOportunidades(Long usuarioId, Pageable pageable) ResponseEntity~PaginaResponse~OportunidadeResponse~~
        +listar(StatusOrganizacao status, Pageable pageable) ResponseEntity~PaginaResponse~OrganizacaoResponse~~
        +aprovar(Long id, Long usuarioId) ResponseEntity~OrganizacaoResponse~
        +rejeitar(Long id, RejeicaoRequest request, Long usuarioId) ResponseEntity~OrganizacaoResponse~
    }
    class CategoriaController {
        +listar() ResponseEntity~List~CategoriaResponse~~
        +criar(CategoriaRequest request) ResponseEntity~CategoriaResponse~
        +atualizar(Long id, CategoriaRequest request) ResponseEntity~CategoriaResponse~
        +remover(Long id) ResponseEntity~Void~
    }
    class OportunidadeController {
        +buscar(String cidade, Long categoriaId, PublicoPrioritario publicoPrioritario, Pageable pageable) ResponseEntity~PaginaResponse~OportunidadeResponse~~
        +detalhar(Long id) ResponseEntity~OportunidadeDetalheResponse~
        +criar(OportunidadeRequest request, Long usuarioId) ResponseEntity~OportunidadeResponse~
        +atualizar(Long id, OportunidadeRequest request, Long usuarioId) ResponseEntity~OportunidadeResponse~
        +remover(Long id, Long usuarioId) ResponseEntity~Void~
    }
    class InscricaoController {
        +criar(InscricaoRequest request, Long usuarioId) ResponseEntity~InscricaoResponse~
        +listarMinhas(Long oportunidadeId, Long usuarioId, Pageable pageable) ResponseEntity~PaginaResponse~InscricaoResponse~~
        +atualizarMensagem(Long id, InscricaoMensagemRequest request, Long usuarioId) ResponseEntity~InscricaoResponse~
        +cancelar(Long id, Long usuarioId) ResponseEntity~Void~
        +listarPorOportunidade(Long oportunidadeId, Long usuarioId, Pageable pageable) ResponseEntity~PaginaResponse~InscritoResponse~~
        +alterarStatus(Long id, StatusInscricaoRequest request, Long usuarioId) ResponseEntity~InscritoResponse~
    }
    class IndicadorController {
        +consultar() ResponseEntity~IndicadoresResponse~
    }
    AuthController --> AuthService
    AuthController --> TokenService
    UsuarioController --> UsuarioService
    UsuarioController --> TokenService
    OrganizacaoController --> OrganizacaoService
    OrganizacaoController --> OportunidadeService
    CategoriaController --> CategoriaService
    OportunidadeController --> OportunidadeService
    InscricaoController --> InscricaoService
    IndicadorController --> OportunidadeService
```

Rota de cada método. "Público" são as operações da lista fechada do
[RS-09](../03-seguranca.md#rs-09); as demais exigem sessão. O desenho das rotas está no
[ADR-018](../decisoes/ADR-018-desenho-das-rotas.md).

**Uma operação pública é um par (verbo, padrão de caminho), nunca só um caminho.** Vários
caminhos atendem uma operação pública em um verbo e uma protegida em outro: `/api/usuarios`
(`POST` público, `GET` do `ADMIN`), `/api/organizacoes` (`POST` público, `GET` do `ADMIN`),
`/api/categorias` (`GET` público, `POST` do `ADMIN`), `/api/oportunidades` (`GET` público,
`POST` da `ORGANIZACAO`) e `/api/oportunidades/{id}` (`GET` público, `PUT` e `DELETE`
protegidos). Por isso a lista de
operações públicas é uma única lista de pares, declarada uma vez no `SecurityConfig` e usada,
a mesma, pelo `permitAll` e pelo `CookieTokenResolver`. **Comparar só pelo caminho é proibido**,
nos dois lugares: liberaria ou deixaria sem sessão uma operação protegida. O que o ADR-018
garante é que nenhuma operação protegida casa com o **par** de uma pública.

| Método | Verbo e rota | Perfil | Sucesso | UC |
|---|---|---|---|---|
| `AuthController.login` | `POST /api/auth/login` | público | 200 `UsuarioResumoResponse` e o cookie de sessão | UC-03 |
| `AuthController.logout` | `POST /api/auth/logout` | público | 204 e o cookie apagado | UC-04 |
| `UsuarioController.cadastrarCidadao` | `POST /api/usuarios` | público | 201 `UsuarioResumoResponse` | UC-01 |
| `UsuarioController.buscarEu` | `GET /api/usuarios/eu` | qualquer perfil | 200 `UsuarioResponse`, com a data de nascimento | UC-05 |
| `UsuarioController.atualizarEu` | `PUT /api/usuarios/eu` | qualquer perfil | 200 `UsuarioResponse`, com a data de nascimento | UC-06 |
| `UsuarioController.alterarSenha` | `PUT /api/usuarios/eu/senha` | qualquer perfil | 204 | UC-07 |
| `UsuarioController.excluirConta` | `POST /api/usuarios/eu/exclusao` | `CIDADAO`, `ORGANIZACAO` (o `ADMIN` recebe 403) | 204 e o cookie apagado | UC-08 |
| `UsuarioController.listar` | `GET /api/usuarios` | `ADMIN` | 200 página de `UsuarioResumoResponse` | UC-31 |
| `UsuarioController.alterarSituacao` | `PUT /api/usuarios/{id}/situacao` | `ADMIN` | 200 `UsuarioResumoResponse` | UC-32 |
| `OrganizacaoController.cadastrar` | `POST /api/organizacoes` | público | 201 `OrganizacaoResponse` | UC-02 |
| `OrganizacaoController.buscarMinha` | `GET /api/organizacoes/minha` | `ORGANIZACAO` | 200 `OrganizacaoResponse` | UC-13 |
| `OrganizacaoController.atualizarMinha` | `PUT /api/organizacoes/minha` | `ORGANIZACAO` | 200 `OrganizacaoResponse` | UC-14 |
| `OrganizacaoController.listarMinhasOportunidades` | `GET /api/organizacoes/minha/oportunidades` | `ORGANIZACAO` | 200 página de `OportunidadeResponse` | UC-16 |
| `OrganizacaoController.listar` | `GET /api/organizacoes?status=` | `ADMIN` | 200 página de `OrganizacaoResponse` | UC-25 |
| `OrganizacaoController.aprovar` | `POST /api/organizacoes/{id}/aprovacao` | `ADMIN` | 200 `OrganizacaoResponse` | UC-26 |
| `OrganizacaoController.rejeitar` | `POST /api/organizacoes/{id}/rejeicao` | `ADMIN` | 200 `OrganizacaoResponse` | UC-27 |
| `CategoriaController.listar` | `GET /api/categorias` | público | 200 lista de `CategoriaResponse` | UC-09 |
| `CategoriaController.criar` | `POST /api/categorias` | `ADMIN` | 201 `CategoriaResponse` | UC-28 |
| `CategoriaController.atualizar` | `PUT /api/categorias/{id}` | `ADMIN` | 200 `CategoriaResponse` | UC-29 |
| `CategoriaController.remover` | `DELETE /api/categorias/{id}` | `ADMIN` | 204 | UC-30 |
| `OportunidadeController.buscar` | `GET /api/oportunidades?cidade=&categoriaId=&publicoPrioritario=` | público | 200 página de `OportunidadeResponse` | UC-10 |
| `OportunidadeController.detalhar` | `GET /api/oportunidades/{id}` | público | 200 `OportunidadeDetalheResponse` | UC-11 |
| `OportunidadeController.criar` | `POST /api/oportunidades` | `ORGANIZACAO` | 201 `OportunidadeResponse`, com `Location: /api/oportunidades/{id}` | UC-15 |
| `OportunidadeController.atualizar` | `PUT /api/oportunidades/{id}` | `ORGANIZACAO` | 200 `OportunidadeResponse` | UC-17 |
| `OportunidadeController.remover` | `DELETE /api/oportunidades/{id}` | `ORGANIZACAO`, `ADMIN` | 204 | UC-18 |
| `InscricaoController.criar` | `POST /api/inscricoes` | `CIDADAO` | 201 `InscricaoResponse` | UC-21 |
| `InscricaoController.listarMinhas` | `GET /api/inscricoes/minhas?oportunidadeId=` | `CIDADAO` | 200 página de `InscricaoResponse` | UC-22 |
| `InscricaoController.atualizarMensagem` | `PUT /api/inscricoes/{id}` | `CIDADAO` | 200 `InscricaoResponse` | UC-23 |
| `InscricaoController.cancelar` | `DELETE /api/inscricoes/{id}` | `CIDADAO` | 204 | UC-24 |
| `InscricaoController.listarPorOportunidade` | `GET /api/inscricoes?oportunidadeId=` | `ORGANIZACAO` | 200 página de `InscritoResponse` | UC-19 |
| `InscricaoController.alterarStatus` | `PUT /api/inscricoes/{id}/status` | `ORGANIZACAO` | 200 `InscritoResponse` | UC-20 |
| `IndicadorController.consultar` | `GET /api/indicadores` | público | 200 `IndicadoresResponse` | UC-12 |
| springdoc (sem controller próprio) | `GET /v3/api-docs` | público | 200 documento OpenAPI, em JSON | — |

São 32 endpoints próprios e a rota do contrato OpenAPI, que é a nona operação pública do RS-09:
o par `GET /v3/api-docs`, caminho padrão do springdoc. Ela entra na mesma lista de pares (verbo,
padrão), só com `GET` e com o caminho exato. A interface do Swagger fica desligada no perfil
padrão, e qualquer outra rota do springdoc (`/v3/api-docs.yaml`, `/v3/api-docs/**`,
`/swagger-ui/**`) responde 401, como toda rota fora da lista. Só com
`springdoc.swagger-ui.enabled=true` (perfil `dev`) o `SecurityConfig` acrescenta à lista os pares
`GET /swagger-ui.html`, `GET /swagger-ui/**` e `GET /v3/api-docs/swagger-config`
([ADR-023](../decisoes/ADR-023-openapi-so-o-documento-e-publico.md)).

Parâmetros de consulta: `status` (UC-25) e `publicoPrioritario` (UC-10) são convertidos para a
enumeração, e valor inválido responde 400 (RF-15 / CA-7); `cidade` tem de 2 a 80 caracteres
(RS-16); `oportunidadeId` é obrigatório em UC-19 e opcional em UC-22. Todas as listagens
paginadas aceitam `page` e `size`.

## Services

Os services de domínio guardam as regras de negócio, a conferência de dono (RS-11) e a de
organização aprovada (RS-13). Operações de escrita são transacionais; a exclusão de conta
acontece em uma única transação (RS-32).

```mermaid
classDiagram
    class UsuarioService {
        +cadastrarCidadao(CadastroUsuarioRequest request) UsuarioResumoResponse
        +criarUsuario(CadastroUsuarioRequest request, Perfil perfil) Usuario
        +buscarEu(Long usuarioId) UsuarioResponse
        +atualizarEu(UsuarioRequest request, Long usuarioId) UsuarioResponse
        +alterarSenha(SenhaRequest request, Long usuarioId) void
        +excluirConta(ExclusaoContaRequest request, Long usuarioId) void
        +listar(Pageable pageable) Page~UsuarioResumoResponse~
        +alterarSituacao(Long id, SituacaoUsuarioRequest request, Long usuarioId) UsuarioResumoResponse
    }
    class OrganizacaoService {
        +cadastrar(CadastroOrganizacaoRequest request) OrganizacaoResponse
        +buscarMinha(Long usuarioId) OrganizacaoResponse
        +atualizarMinha(OrganizacaoRequest request, Long usuarioId) OrganizacaoResponse
        +listar(StatusOrganizacao status, Pageable pageable) Page~OrganizacaoResponse~
        +aprovar(Long id, Long usuarioId) OrganizacaoResponse
        +rejeitar(Long id, RejeicaoRequest request, Long usuarioId) OrganizacaoResponse
    }
    class CategoriaService {
        +listar() List~CategoriaResponse~
        +criar(CategoriaRequest request) CategoriaResponse
        +atualizar(Long id, CategoriaRequest request) CategoriaResponse
        +remover(Long id) void
    }
    class OportunidadeService {
        +buscar(String cidade, Long categoriaId, PublicoPrioritario publicoPrioritario, Pageable pageable) Page~OportunidadeResponse~
        +detalhar(Long id) OportunidadeDetalheResponse
        +criar(OportunidadeRequest request, Long usuarioId) OportunidadeResponse
        +listarMinhas(Long usuarioId, Pageable pageable) Page~OportunidadeResponse~
        +atualizar(Long id, OportunidadeRequest request, Long usuarioId) OportunidadeResponse
        +remover(Long id, Long usuarioId) void
        +calcularIndicadores() IndicadoresResponse
    }
    class InscricaoService {
        +criar(InscricaoRequest request, Long usuarioId) InscricaoResponse
        +listarMinhas(Long oportunidadeId, Long usuarioId, Pageable pageable) Page~InscricaoResponse~
        +atualizarMensagem(Long id, InscricaoMensagemRequest request, Long usuarioId) InscricaoResponse
        +cancelar(Long id, Long usuarioId) void
        +listarPorOportunidade(Long oportunidadeId, Long usuarioId, Pageable pageable) Page~InscritoResponse~
        +alterarStatus(Long id, StatusInscricaoRequest request, Long usuarioId) InscritoResponse
    }
    UsuarioService --> UsuarioRepository
    UsuarioService --> OrganizacaoRepository
    UsuarioService --> OportunidadeRepository
    UsuarioService --> InscricaoRepository
    UsuarioService --> TentativaLoginService
    UsuarioService --> PasswordEncoder
    OrganizacaoService --> OrganizacaoRepository
    OrganizacaoService --> DecisaoOrganizacaoRepository
    OrganizacaoService --> UsuarioService
    CategoriaService --> CategoriaRepository
    CategoriaService --> OportunidadeRepository
    OportunidadeService --> OportunidadeRepository
    OportunidadeService --> OrganizacaoRepository
    OportunidadeService --> CategoriaRepository
    OportunidadeService --> InscricaoRepository
    OportunidadeService --> UsuarioRepository
    InscricaoService --> InscricaoRepository
    InscricaoService --> OportunidadeRepository
    InscricaoService --> UsuarioRepository
```

`UsuarioService.criarUsuario` é o único caminho de criação de conta pelo cadastro público: confere
a idade (RS-34), normaliza o e-mail, recusa e-mail repetido (409), gera o hash BCrypt (RS-01),
define `perfil`, `ativo` e `criadoEm` (RS-12, RS-31) e grava. `cadastrarCidadao` o chama com
`Perfil.CIDADAO`; `OrganizacaoService.cadastrar`, com `Perfil.ORGANIZACAO`, na mesma transação
em que grava a organização. Devolve a entidade porque só é usado por outros services. Quando ele
recusa a idade, `OrganizacaoService.cadastrar` repassa o erro com a chave
`responsavel.dataNascimento`, para as chaves de `campos` seguirem o corpo enviado.

`UsuarioService.excluirConta` não tem regra de perfil: a rota só aceita `CIDADAO` e
`ORGANIZACAO`, e o `ADMIN` é barrado com 403 no `SecurityConfig`, antes do controller
(RF-27 / CA-7, RS-10). O service trata os dois perfis que chegam: apaga as inscrições do cidadão,
ou marca as oportunidades e deixa a organização sem responsável (ADR-014).

`PasswordEncoder` é o codificador BCrypt do Spring Security, com custo 10 ou maior (RS-01); o
bean é do `SecurityConfig`. Os únicos pontos que o chamam:

| Quem chama | Método do `PasswordEncoder` | UC |
|---|---|---|
| `UsuarioService.criarUsuario` | `encode(senha)` | UC-01, UC-02, UC-34 |
| `UsuarioService.alterarSenha` | `matches(senhaAtual, hash)` e depois `encode(novaSenha)` | UC-07 |
| `UsuarioService.excluirConta` | `matches(senhaAtual, hash)` | UC-08 |
| provedor padrão do Spring Security, por trás do `AuthenticationManager` | `matches(senha, hash)` | UC-03 |
| `AdminInicializador.run` | `encode(senha)` | UC-33 |

Senha com mais de 72 bytes em UTF-8 **nunca chega ao `matches`**: `AuthService.login`,
`UsuarioService.alterarSenha` e `UsuarioService.excluirConta` conferem o tamanho antes, tratam a
senha como incorreta e contam a falha (RS-03, RS-04, RS-32). A conferência é obrigatória, não
um cuidado a mais: o `matches` do BCrypt não recusa senha longa, ele a corta em 72 bytes e
compara ([ADR-022](../decisoes/ADR-022-senha-acima-de-72-bytes.md)). Nenhuma classe do projeto
compara senha de outro jeito.

Os services de autenticação cuidam do login, do token e do limite de tentativas. O contador do
[RS-04](../03-seguranca.md#rs-04) fica na memória de `TentativaLoginService`
([ADR-010](../decisoes/ADR-010-limite-de-tentativas-de-login.md)); os dois métodos dele
normalizam o e-mail recebido. Toda conferência de senha passa por `tentar`, que reserva a
tentativa **antes** de a senha ser conferida: requisições em paralelo para o mesmo e-mail nunca
somam mais de 5 entre falhas e tentativas em andamento
([ADR-027](../decisoes/ADR-027-tentativa-reservada-antes-da-conferencia.md)). `registrarSucesso`
é sincronizado. Em `tentar`, só a reserva e a conclusão são sincronizadas: a conferência roda
**fora** da trava, para um login não esperar o BCrypt de outro.

```mermaid
classDiagram
    class AuthService {
        +login(LoginRequest request) UsuarioResumoResponse
    }
    class TokenService {
        +emitirCookie(Long usuarioId) ResponseCookie
        +cookieDeEncerramento() ResponseCookie
    }
    class TentativaLoginService {
        -int MAXIMO_DE_FALHAS
        -Duration JANELA
        -Duration BLOQUEIO
        -int TETO_DE_EMAILS
        +tentar(String email, BooleanSupplier conferencia) boolean
        +registrarSucesso(String email) void
    }
    class UsuarioDetailsService {
        +loadUserByUsername(String username) UserDetails
    }
    AuthService --> TentativaLoginService
    AuthService --> UsuarioRepository
    AuthService --> AuthenticationManager
    AuthenticationManager ..> PasswordEncoder : matches
    AuthService ..> UsuarioDetailsService : pelo AuthenticationManager
    UsuarioDetailsService --> UsuarioRepository
    TentativaLoginService ..> MuitasTentativasException
```

| Método | Regra |
|---|---|
| `AuthService.login` | normaliza o e-mail; e-mail com mais de 254 caracteres recebe 401 sem banco e sem contador; a senha só é conferida dentro de `TentativaLoginService.tentar(email, conferencia)`, que responde 429 sem executar a conferência quando o e-mail está bloqueado ou já soma 5 entre falhas e tentativas em andamento; na conferência, senha com mais de 72 bytes em UTF-8 é dada como errada **sem chamar o `AuthenticationManager`** (ADR-022); fora esse caso, a conferência é do provedor padrão do Spring Security (`AuthenticationManager`), nunca comparação própria (RS-03), e uma `AuthenticationException` dele é a conferência que devolve falso; `tentar` devolveu falso: a falha já está contada e o service responde 401; devolveu verdadeiro: o service chama `registrarSucesso`, que zera o contador. Toda recusa de credencial sai do service como `BadCredentialsException`, subclasse de `AuthenticationException` |
| `TokenService.emitirCookie` | gera o JWT HS256 só com `sub` (o id), `iat` e `exp`, válido por 30 minutos (RS-05), e o devolve no cookie `tsugira_sessao`: `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api`, `Max-Age=1800` (RS-07) |
| `TokenService.cookieDeEncerramento` | o mesmo cookie, vazio e com `Max-Age=0`; usado em sair, na exclusão da conta e no 401 de sessão inválida |
| `TentativaLoginService.tentar` | **reserva:** em uma única operação sincronizada, lança `MuitasTentativasException` (429) se o e-mail está bloqueado ou se as falhas da janela aberta mais as tentativas em andamento já somam 5; senão, reserva a tentativa. **Conferência:** executa `conferencia` fora da trava. **Conclusão**, de novo sincronizada: `conferencia` devolveu falso, a reserva vira falha (abre a janela de 15 minutos na primeira falha; na quinta falha dentro dela, bloqueia por 15 minutos, contados dessa falha; janela vencida recomeça a contagem); devolveu verdadeiro, a reserva é liberada sem zerar a contagem; lançou exceção, a reserva é liberada em `finally`, sem contar falha, e a exceção segue para quem chamou. Devolve o resultado de `conferencia`. A reserva não abre janela nem ocupa lugar no teto. **Teto:** ao abrir uma janela nova com 10 000 e-mails guardados, descarta as entradas vencidas e, se ainda faltar lugar, a mais antiga **não bloqueada**; um bloqueio ativo só sai, o mais antigo, se todas as entradas estiverem bloqueadas |
| `TentativaLoginService.registrarSucesso` | apaga as falhas e o bloqueio do e-mail; só o login chama (acertar a senha atual no UC-07 e no UC-08 não zera). Tentativas em andamento do mesmo e-mail continuam contadas até concluírem |
| `UsuarioDetailsService.loadUserByUsername` | busca por e-mail e devolve o hash e a situação: conta inativa é recusada pelo provedor com a mesma resposta (RS-03) |

## Repositories

Interfaces do Spring Data JPA (`JpaRepository` da entidade, com id `Long`). Só consultas
derivadas ou JPQL com parâmetros nomeados ([RS-18](../03-seguranca.md#rs-18)). Métodos com nome em
português são consultas JPQL escritas à mão; os demais são derivados do nome.

```mermaid
classDiagram
    class UsuarioRepository {
        <<interface>>
        +findByEmail(String email) Optional~Usuario~
        +existsByEmail(String email) boolean
    }
    class OrganizacaoRepository {
        <<interface>>
        +findByUsuarioId(Long usuarioId) Optional~Organizacao~
        +findByIdAndUsuarioIsNotNull(Long id) Optional~Organizacao~
        +findByUsuarioIsNotNull(Pageable pageable) Page~Organizacao~
        +findByStatusAndUsuarioIsNotNull(StatusOrganizacao status, Pageable pageable) Page~Organizacao~
    }
    class DecisaoOrganizacaoRepository {
        <<interface>>
    }
    class CategoriaRepository {
        <<interface>>
        +findAllByOrderByNomeAsc() List~Categoria~
        +existsByNomeIgnoreCase(String nome) boolean
        +existsByNomeIgnoreCaseAndIdNot(String nome, Long id) boolean
    }
    class OportunidadeRepository {
        <<interface>>
        +buscarDisponiveisAbertas(String cidade, Long categoriaId, PublicoPrioritario publicoPrioritario, LocalDate hoje, Pageable pageable) Page~Oportunidade~
        +findByIdAndRemovidaFalseAndOrganizacaoStatus(Long id, StatusOrganizacao status) Optional~Oportunidade~
        +findByIdAndRemovidaFalse(Long id) Optional~Oportunidade~
        +findByOrganizacaoIdAndRemovidaFalse(Long organizacaoId, Pageable pageable) Page~Oportunidade~
        +existsByCategoriaId(Long categoriaId) boolean
        +marcarRemovidasPorOrganizacaoId(Long organizacaoId) int
        +contarDisponiveisAbertasPorCategoria(Long categoriaId, LocalDate hoje) long
        +contarDisponiveisAbertasPorPublicoPrioritario(PublicoPrioritario publicoPrioritario, LocalDate hoje) long
    }
    class InscricaoRepository {
        <<interface>>
        +existsByUsuarioIdAndOportunidadeId(Long usuarioId, Long oportunidadeId) boolean
        +findByUsuarioId(Long usuarioId, Pageable pageable) Page~Inscricao~
        +findByUsuarioIdAndOportunidadeId(Long usuarioId, Long oportunidadeId, Pageable pageable) Page~Inscricao~
        +findByOportunidadeId(Long oportunidadeId, Pageable pageable) Page~Inscricao~
        +countByOportunidadeIdAndStatus(Long oportunidadeId, StatusInscricao status) long
        +deleteByUsuarioId(Long usuarioId) long
    }
    UsuarioRepository ..> Usuario
    OrganizacaoRepository ..> Organizacao
    DecisaoOrganizacaoRepository ..> DecisaoOrganizacao
    CategoriaRepository ..> Categoria
    OportunidadeRepository ..> Oportunidade
    InscricaoRepository ..> Inscricao
```

| Consulta JPQL | O que faz |
|---|---|
| `OportunidadeRepository.buscarDisponiveisAbertas` | oportunidades com `removida` falso, organização `APROVADA` e `prazo` igual ou posterior a `hoje`; cada filtro nulo é ignorado; `cidade` compara o nome inteiro; ordem `prazo`, `id`. O filtro de disponibilidade é feito aqui, na consulta (RS-14) |
| `OportunidadeRepository.marcarRemovidasPorOrganizacaoId` | atualização em lote: `removida` passa a verdadeiro em todas as oportunidades da organização; devolve quantas mudou (UC-08) |
| `OportunidadeRepository.contarDisponiveisAbertasPorCategoria` | conta as disponíveis e abertas de uma categoria (UC-12) |
| `OportunidadeRepository.contarDisponiveisAbertasPorPublicoPrioritario` | conta as disponíveis e abertas de um público prioritário (UC-12) |

Métodos herdados de `JpaRepository` que os diagramas de sequência usam, sem redeclarar: `save`,
`saveAndFlush`, `findById`, `findAll(Pageable)`, `getReferenceById` e `delete`.
`DecisaoOrganizacaoRepository` não declara método: só usa `save`.

`findByIdAndRemovidaFalseAndOrganizacaoStatus` é sempre chamado com `StatusOrganizacao.APROVADA`:
é a leitura de uma oportunidade **disponível**. Organização com `usuario` nulo é a que o
responsável excluiu (ADR-014): por isso as consultas do `ADMIN` terminam em `UsuarioIsNotNull`.

## Segurança, inicialização e erros

As peças que ficam em volta dos controllers. `SecurityConfig` é classe de configuração: os
métodos de bean dela não fazem parte do contrato, mas as responsabilidades, sim. O percurso de
uma requisição por estas classes está em
[`sequencia/transversal-cadeia-de-seguranca.md`](sequencia/transversal-cadeia-de-seguranca.md).

```mermaid
classDiagram
    class SecurityConfig {
        <<configuration>>
    }
    class CookieTokenResolver {
        +resolve(HttpServletRequest request) String
    }
    class UsuarioJwtConverter {
        +convert(Jwt jwt) AbstractAuthenticationToken
    }
    class CsrfCookieFilter {
        #doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) void
    }
    class AdminInicializador {
        +run(ApplicationArguments args) void
    }
    class DemoInicializador {
        +run(ApplicationArguments args) void
    }
    class ApiExceptionHandler {
        +tratarCampoInvalido(CampoInvalidoException ex) ProblemDetail
        +tratarNaoEncontrado(NaoEncontradoException ex) ProblemDetail
        +tratarConflito(ConflitoException ex) ProblemDetail
        +tratarAcessoNegado(AcessoNegadoException ex) ProblemDetail
        +tratarMuitasTentativas(MuitasTentativasException ex) ProblemDetail
        +tratarCredenciaisInvalidas(AuthenticationException ex) ProblemDetail
        +tratarErroInesperado(Exception ex) ProblemDetail
    }
    class CampoInvalidoException {
        -String campo
        +CampoInvalidoException(String campo, String mensagem)
    }
    class NaoEncontradoException {
        +NaoEncontradoException(String mensagem)
    }
    class ConflitoException {
        +ConflitoException(String mensagem)
    }
    class AcessoNegadoException {
        +AcessoNegadoException(String mensagem)
    }
    class MuitasTentativasException {
        +MuitasTentativasException()
    }
    class SenhaValidaValidator {
        +isValid(String senha, ConstraintValidatorContext context) boolean
    }
    class ValorDeEnumValidator {
        +initialize(ValorDeEnum anotacao) void
        +isValid(String valor, ConstraintValidatorContext context) boolean
    }
    SecurityConfig --> CookieTokenResolver
    SecurityConfig --> UsuarioJwtConverter
    SecurityConfig --> CsrfCookieFilter
    SecurityConfig --> TokenService
    UsuarioJwtConverter --> UsuarioRepository
    AdminInicializador --> UsuarioRepository
    AdminInicializador --> PasswordEncoder
    AdminInicializador --> Validator
    DemoInicializador --> Validator
    DemoInicializador --> UsuarioRepository
    DemoInicializador --> UsuarioService
    DemoInicializador --> OrganizacaoService
    DemoInicializador --> OportunidadeService
    DemoInicializador --> InscricaoService
    ApiExceptionHandler ..> CampoInvalidoException
    ApiExceptionHandler ..> NaoEncontradoException
    ApiExceptionHandler ..> ConflitoException
    ApiExceptionHandler ..> AcessoNegadoException
    ApiExceptionHandler ..> MuitasTentativasException
```

| Classe | Responsabilidade | Requisitos |
|---|---|---|
| `SecurityConfig` | define o `SecurityFilterChain`: proteção CSRF ligada no arranjo de página única, com o `CsrfCookieFilter` registrado logo depois do `CsrfFilter`; a leitura da sessão por um `BearerTokenAuthenticationFilter` registrado à mão, com o `CookieTokenResolver`, o `JwtDecoder` e o `UsuarioJwtConverter`, sem o configurer `oauth2ResourceServer()`, para que a proteção CSRF valha também para a requisição que traz o cookie de sessão ([ADR-026](../decisoes/ADR-026-filtro-jwt-registrado-a-mao.md)); a lista fechada de operações públicas, declarada **uma vez** como pares (verbo, padrão de caminho) e usada, a mesma, pelo `permitAll` e pelo `CookieTokenResolver`, nunca comparada só pelo caminho, com os três pares da interface do Swagger acrescentados só quando `springdoc.swagger-ui.enabled=true` (perfil `dev`, ADR-023); o perfil exigido por rota (tabela da seção Controllers); qualquer outra rota exige sessão; 401 e 403 em `problem+json`, o 401 de sessão inválida com `TokenService.cookieDeEncerramento()`; CORS com a única origem do ambiente; cabeçalhos padrão intactos; recusa iniciar sem a chave do token ou com chave menor que 32 bytes | RS-05, RS-07 a RS-10, RS-23 a RS-25, RS-27 |
| `CookieTokenResolver` | implementa `BearerTokenResolver`: devolve o valor do cookie `tsugira_sessao`; devolve nulo quando não há cookie **ou quando a operação é pública**, isto é, quando o verbo **e** o caminho da requisição casam com um par da lista do `SecurityConfig` (ADR-016); conferir só o caminho é proibido: `POST /api/oportunidades` ficaria sem sessão; nunca lê o cabeçalho `Authorization` | RS-07, RS-09 |
| `UsuarioJwtConverter` | implementa `Converter` de `Jwt` para a autenticação: lê o `Usuario` pelo `sub` com `UsuarioRepository.findById`; inexistente ou inativo vira falha de autenticação (401), lançada como subclasse de `AuthenticationException`; o principal é o id e a autoridade é o perfil **lido do banco** | RS-06, RS-10 |
| `CsrfCookieFilter` | estende `OncePerRequestFilter` e roda logo depois do `CsrfFilter` do Spring Security, antes da leitura da sessão: lê `CsrfToken.getToken()` do atributo da requisição, o que faz o Spring gravar o cookie `XSRF-TOKEN` na resposta de toda requisição que chegou sem ele, inclusive quando a resposta é 401. O único método é protegido: a classe não tem método público nem regra de negócio | RS-08, [ADR-021](../decisoes/ADR-021-filtro-do-cookie-csrf.md) |
| `AdminInicializador` | implementa `ApplicationRunner`: cria a conta `ADMIN` a partir do ambiente (UC-33) | RS-29, ADR-012 |
| `DemoInicializador` | implementa `ApplicationRunner`, ativo só quando ligado de propósito: carrega os dados de demonstração (UC-34); ligado sem a senha do ambiente, ou com senha fora da política, o backend não inicia e a mensagem não mostra a senha | RS-02, RS-27, RS-29, RNF-08 |
| `ApiExceptionHandler` | `@RestControllerAdvice`: transforma exceções em `problem+json`, sem rastro, nome de classe, de tabela nem SQL | RS-23 |
| `SenhaValidaValidator` | validador da anotação `@SenhaValida`: aplica a política do RS-02 e escolhe uma das três mensagens | RS-02 |
| `ValorDeEnumValidator` | validador da anotação `@ValorDeEnum(enumClass)`: o texto precisa ser o nome de um valor da enumeração | RS-16 |

Exceção e resposta:

| Exceção | Status | Corpo |
|---|---|---|
| falha do Bean Validation no corpo | 400 | `campos` com cada campo inválido |
| falha de validação em parâmetro de consulta (`cidade` fora de 2 a 80 caracteres) | 400 | `campos` com o nome do parâmetro |
| `CampoInvalidoException` | 400 | `campos` com o campo e a mensagem da regra do service |
| corpo malformado, parâmetro de tipo errado ou parâmetro obrigatório ausente | 400 | formato padrão, sem `campos` |
| `AuthenticationException` vinda do login | 401 | "E-mail ou senha inválidos.", sempre igual (RS-03) |
| `AcessoNegadoException` | 403 | a mensagem da regra |
| `NaoEncontradoException` | 404 | a mensagem da regra |
| `ConflitoException` | 409 | a mensagem da regra |
| `MuitasTentativasException` | 429 | "Muitas tentativas. Aguarde 15 minutos e tente de novo." |
| qualquer outra | 500 | "Ocorreu um erro inesperado. Tente de novo mais tarde." |

Violação de unicidade no banco (e-mail repetido, inscrição repetida) não chega ao tratador como
erro 500: `UsuarioService.criarUsuario` e `InscricaoService.criar` gravam com `saveAndFlush` e
convertem a falha em `ConflitoException` (RS-23).

## Frontend: páginas, serviços e chamadas

Só `services/apiClient.js` fala com a rede. Cada página chama a função do serviço do recurso, e
essa função faz **uma** chamada ao `apiClient`. Nos diagramas de sequência a função do serviço
não é desenhada: a mensagem da página para o `apiClient` é a chamada da tabela abaixo.

| `apiClient` | Comportamento |
|---|---|
| `get(caminho, parametros)`, `post(caminho, corpo)`, `put(caminho, corpo)`, `delete(caminho)` | caminho relativo (`/api/...`), nunca endereço absoluto (RS-24); envia as credenciais (o cookie); em `post`, `put` e `delete`, copia o cookie `XSRF-TOKEN` para o cabeçalho `X-XSRF-TOKEN` (RS-08); não grava nada no armazenamento do navegador (RS-07); em erro, rejeita com `status`, a mensagem e `campos` |

| Serviço | Função | Chamada | UC |
|---|---|---|---|
| `authService` | `entrar(credenciais)` | `post("/api/auth/login", credenciais)` | UC-03 |
| | `sair()` | `post("/api/auth/logout")` | UC-04 |
| `usuarioService` | `cadastrarCidadao(dados)` | `post("/api/usuarios", dados)` | UC-01 |
| | `buscarEu()` | `get("/api/usuarios/eu")` | UC-05 |
| | `atualizarEu(dados)` | `put("/api/usuarios/eu", dados)` | UC-06 |
| | `alterarSenha(dados)` | `put("/api/usuarios/eu/senha", dados)` | UC-07 |
| | `excluirConta(dados)` | `post("/api/usuarios/eu/exclusao", dados)` | UC-08 |
| | `listar(parametros)` | `get("/api/usuarios", parametros)` | UC-31 |
| | `alterarSituacao(id, dados)` | `put("/api/usuarios/{id}/situacao", dados)` | UC-32 |
| `organizacaoService` | `cadastrar(dados)` | `post("/api/organizacoes", dados)` | UC-02 |
| | `buscarMinha()` | `get("/api/organizacoes/minha")` | UC-13 |
| | `atualizarMinha(dados)` | `put("/api/organizacoes/minha", dados)` | UC-14 |
| | `listarMinhasOportunidades(parametros)` | `get("/api/organizacoes/minha/oportunidades", parametros)` | UC-16 |
| | `listar(parametros)` | `get("/api/organizacoes", parametros)` | UC-25 |
| | `aprovar(id)` | `post("/api/organizacoes/{id}/aprovacao")` | UC-26 |
| | `rejeitar(id, dados)` | `post("/api/organizacoes/{id}/rejeicao", dados)` | UC-27 |
| `categoriaService` | `listar()` | `get("/api/categorias")` | UC-09 |
| | `criar(dados)` | `post("/api/categorias", dados)` | UC-28 |
| | `atualizar(id, dados)` | `put("/api/categorias/{id}", dados)` | UC-29 |
| | `remover(id)` | `delete("/api/categorias/{id}")` | UC-30 |
| `oportunidadeService` | `buscar(parametros)` | `get("/api/oportunidades", parametros)` | UC-10 |
| | `detalhar(id)` | `get("/api/oportunidades/{id}")` | UC-11 |
| | `criar(dados)` | `post("/api/oportunidades", dados)` | UC-15 |
| | `atualizar(id, dados)` | `put("/api/oportunidades/{id}", dados)` | UC-17 |
| | `remover(id)` | `delete("/api/oportunidades/{id}")` | UC-18 |
| `inscricaoService` | `criar(dados)` | `post("/api/inscricoes", dados)` | UC-21 |
| | `listarMinhas(parametros)` | `get("/api/inscricoes/minhas", parametros)` | UC-22 |
| | `atualizarMensagem(id, dados)` | `put("/api/inscricoes/{id}", dados)` | UC-23 |
| | `cancelar(id)` | `delete("/api/inscricoes/{id}")` | UC-24 |
| | `listarPorOportunidade(parametros)` | `get("/api/inscricoes", parametros)` | UC-19 |
| | `alterarStatus(id, dados)` | `put("/api/inscricoes/{id}/status", dados)` | UC-20 |
| `indicadorService` | `consultar()` | `get("/api/indicadores")` | UC-12 |

Páginas e os casos de uso que cada uma dispara. Os componentes reutilizáveis (`Navbar`, `Footer`,
`Card`, `Button`, `Input`, `FormField`, `Table`, `Modal`, `Alert`, `Pagination`,
`ProtectedRoute`, `Marca`, `FraseDestaque`) não chamam a API; os que têm comportamento fixado por
requisito estão na [tabela de componentes](#componentes-reutilizáveis), e os demais seguem a
skill `react-components`. Os caminhos do React
Router de cada página estão em [`05-arquitetura.md`](../05-arquitetura.md#rotas-do-frontend).
Identidade do RF-28 ([UC-35](sequencia/UC-35-consultar-sobre-o-nome.md)): o `Navbar` mostra a
marca "TSUGIRA" (`Marca`, dentro do link para `/`) e o slogan "A reconstrução de uma sociedade
mais justa."; `Navbar` e `Footer` têm o link "Sobre o nome" para `/sobre-o-nome`; o `App` define
o título da aba, "Tsugira — A reconstrução de uma sociedade mais justa.".

| Página ou provedor | Quem acessa | UC |
|---|---|---|
| `SessaoProvider` | todos; guarda em memória quem está logado e oferece `entrar` e `sair` | UC-03, UC-04, UC-05 |
| `HomePage` | todos; atalho "Oportunidades para mulheres" leva à `BuscaPage` com o filtro aplicado (RF-17 / CA-2); a marca "TSUGIRA" (`Marca`) e a frase de destaque (`FraseDestaque`) (RF-28 / CA-2) | UC-35 (só a marca e a frase de destaque) |
| `SobreONomePage` | todos; página estática, sem serviço nem chamada de API: título "Sobre o nome", `FraseDestaque`, as seções "Tsugi", "Ra" e "Reconstruir sem esconder" e o fechamento com a `Marca` e o slogan; não cita ODS (RF-28 / CA-3). Revelar ao rolar: `IntersectionObserver` nativo em um `useLayoutEffect` (`threshold: 0`, `rootMargin: '0px 0px -15% 0px'`); a raiz recebe `data-pronto="true"`, e cada seção e o fechamento (`data-revelar`) recebem `data-visivel="true"` ao entrar na tela e saem da observação; `disconnect` ao desmontar. Sem `IntersectionObserver` ou com `prefers-reduced-motion: reduce`, nada é escondido (RF-28 / CA-5, RNF-02) | UC-35 |
| `CadastroCidadaoPage` | visitante | UC-01 |
| `CadastroOrganizacaoPage` | visitante | UC-02 |
| `LoginPage` | visitante | UC-03 |
| `MeusDadosPage` | qualquer perfil | UC-05, UC-06, UC-07; UC-08 só para `CIDADAO` e `ORGANIZACAO` |
| `BuscaPage` | todos | UC-09, UC-10 |
| `OportunidadeDetalhePage` | todos | UC-11, UC-21, UC-22 (consulta "já inscrito"), UC-18 (`ADMIN`) |
| `IndicadoresPage` | todos | UC-12 |
| `MinhaOrganizacaoPage` | `ORGANIZACAO` | UC-13, UC-14 |
| `MinhasOportunidadesPage` | `ORGANIZACAO` | UC-16, UC-18 |
| `OportunidadeFormPage` | `ORGANIZACAO` | UC-09, UC-11 (carrega a edição), UC-15, UC-17 |
| `InscricoesOportunidadePage` | `ORGANIZACAO` | UC-19, UC-20 |
| `MinhasInscricoesPage` | `CIDADAO` | UC-22, UC-23, UC-24 |
| `AdminOrganizacoesPage` | `ADMIN` | UC-25, UC-26, UC-27 |
| `AdminCategoriasPage` | `ADMIN` | UC-09, UC-28, UC-29, UC-30 |
| `AdminUsuariosPage` | `ADMIN` | UC-31, UC-32 |

### Componentes reutilizáveis

Contrato dos componentes cujo comportamento um requisito fixa. Nenhum chama a API. "Novo" marca o
que entrou no PR da identidade visual; o resto existe desde a fatia 1 e não mudou. O que não é
prop do componente é repassado ao elemento indicado.

| Componente | Props | Comportamento | Quem usa | Requisito |
|---|---|---|---|---|
| `Marca` (novo) | nenhuma | um elemento com `role="img"` e `aria-label="Tsugira"`, cujo texto é exatamente "TSUGIRA", escrito em maiúsculas no componente (não por `text-transform`): a tela mostra "TSUGIRA" e o leitor de tela ouve só "Tsugira". **No PR do logo:** o elemento tem três filhos, nesta ordem: um elemento cujo texto é exatamente "TSUGI", o fio dourado do Kintsugi (elemento vazio, com `aria-hidden="true"`: decorativo, sem texto próprio) e um elemento cujo texto é exatamente "RA". A rachadura fica entre "TSUGI" e "RA", a composição do nome (Tsugi + Ra). Não é link nem título, e o tamanho vem de quem o envolve | `Navbar` (dentro do link para `/`), `HomePage`, `SobreONomePage` (fechamento) | RF-28 / CA-1 a CA-3 |
| `FraseDestaque` (novo) | nenhuma | um parágrafo com o texto exato "Não podemos construir uma sociedade justa ignorando as rupturas que existem nela." | `HomePage`, `SobreONomePage` | RF-28 / CA-2, CA-3 |
| `Navbar` | nenhuma | a marca (`Marca`, em um `Link` para `/`), o slogan e o menu, que vem do perfil (RF-04 / CA-1; não mudou). **Novo:** os links do menu ("Sobre o nome", "Entrar", "Criar conta" e o item do perfil) são `NavLink` do React Router, e o link da página atual recebe `aria-current="page"`, posto pelo próprio `NavLink`. Esse link fica com o sublinhado dourado, o mesmo do hover e do foco (classe `.sublinhado` de `styles/efeitos.module.css`). "Criar conta" é o botão de destaque, em coral, o único de cor viva do cabeçalho; na página atual ele ganha um contorno dourado no lugar do sublinhado. O link da marca não recebe `aria-current` | `App` | RF-28 / CA-1, CA-4; RNF-09 / CA-4; RNF-02 |
| `Input` | `type` (padrão `text`); o resto vai para o `input` | campo simples. **Novo, com `type="password"`:** estado interno `senhaVisivel`, que começa falso, e, ao lado do campo, um botão com `type="button"`, ícone de olho com `aria-hidden="true"` (SVG do próprio componente, sem biblioteca de ícones) e `aria-label` "Mostrar senha" quando `senhaVisivel` é falso ou "Ocultar senha" quando é verdadeiro, sem `aria-pressed`. Acionar o botão inverte `senhaVisivel` e troca o `type` do `input` entre `password` e `text`; o valor não muda e o formulário não é enviado. Não há prop nova: todo campo de senha do site ganha o botão | `FormField` | RNF-09 / CA-1 |
| `Button` | `variant` (padrão `primary`), `type` (padrão `button`), `children`, **`carregando`** (novo; booleano, padrão falso); o resto vai para o `button` | com `carregando`: `disabled`, `aria-busy="true"` e um indicador visual de carregamento feito no CSS; o texto não muda, e o nome acessível continua o mesmo. Sem `carregando`: o atributo `aria-busy` não existe, e `disabled` só vale se for passado | o envio de `LoginPage` e de `CadastroCidadaoPage`; todo botão que envia formulário à API | RNF-09 / CA-2 |
| `FormField` | `id`, `label`, `dica`, `erro`, `type` (padrão `text`), **`obrigatorio`** (novo; booleano, padrão falso); o resto vai para o `Input` | rótulo associado ao campo; `dica` e `erro` ligados a ele por `aria-describedby`, e `aria-invalid` quando há `erro` (RNF-02). **Novo, com `obrigatorio`:** o rótulo ganha, depois do texto, um `span` com `aria-hidden="true"` e o texto "(obrigatório)", e o campo recebe `aria-required="true"`. Sem `obrigatorio`, nenhum dos dois | os formulários de `LoginPage` e de `CadastroCidadaoPage`; todo formulário | RNF-09 / CA-3; RNF-02 |

A aparência não é contrato de classe: cursor, retorno em hover, foco e clique (RNF-09 / CA-4),
área de toque de 44 por 44 px, inclusive a do botão de mostrar senha (RNF-01), contraste e
movimento reduzido (RNF-02) ficam no CSS de cada componente e em `styles/`, como descreve
[`05-arquitetura.md`](../05-arquitetura.md#frontend), e são conferidos na Fase 6. A confirmação
antes de ação destrutiva (regra 6 do RNF-09) é a janela de confirmação (`Modal`) já desenhada em
UC-24 (RF-22) e em UC-08 (RF-27), nas fatias 5 e 6.

## Mecanismos do Spring confirmados na Fase 4

O contrato acima fixa nomes, assinaturas e comportamento. A Fase 3 deixou em aberto a forma de
obter cada comportamento com o Spring. Os 14 pontos foram conferidos em 2026-12-01, no Context7
e no código-fonte das versões fixadas em [`05-arquitetura.md`](../05-arquitetura.md#versões-fixadas)
(Spring Boot 4.2.0, Spring Security 7.2.0, Jackson 3.1.8). Três deles mudaram o contrato: os
itens 5, 6 e 11. O item 1 foi corrigido na fatia 1, quando um teste do RS-08 mostrou que o
mecanismo confirmado abria uma brecha
([ADR-026](../decisoes/ADR-026-filtro-jwt-registrado-a-mao.md)); o item 2 acompanha a correção.

| # | Mecanismo | Resultado | Fonte |
|---|---|---|---|
| 1 | `CookieTokenResolver` lendo o token do cookie e devolvendo nulo nas operações públicas | **corrigido na fatia 1.** `OAuth2ResourceServerConfigurer.bearerTokenResolver(BearerTokenResolver)` existe na série 7, mas o configurer `oauth2ResourceServer()` dispensa da proteção CSRF toda requisição em que o resolvedor acha um token. Aqui o token é o cookie de sessão: todo `POST`, `PUT` e `DELETE` autenticado passaria sem o token CSRF, contra o RS-08. O configurer não é usado. O `SecurityConfig` cria um `BearerTokenAuthenticationFilter` sobre um `ProviderManager` com um `JwtAuthenticationProvider` (o `JwtDecoder` do item 4), entrega a ele o `CookieTokenResolver` (`setBearerTokenResolver`) e o ponto de entrada do 401 (`setAuthenticationEntryPoint`) e o registra com `HttpSecurity.addFilter`, na posição que o Spring Security reserva a esse filtro, depois do `CsrfFilter` e do `CsrfCookieFilter` ([ADR-026](../decisoes/ADR-026-filtro-jwt-registrado-a-mao.md)) | Context7 (Fase 4); na fatia 1, `SecurityConfigTest`: "RS-08: PUT sem token CSRF responde 403 e nada muda", enviado com o cookie de sessão, respondia 405 com o configurer |
| 2 | `UsuarioJwtConverter` carregando o usuário do banco, e a exceção que vira 401 | confirmado: o conversor é um `Converter<Jwt, ? extends AbstractAuthenticationToken>`. Desde a correção do item 1, ele é entregue por `JwtAuthenticationProvider.setJwtAuthenticationConverter(...)`, e não por `jwt.jwtAuthenticationConverter(...)` do configurer. Uma `AuthenticationException` lançada no conversor sobe pelo `JwtAuthenticationProvider` e vira 401 no ponto de entrada do filtro. Usar uma subclasse: `BadCredentialsException` para usuário inexistente, `DisabledException` para inativo | Context7 e código-fonte |
| 3 | Principal igual ao id (`Long`) e a injeção no controller | confirmado em conceito: funciona se a autenticação devolvida pelo conversor tiver `getPrincipal()` igual ao id; o controller recebe `@AuthenticationPrincipal Long usuarioId`. O primeiro teste de controller protegido da fatia 1 comprova | Context7 |
| 4 | JWT HS256 com chave do ambiente e tolerância de 60 segundos | confirmado: `NimbusJwtDecoder.withSecretKey(...).macAlgorithm(MacAlgorithm.HS256)` e `NimbusJwtEncoder` com a mesma chave; o `JwtTimestampValidator` padrão já tolera 60 segundos (RS-05) | Context7 |
| 5 | CSRF de página única e o cookie `XSRF-TOKEN` na primeira resposta | **confirmado com ressalva.** `csrf(c -> c.spa())` existe desde a 7.0: troca o repositório para `CookieCsrfTokenRepository.withHttpOnlyFalse()` e aceita o token cru no cabeçalho. Mas **não força a carga do token**: em um `GET`, o cookie só é gravado se algo ler o token. A premissa da Fase 3 não valia sozinha; entrou o `CsrfCookieFilter` ([ADR-021](../decisoes/ADR-021-filtro-do-cookie-csrf.md)). Como login e logout são controllers próprios, o token não é trocado ao entrar nem ao sair | código-fonte de `CsrfConfigurer.spa()`, 7.0.x |
| 6 | `AuthenticationManager` com o provedor padrão fora de um filtro de login; BCrypt com senha acima de 72 bytes | `ProviderManager` com `DaoAuthenticationProvider`, chamado pelo `AuthService`: confirmado. **BCrypt, com ressalva:** `encode` lança `IllegalArgumentException` acima de 72 bytes, mas `matches` não lança, corta em 72 bytes e compara. A recusa antes do `matches`, que a Fase 3 já desenhava, passa a ser obrigatória ([ADR-022](../decisoes/ADR-022-senha-acima-de-72-bytes.md)) | Context7 e código-fonte de `BCryptPasswordEncoder`, 7.0.x |
| 7 | `ResponseCookie` com `SameSite=Strict` | confirmado: `ResponseCookie.from(...).sameSite("Strict")` | Context7 |
| 8 | `ProblemDetail` com `campos`; 401 e 403 da cadeia no mesmo formato | confirmado: `ProblemDetail.setProperty("campos", ...)`. Os 401 e 403 da cadeia não passam pelo `ApiExceptionHandler`: o `SecurityConfig` registra um `AuthenticationEntryPoint` e um `AccessDeniedHandler` próprios, que escrevem `problem+json` | Context7 |
| 9 | Página padrão 20, máxima 50, e o `sort` do cliente ignorado | confirmado: `spring.data.web.pageable.default-page-size=20` e `spring.data.web.pageable.max-page-size=50`. Para ignorar o `sort`, o service monta `PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), ordem fixa)`; em `buscarDisponiveisAbertas`, cuja ordem está na consulta, o `PageRequest` vai sem ordenação | Context7 |
| 10 | Validação de parâmetro de consulta (`cidade` de 2 a 80 caracteres) | confirmado: `@Size` no `@RequestParam` usa a validação de método nativa do Spring 7 e falha com `HandlerMethodValidationException`. O `ApiExceptionHandler` precisa transformá-la em 400 com `campos` (linha nova na tabela de exceções). Não entra método público novo: como as demais falhas do Spring MVC daquela tabela, ela é tratada por sobrescrita de método protegido de `ResponseEntityExceptionHandler`; o nome exato do método é conferido no Context7 ao implementar | Context7 |
| 11 | Padrão do Jackson para campo desconhecido | **confirmado, com mudança de versão.** O Spring Boot 4.2 usa o Jackson 3, em que `DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES` é falso por padrão; o Boot só mexe nisso com `spring.jackson.use-jackson2-defaults=true`, que o projeto não liga. Campo desconhecido é ignorado, e o ADR-015 continua válido: `perfil` é recusado por ser campo declarado com `@Null`. Os pacotes do Jackson 3 são `tools.jackson.*` ([ADR-020](../decisoes/ADR-020-spring-boot-4-jackson-3-flyway-do-boot.md)) | código-fonte do Jackson 3.x |
| 12 | Exclusão derivada, atualização em lote e `getReferenceById` | confirmado: `deleteByUsuarioId` exige transação, e é chamado dentro de `UsuarioService.excluirConta`, que é transacional; `marcarRemovidasPorOrganizacaoId` é JPQL com `@Modifying`; `getReferenceById` existe | Context7 |
| 13 | Ordem e ativação dos dois `ApplicationRunner` | confirmado: `@Order` põe o `AdminInicializador` antes do `DemoInicializador`. A ativação é conferida dentro de `DemoInicializador.run`, como no diagrama do UC-34: a variável `DEMO_ATIVA` precisa valer `true` | Context7 |
| 14 | Conferir a senha do `ADMIN` e a de demonstração na inicialização | confirmado: `jakarta.validation.Validator.validateValue(Class, String, Object)` | Context7 |

O que mudou no contrato por causa desta conferência:

| Onde | Mudança | Item |
|---|---|---|
| Seção "Segurança, inicialização e erros" | classe nova `CsrfCookieFilter`, sem método público | 5 |
| [`sequencia/transversal-cadeia-de-seguranca.md`](sequencia/transversal-cadeia-de-seguranca.md) | o filtro aparece nos diagramas 1 e 2 | 5 |
| [`sequencia/transversal-cadeia-de-seguranca.md`](sequencia/transversal-cadeia-de-seguranca.md) | correção da fatia 1: o diagrama 1 mostra a proteção CSRF valendo com ou sem sessão e a leitura da sessão pelo `BearerTokenAuthenticationFilter` registrado à mão ([ADR-026](../decisoes/ADR-026-filtro-jwt-registrado-a-mao.md)); participantes e mensagens são os mesmos | 1 |
| [`sequencia/UC-03-entrar.md`](sequencia/UC-03-entrar.md), [`UC-07`](sequencia/UC-07-trocar-senha.md) e [`UC-08`](sequencia/UC-08-excluir-conta.md) | o ramo da senha acima de 72 bytes ficou separado e não chama `matches` | 6 |
| Tabela "Exceção e resposta" | linha da validação de parâmetro de consulta | 10 |
| Seção "DTOs de entrada" | o padrão citado é o do Jackson 3 | 11 |
| Tabela de rotas | `GET /v3/api-docs` no lugar de "caminho a fixar" ([ADR-023](../decisoes/ADR-023-openapi-so-o-documento-e-publico.md)) | — |

Nenhum método público de controller, service ou repository mudou de nome nem de assinatura, e
nenhum endpoint entrou ou saiu.

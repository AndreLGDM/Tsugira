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
> No **PR de planejamento das lacunas** (2026-12-02, só documentos), o contrato ganhou o que os
> requisitos novos pedem (RF-29 a RF-31, RNF-10, RS-36 a RS-43): a redefinição de senha, o corte
> de sessões, `local` e `inicio` na oportunidade, as sugestões de cidade, a volta à tela de origem
> depois do login e, como **desejável**, a denúncia. O resumo está na seção
> [O que o planejamento das lacunas acrescentou](#o-que-o-planejamento-das-lacunas-acrescentou);
> cada parte só é implementada na fatia indicada lá, e o que é do RF-31 vem marcado como desejável.
> No mesmo PR, o contrato fixou também a `AjudaPage` (RF-32), o rascunho da sessão vencida no
> `SessaoProvider` (RF-06 / CA-8) e as denúncias, desejáveis, como descritas na seção acima (RF-31,
> RS-44, RS-45; a consulta "já denunciou", `buscarMinha`, a aprovar). No **PR de senhas**
> (2026-12-02, documentos), entraram a regra revista no `SenhaValidaValidator` (com o método
> `conferivel`), o BCrypt de custo 12, a regra da senha no frontend (`src/regraDaSenha.js`,
> `RegrasDaSenha`, a prop `aviso` do `FormField` e o bloqueio de copiar e recortar no `Input`) e o
> `RedefinicaoSenhaResponse`; o resumo está em [O que o PR de senhas acrescentou](#o-que-o-pr-de-senhas-acrescentou).
> Depois do **teste do PR de senhas pelo usuário** (2026-12-02, no mesmo PR), entraram a consulta
> de senha vazada pelo backend (`AuthController.consultarVazamento`, `VazamentoSenhaService`,
> `VazamentoSenhaRequest`, `VazamentoSenhaResponse`, `authService.consultarVazamento` e o 13º par
> público), e, no frontend, `avisoDaSenha`, `dadosPessoais` e `motivoDaForca` no lugar de
> `DICA_DA_SENHA`, a prop `confirmacao` do `Input`, a prop `sucesso` do `FormField` e a prop
> `dadosPessoais` do `RegrasDaSenha`; o resumo está na
> [mesma seção](#revisão-depois-do-teste-do-usuário). Com a **consulta na pausa da digitação**
> (PS-16, decisão do usuário no mesmo PR), entraram o hook `useConsultaDeVazamento(senha)`, a
> prop `balao` do `FormField`, a prop `vazada` do `RegrasDaSenha` e a constante
> `AVISO_DE_SENHA_VAZADA`, e a `CadastroCidadaoPage` perdeu o estado `senhaVazada`; nenhuma classe
> do backend nem endpoint mudou ([resumo](#consulta-na-pausa-ps-16)). Na **fatia 2** (2026-12-03,
> decisões do usuário), o `link` passou a ter duas mensagens de recusa, pelo `LinkValidoValidator`
> (`@LinkValido`), e a ser completado na tela por `src/link.js` (`completarLink` e `validarLink`;
> [ADR-034](../decisoes/ADR-034-link-completado-na-tela.md)); o `ProtectedRoute` passou a levar
> `state.telaProtegida`, a `LoginPage` ganhou duas regras de mensagem, a lista de organizações
> ganhou os cartões abaixo de 768 px, cada página passou a definir o título da aba e o sucesso
> passageiro passou a aparecer no componente novo `Toast`, que não leva o foco (RNF-10 / CA-15);
> no mesmo dia, o `sair()` do `SessaoProvider` deixou de ignorar a falha do pedido, e o `Navbar`
> ganhou o aviso de erro com "Tentar de novo" (RF-04 / CA-12). Ainda na fatia 2, com a
> **aprovação com registro para auditoria** (decisão do usuário em 2026-12-03; RF-08 / CA-13 a
> CA-19, RS-15), a aprovação ganhou o corpo `AprovacaoRequest`, entraram a enumeração
> `ConferenciaAprovacao`, os campos `observacao` e `conferencias` de `DecisaoOrganizacao`, o
> `DecisaoResponse`, o `ValoresDeEnumValidator`, o endpoint `GET /api/organizacoes/{id}/decisoes`
> ([UC-43](sequencia/UC-43-consultar-historico-de-decisoes.md)), a tabela `decisao_conferencia` e
> a `HistoricoOrganizacaoPage`
> ([resumo](#o-que-a-fatia-2-acrescentou)). Com os **cenários antecipados da fatia 2** (decisões do
> usuário em 2026-12-03; RF-08 / CA-20 a CA-33, RS-15 revisto, RS-48,
> [ADR-036](../decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md)), entraram
> `Organizacao.versao` e `Organizacao.editadoEm`, a cópia dos dados em `DecisaoOrganizacao`, a
> quarta conferência, `versao` no `AprovacaoRequest` (com o 409), o endpoint
> `GET /api/organizacoes/{id}/analise`
> ([UC-44](sequencia/UC-44-consultar-analise-da-organizacao.md)), com o
> `AnaliseOrganizacaoResponse`, o `NomeRepetidoResponse` e o `UltimaDecisaoResponse`, o
> `ApiExceptionHandler.tratarConflitoDeVersao`, o prazo de 20 s do `apiClient` e a saída com
> "Saindo...", em que o `sair()` navega depois do 204
> ([resumo](#cenários-antecipados-da-fatia-2)). No **portão de qualidade da fatia 2**, entraram
> `UsuarioService.aparar`, o `@Size(max = 1000)` de `AprovacaoRequest.observacao` e o componente
> `JanelaDeAprovacao`, que passou a fazer a consulta de análise (última linha do mesmo resumo).
> Na **fatia 3** (decisões do usuário em 2026-12-03 sobre
> [`cenarios/fatia-3.md`](../cenarios/fatia-3.md); RF-09 / CA-10 a CA-18, RS-16, RS-49), entraram o
> histórico das categorias (`DecisaoCategoria`, `AcaoCategoria`, `DecisaoCategoriaRepository`), a
> normalização do nome (`TextoNormalizado.normalizar`), o motivo ao renomear e ao remover
> (`RenomeacaoCategoriaRequest`, `RemocaoCategoriaRequest`), o `usuarioId` em `criar`, `atualizar` e
> `remover` e a remoção por `POST /api/categorias/{id}/remocao`, no lugar de
> `DELETE /api/categorias/{id}` ([resumo](#o-que-a-fatia-3-acrescentou)). Ainda na fatia 3,
> **depois do teste do usuário** (2026-12-03; RF-09 / CA-19 e CA-6, CA-8 e CA-13 revistos), o nome
> repetido passou a ser conferido por uma chave só de letras: entraram `Categoria.chave`,
> `TextoNormalizado.chaveDeCategoria` e `CategoriaRepository.findByChave`, e saíram
> `existsByNomeIgnoreCase` e `existsByNomeIgnoreCaseAndIdNot`; o 409 passou a trazer o nome da
> categoria que já existe; e a janela de remover ganhou o texto novo e o botão destrutivo
> (`Button` com `variant="danger"`). Na **publicação de teste** (plano aprovado pelo usuário em
> 2026-12-05), entraram os filtros e a busca da lista de usuários, por `POST /api/usuarios/busca`
> (`BuscaUsuariosRequest`, `UsuarioRepository.listarComFiltros`), a conta `ADMIN` única e as
> travas de ambiente no `AdminInicializador` (`UsuarioRepository.findByPerfilAndAtivoTrueAndIdNot`),
> o 409 da reativação de conta `ADMIN` antiga, o tratamento da resposta do proxy no `apiClient` e
> o campo `demonstracao` de `IndicadoresResponse`, lido pelo `Layout`
> ([resumo](#o-que-a-publicação-de-teste-acrescentou)). Ainda na publicação de teste (pedido do
> usuário em 2026-12-05; RF-15 / CA-14 e CA-15), a busca pública ganhou o filtro de texto: o
> parâmetro `texto` em `OportunidadeController.buscar`, em `OportunidadeService.buscar` e em
> `OportunidadeRepository.buscarDisponiveisAbertas`, sem endpoint, DTO nem classe novos
> ([resumo](#busca-por-texto-na-busca-pública)). Na **busca ampliada** (aprovada pelo usuário em
> 2026-12-05 sobre [`cenarios/busca-ampliada.md`](../cenarios/busca-ampliada.md);
> [ADR-044](../decisoes/ADR-044-busca-ampliada.md)), saíram o parâmetro `cidade` da busca e a
> operação `GET /api/oportunidades/cidades`, com `sugerirCidades` nas três camadas e o
> `CampoDeCidade`; entraram `SinonimosDaBusca`, `TextoNormalizado.palavras`, o record
> `TermoDaBusca`, a constante `DemoInicializador.EMAILS_DA_DEMONSTRACAO` e o campo `demonstracao`
> em `OportunidadeResponse` e em `OportunidadeDetalheResponse`
> ([resumo](#o-que-a-busca-ampliada-acrescentou)). Na **cidade pela lista do IBGE** (aprovada pelo
> usuário em 2026-12-06 sobre [`cenarios/cidade-ibge.md`](../cenarios/cidade-ibge.md);
> [ADR-045](../decisoes/ADR-045-lista-de-municipios-do-ibge.md)), entraram a entidade `Municipio`,
> o `MunicipioRepository`, o `MunicipioService` (`buscar` e `resolver`), o campo `codigoIbge` e o
> método `cidadeForaDaLista()` em `Organizacao` e em `Oportunidade`, o campo `cidadeForaDaLista`
> em `OrganizacaoResponse`, `MinhaOportunidadeResponse` e `InscricoesOportunidadeResponse` e, no
> frontend, o `municipioService`, o `CampoDeCidade`, que volta com outro papel, e o
> `AvisoDeCidade`, só de apresentação. Nenhum endpoint novo
> ([resumo](#o-que-a-cidade-pela-lista-do-ibge-acrescentou)). Na etapa **acesso-e-ajuda**
> (aprovada pelo usuário em 2026-12-06 sobre
> [`cenarios/acesso-e-ajuda.md`](../cenarios/acesso-e-ajuda.md)), só no frontend, entrou o
> componente `RotaDeVisitante`, `destinoSeguro` passou a recusar tela de acesso como destino, a
> `NovaSenhaPage` ganhou o aviso de conta aberta com o "Sair" que fica na tela e a `AjudaPage`
> passou a mostrar os casos por perfil. Nenhum endpoint, método de controller, de service nem de
> repository novo
> ([resumo](#o-que-o-acesso-com-sessão-ativa-e-a-ajuda-por-perfil-acrescentaram)). Na **Fase 6**
> (integração; itens 1 a 12 de [`cenarios/fase-6.md`](../cenarios/fase-6.md), aprovados pelo
> usuário em 2026-12-06), só apresentação: entraram o componente `ResumoDeErros` e os módulos de
> apoio `useResumoDeErros.js` e `dataColada.js`, e mudaram de comportamento o `Toast`, o `CampoDataDeNascimento`, o `CampoDeDataEHora`, o `ProtectedRoute`, a
> `LoginPage`, a `AjudaPage`, a `MeusDadosPage`, a `BuscaPage`, a `AdminOrganizacoesPage` e a
> `HistoricoOrganizacaoPage`. Nenhum endpoint, método de controller, de service nem de repository,
> campo de DTO nem função de serviço do frontend novo; no backend, só o dado de
> `busca/sinonimos.txt` ([resumo](#o-que-a-fase-6-integração-acrescentou)).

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
  (RF-15). "Minhas oportunidades" (fatia 4): `criadaEm` decrescente, com o `id` decrescente como
  desempate (RF-12 / CA-5). Demais listagens: `id` crescente. Quem descarta o `sort` é o **service**: ele não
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

As oito entidades e as listas de valores do domínio, mais a `Denuncia`, o `MotivoDenuncia` e a
`SituacaoDenuncia`, que são **desejáveis** (RF-31, depois da fatia 6). `DecisaoOrganizacao` é o histórico de
aprovações e rejeições do [RS-15](../03-seguranca.md#rs-15): só recebe inserções, salvo o `cnpj`, posto em nulo na
exclusão da conta da organização (RS-52).
`DecisaoCategoria` (fatia 3) é o histórico das criações, renomeações e remoções de categoria do
[RS-49](../03-seguranca.md#rs-49), também só de inserções, com a ação em `AcaoCategoria`. Desde a fatia 2,
a aprovação guarda também o que o `ADMIN` conferiu (`conferencias`, valores de
`ConferenciaAprovacao`) e a `observacao` (RF-08 / CA-13 a CA-16). Desde os cenários da fatia 2,
cada decisão guarda também a cópia de nome, descrição, cidade, UF e link da organização (RF-08 /
CA-24), e a `Organizacao` ganhou `versao` (`@Version`, RS-15) e `editadoEm` (RS-48).
`Oportunidade.removida` e `Organizacao.usuario` nulo são as duas marcas de remoção lógica
([ADR-014](../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)). `Usuario.senha` guarda
só o hash BCrypt ([RS-01](../03-seguranca.md#rs-01)). `Usuario.dataNascimento` é nula apenas na
conta `ADMIN` ([ADR-017](../decisoes/ADR-017-admin-sem-data-de-nascimento.md)).
`Usuario.senhaAlteradaEm` é o corte de sessões do [RS-40](../03-seguranca.md#rs-40): nulo até a
primeira troca ou redefinição de senha (o cadastro não o grava). `RedefinicaoSenha` é o pedido de
redefinição pendente, no máximo um por conta, e guarda só o hash do token
([RS-37](../03-seguranca.md#rs-37)); não tem campo de "usado", porque usar o token é apagar o
registro. `Oportunidade.local` é nulo quando a modalidade é `ONLINE` (RF-11 / CA-7).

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
    class ConferenciaAprovacao {
        <<enumeration>>
        SITE_OU_REDE_SOCIAL
        CONTATO
        DESCRICAO_COMPATIVEL
        NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO
        CNPJ_CONFERIDO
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
    class MotivoDenuncia {
        <<enumeration>>
        PEDE_PAGAMENTO
        PARECE_GOLPE
        INFORMACAO_FALSA
        OUTRO
    }
    class SituacaoDenuncia {
        <<enumeration>>
        PENDENTE
        ARQUIVADA
        RETIRADA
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
        -LocalDateTime senhaAlteradaEm
        +normalizarEmail(String email) String$
    }
    class RedefinicaoSenha {
        <<entity>>
        -Long id
        -Usuario usuario
        -String tokenHash
        -LocalDateTime venceEm
        +hashDe(String token) String$
    }
    class Denuncia {
        <<entity>>
        -Long id
        -Usuario usuario
        -Oportunidade oportunidade
        -MotivoDenuncia motivo
        -String comentario
        -LocalDateTime criadoEm
        -SituacaoDenuncia situacao
        -Usuario decisor
        -LocalDateTime decididoEm
    }
    class Organizacao {
        <<entity>>
        -Long id
        -Usuario usuario
        -String nome
        -String descricao
        -String cidade
        -Uf uf
        -Integer codigoIbge
        -String link
        -String cnpj
        -StatusOrganizacao status
        -String motivoRejeicao
        -LocalDateTime criadoEm
        -LocalDateTime editadoEm
        -LocalDateTime contaExcluidaEm
        -Long versao
        +normalizarCnpj(String cnpj) String$
        +cidadeForaDaLista() boolean
    }
    class Municipio {
        <<entity>>
        -Integer codigo
        -Uf uf
        -String nome
    }
    Municipio --> Uf
    class DecisaoOrganizacao {
        <<entity>>
        -Long id
        -Organizacao organizacao
        -StatusOrganizacao decisao
        -String motivo
        -String observacao
        -Set~ConferenciaAprovacao~ conferencias
        -Long autorId
        -LocalDateTime decididoEm
        -String nome
        -String descricao
        -String cidade
        -Uf uf
        -String link
        -String cnpj
        +confereCnpj(String cnpj) boolean
    }
    class AcaoUsuario {
        <<enumeration>>
        DESATIVAR
        REATIVAR
    }
    class DecisaoUsuario {
        <<entity>>
        -Long id
        -Long usuarioId
        -AcaoUsuario acao
        -Long autorId
        -LocalDateTime decididoEm
        -String motivo
    }
    DecisaoUsuario --> AcaoUsuario
    class Categoria {
        <<entity>>
        -Long id
        -String nome
        -String chave
    }
    class AcaoCategoria {
        <<enumeration>>
        CRIADA
        RENOMEADA
        REMOVIDA
    }
    class DecisaoCategoria {
        <<entity>>
        -Long id
        -Long categoriaId
        -AcaoCategoria acao
        -String nomeAnterior
        -String nomeNovo
        -String motivo
        -Long autorId
        -LocalDateTime decididoEm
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
        -Integer codigoIbge
        -String local
        -LocalDateTime inicio
        -LocalDate prazo
        -int vagas
        -String link
        -boolean removida
        -String chaveTitulo
        -LocalDateTime criadaEm
        -LocalDateTime editadaEm
        -Long versao
        +estaDisponivel() boolean
        +estaAberta(LocalDate hoje) boolean
        +pertenceA(Long usuarioId) boolean
        +cidadeForaDaLista() boolean
        +resumoDaDescricao() String
    }
    class AcaoOportunidade {
        <<enumeration>>
        REMOVIDA
    }
    class DecisaoOportunidade {
        <<entity>>
        -Long id
        -Oportunidade oportunidade
        -AcaoOportunidade acao
        -Long autorId
        -Perfil autorPerfil
        -LocalDateTime decididoEm
        -String titulo
        -String motivo
    }
    DecisaoOportunidade "0..*" --> "1" Oportunidade : oportunidade
    DecisaoOportunidade --> AcaoOportunidade
    DecisaoOportunidade --> Perfil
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
    RedefinicaoSenha "0..1" --> "1" Usuario : usuario
    Denuncia "0..*" --> "0..1" Usuario : usuario
    Denuncia "0..*" --> "1" Oportunidade : oportunidade
    Denuncia "0..*" --> "0..1" Usuario : decisor
    Denuncia --> MotivoDenuncia
    Denuncia --> SituacaoDenuncia
    Usuario --> Perfil
    Organizacao --> StatusOrganizacao
    Organizacao --> Uf
    DecisaoOrganizacao --> StatusOrganizacao
    DecisaoOrganizacao --> ConferenciaAprovacao
    DecisaoOrganizacao --> Uf
    DecisaoCategoria --> AcaoCategoria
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
| `RedefinicaoSenha.hashDe(String token) String` | estático; SHA-256 do token, em hexadecimal: 64 caracteres. É o único lugar onde a regra existe: quem grava o pedido (`LinkRedefinicaoService`) e quem confere o link (`RedefinicaoSenhaService`) chamam este método. O token em claro nunca é gravado (RS-37) |
| `Organizacao.normalizarCnpj(String cnpj) String` (fatia 6) | estático; nulo, vazio ou só de espaços devolve nulo ("sem CNPJ"); senão tira espaços, pontos, barra e hífen e passa as letras a maiúsculas com `Locale.ROOT`. Único lugar da regra: `CnpjValidoValidator`, `cadastrar` e `atualizarMinha` chamam este método (RS-52) |
| `DecisaoOrganizacao.confereCnpj(String cnpj) boolean` (fatia 6) | verdadeiro só quando `decisao` é `APROVADA`, `conferencias` tem `CNPJ_CONFERIDO`, a cópia `this.cnpj` não é nula e é igual a `cnpj` (o CNPJ gravado agora na organização). É a regra única do selo: chamada sobre a **última** decisão da organização, no detalhe da oportunidade (UC-11) e na unicidade entre conferidos (UC-26) (RS-52) |
| `Organizacao.cidadeForaDaLista() boolean` (cidade pela lista do IBGE) | verdadeiro quando `cidade` não é nula e `codigoIbge` é nulo: a cidade é dado antigo, que não está na lista do IBGE. É a regra única da marca da organização: as fábricas de `OrganizacaoResponse` chamam este método (RS-57, IB-4) |
| `Oportunidade.cidadeForaDaLista() boolean` (cidade pela lista do IBGE) | verdadeiro quando `cidade` não é nula e `codigoIbge` é nulo; falso na `ONLINE` sem cidade (os dois nulos). Regra única da marca da oportunidade: `MinhaOportunidadeResponse.de` e `InscricoesOportunidadeResponse.de` chamam este método (RS-57, IB-4) |
| `Oportunidade.resumoDaDescricao() String` (descrição no cartão) | a `descricao` com cada sequência de espaços (inclusive quebra de linha e tabulação) trocada por um espaço só e sem espaço nas pontas; até 140 caracteres (tamanho do `String`), inteira e sem reticências; mais que isso, os primeiros 139 caracteres cortados no fim da última palavra inteira que cabe, sem espaço nem `, ; : . ! ? -` no fim, mais "…" (U+2026), com no máximo 140 caracteres; uma palavra única maior que o limite é cortada nos 139 caracteres, sem partir um par substituto (emoji). Regra única do trecho: `OportunidadeResponse.de` e `MinhaOportunidadeResponse.de` chamam este método (RF-15 / CA-22, RF-12 / CA-8) |

**Cidade pela lista do IBGE (RS-57, [ADR-045](../decisoes/ADR-045-lista-de-municipios-do-ibge.md)).**
`Municipio` é a tabela `municipio`, criada e preenchida pela migração `V5`: `codigo` é o código
do IBGE, de 7 dígitos, e é o `@Id`, **sem** geração automática; `uf` é a enumeração `Uf`, gravada
como texto; `nome` é o nome oficial. A aplicação só lê esta entidade: nenhum service a grava, e
ela não tem método além dos getters. `Organizacao.codigoIbge` e `Oportunidade.codigoIbge` são a
coluna `codigo_ibge`, anulável, mapeada como `Integer` simples, **sem** relacionamento JPA com
`Municipio` (por isso o diagrama não tem seta entre elas): a chave estrangeira existe só no banco
([`er.md`](er.md)). `Oportunidade.cidade` passa a aceitar nulo, só na `ONLINE` sem cidade;
`Organizacao.cidade` continua obrigatória. Código nulo com cidade preenchida é o dado antigo que
a migração `V5_2` não casou.

`DecisaoOrganizacao.decisao` só recebe `APROVADA` ou `REJEITADA`; `autorId` é o id do `ADMIN` da
sessão e `motivo` só existe na rejeição. `observacao` e `conferencias` só existem na aprovação
(fatia 2; RF-08 / CA-13 a CA-16, RS-15): a observação é gravada sem os espaços das pontas, com 10
a 500 caracteres, e `conferencias` é uma coleção de valores (`@ElementCollection`, com a
enumeração gravada como texto) na tabela filha `decisao_conferencia`
([`er.md`](er.md)), com pelo menos um valor. Na rejeição, `observacao` é nula e `conferencias`,
vazia; o mesmo vale para a aprovação gravada antes desta regra, que não é reescrita (AU-4). O
registro, com as conferências, nunca é alterado nem apagado.

Campos dos cenários da fatia 2 (decisão do usuário em 2026-12-03):

| Campo | Regra | Requisito |
|---|---|---|
| `DecisaoOrganizacao.nome`, `descricao`, `cidade`, `uf` e `link` | a **cópia** dos dados da organização no momento da decisão, na aprovação e na rejeição. O service a monta a partir da entidade `Organizacao` lida na mesma transação, nunca do DTO de entrada; `link` é nulo quando a organização não informou link. No registro gravado antes desta regra, os cinco são nulos, e nenhuma migração os preenche (CN-2). Editar o perfil depois não altera a cópia. Não guarda dado do responsável | RF-08 / CA-24, RS-15 |
| `Organizacao.versao` | `@Version` do JPA: o banco só grava a linha se a versão lida ainda é a gravada, e a soma 1 a cada gravação (toda edição aceita do perfil e toda mudança de status). Nasce 0. Sai só no `AnaliseOrganizacaoResponse`; a aprovação a recebe de volta no `AprovacaoRequest` e a compara, sem nunca gravá-la. Era a única entidade com `@Version` até a fatia 4, quando a `Oportunidade` ganhou a sua ([o que a fatia 4 acrescentou](#o-que-a-fatia-4-acrescentou), linha "Trava otimista") | RF-08 / CA-23, RS-15 |
| `Organizacao.editadoEm` | data e hora, pelo relógio injetado, da última edição aceita do perfil (`atualizarMinha`). Nulo no cadastro; gravado em **toda** edição aceita, em qualquer status, mesmo com valores iguais aos gravados (CN-1); a edição recusada não o grava, e aprovar e rejeitar não o alteram. Sai no `OrganizacaoResponse`, nunca em resposta pública | RF-08 / CA-24, RS-48 |

Campos da fatia 3 (decisão do usuário em 2026-12-03; [RS-49](../03-seguranca.md#rs-49)). A
`DecisaoCategoria` não tem relacionamento com `Categoria` nem com `Usuario`: guarda os dois ids
como números, como `DecisaoOrganizacao.autorId`. Nenhum campo dela vem do DTO, exceto o `motivo`.

| Campo | Regra | Requisito |
|---|---|---|
| `Categoria.nome` | gravado sempre **normalizado** por `TextoNormalizado.normalizar`: de 3 a 60 caracteres, com pelo menos uma letra; é o nome exibido, como o `ADMIN` o escreveu. A unicidade é conferida pela `chave` (linha seguinte); a chave única `uk_categoria_nome`, da V1, continua no banco. A entidade não tem `versao` | RF-09 / CA-14, CA-15, RS-16 |
| `Categoria.chave` (depois do teste do usuário, 2026-12-03) | a chave de unicidade do nome: o resultado de `CategoriaService.chaveDe(nome)` sobre o nome normalizado, sem acentos, em minúsculas e só com letras ("Inclusão digital" tem a chave "inclusaodigital"). Gravada pelo service junto do nome, em `criar` e em `atualizar`, e nunca vinda do DTO; nunca vazia, porque o nome válido tem pelo menos uma letra. Coluna `categoria.chave`, com o índice único `uk_categoria_chave` ([`er.md`](er.md)). **Não** sai em nenhuma resposta: o `CategoriaResponse` continua só com `id` e `nome` | RF-09 / CA-19, CA-16, RS-12, RS-16, RS-22 |
| `DecisaoCategoria.categoriaId` | o id da categoria, **copiado como número**, sem `@ManyToOne`: o registro continua guardado depois que a categoria é apagada | RF-09 / CA-10, RS-49 |
| `DecisaoCategoria.acao` | a da operação chamada: `CRIADA` em `criar`, `RENOMEADA` em `atualizar`, `REMOVIDA` em `remover`; gravada como texto | RF-09 / CA-10, RS-49 |
| `DecisaoCategoria.nomeAnterior` | o nome que estava gravado, **lido da entidade `Categoria`** na mesma transação, antes da mudança; nulo em `CRIADA` | RF-09 / CA-10, RS-49 |
| `DecisaoCategoria.nomeNovo` | o nome normalizado que foi gravado; nulo em `REMOVIDA` | RF-09 / CA-10, RS-49 |
| `DecisaoCategoria.motivo` | o `motivo` do pedido, **como veio**, sem aparar, de 10 a 500 caracteres; nulo em `CRIADA` | RF-09 / CA-11, RS-49 |
| `DecisaoCategoria.autorId` | o `usuarioId` da sessão, nunca um valor do corpo | RS-12, RS-49 |
| `DecisaoCategoria.decididoEm` | data e hora do relógio injetado (`Clock`) | RS-34, RS-49 |

O registro nunca é alterado nem apagado, e nenhuma resposta da API o traz. As seis categorias dos
dados iniciais não têm registro (CT-3). Nesta fatia, a entidade `Oportunidade` é construída só
com o que `OportunidadeRepository.existsByCategoriaId` precisa (`id` e `categoria`); os demais
campos e métodos do diagrama entram na fatia 4.

Campos que o planejamento das lacunas acrescentou:

| Campo | Regra | Requisito | Onde |
|---|---|---|---|
| `Usuario.senhaAlteradaEm` | instante da última troca ou redefinição de senha, lido do relógio injetado e **truncado para o segundo**; nulo enquanto a senha for a do cadastro. Token de sessão com `iat` anterior a ele recebe 401 | RS-40 | fatia 6 |
| `RedefinicaoSenha.usuario` | a conta do pedido; no máximo um registro por conta | RS-37 | fatia 6 |
| `RedefinicaoSenha.tokenHash` | `RedefinicaoSenha.hashDe(token)`; único | RS-37 | fatia 6 |
| `RedefinicaoSenha.venceEm` | o instante do pedido mais 30 minutos | RS-37 | fatia 6 |
| `Oportunidade.local` | endereço de 5 a 200 caracteres; obrigatório com `PRESENCIAL` e `HIBRIDA`, nulo com `ONLINE` | RF-11 / CA-7 | fatia 4 |
| `Oportunidade.inicio` | data e hora de início; obrigatório | RF-11 / CA-8 | fatia 4 |
| `Denuncia` (desejável) | `usuario` é sempre o da sessão; `motivo` é um dos quatro valores de `MotivoDenuncia`; `comentario` é opcional, com até 500 caracteres; `criadoEm` vem do relógio injetado. Uma denúncia por pessoa e por oportunidade | RF-31 | depois da fatia 6 |
| `Denuncia.usuario` e `Denuncia.comentario` (desejável) | passam a nulo quando quem denunciou exclui a conta, na mesma transação (`DenunciaRepository.anonimizarDoUsuario`); a denúncia continua, com oportunidade, motivo, situação, `decisor` e datas. Denúncia com `usuario` nulo não pertence a ninguém e não impede a conta nova com o mesmo e-mail de denunciar | RF-31 / CA-13, P-16, RS-32, RS-44 | depois da fatia 6 |
| `Denuncia.situacao` (desejável) | nasce `PENDENTE`; muda uma única vez, para `ARQUIVADA` ou `RETIRADA`, e nunca volta | RF-31 / CA-7, CA-11 | depois da fatia 6 |
| `Denuncia.decisor` (desejável) | o `ADMIN` que decidiu: o da sessão no UC-41, ou o que removeu a oportunidade pelo RF-18 (UC-18). **Nulo só enquanto `PENDENTE`**: nenhuma operação da organização grava em denúncia, e a remoção pela organização (RF-14) ou a exclusão da conta dela (RF-27) deixam as pendentes `PENDENTE` (RS-45) | RF-31 / CA-7, CA-10, RS-45 | depois da fatia 6 |
| `Denuncia.decididoEm` (desejável) | o instante da decisão, do relógio injetado; na retirada (UC-41) e na remoção pelo `ADMIN` (UC-18), o mesmo instante para todas as denúncias que a operação decide; nulo só enquanto `PENDENTE`. A oportunidade não guarda data de remoção (opção (a) do usuário; revisto na fatia 4, CO-4: a entidade continua sem o campo, e a data passa a existir em `DecisaoOportunidade.decididoEm`, RS-50) | RF-31 / CA-7, CA-9, CA-10 | depois da fatia 6 |

## DTOs de entrada

Um `record` por corpo de requisição. Nenhum tem id, dono, `status`, situação nem datas de
controle: quem define esses valores é o servidor (RS-12). A única exceção é o campo `perfil` dos
dois DTOs de cadastro, `CadastroUsuarioRequest` e `CadastroOrganizacaoRequest`, que existe **para
ser recusado** ([ADR-015](../decisoes/ADR-015-campo-perfil-recusado-no-cadastro.md)): no
cadastro de organização, tanto no nível de cima do corpo quanto dentro de `responsavel`
(RF-03 / CA-6). Campos que são listas de
valores (`uf`, `publicoPrioritario`, `modalidade`, `status` e, desde a fatia 2, os itens de
`conferencias`) chegam como texto e são validados
por anotação: assim um valor inválido entra na mesma resposta 400, com `campos`, que os demais
erros do formulário (RF-03 / CA-2; RF-08 / CA-15).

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
        +String motivo
    }
    class BuscaUsuariosRequest {
        <<record>>
        +String situacao
        +String perfil
        +String busca
    }
    class OrganizacaoRequest {
        <<record>>
        +String nome
        +String descricao
        +String cidade
        +String uf
        +String link
        +String cnpj
    }
    class RejeicaoRequest {
        <<record>>
        +String motivo
    }
    class AprovacaoRequest {
        <<record>>
        +Set~String~ conferencias
        +String observacao
        +Long versao
    }
    class CategoriaRequest {
        <<record>>
        +String nome
    }
    class RenomeacaoCategoriaRequest {
        <<record>>
        +String nome
        +String motivo
    }
    class RemocaoCategoriaRequest {
        <<record>>
        +String motivo
    }
    class RemocaoOportunidadeRequest {
        <<record>>
        +String motivo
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
        +String local
        +LocalDateTime inicio
        +LocalDate prazo
        +Integer vagas
        +String link
    }
    class PedidoRedefinicaoRequest {
        <<record>>
        +String email
    }
    class RedefinicaoSenhaRequest {
        <<record>>
        +String token
        +String senha
    }
    class VazamentoSenhaRequest {
        <<record>>
        +String senha
    }
    class DenunciaRequest {
        <<record>>
        +Long oportunidadeId
        +String motivo
        +String comentario
    }
    class DecisaoDenunciaRequest {
        <<record>>
        +String situacao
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
| | `senha` | `@SenhaValida` (PR de senhas): só os caracteres de `!` a `~`, de 8 a 72 caracteres, com uma letra maiúscula, uma minúscula, um número e um símbolo. Uma mensagem por vez, na ordem do RS-02: caractere fora do conjunto ("A senha não pode ter espaços nem acentos.", "A senha não pode ter espaços.", "A senha não pode ter acentos." ou "Use só letras sem acento, números e símbolos do teclado."), "A senha deve ter pelo menos 8 caracteres.", "A senha pode ter até 72 caracteres.", "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." Detalhe no [`SenhaValidaValidator`](#segurança-inicialização-e-erros). O DTO não tem "confirmar senha" (P-17) |
| | `dataNascimento` | obrigatória: "Informe a data de nascimento." A idade é conferida no service (RS-34) |
| | `aceitePrivacidade` | obrigatório e verdadeiro: "Para criar a conta, marque que você leu o aviso de privacidade." (RS-31) |
| | `perfil` | `@Null`: qualquer valor responde 400 (RF-01 / CA-4); o service nunca lê o campo |
| `CadastroOrganizacaoRequest` | `responsavel`, `organizacao` | obrigatórios, validados em cascata (`@Valid`) |
| | `perfil` | `@Null`: qualquer valor no nível de cima do corpo responde 400 (RF-03 / CA-6); `responsavel.perfil` já é recusado pelo DTO aninhado; o service nunca lê o campo |
| `LoginRequest` | `email`, `senha` | **sem validação**: vazio, malformado ou ausente recebe o 401 genérico (RS-03, RS-16) |
| `UsuarioRequest` | `nome` | obrigatório, 2 a 120 |
| `SenhaRequest` | `senhaAtual` | obrigatória; **sem** `@SenhaValida`: caractere fora do conjunto ou mais de 72 caracteres são tratados no service como senha atual incorreta (RS-32) |
| | `novaSenha` | `@SenhaValida`, com as mensagens do RS-02 |
| `ExclusaoContaRequest` | `senhaAtual` | obrigatória; **sem** `@SenhaValida`, como em `SenhaRequest` (RS-32) |
| `SituacaoUsuarioRequest` | `ativo` | obrigatório |
| | `motivo` (fatia 6; RF-25 / CA-8, RS-51) | **opcional no DTO**, só com `@Size(max = 500)` no valor bruto, para os dois valores de `ativo`: "O motivo deve ter de 10 a 500 caracteres.", em `campos.motivo`. Com `ativo` falso, o service confere, por `CampoInvalidoException` em `motivo`, depois do 404: ausente, vazio ou só de espaços, "Informe o motivo."; menos de 10 no valor bruto, sem aparar, "O motivo deve ter de 10 a 500 caracteres." É o desenho de `RemocaoOportunidadeRequest.motivo`; gravado como veio. Com `ativo` verdadeiro, não é lido, e o registro grava nulo ([UC-32](sequencia/UC-32-desativar-ou-reativar-usuario.md)) |
| `BuscaUsuariosRequest` (publicação de teste; UC-31) | `situacao` | **opcional**: ausente ou nulo vale `ATIVAS`. Com valor, precisa ser `ATIVAS`, `DESATIVADAS` ou `TODAS`, por `@Pattern`, como o `status` de `StatusInscricaoRequest`: "Escolha uma das opções da lista.", em `campos.situacao`. Não usa `@ValorDeEnum`, cujo validador recusa nulo, e por isso não há enumeração nova |
| | `perfil` | **opcional**: ausente ou nulo vale todos os perfis. Com valor, precisa ser `CIDADAO`, `ORGANIZACAO` ou `ADMIN`, por `@Pattern`: "Escolha uma das opções da lista.", em `campos.perfil` |
| | `busca` | **opcional**. No DTO, só o teto no valor bruto: `@Size(max = 254)`, "A busca deve ter de 2 a 254 caracteres.", em `campos.busca`. O service apara as pontas: vazia, vale como ausente; com 1 caractere, `CampoInvalidoException` em `busca`, com a mesma mensagem (RS-16, PT-10) |
| `OrganizacaoRequest` | `nome` | obrigatório, 2 a 120. **Fatia 4 (RS-16, RF-03 / CA-13):** no DTO, só o **valor bruto**: obrigatório e `@Size(max = 200)`, contados como chegaram; o construtor do record **deixa de aparar o nome** (continua aparando `descricao` e `cidade`, RR-25). A normalização (`TextoNormalizado.normalizar`) roda depois, no `OrganizacaoService`, que confere sobre o nome normalizado, com `CampoInvalidoException` em `nome` (`organizacao.nome` no cadastro): vazio; fora de 2 a 120; sem letra, "Escreva o nome com pelo menos uma letra." As mensagens de vazio e de tamanho são as que o campo já tinha |
| | `descricao` | obrigatória, 20 a 1000 |
| | `cidade` | obrigatória, 2 a 80. **Cidade pela lista do IBGE (RS-16, RS-57; RF-03 / CA-16, RF-07 / CA-8):** no DTO, só o **valor bruto**: `@NotNull`, "Informe a cidade.", e `@Size(max = 200)`, "Escolha uma cidade da lista.", contados como chegaram (201 caracteres respondem 400 sem normalizar); saem o `@NotBlank` e o `@Size(min = 2, max = 80)`, e o construtor do record **deixa de aparar a cidade** (continua aparando `descricao`). O `OrganizacaoService` normaliza (`TextoNormalizado.normalizar`) e confere, por `CampoInvalidoException` em `cidade` (`organizacao.cidade` no cadastro): vazia, "Informe a cidade."; todo o resto, pelo `MunicipioService` ([regra](#o-que-a-cidade-pela-lista-do-ibge-acrescentou)), "Escolha uma cidade da lista." O DTO não tem `codigoIbge` nem `cidadeForaDaLista`: enviados, são ignorados (RS-12) |
| | `uf` | obrigatória, `@ValorDeEnum(Uf.class)` |
| | `link` | opcional; `@LinkValido` (fatia 2; RS-21, [ADR-034](../decisoes/ADR-034-link-completado-na-tela.md)): endereço completo que começa com `https://`, tem nome de servidor e até 255 caracteres, sem `@` antes da primeira `/` depois de `https://` (LK-4). O servidor não completa nem corrige o valor. Uma mensagem por valor recusado: o que começa com `http://`, "Endereços com http:// não são aceitos. Use um que comece com https://."; qualquer outro, inclusive o endereço sem esquema (`exemplo.org`), "Digite um endereço válido, como https://exemplo.org." Detalhe no [`LinkValidoValidator`](#segurança-inicialização-e-erros). Antes da fatia 2, a recusa tinha uma mensagem única |
| | `cnpj` (fatia 6; RF-03 / CA-14, RF-07 / CA-7, RS-52) | opcional; `@CnpjValido`, pelo `CnpjValidoValidator`: nulo, vazio ou só de espaços passa ("sem CNPJ"); valor bruto com mais de 30 caracteres, fora de 14 posições depois de `Organizacao.normalizarCnpj`, com letra nas duas últimas, com caractere fora de `0-9` e `A-Z`, com as 14 posições iguais ou com dígito verificador errado: "CNPJ inválido. Confira os números e as letras ou deixe o campo em branco.", em `campos.cnpj` (`campos.organizacao.cnpj` no cadastro). O record não normaliza: quem grava o valor normalizado é o service |
| `RejeicaoRequest` | `motivo` | obrigatório: "Informe o motivo da rejeição."; 10 a 500 |
| `AprovacaoRequest` (fatia 2; RF-08 / CA-13 a CA-15, RS-15, RS-16) | `conferencias` | `@NotEmpty`: ausente, `null` ou `[]`, "Marque pelo menos um item conferido."; e `@ValorDeEnum(ConferenciaAprovacao.class)` **sobre o conjunto inteiro**, pelo [`ValoresDeEnumValidator`](#segurança-inicialização-e-erros): item nulo ou fora de `SITE_OU_REDE_SOCIAL`, `CONTATO`, `DESCRICAO_COMPATIVEL`, `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO` (a quarta, dos cenários da fatia 2) e `CNPJ_CONFERIDO` (a quinta, da fatia 6; as duas regras dela, só com ela e sem CNPJ, são do service: [UC-26](sequencia/UC-26-aprovar-organizacao.md)), mesmo junto de um válido, "Escolha uma das opções da lista.", em `campos.conferencias`. As duas regras nunca falham juntas (o conjunto nulo ou vazio é válido para a segunda): uma mensagem por caso. O tipo é `Set<String>`, e não `Set<ConferenciaAprovacao>`: com a enumeração no tipo, o Jackson recusaria o valor desconhecido antes da validação, e o 400 viria sem `campos`. O `Set` desfaz a repetição: `["CONTATO", "CONTATO"]` é aceito e vale um item (CA-15) |
| | `observacao` | `@NotBlank`: ausente, vazia ou só de espaços, "Escreva uma observação sobre a aprovação." E, desde o portão de qualidade da fatia 2, `@Size(max = 1000)`, **só com o máximo**: mais de 1000 caracteres, contados como chegaram, antes do corte das pontas, "A observação deve ter de 10 a 500 caracteres.", em `campos.observacao`, sem chamar o service. É o teto do texto que o servidor aceita aparar, não a regra de tamanho: o tamanho, de 10 a 500, continua contado no service, depois de aparar as pontas, com a mesma mensagem ([regra do `aprovar`](#services)). **Sem** `min` e sem `max = 500` no DTO: contariam os espaços das pontas, e o `min`, com o valor vazio, falharia junto do `@NotBlank`, com duas mensagens para o mesmo campo. O `max` sozinho aceita o valor vazio; as duas regras só falham juntas com mais de 1000 caracteres só de espaços, e a resposta traz uma mensagem só em `campos.observacao` (o `ApiExceptionHandler` guarda uma por campo). A tela envia a observação já aparada e validada: só quem chama a API direto encontra o teto, inclusive com um texto que, aparado, caberia em 500 |
| | `versao` (cenários da fatia 2; RF-08 / CA-23, RS-15) | `@NotNull`: ausente ou `null`, "Informe a versão dos dados conferidos.", em `campos.versao`. O tipo é `Long`: valor que não é número (`"abc"`) é recusado pelo Jackson antes da validação, com o 400 sem `campos`. É o número que veio em `AnaliseOrganizacaoResponse.versao`; o service só o compara com a versão gravada ([regra do `aprovar`](#services)) e nunca o grava. A rejeição não tem este campo (CN-3) |
| `CategoriaRequest` (criar; fatia 3: RF-09 / CA-14, CA-15, RS-16) | `nome` | no DTO, só o **valor bruto**: `@NotNull`, "Informe o nome da categoria.", e `@Size(max = 200)`, "O nome deve ter de 3 a 60 caracteres.", contados como chegaram, sem normalizar; as duas regras nunca falham juntas. O record **não** apara nem normaliza no construtor (CT-6): a normalização roda depois desta validação, no service, que confere o que falta sobre o nome normalizado, com `CampoInvalidoException` em `campos.nome`: vazio, "Informe o nome da categoria."; fora de 3 a 60, "O nome deve ter de 3 a 60 caracteres."; sem letra, "Escreva o nome com pelo menos uma letra." ([regra do `criar`](#services)). **Sem** `@NotBlank` e sem `min` no DTO: com 201 espaços, o `@NotBlank` falharia junto do `@Size`, e a mensagem tem de ser a do tamanho (CA-15); o nome em branco é o que fica vazio depois de normalizado (`"   "`, só U+200B), e quem o reconhece é o service. O DTO só tem `nome`: `motivo`, autor ou data no corpo da criação são ignorados (RS-12) |
| `RenomeacaoCategoriaRequest` (renomear; fatia 3: RF-09 / CA-11, RS-49) | `nome` | igual ao de `CategoriaRequest` |
| | `motivo` | `@NotBlank`: ausente, `null`, vazio ou só de espaços, "Informe o motivo."; e `@Size(max = 500)`, **só com o máximo**: mais de 500 caracteres no valor bruto, "O motivo deve ter de 10 a 500 caracteres.", em `campos.motivo`. O mínimo de 10, também no valor bruto, **sem aparar**, é conferido no service, com a mesma mensagem, por `CampoInvalidoException` ([regra do `atualizar`](#services)): com `min = 10` no DTO, o motivo vazio falharia nas duas regras, e a resposta poderia trazer a mensagem de tamanho no lugar de "Informe o motivo." (o `ApiExceptionHandler` guarda uma por campo). É o desenho de `AprovacaoRequest.observacao`. As duas regras do DTO só falham juntas com mais de 500 caracteres só de espaços. O valor não é aparado nem normalizado, não passa por expressão regular e é gravado como veio |
| `RemocaoCategoriaRequest` (remover; fatia 3: RF-09 / CA-11, RS-49) | `motivo` | igual ao de `RenomeacaoCategoriaRequest`; o mínimo de 10 é conferido na [regra do `remover`](#services) |
| `RemocaoOportunidadeRequest` (fatia 4; RF-14 / CA-6, RF-18 / CA-3, RS-50) | `motivo` | **opcional no DTO**, só com `@Size(max = 500)`: mais de 500 caracteres no valor bruto, de qualquer perfil, "O motivo deve ter de 10 a 500 caracteres.", em `campos.motivo`. **Sem** `@NotBlank`: a dona remove sem motivo, e o perfil só é conhecido no service, que o lê do banco. Para o `ADMIN`, o service confere, por `CampoInvalidoException` em `motivo`: sem corpo, ausente, `null`, vazio ou só de espaços, "Informe o motivo."; com menos de 10 no valor bruto, sem aparar, "O motivo deve ter de 10 a 500 caracteres." ([regra do `remover`](#o-que-a-fatia-4-acrescentou)). O corpo inteiro é opcional: o controller o recebe com `@RequestBody(required = false)`, e sem corpo o `request` chega nulo. O DTO só tem `motivo`: autor, perfil, data ou título no corpo são ignorados (RS-12) |
| `OportunidadeRequest` | `titulo` | obrigatório, 5 a 120. **Fatia 4 (RS-16, RF-11 / CA-10):** no DTO, só o valor bruto: `@NotNull`, "Informe o título.", e `@Size(max = 200)`; sem `@NotBlank` e sem `min`, como em `CategoriaRequest`. O service normaliza (`TextoNormalizado.normalizar`) e confere, por `CampoInvalidoException` em `titulo`: vazio, "Informe o título."; fora de 5 a 120; sem letra, "Escreva o título com pelo menos uma letra." |
| | `descricao` | obrigatória, 20 a 2000. **Fatia 4:** no DTO, `@NotNull` e `@Size(max = 2000)` no valor bruto; o service tira os caracteres invisíveis (`TextoNormalizado.semInvisiveis`, que mantém quebras de linha, tabulações e espaços) e confere o mínimo de 20 sobre o resultado |
| | `categoriaId` | obrigatório; a existência é conferida no service: "A categoria escolhida foi removida. Escolha outra." (RF-11 / CA-14) |
| | `publicoPrioritario` | obrigatório, `@ValorDeEnum(PublicoPrioritario.class)` |
| | `modalidade` | obrigatória, `@ValorDeEnum(Modalidade.class)` |
| | `cidade` | obrigatória, 2 a 80. **Fatia 4 (RS-16, RF-11 / CA-10, CA-11):** no DTO, `@NotNull`, "Informe a cidade.", e `@Size(max = 200)` no valor bruto. O service normaliza e confere, por `CampoInvalidoException` em `cidade`: vazia, "Informe a cidade."; fora de 2 a 80; com caractere que não é letra, espaço, hífen (U+002D) nem apóstrofo (U+0027 ou U+2019), "O nome da cidade só pode ter letras, espaço, hífen e apóstrofo. Apague números e outros símbolos."; aceita, o U+2019 é trocado por U+0027 antes de gravar (CO-3). **Cidade pela lista do IBGE (RS-16, RS-57; RF-11 / CA-11, CA-18, CA-19):** o que este campo dizia do service é substituído. No DTO, sai o `@NotNull` e fica só `@Size(max = 200)` no valor bruto, com "Escolha uma cidade da lista."; ausente ou nula passa pelo DTO. O `OportunidadeService` normaliza (ausente vale vazia) e confere, por `CampoInvalidoException` em `cidade`: vazia com `PRESENCIAL` ou `HIBRIDA`, "Informe a cidade."; vazia com `ONLINE`, aceita e gravada nula; preenchida, em qualquer modalidade, pelo `MunicipioService` ([regra](#o-que-a-cidade-pela-lista-do-ibge-acrescentou)), "Escolha uma cidade da lista." A mensagem dos caracteres e a troca do apóstrofo saem: grava-se o nome da lista. O DTO não tem `codigoIbge` nem `cidadeForaDaLista` (RS-12) |
| | `uf` | obrigatória, `@ValorDeEnum(Uf.class)`, também na `ONLINE` sem cidade (RF-11 / CA-19) |
| | `local` | no DTO, opcional e com até 200 caracteres (**fatia 4:** até 400 no valor bruto; o service normaliza e confere de 5 a 200 sobre o resultado; o local vazio depois de normalizado é local ausente). O que depende da modalidade é conferido no service: com `PRESENCIAL` ou `HIBRIDA`, obrigatório ("Informe o endereço onde a oportunidade acontece.") e com pelo menos 5 caracteres; com `ONLINE`, o valor enviado é descartado e o campo é gravado nulo (RF-11 / CA-7; fatia 4) |
| | `inicio` | obrigatório: "Informe a data e o horário de início." No **criar**, o service recusa início anterior ao instante do servidor: "Essa data já passou. Escolha uma data e um horário a partir de agora."; no **editar**, só a obrigatoriedade vale (RF-11 / CA-8, RF-13, P-15; fatia 4). **Teto (RF-11 / CA-12):** no criar e no editar, o service recusa o início posterior ao fim do dia de hoje mais um ano: "O início pode ser em até um ano a partir de hoje. Escolha uma data até dd/mm/aaaa." |
| | `prazo` | obrigatório; "O prazo deve ser hoje ou uma data futura." é conferido no service, com o relógio injetado. **Teto (fatia 4; RF-11 / CA-12):** no criar e no editar, o service recusa o prazo posterior a hoje mais um ano: "O prazo pode ser de até um ano a partir de hoje. Escolha uma data até dd/mm/aaaa." |
| | `vagas` | obrigatório, de 1 a 9999 |
| | `link` | igual ao de `OrganizacaoRequest` |
| `PedidoRedefinicaoRequest` | `email` | obrigatório (não vazio). **Sem** conferência de formato nem de tamanho: e-mail malformado ou com mais de 254 caracteres recebe a mesma resposta 202 de qualquer outro (RS-36; fatia 6) |
| `RedefinicaoSenhaRequest` | `token` | obrigatório, com exatamente 43 caracteres (32 bytes em Base64 para URL sem preenchimento): `@NotNull` recusa o token ausente e `@Size(min = 43, max = 43)` recusa qualquer outro tamanho, as duas com a mesma mensagem; a mensagem é a do link que não vale: "Este link não vale mais. Peça um novo." (RS-16, RS-37; fatia 6; desde o ADR-040 não há contagem de tentativas inválidas) |
| | `senha` | `@SenhaValida`, com as mensagens do RS-02 (RS-39); recusada, o link continua valendo |
| `VazamentoSenhaRequest` (PR de senhas, depois do teste do usuário) | `senha` | `@SenhaValida`, com as mensagens do RS-02: fora da regra, 400 com `campos.senha`, e o serviço externo não é chamado. É o único campo: o DTO não tem e-mail nem nome, para a senha não ficar ligada a uma pessoa (RS-47, PS-10) |
| `DenunciaRequest` (desejável) | `oportunidadeId` | obrigatório; a existência é conferida no service |
| | `motivo` | obrigatório, `@ValorDeEnum(MotivoDenuncia.class)` |
| | `comentario` | opcional, até 500: "O comentário pode ter no máximo 500 caracteres." (RF-31 / CA-2) |
| `DecisaoDenunciaRequest` (desejável) | `situacao` | obrigatório, só `ARQUIVADA` ou `RETIRADA`: `PENDENTE` ou outro valor responde 400 (RF-31 / CA-11) |
| `InscricaoRequest` | `oportunidadeId` | obrigatório |
| | `mensagem` | opcional, até 500: "A mensagem pode ter no máximo 500 caracteres." **Fatia 5 (RS-16, RF-19 / CA-13):** o `@Size(max = 500)` conta o valor bruto, e o record não apara nem normaliza; depois da validação, o `InscricaoService` grava o resultado de `TextoNormalizado.semInvisiveis` e grava nulo quando o valor vem ausente ou fica vazio por `TextoNormalizado.normalizar` (só espaços ou invisíveis). Sem conferência de tamanho no service: tirar invisíveis só encurta |
| `InscricaoMensagemRequest` | `mensagem` | opcional, até 500, mesma mensagem e, desde a fatia 5, a mesma normalização no service |
| `StatusInscricaoRequest` | `status` | obrigatório, só `ACEITA` ou `RECUSADA` (RF-24 / CA-5) |

Campo que o DTO não declara é **ignorado**: é o padrão do Jackson 3, que vem com o Spring Boot
4.2 (`FAIL_ON_UNKNOWN_PROPERTIES` desligado), e o projeto não o altera nem liga
`spring.jackson.use-jackson2-defaults`
([ADR-020](../decisoes/ADR-020-spring-boot-4-jackson-3-flyway-do-boot.md)). É assim que `email`
e `dataNascimento` (RF-05 / CA-5), `status` (RF-07 / CA-5), o dono da oportunidade
(RF-11 / CA-6), o dono e o `status` da inscrição (RS-12) e o autor, a data, a decisão e o
`status` enviados com a aprovação (RF-08 / CA-16, RS-12) não têm efeito; desde os cenários da
fatia 2, também o `nome`, a `descricao`, a `cidade`, a `uf` e o `link` enviados com a aprovação (a
cópia vem do banco) e o `editadoEm` e a `versao` enviados com a edição do perfil (RS-15, RS-48);
desde a fatia 3, o autor, a data, a ação, o nome anterior e o id enviados ao criar, renomear ou
remover categoria, e o `motivo` enviado na criação (RS-12, RS-49).
Não existe regra
global que recuse campos desconhecidos; o `perfil` do cadastro é recusado porque é um campo
**declarado**, com `@Null` (ADR-015).

## DTOs de saída

Um `record` por resposta, sempre separado da entidade (RS-22). Nenhum leva senha, hash nem token.
A **data de nascimento só volta para a própria pessoa**: o `UsuarioResponse` é usado só em
`GET /api/usuarios/eu` e em `PUT /api/usuarios/eu` (RF-05 / CA-1, RS-22). O cadastro de cidadão e
o login respondem com `UsuarioResumoResponse`, que não tem a data (RF-01 / CA-1, RF-04 / CA-1); é
o mesmo DTO da lista do `ADMIN` (RF-25 / CA-1), reaproveitado para não criar um terceiro (UC-01,
UC-03, UC-31, UC-32). Desde o PR 4 (decisão (a) do usuário), o `SessaoProvider` não guarda o corpo
do login: o `entrar` chama `GET /api/usuarios/eu` em seguida e guarda esse `UsuarioResponse`, o
mesmo formato da recuperação da sessão; a API do login não mudou. O cadastro de organização responde com `OrganizacaoResponse`, sem dado do responsável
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
        +String cnpj
        +StatusOrganizacao status
        +String motivoRejeicao
        +LocalDateTime criadoEm
        +LocalDateTime editadoEm
        +LocalDateTime contaExcluidaEm
        +UltimaDecisaoResponse ultimaDecisao
        +boolean cidadeForaDaLista
        +de(Organizacao organizacao) OrganizacaoResponse$
        +de(Organizacao organizacao, DecisaoOrganizacao ultimaDecisao) OrganizacaoResponse$
        +semCnpj() OrganizacaoResponse
    }
    class UltimaDecisaoResponse {
        <<record>>
        +StatusOrganizacao decisao
        +LocalDateTime decididoEm
        +String motivo
        +de(DecisaoOrganizacao decisao) UltimaDecisaoResponse$
    }
    class AnaliseOrganizacaoResponse {
        <<record>>
        +OrganizacaoResponse organizacao
        +Long versao
        +String emailResponsavel
        +List~NomeRepetidoResponse~ nomesRepetidos
        +List~NomeRepetidoResponse~ cnpjsRepetidos
        +de(Organizacao organizacao, DecisaoOrganizacao ultimaDecisao, List~Organizacao~ repetidas, List~Organizacao~ cnpjsRepetidos) AnaliseOrganizacaoResponse$
    }
    class NomeRepetidoResponse {
        <<record>>
        +String nome
        +StatusOrganizacao status
        +de(Organizacao organizacao) NomeRepetidoResponse$
    }
    class DecisaoResponse {
        <<record>>
        +StatusOrganizacao decisao
        +LocalDateTime decididoEm
        +String autorNome
        +Set~ConferenciaAprovacao~ conferencias
        +String observacao
        +String motivo
        +String nome
        +String descricao
        +String cidade
        +Uf uf
        +String link
        +de(DecisaoOrganizacao decisao, String autorNome) DecisaoResponse$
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
        +String resumo
        +String organizacaoNome
        +String categoriaNome
        +PublicoPrioritario publicoPrioritario
        +Modalidade modalidade
        +String cidade
        +Uf uf
        +String local
        +LocalDateTime inicio
        +LocalDate prazo
        +int vagas
        +boolean aberta
        +boolean demonstracao
        +de(Oportunidade oportunidade, LocalDate hoje, boolean demonstracao) OportunidadeResponse$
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
        +String local
        +LocalDateTime inicio
        +LocalDate prazo
        +int vagas
        +boolean aberta
        +LocalDateTime criadaEm
        +LocalDateTime editadaEm
        +LocalDate cnpjConferidoEm
        +boolean demonstracao
        +de(Oportunidade oportunidade, LocalDate hoje, LocalDate cnpjConferidoEm, boolean demonstracao) OportunidadeDetalheResponse$
    }
    class MinhaOportunidadeResponse {
        <<record>>
        +Long id
        +String titulo
        +String resumo
        +String organizacaoNome
        +String categoriaNome
        +PublicoPrioritario publicoPrioritario
        +Modalidade modalidade
        +String cidade
        +Uf uf
        +String local
        +LocalDateTime inicio
        +LocalDate prazo
        +int vagas
        +boolean aberta
        +LocalDateTime removidaPeloAdminEm
        +String motivoRemocao
        +boolean cidadeForaDaLista
        +de(Oportunidade oportunidade, LocalDate hoje, DecisaoOportunidade remocaoPeloAdmin) MinhaOportunidadeResponse$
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
        +LocalDateTime oportunidadeInicio
        +String oportunidadeLocal
        +Modalidade oportunidadeModalidade
        +LocalDateTime oportunidadeEditadaEm
        +de(Inscricao inscricao) InscricaoResponse$
    }
    class DenunciaResponse {
        <<record>>
        +Long id
        +Long oportunidadeId
        +String oportunidadeTitulo
        +String organizacaoNome
        +MotivoDenuncia motivo
        +String comentario
        +LocalDateTime criadoEm
        +SituacaoDenuncia situacao
        +String decisorNome
        +LocalDateTime decididoEm
        +boolean oportunidadeRemovida
        +boolean organizacaoExcluiuConta
        +de(Denuncia denuncia) DenunciaResponse$
    }
    class MinhaDenunciaResponse {
        <<record>>
        +boolean denunciou
    }
    class RedefinicaoSenhaResponse {
        <<record>>
        +boolean senhaIgualAnterior
    }
    class VazamentoSenhaResponse {
        <<record>>
        +boolean vazada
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
    class InscricoesOportunidadeResponse {
        <<record>>
        +int vagas
        +long vagasPreenchidas
        +boolean cidadeForaDaLista
        +PaginaResponse~InscritoResponse~ inscricoes
        +de(Oportunidade oportunidade, long vagasPreenchidas, Page~InscritoResponse~ inscricoes) InscricoesOportunidadeResponse$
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
        +boolean demonstracao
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
    OrganizacaoResponse --> UltimaDecisaoResponse
    AnaliseOrganizacaoResponse --> OrganizacaoResponse
    AnaliseOrganizacaoResponse --> NomeRepetidoResponse
    InscricoesOportunidadeResponse --> InscritoResponse
```

`PaginaResponse` é o formato único das listagens paginadas (conteúdo e metadados); existe para a resposta não depender da forma como o Spring serializa
`Page`. `OportunidadeResponse.aberta` vem de `Oportunidade.estaAberta(hoje)` e
`InscricaoResponse.oportunidadeDisponivel`, de `Oportunidade.estaDisponivel()`. O que a
fatia 5 acrescentou (`oportunidadeEditadaEm` e o `InscricoesOportunidadeResponse`) está em
[o que a fatia 5 acrescentou](#o-que-a-fatia-5-acrescentou). **Busca ampliada (RS-56):**
`demonstracao`, em `OportunidadeResponse` e em `OportunidadeDetalheResponse`, é verdadeiro quando a
oportunidade é de uma organização da carga de demonstração; quem o calcula é o
`OportunidadeService`, que o entrega às duas fábricas `de` como parâmetro, e nenhum DTO de
entrada o tem ([o que a busca ampliada acrescentou](#o-que-a-busca-ampliada-acrescentou)).

O que o planejamento das lacunas acrescentou às respostas:

| Campo | Para quê | Requisito | Onde |
|---|---|---|---|
| `local` e `inicio` em `OportunidadeResponse` e em `OportunidadeDetalheResponse` | o cartão e o detalhe mostram o local e o início; `local` nulo é oportunidade `ONLINE`, e a tela escreve "Online" | RF-15 / CA-6, RF-16 / CA-1, RF-11 / CA-7 | fatia 4 |
| `oportunidadeInicio`, `oportunidadeLocal` e `oportunidadeModalidade` em `InscricaoResponse` | a inscrição `ACEITA` mostra "Início em 10/01/2027 às 09:00, em Rua da Aurora, 100 — Boa Vista." ou, se `ONLINE`, "Início em 10/01/2027 às 09:00, online." | RF-20 / CA-5 | fatia 5 |
| `DenunciaResponse` (desejável) | a lista do `ADMIN`: oportunidade, nome da organização, motivo, comentário, data, situação e, se decidida, o nome de quem decidiu (`decisorNome`, nulo só na pendente) e a data (`decididoEm`). **Não tem** id, nome nem e-mail de quem denunciou | RF-31 / CA-7, RS-22 | depois da fatia 6 |
| `oportunidadeRemovida` e `organizacaoExcluiuConta` em `DenunciaResponse` (desejável) | derivados, sem coluna nova: `Oportunidade.removida` e a organização sem usuário (`Organizacao.usuario` nulo, depois da exclusão da conta). A tela mostra a observação de RF-31 / CA-7 na linha com `oportunidadeRemovida` e situação diferente de `RETIRADA`, e a pendente com `oportunidadeRemovida` mostra só "Arquivar" (CA-14). A observação não traz data (a oportunidade só guarda que foi removida) | RF-31 / CA-7, CA-14, RS-45 | depois da fatia 6 |
| `MinhaDenunciaResponse` (desejável) | só `denunciou`: se o usuário da sessão já denunciou a oportunidade, para o detalhe mostrar "Você já denunciou esta oportunidade." no lugar do botão. Não traz a denúncia nem dado de outra pessoa | RF-31 / CA-2, RS-22 | depois da fatia 6 |
| `RedefinicaoSenhaResponse` (PR de senhas) | só `senhaIgualAnterior`: se a nova senha da redefinição é a mesma que estava gravada, conferida contra o hash só depois de o link ser gasto (PS-8). A `NovaSenhaPage` o usa para levar o aviso ao login em `state.aviso`. Não traz dado da conta | RF-29 / CA-12, RS-47, RS-22 | fatia 6 |
| `VazamentoSenhaResponse` (PR de senhas, depois do teste do usuário) | só `vazada`: se o serviço Pwned Passwords traz a senha consultada; falso também quando o serviço não responde ou responde fora do formato. Não traz contagem, hash nem prefixo (RS-47) | RF-01 / CA-19, RS-47, RS-22 | PR de senhas |
| `DecisaoResponse` (fatia 2) | um registro do histórico, só para o `ADMIN` ([UC-43](sequencia/UC-43-consultar-historico-de-decisoes.md)): `decisao` (`APROVADA` ou `REJEITADA`), `decididoEm`, `autorNome`, `conferencias`, `observacao` e `motivo`. Na aprovação, `motivo` é nulo; na rejeição, `observacao` é nula e `conferencias`, vazia (como na aprovação gravada antes da regra). **Não tem** id do registro nem id, e-mail, perfil ou situação de quem decidiu, nem dado do responsável pela organização. Conferências, observação e autor só saem aqui (AU-1). **Cenários da fatia 2:** ganhou a cópia `nome`, `descricao`, `cidade`, `uf` e `link`, os dados da organização como estavam gravados na decisão; os cinco vêm nulos no registro gravado antes da cópia (CN-2), e `link` vem nulo também quando a organização não tinha link. A tela os mostra como texto, e o link não é clicável (CN-5) | RF-08 / CA-17, CA-24, CA-33, RS-15, RS-22 | fatia 2 |
| `editadoEm` em `OrganizacaoResponse` (cenários da fatia 2) | a data da última edição do perfil, de `Organizacao.editadoEm`; nulo se nunca houve edição. Vem em toda resposta que usa o DTO (cadastro, perfil, edição, lista do `ADMIN`, aprovação, rejeição e análise); nenhuma delas é pública | RF-08 / CA-24, RS-48, RS-22 | fatia 2 |
| `contaExcluidaEm` em `OrganizacaoResponse` (rodada 1 do `/gate` da fatia 6) | a data e a hora em que o responsável excluiu a conta, de `Organizacao.contaExcluidaEm`, copiada pelas duas fábricas `de` e mantida por `semCnpj()`. Nula em toda organização com responsável, então só vem preenchida na lista do `ADMIN` com `contaExcluida=true` ([UC-25](sequencia/UC-25-listar-organizacoes.md)), onde a tela escreve "Conta excluída em dd/mm/aaaa" no lugar do status; nula também na organização sem responsável anterior à `V4_1`. Não é dado do responsável | RF-08 / CA-33, RF-27 / CA-6, RS-22 | fatia 6 |
| `ultimaDecisao` em `OrganizacaoResponse` e `UltimaDecisaoResponse` (cenários da fatia 2) | a decisão mais recente da organização, só com `decisao`, `decididoEm` e `motivo` (nulo na aprovação): **sem** conferências, observação nem autor, que continuam só no histórico (RS-15, AU-1). **Preenchida só no que o `ADMIN` lê para analisar**, pelo `de(organizacao, ultimaDecisao)`: a lista (`listar`) e a consulta de análise (`consultarAnalise`); nula quando a organização nunca foi decidida. Nas demais respostas (cadastro, `buscarMinha`, `atualizarMinha`, `aprovar` e `rejeitar`), o `de(organizacao)` a deixa nula. A tela usa: com `decisao` `APROVADA` e `editadoEm` posterior a `decididoEm`, "Editada depois da aprovação em …"; com `decisao` `REJEITADA`, "Última decisão: Rejeitada em … — motivo" (texto da fatia 2; desde a Fase 6, a tela só escreve essa linha na `PENDENTE` que voltou da rejeição, como "Rejeitada antes em … Motivo: …", e a `REJEITADA` mostra só o status; o campo continua vindo em todo item). O motivo vem daqui, e não de `motivoRejeicao`, que é apagado quando a organização rejeitada edita e volta a `PENDENTE` | RF-08 / CA-24, CA-25, RS-22, RS-48 | fatia 2 |
| `AnaliseOrganizacaoResponse` (cenários da fatia 2) | o que a janela de aprovação mostra, só para o `ADMIN`, de uma organização por vez ([UC-44](sequencia/UC-44-consultar-analise-da-organizacao.md)): `organizacao` (o `OrganizacaoResponse`, com `editadoEm` e `ultimaDecisao`), `versao` (a de `Organizacao.versao`, que a aprovação devolve), `emailResponsavel` (o `email` do `Usuario` responsável) e `nomesRepetidos`. **É o único DTO de saída com o e-mail do responsável**, e não tem nome, data de nascimento nem id dele | RF-08 / CA-20, CA-21, CA-23, CA-25, RS-15, RS-22, RS-30, RS-48 | fatia 2 |
| `NomeRepetidoResponse` (cenários da fatia 2) | uma outra organização com o mesmo nome: `nome`, como está gravado nela, e `status`. A lista `nomesRepetidos` vem na ordem de cadastro (`id` crescente) e vazia quando não há outra; a própria organização não entra, e a que ficou sem responsável entra (CN-6). Não tem id nem dado de responsável | RF-08 / CA-21, RS-48 | fatia 2 |

O 202 do pedido de redefinição sai sem corpo (RS-36), assim como o 200 da troca de senha
(RF-05 / CA-8), o 201 da denúncia (RF-31 / CA-1) e o 200 da decisão da denúncia (RF-31 / CA-9,
CA-10), depois do qual a página pede a lista de novo, porque a retirada muda mais de uma denúncia.
O 200 da redefinição saía sem corpo até o PR de senhas; desde ele, leva o
`RedefinicaoSenhaResponse` (RF-29 / CA-12: "a API ... indica que a senha é igual à anterior").

## Controllers

Um controller por recurso. Todo método devolve `ResponseEntity` com o DTO de saída; nenhum
devolve entidade (RS-22). O perfil exigido não fica no controller: fica em um único lugar, o
`SecurityConfig` (RS-10).

```mermaid
classDiagram
    class AuthController {
        +login(LoginRequest request) ResponseEntity~UsuarioResumoResponse~
        +logout() ResponseEntity~Void~
        +pedirRedefinicao(PedidoRedefinicaoRequest request) ResponseEntity~Void~
        +redefinirSenha(RedefinicaoSenhaRequest request) ResponseEntity~RedefinicaoSenhaResponse~
        +consultarVazamento(VazamentoSenhaRequest request) ResponseEntity~VazamentoSenhaResponse~
    }
    class UsuarioController {
        +cadastrarCidadao(CadastroUsuarioRequest request) ResponseEntity~UsuarioResumoResponse~
        +buscarEu(Long usuarioId) ResponseEntity~UsuarioResponse~
        +atualizarEu(UsuarioRequest request, Long usuarioId) ResponseEntity~UsuarioResponse~
        +alterarSenha(SenhaRequest request, Long usuarioId) ResponseEntity~Void~
        +excluirConta(ExclusaoContaRequest request, Long usuarioId) ResponseEntity~Void~
        +listar(BuscaUsuariosRequest request, Pageable pageable) ResponseEntity~PaginaResponse~UsuarioResumoResponse~~
        +alterarSituacao(Long id, SituacaoUsuarioRequest request, Long usuarioId) ResponseEntity~UsuarioResumoResponse~
    }
    class OrganizacaoController {
        +cadastrar(CadastroOrganizacaoRequest request) ResponseEntity~OrganizacaoResponse~
        +buscarMinha(Long usuarioId) ResponseEntity~OrganizacaoResponse~
        +atualizarMinha(OrganizacaoRequest request, Long usuarioId) ResponseEntity~OrganizacaoResponse~
        +listarMinhasOportunidades(Long usuarioId, Pageable pageable) ResponseEntity~PaginaResponse~MinhaOportunidadeResponse~~
        +listar(StatusOrganizacao status, boolean contaExcluida, Pageable pageable) ResponseEntity~PaginaResponse~OrganizacaoResponse~~
        +aprovar(Long id, AprovacaoRequest request, Long usuarioId) ResponseEntity~OrganizacaoResponse~
        +rejeitar(Long id, RejeicaoRequest request, Long usuarioId) ResponseEntity~OrganizacaoResponse~
        +listarDecisoes(Long id) ResponseEntity~List~DecisaoResponse~~
        +consultarAnalise(Long id) ResponseEntity~AnaliseOrganizacaoResponse~
    }
    class CategoriaController {
        +listar() ResponseEntity~List~CategoriaResponse~~
        +criar(CategoriaRequest request, Long usuarioId) ResponseEntity~CategoriaResponse~
        +atualizar(Long id, RenomeacaoCategoriaRequest request, Long usuarioId) ResponseEntity~CategoriaResponse~
        +remover(Long id, RemocaoCategoriaRequest request, Long usuarioId) ResponseEntity~Void~
    }
    class OportunidadeController {
        +buscar(Long categoriaId, PublicoPrioritario publicoPrioritario, String texto, Pageable pageable) ResponseEntity~PaginaResponse~OportunidadeResponse~~
        +detalhar(Long id) ResponseEntity~OportunidadeDetalheResponse~
        +criar(OportunidadeRequest request, Long usuarioId) ResponseEntity~OportunidadeResponse~
        +atualizar(Long id, OportunidadeRequest request, Long usuarioId) ResponseEntity~OportunidadeResponse~
        +remover(Long id, RemocaoOportunidadeRequest request, Long usuarioId) ResponseEntity~Void~
    }
    class DenunciaController {
        +criar(DenunciaRequest request, Long usuarioId) ResponseEntity~Void~
        +buscarMinha(Long oportunidadeId, Long usuarioId) ResponseEntity~MinhaDenunciaResponse~
        +listar(Pageable pageable) ResponseEntity~PaginaResponse~DenunciaResponse~~
        +decidir(Long id, DecisaoDenunciaRequest request, Long usuarioId) ResponseEntity~Void~
    }
    class InscricaoController {
        +criar(InscricaoRequest request, Long usuarioId) ResponseEntity~InscricaoResponse~
        +listarMinhas(Long oportunidadeId, Long usuarioId, Pageable pageable) ResponseEntity~PaginaResponse~InscricaoResponse~~
        +atualizarMensagem(Long id, InscricaoMensagemRequest request, Long usuarioId) ResponseEntity~InscricaoResponse~
        +cancelar(Long id, Long usuarioId) ResponseEntity~Void~
        +listarPorOportunidade(Long oportunidadeId, Long usuarioId, Pageable pageable) ResponseEntity~InscricoesOportunidadeResponse~
        +alterarStatus(Long id, StatusInscricaoRequest request, Long usuarioId) ResponseEntity~InscritoResponse~
    }
    class IndicadorController {
        +consultar() ResponseEntity~IndicadoresResponse~
    }
    AuthController --> AuthService
    AuthController --> TokenService
    AuthController --> RedefinicaoSenhaService
    AuthController --> VazamentoSenhaService
    DenunciaController --> DenunciaService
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
| `AuthController.pedirRedefinicao` | `POST /api/auth/senha/pedido` | público | 202, sem corpo, sempre igual | UC-36 |
| `AuthController.redefinirSenha` | `POST /api/auth/senha/redefinicao` | público | 200 `RedefinicaoSenhaResponse` (era sem corpo até o PR de senhas; RF-29 / CA-12) e o cookie apagado; nenhuma sessão é aberta | UC-37 |
| `AuthController.consultarVazamento` | `POST /api/auth/senha/vazamento` | público (13º par do RS-09, desde o teste do PR de senhas) | 200 `VazamentoSenhaResponse` | UC-01 (diagrama 3); a mesma chamada em UC-02, UC-07 e UC-37 |
| `UsuarioController.cadastrarCidadao` | `POST /api/usuarios` | público | 201 `UsuarioResumoResponse` | UC-01 |
| `UsuarioController.buscarEu` | `GET /api/usuarios/eu` | qualquer perfil | 200 `UsuarioResponse`, com a data de nascimento | UC-05 |
| `UsuarioController.atualizarEu` | `PUT /api/usuarios/eu` | qualquer perfil | 200 `UsuarioResponse`, com a data de nascimento | UC-06 |
| `UsuarioController.alterarSenha` | `PUT /api/usuarios/eu/senha` | qualquer perfil | 200, sem corpo, e um cookie de sessão novo (era 204 até o planejamento das lacunas; RF-05 / CA-8, RS-40) | UC-07 |
| `UsuarioController.excluirConta` | `POST /api/usuarios/eu/exclusao` | `CIDADAO`, `ORGANIZACAO` (o `ADMIN` recebe 403) | 204 e o cookie apagado | UC-08 |
| `UsuarioController.listar` | `POST /api/usuarios/busca` (publicação de teste; antes, `GET /api/usuarios`, que deixou de existir: o termo da busca é dado pessoal e não viaja em URL, RS-33) | `ADMIN` | 200 página de `UsuarioResumoResponse`; recebe o corpo `BuscaUsuariosRequest`, com `situacao`, `perfil` e `busca`; `page` e `size` na consulta | UC-31 |
| `UsuarioController.alterarSituacao` | `PUT /api/usuarios/{id}/situacao` | `ADMIN` | 200 `UsuarioResumoResponse` | UC-32 |
| `OrganizacaoController.cadastrar` | `POST /api/organizacoes` | público | 201 `OrganizacaoResponse` | UC-02 |
| `OrganizacaoController.buscarMinha` | `GET /api/organizacoes/minha` | `ORGANIZACAO` | 200 `OrganizacaoResponse` | UC-13 |
| `OrganizacaoController.atualizarMinha` | `PUT /api/organizacoes/minha` | `ORGANIZACAO` | 200 `OrganizacaoResponse` | UC-14 |
| `OrganizacaoController.listarMinhasOportunidades` | `GET /api/organizacoes/minha/oportunidades` | `ORGANIZACAO` | 200 `PaginaResponse<MinhaOportunidadeResponse>` (página de `MinhaOportunidadeResponse`, desde a fatia 4) | UC-16 |
| `OrganizacaoController.listar` | `GET /api/organizacoes?status=&contaExcluida=` (`contaExcluida` desde a fatia 6) | `ADMIN` | 200 página de `OrganizacaoResponse` | UC-25 |
| `OrganizacaoController.aprovar` | `POST /api/organizacoes/{id}/aprovacao` | `ADMIN` | 200 `OrganizacaoResponse`; desde a fatia 2, recebe o corpo `AprovacaoRequest`, que desde os cenários da fatia 2 leva `versao` (409 se não for a gravada) | UC-26 |
| `OrganizacaoController.rejeitar` | `POST /api/organizacoes/{id}/rejeicao` | `ADMIN` | 200 `OrganizacaoResponse` | UC-27 |
| `OrganizacaoController.listarDecisoes` (fatia 2) | `GET /api/organizacoes/{id}/decisoes` | `ADMIN` | 200 lista de `DecisaoResponse`, sem paginação; 200 também para organização sem responsável (ADR-036) | UC-43 |
| `OrganizacaoController.consultarAnalise` (fatia 2, cenários) | `GET /api/organizacoes/{id}/analise` | `ADMIN` | 200 `AnaliseOrganizacaoResponse` | UC-44 |
| `CategoriaController.listar` | `GET /api/categorias` | público | 200 lista de `CategoriaResponse` | UC-09 |
| `CategoriaController.criar` | `POST /api/categorias` | `ADMIN` | 201 `CategoriaResponse`; corpo `CategoriaRequest` | UC-28 |
| `CategoriaController.atualizar` | `PUT /api/categorias/{id}` | `ADMIN` | 200 `CategoriaResponse`; desde a fatia 3, recebe o corpo `RenomeacaoCategoriaRequest`, com `nome` e `motivo` | UC-29 |
| `CategoriaController.remover` | `POST /api/categorias/{id}/remocao` (fatia 3; antes, `DELETE /api/categorias/{id}`, que deixou de existir e responde 405) | `ADMIN` | 204, sem corpo; recebe o corpo `RemocaoCategoriaRequest`, com `motivo` | UC-30 |
| `OportunidadeController.buscar` | `GET /api/oportunidades?texto=&categoriaId=&publicoPrioritario=` (sem `cidade`, desde a busca ampliada) | público | 200 página de `OportunidadeResponse`, cada item com `demonstracao` | UC-10 |
| `OportunidadeController.detalhar` | `GET /api/oportunidades/{id}` | público | 200 `OportunidadeDetalheResponse`, com `demonstracao` (busca ampliada) | UC-11 |
| `OportunidadeController.criar` | `POST /api/oportunidades` | `ORGANIZACAO` | 201 `OportunidadeResponse`, com `Location: /api/oportunidades/{id}` | UC-15 |
| `OportunidadeController.atualizar` | `PUT /api/oportunidades/{id}` | `ORGANIZACAO` | 200 `OportunidadeResponse` | UC-17 |
| `OportunidadeController.remover` | `POST /api/oportunidades/{id}/remocao` (fatia 4; antes, `DELETE /api/oportunidades/{id}`, que deixou de existir e responde 405) | `ORGANIZACAO`, `ADMIN` | 204 | UC-18 |
| `InscricaoController.criar` | `POST /api/inscricoes` | `CIDADAO` | 201 `InscricaoResponse` | UC-21 |
| `InscricaoController.listarMinhas` | `GET /api/inscricoes/minhas?oportunidadeId=` | `CIDADAO` | 200 página de `InscricaoResponse` | UC-22 |
| `InscricaoController.atualizarMensagem` | `PUT /api/inscricoes/{id}` | `CIDADAO` | 200 `InscricaoResponse` | UC-23 |
| `InscricaoController.cancelar` | `DELETE /api/inscricoes/{id}` | `CIDADAO` | 204 | UC-24 |
| `InscricaoController.listarPorOportunidade` | `GET /api/inscricoes?oportunidadeId=` | `ORGANIZACAO` | 200 `InscricoesOportunidadeResponse`: `vagas`, `vagasPreenchidas` e a página de `InscritoResponse` em `inscricoes` (fatia 5; antes, só a página) | UC-19 |
| `InscricaoController.alterarStatus` | `PUT /api/inscricoes/{id}/status` | `ORGANIZACAO` | 200 `InscritoResponse` | UC-20 |
| `IndicadorController.consultar` | `GET /api/indicadores` | público | 200 `IndicadoresResponse`; desde a publicação de teste, com o campo `demonstracao`, que é o valor de `DEMO_ATIVA` do ambiente (o controller o recebe e o passa a `OportunidadeService.calcularIndicadores(demonstracao)`) | UC-12 |
| `DenunciaController.criar` (desejável) | `POST /api/denuncias` | `CIDADAO` | 201, sem corpo | UC-39 |
| `DenunciaController.buscarMinha` (desejável) | `GET /api/denuncias/minha?oportunidadeId=` | `CIDADAO` | 200 `MinhaDenunciaResponse` | UC-39 (diagrama 2; chamada ao abrir o detalhe, UC-11) |
| `DenunciaController.listar` (desejável) | `GET /api/denuncias` | `ADMIN` | 200 página de `DenunciaResponse` | UC-40 |
| `DenunciaController.decidir` (desejável) | `PUT /api/denuncias/{id}/situacao` | `ADMIN` | 200, sem corpo | UC-41 |
| springdoc (sem controller próprio) | `GET /v3/api-docs` | público, só no perfil `dev`; fora dele, 401 (ADR-023, revisto em 2026-12-05) | 200 documento OpenAPI, em JSON | — |

São **35 endpoints próprios** nas fatias (os 32 anteriores, os dois da redefinição de senha e o
das sugestões de cidade) e **39** se o RF-31, desejável, for construído (os quatro de denúncia),
mais a rota do contrato OpenAPI. O RF-32 (página "Ajuda") não tem endpoint. As operações públicas
passam de 9 para **12 pares**, todos já na lista fechada do [RS-09](../03-seguranca.md#rs-09): os
oito próprios de antes, o do contrato OpenAPI, os dois da redefinição de senha e
`GET /api/oportunidades/cidades`, acrescentado ao RS-09 com os diagramas das lacunas, antes do
código da fatia 4. O RF-31 não acrescenta operação pública: `GET /api/denuncias/minha` é só do
`CIDADAO` e está na tabela de perfis do RS-10. **Teste do PR de senhas (2026-12-02):** entrou
`POST /api/auth/senha/vazamento` (`AuthController.consultarVazamento`), já acrescentado ao RS-09
pela revisão de segurança: são **36 endpoints próprios** (40 com os do RF-31) e **13 pares**
públicos. **Fatia 2 (2026-12-03):** entrou `GET /api/organizacoes/{id}/decisoes`
(`OrganizacaoController.listarDecisoes`), só do `ADMIN`: eram 37 endpoints próprios (41 com os
do RF-31), e os pares públicos continuavam 13. O caminho não tem `POST`, `PUT` nem `DELETE`: com a
sessão do `ADMIN`, essas chamadas respondem 405, pelo Spring MVC (RS-15). **Cenários da fatia 2
(2026-12-03):** entrou `GET /api/organizacoes/{id}/analise`
(`OrganizacaoController.consultarAnalise`), só do `ADMIN`: são **38 endpoints próprios** (42 com
os do RF-31), e os pares públicos continuam 13. O caminho também só tem `GET` (RS-48).
**Fatia 3 (2026-12-03):** a remoção de categoria trocou de rota, de `DELETE /api/categorias/{id}`
para `POST /api/categorias/{id}/remocao` (`CategoriaController.remover`), só do `ADMIN`, com
regra de perfil própria no `SecurityConfig`: os endpoints continuam **38** (42 com os do RF-31) e
os pares públicos, 13. Nenhum método atende `DELETE` em `/api/categorias/{id}`: com a sessão do
`ADMIN` e o token CSRF, a chamada responde 405, pelo Spring MVC, e nada é removido (RS-49). O
histórico das categorias não tem rota nenhuma. **Contrato só no perfil `dev` (2026-12-05):**
`GET /v3/api-docs` saiu da lista fixa: os endpoints próprios continuam **38** (42 com os do
RF-31), e os pares públicos passam de 13 para **12** no perfil padrão (16 no perfil `dev`, como
antes). **Busca ampliada (2026-12-05):** saiu `GET /api/oportunidades/cidades`
(`OportunidadeController.sugerirCidades`), a operação pública que ficou sem tela: são **37
endpoints próprios** (41 com os do RF-31), e os pares públicos passam de 12 para **11** no perfil
padrão (de 16 para 15 no perfil `dev`), com o par tirado da lista do `SecurityConfig` e do
[RS-09](../03-seguranca.md#rs-09). O caminho continua casando com `GET /api/oportunidades/{id}`,
que é público, e responde 400 com `campos.id`. As contagens dos parágrafos acima são o registro
de cada data.

O par `GET /v3/api-docs` usa o caminho padrão do springdoc. **Desde 2026-12-05 ele só entra na
lista no perfil `dev`**: no perfil padrão, o contrato e a interface do Swagger ficam desligados
(`springdoc.api-docs.enabled=false` e `springdoc.swagger-ui.enabled=false`), e toda rota do
springdoc (`/v3/api-docs`, `/v3/api-docs.yaml`, `/v3/api-docs/**`, `/swagger-ui/**`) responde 401,
como toda rota fora da lista. Só com `springdoc.api-docs.enabled=true` o `SecurityConfig`
acrescenta `GET /v3/api-docs`, na mesma lista de pares (verbo, padrão), só com `GET` e com o
caminho exato; só com `springdoc.swagger-ui.enabled=true`, os pares `GET /swagger-ui.html`,
`GET /swagger-ui/**` e `GET /v3/api-docs/swagger-config`. As duas propriedades só são ligadas no
`application-dev.properties`, e a que faltar vale como desligada. No perfil `dev`, as demais
rotas do springdoc (`/v3/api-docs.yaml` e o resto de `/v3/api-docs/**`) continuam com 401
([RS-09](../03-seguranca.md#rs-09), [ADR-023](../decisoes/ADR-023-openapi-so-o-documento-e-publico.md)).

Parâmetros de consulta: `status` (UC-25) e `publicoPrioritario` (UC-10) são convertidos para a
enumeração, e valor inválido responde 400 (RF-15 / CA-7); `contaExcluida` (UC-25, fatia 6) é
`boolean`, falso quando ausente, e valor que não é `true` nem `false` responde 400; `texto` (UC-10) é opcional, **não leva `@Size`** e é conferido pelo service, de 2 a 80 caracteres depois de
aparado (RF-15; [regra do service](#services)); `oportunidadeId` é obrigatório em UC-19 e na consulta "já denunciou" (UC-39,
desejável) e opcional em UC-22. Todas as listagens
paginadas aceitam `page` e `size`. **Busca ampliada:** saíram `cidade` (era conferida pelo `@Size`
do parâmetro) e `termo` (das sugestões de cidade); desde então nenhum parâmetro de consulta leva
restrição do Bean Validation, e `cidade` enviada à busca é parâmetro desconhecido, ignorado. O histórico de decisões
(UC-43) não tem parâmetro de consulta: `listarDecisoes` não declara `Pageable`, e `page`, `size`
e `sort` enviados são ignorados (RS-26).

O que os métodos novos do `AuthController` fazem além de chamar o service:

| Método | No controller | Requisito |
|---|---|---|
| `pedirRedefinicao` | chama `RedefinicaoSenhaService.pedirRedefinicao(request)` e responde 202 sem corpo. Desde o [ADR-040](../decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md) (fatia 6), não lê IP nem cabeçalho | RS-36, RS-38 |
| `redefinirSenha` | chama `RedefinicaoSenhaService.redefinirSenha(request)` e responde 200 com o `RedefinicaoSenhaResponse` devolvido, com `TokenService.cookieDeEncerramento()` no `Set-Cookie`. Não chama `emitirCookie` nem lê IP | RS-37, RS-39, RS-40, RS-47 |
| `consultarVazamento` | recebe o corpo com `@Valid`: senha fora do `@SenhaValida` responde 400 com `campos.senha`, sem chamar o service; válida, chama `VazamentoSenhaService.consultarVazamento(request)` e responde 200 com o `VazamentoSenhaResponse` devolvido. Não lê sessão, IP nem cookie e não grava nada. Com o serviço externo fora do ar, não trata a `ConsultaDeVazamentoIndisponivelException` lançada pelo service: o `ApiExceptionHandler` responde 503 | RS-02, RS-09, RS-47 |

Até o ADR-040, esses dois métodos recebiam `HttpServletRequest` para ler o IP da conexão; com o
limite só por e-mail, nenhum controller recebe `HttpServletRequest`.
`UsuarioController.alterarSenha` mantém a assinatura e passa a chamar
`TokenService.emitirCookie(usuarioId)` depois do service (UC-07).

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
        +listar(BuscaUsuariosRequest request, Pageable pageable) Page~UsuarioResumoResponse~
        +alterarSituacao(Long id, SituacaoUsuarioRequest request, Long usuarioId) UsuarioResumoResponse
        ~aparar(String texto) String$
    }
    class OrganizacaoService {
        +cadastrar(CadastroOrganizacaoRequest request) OrganizacaoResponse
        +buscarMinha(Long usuarioId) OrganizacaoResponse
        +atualizarMinha(OrganizacaoRequest request, Long usuarioId) OrganizacaoResponse
        +listar(StatusOrganizacao status, boolean contaExcluida, Pageable pageable) Page~OrganizacaoResponse~
        +aprovar(Long id, AprovacaoRequest request, Long usuarioId) OrganizacaoResponse
        +rejeitar(Long id, RejeicaoRequest request, Long usuarioId) OrganizacaoResponse
        +listarDecisoes(Long id) List~DecisaoResponse~
        +consultarAnalise(Long id) AnaliseOrganizacaoResponse
    }
    class MunicipioService {
        +buscar(Uf uf, String cidade) Optional~Municipio~
        +resolver(Uf uf, String cidade) Municipio
    }
    MunicipioService --> MunicipioRepository
    MunicipioService ..> TextoNormalizado
    OrganizacaoService --> MunicipioService
    OportunidadeService --> MunicipioService
    class CategoriaService {
        +listar() List~CategoriaResponse~
        +criar(CategoriaRequest request, Long usuarioId) CategoriaResponse
        +atualizar(Long id, RenomeacaoCategoriaRequest request, Long usuarioId) CategoriaResponse
        +remover(Long id, RemocaoCategoriaRequest request, Long usuarioId) void
    }
    class TextoNormalizado {
        <<utility>>
        ~normalizar(String texto) String$
        ~semInvisiveis(String texto) String$
        ~chaveDeCategoria(String texto) String$
        ~chaveDeComparacao(String texto) String$
        ~palavras(String texto) List~String~$
    }
    class SinonimosDaBusca {
        +SinonimosDaBusca()
        ~SinonimosDaBusca(String recurso)
        +termos(String texto, List~Categoria~ categorias) List~TermoDaBusca~
    }
    CategoriaService ..> TextoNormalizado
    OportunidadeService ..> TextoNormalizado
    OrganizacaoService ..> TextoNormalizado
    SinonimosDaBusca ..> TextoNormalizado
    SinonimosDaBusca ..> TermoDaBusca
    OportunidadeService --> SinonimosDaBusca
    OportunidadeService ..> DemoInicializador : EMAILS_DA_DEMONSTRACAO
    class OportunidadeService {
        +buscar(Long categoriaId, PublicoPrioritario publicoPrioritario, String texto, Pageable pageable) Page~OportunidadeResponse~
        +detalhar(Long id) OportunidadeDetalheResponse
        +criar(OportunidadeRequest request, Long usuarioId) OportunidadeResponse
        +listarMinhas(Long usuarioId, Pageable pageable) Page~MinhaOportunidadeResponse~
        +atualizar(Long id, OportunidadeRequest request, Long usuarioId) OportunidadeResponse
        +remover(Long id, RemocaoOportunidadeRequest request, Long usuarioId) void
        +remover(Long id, Long usuarioId, LocalDateTime instante) void
        +removerDaOrganizacao(Long organizacaoId, Long usuarioId) void
        +calcularIndicadores(boolean demonstracao) IndicadoresResponse
    }
    class InscricaoService {
        +criar(InscricaoRequest request, Long usuarioId) InscricaoResponse
        +listarMinhas(Long oportunidadeId, Long usuarioId, Pageable pageable) Page~InscricaoResponse~
        +atualizarMensagem(Long id, InscricaoMensagemRequest request, Long usuarioId) InscricaoResponse
        +cancelar(Long id, Long usuarioId) void
        +listarPorOportunidade(Long oportunidadeId, Long usuarioId, Pageable pageable) InscricoesOportunidadeResponse
        +alterarStatus(Long id, StatusInscricaoRequest request, Long usuarioId) InscritoResponse
    }
    InscricaoService ..> TextoNormalizado
    class DenunciaService {
        +criar(DenunciaRequest request, Long usuarioId) void
        +buscarMinha(Long oportunidadeId, Long usuarioId) MinhaDenunciaResponse
        +listar(Pageable pageable) Page~DenunciaResponse~
        +decidir(Long id, DecisaoDenunciaRequest request, Long usuarioId) void
    }
    DenunciaService --> DenunciaRepository
    DenunciaService --> OportunidadeRepository
    DenunciaService --> UsuarioRepository
    DenunciaService --> OportunidadeService
    OportunidadeService --> DenunciaRepository
    UsuarioService --> DenunciaRepository
    UsuarioService --> UsuarioRepository
    UsuarioService --> OrganizacaoRepository
    UsuarioService --> OportunidadeService
    UsuarioService --> InscricaoRepository
    UsuarioService --> RedefinicaoSenhaRepository
    UsuarioService --> DecisaoUsuarioRepository
    UsuarioService --> DecisaoOrganizacaoRepository
    UsuarioService --> Clock
    UsuarioService --> TentativaLoginService
    UsuarioService --> PasswordEncoder
    UsuarioService ..> SenhaValidaValidator : conferivel
    OrganizacaoService --> OrganizacaoRepository
    OrganizacaoService --> DecisaoOrganizacaoRepository
    OrganizacaoService --> UsuarioRepository
    OrganizacaoService --> UsuarioService
    CategoriaService --> CategoriaRepository
    CategoriaService --> OportunidadeRepository
    CategoriaService --> DecisaoCategoriaRepository
    OportunidadeService --> OportunidadeRepository
    OportunidadeService --> OrganizacaoRepository
    OportunidadeService --> CategoriaRepository
    OportunidadeService --> InscricaoRepository
    OportunidadeService --> UsuarioRepository
    OportunidadeService --> DecisaoOportunidadeRepository
    OportunidadeService --> DecisaoOrganizacaoRepository
    OportunidadeService ..> UsuarioService : aparar
    InscricaoService --> InscricaoRepository
    InscricaoService --> OportunidadeRepository
    InscricaoService --> UsuarioRepository
    InscricaoService --> Clock
```

`UsuarioService.criarUsuario` é o único caminho de criação de conta pelo cadastro público: **desde
o PR 4**, apara as pontas do nome, do espaço comum e também do espaço não separável (U+00A0), que
o `strip()` não remove, e, se ele ficar com menos de 2 caracteres (inclusive o nome feito só de
U+00A0, que passa no `@NotBlank`), lança
`CampoInvalidoException("nome", "O nome deve ter de 2 a 120 caracteres.")`, antes de conferir a
idade, e grava o nome aparado (RF-01 / CA-21, decisão (b) do usuário; o `@NotBlank` e o `@Size` do
`CadastroUsuarioRequest` não mudam e continuam conferindo o valor recebido); confere
a idade (RS-34), normaliza o e-mail, recusa e-mail repetido (409), gera o hash BCrypt (RS-01),
define `perfil`, `ativo` e `criadoEm` (RS-12, RS-31) e grava. `cadastrarCidadao` o chama com
`Perfil.CIDADAO`; `OrganizacaoService.cadastrar`, com `Perfil.ORGANIZACAO`, na mesma transação
em que grava a organização. Devolve a entidade porque só é usado por outros services. Quando ele
recusa a idade, `OrganizacaoService.cadastrar` repassa o erro com a chave
`responsavel.dataNascimento`, para as chaves de `campos` seguirem o corpo enviado.

`UsuarioService.aparar(String texto)` é o corte das pontas, num lugar só (portão de qualidade da
fatia 2). É **estático e de pacote** (`~` e `$` no diagrama: sem `public`, chamado só de dentro de
`service/`): devolve o texto sem os espaços e sem o espaço não separável (U+00A0) do começo e do
fim, em tempo linear no tamanho do texto, e não mexe no meio. Chamadores: `criarUsuario` e, desde
a correção do `/gate` da fatia 6, `atualizarEu`, para o nome, com a mesma recusa do aparado com
menos de 2 caracteres (RF-01 / CA-21; [UC-06](sequencia/UC-06-editar-proprios-dados.md)), e
`OrganizacaoService.aprovar`, para a observação (RF-08 / CA-14;
[UC-26](sequencia/UC-26-aprovar-organizacao.md)), pela dependência
`OrganizacaoService --> UsuarioService`, que já existia. Não é método público nem tem rota: está
no diagrama porque outro service o chama. Desde a busca por texto (publicação de teste), também
`OportunidadeService.buscar` o chama, para o `texto` (RF-15 / CA-14;
[UC-10](sequencia/UC-10-buscar-oportunidades.md)): como só o método estático é usado, sem
injeção, a relação no diagrama é a de uso, `OportunidadeService ..> UsuarioService : aparar`.

`TextoNormalizado.palavras(String texto)` (busca ampliada; passo 3 do RS-16; RF-15 / CA-14) separa
o texto da busca em palavras, **num lugar só**. É estático e de pacote, como os outros métodos da
classe. Uma passada, ponto de código a ponto de código, **sem expressão regular**: fecham a
palavra os espaços que a classe já reconhece (os do passo 1 da normalização do RS-16: espaço,
tabulação, quebras de linha, U+00A0 e os espaços do Unicode) e os nove sinais `,` `.` `;` `:` `!`
`?` `"` `(` `)`; **todo outro caractere fica dentro da palavra**, inclusive hífen, barra,
apóstrofo, `%` e `_`. Não tira acento nem muda maiúsculas: devolve as palavras **como foram
digitadas**, na ordem do texto, sem palavra vazia; texto só com separadores devolve a lista
vazia. Tempo linear, sobre um texto que já tem no máximo 80 caracteres quando vem da busca (no
máximo 40 palavras). Chamador: o `SinonimosDaBusca`, para o texto da busca e para cada termo do
dicionário, ao carregá-lo. A forma sem acento e em minúsculas, que só serve para comparar com as
listas e com o dicionário, é a de `chaveDeComparacao`, que não muda.

`SinonimosDaBusca` (busca ampliada; [ADR-044](../decisoes/ADR-044-busca-ampliada.md)) é a classe
pequena do pacote `service` que guarda o dicionário da busca: um componente do Spring, sem
dependência injetada, que lê `busca/sinonimos.txt` do classpath (UTF-8) **uma vez**, no
construtor, e depois só responde a `termos(texto, categorias)` (o construtor público lê pelo construtor de pacote
`SinonimosDaBusca(String recurso)`, que o teste usa com um arquivo malformado: linha fora do
formato impede o início com `IllegalStateException`, com o número da linha e sem o conteúdo)
([regra](#services), na tabela abaixo). O arquivo é versionado e revisável sem mexer em código:

| Linha do arquivo | O que é |
|---|---|
| vazia, ou começada por `#` | ignorada (comentário) |
| `PUBLICO <CODIGO> = termo, termo` | `<CODIGO>` é um valor de `PublicoPrioritario`; os termos são o rótulo de tela do público (RNF-10 / CA-6), sem acento, e os sinônimos dele |
| `CATEGORIA <chave do nome> = termo, termo` | `<chave do nome>` é a chave de comparação do nome da categoria, como `inclusaodigital` (RF-15 / CA-16); o que vale é `TextoNormalizado.chaveDeComparacao` do que está escrito, comparada com a `chaveDeComparacao` do nome de cada categoria recebida, na hora da busca. O nome da categoria não precisa ser repetido como termo: ele já é procurado pela consulta |
| `LIGACAO = palavra, palavra` | palavras de ligação e de intenção, numa lista só, porque são tratadas do mesmo jeito |

A mesma chave pode aparecer em mais de uma linha, e os termos se somam. Cada termo passa por
`TextoNormalizado.palavras` e cada palavra dele, por `chaveDeComparacao`: o termo de uma palavra
casa pelo começo com a palavra digitada de 3 letras ou mais, e só por igualdade com a de 1 ou 2;
o de várias palavras é uma expressão, reconhecida só inteira. As siglas de UF **não** estão no
arquivo: vêm da enumeração `Uf`, que já existe. Linha fora desses formatos ou `<CODIGO>` que não é valor de `PublicoPrioritario` impedem
o backend de iniciar, com o número da linha na mensagem e **sem o conteúdo dela**; categoria que
não existe no banco não é erro. O dicionário nunca sai em resposta da API nem em log (RS-33), e
não tem termo de saúde, religião, etnia nem orientação sexual (item 20 dos cenários).

`CategoriaService.normalizarNome(String nome)` é a normalização do nome da categoria, **num lugar
só** (fatia 3; [RS-16](../03-seguranca.md#rs-16), RF-09 / CA-14). É **estático e de pacote** (`~` e
`$` no diagrama), sem classe utilitária: fica no próprio `CategoriaService`, que é o único que o
usa, em `criar` e em `atualizar`, e os testes de unidade do RS-16 o chamam do mesmo pacote
(`CategoriaServiceTest`). Recebe o nome já validado pelo DTO (não nulo, com até 200 caracteres) e
devolve o texto normalizado, nos três passos do RS-16, nesta ordem: (1) a tabulação, as quebras
de linha e os espaços do Unicode viram espaço comum (U+0020); (2) saem os caracteres de controle e
de formato (categorias `Cc` e `Cf`) e os da lista fechada de invisíveis do RS-16; (3) as pontas
são aparadas e os espaços seguidos viram um só. Não troca letras, não tira acentos, não muda
maiúsculas e não converte para a forma composta (NFC). Roda em tempo linear no tamanho do texto:
é **um laço só, por pontos de código**, sem expressão regular, que faz os três passos numa
passada (o RS-16 aceita o laço, como o do `UsuarioService.aparar`); quem decide se um caractere é
espaço ou invisível são duas funções privadas, com as faixas da tabela do RS-16 e as categorias
`Cc` e `Cf` do próprio Java. **Não** valida: vazio, tamanho e letra são conferidos por `criar` e
`atualizar`, sobre o resultado, com o tamanho contado em pontos de código e a letra pela
categoria `L` do Unicode, também sem expressão regular. A tabela de caracteres é a do RS-16 e não
é repetida aqui. Não é método público nem tem rota: está no diagrama porque é a função única que
o RS-16 exige e que os testes chamam pelo nome.

`CategoriaService.chaveDe(String nome)` é a chave de unicidade do nome da categoria, **num lugar
só** (depois do teste do usuário, 2026-12-03; RF-09 / CA-19, [RS-16](../03-seguranca.md#rs-16)).
Como `normalizarNome`, é **estático e de pacote** (`~` e `$` no diagrama), sem classe utilitária,
chamado por `criar` e por `atualizar` e, pelo nome, pelos testes de unidade do mesmo pacote
(`CategoriaServiceTest`). Recebe o nome **já normalizado e validado** (de 3 a 60 caracteres, com
pelo menos uma letra) e devolve a chave, em quatro passos, nesta ordem:

| Passo | O que faz | Exemplo |
|---|---|---|
| 1 | decompõe as letras acentuadas: `Normalizer.normalize(nome, Normalizer.Form.NFD)` | "ã" vira "a" seguido de U+0303 |
| 2 | retira as marcas (`\p{M}`) | "Inclusão" vira "Inclusao" |
| 3 | passa para minúsculas: `toLowerCase(Locale.ROOT)` | "Inclusao Digital" vira "inclusao digital" |
| 4 | mantém **só as letras** (`\p{L}`): saem os dígitos, os espaços, a pontuação e os símbolos | "inclusao digital 2026!" vira "inclusaodigital" |

"Inclusão digital", "InclusaoDigital", "inclusao-digital", "INCLUSÃO DIGITAL!", "Inclusão.Digital",
"Inclusão digital 2" e "Inclusão Digital 2026" têm a mesma chave, "inclusaodigital"; "Educação
financeira" tem a chave "educacaofinanceira", diferente de "educacao". A chave nunca fica vazia,
porque o nome válido tem pelo menos uma letra. As duas trocas (passos 2 e 4) usam uma classe de
caracteres simples cada uma, sem grupo quantificado nem alternativas: tempo linear, sobre um nome
que já tem no máximo 60 caracteres. `Normalizer` e `Locale` são do próprio Java (`java.text` e
`java.util`): nenhuma dependência nova. **Não** consulta o banco nem lança exceção; quem compara é
`CategoriaRepository.findByChave`. Não é método público nem tem rota: está no diagrama porque é a
função única da regra e os testes a chamam pelo nome.

`UsuarioService.excluirConta` não tem regra de perfil: a rota só aceita `CIDADAO` e
`ORGANIZACAO`, e o `ADMIN` é barrado com 403 no `SecurityConfig`, antes do controller
(RF-27 / CA-7, RS-10). O service trata os dois perfis que chegam: apaga as inscrições do cidadão,
ou tira do ar as oportunidades e deixa a organização sem responsável (ADR-014; desde a fatia 6,
por `OportunidadeService.removerDaOrganizacao`, que grava um registro `REMOVIDA` por oportunidade,
[UC-08](sequencia/UC-08-excluir-conta.md)) e sem CNPJ, que também sai de todas as decisões dela,
lidas por `DecisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc`
(decisão do usuário em 2026-12-05, RS-52). Nos dois perfis, apaga
antes o pedido de redefinição de senha pendente, com
`RedefinicaoSenhaRepository.deleteByUsuarioId(usuarioId)` (RS-37; fatia 6). Se o RF-31 for
construído, anonimiza também as denúncias do cidadão, pendentes ou decididas, sem apagá-las:
`DenunciaRepository.anonimizarDoUsuario(usuarioId)` põe `usuario` e `comentario` em nulo
(P-16, RF-31 / CA-13, RS-32). Para a `ORGANIZACAO`, **não grava em denúncia nenhuma**: as
pendentes das oportunidades dela continuam `PENDENTE` para o `ADMIN` (RS-45, RF-31 / CA-7). As
setas `OportunidadeService --> DenunciaRepository` (só no caminho do `ADMIN`) e
`UsuarioService --> DenunciaRepository` (só para o `CIDADAO`) só existem com o RF-31.

Regras dos métodos que o planejamento das lacunas acrescentou ou mudou:

| Método | Regra | Requisito | Onde |
|---|---|---|---|
| `UsuarioService.alterarSenha` | além do que já fazia, grava `senhaAlteradaEm` com o instante do relógio injetado, truncado para o segundo, na mesma gravação da senha nova. Continua devolvendo `void`: quem emite o cookie novo é o controller. **PR de senhas:** na conferência entregue a `tentar`, `SenhaValidaValidator.conferivel(senhaAtual)` falso devolve falso sem chamar `matches` (caractere fora do conjunto ou mais de 72 caracteres, RS-32); a nova senha já chega validada pelo `@SenhaValida`, e igual à atual é aceita (o aviso é da tela, RS-47) | RS-40, RF-05 / CA-8, CA-9, CA-10, RS-02, RS-32 | fatia 6 |
| `UsuarioService.excluirConta` (PR de senhas) | a mesma conferência da senha atual que `alterarSenha`, com `SenhaValidaValidator.conferivel(senhaAtual)` antes do `matches` | RF-27 / CA-8, RS-02, RS-32 | fatia 6 |
| `OportunidadeService.criar` | confere `local` conforme a modalidade (obrigatório e com 5 a 200 caracteres em `PRESENCIAL` e `HIBRIDA`; descartado em `ONLINE`) e recusa `inicio` anterior ao instante do servidor; as duas recusas saem como `CampoInvalidoException`, com `local` e `inicio` como chave | RF-11 / CA-7, CA-8 | fatia 4 |
| `OportunidadeService.atualizar` | a mesma regra de `local`; `inicio` só precisa existir: início no passado é aceito na edição | RF-13, P-15 | fatia 4 |
| `MunicipioService.buscar` e `resolver`; a cidade em `OrganizacaoService.cadastrar` e `atualizarMinha` e em `OportunidadeService.criar` e `atualizar` | a cidade é conferida na lista do IBGE da UF enviada e gravada com o nome e o código do município; na oportunidade `ONLINE` é opcional; na edição, a trava do RS-48 decide antes, e o dado antigo sem mudança é aceito. Onde esta tabela ou as seguintes dizem que a cidade é conferida com os outros textos, que tem a mensagem dos caracteres ou que o apóstrofo é trocado antes de gravar, vale o [contrato da etapa](#o-que-a-cidade-pela-lista-do-ibge-acrescentou) | RF-03 / CA-16, RF-07 / CA-8, RF-11 / CA-11, CA-18, CA-19, RF-13 / CA-8, CA-11, CA-12; RS-16, RS-48, RS-57 | cidade pela lista do IBGE |
| ~~`OportunidadeService.sugerirCidades`~~ | **saiu do contrato na busca ampliada** (2026-12-05), com `OportunidadeController.sugerirCidades`, `OportunidadeRepository.sugerirCidades` e `GET /api/oportunidades/cidades` | RS-09 | busca ampliada |
| `OportunidadeService.buscar` (mudou na busca ampliada: perdeu a `cidade`; antes, na publicação de teste, ganhou o `texto`) | só leitura. `texto` nulo (parâmetro ausente): lista de termos vazia. Senão, **antes de qualquer outro processamento**, `UsuarioService.aparar(texto)` e a conferência do tamanho do aparado (pelo tamanho do `String`): menos de 2, `CampoInvalidoException("texto", "Digite pelo menos 2 letras ou apague o campo.")`; mais de 80, `CampoInvalidoException("texto", "Use no máximo 80 letras.")`; nos dois casos, sem consultar repositório nem chamar o `SinonimosDaBusca`. Vale para "a", " a ", só espaços, texto vazio, 81 caracteres e um texto de vários KB. Texto aceito: o apóstrofo tipográfico (`’`, U+2019) é trocado pelo comum (`'`, U+0027), a grafia com que a cidade é gravada (RF-11 / CA-11, CO-3), **depois** da conferência do tamanho, que a troca não muda, e **antes** do dicionário; então `CategoriaRepository.findAllByOrderByNomeAsc()` e `SinonimosDaBusca.termos(texto, categorias)`, com o texto aparado e trocado. Depois: `hoje` do relógio injetado, um `PageRequest` novo só com o número e o tamanho da página (o `sort` do cliente não passa) e `OportunidadeRepository.buscarDisponiveisAbertas(categoriaId, publicoPrioritario, termos, hoje, pageable)`; lista de termos vazia é busca sem filtro de texto. Cada item vira `OportunidadeResponse.de(oportunidade, hoje, demonstracao)`, com `demonstracao` calculado como na linha seguinte. O texto, os termos e o dicionário nunca vão para o log (RS-33) | RF-15; RF-11 / CA-11; RS-14, RS-16, RS-18, RS-23, RS-26, RS-33, RS-56 | busca ampliada |
| `demonstracao`, em `OportunidadeService.buscar`, `detalhar`, `criar` e `atualizar` (busca ampliada; as assinaturas de `detalhar`, `criar` e `atualizar` não mudam) | regra única, num método privado do service: verdadeiro quando `oportunidade.getOrganizacao().getUsuario()` não é nulo e o e-mail dele está em `DemoInicializador.EMAILS_DA_DEMONSTRACAO`. `Organizacao.usuario` é `@ManyToOne` e chega carregado com a organização: **nenhuma consulta a mais**, nem por item nem por página, e nenhum método novo de repositório. Não lê `DEMO_ATIVA`, a requisição nem coluna nova; organização sem responsável (conta excluída) dá falso. O valor vai às fábricas `OportunidadeResponse.de` e `OportunidadeDetalheResponse.de`; do responsável, nada sai na resposta | RS-56, RS-22, RNF-08 | busca ampliada |
| `SinonimosDaBusca.termos` (busca ampliada) | sem banco e sem log. Recebe o texto já aparado e conferido (passos 1 e 2 do RS-16) e as categorias lidas pelo service. `TextoNormalizado.palavras(texto)` (passo 3); toda comparação com as listas e com o dicionário é feita pela **chave** da palavra, `TextoNormalizado.chaveDeComparacao(palavra)`, por igualdade ou pelo começo, sem padrão nem expressão regular. Depois, nesta ordem (passos 4 e 5; RF-15 / CA-17): (1) palavras seguidas cujas chaves são as de uma expressão de várias palavras do dicionário viram um termo só, a expressão mais longa primeiro, da esquerda para a direita; (2) sai a palavra da lista `LIGACAO`, salvo quando o texto tem um termo só; se todos os termos, dois ou mais, são de ligação, não sobra nenhum; (3) sai a palavra cuja chave é um valor de `Uf` em minúsculas, quando sobra termo que não é sigla; (4) ficam os 5 primeiros termos. Cada termo vira um `TermoDaBusca`: `palavra`, **como foi digitada** (na expressão, as palavras digitadas unidas por um espaço), que é o que vai ao `LIKE`; `publicos`, os valores de `PublicoPrioritario` das linhas `PUBLICO` em que a expressão está ou, no termo de uma palavra, das que têm um sinônimo de uma palavra só que **começa** com a chave (chave de 3 letras ou mais) ou é **igual** a ela (1 ou 2 letras); `categoriaIds`, pela mesma regra nas linhas `CATEGORIA`, com o id da categoria recebida cujo nome tem `chaveDeComparacao` igual à chave da linha. Linha de categoria sem categoria correspondente é ignorada, sem erro. Devolve de zero a 5 termos; zero quando o texto só tem palavras de ligação ou só sinais que separam | RF-15 / CA-16, CA-17; RS-16, RS-33 | busca ampliada |
| `OrganizacaoService.aprovar` (mudou na fatia 2: ganhou o `AprovacaoRequest`) | busca a organização com `findByIdAndUsuarioIsNotNull(id)`: ausente, `NaoEncontradoException`. Apara as pontas da `observacao` com `UsuarioService.aparar(request.observacao())`, o mesmo método estático que apara o nome em `UsuarioService.criarUsuario` (espaços e U+00A0, em tempo linear; o DTO já recusou a observação com mais de 1000 caracteres, pelo `@Size(max = 1000)`), e, se o resultado tiver menos de 10 ou mais de 500 caracteres, lança `CampoInvalidoException("observacao", "A observação deve ter de 10 a 500 caracteres.")`, sem gravar nada. Senão, na mesma transação: status `APROVADA`, `motivoRejeicao` nulo, `save(organizacao)` e `DecisaoOrganizacaoRepository.save(decisaoOrganizacao)`, com `decisao` `APROVADA`, as `conferencias` convertidas de texto para `ConferenciaAprovacao` (o DTO já recusou valor fora da lista), a `observacao` aparada, `autorId` igual ao `usuarioId` da sessão e `decididoEm` do relógio injetado. Nada do registro vem do corpo além de `conferencias` e `observacao`. Devolve o `OrganizacaoResponse` de sempre. Chamado direto pelo `DemoInicializador` (UC-34), sem passar pelo Bean Validation: quem chama monta o `AprovacaoRequest` válido. **Cenários da fatia 2:** depois do 404 e do 400 da observação, compara `request.versao()` com `organizacao.getVersao()`: diferentes, lança `ConflitoException("Os dados da organização mudaram. Confira de novo.")` (409), sem gravar nada. O registro leva também a cópia de `nome`, `descricao`, `cidade`, `uf` e `link`, lida da entidade, não do corpo. `editadoEm` não muda. Se a gravação falhar pela versão (edição terminada entre a leitura e a gravação), a `OptimisticLockingFailureException` não é tratada aqui: a transação é desfeita, e o `ApiExceptionHandler` responde o mesmo 409 (**substituído na fatia 6**: `saveAndFlush` e a falha trocada por `ConflitoException("Esta organização já foi analisada.")` no próprio service; ver [o que a fatia 6 acrescentou](#o-que-a-fatia-6-acrescentou)). O `DemoInicializador` lê a `versao` com `consultarAnalise(id)` | RF-08 / CA-2, CA-7, CA-8, CA-14 a CA-16, CA-23, CA-24, RS-12, RS-15, RS-16 | fatia 2 |
| `OrganizacaoService.listarDecisoes` (fatia 2) | só leitura, numa transação de leitura. `OrganizacaoRepository.existsById(id)` falso: `NaoEncontradoException` (404); vale o id que existe na tabela, mesmo de organização cujo responsável excluiu a conta, porque o registro de auditoria continua legível pelo `ADMIN` (RS-15). Depois, `DecisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(id)` e, com os `autorId` das decisões lidas, sem repetição, `UsuarioRepository.findAllById(autorIds)`: uma consulta para os nomes de todos os autores. Devolve `DecisaoResponse.de(decisao, autorNome)` de cada decisão, na ordem do repositório. Não tem paginação nem ordenação escolhida pelo cliente, e do autor só usa o nome. **Cenários da fatia 2:** cada `DecisaoResponse` leva a cópia dos dados do registro; a organização sem responsável é devolvida como qualquer outra (ADR-036), e o método não lê o responsável | RF-08 / CA-17, CA-24, CA-33, RS-15, RS-22, RS-26, RS-32 | fatia 2 |
| `OrganizacaoService.consultarAnalise` (fatia 2, cenários) | só leitura, numa transação de leitura. Busca a organização com `findByIdAndUsuarioIsNotNull(id)`: ausente (id que não existe, ou responsável que excluiu a conta), `NaoEncontradoException` (404), como na aprovação. Depois, `DecisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(List.of(id))`, para a última decisão, e `OrganizacaoRepository.findByIdNotOrderByIdAsc(id)`, filtrada no service pela `TextoNormalizado.chaveDeComparacao` do nome, dos dois lados (fatia 4; antes, `findByNomeAndIdNotOrderByIdAsc(organizacao.getNome(), id)`, que saiu do contrato), para as outras organizações com o mesmo nome, em qualquer status e com ou sem responsável. Devolve `AnaliseOrganizacaoResponse.de(organizacao, ultimaDecisao, repetidas)`, com a `versao` da entidade e o `email` de `organizacao.getUsuario()`; do responsável, só o e-mail. Não grava nada nem escreve o e-mail no log | RF-08 / CA-20, CA-21, CA-23, CA-25, RS-15, RS-22, RS-33, RS-48 | fatia 2 |
| `OrganizacaoService.listar` (mudou nos cenários da fatia 2) | depois de ler a página, chama `DecisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(organizacaoIds)` **uma vez**, com os ids da página (página vazia, não chama), e monta cada item com `OrganizacaoResponse.de(organizacao, ultimaDecisao)`: uma consulta a mais por página, nunca uma por organização. A assinatura, o filtro e a ordem não mudam | RF-08 / CA-24, CA-25, RS-22, RS-26, RS-48 | fatia 2 |
| `OrganizacaoService.rejeitar` (mudou nos cenários da fatia 2) | o registro da rejeição leva a cópia de `nome`, `descricao`, `cidade`, `uf` e `link` da entidade lida. Não recebe nem compara versão (CN-3), e `editadoEm` não muda. A falha de versão na gravação é a do `aprovar`: 409 pelo `ApiExceptionHandler` (desde a fatia 6, convertida no service, como no `aprovar`) | RF-08 / CA-24, RS-15 | fatia 2 |
| `OrganizacaoService.atualizarMinha` (mudou nos cenários da fatia 2) | em toda edição aceita, grava `editadoEm` com o instante do relógio injetado, antes do `save`, em qualquer status e mesmo com valores iguais aos gravados (CN-1); a edição recusada (o nome de organização aprovada, RS-35) lança a exceção antes e não o grava. Não acrescenta registro ao histórico. A falha de versão na gravação: 409 pelo `ApiExceptionHandler` (continua assim na fatia 6; só `aprovar` e `rejeitar` passaram a convertê-la no service) | RF-08 / CA-24, RS-12, RS-15, RS-48 | fatia 2 |
| `CategoriaService.criar` (mudou na fatia 3: ganhou o `usuarioId`) | uma transação. Chama `TextoNormalizado.normalizar(request.nome())` e confere o resultado, nesta ordem, lançando `CampoInvalidoException` com o campo `nome` e sem chamar repositório: vazio, "Informe o nome da categoria."; menos de 3 ou mais de 60 caracteres, "O nome deve ter de 3 a 60 caracteres."; nenhuma letra (categoria `L` do Unicode, de qualquer alfabeto, com ou sem acento), "Escreva o nome com pelo menos uma letra.". Depois calcula `TextoNormalizado.chaveDeCategoria(nome)`, com o nome normalizado, e chama `CategoriaRepository.findByChave(chave)`: presente, `ConflitoException` com `Já existe a categoria "<nome da existente>".` (409), em que o nome é o da categoria encontrada, lido da entidade, entre aspas duplas. Senão grava, com o nome e a chave, com `saveAndFlush(categoria)`; a `DataIntegrityViolationException` da chave única `uk_categoria_chave`, ou da `uk_categoria_nome` (dois pedidos ao mesmo tempo), vira `ConflitoException("Já existe uma categoria com este nome.")`, **sem o nome**, porque depois da recusa do banco a transação não pode mais ler a categoria existente; como em `UsuarioService.criarUsuario`, nada mais é gravado. Por fim, `DecisaoCategoriaRepository.save(decisaoCategoria)`, com `acao` `CRIADA`, `categoriaId` da categoria gravada, `nomeNovo` igual ao nome gravado, `autorId` igual ao `usuarioId` da sessão e `decididoEm` do relógio injetado, sem `nomeAnterior` nem `motivo`. Se essa gravação falhar, a exceção não é tratada: a transação é desfeita, a categoria não é criada e a resposta é o 500 do RS-23. Devolve `CategoriaResponse.de(categoria)` | RF-09 / CA-1 a CA-3, CA-10, CA-12, CA-14 a CA-16, CA-19, RS-12, RS-16, RS-23, RS-49 | fatia 3 |
| `CategoriaService.atualizar` (mudou na fatia 3: ganhou o `RenomeacaoCategoriaRequest` e o `usuarioId`) | uma transação. `CategoriaRepository.findById(id)`: ausente, `NaoEncontradoException` (404). Normaliza e confere o nome como em `criar` (os mesmos três 400, campo `nome`). Depois confere o motivo **como veio**, sem aparar: `request.motivo()` com menos de 10 caracteres, `CampoInvalidoException("motivo", "O motivo deve ter de 10 a 500 caracteres.")` (o vazio e o que passa de 500 já foram recusados pelo DTO). Nome normalizado **igual** ao gravado (`equals`, caractere por caractere): devolve `CategoriaResponse.de(categoria)` sem gravar, sem consultar nome repetido e sem registro (200). Senão calcula `TextoNormalizado.chaveDeCategoria(nome)` e chama `findByChave(chave)`: presente com **id diferente**, `ConflitoException` com `Já existe a categoria "<nome da existente>".` (409), com o nome da outra categoria, lido da entidade; presente com o **próprio id** (só a grafia mudou: maiúsculas, acentos, espaços, pontuação ou dígitos), segue, como quando ninguém tem a chave. Guarda o nome que estava na entidade, troca o nome e a chave e grava com `saveAndFlush(categoria)`, com a mesma conversão da `DataIntegrityViolationException` em `ConflitoException("Já existe uma categoria com este nome.")`, sem o nome. Por fim, `DecisaoCategoriaRepository.save(decisaoCategoria)`, com `acao` `RENOMEADA`, `nomeAnterior` lido da entidade antes da troca (nunca do pedido), `nomeNovo` gravado, `motivo` como veio, `autorId` da sessão e `decididoEm` do relógio. Falha nessa gravação: transação desfeita, nome antigo, 500 | RF-09 / CA-2, CA-5, CA-9 a CA-19, RS-12, RS-16, RS-23, RS-49 | fatia 3 |
| `CategoriaService.remover` (mudou na fatia 3: ganhou o `RemocaoCategoriaRequest` e o `usuarioId`) | uma transação. `CategoriaRepository.findById(id)`: ausente, `NaoEncontradoException` (404). Motivo com menos de 10 caracteres, contados como veio: `CampoInvalidoException("motivo", "O motivo deve ter de 10 a 500 caracteres.")`. `OportunidadeRepository.existsByCategoriaId(id)` verdadeiro, mesmo com a oportunidade removida (ADR-014): `ConflitoException("Esta categoria tem ou já teve oportunidades vinculadas e não pode ser removida. Se o nome não serve mais, edite a categoria.")` (409). Senão, `CategoriaRepository.delete(categoria)` e `DecisaoCategoriaRepository.save(decisaoCategoria)`, com `acao` `REMOVIDA`, `nomeAnterior` lido da entidade, `motivo` como veio, `autorId` da sessão e `decididoEm` do relógio, sem `nomeNovo`. Falha nessa gravação: transação desfeita, a categoria continua, 500. Os registros anteriores da categoria não são lidos nem tocados | RF-09 / CA-6, CA-7, CA-9 a CA-12, CA-17, RS-12, RS-16, RS-49 | fatia 3 |
| `CategoriaService.listar` (não mudou) | `CategoriaRepository.findAllByOrderByNomeAsc()`, e cada item por `CategoriaResponse.de(categoria)`: só `id` e `nome`, sem nada do histórico | RF-09 / CA-4, RS-22, RS-49 | fatia 3 |
| `DenunciaService.criar` (desejável) | busca a oportunidade com `findByIdAndRemovidaFalseAndOrganizacaoStatus(id, StatusOrganizacao.APROVADA)`: ausente, `NaoEncontradoException`; a pessoa já denunciou (`existsByUsuarioIdAndOportunidadeId`), `ConflitoException` com "Você já denunciou esta oportunidade."; senão grava com `saveAndFlush`, com o usuário da sessão e `criadoEm` do relógio injetado. A violação da unicidade no banco vira o mesmo 409 | RF-31 / CA-1, CA-2, RS-12, RS-14 | depois da fatia 6 |
| `DenunciaService.buscarMinha` (desejável) | chama `DenunciaRepository.existsByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId)`, com o usuário da sessão, e devolve `MinhaDenunciaResponse` com o resultado. Não consulta a oportunidade e não lança `NaoEncontradoException`: oportunidade inexistente dá `denunciou` falso. Denúncia anonimizada não conta (`usuario_id` nulo) | RF-31 / CA-2, CA-13, RS-11, RS-22 | depois da fatia 6 |
| `DenunciaService.listar` (desejável) | chama `DenunciaRepository.listarParaAnalise` com um `PageRequest` só com número e tamanho (o `sort` do cliente é ignorado): todas as denúncias, as `PENDENTE` primeiro, da mais antiga para a mais nova, e depois as decididas, da decisão mais recente para a mais antiga. Inclui as de oportunidade removida e as de organização sem usuário (RS-45); `DenunciaResponse.de` preenche `oportunidadeRemovida` e `organizacaoExcluiuConta` | RF-31 / CA-7, CA-8, RS-22, RS-26, RS-45 | depois da fatia 6 |
| `DenunciaService.decidir` (desejável) | `findById`: ausente, `NaoEncontradoException` (404); a entidade lida só serve para o 404 e para o id da oportunidade, e **não é alterada nem salva**. Lê o relógio injetado **uma única vez** (`agora`) e usa esse mesmo instante em tudo o que grava. Depois, `DenunciaRepository.decidirSePendente(id, situacao, decisor, agora)`, com a `situacao` do pedido e o `ADMIN` da sessão (`getReferenceById(usuarioId)`): 0 linhas, `ConflitoException` com "Esta denúncia já foi analisada." (409), e nada muda, nem a oportunidade; 1 linha e `ARQUIVADA`, termina; 1 linha e `RETIRADA`, só então chama `OportunidadeService.remover(oportunidadeId, usuarioId, agora)`, que remove a oportunidade e passa as **demais** pendentes dela a `RETIRADA` com o mesmo `agora` (RF-31 / CA-10). Se a organização já tirou a oportunidade do ar, o `remover` lança `NaoEncontradoException`, e o `decidir` a troca por `ConflitoException` com "Esta oportunidade já saiu do ar. Arquive a denúncia." (409, nunca 404): a transação é desfeita e a denúncia continua `PENDENTE` (RF-31 / CA-14, RS-45). Arquivar essa denúncia segue o caminho comum e responde 200. Uma transação: se a remoção falhar, a decisão é desfeita. De duas decisões simultâneas, uma grava e a outra recebe 409 | RF-31 / CA-9 a CA-11, CA-14, RF-18 / CA-1, RS-12, RS-44 (PL-10), RS-45 | depois da fatia 6 |
| `OportunidadeService.remover` (com o RF-31) | **Texto do planejamento das lacunas, anterior à fatia 4:** o método do controller é hoje `remover(Long id, RemocaoOportunidadeRequest request, Long usuarioId)` ([o que a fatia 4 acrescentou](#o-que-a-fatia-4-acrescentou)), e esta linha é revista com o RF-31 (CO-8). `remover(Long id, Long usuarioId)`, o do controller (UC-18), lê o relógio injetado uma única vez e chama `remover(id, usuarioId, agora)`, na mesma transação. `remover(Long id, Long usuarioId, LocalDateTime instante)` faz o que o primeiro fazia (404, dono, `removida`) e, depois de marcar `removida`, **só quando quem remove é o `ADMIN`** (RF-18 direto ou retirada pela denúncia, UC-41, que passa o instante da decisão) chama `DenunciaRepository.decidirPendentesDaOportunidade(id, SituacaoDenuncia.RETIRADA, decisor, instante)`, com o `ADMIN` como `decisor` e o instante **recebido**, sem ler o relógio. Quando é a organização dona, **não chama nenhum método de escrita do `DenunciaRepository`** (RS-45). A oportunidade não guarda data de remoção. Antes do RF-31 só existe o primeiro, sem relógio | RF-31 / CA-7, CA-10, RF-18 / CA-1, RS-45 | depois da fatia 6 |

`PasswordEncoder` é o codificador BCrypt do Spring Security, com **custo 12** (RS-01,
[ADR-031](../decisoes/ADR-031-bcrypt-custo-12.md); era 10 até o PR de senhas); o bean é do
`SecurityConfig`. O hash guardado com custo 10 continua sendo conferido pelo `matches`, que lê o
custo do próprio hash, e não é regravado no login. Os únicos pontos que o chamam:

| Quem chama | Método do `PasswordEncoder` | UC |
|---|---|---|
| `UsuarioService.criarUsuario` | `encode(senha)` | UC-01, UC-02, UC-34 |
| `UsuarioService.alterarSenha` | `matches(senhaAtual, hash)` e depois `encode(novaSenha)` | UC-07 |
| `UsuarioService.excluirConta` | `matches(senhaAtual, hash)` | UC-08 |
| `RedefinicaoSenhaService.redefinirSenha` | `matches(senha, hash)` e depois `encode(senha)`, os dois só depois de o token ser consumido (o `matches` é o aviso de senha igual à anterior, RS-47, PS-8) | UC-37 |
| provedor padrão do Spring Security, por trás do `AuthenticationManager` | `matches(senha, hash)` | UC-03 |
| `AdminInicializador.run` | `encode(senha)` | UC-33 |

Senha com mais de 72 caracteres ou com caractere fora do conjunto do RS-02 **nunca chega ao
`matches`** quando vem de quem tenta entrar ou confirmar a senha atual: `AuthService.login`,
`UsuarioService.alterarSenha` e `UsuarioService.excluirConta` chamam
`SenhaValidaValidator.conferivel(senha)` antes, dentro da conferência entregue a `tentar`, tratam
a senha como incorreta e contam a falha (RS-02, RS-03, RS-04, RS-32). Para a senha longa a
conferência é obrigatória, não um cuidado a mais: o `matches` do BCrypt não recusa senha longa, ele
a corta em 72 bytes e compara ([ADR-022](../decisoes/ADR-022-senha-acima-de-72-bytes.md)). Só com
os caracteres de `!` a `~`, 72 caracteres são 72 bytes. Na redefinição, a senha chega ao `matches`
já validada pelo `@SenhaValida`. Nenhuma classe do projeto compara senha de outro jeito.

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
    AuthService ..> SenhaValidaValidator : conferivel
    AuthenticationManager ..> PasswordEncoder : matches
    AuthService ..> UsuarioDetailsService : pelo AuthenticationManager
    UsuarioDetailsService --> UsuarioRepository
    TentativaLoginService ..> MuitasTentativasException
```

| Método | Regra |
|---|---|
| `AuthService.login` | normaliza o e-mail; e-mail com mais de 254 caracteres recebe 401 sem banco e sem contador; a senha só é conferida dentro de `TentativaLoginService.tentar(email, conferencia)`, que responde 429 sem executar a conferência quando o e-mail está bloqueado ou já soma 5 entre falhas e tentativas em andamento; na conferência, senha com mais de 72 caracteres ou com caractere fora do conjunto do RS-02 (`SenhaValidaValidator.conferivel(senha)` falso) é dada como errada **sem chamar o `AuthenticationManager`** (ADR-022, RS-03; desde o PR de senhas, também o caractere); tamanho mínimo e composição não são conferidos, e a senha antiga sem maiúscula ou sem símbolo entra (RF-04 / CA-10); fora esse caso, a conferência é do provedor padrão do Spring Security (`AuthenticationManager`), nunca comparação própria (RS-03), e uma `AuthenticationException` dele é a conferência que devolve falso; `tentar` devolveu falso: a falha já está contada e o service responde 401; devolveu verdadeiro: o service chama `registrarSucesso`, que zera o contador, e devolve `UsuarioResumoResponse.de(usuario)` da conta lida por `findByEmail`. Toda recusa de credencial sai do service como `BadCredentialsException`, subclasse de `AuthenticationException` |
| `TokenService.emitirCookie` | gera o JWT HS256 só com `sub` (o id), `iat` e `exp`, válido por 30 minutos (RS-05), e o devolve no cookie `tsugira_sessao`: `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api`, `Max-Age=1800` (RS-07). Chamado pelo login (UC-03) e, desde o planejamento das lacunas, pela troca de senha em "Meus dados" (UC-07, RS-40); em nenhum outro lugar |
| `TokenService.cookieDeEncerramento` | o mesmo cookie, vazio e com `Max-Age=0`; usado em sair, na exclusão da conta, na redefinição de senha (UC-37) e no 401 de sessão inválida |
| `TentativaLoginService.tentar` | **reserva:** em uma única operação sincronizada, lança `MuitasTentativasException` (429) se o e-mail está bloqueado ou se as falhas da janela aberta mais as tentativas em andamento já somam 5; senão, reserva a tentativa. **Conferência:** executa `conferencia` fora da trava. **Conclusão**, de novo sincronizada: `conferencia` devolveu falso, a reserva vira falha (abre a janela de 15 minutos na primeira falha; na quinta falha dentro dela, bloqueia por 15 minutos, contados dessa falha; janela vencida recomeça a contagem); devolveu verdadeiro, a reserva é liberada sem zerar a contagem; lançou exceção, a reserva é liberada em `finally`, sem contar falha, e a exceção segue para quem chamou. Devolve o resultado de `conferencia`. A reserva não abre janela nem ocupa lugar no teto. **Teto:** ao abrir uma janela nova com 10 000 e-mails guardados, descarta as entradas vencidas e, se ainda faltar lugar, a mais antiga **não bloqueada**; um bloqueio ativo só sai, o mais antigo, se todas as entradas estiverem bloqueadas |
| `TentativaLoginService.registrarSucesso` | apaga as falhas e o bloqueio do e-mail; chamam o login e, desde o planejamento das lacunas, a redefinição de senha concluída (UC-37, RS-39). Acertar a senha atual no UC-07 e no UC-08 não zera. Tentativas em andamento do mesmo e-mail continuam contadas até concluírem |
| `UsuarioDetailsService.loadUserByUsername` | busca por e-mail e devolve o hash e a situação: conta inativa é recusada pelo provedor com a mesma resposta (RS-03) |

### Redefinição de senha (fatia 6)

Os services da redefinição de senha (RF-29, [RS-36](../03-seguranca.md#rs-36) a
[RS-42](../03-seguranca.md#rs-42)). São três, cada um com um motivo para existir sozinho:
`RedefinicaoSenhaService` atende as duas requisições; `LinkRedefinicaoService` é o trabalho que
roda **depois** da resposta do pedido e precisa estar em outro bean para a execução assíncrona do
Spring valer (uma chamada dentro da mesma classe não passa pelo proxy); `LimiteRedefinicaoService`
guarda o contador do RS-38 em memória, numa tabela fixa, sem o despejo do `TentativaLoginService`. O envio fica atrás da
interface `EmailSender`, com duas implementações
([ADR-029](../decisoes/ADR-029-envio-de-email-atras-de-interface.md)).

```mermaid
classDiagram
    class RedefinicaoSenhaService {
        +pedirRedefinicao(PedidoRedefinicaoRequest request) void
        +redefinirSenha(RedefinicaoSenhaRequest request) RedefinicaoSenhaResponse
    }
    class LinkRedefinicaoService {
        +enviar(String email) void
    }
    class LimiteRedefinicaoService {
        -int MAXIMO_DE_PEDIDOS_POR_EMAIL
        -Duration JANELA_DE_PEDIDOS
        -int CONTADORES
        +registrarPedido(String email) void
    }
    class EmailSender {
        <<interface>>
        +enviarLinkRedefinicao(Long usuarioId, String destinatario, String link) void
    }
    class ConsoleEmailSender {
        +ConsoleEmailSender(String frontendOrigem)
        +enviarLinkRedefinicao(Long usuarioId, String destinatario, String link) void
    }
    class SmtpEmailSender {
        ~DOMINIO_RESERVADO$ String
        +enviarLinkRedefinicao(Long usuarioId, String destinatario, String link) void
    }
    RedefinicaoSenhaService --> LimiteRedefinicaoService
    RedefinicaoSenhaService --> LinkRedefinicaoService
    RedefinicaoSenhaService --> RedefinicaoSenhaRepository
    RedefinicaoSenhaService --> UsuarioRepository
    RedefinicaoSenhaService --> TentativaLoginService
    RedefinicaoSenhaService --> PasswordEncoder
    LinkRedefinicaoService --> UsuarioRepository
    LinkRedefinicaoService --> RedefinicaoSenhaRepository
    LinkRedefinicaoService --> EmailSender
    EmailSender <|.. ConsoleEmailSender
    EmailSender <|.. SmtpEmailSender
    SmtpEmailSender --> JavaMailSender
    LimiteRedefinicaoService ..> MuitasTentativasException
```

| Método | Regra |
|---|---|
| `RedefinicaoSenhaService.pedirRedefinicao` | normaliza o e-mail com `Usuario.normalizarEmail`; chama `LimiteRedefinicaoService.registrarPedido(email)`, que pode lançar o 429 (desde o ADR-040, sem IP); se o e-mail tem até 254 caracteres, chama `LinkRedefinicaoService.enviar(email)`, que só roda depois da resposta. **Não consulta o banco, não gera token e não chama o `EmailSender`**: nada do que ele faz depende de a conta existir (RS-36) |
| `RedefinicaoSenhaService.redefinirSenha` | transacional. Ordem (desde o ADR-040, sem contagem de tentativas nem 429): `RedefinicaoSenhaRepository.findByTokenHash(RedefinicaoSenha.hashDe(token))`; registro ausente ou conta inativa: `CampoInvalidoException("token")`; `consumir(tokenHash, agora)` devolveu 0 (vencido ou gasto por outro uso): a mesma recusa; devolveu 1: `PasswordEncoder.matches(senha, usuario.senha)`, cujo resultado é `senhaIgualAnterior` (PR de senhas: só aqui, depois do link gasto, nunca antes; RS-47, PS-8), `PasswordEncoder.encode(senha)`, grava a senha e `senhaAlteradaEm` (truncado para o segundo) com `UsuarioRepository.save(usuario)`, chama `TentativaLoginService.registrarSucesso(usuario.email)` e devolve `RedefinicaoSenhaResponse(senhaIgualAnterior)`. Senha igual à anterior é gravada do mesmo jeito. A mensagem da recusa é sempre "Este link não vale mais. Peça um novo." O link que não vale não chega ao BCrypt (RS-37, RS-38, RS-39, RS-40, RS-47) |
| `LinkRedefinicaoService.enviar` | **assíncrono** e **sem `@Transactional`** (correção do `/gate` da fatia 6): cada chamada ao repositório tem a própria transação. `UsuarioRepository.findByEmail(email)`: conta ausente ou inativa, termina sem fazer nada. Senão gera o token (32 bytes de `SecureRandom`, em Base64 para URL sem preenchimento, 43 caracteres), calcula `RedefinicaoSenha.hashDe(token)`, busca o registro da conta com `findByUsuarioId` e o atualiza, ou cria um, com o hash novo e `venceEm` igual a agora mais 30 minutos, e grava com `saveAndFlush(redefinicaoSenha)`, que confirma a gravação ali mesmo (uma falha de gravação ainda cai na captura abaixo); monta o link com `FRONTEND_ORIGEM`, o caminho fixo `/nova-senha` e o fragmento `#token=`; **só depois da gravação confirmada** chama `EmailSender.enviarLinkRedefinicao(usuarioId, usuario.email, link)`: com o envio dentro de uma transação, quem abrisse o link (ou pedisse de novo) antes do commit não acharia o registro. **Desde a fatia 6, captura qualquer exceção** (da consulta, da gravação ou do envio): o log recebe só o id da conta, quando já o conhece, e o tipo do erro (o nome simples da classe), nunca o e-mail (RS-36, RS-37, RS-41, RS-42, RS-33) |
| `LimiteRedefinicaoService.registrarPedido` | sincronizado. Normaliza o e-mail com `Usuario.normalizarEmail`; com mais de 254 caracteres, devolve sem contar (e nada é agendado). Senão escolhe o contador: os 4 primeiros bytes do SHA-256 de `sal` mais o e-mail normalizado, reduzidos às 65 536 posições (`CONTADORES`); `sal` são 32 bytes de `SecureRandom` sorteados no construtor, nunca gravados nem escritos. Contador vazio ou com a janela de 60 minutos vencida (relógio injetado): abre a janela agora, com 1 pedido. Dentro da janela, com 3 pedidos: escreve uma linha de log fixa, sem e-mail nem IP, e lança `MuitasTentativasException("Muitos pedidos. Aguarde até 1 hora e tente de novo.")`; senão soma 1. **Sem despejo:** a tabela tem tamanho fixo (os arrays `inicios` e `pedidos`), e e-mails novos nunca apagam o contador de outro; dois e-mails no mesmo contador somam juntos, o que só deixa o limite mais rígido. **Sem limite por IP** ([ADR-040](../decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md); antes, também o décimo primeiro pedido do IP) (RS-38) |
| `EmailSender.enviarLinkRedefinicao` | envia o link ao destinatário. `usuarioId` existe só para a implementação do console poder identificar a conta sem escrever o e-mail |
| `ConsoleEmailSender` | ativo **só no perfil `dev`**. Escreve no console o link e o id da conta, nunca o e-mail nem o nome; ao iniciar, avisa que o envio é de desenvolvimento (RS-42). Recebe `FRONTEND_ORIGEM` no construtor e recusa iniciar se o host não for `localhost`, `127.0.0.1` nem `[::1]`, sem mostrar o valor (ADR-041) |
| `SmtpEmailSender` | ativo nos **demais perfis**. Envia por `JavaMailSender` (do `spring-boot-starter-mail`) um e-mail só de texto, com assunto e corpo fixos, a um único destinatário, sem nome da pessoa nem dado de sessão; exige TLS e autenticação. Sem `SMTP_HOST` configurado, não envia nem escreve nada e avisa uma vez, ao iniciar (RS-42). Destinatário em `DOMINIO_RESERVADO` (`example.com`, o domínio das contas de demonstração; comparação sem diferença de maiúsculas) é descartado antes de pedir o `JavaMailSender`, com uma linha de log com o id da conta e sem o e-mail (ADR-041) |

O único contador do `LimiteRedefinicaoService` desde o ADR-040 (pedidos por e-mail; os de pedidos
por IP e de tentativas inválidas por IP, com `conferirTentativa` e `registrarTentativaInvalida`,
saíram do contrato na fatia 6) é a tabela fixa de 65 536 posições do RS-38, sem despejo
(correção do `/gate` da fatia 6: o teto de 10 000 entradas com o descarte do
`TentativaLoginService` deixava uma inundação de e-mails novos tirar a janela da vítima). Não há
reserva de tentativa como no ADR-027: o que protege o token contra uso em paralelo é o consumo
atômico no banco, não o contador.

Conferir na documentação oficial da biblioteca antes do código da fatia 6: `@Async` e `@EnableAsync` (execução depois da
resposta); as propriedades
`spring.mail.*` que obrigam TLS e autenticação; como registrar o `SmtpEmailSender` quando não há
`JavaMailSender` configurado; e a política de descarte do executor que escreve a linha de log
(`RejectedExecutionHandler`, num bean de configuração, fora do contrato). O `getRemoteAddr()` saiu
da lista com o ADR-040.

### Consulta de senha vazada (PR de senhas, depois do teste do usuário)

O service da consulta do [RS-47](../03-seguranca.md#rs-47) (PS-9). Não tem repository: não lê nem
grava o banco. Fala com o serviço Pwned Passwords pelo `RestClient` do próprio Spring, sem
biblioteca nova, montado no construtor a partir de `ObjectProvider<RestClient.Builder>` com
`getIfAvailable(RestClient::builder)` (o Boot 4.2 do projeto não cria esse bean; vale o do Spring
Framework), sem bean nem dependência novos: endereço base da propriedade `tsugira.pwned-passwords.url` (no `application.properties`,
`https://api.pwnedpasswords.com`; nos testes, um servidor local) e fábrica de requisições com 2
segundos para conectar e 2 segundos para ler.

```mermaid
classDiagram
    class VazamentoSenhaService {
        +consultarVazamento(VazamentoSenhaRequest request) VazamentoSenhaResponse
    }
    VazamentoSenhaService --> RestClient
    VazamentoSenhaService ..> ConsultaDeVazamentoIndisponivelException
```

| Método | Regra |
|---|---|
| `VazamentoSenhaService.consultarVazamento` | recebe a senha já validada pelo `@SenhaValida` (só `!` a `~`, então um byte por caractere). Calcula o SHA-1 dos bytes da senha com o `MessageDigest` da plataforma, em hexadecimal maiúsculo (40 caracteres); envia `GET {base}/range/{prefixo}`, com os 5 primeiros caracteres no caminho e o cabeçalho `Add-Padding: true`, por HTTPS com a verificação de certificado padrão; compara os 35 caracteres restantes com as linhas da resposta, no formato `SUFIXO:CONTAGEM`. Devolve `VazamentoSenhaResponse(true)` só se o sufixo está numa linha de contagem maior que 0 (linha de contagem 0 é preenchimento). Devolve `VazamentoSenhaResponse(false)` quando o sufixo não está. Sem resposta em 2 segundos, com erro de rede (conexão recusada), status diferente de 200, corpo vazio ou alguma linha fora do formato (35 caracteres hexadecimais, dois-pontos e um número de 1 a 18 dígitos), mesmo com o sufixo no corpo, lança `ConsultaDeVazamentoIndisponivelException()`, sem mensagem com dados e sem a exceção de origem como causa (decisão do usuário em 2026-12-02, RF-01 / CA-19; antes, devolvia `VazamentoSenhaResponse(false)`); nenhuma outra exceção sai do método por causa do serviço externo. Na falha, antes de lançar, o log recebe só uma frase fixa com o status HTTP ou o nome simples da classe da exceção, nunca a mensagem nem o rastro, que trazem o endereço com o prefixo; a senha, o hash, o prefixo e o corpo da resposta nunca vão para o log (RS-33). O endereço nunca vem da requisição, e o caminho leva só o prefixo calculado aqui. Não tem limite de uso próprio (PS-11, RR-20) | 

Conferido antes do código: os tempos saem de `SimpleClientHttpRequestFactory`
(`setConnectTimeout` e `setReadTimeout` com `Duration`), passada a `requestFactory(...)`; o
`RestClient.Builder` do Boot não vem pronto sem o módulo `spring-boot-restclient`, que o projeto
não usa. O registro do cliente HTTP do Spring fica no nível padrão, sem
`DEBUG`, em todos os perfis (RS-47).

## Repositories

Interfaces do Spring Data JPA (`JpaRepository` da entidade, com id `Long`). Só consultas
derivadas ou JPQL com parâmetros nomeados ([RS-18](../03-seguranca.md#rs-18)). Métodos com nome em
português são consultas JPQL escritas à mão; os demais são derivados do nome. **Uma exceção, desde
a busca ampliada:** `OportunidadeRepository.buscarDisponiveisAbertas` é um método `default` da
interface, que monta a consulta pela API de critérios do JPA (`Specification`), porque o número
de termos varia; os valores continuam indo só como parâmetros
([ADR-044](../decisoes/ADR-044-busca-ampliada.md)).

```mermaid
classDiagram
    class UsuarioRepository {
        <<interface>>
        +findByEmail(String email) Optional~Usuario~
        +existsByEmail(String email) boolean
        +findByPerfilAndAtivoTrueAndIdNot(Perfil perfil, Long id) List~Usuario~
        +listarComFiltros(Boolean ativo, Perfil perfil, String busca, Pageable pageable) Page~Usuario~
    }
    class OrganizacaoRepository {
        <<interface>>
        +findByUsuarioId(Long usuarioId) Optional~Organizacao~
        +findByIdAndUsuarioIsNotNull(Long id) Optional~Organizacao~
        +findByUsuarioIsNotNull(Pageable pageable) Page~Organizacao~
        +findByStatusAndUsuarioIsNotNull(StatusOrganizacao status, Pageable pageable) Page~Organizacao~
        +findByIdNotOrderByIdAsc(Long id) List~Organizacao~
        +findByUsuarioIsNull(Pageable pageable) Page~Organizacao~
        +findByCnpjStartingWithAndIdNotOrderByIdAsc(String raiz, Long id) List~Organizacao~
    }
    class DecisaoOrganizacaoRepository {
        <<interface>>
        +findByOrganizacaoIdOrderByDecididoEmDescIdDesc(Long organizacaoId) List~DecisaoOrganizacao~
        +buscarUltimasPorOrganizacao(Collection~Long~ organizacaoIds) List~DecisaoOrganizacao~
    }
    class CategoriaRepository {
        <<interface>>
        +findAllByOrderByNomeAsc() List~Categoria~
        +findByChave(String chave) Optional~Categoria~
    }
    class DecisaoCategoriaRepository {
        <<interface>>
    }
    class DecisaoUsuarioRepository {
        <<interface>>
    }
    class DecisaoOportunidadeRepository {
        <<interface>>
        +findByOportunidadeIdInAndAutorPerfil(Collection~Long~ oportunidadeIds, Perfil autorPerfil) List~DecisaoOportunidade~
    }
    class OportunidadeRepository {
        <<interface>>
        +buscarDisponiveisAbertas(Long categoriaId, PublicoPrioritario publicoPrioritario, List~TermoDaBusca~ termos, LocalDate hoje, Pageable pageable) Page~Oportunidade~
        +findByIdAndRemovidaFalseAndOrganizacaoStatus(Long id, StatusOrganizacao status) Optional~Oportunidade~
        +findByIdAndRemovidaFalse(Long id) Optional~Oportunidade~
        +listarDaOrganizacao(Long organizacaoId, Pageable pageable) Page~Oportunidade~
        +findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(Long organizacaoId, String chaveTitulo) Optional~Oportunidade~
        +existsByCategoriaId(Long categoriaId) boolean
        +findByOrganizacaoIdAndRemovidaFalse(Long organizacaoId) List~Oportunidade~
        +contarDisponiveisAbertasAgrupadasPorCategoria(LocalDate hoje) List~Object[]~
        +contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(LocalDate hoje) List~Object[]~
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
    class MunicipioRepository {
        <<interface>>
        +findByUf(Uf uf) List~Municipio~
    }
    MunicipioRepository ..> Municipio
    class RedefinicaoSenhaRepository {
        <<interface>>
        +findByTokenHash(String tokenHash) Optional~RedefinicaoSenha~
        +findByUsuarioId(Long usuarioId) Optional~RedefinicaoSenha~
        +consumir(String tokenHash, LocalDateTime agora) int
        +deleteByUsuarioId(Long usuarioId) long
    }
    class DenunciaRepository {
        <<interface>>
        +existsByUsuarioIdAndOportunidadeId(Long usuarioId, Long oportunidadeId) boolean
        +listarParaAnalise(Pageable pageable) Page~Denuncia~
        +decidirSePendente(Long id, SituacaoDenuncia situacao, Usuario decisor, LocalDateTime decididoEm) int
        +decidirPendentesDaOportunidade(Long oportunidadeId, SituacaoDenuncia situacao, Usuario decisor, LocalDateTime decididoEm) int
        +anonimizarDoUsuario(Long usuarioId) int
    }
    class TermoDaBusca {
        <<record>>
        +String palavra
        +Set~PublicoPrioritario~ publicos
        +Set~Long~ categoriaIds
    }
    OportunidadeRepository ..> TermoDaBusca
    RedefinicaoSenhaRepository ..> RedefinicaoSenha
    DenunciaRepository ..> Denuncia
    UsuarioRepository ..> Usuario
    OrganizacaoRepository ..> Organizacao
    DecisaoOrganizacaoRepository ..> DecisaoOrganizacao
    CategoriaRepository ..> Categoria
    DecisaoOportunidadeRepository ..> DecisaoOportunidade
    DecisaoUsuarioRepository ..> DecisaoUsuario
    OportunidadeRepository ..> Oportunidade
    InscricaoRepository ..> Inscricao
```

| Consulta JPQL | O que faz |
|---|---|
| `UsuarioRepository.listarComFiltros` (publicação de teste) | só leitura, com parâmetros nomeados (RS-18): os usuários com `ativo` igual ao pedido, `perfil` igual ao pedido e `nome` **ou** `email` contendo `busca`; cada filtro nulo é ignorado, como em `buscarDisponiveisAbertas`. `%`, `_` e o caractere de escape de `busca` são tratados como texto, com `ESCAPE`; a busca só compara `nome` e `email`, nunca outro campo (RS-16). O `nome` é comparado pelo agrupamento da coluna (`utf8mb4_0900_ai_ci`: sem diferenciar maiúsculas nem acentos); o `email`, que é `utf8mb4_bin` e só tem minúsculas, com o termo que o service já passou a minúsculas. Sem `order by` na consulta: a ordem vem do `Pageable` que o service monta, `id` crescente, e a contagem das páginas é a que o Spring Data deriva. Substitui o `findAll(Pageable)` herdado no UC-31 (RF-25 / CA-1, RS-26) |
| `OportunidadeRepository.buscarDisponiveisAbertas` (busca ampliada: perdeu `cidade` e `texto`, ganhou `termos`; método `default`, pela API de critérios) | só leitura. Oportunidades com `removida` falso, organização `APROVADA` e `prazo` igual ou posterior a `hoje`: as três condições entram na consulta **sempre**, fora de qualquer `OU`, e valem em todos os ramos (RS-14). `categoriaId` e `publicoPrioritario` nulos são ignorados; não nulos, comparam por igualdade e combinam por E. **Para cada `TermoDaBusca` da lista** (E entre termos), um grupo de `OU`: `palavra` no começo de uma palavra de `titulo`, `descricao`, `cidade`, `categoria.nome` ou `organizacao.nome`; ou `publicoPrioritario` em `publicos` (`in`); ou `categoria.id` em `categoriaIds` (`in`). "Começo de palavra" são três `like` por coluna, cada um com o caractere de escape declarado: o padrão da palavra seguida de `%`; o de `%`, um espaço, a palavra e `%`; e o de `%`, uma quebra de linha (U+000A), a palavra e `%` (RF-15 / CA-14: a palavra do campo começa no início dele, ou depois de um espaço ou de uma quebra de linha). **O escape de `%`, `_` e da barra invertida da `palavra` é feito aqui, num método privado e estático só**, de que saem os três padrões e, **quando a `palavra` tem apóstrofo, os mesmos três também na outra grafia** (`'`, U+0027, e `’`, U+2019: seis `like` por coluna), porque na oportunidade só a `cidade` troca o apóstrofo ao gravar e os outros campos guardam a grafia digitada (RF-11 / CA-11, CO-3); sem assinatura nova. O escape usa o recurso do Spring Data (`EscapeCharacter`, o mesmo da função `escape` de `UsuarioRepository.listarComFiltros`; a conferir na documentação o uso fora de `@Query`); nenhum outro ponto do projeto monta padrão de busca pública, e nenhum parâmetro é referido por posição. A `palavra` chega como foi digitada, com o apóstrofo já trocado pelo service: aqui ela só recebe o escape e, com apóstrofo, a segunda grafia. `publicos` ou `categoriaIds` vazio não entra na consulta (não há `in` de lista vazia). Lista de termos vazia: sem filtro de texto. A palavra, os códigos e os ids vão sempre como **parâmetros** da consulta, nunca concatenados (RS-18). A comparação usa o agrupamento das colunas, `utf8mb4_0900_ai_ci`: sem diferenciar maiúsculas, minúsculas nem acentos. A ordem `prazo`, `id` é fixada dentro do método, que descarta a ordenação do `Pageable` recebido; a página e a contagem são as de `findAll(Specification, Pageable)` (RS-26). Não valida, não apara e não separa palavras: isso é do service e do `SinonimosDaBusca`. Sem índice novo: o custo é limitado pelo teto de 5 termos, pelas condições de disponibilidade e pela página |
| ~~`OportunidadeRepository.buscarDisponiveisAbertas`, como era até a publicação de teste~~ | **substituída pela linha acima na busca ampliada; fica o registro.** Era JPQL com `@Query`, com os parâmetros `cidade` e `texto`: oportunidades com `removida` falso, organização `APROVADA` e `prazo` igual ou posterior a `hoje`; cada filtro nulo é ignorado; `cidade` compara o nome inteiro; ordem `prazo`, `id`. O filtro de disponibilidade é feito aqui, na consulta (RS-14). **Publicação de teste (RF-15 / CA-14):** ganhou o parâmetro `texto`, entre `publicoPrioritario` e `hoje`; com `texto` não nulo, a oportunidade só vem se `titulo` **ou** `descricao` contém o trecho (`LIKE` com o trecho no meio), e `%`, `_` e o caractere de escape do trecho são tratados como texto, com `ESCAPE`, na mesma forma de `UsuarioRepository.listarComFiltros` (RS-18). A comparação usa o agrupamento das duas colunas, `utf8mb4_0900_ai_ci` (padrão da tabela `oportunidade`; `titulo VARCHAR(120)`, `descricao VARCHAR(2000)`): sem diferenciar maiúsculas, minúsculas nem acentos. Quem apara e confere o tamanho é o service; aqui o `texto` chega pronto ou nulo. Sem índice novo: o `LIKE` com o trecho no meio não usa índice comum. A contagem das páginas continua a que o Spring Data deriva (RS-26) |
| ~~`OportunidadeRepository.marcarRemovidasPorOrganizacaoId`~~ | **saiu do contrato na fatia 6**: a exclusão de conta da organização passa por `OportunidadeService.removerDaOrganizacao`, que lê com `findByOrganizacaoIdAndRemovidaFalse` (derivada; volta ao contrato, agora sem paginação) e grava cada oportunidade com `saveAndFlush`, um registro `REMOVIDA` por oportunidade (UC-08; RS-50) |
| `OportunidadeRepository.contarDisponiveisAbertasAgrupadasPorCategoria` (correção do `/gate` da fatia 6) | só leitura, com parâmetro nomeado (RS-18): `select o.categoria.id, count(o)` das oportunidades com `removida` falso, organização `APROVADA` e `prazo` igual ou posterior a `hoje` (as condições da busca pública, RS-14), `group by o.categoria.id`. Cada linha é `[Long categoriaId, Long total]`; categoria sem oportunidade não vem, e o service completa o zero (UC-12). Substitui `contarDisponiveisAbertasPorCategoria(Long categoriaId, LocalDate hoje)`, que saiu do contrato |
| `OportunidadeRepository.contarDisponiveisAbertasAgrupadasPorPublicoPrioritario` (correção do `/gate` da fatia 6) | a mesma consulta, com `select o.publicoPrioritario, count(o)` e `group by o.publicoPrioritario`. Cada linha é `[PublicoPrioritario publicoPrioritario, Long total]`; público sem oportunidade não vem, e o service completa o zero (UC-12). Substitui `contarDisponiveisAbertasPorPublicoPrioritario(PublicoPrioritario publicoPrioritario, LocalDate hoje)`, que saiu do contrato |
| `OportunidadeRepository.listarDaOrganizacao` (fatia 4) | só leitura, com parâmetro nomeado (RS-18): as oportunidades da organização com `removida` falso **ou** com `removida` verdadeiro e pelo menos um `DecisaoOportunidade` dela com `autorPerfil` `ADMIN` (subconsulta `exists`); a removida pela própria organização fica fora. Não exige organização `APROVADA` nem prazo. A ordem vem do `Pageable` que o service monta, `criadaEm` decrescente e `id` decrescente (UC-16; RF-12 / CA-3, CA-5; RS-50). Substitui `findByOrganizacaoIdAndRemovidaFalse`, que **saiu do contrato** na fatia 4 e volta na 6, sem `Pageable`, só para o UC-08 |
| ~~`OportunidadeRepository.sugerirCidades`~~ | **saiu do contrato na busca ampliada** (2026-12-05), com a operação `GET /api/oportunidades/cidades`. Registro do que era: **fatia 4:** agrupa por `cidade` (`GROUP BY`, no lugar de `DISTINCT`), e o limite de 10 conta cidades; nomes de cidade **distintos** das oportunidades com `removida` falso, organização `APROVADA` e `prazo` igual ou posterior a `hoje`, cuja cidade **começa** com `termo`; ordem alfabética; o `pageable` limita a 10. A comparação usa o agrupamento da coluna, o mesmo do filtro `cidade` da busca (sem diferenciar maiúsculas nem acentos). `%` e `_` do termo são tratados como texto, com `ESCAPE` (UC-10; fatia 4) |
| `DecisaoOrganizacaoRepository.buscarUltimasPorOrganizacao` (fatia 2, cenários) | só leitura, com parâmetro nomeado (RS-18): de cada organização cujo id está em `organizacaoIds`, a decisão mais recente, isto é, a que não tem outra da mesma organização com `decididoEm` posterior nem, com o mesmo `decididoEm`, com `id` maior. É a primeira do histórico de cada uma (a mesma ordem de `findByOrganizacaoIdOrderByDecididoEmDescIdDesc`). Devolve no máximo uma por organização, e nenhuma para a que nunca foi decidida. Uma consulta para a página inteira da lista (UC-25) e para a organização da análise (UC-44). Não carrega as conferências: o `UltimaDecisaoResponse` não as usa |
| `RedefinicaoSenhaRepository.consumir` | remoção `@Modifying`: apaga o registro com aquele `tokenHash` **e** com `venceEm` posterior a `agora`; devolve quantas linhas apagou, 0 ou 1. É o consumo atômico do RS-37: de dois usos ao mesmo tempo, só um recebe 1 (UC-37; fatia 6) |
| `DenunciaRepository.listarParaAnalise` (desejável) | todas as denúncias, com a oportunidade, a organização e o `decisor` carregados; **não filtra** oportunidade com `removida` verdadeiro nem exige que a organização tenha usuário (RS-45), e o `decisor` vem por junção externa, porque é nulo na pendente; ordem: `PENDENTE` primeiro, por `criadoEm` crescente; depois as decididas, por `decididoEm` decrescente; `id` desempata. A ordem está na consulta e o `sort` do cliente não chega a ela (UC-40, RF-31 / CA-7, RS-26) |
| `DenunciaRepository.decidirSePendente` (desejável) | atualização `@Modifying` condicional, com parâmetros nomeados (RS-18): grava `situacao`, `decisor` e `decididoEm` na denúncia com aquele `id` **e** com `situacao` `PENDENTE`, na mesma instrução; devolve as linhas afetadas, 0 ou 1. É a decisão única do RS-44 (PL-10): de duas decisões ao mesmo tempo na mesma denúncia, só uma recebe 1; 0 é a denúncia já decidida, e o service responde 409 (UC-41; RF-31 / CA-9 a CA-11) |
| `DenunciaRepository.decidirPendentesDaOportunidade` (desejável) | atualização `@Modifying` em lote: nas denúncias da oportunidade com `situacao` `PENDENTE`, grava `situacao`, `decisor` e `decididoEm`; devolve quantas mudou. Só é chamada na remoção pelo `ADMIN`, com `RETIRADA` e o `ADMIN` como `decisor` (nunca nulo). Só toca linhas pendentes, então nunca reescreve uma decisão (UC-18, UC-41; RF-31 / CA-10, CA-11) |
| `DenunciaRepository.anonimizarDoUsuario` (desejável) | atualização `@Modifying` em lote: põe `usuario` e `comentario` em nulo em todas as denúncias da pessoa, pendentes ou decididas; não toca motivo, situação, `decisor` nem datas; devolve quantas mudou. Chamada por `UsuarioService.excluirConta`, antes de apagar o usuário (UC-08; RF-31 / CA-13, P-16, RS-32) |

Consultas derivadas novas: `RedefinicaoSenhaRepository.findByTokenHash`, `findByUsuarioId` e
`deleteByUsuarioId` (fatia 6); `DenunciaRepository.existsByUsuarioIdAndOportunidadeId`
(desejável). A decisão de uma denúncia usa os herdados `findById` e `getReferenceById` e grava
só pela atualização condicional `decidirSePendente`: nunca pelo `save` da entidade lida (RS-44).
A exclusão da conta não apaga denúncia: usa `anonimizarDoUsuario` (P-16).

Métodos herdados de `JpaRepository` que os diagramas de sequência usam, sem redeclarar: `save`,
`saveAndFlush`, `findById`, `findAll(Pageable)`, `getReferenceById` e `delete`; desde a fatia 4,
`flush` (no `CategoriaRepository`, logo depois do `delete`, UC-30); desde a fatia 2,
também `existsById` (no `OrganizacaoRepository`) e `findAllById` (no `UsuarioRepository`), os dois
só no histórico de decisões (UC-43). Desde a publicação de teste, nenhum diagrama usa mais o
`findAll(Pageable)`: o UC-31, o único que o usava, passou a `UsuarioRepository.listarComFiltros`.
**Busca ampliada:** o `OportunidadeRepository` estende também `JpaSpecificationExecutor` de
`Oportunidade`, só para o `findAll(Specification, Pageable)` herdado, chamado **apenas de dentro**
de `buscarDisponiveisAbertas`; nenhum service chama método de `Specification` direto, e os outros
métodos herdados dessa interface não são usados. `TermoDaBusca` é um record do pacote
`repository`, o tipo do parâmetro da consulta: `palavra` (o que é procurado nas cinco colunas),
`publicos` e `categoriaIds` (o que o dicionário liga à palavra; conjuntos vazios quando nada).
Quem o monta é o `SinonimosDaBusca`; fica em `repository` porque é o repositório que o define e o
pacote `service` já depende dele, e não o contrário.
A outra consulta nova do `UsuarioRepository`, `findByPerfilAndAtivoTrueAndIdNot(Perfil perfil,
Long id)`, é derivada do nome: as contas com aquele perfil, ativas, menos a do `id` (UC-33, RS-55).
`DecisaoOrganizacaoRepository` usa o `save` herdado e, desde a fatia 2, declara uma consulta
derivada, `findByOrganizacaoIdOrderByDecididoEmDescIdDesc(Long organizacaoId)`: as decisões de uma
organização, da mais recente à mais antiga, com o `id` decrescente como desempate (duas decisões
no mesmo segundo saem na ordem inversa da gravação). Não declara método de atualização nem de
remoção: o histórico só recebe inserções (RS-15). A única alteração de um registro gravado é a do
`cnpj`, posto em nulo por `UsuarioService.excluirConta` em cada decisão lida por essa consulta, na
transação da exclusão da conta da organização, sem método novo (decisão do usuário em 2026-12-05,
RS-52, [UC-08](sequencia/UC-08-excluir-conta.md)). Desde os cenários da fatia 2, declara também a
consulta JPQL `buscarUltimasPorOrganizacao` (tabela acima), só de leitura.

`DecisaoCategoriaRepository` (fatia 3; [RS-49](../03-seguranca.md#rs-49)) é o repositório do
histórico das categorias: `JpaRepository` de `DecisaoCategoria`, **sem método declarado**. O único
método dele que os diagramas usam é o `save` herdado, em UC-28, UC-29 e UC-30, sempre com um
registro novo: nenhum service lê, altera ou apaga registro, e não há consulta declarada porque a
leitura do histórico ainda não existe. `CategoriaRepository`: UC-28 e UC-29 gravam com o
`saveAndFlush` herdado (antes, `save`), para a recusa da chave única aparecer dentro da operação;
UC-29 e UC-30 usam o `findById` herdado, e UC-30, o `delete`. **Depois do teste do usuário
(2026-12-03; RF-09 / CA-19):** `findByChave(String chave)` é a única consulta de nome repetido,
uma consulta derivada, com parâmetro (RS-18), que devolve a categoria com aquela chave, ou vazio;
no máximo uma, pela chave única `uk_categoria_chave`. O argumento é sempre o resultado de
`TextoNormalizado.chaveDeCategoria`. Devolve a entidade, e não um booleano, porque o service precisa do
`nome` dela para a mensagem do 409 e do `id` para saber, na renomeação, se é a própria categoria.
**Saíram** `existsByNomeIgnoreCase(String nome)` e `existsByNomeIgnoreCaseAndIdNot(String nome,
Long id)`: nenhum diagrama os chama mais. A comparação usa o agrupamento da coluna
`categoria.chave`, o mesmo do índice único ([`er.md`](er.md#agrupamentos-collation)); por isso o
teste dele roda no MySQL real. Nesta fatia, `OportunidadeRepository` nasce só com
`existsByCategoriaId(Long categoriaId)`; os outros métodos do diagrama entram na fatia 4.

**Fatia 4 (RS-48, RF-08 / CA-21):** `findByNomeAndIdNotOrderByIdAsc` **saiu do contrato**. No
lugar dela, `OrganizacaoRepository.findByIdNotOrderByIdAsc(Long id)`, consulta derivada, com
parâmetro, que devolve todas as outras organizações, com ou sem responsável, por ordem de
cadastro; quem compara os nomes é o `OrganizacaoService.consultarAnalise`, pela
`TextoNormalizado.chaveDeComparacao` calculada dos dois lados
([o que a fatia 4 acrescentou](#o-que-a-fatia-4-acrescentou)). O parágrafo abaixo descreve a
consulta anterior e fica como registro.

`OrganizacaoRepository.findByNomeAndIdNotOrderByIdAsc(String nome, Long id)` (fatia 2, cenários) era
a busca de nome repetido do [RS-48](../03-seguranca.md#rs-48): consulta derivada, com parâmetro,
que compara o nome pela igualdade da coluna. Quem ignora maiúsculas e acentos é o agrupamento de
`organizacao.nome` no MySQL (`utf8mb4_0900_ai_ci`, [`er.md`](er.md)), como em `categoria.nome`;
por isso o nome do método não leva `IgnoreCase`, e o teste dele roda no MySQL real. `IdNot` tira a
própria organização. **Não termina em `UsuarioIsNotNull`, de propósito:** conta a organização que
ficou sem responsável (CN-6). É a única consulta do `ADMIN` sem esse filtro, além do `existsById`
do histórico.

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
        +Set~String~ EMAILS_DA_DEMONSTRACAO$
        +run(ApplicationArguments args) void
    }
    class ApiExceptionHandler {
        +tratarCampoInvalido(CampoInvalidoException ex) ProblemDetail
        +tratarNaoEncontrado(NaoEncontradoException ex) ProblemDetail
        +tratarConflito(ConflitoException ex) ProblemDetail
        +tratarConflitoDeVersao(OptimisticLockingFailureException ex) ProblemDetail
        +tratarAcessoNegado(AcessoNegadoException ex) ProblemDetail
        +tratarMuitasTentativas(MuitasTentativasException ex) ProblemDetail
        +tratarConsultaDeVazamentoIndisponivel(ConsultaDeVazamentoIndisponivelException ex) ProblemDetail
        +tratarCredenciaisInvalidas(AuthenticationException ex) ProblemDetail
        +tratarErroInesperado(Exception ex, HttpServletRequest request) ProblemDetail
        #handleHttpMessageNotReadable(HttpMessageNotReadableException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) ResponseEntity~Object~
    }
    class PaginaInterceptor {
        <<component>>
        +addInterceptors(InterceptorRegistry registry) void
        +preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) boolean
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
        +MuitasTentativasException(String mensagem)
    }
    class ConsultaDeVazamentoIndisponivelException {
        +ConsultaDeVazamentoIndisponivelException()
    }
    class SenhaValidaValidator {
        +isValid(String senha, ConstraintValidatorContext context) boolean
        +conferivel(String senha) boolean$
    }
    class ValorDeEnumValidator {
        +initialize(ValorDeEnum anotacao) void
        +isValid(String valor, ConstraintValidatorContext context) boolean
    }
    class ValoresDeEnumValidator {
        +initialize(ValorDeEnum anotacao) void
        +isValid(Collection~String~ valores, ConstraintValidatorContext context) boolean
    }
    class LinkValidoValidator {
        +isValid(String link, ConstraintValidatorContext context) boolean
    }
    class CnpjValidoValidator {
        +isValid(String cnpj, ConstraintValidatorContext context) boolean
    }
    CnpjValidoValidator ..> Organizacao : normalizarCnpj
    SecurityConfig --> CookieTokenResolver
    SecurityConfig --> UsuarioJwtConverter
    SecurityConfig --> CsrfCookieFilter
    SecurityConfig --> TokenService
    UsuarioJwtConverter --> UsuarioRepository
    AdminInicializador --> UsuarioRepository
    AdminInicializador --> PasswordEncoder
    AdminInicializador --> Validator
    AdminInicializador --> Environment
    AdminInicializador --> Clock
    AdminInicializador --> DecisaoUsuarioRepository
    AdminInicializador --> RedefinicaoSenhaRepository
    DemoInicializador --> Validator
    DemoInicializador --> Clock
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
    ApiExceptionHandler ..> ConsultaDeVazamentoIndisponivelException
    PaginaInterceptor ..> CampoInvalidoException
```

| Classe | Responsabilidade | Requisitos |
|---|---|---|
| `SecurityConfig` | define o `SecurityFilterChain`: proteção CSRF ligada no arranjo de página única, com o `CsrfCookieFilter` registrado logo depois do `CsrfFilter`; a leitura da sessão por um `BearerTokenAuthenticationFilter` registrado à mão, com o `CookieTokenResolver`, o `JwtDecoder` e o `UsuarioJwtConverter`, sem o configurer `oauth2ResourceServer()`, para que a proteção CSRF valha também para a requisição que traz o cookie de sessão ([ADR-026](../decisoes/ADR-026-filtro-jwt-registrado-a-mao.md)); a lista fechada de operações públicas, declarada **uma vez** como pares (verbo, padrão de caminho) e usada, a mesma, pelo `permitAll` e pelo `CookieTokenResolver`, nunca comparada só pelo caminho, com `GET /v3/api-docs` acrescentado só quando `springdoc.api-docs.enabled=true` e os três pares da interface do Swagger só quando `springdoc.swagger-ui.enabled=true` (as duas, só no perfil `dev`; ausente vale como desligada; ADR-023, revisto em 2026-12-05); o perfil exigido por rota (tabela da seção Controllers); qualquer outra rota exige sessão; 401 e 403 em `problem+json`, o 401 de sessão inválida com `TokenService.cookieDeEncerramento()`; CORS com a única origem do ambiente; cabeçalhos padrão intactos; recusa iniciar sem a chave do token ou com chave menor que 32 bytes. **Planejamento das lacunas:** a lista de pares públicos ganha `POST /api/auth/senha/pedido` e `POST /api/auth/senha/redefinicao` (fatia 6) e `GET /api/oportunidades/cidades` (fatia 4; o RS-09 já o lista); as quatro rotas de `/api/denuncias` (desejável) entram na tabela de perfis, com `GET /api/denuncias/minha` só para `CIDADAO` (o par está no RS-10). **Teste do PR de senhas:** a lista ganha `POST /api/auth/senha/vazamento`, o 13º par (RS-09, RS-47), só com `POST` e o caminho exato; como os demais, vale para o `permitAll` e para o `CookieTokenResolver`, que ignora o cookie de sessão nessa operação. **Fatia 2 (2026-12-03):** a tabela de perfis ganha a regra de caminho `GET /api/organizacoes/*/decisoes`, só `ADMIN` (RS-10, RS-15); a lista de pares públicos não muda. **Cenários da fatia 2 (2026-12-03):** a tabela de perfis ganha a regra de caminho `GET /api/organizacoes/*/analise`, só `ADMIN` (RS-10, RS-48); de novo, a lista de pares públicos não muda. **Fatia 3 (2026-12-03):** as regras das categorias passam a existir no código: o par público `GET /api/categorias`, que já está entre os 13 do RS-09, e, na tabela de perfis, só `ADMIN` em `POST /api/categorias`, em `PUT /api/categorias/*` e na regra de caminho nova `POST /api/categorias/*/remocao` (RS-10, RS-49). A regra que cobriria `DELETE /api/categorias/*` não existe: o verbo não tem método, e a chamada com sessão responde 405; sem a regra própria do caminho novo, qualquer conta com sessão removeria categorias. **Busca ampliada (2026-12-05):** o par `GET /api/oportunidades/cidades` **sai** da lista de pares públicos, com a operação; ficam `GET /api/oportunidades` e `GET /api/oportunidades/{id}`, e a lista do perfil padrão passa a 11 pares | RS-05, RS-07 a RS-10, RS-15, RS-23 a RS-25, RS-27, RS-47, RS-48, RS-49 |
| `CookieTokenResolver` | implementa `BearerTokenResolver`: devolve o valor do cookie `tsugira_sessao`; devolve nulo quando não há cookie **ou quando a operação é pública**, isto é, quando o verbo **e** o caminho da requisição casam com um par da lista do `SecurityConfig` (ADR-016); conferir só o caminho é proibido: `POST /api/oportunidades` ficaria sem sessão; nunca lê o cabeçalho `Authorization` | RS-07, RS-09 |
| `UsuarioJwtConverter` | implementa `Converter` de `Jwt` para a autenticação: lê o `Usuario` pelo `sub` com `UsuarioRepository.findById`; inexistente ou inativo vira falha de autenticação (401), lançada como subclasse de `AuthenticationException`; o principal é o id e a autoridade é o perfil **lido do banco**. **Planejamento das lacunas (fatia 6):** na mesma leitura, sem consulta a mais, confere o corte de sessões: token com `iat` **anterior** a `Usuario.senhaAlteradaEm` vira falha de autenticação (`BadCredentialsException`, 401, com o cookie apagado); `iat` igual ou posterior vale, e conta sem corte gravado (`senhaAlteradaEm` nulo) não é afetada. A comparação é entre instantes: `senhaAlteradaEm` é convertido com o fuso do relógio injetado, porque o `iat` está em UTC | RS-06, RS-10, RS-40 |
| `CsrfCookieFilter` | estende `OncePerRequestFilter` e roda logo depois do `CsrfFilter` do Spring Security, antes da leitura da sessão: lê `CsrfToken.getToken()` do atributo da requisição, o que faz o Spring gravar o cookie `XSRF-TOKEN` na resposta de toda requisição que chegou sem ele, inclusive quando a resposta é 401. O único método é protegido: a classe não tem método público nem regra de negócio | RS-08, [ADR-021](../decisoes/ADR-021-filtro-do-cookie-csrf.md) |
| `AdminInicializador` | implementa `ApplicationRunner`: cria a conta `ADMIN` a partir do ambiente (UC-33); a senha passa pela mesma regra do `@SenhaValida` (`Validator.validateValue`) e, desde o PR de senhas, a senha sem maiúscula, sem minúscula, sem número ou sem símbolo, ou com acento, impede o backend de iniciar, sem mostrar a senha. **Fatia 6 (IN-5):** lê também `CONTATO_EMAIL`; fora do perfil `dev` (lido pelo `Environment`), sem ela, o backend não inicia, com "Defina CONTATO_EMAIL."; em qualquer perfil, igual a `ADMIN_EMAIL` depois de `Usuario.normalizarEmail` dos dois lados, não inicia, com "CONTATO_EMAIL não pode ser igual a ADMIN_EMAIL. Troque CONTATO_EMAIL."; nenhuma das mensagens mostra os e-mails. O único método público continua `run` (UC-33). **Publicação de teste (2026-12-05):** recebe também os valores de `FRONTEND_ORIGEM`, `SMTP_HOST`, `SMTP_USER`, `EMAIL_REMETENTE`, `DEMO_ATIVA` e `DEMO_SENHA`, o `DecisaoUsuarioRepository` e o `RedefinicaoSenhaRepository`. Antes de consultar o banco, confere as travas de ambiente, nesta ordem e sem mostrar valor algum: as duas do `CONTATO_EMAIL`; o formato de `FRONTEND_ORIGEM` (RS-41: só a origem, em qualquer perfil; fora do `dev`, `https`, ou `http` com servidor local); com `SMTP_HOST` e `ADMIN_EMAIL` preenchidos, `SMTP_USER` e o endereço de `EMAIL_REMETENTE` diferentes de `ADMIN_EMAIL`; com `DEMO_ATIVA` verdadeira, `DEMO_SENHA` diferente de `ADMIN_SENHA` (RS-29). Depois, numa única transação e com toda conferência antes de qualquer gravação, deixa a conta do `ADMIN_EMAIL` como a única `ADMIN` ativa (RS-55, [ADR-042](../decisoes/ADR-042-admin-unico-ativo.md)): lê com `findByEmail`; conta que existe e não é `ADMIN` impede o início; conta que não existe, sem `ADMIN_SENHA`, também; com `DEMO_ATIVA` verdadeira, `DEMO_SENHA` que confere (`matches`) com a senha gravada da conta também (RS-29); a `ADMIN` desativada é reativada, com o registro `REATIVAR` e o motivo "ADMIN_EMAIL atual"; a que não existe é criada; por fim, cada conta de `findByPerfilAndAtivoTrueAndIdNot(Perfil.ADMIN, id)` é desativada, com o registro `DESATIVAR`, o motivo "ADMIN_EMAIL alterado" e `RedefinicaoSenhaRepository.deleteByUsuarioId(id)`. O autor dos registros é o sistema: `autorId` nulo. O log leva uma linha fixa para a reativação e outra para as desativações, só com ids. Sem `ADMIN_EMAIL`, nada é lido nem alterado. Mensagens e ordem no [UC-33](sequencia/UC-33-criar-admin-na-inicializacao.md) | RS-02, RS-29, RS-41, RS-51, RS-55, ADR-012, ADR-042 |
| `DemoInicializador` | implementa `ApplicationRunner`, ativo só quando ligado de propósito: carrega os dados de demonstração (UC-34); ligado sem a senha do ambiente, ou com senha fora da política, o backend não inicia e a mensagem não mostra a senha. **ADR-041 (2026-12-05):** as contas usam `example.com`, cujo envio o `SmtpEmailSender` descarta; a trava da PL-13 e a leitura do `Environment` e de `SMTP_HOST` saíram. **Fatia 6 (demonstração já carregada):** antes de gravar, confere `UsuarioRepository.existsByEmail(email)` para cada e-mail da demonstração e, no primeiro que já existe, termina sem gravar nada (UC-34). **Correção do `/gate` da fatia 6:** recebe o `Clock` injetado, e o prazo de cada oportunidade é o dia do relógio mais alguns dias (o início, uma semana depois do prazo), para a demonstração nunca nascer encerrada; a categoria de cada oportunidade é um dos ids 1 a 6 das seis categorias que a migração V2 insere, sem consulta (atalho registrado no código: se a V2 mudar, ler as categorias). **Busca ampliada (RS-56):** os cinco e-mails da carga, que eram constantes privadas, ficam também na constante pública e imutável `EMAILS_DA_DEMONSTRACAO` (`Set<String>`, em minúsculas, como são gravados): é a lista que o `run` percorre com `existsByEmail` e a que o `OportunidadeService` consulta para o campo `demonstracao`. Só a lista é pública; nenhum método novo, e a senha de demonstração continua fora do código | RS-02, RS-27, RS-29, RS-56, RNF-08 |
| `ApiExceptionHandler` | `@RestControllerAdvice`: transforma exceções em `problem+json`, sem rastro, nome de classe, de tabela nem SQL. As falhas padrão do Spring MVC são tratadas por sobrescrita de métodos protegidos de `ResponseEntityExceptionHandler` (item 10 dos [mecanismos confirmados](#mecanismos-do-spring-confirmados-na-fase-4)). **Fase 7:** sobrescreve também `handleHttpMessageNotReadable(ex, headers, status, request)`: com a causa `tools.jackson.databind.exc.MismatchedInputException` e caminho não vazio (os `getPropertyName()` de `JacksonException.getPath()`, sem os nulos, unidos por "."), 400 com uma chave em `campos`, o caminho, e "Valor inválido."; senão, a implementação herdada (400 "A requisição está inválida.", sem `campos`). `tratarErroInesperado(Exception ex, HttpServletRequest request)` (antes, só `ex`) escreve uma linha de log com o método HTTP, o padrão da rota do atributo `HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE` e o nome da classe da exceção; sem o atributo, o texto fixo `sem rota` e a classe, sem o método (FV-7); nunca o caminho recebido, a consulta, a mensagem nem o rastro; a resposta não muda ([trecho comum, seção 6](sequencia/transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)) | RS-23, RS-33; RNF-03 / CA-1 |
| `PaginaInterceptor` (Fase 7) | `@Component` do pacote `config` que implementa `HandlerInterceptor` e `WebMvcConfigurer`: `addInterceptors(registry)` registra a própria instância, sem filtro de caminho. `preHandle(request, response, handler)` devolve `true`, salvo quando o `handler` é um `HandlerMethod` com um parâmetro do tipo `Pageable` e o parâmetro de consulta `page` é lido como `int` (`Integer.parseInt`) e é maior que 42 949 672: aí lança `CampoInvalidoException("page", "Valor inválido.")`, que o `tratarCampoInvalido` transforma em 400 com `campos.page`. 42 949 672 é `Integer.MAX_VALUE` dividido por 50 (o `max-page-size`): a maior página cujo deslocamento cabe no `int` da consulta. Roda depois da cadeia de segurança e antes da leitura do corpo e do controller; o que não é lido como `int` (`abc`, `99999999999`) e a página negativa seguem para o resolvedor do Spring Data, sem mudança (RS-26). Cobre as seis listagens paginadas dos quatro controllers sem código em cada uma ([trecho comum, seção 6](sequencia/transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)) | RS-26, RS-23; RNF-03 / CA-2 |
| `SenhaValidaValidator` | validador da anotação `@SenhaValida`. **PR de senhas** (RS-02 revisto, [ADR-013](../decisoes/ADR-013-politica-de-senha.md)): `isValid` aceita só os caracteres de `!` (U+0021) a `~` (U+007E), de 8 a 72 caracteres (contados depois de conferido o conjunto: cada um é um byte), com pelo menos uma letra maiúscula (`A` a `Z`), uma minúscula (`a` a `z`), um algarismo e um dos 32 símbolos (maiúscula e minúscula acrescentadas por decisão do usuário, 2026-12-02). Recusa com **uma** mensagem, a da primeira regra que falha, nesta ordem: (1) caractere fora do conjunto, com a mensagem escolhida assim: *espaço* é todo caractere com a propriedade Unicode `White_Space` (espaço comum, não separável, tabulação); *acento* é a letra fora do ASCII que, na forma NFD, começa por letra ASCII (`á`, `ç`, `ñ`); havendo outro caractere fora do conjunto (emoji, `º`, `€`), "Use só letras sem acento, números e símbolos do teclado." (vale a regra de RF-01 / CA-16, também com espaço ou acento junto: ver a pergunta em aberto em [`../06-rastreabilidade.md`](../06-rastreabilidade.md#o-que-o-pr-de-senhas-mudou-nos-diagramas)); senão, com espaço e acento, "A senha não pode ter espaços nem acentos."; só espaço, "A senha não pode ter espaços."; só acento, "A senha não pode ter acentos."; (2) "A senha deve ter pelo menos 8 caracteres."; (3) "A senha pode ter até 72 caracteres."; (4) composição, faltando qualquer uma das quatro classes: "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo." Senha nula recebe a mensagem do mínimo. Vale em todo ponto que define senha: `CadastroUsuarioRequest.senha` (também o `responsavel` do cadastro de organização), `SenhaRequest.novaSenha`, `RedefinicaoSenhaRequest.senha` e, por `Validator.validateValue`, `ADMIN_SENHA` e `DEMO_SENHA` (RS-29). `conferivel(senha)`, estático, é a parte de caracteres e de tamanho máximo, para quem confere senha existente: devolve verdadeiro só se a senha não é nula, tem até 72 caracteres e todos estão de `!` a `~`. Chamado por `AuthService.login`, `UsuarioService.alterarSenha` e `UsuarioService.excluirConta` antes do `matches` (RS-03, RS-32); não confere tamanho mínimo nem composição, para a senha antiga sem maiúscula ou sem símbolo continuar entrando | RS-02, RS-03, RS-29, RS-32 |
| `ValorDeEnumValidator` | validador da anotação `@ValorDeEnum(enumClass)`: o texto precisa ser o nome de um valor da enumeração | RS-16 |
| `ValoresDeEnumValidator` (fatia 2) | segundo validador da **mesma** anotação `@ValorDeEnum`, para o campo que é coleção de textos (`AprovacaoRequest.conferencias`): a anotação passa a declarar os dois em `validatedBy`, e o Bean Validation escolhe pelo tipo do campo. `isValid` devolve verdadeiro para a coleção nula ou vazia (quem a recusa é o `@NotEmpty`, com a mensagem dele) e falso se algum item é nulo ou não é o nome de um valor da enumeração; a mensagem é a padrão da anotação, "Escolha uma das opções da lista.", e a chave do erro é o nome do campo (`conferencias`), sem índice. Não usa restrição no elemento (`Set<@ValorDeEnum String>`): nela o Spring nomearia o erro como `conferencias[]`, e a tela não acharia o campo | RF-08 / CA-15, RS-15, RS-16 |
| `LinkValidoValidator` (fatia 2) | validador da anotação `@LinkValido`, posta no `link` de `OrganizacaoRequest` e de `OportunidadeRequest` (decisão do usuário em 2026-12-03, [ADR-034](../decisoes/ADR-034-link-completado-na-tela.md)). `isValid` aceita o valor nulo ou o texto vazio (o campo é opcional) e o endereço completo: começa com `https://`, comparado como está escrito (`HTTPS://exemplo.org` é recusado, LK-2), não tem espaço, tem nome de servidor e até 255 caracteres, e não tem `@` antes da primeira `/` que vem depois de `https://` e, sem essa `/`, em ponto nenhum (LK-4, decisão do usuário em 2026-12-03: `https://www.gov.br@site-falso.example` é recusado, porque o navegador iria a `site-falso.example`; depois da primeira `/`, o `@` é aceito, como em `https://exemplo.org/contato?email=a@b`); depois do nome de servidor só cabe uma porta (`https://javascript:alert(1)` é recusado). **Não completa nem corrige:** o valor aceito é gravado como veio. Recusa com **uma** mensagem por valor (LK-3): se o valor começa com `http://`, "Endereços com http:// não são aceitos. Use um que comece com https://.", mesmo que tenha outro defeito; em qualquer outro caso (`exemplo.org`, `www.exemplo.org`, `//exemplo.org`, `javascript:alert(1)`, `data:text/html,x`, `https://` sem nome de servidor, endereço com espaço, `HTTPS://exemplo.org`, mais de 255 caracteres, `https://www.gov.br@site-falso.example`, `maria@exemplo.org`), "Digite um endereço válido, como https://exemplo.org." O endereço é lido com o que o Java já tem (`java.net.URI`), sem biblioteca nova. A mesma regra, na tela, é `validarLink` ([regra do link no frontend](#regra-do-link-no-frontend)) | RS-21 |
| `CnpjValidoValidator` (fatia 6) | validador da anotação `@CnpjValido`, posta só em `OrganizacaoRequest.cnpj`, no pacote `validation`, ao lado do `LinkValidoValidator`. `isValid` aceita nulo, vazio ou só de espaços ("sem CNPJ"); recusa, nesta ordem, o valor bruto com mais de 30 caracteres (SG-10, antes de qualquer outra conta) e, depois de `Organizacao.normalizarCnpj`, o que não tem 14 posições, o que tem nas 12 primeiras caractere fora de `0-9` e `A-Z` ou nas 2 últimas caractere fora de `0-9`, as 14 posições iguais e o dígito verificador errado (módulo 11, pesos de 2 a 9 da direita para a esquerda, cada posição valendo o código ASCII menos 48; resto 0 ou 1 dá 0, senão 11 menos o resto). Uma mensagem só: "CNPJ inválido. Confira os números e as letras ou deixe o campo em branco." Não grava nem devolve o valor normalizado: quem grava é o service. A mesma regra, na tela, é `validarCnpj`, de `cnpj.js` | RS-52, RS-16, RS-17 |

Exceção e resposta:

| Exceção | Status | Corpo |
|---|---|---|
| falha do Bean Validation no corpo | 400 | `campos` com cada campo inválido |
| falha de validação em parâmetro de consulta | 400 | `campos` com o nome do parâmetro. Desde a busca ampliada, nenhum parâmetro leva restrição (`cidade` e `termo`, os dois que levavam, saíram): o tratamento fica sem caso de uso que o exercite |
| `CampoInvalidoException` | 400 | `campos` com o campo e a mensagem da regra do service |
| corpo malformado ou parâmetro obrigatório ausente | 400 | formato padrão, sem `campos`. **Fase 7:** vale para o JSON malformado, o corpo vazio, o corpo que não é objeto e o valor ilegível sem caminho (FV-5) |
| valor do corpo que o Jackson não lê no tipo do campo, com caminho (`HttpMessageNotReadableException` com a causa `MismatchedInputException`; Fase 7) | 400 | "Dados inválidos", "Um ou mais campos estão inválidos." e `campos` com uma chave, o caminho do campo unido por "." (`dataNascimento`, `responsavel.dataNascimento`, `inicio`, `vagas`; a posição numa lista fica de fora, FV-4), e a mensagem fixa "Valor inválido.", sem o valor, o tipo nem texto do Jackson. Tratado por `handleHttpMessageNotReadable` (RNF-03 / CA-1, RS-23) |
| `page` acima de 42 949 672 numa listagem paginada (Fase 7) | 400 | `campos.page` com "Valor inválido.", pela `CampoInvalidoException` que o `PaginaInterceptor` lança antes do controller (RNF-03 / CA-2, RS-26) |
| parâmetro de consulta ou de caminho que não converte para o tipo (`publicoPrioritario=XYZ`, `categoriaId=abc`, `id` que não é número; fatia 4, RS-23) | 400 | `campos` com o nome do parâmetro e a mensagem fixa "Valor inválido.", sem o valor recebido, sem nome de classe nem de tipo. Antes da fatia 4, saía no formato padrão, sem `campos` |
| `AuthenticationException` vinda do login | 401 | "E-mail ou senha incorretos. Confira os dados e tente de novo.", sempre igual (RS-03; texto trocado no PR 4) |
| `AcessoNegadoException` | 403 | a mensagem da regra |
| `NaoEncontradoException` | 404 | a mensagem da regra |
| `ConflitoException` | 409 | a mensagem da regra |
| `OptimisticLockingFailureException`, do Spring (fatia 2, cenários) | 409 | "Os dados da organização mudaram. Confira de novo.", fixo, escrito pelo tratador `tratarConflitoDeVersao`, sem nome de classe, de tabela nem de entidade. É a falha de trava otimista da `Organizacao`: a gravação da aprovação, da rejeição ou da edição do perfil que perdeu a corrida para outra gravação da mesma linha (**desde a fatia 6, só a edição do perfil**: aprovar e rejeitar gravam com `saveAndFlush` e a convertem no service em `ConflitoException("Esta organização já foi analisada.")`, UC-26 e UC-27). A exceção nasce na gravação, no fim da transação, fora do service; por isso é tratada aqui, e não convertida em `ConflitoException`. A classe exata que o Spring lança é confirmada no Context7 antes do teste (RS-15, RS-23). **Fatia 4:** a `Oportunidade` também tem `@Version`, mas a falha dela **não chega a este tratador**: o `OportunidadeService` grava com `saveAndFlush`, dentro do método, e a converte em `ConflitoException` com o texto da oportunidade (UC-17, UC-18). O tratador e o texto dele não mudaram |
| `MuitasTentativasException` | 429 | a mensagem da exceção: "Muitas tentativas. Aguarde 15 minutos e tente de novo." no construtor sem parâmetro (RS-04; as tentativas inválidas do RS-38 saíram com o ADR-040) ou "Muitos pedidos. Aguarde até 1 hora e tente de novo." nos pedidos de redefinição (RS-38; fatia 6) |
| `ConsultaDeVazamentoIndisponivelException` | 503 | "A consulta de senha vazada está indisponível agora.", fixo, escrito pelo tratador; a exceção não tem mensagem com dados nem causa, e o tratador não escreve log (a frase fixa do RS-33 já foi registrada pelo `VazamentoSenhaService`). Só `VazamentoSenhaService.consultarVazamento` a lança (RF-01 / CA-19, RS-47; PR de senhas, decisão do usuário em 2026-12-02) |
| qualquer outra | 500 | "Ocorreu um erro inesperado. Tente de novo mais tarde." **Fase 7:** o log de `tratarErroInesperado` leva o método HTTP, o padrão da rota e a classe da exceção (sem o padrão, `sem rota` e a classe), nunca o caminho recebido nem a consulta (RS-33) |

Violação de unicidade no banco (e-mail repetido, inscrição repetida) não chega ao tratador como
erro 500: `UsuarioService.criarUsuario` e `InscricaoService.criar` gravam com `saveAndFlush` e
convertem a falha em `ConflitoException` (RS-23). `DenunciaService.criar` (desejável) faz o
mesmo. Desde a fatia 3, `CategoriaService.criar` e `CategoriaService.atualizar` também, para o
nome de categoria repetido (RS-16, RF-09 / CA-16). O método que o verbo não atende
(`DELETE /api/categorias/{id}`, desde a fatia 3) responde 405, "Método não permitido para este
recurso.", no formato padrão, pelo tratamento que o `ApiExceptionHandler` já herda. O link de redefinição que não vale sai como `CampoInvalidoException("token", ...)`: a
exceção já existe, e a resposta é o 400 com `campos.token`, igual em todos os casos (RS-37).

## Frontend: páginas, serviços e chamadas

Só `services/apiClient.js` fala com a rede. Cada página chama a função do serviço do recurso, e
essa função faz **uma** chamada ao `apiClient`. Nos diagramas de sequência a função do serviço
não é desenhada: a mensagem da página para o `apiClient` é a chamada da tabela abaixo. As
exceções são estas. A consulta de senha vazada, que a página não chama direto: quem chama
`authService.consultarVazamento` é o hook `useConsultaDeVazamento`, e nos diagramas a mensagem
para o `apiClient` sai dele (PS-16). E a consulta de análise da organização: quem chama
`organizacaoService.consultarAnalise` é a `JanelaDeAprovacao`, componente da pasta da
`AdminOrganizacoesPage`, e nos diagramas de UC-26 e de UC-44 a mensagem para o `apiClient` sai
dela (portão de qualidade da fatia 2). E mais dois componentes de pasta de página, cada um com a
sua linha na tabela de páginas, de onde sai a mensagem para o `apiClient` nos diagramas: o
`InscricaoNoDetalhe` (fatia 5; UC-11 e UC-21) e o `InscricaoNaLista` (fatia 5; UC-23). O
`CampoDeCidade` (fatia 4), que era o terceiro, saiu na busca ampliada, e não tem mais linha na
tabela de páginas (o registro está em
[o que a busca ampliada acrescentou](#o-que-a-busca-ampliada-acrescentou)). Na **cidade pela
lista do IBGE**, o nome `CampoDeCidade` volta com outro papel: é um componente comum, em
`components/CampoDeCidade/`, usado nos formulários de organização e de oportunidade, e é ele
quem chama `municipioService.listarPorUf(uf)`; nos diagramas de UC-02, UC-14, UC-15 e UC-17, a
mensagem para o `apiClient` sai dele
([contrato](#o-que-a-cidade-pela-lista-do-ibge-acrescentou)). O caminho dessa chamada,
`/municipios/{UF}.json`, é o único fora de `/api`: é um arquivo estático do próprio site, e não
uma operação da API.

| `apiClient` | Comportamento |
|---|---|
| `get(caminho, parametros)`, `post(caminho, corpo)`, `put(caminho, corpo)`, `delete(caminho)` | caminho relativo (`/api/...`), nunca endereço absoluto (RS-24); envia as credenciais (o cookie); em `post`, `put` e `delete`, copia o cookie `XSRF-TOKEN` para o cabeçalho `X-XSRF-TOKEN` (RS-08); não grava nada no armazenamento do navegador (RS-07); em erro, rejeita com `status`, a mensagem e `campos`. **Planejamento das lacunas:** resposta de sucesso **sem corpo** (204 e também o 200, o 201 e o 202 que vêm vazios: UC-07, UC-36, UC-39, UC-41) resolve com `undefined`, sem tentar ler JSON; hoje o código só trata assim o 204 (ajuste no PR 4). O 200 da redefinição (UC-37) tem corpo desde o PR de senhas. `parametros` é o objeto da consulta, usado a partir da fatia 2. **Prazo de 20 s (cenários da fatia 2, RNF-10 / CA-16):** toda chamada leva `signal: AbortSignal.timeout(20000)`, da plataforma, sem biblioteca; sem resposta em 20 segundos, o `fetch` é cancelado e a chamada rejeita como a falha de rede, com `status` 0 e a mensagem `MSG_REDE`, "Não foi possível conectar. Verifique sua internet e tente de novo.". Vale para os quatro verbos e para todas as telas; nenhuma assinatura muda, e quem chama não distingue o prazo da falha de rede. **Resposta que não vem da API (publicação de teste, 2026-12-05):** 502, 503 ou 504 cujo `Content-Type` não contém `application/problem+json`, ou sem o cabeçalho (a resposta é do proxy da hospedagem, não da API; RNF-10 / CA-19) rejeita com `ErroApi`, com o `status` da resposta, a mensagem "O serviço não respondeu. Aguarde um minuto e tente de novo." e sem `campos`; o 503 que a própria API manda em `problem+json` (consulta de senha vazada) continua com o `detail` dele. Resposta 2xx com corpo que não é vazio nem JSON rejeita com `ErroApi`, com o `status` da resposta e "Ocorreu um erro inesperado. Tente de novo mais tarde.", em vez de deixar escapar o `SyntaxError` ([trecho comum, seção 4](sequencia/transversal-cadeia-de-seguranca.md#4-resposta-que-não-vem-da-api)) |
| `aoReceber401(funcao)` (PR 4) | registra a única função que o `apiClient` chama toda vez que uma resposta chega com status 401, antes de rejeitar o erro. Quem registra é o `SessaoProvider`; o `apiClient` não sabe o que a função faz e não guarda dado de sessão (RF-06 / CA-7) |

| Serviço | Função | Chamada | UC |
|---|---|---|---|
| `authService` | `entrar(credenciais)` | `post("/api/auth/login", credenciais)` | UC-03 |
| | `sair()` | `post("/api/auth/logout")` | UC-04; também no `entrar` do `SessaoProvider`, quando o `buscarEu` falha depois do login (UC-03, PR 4); e, desde a etapa acesso-e-ajuda, no "Sair" do aviso de conta aberta da `NovaSenhaPage`, que a chama direto (UC-37) |
| | `pedirRedefinicao(dados)` | `post("/api/auth/senha/pedido", dados)` | UC-36 |
| | `redefinirSenha(dados)` | `post("/api/auth/senha/redefinicao", dados)` | UC-37 |
| | `consultarVazamento(dados)` (PR de senhas, depois do teste do usuário) | `post("/api/auth/senha/vazamento", dados)`; chamada só pelo hook `useConsultaDeVazamento` (PS-16) | UC-01 (diagrama 3); também UC-02, UC-07 e UC-37 |
| `usuarioService` | `cadastrarCidadao(dados)` | `post("/api/usuarios", dados)` | UC-01 |
| | `buscarEu()` | `get("/api/usuarios/eu")` | UC-05; também no `entrar` do `SessaoProvider`, depois do login (UC-03, PR 4) |
| | `atualizarEu(dados)` | `put("/api/usuarios/eu", dados)` | UC-06 |
| | `alterarSenha(dados)` | `put("/api/usuarios/eu/senha", dados)` | UC-07 |
| | `excluirConta(dados)` | `post("/api/usuarios/eu/exclusao", dados)` | UC-08 |
| | `listar(filtros, page)` (publicação de teste; era `listar(parametros)`, com `get("/api/usuarios", parametros)`) | `post("/api/usuarios/busca?page=" + page, filtros)`, com `filtros` igual a `{ situacao, perfil, busca }`: o termo vai só no corpo, nunca no caminho (RS-33) | UC-31 |
| | `alterarSituacao(id, dados)` | `put("/api/usuarios/{id}/situacao", dados)`, com `dados` igual a `{ ativo: false, motivo }` ao desativar e `{ ativo: true }` ao reativar (o `motivo`, desde a fatia 6) | UC-32 |
| `organizacaoService` | `cadastrar(dados)` | `post("/api/organizacoes", dados)` | UC-02 |
| | `buscarMinha()` | `get("/api/organizacoes/minha")` | UC-13; desde a fatia 6, também na `JanelaDeExclusao` da `MeusDadosPage`, ao abrir, para a `ORGANIZACAO`: o nome no texto da exclusão (UC-08) |
| | `atualizarMinha(dados)` | `put("/api/organizacoes/minha", dados)` | UC-14 |
| | `listarMinhasOportunidades(parametros)` | `get("/api/organizacoes/minha/oportunidades", parametros)` | UC-16 |
| | `listar(parametros)` | `get("/api/organizacoes", parametros)`, com `parametros` igual a `{ status, page }` ou, no filtro "Conta excluída" (fatia 6), `{ contaExcluida: true, page }` | UC-25; também depois do 200 e do 409 de "já analisada" em UC-26 e UC-27 |
| | `aprovar(id, dados)` (era `aprovar(id)`, sem corpo, até a fatia 2) | `post("/api/organizacoes/{id}/aprovacao", dados)`, com `dados` igual a `{ conferencias, observacao, versao }` (`versao` desde os cenários da fatia 2) | UC-26 |
| | `rejeitar(id, dados)` | `post("/api/organizacoes/{id}/rejeicao", dados)` | UC-27 |
| | `listarDecisoes(id)` (fatia 2) | `get("/api/organizacoes/{id}/decisoes")` | UC-43 |
| | `consultarAnalise(id)` (fatia 2, cenários) | `get("/api/organizacoes/{id}/analise")` | UC-44; chamada pela `JanelaDeAprovacao`, ao abrir a janela de aprovação, em "Tentar de novo" e depois do 409 (UC-26) |
| `categoriaService` | `listar()` | `get("/api/categorias")` | UC-09 |
| | `criar(dados)` | `post("/api/categorias", dados)`, com `dados` igual a `{ nome }` | UC-28 |
| | `atualizar(id, dados)` | `put("/api/categorias/{id}", dados)`, com `dados` igual a `{ nome, motivo }` (o `motivo`, desde a fatia 3) | UC-29 |
| | `remover(id, dados)` (fatia 3; antes, `remover(id)`) | `post("/api/categorias/{id}/remocao", dados)`, com `dados` igual a `{ motivo }`; no lugar de `delete("/api/categorias/{id}")`, que deixou de existir | UC-30 |
| `oportunidadeService` | `buscar(parametros)` | `get("/api/oportunidades", parametros)`, com `parametros` igual a `{ texto, categoriaId, publicoPrioritario, page }`, cada filtro só quando aplicado (sem `cidade`, desde a busca ampliada; a função não muda). `sugerirCidades(termo)`, que vinha logo abaixo, **saiu** na busca ampliada | UC-10 |
| | `detalhar(id)` | `get("/api/oportunidades/{id}")` | UC-11 |
| | `criar(dados)` | `post("/api/oportunidades", dados)` | UC-15 |
| | `atualizar(id, dados)` | `put("/api/oportunidades/{id}", dados)` | UC-17 |
| | `remover(id, dados)` (fatia 4; antes, `remover(id)`) | `post("/api/oportunidades/{id}/remocao", dados)`, com `dados` igual a `{ motivo }` quando quem remove é o `ADMIN` e ausente (sem corpo) quando é a organização dona; no lugar de `delete("/api/oportunidades/{id}")`, que deixou de existir | UC-18 |
| `inscricaoService` | `criar(dados)` | `post("/api/inscricoes", dados)` | UC-21 |
| | `listarMinhas(parametros)` | `get("/api/inscricoes/minhas", parametros)` | UC-22 |
| | `atualizarMensagem(id, dados)` | `put("/api/inscricoes/{id}", dados)` | UC-23 |
| | `cancelar(id)` | `delete("/api/inscricoes/{id}")` | UC-24 |
| | `listarPorOportunidade(parametros)` | `get("/api/inscricoes", parametros)` | UC-19; UC-17 (carga da edição) |
| | `alterarStatus(id, dados)` | `put("/api/inscricoes/{id}/status", dados)` | UC-20 |
| `indicadorService` | `consultar()` | `get("/api/indicadores")` | UC-12 (desde a publicação de teste, chamada também pelo `Layout`, para o aviso de demonstração) |
| `municipioService` (cidade pela lista do IBGE) | `listarPorUf(uf)` | `get("/municipios/" + uf + ".json")`: arquivo estático do site, fora de `/api`, sem operação no backend. Chamada só pelo `CampoDeCidade`. Resolve com a lista de `{ codigo, nome }` da UF; rejeita em todo o resto ([regra](#o-que-a-cidade-pela-lista-do-ibge-acrescentou)) | UC-02, UC-14, UC-15, UC-17 |
| `denunciaService` (desejável) | `criar(dados)` | `post("/api/denuncias", dados)` | UC-39 |
| | `listar(parametros)` | `get("/api/denuncias", parametros)` | UC-40 |
| | `decidir(id, dados)` | `put("/api/denuncias/{id}/situacao", dados)` | UC-41 |
| | `buscarMinha(oportunidadeId)` | `get("/api/denuncias/minha", parametros)`, com `parametros` igual a `{ oportunidadeId }` | UC-39 (ao abrir o detalhe, UC-11) |

`dados` da redefinição: `{ email }` no pedido e `{ token, senha }` na redefinição; da consulta de
senha vazada, só `{ senha }`, nunca o nome nem o e-mail (RS-47). Os campos
"Confirmar senha" e "Confirmar nova senha" **nunca** entram em `dados`: são conferência da tela
(P-17). As páginas "Como funciona" (UC-38), "Ajuda" (UC-42) e "Página não encontrada." não têm
função de serviço. Nas listas paginadas, `parametros.page` vem de `pagina - 1`, lido do endereço
da tela (regra da página no endereço, [`05-arquitetura.md`](../05-arquitetura.md#rotas-do-frontend)).

Páginas e os casos de uso que cada uma dispara. Os componentes reutilizáveis (`Navbar`, `Footer`,
`Card`, `Button`, `Input`, `FormField`, `Modal`, `Alert`, `Toast`, `Pagination`,
`ProtectedRoute`, `RotaDeVisitante` (etapa acesso-e-ajuda), `Marca`, `FraseDestaque`, `RegrasDaSenha`, `TipoDeConta`) não chamam a API (a consulta de senha vazada é chamada pelo hook [`useConsultaDeVazamento`](#consulta-de-senha-vazada-no-frontend), que a página usa, e não pelo `RegrasDaSenha` nem pelo `FormField`); os que têm comportamento fixado por
requisito estão na [tabela de componentes](#componentes-reutilizáveis), e os demais seguem
as regras de interface (RNF-09). Os caminhos do React
Router de cada página estão em [`05-arquitetura.md`](../05-arquitetura.md#rotas-do-frontend).
Identidade do RF-28 ([UC-35](sequencia/UC-35-consultar-sobre-o-nome.md)): o `Navbar` mostra a
marca "TSUGIRA" (`Marca`, dentro do link para `/`) e o slogan "A reconstrução de uma sociedade
mais justa."; `Navbar` e `Footer` têm o link "Sobre o nome" para `/sobre-o-nome`; o título da aba
da página inicial é só "Tsugira" (decisão do usuário em 2026-12-05; antes, "Tsugira — A
reconstrução de uma sociedade mais justa."), definido pela `HomePage` desde a fatia 2 (antes, pelo
`App`), e cada outra página define o seu ([título da aba](#componentes-reutilizáveis), RNF-10 /
CA-14).

| Página ou provedor | Quem acessa | UC |
|---|---|---|
| `SessaoProvider` | todos; guarda em memória quem está logado e oferece `entrar` e `sair`. Desde o PR 4 (decisão (a)), o usuário em memória é sempre o `UsuarioResponse` de `usuarioService.buscarEu()`: na recuperação da sessão, ao montar (UC-05), e no `entrar`, logo depois do 200 do login, cujo corpo não é guardado (UC-03); se esse `buscarEu` falhar, o `entrar` não guarda usuário, chama `authService.sair()` com a falha ignorada e rejeita com a mensagem de falha de rede, `MSG_REDE`, a mesma do `apiClient`. **Fatia 2 (RF-04 / CA-12, decisão do usuário em 2026-12-03):** `sair()`, com a mesma assinatura, espera `authService.sair()` e só depois do sucesso esquece o usuário e descarta o rascunho; se o pedido falhar (sem resposta, 5xx ou 403), a promessa rejeita com o erro do `apiClient` e nada muda: o usuário, o rascunho e `temRascunho` ficam como estavam. Antes, a falha era ignorada e a tela esquecia o usuário com o cookie ainda no navegador. A falha de `authService.sair()` continua ignorada só dentro do `entrar` ([UC-04](sequencia/UC-04-sair.md)). **Planejamento das lacunas:** oferece também `temRascunho` (booleano; o `sessaoExpirada` do provedor saiu no portão de qualidade do PR 4, e a `LoginPage` lê `state.sessaoExpirada`), `esquecer()` (fatia 6), `guardarRascunho(caminho, valores)` e `retomarRascunho(caminho)`, e registra no `apiClient`, com `aoReceber401`, a função da sessão expirada: ver a [tabela abaixo](#sessão-expirada-e-volta-à-tela-de-origem). **Cenários da fatia 2 (RF-04 / CA-5 e CA-12 revistos, decisão do usuário em 2026-12-03):** `sair()`, ainda com a mesma assinatura, depois do 204 de `authService.sair()` navega com `navigate("/", { flushSync: true, state: { mensagem: "Você saiu da sua conta.", focarTitulo: true, saiu: true } })` e **só depois** esquece o usuário e descarta o rascunho, como a ida forçada ao login já faz; com falha, rejeita sem navegar. Antes, quem navegava era o `Navbar`, antes do pedido. Oferece também `formularioAlterado` (booleano) e `marcarFormularioAlterado(alterado)`: o `AvisoDeSaida` avisa se há formulário alterado na tela, e o `Navbar` lê o valor para perguntar "Sair sem salvar?" antes de chamar `sair()` ([UC-04](sequencia/UC-04-sair.md)) | UC-03, UC-04, UC-05, UC-37; o rascunho, nos formulários que exigem login (UC-06, UC-07, UC-14, UC-15, UC-17, UC-21, UC-23, UC-28, UC-29, UC-39) |
| `HomePage` | todos; atalho "Oportunidades para mulheres" leva à `BuscaPage` com o filtro aplicado (RF-17 / CA-2); antes dele, no `main`, o link "Buscar oportunidades", com aparência de botão principal, leva a `/oportunidades`, sem filtros (RF-17 / CA-4, `/gate` da fatia 4; só apresentação e navegação); a marca "TSUGIRA" (`Marca`) e a frase de destaque (`FraseDestaque`) (RF-28 / CA-2). **PR 4:** com `state.mensagem` em `useLocation()` ("Você saiu da sua conta."), mostra a mensagem de sucesso. **Fatia 2:** renderiza o `<title>` com o texto de RF-28 / CA-1, que o `App` deixa de atribuir (RNF-10 / CA-14). **Fatia 2 (RNF-10 / CA-15, decisão do usuário em 2026-12-03):** a mensagem aparece num [`Toast`](#componentes-reutilizáveis), no lugar do `Alert` com o foco do PR 4, e a página não chama `focus()`; no `aoFechar`, a página deixa de mostrá-la naquela navegação (guarda o `key` da localização fechada, sem navegar nem mexer no histórico), e uma nova chegada com `state.mensagem` (sair de novo) a mostra outra vez. **Fatia 2 (portão de qualidade):** só mostra `state.mensagem` sem usuário na sessão e sem `carregando`; logada, uma entrada antiga do histórico com a mensagem de saída não reabre o aviso ([UC-04](sequencia/UC-04-sair.md)). É essa mesma regra, sem mudança na página, que impede "Você saiu da sua conta." de aparecer quando a saída falha e o usuário continua na sessão (RF-04 / CA-12). **Cenários da fatia 2:** `state.mensagem` passa a chegar pela navegação que o `sair()` do `SessaoProvider` faz depois do 204, e o `Toast` vai no contêiner de resultado de navegação, abaixo do cabeçalho; a página não mudou de regra. | UC-35 (a marca, a frase de destaque e, desde a fatia 2, o título da aba), UC-04 (a mensagem) |
| `SobreONomePage` | todos; página estática, sem serviço nem chamada de API: título "Sobre o nome", `FraseDestaque`, as seções "Tsugi", "Ra" e "Reconstruir sem esconder" e o fechamento com a `Marca` e o slogan; não cita ODS (RF-28 / CA-3). Revelar ao rolar: `IntersectionObserver` nativo em um `useLayoutEffect` (`threshold: 0`, `rootMargin: '0px 0px -15% 0px'`); a raiz recebe `data-pronto="true"`, e cada seção e o fechamento (`data-revelar`) recebem `data-visivel="true"` ao entrar na tela e saem da observação; `disconnect` ao desmontar. Sem `IntersectionObserver` ou com `prefers-reduced-motion: reduce`, nada é escondido (RF-28 / CA-5, RNF-02) | UC-35 |
| `CadastroCidadaoPage` | visitante; a senha com as peças da [regra da senha](#regra-da-senha-no-frontend): `RegrasDaSenha` (com `dadosPessoais(nome, email)`), `avisoDaSenha`, `avisoDaConfirmacao`, "Confirmar senha" com `confirmacao` e `sucesso`, e, no envio, `validarCadastro` (que usa `validarSenha`) e `conferirConfirmacao`. **Consulta na pausa (PS-16):** `const { vazada, consultarAoSair } = useConsultaDeVazamento(valores.senha)`; o `FormField` "Senha" recebe `onBlur={consultarAoSair}` e `balao={vazada ? AVISO_DE_SENHA_VAZADA : undefined}`, e o `RegrasDaSenha` recebe `vazada`. Não tem estado nem referência da consulta (saíram `senhaVazada`, a referência `senhaDoCampo`, a função `consultarVazamento` da página e a região própria do aviso, com a classe `.vazada` do CSS dela), e não importa mais o `IconeDoAviso` nem o `authService`. **PR 4:** a data com o `CampoDataDeNascimento` (`dia`, `mes` e `ano` no estado, no lugar de `dataNascimento`) e `montarData(dia, mes, ano)` no corpo. **Ajustes do usuário (RF-01 / CA-13, RNF-10 / CA-13):** passa ao componente `aoMudar={alterarData}`, em que `alterarData({ dia, mes, ano })` grava os três em `valores` e, se `erros.dataNascimento` está na tela, o troca pelo que `validarData(dia, mes, ano)` devolver (a próxima mensagem ou nenhuma); e `aoSairDoGrupo={sairDaData}`, em que `sairDaData()`, só se `dia`, `mes` ou `ano` não está vazio, grava em `erros.dataNascimento` o que `validarData(valores.dia, valores.mes, valores.ano)` devolver. "Confirmar senha" recebe `onBlur` que só liga `confirmacaoConferida` se o valor não está vazio (4ª rodada do portão). "Nome" e "E-mail" recebem `onBlur={sairDoCampo}`, em que `sairDoCampo({ target })`, só com `target.value` não vazio, grava em `erros[target.name]` o que `validarCadastro(valores)[target.name]` devolver; e `alterar`, para `nome` e `email` com mensagem na tela, troca `erros[campo]` pelo que `validarCadastro(novosValores)[campo]` devolver, em vez de apagá-lo (os demais campos continuam apagando o erro ao mudar). Sem função nova em `validacao.js` para os campos e sem estado "tocado": "algo foi digitado" é o valor não vazio ao sair, e as mensagens só se preenchem ao sair com valor, no envio e com o 400 da API; o nome aparado no corpo; depois do 201, `navigate("/entrar", { state: { mensagem, email } })` (sai o estado `criada`); foco no primeiro campo com erro também com o 400 da API, e na mensagem com o erro sem campo; o link "Já tem conta? Entrar"; "Cancelar" com `navigate(-1)` quando há tela anterior no app, e `navigate("/")` quando `useLocation().key === 'default'` (aberta direto, em aba nova), e o `AvisoDeSaida` com `alterado` ([PR 4](#o-que-o-pr-4-base-de-usabilidade-acrescentou)) | UC-01 |
| `CadastroOrganizacaoPage` | visitante; as mesmas peças da senha e o mesmo `useConsultaDeVazamento(senha)`, com o `balao` em "Senha" e `vazada` no `RegrasDaSenha`, para o responsável. **Fatia 2 (RS-21, ADR-034):** o campo do link com `completarLink` e `validarLink`, de `src/link.js`, ao sair do campo e no envio ([regra do link](#regra-do-link-no-frontend)). **Cenários da fatia 2 (RF-03 / CA-1, CA-9, CA-11, CA-12):** depois do 201, `navigate("/entrar", { state: { mensagem, email, destino: "/minha-organizacao" } })`, com a mensagem "Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar."; "Descrição" com o contador e "Link" com a dica, pelos `CamposDaOrganizacao` | UC-02 |
| `LoginPage` | visitante; mostra a mensagem e o e-mail que chegam no estado da navegação e, depois de entrar, volta à tela de origem por `destinoSeguro`; o link "Esqueci minha senha" leva o e-mail digitado em `state.email`. **PR de senhas:** "Senha" só com `avisoDaSenha` (sem `RegrasDaSenha`): o aviso de caractere e o de senha acima de 72 caracteres; com um deles, o envio não chama a API; mostra `state.aviso` (fatia 6). **Fatia 2:** com `state.telaProtegida`, mostra "Entre para ver esta página." (RF-06 / CA-9); quando o envio do login termina em erro (401, 429, falha de rede ou 5xx), deixa de mostrar `state.mensagem` e "Entre para ver esta página." e mantém o e-mail conferido (RF-04 / CA-11); as duas regras estão na [tabela da sessão expirada](#sessão-expirada-e-volta-à-tela-de-origem) | UC-03 |
| `EsqueciSenhaPage` (fatia 6) | visitante; campo "E-mail" (preenchido com `state.email`, se vier) e "Enviar link". **Etapa acesso-e-ajuda:** a rota fica dentro da [`RotaDeVisitante`](#sessão-expirada-e-volta-à-tela-de-origem), como as de `LoginPage`, `CadastroCidadaoPage` e `CadastroOrganizacaoPage`: com sessão ativa, nenhuma das quatro páginas é desenhada (RF-04 / CA-13; RF-29 / CA-15). As quatro páginas não mudam | UC-36 |
| `NovaSenhaPage` (fatia 6) | visitante; lê o token do fragmento, tira-o da barra de endereço e o envia só no corpo; "Nova senha" com as peças da regra da senha (o `RegrasDaSenha` sem dados pessoais, que a tela não tem) e o `useConsultaDeVazamento(senha)`, com o `balao` em "Nova senha" e `vazada` no `RegrasDaSenha`, como o cadastro; depois do 200, leva `state.aviso` ao login quando `senhaIgualAnterior` é verdadeiro. **Etapa acesso-e-ajuda (RF-29 / CA-16 e CA-17, RS-41):** a rota **não** fica dentro da `RotaDeVisitante`; a página lê `usuario`, `carregando` e `esquecer` de `useSessao()`. O token sai do endereço no primeiro desenho, qualquer que seja o estado da sessão. Com `carregando`, só "Carregando...". Com `usuario`, com ou sem token, só o aviso "Há uma conta aberta neste navegador. Para criar a nova senha, saia dessa conta." e o botão "Sair", sem nome, e-mail nem perfil da conta. **Chama a API** também nesse "Sair": `authService.sair()`, direto (não o `sair()` do `SessaoProvider`, que navega); com o 204, chama `esquecer()`, **não navega**, mostra "Você saiu da sua conta." num `Toast`, põe o foco no título e passa a mostrar o formulário, com o mesmo token em memória; na falha, não chama `esquecer()` e mostra "Não foi possível sair. A conta continua aberta neste navegador. Tente sair de novo." junto do botão, com o foco ([UC-37](sequencia/UC-37-redefinir-senha.md)) | UC-37; UC-04 (a operação de saída) |
| `ComoFuncionaPage` (fatia 6) | todos; sem serviço nem chamada de API: título "Como funciona" e as seções "Para quem procura uma oportunidade", "Para organizações" e "Cuidados" (RF-30). **Etapa acesso-e-ajuda (RF-30 / CA-6; só apresentação):** lê `usuario` e `carregando` de `useSessao()`; o link "Cadastrar uma organização" só aparece para o visitante, e quem entrou vê, no lugar dele, "Para cadastrar uma organização, saia da sua conta e crie outra com outro e-mail."; com `carregando`, nem um nem outro | UC-38 |
| `NaoEncontradaPage` (PR 4) | todos; rota `*`: título "Página não encontrada." e o link "Voltar para a página inicial", sem serviço nem chamada de API (RNF-10 / CA-3) | — |
| `AjudaPage` (PR 4) | todos; rota `/ajuda`, fora do `ProtectedRoute` e da `RotaDeVisitante`; sem serviço nem chamada de API: título "Ajuda", a abertura, os casos do RF-32 (três no PR 4; "Não recebo o e-mail para criar uma nova senha" entra na fatia 6) e o e-mail da equipe lido de `import.meta.env.CONTATO_EMAIL`, fixado no build, como link `mailto:`; sem a variável, o texto de reserva, sem link (RF-32, RS-27). **Etapa acesso-e-ajuda (RF-32 / CA-4 a CA-6, RS-10):** deixa de ser estática: lê `usuario` e `carregando` de `useSessao()` e escolhe os casos por `usuario.perfil` (sem usuário, os de visitante), em dois grupos, "Você resolve aqui" (só para quem entrou) e "Escreva para a equipe", com o contato logo abaixo do título do grupo; com `carregando`, mostra o título, o contato e "Carregando..." no lugar dos grupos. Os casos são uma lista fixa do componente, com os textos e os links da tabela do RF-32: `/meus-dados#trocar-senha` e `/meus-dados#excluir-conta`, sem `state.focarTitulo`; `/minhas-inscricoes`, `/minhas-oportunidades` e `/minha-organizacao`, com `state.focarTitulo`; `/esqueci-minha-senha`, só para o visitante. Continua sem chamar a API: o perfil é o que o `SessaoProvider` já tem ([UC-42](sequencia/UC-42-consultar-ajuda.md)). **Fase 6 (item 4 de [`cenarios/fase-6.md`](../cenarios/fase-6.md); só apresentação):** sai o caso "Cadastrei o e-mail errado" e entra "Cadastrei o e-mail ou a data de nascimento errados", em "Você resolve aqui", para o visitante (links "Entrar", para `/entrar`, e "Criar conta", para `/cadastro`; o "Entrar" entrou no `/gate` da Fase 6), o `CIDADAO` e a `ORGANIZACAO` (link "Excluir conta", para `/meus-dados#excluir-conta`), com o texto de cada perfil da tabela do RF-32; o visitante passa a ver os dois grupos, e o `CIDADAO` fica com "Escreva para a equipe" só com o contato. O título desse caso tem o `id` `email-ou-data-errados` e `tabindex="-1"`: a página lê `useLocation().hash` e, com `#email-ou-data-errados`, põe o foco nele, uma vez por chegada, quando o caso está na tela (com a sessão ainda desconhecida, quando ele aparece); com outro fragmento, sem fragmento ou sem o caso (o `ADMIN`), não move o foco | UC-42 |
| `MeusDadosPage` | qualquer perfil. **Chama a API:** `usuarioService.buscarEu()` ao montar e em "Tentar de novo" (UC-05); nenhuma outra chamada: os três formulários estão nas linhas seguintes. Guarda o nome editado (para o rascunho do 401, com `guardarRascunho`, e o aviso de saída) e monta, nesta ordem, `FormularioDosDados`, `FormularioDaSenha` e, fora do `ADMIN`, `SecaoDeExclusao`. **Fatia 6 (correção do `/gate`):** a página não chama mais `organizacaoService.buscarMinha()`; quem chama é a `JanelaDeExclusao`, ao abrir. **Etapa acesso-e-ajuda (RF-32 / CA-5):** depois de os dados carregarem (as seções só existem na tela depois do 200 de `usuarioService.buscarEu()`), a página lê `useLocation().hash`: com `#trocar-senha` ou `#excluir-conta`, põe o foco, uma vez por chegada, no título da seção com esse `id` (`trocar-senha`, da própria página; `excluir-conta`, da `SecaoDeExclusao`), que recebe `tabindex="-1"`, o que a traz à vista; com outro fragmento, sem fragmento ou sem a seção na tela (o `ADMIN` não tem "Excluir conta"), não move o foco. Nenhuma chamada nova; é o destino dos links "Trocar senha" e "Excluir conta" da `AjudaPage` ([UC-42](sequencia/UC-42-consultar-ajuda.md)) | UC-05, UC-06, UC-07; UC-08 e UC-13 (o nome, fatia 6) só para `CIDADAO` e `ORGANIZACAO`; destino dos links do UC-42 |
| `FormularioDosDados` (fatia 6; componente de `frontend/src/pages/MeusDadosPage/`, não é página nem componente reutilizável) | dentro da `MeusDadosPage`. **Props:** `FormularioDosDados({ usuario, nome, aoMudarNome, rascunho, aoSalvar, aoVencer })`, exportado por padrão de `FormularioDosDados.jsx`: `usuario` é o `UsuarioResponse` lido pela página; `nome` e `aoMudarNome(texto)` ficam na página; `rascunho` (booleano) mostra "Mantivemos o que você tinha preenchido. Confira e envie de novo."; `aoSalvar(usuario)` entrega a resposta do 200; `aoVencer()` é chamada no 401. A mensagem de erro do nome fica no próprio componente. **Chama a API:** `usuarioService.atualizarEu({ nome })`, com o nome aparado, no envio; nenhuma outra chamada. "E-mail", "Data de nascimento" e "Perfil" só se leem. Sem arquivo de teste próprio: é exercitado por `MeusDadosPage.test.jsx` | UC-06 |
| `FormularioDaSenha` (fatia 6; mesma pasta) | dentro da `MeusDadosPage`. **Props:** `FormularioDaSenha({ usuario, aoVencer })`, exportado por padrão de `FormularioDaSenha.jsx`: `usuario` dá o nome e o e-mail a `dadosPessoais(nome, email)` do medidor (do `UsuarioResponse` lido pela página); `aoVencer()` é chamada no 401. As mensagens de erro dos campos ficam no próprio componente. **Chama a API:** `usuarioService.alterarSenha({ senhaAtual, novaSenha })` no envio ("Confirmar nova senha" fica na tela) e, pelos campos de nova senha (o `CamposDeNovaSenha`, com o `useConsultaDeVazamento(novaSenha)`), a consulta de senha vazada do UC-07; nenhuma outra chamada. "Senha atual" só com `avisoDaSenha`; "Nova senha" com o `RegrasDaSenha`, o `balao` e o aviso de senha igual à atual; "Confirmar nova senha" com `confirmacao`. Sem arquivo de teste próprio: é exercitado por `MeusDadosPage.test.jsx` | UC-07 |
| `SecaoDeExclusao` (fatia 6; mesma pasta) | dentro da `MeusDadosPage`, que só a monta fora do `ADMIN`. **Props:** `SecaoDeExclusao({ usuario })`, exportado por padrão de `SecaoDeExclusao.jsx`. "Excluir minha conta" abre a `JanelaDeExclusao`. **Chama a API:** `usuarioService.excluirConta({ senhaAtual })`, entregue à janela pela prop `aoExcluir`; no 204, vai à página inicial com "Sua conta foi excluída." e depois chama `esquecer()` do `SessaoProvider`. Sem arquivo de teste próprio: é exercitado por `MeusDadosPage.test.jsx` | UC-08 |
| `JanelaDeExclusao` (fatia 6; mesma pasta) | dentro da `SecaoDeExclusao`, só enquanto aberta. **Props:** `JanelaDeExclusao({ usuario, aoExcluir, aoFechar })`, exportado por padrão de `JanelaDeExclusao.jsx`: `aoExcluir(senhaAtual)` devolve a promessa do pedido e rejeita com o erro da API; `aoFechar()` fecha, salvo com o envio em andamento. **Chama a API:** para a `ORGANIZACAO`, `organizacaoService.buscarMinha()` **ao abrir**, só pelo nome da organização no texto (sem a resposta, o texto vai sem o nome e a exclusão continua possível); nenhuma outra chamada direta. A senha atual, só com `avisoDaSenha`, fica dentro da janela; 400 e 429 aparecem junto do campo, e a falha sem confirmação (`semConfirmacao`), dentro da janela. Sem arquivo de teste próprio: é exercitado por `MeusDadosPage.test.jsx` | UC-08, UC-13 |
| `BuscaPage` | todos. **Chama a API:** `oportunidadeService.buscar(parametros)`, com `parametros` igual a `{ texto, categoriaId, publicoPrioritario, page }`, e `categoriaService.listar()`; nenhuma outra chamada. **Busca ampliada (2026-12-05):** não há mais campo "Cidade" nem chamada às sugestões de cidade (saíram o `CampoDeCidade` e `oportunidadeService.sugerirCidades(termo)`); o campo "O que você procura?", primeiro do formulário, procura em tudo e vai em `parametros.texto` e no endereço (`?texto=`); texto, categoria e público **só valem ao tocar em "Buscar"** (ou `Enter` no campo de texto): escolher numa lista não busca nem muda o endereço; sem os espaços das pontas, o texto com 1 caractere mostra "Digite pelo menos 2 letras ou apague o campo." e, com mais de 80, "Use no máximo 80 letras.", junto ao campo, sem chamar a API, e vazio tira `texto` do endereço; valor inválido no endereço, e `cidade` de um endereço antigo, são ignorados; o cartão mostra "Exemplo fictício" quando o item traz `demonstracao` verdadeiro. Continuam: "Limpar filtros", paginação e filtros e página no endereço, lidos e escritos com `useSearchParams`; `pagina` além da última troca `pagina` no endereço pela última, e a leitura normal do endereço faz a segunda requisição, sem chamada a mais (fatia 4). Regras e textos em [UC-10](sequencia/UC-10-buscar-oportunidades.md) | UC-09, UC-10 |
| `OportunidadeDetalhePage` | todos; "Denunciar oportunidade" ou "Você já denunciou esta oportunidade." só para `CIDADAO` (desejável). **Fatia 5:** com o detalhe carregado e o perfil `CIDADAO`, renderiza o `InscricaoNoDetalhe`, da linha seguinte, que é quem chama `inscricaoService.listarMinhas(parametros)` e `inscricaoService.criar(dados)`; a página não chama o `inscricaoService` | UC-11, UC-21, UC-22 (consulta "já inscrito"), UC-18 (`ADMIN`), UC-39 (denúncia e consulta "já denunciou") |
| `InscricaoNoDetalhe` (fatia 5, rodada 1 do `/gate`; componente de `frontend/src/pages/OportunidadeDetalhePage/`, não é página nem componente reutilizável) | `CIDADAO`, dentro da `OportunidadeDetalhePage`, que só o monta com o detalhe carregado e o perfil `CIDADAO`: a área de inscrição do detalhe. **Props:** `InscricaoNoDetalhe({ oportunidade, usuario, focarBotao })`, exportado por padrão de `InscricaoNoDetalhe.jsx`. `oportunidade` é o `OportunidadeDetalheResponse` que a página carregou, do qual usa `id` e `aberta`; `usuario` é o da sessão, do qual usa `email`, no texto do próximo passo; `focarBotao` (booleano) é verdadeiro na volta do login, e leva o foco a "Inscrever-se" (RF-16 / CA-12). Não tem prop de retorno: o resultado fica no componente, e nada volta à página. **Chama a API:** `inscricaoService.listarMinhas({ oportunidadeId })`, ao montar e em "Tentar de novo", lendo só `totalElementos`; e `inscricaoService.criar({ oportunidadeId, mensagem })`, no envio do formulário; nenhuma outra chamada. Confere o tamanho da mensagem antes de chamar (RS-17). Mostra "Carregando...", a falha da conferência com "Tentar de novo", "Você já está inscrito nesta oportunidade.", o botão "Inscrever-se" (só com `aberta` verdadeiro), o formulário e os avisos do resultado, pelas tabelas de [UC-11](sequencia/UC-11-ver-detalhe-da-oportunidade.md) e de [UC-21](sequencia/UC-21-inscrever-se.md); "Inscrições encerradas" continua na página. Sem arquivo de teste próprio: é exercitado por `OportunidadeDetalhePage.test.jsx` | UC-11, UC-21, UC-22 (consulta "já inscrito") |
| `IndicadoresPage` | todos; chama `indicadorService.consultar()` ao montar e em "Tentar de novo". **Fatia 6 (só apresentação):** `ErroAoCarregar` com `MSG_CARREGAR_FALHOU`, duas tabelas com `caption` e as contagens zero agrupadas numa linha ([UC-12](sequencia/UC-12-ver-indicadores.md)) | UC-12 |
| `MinhaOrganizacaoPage` | `ORGANIZACAO`; o campo do link com `completarLink` e `validarLink`, como no cadastro (fatia 2; RS-21). **Fatia 2 (RNF-10 / CA-15):** "Dados atualizados." e "Dados enviados para nova análise." aparecem num [`Toast`](#componentes-reutilizáveis), sem `focus()`; a página tira o aviso ao começar um novo envio e o monta de novo com o resultado, e o `aoFechar` o tira. Continuam no `Alert`, com o foco, o erro que não é de um campo e "Mantivemos o que você tinha preenchido. Confira e envie de novo." (rascunho retomado, RF-06 / CA-8), que pedem ação. **Cenários da fatia 2 (RF-07 / CA-3, RF-03 / CA-11 e CA-12; decisão do usuário em 2026-12-03):** "Dados enviados para nova análise." deixa o `Toast` e passa a aviso fixo junto do botão, com o foco, até a pessoa sair da tela ou salvar de novo; "Dados atualizados." continua no `Toast`, agora renderizado no lugar, junto do botão; o botão de envio se chama "Salvar e pedir nova análise" enquanto a organização está `REJEITADA`; "Descrição" tem o contador e "Link", a dica, pelos `CamposDaOrganizacao`. O 409 da edição (falha de versão) é erro da ação, no `Alert`. Nenhuma chamada mudou | UC-13, UC-14 |
| `MinhasOportunidadesPage` | `ORGANIZACAO`. **Fatia 4:** chama `organizacaoService.listarMinhasOportunidades(parametros)`, `organizacaoService.buscarMinha()` (o status, para o aviso e para esconder "Editar", RF-12 / CA-6) e `oportunidadeService.remover(id)`, sem `dados`; detalhes em [o que a fatia 4 acrescentou](#o-que-a-fatia-4-acrescentou) | UC-13, UC-16, UC-18 |
| `OportunidadeFormPage` | `ORGANIZACAO`; o campo do link com `completarLink` e `validarLink`, como no cadastro de organização (fatia 4; RS-21) | UC-09, UC-11 (carrega a edição), UC-13 (aviso de organização não aprovada), UC-15, UC-17, UC-19 (na edição, lê `vagasPreenchidas`; fatia 5) |
| `InscricoesOportunidadePage` | `ORGANIZACAO`; rota `/minhas-oportunidades/:id/inscricoes`. **Fatia 5:** chama `inscricaoService.listarPorOportunidade(parametros)`, com `{ oportunidadeId, page }`, ao montar, ao trocar de página e de novo depois de cada 200 de `inscricaoService.alterarStatus(id, dados)`, com `dados` igual a `{ status }`; detalhes em [o que a fatia 5 acrescentou](#o-que-a-fatia-5-acrescentou) | UC-19, UC-20 |
| `MinhasInscricoesPage` | `CIDADAO`; rota `/minhas-inscricoes`. **Fatia 5:** chama `inscricaoService.listarMinhas(parametros)`, com `{ page }`, ao montar, ao trocar de página e de novo depois de cancelar, e `inscricaoService.cancelar(id)`. Quem chama `inscricaoService.atualizarMensagem(id, dados)`, com `dados` igual a `{ mensagem }`, é o `InscricaoNaLista`, da linha seguinte, que entrega a resposta à página por `aoSalvar(nova)` | UC-22, UC-23, UC-24 |
| `InscricaoNaLista` (fatia 5, rodada 1 do `/gate`; componente de `frontend/src/pages/MinhasInscricoesPage/`, não é página nem componente reutilizável) | `CIDADAO`, dentro da `MinhasInscricoesPage`, que monta um por inscrição da lista: o cartão da inscrição, com o próximo passo e o formulário da mensagem. **Props:** `InscricaoNaLista({ inscricao, email, origem, aviso, avisoAntes, fecharAviso, aoCancelar, aoSalvar })`, exportado por padrão de `InscricaoNaLista.jsx`. `inscricao` é o `InscricaoResponse` do item; `email` é o do usuário da sessão, para o texto do próximo passo; `origem` é o `search` da lista, que o link do título leva em `state.minhasInscricoes` (RF-16 / CA-13); `aviso` é o texto do resultado de uma ação ("Mensagem salva." ou "Inscrição cancelada."), mostrado num `Toast` abaixo do cartão ou, com `avisoAntes`, acima dele, e `fecharAviso()` o tira; `aoCancelar()` é da página, que abre a janela de confirmação e é quem chama `inscricaoService.cancelar(id)`; `aoSalvar(nova)` entrega à página o `InscricaoResponse` do 200, e é a página que troca o item da lista. **Chama a API:** `inscricaoService.atualizarMensagem(id, { mensagem })`, no envio do formulário da mensagem, e nenhuma outra chamada. Confere o tamanho da mensagem antes de chamar (RS-17), mostra o 400 junto ao campo e as demais recusas dentro do cartão. Textos e foco nas tabelas "Na tela" de [UC-22](sequencia/UC-22-listar-minhas-inscricoes.md) e de [UC-23](sequencia/UC-23-editar-mensagem-da-inscricao.md). Sem arquivo de teste próprio: é exercitado por `MinhasInscricoesPage.test.jsx` | UC-23; a apresentação de UC-22 e a entrada de UC-24 |
| `AdminOrganizacoesPage` | `ADMIN`; abaixo de 768 px, cada organização em um cartão, com a descrição resumida em até 3 linhas pelo CSS (`line-clamp`) e, quando a descrição tem mais de 160 caracteres, o botão "Ver descrição completa" (`aria-expanded="false"`), que tira o corte e passa a "Mostrar menos" (`aria-expanded="true"`); com 160 caracteres ou menos, sem botão. A página decide pelo tamanho do texto, não pelo layout, e por isso o teste roda no jsdom; a partir de 768 px, tabela (RF-08 / CA-12; marcação e CSS da página, sem componente nem chamada nova: [UC-25](sequencia/UC-25-listar-organizacoes.md)). **Fatia 2 (RNF-10 / CA-15):** depois do 200 de aprovar ou de rejeitar, mostra "Organização aprovada." ou "Organização rejeitada." num [`Toast`](#componentes-reutilizáveis), sem `focus()`; tira o aviso ao começar uma nova ação e o monta de novo com o resultado, e o `aoFechar` o tira. O erro de uma ação continua no `Alert`, com o foco, e o do motivo, junto ao campo (o lugar do aviso e o do erro mudaram nos cenários da fatia 2: itens 4 e 5, adiante). **Fatia 2 (aprovação com registro, RF-08 / CA-19; decisão do usuário em 2026-12-03):** "Aprovar" deixa de chamar a API direto e abre a janela "Aprovar a organização 'Nome'", um [`Modal`](#componentes-reutilizáveis) com o `fieldset` "O que você conferiu?" (quatro caixas, com os textos e a ordem de `CONFERENCIA_APROVACAO`), o `FormField` "Observação" (`type="textarea"`, com a dica, o contador "0 de 500 caracteres (mínimo 10)" e o aviso do RS-30, aprovado pelo usuário em 2026-12-03, AU-3) e os botões "Aprovar" e "Cancelar". A função `validarAprovacao(conferencias, observacao)`, de `validarDecisao.js`, na pasta da página, devolve `{ conferencias, observacao }` só com as mensagens que valem, as mesmas do servidor, e é a única regra da janela: usada ao sair do grupo ou do campo e no envio (RS-17, RNF-10 / CA-13). No mesmo arquivo fica `validarMotivo(motivo)`, a regra do motivo da rejeição, usada pela página: devolve "Informe o motivo da rejeição." para o motivo em branco, "O motivo deve ter de 10 a 500 caracteres." para o que, sem os espaços das pontas, sai desse tamanho, e nada para o válido (RF-08 / CA-3, CA-26; [UC-27](sequencia/UC-27-rejeitar-organizacao.md)). Válido, chama `organizacaoService.aprovar(id, { conferencias, observacao })`, com a observação aparada; com o 400, mostra `campos.conferencias` e `campos.observacao` junto de cada um; "Cancelar" e `Esc` fecham sem requisição e sem "Sair sem salvar?". Cada organização ganha a ação "Ver histórico", um `Link` para `/admin/organizacoes/{id}/historico` com `state.nome`, no cartão e na linha da tabela ([UC-26](sequencia/UC-26-aprovar-organizacao.md), [UC-43](sequencia/UC-43-consultar-historico-de-decisoes.md)). **Cenários da fatia 2 (decisões do usuário em 2026-12-03; RF-08 / CA-20 a CA-32):** (1) o filtro e a página vêm do endereço, com `useSearchParams`: sem `status`, o filtro é "Pendente" e a lista é pedida com `status` `PENDENTE`; "Todos" é `status=TODOS` no endereço e nenhum `status` na chamada; `pagina` já fica no endereço nesta fatia. (2) A janela de aprovação é o componente `JanelaDeAprovacao`, da linha seguinte: é ele que, ao abrir, chama `organizacaoService.consultarAnalise(id)`, mostra o que ela devolve acima do grupo e guarda a `versao`; a página continua sendo quem chama `organizacaoService.aprovar(id, { conferencias, observacao, versao })`, pela prop `aoAprovar`. (3) Com o 409 da aprovação, a `JanelaDeAprovacao` mostra a mensagem dentro da janela, com o foco, chama `consultarAnalise(id)` de novo, desmarca as caixas e mantém a observação. (4) Depois do 200 de aprovar ou de rejeitar, chama `organizacaoService.listar(parametros)` de novo, com o mesmo filtro e a mesma página, em vez de trocar o item pela resposta; o `Toast` do resultado é renderizado no lugar, abaixo da linha ou do cartão (ou do título da lista, se a organização saiu dela), e o foco vai para "Ver histórico" (ou para o título). (5) O erro de uma ação aparece dentro da linha ou do cartão, ou dentro da janela, nunca no topo da página. (6) Com o 401 no envio da aprovação ou da rejeição, não chama `guardarRascunho`: a ida ao login não guarda caixas, observação nem motivo. (7) Cada linha e cada cartão mostram, pelos campos `editadoEm` e `ultimaDecisao` do item, "Editada depois da aprovação em …" e "Última decisão: Rejeitada em … — …", e o link com o nome do servidor em destaque; os botões aparecem conforme o status, com o nome da organização no nome acessível, e o bloqueio de envio é por organização ([UC-25](sequencia/UC-25-listar-organizacoes.md), [UC-44](sequencia/UC-44-consultar-analise-da-organizacao.md)). **Fase 6 (item 1 de [`cenarios/fase-6.md`](../cenarios/fase-6.md); só apresentação, o que vale hoje no lugar do texto do item 7):** a linha da última decisão aparece **só** na `PENDENTE` que voltou da rejeição, "Rejeitada antes em 25/11/2026. Motivo: …"; a `REJEITADA` mostra só o status "Rejeitada" e "Ver histórico", sem data, sem motivo e sem a frase "Ela volta para análise se a organização corrigir os dados.", que passa à `HistoricoOrganizacaoPage`; o `Link` "Ver histórico" leva, além de `state.nome`, `state.status` com o `status` do item. Depois de rejeitar, continuam o `Toast` "Organização rejeitada." junto do item e o foco em "Ver histórico". Nenhuma chamada muda | UC-25, UC-26, UC-27, UC-44; a entrada do UC-43 |
| `JanelaDeAprovacao` (fatia 2, portão de qualidade; componente de `frontend/src/pages/AdminOrganizacoesPage/`, não é página nem componente reutilizável) | `ADMIN`, dentro da `AdminOrganizacoesPage`, que só o monta enquanto a janela está aberta. **Props:** `JanelaDeAprovacao({ organizacao, aoAprovar, aoFechar })`, exportado por padrão de `JanelaDeAprovacao.jsx`. `organizacao` é o item da lista escolhido, do qual usa `id` e `nome`. `aoAprovar(dados)` é da página: chama `organizacaoService.aprovar(id, dados)` e devolve a promessa do pedido, que rejeita com o erro do `apiClient`; no sucesso, é a página que fecha a janela. `aoFechar(recarregar)` fecha a janela, sem requisição e sem "Sair sem salvar?"; com `recarregar` verdadeiro (a organização não foi encontrada), a página pede a lista de novo. **Chama a API:** `organizacaoService.consultarAnalise(organizacao.id)`, uma vez ao abrir, de novo em "Tentar de novo" e depois do 409 da aprovação, e nenhuma outra chamada; era o único componente que não é página nem provedor e chama um serviço, até a fatia 4, em que o `CampoDeCidade` passou a ser o segundo (e saiu na busca ampliada). Renderiza o `Modal` "Aprovar a organização 'Nome'", com os dados a conferir, o grupo, o campo "Observação" e os botões descritos na linha acima; valida com `validarAprovacao`, de `validarDecisao.js`, e entrega a `aoAprovar` os `dados` `{ conferencias, observacao, versao }`, com a observação aparada e a `versao` da última consulta. Sem arquivo de teste próprio: é exercitado por `AdminOrganizacoesPage.test.jsx` | UC-26, UC-44 |
| `HistoricoOrganizacaoPage` (fatia 2) | `ADMIN`; rota `/admin/organizacoes/:id/historico`. Lê o `id` com `useParams`, chama `organizacaoService.listarDecisoes(id)` ao montar e mostra as decisões na ordem da resposta: "Aprovada" ou "Rejeitada" (`STATUS_ORGANIZACAO`), a data e a hora (`formatarData`), "por" e o nome de quem decidiu, as conferências com os textos de `CONFERENCIA_APROVACAO` e a observação, ou o motivo, tudo como texto (RS-20). Título "Histórico de decisões"; com `state.nome` em `useLocation()`, mostra o nome da organização abaixo do título, e sem ele (endereço aberto direto ou em outra aba), só o título: não há chamada para buscar o nome. Estados de lista do RNF-10 / CA-8, com "Nenhuma decisão registrada ainda."; com o 404, "Organização não encontrada." num `Alert`, sem "Tentar de novo". Só leitura: sem ação de editar nem de remover; o link "Voltar para Organizações" leva a `/admin/organizacoes`. **Cenários da fatia 2:** as decisões ficam numa lista ordenada (`<ol>`), cada item com um título ("Aprovada em 01/12/2026 às 10:30, por Carla Mendes"), as conferências numa `<ul>` e, quando o registro tem a cópia, o bloco "Dados analisados" (nome, descrição, cidade e UF e link), tudo como texto: o link da cópia não é clicável (RF-08 / CA-17, CA-24; CN-5). A página abre também para a organização sem responsável, pelo endereço (RF-08 / CA-33). **Fase 6 (item 1 de [`cenarios/fase-6.md`](../cenarios/fase-6.md); só apresentação):** com `state.status` igual a `REJEITADA` em `useLocation()`, mostra, logo abaixo do nome da organização, "Ela volta para análise se a organização corrigir os dados."; com outro status ou sem `state.status` (endereço aberto direto ou em outra aba), a frase não aparece. A chamada não muda (RF-08 / CA-25) | UC-43 |
| `AdminCategoriasPage` (fatia 3) | `ADMIN`; rota `/admin/categorias`, com o item "Categorias" no menu do `ADMIN` (`Navbar`). **Chama a API** só por `categoriaService`: `listar()` ao montar, depois de cada 201, 200 ou 204, depois de falha de rede num envio e ao fechar a janela que mostrou o 404; `criar(dados)`, `atualizar(id, dados)` e `remover(id, dados)` no envio das janelas. Mostra as categorias na ordem da resposta, com "Editar" e "Remover" em cada uma e "Nova categoria" abaixo do título; estados de lista do RNF-10 / CA-8, com "Nenhuma categoria cadastrada. Use 'Nova categoria' para criar a primeira.". **Janelas:** as três são o componente `JanelaDeCategoria`, da linha seguinte, que renderiza o `Modal`. Criar e editar ("Nova categoria" ou `Editar a categoria "X"`), com o aviso de RF-10 / CA-3 (`Alert`) e o campo "Nome"; ao editar, também o aviso "As oportunidades desta categoria vão mostrar o nome novo." e o campo "Motivo". Remover é a própria confirmação, sem segunda janela (texto revisto pelo usuário em 2026-12-03, depois de testar a fatia): o título `Remover a categoria "X"?`, com o nome entre aspas duplas; o texto "A categoria deixará de aparecer na lista e no filtro da busca. Esta ação não pode ser desfeita."; o campo "Motivo", que recebe o foco ao abrir; o botão principal "Remover categoria", com o estilo destrutivo (`Button` com `variant="danger"`); e "Cancelar". "Cancelar" e `Esc` não chamam a API (RF-09 / CA-6, CA-8, CA-13). Uma janela aberta por vez. **Validação espelhada (RS-17), em `regrasDaCategoria.js`:** nome obrigatório, de 3 a 60 caracteres, contados em pontos de código (como o servidor conta) depois de aparar as pontas e de reduzir espaços seguidos, com pelo menos uma letra; motivo obrigatório, de 10 a 500 caracteres; com erro, a mensagem aparece junto ao campo e a API não é chamada. A tela envia o nome **como foi digitado**: não tira caracteres invisíveis, não confere o teto de 200 e não calcula a chave do nome repetido. Isso é só do servidor, e o 400 e o 409 dele aparecem junto ao campo; o 409 de nome repetido traz o nome da categoria que já existe (`Já existe a categoria "Inclusão digital".`). Nome exibido sempre como texto (RS-20), também no título das janelas e na mensagem do 409. O resultado de cada ação aparece num `Toast` no lugar; o 409 da remoção e o 404, num `Alert` dentro da janela, só com "Fechar". Usa só componentes reutilizáveis que já existem (`Modal`, `FormField`, `Input`, `Button`, `Alert`, `Toast`, `ErroAoCarregar`): **nenhum componente reutilizável novo**; o `Button` ganhou o valor `danger` de `variant`, só de estilo ([componentes](#componentes-reutilizáveis)). As peças da pasta da página estão nas três linhas seguintes. Textos e foco: tabelas "Na tela" de UC-28, UC-29 e UC-30 e [`cenarios/fatia-3.md`](../cenarios/fatia-3.md) | UC-09, UC-28, UC-29, UC-30 **Rodada 2 do `/gate` (apresentação):** foco inicial no Nome ao abrir criar e editar e no Motivo ao abrir remover; `autocapitalize="sentences"` em Nome e Motivo; nome igual ao atual mostra no campo "O nome é igual ao atual. Mude o nome ou escolha Cancelar." sem chamar a API; depois de 404 ou 409 o título passa a `Não foi possível remover a categoria "X"` (ou `alterar`); falha sem confirmação: "Não foi possível confirmar se a categoria foi criada. Feche esta janela e confira na lista antes de tentar de novo." (alterada, removida); sucesso com a lista que não recarrega: o aviso fica abaixo de "Nova categoria" e o foco vai a "Tentar de novo"; todos os nomes entre aspas duplas; o contador usa a prop `contagem` do `FormField` |
| `JanelaDeCategoria` (fatia 3; componente de `frontend/src/pages/AdminCategoriasPage/`, não é página nem componente reutilizável) | `ADMIN`, dentro da `AdminCategoriasPage`, que só o monta enquanto uma janela está aberta. **Props:** `JanelaDeCategoria({ modo, categoria, aoEnviar, aoFechar })`, exportado por padrão de `JanelaDeCategoria.jsx`. `modo` é `criar`, `editar` ou `remover`; `categoria` é o item da lista escolhido, do qual usa `id` e `nome`, e não existe ao criar. As mensagens de erro dos campos ficam no próprio componente, e não mais na página. `aoEnviar(dados)` é da página: chama `categoriaService.criar(dados)`, `atualizar(id, dados)` ou `remover(id, dados)` e devolve a promessa do pedido, que rejeita com o erro do `apiClient`; no sucesso, é a página que fecha a janela. `aoFechar(recarregar)` fecha a janela, sem requisição; com `recarregar` verdadeiro (a categoria não existe mais), a página pede a lista de novo. **Não chama a API**: nos diagramas de UC-28, UC-29 e UC-30, a mensagem para o `apiClient` sai da `AdminCategoriasPage`. Renderiza o `Modal` com o título, os avisos, os campos e os botões de cada modo, descritos na linha acima; valida com `validarCategoria`, de `regrasDaCategoria.js`, ao sair do campo e no envio, e entrega a `aoEnviar` os `dados`: `{ nome }` ao criar, `{ nome, motivo }` ao editar e `{ motivo }` ao remover, com o nome e o motivo como foram digitados. No modo `remover`, põe o foco no campo "Motivo" depois que o `Modal` monta, sem prop nova no `Modal`. Mostra o 400 e o 409 de nome junto ao campo, e o 404, o 409 da remoção e a falha sem confirmação num `Alert` dentro da janela. Com o envio em andamento, "Cancelar" e `Esc` não fecham a janela. Sem arquivo de teste próprio: é exercitado por `AdminCategoriasPage.test.jsx` | UC-28, UC-29, UC-30 |
| `CartaoDeCategoria` e `LinhaDeCategoria` (fatia 3; exportados por nome de `CategoriaNaLista.jsx`, na pasta da `AdminCategoriasPage`; só apresentação) | uma categoria da lista, como cartão (abaixo de 768 px) ou como linha da tabela (a partir daí); a página renderiza os dois e o CSS esconde o que não vale. **Props**, as mesmas nos dois: `{ categoria, aviso, fecharAviso, abrirEdicao, abrirRemocao }`. Mostram o `nome` como texto (RS-20), os botões "Editar" e "Remover", com o nome da categoria no nome acessível ("Editar Inclusão digital") e ids `editar-{id}-cartao`, `editar-{id}-tabela`, `remover-{id}-cartao` e `remover-{id}-tabela`, pelos quais a página devolve o foco, e, com `aviso`, o `Toast` no lugar, que chama `fecharAviso` ao fechar. Não chamam a API nem guardam estado. Sem arquivo de teste próprio | UC-09; a entrada de UC-29 e de UC-30 |
| `regrasDaCategoria.js` (fatia 3; módulo da pasta da `AdminCategoriasPage`) | as regras da tela, num lugar só, como `validarDecisao.js` na fatia 2. `validarCategoria({ nome, motivo }, modo)` devolve `{ nome, motivo }` só com as mensagens que valem, as mesmas do servidor: com `modo` `criar`, confere só o nome; com `remover`, só o motivo; com `editar`, os dois. Nome: vazio depois de aparado, "Informe o nome da categoria."; fora de 3 a 60, contados em pontos de código sobre o resultado de `normalizarNome`, "O nome deve ter de 3 a 60 caracteres."; sem letra, "Escreva o nome com pelo menos uma letra.". Motivo, no valor bruto, sem aparar: em branco, "Informe o motivo."; fora de 10 a 500, "O motivo deve ter de 10 a 500 caracteres.". `normalizarNome(nome)` apara as pontas e reduz os espaços seguidos a um, só para a tela contar o tamanho e conferir a letra: **não** tira caracteres invisíveis, e o resultado **não** é enviado à API. `semConfirmacao(erro)` é verdadeiro para `status` 0 (falha de rede ou 20 s sem resposta) e para 5xx, quando não se sabe se o servidor gravou (RF-09 / CA-16). Não chama a API. Sem arquivo de teste próprio: é exercitado por `AdminCategoriasPage.test.jsx` | UC-28, UC-29, UC-30 |
| `AdminUsuariosPage` | `ADMIN`; chama `usuarioService.listar(filtros, page)` ao montar e ao trocar de página, e `usuarioService.alterarSituacao(id, dados)`: direto, com `{ ativo: true }`, em "Reativar"; pela prop `aoDesativar` da `JanelaDeDesativacao`, com `{ ativo: false, motivo }`. **Fatia 6:** na linha da própria conta (`usuario.id` do `SessaoProvider`), "Esta é a sua conta." no lugar de "Desativar". **Publicação de teste (2026-12-05):** situação, perfil e página ficam no endereço, com `useSearchParams` (`?situacao=&perfil=&pagina=`); o termo da busca fica **só na memória da página**, nunca no endereço nem no armazenamento do navegador (RS-33, RS-07). A chamada passa a ser `usuarioService.listar({ situacao, perfil, busca }, page)`, ao montar e a cada mudança de filtro, de busca aplicada ou de página: `situacao` vai sempre (`ATIVAS` sem o parâmetro no endereço); `perfil` e `busca`, só quando escolhidos; valor fora da lista no endereço vale como ausente; a busca só é aplicada por "Buscar" ou `Enter`, aparada, e com 1 caractere ou mais de 254 mostra "A busca deve ter de 2 a 254 caracteres." sem chamar a API; mudar filtro ou busca volta à página 1 ([UC-31](sequencia/UC-31-listar-usuarios.md)). O 409 da reativação de conta `ADMIN` antiga aparece junto do item ([UC-32](sequencia/UC-32-desativar-ou-reativar-usuario.md)) | UC-31, UC-32 |
| `JanelaDeDesativacao` (fatia 6; componente de `frontend/src/pages/AdminUsuariosPage/`, não é página nem componente reutilizável) | `ADMIN`, dentro da `AdminUsuariosPage`, que só o monta enquanto a janela está aberta. **Props:** `JanelaDeDesativacao({ usuario, aoDesativar, aoFechar })`, exportado por padrão de `JanelaDeDesativacao.jsx`. `usuario` é o item da lista, do qual usa `id` e `nome`; `aoDesativar(dados)` é da página, que chama `usuarioService.alterarSituacao(id, dados)` e devolve a promessa; `aoFechar()` fecha sem requisição. **Não chama a API.** Renderiza o `Modal` "Desativar a conta de 'Maria Souza'?", com o campo "Motivo" e os botões; valida com `validarMotivo(motivo)`, de `src/validacao.js` (a regra do RF-18 / CA-3, que sai de dentro do `JanelaDeRemocao.jsx` e passa a ser usada pelas duas janelas), e entrega `{ ativo: false, motivo }`, com o motivo como foi digitado. Sem arquivo de teste próprio: é exercitado por `AdminUsuariosPage.test.jsx` | UC-32 |
| `AdminDenunciasPage` (desejável) | `ADMIN` | UC-40, UC-41 |

### Sessão expirada e volta à tela de origem

O que o PR 4 acrescenta ao frontend para RF-04 / CA-8, RF-06 / CA-7 e CA-8 e
[RS-43](../03-seguranca.md#rs-43). Nada disto chama endpoint novo nem traz biblioteca nova. O percurso está em
[`sequencia/transversal-cadeia-de-seguranca.md`](sequencia/transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend).

| Peça | Contrato | Requisito |
|---|---|---|
| `state.sessaoExpirada` (portão de qualidade do PR 4) | o `SessaoProvider` **não** tem mais um `sessaoExpirada` próprio: guardado no provedor, ele continuava verdadeiro e a mensagem reaparecia quando a pessoa voltava ao login por outro caminho. A única fonte é o estado da navegação que a função de `aoReceber401` põe; o login aberto pelo menu, por um link ou pelo endereço não o tem. `sair()` e `esquecer()` não navegam com ele | RF-06 / CA-7 |
| `SessaoProvider`: função registrada com `apiClient.aoReceber401` | sem usuário em memória, não faz nada: é o caso do 401 do próprio login, do 401 da recuperação da sessão (UC-05) e do visitante que nunca entrou. Com usuário em memória: guarda o id dele (dono de um rascunho que vier), **primeiro** espera `await navigate("/entrar", { state })`, com `state.destino` igual ao caminho atual (caminho, consulta e fragmento) e `state.sessaoExpirada` verdadeiro, que a janela "Sair sem salvar?" deixa passar, e **só depois** esquece o usuário (`setUsuario(null)`): se esquecesse antes, o `Navigate` do `ProtectedRoute` da tela atual levaria ao login com outro estado, sem `state.sessaoExpirada`. O `apiClient` só avisa a função, sem esperá-la | RF-06 / CA-7, CA-8, RF-06 / CA-1 |
| `SessaoProvider`: `esquecer()` (fatia 6) | esquece o usuário em memória **sem chamar a API**; usado pela `NovaSenhaPage` depois da redefinição, quando a resposta já apagou o cookie. Descarta o rascunho, como `sair()`. Nasce na fatia 6, com quem o chama: no PR 4 não teria uso. **Etapa acesso-e-ajuda:** a mesma função, sem mudança de assinatura nem de efeito, é chamada pela `NovaSenhaPage` também depois do 204 do "Sair" do aviso de conta aberta, para esquecer o usuário e o rascunho **sem navegar** (o `sair()` levaria à página inicial e o token do link se perderia); se o pedido de saída falha, não é chamada ([UC-37](sequencia/UC-37-redefinir-senha.md)) | RS-40, RF-29 / CA-4, CA-17, RF-06 / CA-8, RS-41, RS-07 |
| `SessaoProvider`: `guardarRascunho(caminho, valores)` (PR 4) | chamada pela página que recebeu o 401 no envio de um formulário com campo alterado; guarda **um** rascunho, só em memória (referência do React; nunca `localStorage` nem `sessionStorage`), com o caminho, os valores e o id do usuário que estava logado. A página nunca passa campo de senha em `valores`. Um rascunho novo substitui o anterior | RF-06 / CA-8, RS-07 |
| `SessaoProvider`: `entrar` (PR 4, acréscimo de comportamento) | depois do 200 de `authService.entrar(credenciais)`, chama `usuarioService.buscarEu()` e guarda o `UsuarioResponse` dela, não o corpo do login (decisão (a)). Se `buscarEu` rejeitar (rede, 5xx ou 401), não guarda usuário nem navega, mantém o rascunho, chama `authService.sair()` ignorando a falha (sem sessão parcial: o cookie gravado pelo login é apagado) e rejeita com um erro de `status` 0 e a mensagem de falha de rede, `MSG_REDE` ("Não foi possível conectar. Verifique sua internet e tente de novo."), exportada por `src/mensagens.js` (módulo novo do PR 4, só com essa constante, importada pelo `apiClient` e pelo `SessaoProvider` para a frase ser uma só), que a `LoginPage` mostra como erro do login (UC-03). Ao concluir com sucesso, se há rascunho e o id da conta que entrou é diferente do dono dele, descarta o rascunho e zera `temRascunho`, antes da navegação à tela de origem. A outra conta pode não ter perfil para essa tela: o `ProtectedRoute` mostra "sem permissão", e a página que chamaria `retomarRascunho` nunca monta | RF-06 / CA-8, RS-07 |
| `SessaoProvider`: `retomarRascunho(caminho)` (PR 4) | chamada pela página ao montar. Devolve os valores **uma única vez**, e os apaga, se há rascunho desse caminho e o usuário logado agora é o mesmo que o guardou; senão devolve nulo (o rascunho de outra conta já foi descartado no `entrar`). Com os valores, a página preenche o formulário, não envia nada e mostra "Mantivemos o que você tinha preenchido. Confira e envie de novo." | RF-06 / CA-8 |
| `SessaoProvider`: `temRascunho` (PR 4) | booleano, em estado do React (não em referência), para a `LoginPage` se atualizar mesmo quando o rascunho chega depois da navegação ao login: começa falso; passa a verdadeiro em `guardarRascunho`; volta a falso quando `entrar` descarta o rascunho de outra conta, quando `retomarRascunho` devolve os valores, e em `sair()` (só quando o servidor confirma a saída; com o pedido rejeitado, fica como estava, RF-04 / CA-12) e `esquecer()`. Não expõe os valores | RF-06 / CA-7, CA-8 |
| `SessaoProvider`: `formularioAlterado` e `marcarFormularioAlterado(alterado)` (fatia 2, cenários) | `formularioAlterado` é booleano, em estado do React, falso ao montar. `marcarFormularioAlterado(alterado)` é chamada só pelo `AvisoDeSaida`, num efeito, com o valor da prop `alterado`, e com `false` ao desmontar. O `Navbar` lê `formularioAlterado` ao escolher "Sair" ou "Tentar de novo": verdadeiro, abre a janela "Sair sem salvar?" antes de chamar `sair()`. Existe porque, desde RF-04 / CA-5 revisto, a navegação do "Sair" vem depois do pedido, e o bloqueio de navegação do `AvisoDeSaida` perguntaria tarde demais. Não guarda valores de formulário | RF-04 / CA-5, RNF-10 / CA-7 |
| Sem rascunho na aprovação e na rejeição (fatia 2, cenários) | a `AdminOrganizacoesPage` **não** chama `guardarRascunho` quando o envio da aprovação ou da rejeição volta 401: as caixas, a observação e o motivo não são guardados, porque as conferências seriam declaradas sobre dados que podem ter mudado. A ida ao login é a de sempre, com "Sua sessão terminou por inatividade. Entre de novo para continuar." (sem "para continuar de onde parou", porque `temRascunho` é falso), e `state.destino` traz a lista com o filtro e a página do endereço, recarregada da API e sem janela aberta. É a exceção a RF-06 / CA-8 | RF-08 / CA-30, RF-06 / CA-7 |
| `ProtectedRoute` | sem usuário, redireciona para `/entrar` (como hoje) e passa a levar `state.destino` com o caminho que a pessoa tentou abrir. **Fatia 2 (2026-12-03):** no mesmo estado, leva também `state.telaProtegida` verdadeiro; só ele põe essa chave. **Fase 6 (item 7 de [`cenarios/fase-6.md`](../cenarios/fase-6.md); só apresentação):** (1) o mesmo estado leva também `state.focarTitulo` verdadeiro (`{ destino, telaProtegida: true, focarTitulo: true }`), para o `Layout` pôr o foco no `h1` da tela de login, com "Entre para ver esta página." logo depois dele na leitura; nenhum outro caminho ao login ganha a chave (o cadastro mantém o foco em "Senha", e a ida por sessão expirada continua como está); (2) com sessão e perfil fora de `perfis`, a tela passa a ter o título principal (`h1`) "Sem permissão", com `tabIndex="-1"` e sem contorno, que recebe o foco quando a tela é desenhada, e logo abaixo "Esta página é de outro tipo de conta." seguido do link "Ir para a página inicial", que leva a `/` (revisto no `/gate` da Fase 6: antes, "Você não tem permissão para acessar esta página.", que repetia o título e não dizia o que fazer); a aba continua "Sem permissão · Tsugira". Props (`perfis`, `children`) sem mudança; não chama a API | RF-04 / CA-8, RF-06 / CA-6, CA-9, RNF-10 / CA-4 |
| `RotaDeVisitante` (etapa acesso-e-ajuda; componente novo, em `src/components/RotaDeVisitante/RotaDeVisitante.jsx`) | **Props:** `RotaDeVisitante({ children })`, exportado por padrão, no molde do `ProtectedRoute`. Envolve, no `App`, as rotas `/entrar`, `/cadastro`, `/cadastro/organizacao` e `/esqueci-minha-senha`, e **só** elas (`/nova-senha` fica fora, RS-41). Lê `usuario` e `carregando` de `useSessao()` e `state` de `useLocation()`; não lê a consulta nem o fragmento do endereço. Com `carregando`, mostra "Carregando...", anunciado por leitor de tela, com o título da aba "Carregando · Tsugira", sem desenhar `children`. Com `usuario` e sem `state.sessaoExpirada` verdadeiro, devolve `<Navigate replace to={destinoSeguro(state?.destino)} state={{ focarTitulo: true }} />`: troca a entrada do histórico e leva no estado **só** `focarTitulo`, nunca `destino`, `mensagem`, `email` nem `aviso`. Nos demais casos (sem usuário, ou com `state.sessaoExpirada` verdadeiro, mesmo com usuário ainda em memória), devolve `children`. **Não chama a API** e não guarda estado. É, com a `LoginPage`, um dos dois únicos pontos que navegam para um destino recebido, os dois por `destinoSeguro`. É conforto, não controle de acesso (RS-10): a API continua aceitando login, cadastro e pedido de link com sessão ativa (RR-36). Percurso no [trecho comum, seção 5](sequencia/transversal-cadeia-de-seguranca.md#5-telas-de-acesso-com-sessão-ativa) | RF-04 / CA-13, CA-14, RF-01 / CA-23, RF-03 / CA-19, RF-29 / CA-15, RS-43, RS-10 |
| `destinoSeguro(destino)` | função única, em `src/destinoSeguro.js`: devolve o destino se ele for caminho interno, um texto que começa com uma única `/` (não `//`) e não tem `\` nem caractere de controle (U+0000 a U+001F e U+007F); senão (inclusive o que não é texto) devolve `/`. Não usa `new URL` nem confere a origem: as três recusas já excluem tudo o que o navegador leria como outro endereço. É o único lugar da regra, e todo destino pós-login passa por ela. **Etapa acesso-e-ajuda (RS-43, AS-1), mesma assinatura:** devolve `/` também quando o caminho do destino, sem a consulta, o fragmento e a barra final, é uma tela de acesso: `/entrar`, `/cadastro`, `/cadastro/organizacao`, `/esqueci-minha-senha` ou `/nova-senha` (`/entrar?x=1`, `/nova-senha#token=abc` e `/cadastro/` viram `/`; `/entrar-depois` e `/cadastro/organizacao/7` são devolvidos iguais). A comparação com as telas de acesso **não diferencia maiúsculas de minúsculas**, porque o React Router também não diferencia ao casar as rotas do `App`: `/Entrar`, `/NOVA-SENHA` e `/Cadastro/` viram `/`; o caminho interno com maiúsculas que não é tela de acesso (`/Minhas-Inscricoes`) é devolvido como veio. Quem a chama: a `LoginPage`, depois do 200, e a `RotaDeVisitante` | RS-43; RF-04 / CA-8, CA-13 |
| `LoginPage` | com `state.sessaoExpirada` verdadeiro em `useLocation()` (e só com ele; desde o portão de qualidade do PR 4, não lê mais `sessaoExpirada` do `SessaoProvider`), mostra "Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou." se `temRascunho` é verdadeiro, ou "Sua sessão terminou por inatividade. Entre de novo para continuar." se é falso. Lê `state.sessaoExpirada`, `state.destino`, `state.mensagem` e `state.email` de `useLocation()`; com `state.email`, preenche "E-mail", põe o foco em "Senha" com `focus({ preventScroll: true })`, para a mensagem "Conta criada" continuar visível em 360 px, e mostra, junto de `state.mensagem`, o e-mail e a frase do RF-01 / CA-14 com "Ajuda" como `Link` para `/ajuda` (PR 4; desde a Fase 6, a frase termina em "Se estiver errado, veja o que fazer na Ajuda.", com "veja o que fazer na Ajuda" como `Link` para `/ajuda#email-ou-data-errados`). Depois do 200, navega com `navigate(destinoSeguro(destino), { replace: true, state: { focarTitulo: true }, flushSync: true })`; no 401 e no 429, o foco vai para a mensagem (`Alert`). Nunca usa `window.location`, `href` nem parâmetro do endereço para o destino: não lê `useSearchParams` nem o fragmento, e `/entrar?destino=...` aberto sem estado leva a `/`. O link "Esqueci minha senha" navega para `/esqueci-minha-senha` com `state.email` igual ao que está no campo "E-mail" (vazio, nada). **Fatia 6 (PR de senhas):** lê também `state.aviso` e o mostra junto de `state.mensagem`; nunca o lê do endereço. **Fatia 2 (2026-12-03, decisões do usuário):** (1) lê também `state.telaProtegida`: verdadeiro, e sem `state.sessaoExpirada`, mostra a mensagem exata "Entre para ver esta página." (num `Alert`, com os tipos que já existem); o login aberto pelo menu "Entrar", por um link, pelo endereço ou pelos botões do detalhe ([UC-11](sequencia/UC-11-ver-detalhe-da-oportunidade.md)), que levam `state.destino` sem `state.telaProtegida`, não a mostra, e com `state.sessaoExpirada` aparece só a mensagem de sessão expirada (RF-06 / CA-9); (2) quando o `entrar` rejeita, com qualquer erro do envio (401, 429, falha de rede ou 5xx), deixa de mostrar `state.mensagem` ("Conta criada. Entre para continuar." ou "Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.") e também "Entre para ver esta página.", e mostra só o erro do login; as duas não voltam enquanto a pessoa está nesta tela. "E-mail" continua preenchido, e o e-mail conferido, que depende de `state.email` e não da mensagem, continua na tela. **Fase 6 (item 6 de [`cenarios/fase-6.md`](../cenarios/fase-6.md); só apresentação):** a recusa feita só na tela (campo em branco ou aviso da senha, sem chamar a API) também as tira, e elas não voltam enquanto a tela está aberta; até a Fase 6, só o erro do envio as tirava (RF-04 / CA-11, RF-06 / CA-9). O aviso de sessão expirada, que ficava junto dos erros, passa a sair em toda recusa, da tela ou do servidor (RF-06 / CA-7). Com `state.telaProtegida`, o estado traz também `state.focarTitulo`, e o foco chega ao `h1` da tela pelo `Layout`, sem código novo na página | RF-04 / CA-8, CA-11, RF-06 / CA-9, RS-43, RS-33, RF-29 / CA-9, CA-12, RS-47 |
| Estado da navegação | `state.destino` (caminho de volta), `state.mensagem` (aviso de sucesso de outra tela: "Conta criada. Entre para continuar.", "Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.", "Senha alterada. Entre com a nova senha.", "Você saiu da sua conta.", "Sua conta foi excluída."), `state.email` (e-mail a preencher no login ou em "Esqueci minha senha"), `state.sessaoExpirada` (só na ida forçada ao login, para a janela "Sair sem salvar?" não bloqueá-la e para a `LoginPage` mostrar a mensagem de sessão expirada, da qual é a única fonte), `state.focarTitulo` (PR 4; na navegação da `LoginPage` depois do 200 e, desde a fatia 2, na navegação que o `sair()` do `SessaoProvider` faz depois do 204, com `state.mensagem` e `state.saiu` (RF-04 / CA-5, CA-12; até os cenários da fatia 2, eram duas navegações do `Navbar`, uma delas antes do pedido); para o `Layout` pôr o foco no título da tela de destino; desde a etapa acesso-e-ajuda, também no `Navigate` da `RotaDeVisitante`, que não leva mais nada no estado, e nos links "Minhas inscrições", "Minhas oportunidades" e "Minha organização" da `AjudaPage`; desde a Fase 6, também no `Navigate` do `ProtectedRoute` para o login, ao lado de `state.destino` e de `state.telaProtegida`) e, desde o PR de senhas (fatia 6), `state.aviso` (só "A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra.", posto pela `NovaSenhaPage`) e, desde a fatia 2, `state.telaProtegida` (booleano; verdadeiro só na ida ao login feita pelo `ProtectedRoute`, para a `LoginPage` mostrar "Entre para ver esta página.") e `state.saiu` (cenários da fatia 2; booleano, verdadeiro só na navegação para `/` que o `sair()` faz depois do 204, para o `AvisoDeSaida` não barrá-la: a sessão já acabou. Substitui `state.saida`, a marca da navegação que vinha antes do pedido, que saiu: nenhuma localização dispara mais o `sair()`, e voltar no histórico a uma entrada antiga não encerra a sessão; [UC-04](sequencia/UC-04-sair.md)), `state.destino` também no login aberto pelo cadastro de organização, com `/minha-organizacao` (RF-03 / CA-9), e `state.nome` (o nome da organização, posto só pelo link "Ver histórico" da `AdminOrganizacoesPage` e lido só pela `HistoricoOrganizacaoPage`, que o mostra como texto; sem ele, a tela mostra só o título; [UC-43](sequencia/UC-43-consultar-historico-de-decisoes.md)) e, desde a Fase 6, `state.status` (o código do status da organização, `OrganizacaoResponse.status` do item, posto só pelo mesmo link "Ver histórico" e lido só pela `HistoricoOrganizacaoPage`, que mostra "Ela volta para análise se a organização corrigir os dados." abaixo do nome quando ele é `REJEITADA`; nunca é mostrado nem enviado à API; sem ele, a frase não aparece; RF-08 / CA-25). Nenhum deles vai para o endereço, para o `localStorage` nem para o `sessionStorage` | RF-01 / CA-11, RF-03 / CA-9, RF-04 / CA-5, CA-12, RF-06 / CA-8, CA-9, RF-08 / CA-17, CA-25, RF-29 / CA-9, CA-12, RS-07, RS-33, RS-47 |

### Componentes reutilizáveis

Contrato dos componentes cujo comportamento um requisito fixa. Nenhum chama a API. "Novo" marca o
que entrou no PR da identidade visual; o resto existe desde a fatia 1 e não mudou. O que não é
prop do componente é repassado ao elemento indicado.

| Componente | Props | Comportamento | Quem usa | Requisito |
|---|---|---|---|---|
| `Marca` (novo) | nenhuma | um elemento com `role="img"` e `aria-label="Tsugira"`, cujo texto é exatamente "TSUGIRA", escrito em maiúsculas no componente (não por `text-transform`): a tela mostra "TSUGIRA" e o leitor de tela ouve só "Tsugira". **No PR do logo:** o elemento tem três filhos, nesta ordem: um elemento cujo texto é exatamente "TSUGI", o fio dourado do Kintsugi (elemento vazio, com `aria-hidden="true"`: decorativo, sem texto próprio) e um elemento cujo texto é exatamente "RA". A rachadura fica entre "TSUGI" e "RA", a composição do nome (Tsugi + Ra). Não é link nem título, e o tamanho vem de quem o envolve | `Navbar` (dentro do link para `/`), `HomePage`, `SobreONomePage` (fechamento) | RF-28 / CA-1 a CA-3 |
| `FraseDestaque` (novo) | nenhuma | um parágrafo com o texto exato "Não podemos construir uma sociedade justa ignorando as rupturas que existem nela." | `HomePage`, `SobreONomePage` | RF-28 / CA-2, CA-3 |
| `Navbar` | nenhuma | a marca (`Marca`, em um `Link` para `/`), o slogan e o menu, que vem do perfil (RF-04 / CA-1; não mudou). **Novo:** os links do menu ("Sobre o nome", "Entrar", "Criar conta" e o item do perfil) são `NavLink` do React Router, e o link da página atual recebe `aria-current="page"`, posto pelo próprio `NavLink`. Esse link fica com o sublinhado dourado, o mesmo do hover e do foco (classe `.sublinhado` de `styles/efeitos.module.css`). "Criar conta" é o botão de destaque, em coral, o único de cor viva do cabeçalho; na página atual ele ganha um contorno dourado no lugar do sublinhado. O link da marca não recebe `aria-current`. **Ajustes de interface (2026-12-05, RNF-10 / CA-17; só apresentação, sem chamada de API nem método público novos):** o menu passa a ter menus suspensos no padrão disclosure: "Administração ▾" (só `ADMIN`: "Organizações", "Categorias", "Usuários") e "Minha conta ▾" (itens do perfil, "Meus dados" e, por último e separado, "Sair", com o estilo de botão de hoje); "Buscar oportunidades" é link direto fora da página inicial. Um único estado diz qual suspenso está aberto (abrir um fecha o outro); o botão tem texto, ▾ com `aria-hidden="true"` e `aria-expanded`, abre no clique, `Enter` ou `Espaço`; `Esc` fecha e devolve o foco ao botão; o suspenso fecha ao clicar fora e quando o foco sai do `nav`. Cada item navega com `state.focarTitulo`, que o `Layout` já trata. Com "Sair" pendente, o suspenso continua aberto com "Saindo..." até a resposta; na falha, fecha e o `Alert` do cabeçalho recebe o foco (RF-04 / CA-12). O botão do grupo fica destacado só no visual quando um item dele é a página atual. Abaixo de 768 px, o botão "Menu" (texto e ☰ com `aria-hidden="true"`) mostra os grupos já abertos, sob os rótulos "Administração" e "Minha conta", sem botão interno. **Pedido do usuário em 2026-12-05 (RNF-10 / CA-17 revisto; só apresentação):** "Buscar oportunidades" também não aparece na própria busca (`/oportunidades`), nem no topo nem no botão "Menu", como já não aparecia na página inicial; onde aparece, tem cara de botão, com fundo preenchido discreto, e não de campo de texto | `App` | RF-28 / CA-1, CA-4; RNF-09 / CA-4; RNF-10 / CA-17; RNF-02 |
| `Input` | `type` (padrão `text`), **`confirmacao`** (teste do PR de senhas; booleano, padrão falso, só com `type="password"`); o resto vai para o `input` | campo simples. **Novo, com `type="password"`:** estado interno `senhaVisivel`, que começa falso, e, ao lado do campo, um botão com `type="button"`, ícone de olho com `aria-hidden="true"` (SVG do próprio componente, sem biblioteca de ícones) e `aria-label` "Mostrar senha" quando `senhaVisivel` é falso ou "Ocultar senha" quando é verdadeiro, sem `aria-pressed`. Acionar o botão inverte `senhaVisivel` e troca o `type` do `input` entre `password` e `text`; o valor não muda e o formulário não é enviado. Não há prop nova: todo campo de senha do site ganha o botão. **PR de senhas, com `type="password"`:** o `input` recebe `onCopy` e `onCut` que chamam `preventDefault()`, com a senha oculta ou à mostra (o bloqueio segue o `type` recebido, não o `type` exibido), e não cancela `onPaste`; sem prop nova, todo campo de senha do site ganha o bloqueio. Campo que não é de senha continua deixando copiar. O componente não corta o valor (sem `maxLength`). **Teste do PR de senhas, com `type="password"` e `confirmacao`:** o `input` recebe também `onPaste` com `preventDefault()` (o valor não muda), e o componente passa a mostrar, logo abaixo do campo, "Digite a senha de novo para confirmar.", com `IconeDoAviso` e cor de alerta, iguais aos do `aviso` do `FormField`, num elemento `aria-live="polite"` que existe sempre (vazio sem aviso); o aviso sai no próximo `onChange`, que segue para quem passou o `onChange`. Como o bloqueio de copiar e recortar, o de colar não é desligado por um `onPaste` passado de fora. Sem `confirmacao`, colar continua permitido | `FormField` | RNF-09 / CA-1, CA-5; RF-01 / CA-12; RS-46 |
| `IconeDoAviso` (exportado por `Input.jsx`; teste do PR de senhas) | `sucesso` (booleano, padrão falso) | SVG próprio, sem biblioteca de ícones, com `aria-hidden="true"`, de 20 px, do mesmo tamanho e alinhamento dos ícones da lista do `RegrasDaSenha`: círculo com "!" dentro (alerta), ou a marca de confirmação com `sucesso` (revisto após o segundo teste do usuário: o "!" solto parecia um caractere). Um só desenho para os avisos do `Input` (colar na confirmação) e do `FormField` (`aviso`, com ou sem `sucesso`, e, desde a PS-16, o `balao` de senha vazada, que antes ficava na `CadastroCidadaoPage`); o estado também está no texto, nunca só no ícone ou na cor. **Fase 7 (RNF-10 / CA-23; só apresentação):** a prop booleana `sucesso` dá lugar a `tipo` (`erro`, `alerta`, `informativo` ou `sucesso`, os mesmos nomes do `Alert`), e o componente desenha os quatro ícones de um conjunto só, no mesmo tamanho e alinhamento: círculo com X, triângulo com "!", círculo com "i" e o ✓ atual, sempre com `aria-hidden="true"` e sem nome acessível. Passa a ser o ícone de toda mensagem com ícone: o `Alert`, o `Toast` (`sucesso`), o erro de campo do `FormField`, do `Input` e dos componentes de data (`erro`), os avisos imediatos da senha (`erro`, no lugar do antigo "!") e o balão de senha vazada (`alerta`). O `svg` leva `data-icone` com o valor do `tipo` (`data-icone="erro"`, `"alerta"`, `"informativo"` ou `"sucesso"`): é por ele que os testes reconhecem o desenho (Fase 7, `test-writer`). Continua exportado por `Input.jsx`; a dica neutra continua sem ícone. |
| `Button` | `variant` (padrão `primary`; também `secondary` e, desde a fatia 3, `danger`), `type` (padrão `button`), `children`, **`carregando`** (novo; booleano, padrão falso); o resto vai para o `button` | com `carregando`: `disabled`, `aria-busy="true"` e um indicador visual de carregamento feito no CSS; o texto não muda, e o nome acessível continua o mesmo. Sem `carregando`: o atributo `aria-busy` não existe, e `disabled` só vale se for passado. **Fase 7, `/gate` (RNF-09 / CA-6, F7-17):** com `carregando`, o botão **não** recebe `disabled`: recebe `aria-disabled="true"` e `aria-busy="true"`, continua focável (o foco não cai no `body` durante o envio) e o clique, ou o `Enter`, é ignorado pelo próprio componente, sem chamar o `onClick` nem enviar o formulário; os dois atributos saem quando `carregando` volta a falso. Props sem mudança. **Fatia 3 (decisão do usuário em 2026-12-03; só apresentação):** `variant="danger"` é o estilo da ação destrutiva, uma classe a mais no CSS do componente, com o contraste do RNF-02; não muda comportamento, atributo nem nome acessível, e a ação continua dita no texto do botão ("Remover categoria"), nunca só pela cor | o envio de `LoginPage` e de `CadastroCidadaoPage`; todo botão que envia formulário à API; desde a fatia 2, o "Tentar de novo" da saída que falhou, no `Navbar` (RF-04 / CA-12); `danger`: o "Remover categoria" da janela de remover da `AdminCategoriasPage` (RF-09 / CA-6) | RNF-09 / CA-2; RF-09 / CA-6; desde a Fase 7, RNF-09 / CA-6 (`carregando` sem `disabled`: ver [o que a Fase 7 acrescentou](#o-que-a-fase-7-verificação-acrescentou)) |
| `FormField` | `id`, `label`, `dica`, `erro`, `type` (padrão `text`), **`obrigatorio`** (novo; booleano, padrão falso), `aviso`, `sucesso`, **`balao`** (PS-16; texto, opcional), **`contagem`** (fatia 3, rodada 2 do `/gate`; função que recebe o valor e devolve o número que o contador de `limite` mostra; sem ela, conta o valor aparado); o resto vai para o `Input` | rótulo associado ao campo; `dica` e `erro` ligados a ele por `aria-describedby`, e `aria-invalid` quando há `erro` (RNF-02). **Novo, com `obrigatorio`:** o rótulo ganha, depois do texto, um `span` com `aria-hidden="true"` e o texto "(obrigatório)", e o campo recebe `aria-required="true"`. Sem `obrigatorio`, nenhum dos dois. **PR de senhas, prop `aviso`** (texto, opcional): a mensagem que acompanha a digitação, sem esperar o envio, em um elemento com `aria-live="polite"` que existe sempre (vazio sem aviso), para o leitor de tela anunciar a mudança sem interromper; ligado ao campo por `aria-describedby`; não liga `aria-invalid`. Com `erro`, o `aviso` não aparece, para a mesma mensagem não se repetir. **Teste do PR de senhas:** o `aviso` aparece com o `IconeDoAviso` de alerta e a cor de alerta, com aparência diferente da `dica`; com a prop nova **`sucesso`** (booleano, padrão falso), o mesmo `aviso` aparece com ícone e cor de sucesso. O estado vem também pelo ícone e pelo texto, não só pela cor. **Consulta na pausa (PS-16), prop `balao`** (texto, opcional): logo abaixo do campo, depois do `erro` e do `aviso` do próprio campo, uma região com `aria-live="polite"` e id `{id}-balao` que existe sempre (vazia e sem ocupar espaço quando não há texto, como a do `aviso`); com texto, ela mostra o balão: a seta para cima, apontando o campo (desenho do CSS, sem texto), o `IconeDoAviso` de alerta e o texto, com a cor de alerta, sempre visível (não depende de passar o mouse nem do foco), no fluxo da página, sem posição absoluta ou fixa, sem se sobrepor ao campo nem ao que vem abaixo em 360, 768 e 1280 px. Com texto, o id da região entra no `aria-describedby` do campo, depois de `dica`, `erro` e `aviso`; sem texto, não entra. Não liga `aria-invalid` e não depende de `erro` | os formulários de `LoginPage` e de `CadastroCidadaoPage`; todo formulário; `aviso`: "Senha" e "Confirmar senha" dos cadastros, "Senha" do login, os três campos da troca, a senha da exclusão e os dois campos de "Criar nova senha"; `sucesso`: "Confirmar senha" e "Confirmar nova senha", com "As senhas são iguais."; `balao`: o campo da senha nova das quatro telas que definem senha ("Senha" dos cadastros, "Nova senha" da troca e de "Criar nova senha"), com `AVISO_DE_SENHA_VAZADA` quando o `useConsultaDeVazamento` dá `vazada` verdadeiro | RNF-09 / CA-3; RNF-10 / CA-10; RNF-02; RF-01 / CA-9, CA-12, CA-16, CA-19; RF-05 / CA-10; RF-29 / CA-12; RS-02, RS-47 |
| `RegrasDaSenha` (PR de senhas) | `senha` (texto), **`dadosPessoais`** (teste do PR de senhas; lista de textos, padrão vazia), **`vazada`** (PS-16; booleano, padrão falso) | logo abaixo do campo onde a senha é **definida**. A lista de `itensDaRegra(senha)`: "Pelo menos 8 caracteres", "Uma letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo" e "Só letras sem acento, números e símbolos, sem espaços", sem ponto final, cada um marcado em tempo real a cada `senha` nova, cada um com ícone (`aria-hidden="true"`) e o estado em texto, "Atendido" ou "Pendente", nunca só por cor. **PR 4:** o item com `naoAtendido` verdadeiro mostra "Não atendido", com ícone de erro (um X, `aria-hidden="true"`, diferente do círculo de "Pendente") e a cor de erro, no lugar de "Pendente"; a nota continua limitada a 2 com ele. **Medidor (revisto no teste do PR de senhas):** com `senha` vazia, nem barra nem texto; desde o primeiro caractere, abaixo da lista, uma barra de 3 segmentos (`aria-hidden="true"`, com 3 filhos: os preenchidos à esquerda, todos com a mesma classe, e os vazios com outra) e, ao lado, `textoDaForca(nota)`, numa região `aria-live="polite"` sempre presente: 1 segmento com "fraca" (nota 0 a 2), 2 com "média" (3) e 3 com "forte" (4). Enquanto algum item de `itensDaRegra(senha)` estiver pendente, ou a senha tiver mais de 72 caracteres (o aviso de `avisoDaSenha`), a nota usada é no máximo 2 ("fraca"), para o medidor não contradizer a lista nem o aviso; enquanto o medidor não está pronto, ou se o carregamento falhar, a nota usada é 0 (1 segmento e "fraca"), e o formulário funciona. Abaixo da barra, na mesma região, `motivoDaForca(feedback, sequence)` quando a força mostrada não é "forte" e o medidor está pronto; se a senha contém, sem diferenciar maiúsculas, algum item de `dadosPessoais` com 3 caracteres ou mais, o componente passa `{ warning: "userInputs", suggestions: [] }` no lugar do `feedback` da biblioteca, que pode ter reconhecido o mesmo trecho como nome comum (RF-01 / CA-20). **Com `vazada` verdadeiro** (o balão de senha vazada na tela, PS-16), o motivo não aparece, qualquer que seja o retorno da biblioteca; a lista, a barra e o texto da força continuam iguais (RF-01 / CA-20). **O medidor é carregado só aqui** (opções do `ZxcvbnFactory` v4: sem `translations`, para o `feedback` trazer as chaves dos avisos e das sugestões, que `motivoDaForca` traduz; `graphs` = `adjacencyGraphs` do comum; `dictionary` com o comum, o inglês, o pt-br e um dicionário a mais com as palavras do pt-br sem acento; a nota e o retorno vêm de `check(senha, dadosPessoais)`, com `score` e `feedback`): ao montar, o componente faz `import()` de `@zxcvbn-ts/core`, `@zxcvbn-ts/language-common`, `@zxcvbn-ts/language-en` e `@zxcvbn-ts/language-pt-br`, uma vez por carga da página; quando chegam, deriva das listas do dicionário pt-br, na mesma ordem, uma lista única com todas as palavras sem acento e sem repetição (`normalize('NFD')` sem as marcas de acento: "fácil" vira `facil` com a posição de "fácil"), sem pacote nem arquivo novo (PS-14), e passa a calcular a nota a cada `senha` ou `dadosPessoais` novos. Nenhum pacote que faça requisição (como `@zxcvbn-ts/matcher-pwned`); nenhuma chamada de rede além do `import()` dos arquivos do próprio site. Não decide nada: não aceita nem recusa senha, e não chama a API | `CadastroCidadaoPage`, `CadastroOrganizacaoPage` (fatia 2), `MeusDadosPage` ("Nova senha") e `NovaSenhaPage` (fatia 6, sem `dadosPessoais`), as quatro com `vazada` do `useConsultaDeVazamento`; nunca `LoginPage` nem `HomePage` | RF-01 / CA-15, CA-18, CA-20; RF-03 / CA-8; RF-05 / CA-9; RF-29 / CA-11; RS-46; [ADR-032](../decisoes/ADR-032-medidor-de-forca-da-senha.md) |

A aparência não é contrato de classe: cursor, retorno em hover, foco e clique (RNF-09 / CA-4),
área de toque de 44 por 44 px, inclusive a do botão de mostrar senha (RNF-01), contraste e
movimento reduzido (RNF-02) ficam no CSS de cada componente e em `styles/`, como descreve
[`05-arquitetura.md`](../05-arquitetura.md#frontend), e são conferidos na Fase 6. A confirmação
antes de ação destrutiva (regra 6 do RNF-09) é a janela de confirmação (`Modal`) já desenhada em
UC-24 (RF-22) e em UC-08 (RF-27), nas fatias 5 e 6.

O que o RNF-10 (base de usabilidade, PR 4) fixa nos componentes. Nenhuma destas regras chama a
API; por isso não têm diagrama de sequência, e os testes de componente e de página estão na
[matriz](../06-rastreabilidade.md#regras-de-interface).

| Componente | O que muda | Critério | Onde |
|---|---|---|---|
| `Navbar` | o menu passa a ter **exatamente** os itens da tabela do RNF-10 / CA-1 para o perfil, cada um entrando na fatia indicada lá; "Sobre o nome" sai do cabeçalho e fica só no rodapé. Abaixo de 768 px, os itens ficam atrás do botão "Menu", com `aria-expanded`; o menu aberto fecha com `Esc`, ao escolher um item e, desde o portão de qualidade do PR 4, ao tocar ou clicar fora dele (fora do menu e do botão "Menu"; o toque dentro dele não o fecha). Enquanto `carregando` do `SessaoProvider` é verdadeiro, a marca e o slogan aparecem com a altura final e os itens do perfil, inclusive "Entrar", não aparecem. Ao escolher "Sair", navega para `/` com `state.mensagem` "Você saiu da sua conta." e depois chama `sair()` (nessa ordem, como hoje, para a rota protegida não levar ao login quando o usuário é esquecido; [UC-04](sequencia/UC-04-sair.md)). **Fatia 2 (portão de qualidade):** a navegação é `navigate("/", { state: { mensagem: "Você saiu da sua conta.", focarTitulo: true, saida: marca } })`, com `marca` única a cada pedido, e o `sair()` só é chamado quando a localização com `state.saida` igual à marca guardada aparece em `useLocation()`: com um formulário alterado na tela, o `AvisoDeSaida` barra a navegação, "Continuar preenchendo" não encerra a sessão nem chama a API, e "Sair sem salvar" segue a saída. O pedido de saída vale só para a mudança de localização seguinte. Sem método público novo. **Fatia 2 (RF-04 / CA-12, decisão do usuário em 2026-12-03):** se o `sair()` rejeitar (pedido sem resposta, 5xx ou 403), o `Navbar` guarda o estado `falha` (com a localização do pedido, `{ local }`) e mostra o `Alert` de erro "Não foi possível sair agora. Verifique sua conexão e tente de novo.", com o foco nele (`focus()` pelo `ref`, RNF-10 / CA-4), e, junto, o `Button` "Tentar de novo"; o menu do perfil continua na tela. "Tentar de novo" chama `sair()` de novo, sem navegar antes, com o botão em `carregando` (`disabled` e `aria-busy="true"`, RNF-09 / CA-2) até a resposta: se rejeitar, o `Alert` continua e recebe o foco de novo; se resolver, o `Navbar` tira o `Alert` e chama `navigate("/", { replace: true, state: { mensagem: "Você saiu da sua conta.", focarTitulo: true } })`, para o `Layout` pôr o foco no título da página inicial e a `HomePage` mostrar o `Toast`. Toda mudança de localização tira o `Alert`, sem chamar a API: a pessoa continua logada e pode escolher "Sair" de novo. O `Alert` não fecha sozinho. Sem método público, chave de estado da navegação nem chamada de API novos ([UC-04](sequencia/UC-04-sair.md), diagramas 1 e 2). **Cenários da fatia 2 (RF-04 / CA-5 e CA-12 revistos, decisão do usuário em 2026-12-03): o que vale hoje, no lugar dos dois trechos "Fatia 2" acima.** Ao escolher "Sair", o `Navbar` **não navega**: se `formularioAlterado` do `SessaoProvider` é verdadeiro, abre antes o `Modal` "Sair sem salvar? O que você preencheu será perdido.", com "Sair sem salvar" e "Continuar preenchendo" (este fecha a janela, sem pedido); senão, ou com "Sair sem salvar", chama `sair()`. Enquanto o pedido pende, o item mostra "Saindo...", com `disabled` e `aria-busy="true"`, e a tela não muda; a navegação para `/` é do `sair()`, depois do 204. Saíram a marca `state.saida`, o efeito que esperava a localização com ela e a navegação com `replace` do "Tentar de novo". Se o `sair()` rejeitar (rede, 20 s sem resposta, 5xx ou 403), "Saindo..." volta a "Sair" e o `Navbar` mostra o aviso fixo de erro "Sua conta continua aberta neste computador. Tente de novo ou peça ajuda a quem cuida do espaço. A sessão se encerra sozinha em até 30 minutos.", com o foco, e o `Button` "Tentar de novo", que segue o mesmo caminho do "Sair" (com `carregando` até a resposta). O estado `falha` passa a booleano, sem a localização: **o aviso continua visível quando a pessoa navega para outra tela**, e só sai quando o `sair()` resolve ou quando não há mais usuário na sessão (a sessão venceu e a tela foi para o login). O aviso não sugere fechar o navegador. **Ajustes de interface (2026-12-05):** a organização do menu e o botão "Menu" passam a seguir RNF-10 / CA-17, descrita na [tabela de componentes](#componentes-reutilizáveis) | RNF-10 / CA-1, CA-2, CA-4, CA-7, CA-16, CA-17; RF-04 / CA-5, CA-12; RNF-09 / CA-2; RF-28 / CA-6 | PR 4; o "Sair" pelo aviso de saída e a falha ao sair, na fatia 2; "Saindo..." e o aviso que persiste, nos cenários da fatia 2 |
| `Footer` | links "Sobre o nome" (já existe), "Ajuda" (PR 4), "Como funciona" (fatia 6) e "Indicadores" (fatia 4). **Busca ampliada (só apresentação):** ganha a prop `demonstracao` (booleano, padrão falso), que o `Layout` passa; com verdadeiro, monta o `LinhaDeSiteDeTeste`, a linha de site de teste (o texto é o de RNF-08 / CA-5), sem botão de fechar, sem receber o foco e sem região viva. Não chama a API | RNF-10 / CA-1, RF-32 / CA-1, RF-30 / CA-1; RNF-08 / CA-5, RS-56 | PR 4; fatias 4 e 6; a linha de site de teste, na busca ampliada |
| `Alert` | a mensagem de erro ou de sucesso é anunciada por leitor de tela (`role="alert"` no erro, `role="status"` no sucesso, como hoje) e pode receber o foco: tem `tabIndex="-1"` e repassa a prop `ref` ao elemento da mensagem, para a página chamar `focus()`. **Fatia 2 (RNF-10 / CA-15):** o componente não muda; o sucesso passageiro sai dele e vai para o `Toast`, e o `Alert` fica para os erros, os avisos que exigem ação e as mensagens que orientam o próximo passo (no login, "Conta criada. Entre para continuar." e "Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.") **Fase 7 (RNF-10 / CA-23; só apresentação):** a prop `tipo` ganha o valor `alerta` (pede atenção sem barrar: os avisos "Não sabemos se …" de RF-01 / CA-24 e RF-11 / CA-16), com `role="alert"`, como o erro, e, desde o `/gate` da fase, a superfície amarela com texto e ícone escuros do estado "Alerta" do padrão de mensagens do gov.br (texto em 4,5:1 e ícone em 3:1 sobre o amarelo), para não ser confundido com o erro; o ícone deixa de vir do CSS (`::before`) e passa a ser o `IconeDoAviso` do mesmo tipo, antes do texto (`erro`, `alerta`, `informativo` e `sucesso`). Os usos de "Não sabemos se …" passam de `tipo="erro"` a `tipo="alerta"`; os demais não mudam | RNF-10 / CA-4, CA-15, CA-23 | PR 4; o tipo `alerta` e o ícone, na Fase 7 |
| `ResumoDeErros` (novo na Fase 6; item 5 de [`cenarios/fase-6.md`](../cenarios/fase-6.md); só apresentação, sem diagrama de sequência) | **Props:** `ResumoDeErros({ campos, ref })`, exportado por padrão de `components/ResumoDeErros/ResumoDeErros.jsx`. `campos` é a lista, na ordem dos campos na tela, dos que têm erro **agora**, cada um `{ id, rotulo }`: `id` é o do elemento que recebe o foco (o campo; num grupo de data, o "Dia" dele, `dia`, `prazo-dia` ou `inicio-dia`; num grupo de caixas de seleção, a primeira caixa) e `rotulo` é o rótulo visível do campo, sem o "(opcional)" ("Nome", "E-mail", "Data de nascimento"; a caixa de aceite do cadastro entra como "Aviso de privacidade"); `ref` é repassado ao `Alert`, para a página chamar `focus()`. Com `campos` vazio, não desenha nada. Senão, desenha o [`Alert`](#componentes-reutilizáveis) de erro, que já tem `tabIndex="-1"`, com o texto "Corrija N campos para continuar." (N em algarismos, igual ao tamanho de `campos`, ou seja, os campos que têm erro agora; com um só, "Corrija 1 campo para continuar.") e uma lista (`<ul>`) com um link por item de `campos`, cujo texto é **só** o `rotulo`. O aviso **não** tem `role="alert"` nem `aria-live`: recebe `role="group"` e `aria-labelledby` apontando para o texto "Corrija N campos para continuar.", que é o nome acessível lido quando ele recebe o foco, com o contorno de foco visível (o `Alert` repassa ao elemento o que não é prop dele, e por isso não muda de contrato). Cada link é um `a` com `href="#{id}"` cujo clique é cancelado (`preventDefault`) e leva o foco ao elemento de `id` (`focus()`): não muda o endereço nem o histórico, e por isso não dispara a janela "Sair sem salvar?" do `AvisoDeSaida`. Nunca mostra a mensagem do erro nem o valor digitado: recebe só `id` e `rotulo`. Não guarda estado e não chama a API. **Quem monta é a página**, no início do próprio formulário, antes do primeiro campo, um por formulário: no envio recusado com dois ou mais campos com erro (os da tela e os do `campos` do 400 da API, que a página já junta no mesmo estado de erros), passa a desenhar o resumo e põe o foco nele, no lugar do primeiro campo; com um só, não há resumo e o foco vai para o campo, como antes. Quem decide **quando** o resumo aparece é a página, não o componente: ele só nasce no envio com dois ou mais, mas, enquanto a pessoa corrige, pode cair para um ("Corrija 1 campo para continuar."). **Contagem depois do envio (revista no `/gate` da Fase 6):** enquanto o resumo está na tela, a página passa em `campos` todo campo para o qual a validação do envio falha agora (inclusive o erro que aparece ao sair de um campo, a senha com regra pendente e a confirmação diferente) mais os erros do servidor ainda não corrigidos, na ordem da tela e sem mover o foco: um campo que passa a falhar entra na lista, e um que fica válido, ou cuja mensagem do servidor saiu, sai dela (antes, a lista só perdia itens). Quando a lista chega a zero, o resumo some e só volta no próximo envio: sair de um campo nunca o cria, nem de novo. Um novo envio refaz tudo (dois ou mais erros, resumo novo com o foco; um, nenhum resumo e o foco no campo; nenhum, nenhum resumo). Teste: `ResumoDeErros.test.jsx`. **Quem usa:** exatamente os formulários de RNF-10 / CA-21, um resumo por formulário, pelo hook `useResumoDeErros` (linha abaixo): `CadastroCidadaoPage`, `CadastroOrganizacaoPage`, `MinhaOrganizacaoPage`, `OportunidadeFormPage` (publicar e editar), `FormularioDaSenha` ("Trocar senha", dentro da própria seção de "Meus dados") e `NovaSenhaPage`. **Nunca** a categoria, a inscrição nem a denúncia (janela ou campo único), o `FormularioDosDados` (um só campo editável), a `LoginPage` nem a `EsqueciSenhaPage` (resposta única, RS-03 e RS-36), a `BuscaPage` nem as janelas (`Modal`) | RNF-10 / CA-21, CA-4; RS-03, RS-36 | Fase 6 |
| `useResumoDeErros` (hook novo na Fase 6; `src/useResumoDeErros.js`; só apresentação, sem diagrama de sequência) | Exportado por padrão de `useResumoDeErros.js`; não é componente, não desenha nada e não chama a API. É o que as páginas acima usam para decidir quando o `ResumoDeErros` aparece e o que ele lista, para a regra não se repetir em cada uma. **Assinatura:** `useResumoDeErros(erros, campos, validar)`. **Entrada:** a página passa os erros que tem na tela (`erros`, por chave de campo), os campos do formulário na ordem da tela (`campos`: de cada um, a chave do erro, o `id` do elemento que recebe o foco e o `rotulo`) e `validar`, a função sem argumentos que a própria página já usa no envio (a validação dos valores de agora, que devolve os erros por chave; a página a define uma vez e a usa nos dois lugares, para a regra não se repetir). O hook só chama `validar` enquanto o resumo está na tela. **Saída:** `{ ref, anunciar, resumo }`. `ref` vai ao `ResumoDeErros`. `anunciar(comErro)` é chamada pela página no envio recusado, com os erros desse envio (os da tela e os do `campos` do 400 da API): com dois ou mais campos com erro, o resumo passa a existir, recebe o foco e ela devolve `true`; com um só ou nenhum, não há resumo e ela devolve `false`, e a página põe o foco no campo, como antes. `resumo` é a lista `{ id, rotulo }` que a página entrega ao `ResumoDeErros` em `campos`: vazia até um envio com dois ou mais e, enquanto o resumo está na tela, todo campo, na ordem da tela, que tem erro na tela (os do servidor e os mostrados ao sair do campo) ou que `validar` recusa agora; quando chega a zero, fica vazia até o próximo envio. O estado do hook é só "o resumo está ativo" (`anunciar` o liga com dois ou mais erros e o desliga com menos; a lista chegar a zero o desliga), nunca a lista de chaves. Só o envio (`anunciar`) cria o resumo. Não guarda valor digitado nem mensagem de erro, só o que diz respeito ao próprio resumo. Sem teste próprio: é coberto pelos testes de RNF-10 / CA-21 das páginas que o usam | RNF-10 / CA-21, CA-4; RS-17 | Fase 6 |
| `Toast` (novo na fatia 2; decisão do usuário em 2026-12-03) | **Props:** `Toast({ aoFechar, children })`, exportado por padrão de `components/Toast/Toast.jsx`; `children` é a mensagem. Sem prop de duração nem de tipo: o tempo é calculado pelo texto (ver **Tempo**, adiante) e é sempre sucesso. Quem usa só o monta enquanto a mensagem deve aparecer e o desmonta no `aoFechar`. Renderiza três filhos: a mensagem, num elemento com `role="status"` e `aria-live="polite"`; um `button` com `type="button"` e `aria-label="Fechar aviso"`, fora desse elemento, para o rótulo do botão não ser lido junto com a mensagem; e, embaixo, a barra, com `aria-hidden="true"`, que diminui até sumir no tempo da contagem, por animação do CSS. **Foco:** não recebe o foco ao aparecer e não tem `tabIndex`. **Contagem:** ao montar, começa a contar o tempo calculado com um temporizador do JavaScript, nunca pelo fim da animação (`animationend`); no fim chama `aoFechar()`, uma vez só. A contagem e a barra pausam enquanto o mouse está sobre o aviso ou o foco está dentro dele (no botão), e continuam de onde pararam quando nenhum dos dois vale mais. "Fechar aviso" chama `aoFechar()` na hora. Ao desmontar, o temporizador é cancelado. **Movimento reduzido:** com `prefers-reduced-motion: reduce`, a barra não anima, pela regra global de `styles/global.css` (RNF-02), que o `Toast.module.css` não contraria (animação sem `!important`; o componente não lê `matchMedia` para isso), e o aviso fecha do mesmo jeito, no mesmo tempo. Não chama a API. Teste: `Toast.test.jsx`. Usado pela `HomePage`, pela `MinhaOrganizacaoPage` e pela `AdminOrganizacoesPage` (fatia 2) e por cada tela nova com sucesso passageiro, na sua fatia; as cores são do CSS. **Cenários da fatia 2 (decisão do usuário em 2026-12-03, itens 10 e 18; só apresentação):** **Tempo:** 2 segundos mais 1 segundo a cada 6 palavras (contadas pelos espaços, de forma proporcional), nunca menos de 3 nem mais de 6 segundos, e a barra no mesmo tempo ("Você saiu da sua conta.", 5 palavras, fica 3 s: aos 2,9 s continua e aos 3 s fecha; 18 palavras, 5 s; 30 palavras, 6 s). **Dois modos**, pela prop booleana `noLugar`: sem ela (resultado de navegação, "Você saiu da sua conta."), o aviso vai, por portal, para o contêiner de avisos do `Layout` (`AvisosContext`), logo abaixo do cabeçalho, alinhado à direita a partir de 768 px e com a largura total abaixo disso; ele sobrepõe o conteúdo sem deslocar a página, e a página abre espaço quando ali ele cobriria um controle; com `noLugar` (resultado de uma ação no meio de uma lista ou de um formulário: aprovar, rejeitar, salvar), é renderizado onde foi montado, junto da ação: logo abaixo da linha ou do cartão, ou do botão de salvar. Nunca cobre o menu, botões nem campos. **Anúncio:** a região `role="status"` existe na página desde que ela abre, vazia, e continua depois que o aviso some; só o texto entra nela e sai dela (técnica ARIA22). **"Fechar aviso"** fecha na hora e leva o foco ao título principal da tela. A posição é conferência manual nas três larguras, na Fase 6. **Fase 6 (item 8 de [`cenarios/fase-6.md`](../cenarios/fase-6.md); só apresentação, props sem mudança):** abaixo de 768 px, o aviso do topo (sem `noLugar`) nunca cobre o título principal (`h1`) da tela nem um controle: quando, logo abaixo do cabeçalho, ele cruzaria o título ou um controle, a página abre espaço para ele, e o espaço sai quando o aviso fecha (antes, só quando cobriria um controle, e ele cobria o título em 360 px). **Toque (revisto no `/gate` da Fase 6):** nos dois modos e em **qualquer largura**, a contagem e a barra pausam também quando a pessoa toca no aviso com o dedo ou com a caneta (`pointerdown` nele com `pointerType` `touch` ou `pen`) e voltam quando ela toca fora dele (`pointerdown` fora) ou quando o foco sai dele; o `pointerdown` do mouse não pausa por esse caminho (o mouse já pausa ao passar por cima), e a pausa pelo mouse e pelo foco continua. **Largura:** só para o espaço do aviso do topo o componente consulta a largura da tela, com `matchMedia('(max-width: 767px)')`: abaixo de 768 px, o `h1` entra, junto dos controles, na conferência de sobreposição que o aviso faz ao aparecer (a partir de 768 px, só os controles, como antes); quando há sobreposição, o contêiner de avisos do `Layout` passa a ocupar a altura do aviso, e a altura sai quando ele fecha. Para o movimento reduzido, continua sem ler `matchMedia`. A posição do aviso com `noLugar` não muda. Teste do componente, com relógio simulado: um `pointerdown` de toque no aviso a 1 s o mantém na tela aos 10 s, e um `pointerdown` de toque fora dele retoma a contagem; um `pointerdown` de mouse no aviso, sem o evento de o mouse entrar nele, não pausa; a posição em 360 px é teste no navegador | RNF-10 / CA-15, CA-4; RF-04 / CA-5; RF-08 / CA-28; RNF-02 | fatia 2; o título e o toque, na Fase 6 |
| `AvisoDeSaida` (novo) | prop `alterado` (booleano). Com `alterado` verdadeiro: bloqueia a navegação do roteador com `useBlocker`, **menos** a que leva `state.sessaoExpirada` verdadeiro (a ida forçada ao login, RF-06 / CA-8), e mostra o `Modal` "Sair sem salvar? O que você preencheu será perdido." com "Sair sem salvar" (`proceed()`, deixa a navegação seguir, sem chamar a API) e "Continuar preenchendo" (`reset()`, fecha e mantém os valores); e liga o aviso do próprio navegador ao fechar ou recarregar a aba (evento `beforeunload`). Com `alterado` falso, não bloqueia nada e não renderiza nada. Não chama a API. **Cenários da fatia 2 (RF-04 / CA-5 revisto):** num efeito, avisa o `SessaoProvider` com `marcarFormularioAlterado(alterado)`, e com `false` ao desmontar, para o `Navbar` perguntar "Sair sem salvar?" antes do pedido de saída; e deixa passar também a navegação com `state.saiu` verdadeiro, a que o `sair()` faz depois do 204, quando a sessão já acabou. No "Sair" do menu, a janela é a do `Navbar`, com os mesmos textos, e não a deste bloqueio ([UC-04](sequencia/UC-04-sair.md)). A página que o usa passa `alterado` falso antes de navegar depois de salvar com sucesso (no cadastro, a ida para `/entrar` depois do 201). Usado pela `CadastroCidadaoPage` (PR 4) e por cada formulário de RNF-10 / CA-7 na sua fatia | RNF-10 / CA-7, RF-06 / CA-8 | PR 4 |
| `CampoDataDeNascimento` (novo) | **Props (revistas no ajuste do usuário do PR 4):** `CampoDataDeNascimento({ dia, mes, ano, aoMudar, aoSairDoGrupo, erro })`: `dia`, `mes` e `ano` (textos); `aoMudar({ dia, mes, ano })`, que **substitui o `onChange`** e recebe sempre os três valores, com a parte alterada já limpa (assim a data colada inteira chega numa chamada só); `aoSairDoGrupo()`, chamada quando o foco sai do grupo; `erro` (texto, opcional). **Fase 7, `/gate` (RF-01 / CA-13):** a chamada passa a `aoMudar(data, colada)`: `data` continua `{ dia, mes, ano }`, e `colada` (booleano) é verdadeiro só quando a mudança vem da colagem aceita da data inteira (falso, ou ausente, na digitação), para a página conferir a data na hora ([`useFormularioDeConta`](#o-que-a-fase-7-verificação-acrescentou)). Um `fieldset` com a legenda "Data de nascimento", marcada como obrigatória como o rótulo do `FormField`, três campos rotulados "Dia", "Mês" e "Ano" (ids e `name` `dia`, `mes` e `ano`), cada um com `inputmode="numeric"`, `autocomplete` `bday-day`, `bday-month` e `bday-year` e `aria-required="true"`. **Destaque (revisto):** com `erro`, recebem `aria-invalid="true"` e a borda de erro só os campos vazios, se algum está vazio, ou os três, se nenhum está (o componente deduz pelos valores; as mensagens de parte vazia só aparecem com campo vazio). **Portão de qualidade do PR 4:** "Dia" e "Mês" aceitam só algarismos, até 2, e "Ano" só algarismos, até 4; ao digitar, o componente descarta o que não é algarismo e corta no tamanho antes de chamar `aoMudar` (digitar "1a€ 😀0" em "Dia" chega à página como `dia` "10"); ao colar, o texto só com algarismos é cortado no tamanho (colar "123" em "Dia" chega como `dia` "12"; "199005" em "Ano", como `ano` "1990"), e, desde a Fase 6, o texto colado com outros caracteres segue a regra da colagem, adiante (colar "1a2b3" em "Dia" ou "19a90x5" em "Ano", que até a Fase 6 davam "12" e "1990", hoje é recusado: nada é preenchido). **Ajuste do usuário (RF-01 / CA-13):** (1) quando uma mudança deixa "Dia" com 2 algarismos e antes ele tinha menos, o foco vai para "Mês" e o conteúdo dele fica selecionado (`focus()` e `select()`), para o que se digita substituí-lo; o mesmo de "Mês" para "Ano"; (2) `Backspace` (`onKeyDown`) num campo vazio leva o foco ao anterior ("Ano" → "Mês" → "Dia"), sem mudar valor; em "Dia", nada; (3) colar (`onPaste`), em qualquer dos três, a data inteira cancela a colagem padrão e chama `aoMudar` uma vez com os três valores, com o foco onde estava. **Fase 6 (item 2 de [`cenarios/fase-6.md`](../cenarios/fase-6.md); só apresentação, props sem mudança):** vale o texto que, sem os espaços das pontas, é **inteiro** um destes formatos, conferidos por expressão regular: os do PR 4, que continuam, dia, mês e ano, nessa ordem, com dia e mês de 1 ou 2 algarismos e ano de 4, separados por `/`, `-`, `.` ou espaço (um separador entre cada parte, qualquer dos quatro), e os 8 algarismos juntos (`ddmmaaaa`); e, **novo**, `aaaa-mm-dd` (4 algarismos, `-`, 2, `-`, 2). Dia e mês de 1 algarismo ganham zero à esquerda: `7/12/2000`, `07/12/2000`, `07-12-2000`, `07.12.2000`, `07 12 2000`, `07122000` e `2000-12-07` dão `{ dia: "07", mes: "12", ano: "2000" }`. Fora do `aaaa-mm-dd`, o dia vem sempre antes do mês, e o ano tem sempre 4 algarismos. **Faixas (`/gate` da Fase 6):** em qualquer formato, a colagem só é aceita com dia de 1 a 31, mês de 1 a 12 e ano de 1900 a 2100 (desde a Fase 7, aqui, qualquer ano de 4 algarismos, por `lerDataColada(texto, [0, 9999])`, e a página confere a idade na hora: [o que a Fase 7 acrescentou](#o-que-a-fase-7-verificação-acrescentou)); fora disso, nada é preenchido e aparece o aviso abaixo, mesmo com o texto só de algarismos (`20081202`, que seria dia 20, mês 08 e ano 1202, e `20270105`, que seria dia 20, mês 27 e ano 0105: sem as faixas, o `aaaammdd` colado era lido como `ddmmaaaa` e preenchia uma data absurda em silêncio). A leitura do texto colado é de `lerDataColada`, de `dataColada.js` (linha abaixo), comum ao `CampoDeDataEHora`. Texto colado **só com algarismos** que não é uma data inteira segue a regra do campo (colar `05` em "Mês" deixa "05"). Texto colado **com outros caracteres** que não é um desses formatos (`10/05/00`, `2000-5-10`, `2000/12/07`, `10 de maio de 2000`) tem a colagem cancelada, **não chama `aoMudar`** (nada é preenchido, nem o campo em que se colou) e faz o componente mostrar "Não entendemos a data colada. Digite o dia, o mês e o ano." na região `data-nascimento-erro`, no lugar do `erro`, com o mesmo ícone e estilo, anunciada pela mesma região; o aviso sai na próxima mudança em qualquer dos três campos (digitação ou colagem aceita). Nenhuma data é adivinhada: nem mês antes do dia, nem ano de 2 algarismos, nem `Date.parse`. Esse aviso é o **único estado** do componente (um `useState`): a página não o recebe nem o guarda. Até a Fase 6, não havia `aaaa-mm-dd` (colar `2000-05-10` deixava "20" em "Dia"), e o texto que não fechava data seguia a regra do campo, em silêncio; (4) o `onBlur` do `fieldset` chama `aoSairDoGrupo()` só quando o elemento que recebe o foco (`relatedTarget`) não está dentro do `fieldset`, inclusive quando é nulo (clique fora); ir de um campo do grupo a outro não chama. Quem decide se algo foi digitado é a página. Abaixo, a dica fixa "Só para confirmar que você tem 18 anos ou mais." e o `erro`, uma vez só, agora **no estilo do `aviso` do `FormField`**: `IconeDoAviso` e cor de alerta, numa região com id `data-nascimento-erro` e `aria-live="polite"` que existe sempre (vazia sem `erro`), começando com "Erro:" visualmente oculto (classe `.oculto` de `styles/efeitos.module.css`), como no `FormField`. **4ª rodada do portão (estilo, citado aqui porque muda o comportamento):** a região reserva a altura de uma linha mesmo vazia, para a mensagem que aparece ao sair do grupo não deslocar a caixa de aceite e o botão "Criar conta" abaixo (o clique que tirou o foco caía fora do botão e se perdia); a dica, e o `erro` quando há texto, ligados aos três campos por `aria-describedby`. Sem `type="date"`, sem calendário nativo. Não valida nem monta a data e não guarda estado, salvo, desde a Fase 6, o aviso da colagem não entendida (item 3): a mensagem da data é de `validarData` e quem a guarda é a página. Teste: `CampoDataDeNascimento.test.jsx`. Usado pela `CadastroCidadaoPage` (PR 4) e pela `CadastroOrganizacaoPage` (fatia 2) | RF-01 / CA-13, RF-03 / CA-8, RNF-10 / CA-9, CA-10 | PR 4 |
| `dataColada.js` (módulo novo na Fase 6; `src/dataColada.js`; só apresentação, sem diagrama de sequência) | A leitura da data colada, num lugar só, para o `CampoDataDeNascimento` e o `CampoDeDataEHora` seguirem a mesma regra; sem estado, sem componente e sem chamar a API. Três exportações com nome. **`lerDataColada(texto, anos = [1900, 2100])`** recebe o texto colado já sem os espaços das pontas e, opcional, a faixa de anos aceita (`[mínimo, máximo]`, de 1900 a 2100 se omitida), e devolve `{ dia, mes, ano }` (dia e mês com 2 algarismos, com zero à esquerda, e ano com 4) quando ele é **inteiro** um dos formatos aceitos (dia, mês e ano, nessa ordem, separados por `/`, `-`, `.` ou espaço; `ddmmaaaa`; `aaaa-mm-dd`) e está dentro das faixas (dia de 1 a 31, mês de 1 a 12, ano dentro de `anos`); senão, não devolve data (`null`). **Fase 7 (RF-01 / CA-13, F7-12):** o `CampoDataDeNascimento` passa `[0, 9999]`, para todo ano de 4 algarismos preencher os três campos e a página mostrar na hora a frase dos 120 anos ou a dos 18; o `CampoDeDataEHora` usa a faixa padrão. Lê só por expressão regular, sem `Date.parse`, e não adivinha nada (nem mês antes do dia, nem ano de 2 algarismos). Não confere se a data existe nem a idade (31/02/2000 é lido): isso é de `validarData`, na página. **`segueOCampo(texto)`** diz se o texto colado segue a regra do campo: só algarismos que não formam `ddmmaaaa` (assim `20081202` e `20270105` são recusados com a mensagem, e não cortados em silêncio); os dois componentes a usam para separar o que segue a regra do campo do que é recusado. **`NAO_ENTENDEMOS`** é o texto "Não entendemos a data colada. Digite o dia, o mês e o ano.", mostrado pelos dois componentes na colagem recusada. O horário colado (`hh:mm`, `14h30`) não é daqui: é do `CampoDeDataEHora`. Sem teste próprio: é coberto por `CampoDataDeNascimento.test.jsx` e `CampoDeDataEHora.test.jsx` | RF-01 / CA-13; RNF-10 / CA-11; RS-34 | Fase 6 |
| `Layout` (novo, em `App.jsx`) | o elemento da rota raiz do `createBrowserRouter`: o `SessaoProvider` envolve a `Navbar`, o `main` com o `<Outlet />` e o `Footer`. Quando a localização chega com `state.focarTitulo` verdadeiro (a `LoginPage` depois do 200 e, desde a fatia 2, o "Sair" do `Navbar`), põe o foco no `h1` do `main` (com `tabIndex="-1"`); sem `h1`, nada. As demais navegações não mexem no foco. Renderiza também o `<ScrollRestoration />` do React Router (achado da revisão de experiência do PR 4): cada tela nova abre no topo, e voltar e avançar no navegador devolvem a posição de antes; só funciona com roteador de dados, que o PR 4 já adota. **Publicação de teste (2026-12-05; decisão 6 dos cenários, PT-12 de `03-seguranca.md`):** chama `indicadorService.consultar()` ao montar e, enquanto não tiver uma resposta, de novo a cada mudança de rota; depois da primeira resposta, não chama mais. Com `demonstracao` verdadeiro na resposta, mostra em toda tela o aviso fixo "Site de demonstração: as oportunidades são fictícias."; com falso, ou sem resposta, não mostra nada, nem mensagem de erro. O aviso não tem botão de fechar e não recebe o foco; elemento, posição e estilo são de tela ([UC-12, diagrama 2](sequencia/UC-12-ver-indicadores.md#2-aviso-de-demonstração)). **Busca ampliada (2026-12-05; só apresentação): a faixa fixa do topo saiu**, com o elemento e a classe de estilo dela. A chamada a `indicadorService.consultar()` continua igual (quando chama, e o silêncio na falha), e o valor de `demonstracao` passa a ser entregue ao `Footer`, pela prop `demonstracao`, e às duas páginas de cadastro, que mostram a linha de site de teste (RNF-08 / CA-5). O valor chega às páginas de cadastro pelo `DemonstracaoContext`, exportado por `LinhaDeSiteDeTeste.jsx`: o `Layout` o fornece em volta do `<Outlet />`, como já faz com o `AvisosContext`, e o `CamposDaConta`, que as duas páginas usam, o lê; sem biblioteca nova. Nenhuma chamada nova | RNF-10 / CA-4; RNF-08 / CA-4, CA-5; RS-09, RS-27, RS-56 | PR 4; o aviso, na publicação de teste; a saída da faixa, na busca ampliada |
| `FormField` | a `dica` termina com ponto final; os atributos `autocomplete`, `inputmode` e `type` da tabela do RNF-10 / CA-9 são repassados ao `Input`. **RNF-10 / CA-13 (revisão de experiência do PR 4):** o `erro` passa a aparecer com o mesmo `IconeDoAviso` de alerta e o estilo do `aviso`, numa região com id `{id}-erro` e `aria-live="polite"` que existe sempre (vazia sem `erro`), para a mensagem mostrada ao sair do campo ser anunciada; o texto do erro começa com "Erro:" visualmente oculto (lido só pelo leitor de tela, por exemplo "Erro: O nome deve ter de 2 a 120 caracteres."), pela classe `.oculto`, que hoje só existe em `RegrasDaSenha.module.css` e passa a `styles/efeitos.module.css`, usada por `composes` no `RegrasDaSenha`, no `FormField` e no `CampoDataDeNascimento` (não há classe global de texto oculto); com texto, continua ligado por `aria-describedby` e com `aria-invalid="true"`, e o `aviso` continua cedendo o lugar a ele. O `onBlur` recebido segue para o `Input`, como hoje. Vale para todo formulário, também os que validam só no envio | RNF-10 / CA-9, CA-10, CA-13 | PR 4 |
| `Modal` (novo no PR 4) | **Props:** `Modal({ titulo, aoFechar, children })`, exportado por padrão de `components/Modal/Modal.jsx`. Quem usa só o monta enquanto ele deve aparecer. Renderiza um elemento com `role="dialog"`, `aria-modal="true"` e `tabIndex="-1"`, nomeado pelo `h2` com o `titulo` (`aria-labelledby`), seguido de `children`. Ao montar, guarda quem tinha o foco e põe o foco na janela; `Tab` e `Shift+Tab` circulam só entre os elementos focáveis dela (foco preso); `Esc` chama `aoFechar` (o mesmo que "cancelar") e não propaga; ao desmontar, devolve o foco a quem o tinha, se esse elemento ainda está na página. Não chama a API. É a janela "Sair sem salvar? O que você preencheu será perdido.", com "Sair sem salvar" e "Continuar preenchendo" (aberta pelo `AvisoDeSaida`, com `aoFechar` igual a `reset()`, e, desde os cenários da fatia 2, pelo `Navbar` no "Sair" do menu com formulário alterado, antes do pedido de saída), e as confirmações da regra 6 do RNF-09 (RF-08 / CA-9, RF-25 / CA-7, RF-31 / CA-10); desde a fatia 2, também a janela de aprovação de organização, com o formulário em `children` e sem prop nova (RF-08 / CA-19, [UC-26](sequencia/UC-26-aprovar-organizacao.md)). A janela "Sair sem salvar?" vem do bloqueio de navegação do React Router (`useBlocker`) e **não** bloqueia a navegação com `state.sessaoExpirada` (a ida forçada ao login, RF-06 / CA-8). O `useBlocker` só funciona com roteador de dados (conferido na documentação oficial da biblioteca): o PR 4 migra o `App` de `<BrowserRouter>` para `createBrowserRouter` + `RouterProvider`, do mesmo pacote `react-router`, sem biblioteca nova; o `SessaoProvider` (que chama `navigate` no 401), a `Navbar` e o `Footer` ficam dentro do `RouterProvider`, no elemento de layout da rota raiz, em que o `SessaoProvider` envolve a `Navbar`, o `<Outlet />` e o `Footer`. Só os testes que montam componente com `useBlocker` (páginas de formulário) passam a usar `createMemoryRouter` + `RouterProvider`; o `App` cria o roteador dentro do componente (`useState(() => createBrowserRouter(rotas))`) e o `App.test.jsx` continua como está; os demais continuam com `MemoryRouter` (conferir na documentação oficial da biblioteca). `useSearchParams` funciona nos dois modos. Teste: `Modal.test.jsx` | RNF-10 / CA-7, RNF-09, RNF-02, RF-06 / CA-8 | PR 4; cada confirmação na sua fatia |
| `Pagination` | props `pagina` e `totalPaginas` (os campos de `PaginaResponse`), `aoMudar(pagina)` e, desde a fatia 5, **`titulo`**: mostra "Página 1 de 2", "Anterior" e "Próxima", desabilitados nas pontas; não aparece com uma página só. **Fatia 5 (RNF-10 / CA-12 revisto pelo usuário em 2026-12-04, item 17 de [`cenarios/fatia-5.md`](../cenarios/fatia-5.md); só apresentação):** `titulo` é a referência (`ref`) do título da lista, que a página renderiza no topo dela, com `tabIndex="-1"` e com "Página N de M" no texto anunciado. Depois de "Próxima" ou "Anterior", quando a `pagina` nova chega, o componente leva o foco a esse título e rola a tela até ele, o início da lista; o texto "Página N de M" do próprio componente deixa de receber o foco. A troca de página feita pela tela (para a última que existe, ou para a anterior depois de remover) não move o foco. A correção é feita uma vez, no componente, e vale para as cinco listas: `BuscaPage`, `MinhasOportunidadesPage`, `AdminOrganizacoesPage`, `MinhasInscricoesPage` e `InscricoesOportunidadePage`. Antes da fatia 5: o foco ia para o texto "Página N de M" (`tabIndex="-1"`, com `focus({ preventScroll: true })`), e a página que o usa rolava até o topo da lista no `aoMudar`. Não guarda estado: a página que o usa grava `pagina` no endereço (`?pagina=`, contada a partir de 1) e passa o valor lido de lá; com `pagina` além de `totalPaginas` (e `totalPaginas` de pelo menos 1), a página troca `pagina` no endereço pela última, sem entrada nova no histórico, e a leitura normal do endereço pede a última página, sem chamada explícita a mais (UC-10) | RNF-10 / CA-12, RF-15 / CA-10 | fatia 2 (primeira lista paginada); a busca, na fatia 4 |
| Contador, destino do link, anúncio da lista e foco (cenários da fatia 2; **só apresentação**, sem sequência nem linha na matriz além do critério) | **Contador de caracteres:** "0 de 500 caracteres (mínimo 10)" na observação da aprovação e no motivo da rejeição e "0 de 1000 caracteres (mínimo 20)" na descrição da organização; conta o texto sem os espaços das pontas, fica na `dica` do `FormField` (ligado ao campo por `aria-describedby`), sem `aria-live`, e não impede digitar além do máximo. **Destino do link:** onde o `ADMIN` vê o link de uma organização (linha, cartão e janela de aprovação), o nome do servidor em destaque, em ASCII, lido com `new URL(link).hostname`, da plataforma, sem biblioteca, seguido do endereço completo e do aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site."; valor que não começa com `https://` não ganha link nem destaque. **Anúncio da lista:** a região `role="status"` que anuncia "Carregando..." anuncia o total ao terminar a carga ("3 organizações com status Pendente."). **Foco depois da decisão:** "Ver histórico" da organização, ou o título da lista quando ela saiu da lista. **Nome acessível dos botões da lista:** o rótulo visível mais o nome da organização. **Erro de carga:** o `ErroAoCarregar`, componente de apresentação que já existe, com a mensagem e "Tentar de novo" | RF-03 / CA-11; RF-08 / CA-19, CA-22, CA-26 a CA-29, CA-31; RS-21 | fatia 2 |
| Textos de lista fixa e datas | um módulo por regra, em `src/`: `textosDeLista.js`, com os textos de tela da tabela do RNF-10 / CA-6 em nove objetos constantes (oito até a fatia 2), código → texto, na ordem da tabela: `PUBLICO_PRIORITARIO`, `MODALIDADE`, `STATUS_ORGANIZACAO`, `STATUS_INSCRICAO`, `PERFIL`, `SITUACAO_USUARIO` (chaves `true` → "Ativo" e `false` → "Inativo"), `MOTIVO_DENUNCIA`, `SITUACAO_DENUNCIA` e, desde a fatia 2, `CONFERENCIA_APROVACAO` (`SITE_OU_REDE_SOCIAL` → "Site ou rede social conferido", `CONTATO` → "Contato confirmado", `DESCRICAO_COMPATIVEL` → "Descrição compatível com as categorias do Tsugira" e, desde os cenários da fatia 2, `NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO` → "Não se apresenta como órgão público", nessa ordem, que é a das caixas da janela de aprovação e a das conferências no histórico; RF-08 / CA-17, CA-19) (sem função: a tela lê `PERFIL[usuario.perfil]`, e filtros e formulários percorrem `Object.entries`); e `formatarData.js`, com `formatarData(valor)`, exportada por padrão, que recebe o texto da API e devolve "31/12/2026" para `2026-12-31` e "05/01/2027 às 14:00" para `2027-01-05T14:00` (com ou sem segundos), sem `Date` nem fuso, só recortando o texto; nenhuma tela escreve o código da enumeração nem a data em aaaa-mm-dd | RNF-10 / CA-5, CA-6 | `textosDeLista.js` no PR 4, como pede o RNF-10 / CA-6 (ainda sem tela que o use: a primeira é da fatia 2); `formatarData.js` na fatia 4, com a primeira tela que mostra data (RNF-10 / CA-5) |
| Estados de lista | "Carregando...", a mensagem de lista vazia do requisito e "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo", em toda página de lista | RNF-10 / CA-8 | cada lista na sua fatia |
| Título da aba | cada página renderiza o próprio `<title>`, que o React 19 leva ao `<head>`: sem biblioteca, sem componente e sem função nova. O texto é "Nome da tela · Tsugira", com o ponto médio (U+00B7) entre espaços e o nome igual ao título principal (`h1`) da tela, sem o ponto final ("Criar conta · Tsugira"; na `NaoEncontradaPage`, "Página não encontrada · Tsugira"). A `HomePage` renderiza o título de RF-28 / CA-1, só "Tsugira" (decisão do usuário em 2026-12-05; antes, "Tsugira — A reconstrução de uma sociedade mais justa."), e o `App` não atribui `document.title`: quem define o título é sempre a tela. O `frontend/index.html` tem `<title>Tsugira</title>`, que vale até o React carregar (mesma decisão; na fatia 2, o `<title>` estático tinha saído): o React 19 acrescenta o `<title>` da tela ao `<head>` sem tirar o estático e o põe antes dele, e a aba mostra o da tela; `frontend/src/indexHtml.test.js` confere que o arquivo tem um só `<title>`. Tela sem `h1` próprio tem nome fixo: no `ProtectedRoute`, "Carregando · Tsugira" enquanto mostra "Carregando..." e "Sem permissão · Tsugira" na tela de perfil sem permissão (desde a Fase 6, essa tela tem o `h1` "Sem permissão", que recebe o foco, e "Esta página é de outro tipo de conta." com o link "Ir para a página inicial", no lugar de "Você não tem permissão para acessar esta página."; a aba continua a mesma; RF-06 / CA-6); no marcador `emBreve` do `App.jsx` ("Esta área será liberada em breve."), "Em breve · Tsugira". **O título nunca leva prefixo de erro** (decisão do usuário em 2026-12-05, que substitui a de 2026-12-03, a do prefixo depois do envio recusado): em formulário, com o envio recusado por erro de campo, na tela ou no 400 da API, com o erro mostrado ao sair do campo ou com erro que não é de campo (o 401 do login), o título continua "Nome da tela · Tsugira" ("Criar conta · Tsugira"); o erro é anunciado pelo foco no campo e pela mensagem ligada a ele, que mantém o "Erro:" visualmente oculto do `FormField` (RNF-10 / CA-13). Nenhum componente recebe prop por causa do título. O filho do `<title>` é uma só string, um template literal, nunca texto e variável lado a lado | RNF-10 / CA-14, RF-28 / CA-1 | fatia 2 (as telas que já existem e as dela); cada tela nova na sua fatia; o título só "Tsugira", o `index.html` e o fim do prefixo, na publicação de teste |

### Regra da senha no frontend

O que o PR de senhas acrescenta para RS-02, RS-17 e RF-01 / CA-9, CA-12, CA-15, CA-16. Um único
módulo, `src/regraDaSenha.js`, como `destinoSeguro.js` e `formatarData.js`: funções puras, sem
estado, sem rede e sem biblioteca, com os mesmos textos e a mesma ordem do
`SenhaValidaValidator`. O `validarCadastro` (em `pages/CadastroCidadaoPage/validacao.js`) deixa de
ter a regra própria e passa a chamar `validarSenha`; a mensagem antiga "A senha é longa demais. Use
uma senha menor." sai do frontend. O medidor de força fica no componente `RegrasDaSenha` (tabela
de componentes, acima), e o bloqueio de copiar, recortar e, na confirmação, colar, no `Input`.
**Teste do PR de senhas:** sai `DICA_DA_SENHA`, que não tem mais uso (a dica em texto saiu de
toda tela que tem a lista: RF-01 / CA-9, RF-05 / CA-7, RF-29 / CA-10, RNF-10 / CA-10); entram
`avisoDaSenha`, que as páginas passam a usar no lugar de `avisoDeCaractere`, `dadosPessoais` e
`motivoDaForca`, e `textoDaForca` muda de escala.

| Peça | Contrato | Quem usa | Requisito |
|---|---|---|---|
| `avisoDeCaractere(senha)` | devolve a mensagem de caractere fora do conjunto (`!` a `~`) ou `undefined`, com a mesma regra de escolha do `SenhaValidaValidator`: espaço é `\p{White_Space}`; acento é a letra fora do ASCII cuja forma NFD (`normalize('NFD')`) começa por letra ASCII; outro caractere fora do conjunto dá "Use só letras sem acento, números e símbolos do teclado." Não altera o valor | `avisoDaSenha`, `validarSenha` e `itensDaRegra`, no próprio módulo; nenhuma página o chama direto desde o teste do PR de senhas | RF-01 / CA-16, RS-02 |
| `avisoDaSenha(senha)` (teste do PR de senhas) | o aviso imediato do campo: `avisoDeCaractere(senha)`; senão, com mais de 72 caracteres, "A senha pode ter até 72 caracteres."; senão `undefined`. Com caractere fora do conjunto e mais de 72 ao mesmo tempo, vale a mensagem do caractere. Não confere tamanho mínimo nem composição, e não altera nem corta o valor. É função à parte, e não parte de `avisoDeCaractere`, porque o item "Só letras sem acento, números e símbolos, sem espaços" de `itensDaRegra` não pode ficar pendente por tamanho | todo campo de senha, pela prop `aviso` e no envio: "Senha" dos cadastros, "Senha" do login, "Senha atual" e "Nova senha" da troca, a senha da exclusão e "Nova senha" de "Criar nova senha" | RF-01 / CA-9, CA-16, RF-04 / CA-9, RF-05 / CA-9, RF-27 / CA-8, RF-29 / CA-11, RS-02 |
| `validarSenha(senha)` | a regra inteira, para o envio: `avisoDeCaractere(senha)`; senão "A senha deve ter pelo menos 8 caracteres." (menos de 8); senão "A senha pode ter até 72 caracteres." (mais de 72); senão, faltando maiúscula (`A` a `Z`), minúscula (`a` a `z`), algarismo ou símbolo, "A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."; senão `undefined`. Conta caracteres, não bytes: depois da primeira regra, são iguais | `validarCadastro` (UC-01, UC-02); `MeusDadosPage` ("Nova senha"); `NovaSenhaPage`; desde a PS-16, o `useConsultaDeVazamento`, que só pede a consulta de senha vazada da senha sem mensagem (antes, as quatro páginas, ao sair do campo) | RF-01 / CA-7, CA-9, CA-15, RF-05 / CA-9, RF-29 / CA-11, RS-02, RS-17 |
| `itensDaRegra(senha)` | devolve os seis itens da lista, nesta ordem, cada um como `{ texto, atendido }`: "Pelo menos 8 caracteres" (8 ou mais caracteres; o limite de 72 não aparece), "Uma letra maiúscula" (algum caractere de `A` a `Z`), "Uma letra minúscula" (algum de `a` a `z`), "Um número" (algum de `0` a `9`), "Um símbolo" (algum caractere de `!` a `~` que não é letra nem algarismo) e "Só letras sem acento, números e símbolos, sem espaços" (`avisoDeCaractere` sem mensagem, e a senha não vazia). Letra acentuada não conta como maiúscula nem minúscula: com `TSUGIRá#2026`, "Uma letra minúscula" fica pendente. Senha vazia: os seis pendentes. **PR 4:** cada item passa a ser `{ texto, atendido, naoAtendido }`; `naoAtendido` é verdadeiro só no sexto item e só quando `avisoDeCaractere(senha)` dá mensagem (com `Tsugirá#2026a` e `TSUGIRá#2026`, verdadeiro; com a senha vazia, falso); nos outros cinco, sempre falso. `atendido` não muda | `RegrasDaSenha` | RF-01 / CA-15 |
| `textoDaForca(nota)` | **revisto no teste do PR de senhas:** 0, 1 ou 2: "Força da senha: fraca"; 3: "Força da senha: média"; 4: "Força da senha: forte" (antes, 0 ou 1 fraca, 2 média, 3 ou 4 forte) | `RegrasDaSenha` | RF-01 / CA-18 |
| `dadosPessoais(nome, email)` (teste do PR de senhas) | a lista que o medidor trata como palavras fracas: o nome sem os espaços das pontas, cada parte dele separada por espaço, o e-mail sem os espaços das pontas e a parte antes do `@`, nessa ordem, sem textos vazios. Com "Maria Souza" e `maria@exemplo.com`: `Maria Souza`, `Maria`, `Souza`, `maria@exemplo.com` e `maria`. Nome e e-mail vazios dão a lista vazia | `CadastroCidadaoPage` e `CadastroOrganizacaoPage` (os campos do formulário); `MeusDadosPage` (o nome e o e-mail da conta, do `SessaoProvider`) | RF-01 / CA-18, RF-03 / CA-8, RF-05 / CA-9 |
| `motivoDaForca(feedback, sequence)` (teste do PR de senhas) | recebe o `feedback` do `check` (`warning` e `suggestions`, com as chaves da biblioteca) e devolve o texto de tela da tabela de RF-01 / CA-20: o do aviso, quando há `warning`; sem ele e com sugestões, olha a `sequence` do `check` (lista de trechos, cada um com `pattern` e, nos de dicionário, `dictionaryName`; padrão vazia): trecho de dicionário `passwords-*` → o texto do aviso `common`; outro trecho de dicionário → o da sugestão `anotherWord`; nenhum → o da primeira sugestão que não seja `anotherWord` e, sem ela, "Essa senha é curta e fácil de adivinhar."; sem aviso nem sugestão, ou com chave fora da tabela, `undefined`. Aviso e sugestão têm tabelas separadas, porque `sequences`, `recentYears` e `dates` existem nas duas com textos diferentes. Quem decide se o motivo aparece (força "fraca" ou "média", medidor pronto) é o `RegrasDaSenha` | `RegrasDaSenha` | RF-01 / CA-20 |
| `conferirConfirmacao(senha, confirmacao)` | no envio: "Confirme a senha." (confirmação vazia), "As senhas ainda não são iguais." (diferente) ou `undefined` | `CadastroCidadaoPage`, `CadastroOrganizacaoPage`, `MeusDadosPage`, `NovaSenhaPage` | RF-01 / CA-12, RF-03 / CA-8, RF-05 / CA-7, RF-29 / CA-6 |
| `avisoDaConfirmacao(senha, confirmacao, conferida)` | enquanto digita: `undefined` com a confirmação vazia ou com `conferida` falso e menos caracteres que a senha; senão "As senhas são iguais." ou "As senhas ainda não são iguais.". `conferida` é estado da página: passa a verdadeiro quando a pessoa sai do campo **com valor** (desde a 4ª rodada do portão do PR 4, RNF-10 / CA-13: o `onBlur` da `CadastroCidadaoPage` só chama `setConfirmacaoConferida(true)` se a confirmação não está vazia) ou quando a confirmação chega ao tamanho da senha, e não volta a falso | as mesmas quatro páginas | RF-01 / CA-12 |
| `AVISO_DE_SENHA_VAZADA` (PS-16) | constante de texto: "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra." Fica aqui, com os demais textos da senha, porque as quatro telas a passam ao `balao` do `FormField`; antes, o texto estava escrito na `CadastroCidadaoPage` | as mesmas quatro páginas, com `vazada` do `useConsultaDeVazamento` | RF-01 / CA-19, RF-05 / CA-10, RF-29 / CA-12, RS-47 |

O aviso de senha igual à atual, na troca (RF-05 / CA-10), é uma comparação da própria
`MeusDadosPage` entre "Nova senha" e "Senha atual", feita só quando "Nova senha" não tem o aviso de
`avisoDaSenha`; não é função do módulo, porque só uma tela o usa. A consulta de senha vazada
(`authService.consultarVazamento`) é do hook `useConsultaDeVazamento`
([abaixo](#consulta-de-senha-vazada-no-frontend)), não do módulo: o módulo não faz rede nem guarda
estado. Nenhuma peça desta seção guarda a senha fora do estado do formulário nem a escreve no
`console` (RS-07, RS-33, RS-46).

Conferir na documentação oficial da biblioteca antes do código: a forma de configurar o
dicionário em português e de obter a nota (`score`) no `@zxcvbn-ts/core`, e as versões dos três
pacotes, fixadas em [`05-arquitetura.md`](../05-arquitetura.md#versões-fixadas) na instalação.
Depois do teste do PR de senhas, também: o segundo parâmetro de `check` (a lista de dados do
usuário), as chaves que o `feedback` devolve quando o `ZxcvbnFactory` é criado sem `translations`,
o nome e a forma do dicionário de `@zxcvbn-ts/language-en` e a versão dele, fixada na instalação.

### Consulta de senha vazada no frontend

O que a consulta na pausa (PS-16, decisão do usuário no PR de senhas, 2026-12-02) acrescenta para
RF-01 / CA-19, RF-03, RF-05 / CA-10, RF-29 / CA-12, RS-46 e RS-47. Um único hook, em
`src/useConsultaDeVazamento.js`, no mesmo nível do `SessaoProvider.jsx` (que exporta o
`useSessao`), porque não é componente nem tela e é usado por quatro páginas. Sem biblioteca nova:
`setTimeout`, `clearTimeout` e `Map` são do navegador, e `useRef`, `useState` e `useEffect`, do
React. O percurso está no [UC-01, diagrama 3](sequencia/UC-01-cadastrar-cidadao.md#diagrama-3--consulta-de-senha-vazada-na-pausa-e-ao-sair-de-senha),
e os testes comprovam o hook pela tela, sem teste próprio (RS-47, testes (a) a (i)).

| Peça | Contrato | Quem usa | Requisito |
|---|---|---|---|
| `useConsultaDeVazamento(senha)` | exportado por padrão. Recebe a senha do campo a cada desenho e devolve `{ vazada, consultarAoSair }`. **Memória** (PS-17): `resultados` = `useRef(new Map())`, senha → vazada (booleano), só com as respostas 200 da operação; `tentativas` = `useRef(new Map())`, senha → número de consultas enviadas; `pendentes` = `useRef(new Set())`, as senhas com consulta esperando resposta. Os três são criados dentro do hook a cada montagem, nunca em variável de módulo, contexto, `localStorage`, `sessionStorage`, endereço, log nem `console`; somem quando a tela é desmontada; sem limite de tamanho. **Consultar uma senha:** só se `validarSenha(senha)` não dá mensagem, a senha não tem entrada em `resultados`, não está em `pendentes` e tem menos de 2 em `tentativas`; então a põe em `pendentes` e soma 1 em `tentativas` **antes** de chamar `authService.consultarVazamento({ senha })`, de modo que a consulta pendente nunca é repetida em paralelo. **Resposta:** tira a senha de `pendentes` e grava o `vazada` recebido em `resultados`; com `{ vazada: true }`, atualiza também um estado interno, só para a página redesenhar. **Falha** (a promessa rejeitada: 400, 403, 500, falha de rede e o 503 do Pwned Passwords fora do ar, RS-47): tira a senha de `pendentes`, sem gravar em `resultados` e sem mensagem; com 1 tentativa, a mesma senha pode ser consultada mais uma vez, na próxima chamada de `consultarAoSair` ou no próximo disparo do temporizador com ela no campo; com 2, não é mais consultada enquanto a tela está montada (antes da PS-17, a falha contava como consultada). A resposta ou a falha que chega com a tela desmontada é ignorada (nada é redesenhado nem dá erro). **Temporizador:** um efeito que depende só de `senha` faz `setTimeout` de 500 ms para consultar a senha e, na limpeza, `clearTimeout`: cada alteração da senha recomeça a contagem, alterar outro campo não a recomeça, e desmontar a tela cancela a contagem pendente | `CadastroCidadaoPage` (PR de senhas), `CadastroOrganizacaoPage` (fatia 2), `MeusDadosPage` ("Nova senha") e `NovaSenhaPage` (fatia 6), com a senha nova; nunca a "Senha atual" nem o login | RF-01 / CA-19, RF-03, RF-05 / CA-10, RF-29 / CA-12, RS-46, RS-47 |
| `vazada` (retorno) | booleano: `true` só se `resultados` tem `true` para a `senha` recebida neste desenho. Por isso a resposta de uma senha que já saiu do campo vai para `resultados` e não muda a tela, e voltar a uma senha com resultado mostra o resultado guardado, sem nova chamada | a página: `balao={vazada ? AVISO_DE_SENHA_VAZADA : undefined}` no `FormField` e `vazada` no `RegrasDaSenha` | RF-01 / CA-19, CA-20, RS-47 |
| `consultarAoSair()` (retorno) | sem parâmetro e sem retorno: consulta, na hora, a senha recebida neste desenho, com as mesmas condições (dentro da regra, sem resultado, fora de `pendentes` e com menos de 2 tentativas); o temporizador continua e, ao disparar, não chama se a consulta da saída espera resposta ou já respondeu, e, se ela já falhou, faz a nova tentativa | a página, no `onBlur` do campo da senha nova | RF-01 / CA-19, RS-47 |

### Regra do link no frontend

O que a fatia 2 acrescenta para o [RS-21](../03-seguranca.md#rs-21) revisto, RF-03 / CA-3 e
RF-11 / CA-5 (decisão do usuário em 2026-12-03,
[ADR-034](../decisoes/ADR-034-link-completado-na-tela.md)). Um único módulo, `src/link.js`, como
`destinoSeguro.js` e `regraDaSenha.js`: duas funções puras, sem estado, sem rede e sem biblioteca,
com as mesmas mensagens do [`LinkValidoValidator`](#segurança-inicialização-e-erros). A
completação é ajuda de uso, nunca a validação: quem decide é o servidor, que não completa nada.

| Peça | Contrato | Quem usa | Requisito |
|---|---|---|---|
| `completarLink(valor)` | exportação nomeada; recebe o texto do campo e devolve um texto. Devolve `https://` seguido do `valor` quando ele **não contém `:`** (sem `:` não há esquema, LK-1), não tem espaço e, no nome de servidor, que é o trecho antes da primeira `/`, tem ponto e não tem `@` (LK-4): `exemplo.org` → `https://exemplo.org`, `www.exemplo.org` → `https://www.exemplo.org`, `exemplo.org/curso` → `https://exemplo.org/curso`. Em qualquer outro caso devolve o `valor` como veio: texto vazio, `exemplo` (sem ponto), `//exemplo.org` (nome de servidor vazio), `meu site.org` (espaço), `maria@exemplo.org` (um e-mail, com `@` antes da primeira `/`), `exemplo.org:8443`, `http://exemplo.org`, `javascript:alert(1)`, `data:text/html,x` e o que já começa com `https://`. Não troca `http://` por `https://`, não apara, não apaga nem corrige caractere | `CadastroOrganizacaoPage` e `MinhaOrganizacaoPage` (fatia 2); `OportunidadeFormPage` (fatia 4) | RS-21, RF-03 / CA-3, RF-11 / CA-5 |
| `validarLink(valor)` | exportação nomeada; a regra do servidor, na tela (RS-17). Recebe o valor **já completado** e devolve a mensagem ou `undefined`. Texto vazio: `undefined` (o campo é opcional). Começa com `http://`: "Endereços com http:// não são aceitos. Use um que comece com https://.", mesmo que tenha outro defeito (LK-3). Senão, quando não começa com `https://` (comparado como está escrito, LK-2), tem espaço, tem mais de 255 caracteres, não tem nome de servidor (o navegador não consegue ler o endereço com `new URL(valor)`, como em `https://` e em `https://javascript:alert(1)`) ou tem `@` antes da primeira `/` depois de `https://` (LK-4, decisão do usuário em 2026-12-03: `https://www.gov.br@site-falso.example`; o `new URL` lê esse endereço sem erro, por isso a conferência do `@` é no texto, no trecho entre `https://` e a primeira `/` seguinte ou, sem ela, o fim; depois dessa `/` o `@` é aceito, como em `https://exemplo.org/contato?email=a@b`; `maria@exemplo.org`, que o `completarLink` não completa, cai aqui por não começar com `https://`), ou não passa no que o `java.net.URI` do servidor recusa (gate da fatia 2): nome de servidor só com letras sem acento, números, `.` e `-`, sem rótulo vazio nem rótulo que começa ou termina com `-`, e, quando tem ponto, com o último rótulo começando por letra (`https://1.2.3` é recusado), exceto um IPv4 completo (`https://1.2.3.4`), que o `java.net.URI` aceita; porta opcional; no resto, nenhum de `"<>\^`{|}`, nenhum `%` sem dois dígitos hexadecimais e no máximo um `#`; `[` e `]` só são recusados no caminho, não na consulta nem no fragmento (`?filtro[cidade]=pelotas` é aceito): "Digite um endereço válido, como https://exemplo.org." Senão, `undefined`. `URL` é do navegador: nenhuma biblioteca | as mesmas três páginas | RS-21, RS-17, RF-03 / CA-3, RF-11 / CA-5 |

Uso, igual nas três páginas. **Ao sair do campo do link** (`onBlur`), a página grava no estado
`completarLink(valores.link)`, e o campo passa a mostrar o valor completado; com texto no campo,
grava em `erros.link` o que `validarLink` devolver para esse valor (mensagem ou nada). **No
envio**, repete os dois passos antes de montar o corpo, porque a pessoa pode enviar sem sair do
campo: com mensagem, ela aparece junto ao campo, o foco vai para ele e a API não é chamada; sem
mensagem, o corpo leva o valor completado. Com `erros.link` na tela, cada mudança no campo o
recalcula com `validarLink(completarLink(valor))`, sem mexer no texto digitado (RNF-10 / CA-13). O
texto recusado fica como foi digitado, sem `https://` na frente. Se a API ainda assim responder
400 em `link` (a leitura do endereço pelo Java pode ser mais estrita que a do navegador), a
mensagem dela aparece no mesmo campo, como qualquer erro de campo. O percurso está desenhado em
[UC-02](sequencia/UC-02-cadastrar-organizacao.md), e UC-14, UC-15 e UC-17 o repetem; os testes são
os do RS-21, nas páginas, sem arquivo de teste próprio do módulo (como o `destinoSeguro.js`).

## O que o planejamento das lacunas acrescentou

Resumo do que entrou neste documento em 2026-12-02, no PR de planejamento das lacunas, e a fatia
que implementa cada parte. Nada daqui existe no código ainda.

| O que | Classes, métodos e campos | Requisito | Onde |
|---|---|---|---|
| Confirmar senha | nenhum: é conferência da tela, e os DTOs não mudam | RF-01 / CA-12, RF-03 / CA-8, RF-05 / CA-7, P-17 | PR de senhas; fatias 2 e 6 |
| Mensagens novas | senha longa: "A senha pode ter até 72 caracteres." (construída no PR de senhas, que reescreve o validador; ver a pergunta em aberto em [`06-rastreabilidade.md`](../06-rastreabilidade.md#o-que-o-pr-de-senhas-mudou-nos-diagramas)); login: "E-mail ou senha incorretos. Confira os dados e tente de novo." | RF-01 / CA-7, RF-04 / CA-2, RS-02, RS-03 | PR de senhas (senha longa); PR 4 (login) |
| Sessão expirada e volta à origem | `apiClient.aoReceber401`, `state.sessaoExpirada` (era `SessaoProvider.sessaoExpirada` até o portão de qualidade do PR 4), `SessaoProvider.temRascunho`, `SessaoProvider.esquecer`, `destinoSeguro`, `state.destino` no `ProtectedRoute` e na `LoginPage`, `NaoEncontradaPage` | RF-04 / CA-8, RF-06 / CA-7, RS-43, RNF-10 | PR 4; `esquecer`, na fatia 6 (revisto no PR 4: só a `NovaSenhaPage` o chama) |
| Local e início | `Oportunidade.local`, `Oportunidade.inicio`; os mesmos campos em `OportunidadeRequest`, `OportunidadeResponse` e `OportunidadeDetalheResponse` | RF-11 / CA-7, CA-8; RF-13; RF-15 / CA-6; RF-16 / CA-1 | fatia 4 |
| ~~Sugestões de cidade~~ (**saíram do contrato na busca ampliada**, 2026-12-05) | `OportunidadeController.sugerirCidades`, `OportunidadeService.sugerirCidades`, `OportunidadeRepository.sugerirCidades`, `oportunidadeService.sugerirCidades`; endpoint `GET /api/oportunidades/cidades` | RF-15 / CA-8 | fatia 4; apagadas na busca ampliada |
| Próximo passo da inscrição | `InscricaoResponse.oportunidadeInicio`, `oportunidadeLocal`, `oportunidadeModalidade` | RF-20 / CA-5 | fatia 5 |
| Redefinição de senha | `RedefinicaoSenha`, `RedefinicaoSenhaRepository`, `RedefinicaoSenhaService`, `LinkRedefinicaoService`, `LimiteRedefinicaoService`, `EmailSender`, `ConsoleEmailSender`, `SmtpEmailSender`, `PedidoRedefinicaoRequest`, `RedefinicaoSenhaRequest`, `AuthController.pedirRedefinicao`, `AuthController.redefinirSenha`, o segundo construtor de `MuitasTentativasException`, `EsqueciSenhaPage`, `NovaSenhaPage`; endpoints `POST /api/auth/senha/pedido` e `POST /api/auth/senha/redefinicao` | RF-29, RS-36 a RS-42 | fatia 6 |
| Corte de sessões | `Usuario.senhaAlteradaEm`; conferência no `UsuarioJwtConverter`; `UsuarioService.alterarSenha` grava o corte, e `UsuarioController.alterarSenha` responde 200 com cookie novo | RS-40, RF-05 / CA-8 | fatia 6 |
| Como funciona | `ComoFuncionaPage`; link no `main` da `HomePage` | RF-30 | fatia 6 |
| Ajuda | `AjudaPage`, link "Ajuda" no `Footer`; `CONTATO_EMAIL` lido no build (`import.meta.env`) | RF-32, RS-27 | PR 4 |
| Rascunho na sessão vencida | `SessaoProvider.guardarRascunho`, `SessaoProvider.retomarRascunho`, `SessaoProvider.temRascunho` (a mensagem do login com rascunho), o descarte do rascunho em `SessaoProvider.entrar` quando entra outra conta, `state.sessaoExpirada`; "Sair sem salvar?" não bloqueia a ida forçada ao login | RF-06 / CA-8, RS-07 | PR 4; cada formulário na sua fatia |
| Página no endereço | `BuscaPage` e as listas paginadas com `?pagina=` (e os filtros, na busca), por `useSearchParams` | RF-15 / CA-10, RNF-10 / CA-12 | fatia 4; as listas das fatias 5 e 6 e a do RF-31 já nascem assim |
| Denúncia (desejável) | `Denuncia` (com `situacao`, `decisor` e `decididoEm`), `MotivoDenuncia`, `SituacaoDenuncia`, `DenunciaRequest`, `DecisaoDenunciaRequest`, `DenunciaResponse` (com `oportunidadeRemovida` e `organizacaoExcluiuConta`), `MinhaDenunciaResponse`, `DenunciaController` (com `buscarMinha`), `DenunciaService` (com `buscarMinha`), `DenunciaRepository` (com `decidirSePendente` e `anonimizarDoUsuario`), `OportunidadeService.remover(Long id, Long usuarioId, LocalDateTime instante)`, `denunciaService` (com `buscarMinha`), `AdminDenunciasPage`; endpoints `POST /api/denuncias`, `GET /api/denuncias/minha`, `GET /api/denuncias` e `PUT /api/denuncias/{id}/situacao`; a remoção de oportunidade **pelo `ADMIN`** (UC-18) fecha as denúncias pendentes como `RETIRADA`; a remoção e a exclusão de conta pela organização não mudam denúncia (RS-45); a exclusão de conta de cidadão (UC-08) anonimiza as denúncias da pessoa | RF-31 (CA-1 a CA-3, CA-7 a CA-14), RS-44, RS-45 | depois da fatia 6 |

Assinaturas que **mudaram** em relação ao contrato da Fase 3: nenhuma. Mudou o comportamento de
`UsuarioController.alterarSenha` (200 com cookie novo no lugar de 204), de
`UsuarioService.alterarSenha` e `UsuarioService.excluirConta` (gravam o corte e apagam o pedido de
redefinição), de `UsuarioJwtConverter.convert` (confere o corte), de `OportunidadeService.criar` e
`atualizar` (conferem `local` e `inicio`) e do `apiClient` (resposta sem corpo e aviso de 401).
Se o RF-31 for construído, mudam também `OportunidadeService.remover`, que passa a fechar as
denúncias pendentes quando quem remove é o `ADMIN`, e `UsuarioService.excluirConta`, que passa a
anonimizar as denúncias do cidadão (para a organização, nenhuma denúncia muda, RS-45);
o `remover` que o controller chama, que desde a fatia 4 é
`remover(Long id, RemocaoOportunidadeRequest request, Long usuarioId)` (antes,
`remover(Long id, Long usuarioId)`), lê o relógio uma vez; a sobrecarga
`remover(Long id, Long usuarioId, LocalDateTime instante)`, do RF-31, segue adiada e tem a
assinatura revista quando ele for construído (CO-8). A consulta "já denunciou"
(`buscarMinha`, RF-31 / CA-2) é operação nova, a aprovar. Tudo o mais é acréscimo.

## O que o PR de senhas acrescentou

Resumo do que entrou neste documento em 2026-12-02, no PR de senhas (RS-01, RS-02, RS-03, RS-17,
RS-29 e RS-32 revistos; RS-46 e RS-47 novos; ADR-013 revisto; ADR-031 a ADR-033). Nenhum endpoint
entrou ou saiu, e nenhuma tabela do banco mudou, até o teste do usuário, que trouxe a consulta de
senha vazada ([subseção abaixo](#revisão-depois-do-teste-do-usuário)).

| O que | Classes, métodos e campos | Requisito | Onde |
|---|---|---|---|
| Regra da senha no backend | `SenhaValidaValidator.isValid` (conjunto `!` a `~`, 8 a 72 caracteres, letra maiúscula, letra minúscula, número e símbolo, quatro mensagens de caractere e três de regra, na ordem do RS-02); método novo `SenhaValidaValidator.conferivel(String senha) boolean`, estático | RF-01 / CA-7, CA-17, RS-02, RS-29 | PR de senhas |
| Senha existente: login e senha atual | `AuthService.login`, `UsuarioService.alterarSenha` e `UsuarioService.excluirConta` chamam `conferivel` antes do `matches`, no lugar da conferência de 72 bytes (mesma assinatura) | RF-04 / CA-9, CA-10, RF-05 / CA-9, RF-27 / CA-8, RS-03, RS-32 | PR de senhas (login); fatia 6 (troca e exclusão) |
| BCrypt de custo 12 | o bean `PasswordEncoder` do `SecurityConfig` (sem método novo) | RS-01, ADR-031 | PR de senhas |
| Regra da senha no frontend | `src/regraDaSenha.js`: `DICA_DA_SENHA`, `avisoDeCaractere`, `validarSenha`, `itensDaRegra`, `textoDaForca`, `conferirConfirmacao`, `avisoDaConfirmacao`; o `validarCadastro` passa a usar `validarSenha` | RF-01 / CA-9, CA-12, CA-15, CA-16, RS-02, RS-17 | PR de senhas; as outras telas, nas fatias 2 e 6 |
| Lista de regras e medidor | componente novo `RegrasDaSenha` (prop `senha`), com o `import()` dinâmico dos três pacotes `@zxcvbn-ts/*` | RF-01 / CA-15, CA-18, RS-46, ADR-032 | PR de senhas |
| Aviso junto ao campo | prop nova `aviso` no `FormField` | RF-01 / CA-12, CA-16, RF-04 / CA-9 | PR de senhas |
| Copiar e recortar | `Input` com `type="password"` cancela `copy` e `cut` (sem prop nova) | RNF-09 / CA-5, RS-46 | PR de senhas |
| Senha igual à anterior, na redefinição | DTO novo `RedefinicaoSenhaResponse(boolean senhaIgualAnterior)`; `AuthController.redefinirSenha` passa a devolver `ResponseEntity<RedefinicaoSenhaResponse>` e `RedefinicaoSenhaService.redefinirSenha`, `RedefinicaoSenhaResponse`; `state.aviso` da `NovaSenhaPage` para a `LoginPage` | RF-29 / CA-12, RS-47, PS-8 | fatia 6 |
| Senha igual à atual, na troca | comparação da `MeusDadosPage`, sem chamada nova | RF-05 / CA-10, RS-47 | fatia 6 |
| Senha vazada | **desenhado depois do teste do usuário** (subseção abaixo): a consulta é do backend, pedida pela tela na pausa da digitação e ao sair do campo da senha nova ([UC-01, diagrama 3](sequencia/UC-01-cadastrar-cidadao.md#diagrama-3--consulta-de-senha-vazada-na-pausa-e-ao-sair-de-senha)) | RF-01 / CA-19, RF-03 / CA-8, RF-05 / CA-10, RF-29 / CA-12, RS-47 | PR de senhas (cadastro de cidadão); 2; 6 |

Assinaturas que **mudaram**: `AuthController.redefinirSenha(RedefinicaoSenhaRequest request,
HttpServletRequest httpRequest)` passa de `ResponseEntity<Void>` a
`ResponseEntity<RedefinicaoSenhaResponse>`, e `RedefinicaoSenhaService.redefinirSenha(RedefinicaoSenhaRequest
request, String ip)` passa de `void` a `RedefinicaoSenhaResponse`; os dois são da fatia 6 e ainda
não existem no código. Entrou o método `SenhaValidaValidator.conferivel(String senha) boolean`.
Mudou o comportamento de `SenhaValidaValidator.isValid`, `AuthService.login`,
`UsuarioService.alterarSenha`, `UsuarioService.excluirConta` e do `apiClient` (o 200 da redefinição
tem corpo). Nenhum método de repository mudou.

Na aprovação do planejamento (2026-12-02), o usuário acrescentou à composição a letra maiúscula e
a letra minúscula, contadas só de `A` a `Z` e de `a` a `z`. Nenhuma assinatura mudou: mudaram a
quarta regra de `SenhaValidaValidator.isValid` e de `validarSenha` (mensagem "A senha deve ter
pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo."), o texto de
`DICA_DA_SENHA` ("Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e
símbolo.") e o `itensDaRegra`, que passou de três a seis itens. `conferivel` não mudou: login,
senha atual e exclusão continuam sem conferir composição.

### Revisão depois do teste do usuário

Em 2026-12-02, o usuário testou o PR de senhas e pediu mudanças, no mesmo PR (RF-01 / CA-9, CA-12,
CA-15 a CA-20, RF-04 / CA-9, RNF-09 / CA-5; RS-02, RS-09, RS-46, RS-47, RR-20; ADR-032 e ADR-033
revistos; PS-9 a PS-15). Entrou um endpoint, nenhuma tabela do banco mudou.

| O que | Classes, métodos e campos | Requisito | Onde |
|---|---|---|---|
| Consulta de senha vazada pelo backend | `AuthController.consultarVazamento(VazamentoSenhaRequest request) ResponseEntity<VazamentoSenhaResponse>`; `VazamentoSenhaService.consultarVazamento(VazamentoSenhaRequest request) VazamentoSenhaResponse`, com o `RestClient` do Spring (2 segundos, `Add-Padding: true`, endereço base em `tsugira.pwned-passwords.url`); `VazamentoSenhaRequest(String senha)`, com `@SenhaValida`; `VazamentoSenhaResponse(boolean vazada)`; endpoint `POST /api/auth/senha/vazamento`; o 13º par público do `SecurityConfig` | RF-01 / CA-19, RS-08, RS-09, RS-33, RS-47, ADR-033 | PR de senhas |
| Chamada da tela | `authService.consultarVazamento(dados)`, com `dados` igual a `{ senha }`; a `CadastroCidadaoPage` a chama no `onBlur` de "Senha" quando `validarSenha` não dá mensagem, guarda `senhaVazada` e descarta a resposta de senha que já mudou (**substituído na PS-16** pelo `useConsultaDeVazamento`: [subseção abaixo](#consulta-na-pausa-ps-16)) | RF-01 / CA-19, RS-46, RS-47 | PR de senhas; a mesma chamada nas fatias 2 e 6 |
| Aviso imediato de senha longa | `avisoDaSenha(senha)` em `src/regraDaSenha.js`, usado pelas páginas no lugar de `avisoDeCaractere` | RF-01 / CA-9, RF-04 / CA-9, RF-05 / CA-9, RF-27 / CA-8, RF-29 / CA-11, RS-02 | PR de senhas (cadastro e login); 2; 6 |
| Dica da senha | sai `DICA_DA_SENHA`; nenhum campo de senha recebe `dica` | RF-01 / CA-9, RF-05 / CA-7, RF-29 / CA-10, RNF-10 / CA-10 | PR de senhas |
| Medidor revisto | `RegrasDaSenha({ senha, dadosPessoais })`: barra de 3 segmentos com o texto ao lado, nota limitada a 2 com item pendente, 1 segmento e "fraca" enquanto carrega, quatro pacotes (entra `@zxcvbn-ts/language-en`), palavras do pt-br sem acento derivadas ao carregar, `check(senha, dadosPessoais)`; `textoDaForca(nota)` na escala 0 a 2, 3 e 4; `dadosPessoais(nome, email)` | RF-01 / CA-18, RS-46, ADR-032 | PR de senhas |
| Motivo da força | `motivoDaForca(feedback, sequence)` em `src/regraDaSenha.js`, com a tabela de RF-01 / CA-20; o medidor sem `translations` | RF-01 / CA-20 | PR de senhas |
| Colar só bloqueado na confirmação | prop nova `confirmacao` do `Input`: cancela `paste` e mostra "Digite a senha de novo para confirmar." | RF-01 / CA-12, RNF-09 / CA-5, RS-46 | PR de senhas |
| Avisos com ícone e cor | o `aviso` do `FormField` com ícone e cor de alerta; prop nova `sucesso` para "As senhas são iguais." | RF-01 / CA-9, CA-12, CA-16, RNF-09 / CA-5 | PR de senhas |

Assinaturas novas, com a grafia do código: `AuthController.consultarVazamento(VazamentoSenhaRequest
request) ResponseEntity<VazamentoSenhaResponse>`, `VazamentoSenhaService.consultarVazamento(VazamentoSenhaRequest
request) VazamentoSenhaResponse`, os records `VazamentoSenhaRequest(String senha)` e
`VazamentoSenhaResponse(boolean vazada)`; no frontend, `authService.consultarVazamento(dados)`,
`avisoDaSenha(senha)`, `dadosPessoais(nome, email)`, `motivoDaForca(feedback, sequence)`, a prop
`dadosPessoais` do `RegrasDaSenha`, a prop `confirmacao` do `Input` e a prop `sucesso` do
`FormField`. Saiu `DICA_DA_SENHA`. Mudou o comportamento de `textoDaForca` (escala) e do
`SecurityConfig` (13º par). O método do service tem o nome do método do controller, como manda a
regra "mesmo nome, mesma ordem" desta página. Nenhum método de repository mudou.

### Consulta na pausa (PS-16)

Em 2026-12-02, ainda no PR de senhas, o usuário decidiu que a consulta de senha vazada também é
pedida 500 ms depois da última alteração do campo, e não só ao sair dele, uma vez por senha, com
o aviso num balão logo abaixo do campo e, com ele, sem o motivo do medidor (RF-01 / CA-19 e CA-20,
RF-05 / CA-10, RF-29 / CA-12; RS-46 e RS-47 revistos; RR-20 revisto e RR-21 novo; ADR-033 revisto;
PS-16). Só o frontend muda: nenhuma classe, método ou DTO do backend, nenhum endpoint e nenhuma
tabela.

| O que | Classes, métodos e campos | Requisito | Onde |
|---|---|---|---|
| Quem pede a consulta | hook novo `useConsultaDeVazamento(senha)`, em `src/useConsultaDeVazamento.js`, que devolve `{ vazada, consultarAoSair }`, com o mapa senha → vazada em `useRef(new Map())` e o temporizador de 500 ms ([contrato](#consulta-de-senha-vazada-no-frontend)) | RF-01 / CA-19, RF-03, RF-05 / CA-10, RF-29 / CA-12, RS-46, RS-47 | PR de senhas (cadastro de cidadão); 2; 6 |
| Balão | prop nova `balao` do `FormField` (texto, opcional), com seta, `IconeDoAviso`, `aria-live="polite"` e o id no `aria-describedby` | RF-01 / CA-19, RS-47 | PR de senhas |
| Motivo oculto com o balão | prop nova `vazada` do `RegrasDaSenha` (booleano, padrão falso) | RF-01 / CA-20 | PR de senhas |
| Texto do aviso | constante nova `AVISO_DE_SENHA_VAZADA` em `src/regraDaSenha.js` (o texto não muda) | RF-01 / CA-19, RS-47 | PR de senhas |
| Página | a `CadastroCidadaoPage` usa o hook e passa `onBlur={consultarAoSair}` e `balao` ao `FormField` "Senha" e `vazada` ao `RegrasDaSenha`; saem o estado `senhaVazada`, a referência `senhaDoCampo`, a função `consultarVazamento` da página e a região própria do aviso | RF-01 / CA-19, CA-20 | PR de senhas |

Assinaturas novas, com a grafia do código: `useConsultaDeVazamento(senha)` → `{ vazada, consultarAoSair }`,
com `consultarAoSair()` sem parâmetro; a prop `balao` do `FormField`; a prop `vazada` do
`RegrasDaSenha`; a constante `AVISO_DE_SENHA_VAZADA`. Removidos da `CadastroCidadaoPage`: o estado
`senhaVazada`, a referência `senhaDoCampo` e a função interna `consultarVazamento`.
`authService.consultarVazamento(dados)` não muda de assinatura nem de chamada: passa a ser chamada
só pelo hook.

### Falha da consulta (PS-17)

Em 2026-12-02, ainda no PR de senhas, o usuário decidiu que a falha da consulta de senha vazada não
conta como consultada: a mesma senha pode ser consultada de novo uma única vez, na próxima pausa de
500 ms ou ao sair do campo (RF-01 / CA-19, RF-05 / CA-10, RF-29 / CA-12; RS-47 revisto; PS-17). No
mesmo dia, decidiu que o Pwned Passwords fora do ar dá 503, e não mais 200 com `vazada` falso, para
a tela distinguir a falha de uma senha não encontrada (RF-01 / CA-19). A assinatura
`useConsultaDeVazamento(senha)` → `{ vazada, consultarAoSair }`, as páginas, a assinatura de
`AuthController.consultarVazamento` e de `VazamentoSenhaService.consultarVazamento`, as rotas e o
banco ficam iguais.

| O que | Antes | Agora | Requisito |
|---|---|---|---|
| `VazamentoSenhaService.consultarVazamento` com o serviço externo fora do ar | devolvia `VazamentoSenhaResponse(false)` | lança `ConsultaDeVazamentoIndisponivelException()` (classe nova no pacote `exception`, só com o construtor sem parâmetro, sem mensagem com dados nem causa) | RF-01 / CA-19, RS-33, RS-47 |
| `ApiExceptionHandler` | sem tratador próprio | método novo `tratarConsultaDeVazamentoIndisponivel(ConsultaDeVazamentoIndisponivelException ex) ProblemDetail`: 503, detalhe fixo "A consulta de senha vazada está indisponível agora." | RF-01 / CA-19, RS-23, RS-47 |
| Memória do hook | um mapa senha → vazada, com a senha gravada como `false` ao enviar | `resultados` (`useRef(new Map())`, só respostas 200), `tentativas` (`useRef(new Map())`, consultas enviadas por senha) e `pendentes` (`useRef(new Set())`) ([contrato](#consulta-de-senha-vazada-no-frontend)) | RF-01 / CA-19, RS-47 |
| Quando consulta | dentro da regra e fora do mapa | dentro da regra, sem resultado, fora de `pendentes` e com menos de 2 tentativas | RF-01 / CA-19, RS-47 |
| Falha (promessa rejeitada) | a senha ficava no mapa como não vazada e nunca mais era consultada | a senha sai de `pendentes` sem resultado e pode ser consultada mais uma vez; depois da segunda falha, não | RF-01 / CA-19, RS-47 |

## O que o PR 4 (base de usabilidade) acrescentou

Resumo do que o PR 4 constrói (2026-12-02; RNF-10, RF-01 / CA-10, CA-11, CA-13 a CA-15, RF-04 /
CA-2, CA-5, CA-7, CA-8, RF-06 / CA-7, CA-8, RF-28 / CA-6 e RF-32), com as decisões (a) e (b) do
usuário, achados da auditoria. Nenhum endpoint entrou ou saiu, nenhum método de repository mudou e
nenhuma tabela mudou (`er.md` igual). Os percursos estão em UC-01, UC-03, UC-04, UC-05, UC-42 e na
seção 3 do trecho comum.

| O que | Classes, métodos e campos | Requisito | Onde |
|---|---|---|---|
| Usuário da sessão no formato de "Meus dados" | `SessaoProvider.entrar(credenciais)` chama `usuarioService.buscarEu()` depois do 200 de `authService.entrar(credenciais)` e guarda o `UsuarioResponse`; se `buscarEu` rejeitar, não guarda usuário, chama `authService.sair()` ignorando a falha e rejeita com a mensagem de falha de rede. `AuthController.login` e `AuthService.login` não mudam (`UsuarioResumoResponse`, sem a data) | decisão (a); RF-04 / CA-1, RS-22 intactos | PR 4 |
| Nome aparado | `UsuarioService.criarUsuario` (mesma assinatura) apara as pontas do nome, do espaço comum e do não separável (U+00A0, que o `strip()` não remove), recusa o aparado com menos de 2 caracteres, inclusive o nome só de U+00A0, com `CampoInvalidoException("nome", "O nome deve ter de 2 a 120 caracteres.")`, antes da idade, e grava o aparado; `validarCadastro` confere `nome.trim()` (que já remove U+00A0); a `CadastroCidadaoPage` envia o nome aparado | RF-01 / CA-21; decisão (b) | PR 4 |
| Mensagem do 401 do login | `ApiExceptionHandler.tratarCredenciaisInvalidas` (mesma assinatura): "E-mail ou senha incorretos. Confira os dados e tente de novo." | RF-04 / CA-2, RS-03 | PR 4 |
| Data em três campos | componente novo `CampoDataDeNascimento({ dia, mes, ano, aoMudar, aoSairDoGrupo, erro })` ("Dia" e "Mês" só com algarismos, até 2, e "Ano" só com algarismos, até 4, com o resto descartado ao digitar ou colar; avanço do foco ao completar 2 algarismos, com o conteúdo do campo seguinte selecionado, `Backspace` em campo vazio volta ao anterior, a data inteira colada (`d/m/aaaa` com `/`, `-`, `.` ou espaço, ou `ddmmaaaa`) preenche os três, e `aoSairDoGrupo()` quando o foco sai do grupo; a mensagem com o `IconeDoAviso`; destaque só nos campos vazios ou, sem vazio, nos três, deduzido pelos valores); função nova `montarData(dia, mes, ano)`, exportação nomeada de `pages/CadastroCidadaoPage/validacao.js`: devolve `aaaa-mm-dd`, com dia e mês em 2 algarismos, quando os três são só algarismos, o ano tem exatamente 4 e a data existe no calendário (31 de fevereiro não existe), senão `undefined`; `validarData(dia, mes, ano)`, a função que já existia em `validacao.js`, passa a **exportação nomeada** e devolve só o texto da mensagem da data, ou `undefined`, com as regras vazias revistas: só o dia vazio, "Informe o dia."; só o mês, "Informe o mês."; só o ano, "Informe o ano."; dois vazios, "Informe o dia e o mês.", "Informe o dia e o ano." ou "Informe o mês e o ano."; os três vazios, "Informe a data de nascimento." (4ª rodada do portão); depois, ano, data inexistente e idade, como antes; `validarCadastro({ nome, email, senha, dia, mes, ano, aceitePrivacidade })` continua a usá-la para a chave `dataNascimento`, e o envio mostra as mesmas mensagens; na `CadastroCidadaoPage`, `alterarData({ dia, mes, ano })` e `sairDaData()`, sem estado "tocado" | RF-01 / CA-13, RF-02 / CA-6, RNF-10 / CA-9, CA-10 | PR 4 |
| Validação ao sair do campo | na `CadastroCidadaoPage`, `sairDoCampo({ target })` no `onBlur` de "Nome" e de "E-mail": com o valor não vazio, `erros[campo]` recebe `validarCadastro(valores)[campo]`; `alterar` recalcula `erros.nome` e `erros.email` quando estão na tela; nenhuma função nova em `validacao.js`; "Confirmar senha" só liga `confirmacaoConferida` ao sair com valor. O `FormField` e o `CampoDataDeNascimento` mostram o `erro` com o `IconeDoAviso`, numa região `aria-live="polite"` sempre presente, começando com "Erro:" visualmente oculto (`.oculto`, movida de `RegrasDaSenha.module.css` para `styles/efeitos.module.css`); a região da data reserva uma linha mesmo vazia | RNF-10 / CA-13, RNF-02 | PR 4; cada formulário de cadastro ou de edição na sua fatia |
| "Não atendido" na lista de regras | `itensDaRegra(senha)` devolve `{ texto, atendido, naoAtendido }`; o `RegrasDaSenha` mostra "Não atendido" com ícone e cor de erro | RF-01 / CA-15 | PR 4 |
| Login e cadastro ligados | links "Já tem conta? Entrar" (`CadastroCidadaoPage` → `/entrar`) e "Ainda não tem conta? Criar conta" (`LoginPage` → `/cadastro`); depois do 201, `navigate("/entrar", { state: { mensagem, email } })`; na `LoginPage`, o e-mail preenchido, o foco em "Senha" com `focus({ preventScroll: true })` e o e-mail conferido com o link "Ajuda" | RF-01 / CA-10, CA-11, CA-14, RF-04 / CA-7 | PR 4 |
| Sessão expirada, volta à origem e rascunho | `apiClient.aoReceber401(funcao)` e a resposta 2xx sem corpo resolvida com `undefined`; no `SessaoProvider`, `temRascunho`, `guardarRascunho(caminho, valores)`, `retomarRascunho(caminho)` e o descarte do rascunho em `entrar` (sem `sessaoExpirada` próprio, desde o portão de qualidade); `ProtectedRoute` com `state.destino`; `destinoSeguro(destino)`, exportada por padrão de `src/destinoSeguro.js`; a `LoginPage` com as duas mensagens de sessão expirada, só com `state.sessaoExpirada`, e `navigate(destinoSeguro(destino), { replace: true, state: { focarTitulo: true }, flushSync: true })` | RF-04 / CA-8, RF-06 / CA-1, CA-7, CA-8, RS-07, RS-43 | PR 4; `esquecer()`, na fatia 6 |
| Foco e rolagem | `Alert` com `tabIndex="-1"` e `ref`; o `Layout` põe o foco no `h1` do `main` com `state.focarTitulo` e renderiza `<ScrollRestoration />`, para cada tela nova abrir no topo; as páginas focam o primeiro campo com erro ou a mensagem | RNF-10 / CA-4 | PR 4 |
| Sair sem salvar | componente novo `AvisoDeSaida` (prop `alterado`), com `useBlocker` e o componente novo `Modal({ titulo, aoFechar, children })` (foco preso na janela, `Esc` chama `aoFechar`, o foco volta a quem a abriu; teste `Modal.test.jsx`); "Cancelar" da `CadastroCidadaoPage` com `navigate(-1)` quando há tela anterior no app, e `navigate("/")` quando `useLocation().key === 'default'` (aberta direto, em aba nova); o `App` passa a `createBrowserRouter` + `RouterProvider`, com o `Layout` na rota raiz e a rota `*` | RNF-10 / CA-7, RF-06 / CA-8, RNF-02 | PR 4 |
| Menu e rodapé | `Navbar`: os itens do RNF-10 / CA-1 por perfil, o botão "Menu" com `aria-expanded` abaixo de 768 px (fecha com `Esc`, ao escolher um item ou ao tocar fora dele), "Sobre o nome" só no rodapé, e `navigate("/", { state: { mensagem: "Você saiu da sua conta." } })` antes de `sair()`; `Footer` com "Ajuda"; `HomePage` com `state.mensagem` | RNF-10 / CA-1, CA-2, RF-04 / CA-5, RF-28 / CA-6, RF-32 / CA-1 | PR 4 |
| Páginas novas | `AjudaPage` (três casos no PR 4), `NaoEncontradaPage` (rota `*`) | RF-32, RNF-10 / CA-3 | PR 4 |
| Textos de lista fixa | `src/textosDeLista.js` (as oito constantes) | RNF-10 / CA-6 | PR 4; `formatarData(valor)`, em `src/formatarData.js`, na fatia 2, para a data de cadastro da lista de organizações (UC-25; antes, fatia 4; RNF-10 / CA-5 continua contado na fatia 4) |

Nenhuma assinatura de backend mudou. No frontend, `validarCadastro` recebe `dia`, `mes` e `ano` no
lugar de `dataNascimento`, os itens de `itensDaRegra` ganham `naoAtendido`, e `validarData(dia, mes,
ano)` passa a exportação nomeada de `validacao.js` (com uma mensagem por parte vazia).
Mudou o
comportamento de `UsuarioService.criarUsuario`, `ApiExceptionHandler.tratarCredenciaisInvalidas`,
`apiClient`, `SessaoProvider.entrar` (chama `buscarEu` e descarta o rascunho de outra conta),
`SessaoProvider.sair` (descarta o rascunho), `ProtectedRoute`, `Navbar`, `Footer`, `HomePage`,
`LoginPage`, `CadastroCidadaoPage`, `RegrasDaSenha`, `FormField` (o `erro` com o ícone, em região
`aria-live`) e `App`. Entraram `CampoDataDeNascimento`,
`AvisoDeSaida`, `Layout`, `Modal`, `AjudaPage`, `NaoEncontradaPage`, `destinoSeguro`, `montarData`,
`alterarData`, `sairDaData` e `sairDoCampo` (na `CadastroCidadaoPage`), as constantes de `textosDeLista.js` e `MSG_REDE`, em `src/mensagens.js` (usada pelo `apiClient` e
pelo `SessaoProvider`). Ficou para depois
`SessaoProvider.esquecer()` (fatia 6); `formatarData` foi adiantado para a fatia 2. Saiu, no portão de qualidade, o `sessaoExpirada` do
`SessaoProvider`: a `LoginPage` lê `state.sessaoExpirada`.

## O que a fatia 2 acrescentou

Resumo do que as decisões do usuário de 2026-12-03 acrescentam ao contrato, na fatia 2 (RS-21
revisto e [ADR-034](../decisoes/ADR-034-link-completado-na-tela.md); RF-03 / CA-3 e RF-11 / CA-5
reescritos; RF-04 / CA-11 e CA-12, RF-06 / CA-9, RF-08 / CA-12 e RNF-10 / CA-14 e CA-15 novos; RF-04 /
CA-5 e RNF-10 / CA-4 revistos pelo aviso passageiro). Até a aprovação com registro para
auditoria, nenhum endpoint entrou ou saiu, nenhum método de controller, service ou repository
mudou e nenhuma tabela mudou. **A aprovação com registro** (decisão do usuário em 2026-12-03;
RF-08 / CA-2, CA-7 e CA-8 alterados, CA-13 a CA-19 novos; RS-15 reescrito) é a exceção, na última
linha da tabela: um endpoint novo, uma assinatura alterada em cada camada e uma tabela nova
([`er.md`](er.md)). Os percursos estão em UC-02, UC-03, UC-04, UC-14, UC-15, UC-17, UC-25, UC-26,
UC-27, UC-35, UC-43 e na seção 3 do trecho comum.

| O que | Classes, métodos e campos | Requisito | Onde |
|---|---|---|---|
| Link com duas mensagens, no servidor | anotação `@LinkValido` e `LinkValidoValidator.isValid(String link, ConstraintValidatorContext context)`, em `validation/`, no `link` de `OrganizacaoRequest` e de `OportunidadeRequest`: uma mensagem para o que começa com `http://` e outra para o resto, inclusive o endereço com `@` antes da primeira `/` depois de `https://` (LK-4); o servidor não completa nada | RS-21, RF-03 / CA-3, RF-11 / CA-5 | fatia 2 (organização); 4 (oportunidade) |
| Link completado na tela | módulo novo `src/link.js`, com `completarLink(valor)` e `validarLink(valor)` ([contrato](#regra-do-link-no-frontend)), usado ao sair do campo e no envio | RS-21, RS-17, RF-03 / CA-3, RF-11 / CA-5 | fatia 2 (`CadastroOrganizacaoPage`, `MinhaOrganizacaoPage`); 4 (`OportunidadeFormPage`) |
| Aviso no login de quem veio de uma tela protegida | o `ProtectedRoute` põe `state.telaProtegida`; a `LoginPage` mostra "Entre para ver esta página.", salvo com `state.sessaoExpirada` | RF-06 / CA-9 | fatia 2 |
| Mensagens do login somem no erro do envio | a `LoginPage`, quando o envio termina em erro (401, 429, falha de rede ou 5xx), deixa de mostrar `state.mensagem` e "Entre para ver esta página." e mantém "E-mail" e o e-mail conferido | RF-04 / CA-11, RF-06 / CA-9 | fatia 2 |
| Cartões na lista de organizações | `AdminOrganizacoesPage`: abaixo de 768 px, um cartão por organização, com a descrição resumida em 3 linhas pelo CSS (`line-clamp`) e, quando ela tem mais de 160 caracteres, "Ver descrição completa" ou "Mostrar menos" (`aria-expanded`); marcação e CSS da página | RF-08 / CA-12 | fatia 2 |
| Título da aba | um `<title>` em cada tela ("Nome da tela · Tsugira"); a `HomePage` com o título de RF-28 / CA-1; "Carregando · Tsugira" e "Sem permissão · Tsugira" no `ProtectedRoute` e "Em breve · Tsugira" no marcador `emBreve`; o `App` sem `document.title`. **Revisto na publicação de teste (decisão do usuário em 2026-12-05):** o prefixo de erro que a fatia 2 punha no título depois do envio recusado deixou de existir; o título da página inicial é só "Tsugira"; e o `index.html`, que a fatia 2 deixou sem `<title>`, tem `<title>Tsugira</title>` ([componentes](#componentes-reutilizáveis)) | RNF-10 / CA-14, RF-28 / CA-1 | fatia 2; cada tela nova na sua fatia; a revisão, na [publicação de teste](#o-que-a-publicação-de-teste-acrescentou) |
| Aviso passageiro | componente novo `Toast({ aoFechar, children })`: a mensagem com `role="status"` e `aria-live="polite"`, o botão "Fechar aviso" e a barra; fecha sozinho em 5 segundos, pausa com o mouse em cima ou com o foco dentro e nunca chama `focus()`. Usado pela `HomePage` ("Você saiu da sua conta."), pela `MinhaOrganizacaoPage` ("Dados atualizados." e "Dados enviados para nova análise.") e pela `AdminOrganizacoesPage` ("Organização aprovada." e "Organização rejeitada."); o `Alert` fica para erros e avisos que exigem ação ([componentes](#componentes-reutilizáveis)) | RNF-10 / CA-15, CA-4, RF-04 / CA-5 | fatia 2; cada tela nova com sucesso passageiro na sua fatia |
| "Sair" pelo aviso de saída (portão de qualidade) | o `Navbar` navega para `/` com `state.mensagem`, `state.focarTitulo` e a chave nova `state.saida`, e só chama `sair()` quando a localização com `state.saida` aparece; com formulário alterado, o `AvisoDeSaida` barra a navegação: "Continuar preenchendo" mantém a sessão sem chamar a API, e "Sair sem salvar" segue a saída; o `Layout` foca o título da página inicial. Sem método público novo ([UC-04](sequencia/UC-04-sair.md)) | RF-04 / CA-5, RNF-10 / CA-4, CA-7 | fatia 2 |
| Falha ao sair | `SessaoProvider.sair()` (mesma assinatura) só esquece o usuário e descarta o rascunho depois do sucesso de `authService.sair()`, e rejeita quando o pedido falha, sem mudar a sessão; o `Navbar` mostra o `Alert` de erro "Não foi possível sair agora. Verifique sua conexão e tente de novo.", com o foco, e o `Button` "Tentar de novo" (com `carregando` enquanto o novo pedido pende), mantém o menu do perfil e, quando a nova tentativa dá certo, chama `navigate("/", { replace: true, state: { mensagem: "Você saiu da sua conta.", focarTitulo: true } })`; a mudança de localização tira o `Alert`. A `HomePage`, o `Alert`, o `Button` e o `authService` não mudam. Sem método público, chave de estado da navegação nem chamada de API novos ([UC-04](sequencia/UC-04-sair.md), diagramas 1 e 2) | RF-04 / CA-12, RNF-10 / CA-4, RNF-09 / CA-2 | fatia 2 |
| Aprovação com registro para auditoria | **Backend:** enumeração `ConferenciaAprovacao` (`SITE_OU_REDE_SOCIAL`, `CONTATO`, `DESCRICAO_COMPATIVEL`); `DecisaoOrganizacao.observacao` e `DecisaoOrganizacao.conferencias`; `AprovacaoRequest(Set<String> conferencias, String observacao)`; `DecisaoResponse`, com `de(DecisaoOrganizacao decisao, String autorNome)`; `ValoresDeEnumValidator.isValid(Collection<String> valores, ConstraintValidatorContext context)`, segundo validador de `@ValorDeEnum`; `OrganizacaoController.aprovar(Long id, AprovacaoRequest request, Long usuarioId)` e `OrganizacaoService.aprovar(Long id, AprovacaoRequest request, Long usuarioId)` (eram `aprovar(Long id, Long usuarioId)`); `OrganizacaoController.listarDecisoes(Long id)` e `OrganizacaoService.listarDecisoes(Long id)`, em `GET /api/organizacoes/{id}/decisoes`, só `ADMIN`; `DecisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(Long organizacaoId)`; os herdados `OrganizacaoRepository.existsById` e `UsuarioRepository.findAllById`; a dependência `OrganizacaoService --> UsuarioRepository`; a regra de perfil do caminho novo no `SecurityConfig`. **Banco:** coluna `decisao_organizacao.observacao` e tabela `decisao_conferencia`, na migração `V2_1`. **Frontend:** `organizacaoService.aprovar(id, dados)` e `organizacaoService.listarDecisoes(id)`; a janela de aprovação e `validarAprovacao(conferencias, observacao)` na `AdminOrganizacoesPage` (desde o portão de qualidade, no componente `JanelaDeAprovacao` e em `validarDecisao.js`, na pasta da página); a `HistoricoOrganizacaoPage`, em `/admin/organizacoes/:id/historico`; a constante `CONFERENCIA_APROVACAO`; a chave `state.nome`. O `OrganizacaoResponse` e a rejeição (UC-27) não mudam | RF-08 / CA-2, CA-7, CA-8, CA-13 a CA-19; RS-10, RS-12, RS-15, RS-16, RS-17, RS-20, RS-22, RS-26, RS-30, RS-33 | fatia 2 |

Entraram `LinkValidoValidator` (com `@LinkValido`), `completarLink`, `validarLink`, a chave
`state.telaProtegida`, a chave `state.saida`, o componente `Toast` e, com a aprovação com
registro, o que a última linha da tabela lista. Mudou o comportamento de `ProtectedRoute`, `Navbar`,
`SessaoProvider.sair` (não ignora mais a falha do pedido),
`LoginPage`, `HomePage`, `App`, `AdminOrganizacoesPage`, `MinhaOrganizacaoPage` e, com o título,
de toda página. O componente `Table` não foi criado nesta fatia: a tabela da lista de organizações
é marcação da própria `AdminOrganizacoesPage`. Como nenhuma tela o usa, o `Table` saiu das listas de componentes (decisão do usuário, 2026-12-03, PR #23). A regra do `link` no servidor continua
só `https://`, com nome de servidor e até 255 caracteres, e ganhou a recusa do `@` antes da
primeira `/` (LK-4); as mensagens eram uma e são duas.

### Cenários antecipados da fatia 2

Segunda passada no contrato da fatia 2, com as decisões do usuário de 2026-12-03 sobre os riscos de
[`../cenarios/fatia-2.md`](../cenarios/fatia-2.md) (RF-08 / CA-20 a CA-33 e os critérios
alterados; RS-15 revisto, RS-48;
[ADR-036](../decisoes/ADR-036-historico-de-decisoes-depois-da-exclusao.md)). Onde esta tabela e a
de cima divergem, vale esta: a quarta conferência, o tempo e os modos do `Toast`, o texto do aviso
da saída que falha, a ordem do "Sair" e a chave `state.saiu`, no lugar de `state.saida`.

| O que | No contrato | Requisito |
|---|---|---|
| Versão na aprovação | `Organizacao.versao` (`@Version`); `AprovacaoRequest(Set<String> conferencias, String observacao, Long versao)`, com `@NotNull` em `versao`; em `OrganizacaoService.aprovar`, a comparação com a versão lida e o `ConflitoException` (409, "Os dados da organização mudaram. Confira de novo."); `ApiExceptionHandler.tratarConflitoDeVersao(OptimisticLockingFailureException ex)`, para a falha na gravação da aprovação, da rejeição e da edição do perfil. A rejeição não leva versão. Coluna `organizacao.versao BIGINT NOT NULL DEFAULT 0`, na `V2_1` | RF-08 / CA-2, CA-23; RS-15, RS-23 |
| Cópia dos dados em cada decisão | `DecisaoOrganizacao.nome`, `descricao`, `cidade`, `uf` e `link`, gravados por `aprovar` e por `rejeitar` a partir da entidade lida; os mesmos cinco campos em `DecisaoResponse`. Colunas `decisao_organizacao.nome`, `descricao`, `cidade`, `uf` e `link`, todas `NULL`, na `V2_1`, sem preencher os registros antigos | RF-08 / CA-16, CA-17, CA-24; RS-15 |
| Edição datada | `Organizacao.editadoEm`, gravado por `OrganizacaoService.atualizarMinha`; `OrganizacaoResponse.editadoEm`. Coluna `organizacao.editado_em DATETIME NULL`, na `V2_1` | RF-08 / CA-24; RS-48 |
| Última decisão na lista e na análise | `UltimaDecisaoResponse(StatusOrganizacao decisao, LocalDateTime decididoEm, String motivo)`; `OrganizacaoResponse.ultimaDecisao` e `OrganizacaoResponse.de(Organizacao organizacao, DecisaoOrganizacao ultimaDecisao)`; `DecisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(Collection<Long> organizacaoIds)`, chamada por `OrganizacaoService.listar` e por `consultarAnalise` | RF-08 / CA-24, CA-25; RS-22, RS-48 |
| Consulta de análise | `OrganizacaoController.consultarAnalise(Long id)` e `OrganizacaoService.consultarAnalise(Long id)`, em `GET /api/organizacoes/{id}/analise`, só `ADMIN` ([UC-44](sequencia/UC-44-consultar-analise-da-organizacao.md)); `AnaliseOrganizacaoResponse(OrganizacaoResponse organizacao, Long versao, String emailResponsavel, List<NomeRepetidoResponse> nomesRepetidos)`; `NomeRepetidoResponse(String nome, StatusOrganizacao status)`; `OrganizacaoRepository.findByNomeAndIdNotOrderByIdAsc(String nome, Long id)`; a regra de perfil do caminho no `SecurityConfig`; `organizacaoService.consultarAnalise(id)`, chamada pela `JanelaDeAprovacao` | RF-08 / CA-20, CA-21, CA-23, CA-25; RS-10, RS-22, RS-30, RS-48 |
| Quarta conferência | `ConferenciaAprovacao.NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO`, com o texto "Não se apresenta como órgão público" em `CONFERENCIA_APROVACAO`; `decisao_conferencia.conferencia` passa a `VARCHAR(40)` | RF-08 / CA-19; RS-15 |
| Histórico depois da exclusão da conta | nenhuma assinatura nova: `listarDecisoes` já respondia pelo `existsById`; passa a ser regra, com teste (ADR-036) | RF-08 / CA-33; RF-27 / CA-6; RS-15, RS-32 |
| Lista do `ADMIN` | filtro "Pendente" por padrão e `status=TODOS` e `pagina` no endereço; a lista é pedida de novo depois de aprovar ou de rejeitar; sem rascunho no 401 da aprovação e da rejeição. Sem assinatura nova | RF-08 / CA-10, CA-27 a CA-32 |
| "Sair" | `SessaoProvider.sair()` navega para `/` depois do 204, com `state.saiu`, antes de esquecer o usuário; `formularioAlterado` e `marcarFormularioAlterado(alterado)` no `SessaoProvider`; o `Navbar` com "Saindo...", a janela "Sair sem salvar?" antes do pedido e o aviso de erro que persiste ao navegar; o `AvisoDeSaida` avisa o provedor e deixa passar `state.saiu`. Saiu `state.saida` | RF-04 / CA-5, CA-12; RNF-10 / CA-7 |
| Prazo de 20 s | `AbortSignal.timeout(20000)` em toda chamada do `apiClient`; sem resposta, rejeita com `status` 0 e `MSG_REDE` | RNF-10 / CA-16 |
| Cadastro de organização e perfil | `state.destino` igual a `/minha-organizacao` e a mensagem nova do 201; "Dados enviados para nova análise." como aviso fixo, e o botão "Salvar e pedir nova análise" | RF-03 / CA-1, CA-9; RF-07 / CA-3 |
| Só apresentação | os dois modos e o tempo do `Toast` (prop `noLugar`), o contador de caracteres, o nome do servidor do link em ASCII, o anúncio do total da lista, o foco depois da decisão e os nomes acessíveis dos botões: só a [tabela de componentes](#componentes-reutilizáveis) | RNF-10 / CA-15; RF-03 / CA-11, CA-12; RF-08 / CA-22, CA-26 a CA-29, CA-31 |
| Portão de qualidade da fatia 2 (2026-12-03) | **Backend:** `UsuarioService.aparar(String texto)`, estático e de pacote, chamado por `criarUsuario` e por `OrganizacaoService.aprovar` ([services](#services)); `@Size(max = 1000)` em `AprovacaoRequest.observacao`, com "A observação deve ter de 10 a 500 caracteres.", conferido antes do corte ([DTOs de entrada](#dtos-de-entrada)). **Frontend:** o componente `JanelaDeAprovacao({ organizacao, aoAprovar, aoFechar })`, que chama `organizacaoService.consultarAnalise(id)`; `validarAprovacao(conferencias, observacao)` e `validarMotivo(motivo)` em `validarDecisao.js`, na pasta da `AdminOrganizacoesPage` ([páginas](#frontend-páginas-serviços-e-chamadas)). Nenhum endpoint, nenhuma tabela e nenhuma outra assinatura mudam | RF-08 / CA-3, CA-14, CA-19, CA-20, CA-23, CA-26; RS-15, RS-16, RS-17 |

## O que a fatia 3 acrescentou

Resumo do que as decisões do usuário de 2026-12-03, sobre os riscos de
[`cenarios/fatia-3.md`](../cenarios/fatia-3.md), acrescentam ao contrato das categorias (RF-09 /
CA-1, CA-6, CA-7 e CA-9 alterados e CA-10 a CA-18 novos; [RS-49](../03-seguranca.md#rs-49), novo;
RS-08, RS-10, RS-12, RS-16, RS-17, RS-22 e RS-23 com a parte das categorias). O total de
endpoints não muda (38; 42 com os do RF-31): a remoção troca de rota. Uma tabela nova,
`decisao_categoria` ([`er.md`](er.md)), na migração `V2_2`. Os percursos estão em
[UC-28](sequencia/UC-28-criar-categoria.md), [UC-29](sequencia/UC-29-editar-categoria.md) e
[UC-30](sequencia/UC-30-remover-categoria.md); [UC-09](sequencia/UC-09-listar-categorias.md) não
mudou. **Depois do teste do usuário** (2026-12-03, no mesmo PR): o RF-09 / CA-19, novo, e os
textos revistos de CA-2, CA-6, CA-8, CA-13, CA-14, CA-16 e CA-18; a mesma `V2_2` passou a criar
também a coluna `categoria.chave` e o índice único `uk_categoria_chave`. As linhas "Nome repetido
pela chave" e "Janela de remover" são dessa rodada, e a de "Corrida pelo nome" foi revista.

| O que | Classes, métodos e campos | Requisito |
|---|---|---|
| Histórico das categorias, só de inserção | enumeração `AcaoCategoria` (`CRIADA`, `RENOMEADA`, `REMOVIDA`); entidade `DecisaoCategoria` (`id`, `categoriaId`, `acao`, `nomeAnterior`, `nomeNovo`, `motivo`, `autorId`, `decididoEm`), sem relacionamento com `Categoria`; `DecisaoCategoriaRepository`, sem método declarado, usado só pelo `save` herdado; a seta `CategoriaService --> DecisaoCategoriaRepository`. Gravado na mesma transação de criar, renomear e remover; sem rota, sem DTO de saída e sem leitura | RF-09 / CA-10, CA-12; RS-49 |
| Autor e data do servidor | `usuarioId` em `CategoriaController.criar`, `atualizar` e `remover` e nos métodos de mesmo nome do `CategoriaService`; `decididoEm` do `Clock` injetado no service | RS-06, RS-12, RS-49 |
| Nome normalizado | `CategoriaService.normalizarNome(String nome) String`, estático e de pacote, chamado por `criar` e por `atualizar` depois da validação do DTO; no `CategoriaRequest` e no `RenomeacaoCategoriaRequest`, `nome` com `@NotNull` e `@Size(max = 200)` no valor bruto; vazio, tamanho de 3 a 60 e letra conferidos no service, com `CampoInvalidoException` | RF-09 / CA-14, CA-15; RS-16 |
| Motivo ao renomear e ao remover | records `RenomeacaoCategoriaRequest(String nome, String motivo)` e `RemocaoCategoriaRequest(String motivo)`; `motivo` com `@NotBlank` e `@Size(max = 500)` no DTO e o mínimo de 10 no service, no valor bruto, sem aparar | RF-09 / CA-11, CA-13; RS-16, RS-49 |
| Nome repetido pela chave (depois do teste do usuário) | campo `Categoria.chave`; `CategoriaService.chaveDe(String nome) String`, estático e de pacote (NFD, sem marcas, minúsculas, só letras); `CategoriaRepository.findByChave(String chave) Optional<Categoria>`, no lugar de `existsByNomeIgnoreCase` e de `existsByNomeIgnoreCaseAndIdNot`, que saíram; o 409 com `Já existe a categoria "<nome da existente>".`. Coluna `categoria.chave VARCHAR(180) NOT NULL` e índice único `uk_categoria_chave`, na `V2_2`, com as chaves das seis categorias da V2 | RF-09 / CA-2, CA-14, CA-19; RS-16 |
| Corrida pelo nome | `saveAndFlush(categoria)` em `criar` e em `atualizar`, com a `DataIntegrityViolationException` da chave `uk_categoria_chave` (ou da `uk_categoria_nome`, que continua) virando `ConflitoException("Já existe uma categoria com este nome.")` (409), sem o nome da existente | RF-09 / CA-16; RS-16, RS-23 |
| Mesmo nome | em `atualizar`, o nome normalizado idêntico ao gravado responde 200 sem gravar nem registrar; a mudança só de grafia (a mesma chave, da própria categoria) grava e registra `RENOMEADA` | RF-09 / CA-18, CA-19; RS-49 |
| Remoção por `POST` | `CategoriaController.remover(Long id, RemocaoCategoriaRequest request, Long usuarioId)`, em `POST /api/categorias/{id}/remocao`, 204; `DELETE /api/categorias/{id}` deixa de existir (405); regra de perfil própria no `SecurityConfig`; 409 com o texto novo | RF-09 / CA-6, CA-7, CA-9; RS-08, RS-10, RS-49 |
| Frontend | `categoriaService.remover(id, dados)`, com `post("/api/categorias/{id}/remocao", dados)` no lugar de `delete`; `categoriaService.atualizar(id, dados)` com `motivo` em `dados`; a `AdminCategoriasPage`, que pede a lista de novo depois de cada ação, com as peças da pasta dela: `JanelaDeCategoria`, `CartaoDeCategoria` e `LinhaDeCategoria` (em `CategoriaNaLista.jsx`) e `regrasDaCategoria.js` (`validarCategoria`, `normalizarNome` e `semConfirmacao`). A tela envia o nome como foi digitado. Nenhum componente reutilizável novo | RF-09 / CA-1, CA-5, CA-6, CA-13, CA-17; RS-17, RS-20 |
| Janela de remover (depois do teste do usuário; só apresentação) | o título `Remover a categoria "X"?`, o texto da consequência com "Esta ação não pode ser desfeita.", o botão "Remover categoria", o foco no "Motivo" ao abrir e `Esc` sem requisição; no `Button`, o valor `danger` de `variant`. Nenhuma chamada, rota nem assinatura muda: só a linha da `AdminCategoriasPage`, a do `Button` e a tabela "Na tela" de UC-30 | RF-09 / CA-6, CA-8, CA-13 |
| Construído só no mínimo | a entidade `Oportunidade` (com `id` e `categoria`) e o `OportunidadeRepository`, só com `existsByCategoriaId(Long categoriaId) boolean`; o resto do diagrama dos dois entra na fatia 4 | RF-09 / CA-7 |
| Só apresentação | a janela única de criar e editar, o `Toast` no lugar com o foco, os nomes acessíveis ("Editar Inclusão digital"), o anúncio "6 categorias.", a tabela a partir de 768 px e os cartões abaixo, a lista vazia e o item "Categorias" do menu: só a linha da [`AdminCategoriasPage`](#frontend-páginas-serviços-e-chamadas) e as tabelas "Na tela" | itens 3, 4, 8 a 11 e 14 de `cenarios/fatia-3.md` |

Assinaturas da fatia 3, como estão nos diagramas:

- `CategoriaController.listar() ResponseEntity<List<CategoriaResponse>>` (não mudou)
- `CategoriaController.criar(CategoriaRequest request, Long usuarioId) ResponseEntity<CategoriaResponse>`
- `CategoriaController.atualizar(Long id, RenomeacaoCategoriaRequest request, Long usuarioId) ResponseEntity<CategoriaResponse>`
- `CategoriaController.remover(Long id, RemocaoCategoriaRequest request, Long usuarioId) ResponseEntity<Void>`
- `CategoriaService.listar() List<CategoriaResponse>` (não mudou)
- `CategoriaService.criar(CategoriaRequest request, Long usuarioId) CategoriaResponse`
- `CategoriaService.atualizar(Long id, RenomeacaoCategoriaRequest request, Long usuarioId) CategoriaResponse`
- `CategoriaService.remover(Long id, RemocaoCategoriaRequest request, Long usuarioId) void`
- `CategoriaService.normalizarNome(String nome) String` (estático, de pacote)
- `CategoriaService.chaveDe(String nome) String` (estático, de pacote; depois do teste do usuário)
- `CategoriaRepository.findAllByOrderByNomeAsc() List<Categoria>` (não mudou) e
  `CategoriaRepository.findByChave(String chave) Optional<Categoria>` (depois do teste do
  usuário); herdados em uso: `findById`, `saveAndFlush` e `delete`. **Saíram:**
  `existsByNomeIgnoreCase(String nome) boolean` e
  `existsByNomeIgnoreCaseAndIdNot(String nome, Long id) boolean`
- `Categoria.chave` (`String`), gravada pelo service; fora do `CategoriaResponse`
- `DecisaoCategoriaRepository`: só o `save` herdado
- `OportunidadeRepository.existsByCategoriaId(Long categoriaId) boolean`
- `CategoriaResponse.de(Categoria categoria) CategoriaResponse` (não mudou: só `id` e `nome`)

## O que a fatia 4 acrescentou

Resumo do que as decisões do usuário de 2026-12-03, sobre os riscos de
[`cenarios/fatia-4.md`](../cenarios/fatia-4.md), acrescentam ao contrato das oportunidades (RF-11 /
CA-10 a CA-17; RF-12 / CA-3, CA-5, CA-6; RF-13 / CA-7 a CA-10; RF-14 / CA-1, CA-6, CA-7; RF-15 /
CA-12, CA-13; RF-16 / CA-6 a CA-10; RF-18 / CA-1, CA-3 a CA-6; RF-03 / CA-13; RF-07 / CA-6;
RF-08 / CA-21; RF-09 / CA-20; [RS-50](../03-seguranca.md#rs-50), novo; RS-08, RS-10 a RS-12,
RS-16, RS-17, RS-20 a RS-23, RS-30, RS-32, RS-35 e RS-48 com a parte das oportunidades). O total
de endpoints não muda (38; 42 com os do RF-31): a remoção troca de rota. Uma tabela nova,
`decisao_oportunidade`, e colunas novas em `oportunidade` ([`er.md`](er.md)), na migração V3; a
coluna `oportunidade.versao`, da trava otimista (rodada 1 do `/gate`), vem na `V3_1`, porque a V3
já tinha sido aplicada. Nenhuma dependência nova. Os percursos estão em [UC-10](sequencia/UC-10-buscar-oportunidades.md),
[UC-11](sequencia/UC-11-ver-detalhe-da-oportunidade.md),
[UC-15](sequencia/UC-15-criar-oportunidade.md) a [UC-18](sequencia/UC-18-remover-oportunidade.md),
[UC-02](sequencia/UC-02-cadastrar-organizacao.md),
[UC-14](sequencia/UC-14-editar-perfil-da-organizacao.md),
[UC-30](sequencia/UC-30-remover-categoria.md) e
[UC-44](sequencia/UC-44-consultar-analise-da-organizacao.md).

| O que | Classes, métodos e campos | Requisito |
|---|---|---|
| Normalização num lugar só | `TextoNormalizado`, classe utilitária final do pacote `service`, sem estado e sem instância, com quatro métodos estáticos visíveis só no pacote. **`normalizar(texto)`**: os três passos do RS-16 (espaços Unicode viram U+0020; saem os caracteres de controle, de formato e os da lista fechada; pontas aparadas e espaços seguidos reduzidos a um), em laço por pontos de código, sem expressão regular, em tempo linear; é o corpo que era `CategoriaService.normalizarNome`, movido sem mudança. **`semInvisiveis(texto)`**: só o passo 2, para a descrição da oportunidade; tabulação, quebras de linha e espaços ficam como vieram. **`chaveDeCategoria(texto)`**: decomposição NFD, sem as marcas, em minúsculas com `Locale.ROOT`, só com letras (era `CategoriaService.chaveDe`). **`chaveDeComparacao(texto)`**: os mesmos passos, mantendo letras **e dígitos** (categorias `L` e `Nd`). As duas chaves dividem um método privado com os passos comuns e diferem só no que mantêm; não há terceira variante. Nenhuma lê o pedido nem sai em resposta. As chaves aceitam o texto bruto: descartam espaços e invisíveis por construção, então a chave do nome gravado antes da fatia 4 é a mesma do nome normalizado. `CategoriaService` deixa de ter `normalizarNome` e `chaveDe` e passa a chamar a classe comum; `OportunidadeService` e `OrganizacaoService` também. Fica em `service`, e não em pacote novo, porque só services a usam e porque assim entra nos 80% de cobertura do pacote | RS-16; RF-09 / CA-14, CA-19; RF-11 / CA-10, CA-13 |
| Publicar | `OportunidadeService.criar(request, usuarioId)`, uma transação. Ordem: organização da sessão e status `APROVADA` (403); `normalizar` em título, cidade e local e `semInvisiveis` na descrição, com as regras de vazio, tamanho, letra e caracteres da cidade (400 no campo); na cidade aceita, U+2019 vira U+0027; com `ONLINE`, o local é descartado; prazo anterior a hoje ou posterior a hoje mais um ano (400); início anterior a agora ou posterior ao fim do dia de hoje mais um ano (400); `CategoriaRepository.findById` (400 em `categoriaId`); `chaveDeComparacao` do título e `findByOrganizacaoIdAndChaveTituloAndRemovidaFalse` (409 com o título gravado); `saveAndFlush`, com `criadaEm` do relógio, `editadaEm` nulo e `chaveTitulo`. Hoje e agora vêm do relógio injetado, lido uma vez. A `DataIntegrityViolationException` do `saveAndFlush` é convertida **pelo nome da restrição**: `uk_oportunidade_organizacao_chave_ativa` vira `ConflitoException` com a mensagem genérica; `fk_oportunidade_categoria` vira `CampoInvalidoException("categoriaId", "A categoria escolhida foi removida. Escolha outra.")`; qualquer outra é relançada (500). Como o nome da restrição é lido da exceção (a causa do Hibernate ou a mensagem do MySQL) é confirmado no Context7 antes do teste | RF-11 / CA-1 a CA-14; RS-12, RS-13, RS-16, RS-23, RS-34, RS-48 |
| Editar | `OportunidadeService.atualizar(id, request, usuarioId)`, uma transação. Ordem: `findByIdAndRemovidaFalse` (404); `pertenceA` (403); status `APROVADA` (403); as mesmas regras de texto, prazo e categoria do `criar`; do início, só a presença e o teto; o título repetido, em que a própria oportunidade não conta; `InscricaoRepository.countByOportunidadeIdAndStatus(id, StatusInscricao.ACEITA)`, para as vagas (409) e, **na fatia 5**, para a trava: com aceitas e mudança de local, cidade, UF, início ou modalidade (a cidade e a UF, desde a rodada 1 do `/gate` da fatia 5), comparados depois da normalização, 409 com "Esta oportunidade já tem inscrições aceitas: local, cidade, UF, início e modalidade não podem mudar. Se remover a oportunidade para publicar outra, quem já tem inscrição aceita perde a vaga." (texto revisto na fatia 5, RF-13 / CA-8); `saveAndFlush`, com `editadaEm` do relógio e a mesma conversão das recusas do banco; a falha de versão do `saveAndFlush` vira o 409 da linha "Trava otimista". `criadaEm`, `removida`, `id` e a dona nunca mudam aqui. Edição recusada não grava `editadaEm` | RF-13 / CA-1 a CA-10; RS-11 a RS-13, RS-16, RS-23, RS-48, RS-50 |
| Remover, com registro | `OportunidadeController.remover(id, request, usuarioId)`, com `@RequestBody(required = false)` e `@Valid`, e `OportunidadeService.remover(id, request, usuarioId)`, uma transação. Ordem: `findByIdAndRemovidaFalse` (404); `UsuarioRepository.findById(usuarioId)`, e quem não é `ADMIN` nem a dona, 403; se é `ADMIN`, o motivo: `request` nulo, motivo nulo ou em branco, "Informe o motivo."; fora de 10 a 500 no valor bruto, "O motivo deve ter de 10 a 500 caracteres." (400 em `motivo`); `removida` passa a verdadeiro, gravada com **`saveAndFlush`** (era `save` até a rodada 1 do `/gate`), cuja falha de versão vira o 409 da linha "Trava otimista"; **só depois do `saveAndFlush` aceito**, `DecisaoOportunidadeRepository.save` do registro, com a oportunidade, `REMOVIDA`, o id da sessão, o perfil lido do banco, o instante do relógio, a cópia do título e o motivo (nulo quando quem remove é a dona, mesmo que o corpo traga um). Qualquer outra falha de gravação desfaz as duas (500). Nenhuma recusa grava registro. A sobrecarga `remover(id, usuarioId, instante)`, do RF-31, **continua como estava e não é construída nesta fatia**; a revisão dela depende do CO-8 | RF-14 / CA-1 a CA-6; RF-18 / CA-1 a CA-5; RS-10 a RS-12, RS-16, RS-32, RS-50 |
| Trava otimista (rodada 1 do `/gate`, achado de segurança) | `Oportunidade.versao`, com `@Version`, no padrão de `Organizacao.versao`: nasce 0, e toda gravação da linha é `UPDATE ... SET versao = versao + 1 WHERE id = ? AND versao = ?`. Sem ela, a edição da dona que leu a oportunidade antes da remoção pelo `ADMIN` gravava `removida` falso de volta, e duas remoções simultâneas gravavam dois registros `REMOVIDA`. **`OportunidadeService.atualizar` e `remover`, com as mesmas assinaturas,** gravam a oportunidade com `saveAndFlush` e convertem a `OptimisticLockingFailureException` dele em `ConflitoException("Os dados da oportunidade mudaram. Confira de novo.")` (409): a oportunidade fica como a outra gravação a deixou, `editadaEm` não é gravado, e a remoção que perde a corrida **não grava registro**, porque o registro só é inserido depois do `saveAndFlush` aceito. A ordem importa: com o registro inserido antes da gravação da oportunidade, duas remoções simultâneas podem travar uma à outra no banco (a conferência da chave estrangeira do registro bloqueia a linha da oportunidade para leitura, e as duas ficam esperando para gravá-la), o que daria 500 no lugar do 409; o teste das duas remoções simultâneas é o que comprova. A conversão é feita no service, e não deixada ao `ApiExceptionHandler.tratarConflitoDeVersao`, porque o texto fixo dele fala da organização; o tratador não muda e continua valendo para a `Organizacao`. **O cliente não envia nem recebe a versão**, como na edição do perfil (UC-14): `versao` não é campo de `OportunidadeRequest`, de `OportunidadeResponse`, de `OportunidadeDetalheResponse` nem de `MinhaOportunidadeResponse`, e enviada no corpo é ignorada (RS-12). A trava cobre o intervalo entre a leitura e a gravação de um mesmo pedido, que é onde as duas corridas acontecem; a oportunidade removida antes da leitura já responde 404. Nenhum método público, endpoint ou chamada do frontend novo: nas telas, o 409 cai no tratamento que já existe (junto do botão de salvar, na edição; no `Alert` da janela, na remoção). Coluna `oportunidade.versao BIGINT NOT NULL DEFAULT 0`, na `V3_1` ([`er.md`](er.md)) | RS-50, RS-14, RS-23; RF-13 / CA-5, RF-14 / CA-5, CA-6, RF-18 / CA-5 |
| "Minhas oportunidades" | `OportunidadeService.listarMinhas(usuarioId, pageable)` passa a devolver `Page<MinhaOportunidadeResponse>`: descarta o `sort` do cliente e fixa `criadaEm` decrescente e `id` decrescente; lê a página com `listarDaOrganizacao`; se há removidas na página, lê os registros com `findByOportunidadeIdInAndAutorPerfil(ids, Perfil.ADMIN)`, uma consulta para a página; monta cada item com `MinhaOportunidadeResponse.de(oportunidade, hoje, remocaoPeloAdmin)`, em que `remocaoPeloAdmin` é o registro, ou nulo. Com mais de um registro da mesma oportunidade, vale o de menor `id` | RF-12 / CA-1 a CA-6; RS-11, RS-22, RS-26, RS-50 |
| Busca, sugestões e detalhe (o filtro `cidade` e as sugestões **saíram na busca ampliada**; a parte deles nesta linha fica como registro) | `OportunidadeService.buscar` e `sugerirCidades`, com as mesmas assinaturas, trocam U+2019 por U+0027 em `cidade` e em `termo` antes da consulta. `OportunidadeController.buscar` e `sugerirCidades` conferem o tamanho de `cidade` e de `termo`, de 2 a 80, com as mensagens "A cidade deve ter de 2 a 80 caracteres." e "O termo deve ter de 2 a 80 caracteres."; o 400 sai com `campos`. `OportunidadeDetalheResponse` ganha `criadaEm` e `editadaEm` | RF-15 / CA-8, CA-13; RF-16 / CA-10; RS-16, RS-22, RS-23, RS-48 |
| Parâmetro inválido com `campos` | `ApiExceptionHandler` passa a responder com a lista `campos` as duas falhas de parâmetro de consulta ou de caminho: a restrição de Bean Validation no parâmetro (a chave é o nome do parâmetro, e a mensagem, a da restrição) e o valor que não converte para o tipo (a chave é o nome do parâmetro, e a mensagem, "Valor inválido."). São sobrescritas de métodos protegidos que a classe já herda de `ResponseEntityExceptionHandler`, como o `handleMethodArgumentNotValid` de hoje: **nenhum método público novo**. Os nomes exatos dos métodos herdados (o da falha de validação de método e o de tipo incompatível) são confirmados no Context7 antes do teste. O corpo nunca traz o valor recebido, nome de classe nem de tipo | RS-16, RS-23 |
| Nome da organização | `OrganizacaoService.cadastrar` e `atualizarMinha`, com as mesmas assinaturas: normalizam o nome com `TextoNormalizado.normalizar` depois do DTO e conferem vazio, 2 a 120 e letra (400 em `organizacao.nome` ou em `nome`). `atualizarMinha`, na `APROVADA`: compara `chaveDeComparacao` do nome enviado com a do nome gravado; igual, aceita a edição **sem trocar o nome gravado**; diferente, 400 com "O nome não pode ser alterado depois da aprovação.". `consultarAnalise`: lê `findByIdNotOrderByIdAsc(id)` e fica com as organizações de mesma `chaveDeComparacao` do nome, calculada dos dois lados. `OrganizacaoRequest` deixa de aparar o nome no construtor | RF-03 / CA-13; RF-07 / CA-6; RF-08 / CA-21; RS-16, RS-35, RS-48 |
| Categoria removida em corrida | `CategoriaService.remover`, com a mesma assinatura: depois de `delete(categoria)`, chama `flush()` e converte a `DataIntegrityViolationException` em `ConflitoException` com a mensagem de RF-09 / CA-7; o registro `REMOVIDA` só é gravado depois do `flush` aceito | RF-09 / CA-20, RS-23 |
| Entidades e enumeração | `Oportunidade` ganha `chaveTitulo`, `criadaEm`, `editadaEm` e, na rodada 1 do `/gate`, `versao` (`@Version`, linha "Trava otimista"); a coluna gerada `chave_ativa` **não** é mapeada. `DecisaoOportunidade` (tabela `decisao_oportunidade`): `oportunidade` (`@ManyToOne`, com chave estrangeira), `acao`, `autorId` (número, sem associação com `Usuario`), `autorPerfil`, `decididoEm`, `titulo` e `motivo`. `AcaoOportunidade`, com o único valor `REMOVIDA`, que é o que o RS-50 pede gravar. **Nesta fatia nasce também `Inscricao`**, com os campos do diagrama, sem endpoint, e o `InscricaoRepository` **só com** `countByOportunidadeIdAndStatus(Long oportunidadeId, StatusInscricao status)`; os outros métodos do repositório entram na fatia 5. A tabela `inscricao` existe desde a V1 | RS-50; RF-13 / CA-4, CA-7 |
| Repositórios | `OportunidadeRepository`: novos `listarDaOrganizacao` (JPQL) e `findByOrganizacaoIdAndChaveTituloAndRemovidaFalse` (derivada; no máximo uma linha, pelo índice único); saiu `findByOrganizacaoIdAndRemovidaFalse`; `sugerirCidades` agrupa (saiu na busca ampliada). `marcarRemovidasPorOrganizacaoId` (fatia 6; depois, saiu do contrato no próprio contrato da fatia 6) e as duas contagens dos indicadores (UC-12) continuam no diagrama e não são desta fatia. `DecisaoOportunidadeRepository`: `JpaRepository` de `DecisaoOportunidade`, com o `save` herdado e a consulta derivada `findByOportunidadeIdInAndAutorPerfil`; sem método de atualização nem de remoção: o histórico só recebe inserções. `OrganizacaoRepository`: `findByIdNotOrderByIdAsc` no lugar de `findByNomeAndIdNotOrderByIdAsc`. Gravações da oportunidade com `saveAndFlush` em UC-15, UC-17 e, desde a rodada 1 do `/gate`, UC-18 | RS-18, RS-23, RS-48, RS-50 |
| Regras de perfil | `SecurityConfig`: a regra de caminho nova `POST /api/oportunidades/*/remocao`, para `ORGANIZACAO` e `ADMIN`; `POST /api/oportunidades` e `PUT /api/oportunidades/*`, só `ORGANIZACAO`; `GET /api/organizacoes/minha/oportunidades`, só `ORGANIZACAO`. A regra de `DELETE /api/oportunidades/*` não existe: o verbo não tem método, e a chamada com sessão responde 405. Os três pares públicos das oportunidades (`GET /api/oportunidades`, `GET /api/oportunidades/{id}` e `GET /api/oportunidades/cidades`) já estão entre os 13 do RS-09 (o terceiro saiu na busca ampliada) | RS-08 a RS-10, RS-50 |

### Frontend da fatia 4

Só `oportunidadeService` e `organizacaoService` chamam a API; as chamadas estão na
[tabela de serviços](#frontend-páginas-serviços-e-chamadas). O que segue é apresentação ou regra
de tela, sem chamada nova.

| Peça | Contrato | Requisito |
|---|---|---|
| `src/normalizarTexto.js` (módulo novo) | `normalizarTexto(texto)`, que apara as pontas e reduz espaços seguidos a um, só para a tela contar o tamanho e conferir a letra, e `contarPontos(texto)`. São `normalizarNome` e `contarPontos` de `regrasDaCategoria.js`, **movidas** para cá: `regrasDaCategoria.js` e `regrasDaOportunidade.js` importam daqui, sem cópia. A tela não tira caracteres invisíveis e envia o texto como foi digitado | RS-17 |
| `src/mensagens.js` | ganha `semConfirmacao(erro)`, movida de `regrasDaCategoria.js`: verdadeiro para `status` 0 e para 5xx. Usada pela `AdminCategoriasPage`, pela `OportunidadeFormPage`, pela `MinhasOportunidadesPage` e pela `OportunidadeDetalhePage` | RF-11 / CA-16 |
| `regrasDaOportunidade.js` (pasta da `OportunidadeFormPage`) | `validarOportunidade(valores, hoje, modo)` devolve as mensagens por campo, as mesmas do servidor: título, descrição, cidade (inclusive a regra dos caracteres), local conforme a modalidade, prazo, início (o passado só é recusado com `modo` `criar`) e vagas, com o teto de um ano. Não chama a API. Exercitado por `OportunidadeFormPage.test.jsx` | RS-17; RF-11 / CA-3, CA-7, CA-8, CA-10 a CA-12 |
| `CampoDeDataEHora` (componente reutilizável novo) | grupo de campos de texto com teclado numérico, sem calendário nativo, no padrão do `CampoDataDeNascimento`: `CampoDeDataEHora({ nome, legenda, dica, comHora, valores, aoMudar, aoSairDoGrupo, erro })`, com `valores` igual a `{ dia, mes, ano }` e, com `comHora`, também `{ hora, minuto }`; ids `{nome}-dia`, `{nome}-mes`, `{nome}-ano`, `{nome}-hora` e `{nome}-minuto`, para dois grupos na mesma tela. Mesmos comportamentos: só algarismos, avanço do foco, colar a data inteira, `Backspace` volta, `aoSairDoGrupo` só quando o foco sai do grupo. Não valida nem monta a data. O `CampoDataDeNascimento` não muda de contrato. **Fase 6 (item 2 de [`cenarios/fase-6.md`](../cenarios/fase-6.md); só apresentação, props sem mudança):** a colagem da data segue a regra revista do [`CampoDataDeNascimento`](#componentes-reutilizáveis): os formatos do PR 4 e, novo, `aaaa-mm-dd`, com o texto inteiro (com `comHora`, o foco vai então para "Hora", como antes). Com `comHora`, colar em **qualquer dos cinco campos** ("Dia", "Mês", "Ano", "Hora" ou "Minuto") aceita também a data e o horário juntos, `dd/mm/aaaa hh:mm` (dia e mês com 1 ou 2 algarismos, como na data; hora com 1 ou 2; minuto sempre com 2): `05/01/2027 14:30` e `5/1/2027 14:30` preenchem os cinco campos com 05, 01, 2027, 14 e 30, `5/1/2027 9:30` colado em "Minuto" preenche 05, 01, 2027, 09 e 30, e o foco fica onde se colou; sem `comHora` (o prazo), esse formato não é aceito (revisto no `/gate` da Fase 6: antes, só em "Dia", "Mês" ou "Ano" e com hora de 2 algarismos). As faixas da colagem (dia de 1 a 31, mês de 1 a 12, ano de 1900 a 2100) valem para toda colagem de data, no prazo e no início; a leitura da data é de `lerDataColada`, de [`dataColada.js`](#componentes-reutilizáveis). A colagem do horário em "Hora" (`14:30` ou `14h30` preenche hora e minuto) não muda. Texto colado com outros caracteres que não é um desses formatos (`05/01/27`, `2027-1-5`, `05/01/2027 às 14:30`) tem a colagem cancelada, não chama `aoMudar` e mostra "Não entendemos a data colada. Digite o dia, o mês e o ano." na região `{nome}-erro`, no lugar do `erro`, até a próxima mudança em qualquer campo do grupo; é o único estado do componente. Texto só com algarismos que não é uma data inteira segue a regra do campo | RNF-10 / CA-11; RF-01 / CA-13 |
| `LinkExterno` (componente reutilizável novo) | `LinkExterno({ link })`: o que era `LinkDaOrganizacao`, de `PecasDaOrganizacao.jsx`, **movido** para `components/LinkExterno/`, sem mudar o que mostra: só o `https://` vira link, em nova aba, com `rel="noopener noreferrer"`; o nome do servidor em destaque, em ASCII (`nomeDoServidor`, de `src/link.js`); o aviso "Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site.". Usado pela `AdminOrganizacoesPage` e pela `OportunidadeDetalhePage` | RF-16 / CA-7, RF-08 / CA-22, RS-21 |
| `Card` | o cartão de oportunidade, usado pela `BuscaPage` e pela `MinhasOportunidadesPage`: título, organização, categoria, público, modalidade, cidade e UF, local ou "Online", início, prazo, "30 vagas no total" e o selo "Para mulheres"; as ações vêm de quem o usa | RF-15 / CA-6, RF-17 / CA-1 |
| `BuscaPage` | chama `oportunidadeService.buscar(parametros)` e `categoriaService.listar()`; regras em [UC-10](sequencia/UC-10-buscar-oportunidades.md) | RF-15, RF-17 |
| ~~`CampoDeCidade`~~ (pasta da `BuscaPage`) | **saiu na busca ampliada** (2026-12-05). Era o campo de cidade com as sugestões, que chamava `oportunidadeService.sugerirCidades(termo)` | RF-15 / CA-8, RNF-02 |
| `OportunidadeDetalhePage` | chama `oportunidadeService.detalhar(id)` e, para o `ADMIN`, `oportunidadeService.remover(id, { motivo })`; regras em [UC-11](sequencia/UC-11-ver-detalhe-da-oportunidade.md) e [UC-18](sequencia/UC-18-remover-oportunidade.md). As chamadas de inscrição e de denúncia não são desta fatia | RF-16, RF-18 |
| `OportunidadeFormPage` | chama `organizacaoService.buscarMinha()`, `categoriaService.listar()`, `oportunidadeService.detalhar(id)` (na edição), `oportunidadeService.criar(dados)` e `oportunidadeService.atualizar(id, dados)`; regras em [UC-15](sequencia/UC-15-criar-oportunidade.md) e [UC-17](sequencia/UC-17-editar-oportunidade.md) | RF-11, RF-13 |
| Estado da navegação | `state.mensagem` e `state.oportunidadeId`, postos pela `OportunidadeFormPage` ao voltar para "Minhas oportunidades", e `state.origem`, posto pelo link "Editar" com a página da lista; nunca no endereço nem no armazenamento do navegador | RF-11 / CA-17, RF-13 / CA-10, RS-07 |
| Rota da busca | a `BuscaPage` fica em `/oportunidades`, como aprovado na Fase 4 e escrito em RF-16 / CA-8 e RF-18 / CA-4 | RF-16 / CA-8, RF-18 / CA-4 |

## O que a fatia 5 acrescentou

Resumo do que as decisões do usuário de 2026-12-04, sobre os riscos de
[`cenarios/fatia-5.md`](../cenarios/fatia-5.md), acrescentam ao contrato das inscrições (RF-19 a
RF-24, com os critérios novos e revistos; RF-13 / CA-8; RF-16 / CA-11 a CA-13; RNF-10 / CA-12;
RS-16 com a `mensagem`). Nenhum endpoint, tabela, coluna, migração ou dependência a mais: o total
continua 38 endpoints (42 com os do RF-31), e o item 23 dos cenários decidiu não criar a V4 nesta
fatia. Um DTO de saída novo, um campo novo em DTO que já existia e o tipo de retorno de
`listarPorOportunidade`, no controller e no service. Os percursos estão em [UC-11](sequencia/UC-11-ver-detalhe-da-oportunidade.md),
[UC-17](sequencia/UC-17-editar-oportunidade.md) e
[UC-19](sequencia/UC-19-listar-inscricoes-da-oportunidade.md) a
[UC-24](sequencia/UC-24-cancelar-inscricao.md).

| O que | Classes, métodos e campos | Requisito |
|---|---|---|
| Inscrição aceita, na edição (item 4) | **nada novo no backend.** O detalhe público não informa se há inscrição aceita (RS-22, minimização; decisão de 2026-12-04, registrada no [UC-17](sequencia/UC-17-editar-oportunidade.md)): `OportunidadeDetalheResponse`, `OportunidadeDetalheResponse.de(Oportunidade oportunidade, LocalDate hoje)` e `OportunidadeService.detalhar(id)` não mudam. A `OportunidadeFormPage` lê `vagasPreenchidas` do `InscricoesOportunidadeResponse` (linha "Lista de inscritos com as vagas"), que só a organização dona acessa | RF-13 / CA-8, RS-22 |
| Trava da edição (construída agora) | `OportunidadeService.atualizar(id, request, usuarioId)`: com a contagem de aceitas maior que zero e local, cidade, UF, início ou modalidade diferentes dos gravados (o local e a cidade comparados depois da normalização; com `ONLINE`, o local enviado é descartado antes), `ConflitoException` com o texto novo de RF-13 / CA-8, depois da conferência das vagas e antes de qualquer mudança na entidade. Sem consulta nova: é a contagem que o método já faz. **Rodada 1 do `/gate` (item B15; decisão do orquestrador, confirmada pelo usuário em 2026-12-04):** `cidade` e `uf` entraram na trava, com a mesma assinatura e a mesma contagem, e o texto do 409 passou a "Esta oportunidade já tem inscrições aceitas: local, cidade, UF, início e modalidade não podem mudar. Se remover a oportunidade para publicar outra, quem já tem inscrição aceita perde a vaga." | RF-13 / CA-8, RS-48 |
| Lista de inscritos com as vagas (item 16) | `InscricoesOportunidadeResponse` (record novo): `vagas` (`Oportunidade.vagas`), `vagasPreenchidas` (a contagem de `ACEITA`) e `inscricoes` (`PaginaResponse<InscritoResponse>`), montado por `de(oportunidade, vagasPreenchidas, inscricoes)`. `InscricaoService.listarPorOportunidade` passa a devolvê-lo, e `InscricaoController.listarPorOportunidade`, `ResponseEntity<InscricoesOportunidadeResponse>`; os parâmetros não mudam. O `InscritoResponse` não muda (RS-22) | RF-23 / CA-6 |
| Ordem das listas (item 18) | sem método novo: o `InscricaoService` descarta o `sort` do cliente e monta o `Pageable`, como o `OportunidadeService.listarMinhas`. `listarPorOportunidade`: `criadoEm` crescente e `id` crescente. `listarMinhas`: `criadoEm` decrescente e `id` decrescente. `findByOportunidadeId`, `findByUsuarioId` e `findByUsuarioIdAndOportunidadeId` continuam consultas derivadas, com a ordem vinda do `Pageable` | RF-20 / CA-9, RF-23 / CA-7, RS-26 |
| Listas com os dados relacionados (rodada 1 do `/gate`) | `InscricaoRepository`, sem método novo e com as mesmas assinaturas: `findByOportunidadeId` ganha `@EntityGraph(attributePaths = "usuario")`, e `findByUsuarioId` e `findByUsuarioIdAndOportunidadeId`, `@EntityGraph(attributePaths = { "oportunidade.organizacao", "oportunidade.categoria" })`. Continuam consultas derivadas, com a ordem vinda do `Pageable`: a anotação faz a consulta da página trazer junto o usuário (lista de inscritos, [UC-19](sequencia/UC-19-listar-inscricoes-da-oportunidade.md)) ou a oportunidade com a organização e a categoria (as próprias inscrições, [UC-22](sequencia/UC-22-listar-minhas-inscricoes.md)), no lugar de consultas a mais por inscrição. As respostas e as mensagens dos dois diagramas não mudam | RF-20, RF-23 |
| Minhas inscrições (itens 1 e 3) | `InscricaoResponse.oportunidadeEditadaEm` (`Oportunidade.editadaEm`; nulo na nunca editada). `InscricaoResponse.de(inscricao)`, com a mesma assinatura: quando `Oportunidade.estaDisponivel()` é falso, `oportunidadeInicio`, `oportunidadeLocal`, `oportunidadeModalidade` e `oportunidadeEditadaEm` saem nulos, em qualquer status; `oportunidadeTitulo`, `organizacaoNome` e `oportunidadeDisponivel` saem sempre. A data da inscrição já era `criadoEm` | RF-20 / CA-3, CA-7; RS-14 |
| Mensagem normalizada (item 14) | `InscricaoService.criar` e `atualizarMensagem`: `TextoNormalizado.semInvisiveis(mensagem)`; nulo quando ausente ou vazia por `TextoNormalizado.normalizar`. A dependência `InscricaoService ..> TextoNormalizado` é nova; a classe utilitária não muda | RF-19 / CA-13, RS-16 |
| Inscrição cancelada no meio do aceite (item 29) | `InscricaoService.alterarStatus` grava com `saveAndFlush` (herdado) e converte `OptimisticLockingFailureException` em `NaoEncontradoException`: 404, nunca 500. `criar` já gravava com `saveAndFlush`. **Rodada 1 do `/gate`:** a mesma conversão passa a valer nas outras duas gravações, com as mesmas assinaturas: `atualizarMensagem` chama `save(inscricao)` e, em seguida, `flush()` ([UC-23](sequencia/UC-23-editar-mensagem-da-inscricao.md)); `cancelar` chama `delete(inscricao)` e, em seguida, `flush()` ([UC-24](sequencia/UC-24-cancelar-inscricao.md)). `flush()` é herdado do `JpaRepository`, como na remoção de categoria. Quando outro pedido apagou a inscrição entre a leitura e a gravação, o `UPDATE` ou o `DELETE` não altera linha, e a resposta é 404, "Inscrição não encontrada.", e não 409 nem 500 | RF-22 / CA-1, CA-5, CA-8; RF-21 / CA-6; RS-23 |
| Relógio injetado | o construtor do `InscricaoService` recebe `Clock` (o mesmo bean do `OportunidadeService`): `criar` compara o prazo com `LocalDate.now(clock)` e grava `criadoEm` com `LocalDateTime.now(clock)`. Lacuna do contrato de 2026-12-04, apontada pelo `test-writer`; nenhum método novo | RF-19 / CA-4 |
| Entidade | `Inscricao` não ganha campo: `status_alterado_em` não foi criado (item 23; o RR-10 fica reafirmado). `Oportunidade.estaDisponivel()`, que já estava no diagrama, é construído nesta fatia. **Rodada 1 do `/gate`:** a classe `Inscricao` ganha a anotação `@DynamicUpdate`, do Hibernate, sem campo, coluna nem migração: o `UPDATE` leva só as colunas alteradas. É o que impede a corrida entre a mensagem e o status: a mensagem salva pela pessoa ([UC-23](sequencia/UC-23-editar-mensagem-da-inscricao.md)) não regrava o `status` lido antes do aceite, e o status gravado pela organização ([UC-20](sequencia/UC-20-alterar-status-da-inscricao.md)) não regrava a mensagem antiga. A `Inscricao` continua sem `versao` | RS-23 |
| Regras de perfil | `SecurityConfig`: `POST /api/inscricoes`, `GET /api/inscricoes/minhas`, `PUT /api/inscricoes/*` e `DELETE /api/inscricoes/*`, só `CIDADAO`; `GET /api/inscricoes` e `PUT /api/inscricoes/*/status`, só `ORGANIZACAO`. São as regras da tabela de rotas, sem mudança | RS-08 a RS-10 |

### Frontend da fatia 5

Só `inscricaoService` chama os endpoints 26 a 31, com as seis funções da
[tabela de serviços](#frontend-páginas-serviços-e-chamadas), que não mudou. O que segue é o uso
delas por página e por componente de pasta de página; janelas, textos, foco e `Toast` são
apresentação e estão nas tabelas "Na tela" de cada caso de uso. Na rodada 1 do `/gate`
(2026-12-04), o contrato passou a dizer quem faz cada chamada no código (o `InscricaoNoDetalhe` e
o `InscricaoNaLista`), que a carga da edição é paralela, e a listar as peças só de apresentação;
nenhuma função de serviço, rota ou chamada nova.

| Peça | Contrato | Requisito |
|---|---|---|
| `inscricaoService` (módulo novo, `services/inscricaoService.js`) | `criar(dados)`, `listarMinhas(parametros)`, `atualizarMensagem(id, dados)`, `cancelar(id)`, `listarPorOportunidade(parametros)` e `alterarStatus(id, dados)`, cada uma com uma chamada ao `apiClient` | RF-19 a RF-24 |
| `OportunidadeDetalhePage` e `InscricaoNoDetalhe` (pasta da página) | para o `CIDADAO`, com a oportunidade aberta **ou encerrada**, a página renderiza o `InscricaoNoDetalhe` depois do detalhe, e é ele, e não a página, que chama `inscricaoService.listarMinhas({ oportunidadeId })` ao montar; "Tentar de novo" refaz só essa chamada. É ele também que chama `inscricaoService.criar({ oportunidadeId, mensagem })`, no envio do formulário. Props e regras na [lista de páginas e componentes](#frontend-páginas-serviços-e-chamadas), no [UC-11](sequencia/UC-11-ver-detalhe-da-oportunidade.md) e no [UC-21](sequencia/UC-21-inscrever-se.md) | RF-16 / CA-2, CA-3, CA-11; RF-19 |
| `OportunidadeFormPage` | **chamada nova, só na edição:** em paralelo com `oportunidadeService.detalhar(id)` (as duas e `categoriaService.listar()` partem juntas, num `Promise.all`, sem que uma espere a outra; bloco `par` do [UC-17](sequencia/UC-17-editar-oportunidade.md)), chama `inscricaoService.listarPorOportunidade({ oportunidadeId, size: 1 })` e lê só `vagasPreenchidas`. Com `vagasPreenchidas` maior que zero, local, cidade, UF, início e modalidade abrem desativados (a cidade e a UF, desde a rodada 1 do `/gate`), e o `PUT` leva os valores carregados; se a chamada falha, os cinco ficam editáveis, sem mensagem, e a garantia é o 409 do `PUT` | RF-13 / CA-8, RS-22 |
| `MinhasInscricoesPage` e `InscricaoNaLista` (pasta da página) | a página chama `listarMinhas({ page })` e `cancelar(id)`; quem chama `atualizarMensagem(id, { mensagem })` é o `InscricaoNaLista`, que entrega o 200 à página por `aoSalvar(nova)`: a página troca o item pela resposta, sem pedir a lista. Depois do 204 de `cancelar` (ou do 404 que vem depois de uma tentativa sem confirmação), a página pede a lista de novo, na mesma página ou na anterior. Props e regras na [lista de páginas e componentes](#frontend-páginas-serviços-e-chamadas) e no [UC-23](sequencia/UC-23-editar-mensagem-da-inscricao.md) | RF-20 a RF-22 |
| `InscricoesOportunidadePage` | `listarPorOportunidade({ oportunidadeId, page })`, lendo `vagas`, `vagasPreenchidas` e `inscricoes.conteudo`, `inscricoes.totalPaginas`; depois do 200 de `alterarStatus(id, { status })`, pede a lista de novo, na mesma página | RF-23, RF-24 |
| `MinhasOportunidadesPage` | o link "Ver inscrições" de cada cartão, para `/minhas-oportunidades/{id}/inscricoes`, só com a organização `APROVADA` (o status que a página já lê pelo UC-13) e nunca na removida; sem chamada nova | RF-23 / CA-8 |
| `Pagination` | a prop `titulo` e o foco no título da lista ([componentes](#componentes-reutilizáveis)); as três listas que já existem passam a prop | RNF-10 / CA-12 |
| `TituloDaLista` (componente reutilizável novo, em `components/TituloDaLista/`; só apresentação) | `TituloDaLista({ ref, rotulo, pagina, totalPaginas })`: o título do topo da lista, um `h2` com `tabIndex="-1"`. A `ref` é a mesma que a página passa na prop `titulo` do `Pagination`, e é também o alvo do foco "no título da lista" depois de uma ação. Com mais de uma página, o texto é o `rotulo` seguido de ": Página N de M" ("Inscrições: Página 2 de 3"); com uma só, o `rotulo`. Não chama a API nem guarda estado. Usado pelas cinco listas: `BuscaPage` ("Resultados"), `MinhasOportunidadesPage` ("Oportunidades"), `AdminOrganizacoesPage` ("Organizações"), `MinhasInscricoesPage` ("Inscrições") e `InscricoesOportunidadePage` ("Inscritos"). Sem arquivo de teste próprio: é exercitado pelos testes dessas páginas | RNF-10 / CA-12 |
| `JanelaDeConfirmacao` (`components/JanelaDeConfirmacao/`; só apresentação) | a janela de confirmação das duas ações destrutivas da fatia (cancelar a inscrição e recusar um inscrito), um `Modal` com o texto do que acontece, o botão destrutivo (`Button` com `variant="danger"`) e o botão seguro, que recebe o foco ao abrir. **Props:** `JanelaDeConfirmacao({ titulo, textoDoBotao, textoDeVoltar, aoConfirmar, aoFechar, children })`; `children` é o texto da consequência. `aoConfirmar()` é da página: é ela que chama `inscricaoService.cancelar(id)` ([UC-24](sequencia/UC-24-cancelar-inscricao.md)) e `inscricaoService.alterarStatus(id, { status })` ([UC-20](sequencia/UC-20-alterar-status-da-inscricao.md)) e devolve a promessa do pedido; o erro aparece num `Alert` dentro da janela, e no sucesso é a página que a fecha. `aoFechar()` fecha sem requisição; com o envio em andamento, o botão seguro e `Esc` não fecham. **Não chama a API**: nos dois diagramas, a mensagem para o `apiClient` sai da página. Substitui as duas janelas que a fatia tinha (uma por pasta de página). Textos nas tabelas "Na tela" dos dois casos de uso. Teste próprio: `JanelaDeConfirmacao.test.jsx`, além de `MinhasInscricoesPage.test.jsx` e `InscricoesOportunidadePage.test.jsx` | RF-22 / CA-6, RF-24 / CA-9 |
| `CampoDeMensagem` (`components/CampoDeMensagem/`; só apresentação) | o `FormField` da mensagem da inscrição, com `type="textarea"`, a dica de RF-19 / CA-7, o contador "0 de 500 caracteres" e a regra de tamanho da tela (`validarMensagem`: "A mensagem pode ter no máximo 500 caracteres.", sem chamar a API), que existia escrita duas vezes, igual, no `InscricaoNoDetalhe` e no `InscricaoNaLista` e agora existe uma vez só. **Props:** `CampoDeMensagem({ valor, erro, aoMudar, aoErro, id, label, ref })`; o rótulo ("Mensagem (opcional)" no detalhe, "Mensagem" na lista) e o `id` vêm de quem o usa, que guarda `valor` e `erro`. Sair do campo só acrescenta erro e nunca apaga o que o servidor mandou (RS-17). Não chama a API: quem chama `criar` e `atualizarMensagem` continua sendo cada um dos dois componentes. Também de apresentação, na pasta da `InscricoesOportunidadePage`: o `InscritoNaLista`, a linha de cada inscrito (com "Aceitar" e "Recusar"), que não chama a API (quem chama `alterarStatus` é a página), como o `InscricaoNaLista`. Teste próprio do campo: `CampoDeMensagem.test.jsx` | RF-19 / CA-7, CA-13; RF-21 / CA-3; RS-17 |
| `mensagens.js` | `semConfirmacao(erro)`, que já existe, passa a ser usada também no envio da inscrição e no cancelamento | RF-19 / CA-12, RF-22 / CA-8 |
| Estado da navegação | `state.minhasInscricoes`, posto pelo link do título na `MinhasInscricoesPage` com o `search` da lista, para o "Voltar para Minhas inscrições" do detalhe; nunca no endereço nem no armazenamento do navegador | RF-16 / CA-13, RS-07 |

## O que a fatia 6 acrescentou

Decisões do usuário em 2026-12-04, nos riscos de [`cenarios/fatia-6.md`](../cenarios/fatia-6.md) e
de [`cenarios/cnpj.md`](../cenarios/cnpj.md); [RS-51](../03-seguranca.md#rs-51),
[RS-52](../03-seguranca.md#rs-52), RR-27,
[ADR-039](../decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md) (CNPJ, corte mínimo) e
[ADR-040](../decisoes/ADR-040-limite-de-redefinicao-por-email-sem-ip.md) (limite da redefinição só
por e-mail). Nenhum endpoint novo: mudam os corpos e as respostas dos endpoints 9, 10, 11, 12, 14,
15, 16, 22, 33, 34 e 42 de [`05-arquitetura.md`](../05-arquitetura.md#endpoints), e um parâmetro de
consulta entra no 14. Os diagramas acima já trazem tudo; esta tabela diz o que mudou e onde.

| Classe ou peça | O que mudou | Requisito |
|---|---|---|
| `ConferenciaAprovacao` | quinto valor, `CNPJ_CONFERIDO`; cabe no `VARCHAR(40)` de `decisao_conferencia.conferencia`, sem migração de tipo | RF-08 / CA-37, RS-52 |
| `Organizacao` | `cnpj` (`String`, 14 posições normalizadas, ou nulo) e `normalizarCnpj(String cnpj)`, estático ([tabela dos métodos](#enumerações-e-entidades)). Trocar o CNPJ muda a `versao` como toda edição. **Correção do `/gate`:** `contaExcluidaEm` (`LocalDateTime`, coluna `conta_excluida_em` da `V4_1`), nula enquanto há responsável; só `UsuarioService.excluirConta` a grava | RF-03 / CA-14, RF-07 / CA-7, RS-52; RF-08 / CA-33, RF-27 / CA-6 |
| `DecisaoOrganizacao` | `cnpj`, a **cópia** do CNPJ gravado no momento da decisão, lida da entidade (aprovação e rejeição; nula sem CNPJ, nos registros anteriores à V4 e, desde 2026-12-05, depois da exclusão da conta da organização), e `confereCnpj(String cnpj)`, a regra única do selo | RF-08 / CA-37, RF-16 / CA-14, RS-52 |
| `DecisaoUsuario` e `AcaoUsuario` (novas) | o histórico de desativação: `usuarioId` e `autorId` **como números**, sem `@ManyToOne` (o registro sobrevive à exclusão das contas, como `DecisaoCategoria`); `acao` gravada como texto; `decididoEm` do relógio injetado; `motivo` como veio, nulo na reativação. Só inserção; **sem leitura nesta fatia**: nenhuma rota, tela nem consulta declarada | RF-25 / CA-8, RS-51 |
| `DecisaoUsuarioRepository` (novo) | `JpaRepository` de `DecisaoUsuario`, **sem método declarado**: o único usado é o `save` herdado, no UC-32 | RS-51 |
| `SituacaoUsuarioRequest` | `motivo` ([regras dos DTOs](#dtos-de-entrada)) | RF-25 / CA-8, RS-16 |
| `OrganizacaoRequest` | `cnpj`, com `@CnpjValido` | RF-03 / CA-14, RF-07 / CA-7, RS-52 |
| `CnpjValidoValidator` (novo) | `isValid(String cnpj, ConstraintValidatorContext context) boolean`; teto bruto de 30 caracteres (SG-10) ([regra](#segurança-inicialização-e-erros)) | RS-52, RS-16 |
| `OrganizacaoResponse` | `cnpj` e `semCnpj()`, de instância: devolve uma cópia com `cnpj` nulo, usada só pelo `cadastrar`, porque a rota do cadastro é pública (UC-02). `buscarMinha`, `atualizarMinha`, `listar` e a análise levam o número; aprovar e rejeitar também (só o `ADMIN` os chama). **Correção do `/gate`:** `contaExcluidaEm`, depois de `editadoEm` ([DTOs de saída](#dtos-de-saída)) | RF-07 / CA-7, RS-22, RS-52; RF-08 / CA-33 |
| `AnaliseOrganizacaoResponse` | `cnpjsRepetidos` (`List<NomeRepetidoResponse>`) e a fábrica com quatro parâmetros (UC-44) | RF-08 / CA-38, RS-48, RS-52, RR-27 |
| `OportunidadeDetalheResponse` | `cnpjConferidoEm` (`LocalDate`, nulo sem selo), nunca o número; a fábrica ganha o terceiro parâmetro (UC-11) | RF-16 / CA-14, CA-15, RS-52 |
| `OrganizacaoController.listar` e `OrganizacaoService.listar` | parâmetro `contaExcluida` (`boolean`, falso quando ausente): verdadeiro lê `OrganizacaoRepository.findByUsuarioIsNull(pageable)` e ignora `status`; falso continua com as duas consultas de antes (UC-25) | RF-08 / CA-33, RF-27 / CA-6 |
| `OrganizacaoService.cadastrar` e `atualizarMinha` | gravam `Organizacao.normalizarCnpj(request.cnpj())`; repetido não é recusado nem revelado. `atualizarMinha` aceita o CNPJ em qualquer status; numa `APROVADA`, a troca não volta a `PENDENTE` e o selo some na leitura seguinte (UC-14) | RF-03 / CA-14, RF-07 / CA-7, RS-52 |
| `OrganizacaoService.aprovar` | só a partir de `PENDENTE` (409 "Esta organização já foi analisada."); `CNPJ_CONFERIDO` sozinho, 400 "Marque pelo menos um item além do CNPJ." (SG-8); `CNPJ_CONFERIDO` sem CNPJ, 400; selo de outra organização com responsável sobre o mesmo CNPJ, 409 (SG-9); grava com `saveAndFlush` e troca a `OptimisticLockingFailureException` por `ConflitoException("Esta organização já foi analisada.")`; a cópia do CNPJ no registro. Ordem das conferências no [UC-26](sequencia/UC-26-aprovar-organizacao.md) | RF-08 / CA-34, CA-36, CA-37, CA-39, RS-15, RS-23, RS-52 |
| `OrganizacaoService.rejeitar` | só de `PENDENTE` ou `APROVADA` (a `REJEITADA`, 409); `saveAndFlush` com a mesma conversão; a cópia do CNPJ no registro (UC-27) | RF-08 / CA-34, CA-35, RS-15, RS-52 |
| `OrganizacaoService.consultarAnalise` | lê também `findByCnpjStartingWithAndIdNotOrderByIdAsc(raiz, id)`, com `raiz` igual às 8 primeiras posições do CNPJ gravado (organização sem CNPJ não consulta), em qualquer status e com ou sem responsável (UC-44) | RF-08 / CA-38, RS-48, RR-27 |
| `OrganizacaoRepository` | `findByUsuarioIsNull(Pageable pageable)` e `findByCnpjStartingWithAndIdNotOrderByIdAsc(String raiz, Long id)`, derivadas, com parâmetro (RS-18). O `StartingWith` vira `LIKE ?%`: a `raiz` só tem `0-9` e `A-Z`, porque vem do CNPJ já normalizado, e nunca leva `%` nem `_`. Quem fica só com o CNPJ igual, ou só com as de responsável, é o service | RF-08 / CA-33, CA-38, CA-39, RS-18 |
| `OportunidadeService.detalhar` | com CNPJ na organização, `DecisaoOrganizacaoRepository.buscarUltimasPorOrganizacao(List.of(organizacaoId))` e `confereCnpj(organizacao.getCnpj())`; verdadeiro, `cnpjConferidoEm` é a data de `decididoEm`. As conferências são lidas dentro da transação de leitura (UC-11) | RF-16 / CA-14, RS-52 |
| `OportunidadeService.removerDaOrganizacao(Long organizacaoId, Long usuarioId)` (novo) | chamado só por `UsuarioService.excluirConta`, na transação dela: `findByOrganizacaoIdAndRemovidaFalse(organizacaoId)`; para cada uma, `removida` verdadeiro, `saveAndFlush(oportunidade)` e `DecisaoOportunidadeRepository.save(decisaoOportunidade)`, com `REMOVIDA`, `autorPerfil` `ORGANIZACAO`, `autorId` igual a `usuarioId`, o instante do relógio injetado e a cópia do título, sem motivo. A falha de versão vira `ConflitoException("Os dados da oportunidade mudaram. Confira de novo.")` e desfaz a exclusão inteira (UC-08) | RF-27 / CA-6, RS-50, RS-23 |
| `OportunidadeRepository` | volta `findByOrganizacaoIdAndRemovidaFalse(Long organizacaoId)`, derivada, sem paginação; sai `marcarRemovidasPorOrganizacaoId`. **Correção do `/gate`:** `contarDisponiveisAbertasAgrupadasPorCategoria(LocalDate hoje)` e `contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(LocalDate hoje)`, duas consultas com `group by`, substituem `contarDisponiveisAbertasPorCategoria` e `contarDisponiveisAbertasPorPublicoPrioritario`, que saem do contrato ([consultas JPQL](#repositories)) | RS-50; RF-26 / CA-1, RS-14 |
| `OportunidadeService.calcularIndicadores` (correção do `/gate`) | duas consultas agrupadas no lugar de uma contagem por categoria e uma por público (13 com os dados iniciais); os zeros são completados em memória: cada categoria de `findAllByOrderByNomeAsc()`, na ordem do nome, e cada valor de `PublicoPrioritario`, na ordem da enumeração, recebe o total da sua linha ou 0 quando a consulta não a trouxe. A resposta não muda ([UC-12](sequencia/UC-12-ver-indicadores.md)) | RF-26 / CA-1, CA-2, RS-14 |
| `UsuarioService.atualizarEu` (correção do `/gate`) | o mesmo corte do nome de `criarUsuario`: apara as pontas (espaço comum e U+00A0), recusa o aparado com menos de 2 caracteres com `CampoInvalidoException("nome", "O nome deve ter de 2 a 120 caracteres.")` (400 `campos.nome`, nada gravado) e grava o aparado ([UC-06](sequencia/UC-06-editar-proprios-dados.md)) | RF-05 / CA-2, RS-16 |
| `UsuarioService.alterarSituacao` | com `ativo` falso, confere o `motivo` depois do 404; situação igual à gravada devolve sem gravar nem registrar; senão `save(usuario)` e `DecisaoUsuarioRepository.save(decisaoUsuario)`, na mesma transação (UC-32) | RF-25 / CA-8, RS-51 |
| `UsuarioService.excluirConta` | para a `ORGANIZACAO`, chama `OportunidadeService.removerDaOrganizacao` no lugar da atualização em lote; a dependência `UsuarioService --> OportunidadeRepository` vira `--> OportunidadeService`. **Correção do `/gate`:** onde põe o responsável em nulo, grava também `contaExcluidaEm` com `LocalDateTime.now(clock)`, antes do `save(organizacao)`, na mesma transação (UC-08); nenhuma assinatura muda. **Decisão do usuário em 2026-12-05:** depois de `removerDaOrganizacao`, lê as decisões com `DecisaoOrganizacaoRepository.findByOrganizacaoIdOrderByDecididoEmDescIdDesc(organizacao.getId())` e põe `cnpj` em nulo em cada uma (gravadas pela transação, sem `save`), e põe `cnpj` em nulo na organização antes do `save(organizacao)`; a dependência `UsuarioService --> DecisaoOrganizacaoRepository` entra, sem método novo | RF-27 / CA-6, RS-50, RS-34, RS-52 |
| `AuthController`, `RedefinicaoSenhaService`, `LimiteRedefinicaoService` | sem IP: `pedirRedefinicao(request)`, `redefinirSenha(request)`, `registrarPedido(email)`; saem `conferirTentativa`, `registrarTentativaInvalida`, `MAXIMO_DE_PEDIDOS_POR_IP`, `MAXIMO_DE_TENTATIVAS_INVALIDAS` e `JANELA_DE_TENTATIVAS`. A redefinição não responde mais 429 (UC-36, UC-37) | RF-29 / CA-7, RS-38, ADR-040 |
| `LinkRedefinicaoService.enviar` | captura qualquer exceção e escreve uma linha com o id da conta, quando o conhece, e o tipo do erro (nome simples da classe); o descarte da fila cheia e o 429 escrevem, cada um, uma linha sem e-mail nem IP. **Correção do `/gate`:** sem `@Transactional`, grava com `saveAndFlush` e só envia depois da gravação confirmada (UC-36) | RS-36, RS-33, RS-37, RS-42 |
| `LimiteRedefinicaoService` (correção do `/gate`) | tabela fixa de 65 536 contadores (`CONTADORES`), escolhidos pelo SHA-256 do e-mail normalizado com sal secreto, sem despejo; sai `TETO_DE_ENTRADAS`. O 429 vem só do limite do contador (UC-36) | RS-38, ADR-040 |
| `AsyncConfig` (correção do `/gate`; bean de configuração, fora do diagrama) | política de rejeição própria do executor: escreve uma linha fixa no log e descarta a tarefa, sem exceção para a requisição (UC-36) | RS-36, RS-42 |
| `AdminInicializador` | `CONTATO_EMAIL` (IN-5), com o `Environment` para o perfil; o único método público continua `run` (UC-33) | RS-29 |
| `DemoInicializador` | `existsByEmail` em cada e-mail da demonstração antes de gravar (UC-34). **Correção do `/gate`:** recebe também o `Clock` (prazo e início das oportunidades contados do dia do relógio injetado) e usa as categorias pelos ids 1 a 6 das seis categorias da migração V2, sem consultá-las (atalho registrado no código) | RNF-08 / CA-1, RS-29 |

Decidido no contrato, sem pergunta: `contaExcluida` é `boolean` com padrão falso, e não um
valor a mais de `StatusOrganizacao`, porque a organização sem responsável tem um status gravado
que continua valendo no histórico; a unicidade do CNPJ conferido é da aplicação (409), e não do
banco, porque ela depende da última decisão, que nenhuma restrição de tabela enxerga; a política
de descarte do executor que escreve a linha de log fica num bean de configuração, sem método
público.

### Frontend da fatia 6

Nenhuma função de serviço nova: as chamadas da fatia usam as funções que já estão na
[tabela de serviços](#frontend-páginas-serviços-e-chamadas), com corpos e parâmetros novos. Uma
chamada nova num componente: `organizacaoService.buscarMinha()` na `JanelaDeExclusao` da `MeusDadosPage`, ao abrir. Janelas, textos,
foco e `Toast` são apresentação e estão nas tabelas "Na tela" de cada caso de uso.

| Peça | Contrato | Requisito |
|---|---|---|
| `AdminUsuariosPage` e `JanelaDeDesativacao` (pasta da página) | "Desativar" abre a janela; a página chama `usuarioService.alterarSituacao(id, { ativo: false, motivo })` pela prop `aoDesativar`, e `alterarSituacao(id, { ativo: true })` direto em "Reativar"; "Esta é a sua conta." na linha da própria conta. Props na [lista de páginas](#frontend-páginas-serviços-e-chamadas) ([UC-32](sequencia/UC-32-desativar-ou-reativar-usuario.md)) | RF-25 / CA-7 a CA-10 |
| `src/validacao.js` | ganha `validarMotivo(motivo)`, a regra do motivo do `ADMIN` no valor bruto ("Informe o motivo."; "O motivo deve ter de 10 a 500 caracteres."), que sai de dentro do `JanelaDeRemocao.jsx`; usada pela `JanelaDeRemocao` e pela `JanelaDeDesativacao`. O `validarMotivo` de `validarDecisao.js`, da rejeição de organização, continua onde está, com a mensagem dele | RF-18 / CA-3, RF-25 / CA-8, RS-17 |
| `validarDecisao.js` (pasta da `AdminOrganizacoesPage`) | `validarAprovacao(conferencias, observacao)` ganha a regra "Marque pelo menos um item além do CNPJ." quando só `CNPJ_CONFERIDO` está marcado (SG-8) | RF-08 / CA-37, RS-17 |
| `src/cnpj.js` (novo módulo) | `validarCnpj(cnpj)`: devolve "CNPJ inválido. Confira os números e as letras ou deixe o campo em branco." ou nada, com a mesma regra do `CnpjValidoValidator` (vazio passa; teto bruto de 30); `formatarCnpj(cnpj)`: do texto de 14 posições para `11.222.333/0001-81`, só para exibir. Não chama a API | RF-03 / CA-14, RF-07 / CA-7, RF-08 / CA-37, RS-17, RS-52 |
| `CamposDaOrganizacao` | o campo opcional "CNPJ", com a dica "Opcional. Coletivos e grupos sem CNPJ também podem se cadastrar. O número só aparece para a equipe do Tsugira e para a sua organização.", validado por `validarCnpj` ao sair e no envio; usado pelo cadastro e pela `MinhaOrganizacaoPage`, que mostra o valor gravado com `formatarCnpj` e, na `APROVADA`, avisa que trocar o CNPJ tira o selo até uma nova análise | RF-03 / CA-14, RF-07 / CA-7 |
| `MeusDadosPage`, `FormularioDosDados`, `FormularioDaSenha`, `SecaoDeExclusao` e `JanelaDeExclusao` | a página monta os três formulários, cada um com a própria chamada ([lista de páginas](#frontend-páginas-serviços-e-chamadas)); para a `ORGANIZACAO`, `organizacaoService.buscarMinha()` roda **ao abrir a `JanelaDeExclusao`**, só pelo nome da organização no texto da exclusão; o campo da senha fica dentro da janela; "Sua conta foi excluída." no `Toast` da página inicial ([UC-08](sequencia/UC-08-excluir-conta.md)) | RF-05 / CA-11, RF-27 / CA-9 a CA-12 |
| `AdminOrganizacoesPage` e `JanelaDeAprovacao` | o filtro "Conta excluída" (`status=CONTA_EXCLUIDA` no endereço, `{ contaExcluida: true, page }` na chamada a `organizacaoService.listar`), com "Conta excluída em dd/mm/aaaa" (`contaExcluidaEm` por `formatarData`) no lugar do status (correção do `/gate`); o 409 de "já analisada" fecha a janela e pede a lista de novo; a janela mostra o CNPJ com `formatarCnpj`, o aviso de CNPJ repetido e a quinta caixa só com CNPJ ([UC-25](sequencia/UC-25-listar-organizacoes.md), [UC-26](sequencia/UC-26-aprovar-organizacao.md), [UC-44](sequencia/UC-44-consultar-analise-da-organizacao.md)) | RF-08 / CA-33, CA-36 a CA-39 |
| `DadosDaOportunidade` | o selo "CNPJ verificado", só com `cnpjConferidoEm`, com ícone decorativo e a data por `formatarData` (só apresentação) | RF-16 / CA-14 |
| `IndicadoresPage` | `ErroAoCarregar` com `MSG_CARREGAR_FALHOU`, de `mensagens.js`, e as tabelas do UC-12 (só apresentação) | RF-26 / CA-3 a CA-5 |
| `EsqueciSenhaPage` | depois do 202, a mensagem toma o lugar do formulário e recebe o foco (só apresentação) | RF-29 / CA-2 |
| `NovaSenhaPage` | o 400 do token troca os campos por um `Alert` com "Este link não vale mais. Peça um novo."; falha sem confirmação (`semConfirmacao`), "Não sabemos se a senha foi alterada..." ([UC-37](sequencia/UC-37-redefinir-senha.md)); sem o tratamento do 429 | RF-29 / CA-13, CA-14 |

## O que a publicação de teste acrescentou

Plano aprovado pelo usuário em 2026-12-05, sobre os itens "Agora" de
[`cenarios/publicacao-de-teste.md`](../cenarios/publicacao-de-teste.md) e a busca na lista de
usuários, pendência do PR #27; RS-29, RS-33 e RS-41 revistos, RS-55 novo
([`03-seguranca.md`](../03-seguranca.md), com os pontos PT-7 a PT-12 da seção 8). Nenhum endpoint
a mais: o 8 de [`05-arquitetura.md`](../05-arquitetura.md#endpoints) troca de verbo e de rota,
de `GET /api/usuarios` para `POST /api/usuarios/busca`. Um DTO de entrada novo
(`BuscaUsuariosRequest`); nenhuma entidade, enumeração nem dependência nova. Os diagramas acima já
trazem tudo; esta tabela diz o que mudou e onde.

| Classe ou peça | O que mudou | Requisito |
|---|---|---|
| `BuscaUsuariosRequest` (novo; record de entrada) | `situacao`, `perfil` e `busca`, os três opcionais e do tipo `String` ([regras dos DTOs](#dtos-de-entrada)). É o corpo de `POST /api/usuarios/busca` | RF-25 / CA-1, CA-11 a CA-14, RS-16, RS-33 |
| `UsuarioController.listar(BuscaUsuariosRequest request, Pageable pageable)` | era `listar(Pageable pageable)`, em `GET /api/usuarios`; passa a atender `POST /api/usuarios/busca`, com o corpo validado (`@Valid`) e `page` e `size` na consulta. Continua respondendo 200 com a página, sem criar nada. `GET /api/usuarios` deixa de existir, e a regra de perfil dele no `SecurityConfig` dá lugar à de `POST /api/usuarios/busca`, só `ADMIN` ([UC-31](sequencia/UC-31-listar-usuarios.md)) | RF-25 / CA-1, CA-11, RS-08, RS-10, RS-33 |
| `UsuarioService.listar(BuscaUsuariosRequest request, Pageable pageable)` | era `listar(Pageable pageable)`. Só leitura. `situacao` ausente ou `ATIVAS` vira `ativo` verdadeiro, `DESATIVADAS`, falso, e `TODAS`, nulo; `perfil` vira o valor de `Perfil`, ou nulo. A `busca` é aparada com `aparar`: vazia, vira nula; com 1 caractere, `CampoInvalidoException("busca", "A busca deve ter de 2 a 254 caracteres.")`; senão, passada a minúsculas. Chama `UsuarioRepository.listarComFiltros(ativo, perfil, busca, pageable)` com um `PageRequest` novo, só com o número e o tamanho da página e a ordem `id` crescente: o `sort` do cliente continua descartado. O termo nunca vai para o log | RF-25 / CA-1, CA-11, CA-13, CA-14, CA-16, RS-16, RS-26, RS-33 |
| `UsuarioService.alterarSituacao` (mesma assinatura) | o service passa a receber o valor de `ADMIN_EMAIL` do ambiente. Depois do 404, do 409 da própria conta, do motivo e do "nada muda", um ramo novo: `ativo` verdadeiro para conta de perfil `ADMIN` desativada cujo e-mail não é o `ADMIN_EMAIL` (os dois pela `Usuario.normalizarEmail`) lança `ConflitoException("Só a conta do ADMIN_EMAIL atual pode ser ADMIN ativa. Para reativar esta conta, troque o ADMIN_EMAIL e reinicie o sistema.")`: 409, sem gravar a conta nem o registro ([UC-32](sequencia/UC-32-desativar-ou-reativar-usuario.md)) | RF-25 / CA-18, RS-55 (PT-8), RS-51 |
| `IndicadoresResponse`, `IndicadorController` e `OportunidadeService.calcularIndicadores(boolean demonstracao)` | o record ganha `demonstracao`; o `IndicadorController` recebe o valor de `DEMO_ATIVA` do ambiente (falso quando ausente) e o passa ao service, que era `calcularIndicadores()` e só o copia para a resposta. `consultar()` não muda de assinatura, e a operação continua pública e sem parâmetros ([UC-12](sequencia/UC-12-ver-indicadores.md)) | RNF-08 / CA-4 (decisão 6 dos cenários; desde a busca ampliada, RNF-08 / CA-5), RS-09, RS-22 |
| `UsuarioRepository` | `listarComFiltros(Boolean ativo, Perfil perfil, String busca, Pageable pageable)`, JPQL ([consultas JPQL](#repositories)), e `findByPerfilAndAtivoTrueAndIdNot(Perfil perfil, Long id)`, derivada. `findAll(Pageable)` deixa de ser usado | RF-25 / CA-1, CA-11, CA-13, RS-18, RS-26; RS-55 |
| `AdminInicializador` | travas de ambiente novas (RS-29, RS-41) e a conta `ADMIN` única (RS-55), com `DecisaoUsuarioRepository` e `RedefinicaoSenhaRepository` ([responsabilidade](#segurança-inicialização-e-erros), [UC-33](sequencia/UC-33-criar-admin-na-inicializacao.md)). O único método público continua `run` | RNF-08 / CA-2, CA-3; RS-29, RS-41, RS-51, RS-55 |
| `DecisaoUsuario` | nenhum campo novo. `autorId` passa a aceitar nulo, que quer dizer "o sistema" (a migração `V4_2` torna `decisao_usuario.autor_id` anulável); e o `motivo` deixa de ser sempre nulo em `REATIVAR`: a reativação feita na inicialização grava "ADMIN_EMAIL atual". Os registros do `ADMIN` (UC-32) continuam com o autor da sessão e sem motivo na reativação | RS-51, RS-55 |
| `apiClient` | a resposta que não vem da API: 502, 503 e 504 sem `application/problem+json`, e 2xx com corpo que não é JSON ([linha do `apiClient`](#frontend-páginas-serviços-e-chamadas)). Nenhuma função nova | RNF-10 / CA-19, RS-23 |
| `AdminUsuariosPage` e `usuarioService.listar(filtros, page)` | situação, perfil e página no endereço; o termo da busca só na memória da página; a função do serviço era `listar(parametros)` e passa a `post("/api/usuarios/busca?page=" + page, filtros)` ([lista de páginas e chamadas](#frontend-páginas-serviços-e-chamadas)) | RF-25 / CA-1, CA-12, CA-14 a CA-17, RNF-10 / CA-12, RS-17, RS-33 |
| `Layout` de `App.jsx` | chama `indicadorService.consultar()` e, com `demonstracao` verdadeiro, mostra o aviso fixo "Site de demonstração: as oportunidades são fictícias." em toda tela ([componentes](#componentes-reutilizáveis)). Nenhum componente novo no contrato: o elemento do aviso é de tela. `vite.config.js` não muda: `envPrefix` continua só `'CONTATO_'`. (A faixa saiu na [busca ampliada](#o-que-a-busca-ampliada-acrescentou): o mesmo valor mostra a linha de site de teste no rodapé e nos cadastros, RNF-08 / CA-5) | RNF-08 / CA-4 (decisão 6 dos cenários), RS-09, RS-27 |
| Título da aba (decisão do usuário em 2026-12-05; só apresentação, sem chamada de API) | o da página inicial passa a só "Tsugira"; o `frontend/index.html` volta a ter `<title>`, com "Tsugira", que vale até o React carregar; e o título deixa de levar prefixo de erro ([título da aba](#componentes-reutilizáveis)). Com o prefixo saíram as props que só o alimentavam: `aoMudarErro` e `aoRecusar` do `FormularioDosDados`, `aoMudarErros` e `aoRecusar` do `FormularioDaSenha` e `erros`, `setErros` e `aoRecusar` da `JanelaDeCategoria`, cujas mensagens de campo passam a ficar no próprio componente ([lista de páginas](#frontend-páginas-serviços-e-chamadas)). `JanelaDeAprovacao`, `JanelaDeDesativacao`, `InscricaoNoDetalhe` e `InscricaoNaLista` têm as props que a mesma lista já trazia, conferidas com o código | RF-28 / CA-1, RNF-10 / CA-14 |

Decidido no contrato: a lista de usuários tem um caminho só, o `POST`, e o `GET /api/usuarios`
sai, para o total de endpoints não mudar e a regra de perfil não ficar em dois lugares; os dois
filtros vão no corpo como texto, com `@Pattern`, e não como enumeração, porque o
`ValorDeEnumValidator` recusa nulo e os dois são opcionais; a consulta é JPQL com `@Query`, como
as do `OportunidadeRepository`, e não `Specification`, que o projeto não usa; as travas de
ambiente ficam no `AdminInicializador`, onde já estava a do `CONTATO_EMAIL`, sem classe nova; o
sinal de demonstração vai num campo de `GET /api/indicadores`, a única resposta pública que é um
objeto próprio e não depende de parâmetro, sem operação pública nova e sem prefixo novo no build
(PT-12). O custo: a cada carga do site, uma chamada a mais, com as três consultas do UC-12; se
pesar, o sinal ganha operação própria, e o RS-09 muda antes. Conferir na documentação oficial
antes do código: `@Pattern` aceitar o valor nulo, de que os dois filtros opcionais dependem; a
expressão `escape` do Spring Data numa consulta paginada, com a contagem derivada; as propriedades de prazo do Jakarta Mail para os 10 segundos do RS-42; e a sintaxe do
`netlify.toml`.

### Busca por texto na busca pública

Pedido do usuário em 2026-12-05, na mesma branch: o filtro "O que você procura?" da busca de
oportunidades (RF-15 / CA-14, a API, e CA-15, a tela; RS-16, RS-18, RS-23, RS-26). Nenhum
endpoint, DTO, entidade, classe, tabela, índice nem migração novos: um parâmetro a mais em três
métodos que já existiam. O percurso está em [UC-10](sequencia/UC-10-buscar-oportunidades.md).
**As assinaturas, a mensagem e a consulta desta seção foram substituídas no mesmo dia pela
[busca ampliada](#o-que-a-busca-ampliada-acrescentou); o que segue é o registro.**

| Classe ou peça | O que mudou | Requisito |
|---|---|---|
| `OportunidadeController.buscar(String cidade, Long categoriaId, PublicoPrioritario publicoPrioritario, String texto, Pageable pageable)` | era `buscar(String cidade, Long categoriaId, PublicoPrioritario publicoPrioritario, Pageable pageable)`. `texto` é parâmetro de consulta opcional, `@RequestParam(required = false)`, **sem `@Size`**, repassado ao service como veio. A rota, o perfil (público) e a resposta não mudam | RF-15 / CA-14, RS-09 |
| `OportunidadeService.buscar(String cidade, Long categoriaId, PublicoPrioritario publicoPrioritario, String texto, Pageable pageable)` | era sem o `texto`. Apara o `texto` com `UsuarioService.aparar` e recusa o aparado fora de 2 a 80 caracteres com `CampoInvalidoException("texto", "O texto da busca deve ter de 2 a 80 caracteres.")` ([regra do service](#services)); passa o aparado, ou nulo, ao repositório. Relação nova no diagrama: `OportunidadeService ..> UsuarioService : aparar` | RF-15 / CA-14, RS-16, RS-23 |
| `OportunidadeRepository.buscarDisponiveisAbertas(String cidade, Long categoriaId, PublicoPrioritario publicoPrioritario, String texto, LocalDate hoje, Pageable pageable)` | era sem o `texto`. A consulta JPQL ganha a condição do trecho em `titulo` ou em `descricao`, com `ESCAPE` ([consultas JPQL](#repositories)) | RF-15 / CA-14, RS-18, RS-26 |
| `oportunidadeService.buscar(parametros)` e `BuscaPage` | a função não muda; `parametros` passa a levar `texto` quando aplicado. A página ganha o campo "O que você procura?", primeiro do formulário, com o texto no endereço (`?texto=`), e a regra de 2 a 80 caracteres conferida antes de chamar a API ([lista de páginas e chamadas](#frontend-páginas-serviços-e-chamadas)) | RF-15 / CA-15, RS-17 |
| `BuscaPage`, lista vazia (só apresentação) | com filtro aplicado e lista vazia, um só "Limpar filtros", o de baixo da mensagem; o do formulário não aparece | RF-15 / CA-5, CA-9 |
| `Navbar` (só apresentação) | "Buscar oportunidades" sai também de `/oportunidades` e, onde aparece, tem fundo preenchido ([componentes](#componentes-reutilizáveis)) | RNF-10 / CA-17 |

Decidido no contrato: o `texto` vem **depois** de `publicoPrioritario` nos três métodos, junto
dos outros filtros e antes de `hoje` e de `pageable`, que continuam por último; a conferência do
tamanho fica **só no service**, porque o critério conta o texto aparado e o `@Size` do parâmetro
contaria o valor recebido (" a " passaria, e 80 caracteres com um espaço na ponta seriam
recusados), e por isso a `cidade`, que o servidor não apara, continua no `@Size` e o `texto`, não;
a recusa usa a `CampoInvalidoException` e o tratador que já existem, sem validador nem DTO novos;
o corte das pontas é o `UsuarioService.aparar`, o único do projeto, e não o
`TextoNormalizado.normalizar`, que também reduziria os espaços do meio e mudaria a conta do
tamanho; a consulta continua JPQL com `@Query`, no padrão de `listarComFiltros`; e não há índice
novo, porque o `LIKE` com o trecho no meio não o usaria. O parâmetro presente e vazio (`texto=`)
responde 400, como o texto só de espaços: sem filtro é só o parâmetro ausente. A conferir no
teste, antes do código: o `@RequestParam` de `String` entregar o parâmetro vazio como texto vazio,
e não como nulo.

### Contrato OpenAPI só no perfil `dev`

Decisão do usuário em 2026-12-05, depois da primeira subida no Northflank
([RS-09](../03-seguranca.md#rs-09) e
[ADR-023](../decisoes/ADR-023-openapi-so-o-documento-e-publico.md), revistos). Nenhum endpoint,
DTO, entidade nem método público novo ou alterado; os pares públicos passam de 13 para 12 no
perfil padrão.

| Classe ou peça | O que mudou | Requisito |
|---|---|---|
| `SecurityConfig` | `GET /v3/api-docs` sai da lista fixa de pares públicos e só entra com `springdoc.api-docs.enabled=true`; os três pares da interface do Swagger continuam com `springdoc.swagger-ui.enabled=true`. Propriedade ausente vale como desligada. No perfil padrão, 12 pares; no `dev`, 16; desde a busca ampliada, 11 e 15 ([segurança](#segurança-inicialização-e-erros)) | RS-09, ADR-023 |
| `application.properties` (principal e de teste) e `application-dev.properties` | nos dois primeiros, `springdoc.api-docs.enabled=false`, `springdoc.swagger-ui.enabled=false` e `spring.jpa.open-in-view=false` (este, sem efeito de segurança: só deixa de depender do padrão); o do `dev` liga o contrato e a interface | RS-09, ADR-023 |
| [Tabela de rotas](#controllers) | a linha de `GET /v3/api-docs` passa a "público, só no perfil `dev`; fora dele, 401" | RS-09 |

## O que a busca ampliada acrescentou

Aprovada pelo usuário em 2026-12-05, sobre os riscos de
[`cenarios/busca-ampliada.md`](../cenarios/busca-ampliada.md) (itens 1 a 23 "agora"; perguntas A a
D decididas), com as escolhas técnicas em
[ADR-044](../decisoes/ADR-044-busca-ampliada.md). Um endpoint **a menos**: são 37 próprios (41
com os do RF-31) e 11 pares públicos no perfil padrão (15 no `dev`). Uma classe nova
(`SinonimosDaBusca`), um record novo (`TermoDaBusca`), um arquivo de recurso
(`busca/sinonimos.txt`); nenhuma entidade, enumeração, tabela, coluna, índice, migração nem
dependência nova. Os diagramas acima já trazem tudo; estas tabelas dizem o que mudou e onde. Os
percursos estão em [UC-10](sequencia/UC-10-buscar-oportunidades.md),
[UC-11](sequencia/UC-11-ver-detalhe-da-oportunidade.md) e
[UC-12](sequencia/UC-12-ver-indicadores.md).

| Classe ou peça | O que mudou | Requisito |
|---|---|---|
| `OportunidadeController.buscar(Long categoriaId, PublicoPrioritario publicoPrioritario, String texto, Pageable pageable)` | **alterado**: era `buscar(String cidade, Long categoriaId, PublicoPrioritario publicoPrioritario, String texto, Pageable pageable)`. Sai o `cidade`, com o `@Size` dele. `texto` continua `@RequestParam(required = false)`, sem `@Size`, repassado como veio. A rota, o perfil (público) e o tipo da resposta não mudam | RF-15, RS-09, RS-16 |
| ~~`OportunidadeController.sugerirCidades(String termo)`~~ | **removido**, com a rota `GET /api/oportunidades/cidades` | RS-09 (item 21 dos cenários) |
| `OportunidadeService.buscar(Long categoriaId, PublicoPrioritario publicoPrioritario, String texto, Pageable pageable)` | **alterado**: era com `String cidade` na frente. Duas mensagens no lugar de uma, o `SinonimosDaBusca` e o `demonstracao` ([regra do service](#services)). A troca do apóstrofo tipográfico deixa o filtro `cidade`, que saiu, e passa ao `texto`: depois da conferência do tamanho e antes do `SinonimosDaBusca` (continua em `criar` e em `atualizar`, para a cidade gravada) | RF-15; RF-11 / CA-11; RS-14, RS-16, RS-23, RS-33, RS-56 |
| ~~`OportunidadeService.sugerirCidades(String termo)`~~ | **removido** | RS-09 |
| `OportunidadeService.detalhar(Long id)`, `criar` e `atualizar` | **mesmas assinaturas**; a resposta ganha `demonstracao`, pela regra única do service. Em `criar` e em `atualizar`, só porque devolvem o mesmo `OportunidadeResponse` da busca: o valor é o calculado, nunca o do corpo recebido, e `OportunidadeRequest` não ganha o campo (RS-12). "Minhas oportunidades" e "Minhas inscrições" não levam a marca (BA-8 de `03-seguranca.md`) | RS-56, RS-12; RNF-08 / CA-4 |
| `SinonimosDaBusca` (novo; pacote `service`) | `termos(String texto, List<Categoria> categorias) List<TermoDaBusca>`, o único método público; lê `busca/sinonimos.txt` uma vez, no construtor ([formato e regra](#services)) | RF-15; RS-16, RS-33 |
| `TextoNormalizado.palavras(String texto) List<String>` (novo; estático e de pacote) | separa as palavras da busca, numa passada e sem expressão regular: espaços e os sinais `,` `.` `;` `:` `!` `?` `"` `(` `)` separam, e o resto fica na palavra, como foi digitado. Os outros métodos da classe não mudam; a comparação com o dicionário usa a `chaveDeComparacao` que já existia | RF-15 / CA-14; RS-16, RS-18 |
| `OportunidadeRepository.buscarDisponiveisAbertas(Long categoriaId, PublicoPrioritario publicoPrioritario, List<TermoDaBusca> termos, LocalDate hoje, Pageable pageable)` | **alterado**: era `buscarDisponiveisAbertas(String cidade, Long categoriaId, PublicoPrioritario publicoPrioritario, String texto, LocalDate hoje, Pageable pageable)`, JPQL com `@Query`. Passa a método `default`, pela API de critérios, com o escape num ponto só, o mesmo método privado que monta os padrões nas duas grafias do apóstrofo ([consulta](#repositories)). O repositório estende também `JpaSpecificationExecutor<Oportunidade>` | RF-15; RS-14, RS-18, RS-26 |
| ~~`OportunidadeRepository.sugerirCidades(String termo, LocalDate hoje, Pageable pageable)`~~ | **removido** | RS-09 |
| `TermoDaBusca` (novo; record do pacote `repository`) | `palavra`, `publicos` e `categoriaIds`: o parâmetro da consulta, montado pelo `SinonimosDaBusca` | RS-18 |
| `OportunidadeResponse` e `OportunidadeDetalheResponse` | ganham `boolean demonstracao`; as fábricas passam a `de(Oportunidade oportunidade, LocalDate hoje, boolean demonstracao)` e `de(Oportunidade oportunidade, LocalDate hoje, LocalDate cnpjConferidoEm, boolean demonstracao)`. `MinhaOportunidadeResponse` não muda | RS-56, RS-22 |
| `DemoInicializador.EMAILS_DA_DEMONSTRACAO` (novo; constante pública) | `Set<String>` imutável com os cinco e-mails da carga; o `run` e o `OportunidadeService` usam a mesma lista. Relação nova: `OportunidadeService ..> DemoInicializador : EMAILS_DA_DEMONSTRACAO` | RS-56, RNF-08 |
| `SecurityConfig` | o par `GET /api/oportunidades/cidades` sai da lista pública | RS-09 |
| `backend/src/main/resources/busca/sinonimos.txt` (novo) | o dicionário: linhas `PUBLICO`, `CATEGORIA` e `LIGACAO`, com `#` para comentário. Conteúdo do `product-analyst`, com teste contra as categorias da V2 e os rótulos de RNF-10 / CA-6 | RF-15; RS-33 |

No frontend, nenhuma função de serviço nova e uma a menos. O que é só apresentação (decisão do
usuário de 2026-12-02) fica nesta lista, sem diagrama de sequência:

| Peça | Contrato | Requisito |
|---|---|---|
| `oportunidadeService.buscar(parametros)` | a função não muda; `parametros` passa a `{ texto, categoriaId, publicoPrioritario, page }`, sem `cidade` | RF-15 |
| ~~`oportunidadeService.sugerirCidades(termo)`~~ | **removida**, com `get("/api/oportunidades/cidades", parametros)` | RS-09 |
| ~~`CampoDeCidade`~~ (pasta da `BuscaPage`) | **retirado**: o arquivo é apagado | RF-15 |
| `BuscaPage` | deixa de chamar as sugestões de cidade; os três filtros só valem em "Buscar"; mensagens novas do texto; "Buscando..." no `Button`; lista vazia sem botão ([UC-10](sequencia/UC-10-buscar-oportunidades.md), tabela "Na tela") | RF-15 / CA-5, CA-9 a CA-13, CA-15; RS-17 |
| `CartaoDeOportunidade` (só apresentação) | com `oportunidade.demonstracao` verdadeiro, mostra "Exemplo fictício" depois do título, fora do link, com estilo próprio (contorno neutro, diferente da pílula "Para mulheres"), sem região viva. Vale na `BuscaPage`; em "Minhas oportunidades" o campo não vem, e nada aparece. Os selos ("Para mulheres" e "Exemplo fictício") ficam numa faixa logo depois do título, que existe também vazia; com o selo "Para mulheres", o cartão passa `semPublico` ao `DadosDaOportunidade`, e a linha "Público" não se repete nele. Sem arquivo de teste próprio: é exercitado por `BuscaPage.test.jsx` | RNF-08 / CA-4, RS-56; RF-17 / CA-1 |
| `OportunidadeDetalhePage` e `DadosDaOportunidade` (só apresentação) | com `oportunidade.demonstracao` verdadeiro, "Oportunidade fictícia, criada para demonstração." junto do local e, de novo, junto da área de inscrição; a inscrição não é bloqueada. **Props do `DadosDaOportunidade`:** `DadosDaOportunidade({ oportunidade, semPublico, aposOLocal })`, com duas novas: `aposOLocal` (opcional) é o que aparece logo depois do endereço, na linha "Local" (na `ONLINE`, que não tem essa linha, logo depois de "Modalidade"), e é por ela que a página passa a frase de demonstração; `aposACidade` (nó opcional, cidade pela lista do IBGE) vai dentro da linha "Cidade", e é por ela que `OportunidadeNaLista` põe o `AvisoDeCidade`, repassada pelo `CartaoDeOportunidade`; `semPublico` (booleano, padrão falso) omite a linha "Público", e `publicoPorUltimo` (booleano, padrão falso) põe a linha "Público" no fim, para a falta dela não trocar os outros campos de lado; só o `CartaoDeOportunidade` passa as duas (`semPublico` só quando mostra o selo "Para mulheres"); o detalhe mostra a linha sempre, no lugar de antes. "Buscar oportunidades" com `aria-current="true"` no detalhe, e não `"page"`, posto pelo `Navbar`, e o foco no `h1` ao abrir pelo cartão | RNF-08 / CA-4, RS-56; RF-17 / CA-1; RF-16 / CA-16, RNF-02 |
| `Layout` de `App.jsx` (só apresentação) | **sai a faixa fixa do topo** ("Site de demonstração: as oportunidades são fictícias."). A chamada a `indicadorService.consultar()` não muda; o `demonstracao` dos indicadores vai ao `Footer`, pela prop `demonstracao`, e aos cadastros, pelo `DemonstracaoContext` ([componentes](#componentes-reutilizáveis)) | RNF-08 / CA-4, CA-5 |
| `Footer` e as duas páginas de cadastro (só apresentação) | a linha de site de teste, com o texto de RNF-08 / CA-5, só com `demonstracao` verdadeiro nos indicadores: no rodapé de toda tela (`Footer`, prop `demonstracao`) e, na `CadastroCidadaoPage` e na `CadastroOrganizacaoPage`, junto do aviso de privacidade. O texto do aviso de privacidade (RS-31) não muda: a linha é o `LinhaDeSiteDeTeste`, da linha seguinte, montado pelo `Footer` e pelo `CamposDaConta`, que as duas páginas usam, logo depois do aviso de privacidade, fora do texto dele e antes do aceite. Sem chamada nova: o dado é o que o `Layout` já tem | RNF-08 / CA-5, RS-56, RS-31 |
| `LinhaDeSiteDeTeste` e `DemonstracaoContext` (novos; `frontend/src/components/LinhaDeSiteDeTeste/LinhaDeSiteDeTeste.jsx`; só apresentação) | `LinhaDeSiteDeTeste()`, exportado por padrão, sem props: um parágrafo de texto comum com a frase de RNF-08 / CA-5, sem botão, sem foco e sem região viva; não decide se aparece. `DemonstracaoContext`, exportado pelo mesmo arquivo: contexto do React com o booleano `demonstracao`, falso por padrão (fora do `Layout`). O `Layout` de `App.jsx` o fornece em volta do `<Outlet />`, com o valor lido dos indicadores, e o `CamposDaConta` o lê, com `useContext`, para montar a linha; o `Footer` não usa o contexto, recebe a prop `demonstracao`. Nenhum dos dois chama a API. Sem arquivo de teste próprio: são exercitados por `App.test.jsx` e por `Footer.test.jsx` | RNF-08 / CA-5, RS-56, RS-31 |

Decidido no contrato (os motivos estão no ADR-044): a consulta de número variável de termos é
montada pela API de critérios, num método `default` do próprio repositório, e não por uma
`@Query` com cinco blocos fixos nem por uma classe de implementação à parte; o escape fica dentro
do repositório, num método privado só, com o recurso de escape do Spring Data; a palavra vai ao
`LIKE` como foi digitada, e a forma sem acento (`chaveDeComparacao`, que já existia) serve só às
listas e ao dicionário; a lista de palavras de ligação fica no mesmo arquivo do dicionário, e as
siglas de UF vêm da enumeração `Uf`; as categorias do dicionário viram ids no
`SinonimosDaBusca`, com as categorias que o service lê pela consulta que já existia
(`findAllByOrderByNomeAsc`), uma leitura por busca com texto; o `demonstracao` sai de
`Organizacao.usuario`, já carregado, sem consulta nem método novo; a lista de e-mails é uma
constante pública do `DemoInicializador`, o dono dela. A conferir na documentação oficial
(Context7) antes do código: o método `default` em interface de repositório do Spring Data
chamando `findAll(Specification, Pageable)`; o `like` com caractere de escape do
`CriteriaBuilder`, e que o Hibernate envia o padrão como parâmetro; a classe `EscapeCharacter`
usada fora de `@Query`; e a contagem derivada com as junções de categoria e de organização.

## O que a cidade pela lista do IBGE acrescentou

Aprovada pelo usuário em 2026-12-06, sobre os riscos de
[`cenarios/cidade-ibge.md`](../cenarios/cidade-ibge.md) (decisões A, B, C e D), com as escolhas
técnicas em [ADR-045](../decisoes/ADR-045-lista-de-municipios-do-ibge.md) e as regras de
segurança em [RS-57](../03-seguranca.md#rs-57), RS-16 e RS-48. **Nenhum endpoint novo:**
continuam 37 próprios (41 com os do RF-31) e 11 pares públicos no perfil padrão (15 no `dev`); a
lista de cidades da tela é um arquivo estático por UF, fora de `/api`. Uma entidade nova
(`Municipio`), um repository novo (`MunicipioRepository`) e um service novo (`MunicipioService`);
uma tabela, duas colunas e três migrações ([`er.md`](er.md)); nenhuma enumeração, controller nem
dependência nova. Os diagramas acima já trazem tudo; estas tabelas dizem o que mudou e onde. Os
percursos estão em [UC-02](sequencia/UC-02-cadastrar-organizacao.md),
[UC-14](sequencia/UC-14-editar-perfil-da-organizacao.md),
[UC-15](sequencia/UC-15-criar-oportunidade.md) e
[UC-17](sequencia/UC-17-editar-oportunidade.md); as respostas com a marca, em
[UC-13](sequencia/UC-13-consultar-perfil-da-organizacao.md),
[UC-16](sequencia/UC-16-listar-minhas-oportunidades.md),
[UC-19](sequencia/UC-19-listar-inscricoes-da-oportunidade.md),
[UC-25](sequencia/UC-25-listar-organizacoes.md) e
[UC-44](sequencia/UC-44-consultar-analise-da-organizacao.md).

| Classe ou peça | O que mudou | Requisito |
|---|---|---|
| `Municipio` (novo; pacote `model`) | entidade só de leitura da tabela `municipio`: `codigo` (`Integer`, `@Id`, o código do IBGE, sem geração), `uf` (`Uf`) e `nome` (`String`). Sem método além dos getters | RS-57, ADR-045 |
| `MunicipioRepository` (novo) | `JpaRepository<Municipio, Integer>` com um método declarado, `findByUf(Uf uf) List<Municipio>`: consulta derivada, com parâmetro (RS-18), que lê só os municípios da UF pedida. Nenhum método que grave é chamado | RS-57, RS-18 |
| `MunicipioService.buscar(Uf uf, String cidade) Optional<Municipio>` (novo; pacote `service`) | recebe a cidade **já normalizada** por quem chama. Primeiro a **regra do campo** (passo 4 do RS-16): de 2 a 80 caracteres, pelo menos uma letra, e só letras, espaço, hífen (U+002D) e apóstrofo (U+0027 ou U+2019); fora dela, devolve vazio **sem chamar o repositório**. Dentro dela, calcula `TextoNormalizado.chaveDeComparacao(cidade)`, chama `findByUf(uf)` **uma vez** e devolve o município cujo `nome` tem a mesma chave (na lista, nenhuma chave se repete dentro da UF: teste do RS-57). Não grava e **nunca lança exceção** | RS-16, RS-57 (IB-1) |
| `MunicipioService.resolver(Uf uf, String cidade) Municipio` (novo) | o ponto único de conferência: o resultado de `buscar(uf, cidade)` ou, se vazio, `CampoInvalidoException("cidade", "Escolha uma cidade da lista.")`, a mesma exceção para cidade fora da regra do campo, inexistente ou de outra UF. A mensagem é fixa e não repete o valor enviado (RS-23) | RS-16, RS-57; RF-03 / CA-16 |
| `TextoNormalizado` | sem mudança. `normalizar` e `chaveDeComparacao` passam a ser usados também na cidade da organização e pelo `MunicipioService` (mesmo pacote). Relação nova: `MunicipioService ..> TextoNormalizado` | RS-16 |
| `Organizacao` | `codigoIbge` (`Integer`, coluna `codigo_ibge`, anulável, sem relacionamento JPA) e `cidadeForaDaLista() boolean` ([métodos das entidades](#enumerações-e-entidades)) | RS-57 |
| `Oportunidade` | `codigoIbge` e `cidadeForaDaLista() boolean`, como na organização; `cidade` passa a aceitar nulo (`ONLINE` sem cidade) | RS-57, RS-16; RF-11 / CA-19 |
| `OrganizacaoService.cadastrar(CadastroOrganizacaoRequest request) OrganizacaoResponse` | **mesma assinatura.** Depois do nome e **antes** de `usuarioService.criarUsuario`: normaliza a cidade (`TextoNormalizado.normalizar`); vazia, `CampoInvalidoException("organizacao.cidade", "Informe a cidade.")`; senão `municipioService.resolver(uf, cidade)`, com a exceção dele repassada com o campo `organizacao.cidade` (como já faz com `responsavel.`). Grava `cidade` com o `nome` e `codigoIbge` com o `codigo` do município ([UC-02](sequencia/UC-02-cadastrar-organizacao.md)) | RF-03 / CA-16; RS-16, RS-57 |
| `OrganizacaoService.atualizarMinha(OrganizacaoRequest request, Long usuarioId) OrganizacaoResponse` | **mesma assinatura.** Depois do nome (e do 400 do RS-35) e antes de gravar: cidade normalizada; vazia, `CampoInvalidoException("cidade", "Informe a cidade.")`. **Dado antigo sem mudança** (`codigoIbge` nulo, `uf` enviada igual à gravada e `chaveDeComparacao` da enviada igual à da gravada): `municipioService.buscar(uf, cidade)`; achou, grava nome e código da lista; não achou, `cidade`, `uf` e `codigoIbge` ficam como estavam, sem 400. Qualquer outro caso: `municipioService.resolver(uf, cidade)` ([UC-14](sequencia/UC-14-editar-perfil-da-organizacao.md), diagrama 2). `aprovar`, `rejeitar`, `listar`, `buscarMinha` e `consultarAnalise` não leem nem alteram cidade, UF ou código | RF-07 / CA-8; RS-16 (IB-2), RS-57 |
| `OportunidadeService.criar(OportunidadeRequest request, Long usuarioId) OportunidadeResponse` | **mesma assinatura.** A cidade sai da conferência dos textos e passa a ser a **última conferência antes da gravação**, depois do título repetido: normalizada (ausente vale vazia); vazia com `ONLINE`, grava `cidade` e `codigoIbge` nulos; vazia com `PRESENCIAL` ou `HIBRIDA`, `CampoInvalidoException("cidade", "Informe a cidade.")`; preenchida, `municipioService.resolver(uf, cidade)`, e grava nome e código da lista. Saem a mensagem dos caracteres e a troca do apóstrofo da cidade ([UC-15](sequencia/UC-15-criar-oportunidade.md)) | RF-11 / CA-11, CA-18, CA-19; RS-16, RS-57 |
| `OportunidadeService.atualizar(Long id, OportunidadeRequest request, Long usuarioId) OportunidadeResponse` | **mesma assinatura.** A cidade passa a ser a última conferência, depois da contagem das aceitas, do 409 das vagas e da trava. **Com inscrição `ACEITA`** (nunca 400 da cidade): `uf` diferente é alteração; oportunidade com código, cidade vazia é alteração, e a preenchida vai a `municipioService.buscar(uf, cidade)`, em que vazio ou outro código é alteração; oportunidade antiga (cidade sem código), chave diferente da gravada é alteração, sem ler a lista; `ONLINE` sem cidade, cidade preenchida é alteração. Alteração: `ConflitoException` com a mensagem da trava. Sem alteração, `cidade`, `uf` e `codigoIbge` **não são atribuídos**. **Sem inscrição `ACEITA`:** vazia, como no `criar`; dado antigo sem mudança, `buscar` (corrige ou mantém, sem 400); demais casos, `resolver`. No máximo uma leitura da lista por pedido ([UC-17](sequencia/UC-17-editar-oportunidade.md), diagrama 2) | RF-13 / CA-8, CA-11, CA-12; RS-48, RS-16 (IB-1, IB-2), RS-57 |
| `OrganizacaoRequest.cidade` e `OportunidadeRequest.cidade` | só o teto de 200 no valor bruto, com "Escolha uma cidade da lista."; na organização, também `@NotNull`, e o construtor do record deixa de aparar a cidade; na oportunidade, sai o `@NotNull` ([regras dos DTOs](#dtos-de-entrada)). Nenhum DTO de entrada ganha campo | RS-16, RS-12 |
| `OrganizacaoResponse` | ganha `boolean cidadeForaDaLista`, de `Organizacao.cidadeForaDaLista()`, nas duas fábricas `de` (assinaturas iguais); `semCnpj()` a mantém. Sai em UC-02, UC-13, UC-14, UC-25, UC-26, UC-27 e, dentro de `AnaliseOrganizacaoResponse.organizacao`, em UC-44: todas respostas da própria organização ou do `ADMIN` | RS-57 (IB-4), RS-48; RF-07 / CA-9, RF-08 / CA-40 |
| `MinhaOportunidadeResponse` | ganha `boolean cidadeForaDaLista`, de `Oportunidade.cidadeForaDaLista()`; a fábrica `de(Oportunidade oportunidade, LocalDate hoje, DecisaoOportunidade remocaoPeloAdmin)` não muda. `cidade` pode vir nula | RS-57 (IB-4); RF-12 / CA-7 |
| `InscricoesOportunidadeResponse` | ganha `boolean cidadeForaDaLista`, pela fábrica que já recebe a oportunidade: é por ela que a tela de edição sabe da marca ao abrir ([UC-19](sequencia/UC-19-listar-inscricoes-da-oportunidade.md)) | RS-57; RF-13 / CA-11 |
| `OportunidadeResponse` e `OportunidadeDetalheResponse` | **não ganham campo**: são as respostas públicas, e a marca nunca sai nelas (RF-15 / CA-19, RF-16 / CA-17). `cidade` pode vir nula (`ONLINE` sem cidade). `DecisaoResponse`, `InscricaoResponse` e `InscritoResponse` também não mudam. **Nenhuma resposta traz o código do IBGE** (IB-5) | RS-22, RS-56, RS-57 |
| `DemoInicializador` | nenhuma chamada nova: as cidades da carga passam por `cadastrar` e `criar` ([UC-34](sequencia/UC-34-carregar-dados-de-demonstracao.md)) | RNF-08, RS-57 |
| `SecurityConfig` e controllers | sem mudança: nenhum par novo, nenhuma assinatura de controller alterada | RS-09 |

No frontend, uma função de serviço nova, dois componentes novos (`CampoDeCidade` e
`AvisoDeCidade`) e uma função de texto nova. O que é só apresentação (decisão do usuário de
2026-12-02) fica nesta lista, sem diagrama de sequência:

| Peça | Contrato | Requisito |
|---|---|---|
| `municipioService.listarPorUf(uf)` (novo; `frontend/src/services/municipioService.js`) | `get("/municipios/" + uf + ".json")`, pelo `apiClient`: caminho relativo, prazo de 20 s e os erros de sempre. `uf` fora de `UFS` (de `validarOrganizacao.js`) rejeita **sem pedir nada**. Resolve só com uma lista não vazia de objetos `{ codigo, nome }`; rejeita em todo o resto: falha de rede, prazo, status de erro, 2xx que não é JSON (a página do site devolvida no lugar do arquivo) e JSON em outro formato. **Nunca resolve com lista vazia.** Não guarda nada no armazenamento do navegador (RS-07) | RS-57; RF-03 / CA-17 |
| `CampoDeCidade` (novo; `frontend/src/components/CampoDeCidade/CampoDeCidade.jsx`) | `CampoDeCidade({ uf, valor, aoMudar, erro, original, opcional, desativado, ...rest })`; o que não é prop (`...rest`: o `id` e a `dica` de quem usa) vai para o `FormField`, que repassa ao `Input` o que não é dele. `uf`: a sigla escolhida, ou vazia. `valor`: o texto da cidade, que é de quem usa. `aoMudar(cidade, naLista)`: chamado ao digitar, ao escolher uma sugestão, ao sair do campo (quando o texto vira o nome oficial) e quando a lista da UF chega ou troca; `naLista` é `true` quando a chave do texto é a de um município da lista carregada, `false` quando a lista está carregada e não é, e `undefined` sem lista (sem estado, carregando ou falha). `erro`: mensagem de quem usa (validação do envio ou 400 da API), no mesmo lugar das mensagens do campo. **Etapa acesso-e-ajuda (RNF-10 / CA-20): a prop `aviso` saiu.** O texto fixo do dado antigo chega como `dica`, pelo `...rest`, e aparece como dica neutra do `FormField`: sem ícone de alerta, sem cor de erro e sem `aria-invalid`. As mensagens do próprio campo que são orientação ("Carregando as cidades do estado.", "Escolha primeiro o estado." e, durante a digitação, "Nenhuma cidade com esse nome nesse estado. …") ocupam a dica enquanto aparecem, no lugar da de quem usa; "Nenhuma cidade…" entra numa região viva que já estava na página antes de o texto aparecer, e numa só, para o leitor de tela anunciar (WCAG 4.1.3). A falha ao carregar a lista continua como alerta, pelo `aviso` do `FormField`, com "Tentar de novo". `original`: `{ cidade, uf }`, o valor carregado da edição; com a UF igual e a chave de `valor` igual à de `original.cidade`, o campo trata como "sem mudança" e não acusa erro (nem ao sair, nem o "Escolha uma cidade da lista." do envio). `opcional` (padrão falso): rótulo "Cidade (opcional)". `desativado` (padrão falso): o campo da trava, em que valem só o `erro` e a `dica` de quem usa. O componente chama `municipioService.listarPorUf(uf)` a cada `uf` não vazia e em "Tentar de novo"; segue o combobox do APG, sem biblioteca; as opções e o texto digitado são sempre texto (nunca HTML, nunca expressão regular montada com o que a pessoa digita: RS-20); as mensagens e o comportamento de teclado e de toque são os de RF-03 / CA-17 e CA-18. Não valida o envio nem chama a API | RF-03 / CA-17, CA-18; RNF-10 / CA-20; RS-20, RS-57 |
| `AvisoDeCidade` (novo; `frontend/src/components/AvisoDeCidade/AvisoDeCidade.jsx`; só apresentação) | `AvisoDeCidade({ children })`: o aviso do dado antigo, um parágrafo com ícone e texto (nunca só cor), sem ação sobre a cidade; sem `children`, o texto é "Cidade fora da lista do IBGE.". Usado, com `cidadeForaDaLista` verdadeiro, pelo `CartaoDeOrganizacao`, pela `LinhaDeOrganizacao` e pela `JanelaDeAprovacao` (pasta da `AdminOrganizacoesPage`) e pelo `OportunidadeNaLista` (pasta da `MinhasOportunidadesPage`), que passa o texto com "Veja os detalhes em Editar." quando o cartão tem "Editar". Tudo entra como texto (RS-20). Não chama a API | RF-08 / CA-40, RF-12 / CA-7; RS-20 |
| `src/normalizarTexto.js` | ganha `chaveDeComparacao(texto)`, o espelho de `TextoNormalizado.chaveDeComparacao`: sem acentos, em minúsculas, só letras e algarismos, com expressões fixas. Usada pelo `CampoDeCidade` para as sugestões e para o `naLista`, e pelas páginas de edição, para saber se a cidade mudou (linha seguinte). Não chama a API | RF-03 / CA-18; RS-17 |
| Páginas dos três formulários (`CadastroOrganizacaoPage`, `MinhaOrganizacaoPage`, `OportunidadeFormPage`) | guardam o `naLista` recebido do `CampoDeCidade` e, no envio, o **passam ao validador**, dentro dos valores: `validarOrganizacao({ ...valores, naLista })` e `validarOportunidade({ ...valores, naLista }, hoje, modo)`. As mensagens são do validador (cidade vazia onde é obrigatória, "Informe a cidade."; `naLista` falso com texto, "Escolha uma cidade da lista."), e com elas a API não é chamada. No cadastro da organização, o `naLista` vai sempre. **Na edição** (`MinhaOrganizacaoPage` e `OportunidadeFormPage`), só quando a cidade ou a UF mudaram em relação ao que foi carregado: a UF pelo valor, e a cidade pela chave (`chaveDeComparacao`, de `src/normalizarTexto.js`, do texto da tela e do carregado). Sem mudança, a página passa `naLista` indefinido, e o dado antigo segue ao servidor, que decide (decisão A; é o mesmo critério de "dado antigo sem mudança" de `OrganizacaoService.atualizarMinha` e de `OportunidadeService.atualizar`). Na `OportunidadeFormPage`, a comparação é com o que a tela abriu mostrando, que na publicação é o formulário vazio: toda cidade digitada conta como mudança. Com `naLista` indefinido, enviam, e quem decide é o servidor. O corpo enviado continua só com `cidade` e `uf` | RF-03 / CA-18; RF-07 / CA-8; RF-13 / CA-11; RS-17 |
| `regrasDaOportunidade.js` (pasta da `OportunidadeFormPage`) | `validarOportunidade(valores, hoje, modo)`: sai a regra dos caracteres da cidade, e `valores` passa a trazer `naLista`, posto pela página. Cidade vazia só é erro fora da modalidade `ONLINE` ("Informe a cidade."); com texto e `valores.naLista === false`, devolve "Escolha uma cidade da lista."; com `naLista` verdadeiro ou indefinido, a cidade não tem mensagem | RF-11 / CA-11, CA-18, CA-19; RS-17 |
| `OportunidadeFormPage` | na edição, lê `cidadeForaDaLista` da resposta de `inscricaoService.listarPorOportunidade(parametros)`, a chamada que já fazia; nenhuma chamada nova ([UC-17](sequencia/UC-17-editar-oportunidade.md)) | RF-13 / CA-11 |
| `validarOrganizacao.js` | `validarOrganizacao({ nomeOrganizacao, descricao, cidade, uf, link, cnpj, naLista })` passa a receber `naLista` nos valores, posto pela página, e **perde a regra de 2 a 80 caracteres da cidade**: vazia, "Informe a cidade."; com texto e `naLista === false`, "Escolha uma cidade da lista."; com `naLista` verdadeiro ou indefinido, a cidade não tem mensagem, e tamanho e caracteres ficam com o servidor (`MunicipioService.buscar`). Não chama a API. **Só de apresentação** é `NOMES_DAS_UFS`, que entra ao lado de `UFS`: o nome de cada uma das 27 siglas, para o `select` "Estado (UF)" mostrar "Pernambuco (PE)" e enviar a sigla | RF-03 / CA-17, CA-18; RF-07 / CA-8; RS-17 |
| `CamposDaOrganizacao` e `CamposDaOportunidade` (só apresentação) | "Estado (UF)" antes de "Cidade"; o `select` com os nomes; a cidade pelo `CampoDeCidade`. No `CamposDaOportunidade`, `opcional` com a modalidade "Online" e a dica nova da modalidade. **Etapa acesso-e-ajuda (RNF-10 / CA-20):** no `CamposDaOrganizacao`, as props `avisoDaCidade` e `avisoDoSelo` passam a se chamar **`dicaDaCidade`** e **`dicaDoSelo`** (textos opcionais, postos pela `MinhaOrganizacaoPage`, que decide quando). `dicaDaCidade` vai como `dica` ao `CampoDeCidade`: é o dado antigo fora da lista (RF-07 / CA-9). `dicaDoSelo` aparece junto do campo "CNPJ" como dica neutra, sem ícone de alerta, sem cor de erro e sem `aria-invalid`, e entra numa região viva que já estava na página antes da troca do CNPJ, e numa só, para o leitor de tela anunciar (WCAG 4.1.3): trocar o CNPJ tira o selo (RF-07 / CA-7). No `CamposDaOportunidade`, o texto da cidade fora da lista, com e sem a trava, também vai como `dica` ao `CampoDeCidade` (RF-13 / CA-11, CA-13), sem prop nova | RF-03 / CA-17; RF-11 / CA-18, CA-19; RNF-10 / CA-20; RF-07 / CA-7, CA-9 |
| `MinhaOrganizacaoPage`, `MinhasOportunidadesPage`, `AdminOrganizacoesPage` e `JanelaDeAprovacao` (só apresentação) | com `cidadeForaDaLista` verdadeiro, os avisos de RF-07 / CA-9, RF-12 / CA-7 e RF-08 / CA-40, como texto; em "Minhas oportunidades" e na lista e na janela do `ADMIN`, pelo `AvisoDeCidade` | RF-07 / CA-9, RF-12 / CA-7, RF-08 / CA-40; RS-20 |
| `DadosDaOportunidade` (só apresentação) | com a modalidade `ONLINE`, com ou sem cidade gravada, o cartão e o detalhe **não têm a linha "Local" nem a linha "Cidade"** (nem cidade, nem UF), e "Online" aparece uma vez só, na linha "Modalidade"; `cidade` nula nunca vira texto na tela. Em `PRESENCIAL` e `HIBRIDA`, nada muda. Decisão da rodada 1 do `/gate` desta etapa; antes, "Online" ficava no lugar do local, da cidade e da UF | RF-15 / CA-6, RF-16 / CA-17, RF-11 / CA-7 |

Decidido no contrato, para o usuário confirmar no PR. **(1)** O `MunicipioService` tem dois
métodos, e não só `resolver`: a trava do RS-48 e o dado antigo sem mudança precisam consultar a
lista **sem** responder 400, e capturar a exceção do `resolver` para seguir não serve, porque a
exceção que atravessa outro bean dentro da transação de quem chama a marca para desfazer; `buscar`
não lança. **(2)** A chave do município é calculada na aplicação, sobre a lista da UF (no máximo
853 linhas, a de MG), porque a tabela da `V5` não tem coluna de chave; sem cache. **(3)**
`municipioService.listarPorUf` usa o `apiClient`, e não um `fetch` próprio: a regra "só o
`apiClient` fala com a rede" continua valendo, e o prazo de 20 s e o erro do 2xx que não é JSON já
existem nele. **(4)** A marca da oportunidade não entra em `OportunidadeResponse`, que é o
formato do item da busca pública (RS-56, RF-15 / CA-19), como diz o RS-57 (IB-4): a dona a recebe em "Minhas oportunidades" e, na abertura da edição, em
`InscricoesOportunidadeResponse`. **(5)** Sem a lista carregada, a tela envia e o servidor decide:
o critério só proíbe o envio do texto que a tela **sabe** que não casa. A conferir na
documentação oficial (Context7) antes do código: entidade com `@Id` `Integer` atribuído, sem
`@GeneratedValue`, só lida; e o mapeamento de `Municipio.uf` igual ao de `Organizacao.uf`, para a
validação do schema aceitar o `CHAR(2)`.

## O que o acesso com sessão ativa e a Ajuda por perfil acrescentaram

Aprovado pelo usuário em 2026-12-06, sobre os riscos de
[`cenarios/acesso-e-ajuda.md`](../cenarios/acesso-e-ajuda.md) (itens 1 a 12 e 14 agora; o 13 é o
risco aceito RR-36), com as regras de segurança em [RS-43](../03-seguranca.md#rs-43) e
[RS-41](../03-seguranca.md#rs-41), estendidos, e em [RS-10](../03-seguranca.md#rs-10). **Só
frontend. Nenhum endpoint novo** (continuam 37 próprios, 41 com os do RF-31, e 11 pares públicos
no perfil padrão), nenhum método de controller, de service nem de repository, nenhuma função de
serviço do frontend, nenhuma tabela, migração nem dependência. Um componente novo, a
`RotaDeVisitante`. As tabelas acima já trazem tudo; esta diz o que mudou e onde. Os percursos
estão no [trecho comum, seção 5](sequencia/transversal-cadeia-de-seguranca.md#5-telas-de-acesso-com-sessão-ativa),
em [UC-01](sequencia/UC-01-cadastrar-cidadao.md), [UC-02](sequencia/UC-02-cadastrar-organizacao.md),
[UC-03](sequencia/UC-03-entrar.md), [UC-36](sequencia/UC-36-pedir-redefinicao-de-senha.md),
[UC-37](sequencia/UC-37-redefinir-senha.md) e [UC-42](sequencia/UC-42-consultar-ajuda.md).

| Peça | O que mudou | Requisito |
|---|---|---|
| `RotaDeVisitante` (novo; `src/components/RotaDeVisitante/`) | `RotaDeVisitante({ children })`: com sessão ativa, `Navigate` com `replace` para `destinoSeguro(state?.destino)`, com o estado só com `focarTitulo`; com `carregando`, "Carregando..."; com `state.sessaoExpirada`, ou sem usuário, desenha `children`. Não chama a API ([contrato](#sessão-expirada-e-volta-à-tela-de-origem)) | RF-04 / CA-13, CA-14; RF-01 / CA-23; RF-03 / CA-19; RF-29 / CA-15; RS-43 |
| `App` (rotas) | `/entrar`, `/cadastro`, `/cadastro/organizacao` e `/esqueci-minha-senha` passam a ter o elemento dentro da `RotaDeVisitante`; `/nova-senha` e `/ajuda` continuam fora dela e do `ProtectedRoute` | RF-04 / CA-13; RS-43; RS-41 |
| `destinoSeguro(destino)` | mesma assinatura; devolve `/` também para destino que é tela de acesso (`/entrar`, `/cadastro`, `/cadastro/organizacao`, `/esqueci-minha-senha`, `/nova-senha`), comparando o caminho sem a consulta, o fragmento e a barra final, e sem diferenciar maiúsculas de minúsculas (o React Router também não diferencia ao casar as rotas do `App`: `/Entrar` abre a tela de entrar). Dois chamadores: `LoginPage` e `RotaDeVisitante` | RS-43 (AS-1); RF-04 / CA-8 |
| `NovaSenhaPage` | lê `usuario`, `carregando` e `esquecer` de `useSessao()` (antes, só `esquecer`); "Carregando..." com a sessão desconhecida; o aviso de conta aberta com o botão "Sair", que chama `authService.sair()` direto e, depois do 204, `esquecer()`, sem navegar; a saída que falha mantém a sessão e mostra o aviso junto do botão. O token sai do endereço no primeiro desenho, com a sessão em qualquer estado | RF-29 / CA-16, CA-17; RF-04 / CA-5 (exceção); RS-41, RS-22, RS-30, RS-07 |
| `authService.sair()` e `SessaoProvider.esquecer()` | sem mudança de assinatura nem de efeito: ganham um chamador, a `NovaSenhaPage`. O `sair()` do `SessaoProvider` e o `Navbar` não mudam: o "Sair" do menu continua indo à página inicial, também em `/nova-senha` | RF-29 / CA-17; RF-04 / CA-5, CA-12 |
| `AjudaPage` | deixa de ser estática: lê `usuario` e `carregando` de `useSessao()`; grupos "Você resolve aqui" e "Escreva para a equipe"; casos por `usuario.perfil`; "Carregando..." no lugar dos grupos com a sessão desconhecida; links dos casos. Sem chamada à API | RF-32 / CA-1 a CA-6; RS-10, RS-48 |
| `MeusDadosPage` | depois de carregar, lê `useLocation().hash` e põe o foco no título da seção `trocar-senha` ou `excluir-conta`, os `id` que os títulos das duas seções já têm. Sem chamada nova | RF-32 / CA-5 |
| `ComoFuncionaPage` (só apresentação) | lê `usuario` e `carregando` de `useSessao()`: a frase "Para cadastrar uma organização, saia da sua conta e crie outra com outro e-mail." no lugar do link "Cadastrar uma organização" para quem entrou | RF-30 / CA-6 |

**Só apresentação, sem diagrama de sequência** (decisão do usuário de 2026-12-02). Nenhum
componente novo; a dica neutra mudou props de dois componentes, registradas abaixo da tabela:

| Mudança | Onde | Requisito |
|---|---|---|
| "Buscar oportunidades" sem a lupa: só o texto, com a forma de botão discreto dos outros itens do topo, borda visível e alvo de 44 px | `Navbar` (marcação e CSS) | RNF-10 / CA-17 |
| Dica neutra e aviso de erro junto do campo: o que é informação ou dado antigo aparece como dica neutra, sem o ícone de alerta, sem a cor de erro e sem `aria-invalid`; o que barra o envio ou falhou continua com ícone e cor de erro. O `FormField` já tem as duas saídas, `dica` (neutra) e `aviso` e `erro` (alerta); as telas passam a escolher uma delas uso por uso (cidade fora da lista, "Nenhuma cidade com esse nome nesse estado. …" durante a digitação e o selo que sai ao trocar o CNPJ passam a dica neutra). A dica neutra que aparece ou muda com a tela aberta ("Nenhuma cidade…" e a do selo) continua anunciada, numa região viva só (WCAG 4.1.3) | `FormField` e quem lhe passa esses textos (o `CampoDeCidade`, os `CamposDaOrganizacao` e os `CamposDaOportunidade`) | RNF-10 / CA-20 |
| O que fazer com a cidade fora da lista, na edição da oportunidade: sem inscrição aceita, "Cidade fora da lista do IBGE. Escolha a cidade na lista para atualizar."; com a trava, "Cidade fora da lista do IBGE. Não pode mudar: esta oportunidade já tem inscrição aceita. Para mudar, remova a oportunidade em Minhas oportunidades e publique outra com os dados certos." | `OportunidadeFormPage`, pelos `CamposDaOportunidade` | RF-13 / CA-11, CA-13 |
| Links para as telas de acesso só para o visitante (cabeçalho, detalhe da oportunidade, "Como funciona" e "Ajuda") | `Navbar`, `OportunidadeDetalhePage`, `ComoFuncionaPage`, `AjudaPage`; os links de dentro das telas de acesso continuam | RF-30 / CA-6; RF-32 / CA-4 |

Prop ou componente novo para a dica neutra entra no contrato no mesmo PR, pela regra da
apresentação. Foi o que a construção pediu, sem componente novo, e está nas linhas dos dois
componentes em
[o que a cidade pela lista do IBGE acrescentou](#o-que-a-cidade-pela-lista-do-ibge-acrescentou),
onde fica o contrato deles: o `CampoDeCidade` perdeu a prop `aviso`, e a assinatura passou a
`CampoDeCidade({ uf, valor, aoMudar, erro, original, opcional, desativado, ...rest })`, com o texto
do dado antigo chegando como `dica`; no `CamposDaOrganizacao`, `avisoDaCidade` e `avisoDoSelo`
passaram a `dicaDaCidade` e `dicaDoSelo`.

**Decisões do contrato.** **(1)** O "Sair" do aviso da `NovaSenhaPage` chama `authService.sair()`
e `esquecer()`, que já existem, em vez de um `sair` novo com opção de não navegar: nenhum método
novo, e o `sair()` do `SessaoProvider`, com a navegação depois do 204 (RF-04 / CA-5), fica como
está. O efeito é o da saída comum (cookie apagado pelo servidor, usuário e rascunho esquecidos;
AS-4). **(2)** A regra "tela de acesso não é destino" fica dentro de `destinoSeguro` (AS-1), e a
`RotaDeVisitante` nunca repassa `destino` no estado (AS-2): não há laço, nem com caminho que a
lista não reconheça. **(3)** A `/nova-senha` fica fora da `RotaDeVisitante` e limpa o endereço
antes de qualquer espera pela sessão (AS-3). **(4)** O foco na seção de "Meus dados" (RF-32 / CA-5)
fica na `MeusDadosPage`, que é quem sabe quando as seções existem na tela; o `Layout` continua
tratando só `state.focarTitulo`. **(5)** A entrada antiga de `/entrar` com `state.sessaoExpirada`,
revisitada com sessão ativa, mostra o formulário de login (AS-5, RR-36): o contrato não distingue
a ida forçada da volta pelo histórico. A conferir na documentação oficial (Context7) antes do
código: `Navigate` com `replace` e `state`, e a ordem entre o `Navigate` de um componente e o
`navigate` com `flushSync` da `LoginPage` no mesmo desenho.

## O que a Fase 6 (integração) acrescentou

Aprovado pelo usuário em 2026-12-06, sobre os 12 riscos de
[`cenarios/fase-6.md`](../cenarios/fase-6.md) (todos como recomendado; a F6-6, do campo de usuário
oculto na `/nova-senha`, foi **descartada**: a `NovaSenhaPage` e o
[UC-37](sequencia/UC-37-redefinir-senha.md) não mudam). **Só apresentação** (decisão do usuário de
2026-12-02): nenhum endpoint novo (continuam 37 próprios, 41 com os do RF-31, e 11 pares públicos
no perfil padrão), nenhum método de controller, de service nem de repository, nenhum campo de
entidade nem de DTO, nenhuma função de serviço do frontend, nenhuma tabela, migração nem
dependência. No backend, muda só o **dado** de `busca/sinonimos.txt` (termos novos na linha de
`BAIXA_RENDA`, RF-15 / CA-16), lido pelo `SinonimosDaBusca` no formato que já existe. Um componente
novo, o `ResumoDeErros`, dois módulos de apoio do frontend que não chamam a API,
`useResumoDeErros.js` e `dataColada.js`, e **uma chave nova do estado da navegação**,
`state.status`. As tabelas acima já trazem tudo; esta diz o que mudou e onde. Os trechos marcados
"`/gate`" trazem as correções do portão de qualidade da fase (2026-12-06), que estão nos critérios
de [`02-requisitos.md`](../02-requisitos.md) citados em cada linha.

| Peça | O que mudou | Requisito |
|---|---|---|
| `ResumoDeErros` (novo; `src/components/ResumoDeErros/`) | `ResumoDeErros({ campos, ref })`: dentro do `Alert`, "Corrija N campos para continuar." (N é o número de campos que têm erro agora) e um link por campo com erro, só com o rótulo, sem o "(opcional)"; nasce só no envio com dois ou mais campos com erro e recebe o foco no lugar do primeiro campo; sem `role="alert"` nem `aria-live` ([contrato](#componentes-reutilizáveis)) | RNF-10 / CA-21 |
| `useResumoDeErros` (novo; `src/useResumoDeErros.js`) | hook das páginas com resumo: recebe os erros da tela, os campos do formulário e a forma de saber quais falham agora, e devolve `{ ref, anunciar, resumo }`; só `anunciar`, no envio, cria o resumo. `/gate`: enquanto o resumo está na tela, `resumo` lista todo campo cuja validação do envio falha agora mais os erros do servidor não corrigidos; ao chegar a zero, some até o próximo envio ([contrato](#componentes-reutilizáveis)) | RNF-10 / CA-21, CA-4; RS-17 |
| Formulários de RNF-10 / CA-21 | `CadastroCidadaoPage`, `CadastroOrganizacaoPage`, `MinhaOrganizacaoPage`, `OportunidadeFormPage`, `FormularioDaSenha` e `NovaSenhaPage`: cada um monta o seu `ResumoDeErros` no início do formulário, no envio com dois ou mais campos com erro, pelo `useResumoDeErros`. `/gate`: a categoria, a inscrição, a denúncia e o `FormularioDosDados` ficam sem resumo, como a `LoginPage`, a `EsqueciSenhaPage`, a `BuscaPage` e as janelas (`Modal`) | RNF-10 / CA-21, CA-4; RS-03, RS-36 |
| `Toast` | abaixo de 768 px, o aviso do topo não cobre o título principal nem um controle: o componente consulta `matchMedia('(max-width: 767px)')` para incluir o `h1` na conferência de sobreposição e abre espaço no contêiner de avisos. `/gate`: em qualquer largura, a contagem pausa também com `pointerdown` de toque ou de caneta no aviso (o do mouse não pausa) e volta com `pointerdown` fora dele ou quando o foco sai. Props sem mudança | RNF-10 / CA-15 |
| `CampoDataDeNascimento` e `CampoDeDataEHora` | a colagem da data inteira mantém os formatos do PR 4 (dia, mês e ano com `/`, `-`, `.` ou espaço, e `ddmmaaaa`) e ganha `aaaa-mm-dd` (com `comHora`, também `dd/mm/aaaa hh:mm`); texto colado com outros caracteres que não fecha um formato não preenche nada e mostra "Não entendemos a data colada. Digite o dia, o mês e o ano.", estado do próprio componente, até a próxima mudança. `/gate`: toda colagem só aceita dia de 1 a 31, mês de 1 a 12 e ano de 1900 a 2100 (fora disso, o mesmo aviso, mesmo só com algarismos); com `comHora`, a data com horário é aceita em qualquer dos cinco campos, com hora de 1 ou 2 algarismos. Props sem mudança | RF-01 / CA-13; RNF-10 / CA-11 |
| `dataColada.js` (novo; `src/dataColada.js`) | a leitura da data colada, comum aos dois componentes de data: `lerDataColada(texto, anos = [1900, 2100])` (o segundo parâmetro, opcional, desde a Fase 7), `segueOCampo(texto)` e `NAO_ENTENDEMOS`; sem estado e sem chamar a API ([contrato](#componentes-reutilizáveis)) | RF-01 / CA-13; RNF-10 / CA-11; RS-34 |
| `ProtectedRoute` | o desvio do visitante ao login leva também `state.focarTitulo`; a tela "Sem permissão" ganha o `h1` "Sem permissão", que recebe o foco. `/gate`: abaixo dele, "Esta página é de outro tipo de conta." e o link "Ir para a página inicial" (`/`), no lugar de "Você não tem permissão para acessar esta página.". Props sem mudança ([contrato](#sessão-expirada-e-volta-à-tela-de-origem)) | RF-06 / CA-6, CA-9 |
| `LoginPage` | a recusa feita só na tela também tira `state.mensagem` do cadastro e "Entre para ver esta página.", e o aviso de sessão expirada sai em toda recusa, da tela ou do servidor; a frase do e-mail conferido passa a "Se estiver errado, veja o que fazer na Ajuda.", com o link para `/ajuda#email-ou-data-errados` | RF-04 / CA-11; RF-06 / CA-7; RF-01 / CA-14; RF-03 / CA-10 |
| `AjudaPage` | sai "Cadastrei o e-mail errado"; entra "Cadastrei o e-mail ou a data de nascimento errados", em "Você resolve aqui", para visitante, `CIDADAO` e `ORGANIZACAO`; o título do caso tem o `id` `email-ou-data-errados`, e a página lê `useLocation().hash` para pôr o foco nele. `/gate`: o caso do visitante tem, além de "Criar conta", o link "Entrar", para `/entrar` | RF-32 / CA-1, CA-4; RF-05 / CA-12 |
| `FormularioDosDados` (em "Meus dados") | dicas de "E-mail" e de "Data de nascimento" por `usuario.perfil`: para `CIDADAO` e `ORGANIZACAO`, "… Se estiver errado, veja o que fazer na Ajuda.", com o link para `/ajuda#email-ou-data-errados`, sem `state.focarTitulo`; para o `ADMIN`, "O e-mail do administrador é definido na instalação e não pode ser trocado aqui." e "A data de nascimento do administrador é definida na instalação e não pode ser trocada aqui.", sem link ([UC-06](sequencia/UC-06-editar-proprios-dados.md)) | RF-05 / CA-12 |
| `BuscaPage` | com `publicoPrioritario` aplicado no endereço e diferente de `GERAL`, e resultado com pelo menos uma oportunidade: "Veja também as oportunidades para o público geral.", link para o endereço da mesma busca com `publicoPrioritario=GERAL` (mesmo `texto` e `categoriaId`, sem `pagina`). A chamada é a mesma `oportunidadeService.buscar(parametros)`, com `publicoPrioritario` `GERAL`. `/gate`: antes, o link tirava `publicoPrioritario`, e o destino mostrava todos os públicos ([UC-10](sequencia/UC-10-buscar-oportunidades.md)) | RF-15 / CA-20 |
| `AdminOrganizacoesPage` | a `REJEITADA` mostra só o status e "Ver histórico"; a `PENDENTE` que voltou da rejeição mantém "Rejeitada antes em… Motivo: …"; o link "Ver histórico" leva também `state.status` ([UC-25](sequencia/UC-25-listar-organizacoes.md)) | RF-08 / CA-25, CA-27 |
| `HistoricoOrganizacaoPage` | com `state.status` igual a `REJEITADA`, "Ela volta para análise se a organização corrigir os dados." abaixo do nome ([UC-43](sequencia/UC-43-consultar-historico-de-decisoes.md)) | RF-08 / CA-25 |
| `busca/sinonimos.txt` (dado, não código) | termos novos de `BAIXA_RENDA`; nenhuma mudança no `SinonimosDaBusca` nem no formato | RF-15 / CA-16 |

**Decisões do contrato.** **(1)** `state.status` é chave do estado da navegação, só do frontend,
pedida por RF-08 / CA-25 ("o status vai no estado da navegação, como o nome já vai"): a
`HistoricoOrganizacaoPage` não recebe o status da organização em `GET /api/organizacoes/{id}/decisoes`,
e mostrar a frase sem ele exigiria um campo novo na resposta ou outra chamada. O preço é o do
`state.nome`: aberta pelo endereço, a página não mostra a frase. **(2)** O aviso da colagem não
entendida é estado do próprio componente de data, e não prop: as páginas que usam os dois
componentes não mudam, e a assinatura fica igual. **(3)** O `ResumoDeErros` recebe só `id` e
`rotulo` de cada campo: não tem como repetir a mensagem nem o valor digitado. Os links não mudam
o endereço, para não esbarrar no bloqueio de navegação do `AvisoDeSaida`. **(4)** O `Alert` não
muda de contrato: o `ResumoDeErros` troca o `role` pelo que o `Alert` já repassa ao elemento.
**(5)** A dica do público geral depende só do filtro que está no endereço: quando o público vem
do texto, pelo dicionário, a resposta não diz o que casou (RS-33), e a dica não aparece; mostrar
nesse caso pede um campo novo na resposta da busca, que ficou fora desta fase (pendência de RF-15
/ CA-20). **(6)** O foco na chegada desviada usa `state.focarTitulo`, que o `Layout` já trata:
nenhum código de foco novo na `LoginPage`. A conferir na documentação oficial (Context7) antes do
código: o evento `pointerdown` no React e o `Navigate` com `state` (já conferido na etapa
anterior).

## O que a Fase 7 (verificação) acrescentou

Sobre os riscos de [`cenarios/fase-7.md`](../cenarios/fase-7.md), decididos pelo usuário em
2026-12-06. Nenhum endpoint novo (continuam 37 próprios, 41 com os do RF-31), nenhuma operação de
service nem de repository nova, nenhum campo de entidade nem de DTO, nenhuma função de serviço do
frontend, tabela, migração nem dependência. No backend entram **uma classe**, o `PaginaInterceptor`
(sem dependência nova: `HandlerInterceptor` e `WebMvcConfigurer` são do Spring MVC), **uma
sobrescrita** do `ApiExceptionHandler` e **uma assinatura mudada**, a de `tratarErroInesperado`; o
resto é regra dentro de métodos que já existem. No frontend, só apresentação e regra de tela. No
`/gate` da fase (2026-12-07), sem endpoint, chamada nem assinatura de backend nova: o motivo só com
U+00A0 passa a valer como vazio na rejeição de organização e nas operações de categoria (FV-10 do
RS-23), e, no frontend, `lerDataColada` ganha o parâmetro opcional `anos`, a prop `aoMudar` do
`CampoDataDeNascimento` ganha o segundo argumento `colada` e o `Button` deixa o `disabled` durante o
envio (RNF-09 / CA-6).

| Peça | O que mudou | Requisito |
|---|---|---|
| `PaginaInterceptor` (novo; `config`) | `+addInterceptors(InterceptorRegistry registry) void` e `+preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) boolean`: o teto de `page` (42 949 672) num ponto só, para as seis listagens paginadas ([responsabilidades](#segurança-inicialização-e-erros), [trecho comum, seção 6](sequencia/transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)) | RNF-03 / CA-2; RS-26 |
| `ApiExceptionHandler` | nova sobrescrita `#handleHttpMessageNotReadable(HttpMessageNotReadableException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) ResponseEntity~Object~` (o valor ilegível com caminho vira `campos`); `tratarErroInesperado(Exception ex)` passa a `tratarErroInesperado(Exception ex, HttpServletRequest request)`, com o método e o padrão da rota no log | RNF-03 / CA-1; RS-23, RS-33 |
| `UsuarioService.criarUsuario` (mesma assinatura) | idade por comparação com `hoje.minusYears(18)` e `hoje.minusYears(121)`, sem somar anos à data recebida; ordem nome, data ausente, 18 anos, 120 anos e só então o e-mail ([UC-01](sequencia/UC-01-cadastrar-cidadao.md)) | RF-02 / CA-8, CA-9; RS-34 |
| `OportunidadeService.atualizar` (mesma assinatura) | o piso do início na edição: a conferência privada `conferir` passa a receber a oportunidade gravada (nula na publicação) e, com o início diferente do gravado e de data anterior ao dia de `criadaEm`, lança `CampoInvalidoException("inicio", …)`, antes do teto, da categoria e da trava do RS-48 ([UC-17](sequencia/UC-17-editar-oportunidade.md)) | RF-13 / CA-14; RS-16 |
| `OrganizacaoService.rejeitar` (mesma assinatura; `/gate`) | antes de `findByIdAndUsuarioIsNotNull`, `TextoNormalizado.normalizar(request.motivo())` vazio (motivo só com U+00A0 e afins, que passa no `@NotBlank` e, com 10 ou mais, no `@Size`) lança `CampoInvalidoException("motivo", "Informe o motivo da rejeição.")`: 400, também para id inexistente, e nada é gravado. O motivo continua gravado como veio ([UC-27](sequencia/UC-27-rejeitar-organizacao.md)) | RF-08 / CA-3; RS-16, RS-23 (FV-10) |
| `CategoriaService.atualizar` e `CategoriaService.remover` (mesmas assinaturas; `/gate`) | a conferência privada do motivo, depois do mínimo de 10 no valor bruto, lança `CampoInvalidoException("motivo", "Informe o motivo.")` quando o motivo fica vazio depois de `TextoNormalizado.normalizar`. Como o mínimo vem antes, de 1 a 9 U+00A0 respondem "O motivo deve ter de 10 a 500 caracteres."; 10 ou mais, "Informe o motivo."; só espaços comuns continuam barrados antes pelo `@NotBlank`. O motivo continua gravado como veio ([UC-29](sequencia/UC-29-editar-categoria.md), [UC-30](sequencia/UC-30-remover-categoria.md)) | RF-09 / CA-11; RS-16, RS-23 (FV-10), RS-49 |
| `validarData` (`pages/CadastroCidadaoPage/validacao.js`; mesma assinatura) | compara a data como número com hoje menos 18 e menos 121 anos (dia levado ao último do mês quando não existe, como o `minusYears`) e devolve também "A data indica mais de 120 anos. Confira o ano de nascimento."; usada pelos dois cadastros | RF-02 / CA-9, CA-10 |
| `CampoDataDeNascimento` | dia e mês válidos com ano de 4 algarismos fora de 1900 a 2100 preenchem os três campos (no `CampoDeDataEHora`, a faixa continua); a página confere na hora com `validarData`. `/gate`: a leitura usa `lerDataColada(texto, [0, 9999])`, e a colagem aceita chega à página por `aoMudar(data, colada)`, com `colada` verdadeiro (na digitação, falso ou ausente); as demais props não mudam ([contrato](#componentes-reutilizáveis)) | RF-01 / CA-13; RF-02 / CA-10 |
| `dataColada.js` (`/gate`) | `lerDataColada(texto, anos = [1900, 2100])`: a faixa de anos passa a parâmetro opcional, com o padrão de antes; só o `CampoDataDeNascimento` passa outra faixa ([contrato](#componentes-reutilizáveis)) | RF-01 / CA-13; RS-34 |
| `useFormularioDeConta` (`src/useFormularioDeConta.js`; hook dos dois cadastros, `/gate`) | o tratador da data que a página entrega como `aoMudar` recebe `(data, colada)` e, com `colada` verdadeiro, confere a data na hora com `validarData` (a frase dos 120 anos ou a dos 18), mesmo sem mensagem na tela; na digitação, como antes, só troca a mensagem que já está na tela. Antes, a colagem era deduzida por mais de uma parte da data mudar de uma vez. Não chama a API | RF-01 / CA-13; RF-02 / CA-10 |
| `Button` (`/gate`) | com `carregando`, sem `disabled`: `aria-disabled="true"` e `aria-busy="true"`, continua focável e ignora o clique e o `Enter` até `carregando` voltar a falso ([contrato](#componentes-reutilizáveis)). Props sem mudança | RNF-09 / CA-2, CA-6 |
| `CadastroCidadaoPage` e `CadastroOrganizacaoPage` | com a rejeição em que `semConfirmacao(erro)` é verdadeiro, o `Alert` `alerta` "Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo." com o link "Entrar", no lugar de `MSG_REDE` e da mensagem do 5xx, com o foco ([UC-01](sequencia/UC-01-cadastrar-cidadao.md), [UC-02](sequencia/UC-02-cadastrar-organizacao.md)). `/gate`: o aviso fica junto do botão de envio, logo acima dele, e o link "Entrar" do aviso vai a `/entrar` sem abrir "Sair sem salvar?" (só apresentação; a chamada não muda) | RF-01 / CA-24; RNF-10 / CA-7, CA-23 |
| `IconeDoAviso` | `tipo` no lugar de `sucesso`; os quatro ícones de um conjunto só ([contrato](#componentes-reutilizáveis)) | RNF-10 / CA-23 |
| `Alert` | tipo `alerta`; o ícone passa a ser o `IconeDoAviso` ([contrato](#componentes-reutilizáveis)). `/gate`: o tipo `alerta` usa a superfície amarela com texto e ícone escuros do estado "Alerta" do gov.br | RNF-10 / CA-23 |
| `Toast`, `FormField`, `Input`, `ResumoDeErros`, `CampoDataDeNascimento`, `CampoDeDataEHora`, `RegrasDaSenha` | cada mensagem com ícone usa o `IconeDoAviso` do seu tipo: o `Toast` com `sucesso`, o erro de campo e o resumo com `erro` (o resumo pelo `Alert`), o balão de senha vazada com `alerta`; props sem mudança | RNF-10 / CA-23 |
| `OportunidadeFormPage`, `InscricaoNoDetalhe`, `NovaSenhaPage`, `FormularioDaSenha` e `JanelaDeExclusao` | os avisos "Não sabemos se …" já existentes passam de `Alert tipo="erro"` a `tipo="alerta"`; o texto e o foco não mudam | RF-11 / CA-16 e os demais envios sem confirmação; RNF-10 / CA-23 |
| `BuscaPage` | com o texto aplicado (o do endereço) que contém, sem diferença de maiúsculas e acentos, "BPC", "LOAS", "auxílio" ou "CadÚnico" como palavra inteira, ou as sequências "Cad Único", "Cadastro Único", "Bolsa Família", "bolsa-familia" ou "bolsafamilia" ("LOAS" e as grafias de "Cad Único", "Cadastro Único" e "Bolsa Família", desde o `/gate`), o `Alert` `informativo` fixo "O Tsugira não concede benefícios nem faz inscrição no CadÚnico. Para BPC, Bolsa Família ou CadÚnico, procure o CRAS da sua cidade. Para o BPC, também o Meu INSS ou o telefone 135.", depois da linha do resultado ou da lista vazia e antes da dica de CA-20, fora da região `role="status"`. Decisão só da tela: a chamada `oportunidadeService.buscar(parametros)` não muda | RF-15 / CA-21; RNF-10 / CA-23 |
| `Navbar` | a barra vertical dourada de CA-17 marca também o botão do grupo fechado que contém a página atual e, abaixo de 768 px, o botão "Menu" quando a página atual está no painel; a largura da barra fica reservada nos itens sem marca; `aria-current="page"` continua só no link da página. Fase 8: "Entrar" e "Criar conta" do visitante não têm marca visual (nem barra, nem cor de página atual, nem moldura no botão coral), só `aria-current`, e o "Menu" não ganha a barra por eles; 20 px entre os dois em 360, 768 e 1280 px | RNF-10 / CA-22 |
| `DadosDaOportunidade` | no cartão e no detalhe, "Prazo para se inscrever" vem antes de "Início" | RF-15 / CA-6; RF-16 |

**Decisões do contrato.** **(1)** O teto de `page` fica num `HandlerInterceptor`, e não nos seis
métodos de listagem nem numa propriedade: o resolvedor de `Pageable` do Spring Data tem teto para
`size` (`max-page-size`), mas não para `page`. O interceptor roda depois da cadeia de segurança, o
401 e o 403 não mudam, e a consulta não chega a ser montada. Ele se registra sozinho, implementando
`WebMvcConfigurer`, para não criar uma classe de configuração só para isso. **(2)** O valor ilegível
vira `campos` só quando o Jackson diz o caminho; sem caminho, a resposta continua a genérica de
hoje, para não inventar uma chave. **(3)** O log do 500 lê o padrão da rota do atributo que o
Spring MVC já põe na requisição, sem nada novo no caminho da requisição bem-sucedida. **(4)** O
`IconeDoAviso` usa os nomes de tipo que o `Alert` já tem (`informativo`, e não `informacao`), para
não renomear os usos existentes. A conferir na documentação oficial (Context7) antes do código:
o registro do `HandlerInterceptor` por `WebMvcConfigurer.addInterceptors` no Spring Framework 7,
e a ordem entre o `preHandle` e a cadeia do Spring Security. O atributo
`HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE` (no `spring-webmvc` 7.1.0, RS-33) e a causa
`MismatchedInputException` com `JacksonException.getPath()` (no Jackson 3.1.8, RS-23) constam como
conferidos no `03-seguranca.md`.

## O que a descrição no cartão acrescentou

Fatia pedida pelo usuário em 2026-12-07 e planejada em 2026-12-08
([cenários](../cenarios/descricao-no-cartao.md)). Diagrama e matriz feitos pelo orquestrador, sem o
`uml-architect`, que estava sem cota do modelo. Nenhum endpoint, parâmetro, consulta nem
assinatura muda.

| Elemento | O quê | Requisito |
|---|---|---|
| `Oportunidade.resumoDaDescricao() String` | método novo da entidade, sem coluna nova ([regra](#enumerações-e-entidades)) | RF-15 / CA-22, RF-12 / CA-8 |
| `resumo` em `OportunidadeResponse` | vem logo depois de `titulo`; preenchido por `OportunidadeResponse.de` com `resumoDaDescricao()`. Vale para toda resposta que usa o DTO: a busca pública ([UC-10](sequencia/UC-10-buscar-oportunidades.md)), a criação e a edição. A descrição inteira continua só em `OportunidadeDetalheResponse` (RF-16) | RF-15 / CA-22; RS-20, RS-22 |
| `resumo` em `MinhaOportunidadeResponse` | o mesmo trecho, por `MinhaOportunidadeResponse.de` ([UC-16](sequencia/UC-16-listar-minhas-oportunidades.md)) | RF-12 / CA-8; RS-20, RS-22 |
| Migração `V6__descricoes_da_demonstracao.sql` | `UPDATE` da `descricao` das quatro oportunidades de demonstração, cada uma pelo `titulo` e pela descrição antiga, comparadas com `COLLATE utf8mb4_bin` (o agrupamento da tabela ignora acento e maiúscula). Onde o texto é outro, não muda nada. Não toca em `editada_em` (sem o aviso de RF-20 / CA-7) e incrementa `versao`, para que um formulário aberto antes receba o conflito. Sem `INSERT` nem `DELETE` | RNF-08; RS-16 (textos de 20 a 2000 caracteres, sem caractere de controle) |
| `DemoInicializador` | as mesmas quatro frases novas na criação, para o banco novo já nascer com elas | RNF-08 |

**Frontend.** O `CartaoDeOportunidade` mostra `oportunidade.resumo` num parágrafo depois da faixa de
selos e antes da situação, fora do `<h3>` e do link do título. A ordem para o leitor de tela fica
título, selos, resumo. No CSS: no máximo 2 linhas (`line-clamp`), `overflow-wrap: anywhere`, como no
título, e, a partir de 768 px, altura reservada de 2 linhas, como a faixa de selos. O cartão é o
mesmo na `BuscaPage` e em `OportunidadeNaLista`; nenhuma chamada à API muda.

## Mecanismos do Spring confirmados na Fase 4

O contrato acima fixa nomes, assinaturas e comportamento. A Fase 3 deixou em aberto a forma de
obter cada comportamento com o Spring. Os 14 pontos foram conferidos em 2026-12-01, na documentação oficial da biblioteca
e no código-fonte das versões fixadas em [`05-arquitetura.md`](../05-arquitetura.md#versões-fixadas)
(Spring Boot 4.2.0, Spring Security 7.2.0, Jackson 3.1.8). Três deles mudaram o contrato: os
itens 5, 6 e 11. O item 1 foi corrigido na fatia 1, quando um teste do RS-08 mostrou que o
mecanismo confirmado abria uma brecha
([ADR-026](../decisoes/ADR-026-filtro-jwt-registrado-a-mao.md)); o item 2 acompanha a correção.

| # | Mecanismo | Resultado | Fonte |
|---|---|---|---|
| 1 | `CookieTokenResolver` lendo o token do cookie e devolvendo nulo nas operações públicas | **corrigido na fatia 1.** `OAuth2ResourceServerConfigurer.bearerTokenResolver(BearerTokenResolver)` existe na série 7, mas o configurer `oauth2ResourceServer()` dispensa da proteção CSRF toda requisição em que o resolvedor acha um token. Aqui o token é o cookie de sessão: todo `POST`, `PUT` e `DELETE` autenticado passaria sem o token CSRF, contra o RS-08. O configurer não é usado. O `SecurityConfig` cria um `BearerTokenAuthenticationFilter` sobre um `ProviderManager` com um `JwtAuthenticationProvider` (o `JwtDecoder` do item 4), entrega a ele o `CookieTokenResolver` (`setBearerTokenResolver`) e o ponto de entrada do 401 (`setAuthenticationEntryPoint`) e o registra com `HttpSecurity.addFilter`, na posição que o Spring Security reserva a esse filtro, depois do `CsrfFilter` e do `CsrfCookieFilter` ([ADR-026](../decisoes/ADR-026-filtro-jwt-registrado-a-mao.md)) | documentação oficial (Fase 4); na fatia 1, `SecurityConfigTest`: "RS-08: PUT sem token CSRF responde 403 e nada muda", enviado com o cookie de sessão, respondia 405 com o configurer |
| 2 | `UsuarioJwtConverter` carregando o usuário do banco, e a exceção que vira 401 | confirmado: o conversor é um `Converter<Jwt, ? extends AbstractAuthenticationToken>`. Desde a correção do item 1, ele é entregue por `JwtAuthenticationProvider.setJwtAuthenticationConverter(...)`, e não por `jwt.jwtAuthenticationConverter(...)` do configurer. Uma `AuthenticationException` lançada no conversor sobe pelo `JwtAuthenticationProvider` e vira 401 no ponto de entrada do filtro. Usar uma subclasse: `BadCredentialsException` para usuário inexistente, `DisabledException` para inativo | documentação oficial e código-fonte |
| 3 | Principal igual ao id (`Long`) e a injeção no controller | confirmado em conceito: funciona se a autenticação devolvida pelo conversor tiver `getPrincipal()` igual ao id; o controller recebe `@AuthenticationPrincipal Long usuarioId`. O primeiro teste de controller protegido da fatia 1 comprova | documentação oficial |
| 4 | JWT HS256 com chave do ambiente e tolerância de 60 segundos | confirmado: `NimbusJwtDecoder.withSecretKey(...).macAlgorithm(MacAlgorithm.HS256)` e `NimbusJwtEncoder` com a mesma chave; o `JwtTimestampValidator` padrão já tolera 60 segundos (RS-05) | documentação oficial |
| 5 | CSRF de página única e o cookie `XSRF-TOKEN` na primeira resposta | **confirmado com ressalva.** `csrf(c -> c.spa())` existe desde a 7.0: troca o repositório para `CookieCsrfTokenRepository.withHttpOnlyFalse()` e aceita o token cru no cabeçalho. Mas **não força a carga do token**: em um `GET`, o cookie só é gravado se algo ler o token. A premissa da Fase 3 não valia sozinha; entrou o `CsrfCookieFilter` ([ADR-021](../decisoes/ADR-021-filtro-do-cookie-csrf.md)). Como login e logout são controllers próprios, o token não é trocado ao entrar nem ao sair | código-fonte de `CsrfConfigurer.spa()`, 7.0.x |
| 6 | `AuthenticationManager` com o provedor padrão fora de um filtro de login; BCrypt com senha acima de 72 bytes | `ProviderManager` com `DaoAuthenticationProvider`, chamado pelo `AuthService`: confirmado. **BCrypt, com ressalva:** `encode` lança `IllegalArgumentException` acima de 72 bytes, mas `matches` não lança, corta em 72 bytes e compara. A recusa antes do `matches`, que a Fase 3 já desenhava, passa a ser obrigatória ([ADR-022](../decisoes/ADR-022-senha-acima-de-72-bytes.md)) | documentação oficial e código-fonte de `BCryptPasswordEncoder`, 7.0.x |
| 7 | `ResponseCookie` com `SameSite=Strict` | confirmado: `ResponseCookie.from(...).sameSite("Strict")` | documentação oficial |
| 8 | `ProblemDetail` com `campos`; 401 e 403 da cadeia no mesmo formato | confirmado: `ProblemDetail.setProperty("campos", ...)`. Os 401 e 403 da cadeia não passam pelo `ApiExceptionHandler`: o `SecurityConfig` registra um `AuthenticationEntryPoint` e um `AccessDeniedHandler` próprios, que escrevem `problem+json` | documentação oficial |
| 9 | Página padrão 20, máxima 50, e o `sort` do cliente ignorado | confirmado: `spring.data.web.pageable.default-page-size=20` e `spring.data.web.pageable.max-page-size=50`. Para ignorar o `sort`, o service monta `PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), ordem fixa)`; em `buscarDisponiveisAbertas`, cuja ordem está na consulta, o `PageRequest` vai sem ordenação | documentação oficial |
| 10 | Validação de parâmetro de consulta (`cidade` de 2 a 80 caracteres) | confirmado: `@Size` no `@RequestParam` usa a validação de método nativa do Spring 7 e falha com `HandlerMethodValidationException`. O `ApiExceptionHandler` precisa transformá-la em 400 com `campos` (linha nova na tabela de exceções). Não entra método público novo: como as demais falhas do Spring MVC daquela tabela, ela é tratada por sobrescrita de método protegido de `ResponseEntityExceptionHandler`; o nome exato do método é conferido na documentação oficial da biblioteca ao implementar | documentação oficial |
| 11 | Padrão do Jackson para campo desconhecido | **confirmado, com mudança de versão.** O Spring Boot 4.2 usa o Jackson 3, em que `DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES` é falso por padrão; o Boot só mexe nisso com `spring.jackson.use-jackson2-defaults=true`, que o projeto não liga. Campo desconhecido é ignorado, e o ADR-015 continua válido: `perfil` é recusado por ser campo declarado com `@Null`. Os pacotes do Jackson 3 são `tools.jackson.*` ([ADR-020](../decisoes/ADR-020-spring-boot-4-jackson-3-flyway-do-boot.md)) | código-fonte do Jackson 3.x |
| 12 | Exclusão derivada, atualização em lote e `getReferenceById` | confirmado: `deleteByUsuarioId` exige transação, e é chamado dentro de `UsuarioService.excluirConta`, que é transacional; `marcarRemovidasPorOrganizacaoId` era JPQL com `@Modifying` (saiu do contrato na fatia 6: a exclusão da organização grava oportunidade por oportunidade, [o que a fatia 6 acrescentou](#o-que-a-fatia-6-acrescentou)); `getReferenceById` existe | documentação oficial |
| 13 | Ordem e ativação dos dois `ApplicationRunner` | confirmado: `@Order` põe o `AdminInicializador` antes do `DemoInicializador`. A ativação é conferida dentro de `DemoInicializador.run`, como no diagrama do UC-34: a variável `DEMO_ATIVA` precisa valer `true` | documentação oficial |
| 14 | Conferir a senha do `ADMIN` e a de demonstração na inicialização | confirmado: `jakarta.validation.Validator.validateValue(Class, String, Object)` | documentação oficial |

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

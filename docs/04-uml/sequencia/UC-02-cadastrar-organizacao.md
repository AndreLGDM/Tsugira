# UC-02 — Cadastrar organização

| | |
|---|---|
| Ator | Visitante |
| Requisitos | RF-03 (CA-1 a CA-10, CA-14 e CA-16; CA-11, CA-12, CA-17, CA-18 e CA-19, só na tela), RF-02 (CA-5, CA-7; CA-8 a CA-10, na Fase 7); RF-01 (CA-7, CA-9, CA-12, CA-13, CA-15 a CA-18, CA-20, pelo RF-03 / CA-8; CA-19; CA-24, o envio sem confirmação, na Fase 7); RF-04 (CA-13, CA-14: o desvio com sessão ativa, etapa acesso-e-ajuda); RNF-03 (CA-1, a data que o leitor de JSON não lê, no [trecho comum, seção 6](transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)); RNF-09 (CA-1 a CA-3, CA-5) e RNF-10 (CA-4, CA-7, CA-9, CA-10, CA-23), só na tela |
| Segurança | RS-01, RS-02, RS-08, RS-09, RS-12, RS-16, RS-17, RS-20, RS-21, RS-22, RS-23, RS-30, RS-31, RS-33, RS-34, RS-43, RS-46, RS-47, RS-57 |
| Endpoint | `POST /api/organizacoes`; `POST /api/auth/senha/vazamento` (a consulta de senha vazada do [UC-01](UC-01-cadastrar-cidadao.md), diagrama 3). O arquivo estático `/municipios/{UF}.json` não é endpoint da API |
| Perfil | público |
| Página | `CadastroOrganizacaoPage`, com o `CampoDeCidade` |

**Cidade pela lista do IBGE (2026-12-06; decisões do usuário sobre
[`cenarios/cidade-ibge.md`](../../cenarios/cidade-ibge.md);
[ADR-045](../../decisoes/ADR-045-lista-de-municipios-do-ibge.md); RS-57, RS-16; RF-03 / CA-16 a
CA-18).** O pedido continua só com `cidade` e `uf`. A cidade deixa de ser gravada como veio: o
`OrganizacaoService.cadastrar` a normaliza (`TextoNormalizado.normalizar`), recusa a vazia e chama
`MunicipioService.resolver(uf, cidade)`, o ponto único de conferência
([contrato](../classes.md#o-que-a-cidade-pela-lista-do-ibge-acrescentou)), que devolve o
`Municipio` da UF enviada com a mesma chave de comparação. São gravados o **nome** e o **código**
desse município (`Organizacao.cidade` e `Organizacao.codigoIbge`), nunca o texto digitado. A
conferência vem depois do nome e **antes** de `criarUsuario`: cidade recusada não cria usuário nem
organização. O `MunicipioService` aponta o campo `cidade`, e o `cadastrar` repassa o erro com o
prefixo `organizacao.`, como já faz com `responsavel.`. `codigoIbge`, `codigo_ibge`, `municipio` e
`cidadeForaDaLista` no corpo são ignorados: o `OrganizacaoRequest` não tem esses campos (RS-12). A
resposta, o `OrganizacaoResponse`, ganhou `cidadeForaDaLista`, que aqui é sempre `false`; o código
não sai em resposta (IB-5).

| Resposta (cidade do IBGE) | Quando | Critério |
|---|---|---|
| 201 | "recife", "RECIFE " ou "Récife" com `PE`: grava "Recife" e `2611606`; "embu guacu" com `SP`: "Embu-Guaçu" e `3515103`; "Bonito" com `MS`: `5002209`, e com `PE`: `2602308`. Com `codigoIbge` de Olinda e `cidadeForaDaLista: true` no corpo, grava Recife, e a resposta traz `cidadeForaDaLista: false` | RF-03 / CA-16, RS-12, RS-16, RS-57 |
| 400 `campos.organizacao.cidade` | ausente, ou vazia depois de normalizada: "Informe a cidade." | RF-03 / CA-16, RS-16 |
| 400 `campos.organizacao.cidade` | valor bruto com mais de 200 caracteres (recusado pelo DTO, sem normalizar), fora de 2 a 80 depois de normalizada, com número ou símbolo ("Recife 2"), que não existe ("Cidade Inventada", "Ceilândia" com `DF`) ou de outra UF ("Olinda" com `SP`): "Escolha uma cidade da lista.", o mesmo corpo em todos os casos, sem repetir o valor enviado. Nem usuário nem organização são criados | RF-03 / CA-16, RS-16, RS-23, RS-57 |

| Na tela (cidade do IBGE) | Como | Critério |
|---|---|---|
| Estado e cidade | no `CamposDaOrganizacao`, "Estado (UF)" vem antes de "Cidade": `select` nativo com o nome e a sigla (`NOMES_DAS_UFS`), que envia a sigla. "Cidade" é o `CampoDeCidade`, que recebe a UF e pede a lista dela por `municipioService.listarPorUf(uf)`. Mensagens, sugestões, teclado e toque são apresentação, descritos em RF-03 / CA-17 e CA-18 | RF-03 / CA-17, CA-18; RS-20, RS-57 |
| Envio | com a lista carregada e o texto fora dela (`naLista` falso), "Escolha uma cidade da lista." junto do campo, sem chamar a API. Sem a lista (falha de carregamento), a tela envia, e quem decide é o servidor | RF-03 / CA-18, RS-17 |

**Fatia 6: CNPJ opcional
([ADR-039](../../decisoes/ADR-039-cnpj-opcional-e-selo-de-conferencia.md), corte mínimo; RS-52;
RF-03 / CA-14).** A parte `organizacao` do corpo (o `OrganizacaoRequest`) ganha o campo opcional
`cnpj`, conferido pela anotação `@CnpjValido` (`CnpjValidoValidator`, no pacote `validation`, ao
lado de `@LinkValido`): nulo, vazio ou só de espaços é "sem CNPJ" e passa; o valor bruto com mais
de 30 caracteres é recusado antes de qualquer outra conta (SG-10 do RS-52, no padrão de teto bruto
do RS-16); qualquer outro valor é normalizado por `Organizacao.normalizarCnpj(String cnpj)` (sem espaços, pontos, barra e traço, com
as letras em maiúsculas) e precisa ter 14 posições, as 12 primeiras de `A` a `Z` ou de `0` a `9`,
as 2 últimas com os dígitos verificadores do módulo 11 (formato alfanumérico da Receita), e não
pode ter as 14 posições iguais. O `OrganizacaoService.cadastrar` grava o valor **normalizado**
(`11222333000181`, `12ABC34501DE35`) ou nulo. CNPJ repetido **não** é recusado nem revelado: o
cadastro responde o mesmo 201, e só o `ADMIN` é avisado
([UC-44](UC-44-consultar-analise-da-organizacao.md)). O `OrganizacaoResponse` passou a ter `cnpj`,
mas **a resposta deste cadastro não o devolve**: o service responde com
`OrganizacaoResponse.semCnpj()`, porque a rota é pública. Nenhuma chamada nova no diagrama: o
`cnpj` entra no ramo do DTO inválido e no `INSERT organizacao`.

| Resposta (fatia 6) | Quando | Critério |
|---|---|---|
| 201 | sem `cnpj`, ou com `11.222.333/0001-81`, `11222333000181` ou `12.abc.345/01de-35`: grava nulo, `11222333000181` ou `12ABC34501DE35`; o corpo não traz `cnpj`. Com o mesmo CNPJ de outra organização, em qualquer status, o mesmo 201, com o mesmo corpo | RF-03 / CA-14, RS-22, RS-52 |
| 400 `campos.organizacao.cnpj` | dígito verificador errado (`11.222.333/0001-82`), outro tamanho (`1122233300018`), posições todas iguais (`11.111.111/1111-11`), outro caractere (`11.222.333/0001-8!`) ou mais de 30 caracteres no valor bruto (o formatado cercado de espaços até 30 passa): "CNPJ inválido. Confira os números e as letras ou deixe o campo em branco."; nem usuário nem organização são criados | RF-03 / CA-14, RS-16, RS-52 |

| Na tela (fatia 6) | Como | Critério |
|---|---|---|
| Campo | no `CamposDaOrganizacao`, o campo de texto "CNPJ (opcional)", sem `obrigatorio`, sem máscara e sem `maxLength`, com a dica "Coletivos e grupos sem CNPJ também podem se cadastrar. Se tiver, digite com ou sem pontos, barra e traço." | RF-03 / CA-14 |
| Validação na tela | a mesma regra do servidor, por `validarCnpj(valor)`, de `cnpj.js`, chamada pelo `validarOrganizacao`: a mensagem do 400 junto ao campo, ao sair dele e no envio, sem chamar a API; campo vazio não mostra erro. `dadosDaOrganizacao` envia `cnpj` com o valor digitado aparado, ou `null` quando vazio; quem normaliza é o servidor | RF-03 / CA-14, RS-17 |

Em um único passo, o cadastro cria o usuário responsável e a organização. O corpo tem duas
partes: `responsavel`, com os mesmos campos e as mesmas regras do UC-01, e `organizacao`. O
`OrganizacaoService` cria o usuário pelo mesmo `UsuarioService.criarUsuario` do UC-01, agora com
`Perfil.ORGANIZACAO`, e grava a organização na **mesma transação**: se a idade, o e-mail ou
qualquer gravação falhar, não fica nem usuário nem organização (RF-02 / CA-5). A organização
nasce sempre `PENDENTE`: `status` no corpo é ignorado. O campo `perfil` é **recusado com 400 nos
dois lugares** em que pode vir, no nível de cima do corpo e dentro de `responsavel`
(RF-03 / CA-6, RS-12,
[ADR-015](../../decisoes/ADR-015-campo-perfil-recusado-no-cadastro.md)). A resposta é o
`OrganizacaoResponse`: só dados da organização, sem a senha e sem a data de nascimento do
responsável (RF-03 / CA-1, RS-22).

Planejamento das lacunas (2026-12-02; a página é da fatia 2). Os dados do responsável seguem, na
tela, as regras novas do UC-01 (RF-03 / CA-8): "Confirmar senha" é conferência **só da tela**, e o
valor não vai no corpo (RF-01 / CA-12, P-17); a data de nascimento é pedida em "Dia", "Mês" e
"Ano" (RF-01 / CA-13). Depois do 201 **não há login automático**: a tela abre o login com a
mensagem do RF-03 / CA-1 e o e-mail do responsável preenchido, e nenhuma sessão é aberta
(RF-03 / CA-9). A chamada, o corpo e as respostas da API não mudam.

PR de senhas (2026-12-02; a página continua da fatia 2). A senha do responsável segue a regra
revista do RS-02, aplicada pelo mesmo `@SenhaValida` do `CadastroUsuarioRequest`, que o corpo
reusa em `responsavel`, e é gravada com BCrypt de custo 12. Na tela, valem as mesmas quatro peças
do [UC-01](UC-01-cadastrar-cidadao.md) (diagrama 2), sem nada próprio desta página: a lista de
regras, o medidor e o motivo (`RegrasDaSenha`, com o `import()` dinâmico e
`dadosPessoais(nome, email)` do responsável), o aviso imediato de caractere e de senha longa
(`avisoDaSenha`, pela prop `aviso` do `FormField`), o bloqueio de copiar e recortar e, em
"Confirmar senha", de colar (`Input`, com `confirmacao`) e a validação da senha ao enviar
(`validarSenha`, de `src/regraDaSenha.js`, pelo mesmo `validarCadastro` dos dados do
responsável). Desde o teste do PR de senhas (PS-9), a consulta de senha vazada também vale aqui,
na fatia 2, pelo mesmo hook `useConsultaDeVazamento(senha)` do UC-01 (diagrama 3; PS-16): só com a
senha dentro da regra, 500 ms depois da última alteração de "Senha" ou, na hora, ao sair dele
(`consultarAoSair` no `onBlur`), uma resposta por senha enquanto a tela está aberta e uma única
nova tentativa depois de falha (PS-17), com as mesmas
respostas, os mesmos mapas e o mesmo balão (`balao` do `FormField` "Senha", com
`AVISO_DE_SENHA_VAZADA`, e `vazada` do `RegrasDaSenha`, que oculta o motivo); o envio não espera
por ela.

Link completado na tela (fatia 2, decisão do usuário em 2026-12-03;
[ADR-034](../../decisoes/ADR-034-link-completado-na-tela.md), RS-21). Ao sair do campo do link e,
de novo, no envio, a página passa o texto por `completarLink` e confere o resultado com
`validarLink`, as duas de `src/link.js` ([contrato](../classes.md#regra-do-link-no-frontend)):
`exemplo.org` vira `https://exemplo.org` no próprio campo; `http://exemplo.org` e
`javascript:alert(1)` ficam como foram digitados, com a mensagem junto ao campo, e a API não é
chamada. O servidor não completa nada: o `LinkValidoValidator` aceita só o endereço completo com
`https://` e responde 400 com a mesma mensagem que a tela daria para aquele valor (RF-03 / CA-3).
O endereço com `@` antes da primeira `/` depois de `https://`
(`https://www.gov.br@site-falso.example`) é recusado na tela e no servidor, com a mensagem de
endereço inválido, e o e-mail `maria@exemplo.org` não é completado (LK-4, decisão do usuário em
2026-12-03). A chamada e o formato do corpo não mudam; `dados` leva o link já completado.

Cenários da fatia 2 (decisão do usuário em 2026-12-03), só na tela. (1) A mensagem do 201 ganhou
a última frase: "Cadastro recebido. Sua organização será analisada antes de poder publicar.
Acompanhe o resultado em Minha organização, depois de entrar." (RF-03 / CA-1). (2) A navegação
para o login leva também `state.destino` igual a `/minha-organizacao`: quando o responsável entra
com a senha correta, vai para "Minha organização", e não para a página inicial, pelo mesmo
`destinoSeguro` da tela protegida ([UC-03](UC-03-entrar.md); RF-03 / CA-9). (3) O campo
"Descrição" ganhou o contador "0 de 1000 caracteres (mínimo 20)", e o campo "Link", a dica de
RF-03 / CA-12; os dois são apresentação. (4) A ordem "idade antes do e-mail", que o diagrama já
desenhava, passou a ser critério: o responsável menor de 18 anos com e-mail já cadastrado recebe
o 400 da idade, e `existsByEmail` nem é chamado (RF-02 / CA-5, RS-34). A chamada, o corpo e as
respostas da API não mudam.

Acesso com sessão ativa (etapa acesso-e-ajuda, 2026-12-06; itens 1, 4, 5 e 6 de
[`cenarios/acesso-e-ajuda.md`](../../cenarios/acesso-e-ajuda.md), decisão do usuário; RF-03 /
CA-19, RF-04 / CA-13 e CA-14, [RS-43](../../03-seguranca.md#rs-43)), só na tela, sem chamada nova.
A rota `/cadastro/organizacao` passa a ficar dentro da `RotaDeVisitante`
([trecho comum, seção 5](transversal-cadeia-de-seguranca.md#5-telas-de-acesso-com-sessão-ativa)):
com usuário na sessão, de qualquer perfil, o formulário não aparece em nenhum momento e a tela vai
para `destinoSeguro(state.destino)`, que sem destino é a página inicial, trocando a entrada do
histórico (também para quem volta, pelo navegador, à aba "Para uma organização" aberta antes de
entrar); enquanto a sessão não é conhecida, só "Carregando...". Para quem está logado, o caminho
para cadastrar outra organização é a frase de RF-30 / CA-6
([UC-38](UC-38-consultar-como-funciona.md)). É conforto, não controle: a API continua aceitando o
cadastro com sessão ativa (RS-10, RR-36).

Fase 7 (verificação, 2026-12-06; F7-1, F7-12, F7-15 e F7-23 de
[`cenarios/fase-7.md`](../../cenarios/fase-7.md); RF-02 / CA-8 a CA-10, RF-01 / CA-24, RS-34). O
`UsuarioService.criarUsuario` é o mesmo do [UC-01](UC-01-cadastrar-cidadao.md), com a idade
conferida por comparação com `hoje.minusYears(18)` e `hoje.minusYears(121)`, sem somar anos à data
recebida, na ordem data ausente, 18 anos, 120 anos e só então o e-mail; o `OrganizacaoService`
repassa o erro com o prefixo `responsavel.`, como antes. Em `+999999999-12-31`,
`-999999999-01-01`, `0999-12-31` e em 29/02/2008 com o relógio em 2026-02-28, a resposta é 400 em
`campos.responsavel.dataNascimento`, nunca 500, e nem usuário nem organização são criados. A data
que o leitor de JSON não lê responde 400 com a chave `responsavel.dataNascimento` e "Valor
inválido.", pelo `ApiExceptionHandler`
([trecho comum, seção 6](transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)).
Na tela, a mesma `validarData` revista do UC-01 (120 anos, comparação numérica, 29/02) e a mesma
colagem com ano fora da faixa; e o envio sem resposta ou com 5xx mostra "Não sabemos se a conta foi
criada. Tente entrar com este e-mail antes de enviar de novo.", com o link "Entrar". Nenhuma
chamada, método ou assinatura muda.

```mermaid
sequenceDiagram
    actor U as Visitante
    participant RV as RotaDeVisitante
    participant P as CadastroOrganizacaoPage
    participant CC as CampoDeCidade
    participant A as apiClient
    participant EST as Arquivos estáticos
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant SM as MunicipioService
    participant SU as UsuarioService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant RO as OrganizacaoRepository
    participant RM as MunicipioRepository
    participant DB as MySQL
    U->>RV: abre "/cadastro/organizacao", pelo endereço, por um link ou pelo voltar do navegador
    alt sessão ainda desconhecida, com carregando do SessaoProvider verdadeiro (RF-04 / CA-14)
        RV-->>U: só "Carregando...", sem nenhum campo
    else há usuário na sessão e state.sessaoExpirada não é verdadeiro (RF-03 / CA-19, RF-04 / CA-13, RS-43)
        RV->>RV: destinoSeguro(state.destino)
        RV-->>U: Navigate para o caminho devolvido, com replace e o estado só com focarTitulo: a tela de destino ou, sem destino, a página inicial, sem o formulário e sem chamar a API
    else sem usuário na sessão
        RV->>P: desenha a CadastroOrganizacaoPage
    end
    Note over RV,P: o que segue só acontece no último ramo, com a CadastroOrganizacaoPage na tela
    opt escolhe o estado (RF-03 / CA-17, RS-57)
        U->>P: escolhe "Pernambuco (PE)" em "Estado (UF)"
        P->>CC: uf "PE"
        CC->>A: get("/municipios/PE.json")
        A->>EST: GET /municipios/PE.json
        alt falha de rede, 20 s sem resposta, status de erro ou resposta que não é a lista de municípios (RS-57)
            A-->>CC: erro
            CC-->>U: "Não foi possível carregar as cidades de PE. Confira sua internet e tente de novo.", com "Tentar de novo", que repete só este pedido
        else lista recebida
            EST-->>A: 200 com a lista de codigo e nome dos municípios de PE
            A-->>CC: lista de municípios
            CC-->>U: sugestões ao digitar e, ao sair do campo, o texto que casa vira o nome oficial
        end
    end
    opt sai do campo do link com texto (RS-21, ADR-034)
        U->>P: digita o link e sai do campo
        P->>P: completarLink(link) e validarLink(link completado)
        P-->>U: o campo mostra o valor completado (exemplo.org vira https://exemplo.org) e, se validarLink devolve mensagem, ela aparece junto ao campo, com o texto como foi digitado
    end
    U->>P: preenche os dados do responsável e da organização, confirma a senha, marca o aceite e envia
    P->>P: validarCadastro(valores do responsável), conferirConfirmacao(senha, confirmacao), completarLink(link), validarLink(link completado) e os demais campos da organização
    alt formulário com erro, cidade fora da lista carregada, senha fora da regra, responsável menor de 18 anos, com mais de 120 anos (Fase 7, RF-02 / CA-10, comparação numérica) ou aceite desmarcado (RS-02, RS-17, RS-31, RS-34)
        P-->>U: mensagem junto ao campo, sem chamar a API (na senha, a primeira regra que falha, como no UC-01)
    else "Confirmar senha" vazio ou diferente de "Senha" (RF-03 / CA-8, RF-01 / CA-12, P-17)
        P-->>U: "Confirme a senha." ou "As senhas ainda não são iguais.", como erro do campo, sem chamar a API
    else link recusado na tela, depois de completado (RF-03 / CA-3, RS-17, RS-21)
        P-->>U: "Endereços com http:// não são aceitos. Use um que comece com https://." (começa com http://) ou "Digite um endereço válido, como https://exemplo.org." (os demais), junto ao campo, sem chamar a API
    else formulário válido na tela
        Note over P: botão de envio com carregando, disabled e aria-busy="true" (RNF-09 / CA-2)
        Note over P: a consulta de senha vazada é feita antes, pelo useConsultaDeVazamento, na pausa de 500 ms ou ao sair de "Senha" (UC-01, diagrama 3), e o balão dela não impede o envio (RS-47)
        P->>A: post("/api/organizacoes", dados), com o link completado
        A->>SEG: POST /api/organizacoes
        SEG->>C: cadastrar(request)
        alt DTO inválido, senha fora da regra, sem aceite, link recusado pelo LinkValidoValidator, ou com perfil no topo do corpo ou em responsavel (RS-02, RS-12, RS-16, RS-21, RS-31)
            C-->>A: 400 com campos (em campos.responsavel.senha, a mensagem do SenhaValidaValidator, e em campos.organizacao.link, a do LinkValidoValidator)
        else DTO válido
            C->>S: cadastrar(request)
            Note over S: fatia 4: nome = TextoNormalizado.normalizar(request.organizacao.nome)
            alt nome da organização vazio, fora de 2 a 120 caracteres ou sem letra, depois de normalizado (RS-16, RF-03 / CA-13)
                S-->>C: CampoInvalidoException("organizacao.nome", mensagem)
                C-->>A: 400 com campos
            else cidade vazia depois de normalizada (RS-16, RF-03 / CA-16)
                Note over S: cidade = TextoNormalizado.normalizar(request.organizacao.cidade)
                S-->>C: CampoInvalidoException("organizacao.cidade", "Informe a cidade.")
                C-->>A: 400 com campos
            else cidade fora da regra do campo (RS-16, RF-03 / CA-16)
                S->>SM: resolver(uf, cidade)
                SM-->>S: CampoInvalidoException("cidade", "Escolha uma cidade da lista."), sem consultar a lista
                S-->>C: CampoInvalidoException("organizacao.cidade", "Escolha uma cidade da lista.")
                C-->>A: 400 com campos
            else nenhum município da UF enviada tem a chave da cidade (RS-57, RF-03 / CA-16)
                S->>SM: resolver(uf, cidade)
                SM->>RM: findByUf(uf)
                RM->>DB: SELECT municipio WHERE uf = ?
                SM-->>S: CampoInvalidoException("cidade", "Escolha uma cidade da lista.")
                S-->>C: CampoInvalidoException("organizacao.cidade", "Escolha uma cidade da lista.")
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>U: "Escolha uma cidade da lista.", junto do campo "Cidade"
            else nome válido e cidade da lista
            S->>SM: resolver(uf, cidade)
            SM->>RM: findByUf(uf)
            RM->>DB: SELECT municipio WHERE uf = ?
            SM-->>S: Municipio, com o código e o nome oficial
            S->>SU: criarUsuario(request.responsavel, Perfil.ORGANIZACAO)
            Note over SU: Fase 7: limites hoje.minusYears(18) e hoje.minusYears(121), do relógio,<br/>sem somar anos ao nascimento recebido (RF-02 / CA-8, CA-9, RS-34)
            alt data ausente, nascimento.isAfter(hoje.minusYears(18)) (menor de 18, data futura até +999999999-12-31, 29/02 antes de 1º/03) ou nascimento não é depois de hoje.minusYears(121) (mais de 120 anos, 0999-12-31, -999999999-01-01) (RS-34, RF-02 / CA-5, CA-7 a CA-9)
                SU-->>S: CampoInvalidoException("dataNascimento", mensagem)
                S-->>C: CampoInvalidoException("responsavel.dataNascimento", mensagem)
                C-->>A: 400 com campos, sem consultar o e-mail
            else e-mail normalizado já cadastrado
                SU->>RU: existsByEmail(email)
                RU->>DB: SELECT usuario WHERE email = ?
                SU-->>S: ConflitoException
                S-->>C: ConflitoException
                C-->>A: 409
            else sucesso
                SU->>RU: existsByEmail(email)
                RU->>DB: SELECT usuario WHERE email = ?
                SU->>PE: encode(senha)
                PE-->>SU: hash BCrypt de custo 12
                SU->>RU: saveAndFlush(usuario)
                RU->>DB: INSERT usuario
                SU-->>S: Usuario
                S->>RO: save(organizacao)
                RO->>DB: INSERT organizacao com status PENDENTE, a cidade e o codigo_ibge do Municipio
                S-->>C: OrganizacaoResponse
                C-->>A: 201 OrganizacaoResponse
                A-->>P: cadastro recebido
                P-->>U: abre o login com "Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.", o e-mail do responsável preenchido, o foco em "Senha" e o destino /minha-organizacao, sem abrir sessão
            end
            end
        end
        opt a chamada rejeita sem confirmação: rede caída, 20 s sem resposta (status 0) ou qualquer 5xx, da API ou do proxy (Fase 7, RF-01 / CA-24)
            A-->>P: erro com status 0 ou 5xx (semConfirmacao, de src/mensagens.js)
            P-->>U: no lugar das mensagens de rede, o Alert fixo de alerta "Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.", com o link "Entrar" para /entrar e o foco, e o que foi preenchido continua nos campos
        end
        Note over P: a resposta chegou, de sucesso ou de erro, e carregando volta a falso
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 201 | usuário com perfil `ORGANIZACAO` e organização `PENDENTE`; a resposta só tem dados da organização, sem a senha e sem a data de nascimento | RF-03 / CA-1, RS-22 |
| 400 `campos` | campos fora das regras, com o caminho completo: `organizacao.descricao`, `organizacao.uf` | RF-03 / CA-2, RS-16 |
| 400 `campos.organizacao.nome` (fatia 4) | o nome da organização é normalizado pelo service **depois** da validação do DTO (`TextoNormalizado.normalizar`; o aparo saiu do construtor do `OrganizacaoRequest`). O DTO confere a presença e o teto do valor bruto, 200 caracteres; o service recusa o nome vazio depois de normalizado, o que fica fora de 2 a 120 caracteres e o sem letra ("Escreva o nome com pelo menos uma letra."). A conferência vem antes de `criarUsuario`: nem usuário nem organização são criados. O nome gravado e devolvido é o normalizado | RF-03 / CA-13, RS-16 |
| 400 `campos.responsavel.senha` | senha do responsável fora da regra "Senha", com a mesma mensagem e a mesma ordem do UC-01 | RF-03 (regras de RF-01 / CA-7, CA-17), RS-02 |
| 400 `campos.organizacao.link` | o link começa com `http://` (`http://exemplo.org`): "Endereços com http:// não são aceitos. Use um que comece com https://."; nem usuário nem organização são criados | RF-03 / CA-3, RS-21 |
| 400 `campos.organizacao.link` | qualquer outro link que não é endereço completo com `https://`: sem esquema (`exemplo.org`, que o servidor não completa), `javascript:alert(1)`, `https://` sem nome de servidor, com espaço, com mais de 255 caracteres ou com `@` antes da primeira `/` depois de `https://` (`https://www.gov.br@site-falso.example`, LK-4): "Digite um endereço válido, como https://exemplo.org."; nem usuário nem organização são criados | RF-03 / CA-3, RS-21 |
| 400 `campos.responsavel.aceitePrivacidade` | sem o aceite | RF-03 / CA-5, RS-31 |
| 400 `campos.perfil` | o corpo traz `perfil` no nível de cima; nem usuário nem organização são criados | RF-03 / CA-6, RS-12 |
| 400 `campos.responsavel.perfil` | o corpo traz `perfil` dentro de `responsavel`; nem usuário nem organização são criados | RF-03 / CA-6, RS-12 |
| 400 `campos.responsavel.dataNascimento` | responsável menor de 18 anos, **também quando o e-mail dele já está cadastrado**: a idade é conferida antes do e-mail, `campos` traz só `responsavel.dataNascimento`, e a resposta não é o 409; nem usuário nem organização são criados. Responsável com mais de 120 anos completos: "A data indica mais de 120 anos. Confira o ano de nascimento." **Fase 7:** `+999999999-12-31` recebe a mensagem dos 18 anos, e `-999999999-01-01` e `0999-12-31`, a dos 120, nunca 500; 29/02/2008 com o relógio em 2026-02-28, a dos 18, e em 2026-03-01 é aceito; em todos, com o e-mail já cadastrado, este 400, sem consultar o e-mail. A data que nem pode ser lida recebe "Valor inválido." nesta chave, pelo `ApiExceptionHandler` | RF-02 / CA-5, CA-7 a CA-9, RNF-03 / CA-1, RS-23, RS-34 |
| 403 | sem o token CSRF | RS-08 |
| 409 | e-mail já cadastrado, também quando a unicidade falha no banco; nenhuma organização é criada | RF-03 / CA-4, RS-23 |

A senha do responsável só é gravada depois de passar pelo `PasswordEncoder` (BCrypt de custo 12,
RS-01, [ADR-031](../../decisoes/ADR-031-bcrypt-custo-12.md)).
Nome, e-mail, senha e data de nascimento viajam só no corpo, nunca na URL, e nenhum deles vai
para o log, nem no cadastro recusado (RS-33). Nenhuma resposta de erro traz detalhe interno, e a
violação de unicidade do e-mail vira 409, não 500 (RS-23).

O `UsuarioService.criarUsuario` é o mesmo nos dois cadastros e aponta o campo `dataNascimento`. O
`OrganizacaoService.cadastrar` repassa esse erro com o prefixo `responsavel.`, para que todas as
chaves de `campos` deste endpoint sigam o caminho do corpo enviado.

Na tela (`CadastroOrganizacaoPage`, fatia 2, salvo o e-mail conferido), sem mudar a chamada. As
regras dos dados do responsável são as mesmas do [UC-01](UC-01-cadastrar-cidadao.md), com os
mesmos componentes:

| Regra | Na `CadastroOrganizacaoPage` | Critério | Onde |
|---|---|---|---|
| Senha com mostrar e ocultar | "Senha" e "Confirmar senha" são o `Input` com `type="password"` e o botão "Mostrar senha" | RNF-09 / CA-1 | fatia 2 |
| Envio sem clique duplo | o botão de envio é o `Button` com `carregando` do envio até a resposta | RNF-09 / CA-2 | fatia 2 |
| Campos obrigatórios | todos os campos com `obrigatorio`, salvo o link da organização, que é opcional | RNF-09 / CA-3 | fatia 2 |
| Confirmar senha | campo obrigatório "Confirmar senha", com `autocomplete="new-password"` e `confirmacao`; "As senhas ainda não são iguais." (ícone e cor de alerta) ou "As senhas são iguais." (ícone e cor de sucesso, prop `sucesso`) com a mesma conferência do UC-01 (`avisoDaConfirmacao`: nada enquanto ele tem o foco e é mais curto que a senha; a mensagem aparece ao sair do campo ou no mesmo tamanho, pela prop `aviso` do `FormField`, com `aria-live="polite"`); ao enviar, `conferirConfirmacao`: diferente, "As senhas ainda não são iguais." como erro do campo; vazio, "Confirme a senha."; a API não é chamada; o valor não entra em `dados` | RF-03 / CA-8, RF-01 / CA-12 | fatia 2 |
| Data de nascimento | "Dia", "Mês" e "Ano", com `inputmode="numeric"`; data que não existe mostra "Informe uma data válida." e ano com dois dígitos mostra "Informe o ano com 4 números, como 1990.", sem chamar a API. **Fase 7:** a mesma `validarData` revista do UC-01 (mais de 120 anos, comparação numérica com hoje menos 18 e menos 121 anos, 29/02 em 1º/03) e a mesma colagem com ano de 4 algarismos fora de 1900 a 2100, que preenche os três campos e mostra a mensagem da idade | RF-03 / CA-8, RF-01 / CA-13, RF-02 / CA-9, CA-10, RNF-10 / CA-9 | fatia 2; a idade máxima, o 29/02 e a colagem, na Fase 7 |
| Envio sem confirmação | como no UC-01: com status 0 (também os 20 s sem resposta) ou qualquer 5xx, o `Alert` fixo de tipo `alerta` "Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.", com o link "Entrar" e o foco, no lugar das mensagens de rede; os campos continuam preenchidos | RF-01 / CA-24 (vale para RF-03), RNF-10 / CA-23 | Fase 7 |
| Senha sem dica e sem corte | "Senha" sem `dica`, como no UC-01; com 73 caracteres, o campo guarda os 73, e `avisoDaSenha` mostra "A senha pode ter até 72 caracteres." na hora; ao enviar, a mesma mensagem como erro do campo, sem chamar a API | RF-03 / CA-8, RF-01 / CA-7, CA-9, RNF-10 / CA-10, RS-02, RS-17 | fatia 2 |
| Lista de regras, medidor e motivo | o `RegrasDaSenha` logo abaixo de "Senha", com `dadosPessoais(nome, email)` do responsável e os mesmos itens, barra, textos de força e motivos do UC-01; o `import()` dos pacotes do medidor só acontece quando esta página abre | RF-03 / CA-8, RF-01 / CA-15, CA-18, CA-20, RS-46 | fatia 2 |
| Aviso imediato | `aviso={avisoDaSenha(senha)}` no `FormField` "Senha", com as mesmas mensagens do UC-01, com ícone e cor de alerta, sem apagar nem cortar; ao enviar com ele, a mesma mensagem como erro do campo, sem chamar a API | RF-03 / CA-8, RF-01 / CA-9, CA-16, RS-02 | fatia 2 |
| Copiar, recortar e colar | o `Input` de "Senha" e de "Confirmar senha" cancela copiar e recortar; colar continua permitido em "Senha" e é bloqueado em "Confirmar senha" (`confirmacao`), com "Digite a senha de novo para confirmar.". Digitar a senha só faz a consulta de senha vazada, depois da pausa de 500 ms ou ao sair do campo (linha abaixo) | RNF-09 / CA-5, RS-46 | fatia 2 |
| Senha vazada | como no UC-01 (diagrama 3 e as linhas "Senha vazada" da tabela "Na tela"): `useConsultaDeVazamento(senha)` chama `authService.consultarVazamento({ senha })` só com `validarSenha` sem mensagem, 500 ms depois da última alteração de "Senha" ou ao sair dele (`onBlur={consultarAoSair}`), uma resposta por senha e uma única nova tentativa depois de falha (PS-17); com `vazada` verdadeiro, o balão "Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra." logo abaixo de "Senha" e acima da lista (`balao={AVISO_DE_SENHA_VAZADA}`), sem o motivo do medidor (`vazada` do `RegrasDaSenha`), sem bloquear o cadastro; erro da consulta, nada | RF-03 (RF-01 / CA-19, CA-20), RS-46, RS-47 | fatia 2 (desde o teste do PR de senhas; antes, fatia 6) |
| Link completado | ao sair do campo do link e, de novo, no envio: `completarLink(link)` põe `https://` na frente do texto sem `:`, sem espaço e com ponto e sem `@` no nome de servidor (o trecho antes da primeira `/`), e o campo passa a mostrar o valor completado (`exemplo.org` → `https://exemplo.org`; `www.exemplo.org` → `https://www.exemplo.org`), sem mensagem de erro; em seguida `validarLink` confere o valor: `http://exemplo.org` mostra "Endereços com http:// não são aceitos. Use um que comece com https://.", e `javascript:alert(1)`, `data:text/html,x`, `meu site.org`, `exemplo.org:8443`, `maria@exemplo.org` (um e-mail, que não é completado) e `https://www.gov.br@site-falso.example` (com `@` antes da primeira `/` depois de `https://`, LK-4) mostram "Digite um endereço válido, como https://exemplo.org.", junto ao campo, com o texto como foi digitado (sem `https://` na frente) e sem chamar a API. Com a mensagem na tela, cada mudança a recalcula com `validarLink(completarLink(link))`, sem mexer no texto. Campo vazio não mostra nada: o link é opcional. Enviando sem sair do campo, a API recebe o valor completado | RF-03 / CA-3, RS-21, RS-17, RNF-10 / CA-13 | fatia 2 (decisão do usuário em 2026-12-03, ADR-034) |
| Links | "Já tem conta? Entrar" leva a `/entrar` sem enviar nada | RF-03 / CA-7 | fatia 2 |
| Depois do 201 | navega para `/entrar` com `state.mensagem` "Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.", `state.email` com o e-mail do responsável e `state.destino` igual a `/minha-organizacao`; a `LoginPage` preenche "E-mail", deixa "Senha" vazia e com o foco e, depois do login, leva a "Minha organização" por `destinoSeguro(destino)` ([UC-03](UC-03-entrar.md)); nenhuma sessão é aberta. A navegação não leva `state.telaProtegida`: "Entre para ver esta página." não aparece | RF-03 / CA-1, CA-9, RS-33, RS-43 | fatia 2 (última frase e destino, cenários da fatia 2) |
| Contador da descrição | junto do campo "Descrição", "0 de 1000 caracteres (mínimo 20)", ligado ao campo por `aria-describedby` e sem `aria-live`; com "Coletivo de costura", "19 de 1000 caracteres (mínimo 20)"; não impede digitar além de 1000. É o mesmo contador da observação da aprovação e do motivo da rejeição, nos `CamposDaOrganizacao`, que o perfil reusa ([UC-14](UC-14-editar-perfil-da-organizacao.md)). Só apresentação | RF-03 / CA-11 | fatia 2 (cenários da fatia 2) |
| Dica do link | "Pode ser o site ou a página da organização numa rede social, como instagram.com/suaorganizacao. Se não tiver, deixe em branco."; o campo continua opcional, e `instagram.com/suaorganizacao` vira `https://instagram.com/suaorganizacao` ao sair do campo, pela regra da linha "Link completado". Só apresentação | RF-03 / CA-12, RNF-09 / CA-3 | fatia 2 (cenários da fatia 2) |
| Foco e alterações não salvas | foco no primeiro campo com erro ou, desde a Fase 6, com dois ou mais campos com erro no envio, no `ResumoDeErros` do início do formulário (RNF-10 / CA-21; [UC-01](UC-01-cadastrar-cidadao.md)); "Sair sem salvar? O que você preencheu será perdido." com campo alterado | RNF-10 / CA-4, CA-7, CA-21 | fatia 2; o resumo, na Fase 6 |
| E-mail conferido | na `LoginPage`, junto da mensagem, o e-mail do responsável e "Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se estiver errado, veja o que fazer na Ajuda.", com "veja o que fazer na Ajuda" como link para `/ajuda#email-ou-data-errados` ([UC-42](UC-42-consultar-ajuda.md)). (Fase 6: antes, "Se estiver errado, fale com a equipe pela página Ajuda.", com "Ajuda" como link para `/ajuda`) | RF-03 / CA-10 | fatia 2 (era 6; a `LoginPage` mostra o texto com `state.email` desde o PR 4); o texto e o destino do link, na Fase 6 |

# Casos de uso

> **Situação:** aprovado na Fase 3 (PR #13); sem mudança na Fase 4. Em 2026-12-02, no PR do nome
> ([ADR-028](../decisoes/ADR-028-nome-tsugira.md)), entrou UC-35 (RF-28). Só muda junto com o
> código, no mesmo PR. No **PR de planejamento das lacunas** (2026-12-02, só documentos) entraram
> UC-36 e UC-37 (RF-29), UC-38 (RF-30) e, como **desejáveis**, UC-39 a UC-41 (RF-31). Nas
> correções do portão de qualidade do mesmo PR entrou UC-42 (RF-32, página "Ajuda"). No **PR de
> senhas** (2026-12-02, documentos) nenhum caso de uso entrou nem saiu, e nenhum diagrama desta
> página mudou; só a cobertura do RF-29 no UC-03 cita também o aviso depois da redefinição. Na
> **fatia 2** (2026-12-03, decisão do usuário: aprovação com registro para auditoria), entrou
> UC-43 (RF-08 / CA-17 e CA-18), no diagrama do Admin. Nos **cenários antecipados da fatia 2**
> (2026-12-03, decisões do usuário sobre os riscos de `docs/cenarios/fatia-2.md`), entrou UC-44
> (RF-08 / CA-20, CA-21, CA-23 e CA-25), a consulta que preenche a janela de aprovação, também no
> diagrama do Admin. Na etapa **acesso-e-ajuda** (2026-12-06, decisões do usuário sobre
> `docs/cenarios/acesso-e-ajuda.md`), nenhum caso de uso entrou nem saiu, e nenhum diagrama desta
> página mudou: mudou a cobertura de RF-04 e de RF-32 na tabela do fim, e o UC-42 deixou de ser
> página estática.

São 44 casos de uso, numerados de UC-01 a UC-44; UC-39 a UC-41 são do RF-31, de prioridade
**desejável**, e só são construídos depois da fatia 6, se houver tempo. Cada um tem
um arquivo próprio em
[`sequencia/`](sequencia/README.md) e está ligado aos requisitos funcionais de
[`02-requisitos.md`](../02-requisitos.md). O Mermaid não tem diagrama de casos de uso: cada
diagrama abaixo é um `flowchart` em que o ator aparece à esquerda e os casos, em elipses, dentro
do sistema.

Os atores são os perfis de `02-requisitos.md`, mais o **Sistema**, que age sozinho na
inicialização. RF-06 (acesso por perfil e por dono) não é um caso de uso: é a regra que decide
qual ator alcança qual caso, e aparece como fluxo 401 ou 403 em cada diagrama de sequência.

## Visitante

Quem não tem sessão: cadastra-se, entra e consulta o que é público. Os casos UC-09 a UC-12 são as
consultas públicas do [RS-09](../03-seguranca.md#rs-09) e valem também para os três perfis
autenticados; por isso não são repetidos nos diagramas seguintes. UC-35, UC-38 e UC-42 são
páginas do frontend, sem endpoint, e também valem para os três perfis (desde a etapa
acesso-e-ajuda, o UC-42 mostra os casos conforme o perfil da sessão, sem chamada própria à API).
Com sessão ativa, as telas de UC-01, UC-02, UC-03 e UC-36 não aparecem: levam ao destino de
retorno ou à página inicial (RF-04 / CA-13). UC-36 e UC-37 são a
redefinição de senha: quem os usa é a pessoa que tem conta, de qualquer perfil, mas não consegue
entrar; por isso o ator é o Visitante, e as duas operações são públicas (RS-09).

```mermaid
flowchart LR
    visitante["Visitante"]
    subgraph Sistema
        UC01(["UC-01 Cadastrar-se como cidadão"])
        UC02(["UC-02 Cadastrar organização"])
        UC03(["UC-03 Entrar"])
        UC09(["UC-09 Listar categorias"])
        UC10(["UC-10 Buscar oportunidades"])
        UC11(["UC-11 Ver detalhe da oportunidade"])
        UC12(["UC-12 Ver indicadores"])
        UC35(["UC-35 Consultar Sobre o nome"])
        UC36(["UC-36 Pedir a redefinição de senha"])
        UC37(["UC-37 Redefinir a senha pelo link"])
        UC38(["UC-38 Consultar Como funciona"])
        UC42(["UC-42 Consultar ajuda"])
    end
    visitante --> UC01
    visitante --> UC02
    visitante --> UC03
    visitante --> UC09
    visitante --> UC10
    visitante --> UC11
    visitante --> UC12
    visitante --> UC35
    visitante --> UC36
    visitante --> UC37
    visitante --> UC38
    visitante --> UC42
```

## Cidadão

Pessoa com 18 anos ou mais que se inscreve em oportunidades e cuida das próprias inscrições e da
própria conta. Só alcança inscrições que são dela ([RS-11](../03-seguranca.md#rs-11)). UC-39,
ligado por linha tracejada, é **desejável** (RF-31).

```mermaid
flowchart LR
    cidadao["Cidadão (CIDADAO)"]
    subgraph Sistema
        UC04(["UC-04 Sair"])
        UC05(["UC-05 Consultar os próprios dados"])
        UC06(["UC-06 Editar os próprios dados"])
        UC07(["UC-07 Trocar a senha"])
        UC08(["UC-08 Excluir a própria conta"])
        UC21(["UC-21 Inscrever-se em oportunidade"])
        UC22(["UC-22 Listar as próprias inscrições"])
        UC23(["UC-23 Editar a mensagem da inscrição"])
        UC24(["UC-24 Cancelar inscrição"])
        UC39(["UC-39 Denunciar oportunidade (desejável)"])
    end
    cidadao -.-> UC39
    cidadao --> UC04
    cidadao --> UC05
    cidadao --> UC06
    cidadao --> UC07
    cidadao --> UC08
    cidadao --> UC21
    cidadao --> UC22
    cidadao --> UC23
    cidadao --> UC24
```

## Organização

Responsável por uma organização. Vê e edita o perfil dela, lista e remove as próprias
oportunidades em qualquer status; criar e editar oportunidade, listar inscrições e alterar o
status delas exigem a organização `APROVADA` ([RS-13](../03-seguranca.md#rs-13)).

```mermaid
flowchart LR
    organizacao["Organização (ORGANIZACAO)"]
    subgraph Sistema
        UC04(["UC-04 Sair"])
        UC05(["UC-05 Consultar os próprios dados"])
        UC06(["UC-06 Editar os próprios dados"])
        UC07(["UC-07 Trocar a senha"])
        UC08(["UC-08 Excluir a própria conta"])
        UC13(["UC-13 Consultar o perfil da organização"])
        UC14(["UC-14 Editar o perfil da organização"])
        UC15(["UC-15 Criar oportunidade"])
        UC16(["UC-16 Listar as próprias oportunidades"])
        UC17(["UC-17 Editar oportunidade"])
        UC18(["UC-18 Remover oportunidade"])
        UC19(["UC-19 Listar as inscrições de uma oportunidade"])
        UC20(["UC-20 Alterar o status de uma inscrição"])
    end
    organizacao --> UC04
    organizacao --> UC05
    organizacao --> UC06
    organizacao --> UC07
    organizacao --> UC08
    organizacao --> UC13
    organizacao --> UC14
    organizacao --> UC15
    organizacao --> UC16
    organizacao --> UC17
    organizacao --> UC18
    organizacao --> UC19
    organizacao --> UC20
```

## Admin

Equipe da plataforma: analisa organizações, registra o que conferiu ao aprovar e consulta o
histórico de decisões (UC-43, fatia 2), consulta os dados de análise antes de aprovar (UC-44,
fatia 2), mantém as categorias, remove oportunidade que foge às
regras do edital e desativa usuários. Não exclui a própria conta (RF-27 / CA-7): por isso UC-08
não está no diagrama. UC-40 e UC-41, ligados por linha tracejada, são **desejáveis** (RF-31).

```mermaid
flowchart LR
    admin["Admin (ADMIN)"]
    subgraph Sistema
        UC04(["UC-04 Sair"])
        UC05(["UC-05 Consultar os próprios dados"])
        UC06(["UC-06 Editar os próprios dados"])
        UC07(["UC-07 Trocar a senha"])
        UC18(["UC-18 Remover oportunidade"])
        UC25(["UC-25 Listar organizações"])
        UC26(["UC-26 Aprovar organização"])
        UC27(["UC-27 Rejeitar organização"])
        UC43(["UC-43 Consultar o histórico de decisões da organização"])
        UC44(["UC-44 Consultar a análise da organização"])
        UC28(["UC-28 Criar categoria"])
        UC29(["UC-29 Editar categoria"])
        UC30(["UC-30 Remover categoria"])
        UC31(["UC-31 Listar usuários"])
        UC32(["UC-32 Desativar ou reativar usuário"])
        UC40(["UC-40 Listar denúncias (desejável)"])
        UC41(["UC-41 Decidir denúncia (desejável)"])
    end
    admin -.-> UC40
    admin -.-> UC41
    admin --> UC04
    admin --> UC05
    admin --> UC06
    admin --> UC07
    admin --> UC18
    admin --> UC25
    admin --> UC26
    admin --> UC27
    admin --> UC43
    admin --> UC44
    admin --> UC28
    admin --> UC29
    admin --> UC30
    admin --> UC31
    admin --> UC32
```

## Sistema

O próprio backend, ao iniciar. Não há tela nem endpoint: os dois casos são código de produção e
por isso têm diagrama de sequência, como pede a seção 7 de
[`03-seguranca.md`](../03-seguranca.md#7-o-que-estes-requisitos-pedem-às-próximas-fases).

```mermaid
flowchart LR
    backend["Sistema (inicialização do backend)"]
    subgraph Sistema
        UC33(["UC-33 Criar a conta ADMIN na inicialização"])
        UC34(["UC-34 Carregar os dados de demonstração"])
    end
    backend --> UC33
    backend --> UC34
```

## Casos de uso e requisitos

| UC | Nome | Ator | Requisitos | Sequência |
|---|---|---|---|---|
| UC-01 | Cadastrar-se como cidadão | Visitante | RF-01, RF-02 | [`UC-01`](sequencia/UC-01-cadastrar-cidadao.md) |
| UC-02 | Cadastrar organização | Visitante | RF-03, RF-02 | [`UC-02`](sequencia/UC-02-cadastrar-organizacao.md) |
| UC-03 | Entrar | Visitante | RF-04, RF-29 (link "Esqueci minha senha", com o e-mail digitado; aviso de senha igual à anterior, CA-12); RF-01 e RF-03 (login depois do cadastro: mensagem, e-mail preenchido e aviso do e-mail, RF-01 / CA-11 e CA-14, RF-03 / CA-9 e CA-10); RF-06 (aviso "Entre para ver esta página." para quem abriu uma tela protegida sem sessão, CA-9, fatia 2) | [`UC-03`](sequencia/UC-03-entrar.md) |
| UC-04 | Sair | Cidadão, Organização, Admin | RF-04 | [`UC-04`](sequencia/UC-04-sair.md) |
| UC-05 | Consultar os próprios dados (e recuperar a sessão) | Cidadão, Organização, Admin | RF-05, RF-04 | [`UC-05`](sequencia/UC-05-consultar-proprios-dados.md) |
| UC-06 | Editar os próprios dados | Cidadão, Organização, Admin | RF-05 | [`UC-06`](sequencia/UC-06-editar-proprios-dados.md) |
| UC-07 | Trocar a senha | Cidadão, Organização, Admin | RF-05 | [`UC-07`](sequencia/UC-07-trocar-senha.md) |
| UC-08 | Excluir a própria conta | Cidadão, Organização | RF-27; RF-31 (anonimiza as denúncias do cidadão, desejável) | [`UC-08`](sequencia/UC-08-excluir-conta.md) |
| UC-09 | Listar categorias | Visitante e todos os perfis | RF-09, RF-10 | [`UC-09`](sequencia/UC-09-listar-categorias.md) |
| UC-10 | Buscar oportunidades | Visitante e todos os perfis | RF-15, RF-17 | [`UC-10`](sequencia/UC-10-buscar-oportunidades.md) |
| UC-11 | Ver detalhe da oportunidade | Visitante e todos os perfis | RF-16, RF-17; RF-04 (volta ao detalhe depois do login), RF-19 (próximo passo depois da inscrição), RF-31 (botão e aviso de denúncia, desejável) | [`UC-11`](sequencia/UC-11-ver-detalhe-da-oportunidade.md) |
| UC-12 | Ver indicadores | Visitante e todos os perfis | RF-26 | [`UC-12`](sequencia/UC-12-ver-indicadores.md) |
| UC-13 | Consultar o perfil da organização | Organização | RF-07; RF-11 (aviso de organização não aprovada) | [`UC-13`](sequencia/UC-13-consultar-perfil-da-organizacao.md) |
| UC-14 | Editar o perfil da organização | Organização | RF-07 | [`UC-14`](sequencia/UC-14-editar-perfil-da-organizacao.md) |
| UC-15 | Criar oportunidade | Organização | RF-11, RF-10 | [`UC-15`](sequencia/UC-15-criar-oportunidade.md) |
| UC-16 | Listar as próprias oportunidades | Organização | RF-12 | [`UC-16`](sequencia/UC-16-listar-minhas-oportunidades.md) |
| UC-17 | Editar oportunidade | Organização | RF-13, RF-10; RF-11 (regras de local e início) | [`UC-17`](sequencia/UC-17-editar-oportunidade.md) |
| UC-18 | Remover oportunidade | Organização, Admin | RF-14, RF-18, RF-10; RF-31 (a remoção pelo `ADMIN` fecha as denúncias pendentes, desejável) | [`UC-18`](sequencia/UC-18-remover-oportunidade.md) |
| UC-19 | Listar as inscrições de uma oportunidade | Organização | RF-23 | [`UC-19`](sequencia/UC-19-listar-inscricoes-da-oportunidade.md) |
| UC-20 | Alterar o status de uma inscrição | Organização | RF-24 | [`UC-20`](sequencia/UC-20-alterar-status-da-inscricao.md) |
| UC-21 | Inscrever-se em oportunidade | Cidadão | RF-19 | [`UC-21`](sequencia/UC-21-inscrever-se.md) |
| UC-22 | Listar as próprias inscrições | Cidadão | RF-20, RF-16 | [`UC-22`](sequencia/UC-22-listar-minhas-inscricoes.md) |
| UC-23 | Editar a mensagem da inscrição | Cidadão | RF-21 | [`UC-23`](sequencia/UC-23-editar-mensagem-da-inscricao.md) |
| UC-24 | Cancelar inscrição | Cidadão | RF-22 | [`UC-24`](sequencia/UC-24-cancelar-inscricao.md) |
| UC-25 | Listar organizações | Admin | RF-08 | [`UC-25`](sequencia/UC-25-listar-organizacoes.md) |
| UC-26 | Aprovar organização | Admin | RF-08, RF-10 | [`UC-26`](sequencia/UC-26-aprovar-organizacao.md) |
| UC-27 | Rejeitar organização | Admin | RF-08, RF-10 | [`UC-27`](sequencia/UC-27-rejeitar-organizacao.md) |
| UC-28 | Criar categoria | Admin | RF-09, RF-10 | [`UC-28`](sequencia/UC-28-criar-categoria.md) |
| UC-29 | Editar categoria | Admin | RF-09, RF-10 | [`UC-29`](sequencia/UC-29-editar-categoria.md) |
| UC-30 | Remover categoria | Admin | RF-09 | [`UC-30`](sequencia/UC-30-remover-categoria.md) |
| UC-31 | Listar usuários | Admin | RF-25 | [`UC-31`](sequencia/UC-31-listar-usuarios.md) |
| UC-32 | Desativar ou reativar usuário | Admin | RF-25 | [`UC-32`](sequencia/UC-32-desativar-ou-reativar-usuario.md) |
| UC-33 | Criar a conta `ADMIN` na inicialização | Sistema | RNF-08 (RS-29; desde a publicação de teste, também a conta `ADMIN` única do RS-55 e as travas de ambiente do RS-29 e do RS-41) | [`UC-33`](sequencia/UC-33-criar-admin-na-inicializacao.md) |
| UC-34 | Carregar os dados de demonstração | Sistema | RNF-08, RF-10 (RS-29) | [`UC-34`](sequencia/UC-34-carregar-dados-de-demonstracao.md) |
| UC-35 | Consultar Sobre o nome | Visitante e todos os perfis | RF-28 | [`UC-35`](sequencia/UC-35-consultar-sobre-o-nome.md) |
| UC-36 | Pedir a redefinição de senha | Visitante (pessoa com conta, de qualquer perfil) | RF-29 | [`UC-36`](sequencia/UC-36-pedir-redefinicao-de-senha.md) |
| UC-37 | Redefinir a senha pelo link | Visitante (pessoa com conta, de qualquer perfil) | RF-29 | [`UC-37`](sequencia/UC-37-redefinir-senha.md) |
| UC-38 | Consultar Como funciona | Visitante e todos os perfis | RF-30 | [`UC-38`](sequencia/UC-38-consultar-como-funciona.md) |
| UC-39 | Denunciar oportunidade (desejável), e a consulta "já denunciou" ao abrir o detalhe | Cidadão | RF-31 | [`UC-39`](sequencia/UC-39-denunciar-oportunidade.md) |
| UC-40 | Listar denúncias (desejável) | Admin | RF-31 | [`UC-40`](sequencia/UC-40-listar-denuncias.md) |
| UC-41 | Decidir denúncia (desejável): arquivar ou retirar a oportunidade do ar, com a decisão registrada | Admin | RF-31, RF-18; RF-16 (o detalhe da oportunidade retirada responde 404) | [`UC-41`](sequencia/UC-41-decidir-denuncia.md) |
| UC-42 | Consultar ajuda | Visitante e todos os perfis | RF-32 | [`UC-42`](sequencia/UC-42-consultar-ajuda.md) |
| UC-43 | Consultar o histórico de decisões da organização (fatia 2) | Admin | RF-08 (CA-17, CA-18, CA-24, CA-33); RF-27 (CA-6) | [`UC-43`](sequencia/UC-43-consultar-historico-de-decisoes.md) |
| UC-44 | Consultar a análise da organização (fatia 2, cenários): os dados, a versão, o e-mail do responsável, o aviso de nome repetido e a última decisão, ao abrir a janela de aprovação | Admin | RF-08 (CA-20, CA-21, CA-23, CA-25) | [`UC-44`](sequencia/UC-44-consultar-analise-da-organizacao.md) |

Na fatia 2 (decisão do usuário em 2026-12-03), UC-26 mudou sem mudar de nome nem de ator: a
aprovação passou a exigir o que foi conferido e uma observação, gravados no histórico
(RF-08 / CA-13 a CA-16, CA-19), e entrou UC-43, a leitura desse histórico.

Nos cenários antecipados da fatia 2 (decisões do usuário em 2026-12-03), UC-26 passou a enviar a
versão dos dados conferidos e a responder 409 quando eles mudaram (RF-08 / CA-2, CA-23), toda
decisão passou a guardar a cópia dos dados analisados (CA-16, CA-24), e entrou UC-44, que não é
uma tela: é a consulta que a janela de aprovação faz ao abrir. UC-04, UC-02, UC-03, UC-14, UC-25 e
UC-27 mudaram sem mudar de nome nem de ator; o que mudou em cada um está em
[`sequencia/README.md`](sequencia/README.md).

UC-41 se chamava "Descartar denúncia", que apagava a denúncia; a decisão do usuário de 2026-12-02
(RF-31 / CA-7 a CA-12) o trocou por "Decidir denúncia", com o mesmo número e o mesmo ator.

Casos de uso que o planejamento das lacunas **alterou**, sem mudar de nome nem de ator: UC-01 e
UC-02 (confirmar senha só na tela e login com o e-mail preenchido), UC-03 (mensagem nova e volta à
tela de origem), UC-04 ("Você saiu da sua conta."), UC-07 (corte de sessões e cookie novo), UC-08
(apaga o pedido de redefinição; com o RF-31, anonimiza as denúncias do cidadão, sem apagá-las; a
exclusão da conta da organização não muda denúncia, RS-45), UC-10 (paginação, sugestões de cidade,
"Limpar filtros" e filtros e página no endereço; as sugestões e o filtro de cidade saíram na busca
ampliada, em 2026-12-05, quando o texto passou a procurar também a cidade, sem mudar o nome nem o
ator do caso de uso), UC-11 (com o RF-31, a consulta "já denunciou"),
UC-11, UC-15 e UC-17 (local e início), UC-13 (aviso de organização pendente ou rejeitada), UC-16
e UC-25 (paginação de 20, com a página no endereço), UC-18 (com o RF-31, a remoção pelo `ADMIN`
fecha as denúncias pendentes; a da organização não muda denúncia), UC-22 (próximo passo da
inscrição aceita e da recusada), UC-27 (confirmação antes de rejeitar organização aprovada) e
UC-32 (confirmação antes de desativar usuário).

## Cobertura dos requisitos funcionais

Todo RF tem pelo menos um caso de uso.

| RF | Casos de uso |
|---|---|
| RF-01 | UC-01; UC-03 (login depois do cadastro, CA-11 e CA-14) |
| RF-02 | UC-01, UC-02 |
| RF-03 | UC-02; UC-03 (login depois do cadastro, CA-9 e CA-10) |
| RF-04 | UC-03, UC-04, UC-05; UC-11 (volta ao detalhe depois do login, CA-8); UC-01, UC-02 e UC-36 (o desvio das telas de acesso com sessão ativa, CA-13 e CA-14, etapa acesso-e-ajuda); UC-37 (o "Sair" que fica na tela do link, exceção do CA-5) |
| RF-05 | UC-05, UC-06, UC-07 |
| RF-06 | todos os casos com endpoint (fluxos 401 e 403) e o trecho comum da cadeia de segurança; UC-03 (aviso no login de quem abriu uma tela protegida sem sessão, CA-9, fatia 2) |
| RF-07 | UC-13, UC-14 |
| RF-08 | UC-25, UC-26, UC-27; UC-43 (histórico de decisões, CA-17, CA-18, CA-24 e CA-33, fatia 2); UC-44 (consulta de análise, CA-20, CA-21, CA-23 e CA-25, fatia 2) |
| RF-09 | UC-09, UC-28, UC-29, UC-30 |
| RF-10 | UC-09 (categorias iniciais), UC-15 e UC-17 (aviso e lista de públicos), UC-28 e UC-29 (aviso), UC-18, UC-26 e UC-27 (moderação), UC-34 (dados de demonstração) |
| RF-11 | UC-15; UC-13 (aviso de organização não aprovada, CA-9); UC-17 (regras de local e início, CA-7, CA-8) |
| RF-12 | UC-16 |
| RF-13 | UC-17 |
| RF-14 | UC-18 |
| RF-15 | UC-10 |
| RF-16 | UC-11, UC-22; UC-41 (o detalhe da oportunidade retirada responde 404, CA-5, desejável) |
| RF-17 | UC-10, UC-11 |
| RF-18 | UC-18; UC-41 (retirar do ar pela denúncia, desejável) |
| RF-19 | UC-21; UC-11 (próximo passo depois da inscrição, CA-10) |
| RF-20 | UC-22 |
| RF-21 | UC-23 |
| RF-22 | UC-24 |
| RF-23 | UC-19 |
| RF-24 | UC-20 |
| RF-25 | UC-31, UC-32 |
| RF-26 | UC-12 |
| RF-27 | UC-08; UC-43 (o histórico continua legível depois da exclusão da conta da organização, CA-6) |
| RF-28 | UC-35 |
| RF-29 | UC-36, UC-37; UC-03 (link "Esqueci minha senha", com o e-mail digitado, e mensagem e aviso de senha igual à anterior depois da redefinição) |
| RF-30 | UC-38 |
| RF-31 (desejável) | UC-39, UC-40, UC-41; UC-11 (botão "Denunciar oportunidade" e o aviso "Você já denunciou esta oportunidade."); UC-08 (anonimiza as denúncias do cidadão que exclui a conta, sem vínculo e sem comentário, CA-13; a exclusão da conta da organização não muda denúncia, CA-7, RS-45); UC-18 (a remoção pelo `ADMIN` passa as pendentes a `RETIRADA`, CA-10; a remoção pela organização não muda denúncia, CA-7, RS-45) |
| RF-32 | UC-42 (os links "Ajuda" de outras telas são links de entrada da página, sem caso de uso próprio; desde a etapa acesso-e-ajuda, os casos por perfil e os links dos casos, que levam às telas de UC-05 (com as seções de UC-07 e de UC-08), UC-13, UC-16, UC-22 e UC-36, CA-4 a CA-6) |

O RNF-10 (base de usabilidade) não é caso de uso: são regras de tela que valem para todos. As que
mudam uma chamada ou o percurso de uma tela estão nos casos de uso alterados acima e no
[trecho comum](sequencia/transversal-cadeia-de-seguranca.md); as demais não chamam a API e estão
só na [matriz](../06-rastreabilidade.md).

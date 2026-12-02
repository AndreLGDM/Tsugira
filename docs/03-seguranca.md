# 03 — Segurança

Este documento diz o que o Tsugira protege, de quem, e quais regras de segurança o código precisa
cumprir. Ele vem **antes do código**: os requisitos `RS-xx` daqui são critérios de aceitação, e
nenhuma funcionalidade está pronta sem atender os que se aplicam a ela, cada um com teste. Parte
de [`01-visao.md`](01-visao.md) e de [`02-requisitos.md`](02-requisitos.md) e serve de entrada
para os diagramas (Fase 3), a arquitetura (Fase 4) e a construção (Fase 5).

**Situação:** escrito na Fase 2 (2026-12-01). As cinco perguntas que dependiam do usuário foram
decididas por ele no mesmo dia e estão registradas na
[seção 8](#8-perguntas-decididas-pelo-usuário); o documento já segue as respostas. Revisto na
Fase 3 (2026-12-01) com as respostas Q-1 a Q-9, registradas na mesma seção: mudaram RS-10, RS-12,
RS-22, RS-26, RS-31 e RS-32, e entrou o risco residual RR-14.

## Como ler

- **Identificadores estáveis.** Um `RS-xx` publicado não é renumerado. Requisito retirado continua
  na lista, marcado como "removido". Requisito novo recebe o número seguinte.
- **Fluxos.** `F1` a `F10`, listados na [seção 2](#2-modelo-de-ameaças-stride-por-fluxo).
- **STRIDE.** Cada ameaça é classificada por uma letra: **S** falsificação de identidade
  (*spoofing*), **T** adulteração (*tampering*), **R** repúdio, **I** exposição de informação,
  **D** negação de serviço, **E** elevação de privilégio.
- **Dois termos que aparecem muito.** *XSS*: script de terceiro rodando dentro da página do
  Tsugira. *CSRF*: outro site disparando uma requisição ao Tsugira com a credencial que o navegador
  anexa sozinho.
- **Verificação.** Cada RS traz a camada do teste, o nome do teste e o critério. O nome entre
  aspas é o texto do `@DisplayName` (backend) ou do `it(...)` (frontend). Um mesmo teste pode
  comprovar um critério de aceitação e um RS: nesse caso leva os dois identificadores.
- **Camadas.** *Service*: JUnit 5 + Mockito, sem banco: toda regra de negócio tem teste aqui.
  *Controller*: MockMvc com a cadeia de segurança ativa, exercitando a aplicação inteira até o
  schema `tsugira_test` (decisão do usuário na Fase 4). *Repository*: MySQL real, schema `tsugira_test`. *Inicialização*: teste que sobe o contexto
  do Spring. *Componente*, *Página* e *Cliente HTTP*: Vitest + React Testing Library. *Lint*:
  `npm run lint`. *CI*: job `seguranca` de `.github/workflows/ci.yml`. *Revisão*: conferência do
  `security-reviewer` no `/gate`, usada só onde não cabe teste.
- **Nomes de classe, rota e campo** não são definidos aqui: vêm da Fase 3 e da Fase 4.

## Resumo das decisões desta fase

| Assunto | Decisão | Registro |
|---|---|---|
| Autenticação | JWT de 30 minutos, sem renovação, só com `sub`, `iat` e `exp`; o usuário é conferido no banco a cada requisição | [ADR-008](decisoes/ADR-008-autenticacao-jwt.md); RS-05, RS-06 |
| Onde o token fica | cookie `HttpOnly`, sempre `Secure`, `SameSite=Strict`; proteção CSRF do Spring Security ligada; frontend e API no mesmo host | [ADR-009](decisoes/ADR-009-token-em-cookie-httponly.md); RS-07, RS-08, RS-24 |
| Limite de tentativas | 5 falhas em 15 minutos bloqueiam o e-mail por 15 minutos (429); estado em memória, com teto de 10 000 e-mails; a tentativa é reservada antes da conferência da senha | [ADR-010](decisoes/ADR-010-limite-de-tentativas-de-login.md); RS-04 |
| Registro das aprovações | histórico: cada aprovação e cada rejeição vira um registro com data e autor, nunca sobrescrito | RS-15 |
| Dependências do backend | OSV-Scanner no job `seguranca` do CI | [ADR-011](decisoes/ADR-011-verificacao-de-dependencias-do-backend.md); RS-28 |
| Conta `ADMIN` | criada na inicialização a partir do `.env`; nenhuma senha nem hash no repositório | [ADR-012](decisoes/ADR-012-criacao-da-conta-admin.md); RS-29 |
| Senha | de 8 caracteres a 72 bytes, com uma letra e um número; guardada com BCrypt | [ADR-013](decisoes/ADR-013-politica-de-senha.md); RS-01, RS-02 |
| Banco | usuário `tsugira_app`, de privilégio mínimo; nunca `root` | [ADR-002](decisoes/ADR-002-mysql-local-sem-docker.md); RS-19 |
| Idade mínima | 18 anos, validada no backend, com o relógio do servidor | RS-34 |
| Links externos | só `https` | RS-21 |
| Risco de P-7 | alto; por decisão do usuário, o nome da organização não muda depois da aprovação | [seção 5.1](#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada); RS-35 |
| Avisos contra golpe | um no detalhe da oportunidade e outro no formulário de inscrição, como critérios de RF-16 e RF-19 | RR-4; seção 8, PA-4 |
| Exclusão da conta | a confirmação por senha é adequada, com limite de tentativas e senha fora da URL | [seção 5.2](#52-confirmação-por-senha-na-exclusão-da-conta-rf-27); RS-32 |

## 1. Ativos e atores

### Ativos

| # | Ativo | Por que precisa de proteção |
|---|---|---|
| A1 | **Dados pessoais**: nome, e-mail, data de nascimento e senha | São de pessoas em situação de vulnerabilidade. A senha costuma ser a mesma em outros serviços; o e-mail serve para golpe direcionado; estar cadastrado já diz algo sobre a pessoa |
| A2 | **Inscrições e suas mensagens** | Mostram quem procurou qual serviço (orientação jurídica, emprego, documentos) e podem conter relato pessoal |
| A3 | **Contas de organização e o status de verificação** | "Organização verificada" é a promessa central do produto: quem controla esse status controla em quem o público confia |
| A4 | **Conta `ADMIN`** | Aprova organizações, remove conteúdo e desativa usuários |
| A5 | **Sessão** (o token de acesso) | Quem a tem age como a pessoa |
| A6 | **Catálogo público**: oportunidades e categorias | Se for adulterado, leva pessoas vulneráveis a golpe ou a conteúdo que o edital proíbe |
| A7 | **Segredos e banco**: senha do MySQL, chave do token, o próprio banco | Dão acesso a todos os outros ativos de uma vez |

### Atores

| Ator | Quem é | O que pode tentar |
|---|---|---|
| Visitante | Qualquer pessoa sem login | Só o que é público; é também o ponto de partida do atacante |
| Cidadão (`CIDADAO`) | Pessoa cadastrada, com 18 anos ou mais | Ver ou alterar inscrição de outra pessoa; agir como organização ou `ADMIN` |
| Organização (`ORGANIZACAO`) | Responsável por uma organização `PENDENTE`, `APROVADA` ou `REJEITADA` | Publicar sem aprovação; mexer em oportunidade alheia; ler inscritos de outra organização |
| Admin (`ADMIN`) | Equipe da plataforma; conta criada na implantação | É confiável, mas a conta é o alvo mais valioso e as ações dela precisam deixar registro |
| Atacante externo | Qualquer pessoa na internet, com ou sem conta | Adivinhar senhas, forjar token, injetar SQL ou script, explorar biblioteca vulnerável, achar segredo no repositório |
| **Organização falsa** | Golpista que se cadastra como organização para alcançar o público vulnerável | Passar pela análise com perfil plausível, publicar golpe (taxa, pedido de documentos, link falso), colher nomes e e-mails pelas inscrições, trocar de identidade depois de aprovada |

### Fronteiras de confiança

Tudo o que vem do navegador é dado não confiável, inclusive o que o próprio frontend valida: a
regra vale no backend. O banco só é alcançado pela API.

```mermaid
flowchart LR
    subgraph fora["Fora de controle (não confiável)"]
        P["Pessoa ou atacante"]
        N["Navegador com o frontend React"]
        X["Sites externos (links de oportunidades)"]
    end
    subgraph dentro["Sob controle do projeto"]
        A["API Spring Boot"]
        B[("MySQL")]
    end
    P --> N
    N -- "cookie HttpOnly + token CSRF" --> A
    A -- "usuário tsugira_app, consultas parametrizadas" --> B
    N -. "só https, em nova aba" .-> X
```

## 2. Modelo de ameaças (STRIDE) por fluxo

| Fluxo | O que cobre | Requisitos |
|---|---|---|
| F1 | Cadastro de cidadão | RF-01, RF-02 |
| F2 | Login, sessão e saída | RF-04 |
| F3 | Cadastro e aprovação de organização | RF-03, RF-07, RF-08 |
| F4 | Publicar, editar e remover oportunidade | RF-11 a RF-14, RF-18 |
| F5 | Inscrever-se e cuidar das próprias inscrições | RF-19 a RF-22 |
| F6 | Listar as inscrições de uma oportunidade e alterar o status | RF-23, RF-24 |
| F7 | Administrar categorias e usuários | RF-09, RF-25 |
| F8 | Própria conta: dados, senha e exclusão | RF-05, RF-27 |
| F9 | Consulta pública: busca, detalhe, categorias e indicadores | RF-15 a RF-17, RF-26 |
| F10 | Base técnica: banco, segredos, dependências e CI | RNF-05 a RNF-07 |

F1 a F7 são os fluxos pedidos na especificação; F8 a F10 foram acrescentados porque guardam
riscos próprios. Em cada tabela, a mitigação é um `RS-xx` da [seção 3](#3-requisitos-de-segurança-rs-xx).
Onde o risco foi aceito, a tabela aponta o `RR-x` da [seção 6](#6-riscos-residuais-aceitos).
Impacto **alto** é dano direto a uma pessoa, tomada de conta ou exposição de dado pessoal;
**médio** é dano limitado ou reversível; **baixo** é incômodo.

### F1 — Cadastro de cidadão

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Alguém cria a conta com o e-mail de outra pessoa, porque o e-mail não é confirmado | Médio: a dona do e-mail não consegue se cadastrar; nenhum dado dela é exposto | Aceito: RR-1 |
| E | O cadastro público envia `perfil: ADMIN` e ganha a administração | Alto: controle de aprovações e de usuários | RS-12, RS-29 |
| T | A validação da tela é contornada chamando a API direto: menor de 18, senha fraca, campo gigante | Alto: descumpre o edital e cria contas frágeis | RS-34, RS-02, RS-16 |
| R | A pessoa nega ter concordado com o uso dos dados | Médio: não há prova do consentimento | RS-31 |
| I | A resposta, o log ou um vazamento do banco expõe a senha | Alto: a mesma senha costuma servir em outros serviços | RS-01, RS-22, RS-33 |
| I | O 409 de e-mail repetido revela quem tem conta | Baixo a médio | Aceito: RR-2 |
| D | Robô cria contas em massa ou envia corpos enormes | Médio: banco cheio, serviço lento | RS-16; o restante é aceito: RR-3 |

### F2 — Login, sessão e saída

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Adivinhação de senha por tentativa, inclusive com senhas vazadas de outros serviços | Alto: tomada de conta | RS-04, RS-02 |
| S, T | Token forjado ou adulterado: outro `sub`, `alg: none`, chave fraca | Alto: entra como qualquer pessoa, inclusive `ADMIN` | RS-05, RS-27 |
| S | Script injetado na página (XSS) copia o token | Alto | RS-07, RS-20 |
| S | Outro site dispara requisições com o cookie da vítima (CSRF) | Alto: ações em nome da vítima | RS-08, RS-07, RS-24 |
| S | Sessão esquecida aberta em aparelho compartilhado | Alto: quem usa o aparelho em seguida age pela pessoa | RS-05 (30 minutos), RS-07 (sair), RS-32 (senha nas ações críticas) |
| I | A mensagem revela se o e-mail existe ou se a conta está desativada; o tempo de resposta revela se o e-mail existe | Médio | RS-03 |
| I | O tempo de resposta revela que uma conta está desativada, porque essa conferência acontece antes da de senha | Baixo: só expõe contas que o `ADMIN` desativou | Aceito: RR-13 |
| I | O token aparece em URL, corpo de resposta, log ou armazenamento do navegador | Alto | RS-07, RS-33 |
| D | Alguém erra a senha de propósito para travar a conta de outra pessoa; o contador cresce sem limite | Médio: espera de 15 minutos | RS-04 (bloqueio temporário; entradas vencidas descartadas; teto de entradas) |
| E | Usuário desativado ou excluído continua agindo com um token que ainda não venceu | Alto: o `ADMIN` não consegue barrar um golpe na hora | RS-06 |
| R | A pessoa nega uma ação feita na conta dela | Baixo | Aceito: RR-10 |

### F3 — Cadastro e aprovação de organização

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Organização falsa se cadastra com nome de entidade conhecida para aplicar golpe | Alto: fraude contra pessoas vulneráveis | RS-13, RS-14, RS-15 (análise humana antes de qualquer publicação) |
| S | Depois de aprovada, a organização troca o nome e passa a se apresentar como outra | Alto: o selo de verificada cobre o que ninguém verificou | RS-35 (o nome não muda depois da aprovação); análise na [seção 5.1](#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada) |
| S | Script no nome, na descrição ou no link roda no navegador do `ADMIN` que analisa e usa a sessão dele para aprovar | Alto | RS-20, RS-21, RS-07, RS-08 |
| T | A organização envia `status: APROVADA` ao editar o perfil | Alto | RS-12, RS-15 |
| E | O cadastro de organização envia `status: APROVADA` ou outro `perfil` no corpo, e a conta já nasce aprovada ou com outro perfil | Alto: publica sem análise, ou vira `ADMIN` | RS-12 |
| E | Quem não é `ADMIN` chama aprovar ou rejeitar | Alto | RS-10 |
| R | O `ADMIN` nega ter aprovado uma organização que aplicou golpe | Médio | RS-15 |
| I | A fila de análise fica acessível a quem não é `ADMIN`, ou dados do responsável aparecem em página pública | Médio | RS-10, RS-22 |
| D | Enxurrada de cadastros falsos entope a fila de análise | Médio | RS-26; o restante é aceito: RR-3 |

### F4 — Publicar, editar e remover oportunidade

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | A organização publica em nome de outra, informando o id da outra como dona | Alto | RS-12 |
| T | A organização edita ou remove oportunidade alheia trocando o id na URL | Alto | RS-11 |
| E | Organização `PENDENTE` ou `REJEITADA` publica ou edita chamando a API | Alto: conteúdo sem verificação chega ao público | RS-13, RS-14 |
| T | Link malicioso (`javascript:`, `http://`) ou texto com HTML e script | Alto | RS-21, RS-20 |
| T | Organização já aprovada publica um golpe: taxa de inscrição, pedido de documentos | Alto | Remoção e rejeição com efeito imediato (RF-18, RF-08, RS-14); aviso contra golpe no detalhe da oportunidade (RF-16); a janela até o `ADMIN` agir é aceita: RR-4 |
| E | `CIDADAO` cria oportunidade; quem não é dona nem `ADMIN` remove | Alto | RS-10, RS-11 |
| R | A organização nega ter publicado | Baixo | RS-12 (a dona é sempre a organização da sessão) |
| I | Erro de validação ou de banco devolve detalhe interno | Baixo | RS-23 |
| D | Publicação em massa; textos gigantes | Médio | RS-16; o restante é aceito: RR-3 |

### F5 — Inscrever-se e cuidar das próprias inscrições

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Inscrição criada em nome de outra pessoa, com o id dela no corpo | Alto | RS-12 |
| T | Editar ou cancelar a inscrição de outra pessoa trocando o id | Alto | RS-11 |
| I | Ler a inscrição e a mensagem de outra pessoa | Alto: dado pessoal | RS-11, RS-22 |
| I | A pessoa escreve dados sensíveis na mensagem, ou não sabe que nome e e-mail vão para a organização | Médio | Avisos do formulário de inscrição (RF-19): o de dados sensíveis (CA-7) e o de que a organização verá nome, e-mail e mensagem; RS-31 (aviso de privacidade); RS-33 |
| T | Script na mensagem roda no navegador da organização que lê as inscrições | Alto | RS-20 |
| T | Inscrição em oportunidade indisponível, chamando a API direto | Médio: dados entregues a organização não aprovada | RS-14 |
| E | `ORGANIZACAO` ou `ADMIN` cria inscrição | Baixo | RS-10 |
| D | Inscrições em massa | Baixo | Uma por pessoa em cada oportunidade (RF-19 / CA-2); o restante é aceito: RR-3 |
| R | A pessoa nega ter se inscrito | Baixo | Aceito: RR-10 |

### F6 — Listar as inscrições de uma oportunidade e alterar o status

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Não se aplica como ameaça própria deste fluxo: nenhuma identidade é informada pelo cliente, a organização é sempre a da sessão. O roubo de sessão está em F2 | — | RS-11, RS-12 |
| I | A organização lê os inscritos de outra (nome, e-mail, mensagem) trocando o id | Alto | RS-11 |
| I | Organização rejeitada por golpe continua lendo nome e e-mail de quem se inscreveu | Alto | RS-13 |
| I | A resposta traz mais do que o permitido (data de nascimento, hash) ou a lista inteira de uma vez | Alto | RS-22, RS-26 |
| T | A organização altera o status de inscrição de oportunidade alheia | Alto | RS-11 |
| T | Status inválido, volta para `PENDENTE` ou aceite além das vagas | Médio | RS-16; RF-24 / CA-3 e CA-5; a corrida entre duas aceitações simultâneas é aceita: RR-14 |
| T | CSRF faz a organização logada aceitar ou recusar inscrições | Médio | RS-08 |
| E | `CIDADAO` ou `ADMIN` chama a alteração de status | Médio | RS-10 |
| D | Lista de inscrições enorme pedida de uma vez; alterações de status em massa | Baixo | RS-26; o restante é aceito: RR-3 |
| R | A organização nega ter recusado uma inscrição | Baixo | Aceito: RR-10 |

### F7 — Administrar categorias e usuários

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Conta `ADMIN` com senha padrão, conhecida ou gravada no repositório | Alto | RS-29, RS-27 |
| S | Sessão do `ADMIN` usada por XSS ou por CSRF | Alto | RS-07, RS-08, RS-20 |
| E | Quem não é `ADMIN` cria, edita ou remove categoria, ou desativa usuário | Alto | RS-10 |
| E | Usuário desativado continua usando o token que já tinha | Alto | RS-06 |
| T | Nome de categoria com HTML ou script aparece em toda página pública | Alto | RS-20, RS-16 |
| I | A lista de usuários expõe hash de senha ou data de nascimento, sai inteira de uma vez, ou é ordenada por coluna que a resposta não mostra (o hash), o que revela o valor aos poucos | Alto | RS-22, RS-26 |
| D | O `ADMIN` desativa ou exclui a própria conta e ninguém mais administra | Médio | RF-25 / CA-4; RS-10 e RF-27 / CA-7 |
| R | O `ADMIN` nega ter desativado alguém ou removido conteúdo | Baixo | Aceito: RR-10 |

### F8 — Própria conta: dados, senha e exclusão

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| S | Quem pegou a sessão aberta troca a senha ou exclui a conta | Alto: perda definitiva da conta | RS-32 (senha atual), RS-08 |
| S | Adivinhar a senha pelos pedidos de "senha atual", fugindo do limite do login | Alto | RS-04 |
| T | Alterar `email`, `dataNascimento` ou `perfil` pela API | Alto: burla a idade mínima ou vira `ADMIN` | RS-12, RS-34 |
| T | Agir sobre a conta de outra pessoa informando o id dela | Alto | RS-11 |
| I | "Meus dados" devolve o hash; a senha de confirmação viaja na URL | Alto | RS-22, RS-33 |
| I | Sobram dados pessoais depois da exclusão | Alto: descumpre a LGPD | RS-32 |
| D | Exclusão pela metade deixa registros sem dono | Médio | RS-32 (uma transação) |
| E | Token antigo continua valendo depois da exclusão ou da troca de senha | Médio | RS-06; na troca de senha é aceito: RR-5 |
| R | A pessoa nega ter excluído a conta | Baixo | Senha atual e confirmação na tela (RF-27) |

### F9 — Consulta pública: busca, detalhe, categorias e indicadores

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| T | Injeção de SQL pelos filtros da busca | Alto: leitura ou destruição do banco | RS-18, RS-16 |
| I | Oportunidade de organização não aprovada ou removida aparece | Alto | RS-14 |
| I | Resposta pública traz dado de pessoa (responsável, inscritos) | Alto | RS-22 |
| S | Link de oportunidade leva a site falso; texto com script roda no navegador de todo visitante | Alto | RS-21, RS-20; aviso contra golpe no detalhe da oportunidade (RF-16); o restante é aceito: RR-4 |
| I | Erro devolve rastro, nome de tabela ou SQL | Baixo | RS-23 |
| D | `size` enorme ou varredura do catálogo | Médio | RS-26; o restante é aceito: RR-3 |
| T | A página é exibida dentro de outro site para enganar o clique | Baixo | RS-25; RS-07 (`SameSite=Strict`: dentro de outro site não há sessão) |
| E | Visitante alcança uma operação protegida porque uma rota pública foi delimitada de forma larga demais | Alto | RS-09 (lista fechada de operações públicas), RS-10 |
| R | Não se aplica: a consulta pública é anônima e só de leitura, não há ação que alguém possa negar | — | — |

### F10 — Base técnica: banco, segredos, dependências e CI

| STRIDE | O que pode dar errado | Impacto | Mitigação |
|---|---|---|---|
| E | A aplicação conecta como `root`: uma falha nela vira controle do servidor de banco | Alto | RS-19 |
| I | Segredo commitado (senha do banco, chave do token) ou com valor padrão no código | Alto | RS-27 |
| T | Biblioteca com vulnerabilidade conhecida no backend ou no frontend | Alto | RS-28 |
| I | Dados pessoais em log ou em URL | Médio | RS-33 |
| S | Qualquer origem chama a API com as credenciais do navegador | Alto | RS-24, RS-08 |
| I | Tráfego sem HTTPS fora da máquina local | Alto | [Condições de implantação](#condições-para-uma-implantação-pública) |
| D | Banco parado ou credencial errada derruba a aplicação; ataque de volume contra a API | Médio | A falha de conexão é dita com clareza (ADR-002), sem expor a credencial (RS-23); o ataque de volume é aceito: RR-3 |
| R | Não se aplica ao sistema em execução: mudança de código, de configuração ou de CI só entra por PR, com autor identificado (regra de Git do projeto) | — | — |

## 3. Requisitos de segurança (RS-xx)

| ID | Requisito | Tema da especificação | Fluxos |
|---|---|---|---|
| [RS-01](#rs-01) | Senha guardada só como hash BCrypt | Autenticação | F1, F3, F8 |
| [RS-02](#rs-02) | Política de senha | Autenticação | F1, F3, F8, F10 |
| [RS-03](#rs-03) | Erro de login genérico | Autenticação | F2 |
| [RS-04](#rs-04) | Limite de tentativas de senha | Abuso | F2, F8 |
| [RS-05](#rs-05) | Token curto, assinado e sem dados pessoais | Autenticação | F2 |
| [RS-06](#rs-06) | Usuário conferido no banco a cada requisição | Autenticação | F2 a F8 |
| [RS-07](#rs-07) | O token só existe em cookie `HttpOnly` | Sessão | F2 |
| [RS-08](#rs-08) | Proteção CSRF ligada | Sessão | F1 a F8 |
| [RS-09](#rs-09) | Tudo exige login, salvo a lista de operações públicas | Autorização | F2 a F9 |
| [RS-10](#rs-10) | Perfil conferido em cada operação | Autorização | F3 a F8 |
| [RS-11](#rs-11) | Dono do registro conferido no service | Autorização | F4, F5, F6, F8 |
| [RS-12](#rs-12) | Campos de controle nunca vêm do cliente | Autorização | F1, F3, F4, F5, F8 |
| [RS-13](#rs-13) | Só organização aprovada publica e acessa inscrições | Verificação | F4, F6 |
| [RS-14](#rs-14) | Organização não aprovada não aparece em resposta pública | Verificação | F4, F5, F9 |
| [RS-15](#rs-15) | Só o `ADMIN` decide o status; toda decisão fica registrada | Verificação | F3 |
| [RS-16](#rs-16) | Toda entrada validada no backend, com limites | Validação | F1 a F9 |
| [RS-17](#rs-17) | Validação espelhada nos formulários | Validação | F1 a F8 |
| [RS-18](#rs-18) | Só consultas parametrizadas | Injeção | F9 e todas as consultas |
| [RS-19](#rs-19) | Banco com usuário de privilégio mínimo | Banco | F10 |
| [RS-20](#rs-20) | Nenhum HTML vindo de dados | XSS | F3 a F7, F9 |
| [RS-21](#rs-21) | Links externos só `https`, com `rel="noopener noreferrer"` | XSS | F3, F4, F9 |
| [RS-22](#rs-22) | Respostas só com o necessário | Exposição de dados | F1 a F9 |
| [RS-23](#rs-23) | Erros sem detalhe interno | Exposição de dados | todos |
| [RS-24](#rs-24) | Frontend e API no mesmo host; CORS com uma origem explícita | CORS e cabeçalhos | F2, F10 |
| [RS-25](#rs-25) | Cabeçalhos de segurança padrão mantidos | CORS e cabeçalhos | todos |
| [RS-26](#rs-26) | Paginação com tamanho máximo | Abuso | F3 a F7, F9 |
| [RS-27](#rs-27) | Segredos só por variável de ambiente | Segredos | F10 |
| [RS-28](#rs-28) | Dependências vigiadas e verificadas no CI | Dependências | F10 |
| [RS-29](#rs-29) | Conta `ADMIN` e contas de demonstração sem senha no repositório | Segredos | F7, F10 |
| [RS-30](#rs-30) | Coleta mínima de dados pessoais | LGPD | F1, F3, F5 |
| [RS-31](#rs-31) | Consentimento no cadastro | LGPD | F1, F3 |
| [RS-32](#rs-32) | A pessoa corrige e exclui os próprios dados | LGPD | F8 |
| [RS-33](#rs-33) | Nenhum dado pessoal em log nem em URL | LGPD | todos |
| [RS-34](#rs-34) | Idade mínima de 18 anos validada no backend | Regra do edital | F1, F3, F8 |
| [RS-35](#rs-35) | O nome da organização não muda depois da aprovação | Verificação | F3 |

### Autenticação e sessão

#### RS-01

**Senha guardada só como hash BCrypt.** A senha é gravada apenas como hash BCrypt, gerado pelo
codificador do Spring Security com custo 10 (o padrão) ou maior. O texto da senha nunca é gravado,
devolvido nem registrado em log.

**Protege:** RF-01, RF-03, RF-05, RNF-05.

**Verificação:**

  - Service — "RS-01: cadastro grava a senha como hash BCrypt": o valor entregue ao repositório é
    diferente da senha, tem o formato `$2a$`, `$2b$` ou `$2y$` com custo 10 ou maior, e o
    codificador confirma que ele corresponde à senha.
  - Service — "RS-01: troca de senha grava um novo hash BCrypt".
  - A ausência da senha nas respostas é o RS-22; nos logs, o RS-33.

#### RS-02

**Política de senha.** Toda senha tem no mínimo 8 caracteres, no máximo 72 bytes em UTF-8 (limite
do BCrypt), pelo menos uma letra e pelo menos um número. Não se exige maiúscula nem símbolo, e não
há troca periódica. A regra é conferida no backend em todo ponto que define senha: cadastro de
cidadão e de organização, troca de senha e contas criadas pelo ambiente (RS-29). A razão está no
[ADR-013](decisoes/ADR-013-politica-de-senha.md).

Mensagens: "A senha deve ter pelo menos 8 caracteres."; "A senha deve ter pelo menos uma letra e
um número."; "A senha é longa demais. Use uma senha menor."

**Protege:** RF-01, RF-03, RF-05, RNF-05.

**Verificação:**

  - Controller — "RS-02: cadastro responde 400 quando a senha não cumpre a política", com um caso
    para cada valor: `1234567` (7 caracteres), `12345678` (sem letra), `abcdefgh` (sem número), 73
    caracteres sem acento, e 36 vezes `ã` seguido de `a1` (38 caracteres, 74 bytes). Em todos, a
    resposta indica o campo `senha` e nenhum usuário é criado.
  - Controller — "RS-02: cadastro aceita senha nos limites": `abcdefg1` e 71 letras mais um número
    respondem 201. As senhas dos critérios de aceitação (`Tsugira#2026a`, `Travessia#2027`) cumprem
    a regra.
  - Controller — "RS-02: troca de senha aplica a mesma política".
  - Componente — "RS-02: o formulário mostra a regra e bloqueia senha fora da política".

#### RS-03

**Erro de login genérico.** E-mail que não existe, senha errada e conta desativada recebem a mesma
resposta: 401, com o mesmo corpo e a mensagem "E-mail ou senha inválidos." A resposta não diz se o
e-mail tem conta nem se a conta foi desativada.

- O login não valida o formato do e-mail nem aplica a política de senha: e-mail vazio, malformado
  ou com acento, e senha com mais de 72 bytes, recebem o mesmo 401, nunca 400 nem 500 (RS-16).
- A conferência é feita pelo provedor de autenticação padrão do Spring Security; não se escreve
  comparação de senha própria. Quando o e-mail não existe, o provedor gasta o tempo de uma
  conferência de senha, e o tempo de resposta não denuncia a diferença.
- Para conta desativada, o provedor recusa antes de conferir a senha: a mensagem e o status são os
  mesmos, mas a resposta sai mais rápida. Essa diferença de tempo é um risco aceito (RR-13).

**Protege:** RF-04 (CA-2, CA-3, CA-4), RF-25 (CA-2).

**Verificação:**

  - Controller — "RS-03: login responde igual para e-mail inexistente, senha errada e conta
    desativada": os três casos têm status 401 e corpos iguais.
  - Controller — "RS-03: senha acima de 72 bytes no login responde 401", com o mesmo corpo. O caso
    usa uma conta cuja senha tem exatamente 72 bytes e tenta essa senha com um caractere a mais: o
    BCrypt do Spring compara só os 72 primeiros bytes, então a recusa vem antes da conferência
    ([ADR-022](decisoes/ADR-022-senha-acima-de-72-bytes.md)).
  - Revisão — o login usa o provedor padrão. O tempo de resposta não é testado.

#### RS-04

**Limite de tentativas de senha.** A razão e as alternativas estão no
[ADR-010](decisoes/ADR-010-limite-de-tentativas-de-login.md).

- O contador é por e-mail normalizado (RS-16), exista a conta ou não.
- A janela começa na primeira falha e dura 15 minutos. A quinta falha dentro dela bloqueia aquele
  e-mail por 15 minutos, contados dessa quinta falha. Janela vencida sem bloqueio zera a contagem.
- Durante o bloqueio, toda tentativa recebe 429 com "Muitas tentativas. Aguarde 15 minutos e tente
  de novo.", inclusive com a senha certa, e a senha nem é conferida.
- Login com sucesso zera a contagem.
- A conferência de "senha atual" (trocar senha, RF-05; excluir conta, RF-27) conta falhas no mesmo
  contador, pelo e-mail da conta. Bloqueada, responde 429.
- O estado fica na memória do backend, com teto de 10 000 e-mails: entradas vencidas são
  descartadas e, atingido o teto, sai a mais antiga não bloqueada; um bloqueio ativo só sai se
  todas as entradas estiverem bloqueadas.
- A tentativa é reservada antes de a senha ser conferida, numa operação atômica: com falhas mais
  tentativas em andamento chegando a 5, a próxima recebe 429. Requisições em paralelo não passam
  de cinco conferências ([ADR-027](decisoes/ADR-027-tentativa-reservada-antes-da-conferencia.md)).
- E-mail com mais de 254 caracteres não pode ser de conta nenhuma: recebe o 401 do RS-03 sem
  consulta ao banco e sem entrar no contador.
- O tempo vem do relógio injetado, para o teste poder fixá-lo.

**Protege:** RF-04, RF-05, RF-27, RNF-05.

**Verificação:**

  - Service — "RS-04: bloqueia na quinta falha e libera depois de 15 minutos" (relógio fixo).
  - Service — "RS-04: login com sucesso zera a contagem"; "RS-04: bloqueia também e-mail sem
    conta"; "RS-04: variação de maiúsculas conta no mesmo e-mail"; "RS-04: descarta entradas
    vencidas"; "RS-04: atingido o teto, descarta a entrada mais antiga"; "RS-04: no teto, um bloqueio ativo não é expulso por e-mails novos"; "RS-04: requisições em paralelo não passam de 5 conferências de senha"; "RS-04: exceção inesperada na conferência libera a reserva e não conta falha"; "RS-04: conferência certa libera a reserva e não zera a contagem"; "RS-04: e-mail acima de
    254 caracteres não entra no contador".
  - Controller — "RS-04: sexta tentativa responde 429 mesmo com a senha certa".
  - Controller — "RS-04: cinco senhas atuais erradas bloqueiam a troca de senha e a exclusão da
    conta".
  - Página — "RS-04: a tela de login mostra a mensagem de bloqueio".

#### RS-05

**Token curto, assinado e sem dados pessoais.** A razão está no
[ADR-008](decisoes/ADR-008-autenticacao-jwt.md).

- O token é um JWT assinado com HS256, emitido e validado pelo suporte a JWT do próprio Spring
  Security. A chave vem do ambiente e tem 32 bytes ou mais (RS-27).
- Vale 30 minutos a partir do login. Não há renovação nem "lembrar de mim": vencido, a pessoa
  entra de novo.
- Leva só `sub` (o id do usuário), `iat` e `exp`. Nada de nome, e-mail, data de nascimento ou
  perfil: o conteúdo de um JWT é legível por quem o tiver.
- Recebem 401: token com assinatura inválida, assinado com outra chave, com algoritmo diferente de
  HS256 (inclusive `none`), malformado ou vencido.

**Protege:** RF-04, RF-06, RNF-05.

**Verificação:**

  - Service — "RS-05: o token leva só sub, iat e exp e vale 30 minutos" (relógio fixo).
  - Controller — "RS-05: responde 401 para token adulterado, assinado com outra chave, com alg
    none, malformado ou vencido", com um caso para cada. O vencido deve estar vencido há mais de
    60 segundos, que é a tolerância de relógio padrão do validador.

#### RS-06

**Usuário conferido no banco a cada requisição.** Em toda requisição autenticada, o usuário
indicado no token é lido do banco. Se não existe mais ou está inativo, a resposta é 401. O perfil
usado na autorização é o que está no banco, não um valor guardado no token. Assim, desativar
(RF-25) e excluir (RF-27) valem na requisição seguinte, e não só no próximo login.

**Protege:** RF-06, RF-25 (CA-2), RF-27 (CA-2).

**Verificação:**

  - Controller — "RS-06: token válido de usuário desativado responde 401".
  - Controller — "RS-06: token válido de usuário excluído responde 401".

#### RS-07

**O token só existe em cookie `HttpOnly`.** A razão e os riscos de XSS e de CSRF de cada opção
estão no [ADR-009](decisoes/ADR-009-token-em-cookie-httponly.md), aceito pelo usuário (PA-1).

- O login devolve o token apenas em um cookie com `HttpOnly`, `Secure`, `SameSite=Strict`,
  `Path=/api` e `Max-Age` igual à duração do token. O corpo da resposta não traz o token.
- O cookie é sempre `Secure`: não existe chave para desligar. Chrome e Firefox aceitam cookie
  `Secure` em `http://localhost`, e é assim que a execução local funciona.
- O backend só aceita o token vindo desse cookie: token em cabeçalho `Authorization` ou em URL não
  autentica.
- "Sair", a exclusão da conta e toda resposta 401 causada por sessão inválida devolvem a instrução
  de apagar o cookie (`Max-Age=0`).
- O frontend nunca guarda nem lê o token: não usa `localStorage` nem `sessionStorage`, e só o
  `apiClient` fala com a API, enviando o cookie (`credentials`). Ao recarregar a página, a sessão
  é recuperada consultando os próprios dados (RF-05 / CA-1).

**Protege:** RF-04 (CA-1, CA-5), RNF-05.

**Verificação:**

  - Controller — "RS-07: login devolve o token só em cookie HttpOnly, Secure e SameSite=Strict":
    confere os atributos do `Set-Cookie` e que o corpo não contém o token.
  - Controller — "RS-07: sair apaga o cookie"; "RS-07: 401 de sessão inválida apaga o cookie";
    "RS-07: token no cabeçalho Authorization não autentica".
  - Cliente HTTP — "RS-07: o apiClient envia as credenciais e não grava nada no armazenamento do
    navegador".
  - Lint — regras do núcleo do ESLint (`no-restricted-globals`, `no-restricted-properties`)
    proíbem `localStorage` e `sessionStorage`.

#### RS-08

**Proteção CSRF ligada.**

- A proteção CSRF do Spring Security fica ligada, no arranjo para aplicação de página única: o
  token CSRF vai em um cookie `XSRF-TOKEN`, legível pelo JavaScript, e volta no cabeçalho
  `X-XSRF-TOKEN`. Ela nunca é desabilitada, e nenhuma rota é dispensada.
- O token do arranjo de página única é carregado só quando alguém o lê. Por isso um filtro
  (`CsrfCookieFilter`, logo depois do filtro CSRF) o lê em toda requisição, e a primeira resposta,
  seja 200 ou 401, já traz o cookie. O token não é trocado no login nem ao sair
  ([ADR-021](decisoes/ADR-021-filtro-do-cookie-csrf.md)).
- Vale para todo `POST`, `PUT` e `DELETE`, inclusive cadastro, login e sair. Sem o cabeçalho, ou
  com valor errado, a resposta é 403 e nada muda.
- Nenhuma operação que altera dados atende a `GET`.

**Protege:** RF-04, RF-06, RNF-05.

**Verificação:**

  - Controller — "RS-08: POST, PUT e DELETE sem token CSRF respondem 403 e nada muda", com um caso
    por método e um para o login.
  - Controller — "RS-08: a primeira resposta, 200 ou 401, traz o cookie XSRF-TOKEN".
  - Cliente HTTP — "RS-08: o apiClient envia X-XSRF-TOKEN em POST, PUT e DELETE".
  - Revisão — nenhum `csrf` desabilitado ou com rota ignorada; nenhum `GET` altera dados.

### Autorização

#### RS-09

**Tudo exige login, salvo a lista de operações públicas.** A lista é fechada: cadastro de cidadão,
cadastro de organização, entrar, sair, listar categorias, buscar oportunidades, ver o detalhe de
uma oportunidade, ver os indicadores e ler o contrato OpenAPI (`GET /v3/api-docs`). **Quando a
interface do Swagger está ligada, o que só o perfil `dev` faz**, entram também os três pares dela: `GET /swagger-ui.html`,
`GET /swagger-ui/**` e `GET /v3/api-docs/swagger-config`; no perfil padrão a interface fica desligada
e essas rotas respondem 401 ([ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md)). Qualquer outra rota, inclusive uma
que não exista, responde 401 a quem não tem sessão, no formato de erro do RS-23. Operação pública
nova exige alterar este requisito antes.

**Protege:** RF-05 (CA-6), RF-06 (CA-1), RF-19 (CA-6), RF-27 (CA-7), RNF-05.

**Verificação:**

  - Controller — "RS-09: responde 401 sem sessão", um caso para cada operação protegida.
  - Controller — "RS-09: rota desconhecida sob /api responde 401 sem sessão".
  - Controller — "RS-09: GET /v3/api-docs é público e as demais rotas do springdoc respondem 401",
    com `/v3/api-docs.yaml`, `/v3/api-docs/swagger-config` e `/swagger-ui/index.html`, no perfil
    padrão.
  - Controller — "RS-09: no perfil dev, a interface do Swagger é pública e envia o token CSRF":
    `/swagger-ui/index.html` e `/v3/api-docs/swagger-config` respondem 200, a configuração tem o
    CSRF ligado, e `/v3/api-docs.yaml` continua 401.
  - Revisão — cada liberação de acesso na configuração de segurança corresponde a um item da
    lista.

#### RS-10

**Perfil conferido em cada operação.** Cada operação protegida só é executada pelo perfil que a
tabela de [RF-06](02-requisitos.md#rf-06) permite. Outro perfil recebe 403 e nada muda. A regra
vive no backend, em um único lugar da configuração de segurança. Esconder menu ou rota no
frontend (RF-06 / CA-6) é conforto para a pessoa, não controle de acesso.

A regra não tem exceção. A exclusão da própria conta (`POST /api/usuarios/eu/exclusao`) só é
permitida a `CIDADAO` e `ORGANIZACAO`: o `ADMIN` que a tenta recebe 403 por esta mesma regra de
perfil, antes de a requisição chegar ao service (RF-27 / CA-7).

**Protege:** RF-06 (CA-2, CA-3), RF-08 (CA-6), RF-09 (CA-9), RF-12 (CA-4), RF-18 (CA-2), RF-19
  (CA-6), RF-25 (CA-5), RF-27 (CA-7).

**Verificação:**

  - Controller — "RS-10: responde 403 para perfil sem permissão", parametrizado: para cada
    operação protegida, um caso para cada perfil que a tabela de RF-06 marca como "não". O caso
    do `ADMIN` em `POST /api/usuarios/eu/exclusao` faz parte da lista, leva também "RF-27 / CA-7"
    no nome e confere que a conta continua existindo.

#### RS-11

**Dono do registro conferido no service.** Além do perfil, o service confere se o registro
pertence a quem está na sessão. O dono é sempre o usuário do RS-06, lido do banco; identificador
de dono vindo do cliente nunca é usado. Quem não é dono recebe 403 e nada muda.

| Caso | Regra | Critérios já escritos |
|---|---|---|
| a | A organização só lista, edita e remove as próprias oportunidades (o `ADMIN` só remove, RF-18) | RF-12 / CA-1, RF-13 / CA-2, RF-14 / CA-3 |
| b | A organização só lista as inscrições e só altera o status em oportunidades próprias | RF-23 / CA-2, RF-24 / CA-6 |
| c | O cidadão só lista, edita e cancela as próprias inscrições | RF-20 / CA-1, RF-21 / CA-5, RF-22 / CA-4 |
| d | A organização só vê e edita o próprio perfil: a operação não recebe id do cliente | RF-07 |
| e | Cada pessoa só vê, edita e exclui a própria conta: a operação não recebe id do cliente | RF-05, RF-27 |

**Protege:** RF-05, RF-06 (CA-4, CA-5), RF-07, RF-12 a RF-14, RF-20 a RF-24, RF-27.

**Verificação:**

  - Service — "RS-11: nega quando o registro é de outro dono", um teste para cada operação dos
    casos a, b e c, conferindo que nada é gravado.
  - Controller — "RS-11: responde 403 quando o registro é de outro dono", para as mesmas
    operações.
  - Repository — "RS-11: as listagens próprias só trazem registros do dono" (casos a, b e c).
  - Revisão — nos casos d e e, a rota não tem id de usuário nem de organização.

#### RS-12

**Campos de controle nunca vêm do cliente.** O servidor é quem define `perfil`, situação (ativo ou
inativo), `status` da organização, data, autor e motivo da decisão, dono da oportunidade, dono e
`status` inicial da inscrição, identificadores e datas de criação. Nenhuma entidade é preenchida
direto do corpo da requisição. O cadastro público nunca cria `ADMIN`.

Os DTOs de entrada não têm esses campos, com uma única exceção
([ADR-015](decisoes/ADR-015-campo-perfil-recusado-no-cadastro.md)):

- **`perfil` no cadastro é recusado.** O campo `perfil` existe só nos DTOs de cadastro, anotado
  com `@Null`: existe para ser recusado, e o service nunca o lê. Qualquer valor responde 400 e
  nada é criado, em qualquer nível do corpo: no cadastro de cidadão e, no cadastro de
  organização, tanto no topo do corpo quanto dentro de `responsavel`.
- **Nos demais casos, o campo é ignorado.** Os outros DTOs não têm `perfil` nem nenhum outro
  campo de controle. Se o corpo trouxer um deles, o valor é ignorado e o do servidor prevalece.
  Não há regra global que recuse campo desconhecido.

**Protege:** RF-01 (CA-4), RF-03 (CA-6), RF-05 (CA-5), RF-07 (CA-5), RF-11 (CA-6), RF-19.

**Verificação:**

  - Controller — os testes de RF-01 / CA-4, RF-03 / CA-6, RF-05 / CA-5, RF-07 / CA-5 e RF-11 /
    CA-6 levam também "RS-12" no nome.
  - Controller — "RS-12: perfil no corpo do cadastro responde 400 e nada é criado", parametrizado
    em três casos: cadastro de cidadão (RF-01 / CA-4); cadastro de organização com `perfil` no
    topo do corpo; cadastro de organização com `perfil` dentro de `responsavel` (RF-03 / CA-6).
    Nos dois últimos, não são criados nem o usuário nem a organização.
  - Controller — "RS-12: perfil no corpo é ignorado fora do cadastro": a edição dos próprios dados
    com `perfil` no corpo responde 200 e o perfil do usuário continua o mesmo.
  - Controller — "RS-12: a inscrição pertence a quem está na sessão, mesmo com outro dono no
    corpo"; "RS-12: a inscrição nasce PENDENTE, mesmo com outro status no corpo".
  - Controller — "RS-12: o cadastro de organização nasce PENDENTE mesmo com status no corpo": a
    resposta é 201, a organização nasce `PENDENTE` e o usuário tem perfil `ORGANIZACAO`.

### Verificação de organizações

#### RS-13

**Só organização aprovada publica e acessa inscrições.** A organização precisa estar `APROVADA`
para criar e editar oportunidade (RF-11, RF-13) e para listar as inscrições de uma oportunidade e
alterar o status delas (RF-23, RF-24). O status é lido do banco na hora da operação, nunca do
token. `PENDENTE` ou `REJEITADA` recebe 403. Continuam permitidos a ela ver e editar o próprio
perfil (RF-07) e listar e remover as próprias oportunidades (P-8).

A restrição sobre as inscrições existe para que uma organização rejeitada por golpe pare de ler
nome e e-mail de quem se inscreveu. O usuário a confirmou (PA-3, item 5), e RF-06, RF-23 e RF-24
passam a dizer o mesmo.

**Protege:** RF-08, RF-11 (CA-2), RF-13 (CA-6), RF-23, RF-24, RNF-04.

**Verificação:**

  - Service — "RS-13: nega criar e editar oportunidade quando a organização não está aprovada".
  - Service — "RS-13: nega listar inscrições e alterar status quando a organização não está
    aprovada".
  - Controller — "RS-13: responde 403 para organização pendente ou rejeitada" nas quatro
    operações.

#### RS-14

**Organização não aprovada não aparece em resposta pública.** Busca, detalhe, indicadores e
qualquer outra resposta pública só trazem oportunidade disponível: de organização `APROVADA` e não
removida. O filtro é feito na consulta ao banco, não na memória nem no frontend. O detalhe de uma
oportunidade indisponível responde 404, igual ao de uma que não existe, e a inscrição nela também
(RF-19 / CA-5).

**Protege:** RF-08 (CA-5), RF-15 (CA-1), RF-16 (CA-5), RF-19 (CA-5), RF-26.

**Verificação:**

  - Repository — "RS-14: a busca pública não traz oportunidade de organização pendente, rejeitada
    ou removida".
  - Repository — "RS-14: os indicadores não contam oportunidade indisponível".
  - Controller — "RS-14: detalhe e inscrição respondem 404 para oportunidade indisponível".

#### RS-15

**Só o `ADMIN` decide o status; toda decisão fica registrada.**

- Só o `ADMIN` aprova e rejeita (RF-08). A única mudança de status fora dele é automática: a
  organização `REJEITADA` volta para `PENDENTE` quando o responsável corrige os dados (RF-07 /
  CA-3). Nenhum caminho que não passe pelo `ADMIN` leva a `APROVADA`.
- Cada aprovação e cada rejeição acrescenta um registro ao histórico de decisões da organização,
  com a decisão, a data e a hora, o id do `ADMIN` que decidiu e, na rejeição, o motivo. Esses
  valores são definidos pelo servidor: relógio injetado e usuário da sessão.
- Um registro do histórico nunca é alterado nem sobrescrito por uma decisão posterior. O histórico
  não tem tela nem endpoint: existe para responder quem aprovou o quê, e quando.

Guardar o histórico inteiro, e não só a última decisão, é o que a especificação pede ("toda
aprovação fica registrada com data e autor") e foi a opção escolhida pelo usuário na PA-5.

**Protege:** RF-07 (CA-3, CA-5), RF-08, RNF-05.

**Verificação:**

  - Service — "RS-15: aprovar registra data e autor"; "RS-15: rejeitar registra data, autor e
    motivo" (relógio fixo).
  - Service — "RS-15: aprovar, rejeitar e aprovar de novo deixam três registros no histórico":
    os dois primeiros continuam iguais depois da terceira decisão.
  - Service — "RS-15: editar o perfil nunca resulta em APROVADA".
  - Controller — "RS-15: aprovar e rejeitar respondem 403 a quem não é ADMIN" (RF-08 / CA-6).

#### RS-35

**O nome da organização não muda depois da aprovação.** Acrescentado pela decisão do usuário na
PA-2; fica aqui pelo tema, embora o número seja o seguinte ao último. A análise do risco está na
[seção 5.1](#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada).

- Com a organização `APROVADA`, a edição do perfil (RF-07) não altera o `nome`. Se o corpo trouxer
  um nome diferente do gravado, a requisição inteira é recusada com 400 e "O nome não pode ser
  alterado depois da aprovação." no campo `nome`, e nada é gravado (RF-07 / CA-6). O mesmo nome
  não é alteração. A regra fica no service, que compara com o nome lido do banco. Descrição,
  cidade, UF e link continuam editáveis sem nova análise (P-7).
- Com a organização `PENDENTE` ou `REJEITADA`, o nome é editável: ela ainda vai passar pela
  análise, e a edição da rejeitada a devolve para `PENDENTE` (RF-07 / CA-3).
- Na tela, o campo do nome aparece bloqueado quando a organização está aprovada, com a explicação
  "O nome não pode ser alterado depois da aprovação." junto dele.

**Protege:** RF-07, RF-08, RF-16.

**Verificação:**

  - Service — "RS-35: organização aprovada não altera o nome": uma edição com outro nome é
    recusada, e nome, descrição e status gravados continuam os mesmos.
  - Service — "RS-35: organização aprovada edita a descrição enviando o mesmo nome".
  - Service — "RS-35: organização pendente ou rejeitada altera o nome".
  - Controller — "RS-35: outro nome em organização aprovada responde 400 com a mensagem no
    campo nome".
  - Componente — "RS-35: o campo do nome aparece bloqueado, com a explicação, para organização
    aprovada".

### Entrada de dados e banco

#### RS-16

**Toda entrada validada no backend, com limites.**

- Todo DTO de entrada tem Bean Validation e é recebido com `@Valid`. Parâmetros de busca e de
  paginação também são validados.
- Todo texto tem tamanho máximo; números, datas e listas de valores têm faixa. Valem os limites do
  [vocabulário](02-requisitos.md#vocabulário-do-domínio), incluídos os que esta fase definiu e a
  PA-3 levou para lá: `email` com até 254 caracteres, só ASCII; `cidade` de 2 a 80 caracteres, no
  cadastro e no filtro da busca; `link` com até 255 caracteres; `senha` conforme o RS-02.
- O e-mail é sempre **normalizado** antes de ser gravado e comparado: sem espaços nas pontas e em
  minúsculas. Normalizar não remove acentos nem troca caracteres.
- O e-mail só é **validado** (formato, até 254 caracteres, só ASCII) onde ele é definido: no
  cadastro, já que não muda depois (RF-05). O DTO de login **não** valida o formato do e-mail:
  qualquer e-mail que não leve a uma conta recebe o 401 genérico do RS-03, nunca 400.
- A busca por e-mail é exata: variação de maiúsculas encontra a mesma conta, e variação com acento
  não encontra conta nenhuma.
- A coluna `usuario.email` usa o agrupamento `utf8mb4_bin`, que compara byte a byte, e só aceita
  minúsculas (`chk_usuario_email_minusculo`, [er.md](04-uml/er.md)). O padrão do MySQL 8 ignoraria
  acentos, e o `utf8mb4_0900_as_ci` ignoraria largura e formas de compatibilidade do Unicode
  (`ｍaria@` encontraria `maria@`), o que daria contadores novos do RS-04 contra a mesma conta.
- Entrada inválida responde 400, no formato de erro do RS-23 com a lista `campos`, e nada é
  gravado. Vale também para parâmetro de consulta inválido, como `cidade` fora de 2 a 80
  caracteres.

**Protege:** RF-01 (CA-3), RF-03 (CA-2), RF-07 (CA-4), RF-08 (CA-3), RF-09 (CA-3), RF-11 (CA-3,
  CA-4), RF-13 (CA-3), RF-15 (CA-7), RF-19 (CA-3), RF-21 (CA-3), RF-24 (CA-5).

**Verificação:**

  - Controller — "RS-16: responde 400 e nada é gravado", para cada DTO, com um valor abaixo do
    mínimo e um acima do máximo de cada campo.
  - Repository — "RS-16: o e-mail só encontra a conta na forma gravada (acento e largura cheia não
    encontram)"; "RS-16: o banco recusa e-mail com maiúscula".
  - Controller — "RS-04: variante Unicode do e-mail não encontra a conta nem abre contador contra
    ela".
  - Controller — "RS-16: e-mail em maiúsculas é a mesma conta": o segundo cadastro responde 409 e
    o login responde 200.
  - Controller — "RS-16: e-mail com acento não encontra a conta": login com `mária@exemplo.com` e
    a senha de `maria@exemplo.com` responde 401, com o corpo do RS-03, e não 400.
  - Controller — "RS-16: o login não valida o formato do e-mail": e-mail vazio e e-mail sem `@`
    respondem o mesmo 401.
  - Controller — "RS-16: o cadastro recusa e-mail com acento": `mária@exemplo.com` responde 400.
  - Controller — "RS-16: filtro inválido responde 400".

#### RS-17

**Validação espelhada nos formulários.** Cada formulário aplica as mesmas regras do DTO antes de
enviar e mostra a mensagem junto ao campo (RNF-02). É uma ajuda para a pessoa: quem decide é o
backend, e os testes de API chamam a API direto. Formulários: cadastro de cidadão, cadastro de
organização, login (só os campos obrigatórios: o formato do e-mail não é conferido, RS-16), meus
dados, troca de senha, exclusão da conta, perfil da organização, rejeição de organização,
categoria, oportunidade e inscrição.

**Protege:** RF-02 (CA-6), RNF-02, RNF-03.

**Verificação:**

  - Componente — "RS-17: mostra o erro no campo e não chama a API", um teste por formulário.

#### RS-18

**Só consultas parametrizadas.** O acesso ao banco usa métodos derivados do Spring Data, consultas
JPQL com parâmetros nomeados ou a API de critérios. Nenhuma consulta JPQL ou SQL é montada
juntando texto com valor vindo de fora, e não há consulta nativa montada a partir de entrada.

**Protege:** RF-15, RNF-05, RNF-06.

**Verificação:**

  - Repository — "RS-18: filtro com aspas e comandos SQL é tratado como texto": a busca com cidade
    `Recife' OR '1'='1` e com `'; DROP TABLE oportunidade; --` devolve lista vazia, e a busca
    seguinte continua funcionando.
  - Revisão — busca no diff por texto concatenado dentro de consultas.

#### RS-19

**Banco com usuário de privilégio mínimo.** A aplicação e os testes conectam ao MySQL com o
usuário `tsugira_app`, que só tem permissão nos schemas `tsugira_dev` e `tsugira_test`, sem privilégio
global e sem poder conceder permissões. Nunca conectam como `root`. A senha de `root` nunca é
pedida, usada nem gravada: quem executa `db/criar-banco.sql` é o usuário do projeto. As
credenciais da aplicação ficam só no `.env` (`DB_URL`, `DB_TEST_URL`, `DB_USER`, `DB_PASSWORD`),
sem valor padrão no código.

O `db/criar-banco.sql` atual já cumpre a regra (conferido em 2026-12-01): cria `tsugira_app` só para
`localhost`, com senha gerada pelo MySQL, e concede permissão apenas nos dois schemas.

**Protege:** RNF-05, RNF-06 ([ADR-002](decisoes/ADR-002-mysql-local-sem-docker.md)).

**Verificação:**

  - Repository — "RS-19: os testes conectam como tsugira_app": `SELECT CURRENT_USER()` começa com
    `tsugira_app@`; "RS-19: os testes conectam ao schema tsugira_test": `SELECT DATABASE()` é
    `tsugira_test`. Só a configuração de teste liga a limpeza do Flyway ([05-arquitetura.md](05-arquitetura.md)).
  - Revisão — `db/criar-banco.sql` (só os dois schemas, sem `GRANT OPTION`), `.env.example` sem
    valor real, configuração de conexão sem valor padrão, e busca por `root` em código,
    configuração e CI.

### Saída de dados e navegador

#### RS-20

**Nenhum HTML vindo de dados.**

- O frontend não usa `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`,
  `document.write` nem `eval`. Todo texto escrito por usuário (nomes, descrições, títulos,
  mensagens, motivo de rejeição, categorias) é exibido como texto pelo React.
- O backend guarda o texto como veio, sem tentar "limpar" HTML: a proteção é na exibição.
- O frontend não carrega script de terceiros em tempo de execução (CDN, medidor de acessos).

**Protege:** RF-08, RF-09, RF-15, RF-16, RF-20, RF-23, RNF-05.

**Verificação:**

  - Lint — regras do núcleo do ESLint (`no-restricted-syntax` para o atributo,
    `no-restricted-properties`, `no-eval`) fazem o `npm run lint` falhar.
  - Componente — "RS-20: texto com marcação HTML aparece como texto": com
    `<img src=x onerror=alert(1)>` no título, na descrição, na mensagem e no nome da categoria, o
    texto aparece literal e nenhum elemento `img` é criado. Um teste para o cartão, um para o
    detalhe, um para a lista de inscrições e um para a lista de organizações do `ADMIN`.
  - Revisão — `index.html` sem `<script>` apontando para outro site.

#### RS-21

**Links externos só `https`, com `rel="noopener noreferrer"`.**

- O `link` da `Organizacao` e o da `Oportunidade`, quando informados, são um endereço completo que
  começa com `https://`, tem nome de servidor e até 255 caracteres. Qualquer outra coisa responde
  400 com "O link deve começar com https://.": `javascript:`, `data:`, `http://`, endereço sem
  esquema.
- O frontend só transforma o valor em link se ele começar com `https://`; caso contrário, não
  exibe link. O link abre em nova aba (RF-16 / CA-1), com `target="_blank"` e
  `rel="noopener noreferrer"`.

A especificação da Fase 2 exige só `https`, e o usuário confirmou (PA-3, item 1): a regra "Link"
do vocabulário e a mensagem de RF-03 / CA-3 passam a dizer o mesmo.

**Protege:** RF-03 (CA-3), RF-07, RF-11 (CA-5), RF-13, RF-16 (CA-1).

**Verificação:**

  - Controller — "RS-21: responde 400 para link que não é https", com um caso para cada valor:
    `javascript:alert(1)`, `data:text/html,x`, `http://exemplo.org`, `//exemplo.org`, `https://` e
    um endereço de 256 caracteres. Vale para organização e para oportunidade.
  - Componente — "RS-21: o link externo abre em nova aba com rel noopener noreferrer".
  - Componente — "RS-21: valor que não começa com https não vira link".

#### RS-22

**Respostas só com o necessário.**

- A resposta é sempre um DTO de saída, separado da entidade. Entidade JPA nunca é devolvida.
- Nenhuma resposta traz senha, hash de senha nem token.
- Cada público recebe só o que os requisitos permitem:
  - a organização vê de cada pessoa inscrita nome, e-mail, mensagem, data e status (RF-23);
  - o `ADMIN` vê dos usuários nome, e-mail, perfil e situação, sem data de nascimento (RF-25), e
    das organizações só os dados da organização (RF-08 / CA-1);
  - a data de nascimento só volta para a própria pessoa, em "Meus dados" (`GET` e `PUT
    /api/usuarios/eu`; RF-05 / CA-1). As respostas de login e de cadastro, de cidadão e de organização, não a trazem
    (RF-03 / CA-1);
  - respostas públicas (busca, detalhe, categorias, indicadores) não trazem dado de nenhum
    `Usuario`: da organização, só nome e descrição (RF-16).

**Protege:** RF-01 (CA-1), RF-05 (CA-1), RF-16, RF-23 (CA-1), RF-25 (CA-1), RNF-04.

**Verificação:**

  - Controller — "RS-22: a resposta não contém senha nem hash", para cadastro, login, meus dados e
    lista de usuários.
  - Controller — "RS-22: as inscrições da oportunidade não trazem data de nascimento"; "RS-22: a
    lista de usuários não traz data de nascimento".
  - Controller — "RS-22: as respostas de login e de cadastro não trazem data de nascimento": o
    corpo da resposta do login, do cadastro de cidadão e do cadastro de organização não tem o
    campo da data de nascimento, em nenhum nível.
  - Controller — "RS-22: busca, detalhe e indicadores não trazem dados de usuário".
  - Revisão — nenhum controller devolve entidade.

#### RS-23

**Erros sem detalhe interno.**

- Todo erro sai em um único formato, `application/problem+json`, com mensagem em português. Isso
  inclui os erros da cadeia de segurança (401, 403), rota inexistente, método não aceito e corpo
  malformado.
- Nenhuma resposta traz rastro de erro, nome de classe, de tabela ou de coluna, nem trecho de SQL.
- Erro inesperado responde 500 com "Ocorreu um erro inesperado. Tente de novo mais tarde."
- Violação de unicidade no banco (e-mail repetido, inscrição repetida) responde 409, não 500.

**Protege:** RNF-03, RNF-05.

**Verificação:**

  - Controller — "RS-23: erro inesperado responde 500 sem detalhe interno": o corpo não contém
    `trace`, `exception`, `java.`, `org.` nem `SQL`.
  - Controller — "RS-23: corpo malformado responde 400 no formato padrão"; "RS-23: 401 e 403 saem
    no formato padrão".
  - Service — "RS-23: violação de unicidade vira conflito, não erro interno".

#### RS-24

**Frontend e API no mesmo host; CORS com uma origem explícita.**

- O frontend e a API são servidos no mesmo host. No desenvolvimento, o frontend chama a API por
  caminho relativo (`/api`) e o proxy do Vite encaminha para o backend; na implantação, os dois
  ficam na mesma origem. Não é preferência: o cookie de sessão `SameSite=Strict` (RS-07) não
  acompanha chamadas entre sites, e o cookie `XSRF-TOKEN` (RS-08) só é lido pelo JavaScript de uma
  página do mesmo host. Em `localhost`, portas diferentes continuam sendo o mesmo host, e
  funcionam.
- A API só aceita chamadas de navegador vindas da origem do frontend, lida de variável de ambiente
  e sem valor padrão. Nunca `*`, nunca um padrão que aceite várias origens, nunca a origem do
  pedido devolvida sem conferir. Só essa origem pode enviar credenciais. Métodos aceitos: `GET`,
  `POST`, `PUT` e `DELETE`.

**Protege:** RNF-05.

**Verificação:**

  - Controller — "RS-24: a consulta prévia da origem configurada é aceita com credenciais".
  - Controller — "RS-24: a consulta prévia de outra origem é recusada": a resposta não traz
    `Access-Control-Allow-Origin`.
  - Cliente HTTP — "RS-24: o apiClient chama a API por caminho relativo".
  - Revisão — o proxy do Vite aponta para o backend; nenhum endereço absoluto da API no frontend.

#### RS-25

**Cabeçalhos de segurança padrão mantidos.** Os cabeçalhos que o Spring Security envia por padrão
não são desligados nem afrouxados. Toda resposta da API traz `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY` e `Cache-Control` com `no-store`.

**Protege:** RNF-05.

**Verificação:**

  - Controller — "RS-25: as respostas trazem os cabeçalhos de segurança padrão", em uma resposta
    pública e em uma protegida.
  - Revisão — nenhum cabeçalho desabilitado na configuração de segurança.

### Abuso

O limite de tentativas de senha é o [RS-04](#rs-04).

#### RS-26

**Paginação com tamanho máximo.** Toda listagem que cresce com o uso é paginada: busca pública,
minhas oportunidades, minhas inscrições, inscrições de uma oportunidade, organizações e usuários.
O tamanho de página padrão é 20 e o máximo é 50; um pedido acima disso é atendido com 50.
Categorias e indicadores são listas pequenas, mantidas pelo `ADMIN`, e não são paginadas.

**A ordenação é fixa no servidor.** O parâmetro `sort` enviado pelo cliente é ignorado em toda
listagem paginada e nunca chega à consulta. Sem isso, quem lista poderia ordenar por coluna que a
resposta não mostra, como o hash da senha ou a data de nascimento, e deduzir o valor pela ordem
dos itens. A ordem de cada listagem é a definida em [`04-uml/classes.md`](04-uml/classes.md).

**Protege:** RF-08, RF-12, RF-15, RF-20, RF-23, RF-25, RNF-04, RNF-05.

**Verificação:**

  - Controller — "RS-26: tamanho de página acima do máximo é limitado a 50": com `size=1000`, a
    resposta traz no máximo 50 itens e informa tamanho 50. Um teste por listagem.
  - Controller — "RS-26: sem parâmetros, a página tem 20 itens".
  - Controller — "RS-26: sort do cliente é ignorado": com `sort` apontando para um campo que a
    resposta não mostra (na lista de usuários, o do hash da senha) e, em outro caso, para um campo
    que não existe, a resposta é 200 e traz os itens na mesma ordem de quando o parâmetro não é
    enviado. Um teste por listagem paginada.

### Segredos e dependências

#### RS-27

**Segredos só por variável de ambiente.**

- Senha do banco, chave do token (`JWT_SECRET`) e senhas de `ADMIN` e de demonstração vêm de
  variável de ambiente, lida do `.env` local; a lista completa está no `.env.example` e em
  [05-arquitetura.md](05-arquitetura.md). `DEMO_ATIVA` liga os dados de demonstração e não é
  segredo. Nenhum valor real e nenhum valor padrão aparece em código,
  arquivo de configuração, teste ou workflow.
- O `.env` está no `.gitignore` (já está) e nunca é commitado. O `.env.example` é commitado, só
  com os nomes e exemplos evidentes.
- Sem a chave do token, ou com uma chave de menos de 32 bytes, o backend não inicia e diz o
  motivo sem mostrar o valor.
- Variável com prefixo `VITE_` vai parar no navegador: nunca leva segredo.
- O CI varre o histórico inteiro em busca de segredos (gitleaks, já ativo).

A senha `senha-descartavel-so-do-ci` do workflow não é segredo: vale só no MySQL descartável do
job de testes.

**Protege:** RNF-05, RNF-07.

**Verificação:**

  - CI — job `seguranca`, passo de varredura de segredos.
  - Inicialização — "RS-27: o backend não inicia sem a chave do token ou com chave curta".
  - Revisão — nenhuma propriedade de segredo com valor padrão; `.env.example` sem valor real.

#### RS-28

**Dependências vigiadas e verificadas no CI.** A escolha da ferramenta está no
[ADR-011](decisoes/ADR-011-verificacao-de-dependencias-do-backend.md).

- O Dependabot cobre `github-actions` (já ativo), `maven` em `/backend` e `npm` em `/frontend`,
  estes dois a partir do PR que criar cada projeto.
- O job `seguranca` reprova o PR quando há vulnerabilidade conhecida: no frontend,
  `npm audit --audit-level=high` (já ativo); no backend, OSV-Scanner sobre `backend/pom.xml`,
  incluindo as dependências transitivas (as que o Spring Boot traz, não só as declaradas). A
  consulta envia ao OSV.dev só nomes e versões de bibliotecas públicas.
- Exceção só com registro no arquivo de configuração do OSV-Scanner, com o identificador da
  vulnerabilidade, o motivo e a data de validade, aprovado no PR.
- Dependência nova só entra com necessidade demonstrada; biblioteca fora da stack exige ADR.

**Protege:** RNF-05, RNF-07.

**Verificação:**

  - CI — job `seguranca`, passos de dependências do frontend e do backend.
  - Revisão — `.github/dependabot.yml` com os três ecossistemas depois da Fase 5.

#### RS-29

**Conta `ADMIN` e contas de demonstração sem senha no repositório.** A razão está no
[ADR-012](decisoes/ADR-012-criacao-da-conta-admin.md).

- Não existe cadastro público de `ADMIN` (RS-12).
- Na inicialização, o backend cria a conta `ADMIN` com o e-mail e a senha vindos do ambiente, só
  se ainda não existir usuário com esse e-mail. Conta que já existe não é alterada.
- A senha do `ADMIN` cumpre o RS-02 e é gravada conforme o RS-01. Se não cumprir, o backend não
  inicia e diz o motivo sem mostrar a senha. Sem as variáveis, nenhum `ADMIN` é criado.
- Os dados de demonstração (RNF-08) só são carregados quando ativados de propósito
  (`DEMO_ATIVA=true`), nunca por padrão. As contas deles usam uma senha vinda do ambiente.
- Nenhuma senha e nenhum hash de senha de qualquer conta vai para o repositório: nem em migração,
  nem em arquivo de dados, nem no README, que lista só os e-mails fictícios.

**Protege:** RF-01 (CA-4), RNF-05, RNF-08.

**Verificação:**

  - Inicialização — "RS-29: cria o ADMIN a partir do ambiente, com a senha em BCrypt"; "RS-29: não
    recria nem altera um ADMIN que já existe"; "RS-29: recusa senha de ADMIN fora da política";
    "RS-29: sem as variáveis, nenhum ADMIN é criado".
  - Inicialização — "RS-29: os dados de demonstração não são carregados por padrão".
  - CI e revisão — gitleaks; busca por `$2a$`, `$2b$` e `$2y$` fora da pasta de testes.

### LGPD e regra do edital

#### RS-30

**Coleta mínima de dados pessoais.** Os únicos dados pessoais são `nome`, `email`, `senha` (como
hash) e `dataNascimento`, que existe só para a conferência da idade (RS-34). Não há campo, coluna
nem DTO para raça, gênero, deficiência, orientação sexual, renda, documentos, endereço ou
telefone, e não há envio de arquivos. Campo pessoal novo exige alterar este requisito antes.

**Protege:** RNF-04, RF-01, RF-03, RF-19 (CA-7).

**Verificação:**

  - Componente — "RS-30: o cadastro só pede nome, e-mail, senha, data de nascimento e o aceite"
    (o de organização acrescenta só os dados da organização).
  - Revisão — diagrama ER, migrações e DTOs sem os campos proibidos; busca por `cpf`, `rg`,
    `telefone`, `endereco`, `raca`, `genero`, `renda`, `deficiencia` e `orientacao` em nomes de
    campo.

#### RS-31

**Consentimento no cadastro.**

- O cadastro de cidadão e o de organização só são aceitos com o aceite explícito do aviso de
  privacidade. Sem ele, a API responde 400 com "Para criar a conta, marque que você leu o aviso de
  privacidade." e nada é criado.
- Na tela, a caixa de aceite começa desmarcada e fica junto do aviso, com o rótulo "Li o aviso de
  privacidade e concordo com o uso dos meus dados."
- O aviso diz, em linguagem simples, quatro coisas: quais dados são guardados e para quê; que a
  organização vê nome, e-mail e mensagem de quem se inscreve; o que não é pedido; e como corrigir
  e excluir. Texto proposto: "Para criar sua conta, guardamos seu nome, seu e-mail, sua data de
  nascimento (só para confirmar que você tem 18 anos ou mais) e sua senha, que fica protegida.
  Quando você se inscreve em uma oportunidade, a organização responsável vê seu nome, seu e-mail e
  a mensagem que você escrever. Não pedimos documentos, endereço, telefone nem renda. Você pode
  corrigir seus dados e excluir sua conta quando quiser, em 'Meus dados'."
- A conta guarda a data e a hora em que foi criada. Como não existe conta sem aceite, essa é a
  data do consentimento.

O formulário de inscrição repete, na hora em que isso acontece, que a organização verá nome,
e-mail e mensagem. Esse aviso, decidido na PA-4 (item b), é critério de aceitação de RF-19
(RF-19, novo CA do aviso) e é verificado pelo teste desse critério; ele completa este requisito.

**Protege:** RNF-04, RF-01, RF-03.

**Verificação:**

  - Controller — "RS-31: cadastro sem o aceite responde 400 e nada é criado", para cidadão e para
    organização.
  - Service — "RS-31: o cadastro grava a data de criação da conta" (relógio fixo).
  - Componente — "RS-31: a caixa de aceite começa desmarcada e o aviso de privacidade aparece";
    "RS-31: sem o aceite, o formulário não chama a API".

#### RS-32

**A pessoa corrige e exclui os próprios dados.**

- A pessoa vê e corrige os próprios dados (RF-05) e exclui a própria conta (RF-27).
- Trocar a senha e excluir a conta exigem a senha atual, conferida no backend. As falhas contam no
  limite do RS-04, e a senha viaja no corpo da requisição (RS-33). Senha atual com mais de 72
  bytes é tratada como incorreta, nunca como erro interno.
- A exclusão acontece em uma única transação. Ao fim, não resta no banco nenhuma linha com o nome,
  o e-mail, o hash ou a data de nascimento da pessoa, nem inscrições dela; o e-mail fica livre
  para um novo cadastro. Se algo falhar, nada é apagado.
- A exclusão encerra a sessão: o cookie é apagado (RS-07) e o token antigo passa a receber 401
  (RS-06).
- O `ADMIN` não exclui a própria conta: recebe 403 pela regra de perfil do RS-10 (RF-27 / CA-7).

**Protege:** RF-05, RF-27, RNF-04.

**Verificação:**

  - Service — "RS-32: a exclusão exige a senha atual" (RF-27 / CA-4); "RS-32: a troca de senha
    exige a senha atual" (RF-05 / CA-4); "RS-32: senha atual acima de 72 bytes é tratada como
    incorreta" (conta com senha de 72 bytes, tentativa com um caractere a mais; ADR-022), com o
    mesmo corpo do ramo da senha errada ("Senha atual incorreta.").
  - Repository — "RS-32: depois da exclusão não resta dado pessoal do usuário": a linha do usuário
    e as inscrições dele não existem mais, e um novo cadastro com o mesmo e-mail é aceito.
  - Controller — "RS-32: a exclusão apaga o cookie de sessão"; os testes de RF-27 / CA-1, CA-2 e
    CA-7.

#### RS-33

**Nenhum dado pessoal em log nem em URL.**

- Nunca vão para o log: nome, e-mail, data de nascimento, senha, token, cookie, mensagem de
  inscrição e corpo de requisição. No log, a pessoa é identificada só pelo id.
- O registro de parâmetros de SQL fica desligado.
- Senha, e-mail e os demais dados pessoais nunca viajam em URL, nem no caminho nem na consulta: só
  no corpo. Vale para o login, a troca de senha e a confirmação da exclusão da conta.
- O frontend não usa `console`.

**Protege:** RNF-04, RNF-05.

**Verificação:**

  - Controller, com a saída do log capturada — "RS-33: cadastro, login e inscrição não escrevem
    dados pessoais no log": depois de um cadastro aceito, um recusado, um login certo, um errado e
    uma inscrição com mensagem, a saída não contém o e-mail, o nome, a senha, a data de nascimento
    nem a mensagem usados no teste.
  - Lint — regra `no-console` do ESLint.
  - Revisão — chamadas de log no diff; lista de endpoints da Fase 4 sem dado pessoal em URL.

#### RS-34

**Idade mínima de 18 anos validada no backend.** É o item 2 do checklist do edital.

- A data de nascimento é obrigatória em todo cadastro, de cidadão e de organização (RF-02).
- A idade é calculada no backend, com o relógio do servidor (injetado, no fuso de Brasília), e não
  com a data do aparelho. Quem completa 18 anos no dia do cadastro é aceito; quem completa no dia
  seguinte recebe 400 com "É preciso ter 18 anos ou mais para se cadastrar." Data ausente ou
  futura recebe 400. Em todos os casos de recusa, nada é criado; no cadastro de organização, nem o
  usuário nem a organização.
- A data de nascimento não muda depois do cadastro (RF-05 / CA-5).
- A validação da tela é só um espelho (RS-17): os testes desta regra chamam a API direto.

**Protege:** RF-02, RF-03, RF-05 (CA-5); checklist do edital, item 2.

**Verificação:**

  - Service — "RS-34: aceita quem completa 18 anos hoje e recusa quem completa amanhã": com o
    relógio em 2026-12-01, 2008-12-01 é aceito e 2008-12-02 é recusado.
  - Service — "RS-34: recusa data de nascimento ausente ou futura".
  - Controller — "RS-34: o cadastro de cidadão e o de organização respondem 400 para menor de 18 e
    nada é criado" (RF-02 / CA-1 a CA-5).
  - Controller — "RS-34: a data de nascimento não muda depois do cadastro".

## 4. Rastreabilidade

Em [`06-rastreabilidade.md`](06-rastreabilidade.md), escrito nas Fases 3 e 4, cada `RS-xx` tem
uma linha própria, ligada aos casos de uso, aos diagramas de sequência e aos endpoints. A coluna
de testes dessa linha é preenchida na Fase 5 com os testes que levam o identificador no nome.
Um RS sem teste nessa coluna está **não atendido**, salvo os que a tabela abaixo marca como
verificados só por CI ou revisão.

Cobertura dos temas mínimos da especificação (seção 11 de `PROMPT_CLAUDE_CODE.md`):

| Tema | Requisitos |
|---|---|
| Autenticação | RS-01, RS-02, RS-03, RS-05, RS-06 |
| Sessão | RS-07, RS-08; ADR-009 |
| Autorização | RS-09, RS-10, RS-11, RS-12 |
| Verificação | RS-13, RS-14, RS-15, RS-35 |
| Validação | RS-16, RS-17 |
| Injeção | RS-18 |
| Banco | RS-19 |
| XSS | RS-20, RS-21 |
| Exposição de dados | RS-22, RS-23 |
| CORS e cabeçalhos | RS-24, RS-25 |
| Abuso | RS-04, RS-26 |
| Segredos | RS-27, RS-29 |
| Dependências | RS-28 |
| LGPD | RS-30, RS-31, RS-32, RS-33 |
| Regra do edital | RS-34 |

Onde cada requisito é comprovado:

| Requisito | Camadas de verificação |
|---|---|
| RS-01 | Service |
| RS-02 | Controller, Componente |
| RS-03 | Controller, Revisão |
| RS-04 | Service, Controller, Página |
| RS-05 | Service, Controller |
| RS-06 | Controller |
| RS-07 | Controller, Cliente HTTP, Lint |
| RS-08 | Controller, Cliente HTTP, Revisão |
| RS-09 | Controller, Revisão |
| RS-10 | Controller |
| RS-11 | Service, Controller, Repository, Revisão |
| RS-12 | Controller |
| RS-13 | Service, Controller |
| RS-14 | Repository, Controller |
| RS-15 | Service, Controller |
| RS-16 | Controller |
| RS-17 | Componente |
| RS-18 | Repository, Revisão |
| RS-19 | Repository, Revisão |
| RS-20 | Lint, Componente, Revisão |
| RS-21 | Controller, Componente |
| RS-22 | Controller, Revisão |
| RS-23 | Controller, Service |
| RS-24 | Controller, Cliente HTTP, Revisão |
| RS-25 | Controller, Revisão |
| RS-26 | Controller |
| RS-27 | CI, Inicialização, Revisão |
| RS-28 | CI, Revisão (sem teste de código) |
| RS-29 | Inicialização, CI, Revisão |
| RS-30 | Componente, Revisão |
| RS-31 | Controller, Service, Componente |
| RS-32 | Service, Repository, Controller |
| RS-33 | Controller, Lint, Revisão |
| RS-34 | Service, Controller |
| RS-35 | Service, Controller, Componente |

## 5. Avaliações pedidas pela Fase 1

### 5.1 Risco de P-7: editar o perfil de organização já aprovada

**O que foi decidido.** Uma organização `APROVADA` edita o próprio perfil sem nova análise; o
`ADMIN` pode rejeitá-la a qualquer momento (P-7, RF-07 / CA-2).

**A ameaça.** É o ator "organização falsa": cadastra-se com um perfil plausível, é aprovada e só
então troca o nome para o de uma entidade conhecida ou de um programa público. A partir daí,
todo cartão e todo detalhe de oportunidade mostra esse nome como o de uma organização verificada.

**O que já protege.** Rejeitar tira do ar na hora todas as oportunidades (RF-08 / CA-5, RS-14) e
corta o acesso aos inscritos (RS-13); desativar o usuário vale na requisição seguinte (RS-06); o
`ADMIN` remove uma oportunidade isolada (RF-18); nenhum texto vira HTML (RS-20) e todo link é
`https` (RS-21).

**O que não protege.** Nada avisa o `ADMIN` da troca, e a moderação é posterior (P-2). Entre a
edição e a reação dele, o selo de verificada cobre um nome que ninguém verificou. Descrição,
cidade e UF pesam menos: uma organização aprovada já pode escrever o que quiser na descrição de
cada oportunidade (RR-4). O link do perfil não aparece em página pública (RF-16). O que a edição
livre acrescenta de risco é a **identidade**, e a identidade é o nome.

**Avaliação.** Probabilidade média, impacto alto: não era um risco para aceitar sem controle.

**Decisão do usuário (PA-2, 2026-12-01).** Depois de aprovada, o `nome` da organização não muda
([RS-35](#rs-35)); os demais campos continuam editáveis sem nova análise, como P-7 decidiu.
Enquanto a organização está `PENDENTE` ou `REJEITADA`, o nome continua editável, porque ainda vai
passar pela análise. Custa pouco: uma regra (outro nome responde 400 com mensagem clara), um critério
de aceitação em RF-07 e um campo bloqueado na tela, com a explicação. O preço é que uma organização que mude de nome de verdade precisa de um novo
cadastro.

**O que sobra.** A identidade que o público vê passa a ser sempre a que o `ADMIN` analisou. Resta
o conteúdo que uma organização já aprovada publica, que continua sendo moderado depois (RR-4).

### 5.2 Confirmação por senha na exclusão da conta (RF-27)

**O que foi decidido.** A exclusão pede a senha atual e uma confirmação na tela; senha errada
responde 400 com "Senha atual incorreta." (RF-27 / CA-4).

**Avaliação.** A exigência é adequada e fica (RS-32). Ela é a única barreira entre uma sessão
aberta e a perda definitiva da conta, nos três cenários que importam: aparelho compartilhado com a
sessão esquecida, script injetado na página e requisição forjada por outro site. Três cuidados que
o requisito não diz viram regra aqui:

1. **Limite de tentativas.** Sem ele, quem tem a sessão testaria senhas à vontade pelo pedido de
   exclusão ou pelo de troca de senha, fugindo do limite do login. As falhas contam no mesmo
   contador (RS-04).
2. **Senha no corpo, nunca na URL.** URL fica em histórico e em log (RS-33). A Fase 4 define a
   rota de modo que a senha vá no corpo.
3. **A sessão termina junto.** A resposta apaga o cookie, e o token antigo deixa de valer porque o
   usuário não existe mais (RS-06, RS-07).

O mesmo vale para a troca de senha (RF-05). O 400 com "Senha atual incorreta." pode ficar: quem o
recebe já está dentro da conta, e a mensagem não revela nada de novo.

## 6. Riscos residuais aceitos

Riscos conhecidos que esta entrega não elimina. Cada um está aqui para ser uma escolha, não um
esquecimento.

| # | Risco que fica | Por que é aceito | Quando rever |
|---|---|---|---|
| RR-1 | O e-mail não é confirmado: dá para criar conta com o e-mail de outra pessoa | Envio de e-mail está fora da primeira entrega; a conta não dá acesso a nada da dona do e-mail | Quando houver envio de e-mail |
| RR-2 | O cadastro responde 409 para e-mail já usado (RF-01 / CA-2) e assim revela quem tem conta | Sem e-mail não há outro jeito de avisar a pessoa; o login não revela (RS-03) | Junto com RR-1 |
| RR-3 | Não há limite de taxa geral nem CAPTCHA: cadastros, publicações e inscrições podem ser feitos em massa | O limite existe onde o dano é maior (RS-04); organizações passam por análise; o `ADMIN` desativa contas; CAPTCHA traria serviço externo e barreira de acessibilidade | Antes de uma implantação pública |
| RR-4 | Uma organização já aprovada pode publicar um golpe, ou um link `https` para site falso, que fica no ar até o `ADMIN` agir | A moderação posterior foi decisão da Fase 1 (P-2); rejeitar, remover e desativar valem na hora (RS-06, RS-13, RS-14); o nome verificado não muda (RS-35); os avisos de RF-16 e RF-19 alertam a pessoa contra pedido de pagamento, senha ou documento (PA-4) | Se houver denúncia por usuários ou moderação prévia |
| RR-5 | O token não é revogado antes de vencer: trocar a senha não derruba uma sessão já aberta | Dura 30 minutos e fica em cookie `HttpOnly`; trocar senha e excluir conta pedem a senha atual; desativar e excluir valem na hora (RS-06) | Se a duração do token aumentar |
| RR-6 | Um XSS, se existir, ainda age dentro da sessão aberta: o cookie `HttpOnly` só impede copiar o token. Não há política de conteúdo (CSP) no HTML do frontend | A defesa principal é não gerar HTML a partir de dados (RS-20, RS-21); a CSP depende de onde o frontend será servido | Na implantação |
| RR-7 | O contador de tentativas fica em memória: zera ao reiniciar e não serve para mais de uma instância. Por causa do teto de 10 000 e-mails, quem enviar 10 000 falhas com e-mails diferentes expulsa a contagem ainda não bloqueada de uma vítima e ganha novas tentativas; um bloqueio ativo só sai se as 10 000 entradas estiverem bloqueadas | O sistema roda em uma instância, e reiniciar não está ao alcance do atacante; a enxurrada custa 10 000 requisições para cada cinco tentativas e é fácil de notar; sem o teto, a memória cresceria sem limite (ADR-010) | Ao passar de uma instância, ou quando houver limite de taxa na borda |
| RR-8 | A política de senha não consulta lista de senhas comuns: `senha123` passa | Pediria lista mantida ou serviço externo (ADR-013); o limite de tentativas cobre a adivinhação | Se houver fonte simples e confiável |
| RR-9 | Não há recuperação de senha, e uma conta desativada não consegue se excluir sozinha | Recuperação por e-mail está fora da entrega; outro caminho (pergunta secreta, redefinição pelo `ADMIN`) abriria uma via de tomada de conta. O pedido de exclusão de conta desativada é atendido fora do sistema | Junto com RR-1 |
| RR-10 | A trilha de auditoria cobre só as decisões de aprovar e rejeitar, que ficam em histórico (RS-15): desativar, reativar, remover oportunidade e mexer em categoria não têm registro de autor | Há uma única conta `ADMIN`, e cada registro pertence a uma conta autenticada | Se houver mais de um `ADMIN` |
| RR-11 | O usuário `tsugira_app` também cria e altera tabelas, porque o Flyway roda com ele; o banco não é cifrado em disco | Um usuário só simplifica a instalação local (ADR-002); ele não alcança outros bancos nem administra o servidor (RS-19) | Na implantação |
| RR-12 | 403 e 404 diferentes, com ids em sequência, revelam que um registro existe; o contrato OpenAPI é público | Os códigos são os de RF-06 e nenhum conteúdo é revelado; o contrato não tem dados | — |
| RR-13 | O tempo de resposta do login pode revelar que um e-mail é de conta desativada: o provedor padrão recusa a conta desativada antes de conferir a senha, e a resposta sai mais rápida | Só expõe contas que o `ADMIN` desativou; mensagem e status são iguais (RS-03); igualar o tempo exigiria trocar a conferência padrão por código próprio | Se o login deixar de usar o provedor padrão |
| RR-14 | O limite de vagas é conferido por contagem, sem trava de concorrência: duas aceitações enviadas ao mesmo tempo pela mesma organização podem passar do limite de `vagas` (RF-24) | Não expõe dado de ninguém nem dá acesso novo: só a organização dona aceita inscrições na própria oportunidade, e a corrida exige duas requisições simultâneas da mesma conta; a trava pediria consulta com trava e teste de concorrência, fora do escopo do projeto ([ADR-019](decisoes/ADR-019-limite-de-vagas-sem-trava.md)) | Se uma organização passar a ter mais de um usuário |
| RR-15 | O token CSRF não é ligado à sessão nem trocado ao entrar e ao sair: num computador compartilhado, o mesmo token passa de uma pessoa para a seguinte (RS-08) | O token não é segredo de sessão: o que barra o pedido forjado é o cabeçalho próprio, que outro site só envia com permissão do CORS de origem única (RS-24), somado ao cookie de sessão `SameSite=Strict` (RS-07); quem consegue gravar cookie no navegador grava o `XSRF-TOKEN` a qualquer momento ([ADR-021](decisoes/ADR-021-filtro-do-cookie-csrf.md)) | Se o CORS for ampliado ou o frontend dividir domínio com outros subdomínios |

### Condições para uma implantação pública

A entrega roda na máquina de quem avalia. Publicar o sistema na internet está fora do escopo e
exige, no mínimo:

- HTTPS em tudo: o cookie do RS-07 é sempre `Secure` e, fora de `localhost`, não trafega sem
  HTTPS;
- frontend e API na mesma origem (RS-24): em hosts diferentes, o cookie de sessão não é enviado e
  o token CSRF não é lido;
- chave do token, senha do banco e senha do `ADMIN` novas, geradas para o ambiente, e dados de
  demonstração desligados (RS-27, RS-29);
- MySQL acessível só pela aplicação;
- política de conteúdo (CSP) e proibição de exibição em quadro no servidor que entrega o frontend
  (RR-6), e um limite de taxa na borda (RR-3).

## 7. O que estes requisitos pedem às próximas fases

**Fase 3 (UML).**

- `Usuario` guarda a data de criação da conta (RS-31). Cada decisão de aprovar ou rejeitar vira um
  registro do histórico de decisões, com data, autor e motivo (RS-15). A Fase 3 define o destino
  desse histórico quando a organização exclui a conta (RF-27); ele não guarda dado pessoal do
  responsável.
- A edição do perfil da organização trata o `nome` conforme o status: editável enquanto `PENDENTE`
  ou `REJEITADA`; depois de `APROVADA`, outro nome responde 400 e o campo aparece bloqueado na
  tela, com a explicação (RS-35).
- Os DTOs de cadastro têm o campo de aceite (RS-31) e os limites novos do RS-16.
- Os diagramas de sequência mostram: o login gravando o cookie e a recuperação da sessão ao
  recarregar a página (RS-07); a obtenção do token CSRF antes do primeiro `POST` (RS-08); os
  caminhos 401, 403 e 429; a conferência do usuário a cada requisição (RS-06).
- O contador de tentativas (RS-04) e a criação do `ADMIN` na inicialização (RS-29) são código de
  produção: precisam de diagrama como qualquer outro método.
- Decidir o que acontece quando uma operação pública chega com um cookie de sessão inválido: ou a
  operação pública ignora o cookie, ou a resposta 401 apaga o cookie e o `apiClient` repete a
  chamada uma vez. A navegação pública não pode travar por causa de uma sessão vencida.
- A data de nascimento da conta `ADMIN`, que não passa pelo cadastro público: vem do ambiente ou
  fica vazia. A regra de idade do RS-34 vale para todo cadastro.

**Fase 4 (arquitetura).**

- Variáveis de ambiente do `.env.example`, fixadas na Fase 4 (lista completa em
  [05-arquitetura.md](05-arquitetura.md)).

| Variável | Para quê | Requisito |
|---|---|---|
| `DB_URL`, `DB_TEST_URL`, `DB_USER`, `DB_PASSWORD` | conexão com o MySQL (já definidas no ADR-002) | RS-19 |
| `JWT_SECRET` | chave de assinatura do token, com 32 bytes ou mais | RS-05, RS-27 |
| `FRONTEND_ORIGEM` | única origem aceita pelo CORS | RS-24 |
| `ADMIN_EMAIL`, `ADMIN_SENHA` | conta `ADMIN` criada na inicialização | RS-29 |
| `DEMO_ATIVA`, `DEMO_SENHA` | liga os dados de demonstração (padrão: desligado) e a senha das contas deles | RS-29 |

- A coluna do e-mail é comparada de forma exata, sem ignorar acento (RS-16): resolvido com
  `utf8mb4_bin` e `chk_usuario_email_minusculo` em `er.md`.
- A rota de exclusão da conta leva a senha no corpo (RS-33). O código 429 entra nas convenções da
  API (RS-04).
- O job `seguranca` do `ci.yml` ganha o passo do OSV-Scanner, e o `dependabot.yml` ganha `maven` e
  `npm` (RS-28). As imagens do gitleaks e do OSV-Scanner são fixadas em uma versão, em vez de
  `latest`.
- O comando do OSV-Scanner precisa resolver as dependências transitivas do Maven: a maior parte
  das bibliotecas vem pelo Spring Boot, não pelo que o `pom.xml` declara. A Fase 4 fixa o comando,
  e a primeira fatia valida que a varredura alcança dependências transitivas (RS-28, ADR-011).
- Frontend e API no mesmo host (RS-24): o frontend chama a API por caminho relativo, e o proxy de
  desenvolvimento do Vite encaminha para o backend. Servir os dois em hosts diferentes não é uma
  opção: o cookie de sessão não seria enviado e o token CSRF não seria lido.
- Validar na primeira fatia que o login funciona em `http://localhost` no Chrome e no Firefox, com
  o cookie `Secure` (RS-07). Outros navegadores não foram conferidos.
- A interface do Swagger, ligada só no perfil `dev`, envia o token CSRF
  (`springdoc.swagger-ui.csrf.enabled=true`, ADR-023).
- Os dados de demonstração não podem ser SQL puro com hash fixo: o hash é calculado ao carregar,
  com a senha do ambiente (RS-29).

## 8. Perguntas decididas pelo usuário

Perguntas que dependiam de escolha do usuário. Todas foram decididas em 2026-12-01, e o documento
já está escrito conforme as respostas. O registro fica para mostrar o que foi perguntado, o que
foi recomendado e o que foi escolhido. Não há pergunta em aberto.

**PA-1 — Onde o token fica no navegador.**
Recomendação: cookie `HttpOnly`, como está no ADR-009, no RS-07 e no RS-08. É a opção que mais
protege: um script injetado não consegue copiar o token. O custo é ter mais peças: cookie,
proteção CSRF, token CSRF em todo teste de escrita, e frontend e API no mesmo host (RS-24).
Alternativa: `sessionStorage` com cabeçalho `Authorization`, mais simples e sem CSRF, mas em que
qualquer XSS copia o token e o usa de outra máquina por até 30 minutos.

**Decidida pelo usuário em 2026-12-01:** cookie `HttpOnly` com proteção CSRF e proxy do Vite, como
no ADR-009.

**PA-2 — Nome da organização depois da aprovação (risco de P-7).**
Análise na [seção 5.1](#51-risco-de-p-7-editar-o-perfil-de-organização-já-aprovada). Opções:
(a) o nome não muda depois de aprovada, a recomendada; (b) mudar o nome devolve a organização
para `PENDENTE`, e as oportunidades saem do ar até a nova análise; (c) manter P-7 como está e
aceitar o risco.

**Decidida pelo usuário em 2026-12-01:** opção (a), o nome não muda depois de aprovado. Virou o
[RS-35](#rs-35), e o critério correspondente entra em RF-07.

**PA-3 — Ajustes em `02-requisitos.md` pedidos por estes requisitos.**
Este documento não edita aquele. Cinco pontos precisavam ficar iguais nos dois antes da Fase 3:

1. Regra "Link" do vocabulário e mensagem de RF-03 / CA-3: só `https://`, com a mensagem "O link
   deve começar com https://." (RS-21).
2. RF-01 e RF-03: o aceite do aviso de privacidade, com o critério de 400 sem o aceite (RS-31).
3. Vocabulário e RF-01: a regra completa de senha (RS-02) e os limites novos de e-mail, cidade e
   link (RS-16).
4. RF-04 e a lista de códigos HTTP: o bloqueio por tentativas, com 429 (RS-04).
5. RF-06, RF-23 e RF-24: listar inscrições e alterar status exigem organização `APROVADA` (RS-13).

**Decidida pelo usuário em 2026-12-01:** os cinco ajustes foram aceitos, e o `product-analyst` os
aplica em `02-requisitos.md`. RS-02, RS-04, RS-13, RS-16, RS-21 e RS-31 valem como estão escritos
aqui.

**PA-4 — Dois avisos contra golpe na tela.**
Recomendação: incluir. Texto proposto: (a) no detalhe da oportunidade, "As oportunidades do Tsugira
são gratuitas. Desconfie de quem pedir pagamento, senha ou foto de documento."; (b) no formulário
de inscrição, "A organização verá seu nome, seu e-mail e esta mensagem."

**Decidida pelo usuário em 2026-12-01:** incluir os dois avisos, como critérios de aceitação de
RF-16 e de RF-19. Eles não viram um RS: são texto de tela, verificado pelos testes desses dois
requisitos. Neste documento, reduzem o RR-4, aparecem como mitigação em F4, F5 e F9, e o de RF-19
completa o aviso de privacidade do RS-31.

**PA-5 — Registro das decisões de aprovar e rejeitar.**
A especificação pede que toda aprovação fique registrada com data e autor. Opções: (a) histórico
de decisões, em que cada aprovação e cada rejeição acrescenta um registro que nunca é
sobrescrito, a recomendada: custa uma tabela e uma gravação por decisão, sem tela nem endpoint;
(b) guardar na organização só a última decisão, o que descumpriria a especificação e viraria
risco aceito.

**Decidida pelo usuário em 2026-12-01:** opção (a), histórico de decisões. O RS-15 fica como está,
e o RR-10 deixou de ter parte condicionada.

### Respostas da Fase 3 (Q-1 a Q-9)

Perguntas que saíram dos diagramas e da revisão do `security-reviewer` na Fase 3. Todas foram
respondidas pelo usuário em 2026-12-01, e o documento já segue as respostas.

| # | Pergunta | Resposta do usuário | Onde ficou |
|---|---|---|---|
| Q-1 | Aprovar ou ajustar os ADR-014 a ADR-019 | Aprovados os seis | `decisoes/`. O ADR-016 e o ADR-017 respondem aos dois pontos que a seção 7 deixava para a Fase 3: cookie de sessão inválido em operação pública e data de nascimento do `ADMIN` |
| Q-2 | `ADMIN` que tenta excluir a própria conta: 409 no service, com exceção no RS-10, ou 403 pela regra de perfil | 403: `POST /api/usuarios/eu/exclusao` só aceita `CIDADAO` e `ORGANIZACAO` | RS-10, sem exceção; RS-32; RF-27 / CA-7 |
| Q-3 | Exceção do ADR-015 no RS-12; no cadastro de organização, recusar também o `perfil` do topo do corpo ou só ignorá-lo | 400 em qualquer nível do corpo; fora do cadastro o campo é ignorado, sem regra global | RS-12; RF-01 / CA-4 e RF-03 / CA-6 |
| Q-4 | A data de nascimento voltava também no login e no cadastro: mudar o texto do RS-22 ou tirar o campo dessas respostas | Tirar o campo: só "Meus dados" (`GET /api/usuarios/eu`) traz a data | RS-22 |
| Q-5 | Registrar o `sort` do cliente ignorado e a corrida no limite de vagas do ADR-019 | Registrar os dois | RS-26; RR-14 |
| Q-6 | O aviso "A organização verá seu nome, seu e-mail e esta mensagem." (PA-4, item b) vira critério de aceitação de RF-19? | Sim | RF-19, novo CA do aviso; RS-31 |
| Q-7 | Quatro respostas 404 sem critério escrito, definidas por analogia: UC-19 e UC-20 (oportunidade removida), UC-23 (inscrição inexistente) e UC-32 (usuário inexistente) | Aceitas | Diagramas de sequência. Nenhum RS muda: a diferença entre 403 e 404 já é o RR-12 |
| Q-8 | RF-18 / CA-2: no detalhe, "Remover oportunidade" aparece só para o `ADMIN`; a organização dona remove em "Minhas oportunidades" | Confirmado | Só a tela muda. Na API, RS-10 e RS-11 continuam valendo para os dois perfis |
| Q-9 | Cabeçalho `Location` só em `POST /api/oportunidades`, porque os outros recursos não têm leitura por identificador | Confirmado | Skill `api-conventions`. Nenhum RS muda |

# Diagramas de sequência

> **Situação:** aprovado na Fase 3 (PR #13). Revisto na Fase 4 (2026-12-01): o trecho comum
> ganhou o `CsrfCookieFilter`, e UC-03, UC-07 e UC-08 separam o ramo da senha acima de 72 bytes
> (lista em [`../classes.md`](../classes.md#mecanismos-do-spring-confirmados-na-fase-4)). Depois
> da aprovação da Fase 4, só muda junto com o código, no mesmo PR. Em 2026-12-02, no PR do nome
> ([ADR-028](../../decisoes/ADR-028-nome-tsugira.md)), entrou UC-35, só de frontend. No PR da
> identidade visual, no mesmo dia, UC-35 passou a seguir o RF-28 revisto (marca TSUGIRA, texto
> novo, sem ODS), e UC-01 e UC-03 ganharam o envio sem clique duplo do RNF-09; nenhuma chamada de
> API mudou. No PR do logo, ainda no mesmo dia, UC-35 passou a registrar os trechos "TSUGI" e "RA"
> da marca (RF-28 / CA-1), e UC-01, a dica do campo de senha (RF-01 / CA-9); nenhum diagrama mudou.
> No **PR de planejamento das lacunas** (2026-12-02, só documentos) entraram UC-36 a UC-41 e
> mudaram UC-01, UC-02, UC-03, UC-04, UC-07, UC-08, UC-10, UC-11, UC-13, UC-15, UC-16, UC-17,
> UC-18, UC-22, UC-25, UC-27, UC-32 e o trecho comum;
> a lista está [no fim deste arquivo](#o-que-o-planejamento-das-lacunas-mudou). Nas correções do
> portão de qualidade, no mesmo PR, entrou UC-42 (página "Ajuda", RF-32, só frontend) e mudaram UC-01, UC-02,
> UC-03, UC-06, UC-07, UC-08, UC-10, UC-11, UC-13, UC-15, UC-16, UC-18, UC-19, UC-22, UC-25,
> UC-31, UC-34, UC-36 a UC-41 e o trecho comum ([lista](#correções-do-portão-de-qualidade)).
> No **PR de senhas** (2026-12-02, documentos) mudaram UC-01 (que ganhou o diagrama 2, da senha na
> tela), UC-02, UC-03, UC-07, UC-08 e UC-37; nenhum endpoint entrou ou saiu
> ([lista](#o-que-o-pr-de-senhas-mudou)). Depois do teste do usuário, no mesmo PR, UC-01 ganhou o
> diagrama 3 (a consulta de senha vazada, `POST /api/auth/senha/vazamento`, endpoint novo e
> público), e os mesmos seis arquivos mudaram de novo (lista no fim da mesma seção). Com a
> consulta na pausa da digitação (PS-16), mudaram UC-01, UC-02, UC-07 e UC-37, sem endpoint novo.
> No **PR 4** (base de usabilidade, 2026-12-02) mudaram UC-01, UC-03, UC-04, UC-05, UC-42 e o
> trecho comum, sem endpoint novo; o `entrar` passa a chamar `GET /api/usuarios/eu` depois do login
> ([lista](#o-que-o-pr-4-mudou)). Na **fatia 2** (2026-12-03, decisões do usuário) mudaram UC-02,
> UC-03, UC-14, UC-15, UC-17, UC-25, UC-35 e o trecho comum, sem endpoint novo: o link completado
> na tela, com duas mensagens de recusa, e quatro critérios de tela
> ([lista](#o-que-a-fatia-2-mudou)). No mesmo dia, o UC-04 ganhou o ramo da saída que falha e o
> diagrama 2, do "Tentar de novo" (RF-04 / CA-12), também sem endpoint novo. Ainda na fatia 2, com
> a **aprovação com registro para auditoria** (decisão do usuário em 2026-12-03), UC-26 ganhou o
> corpo `AprovacaoRequest` e os 400 de RF-08 / CA-13 a CA-15, entrou UC-43
> (`GET /api/organizacoes/{id}/decisoes`, endpoint novo, só `ADMIN`) e mudaram UC-25 e UC-34.
> Nos **cenários antecipados da fatia 2** (2026-12-03, decisões do usuário sobre os riscos de
> `docs/cenarios/fatia-2.md`), entrou UC-44 (`GET /api/organizacoes/{id}/analise`, endpoint novo,
> só `ADMIN`) e mudaram UC-02, UC-03, UC-04, UC-13, UC-14, UC-25, UC-26, UC-27, UC-34 e UC-43
> ([lista](#cenários-antecipados-da-fatia-2)). Na etapa **acesso-e-ajuda** (2026-12-06, decisões
> do usuário sobre `docs/cenarios/acesso-e-ajuda.md`), mudaram UC-01, UC-02, UC-03, UC-36, UC-37,
> UC-42 e o trecho comum, que ganhou a seção 5, só no frontend, sem endpoint novo
> ([lista](#acesso-com-sessão-ativa-e-ajuda-por-perfil)).

Um arquivo por caso de uso, do clique na tela até o MySQL e de volta. Junto com
[`../classes.md`](../classes.md), é o contrato do código: todo método público de controller,
service e repository e toda chamada de API do frontend aparece aqui antes de ser implementado.
As mensagens são os nomes reais dos métodos e das rotas.

## Como ler

- **Participantes, sempre nesta ordem:** ator, página React, `apiClient`, `SecurityFilterChain`,
  controller, service, repository, `MySQL`. O `SecurityFilterChain` é a cadeia de segurança do
  Spring Security configurada em `SecurityConfig`; o que acontece dentro dela está em
  [`transversal-cadeia-de-seguranca.md`](transversal-cadeia-de-seguranca.md) e não é repetido em
  cada arquivo.
- **Página e `apiClient`.** A página chama a função do serviço do recurso (tabela em
  [`../classes.md`](../classes.md#frontend-páginas-serviços-e-chamadas)), que faz uma chamada ao
  `apiClient`. A função do serviço não é desenhada: a mensagem da página para o `apiClient` já é
  a chamada. Em UC-26 e UC-44, quem faz a consulta de análise é a `JanelaDeAprovacao`, componente
  da pasta da `AdminOrganizacoesPage`, desenhada como participante entre a página e o `apiClient`.
  O mesmo vale para o `InscricaoNoDetalhe` (UC-11 e UC-21) e para o `InscricaoNaLista` (UC-23):
  quando quem chama o serviço é um componente da pasta da página, o participante que fala com o
  `apiClient` é ele. O `CampoDeCidade`, do antigo diagrama 2 do UC-10, saiu na busca ampliada.
  Na cidade pela lista do IBGE, o nome volta com outro papel: é o componente comum dos
  formulários de organização e de oportunidade (UC-02, UC-14, UC-15 e UC-17), que chama
  `municipioService.listarPorUf(uf)`. A chamada dele ao `apiClient`, `get("/municipios/{UF}.json")`,
  é a única fora de `/api`: não passa pelo `SecurityFilterChain` nem pelo backend, e chega ao
  participante **Arquivos estáticos**, que é o próprio site (a hospedagem do frontend, ou o Vite
  no desenvolvimento).
- **`usuarioId`** é sempre o usuário da sessão, entregue pela cadeia de segurança, nunca um valor
  enviado pelo cliente (RS-06, RS-11).
- **Fluxos alternativos** ficam em blocos `alt` e `else`, na ordem em que o sistema responde. A
  ordem geral é 403 de CSRF, 401, 403 de perfil, 400 do DTO, 404, 403 de dono ou de organização
  não aprovada, 400 de regra do service, 409; onde há conferência de senha, o 429 de bloqueio vem
  antes dela. A ordem dos ramos de cada diagrama é a que vale para aquele caso de uso.
- **Em todo fluxo de erro, nada é gravado.**

## O que vale para todos os casos de uso e não é redesenhado

| Situação | Resposta | Requisito |
|---|---|---|
| `POST`, `PUT` ou `DELETE` sem o cabeçalho `X-XSRF-TOKEN`, ou com valor errado | 403 | RS-08 |
| Requisição que chega sem o cookie `XSRF-TOKEN` e passa pela proteção CSRF | a resposta, qualquer que seja o status, traz `Set-Cookie XSRF-TOKEN`, gravado pelo `CsrfCookieFilter` | RS-08, [ADR-021](../../decisoes/ADR-021-filtro-do-cookie-csrf.md) |
| Operação protegida sem sessão, com token inválido ou vencido, ou de usuário inativo ou excluído | 401; se havia cookie, ele é apagado | RS-05, RS-06, RS-07, RS-09 |
| Operação protegida com token emitido antes da última troca ou redefinição de senha da conta | 401, com o cookie apagado ([trecho comum](transversal-cadeia-de-seguranca.md), diagrama 1) | RS-40 |
| 401 em qualquer chamada, com a pessoa logada | o `apiClient` avisa o `SessaoProvider` (`aoReceber401`), que esquece o usuário e leva ao login com "Sua sessão terminou por inatividade. Entre de novo para continuar." (com rascunho guardado, "Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou."); depois de entrar, a pessoa volta à tela de origem. O 401 do próprio login, o da recuperação da sessão (UC-05) e o de quem nunca entrou não mostram a mensagem. No envio de um formulário alterado, a ida ao login não abre "Sair sem salvar?", e o que foi preenchido (sem senhas) volta depois de entrar com a mesma conta, só em memória ([trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)). **Exceção (cenários da fatia 2):** a aprovação e a rejeição de organização não guardam rascunho; depois de entrar, o `ADMIN` volta à lista, recarregada, sem janela aberta ([UC-26](UC-26-aprovar-organizacao.md), [UC-27](UC-27-rejeitar-organizacao.md)) | RF-06 / CA-1, CA-7, CA-8; RF-04 / CA-8; RF-08 / CA-30; RS-07; RS-43 |
| Tela protegida aberta sem sessão | o `ProtectedRoute` leva ao login com `state.destino` e, desde a fatia 2, `state.telaProtegida`, e a `LoginPage` mostra "Entre para ver esta página."; desde a Fase 6, o mesmo estado leva `state.focarTitulo`, e o foco vai ao título principal da tela de login; depois de entrar, a pessoa vai para a tela pedida, conferida por `destinoSeguro`. Com sessão e perfil sem permissão, o `ProtectedRoute` mostra o título principal "Sem permissão", que recebe o foco (Fase 6), e, abaixo dele, "Esta página é de outro tipo de conta." com o link "Ir para a página inicial", que leva a `/` (`/gate` da Fase 6; antes, "Você não tem permissão para acessar esta página.") | RF-04 / CA-8, RF-06 / CA-6, CA-9, RS-43 |
| Tela de acesso aberta com sessão ativa (etapa acesso-e-ajuda) | a `RotaDeVisitante`, que envolve `/entrar`, `/cadastro`, `/cadastro/organizacao` e `/esqueci-minha-senha`, não desenha o formulário: navega, trocando a entrada do histórico, para `destinoSeguro(state.destino)` (sem destino, `/`), com o foco no título da tela de chegada; enquanto a sessão não é conhecida, mostra "Carregando..."; com `state.sessaoExpirada`, não desvia. Não chama a API. Está desenhado no [trecho comum, seção 5](transversal-cadeia-de-seguranca.md#5-telas-de-acesso-com-sessão-ativa), e no primeiro `alt` de UC-01, UC-02, UC-03 e UC-36. `/nova-senha` tem regra própria ([UC-37](UC-37-redefinir-senha.md)) | RF-04 / CA-13, CA-14; RF-01 / CA-23; RF-03 / CA-19; RF-29 / CA-15; RS-43; RS-10 |
| Campo de link, em qualquer formulário (fatia 2) | ao sair do campo e no envio, `completarLink` põe `https://` no texto sem `:`, sem espaço e com ponto e sem `@` no nome de servidor, e `validarLink` confere o resultado (o endereço com `@` antes da primeira `/` depois de `https://` é recusado na tela e no servidor, LK-4); o link recusado mostra a mensagem junto ao campo e não chega à API. O servidor não completa nada (`LinkValidoValidator`): 400 no campo do link, com "Endereços com http:// não são aceitos. Use um que comece com https://." para o que começa com `http://` e "Digite um endereço válido, como https://exemplo.org." para o resto. Está desenhado em [UC-02](UC-02-cadastrar-organizacao.md) e vale para UC-14, UC-15 e UC-17 | RS-21, RS-17, RF-03 / CA-3, RF-11 / CA-5 |
| Título da aba, em toda tela (fatia 2) | cada página define o seu, "Nome da tela · Tsugira", com o nome igual ao título principal, sem ponto final; a página inicial tem só "Tsugira"; o título nunca leva prefixo de erro, nem depois de um envio recusado (decisões do usuário em 2026-12-05; antes, "Tsugira — A reconstrução de uma sociedade mais justa." e o prefixo depois do envio recusado); tela sem título principal próprio tem "Carregando · Tsugira" ou "Em breve · Tsugira" (a "Sem permissão · Tsugira" passou a ter o título principal "Sem permissão" na Fase 6, com a mesma aba); o `index.html` tem `<title>Tsugira</title>`, que vale até o React carregar. Sem chamada de API e sem diagrama próprio: o contrato está em [`../classes.md`](../classes.md#componentes-reutilizáveis) | RNF-10 / CA-14 |
| Resposta de sucesso sem corpo (204, e o 200, o 201 e o 202 vazios) | o `apiClient` resolve com `undefined` | UC-07, UC-36, UC-39 |
| Resposta que não vem da API (publicação de teste): 502, 503 ou 504 sem `application/problem+json`, ou 2xx com corpo que não é JSON | o `apiClient` rejeita com `ErroApi`: no primeiro caso, "O serviço não respondeu. Aguarde um minuto e tente de novo."; no segundo, "Ocorreu um erro inesperado. Tente de novo mais tarde." ([trecho comum](transversal-cadeia-de-seguranca.md#4-resposta-que-não-vem-da-api)). Não é redesenhado em cada arquivo | RS-23; itens 1 e 12 de `cenarios/publicacao-de-teste.md` |
| Tela de lista | "Carregando..." enquanto a API não responde; a mensagem de lista vazia do requisito; com erro de rede ou 5xx, "Não foi possível carregar. Verifique sua conexão e tente de novo." e "Tentar de novo". Com mais de uma página, o `Pagination` ("Página 1 de 2", "Anterior", "Próxima"), que mantém os filtros. A página (`?pagina=`) e, na busca, os filtros ficam no endereço: voltar do navegador, recarregar ou abrir em outra aba mostra a mesma lista, e mudar um filtro volta à página 1. Está desenhado em UC-10 e vale para as demais listas; a primeira a seguir a regra é a de organizações do `ADMIN`, na fatia 2, com `status` e `pagina` no endereço ([UC-25](UC-25-listar-organizacoes.md)) | RNF-10 / CA-8, CA-12; RF-15 / CA-10; RF-08 / CA-32 |
| Formulário de cadastro ou de edição com campo alterado | "Cancelar", os links do menu e o "Sair" do menu abrem "Sair sem salvar? O que você preencheu será perdido."; com "Cancelar" e com os links, nenhuma das duas respostas chama a API. Com o "Sair" do menu ([UC-04](UC-04-sair.md)), a pergunta vem **antes** do pedido (desde os cenários da fatia 2, quem a abre é o `Navbar`, porque a navegação só acontece depois do 204): "Continuar preenchendo" não chama a API e mantém a sessão, e "Sair sem salvar" segue a saída, com `POST /api/auth/logout`. A ida forçada ao login por sessão vencida não abre a janela (RF-06 / CA-8) | RNF-10 / CA-7; RF-04 / CA-5 |
| Chamada sem resposta em 20 segundos, em toda tela (cenários da fatia 2) | o `apiClient` cancela a chamada (`AbortSignal.timeout(20000)`) e rejeita como a falha de rede, com `status` 0 e "Não foi possível conectar. Verifique sua internet e tente de novo."; a tela trata como trata a falha de rede: o botão sai de "carregando", o que foi preenchido continua e a lista mostra "Tentar de novo". O servidor pode ter concluído a operação: por isso as listas são pedidas de novo depois de uma decisão, e a repetição de uma aprovação responde 409 ([UC-26](UC-26-aprovar-organizacao.md)). Não é redesenhado em cada arquivo | RNF-10 / CA-16; RNF-09 / CA-2 |
| Depois de um erro ou de um sucesso | o foco vai para o primeiro campo com erro, para a mensagem ou para o título da nova tela; o sucesso passageiro (linha abaixo) não leva o foco. **Fase 6 (só apresentação):** nos formulários de RNF-10 / CA-21 (cadastro de cidadão, cadastro de organização, "Minha organização", oportunidade, "Trocar senha" em "Meus dados" e "Criar nova senha"), o envio com **dois ou mais** campos com erro, somando os da tela e os do `campos` do 400, leva o foco ao `ResumoDeErros`, no início do formulário, no lugar do primeiro campo; com um só, nada muda. Enquanto o resumo está na tela, ele lista todo campo cuja validação do envio falha agora (inclusive o erro que aparece ao sair de um campo) mais os erros do servidor ainda não corrigidos; quando chega a zero, some e só volta no próximo envio. A categoria, a inscrição, a denúncia, os dados de "Meus dados" (um só campo editável), o login, "Esqueci minha senha", a busca e as janelas (`Modal`) não têm resumo (lista e contagem revistas no `/gate` da Fase 6: antes, a lista incluía a categoria, a inscrição, a denúncia e os dados de "Meus dados"). Está citado em UC-01 e vale para os demais, sem redesenho; o contrato está em [`../classes.md`](../classes.md#componentes-reutilizáveis) | RNF-10 / CA-4, CA-21 |
| Sucesso passageiro, em toda tela (fatia 2) | "Você saiu da sua conta." (UC-04), "Dados atualizados." (UC-14), "Organização aprovada." (UC-26, depois de a janela de aprovação fechar) e "Organização rejeitada." (UC-27) aparecem num `Toast`: anunciado por leitor de tela (`aria-live="polite"`), sem receber o foco, com uma barra que diminui, fechado sozinho (a contagem pausa com o mouse em cima ou com o foco dentro dele) ou pelo botão "Fechar aviso"; com `prefers-reduced-motion: reduce`, a barra não anima e o aviso fecha do mesmo jeito. **Cenários da fatia 2 (só apresentação):** o tempo é calculado pelo texto, entre 3 e 6 segundos (eram sempre 5); o resultado de navegação ("Você saiu da sua conta.") vai no contêiner abaixo do cabeçalho, e o resultado de uma ação numa lista ou num formulário é renderizado no lugar, junto da ação; "Dados enviados para nova análise." (UC-14) deixou de ser passageiro e é aviso fixo, com o foco. **Fase 6 (só apresentação):** abaixo de 768 px, o aviso do topo não cobre o título principal nem um controle (a página abre espaço para ele, e o espaço sai quando ele fecha), e, em qualquer largura, a contagem pausa também ao toque no aviso, com o dedo ou a caneta (o clique do mouse não pausa por esse caminho). Erros, avisos que exigem ação e as mensagens do login depois do cadastro continuam no `Alert`. Sem chamada de API e sem diagrama próprio: aparece na última mensagem dos quatro diagramas, e o contrato está em [`../classes.md`](../classes.md#componentes-reutilizáveis) | RNF-10 / CA-15, CA-4; RF-04 / CA-5 |
| Formulário de cadastro ou de edição, ao sair de um campo com algo digitado | a página valida só esse campo com a **mesma função do envio** (no cadastro de cidadão, `validarCadastro(valores)[campo]`; a data, `validarData(dia, mes, ano)`) e mostra a mensagem junto a ele, como erro do campo, com o ícone dos avisos; campo vazio ao sair não mostra nada; com a mensagem na tela, cada mudança recalcula e mostra a próxima ou nenhuma. Não chama a API. O login, a busca, "Esqueci minha senha" e "Criar nova senha" validam só no envio | RNF-10 / CA-13 |
| Datas e valores de lista fixa, em qualquer tela | datas em "31/12/2026" e "05/01/2027 às 14:00"; valores de enumeração com o texto de tela, nunca com o código. A API continua recebendo e devolvendo os códigos e as datas no formato ISO | RNF-10 / CA-5, CA-6 |
| Operação pública com cookie de sessão inválido | o cookie é ignorado e a operação responde normalmente | RS-09, [ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md) |
| Formulário com erro que a tela já consegue ver | a mensagem aparece junto ao campo e a API não é chamada | RS-17 |
| Envio de formulário à API, do acionamento até a resposta | o botão de envio é o `Button` com `carregando` (`disabled` e `aria-busy="true"`): um segundo acionamento não faz outra chamada. Quando a resposta chega, de sucesso ou de erro, `carregando` volta a falso. Está desenhado em UC-01 e UC-03 e vale para os demais formulários | RNF-09 / CA-2 |
| Campo de senha, em qualquer formulário | `Input` com `type="password"`, que traz o botão "Mostrar senha" e "Ocultar senha"; acioná-lo não envia o formulário nem chama a API. O mesmo `Input` cancela copiar e recortar, com a senha oculta ou à mostra, e deixa colar, salvo nos campos de confirmação, que recebem `confirmacao` e cancelam colar com o aviso "Digite a senha de novo para confirmar." (PR de senhas, revisto no teste do usuário). O aviso imediato (`avisoDaSenha`: caractere fora do conjunto ou mais de 72 caracteres) vale em todo campo de senha; a lista de regras, o medidor e o motivo, só onde a senha é definida ([UC-01](UC-01-cadastrar-cidadao.md), diagrama 2), com a consulta de senha vazada do `useConsultaDeVazamento`, na pausa de 500 ms e ao sair do campo, e o balão do `FormField` (diagrama 3) | RNF-09 / CA-1, CA-5; RS-02, RS-46, RS-47 |
| Campo obrigatório, em qualquer formulário | `FormField` com `obrigatorio`; campo opcional, como o `link` da organização, não leva a indicação | RNF-09 / CA-3 |
| Corpo malformado, parâmetro de tipo errado ou parâmetro obrigatório ausente | 400 no formato padrão. **Fase 7:** o valor do corpo que o leitor de JSON não converte no tipo do campo, quando ele diz o caminho (`"2026-02-30"` numa data, `"trinta"` em `vagas`), responde 400 com `campos` na chave do caminho (`dataNascimento`, `responsavel.dataNascimento`, `inicio`, `vagas`) e "Valor inválido."; sem caminho, o formato padrão de sempre ([trecho comum, seção 6](transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)) | RS-23; RNF-03 / CA-1 |
| `page` acima de 42 949 672 em qualquer listagem paginada (Fase 7) | 400 com `campos.page` e "Valor inválido.", pelo `PaginaInterceptor`, depois da cadeia de segurança e antes do controller e do banco; `page=1000` continua 200 com a lista vazia ([trecho comum, seção 6](transversal-cadeia-de-seguranca.md#6-erros-de-toda-operação-corpo-ilegível-página-absurda-e-erro-inesperado)) | RNF-03 / CA-2; RS-26 |
| Erro inesperado | 500 com "Ocorreu um erro inesperado. Tente de novo mais tarde." **Fase 7:** a linha de log tem a classe da exceção, o método e o padrão da rota, nunca o caminho recebido nem a consulta | RS-23, RS-33 |
| Toda resposta | `application/problem+json` nos erros; cabeçalhos de segurança padrão | RS-23, RS-25 |

Nos casos de uso protegidos, os fluxos 401 e 403 de perfil são desenhados mesmo assim, porque
todo requisito de autorização precisa aparecer no diagrama do caso de uso.

## Índice

| UC | Arquivo | Endpoint | Perfil |
|---|---|---|---|
| — | [`transversal-cadeia-de-seguranca.md`](transversal-cadeia-de-seguranca.md) | todos | — |
| UC-01 | [`UC-01-cadastrar-cidadao.md`](UC-01-cadastrar-cidadao.md) | `POST /api/usuarios`; `POST /api/auth/senha/vazamento` (diagrama 3, também chamado de UC-02, UC-07 e UC-37) | público |
| UC-02 | [`UC-02-cadastrar-organizacao.md`](UC-02-cadastrar-organizacao.md) | `POST /api/organizacoes` | público |
| UC-03 | [`UC-03-entrar.md`](UC-03-entrar.md) | `POST /api/auth/login` | público |
| UC-04 | [`UC-04-sair.md`](UC-04-sair.md) | `POST /api/auth/logout` | público |
| UC-05 | [`UC-05-consultar-proprios-dados.md`](UC-05-consultar-proprios-dados.md) | `GET /api/usuarios/eu` | qualquer perfil |
| UC-06 | [`UC-06-editar-proprios-dados.md`](UC-06-editar-proprios-dados.md) | `PUT /api/usuarios/eu` | qualquer perfil |
| UC-07 | [`UC-07-trocar-senha.md`](UC-07-trocar-senha.md) | `PUT /api/usuarios/eu/senha` | qualquer perfil |
| UC-08 | [`UC-08-excluir-conta.md`](UC-08-excluir-conta.md) | `POST /api/usuarios/eu/exclusao` | `CIDADAO`, `ORGANIZACAO` |
| UC-09 | [`UC-09-listar-categorias.md`](UC-09-listar-categorias.md) | `GET /api/categorias` | público |
| UC-10 | [`UC-10-buscar-oportunidades.md`](UC-10-buscar-oportunidades.md) | `GET /api/oportunidades` | público |
| UC-11 | [`UC-11-ver-detalhe-da-oportunidade.md`](UC-11-ver-detalhe-da-oportunidade.md) | `GET /api/oportunidades/{id}` | público |
| UC-12 | [`UC-12-ver-indicadores.md`](UC-12-ver-indicadores.md) | `GET /api/indicadores` | público |
| UC-13 | [`UC-13-consultar-perfil-da-organizacao.md`](UC-13-consultar-perfil-da-organizacao.md) | `GET /api/organizacoes/minha` | `ORGANIZACAO` |
| UC-14 | [`UC-14-editar-perfil-da-organizacao.md`](UC-14-editar-perfil-da-organizacao.md) | `PUT /api/organizacoes/minha` | `ORGANIZACAO` |
| UC-15 | [`UC-15-criar-oportunidade.md`](UC-15-criar-oportunidade.md) | `POST /api/oportunidades` | `ORGANIZACAO` |
| UC-16 | [`UC-16-listar-minhas-oportunidades.md`](UC-16-listar-minhas-oportunidades.md) | `GET /api/organizacoes/minha/oportunidades` | `ORGANIZACAO` |
| UC-17 | [`UC-17-editar-oportunidade.md`](UC-17-editar-oportunidade.md) | `PUT /api/oportunidades/{id}` | `ORGANIZACAO` |
| UC-18 | [`UC-18-remover-oportunidade.md`](UC-18-remover-oportunidade.md) | `POST /api/oportunidades/{id}/remocao` (fatia 4; antes, `DELETE /api/oportunidades/{id}`) | `ORGANIZACAO`, `ADMIN` |
| UC-19 | [`UC-19-listar-inscricoes-da-oportunidade.md`](UC-19-listar-inscricoes-da-oportunidade.md) | `GET /api/inscricoes?oportunidadeId=` | `ORGANIZACAO` |
| UC-20 | [`UC-20-alterar-status-da-inscricao.md`](UC-20-alterar-status-da-inscricao.md) | `PUT /api/inscricoes/{id}/status` | `ORGANIZACAO` |
| UC-21 | [`UC-21-inscrever-se.md`](UC-21-inscrever-se.md) | `POST /api/inscricoes` | `CIDADAO` |
| UC-22 | [`UC-22-listar-minhas-inscricoes.md`](UC-22-listar-minhas-inscricoes.md) | `GET /api/inscricoes/minhas` | `CIDADAO` |
| UC-23 | [`UC-23-editar-mensagem-da-inscricao.md`](UC-23-editar-mensagem-da-inscricao.md) | `PUT /api/inscricoes/{id}` | `CIDADAO` |
| UC-24 | [`UC-24-cancelar-inscricao.md`](UC-24-cancelar-inscricao.md) | `DELETE /api/inscricoes/{id}` | `CIDADAO` |
| UC-25 | [`UC-25-listar-organizacoes.md`](UC-25-listar-organizacoes.md) | `GET /api/organizacoes` | `ADMIN` |
| UC-26 | [`UC-26-aprovar-organizacao.md`](UC-26-aprovar-organizacao.md) | `POST /api/organizacoes/{id}/aprovacao` | `ADMIN` |
| UC-27 | [`UC-27-rejeitar-organizacao.md`](UC-27-rejeitar-organizacao.md) | `POST /api/organizacoes/{id}/rejeicao` | `ADMIN` |
| UC-28 | [`UC-28-criar-categoria.md`](UC-28-criar-categoria.md) | `POST /api/categorias` | `ADMIN` |
| UC-29 | [`UC-29-editar-categoria.md`](UC-29-editar-categoria.md) | `PUT /api/categorias/{id}` | `ADMIN` |
| UC-30 | [`UC-30-remover-categoria.md`](UC-30-remover-categoria.md) | `POST /api/categorias/{id}/remocao` | `ADMIN` |
| UC-31 | [`UC-31-listar-usuarios.md`](UC-31-listar-usuarios.md) | `POST /api/usuarios/busca` (desde a publicação de teste; antes, `GET /api/usuarios`) | `ADMIN` |
| UC-32 | [`UC-32-desativar-ou-reativar-usuario.md`](UC-32-desativar-ou-reativar-usuario.md) | `PUT /api/usuarios/{id}/situacao` | `ADMIN` |
| UC-33 | [`UC-33-criar-admin-na-inicializacao.md`](UC-33-criar-admin-na-inicializacao.md) | nenhum (inicialização) | — |
| UC-34 | [`UC-34-carregar-dados-de-demonstracao.md`](UC-34-carregar-dados-de-demonstracao.md) | nenhum (inicialização) | — |
| UC-35 | [`UC-35-consultar-sobre-o-nome.md`](UC-35-consultar-sobre-o-nome.md) | nenhum (só frontend) | público |
| UC-36 | [`UC-36-pedir-redefinicao-de-senha.md`](UC-36-pedir-redefinicao-de-senha.md) | `POST /api/auth/senha/pedido` | público |
| UC-37 | [`UC-37-redefinir-senha.md`](UC-37-redefinir-senha.md) | `POST /api/auth/senha/redefinicao` | público |
| UC-38 | [`UC-38-consultar-como-funciona.md`](UC-38-consultar-como-funciona.md) | nenhum (só frontend) | público |
| UC-39 (desejável) | [`UC-39-denunciar-oportunidade.md`](UC-39-denunciar-oportunidade.md) | `POST /api/denuncias`; `GET /api/denuncias/minha` | `CIDADAO` |
| UC-40 (desejável) | [`UC-40-listar-denuncias.md`](UC-40-listar-denuncias.md) | `GET /api/denuncias` | `ADMIN` |
| UC-41 (desejável) | [`UC-41-decidir-denuncia.md`](UC-41-decidir-denuncia.md) | `PUT /api/denuncias/{id}/situacao` | `ADMIN` |
| UC-42 | [`UC-42-consultar-ajuda.md`](UC-42-consultar-ajuda.md) | nenhum (só frontend) | público |
| UC-43 (fatia 2) | [`UC-43-consultar-historico-de-decisoes.md`](UC-43-consultar-historico-de-decisoes.md) | `GET /api/organizacoes/{id}/decisoes` | `ADMIN` |
| UC-44 (fatia 2) | [`UC-44-consultar-analise-da-organizacao.md`](UC-44-consultar-analise-da-organizacao.md) | `GET /api/organizacoes/{id}/analise` | `ADMIN` |

UC-35, UC-38 e UC-42 são páginas sem chamada própria à API: o diagrama deles só tem participantes
do frontend, sem controller, service, repository nem `MySQL`. Desde a etapa acesso-e-ajuda, a
`AjudaPage` (UC-42) e a `ComoFuncionaPage` (UC-38) leem a sessão que o `SessaoProvider` já tem,
para escolher o que mostrar; continuam sem endpoint.

São 44 casos de uso e **37 endpoints** nas fatias (os 32 anteriores, os dois da redefinição de
senha, desde o PR de senhas, o da consulta de senha vazada e, desde a fatia 2, o do histórico de
decisões e o da consulta de análise da organização; o das sugestões de cidade, que fazia 38, saiu
na [busca ampliada](#busca-ampliada)), 41 com os quatro do RF-31, que é desejável. O RF-32 não tem
endpoint. A lista final, com o requisito, a fatia de
construção e a rota do contrato OpenAPI (`GET /v3/api-docs`), está em
[`../../05-arquitetura.md`](../../05-arquitetura.md#endpoints).

## O que o planejamento das lacunas mudou

PR de planejamento das lacunas, 2026-12-02, só documentos. A coluna "Onde" é o PR ou a fatia que
implementa.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-01`](UC-01-cadastrar-cidadao.md) | "Confirmar senha" só na tela; depois do 201, login com o e-mail preenchido, sem sessão; data de nascimento em três campos; mensagem nova de senha longa | RF-01 / CA-7, CA-9 a CA-14 | PR de senhas; PR 4; fatia 6 |
| [`UC-03`](UC-03-entrar.md) | mensagem nova do 401; volta à tela de origem com `destinoSeguro`; mensagens e e-mail vindos do estado da navegação; links novos | RF-04 / CA-2, CA-7, CA-8; RS-43 | PR 4 |
| [`UC-04`](UC-04-sair.md) | "Você saiu da sua conta." | RF-04 / CA-5 | PR 4 |
| [`UC-07`](UC-07-trocar-senha.md) | "Confirmar nova senha" só na tela; grava o corte de sessões; 200 com cookie novo no lugar de 204 | RF-05 / CA-7, CA-8; RS-40 | fatia 6 |
| [`UC-02`](UC-02-cadastrar-organizacao.md) | "Confirmar senha" só na tela; data em três campos; depois do 201, login com a mensagem e o e-mail do responsável, sem sessão; e-mail conferido | RF-03 / CA-7 a CA-10 | fatia 2; fatia 6 |
| [`UC-08`](UC-08-excluir-conta.md) | apaga o pedido de redefinição pendente; com o RF-31, anonimiza as denúncias do cidadão (`usuario_id` e `comentario` nulos, sem apagar a denúncia, bloco `opt`); a exclusão da conta da organização não muda denúncia (RS-45) | RS-37, RS-32, RS-45, RF-31 / CA-7, CA-13, P-16 | fatia 6; o RF-31, depois dela |
| [`UC-13`](UC-13-consultar-perfil-da-organizacao.md) | aviso de organização pendente ou rejeitada; a `OportunidadeFormPage` usa a mesma chamada | RF-11 / CA-9 | fatias 2 e 4 |
| [`UC-16`](UC-16-listar-minhas-oportunidades.md) e [`UC-25`](UC-25-listar-organizacoes.md) | paginação de 20, estados de lista e datas; no UC-25, as duas mensagens de lista vazia (sem filtro e com filtro de status) | RNF-10 / CA-5, CA-6, CA-8, CA-12; RF-08 / CA-10, CA-11 | UC-25, fatia 2; UC-16, fatia 4 |
| [`UC-18`](UC-18-remover-oportunidade.md) | com o RF-31, a remoção **pelo `ADMIN`** fecha as denúncias pendentes como `RETIRADA` (blocos `opt`); a remoção pela organização não muda denúncia (RS-45); `remover(id, usuarioId)` lê o relógio uma única vez e passa o instante a `remover(id, usuarioId, instante)`, o mesmo que o UC-41 chama com o instante da decisão | RF-31 / CA-7, CA-10, RS-45 | depois da fatia 6 |
| [`UC-27`](UC-27-rejeitar-organizacao.md) | confirmação antes de rejeitar organização aprovada | RF-08 / CA-9 | fatia 2 |
| [`UC-32`](UC-32-desativar-ou-reativar-usuario.md) | confirmação antes de desativar | RF-25 / CA-7 | fatia 6 |
| [`UC-10`](UC-10-buscar-oportunidades.md) | local e início no cartão; paginação; "Limpar filtros"; diagrama novo das sugestões de cidade, com endpoint novo | RF-15 / CA-6, CA-8, CA-9; RNF-10 / CA-12 | fatia 4 |
| [`UC-11`](UC-11-ver-detalhe-da-oportunidade.md) | local e início; volta ao detalhe depois do login; próximo passo da inscrição; botão de denúncia | RF-16 / CA-1, RF-19 / CA-10, RF-31 | fatias 4 e 5 |
| [`UC-15`](UC-15-criar-oportunidade.md) e [`UC-17`](UC-17-editar-oportunidade.md) | `local` e `inicio`; início no passado recusado só na publicação | RF-11 / CA-7 a CA-9, RF-13, P-15 | fatia 4 |
| [`UC-22`](UC-22-listar-minhas-inscricoes.md) | início, local e modalidade da oportunidade na resposta | RF-20 / CA-5 | fatia 5 |
| [`transversal`](transversal-cadeia-de-seguranca.md) | ramo do corte de sessões; três pares públicos novos; seção 3, sessão expirada no frontend | RS-40, RS-09, RF-06 / CA-7, RS-43 | PR 4; fatias 4 e 6 |
| UC-36 a UC-41 | arquivos novos | RF-29, RF-30, RF-31 | fatia 6; UC-39 a UC-41, depois dela |

UC-41 se chamava "Descartar denúncia" (`DELETE /api/denuncias/{id}`, que apagava a linha). A
decisão do usuário de 2026-12-02 (RF-31 / CA-7 a CA-12) o trocou por "Decidir denúncia": arquivar
ou retirar a oportunidade do ar, com a decisão registrada, em `PUT /api/denuncias/{id}/situacao`.
O total de endpoints não muda. Com o RS-44 (PL-10), a decisão passou a ser gravada por
`DenunciaRepository.decidirSePendente`, atualização condicional que só muda a denúncia ainda
`PENDENTE` (0 linhas responde 409), antes do `OportunidadeService.remover` na retirada; o service
não grava mais a decisão com `save` da entidade lida. Com a anonimização (P-16, RF-31 / CA-13), o
UC-08 troca `DenunciaRepository.deleteByUsuarioId` por `anonimizarDoUsuario`, e o UC-25 ganhou as
mensagens de lista vazia de RF-08 / CA-10 e CA-11.

Nos diagramas alterados, a chamada à API e as respostas continuam as de antes, salvo UC-07 (200
com cookie) e UC-41; o que muda é o percurso da tela (janela de confirmação, mensagem no login) ou,
nos blocos `opt` do RF-31, uma chamada de repositório que só existe se ele for construído.

Os critérios do RNF-10 que não chamam a API (menu por perfil, cabeçalho estável, página não
encontrada, foco, formato de data, textos de lista fixa, "Cancelar", estados de lista, atributos
dos campos, ponto final nas dicas e ícone do calendário) **não têm diagrama de sequência**: não há
mensagem entre camadas a desenhar. Estão na tabela acima, em
[`../classes.md`](../classes.md#componentes-reutilizáveis) e na
[matriz](../../06-rastreabilidade.md), com o teste de cada um.

## Correções do portão de qualidade

Mesmo PR, 2026-12-02, depois da revisão do portão de qualidade. Só documentos.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-42`](UC-42-consultar-ajuda.md) | arquivo novo: página "Ajuda", estática, com `CONTATO_EMAIL` lido no build e texto de reserva sem a variável | RF-32 / CA-1 a CA-3, RS-27 | PR 4 |
| [`UC-01`](UC-01-cadastrar-cidadao.md), [`UC-02`](UC-02-cadastrar-organizacao.md) e [`UC-07`](UC-07-trocar-senha.md) | momento da conferência de "Confirmar senha" (ao sair do campo ou no mesmo tamanho, `aria-live="polite"`); mensagem do ano com 2 números; frase do e-mail conferido com o link "Ajuda"; dica da nova senha da mesma fonte; rascunho na sessão vencida em "Meus dados" | RF-01 / CA-12 a CA-14, RF-03 / CA-8, CA-10, RF-05 / CA-7, RF-06 / CA-8 | PR de senhas; PR 4; fatias 2 e 6 |
| [`UC-03`](UC-03-entrar.md) | destino do endereço ignorado; link "Esqueci minha senha" junto do bloqueio e levando o e-mail digitado; rascunho mantido depois de entrar | RS-43, RF-04 / CA-6, RF-29 / CA-9, RF-06 / CA-8 | PR 4; fatia 6 |
| [`UC-06`](UC-06-editar-proprios-dados.md) | rascunho na sessão vencida | RF-06 / CA-8 | fatia 6 |
| [`UC-08`](UC-08-excluir-conta.md) e [`UC-18`](UC-18-remover-oportunidade.md) | sai `arquivarPendentesDaOrganizacao`; organização não grava em denúncia | RS-45, RF-31 / CA-7 | depois da fatia 6 |
| [`UC-10`](UC-10-buscar-oportunidades.md); [`UC-16`](UC-16-listar-minhas-oportunidades.md), [`UC-19`](UC-19-listar-inscricoes-da-oportunidade.md), [`UC-22`](UC-22-listar-minhas-inscricoes.md), [`UC-25`](UC-25-listar-organizacoes.md), [`UC-31`](UC-31-listar-usuarios.md), [`UC-40`](UC-40-listar-denuncias.md) | filtros e página no endereço; mudar filtro volta à página 1; no UC-10, a cidade aplicada só pela pessoa (também ao escolher categoria ou público) e a página além da última pela leitura normal do endereço, sem chamada a mais; no UC-22, o próximo passo da inscrição recusada | RF-15 / CA-10, CA-11, RNF-10 / CA-12, RF-20 / CA-6 | fatias 4, 5 e 6; RF-31 |
| [`UC-11`](UC-11-ver-detalhe-da-oportunidade.md) e [`UC-39`](UC-39-denunciar-oportunidade.md) | consulta "já denunciou" (`GET /api/denuncias/minha`, diagrama 2 do UC-39) e o aviso no lugar do botão | RF-31 / CA-2 | depois da fatia 6 |
| [`UC-13`](UC-13-consultar-perfil-da-organizacao.md) e [`UC-15`](UC-15-criar-oportunidade.md) | textos novos do aviso de organização pendente ou rejeitada, com o link "Ajuda" e o link "Minha organização"; rascunho na sessão vencida | RF-11 / CA-9, RF-06 / CA-8 | fatias 2 e 4 |
| [`UC-34`](UC-34-carregar-dados-de-demonstracao.md) | contas em `example.com`, que convivem com SMTP (ADR-041 tirou a trava da PL-13) | RS-29 | fatia 6 |
| [`UC-36`](UC-36-pedir-redefinicao-de-senha.md) e [`UC-37`](UC-37-redefinir-senha.md) | envio fora da requisição, em executor de 2 threads e fila de 100 com descarte; textos das telas "Esqueci minha senha" e "Criar nova senha"; tela aberta sem token | RS-36, RF-29 / CA-2, CA-9, CA-10 | fatia 6 |
| [`UC-38`](UC-38-consultar-como-funciona.md) | link "Como funciona" no conteúdo da página inicial; **removido** nos ajustes de interface (decisão do usuário em 2026-12-05): o link fica só no rodapé | RF-30 / CA-4 (removido) | fatia 6; removido nos ajustes de interface |
| [`UC-40`](UC-40-listar-denuncias.md) e [`UC-41`](UC-41-decidir-denuncia.md) | denúncia de oportunidade que a organização tirou do ar continua pendente, com a observação (nunca nas `RETIRADA`); retirar responde 409, arquivar responde 200; texto da janela com o título; instante único só nas denúncias; depois do 409 de denúncia já analisada, "A lista foi atualizada." só depois do 200 da nova leitura | RF-31 / CA-7, CA-10, CA-11, CA-14, RS-45, RNF-10 / CA-8 | depois da fatia 6 |
| [`transversal`](transversal-cadeia-de-seguranca.md) | rascunho na sessão vencida (`guardarRascunho`, `retomarRascunho`, `temRascunho` para a mensagem do login com rascunho, e o descarte no `entrar` quando entra outra conta); a ida forçada ao login não abre "Sair sem salvar?"; destino do endereço ignorado; `SessaoProvider`, `Navbar` e `Footer` no elemento de layout da rota raiz, dentro do `RouterProvider` | RF-06 / CA-7, CA-8, RS-07, RS-43 | PR 4 |

## O que o PR de senhas mudou

PR de senhas, 2026-12-02, documentos (RS-01, RS-02, RS-03, RS-17, RS-29, RS-32 revistos; RS-46 e
RS-47 novos; ADR-013 revisto; ADR-031 a ADR-033). Nenhum endpoint entrou ou saiu. A coluna "Onde"
é o PR ou a fatia que implementa.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-01`](UC-01-cadastrar-cidadao.md) | diagrama 1: mensagens da senha na ordem do RS-02, com a composição de quatro classes (maiúscula, minúscula, número e símbolo), "As senhas ainda não são iguais.", BCrypt de custo 12; diagrama 2, novo: lista de regras e medidor (`RegrasDaSenha`, com `import()` dinâmico), aviso de caractere (`avisoDeCaractere`, prop `aviso` do `FormField`), conferência de "Confirmar senha" (`avisoDaConfirmacao`), copiar e recortar cancelados no `Input`, nenhuma requisição ao digitar; seção do aviso de senha vazada, com a decisão adiada para a fatia 6 | RF-01 / CA-7, CA-9, CA-12, CA-15 a CA-19; RNF-09 / CA-5; RS-01, RS-02, RS-46, RS-47 | PR de senhas; a senha vazada, na fatia 6 |
| [`UC-02`](UC-02-cadastrar-organizacao.md) | as mesmas peças do UC-01 para o responsável; 400 de `campos.responsavel.senha` | RF-03 / CA-8; RS-02, RS-46 | fatia 2; a senha vazada, na 6 |
| [`UC-03`](UC-03-entrar.md) | aviso de caractere na tela, sem chamar a API nem contar tentativa; pela API, o ramo da senha acima de 72 bytes passa a "caractere fora do conjunto ou mais de 72 caracteres", por `SenhaValidaValidator.conferivel`, com o 401 genérico e a falha contada; senha antiga sem maiúscula ou sem símbolo entra; `state.aviso` depois da redefinição | RF-04 / CA-9, CA-10; RF-29 / CA-12; RS-02, RS-03, RS-46 | PR de senhas; `state.aviso`, na fatia 6 |
| [`UC-07`](UC-07-trocar-senha.md) | "Nova senha" com as peças do UC-01; "Senha atual" só com o aviso de caractere; aviso de senha igual à atual, calculado na tela; ramo da senha atual por `conferivel` | RF-05 / CA-7, CA-9, CA-10; RS-02, RS-32, RS-46, RS-47 | fatia 6 |
| [`UC-08`](UC-08-excluir-conta.md) | aviso de caractere na senha atual, que impede a janela e a chamada; ramo da senha atual por `conferivel` | RF-27 / CA-8; RS-02, RS-32, RS-46 | fatia 6 |
| [`UC-37`](UC-37-redefinir-senha.md) | "Nova senha" com as peças do UC-01; comparação com o hash gravado só depois de `consumir` devolver 1; resposta 200 com `RedefinicaoSenhaResponse` (`senhaIgualAnterior`) no lugar de 200 sem corpo; `state.aviso` no login | RF-29 / CA-6, CA-11, CA-12; RS-47 | fatia 6 |

A chamada e os status da API continuam os de antes, salvo o corpo do 200 da redefinição (UC-37).

Teste do PR de senhas pelo usuário, 2026-12-02 (RF-01 / CA-9, CA-12, CA-15 a CA-20, RF-04 / CA-9,
RNF-09 / CA-5; RS-02, RS-08, RS-09, RS-33, RS-46, RS-47 revistos; ADR-032 e ADR-033 revistos; PS-9
a PS-15). Entrou um endpoint, `POST /api/auth/senha/vazamento`, público (13º par do RS-09).

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-01`](UC-01-cadastrar-cidadao.md) | diagrama 2: sem dica, `avisoDaSenha` (caractere e mais de 72 caracteres), barra de 3 segmentos com o texto ao lado na escala 0 a 2, 3 e 4, quatro pacotes, palavras do pt-br sem acento, `dadosPessoais(nome, email)`, `motivoDaForca`, avisos com ícone e cor, "As senhas são iguais." com `sucesso`, colar bloqueado só em "Confirmar senha" (`confirmacao`); diagrama 3, novo: a consulta de senha vazada pelo backend ao sair de "Senha" (`AuthController.consultarVazamento`, `VazamentoSenhaService.consultarVazamento`, Pwned Passwords com prefixo de 5 caracteres e `Add-Padding: true`, 403 sem CSRF, 400 fora da regra, falha vira `vazada` falso, descarte da resposta de senha antiga); a seção do ponto em aberto saiu | RF-01 / CA-9, CA-12, CA-15 a CA-20; RNF-09 / CA-5; RS-02, RS-08, RS-09, RS-33, RS-46, RS-47 | PR de senhas |
| [`UC-02`](UC-02-cadastrar-organizacao.md) | as mesmas peças revistas do UC-01; a consulta de senha vazada passa da fatia 6 para a 2 | RF-03 / CA-8; RS-46, RS-47 | fatia 2 |
| [`UC-03`](UC-03-entrar.md) | `avisoDaSenha` no lugar de `avisoDeCaractere`: aviso imediato também da senha acima de 72 caracteres, que impede o envio; colar continua permitido | RF-04 / CA-9; RS-02, RS-46 | PR de senhas |
| [`UC-07`](UC-07-trocar-senha.md) | sem dica; `avisoDaSenha` nos dois campos; `dadosPessoais` com o nome e o e-mail da conta; `confirmacao` e `sucesso` em "Confirmar nova senha"; a consulta de senha vazada ao sair de "Nova senha" | RF-05 / CA-7, CA-9, CA-10; RS-46, RS-47 | fatia 6 |
| [`UC-08`](UC-08-excluir-conta.md) | `avisoDaSenha` na senha atual, com o aviso de senha longa | RF-27 / CA-8; RS-02 | fatia 6 |
| [`UC-37`](UC-37-redefinir-senha.md) | sem dica; `avisoDaSenha`; o medidor sem dados pessoais; `confirmacao` e `sucesso`; a consulta de senha vazada ao sair de "Nova senha", sem o token | RF-29 / CA-10 a CA-12; RS-46, RS-47 | fatia 6 |

Consulta na pausa, 2026-12-02, decisão do usuário no mesmo PR (RF-01 / CA-19 e CA-20, RF-05 /
CA-10, RF-29 / CA-12; RS-46 e RS-47 revistos; RR-20 revisto, RR-21 novo; ADR-033 revisto; PS-16).
Nenhum endpoint entrou ou saiu, e o backend não mudou.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-01`](UC-01-cadastrar-cidadao.md) | diagrama 3: participante novo, o hook `useConsultaDeVazamento`, entre a página e o `apiClient`, com o temporizador de 500 ms (`setTimeout` e `clearTimeout`), a saída do campo (`consultarAoSair`), o mapa senha → vazada e os ramos "fora da regra", "senha já no mapa", "resposta antiga" e "tela desmontada"; o balão pela prop `balao` do `FormField` e o motivo oculto pela prop `vazada` do `RegrasDaSenha`; diagrama 2: o hook a cada alteração e o motivo só sem o balão; tabela "Na tela" com quatro linhas da senha vazada | RF-01 / CA-19, CA-20; RS-46, RS-47 | PR de senhas |
| [`UC-02`](UC-02-cadastrar-organizacao.md) | o mesmo hook e o mesmo balão; digitar a senha só faz a consulta depois da pausa | RF-03 (RF-01 / CA-19, CA-20); RS-46, RS-47 | fatia 2 |
| [`UC-07`](UC-07-trocar-senha.md) | o hook em "Nova senha", com o participante novo no diagrama; o balão abaixo de "Nova senha", abaixo do aviso de senha igual à atual quando os dois aparecem | RF-05 / CA-10; RS-46, RS-47 | fatia 6 |
| [`UC-37`](UC-37-redefinir-senha.md) | o hook em "Nova senha", com o participante novo no diagrama, sem o token; o balão | RF-29 / CA-12; RS-46, RS-47 | fatia 6 |

Falha da consulta, 2026-12-02, decisão do usuário no mesmo PR (RF-01 / CA-19, RF-05 / CA-10, RF-29
/ CA-12; RS-47 revisto; PS-17). Nenhum endpoint entrou ou saiu; o 40 ganhou a resposta 503 com o
serviço externo fora do ar, no lugar de 200 com `vazada` falso.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-01`](UC-01-cadastrar-cidadao.md) | diagrama 3: com o Pwned Passwords fora do ar, `VazamentoSenhaService.consultarVazamento` lança `ConsultaDeVazamentoIndisponivelException` e a resposta é 503 pelo `ApiExceptionHandler`, com detalhe fixo; o 200 sai de cada ramo de sucesso; o mapa único dá lugar a `resultados` (só respostas 200), `tentativas` e `pendentes`; ramos novos "consulta pendente da mesma senha" (sem chamada), "duas tentativas com falha" (sem chamada) e, na volta, "falha da consulta" (sem resultado, uma nova tentativa permitida); saem os ramos em que a falha ficava no mapa como não vazada; tabela de respostas com o 503; tabela "Na tela" com a linha "nova tentativa depois de falha" | RF-01 / CA-19; RS-33, RS-47 | PR de senhas |
| [`UC-02`](UC-02-cadastrar-organizacao.md), [`UC-07`](UC-07-trocar-senha.md), [`UC-37`](UC-37-redefinir-senha.md) | o mesmo hook, com a condição de consulta nova e a nova tentativa depois de falha, inclusive o 503 | RF-03, RF-05 / CA-10, RF-29 / CA-12; RS-47 | fatia 2; fatia 6 |

## O que o PR 4 mudou

Base de usabilidade, 2026-12-02 (RNF-10; RF-01 / CA-10, CA-11, CA-13 a CA-15; RF-04 / CA-2, CA-5,
CA-7, CA-8; RF-06 / CA-7, CA-8; RF-32; decisões (a) e (b) do usuário). Nenhum endpoint entrou ou
saiu, e nenhuma resposta da API mudou.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-01`](UC-01-cadastrar-cidadao.md) | diagrama 1: data pelo `CampoDataDeNascimento` e `montarData(dia, mes, ano)` no corpo; nome aparado na tela e em `criarUsuario`, com o ramo novo 400 `campos.nome`; foco no primeiro campo com erro ou na mensagem; depois do 201, `navigate("/entrar", { state })`; diagrama 2: "Não atendido" no item de caracteres; tabelas "Na tela" com `AvisoDeSaida`, nome aparado e o e-mail conferido no PR 4. **Portão de qualidade:** `criarUsuario` apara também o espaço não separável (U+00A0), e o nome só com ele cai no mesmo 400; "Dia", "Mês" e "Ano" só com algarismos (até 2, 2 e 4); "Cancelar" vai para `/` sem tela anterior no app (`location.key === 'default'`). **Ajustes do usuário:** diagrama 1 com três blocos `opt` (sair de "Nome" ou "E-mail" com `sairDoCampo`; sair do grupo da data com `sairDaData` e `validarData`; recálculo a cada mudança em `alterar` e `alterarData`); avanço do foco com seleção, `Backspace`, data inteira colada em vários formatos, mensagem por parte vazia e destaque só nos vazios na tabela "Na tela"; linha nova "Validação ao sair do campo" (RNF-10 / CA-13) | RF-01 / CA-11, CA-13 a CA-15, CA-21, RNF-10 / CA-4, CA-7; decisão (b) | PR 4 |
| [`UC-03`, `UC-04`](UC-03-entrar.md) | **portão de qualidade:** a `LoginPage` mostra a sessão expirada só com `state.sessaoExpirada`; o `SessaoProvider` não tem mais `sessaoExpirada` | RF-06 / CA-7 | PR 4 |
| [`UC-02`](UC-02-cadastrar-organizacao.md) | tabela "Na tela": o e-mail conferido no login passa da fatia 6 à 2 | RF-03 / CA-10 | fatia 2 |
| [`UC-03`](UC-03-entrar.md) | participante novo `SessaoProvider`: o `entrar` chama `get("/api/usuarios/eu")` (`usuarioService.buscarEu()`) depois do 200 e guarda o `UsuarioResponse`; se falhar, nenhuma sessão na tela, `post("/api/auth/logout")` e a mensagem de falha de rede; a API do login não muda; e-mail conferido com o link "Ajuda" passa da fatia 6 ao PR 4; `state.focarTitulo` depois de entrar; foco na mensagem do 401 | RF-01 / CA-14, RF-04 / CA-2, CA-8, RNF-10 / CA-4; decisão (a) | PR 4 |
| [`UC-04`](UC-04-sair.md) | participante novo `HomePage`; o `Navbar` navega para `/` com `state.mensagem` antes de `sair()`; o rascunho é descartado | RF-04 / CA-5, RF-06 / CA-8, RNF-10 / CA-4 | PR 4 |
| [`UC-05`](UC-05-consultar-proprios-dados.md) | a mesma chamada também é feita pelo `entrar`, depois do login; o 401 da recuperação passa pela função de `aoReceber401`, que não faz nada sem usuário | RF-06 / CA-7; decisão (a) | PR 4 |
| [`UC-42`](UC-42-consultar-ajuda.md) | três casos no PR 4; "Não recebo o e-mail para criar uma nova senha", na fatia 6 | RF-32 / CA-1, CA-2 | PR 4; fatia 6 |
| [`transversal`](transversal-cadeia-de-seguranca.md) | registro de `aoReceber401` ao montar; `navigate` com `state.destino` e `state.sessaoExpirada`; `AvisoDeSaida` e `Layout` nomeados; `esquecer()` passa à fatia 6. **Portão de qualidade:** a mensagem de sessão expirada vem só de `state.sessaoExpirada` (sai o `sessaoExpirada` do `SessaoProvider`); o `Layout` com `<ScrollRestoration />` | RF-04 / CA-8, RF-06 / CA-7, CA-8, RS-43, RNF-10 / CA-4 | PR 4 |

## O que a fatia 2 mudou

Fatia 2, 2026-12-03, decisões do usuário: o RS-21 revisto
([ADR-034](../../decisoes/ADR-034-link-completado-na-tela.md)), com RF-03 / CA-3 e RF-11 / CA-5
reescritos, e os critérios novos RF-04 / CA-11 e CA-12 (a falha ao sair), RF-06 / CA-9, RF-08 /
CA-12 e RNF-10 / CA-14 e CA-15 (o aviso passageiro, com RF-04 / CA-5 e RNF-10 / CA-4 revistos).
Até a aprovação com registro para auditoria, nenhum endpoint entrou ou saiu, e nenhum método de
controller, service ou repository mudou. A aprovação com registro (decisão do usuário em
2026-12-03; RF-08 / CA-2, CA-7 e CA-8 alterados, CA-13 a CA-19 novos; RS-15 reescrito) está nas
quatro últimas linhas da tabela: um endpoint novo, `GET /api/organizacoes/{id}/decisoes`, e as
assinaturas de `aprovar` alteradas.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-02`](UC-02-cadastrar-organizacao.md) | bloco `opt` da saída do campo do link e ramo "link recusado na tela", com `completarLink` e `validarLink`; o ramo do 400 passa a "link recusado pelo LinkValidoValidator"; tabela de respostas com as duas mensagens de `campos.organizacao.link`; linha "Link completado" na tabela "Na tela" | RF-03 / CA-3, RS-21 | fatia 2 |
| [`UC-14`](UC-14-editar-perfil-da-organizacao.md) | o mesmo passo da tela antes do envio; o 400 de `campos.link` com as duas mensagens | RF-07 (regra "Link"), RS-21 | fatia 2 |
| [`UC-15`](UC-15-criar-oportunidade.md) e [`UC-17`](UC-17-editar-oportunidade.md) | o mesmo passo da tela antes do envio; o 400 de `campos.link` com as duas mensagens; no UC-15, a linha "Link completado" na tabela "Na tela" | RF-11 / CA-5, RF-13, RS-21 | fatia 4 |
| [`UC-03`](UC-03-entrar.md) | nota e linha "Veio de uma tela protegida": "Entre para ver esta página." com `state.telaProtegida`; no ramo do 401, na nota final e na linha nova da tabela "Na tela", `state.mensagem` do cadastro e "Entre para ver esta página." deixam de aparecer em qualquer erro do envio (401, 429, falha de rede ou 5xx) | RF-06 / CA-9, RF-04 / CA-11 | fatia 2 |
| [`transversal`](transversal-cadeia-de-seguranca.md) | seção 3: o `ProtectedRoute` leva `state.telaProtegida`, e o login do visitante que abriu uma tela protegida mostra a mensagem | RF-06 / CA-9 | fatia 2 |
| [`UC-25`](UC-25-listar-organizacoes.md) | linha "Cartões abaixo de 768 px" na tabela "Na tela" | RF-08 / CA-12 | fatia 2 |
| [`UC-35`](UC-35-consultar-sobre-o-nome.md) | o título da aba da página inicial passa a ser definido pela `HomePage`, e o de `/sobre-o-nome`, pela `SobreONomePage` | RNF-10 / CA-14, RF-28 / CA-1 | fatia 2 |
| [`UC-04`](UC-04-sair.md) | "Você saiu da sua conta." passa do `Alert` com o foco ao `Toast`, sem tirar o foco do lugar: a mensagem da `HomePage` no diagrama, o parágrafo da fatia 2 e a nota final | RF-04 / CA-5, RNF-10 / CA-4, CA-15 | fatia 2 |
| [`UC-04`](UC-04-sair.md) | portão de qualidade: participante novo `AvisoDeSaida` e bloco `alt` do aviso de saída; o `navigate` leva também `state.focarTitulo` e `state.saida`, e o `Navbar` só chama `sair()` quando a localização com `state.saida` aparece: com formulário alterado, "Continuar preenchendo" não chama a API e "Sair sem salvar" segue a saída; o foco vai ao título da página inicial, e o `Toast` não o recebe | RF-04 / CA-5, RNF-10 / CA-4, CA-7, CA-15 | fatia 2 |
| [`UC-04`](UC-04-sair.md) | falha ao sair: o `sair()` do `SessaoProvider` só esquece o usuário depois do 204 e rejeita quando o pedido falha (sem resposta, 5xx ou 403), com a sessão mantida; no diagrama 1, o ramo da falha, com o `Alert` de erro "Não foi possível sair agora. Verifique sua conexão e tente de novo." e o botão "Tentar de novo"; diagrama 2, novo: "Tentar de novo" repete o `sair()`, com o botão em `carregando`, e, quando dá certo, o `Navbar` navega para `/` com `replace`, `state.mensagem` e `state.focarTitulo`; ir a outra tela tira o `Alert`; tabela nova do que a tela faz com cada resultado | RF-04 / CA-12, RNF-10 / CA-4, RNF-09 / CA-2 | fatia 2 |
| [`UC-03`](UC-03-entrar.md) | só texto: a falha de `authService.sair()` é ignorada apenas no `entrar`, e não mais "como em `sair()`" (parágrafo do PR 4 e a mensagem do `logout` no diagrama) | RF-04 / CA-12 | fatia 2 |
| [`UC-14`](UC-14-editar-perfil-da-organizacao.md) | "Dados atualizados." e "Dados enviados para nova análise." num `Toast`: as duas mensagens de sucesso do diagrama e a nota depois da tabela de respostas | RF-07 / CA-3, RNF-10 / CA-15 | fatia 2 |
| [`UC-26`](UC-26-aprovar-organizacao.md) e [`UC-27`](UC-27-rejeitar-organizacao.md) | o resultado num `Toast`, "Organização aprovada." e "Organização rejeitada.": a mensagem de sucesso do diagrama e a nota final | RF-08 / CA-2, CA-4, RNF-10 / CA-15 | fatia 2 |
| [`UC-26`](UC-26-aprovar-organizacao.md) | aprovação com registro: o `post` leva `dados` (`{ conferencias, observacao }`); `aprovar(id, request, usuarioId)` no controller e no service (eram `aprovar(id, usuarioId)`); a janela de aprovação com "Cancelar" e a validação na tela antes da chamada; os 400 de `campos.conferencias` e de `campos.observacao` (DTO), o 400 sem corpo e o 400 do tamanho da observação aparada (service, depois do 404); o `INSERT` de `decisao_conferencia`; tabela de respostas nova e tabela "Na tela" com a janela (RF-08 / CA-19) e o aviso do RS-30 (aprovado pelo usuário em 2026-12-03, AU-3). Saiu a frase "O histórico não tem tela nem endpoint." | RF-08 / CA-2, CA-7, CA-8, CA-13 a CA-16, CA-19; RS-12, RS-15, RS-16, RS-17, RS-22, RS-30 | fatia 2 |
| [`UC-43`](UC-43-consultar-historico-de-decisoes.md) | arquivo novo: `GET /api/organizacoes/{id}/decisoes`, com `listarDecisoes(id)`, `existsById(id)`, `findByOrganizacaoIdOrderByDecididoEmDescIdDesc(id)` e `findAllById(autorIds)`; 401, 403 (inclusive a organização dona), 404 e o 405 das operações de escrita; a tela `HistoricoOrganizacaoPage` | RF-08 / CA-17, CA-18; RS-10, RS-15, RS-20, RS-22, RS-26 | fatia 2 |
| [`UC-25`](UC-25-listar-organizacoes.md) | só a tabela "Na tela": a ação "Ver histórico" de cada organização, que leva ao UC-43, e "Aprovar" passa a abrir a janela do UC-26 | RF-08 / CA-17, CA-19 | fatia 2 |
| [`UC-34`](UC-34-carregar-dados-de-demonstracao.md) | a mensagem do `DemoInicializador` ao `OrganizacaoService` passa a `aprovar(id, request, usuarioId)`, com o `AprovacaoRequest` montado no código | RF-08 / CA-13, CA-14, RS-15 | fatia 2 |

O título da aba (RNF-10 / CA-14) e os cartões da lista de organizações (RF-08 / CA-12) não têm
mensagem entre camadas a desenhar: ficam nas tabelas "Na tela", na tabela geral acima e em
[`../classes.md`](../classes.md#o-que-a-fatia-2-acrescentou). O aviso passageiro (RNF-10 / CA-15)
também não: o `Toast` não é participante de nenhum diagrama, só o nome do componente em que a
página mostra a mensagem de sucesso.

### Cenários antecipados da fatia 2

Segunda passada, 2026-12-03, com as decisões do usuário sobre os riscos de
[`../../cenarios/fatia-2.md`](../../cenarios/fatia-2.md): RF-08 / CA-2, CA-10, CA-12, CA-16, CA-17
e CA-19 alterados e CA-20 a CA-33 novos; RF-03 / CA-1, CA-9, CA-11 e CA-12; RF-04 / CA-5 e CA-12;
RF-07 / CA-3; RF-27 / CA-6; RNF-09 / CA-2; RNF-10 / CA-12, CA-15 e CA-16; RS-15 revisto e RS-48,
novo. Um endpoint novo, `GET /api/organizacoes/{id}/analise`. Onde esta tabela e a de cima
divergem, vale esta: o `Toast` não dura mais sempre 5 segundos, o aviso da saída que falha tem
outro texto, o "Sair" não navega mais antes do pedido (`state.saida` saiu), a janela de aprovação
tem quatro caixas e o aviso do RS-30 foi aprovado pelo usuário.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-44`](UC-44-consultar-analise-da-organizacao.md) | arquivo novo: `GET /api/organizacoes/{id}/analise`, com `consultarAnalise(id)`, `findByIdAndUsuarioIsNotNull(id)`, `buscarUltimasPorOrganizacao(organizacaoIds)` e `findByNomeAndIdNotOrderByIdAsc(nome, id)`; 401, 403 e 404; o `AnaliseOrganizacaoResponse`, com os dados, a `versao`, o e-mail do responsável, os nomes repetidos e a última decisão | RF-08 / CA-20, CA-21, CA-23, CA-25; RS-10, RS-22, RS-30, RS-48 | fatia 2 |
| [`UC-26`](UC-26-aprovar-organizacao.md) | a janela chama a consulta de análise ao abrir; o `post` leva também `versao`; 400 de `campos.versao`; 409 quando a versão enviada não é a gravada (pelo service) e quando a gravação perde a corrida (pelo `ApiExceptionHandler`), com a janela recarregando os dados, desmarcando as caixas e mantendo a observação; o `INSERT` da decisão com a cópia dos dados; a quarta conferência; a lista pedida de novo depois do 200; o 401 sem rascunho; o resultado junto da organização | RF-08 / CA-2, CA-16, CA-19 a CA-23, CA-28 a CA-30; RS-15, RS-23, RS-48 | fatia 2 |
| [`UC-27`](UC-27-rejeitar-organizacao.md) | a decisão guarda a cópia dos dados; sem versão no corpo; 409 só pela falha de versão na gravação; a lista pedida de novo depois do 200; o 401 sem rascunho; tabela "Na tela" nova (dica e contador do motivo, quem tem "Rejeitar") | RF-08 / CA-24, CA-26 a CA-30; RS-15, RS-23 | fatia 2 |
| [`UC-25`](UC-25-listar-organizacoes.md) | o service chama `buscarUltimasPorOrganizacao(organizacaoIds)` uma vez por página, e cada item traz `editadoEm` e `ultimaDecisao`; na tela, o filtro "Pendente" por padrão, `status` e `pagina` no endereço, as três mensagens de lista vazia, "Editada depois da aprovação", "Última decisão", o link com o nome do servidor e as ações por status | RF-08 / CA-10, CA-22, CA-24, CA-25, CA-27, CA-31, CA-32; RS-21, RS-48 | fatia 2 |
| [`UC-43`](UC-43-consultar-historico-de-decisoes.md) | cada decisão traz a cópia dos dados analisados, mostrada como texto, com o link não clicável; o histórico da organização sem responsável responde 200; lista ordenada com título por decisão | RF-08 / CA-17, CA-24, CA-33; RF-27 / CA-6; RS-15, RS-32 | fatia 2 |
| [`UC-04`](UC-04-sair.md) | reescrito: "Sair" mostra "Saindo..." e não navega; o `sair()` do `SessaoProvider` navega para `/` depois do 204, com `state.saiu`, e só então esquece o usuário; "Sair sem salvar?" é aberta pelo `Navbar`, antes do pedido, com `formularioAlterado`; o aviso da falha tem texto novo, fica fixo e persiste ao navegar; "Tentar de novo" segue o mesmo caminho do "Sair" | RF-04 / CA-5, CA-12; RNF-10 / CA-7, CA-16 | fatia 2 |
| [`UC-02`](UC-02-cadastrar-organizacao.md) e [`UC-03`](UC-03-entrar.md) | texto novo de "Cadastro recebido" e `state.destino` igual a `/minha-organizacao`; no servidor, a idade é conferida antes do e-mail (400, não 409); contador da descrição e dica do link | RF-03 / CA-1, CA-9, CA-11, CA-12; RF-02 / CA-5; RS-34 | fatia 2 |
| [`UC-14`](UC-14-editar-perfil-da-organizacao.md) | toda edição aceita grava `editadoEm`; 409 quando a gravação perde a corrida; "Dados enviados para nova análise." como aviso fixo, com o foco; o botão "Salvar e pedir nova análise" | RF-07 / CA-3; RF-08 / CA-24; RS-15, RS-48 | fatia 2 |
| [`UC-13`](UC-13-consultar-perfil-da-organizacao.md) | só a linha do 200: o `OrganizacaoResponse` traz `editadoEm` e `ultimaDecisao` nula | RS-22, RS-48 | fatia 2 |
| [`UC-34`](UC-34-carregar-dados-de-demonstracao.md) | o `DemoInicializador` chama `consultarAnalise(id)` antes de `aprovar`, para ler a `versao` | RS-15 | fatia 2 |
| [`UC-26`](UC-26-aprovar-organizacao.md) e [`UC-44`](UC-44-consultar-analise-da-organizacao.md) | portão de qualidade: participante novo `JanelaDeAprovacao`, entre a página e o `apiClient`, que faz a consulta de análise (ao abrir e depois do 409) no lugar da página; a página continua enviando a aprovação, por `aoAprovar(dados)`. No UC-26, também o participante `UsuarioService`, com `aparar(observacao)` depois do 404 e antes da contagem de 10 a 500, e o 400 de `campos.observacao` para mais de 1000 caracteres, pelo `@Size(max = 1000)` do DTO, antes do service | RF-08 / CA-14, CA-19, CA-20, CA-23; RS-15, RS-16, RS-17 | fatia 2 |

O prazo de 20 segundos do `apiClient` (RNF-10 / CA-16) está na tabela geral acima e em
[`../classes.md`](../classes.md#cenários-antecipados-da-fatia-2), sem diagrama próprio. Os dois
modos e o tempo do `Toast`, o contador de caracteres, o nome do servidor do link, o anúncio do
total e o foco depois da decisão são apresentação: ficam nas tabelas "Na tela" e na lista de
componentes de `classes.md`.

### Fatia 3 — categorias

Em 2026-12-03, com as decisões do usuário sobre os riscos de
[`../../cenarios/fatia-3.md`](../../cenarios/fatia-3.md): RF-09 / CA-1, CA-6, CA-7 e CA-9 alterados
e CA-10 a CA-18 novos (e o CA-19, a chave do nome repetido, depois do teste do usuário, no mesmo
dia); RS-49, novo; RS-08, RS-10, RS-12, RS-16, RS-17, RS-22 e RS-23 com a parte das categorias. Nenhum caso de uso novo e nenhum endpoint a mais: a remoção **troca** de rota, de
`DELETE /api/categorias/{id}` para `POST /api/categorias/{id}/remocao`.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-28`](UC-28-criar-categoria.md) | `criar(request, usuarioId)`; o DTO confere só o teto de 200 no valor bruto; `normalizarNome(nome)` e os 400 de vazio, tamanho e letra, no service; `saveAndFlush(categoria)` e a recusa da chave única virando 409; participante novo `DecisaoCategoriaRepository`, com `save(decisaoCategoria)` do registro `CRIADA`, na mesma transação; o 500 que desfaz tudo; a lista pedida de novo depois do 201. **Depois do teste do usuário (2026-12-03):** `chaveDe(nome)` e `findByChave(chave)` no lugar de `existsByNomeIgnoreCase(nome)`; o 409 com o nome da categoria gravada, e o da corrida, sem o nome | RF-09 / CA-1 a CA-3, CA-10, CA-12, CA-14 a CA-16, CA-19; RS-12, RS-16, RS-23, RS-49 | fatia 3 |
| [`UC-29`](UC-29-editar-categoria.md) | `atualizar(id, request, usuarioId)`, com `{ nome, motivo }` no corpo; 400 de `campos.motivo`; o nome normalizado idêntico ao gravado responde 200 sem gravar nem registrar, e a mudança só de maiúsculas grava e registra; `saveAndFlush(categoria)` e o 409 da corrida; o registro `RENOMEADA`, com o nome anterior lido da categoria; a lista pedida de novo depois do 200. **Depois do teste do usuário (2026-12-03):** `chaveDe(nome)` e `findByChave(chave)` no lugar de `existsByNomeIgnoreCaseAndIdNot(nome, id)`: outra categoria com a chave, 409 com o nome dela; a chave da própria categoria, grava e registra | RF-09 / CA-2, CA-5, CA-10 a CA-19; RS-12, RS-16, RS-23, RS-49 | fatia 3 |
| [`UC-30`](UC-30-remover-categoria.md) | rota nova, `POST /api/categorias/{id}/remocao`, com `post("/api/categorias/{id}/remocao", dados)` no lugar de `delete("/api/categorias/{id}")`; `remover(id, request, usuarioId)`; 400 de `campos.motivo`; 409 com o texto novo de RF-09 / CA-7; o registro `REMOVIDA`; 405 na rota antiga; a lista pedida de novo depois do 204. **Depois do teste do usuário (2026-12-03):** só a tela: o título com o nome entre aspas duplas, a consequência, o botão "Remover categoria", o foco no "Motivo" e `Esc` sem requisição; nenhuma chamada nem método muda | RF-09 / CA-6 a CA-13, CA-17; RS-08, RS-10, RS-12, RS-16, RS-20, RS-49 | fatia 3 |

[`UC-09`](UC-09-listar-categorias.md) não mudou: a lista continua pública, em ordem alfabética,
só com `id` e `nome`. A janela única de criar e editar, o `Toast` no lugar, os nomes acessíveis
dos botões, o anúncio do total, a lista vazia e o item "Categorias" do menu são apresentação:
ficam nas tabelas "Na tela" e em [`../classes.md`](../classes.md#o-que-a-fatia-3-acrescentou).

### Fatia 4 — oportunidades

Em 2026-12-03, com as decisões do usuário sobre os riscos de
[`../../cenarios/fatia-4.md`](../../cenarios/fatia-4.md): RF-11 / CA-10 a CA-17, RF-12 / CA-3
revisto e CA-5 e CA-6, RF-13 / CA-7 a CA-10, RF-14 / CA-1 revisto e CA-6 e CA-7, RF-15 / CA-12 e
CA-13, RF-16 / CA-6 a CA-10, RF-18 / CA-1 revisto e CA-3 a CA-6, RF-03 / CA-13, RF-07 / CA-6,
RF-08 / CA-21 e RF-09 / CA-20; RS-50, novo; RS-08, RS-10 a RS-12, RS-16, RS-17, RS-20 a RS-23,
RS-30, RS-32, RS-35 e RS-48 com a parte das oportunidades. Nenhum caso de uso novo e nenhum
endpoint a mais (38; 42 com os do RF-31): a remoção **troca** de rota, de
`DELETE /api/oportunidades/{id}` para `POST /api/oportunidades/{id}/remocao`. As funções
`CategoriaService.normalizarNome` e `CategoriaService.chaveDe` passaram à classe comum
`TextoNormalizado` (`normalizar` e `chaveDeCategoria`), sem mudar o que fazem.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-02`](UC-02-cadastrar-organizacao.md) | o nome da organização normalizado pelo service, depois do DTO, com o 400 de `campos.organizacao.nome` antes de `criarUsuario` | RF-03 / CA-13, RS-16 | fatia 4 |
| [`UC-10`](UC-10-buscar-oportunidades.md) | troca do apóstrofo no filtro `cidade` e no `termo`; 400 com `campos` para parâmetro inválido; `sugerirCidades` com `GROUP BY`; na tela, o anúncio do resultado, só a última resposta e o valor inválido do endereço ignorado. **Rodada 1 do `/gate`:** no diagrama 2, quem chama `get("/api/oportunidades/cidades", parametros)` é o participante novo `CampoDeCidade`, que fala com a `BuscaPage` por `aoMudar(texto)` e `aoEscolher(cidade)`; a mensagem da lista vazia sem filtro (RF-15 / CA-5) | RF-15 / CA-5, CA-8, CA-11 a CA-13; RS-16, RS-23 | fatia 4 |
| [`UC-11`](UC-11-ver-detalhe-da-oportunidade.md) | `criadaEm` e `editadaEm` na resposta; 400 com `campos.id`; na tela, "Atualizada em", `LinkExterno`, "Voltar para os resultados", quem vê "Inscrever-se" e o aviso depois da remoção pelo `ADMIN` | RF-16 / CA-6 a CA-10, RF-18 / CA-4; RS-22, RS-23, RS-48 | fatia 4 |
| [`UC-14`](UC-14-editar-perfil-da-organizacao.md) | o nome normalizado pelo service; a trava do nome da `APROVADA` pela chave, dos dois lados, sem trocar o nome gravado | RF-07 / CA-6, RS-16, RS-35 | fatia 4 |
| [`UC-15`](UC-15-criar-oportunidade.md) | teto do valor bruto no DTO e normalização no service; regra da cidade; teto de um ano; `findByOrganizacaoIdAndChaveTituloAndRemovidaFalse` e o 409 do título; `saveAndFlush(oportunidade)` no lugar de `save`, com a recusa do índice único virando 409 e a da chave estrangeira, 400; `criadaEm`; a recarga das categorias | RF-11 / CA-10 a CA-17; RS-12, RS-16, RS-23, RS-48 | fatia 4 |
| [`UC-16`](UC-16-listar-minhas-oportunidades.md) | `listarDaOrganizacao(organizacaoId, pageable)` no lugar de `findByOrganizacaoIdAndRemovidaFalse`; participante novo `DecisaoOportunidadeRepository`, com `findByOportunidadeIdInAndAutorPerfil`; resposta com `MinhaOportunidadeResponse`; ordem pela criação | RF-12 / CA-3, CA-5, CA-6; RS-22, RS-26, RS-50 | fatia 4 |
| [`UC-17`](UC-17-editar-oportunidade.md) | as mesmas regras do UC-15 na edição; `editadaEm`; o ramo da trava com inscrição aceita, marcado "fatia 5"; `saveAndFlush(oportunidade)`. **Rodada 1 do `/gate`:** o ramo 409 da falha de versão (`Oportunidade.versao`), em que a edição que perde a corrida para a remoção não grava nada | RF-13 / CA-7 a CA-10, RF-11 / CA-10 a CA-14; RS-12, RS-16, RS-23, RS-48, RS-50 | fatia 4; a trava, fatia 5 |
| [`UC-18`](UC-18-remover-oportunidade.md) | rota nova, com `post("/api/oportunidades/{id}/remocao", dados)` no lugar de `delete("/api/oportunidades/{id}")`; `remover(id, request, usuarioId)`; motivo obrigatório só para o `ADMIN`, conferido no service; participante novo `DecisaoOportunidadeRepository`, com `save(registro)`; 405 na rota antiga; 500 que desfaz tudo. **Rodada 1 do `/gate`:** `saveAndFlush(oportunidade)` no lugar de `save(oportunidade)`, antes do registro, e o ramo 409 da falha de versão, sem registro: de duas remoções simultâneas, fica um registro só | RF-14 / CA-1, CA-6, CA-7; RF-18 / CA-1, CA-3 a CA-6; RS-08, RS-10 a RS-12, RS-16, RS-23, RS-50 | fatia 4 |
| [`UC-28`](UC-28-criar-categoria.md) e [`UC-29`](UC-29-editar-categoria.md) | só os nomes: `TextoNormalizado.normalizar` e `TextoNormalizado.chaveDeCategoria` | RS-16 | fatia 4 |
| [`UC-30`](UC-30-remover-categoria.md) | `flush()` depois do `delete(categoria)`; a recusa da chave estrangeira vira 409, sem registro | RF-09 / CA-20, RS-23 | fatia 4 |
| [`UC-41`](UC-41-decidir-denuncia.md) | só a frase da data de remoção, que agora fica no registro (CO-4) | RS-50 | desejável |
| [`UC-44`](UC-44-consultar-analise-da-organizacao.md) | `findByIdNotOrderByIdAsc(id)` no lugar de `findByNomeAndIdNotOrderByIdAsc(nome, id)`; a chave calculada dos dois lados, no service | RF-08 / CA-21, RS-48 | fatia 4 |

[`UC-09`](UC-09-listar-categorias.md), [`UC-12`](UC-12-consultar-indicadores.md) e
[`UC-13`](UC-13-consultar-perfil-da-organizacao.md) não mudaram; o UC-13 passa a ser chamado
também pela `MinhasOportunidadesPage`. Janelas, textos, foco, `Toast` e os campos de data são
apresentação: ficam nas tabelas "Na tela" e em
[`../classes.md`](../classes.md#o-que-a-fatia-4-acrescentou).

### Fatia 5 — inscrições

Contrato revisto em 2026-12-04, antes dos testes e do código da fatia, pelas decisões do usuário
sobre os riscos de [`docs/cenarios/fatia-5.md`](../../cenarios/fatia-5.md): RF-13 / CA-8 revisto,
RF-16 / CA-11 a CA-13, RF-19 / CA-8 revisto e CA-11 a CA-13, RF-20 / CA-3, CA-5 e CA-6 revistos e
CA-7 a CA-9, RF-21 / CA-7, RF-22 / CA-1 e CA-6 revistos e CA-7 e CA-8, RF-23 / CA-6 a CA-8, RF-24
/ CA-9 e CA-10 e RNF-10 / CA-12 revisto; o RS-16 passa a valer para a `mensagem`. Nenhum caso de
uso novo e nenhum endpoint a mais (38; 42 com os do RF-31); nenhuma migração.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-11`](UC-11-ver-detalhe-da-oportunidade.md) | a resposta e a consulta do detalhe não mudam; a conferência da própria inscrição também na oportunidade encerrada; na tela, "Carregando..." e "Tentar de novo" na área do botão e "Voltar para Minhas inscrições". **Rodada 1 do `/gate`:** o participante `InscricaoNoDetalhe`, que é quem faz a conferência da inscrição | RF-16 / CA-11 a CA-13 | fatia 5 |
| [`UC-17`](UC-17-editar-oportunidade.md) | a carga da edição chama também `get("/api/inscricoes", parametros)` (UC-19, com `size` 1) e lê `vagasPreenchidas`, no lugar de um campo no detalhe público (RS-22); o ramo da trava deixa de ser "fatia 5" e ganha o texto novo do 409; na tela, local, início e modalidade desativados. **Rodada 1 do `/gate`:** o detalhe e a consulta das inscrições num bloco `par`, porque a página as dispara juntas; a trava passa a incluir `cidade` e `uf`, com o texto novo do 409 e os cinco campos desativados na tela (item B15) | RF-13 / CA-8, RS-22, RS-48 | fatia 5 |
| [`UC-19`](UC-19-listar-inscricoes-da-oportunidade.md) | resposta `InscricoesOportunidadeResponse` (`vagas`, `vagasPreenchidas`, `inscricoes`), com `countByOportunidadeIdAndStatus`; ordem `criadoEm` crescente; tabela "Na tela"; a `OportunidadeFormPage` passa a chamar o mesmo endpoint na edição | RF-23 / CA-6 a CA-8, RF-13 / CA-8 | fatia 5 |
| [`UC-20`](UC-20-alterar-status-da-inscricao.md) | `saveAndFlush(inscricao)` no lugar de `save`, com o ramo 404 da inscrição cancelada entre a leitura e a gravação; depois do 200, a página pede a lista de novo; janela de recusar e botões por pessoa | RF-24 / CA-9, CA-10; RF-23 / CA-6; RS-23 | fatia 5 |
| [`UC-21`](UC-21-inscrever-se.md) | a `mensagem` normalizada pelo service (`TextoNormalizado.semInvisiveis`, vazia vira nula); sai o segundo aviso contra golpe; na tela, o aviso fixo depois do 201, o envio sem confirmação e o 409 de repetida como informação. **Rodada 1 do `/gate`:** o participante `InscricaoNoDetalhe`, que é quem envia a inscrição, e o ramo da corrida da inscrição repetida (o banco recusa por `uk_inscricao_usuario_oportunidade`, e a resposta é 409) | RF-19 / CA-2, CA-8, CA-11 a CA-13; RS-16, RS-23 | fatia 5 |
| [`UC-22`](UC-22-listar-minhas-inscricoes.md) | `oportunidadeEditadaEm` na resposta; início, local, modalidade e `oportunidadeEditadaEm` nulos na oportunidade indisponível; ordem `criadoEm` decrescente; tabela "Na tela" com os textos revistos | RF-20 / CA-3, CA-5 a CA-9; RS-14 | fatia 5 |
| [`UC-23`](UC-23-editar-mensagem-da-inscricao.md) | a mesma normalização da `mensagem`; na tela, o botão só na pendente em oportunidade disponível e "Mensagem salva.". **Rodada 1 do `/gate`:** o participante `InscricaoNaLista`, que é quem salva a mensagem e a entrega à página por `aoSalvar(nova)`; `flush()` depois de `save(inscricao)`, com o ramo 404 da inscrição cancelada entre a leitura e a gravação; a `Inscricao` com `@DynamicUpdate` | RF-21 / CA-6, CA-7; RF-19 / CA-13; RS-16, RS-23 | fatia 5 |
| [`UC-24`](UC-24-cancelar-inscricao.md) | depois do 204, a página pede a lista de novo; na tela, a janela revista, "Inscrição cancelada." e o 404 depois de tentativa sem confirmação tratado como sucesso. **Rodada 1 do `/gate`:** `flush()` depois de `delete(inscricao)`, com o ramo 404 do cancelamento simultâneo | RF-22 / CA-5 a CA-8; RS-23 | fatia 5 |

[`UC-16`](UC-16-listar-minhas-oportunidades.md) não mudou de chamada: ganha só o link "Ver
inscrições", escondido com a organização fora de `APROVADA` (RF-23 / CA-8). O foco no título da
lista depois de trocar de página (RNF-10 / CA-12 revisto) é do componente `Pagination`, em
[`../classes.md`](../classes.md#componentes-reutilizáveis), e vale para as cinco listas (busca,
"Minhas oportunidades", organizações do `ADMIN`, "Minhas inscrições" e inscrições da
oportunidade); a regra comum do [`UC-10`](UC-10-buscar-oportunidades.md) foi acertada no diagrama
e na tabela "Na tela".

### Publicação de teste

Em 2026-12-05, com o plano aprovado pelo usuário sobre os itens "Agora" de
[`docs/cenarios/publicacao-de-teste.md`](../../cenarios/publicacao-de-teste.md) e a pendência da
busca na lista de usuários (PR #27): RS-29 e RS-41 com travas novas de inicialização, RS-33 com
o termo da busca fora da URL e RS-55, novo; os pontos PT-7, PT-8, PT-9 e PT-12 de
[`03-seguranca.md`](../../03-seguranca.md) estão desenhados aqui. Nenhum caso de uso novo e nenhum
endpoint a mais (38; 42 com os do RF-31): o endpoint 8 troca de verbo e de rota, de
`GET /api/usuarios` para `POST /api/usuarios/busca`. Uma migração, a `V4_2`.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-33`](UC-33-criar-admin-na-inicializacao.md) | dois diagramas. O 1, das travas de ambiente: às duas do `CONTATO_EMAIL` somam-se o formato de `FRONTEND_ORIGEM` (RS-41), `SMTP_USER` e `EMAIL_REMETENTE` iguais a `ADMIN_EMAIL` (com `SMTP_HOST`) e `DEMO_SENHA` igual a `ADMIN_SENHA` (com `DEMO_ATIVA`). O 2, da conta `ADMIN` única: `findByEmail(email)` no lugar de `existsByEmail(email)`; conta do `ADMIN_EMAIL` que não é `ADMIN` impede o início, e a que não existe, sem `ADMIN_SENHA`, também (PT-7); `matches(demoSenha, usuario.senha)` para a `DEMO_SENHA` igual à senha gravada; a `ADMIN` desativada é reativada, com registro; `findByPerfilAndAtivoTrueAndIdNot(Perfil.ADMIN, id)` e a desativação, com registro e `deleteByUsuarioId(id)`, de toda outra conta `ADMIN` ativa; participantes novos `DecisaoUsuarioRepository` e `RedefinicaoSenhaRepository`; o autor dos registros é o sistema (`autorId` nulo) | RNF-08 / CA-2, CA-3; RS-29, RS-41, RS-51, RS-55 | publicação de teste |
| [`UC-31`](UC-31-listar-usuarios.md) | a rota passa a `POST /api/usuarios/busca`, com `post("/api/usuarios/busca?page=" + page, filtros)` na tela; `listar(request, pageable)` no controller e no service (eram `listar(pageable)`); `listarComFiltros(ativo, perfil, busca, pageable)` no lugar de `findAll(pageable)`; o ramo 403 do token CSRF; os 400 de `campos.situacao`, `campos.perfil` e `campos.busca`; sem `situacao`, só as contas ativas; na tela, situação, perfil e página no endereço, e o termo só na memória da página; no `/gate`, a tabela "Na tela" ganhou o anúncio do total ("N usuários encontrados.") e as demais correções de tela, sem chamada nova | RF-25 / CA-1, CA-11 a CA-17; RS-08, RS-16, RS-17, RS-18, RS-23, RS-26, RS-33 (PT-9, PT-10) | publicação de teste |
| [`UC-32`](UC-32-desativar-ou-reativar-usuario.md) | ramo novo: reativar conta `ADMIN` desativada que não é a do `ADMIN_EMAIL` atual responde 409 (`ConflitoException`), sem gravar nada | RF-25 / CA-18; RS-55 (PT-8), RS-51 | publicação de teste |
| [`UC-12`](UC-12-ver-indicadores.md) | `calcularIndicadores(demonstracao)` (era `calcularIndicadores()`), e o campo `demonstracao` em `IndicadoresResponse`; diagrama 2, novo: o `Layout` chama `get("/api/indicadores")` e mostra o aviso fixo de demonstração | RNF-08 / CA-4 (decisão 6 dos cenários), RS-09, RS-27 (PT-12) | publicação de teste |
| [`transversal`](transversal-cadeia-de-seguranca.md) | seção 4, nova: 502, 503 e 504 sem `application/problem+json` viram `ErroApi` com "O serviço não respondeu. Aguarde um minuto e tente de novo."; 2xx com corpo que não é JSON vira `ErroApi` com a mensagem do erro inesperado | RNF-10 / CA-19, RS-23 | publicação de teste |
| [`UC-10`](UC-10-buscar-oportunidades.md) | filtro de texto, "O que você procura?" (pedido do usuário em 2026-12-05): o parâmetro `texto` em `GET /api/oportunidades`; `buscar(cidade, categoriaId, publicoPrioritario, texto, pageable)` no controller e no service (eram sem o `texto`) e `buscarDisponiveisAbertas(cidade, categoriaId, publicoPrioritario, texto, hoje, pageable)` no repositório; ramo novo no diagrama 1, o 400 em `campos.texto`, com `CampoInvalidoException`, para o texto que, **depois de aparado**, não tem de 2 a 80 caracteres (o UC-10 não apara a `cidade`, mas apara o `texto`); a consulta com o trecho em `titulo` ou em `descricao`, com `ESCAPE`; na tela, o campo novo, primeiro do formulário, com `texto` no endereço, e um só "Limpar filtros" na lista vazia. Sem endpoint, classe, tabela nem migração novos | RF-15 / CA-14, CA-15, CA-5, CA-9; RS-16, RS-18, RS-23, RS-26 | publicação de teste |
| [`UC-35`](UC-35-consultar-sobre-o-nome.md) | o título da aba da página inicial passa a só "Tsugira" (decisão do usuário em 2026-12-05): a mensagem da `HomePage` no diagrama e a linha "Título da aba da página inicial" da tabela "Na tela", que também diz que o `index.html` tem `<title>Tsugira</title>` | RF-28 / CA-1, RNF-10 / CA-14 | publicação de teste |
| [`UC-33`](UC-33-criar-admin-na-inicializacao.md) | só texto, no `/gate`: a linha de log da reativação leva o id da conta reativada, sem e-mail, com os dois testes do log | RS-55, RS-33 | publicação de teste |

O aviso "Site de demonstração: as oportunidades são fictícias." não abre operação pública nem
prefixo novo no build: o `Layout` lê o campo `demonstracao` de `GET /api/indicadores` (UC-12,
diagrama 2). A hospedagem (Netlify, imagem Docker, addon MySQL e SMTP) está no diagrama de implantação de
[`05-arquitetura.md`](../../05-arquitetura.md#implantação-publicação-de-teste). O log fixo do
bloqueio do login (RS-04), o da chave única (RS-33), o prazo do SMTP (RS-42), a estratégia de
cabeçalhos encaminhados (RS-24) e a frase nova do aviso de privacidade (RS-31) não mudam mensagem
entre camadas: ficam na [matriz](../../06-rastreabilidade.md#publicação-de-teste).

### Busca ampliada

Em 2026-12-05, com as decisões do usuário sobre
[`docs/cenarios/busca-ampliada.md`](../../cenarios/busca-ampliada.md) e as escolhas técnicas do
[ADR-044](../../decisoes/ADR-044-busca-ampliada.md). Nenhum caso de uso novo (44) e **um endpoint
a menos** (37; 41 com os do RF-31): saiu `GET /api/oportunidades/cidades`. Nenhuma migração.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-10`](UC-10-buscar-oportunidades.md) | arquivo reescrito, com um diagrama só. `buscar(categoriaId, publicoPrioritario, texto, pageable)` no controller e no service (eram com `cidade` na frente); participantes novos `SinonimosDaBusca` e `CategoriaRepository`, com `findAllByOrderByNomeAsc()` e `termos(texto, categorias)`; `buscarDisponiveisAbertas(categoriaId, publicoPrioritario, termos, hoje, pageable)` no repositório; dois ramos de 400 em `campos.texto`, um por mensagem; `demonstracao` em cada `OportunidadeResponse`; na tela, os três filtros só valem em "Buscar". **Apagado o diagrama 2**, das sugestões de cidade, com `sugerirCidades(termo)` nas três camadas e o `CampoDeCidade` | RF-15 / CA-1 a CA-7, CA-9 a CA-18; RS-09, RS-14, RS-16, RS-18, RS-23, RS-26, RS-33, RS-56 | busca ampliada |
| [`UC-11`](UC-11-ver-detalhe-da-oportunidade.md) | `demonstracao` no `OportunidadeDetalheResponse`, calculado pelo service, sem consulta nova; na tela, "Oportunidade fictícia, criada para demonstração." junto do local e da área de inscrição; o 400 de `campos.id` passa a ser também a resposta de `GET /api/oportunidades/cidades` | RNF-08 / CA-4, RS-56, RS-09 | busca ampliada |
| [`UC-12`](UC-12-ver-indicadores.md) | diagrama 2: a chamada do `Layout` não muda; sai a faixa fixa do topo, e o `demonstracao` dos indicadores passa a mostrar a linha de site de teste no rodapé e junto do aviso de privacidade dos cadastros | RNF-08 / CA-5, RS-56 | busca ampliada |

O selo no cartão, o aviso no detalhe, a linha de site de teste no rodapé e no cadastro, o `aria-current` do
detalhe e o foco no `h1` são apresentação: estão na
[lista de componentes de `classes.md`](../classes.md#o-que-a-busca-ampliada-acrescentou), sem
diagrama próprio.

### Acesso com sessão ativa e Ajuda por perfil

Em 2026-12-06, com as decisões do usuário sobre
[`docs/cenarios/acesso-e-ajuda.md`](../../cenarios/acesso-e-ajuda.md). Nenhum caso de uso novo (44)
e **nenhum endpoint novo** (37; 41 com os do RF-31): só frontend, sem método de controller, de
service nem de repository. A única chamada à API que aparece é uma que já existia,
`post("/api/auth/logout")`, de `authService.sair()`, agora também no "Sair" do aviso da
`NovaSenhaPage`.

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`transversal`](transversal-cadeia-de-seguranca.md) | seção 5, nova: a `RotaDeVisitante`, com `useSessao()`, `destinoSeguro(state.destino)` e o `Navigate` com `replace`; a seção 3 passa a dizer que dois pontos navegam para um destino recebido | RF-04 / CA-13, CA-14; RS-43; RS-10 | acesso-e-ajuda |
| [`UC-03`](UC-03-entrar.md) | participante `RotaDeVisitante` e o `alt` inicial (carregando, sessão ativa, sem sessão ou `state.sessaoExpirada`); nota na navegação depois do login; `destinoSeguro` com tela de acesso como destino | RF-04 / CA-8, CA-13, CA-14; RF-06 / CA-7; RS-43 | acesso-e-ajuda |
| [`UC-01`](UC-01-cadastrar-cidadao.md), [`UC-02`](UC-02-cadastrar-organizacao.md), [`UC-36`](UC-36-pedir-redefinicao-de-senha.md) | o mesmo participante e o mesmo `alt` inicial, no começo do diagrama (no UC-01, o diagrama 1, e vale para os diagramas 2 e 3) | RF-01 / CA-23; RF-03 / CA-19; RF-29 / CA-15; RF-04 / CA-13, CA-14; RS-43 | acesso-e-ajuda |
| [`UC-37`](UC-37-redefinir-senha.md) | participante `SessaoProvider`; o token fora do endereço com a sessão em qualquer estado; "Carregando..."; o aviso de conta aberta e o "Sair", com `post("/api/auth/logout")` (a chamada do UC-04) e `esquecer()` depois do 204, sem navegar; o ramo da saída que falha | RF-29 / CA-16, CA-17; RF-04 / CA-5 (exceção); RS-41, RS-22, RS-30, RS-07 | acesso-e-ajuda |
| [`UC-42`](UC-42-consultar-ajuda.md) | a `AjudaPage` deixa de ser estática: participante `SessaoProvider`, o `alt` por estado da sessão e por perfil, e os links dos casos, com a `MeusDadosPage` pondo o foco na seção do fragmento | RF-32 / CA-1 a CA-6; RS-10, RS-48 | acesso-e-ajuda |

O [UC-04](UC-04-sair.md) não mudou: o "Sair" do menu continua indo à página inicial, também na
`/nova-senha`. O [UC-38](UC-38-consultar-como-funciona.md) ganhou só uma linha na tabela (a frase
no lugar do link "Cadastrar uma organização", RF-30 / CA-6), sem mudança no diagrama. O botão
"Buscar oportunidades" sem a lupa (RNF-10 / CA-17), a dica neutra junto do campo (RNF-10 / CA-20) e
o texto do que fazer com a cidade fora da lista (RF-13 / CA-13) são apresentação: estão em
[`classes.md`](../classes.md#o-que-o-acesso-com-sessão-ativa-e-a-ajuda-por-perfil-acrescentaram),
sem diagrama próprio.

### Fase 6 — integração

Em 2026-12-06, com as decisões do usuário sobre
[`docs/cenarios/fase-6.md`](../../cenarios/fase-6.md) (itens 1 a 12; a F6-6, do campo de usuário
oculto na `/nova-senha`, foi descartada, e o [UC-37](UC-37-redefinir-senha.md) não mudou). Nenhum
caso de uso novo (44) e **nenhum endpoint, método público, campo de DTO nem chamada à API novos**:
só texto de mensagens e de notas que já existiam, e linhas das tabelas "Na tela". No backend, só o
dado de `busca/sinonimos.txt`. Tudo é apresentação (decisão do usuário de 2026-12-02): o contrato
dos componentes está em [`classes.md`](../classes.md#o-que-a-fase-6-integração-acrescentou).

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-25`](UC-25-listar-organizacoes.md), [`UC-43`](UC-43-consultar-historico-de-decisoes.md) | a `REJEITADA` mostra na lista só o status e "Ver histórico"; a `PENDENTE` que voltou da rejeição mantém "Rejeitada antes em… Motivo: …"; a frase "Ela volta para análise se a organização corrigir os dados." passa ao topo do histórico, quando aberto pelo "Ver histórico" de uma `REJEITADA` (`state.status`, chave nova do estado da navegação, ao lado de `state.nome`) | RF-08 / CA-25, CA-27 | Fase 6 |
| [`UC-03`](UC-03-entrar.md), [`transversal`](transversal-cadeia-de-seguranca.md) | a recusa feita só na tela também tira a mensagem de chegada do login, e o aviso de sessão expirada passa a sair em toda recusa, da tela ou do servidor; o `ProtectedRoute` leva `state.focarTitulo` ao desviar o visitante, e o foco vai ao título da tela de login; a tela "Sem permissão" ganha título principal, que recebe o foco, e, no `/gate`, "Esta página é de outro tipo de conta." com o link "Ir para a página inicial" no lugar de "Você não tem permissão para acessar esta página." | RF-04 / CA-11; RF-06 / CA-6, CA-7, CA-9 | Fase 6 |
| [`UC-42`](UC-42-consultar-ajuda.md), [`UC-06`](UC-06-editar-proprios-dados.md), [`UC-01`](UC-01-cadastrar-cidadao.md), [`UC-02`](UC-02-cadastrar-organizacao.md), [`UC-03`](UC-03-entrar.md) | o caso "Cadastrei o e-mail ou a data de nascimento errados", em "Você resolve aqui", no lugar de "Cadastrei o e-mail errado" (o do visitante, com os links "Entrar" e "Criar conta"; o "Entrar" entrou no `/gate`); a chegada por `/ajuda#email-ou-data-errados`, com o foco no título do caso; as dicas de "Meus dados" e a frase do e-mail conferido do login com o link "veja o que fazer na Ajuda"; dicas próprias do `ADMIN`, sem link | RF-32 / CA-1, CA-4; RF-05 / CA-12; RF-01 / CA-14; RF-03 / CA-10 | Fase 6 |
| [`UC-10`](UC-10-buscar-oportunidades.md) | a dica "Veja também as oportunidades para o público geral.", com o link para a mesma busca com `publicoPrioritario=GERAL` (no `/gate`; antes, sem `publicoPrioritario`); os termos novos do dicionário, só dado | RF-15 / CA-16, CA-20 | Fase 6 |
| [`UC-01`](UC-01-cadastrar-cidadao.md), [`UC-02`](UC-02-cadastrar-organizacao.md) | a colagem da data inteira mantém os formatos do PR 4 e ganha `aaaa-mm-dd`, com "Não entendemos a data colada. Digite o dia, o mês e o ano." para o texto com outros caracteres que não fecha data e, desde o `/gate`, para a data fora das faixas (dia de 1 a 31, mês de 1 a 12, ano de 1900 a 2100); com dois ou mais campos com erro no envio, o foco vai ao `ResumoDeErros`. Vale para os demais formulários de RNF-10 / CA-21 sem redesenho (linha "Depois de um erro ou de um sucesso", acima) | RF-01 / CA-13; RNF-10 / CA-11, CA-21 | Fase 6 |

### Fase 7 — verificação

Em 2026-12-06, com as decisões do usuário sobre
[`docs/cenarios/fase-7.md`](../../cenarios/fase-7.md). Nenhum caso de uso novo (44) e nenhum
endpoint novo (37 próprios). No backend, **uma classe nova**, o `PaginaInterceptor`, **uma
sobrescrita nova** do `ApiExceptionHandler` (`handleHttpMessageNotReadable`) e **uma assinatura
mudada** (`tratarErroInesperado(Exception ex, HttpServletRequest request)`), no trecho comum; nos
casos de uso, só regra dentro de métodos que já existem. No frontend, regra de tela e apresentação,
sem chamada nova ([`classes.md`](../classes.md#o-que-a-fase-7-verificação-acrescentou)).

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`transversal`](transversal-cadeia-de-seguranca.md) | seção 6, nova: o teto de `page` (42 949 672) no `PaginaInterceptor`, para as seis listagens paginadas; o valor ilegível do corpo com caminho vira `campos` com "Valor inválido.", e sem caminho continua o 400 genérico; o log do 500 com o método e o padrão da rota | RNF-03 / CA-1, CA-2; RS-23, RS-26, RS-33 | Fase 7 |
| [`UC-01`](UC-01-cadastrar-cidadao.md), [`UC-02`](UC-02-cadastrar-organizacao.md) | a idade comparada com `hoje.minusYears(18)` e `hoje.minusYears(121)`, sem somar anos à data recebida (os anos extremos dão 400, nunca 500); 29/02 completa 18 anos em 1º/03; com a data recusada, o e-mail não é consultado; na tela, a idade máxima em `validarData`, a comparação numérica e a colagem com ano fora de 1900 a 2100; o aviso "Não sabemos se a conta foi criada. …" no envio sem confirmação | RF-02 / CA-8 a CA-10; RF-01 / CA-13, CA-24; RS-34 | Fase 7 |
| [`UC-17`](UC-17-editar-oportunidade.md) | o piso do início na edição: diferente do gravado e antes do dia de `criadaEm`, 400 em `inicio`, antes da trava do RS-48; o igual ao gravado não é conferido | RF-13 / CA-14; RS-16 | Fase 7 |

O aviso de benefício da busca (RF-15 / CA-21), a barra do cabeçalho (RNF-10 / CA-22), os ícones
por tipo de mensagem e o `Alert` de tipo `alerta` (RNF-10 / CA-23) e o prazo antes do início no
cartão e no detalhe (RF-15 / CA-6) são só apresentação ou decisão da tela, sem chamada à API: ficam
na lista de componentes de [`classes.md`](../classes.md#o-que-a-fase-7-verificação-acrescentou),
sem redesenho de [UC-10](UC-10-buscar-oportunidades.md) nem de [UC-11](UC-11-ver-detalhe-da-oportunidade.md).

### Descrição no cartão

Em 2026-12-08, com as decisões do usuário sobre
[`docs/cenarios/descricao-no-cartao.md`](../../cenarios/descricao-no-cartao.md). Nenhum caso de uso
novo (44), nenhum endpoint novo (37 próprios) e nenhuma assinatura mudada. Um campo novo em dois
DTOs de resposta, um método novo de entidade e a migração `V6`, que só muda dados de demonstração
([`classes.md`](../classes.md#o-que-a-descrição-no-cartão-acrescentou)). Desenhado pelo
orquestrador, sem o `uml-architect` (sem cota do modelo até 12/12).

| Arquivo | O que mudou | Requisito | Onde |
|---|---|---|---|
| [`UC-10`](UC-10-buscar-oportunidades.md) | `resumo` em cada `OportunidadeResponse`, de `Oportunidade.resumoDaDescricao()`, sem consulta a mais; na tela, o resumo logo abaixo do título, em até 2 linhas | RF-15 / CA-22; RS-20, RS-22 | descrição no cartão |
| [`UC-16`](UC-16-listar-minhas-oportunidades.md) | `resumo` em cada `MinhaOportunidadeResponse`, pela mesma regra | RF-12 / CA-8; RS-20, RS-22 | descrição no cartão |

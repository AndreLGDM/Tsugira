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
  a chamada.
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
| 401 em qualquer chamada que não seja a recuperação da sessão (UC-05) | o `SessaoProvider` esquece o usuário e a tela leva ao login | RF-06 / CA-1 |
| Operação pública com cookie de sessão inválido | o cookie é ignorado e a operação responde normalmente | RS-09, [ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md) |
| Formulário com erro que a tela já consegue ver | a mensagem aparece junto ao campo e a API não é chamada | RS-17 |
| Envio de formulário à API, do acionamento até a resposta | o botão de envio é o `Button` com `carregando` (`disabled` e `aria-busy="true"`): um segundo acionamento não faz outra chamada. Quando a resposta chega, de sucesso ou de erro, `carregando` volta a falso. Está desenhado em UC-01 e UC-03 e vale para os demais formulários | RNF-09 / CA-2 |
| Campo de senha, em qualquer formulário | `Input` com `type="password"`, que traz o botão "Mostrar senha" e "Ocultar senha"; acioná-lo não envia o formulário nem chama a API | RNF-09 / CA-1 |
| Campo obrigatório, em qualquer formulário | `FormField` com `obrigatorio`; campo opcional, como o `link` da organização, não leva a indicação | RNF-09 / CA-3 |
| Corpo malformado, parâmetro de tipo errado ou parâmetro obrigatório ausente | 400 no formato padrão | RS-23 |
| Erro inesperado | 500 com "Ocorreu um erro inesperado. Tente de novo mais tarde." | RS-23 |
| Toda resposta | `application/problem+json` nos erros; cabeçalhos de segurança padrão | RS-23, RS-25 |

Nos casos de uso protegidos, os fluxos 401 e 403 de perfil são desenhados mesmo assim, porque
todo requisito de autorização precisa aparecer no diagrama do caso de uso.

## Índice

| UC | Arquivo | Endpoint | Perfil |
|---|---|---|---|
| — | [`transversal-cadeia-de-seguranca.md`](transversal-cadeia-de-seguranca.md) | todos | — |
| UC-01 | [`UC-01-cadastrar-cidadao.md`](UC-01-cadastrar-cidadao.md) | `POST /api/usuarios` | público |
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
| UC-18 | [`UC-18-remover-oportunidade.md`](UC-18-remover-oportunidade.md) | `DELETE /api/oportunidades/{id}` | `ORGANIZACAO`, `ADMIN` |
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
| UC-30 | [`UC-30-remover-categoria.md`](UC-30-remover-categoria.md) | `DELETE /api/categorias/{id}` | `ADMIN` |
| UC-31 | [`UC-31-listar-usuarios.md`](UC-31-listar-usuarios.md) | `GET /api/usuarios` | `ADMIN` |
| UC-32 | [`UC-32-desativar-ou-reativar-usuario.md`](UC-32-desativar-ou-reativar-usuario.md) | `PUT /api/usuarios/{id}/situacao` | `ADMIN` |
| UC-33 | [`UC-33-criar-admin-na-inicializacao.md`](UC-33-criar-admin-na-inicializacao.md) | nenhum (inicialização) | — |
| UC-34 | [`UC-34-carregar-dados-de-demonstracao.md`](UC-34-carregar-dados-de-demonstracao.md) | nenhum (inicialização) | — |
| UC-35 | [`UC-35-consultar-sobre-o-nome.md`](UC-35-consultar-sobre-o-nome.md) | nenhum (só frontend) | público |

UC-35 é uma página estática: o diagrama dele só tem participantes do frontend, sem controller,
service, repository nem `MySQL`.

São 32 endpoints. A lista final, com o requisito, a fatia de construção e a rota do contrato
OpenAPI (`GET /v3/api-docs`), está em
[`../../05-arquitetura.md`](../../05-arquitetura.md#endpoints).

---
name: security-baseline
description: Requisitos de segurança do projeto e como cumprir cada um em Spring e em React. Carregue ao planejar segurança, ao implementar qualquer endpoint, formulário ou tela com dados, e ao revisar um diff.
---

# Linha de base de segurança

**Fonte de verdade:** `docs/03-seguranca.md` — ameaças STRIDE por fluxo e os requisitos `RS-01` a
`RS-35`, cada um com o enunciado completo e os testes que o comprovam — e os ADR-008 a ADR-013, o
ADR-015 e o ADR-019 em `docs/decisoes/`. Esta skill só resume **como cumprir** cada RS; antes de implementar ou revisar,
leia o RS no documento. Se a skill e o documento divergirem, vale o documento — e corrija a skill.

O público é vulnerável e o sistema guarda dados pessoais: nenhuma funcionalidade está pronta sem
atender os requisitos que se aplicam a ela, cada um com teste que leva o identificador no nome
(`"RS-11: responde 403 quando o registro é de outro dono"`).

## Como cumprir cada RS

| Tema | RS | No backend (Spring) | No frontend (React) |
|---|---|---|---|
| Senha | RS-01, RS-02 | codificador BCrypt do Spring Security, custo padrão ou maior; política no DTO de cadastro e no de troca de senha: de 8 caracteres a 72 bytes em UTF-8, uma letra e um número | mesma regra no formulário (bytes com `TextEncoder`); mensagens do RS-02 |
| Login | RS-03, RS-04 | provedor de autenticação padrão: toda falha vira o mesmo 401 "E-mail ou senha inválidos.", inclusive e-mail malformado e senha acima de 72 bytes (o DTO de login não valida formato); contador por e-mail normalizado, com relógio injetado e teto de 10 000 e-mails, consultado **antes** de conferir a senha; bloqueado responde 429; "senha atual" usa o mesmo contador | mostra a mensagem do 401 e a do 429 |
| Token | RS-05, RS-06 | suporte a JWT do Spring Security (servidor de recursos), HS256, chave do ambiente; só `sub`, `iat` e `exp`; 30 minutos, sem renovação; ao autenticar, carrega o usuário pelo `sub`: inexistente ou inativo é 401, e o perfil vem do banco | nunca lê nem decodifica o token |
| Sessão | RS-07 | token só em cookie `HttpOnly`, sempre `Secure` (sem chave para desligar), `SameSite=Strict`, `Path=/api`, `Max-Age` igual à duração; lido só do cookie; sair, exclusão da conta e 401 de sessão inválida apagam o cookie | só o `apiClient` fala com a API, enviando `credentials`; nada em `localStorage` nem `sessionStorage`; a sessão é recuperada consultando os próprios dados |
| CSRF | RS-08 | proteção CSRF **ligada**, no arranjo de página única do Spring Security (`csrf.spa()`, cookie `XSRF-TOKEN`, cabeçalho `X-XSRF-TOKEN`) mais o `CsrfCookieFilter` logo depois do `CsrfFilter`, para o cookie vir já na primeira resposta (ADR-021); nenhum `GET` altera dados; em teste MockMvc de escrita, o pós-processador `csrf()` | o `apiClient` copia o cookie `XSRF-TOKEN` para o cabeçalho em `POST`, `PUT` e `DELETE` |
| Autorização | RS-09 a RS-12 | negar por padrão, com a lista fechada de operações públicas do RS-09; perfil por operação na configuração de segurança; a exclusão da própria conta só para `CIDADAO` e `ORGANIZACAO` (o `ADMIN` recebe 403 pela regra de perfil, sem exceção no service); dono conferido **no service**, com o usuário da sessão; DTO de entrada sem `status`, dono nem ids; `perfil` existe só nos DTOs de cadastro, com `@Null`, para responder 400 em qualquer nível do corpo (cidadão; organização no topo e em `responsavel`; ADR-015); nos demais DTOs, campo de controle no corpo é ignorado, sem regra global de campo desconhecido | menu e rota por perfil são conforto, não controle: 401 leva ao login, 403 mostra a mensagem de RF-06 |
| Verificação | RS-13 a RS-15, RS-35 | status da organização lido do banco em cada operação; `APROVADA` para criar e editar oportunidade, listar inscrições e alterar status; a consulta pública filtra organização aprovada **na consulta**; cada decisão do `ADMIN` acrescenta um registro ao histórico, com data, autor e motivo, nunca sobrescrito; com a organização `APROVADA`, um `nome` diferente do gravado na edição do perfil responde 400 com "O nome não pode ser alterado depois da aprovação." no campo `nome` e nada é gravado (o mesmo nome passa) | mostra "Sua organização ainda não foi aprovada para publicar."; com a organização aprovada, o campo do nome aparece bloqueado, com a explicação "O nome não pode ser alterado depois da aprovação." |
| Validação | RS-16, RS-17 | `@Valid` em todo DTO e em parâmetro de busca; tamanho máximo em todo texto; e-mail sempre **normalizado** antes de gravar e comparar (aparar espaços e passar a minúsculas, sem remover acentos); e-mail **validado** (formato, até 254 caracteres, só ASCII) apenas onde é definido, no cadastro; o DTO de login não valida o formato | mesmas regras no formulário, mensagem junto ao campo, sem chamar a API quando inválido |
| Injeção | RS-18 | métodos derivados ou consulta com parâmetros nomeados; nenhuma concatenação em JPQL ou SQL | — |
| Banco | RS-19 | conexão por `DB_URL`, `DB_TEST_URL` (testes), `DB_USER` e `DB_PASSWORD`, sem valor padrão; usuário `tsugira_app`; nunca `root` | — |
| XSS | RS-20, RS-21 | `link` só `https://` com nome de servidor, até 255 caracteres; texto guardado como veio | sem `dangerouslySetInnerHTML`, `innerHTML` nem `eval`; link só é renderizado se começar com `https://`, com `target="_blank"` e `rel="noopener noreferrer"`; nenhum script de outro site |
| Exposição de dados | RS-22, RS-23 | `Response` separado da entidade, sem senha, hash nem token; cada perfil recebe só o que RF-23 e RF-25 permitem; data de nascimento só em "Meus dados" (`GET /api/usuarios/eu`), nunca nas respostas de login e de cadastro; tratador global em `application/problem+json`, sem rastro, classe, tabela nem SQL; 401, 403 e 500 no mesmo formato | mostra a mensagem da API, nunca o erro bruto |
| CORS e cabeçalhos | RS-24, RS-25 | frontend e API no mesmo host; CORS com uma origem, vinda do ambiente, com credenciais; nunca `*`; cabeçalhos padrão do Spring Security intactos | o `apiClient` chama a API por caminho relativo (`/api`), pelo proxy do Vite; nenhum endereço absoluto da API |
| Abuso | RS-04, RS-26 | página padrão de 20 e máxima de 50, pela configuração de paginação do Spring Data; ordenação fixa no servidor: o `sort` do cliente é ignorado e nunca chega à consulta | paginação na tela, sem enviar `sort` |
| Segredos | RS-27, RS-29 | tudo por variável de ambiente, sem valor padrão; sem chave de 32 bytes o backend não inicia; `ADMIN` criado na inicialização a partir do ambiente; dados de demonstração só quando ativados, com senha do ambiente; nenhum hash no repositório | nenhum segredo em variável `VITE_` |
| Dependências | RS-28 | Dependabot (`maven`) e OSV-Scanner no job `seguranca`, com as dependências transitivas | Dependabot (`npm`) e `npm audit --audit-level=high` |
| LGPD | RS-30 a RS-33 | só nome, e-mail, senha e data de nascimento; aceite obrigatório no cadastro; troca de senha e exclusão pedem a senha atual, no corpo; exclusão em uma transação, sem sobra de dado pessoal; log só com ids | caixa de aceite desmarcada, junto do aviso de privacidade; sem `console` |
| Regra do edital | RS-34 | idade de 18 anos conferida no service, com relógio injetado no fuso de Brasília, para cidadão e para organização | espelha a regra; quem decide é a API |

## Regras para quem implementa

- Antes de usar classe, anotação ou função de Spring Security, JPA ou React ainda não confirmada,
  consulte a documentação atual no Context7. Não invente API. Isso vale em dobro para o suporte a
  JWT, o arranjo de CSRF para página única e a captura de log em teste.
- Mensagens de erro para o usuário em português, sem detalhe interno (nome de tabela, classe, SQL).
- Nunca registre em log: senha, token, cookie, e-mail, nome, data de nascimento, mensagem de
  inscrição, corpo de requisição. No log, a pessoa é só o id.
- Nenhum segredo com valor padrão no código ("fallback" de chave JWT é reprovação).
- Um 403 inesperado em `POST`, `PUT` ou `DELETE` quase sempre é o token CSRF faltando: envie o
  cabeçalho (ou use `csrf()` no teste). **Nunca** desligue a proteção para "fazer funcionar".
- Operação pública nova, campo pessoal novo ou biblioteca nova: pare. Primeiro muda
  `docs/03-seguranca.md` (e, para biblioteca, um ADR).

## Regras para quem revisa

Para cada RS-xx aplicável ao diff, responda **atendido** ou **não atendido**, com arquivo, linha e
o teste que comprova. RS sem teste é "não atendido", salvo os que o documento marca como
verificados por CI ou revisão. Procure também:

- segredos: `git diff main...HEAD` por chaves, senhas, tokens, URLs com credenciais; propriedade
  de segredo com valor padrão; hash `$2a$`, `$2b$` ou `$2y$` fora da pasta de testes;
- `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `localStorage`, `sessionStorage`, `console`;
- concatenação em consultas; liberação de acesso fora da lista do RS-09; `csrf` desabilitado ou
  com rota ignorada; cabeçalho de segurança desabilitado; CORS com `*`;
- endpoint novo sem regra de perfil ou sem teste de 401 e 403; operação com id sem conferência de
  dono no service; entidade JPA devolvida por controller; listagem que repassa à consulta o `sort`
  vindo do cliente; data de nascimento em resposta de login ou de cadastro;
- dado pessoal ou senha em URL ou em chamada de log; redirecionamento com destino vindo da URL
  (só caminho interno);
- dependência nova: confirme necessidade e vulnerabilidades conhecidas (`npm audit` no frontend,
  OSV-Scanner no backend).

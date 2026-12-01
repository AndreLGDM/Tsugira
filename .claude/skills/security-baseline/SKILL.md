---
name: security-baseline
description: Requisitos de segurança do projeto e como cumprir cada um em Spring e em React. Carregue ao planejar segurança, ao implementar qualquer endpoint, formulário ou tela com dados, e ao revisar um diff.
---

# Linha de base de segurança

**Fonte de verdade:** `docs/03-seguranca.md` (modelo de ameaças STRIDE e requisitos numerados
RS-xx, cada um com sua forma de verificação). Esta skill lista o mínimo exigido por tema e como
cumprir. Depois que a Fase 2 for aprovada, use sempre os números RS-xx daquele documento; se esta
skill e o documento divergirem, vale o documento — e corrija a skill.

O público é vulnerável e o sistema guarda dados pessoais: nenhuma funcionalidade está pronta sem
atender os requisitos que se aplicam a ela, cada um com teste.

## Requisitos mínimos por tema

| Tema | Requisito | Como cumprir | Verificação |
|---|---|---|---|
| Autenticação | senha com BCrypt; política mínima de senha; JWT de curta duração; erro de login genérico | encoder BCrypt do Spring Security; validação no DTO de cadastro; mesma mensagem para e-mail inexistente e senha errada | teste de service e de controller |
| Sessão | local do token no navegador decidido em ADR, com riscos de XSS e CSRF de cada opção | seguir o ADR; nenhum outro lugar guarda o token | revisão + teste do cliente HTTP |
| Autorização | perfil em cada endpoint **e** dono do recurso | regra de perfil na configuração de segurança; checagem de dono no service (organização só mexe nas próprias oportunidades e só vê inscrições delas; cidadão só vê as próprias inscrições) | teste de **403** para cada caso |
| Verificação | organização `PENDENTE` ou `REJEITADA` não publica nem aparece na busca; só ADMIN muda o status; aprovação registrada com data e autor | checagem no service; consulta pública filtra por organização aprovada | testes de service e de repository |
| Validação | Bean Validation em todo DTO de entrada; espelhada no formulário; limites de tamanho | `@Valid` no controller; mesmas regras no componente de formulário | teste de **400** + teste do formulário |
| Injeção | só consultas parametrizadas via JPA | métodos derivados ou parâmetros nomeados; nenhuma concatenação de SQL/JPQL | busca por concatenação no diff |
| Banco | a aplicação conecta com usuário próprio de privilégio mínimo, nunca `root`; a senha de `root` nunca é pedida nem gravada | usuário `ponte_app` criado por `db/criar-banco.sql`, com permissão só em `ponte_dev` e `ponte_test`; credenciais só no `.env` | revisão de `db/criar-banco.sql`, do `.env.example` e da configuração de conexão; busca por `root` no diff |
| XSS | sem `dangerouslySetInnerHTML`; link externo de oportunidade só `https`, com `rel="noopener noreferrer"` | validar o esquema no backend e renderizar com o atributo no frontend | teste de validação + teste do componente |
| Exposição de dados | DTO de saída nunca tem hash de senha nem campo interno; erro sem stack trace | DTOs de saída separados das entidades; tratador global de erros | teste de controller confere o corpo |
| CORS e cabeçalhos | origem do frontend explícita; cabeçalhos padrão do Spring Security mantidos | origem por variável de ambiente; não desabilitar os cabeçalhos padrão | teste de controller |
| Abuso | limite de tentativas de login; paginação com tamanho máximo | conforme o ADR da Fase 2; teto de `size` no backend | teste de bloqueio + teste de paginação |
| Segredos | tudo por variável de ambiente; `.env` no `.gitignore`; `.env.example` commitado; varredura no CI | nenhum valor real em código, YAML ou teste | job `seguranca` do CI (gitleaks) |
| Dependências | Dependabot ativo; verificação de vulnerabilidades no CI | `.github/dependabot.yml` + passo do CI | job `seguranca` do CI |
| LGPD | coleta mínima; consentimento no cadastro; usuário edita e exclui a própria conta; nenhum dado pessoal em log | sem campos sensíveis (raça, gênero, deficiência, orientação, renda); aviso no campo de mensagem da inscrição | testes + busca por dados pessoais em chamadas de log |
| Regra do edital | data de nascimento obrigatória; menor de 18 não se cadastra | validação **no backend** (o frontend só espelha) | teste de service e de controller |

## Regras para quem implementa

- Antes de usar classe, anotação ou função de Spring Security, JPA ou React ainda não confirmada,
  consulte a documentação atual no Context7. Não invente API.
- Mensagens de erro para o usuário em português, sem detalhe interno (nome de tabela, classe, SQL).
- Nunca registre em log: senha, token, e-mail, data de nascimento, mensagem de inscrição.
- Nenhum segredo com valor padrão no código ("fallback" de chave JWT é reprovação).

## Regras para quem revisa

Para cada RS-xx aplicável ao diff, responda **atendido** ou **não atendido**, com arquivo, linha e
o teste que comprova. RS sem teste é "não atendido". Procure também:

- segredos: `git diff main...HEAD` por chaves, senhas, tokens, URLs com credenciais;
- `dangerouslySetInnerHTML`, `innerHTML`, concatenação em consultas, `permitAll` novo;
- endpoint novo sem regra de perfil ou sem teste de 401/403;
- dependência nova: confirme necessidade e vulnerabilidades conhecidas (`npm audit` no frontend).

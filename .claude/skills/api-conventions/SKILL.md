---
name: api-conventions
description: Convenções da API REST e do banco do projeto - rotas, DTOs, paginação, formato de erro, códigos HTTP e migrações Flyway. Carregue ao desenhar ou implementar endpoints, DTOs, entidades, migrações ou dados de demonstração.
---

# Convenções de API e banco

As rotas, classes e tabelas reais são as de `docs/04-uml/` e `docs/05-arquitetura.md`. Esta skill
dá a forma; ela não autoriza criar nada que não esteja nos diagramas.

## Rotas

- Prefixo `/api`; recursos com **substantivo no plural**, em português, minúsculo e sem acento:
  `/api/oportunidades`, `/api/categorias`, `/api/inscricoes`, `/api/organizacoes`, `/api/usuarios`.
- Verbos HTTP no lugar de verbos na URL: `GET` lista/detalha, `POST` cria, `PUT` atualiza,
  `DELETE` remove. Ação que não é CRUD vira sub-recurso (ex.: status de uma inscrição).
- Recurso do próprio usuário não recebe id na URL vindo do cliente quando o token já identifica.

## DTOs

- Entrada e saída **separadas das entidades**: `<Recurso>Request` e `<Recurso>Response`.
- Todo `Request` tem Bean Validation com limites de tamanho; o controller recebe com `@Valid`.
- `Response` nunca leva hash de senha nem campos internos.
- Entidade JPA nunca é serializada direto.

## Paginação

- Toda listagem é paginada: `?page=0&size=20`. `size` tem teto de 50 no backend (RS-26); acima
  do teto, o backend devolve 50.
- A resposta devolve o conteúdo e os metadados de página (total de elementos e de páginas).

## Erros — um formato único

`application/problem+json` (RFC 9457, suporte nativo do Spring), com mensagens em português e sem
stack trace. Erros de validação acrescentam a propriedade `campos`:

```json
{
  "type": "about:blank",
  "title": "Dados inválidos",
  "status": 400,
  "detail": "Um ou mais campos estão inválidos.",
  "campos": { "titulo": "O título é obrigatório." }
}
```

Confirme no Context7 a API atual do Spring para isso antes de implementar.

| Código | Quando |
|---|---|
| 200 | leitura ou atualização com corpo |
| 201 | criação; `Location` só quando o recurso criado tem rota de leitura por id (hoje, só `POST /api/oportunidades`) |
| 204 | remoção ou ação sem corpo |
| 400 | validação falhou |
| 401 | sem token, token inválido ou login falhou (mensagem genérica, RS-03) |
| 403 | perfil sem permissão **ou** não é dono do recurso (inclui CSRF ausente, RS-08) |
| 404 | recurso não existe |
| 409 | conflito (e-mail já cadastrado, inscrição duplicada) |
| 429 | login bloqueado por excesso de tentativas (RS-04, ADR-010) |

## Banco e Flyway

- MySQL 8 instalado direto no Windows, sem Docker (ADR-002). Dois schemas: `tsugira_dev`
  (desenvolvimento) e `tsugira_test` (testes; o Flyway o recria antes da suíte). Quem os cria é o
  usuário, executando `db/criar-banco.sql`.
- A aplicação conecta com `tsugira_app`, que só tem permissão nesses dois schemas. Nunca `root`.
  Conexão por variáveis de ambiente: `DB_URL`, `DB_TEST_URL`, `DB_USER`, `DB_PASSWORD`.
- Migrações em `backend/src/main/resources/db/migration`, nome `V<n>__descricao_em_snake_case.sql`.
- **Migração aplicada nunca é editada**: correção é uma migração nova.
- Tabelas e colunas em `snake_case`, português, sem acento; tabela no singular.
- Toda tabela: `id BIGINT AUTO_INCREMENT PRIMARY KEY`; datas de criação quando o requisito pedir.
- Chaves estrangeiras e restrições de unicidade **nomeadas** (`fk_inscricao_usuario`,
  `uk_inscricao_usuario_oportunidade`); índice em toda coluna usada em filtro da busca pública.
- O schema é criado só pelo Flyway; o JPA apenas valida (nunca gera tabelas).
- Dados de demonstração (seed) ficam separados das migrações de schema e nunca contêm dado real
  de pessoa nem senha em texto puro.
- Nada de categoria ou dado de saúde, esporte ou religião (regra do edital).

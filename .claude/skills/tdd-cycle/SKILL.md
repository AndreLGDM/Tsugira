---
name: tdd-cycle
description: Ciclo TDD do projeto (vermelho, verde, refatorar), comandos de teste e cobertura, padrão de nomes e o que testar em cada camada. Carregue antes de escrever qualquer teste ou código de produção de backend ou frontend.
---

# Ciclo TDD

## Passo a passo

1. **Vermelho.** Escreva o teste a partir do diagrama de sequência e do critério de aceitação.
   Rode e **veja falhar pelo motivo certo** (asserção, não erro de compilação alheio ao teste).
   Commit: `test: <o que o teste exige> (RF-xx)`.
2. **Verde.** Escreva o mínimo de código de produção para passar. Rode a suíte inteira da camada.
   Commit: `feat: ...` ou `fix: ...`.
3. **Refatorar.** Só com tudo verde, sem mudar comportamento. Commit: `refactor: ...`.

Ordem dentro de uma fatia: teste de service → service → teste de controller → controller → teste
de repository (só se houver consulta própria) → teste de componente → componente → teste de
página → página. Exceção: quando o controller depende de uma consulta JPQL própria, o teste de
repository dessa consulta vem antes do teste de controller, porque este roda contra o `tsugira_test`.

## Comandos (PowerShell: use `;`, não `&&`)

| Para | Comando |
|---|---|
| Backend, uma classe de teste | `cd backend; mvn test "-Dtest=OportunidadeServiceTest"` |
| Backend, tudo | `cd backend; mvn test` |
| Backend, tudo + JaCoCo (falha abaixo do limite) | `cd backend; mvn verify` |
| Frontend, um arquivo | `cd frontend; npx vitest run src/components/Card/Card.test.jsx` |
| Frontend, tudo | `cd frontend; npm test` |
| Frontend, cobertura (falha abaixo do limite) | `cd frontend; npm run coverage` |

## Nomes

- Java: classe `<ClasseTestada>Test`; método `acao_deveResultado_quandoCondicao`; identificador do
  requisito no `@DisplayName`: `@DisplayName("RS-05: retorna 403 quando a organização não é dona")`.
- Frontend: arquivo `<Componente>.test.jsx` ao lado do componente;
  `it('RF-07: mostra erro quando o prazo já passou', ...)`.
- Cada critério de aceitação e cada RS-xx aplicável tem pelo menos um teste com o identificador.

## O que testar em cada camada

| Camada | Como | Casos obrigatórios |
|---|---|---|
| Service | JUnit 5 + Mockito (repositories mockados), **sem banco** | **toda** regra de negócio tem teste aqui: dono do recurso, não encontrado, conflito, limites; o teste de controller não substitui este |
| Controller | MockMvc com a cadeia de segurança ativa, exercitando a aplicação inteira até o schema `tsugira_test` (decisão do usuário na Fase 4) | 200/201, **400** (validação), **401** (sem token), **403** (perfil errado e dono errado), 404, 409; fluxos de mais de uma requisição |
| Repository | MySQL real: schema `tsugira_test` do MySQL local, só para consultas próprias | filtros, paginação, restrições de unicidade |
| Componente React | Testing Library, por comportamento (papel, rótulo, texto) | renderização, interação, acessibilidade do rótulo |
| Página React | Testing Library com o cliente HTTP mockado | carregando, vazio, erro, sucesso, rota protegida |

Teste comportamento, não implementação. Sem testes de getters, setters ou configuração.

## Banco nos testes (sem Docker, ADR-002)

- Os testes de repository usam o schema **`tsugira_test`** do MySQL instalado na máquina, com o
  usuário `tsugira_app` e as credenciais do `.env` (`DB_TEST_URL`, `DB_USER`, `DB_PASSWORD`). Nunca
  `tsugira_dev`, nunca `root`.
- O Flyway **limpa e recria** `tsugira_test` antes da suíte: cada execução parte do schema vazio
  mais as migrações. Nenhum teste depende de dado deixado por outro.
- **Falha de conexão tem de ser óbvia.** Se o MySQL estiver parado, o schema não existir ou a
  senha estiver errada, a suíte para logo no início com uma mensagem em português que diga o que
  aconteceu e o que fazer (iniciar o serviço do MySQL, executar `db/criar-banco.sql`, conferir o
  `.env`) — e não com dezenas de testes vermelhos por motivo indireto.
- No CI, o mesmo schema vem de um MySQL 8 em `services:` do job de backend.

## Limites de cobertura

- Backend: JaCoCo, linhas ≥ 80% em `service` e `controller` (o `mvn verify` falha abaixo disso).
- Frontend: v8, linhas ≥ 70% (o `npm run coverage` falha abaixo disso). O relatório precisa do
  reporter `json-summary`, que o CI lê em `frontend/coverage/coverage-summary.json`.

## Proibido

- Escrever código de produção sem um teste vermelho antes.
- **Alterar um teste para ele passar.** Se o teste estiver errado, quem implementa para, explica o
  motivo e a correção entra em commit próprio, justificada no PR.
- Desabilitar teste (`@Disabled`, `it.skip`) ou baixar limite de cobertura.

## Exemplo (service)

```java
@Test
@DisplayName("RS-05: lança AcessoNegadoException quando a organização não é dona da oportunidade")
void atualizar_deveNegar_quandoOrganizacaoNaoForDona() {
    when(oportunidadeRepository.findById(1L)).thenReturn(Optional.of(oportunidadeDeOutraOrganizacao));

    assertThrows(AcessoNegadoException.class, () -> service.atualizar(1L, request, usuarioLogado));

    verify(oportunidadeRepository, never()).save(any());
}
```

Os nomes de classes e métodos do exemplo são ilustrativos: os reais vêm de `docs/04-uml/classes.md`.

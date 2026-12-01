---
name: gate
description: Portão de qualidade - testes, cobertura, contrato, revisão de código e de segurança. Qualquer reprovação bloqueia o PR.
disable-model-invocation: true
---

Avalie a branch atual contra `main`. Você **não corrige nada** aqui: só mede e relata. Execute
todos os passos mesmo que um reprove, para o relatório sair completo.

1. **Testes e cobertura (Bash).** Se `backend/pom.xml` existir: `cd backend; mvn -B verify` e
   leia a cobertura de linhas em `backend/target/site/jacoco/jacoco.csv`. Se
   `frontend/package.json` existir: `cd frontend; npm run lint; npm run coverage` e leia
   `frontend/coverage/coverage-summary.json`. Em fase de planejamento (sem código), registre
   "não se aplica".
2. **Revisores em paralelo** — acione os três na **mesma mensagem**, passando a lista de arquivos
   de `git diff --name-only main...HEAD` e os RF/UC/RS da fatia:
   - `contract-guardian`: métodos públicos e chamadas de API sem diagrama;
   - `code-reviewer`: qualidade e excesso de código (ponytail-review no diff);
   - `security-reviewer`: cada RS-xx aplicável, segredos e dependências.
3. **`/security-review`** nas mudanças pendentes.
4. **Grafo.** `graphify update .`; se documentos mudaram, `/graphify . --update`.
5. **Relatório**, exatamente neste formato:

```
PORTÃO: VERDE | VERMELHO

Testes
  backend:  passou | falhou | não se aplica   (N testes)
  frontend: passou | falhou | não se aplica   (N testes)
  lint:     passou | falhou | não se aplica

Cobertura de linhas
  backend  (service + controller): NN,N %   (mínimo 80 %)
  frontend:                        NN,N %   (mínimo 70 %)

Contrato (contract-guardian)
  métodos e chamadas sem diagrama: N
    - arquivo:linha — item

Código (code-reviewer / ponytail-review)
  bloqueantes: N
    - arquivo:linha — achado
  sugestões: N

Segurança (security-reviewer + /security-review)
  RS-01: atendido | NÃO ATENDIDO — evidência (teste ou arquivo:linha)
  ...
  segredos encontrados: N
  dependências vulneráveis: N
```

O portão é **VERDE** só se: todos os testes e o lint passam, as duas coberturas estão no mínimo ou
acima, há zero item sem diagrama, zero achado bloqueante, todo RS-xx aplicável está atendido, e
não há segredo nem vulnerabilidade alta. Caso contrário é **VERMELHO**: liste o que corrigir e
quem corrige (`backend-dev`, `frontend-dev`, `test-writer` ou `uml-architect`). PR não é aberto
com portão vermelho.

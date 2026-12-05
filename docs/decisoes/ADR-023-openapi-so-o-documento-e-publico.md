# ADR-023 — Contrato OpenAPI e interface do Swagger só no perfil `dev`

- **Situação:** Aceito (Fase 4, 2026-12-01). **Revisto em 2026-12-05**, por decisão do usuário
  depois da primeira subida no Northflank: dizia "`GET /v3/api-docs` é público em qualquer ambiente".
- **Contexto.** Na primeira subida, o log avisou que `/v3/api-docs` vem ligado por padrão. O contrato
  não tem dados, mas entrega a quem sonda o site publicado o mapa de rotas, parâmetros e erros.
- **Decisão.** O `application.properties` traz `springdoc.api-docs.enabled=false` e
  `springdoc.swagger-ui.enabled=false`; só o `application-dev.properties` liga os dois, mais
  `springdoc.swagger-ui.csrf.enabled=true` (envia o `X-XSRF-TOKEN`). `GET /v3/api-docs` e os três
  pares da interface (`/swagger-ui.html`, `/swagger-ui/**`, `/v3/api-docs/swagger-config`) só entram
  na lista pública do RS-09 no perfil `dev`; fora dele, respondem 401, como toda rota fora da lista.
- **Alternativas.** Contrato público em todo ambiente (a decisão anterior): uma rota pública a mais
  na publicação. Contrato só com login: o cookie de sessão tem `Path=/api` e não chega a `/v3`.
- **Consequência.** O avaliador não vê o contrato no site publicado; vê no perfil `dev` local, em
  `/v3/api-docs` e `/swagger-ui.html`. Testes provam o 401 fora do perfil e o 200 com ele (RS-09).

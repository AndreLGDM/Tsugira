# ADR-023 — Contrato OpenAPI público; interface do Swagger só no perfil `dev`

- **Situação:** Aceito (Fase 4, 2026-12-01), com a interface ligada no perfil `dev` a pedido do usuário.
- **Contexto.** O RS-09 só lista "ler o contrato OpenAPI". A interface do Swagger, útil para testar
  a API, pede três rotas públicas: `/swagger-ui.html`, `/swagger-ui/**`, `/v3/api-docs/swagger-config`.
- **Decisão.** `GET /v3/api-docs` é público em qualquer ambiente (RR-12). A dependência é
  `springdoc-openapi-starter-webmvc-ui`, com `springdoc.swagger-ui.enabled=false` no padrão; só
  `application-dev.properties` liga a interface e `springdoc.swagger-ui.csrf.enabled=true` (envia
  o `X-XSRF-TOKEN`). Os três pares da interface entram na lista pública só quando a interface está
  ligada; fora do perfil `dev`, respondem 401 como toda rota fora da lista.
- **Alternativas.** Sem interface em nenhum ambiente: mais fechado, mas tira a ferramenta de teste
  manual. Interface sempre ligada: três rotas públicas a mais na entrega. Contrato só com login: o
  cookie de sessão tem `Path=/api` e não é enviado a `/v3`.
- **Consequência.** No perfil `dev`, a interface fica em `/swagger-ui.html` e as chamadas dela a
  `/api` levam o cookie de sessão e o token CSRF; testes provam o 401 sem o perfil e o acesso com ele.

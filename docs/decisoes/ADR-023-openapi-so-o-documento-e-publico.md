# ADR-023 — Do springdoc, só `GET /v3/api-docs` é público; sem a interface do Swagger

- **Situação:** Proposto (Fase 4, 2026-12-01); aguarda a aprovação do usuário.
- **Contexto.** A lista fechada do RS-09 só tem "ler o contrato OpenAPI". A interface do Swagger
  pede mais três rotas públicas (`/swagger-ui.html`, `/swagger-ui/**`,
  `/v3/api-docs/swagger-config`): o cookie de sessão tem `Path=/api` e não chega a elas.
- **Decisão.** A nona operação pública é o par `GET /v3/api-docs`, caminho padrão do springdoc,
  em qualquer ambiente: o documento não tem dados (RR-12). A dependência é
  `springdoc-openapi-starter-webmvc-api`, que não traz a interface. Qualquer outra rota do
  springdoc responde 401, como toda rota fora da lista.
- **Alternativas.** Interface ligada no desenvolvimento: exige ampliar o RS-09 e criar um perfil
  de ambiente que o projeto não tem. Contrato só com login: o cookie não é enviado a `/v3`.
- **Consequência.** O avaliador lê o JSON em `http://localhost:8080/v3/api-docs`; a lista legível
  dos 32 endpoints está em `05-arquitetura.md`. O pedido da seção 7 de `03-seguranca.md`, de a
  interface do Swagger enviar o token CSRF, deixa de se aplicar.

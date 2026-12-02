# ADR-026 — O filtro do JWT é registrado à mão, sem o configurer `oauth2ResourceServer()`

- **Situação:** Proposto (fatia 1, 2026-12-01); aguarda o aceite do usuário.
- **Contexto.** O contrato ligava o JWT por `oauth2ResourceServer().bearerTokenResolver(...)`. No
  Spring Security 7.2 esse configurer dispensa da proteção CSRF toda requisição em que o resolvedor
  acha um token, e aqui o token é o cookie de sessão (ADR-009): toda escrita autenticada passaria
  sem o token CSRF (RS-08). `SecurityConfigTest.put_deveResponder403_semTokenCsrf` pegou: dava 405.
- **Decisão.** `SecurityConfig.filterChain` não usa o configurer. Cria um
  `BearerTokenAuthenticationFilter` com um `JwtAuthenticationProvider` (`JwtDecoder` e
  `UsuarioJwtConverter`), o `CookieTokenResolver` e o ponto de entrada do 401, e o registra com
  `addFilter`, depois do `CsrfFilter` e do `CsrfCookieFilter`.
- **Alternativas.** Manter o configurer e anular a dispensa por fora, mexendo no `CsrfFilter`: a
  proteção dependeria de detalhe interno do Spring. Filtro JWT próprio: repete o que o Spring tem.
- **Consequência.** O RS-08 vale com ou sem sessão. Nenhuma classe, método público ou rota do
  contrato muda, e o ADR-008 segue valendo: as classes usadas são do mesmo starter.

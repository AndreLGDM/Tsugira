# ADR-047 — Licença AGPL-3.0, com nome e marca reservados

- **Situação.** Aceito em 2026-12-10 (decisão do usuário).
- **Contexto.** O repositório vai ficar público, a pedido dos professores, e não tinha licença.
- **Decisão.** Código sob `AGPL-3.0-only`. O nome "Tsugira" e a marca ficam de fora (README, "Licença").
- **Dependências, conferidas pelos metadados (npm e Maven).** MIT, Apache-2.0, BSD, EDL e LGPL são
  compatíveis. `mysql-connector-j` (GPLv2) entra pela exceção Universal FOSS dele. Ressalva:
  `aspectjweaver`, trazido pelo Spring Data JPA, é só EPL-2.0, que a FSF considera incompatível com a
  GPL. O repositório publica só o código-fonte, sem o jar; quem distribuir o jar deve avaliar isso.
- **Alternativa recusada.** Permissão adicional da seção 7 da AGPL para o `aspectjweaver`: só faz
  sentido se o jar passar a ser distribuído.

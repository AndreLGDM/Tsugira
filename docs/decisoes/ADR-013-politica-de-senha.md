# ADR-013 — Política de senha: tamanho, uma letra e um número

- **Situação:** Aceito (Fase 2, 2026-12-01).
- **Contexto.** RF-01 fixou o mínimo de 8 caracteres e deixou o resto para a Fase 2. O público tem
  pouca familiaridade digital: regra demais vira senha anotada ou conta abandonada. A recuperação
  de senha por e-mail não existia e entrou em 2026-12-02 (ADR-029; RS-36 a RS-42).
- **Decisão.** De 8 caracteres a 72 bytes em UTF-8 (limite do BCrypt), com pelo menos uma letra e
  um número (RS-02). Sem exigir maiúscula nem símbolo, e sem troca periódica. A mesma regra vale
  no cadastro, na troca de senha e nas contas criadas pelo ambiente; a adivinhação por tentativa
  é contida pelo limite do ADR-010.
- **Alternativas.** Só o tamanho mínimo: aceita `12345678`. Lista de senhas comuns ou vazadas: é
  o mais recomendado hoje, mas pede uma lista mantida ou um serviço externo. Maiúscula, minúscula,
  número e símbolo: mais atrito para este público, com pouco ganho.
- **Consequência.** `senha123` ainda passa (risco RR-8). Cada mensagem de erro diz a regra em uma
  frase, e o formulário mostra a regra antes de a pessoa errar.

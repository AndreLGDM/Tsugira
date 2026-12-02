# ADR-027 — A tentativa de senha é reservada antes da conferência

- **Situação:** Proposto (fatia 1, 2026-12-01); a forma do método aguarda o aceite do usuário.
- **Contexto.** O `AuthService` consultava o bloqueio, conferia a senha (BCrypt, perto de 100 ms)
  e só então contava a falha. Requisições em paralelo passavam todas pela consulta antes de a
  primeira falha ser contada, e o limite de 5 do RS-04 era contornado (revisão de segurança).
- **Decisão.** `TentativaLoginService.tentar(String email, BooleanSupplier conferencia)` substitui
  `estaBloqueado` e `registrarFalha`. Em uma operação sincronizada, recusa com 429 o e-mail
  bloqueado ou com 5 entre falhas e tentativas em andamento; senão, reserva. Executa a conferência
  fora da trava: falso vira falha, verdadeiro libera, exceção libera em `finally` sem contar.
- **Alternativas.** Métodos separados para reservar, falhar e liberar: quatro métodos públicos, e
  cada chamador (UC-03, UC-07, UC-08) teria de liberar em todo caminho. Sincronizar o login
  inteiro: um login esperaria o BCrypt de outro. Contar antes de conferir: bloquearia antes da quinta falha.
- **Consequência.** Contrato menor (dois métodos) e a reserva desfeita em um só lugar. Para uma
  requisição por vez nada muda. Teste que simula o contador precisa executar a `conferencia`.

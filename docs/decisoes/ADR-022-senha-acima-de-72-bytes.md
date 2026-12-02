# ADR-022 — Senha com mais de 72 bytes é recusada antes de chegar ao BCrypt

- **Situação:** Proposto (Fase 4, 2026-12-01); aguarda a aprovação do usuário.
- **Contexto.** No `BCryptPasswordEncoder` do Spring Security 7, `encode` recusa senha com mais
  de 72 bytes, mas `matches` não: corta em 72 bytes e compara (conferido no código-fonte). Quem
  tem senha de exatamente 72 bytes entraria também com ela seguida de qualquer texto.
- **Decisão.** Nenhuma senha com mais de 72 bytes em UTF-8 chega ao `matches`. No login, o
  `AuthService` conta a falha e responde o 401 genérico sem chamar o `AuthenticationManager`
  (RS-03, RS-04). Na troca de senha e na exclusão da conta, o `UsuarioService` conta a falha e
  responde "Senha atual incorreta." (RS-32). O cadastro já a recusa com 400 (RS-02).
- **Alternativas.** Limitar o tamanho no `LoginRequest`: responderia 400, e o RS-03 pede o mesmo
  401 de senha errada. Deixar o `matches` cortar: duas senhas diferentes abririam a mesma conta.
- **Consequência.** A Fase 3 já desenhava a recusa; agora ela é obrigatória. Sai sem o custo do
  BCrypt, exista o e-mail ou não, e por isso não revela nada. Os testes usam uma conta com senha
  de 72 bytes e tentam essa senha com um caractere a mais: só esse caso distingue recusa de corte.

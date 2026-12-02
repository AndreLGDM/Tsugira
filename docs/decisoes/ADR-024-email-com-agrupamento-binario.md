# ADR-024 — E-mail com agrupamento binário e só minúsculas

- **Situação:** Proposto; aguarda a aprovação do usuário (Fase 4, 2026-12-01).
- **Contexto.** O RS-16 pede que variação com acento não encontre conta. A primeira versão da Fase 4
  usava `utf8mb4_0900_as_ci`, que diferencia acentos, mas ignora largura e formas de compatibilidade
  do Unicode: um login com `ｍaria@exemplo.com` acharia `maria@exemplo.com`. Como o limite do RS-04 é
  contado pelo texto do e-mail, cada variante abriria um contador novo contra a mesma conta. O
  `security-reviewer` reprovou a fase por isso.
- **Decisão.** `usuario.email` usa `utf8mb4_bin` (compara byte a byte), com a restrição
  `chk_usuario_email_minusculo CHECK (email = LOWER(email))`. O código normaliza para minúsculas com
  `Locale.ROOT` antes de gravar e de buscar; a restrição recusa no banco o que escapar disso.
- **Alternativas.** Manter `as_ci` e recusar no login todo e-mail fora do ASCII: mexe no
  `AuthService` e no diagrama UC-03. `utf8mb4_bin` sem a restrição: a unicidade dependeria só do código.
- **Consequência.** Variantes não encontram conta e não testam senha contra ela; sobra só o
  enchimento do teto de contadores, já aceito no RR-7. Verificado pelo usuário no MySQL 8.4.9 em
  2026-12-01 (coluna e restrição criadas como esperado).

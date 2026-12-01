# ADR-008 — Autenticação por JWT de 30 minutos, sem renovação

- **Situação:** proposta na Fase 2 (2026-12-01); aguarda aprovação do usuário.
- **Contexto.** A stack fixa Spring Security, JWT e BCrypt. O público é vulnerável e muitas vezes
  usa aparelho compartilhado; o `ADMIN` precisa barrar na hora uma conta usada para golpe.
- **Decisão.** O login usa o provedor padrão do Spring Security com BCrypt (RS-01, RS-03) e emite
  um JWT assinado com HS256 pelo suporte a JWT do próprio Spring Security (servidor de recursos),
  com chave de 32 bytes ou mais vinda do ambiente. O token vale 30 minutos, não é renovado e leva
  só `sub` (id do usuário), `iat` e `exp`. A cada requisição o usuário é lido do banco: perfil e
  situação são os de lá, e conta inativa ou excluída recebe 401 (RS-05, RS-06).
- **Alternativas.** Token de renovação: sessão longa, mas exige guardar, girar e revogar tokens.
  Perfil dentro do token: poupa uma consulta, mas a desativação só valeria no login seguinte.
  Biblioteca JWT de terceiros com filtro próprio: mais código e uma dependência fora do Spring.
- **Consequência.** Depois de 30 minutos a pessoa entra de novo e pode perder um formulário
  aberto. Trocar a senha não derruba uma sessão já aberta (risco RR-5, limitado a 30 minutos).

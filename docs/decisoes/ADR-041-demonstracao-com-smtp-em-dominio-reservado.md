# ADR-041 — Demonstração e SMTP juntos: contas em domínio reservado, envio descartado

- **Situação:** Aceito por decisão do usuário em 2026-12-05 (antes do PR da fatia 6). Revê a trava da PL-13 (RS-29).
- **Contexto.** A PL-13 impedia o backend de iniciar com `DEMO_ATIVA=true` e `SMTP_HOST` fora do perfil `dev`. Razão: as contas de demonstração usavam `@exemplo.org`, domínio comum que pode ter dono. Com SMTP, quem pedisse "Esqueci minha senha" para uma conta de demonstração mandaria o link à caixa desse dono, que tomaria a conta (uma organização aprovada, que publica oportunidades). Mas a publicação (Fase 8, item 10) precisa da demonstração e, se possível, de SMTP real.
- **Decisão.**
  1. As contas de demonstração usam `example.com`, reservado para exemplos pela RFC 2606 (e com MX nulo, RFC 7505). O `exemplo.com` pedido pelo usuário não é reservado: tem dono e pode receber e-mail.
  2. O `SmtpEmailSender` descarta, sem tentar enviar, o link para destinatário em `example.com`, com uma linha de log sem o e-mail (RS-42). A trava da PL-13 sai.
  3. Trava nova: com o perfil `dev` ativo e `FRONTEND_ORIGEM` fora de `localhost`, `127.0.0.1` ou `[::1]`, o backend não inicia, porque o perfil `dev` escreve os links no log (RS-42).
- **Alternativas.** Manter a PL-13: a publicação ficaria sem demonstração ou sem e-mail. Descartar todo domínio reservado (`.test`, `.invalid`): regra maior que o caso.
- **Consequência.** As contas de demonstração não recuperam a senha por e-mail: quem testa usa `DEMO_SENHA`. Uma pessoa real que se cadastre com `@example.com` também não recebe o link, o que é o esperado para um endereço que não existe.

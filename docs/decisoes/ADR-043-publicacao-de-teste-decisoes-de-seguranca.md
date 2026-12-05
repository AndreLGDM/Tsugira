# ADR-043 — Publicação de teste: decisões de segurança

- **Situação:** Aceito por decisão do usuário em 2026-12-05 (decisões 5 a 9 de `docs/cenarios/publicacao-de-teste.md`). Completa o ADR-037 e revê as "condições para uma implantação pública" de `03-seguranca.md`, que pediam a demonstração desligada e limite de taxa na borda.
- **Contexto.** A publicação (Netlify e Northflank) foi adiantada para a avaliação, por poucos dias, com dados fictícios. Quem avalia precisa de uma conta de cada perfil, inclusive `ADMIN`, para ver os três CRUDs. Não há domínio próprio, serviço de e-mail pago nem limite de taxa no plano gratuito.
- **Decisão.**
  1. **Cabeçalhos encaminhados ignorados** (`server.forward-headers-strategy=none`): a API não confia em `X-Forwarded-*`. O cookie `XSRF-TOKEN` sai sem `Secure` (a conferir), aceito no RR-15 (RS-24).
  2. **Demonstração ligada,** com o aviso fixo "Site de demonstração: as oportunidades são fictícias.", `DEMO_SENHA` forte e só para quem avalia, trava contra `DEMO_SENHA` igual à senha do `ADMIN` e restauração escrita (RS-29, RR-32).
  3. **`ADMIN` para quem avalia:** `ADMIN_EMAIL` dedicado ao projeto, `ADMIN_SENHA` exclusiva do site, credencial só pelo formulário de entrega (RS-29).
  4. **Gmail só para envio:** caixa separada, com segundo fator e senha de app; trava contra caixa de envio igual ao `ADMIN_EMAIL`; prazo de 10 s (RS-29, RS-42, RR-29).
  5. **Sem limite de taxa na borda,** aceito com data, até a entrega de 2026-12-14; a resposta a um abuso é pausar o serviço (RR-30).
  6. **Aviso de privacidade** com o lugar dos dados e quem envia o e-mail (RS-31).
- **Alternativas.** Estratégia `native`: daria `Secure` ao `XSRF-TOKEN`, mas a API passaria a acreditar em cabeçalho que vem de fora. Demonstração desligada: quem avalia teria de cadastrar tudo e esperar uma aprovação. Link só para quem avalia, sem aviso: o endereço vaza. Gmail do `CONTATO_EMAIL`: a caixa lida todo dia guardaria os links enviados. Limite de taxa próprio por IP: atrás do proxy, todos chegam com o mesmo IP (ADR-040).
- **Consequência.** Os requisitos novos são o RS-53 (imagem), o RS-54 (`netlify.toml`) e o RS-55 (ADR-042); o que sobra está nos RR-29 a RR-33. A publicação serve à avaliação: uso real exige o que a seção 6 marca como "não atende". Ao encerrar, o site sai do ar, e o banco, os segredos e a senha de app são apagados.

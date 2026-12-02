# ADR-029 — Envio de e-mail atrás de uma interface: console no perfil `dev`, SMTP nos demais

- **Situação:** Aceito (planejamento das lacunas, 2026-12-02); o mecanismo é decisão do usuário.
- **Contexto.** A redefinição de senha (RF-29) entrega um link à caixa de e-mail da pessoa, e esse
  link vale como credencial. Quem avalia o projeto roda tudo em `localhost`, sem servidor de e-mail.
- **Decisão.** O service só conhece uma interface de envio, com duas implementações escolhidas pelo
  perfil do Spring. No `dev`, o link é escrito no console do backend, sem e-mail nem nome. Nos
  demais, SMTP pelo `spring-boot-starter-mail`, com TLS e autenticação obrigatórios e servidor,
  porta, usuário, senha e remetente no `.env` (RS-27, RS-42). Fora do `dev`, sem SMTP configurado,
  nada é enviado nem escrito: o backend inicia com um aviso e nunca recorre ao console.
- **Alternativas.** Serviço externo de e-mail por API: SDK e conta de terceiro, e mais um operador
  vendo o e-mail das pessoas. Sem e-mail: era o RR-9, sem recuperação de senha. Devolver o link na
  resposta da API no `dev`: um erro de perfil o entregaria a qualquer visitante.
- **Consequência.** Uma dependência nova, do próprio Spring Boot. Ambiente público nunca roda com
  o perfil `dev`. Testes e CI usam remetente simulado. A entrega depende do servidor SMTP de quem
  implanta, e a caixa de e-mail passa a valer como segunda chave da conta (RR-16).

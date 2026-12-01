# ADR-016 — Operação pública ignora o cookie de sessão

- **Situação:** Proposto (Fase 3, 2026-12-01); aguarda a aprovação do usuário.
- **Contexto.** A seção 7 de `03-seguranca.md` pede a decisão: com um cookie de sessão inválido, a
  navegação pública não pode travar. As opções eram ignorar o cookie nas operações públicas ou
  responder 401, apagar o cookie e o `apiClient` repetir a chamada.
- **Decisão.** Nas operações públicas do RS-09, o `CookieTokenResolver` não entrega o token: a
  requisição segue como visitante. A lista pública é de pares (verbo, padrão), definida uma vez no
  `SecurityConfig` e usada igual pelo `permitAll` e pelo resolver; comparar só o caminho é proibido
  (ADR-018). O detalhe público não sabe quem está logado: "Você já está inscrito" (RF-16 / CA-3)
  vem de `GET /api/inscricoes/minhas?oportunidadeId=`, chamada só para `CIDADAO`.
- **Alternativas.** Repetir a chamada no `apiClient`: o cliente teria de distinguir o 401 de
  sessão do 401 de login, e repetir um login errado contaria duas falhas no limite do RS-04.
- **Consequência.** Resposta pública é igual para todos (RS-22). O cookie inválido só é apagado na
  próxima operação protegida, que ocorre a cada carga da página (`GET /api/usuarios/eu`).

# ADR-015 — O campo `perfil` é recusado só nos DTOs de cadastro, sem regra global

- **Situação:** Aceito (Fase 3, 2026-12-01); aprovado pelo usuário.
- **Contexto.** RF-01 / CA-4 pede 400 quando o cadastro traz `perfil`; RF-05 / CA-5, RF-07 / CA-5
  e RF-11 / CA-6 pedem que campos de controle no corpo sejam ignorados. Uma regra global que
  recuse campos desconhecidos quebraria esses três.
- **Decisão.** Os dois DTOs de cadastro declaram `perfil` com a restrição `@Null` do Bean
  Validation: `CadastroUsuarioRequest` e `CadastroOrganizacaoRequest`. No cadastro de organização,
  o campo é recusado no nível de cima do corpo e em `responsavel.perfil`. Qualquer valor responde
  400 com `campos`, e nenhum service lê o campo. Os demais DTOs não têm campos de controle, e
  campo desconhecido é ignorado pelo padrão do Jackson no Spring Boot, que não é alterado.
- **Alternativas.** Recusar campos desconhecidos em toda a API: contraria três critérios. Conferir
  o corpo bruto no controller: código próprio para o que uma anotação resolve.
- **Consequência.** É a única exceção à frase do RS-12 "os DTOs de entrada não têm esses campos":
  o campo existe para ser recusado. Padrão confirmado na Fase 4 para o Jackson 3 (ADR-020).

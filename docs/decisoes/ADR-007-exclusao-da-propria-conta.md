# ADR-007 — A pessoa exclui a própria conta, e as inscrições dela são removidas

**Situação:** decidida pelo usuário na Fase 1 (2026-12-01); os efeitos abaixo aguardam o aval dele.

**Contexto.** A LGPD dá ao titular o direito de pedir a exclusão dos dados. A primeira versão dos
requisitos só permitia ao `ADMIN` desativar contas, o que não apaga nada.

**Decisão.** `CIDADAO` e `ORGANIZACAO` excluem a própria conta (RF-27); os dados pessoais são
apagados. As inscrições do cidadão são removidas, como no ADR-005. As oportunidades da
organização saem do ar e os inscritos veem "Oportunidade indisponível". `ADMIN` não se exclui.

**Alternativas.** Anonimizar as inscrições: guardaria registros sem dono e sem uso. Impedir a
exclusão de quem tem inscrição aceita: condicionaria um direito legal.

**Consequência.** A vaga aceita é liberada; a Fase 3 define o que é apagado e o que é só marcado.

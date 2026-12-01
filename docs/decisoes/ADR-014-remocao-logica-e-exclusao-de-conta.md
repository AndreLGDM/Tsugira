# ADR-014 — Oportunidade removida é só marcada; excluir a conta apaga o que é da pessoa

- **Situação:** Proposto (Fase 3, 2026-12-01); aguarda a aprovação do usuário.
- **Contexto.** RF-14 e RF-18 mantêm a inscrição visível com "Oportunidade indisponível"; o RS-32
  exige que não reste dado pessoal de quem exclui a conta. O ADR-007 e a seção 7 de
  `03-seguranca.md` deixaram para a Fase 3 o que é apagado e o destino do histórico de decisões.
- **Decisão.** `Oportunidade` tem o campo `removida`: remover só marca. Excluir a conta de
  `CIDADAO` apaga as inscrições e o `Usuario`. Excluir a de `ORGANIZACAO` marca as oportunidades,
  deixa a `Organizacao` sem responsável (`usuario` nulo) e apaga o `Usuario`; organização sem
  responsável não aparece para o `ADMIN`. O histórico `DecisaoOrganizacao` fica: só tem o id do `ADMIN`.
- **Alternativas.** Apagar organização e oportunidades: inscrições de terceiros perderiam título e
  organização, e o registro de quem aprovou um golpe sumiria com a conta. Campo `removida` também
  na `Organizacao`: dois campos para o mesmo fato.
- **Consequência.** Nome, descrição, cidade e link da organização ficam no banco (não são dados da
  pessoa). Categoria ligada a oportunidade removida continua sem poder ser removida.

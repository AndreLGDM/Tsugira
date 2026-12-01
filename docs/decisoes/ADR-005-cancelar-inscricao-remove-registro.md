# ADR-005 — Cancelar inscrição remove o registro

**Situação:** proposta na Fase 1 (2026-12-01); aguarda a aprovação do usuário no portão da fase.

**Contexto.** O edital exige três CRUDs completos (criar, listar, atualizar, remover). A proposta
diz que o `CIDADAO` "cancela" a inscrição, sem dizer se isso apaga o registro ou muda o status.
`Usuario` e `Organizacao` não têm remoção definitiva, então não contam como CRUD completo.

**Decisão.** Cancelar remove a `Inscricao` (RF-22). Os três CRUDs do edital são `Categoria`,
`Oportunidade` e `Inscricao`. Os status da inscrição são só `PENDENTE`, `ACEITA` e `RECUSADA`.

**Alternativas.** Status `CANCELADA`: preserva o histórico, mas deixa a `Inscricao` sem "remover"
e obriga a tratar a reinscrição de quem cancelou, por causa da regra de uma inscrição por pessoa.

**Consequência.** Quem cancela pode se inscrever de novo e a vaga aceita é liberada. A organização
deixa de ver a inscrição cancelada, o que também reduz os dados pessoais guardados (RNF-04).

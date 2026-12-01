# ADR-018 — Rotas: recurso próprio sem id, ações em sub-recurso, sem sobreposição pública

- **Situação:** Proposto (Fase 3, 2026-12-01); aguarda a aprovação do usuário.
- **Contexto.** O RS-09 fecha a lista de operações públicas, o RS-11 proíbe id de dono vindo do
  cliente e o RS-33 exige a senha da exclusão de conta no corpo.
- **Decisão.** (1) Recurso próprio usa nome fixo: `/api/usuarios/eu`, `/api/organizacoes/minha`,
  `/api/inscricoes/minhas`. (2) Operação pública é um par (verbo, padrão); comparar só o caminho é
  proibido, pois `POST /api/oportunidades` divide o caminho com a busca. Nenhuma protegida casa com
  o par de uma pública: por isso não há `GET /api/oportunidades/minhas`, que casaria com o detalhe.
  (3) Excluir a conta é `POST /api/usuarios/eu/exclusao`, com a senha no corpo. (4) Aprovar e
  rejeitar são `POST /api/organizacoes/{id}/aprovacao` e `/rejeicao`: cada um grava um registro.
- **Alternativas.** `DELETE` com corpo: o suporte depende de cada intermediário. Um só
  `PUT .../status` para a organização: o motivo seria obrigatório só em um dos valores.
- **Consequência.** O `OrganizacaoController` atende `/minha/oportunidades` chamando o
  `OportunidadeService`. A exclusão de conta não usa `DELETE`, mas responde 204, como pede RF-27.

# ADR-019 — O limite de vagas é conferido por contagem, sem trava de concorrência

- **Situação:** Aceito (Fase 3, 2026-12-01); aprovado pelo usuário.
- **Contexto.** RF-24 diz que as inscrições `ACEITA` nunca passam das `vagas`, e RF-13 / CA-4
  impede reduzir as vagas abaixo das aceitas. Só a organização dona altera esses dois valores.
- **Decisão.** O service conta as inscrições `ACEITA` no banco, dentro da transação, antes de
  aceitar outra ou de reduzir as vagas. Não há trava na linha da oportunidade.
- **Alternativas.** Trava pessimista na oportunidade: correta sob concorrência, mas pede consulta
  com trava e teste de concorrência para um caso que exige duas requisições simultâneas da mesma
  conta. Contador de aceitas na oportunidade: dado duplicado, que pode divergir.
- **Consequência.** Duas aceitações enviadas ao mesmo tempo pela mesma organização podem passar
  do limite em uma vaga: é o risco aceito RR-14 de `03-seguranca.md`. Rever se uma organização
  passar a ter mais de um usuário.

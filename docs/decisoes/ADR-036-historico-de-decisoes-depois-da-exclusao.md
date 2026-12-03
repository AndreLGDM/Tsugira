# ADR-036 — O histórico de decisões continua legível depois que a organização exclui a conta

- **Situação:** Aceito (fatia 2, 2026-12-03), por decisão do usuário (item 7 dos cenários antecipados). Exceção ao RF-27 / CA-6; completa o ADR-014.
- **Contexto.** Pelo ADR-014, a organização sem responsável não aparece para o `ADMIN`, e o RF-27 / CA-6 diz que ela "deixa de
  aparecer na lista do `ADMIN`". O histórico de decisões (RS-15) ficava no banco, sem leitura: quem aplica um golpe exclui a
  conta, e o registro de quem a aprovou, e do que foi conferido, fica fora de alcance. Depois ela se cadastra de novo.
- **Decisão.** `GET /api/organizacoes/{id}/decisoes` responde 200 também para organização sem responsável, só ao `ADMIN`. O
  histórico trata da organização: decisão, data, nome do `ADMIN`, conferências, observação, motivo e a cópia de nome, descrição,
  cidade, UF e link. Os dados pessoais do responsável (nome, e-mail, senha e data de nascimento) continuam apagados com a
  conta (RS-32) e nunca estiveram no histórico. Aprovar e rejeitar essa organização continuam respondendo 404.
- **Alternativas.** Apagar o histórico com a conta: o golpista apagaria a própria trilha. Guardar sem leitura, como antes:
  registro que ninguém lê não audita. Anonimizar nome e link da organização: tiraria justamente o que identifica o golpe.
- **Consequência.** Na fatia 2, só o contrato: a rota responde 200. O filtro "Conta excluída", só para leitura, entra na lista
  do `ADMIN` na fatia 6, com a exclusão de conta. Organização que leva no nome o nome do responsável deixa esse nome guardado,
  e a observação é texto livre: limites no RR-22 e no RR-23 de `docs/03-seguranca.md`. Regras e testes no RS-15 e no RS-32.

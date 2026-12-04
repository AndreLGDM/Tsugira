# ADR-039 — CNPJ opcional da organização e selo de conferência, na fatia 6

- **Situação:** Aceito; regras finais decididas pelo usuário em 2026-12-04, na abertura da fatia 6. Reverte a P-4.
- **Contexto.** O usuário propôs CNPJ opcional no cadastro de organização, com selo público só depois de o `ADMIN` conferir o número na Receita ([`cenarios/cnpj.md`](../cenarios/cnpj.md)). Toca cadastro, perfil e aprovação (fatia 2) e o detalhe da oportunidade (fatia 4). Coletivos não têm CNPJ, e o de MEI leva ao nome civil e ao endereço de uma pessoa.
- **Decisão.** Entra na fatia 6, depois dos casos de uso de usuário e antes do UC-12, só no corte mínimo; se em 06/12 faltar, sai da fatia. Regras finais:
  1. Campo opcional, normalizado (teto de 30 no valor bruto, sem pontuação, maiúsculas) e validado pelo dígito verificador, inclusive no formato alfanumérico.
  2. Repetido é aceito no cadastro e no perfil, com a mesma resposta; só o `ADMIN` é avisado (mesmo número ou mesma raiz). Unicidade só entre conferidos: 409 na aprovação.
  3. `CNPJ_CONFERIDO` na janela de aprovação: só com CNPJ gravado, não conta para o mínimo de uma conferência, e a aprovação guarda a cópia do número.
  4. Selo verde "CNPJ verificado", "conferido na Receita em dd/mm/aaaa", com ícone e texto, só no detalhe da oportunidade; calculado no servidor a cada resposta (última decisão `APROVADA`, com `CNPJ_CONFERIDO` e cópia igual ao número gravado), nunca gravado nem recebido; só aprovações novas dão selo.
  5. O número só aparece para o `ADMIN` e para a própria organização; o MEI recebe o selo como qualquer outra. Sem página pública da organização; BrasilAPI depois, com ADR próprio, sem conceder selo.
- **Alternativas.** PR próprio logo depois da fatia 4: atrasaria a inscrição, essencial, contra a meta de 07/12. CNPJ obrigatório: excluiria coletivos. Selo gravado numa coluna: sobreviveria à troca do número. Recusar CNPJ repetido: revelaria a base e deixaria quem chegou primeiro barrar a entidade verdadeira. Número público: expõe o MEI.
- **Consequência.** Mudam P-4, RF-03, RF-07, RF-08 (CA-37 a CA-39), RF-16 e UC-26; a migração V4 traz `organizacao.cnpj` e, na decisão, a conferência com a cópia do número. Regras e testes no RS-52 de `docs/03-seguranca.md`; o que o selo não prova, no RR-28.

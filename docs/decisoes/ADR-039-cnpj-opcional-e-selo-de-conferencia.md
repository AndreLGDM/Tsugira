# ADR-039 — CNPJ opcional da organização e selo de conferência, na fatia 6

**Situação:** aceito; regras finais decididas pelo usuário em 2026-12-04, na abertura da fatia 6. **Data:** 2026-12-04.

**Contexto.** O usuário propôs CNPJ opcional no cadastro de organização, com selo público só depois de o ADMIN conferir o número na Receita (cenários em [`cenarios/cnpj.md`](../cenarios/cnpj.md)). A ideia reverte a P-4 (a organização não informava CNPJ) e toca três fluxos já entregues (cadastro, perfil, aprovação) e as telas de oportunidade da fatia 4.

**Decisão.** Entra como item da **fatia 6**, não num PR pequeno logo após a fatia 4: são uma migração, cerca de 7 DTOs, 6 a 7 telas, 8 sequências e 11 RS; antes da fatia 5 atrasaria a inscrição, que é essencial, contra a meta de 07/12. Na fatia 6, vem depois dos casos de uso de usuário e antes do UC-12, só no corte mínimo: campo opcional com dígito verificador (inclusive o formato alfanumérico), conferência na janela de aprovação e selo só no detalhe da oportunidade. Se em 06/12 ainda faltar, sai da fatia (item 11 de [`cenarios/fatia-6.md`](../cenarios/fatia-6.md)).

**Regras finais (2026-12-04; respostas às cinco perguntas de `cenarios/cnpj.md` e ao item 15 de `cenarios/fatia-6.md`).**
1. Selo verde "CNPJ verificado", com o complemento "conferido na Receita em dd/mm/aaaa", em ícone e texto.
2. CNPJ repetido é aceito no cadastro e no perfil, com aviso só ao ADMIN; a unicidade vale só entre os conferidos (409 na aprovação).
3. O número aparece só para o ADMIN e para a própria organização; o MEI recebe o selo como qualquer organização com CNPJ válido e conferido.
4. Não há página pública da organização.
5. A consulta pela BrasilAPI fica para depois, com ADR próprio, e não concede o selo.
6. O selo é calculado no servidor: última decisão APROVADA, com a conferência do CNPJ marcada e a cópia do CNPJ igual ao número gravado. Só aprovações novas dão selo.

**Consequências.** A P-4, o RF-08 / CA-15 e o UC-26 mudam junto. As regras de segurança e os testes estão no RS-52 de `docs/03-seguranca.md`; o que o selo não prova está no RR-28.
